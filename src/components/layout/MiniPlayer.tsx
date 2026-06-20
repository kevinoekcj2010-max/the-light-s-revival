"use client";

import Image from "next/image";
import { Play, Pause, X } from "lucide-react";
import { useAudioPlayer } from "@/contexts/AudioPlayerContext";
import { usePathname } from "next/navigation";

export function MiniPlayer() {
  const { track, isPlaying, currentTime, duration, togglePlay, setExpanded, closePlayer } =
    useAudioPlayer();
  const pathname = usePathname();

  if (!track || pathname?.startsWith("/admin")) return null;

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <button
      onClick={() => setExpanded(true)}
      className="fixed bottom-[64px] left-0 right-0 z-30 mx-auto block w-full max-w-md px-2 text-left"
      aria-label="Expand player"
    >
      <div className="glass-strong relative overflow-hidden rounded-2xl px-3 py-2 shadow-glow-sm">
        <div className="absolute left-0 top-0 h-[2px] bg-violet-bright" style={{ width: `${progress}%` }} />
        <div className="flex items-center gap-3">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-plum">
            {track.artworkUrl && (
              <Image src={track.artworkUrl} alt="" fill className="object-cover" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-bone">{track.chapterTitle}</p>
            <p className="truncate text-xs text-mist">
              {track.bookTitle} · Chapter {track.chapterNumber}
            </p>
          </div>
          <span
            onClick={(e) => {
              e.stopPropagation();
              togglePlay();
            }}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet text-bone"
          >
            {isPlaying ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
          </span>
          <span
            onClick={(e) => {
              e.stopPropagation();
              closePlayer();
            }}
            className="flex h-7 w-7 shrink-0 items-center justify-center text-mist"
          >
            <X size={16} />
          </span>
        </div>
      </div>
    </button>
  );
}
