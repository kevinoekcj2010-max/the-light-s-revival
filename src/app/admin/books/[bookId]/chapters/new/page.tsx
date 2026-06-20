"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { ChapterForm } from "@/components/admin/forms/ChapterForm";

export default function NewChapterPage() {
  const params = useParams<{ bookId: string }>();
  const router = useRouter();

  return (
    <div>
      <Link
        href={`/admin/books/${params.bookId}`}
        className="mb-4 flex items-center gap-1 text-sm text-mist"
      >
        <ChevronLeft size={16} /> Back to Book
      </Link>
      <h1 className="mb-6 font-display text-2xl text-bone">New Chapter</h1>
      <ChapterForm
        bookId={params.bookId}
        onSaved={(chapterId) => router.replace(`/admin/books/${params.bookId}/chapters/${chapterId}`)}
      />
    </div>
  );
}
