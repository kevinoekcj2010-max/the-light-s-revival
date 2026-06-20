"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { getChapterById } from "@/lib/chapters";
import { ChapterForm } from "@/components/admin/forms/ChapterForm";
import type { Chapter } from "@/types";

export default function EditChapterPage() {
  const params = useParams<{ bookId: string; chapterId: string }>();
  const router = useRouter();
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getChapterById(params.chapterId)
      .then(setChapter)
      .finally(() => setLoading(false));
  }, [params.chapterId]);

  return (
    <div>
      <Link
        href={`/admin/books/${params.bookId}`}
        className="mb-4 flex items-center gap-1 text-sm text-mist"
      >
        <ChevronLeft size={16} /> Back to Book
      </Link>
      <h1 className="mb-6 font-display text-2xl text-bone">Edit Chapter</h1>

      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-white/5" />
      ) : !chapter ? (
        <p className="text-mist">Chapter not found.</p>
      ) : (
        <ChapterForm
          bookId={params.bookId}
          chapter={chapter}
          onSaved={() => router.push(`/admin/books/${params.bookId}`)}
        />
      )}
    </div>
  );
}
