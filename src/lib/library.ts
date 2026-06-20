import type { RecentEntry, SavedTopicEntry } from "@/types";

const RECENT_OPENED_KEY = "ttw:recentlyOpened";
const RECENT_PLAYED_KEY = "ttw:recentlyPlayed";
const SAVED_TOPICS_KEY = "ttw:savedTopics";
const MAX_ENTRIES = 20;

function isBrowser() {
  return typeof window !== "undefined";
}

function readList<T>(key: string): T[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function writeList<T>(key: string, list: T[]) {
  if (!isBrowser()) return;
  window.localStorage.setItem(key, JSON.stringify(list.slice(0, MAX_ENTRIES)));
}

function upsertRecent(key: string, entry: RecentEntry) {
  const list = readList<RecentEntry>(key).filter(
    (e) => e.chapterId !== entry.chapterId
  );
  list.unshift(entry);
  writeList(key, list);
}

export function recordChapterOpened(entry: Omit<RecentEntry, "timestamp">) {
  upsertRecent(RECENT_OPENED_KEY, { ...entry, timestamp: Date.now() });
}

export function recordChapterPlayed(
  entry: Omit<RecentEntry, "timestamp">,
  progressSeconds?: number
) {
  upsertRecent(RECENT_PLAYED_KEY, {
    ...entry,
    timestamp: Date.now(),
    progressSeconds,
  });
}

export function getRecentlyOpened(): RecentEntry[] {
  return readList<RecentEntry>(RECENT_OPENED_KEY);
}

export function getRecentlyPlayed(): RecentEntry[] {
  return readList<RecentEntry>(RECENT_PLAYED_KEY);
}

/** Chapters with playback progress that hasn't finished — for "Continue Listening". */
export function getContinueListening(): RecentEntry[] {
  return getRecentlyPlayed().filter(
    (e) => (e.progressSeconds ?? 0) > 5
  );
}

export function toggleSavedTopic(entry: SavedTopicEntry): boolean {
  const list = readList<SavedTopicEntry>(SAVED_TOPICS_KEY);
  const exists = list.some((t) => t.topicId === entry.topicId);
  const next = exists
    ? list.filter((t) => t.topicId !== entry.topicId)
    : [{ ...entry, timestamp: Date.now() }, ...list];
  writeList(SAVED_TOPICS_KEY, next);
  return !exists; // returns whether it is now saved
}

export function isTopicSaved(topicId: string): boolean {
  return readList<SavedTopicEntry>(SAVED_TOPICS_KEY).some(
    (t) => t.topicId === topicId
  );
}

export function getSavedTopics(): SavedTopicEntry[] {
  return readList<SavedTopicEntry>(SAVED_TOPICS_KEY);
}
