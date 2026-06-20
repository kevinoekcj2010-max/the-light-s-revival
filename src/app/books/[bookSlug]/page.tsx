"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { getBookBySlug } from "@/lib/books";
import { getPublishedChaptersForBook } from "@/lib/chapters";
import { ChapterListItem } from "@/components/ui/ChapterListItem";
import { recordChapterOpened } from "@/lib/library";
import type { Book, Chapter } from "@/types";

export default function BookDetailPage() {
  const params = useParams<{ bookSlug: string }>();
  const [book, setBook] = useState<Book | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const b = await getBookBySlug(params.bookSlug);
      setBook(b);
      if (b) {
        const c = await getPublishedChaptersForBook(b.id);
        setChapters(c);
      }
      setLoading(false);
    })();
  }, [params.bookSlug]);

  if (loading) {
    return (
      <div className="px-4 pt-6">
        <div className="aspect-[16/10] w-full animate-pulse rounded-3xl bg-white/5" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="px-4 pt-10 text-center text-mist">
        This book couldn&apos;t be found.
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-[16/11] w-full">
        {book.artworkUrl && (
          <Image src={book.artworkUrl} alt={book.title} fill priority className="object-cover" />
        )}
        <div className="absolute inset-0 bg-violet-fade" />
        <div className="absolute inset-x-0 bottom-0 p-5">
          <h1 className="font-display text-3xl text-bone">{book.title}</h1>
        </div>
      </div>

      <div className="px-4 pt-5">
        {book.description && (
          <p className="mb-6 text-sm leading-relaxed text-mist">{book.description}</p>
        )}

        <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-mist">
          Chapters
        </h2>

        {chapters.length === 0 ? (
          <p className="text-mist">No chapters published yet.</p>
        ) : (
          <div className="space-y-2">
            {chapters.map((chapter) => (
              <div
                key={chapter.id}
                onClick={() =>
                  recordChapterOpened({
                    chapterId: chapter.id,
                    bookId: book.id,
                    bookTitle: book.title,
                    chapterNumber: chapter.chapterNumber,
                    chapterTitle: chapter.title,
                    artworkUrl: chapter.artworkUrl,
                    audioUrl: chapter.audioUrl,
                  })
                }
              >
                <ChapterListItem chapter={chapter} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
