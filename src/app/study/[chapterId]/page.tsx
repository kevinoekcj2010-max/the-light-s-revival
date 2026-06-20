"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { ChevronLeft, Play, Pause } from "lucide-react";
import { getChapterById } from "@/lib/chapters";
import { getBookById } from "@/lib/books";
import { recordChapterOpened } from "@/lib/library";
import { useAudioPlayer } from "@/contexts/AudioPlayerContext";
import { formatDuration } from "@/lib/utils";
import type { Chapter, Book } from "@/types";

type Tab = "scripture" | "podcast" | "summary";

export default function StudyHubPage() {
  const params = useParams<{ chapterId: string }>();
  const router = useRouter();
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [book, setBook] = useState<Book | null>(null);
  const [tab, setTab] = useState<Tab>("scripture");
  const [loading, setLoading] = useState(true);

  const { track, isPlaying, playTrack, togglePlay } = useAudioPlayer();
  const isCurrent = track?.chapterId === chapter?.id;

  useEffect(() => {
    (async () => {
      const c = await getChapterById(params.chapterId);
      setChapter(c);
      if (c) {
        const b = await getBookById(c.bookId);
        setBook(b);
        recordChapterOpened({
          chapterId: c.id,
          bookId: c.bookId,
          bookTitle: b?.title ?? "",
          chapterNumber: c.chapterNumber,
          chapterTitle: c.title,
          artworkUrl: c.artworkUrl,
          audioUrl: c.audioUrl,
        });
        if (c.audioUrl) setTab("scripture");
      }
      setLoading(false);
    })();
  }, [params.chapterId]);

  function handlePlay() {
    if (!chapter || !chapter.audioUrl || !book) return;
    if (isCurrent) {
      togglePlay();
      return;
    }
    playTrack({
      chapterId: chapter.id,
      bookId: chapter.bookId,
      bookTitle: book.title,
      chapterNumber: chapter.chapterNumber,
      chapterTitle: chapter.title,
      artworkUrl: chapter.artworkUrl,
      audioUrl: chapter.audioUrl,
    });
  }

  if (loading) {
    return (
      <div className="px-4 pt-6">
        <div className="aspect-[16/9] w-full animate-pulse rounded-3xl bg-white/5" />
      </div>
    );
  }

  if (!chapter || !book) {
    return (
      <div className="px-4 pt-10 text-center text-mist">
        This chapter couldn&apos;t be found.
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="relative aspect-[16/10] w-full">
        {chapter.artworkUrl && (
          <Image src={chapter.artworkUrl} alt={chapter.title} fill priority className="object-cover" />
        )}
        <div className="absolute inset-0 bg-violet-fade" />

        <button
          onClick={() => router.back()}
          className="absolute left-4 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-void/50 text-bone"
          aria-label="Back"
        >
          <ChevronLeft size={20} />
        </button>

        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amethyst">
              {book.title} · Chapter {chapter.chapterNumber}
            </p>
            <h1 className="mt-1 font-display text-2xl text-bone">{chapter.title}</h1>
          </div>

          {chapter.audioUrl && (
            <button
              onClick={handlePlay}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-violet-bright text-void shadow-glow"
              aria-label={isCurrent && isPlaying ? "Pause" : "Play"}
            >
              {isCurrent && isPlaying ? (
                <Pause size={20} fill="currentColor" />
              ) : (
                <Play size={20} fill="currentColor" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="sticky top-0 z-10 flex gap-1 bg-void px-4 pb-1 pt-3">
        {(
          [
            ["scripture", "Scripture"],
            ["podcast", "Podcast"],
            ["summary", "Summary"],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-1 rounded-full px-3 py-2 text-sm font-medium transition-colors ${
              tab === key ? "bg-violet text-bone" : "text-mist"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="px-5 pb-10 pt-4">
        {tab === "scripture" && <ScriptureTab chapter={chapter} />}
        {tab === "podcast" && (
          <PodcastTab chapter={chapter} book={book} onPlay={handlePlay} />
        )}
        {tab === "summary" && <SummaryTab chapter={chapter} />}
      </div>
    </div>
  );
}

function ScriptureTab({ chapter }: { chapter: Chapter }) {
  if (chapter.scripture.length === 0) {
    return <p className="text-mist">Scripture text hasn&apos;t been added for this chapter yet.</p>;
  }
  return (
    <div className="font-reading space-y-4 text-[17px] leading-[1.9] text-bone/95">
      {chapter.scripture.map((v) => (
        <p key={v.verse}>
          <span className="mr-2 align-super text-xs font-semibold text-amethyst">
            {v.verse}
          </span>
          {v.text}
        </p>
      ))}
    </div>
  );
}

function PodcastTab({
  chapter,
  onPlay,
}: {
  chapter: Chapter;
  book: Book;
  onPlay: () => void;
}) {
  const { track, isPlaying, currentTime, duration } = useAudioPlayer();
  const isCurrent = track?.chapterId === chapter.id;

  if (!chapter.audioUrl) {
    return <p className="text-mist">No teaching audio has been uploaded for this chapter yet.</p>;
  }

  const progress = isCurrent && duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="glass rounded-2xl p-5 text-center">
      <p className="mb-4 text-sm text-mist">
        {isCurrent
          ? `${formatDuration(currentTime)} / ${formatDuration(duration)}`
          : "Tap to begin this teaching"}
      </p>
      <div className="mb-5 h-1 w-full overflow-hidden rounded-full bg-white/10">
        <div className="h-full bg-violet-bright" style={{ width: `${progress}%` }} />
      </div>
      <button
        onClick={onPlay}
        className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-violet-bright text-void shadow-glow"
      >
        {isCurrent && isPlaying ? (
          <Pause size={22} fill="currentColor" />
        ) : (
          <Play size={22} fill="currentColor" />
        )}
      </button>
    </div>
  );
}

function SummaryTab({ chapter }: { chapter: Chapter }) {
  const { overview, keyLessons, practicalApplication } = chapter.summary;

  if (!overview && keyLessons.length === 0 && !practicalApplication) {
    return <p className="text-mist">A summary hasn&apos;t been written for this chapter yet.</p>;
  }

  return (
    <div className="space-y-6">
      {overview && (
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-amethyst">
            Overview
          </h3>
          <p className="text-sm leading-relaxed text-bone/90">{overview}</p>
        </div>
      )}
      {keyLessons.length > 0 && (
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-amethyst">
            Key Lessons
          </h3>
          <ul className="space-y-2">
            {keyLessons.map((lesson, i) => (
              <li key={i} className="flex gap-2 text-sm leading-relaxed text-bone/90">
                <span className="text-violet-bright">✦</span>
                {lesson}
              </li>
            ))}
          </ul>
        </div>
      )}
      {practicalApplication && (
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-widest text-amethyst">
            Practical Application
          </h3>
          <p className="text-sm leading-relaxed text-bone/90">{practicalApplication}</p>
        </div>
      )}
    </div>
  );
}
