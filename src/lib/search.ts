/**
 * search.ts
 *
 * Client-side search across books, chapters, and topics.
 *
 * Firestore doesn't support native full-text search, so we fetch all
 * published content and filter locally. This is fast and free for a
 * library of typical Bible study size (< 2000 documents).
 *
 * If the library grows very large in future, swap the fetch calls below
 * for an Algolia / Typesense integration without changing the UI.
 */

import { collection, getDocs, query, where, orderBy } from "firebase/firestore";
import { db } from "./firebase";
import type { Book, Chapter, Topic } from "@/types";

export interface SearchResults {
  books: Book[];
  chapters: ChapterResult[];
  topics: Topic[];
}

export interface ChapterResult extends Chapter {
  bookTitle: string;
  bookSlug: string;
}

function normalize(s: string) {
  return s.toLowerCase().trim();
}

function matches(haystack: string, needle: string) {
  return normalize(haystack).includes(normalize(needle));
}

let cachedBooks: Book[] | null = null;
let cachedChapters: ChapterResult[] | null = null;
let cachedTopics: Topic[] | null = null;

/** Clears the in-memory cache — call after admin publishes new content. */
export function clearSearchCache() {
  cachedBooks = null;
  cachedChapters = null;
  cachedTopics = null;
}

async function loadBooks(): Promise<Book[]> {
  if (cachedBooks) return cachedBooks;
  const snap = await getDocs(
    query(collection(db, "books"), where("published", "==", true), orderBy("order"))
  );
  cachedBooks = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as Book));
  return cachedBooks;
}

async function loadChapters(books: Book[]): Promise<ChapterResult[]> {
  if (cachedChapters) return cachedChapters;
  const bookMap = Object.fromEntries(books.map((b) => [b.id, b]));
  const snap = await getDocs(
    query(collection(db, "chapters"), where("published", "==", true))
  );
  cachedChapters = snap.docs.map((d) => {
    const data = d.data() as any;
    const book = bookMap[data.bookId];
    return {
      id: d.id,
      ...data,
      bookTitle: book?.title ?? "",
      bookSlug: book?.slug ?? "",
    } as ChapterResult;
  });
  return cachedChapters;
}

async function loadTopics(): Promise<Topic[]> {
  if (cachedTopics) return cachedTopics;
  const snap = await getDocs(
    query(collection(db, "topics"), where("published", "==", true), orderBy("title"))
  );
  cachedTopics = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) } as Topic));
  return cachedTopics;
}

/**
 * Search published content for `queryString`.
 * Returns up to 5 books, 10 chapters, and 5 topics.
 */
export async function search(queryString: string): Promise<SearchResults> {
  const q = queryString.trim();

  if (!q) return { books: [], chapters: [], topics: [] };

  const books = await loadBooks();
  const chapters = await loadChapters(books);
  const topics = await loadTopics();

  const matchedBooks = books
    .filter(
      (b) =>
        matches(b.title, q) ||
        matches(b.description ?? "", q)
    )
    .slice(0, 5);

  const matchedChapters = chapters
    .filter(
      (c) =>
        matches(c.title, q) ||
        matches(c.bookTitle, q) ||
        matches(String(c.chapterNumber), q) ||
        matches(c.summary?.overview ?? "", q) ||
        c.scripture?.some?.((v: { text: string }) => matches(v.text, q))
    )
    .slice(0, 10);

  const matchedTopics = topics
    .filter(
      (t) =>
        matches(t.title, q) ||
        matches(t.description ?? "", q) ||
        t.relatedScriptures?.some?.((r: string) => matches(r, q))
    )
    .slice(0, 5);

  return { books: matchedBooks, chapters: matchedChapters, topics: matchedTopics };
}
