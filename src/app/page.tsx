"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play, ChevronRight } from "lucide-react";
import { getPublishedBooks } from "@/lib/books";
import { getRecentlyAddedChapters } from "@/lib/chapters";
import { getPublishedTopics } from "@/lib/topics";
import { getContinueListening, getRecentlyOpened } from "@/lib/library";
import { BookCard } from "@/components/ui/BookCard";
import { TopicCard } from "@/components/ui/TopicCard";
import { RecentCard } from "@/components/ui/RecentCard";
import { InstallPWAButton } from "@/components/ui/InstallPWAButton";
import { NotificationBell } from "@/components/ui/NotificationBell";
import { useAudioPlayer } from "@/contexts/AudioPlayerContext";
import type { Book, Chapter, Topic, RecentEntry } from "@/types";

export default function HomePage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [recentlyAdded, setRecentlyAdded] = useState<Chapter[]>([]);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [continueListening, setContinueListening] = useState<RecentEntry[]>([]);
  const [recentlyOpened, setRecentlyOpened] = useState<RecentEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const { playTrack } = useAudioPlayer();

  useEffect(() => {
    setContinueListening(getContinueListening());
    setRecentlyOpened(getRecentlyOpened());

    (async () => {
      try {
        const [b, c, t] = await Promise.all([
          getPublishedBooks(),
          getRecentlyAddedChapters(8),
          getPublishedTopics(),
        ]);
        setBooks(b);
        setRecentlyAdded(c);
        setTopics(t);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const featured = recentlyAdded[0];
  const featuredAudioUrl = featured?.audioUrl ?? null;

  function bookTitleFor(chapter: Chapter) {
    return books.find((b) => b.id === chapter.bookId)?.title ?? "";
  }

  return (
    <div className="px-4 pt-6">
      {/* Hero */}
      <section className="relative mb-8 overflow-hidden rounded-3xl">
        <div className="living-light animate-breathe" />
        {featured ? (
          <div className="relative aspect-[4/5] w-full">
            {featured.artworkUrl && (
              <Image
                src={featured.artworkUrl}
                alt={featured.title}
                fill
                priority
                className="object-cover"
              />
            )}
            <div className="absolute inset-0 bg-violet-fade" />
            <div className="absolute inset-x-0 bottom-0 p-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-amethyst">
                Featured Teaching
              </p>
              <h1 className="mt-1 font-display text-3xl text-bone">{featured.title}</h1>
              <p className="text-sm text-mist">
                {bookTitleFor(featured)} · Chapter {featured.chapterNumber}
              </p>
              <div className="mt-4 flex items-center gap-3">
                {featuredAudioUrl && (
                  <button
                    onClick={() =>
                      playTrack({
                        chapterId: featured.id,
                        bookId: featured.bookId,
                        bookTitle: bookTitleFor(featured),
                        chapterNumber: featured.chapterNumber,
                        chapterTitle: featured.title,
                        artworkUrl: featured.artworkUrl,
                        audioUrl: featuredAudioUrl,
                      })
                    }
                    className="flex items-center gap-2 rounded-full bg-violet-bright px-5 py-2.5 text-sm font-semibold text-void shadow-glow"
                  >
                    <Play size={15} fill="currentColor" />
                    Listen
                  </button>
                )}
                <InstallPWAButton />
                <NotificationBell />
              </div>
            </div>
          </div>
        ) : (
          !loading && (
            <div className="glass flex aspect-[4/5] w-full items-center justify-center rounded-3xl p-6 text-center">
              <p className="text-mist">
                No content has been published yet. Check back soon, or sign in as an
                admin to add your first chapter.
              </p>
            </div>
          )
        )}
      </section>

      {continueListening.length > 0 && (
        <Section title="Continue Listening">
          <div className="rail">
            {continueListening.map((entry) => (
              <RecentCard key={entry.chapterId} entry={entry} />
            ))}
          </div>
        </Section>
      )}

      {recentlyAdded.length > 0 && (
        <Section title="Recently Added">
          <div className="rail">
            {recentlyAdded.map((chapter) => (
              <RecentCard
                key={chapter.id}
                entry={{
                  chapterId: chapter.id,
                  bookId: chapter.bookId,
                  bookTitle: bookTitleFor(chapter),
                  chapterNumber: chapter.chapterNumber,
                  chapterTitle: chapter.title,
                  artworkUrl: chapter.artworkUrl,
                  audioUrl: chapter.audioUrl,
                  timestamp: chapter.createdAt,
                }}
              />
            ))}
          </div>
        </Section>
      )}

      {recentlyOpened.length > 0 && (
        <Section title="Last Opened">
          <div className="rail">
            {recentlyOpened.map((entry) => (
              <RecentCard key={entry.chapterId} entry={entry} />
            ))}
          </div>
        </Section>
      )}

      {books.length > 0 && (
        <Section title="Books" href="/books">
          <div className="rail">
            {books.slice(0, 10).map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </Section>
      )}

      {topics.length > 0 && (
        <Section title="Topics" href="/topics">
          <div className="rail">
            {topics.slice(0, 10).map((topic) => (
              <TopicCard key={topic.id} topic={topic} />
            ))}
          </div>
        </Section>
      )}

      {loading && (
        <div className="space-y-3">
          <div className="h-4 w-24 animate-pulse rounded bg-white/10" />
          <div className="h-32 w-full animate-pulse rounded-2xl bg-white/5" />
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  href,
  children,
}: {
  title: string;
  href?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mb-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-display text-lg text-bone">{title}</h2>
        {href && (
          <Link href={href} className="flex items-center text-xs text-mist">
            See all <ChevronRight size={14} />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
