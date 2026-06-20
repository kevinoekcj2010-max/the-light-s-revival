"use client";

import { useEffect, useState } from "react";
import { getPublishedTopics } from "@/lib/topics";
import { TopicCard } from "@/components/ui/TopicCard";
import type { Topic } from "@/types";

export default function TopicsPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getPublishedTopics()
      .then(setTopics)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="px-4 pt-6">
      <h1 className="mb-1 font-display text-2xl text-bone">Topics</h1>
      <p className="mb-6 text-sm text-mist">Devotional themes to study and reflect on.</p>

      {loading && (
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-white/5" />
          ))}
        </div>
      )}

      {!loading && topics.length === 0 && (
        <p className="text-mist">No topics have been published yet.</p>
      )}

      <div className="grid grid-cols-2 gap-4">
        {topics.map((topic) => (
          <TopicCard key={topic.id} topic={topic} size="grid" />
        ))}
      </div>
    </div>
  );
}
