"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, BookOpen, Sparkles, FileText } from "lucide-react";
import { getAllBooksAdmin } from "@/lib/books";
import { getAllChaptersAdmin } from "@/lib/chapters";
import { getAllTopicsAdmin } from "@/lib/topics";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    books: 0,
    publishedBooks: 0,
    chapters: 0,
    publishedChapters: 0,
    topics: 0,
    publishedTopics: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [books, chapters, topics] = await Promise.all([
        getAllBooksAdmin(),
        getAllChaptersAdmin(),
        getAllTopicsAdmin(),
      ]);
      setStats({
        books: books.length,
        publishedBooks: books.filter((b) => b.published).length,
        chapters: chapters.length,
        publishedChapters: chapters.filter((c) => c.published).length,
        topics: topics.length,
        publishedTopics: topics.filter((t) => t.published).length,
      });
      setLoading(false);
    })();
  }, []);

  return (
    <div>
      <h1 className="mb-1 font-display text-2xl text-bone">Dashboard</h1>
      <p className="mb-6 text-sm text-mist">An overview of your content.</p>

      <div className="mb-8 grid grid-cols-3 gap-3">
        <StatCard icon={BookOpen} label="Books" value={stats.books} published={stats.publishedBooks} loading={loading} />
        <StatCard icon={FileText} label="Chapters" value={stats.chapters} published={stats.publishedChapters} loading={loading} />
        <StatCard icon={Sparkles} label="Topics" value={stats.topics} published={stats.publishedTopics} loading={loading} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link href="/admin/books" className="glass flex items-center gap-3 rounded-2xl p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-dim/40 text-amethyst">
            <Plus size={18} />
          </span>
          <div>
            <p className="text-sm font-medium text-bone">Manage Books</p>
            <p className="text-xs text-mist">Create a book, then add chapters with scripture, audio, and a summary.</p>
          </div>
        </Link>
        <Link href="/admin/topics" className="glass flex items-center gap-3 rounded-2xl p-4">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-dim/40 text-amethyst">
            <Plus size={18} />
          </span>
          <div>
            <p className="text-sm font-medium text-bone">Manage Topics</p>
            <p className="text-xs text-mist">Create devotional topics and link related chapters.</p>
          </div>
        </Link>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  published,
  loading,
}: {
  icon: typeof BookOpen;
  label: string;
  value: number;
  published: number;
  loading: boolean;
}) {
  return (
    <div className="glass rounded-2xl p-4">
      <Icon size={16} className="mb-2 text-amethyst" />
      <p className="text-2xl font-semibold text-bone">{loading ? "–" : value}</p>
      <p className="text-xs text-mist">{label}</p>
      {!loading && <p className="mt-1 text-[11px] text-violet-bright">{published} published</p>}
    </div>
  );
}
