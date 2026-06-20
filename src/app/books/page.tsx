"use client";

import { useEffect, useState } from "react";
import { getPublishedBooks } from "@/lib/books";
import { BookCard } from "@/components/ui/BookCard";
import type { Book } from "@/types";

export default function BooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublishedBooks()
      .then(setBooks)
      .finally(() => setLoading(false));
  }, []);

  const oldTestament = books.filter((b) => b.testament === "old");
  const newTestament = books.filter((b) => b.testament === "new");

  return (
    <div className="px-4 pt-6">
      <h1 className="mb-6 font-display text-2xl text-bone">Books</h1>

      {loading && (
        <div className="grid grid-cols-3 gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-xl bg-white/5" />
          ))}
        </div>
      )}

      {!loading && books.length === 0 && (
        <p className="text-mist">No books have been published yet.</p>
      )}

      {oldTestament.length > 0 && (
        <BookGrid title="Old Testament" books={oldTestament} />
      )}
      {newTestament.length > 0 && (
        <BookGrid title="New Testament" books={newTestament} />
      )}
    </div>
  );
}

function BookGrid({ title, books }: { title: string; books: Book[] }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-mist">
        {title}
      </h2>
      <div className="grid grid-cols-3 gap-4">
        {books.map((book) => (
          <BookCard key={book.id} book={book} size="sm" layout="grid" />
        ))}
      </div>
    </section>
  );
}
