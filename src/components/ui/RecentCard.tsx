"use client";

import Image from "next/image";
import Link from "next/link";
import { Play, Pause } from "lucide-react";
import type { RecentEntry } from "@/types";
import { useAudioPlayer } from "@/contexts/AudioPlayerContext";
import { formatDuration } from "@/lib/utils";

export function RecentCard({ entry }: { entry: RecentEntry }) {
  const { track, isPlaying, playTrack, togglePlay } = useAudioPlayer();
  const isCurrent = track?.chapterId === entry.chapterId;

  function handlePlay(e: React.MouseEvent) {
    e.preventDefault();
    if (isCurrent) {
      togglePlay();
      return;
    }
    if (!entry.audioUrl) return;
    playTrack({
      chapterId: entry.chapterId,
      bookId: entry.bookId,
      bookTitle: entry.bookTitle,
      chapterNumber: entry.chapterNumber,
      chapterTitle: entry.chapterTitle,
      artworkUrl: entry.artworkUrl,
      audioUrl: entry.audioUrl,
    });
  }

  return (
    <Link href={`/study/${entry.chapterId}`} className="glass relative w-44 shrink-0 overflow-hidden rounded-xl">
      <div className="relative h-24 w-full bg-plum">
        {entry.artworkUrl && (
          <Image src={entry.artworkUrl} alt="" fill className="object-cover" sizes="180px" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-void/85 to-transparent" />
        {entry.audioUrl && (
          <button
            onClick={handlePlay}
            className="absolute bottom-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-violet-bright text-void"
          >
            {isCurrent && isPlaying ? (
              <Pause size={14} fill="currentColor" />
            ) : (
              <Play size={14} fill="currentColor" />
            )}
          </button>
        )}
      </div>
      <div className="p-2.5">
        <p className="truncate text-xs font-medium text-bone">{entry.chapterTitle}</p>
        <p className="truncate text-[11px] text-mist">
          {entry.bookTitle} · Ch {entry.chapterNumber}
        </p>
        {!!entry.progressSeconds && (
          <p className="mt-0.5 text-[10px] text-amethyst">
            Resume at {formatDuration(entry.progressSeconds)}
          </p>
        )}
      </div>
    </Link>
  );
}
