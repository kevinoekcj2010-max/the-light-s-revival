// Core content types — mirrors the Firestore schema described in the project spec.

export interface Book {
  id: string;
  title: string;
  slug: string;
  description: string;
  artworkUrl: string;
  order: number;
  testament: "old" | "new";
  published: boolean;
  createdAt: number;
  updatedAt: number;
}

/** A single audio track inside a chapter. Chapters can have many of these. */
export interface ChapterAudio {
  /** Client-generated UUID so React can key on it */
  id: string;
  /** e.g. "Part 1", "Full Teaching", "Youth Version" */
  title: string;
  url: string;
  durationSeconds: number | null;
}

export interface Chapter {
  id: string;
  bookId: string;
  chapterNumber: number;
  title: string;
  artworkUrl: string;
  scripture: ScriptureVerse[];
  summary: ChapterSummary;
  /** Legacy single-audio field — kept for backwards compat with old documents */
  audioUrl: string | null;
  audioDurationSeconds: number | null;
  /** New: multiple audio tracks per chapter */
  audioFiles: ChapterAudio[];
  published: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface ScriptureVerse {
  verse: number;
  text: string;
}

export interface ChapterSummary {
  overview: string;
  keyLessons: string[];
  practicalApplication: string;
}

export interface Topic {
  id: string;
  title: string;
  slug: string;
  description: string;
  artworkUrl: string;
  relatedScriptures: string[]; // free-text refs, e.g. "James 1:5"
  published: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface TopicChapterLink {
  id: string;
  topicId: string;
  chapterId: string;
}

// ---- denormalized view models used by the UI (joined client-side) ----

export interface ChapterWithBook extends Chapter {
  bookTitle: string;
  bookSlug: string;
}

export interface TopicWithRelated extends Topic {
  relatedChapters: ChapterWithBook[];
}

// ---- local-device persistence (Library page) ----
// Stored in localStorage since accounts are optional — see src/lib/library.ts

export interface RecentEntry {
  chapterId: string;
  bookId: string;
  bookTitle: string;
  chapterNumber: number;
  chapterTitle: string;
  artworkUrl: string;
  audioUrl?: string | null;
  timestamp: number;
  /** seconds into the audio, used to resume "Continue Listening" */
  progressSeconds?: number;
}

export interface SavedTopicEntry {
  topicId: string;
  slug: string;
  title: string;
  artworkUrl: string;
  timestamp: number;
}
