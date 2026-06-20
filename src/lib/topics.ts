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
import type { Topic, TopicChapterLink } from "@/types";

const TOPICS = "topics";
const LINKS = "topicChapters";

function toTopic(id: string, data: any): Topic {
  return {
    id,
    title: data.title,
    slug: data.slug,
    description: data.description,
    artworkUrl: data.artworkUrl ?? "",
    relatedScriptures: data.relatedScriptures ?? [],
    published: data.published ?? false,
    createdAt: data.createdAt?.toMillis?.() ?? data.createdAt ?? 0,
    updatedAt: data.updatedAt?.toMillis?.() ?? data.updatedAt ?? 0,
  };
}

export async function getPublishedTopics(): Promise<Topic[]> {
  const q = query(
    collection(db, TOPICS),
    where("published", "==", true),
    orderBy("title", "asc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => toTopic(d.id, d.data()));
}

export async function getAllTopicsAdmin(): Promise<Topic[]> {
  const q = query(collection(db, TOPICS), orderBy("title", "asc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => toTopic(d.id, d.data()));
}

export async function getTopicById(id: string): Promise<Topic | null> {
  const snap = await getDoc(doc(db, TOPICS, id));
  if (!snap.exists()) return null;
  return toTopic(snap.id, snap.data());
}

export async function getTopicBySlug(slug: string): Promise<Topic | null> {
  const q = query(collection(db, TOPICS), where("slug", "==", slug));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  return toTopic(snap.docs[0].id, snap.docs[0].data());
}

export async function createTopic(
  data: Omit<Topic, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const ref = await addDoc(collection(db, TOPICS), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateTopic(
  id: string,
  data: Partial<Omit<Topic, "id" | "createdAt">>
): Promise<void> {
  await updateDoc(doc(db, TOPICS, id), { ...data, updatedAt: serverTimestamp() });
}

export async function deleteTopic(id: string): Promise<void> {
  await deleteDoc(doc(db, TOPICS, id));
}

// ---- topic <-> chapter links ----

export async function getChapterLinksForTopic(
  topicId: string
): Promise<TopicChapterLink[]> {
  const q = query(collection(db, LINKS), where("topicId", "==", topicId));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
}

export async function linkChapterToTopic(
  topicId: string,
  chapterId: string
): Promise<void> {
  await addDoc(collection(db, LINKS), { topicId, chapterId });
}

export async function unlinkChapterFromTopic(linkId: string): Promise<void> {
  await deleteDoc(doc(db, LINKS, linkId));
}

// ---- joined view for the public Topic Detail page ----

export async function getTopicWithRelatedChapters(slug: string) {
  const topic = await getTopicBySlug(slug);
  if (!topic) return null;

  const { getChapterById } = await import("./chapters");
  const { getBookById } = await import("./books");

  const links = await getChapterLinksForTopic(topic.id);
  const relatedChapters = (
    await Promise.all(
      links.map(async (link) => {
        const chapter = await getChapterById(link.chapterId);
        if (!chapter || !chapter.published) return null;
        const book = await getBookById(chapter.bookId);
        return { ...chapter, bookTitle: book?.title ?? "", bookSlug: book?.slug ?? "" };
      })
    )
  ).filter((c): c is NonNullable<typeof c> => c !== null);

  return { topic, relatedChapters };
}
