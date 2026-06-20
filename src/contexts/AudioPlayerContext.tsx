"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { recordChapterPlayed } from "@/lib/library";

export interface AudioTrack {
  chapterId: string;
  bookId: string;
  bookTitle: string;
  chapterNumber: number;
  chapterTitle: string;
  artworkUrl: string;
  audioUrl: string;
}

interface AudioPlayerContextValue {
  track: AudioTrack | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  isExpanded: boolean;
  playTrack: (track: AudioTrack) => void;
  togglePlay: () => void;
  seek: (seconds: number) => void;
  skip: (deltaSeconds: number) => void;
  setRate: (rate: number) => void;
  setExpanded: (expanded: boolean) => void;
  closePlayer: () => void;
}

const AudioPlayerContext = createContext<AudioPlayerContextValue | undefined>(
  undefined
);

const RATES = [1, 1.25, 1.5, 1.75, 2, 0.75];

export function AudioPlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [track, setTrack] = useState<AudioTrack | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isExpanded, setIsExpanded] = useState(false);

  // Wire up the underlying <audio> element once.
  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    audioRef.current = audio;

    const onTime = () => setCurrentTime(audio.currentTime);
    const onLoaded = () => setDuration(audio.duration || 0);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("loadedmetadata", onLoaded);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("loadedmetadata", onLoaded);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.pause();
    };
  }, []);

  // Periodically persist listening progress for "Continue Listening".
  useEffect(() => {
    if (!track || !isPlaying) return;
    const interval = setInterval(() => {
      const audio = audioRef.current;
      if (!audio) return;
      recordChapterPlayed(
        {
          chapterId: track.chapterId,
          bookId: track.bookId,
          bookTitle: track.bookTitle,
          chapterNumber: track.chapterNumber,
          chapterTitle: track.chapterTitle,
          artworkUrl: track.artworkUrl,
          audioUrl: track.audioUrl,
        },
        audio.currentTime
      );
    }, 5000);
    return () => clearInterval(interval);
  }, [track, isPlaying]);

  // Media Session API — lock screen / notification controls on mobile.
  useEffect(() => {
    if (!("mediaSession" in navigator) || !track) return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.chapterTitle,
      artist: track.bookTitle,
      album: "The Light's Revival",
      artwork: track.artworkUrl
        ? [{ src: track.artworkUrl, sizes: "512x512", type: "image/jpeg" }]
        : [],
    });
    navigator.mediaSession.setActionHandler("play", () => togglePlay());
    navigator.mediaSession.setActionHandler("pause", () => togglePlay());
    navigator.mediaSession.setActionHandler("seekbackward", () => skip(-15));
    navigator.mediaSession.setActionHandler("seekforward", () => skip(30));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track]);

  function playTrack(newTrack: AudioTrack) {
    const audio = audioRef.current;
    if (!audio) return;

    if (track?.chapterId !== newTrack.chapterId) {
      audio.src = newTrack.audioUrl;
      setTrack(newTrack);
    }
    audio.play();
  }

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio || !track) return;
    if (audio.paused) audio.play();
    else audio.pause();
  }

  function seek(seconds: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, Math.min(seconds, audio.duration || 0));
  }

  function skip(deltaSeconds: number) {
    const audio = audioRef.current;
    if (!audio) return;
    seek(audio.currentTime + deltaSeconds);
  }

  function setRate(rate: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = rate;
    setPlaybackRate(rate);
  }

  function closePlayer() {
    const audio = audioRef.current;
    if (audio) audio.pause();
    setTrack(null);
    setIsExpanded(false);
  }

  return (
    <AudioPlayerContext.Provider
      value={{
        track,
        isPlaying,
        currentTime,
        duration,
        playbackRate,
        isExpanded,
        playTrack,
        togglePlay,
        seek,
        skip,
        setRate,
        setExpanded: setIsExpanded,
        closePlayer,
      }}
    >
      {children}
    </AudioPlayerContext.Provider>
  );
}

export function useAudioPlayer(): AudioPlayerContextValue {
  const ctx = useContext(AudioPlayerContext);
  if (!ctx) throw new Error("useAudioPlayer must be used within AudioPlayerProvider");
  return ctx;
}

export const PLAYBACK_RATES = RATES;
