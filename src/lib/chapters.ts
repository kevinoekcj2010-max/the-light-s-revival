import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit as fbLimit,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import type { Chapter } from "@/types";

const COLLECTION = "chapters";

function toChapter(id: string, data: any): Chapter {
  return {
    id,
    bookId: data.bookId,
    chapterNumber: data.chapterNumber,
    title: data.title,
    artworkUrl: data.artworkUrl ?? "",
    scripture: data.scripture ?? [],
    summary: data.summary ?? {
      overview: "",
      keyLessons: [],
      practicalApplication: "",
    },
    audioUrl: data.audioUrl ?? null,
    audioDurationSeconds: data.audioDurationSeconds ?? null,
    audioFiles: data.audioFiles ?? [],
    published: data.published ?? false,
    createdAt: data.createdAt?.toMillis?.() ?? data.createdAt ?? 0,
    updatedAt: data.updatedAt?.toMillis?.() ?? data.updatedAt ?? 0,
  };
}

export async function getPublishedChaptersForBook(
  bookId: string
): Promise<Chapter[]> {
  const q = query(
    collection(db, COLLECTION),
    where("bookId", "==", bookId),
    where("published", "==", true),
    orderBy("chapterNumber", "asc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => toChapter(d.id, d.data()));
}

export async function getAllChaptersAdmin(): Promise<Chapter[]> {
  const q = query(collection(db, COLLECTION), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => toChapter(d.id, d.data()));
}

export async function getAllChaptersForBookAdmin(
  bookId: string
): Promise<Chapter[]> {
  const q = query(
    collection(db, COLLECTION),
    where("bookId", "==", bookId),
    orderBy("chapterNumber", "asc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => toChapter(d.id, d.data()));
}

export async function getChapterById(id: string): Promise<Chapter | null> {
  const snap = await getDoc(doc(db, COLLECTION, id));
  if (!snap.exists()) return null;
  return toChapter(snap.id, snap.data());
}

export async function getRecentlyAddedChapters(
  count = 8
): Promise<Chapter[]> {
  const q = query(
    collection(db, COLLECTION),
    where("published", "==", true),
    orderBy("createdAt", "desc"),
    fbLimit(count)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => toChapter(d.id, d.data()));
}

export async function createChapter(
  data: Omit<Chapter, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const ref = await addDoc(collection(db, COLLECTION), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateChapter(
  id: string,
  data: Partial<Omit<Chapter, "id" | "createdAt">>
): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteChapter(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
