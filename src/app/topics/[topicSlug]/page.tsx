"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { getTopicWithRelatedChapters } from "@/lib/topics";
import { isTopicSaved, toggleSavedTopic } from "@/lib/library";
import { ChapterListItem } from "@/components/ui/ChapterListItem";
import type { Topic, ChapterWithBook } from "@/types";

export default function TopicDetailPage() {
  const params = useParams<{ topicSlug: string }>();
  const [topic, setTopic] = useState<Topic | null>(null);
  const [chapters, setChapters] = useState<ChapterWithBook[]>([]);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const result = await getTopicWithRelatedChapters(params.topicSlug);
      if (result) {
        setTopic(result.topic);
        setChapters(result.relatedChapters);
        setSaved(isTopicSaved(result.topic.id));
      }
      setLoading(false);
    })();
  }, [params.topicSlug]);

  function handleToggleSave() {
    if (!topic) return;
    const nowSaved = toggleSavedTopic({
      topicId: topic.id,
      slug: topic.slug,
      title: topic.title,
      artworkUrl: topic.artworkUrl,
      timestamp: Date.now(),
    });
    setSaved(nowSaved);
  }

  if (loading) {
    return (
      <div className="px-4 pt-6">
        <div className="aspect-[16/10] w-full animate-pulse rounded-3xl bg-white/5" />
      </div>
    );
  }

  if (!topic) {
    return <div className="px-4 pt-10 text-center text-mist">This topic couldn&apos;t be found.</div>;
  }

  return (
    <div>
      <div className="relative aspect-[16/10] w-full">
        {topic.artworkUrl && (
          <Image src={topic.artworkUrl} alt={topic.title} fill priority className="object-cover" />
        )}
        <div className="absolute inset-0 bg-violet-fade" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5">
          <h1 className="font-display text-3xl text-bone">{topic.title}</h1>
          <button
            onClick={handleToggleSave}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-void/50 text-amethyst"
            aria-label={saved ? "Remove from saved topics" : "Save topic"}
          >
            {saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
          </button>
        </div>
      </div>

      <div className="px-4 pt-5">
        {topic.description && (
          <p className="mb-6 text-sm leading-relaxed text-mist">{topic.description}</p>
        )}

        {topic.relatedScriptures.length > 0 && (
          <section className="mb-6">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-mist">
              Related Scriptures
            </h2>
            <div className="flex flex-wrap gap-2">
              {topic.relatedScriptures.map((ref) => (
                <span
                  key={ref}
                  className="rounded-full border border-violet-dim/50 px-3 py-1 text-xs text-amethyst"
                >
                  {ref}
                </span>
              ))}
            </div>
          </section>
        )}

        <section>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-widest text-mist">
            Related Chapters &amp; Teachings
          </h2>
          {chapters.length === 0 ? (
            <p className="text-mist">No related chapters have been linked yet.</p>
          ) : (
            <div className="space-y-2">
              {chapters.map((chapter) => (
                <ChapterListItem key={chapter.id} chapter={chapter} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
