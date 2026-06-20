"use client";

import Image from "next/image";
import { ChevronDown, Play, Pause, RotateCcw, RotateCw } from "lucide-react";
import { useAudioPlayer, PLAYBACK_RATES } from "@/contexts/AudioPlayerContext";
import { formatDuration } from "@/lib/utils";

export function FullPlayer() {
  const {
    track,
    isPlaying,
    currentTime,
    duration,
    playbackRate,
    isExpanded,
    togglePlay,
    seek,
    skip,
    setRate,
    setExpanded,
  } = useAudioPlayer();

  if (!track || !isExpanded) return null;

  const nextRateIndex = (PLAYBACK_RATES.indexOf(playbackRate) + 1) % PLAYBACK_RATES.length;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-void">
      <div className="living-light animate-breathe" />

      <div className="relative z-10 flex items-center justify-between px-5 pt-6">
        <button
          onClick={() => setExpanded(false)}
          aria-label="Minimize player"
          className="flex h-9 w-9 items-center justify-center rounded-full text-mist"
        >
          <ChevronDown size={22} />
        </button>
        <span className="text-xs font-medium uppercase tracking-widest text-mist">
          Now Playing
        </span>
        <div className="h-9 w-9" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-8 px-8">
        <div className="relative aspect-square w-full max-w-xs overflow-hidden rounded-3xl shadow-glow-lg">
          {track.artworkUrl && (
            <Image src={track.artworkUrl} alt="" fill className="object-cover" />
          )}
        </div>

        <div className="text-center">
          <h2 className="font-display text-2xl text-bone">{track.chapterTitle}</h2>
          <p className="mt-1 text-sm text-mist">
            {track.bookTitle} · Chapter {track.chapterNumber}
          </p>
        </div>

        <div className="w-full max-w-xs">
          <input
            type="range"
            min={0}
            max={duration || 0}
            value={currentTime}
            onChange={(e) => seek(Number(e.target.value))}
            className="h-1 w-full cursor-pointer accent-violet-bright"
          />
          <div className="mt-1 flex justify-between text-xs text-mist">
            <span>{formatDuration(currentTime)}</span>
            <span>{formatDuration(duration)}</span>
          </div>
        </div>

        <div className="flex items-center gap-8">
          <button onClick={() => skip(-15)} aria-label="Back 15 seconds" className="text-bone">
            <RotateCcw size={26} />
          </button>
          <button
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause" : "Play"}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-bright shadow-glow text-void"
          >
            {isPlaying ? (
              <Pause size={28} fill="currentColor" />
            ) : (
              <Play size={28} fill="currentColor" />
            )}
          </button>
          <button onClick={() => skip(30)} aria-label="Forward 30 seconds" className="text-bone">
            <RotateCw size={26} />
          </button>
        </div>

        <button
          onClick={() => setRate(PLAYBACK_RATES[nextRateIndex])}
          className="rounded-full border border-violet-dim/50 px-4 py-1.5 text-sm text-amethyst"
        >
          {playbackRate}×
        </button>
      </div>
    </div>
  );
}
