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
import type { Chapter, Book, ChapterAudio } from "@/types";

type Tab = "scripture" | "podcast" | "summary";

export default function StudyHubPage() {
  const params = useParams<{ chapterId: string }>();
  const router = useRouter();
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [book, setBook] = useState<Book | null>(null);
  const [tab, setTab] = useState<Tab>("scripture");
  const [loading, setLoading] = useState(true);

  const { track, isPlaying, playTrack, togglePlay } = useAudioPlayer();

  // Build the effective audio list (new multi + legacy fallback)
  const audioTracks: ChapterAudio[] = chapter
    ? chapter.audioFiles?.length
      ? chapter.audioFiles
      : chapter.audioUrl
      ? [{ id: "legacy", title: "Teaching", url: chapter.audioUrl, durationSeconds: null }]
      : []
    : [];

  const hasAudio = audioTracks.length > 0;
  const firstTrack = audioTracks[0] ?? null;
  const currentTrackIsInChapter = track && audioTracks.some((a) => a.url === track.audioUrl);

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
          audioUrl: c.audioFiles?.[0]?.url ?? c.audioUrl,
        });
      }
      setLoading(false);
    })();
  }, [params.chapterId]);

  function handlePlayTrack(audio: ChapterAudio) {
    if (!chapter || !book) return;
    if (track?.audioUrl === audio.url) {
      togglePlay();
      return;
    }
    playTrack({
      chapterId: chapter.id,
      bookId: chapter.bookId,
      bookTitle: book.title,
      chapterNumber: chapter.chapterNumber,
      chapterTitle: `${chapter.title}${audioTracks.length > 1 ? ` — ${audio.title}` : ""}`,
      artworkUrl: chapter.artworkUrl,
      audioUrl: audio.url,
    });
  }

  function handleHeroPlay() {
    if (firstTrack) handlePlayTrack(firstTrack);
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

          {hasAudio && (
            <button
              onClick={handleHeroPlay}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-violet-bright text-void shadow-glow"
              aria-label={currentTrackIsInChapter && isPlaying ? "Pause" : "Play"}
            >
              {currentTrackIsInChapter && isPlaying ? (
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
            {key === "podcast" && audioTracks.length > 1 && (
              <span className="ml-1 rounded-full bg-violet-bright/20 px-1.5 py-0.5 text-[10px] text-violet-bright">
                {audioTracks.length}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="px-5 pb-10 pt-4">
        {tab === "scripture" && <ScriptureTab chapter={chapter} />}
        {tab === "podcast" && (
          <PodcastTab
            audioTracks={audioTracks}
            currentUrl={track?.audioUrl ?? null}
            isPlaying={isPlaying}
            onPlay={handlePlayTrack}
          />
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
          <span className="mr-2 align-super text-xs font-semibold text-amethyst">{v.verse}</span>
          {v.text}
        </p>
      ))}
    </div>
  );
}

function PodcastTab({
  audioTracks,
  currentUrl,
  isPlaying,
  onPlay,
}: {
  audioTracks: ChapterAudio[];
  currentUrl: string | null;
  isPlaying: boolean;
  onPlay: (audio: ChapterAudio) => void;
}) {
  const { currentTime, duration } = useAudioPlayer();

  if (audioTracks.length === 0) {
    return <p className="text-mist">No teaching audio has been uploaded for this chapter yet.</p>;
  }

  return (
    <div className="space-y-3">
      {audioTracks.map((audio, idx) => {
        const isCurrent = currentUrl === audio.url;
        const progress = isCurrent && duration > 0 ? (currentTime / duration) * 100 : 0;

        return (
          <div key={audio.id} className="glass rounded-2xl p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-bone">{audio.title}</p>
                {audioTracks.length > 1 && (
                  <p className="text-xs text-mist">Track {idx + 1} of {audioTracks.length}</p>
                )}
              </div>
              <button
                onClick={() => onPlay(audio)}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-bright text-void shadow-glow"
                aria-label={isCurrent && isPlaying ? "Pause" : "Play"}
              >
                {isCurrent && isPlaying ? (
                  <Pause size={20} fill="currentColor" />
                ) : (
                  <Play size={20} fill="currentColor" />
                )}
              </button>
            </div>

            {isCurrent && (
              <div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-violet-bright transition-all"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="mt-1 flex justify-between text-xs text-mist">
                  <span>{formatDuration(currentTime)}</span>
                  <span>{formatDuration(duration)}</span>
                </div>
              </div>
            )}
          </div>
        );
      })}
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
