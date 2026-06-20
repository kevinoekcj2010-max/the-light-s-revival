import Image from "next/image";
import Link from "next/link";
import type { Book } from "@/types";
import { cn } from "@/lib/utils";

export function BookCard({
  book,
  size = "md",
  layout = "rail",
}: {
  book: Book;
  size?: "sm" | "md";
  layout?: "rail" | "grid";
}) {
  const railWidth = size === "sm" ? "w-28" : "w-32";

  return (
    <Link
      href={`/books/${book.slug}`}
      className={cn("group block", layout === "rail" && `shrink-0 ${railWidth}`)}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-plum shadow-glow-sm transition-transform group-active:scale-95">
        {book.artworkUrl ? (
          <Image
            src={book.artworkUrl}
            alt={book.title}
            fill
            className="object-cover"
            sizes="160px"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-plum to-violet-dim">
            <span className="font-display text-lg text-amethyst">{book.title[0]}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-void/80 via-transparent to-transparent" />
      </div>
      <p className="mt-2 truncate text-sm font-medium text-bone">{book.title}</p>
    </Link>
  );
}
