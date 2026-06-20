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
  serverTimestamp,
} from "firebase/firestore";
import { db } from "./firebase";
import type { Book } from "@/types";

const COLLECTION = "books";

function toBook(id: string, data: any): Book {
  return {
    id,
    title: data.title,
    slug: data.slug,
    description: data.description,
    artworkUrl: data.artworkUrl ?? "",
    order: data.order ?? 0,
    testament: data.testament ?? "old",
    published: data.published ?? false,
    createdAt: data.createdAt?.toMillis?.() ?? data.createdAt ?? 0,
    updatedAt: data.updatedAt?.toMillis?.() ?? data.updatedAt ?? 0,
  };
}

/** Public: published books only, in canonical reading order. */
export async function getPublishedBooks(): Promise<Book[]> {
  const q = query(
    collection(db, COLLECTION),
    where("published", "==", true),
    orderBy("order", "asc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => toBook(d.id, d.data()));
}

/** Admin: every book regardless of publish state. */
export async function getAllBooksAdmin(): Promise<Book[]> {
  const q = query(collection(db, COLLECTION), orderBy("order", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => toBook(d.id, d.data()));
}

export async function getBookById(id: string): Promise<Book | null> {
  const snap = await getDoc(doc(db, COLLECTION, id));
  if (!snap.exists()) return null;
  return toBook(snap.id, snap.data());
}

export async function getBookBySlug(slug: string): Promise<Book | null> {
  const q = query(collection(db, COLLECTION), where("slug", "==", slug));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const d = snap.docs[0];
  return toBook(d.id, d.data());
}

export async function createBook(
  data: Omit<Book, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const ref = await addDoc(collection(db, COLLECTION), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateBook(
  id: string,
  data: Partial<Omit<Book, "id" | "createdAt">>
): Promise<void> {
  await updateDoc(doc(db, COLLECTION, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteBook(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id));
}
