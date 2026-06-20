"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Search, X, BookOpen, FileText, Sparkles, Loader2 } from "lucide-react";
import { search } from "@/lib/search";
import type { SearchResults } from "@/lib/search";

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

const DEBOUNCE_MS = 300;

export function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResults | null>(null);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Focus input when opened
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 80);
    } else {
      setQuery("");
      setResults(null);
    }
  }, [open]);

  const runSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const r = await search(q);
      setResults(r);
    } finally {
      setLoading(false);
    }
  }, []);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setQuery(val);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => runSearch(val), DEBOUNCE_MS);
  }

  function handleClose() {
    onClose();
  }

  const hasResults =
    results &&
    (results.books.length > 0 ||
      results.chapters.length > 0 ||
      results.topics.length > 0);

  const noResults =
    results &&
    !loading &&
    results.books.length === 0 &&
    results.chapters.length === 0 &&
    results.topics.length === 0;

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-void">
      {/* Search bar */}
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3 pt-6">
        <Search size={18} className="shrink-0 text-mist" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={handleChange}
          placeholder="Search books, chapters, topics…"
          className="flex-1 bg-transparent text-base text-bone outline-none placeholder:text-mist"
        />
        {loading && <Loader2 size={16} className="shrink-0 animate-spin text-amethyst" />}
        <button
          onClick={handleClose}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-mist"
        >
          <X size={18} />
        </button>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto px-4 pb-10 pt-4">
        {/* Empty state */}
        {!query && (
          <div className="mt-12 flex flex-col items-center gap-3 text-center">
            <Search size={36} className="text-violet-dim" />
            <p className="text-sm font-medium text-bone">Search everything</p>
            <p className="max-w-[240px] text-xs leading-relaxed text-mist">
              Search by book name, chapter title, verse text, topic, or Scripture reference.
            </p>
          </div>
        )}

        {/* No results */}
        {noResults && (
          <div className="mt-12 text-center">
            <p className="text-sm font-medium text-bone">No results for &ldquo;{query}&rdquo;</p>
            <p className="mt-1 text-xs text-mist">Try a different word or check the spelling.</p>
          </div>
        )}

        {/* Books */}
        {hasResults && results.books.length > 0 && (
          <ResultSection title="Books" icon={BookOpen}>
            {results.books.map((book) => (
              <Link
                key={book.id}
                href={`/books/${book.slug}`}
                onClick={handleClose}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors active:bg-white/5"
              >
                <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-plum">
                  {book.artworkUrl && (
                    <Image src={book.artworkUrl} alt="" fill className="object-cover" />
                  )}
                  {!book.artworkUrl && (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-plum to-violet-dim">
                      <span className="font-display text-sm text-amethyst">{book.title[0]}</span>
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-bone">{book.title}</p>
                  <p className="text-xs text-mist">
                    {book.testament === "old" ? "Old Testament" : "New Testament"}
                  </p>
                </div>
              </Link>
            ))}
          </ResultSection>
        )}

        {/* Chapters */}
        {hasResults && results.chapters.length > 0 && (
          <ResultSection title="Chapters" icon={FileText}>
            {results.chapters.map((chapter) => (
              <Link
                key={chapter.id}
                href={`/study/${chapter.id}`}
                onClick={handleClose}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors active:bg-white/5"
              >
                <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-lg bg-plum">
                  {chapter.artworkUrl && (
                    <Image src={chapter.artworkUrl} alt="" fill className="object-cover" />
                  )}
                  {!chapter.artworkUrl && (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-plum to-violet-dim">
                      <span className="font-display text-xs text-amethyst">{chapter.chapterNumber}</span>
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-bone">{chapter.title}</p>
                  <p className="text-xs text-mist">
                    {chapter.bookTitle} · Chapter {chapter.chapterNumber}
                    {chapter.audioUrl && (
                      <span className="ml-1 text-violet-bright">· Audio</span>
                    )}
                  </p>
                </div>
              </Link>
            ))}
          </ResultSection>
        )}

        {/* Topics */}
        {hasResults && results.topics.length > 0 && (
          <ResultSection title="Topics" icon={Sparkles}>
            {results.topics.map((topic) => (
              <Link
                key={topic.id}
                href={`/topics/${topic.slug}`}
                onClick={handleClose}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors active:bg-white/5"
              >
                <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full bg-plum">
                  {topic.artworkUrl && (
                    <Image src={topic.artworkUrl} alt="" fill className="object-cover" />
                  )}
                  {!topic.artworkUrl && (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-dim to-plum">
                      <Sparkles size={14} className="text-amethyst" />
                    </div>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-bone">{topic.title}</p>
                  {topic.relatedScriptures?.length > 0 && (
                    <p className="truncate text-xs text-mist">
                      {topic.relatedScriptures.slice(0, 3).join(" · ")}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </ResultSection>
        )}
      </div>
    </div>
  );
}

function ResultSection({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: typeof BookOpen;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-6">
      <div className="mb-1 flex items-center gap-1.5 px-3">
        <Icon size={13} className="text-amethyst" />
        <span className="text-[11px] font-semibold uppercase tracking-widest text-amethyst">
          {title}
        </span>
      </div>
      <div className="glass rounded-2xl">{children}</div>
    </section>
  );
}
