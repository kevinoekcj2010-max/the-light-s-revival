import Link from "next/link";
import { Play } from "lucide-react";
import type { Chapter, ChapterWithBook } from "@/types";

export function ChapterListItem({ chapter }: { chapter: Chapter | ChapterWithBook }) {
  const bookTitle = "bookTitle" in chapter ? chapter.bookTitle : null;

  return (
    <Link
      href={`/study/${chapter.id}`}
      className="glass flex items-center justify-between rounded-xl px-4 py-3"
    >
      <div>
        <p className="text-sm font-medium text-bone">
          {bookTitle ? `${bookTitle} · Chapter ${chapter.chapterNumber}` : `Chapter ${chapter.chapterNumber}`}
        </p>
        <p className="text-xs text-mist">{chapter.title}</p>
      </div>
      {chapter.audioUrl && (
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-dim/40 text-amethyst">
          <Play size={14} fill="currentColor" />
        </span>
      )}
    </Link>
  );
}
