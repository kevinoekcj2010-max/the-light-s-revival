"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getRecentlyOpened, getRecentlyPlayed, getSavedTopics } from "@/lib/library";
import { RecentCard } from "@/components/ui/RecentCard";
import type { RecentEntry, SavedTopicEntry } from "@/types";

export default function LibraryPage() {
  const [opened, setOpened] = useState<RecentEntry[]>([]);
  const [played, setPlayed] = useState<RecentEntry[]>([]);
  const [savedTopics, setSavedTopics] = useState<SavedTopicEntry[]>([]);

  useEffect(() => {
    setOpened(getRecentlyOpened());
    setPlayed(getRecentlyPlayed());
    setSavedTopics(getSavedTopics());
  }, []);

  const isEmpty = opened.length === 0 && played.length === 0 && savedTopics.length === 0;

  return (
    <div className="px-4 pt-6">
      <h1 className="mb-1 font-display text-2xl text-bone">Library</h1>
      <p className="mb-6 text-sm text-mist">Your reading and listening history, kept on this device.</p>

      {isEmpty && (
        <div className="glass rounded-2xl p-6 text-center text-mist">
          Nothing here yet — chapters and topics you open will show up in your Library.
        </div>
      )}

      {played.length > 0 && (
        <Section title="Recently Played">
          <div className="rail">
            {played.map((entry) => (
              <RecentCard key={entry.chapterId} entry={entry} />
            ))}
          </div>
        </Section>
      )}

      {opened.length > 0 && (
        <Section title="Recently Opened">
          <div className="rail">
            {opened.map((entry) => (
              <RecentCard key={entry.chapterId} entry={entry} />
            ))}
          </div>
        </Section>
      )}

      {savedTopics.length > 0 && (
        <Section title="Saved Topics">
          <div className="grid grid-cols-2 gap-4">
            {savedTopics.map((t) => (
              <Link
                key={t.topicId}
                href={`/topics/${t.slug}`}
                className="glass relative aspect-[4/3] overflow-hidden rounded-2xl"
              >
                {t.artworkUrl && (
                  <Image src={t.artworkUrl} alt={t.title} fill className="object-cover" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-void/90 to-transparent" />
                <span className="absolute bottom-2 left-3 font-display text-base text-bone">
                  {t.title}
                </span>
              </Link>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 font-display text-lg text-bone">{title}</h2>
      {children}
    </section>
  );
}
