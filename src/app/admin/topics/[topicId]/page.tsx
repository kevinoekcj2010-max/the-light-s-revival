"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Plus, X } from "lucide-react";
import {
  getTopicById,
  updateTopic,
  deleteTopic,
  getChapterLinksForTopic,
  linkChapterToTopic,
  unlinkChapterFromTopic,
} from "@/lib/topics";
import { getAllBooksAdmin } from "@/lib/books";
import { getAllChaptersForBookAdmin, getChapterById } from "@/lib/chapters";
import { ArtworkUploader } from "@/components/admin/ArtworkUploader";
import { Field, TextInput, TextArea, Select, Toggle, SubmitButton } from "@/components/admin/FormFields";
import { slugify } from "@/lib/utils";
import type { Topic, Book, Chapter, TopicChapterLink } from "@/types";

export default function AdminTopicEditPage() {
  const params = useParams<{ topicId: string }>();
  const router = useRouter();

  const [topic, setTopic] = useState<Topic | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [links, setLinks] = useState<TopicChapterLink[]>([]);
  const [linkedChapters, setLinkedChapters] = useState<Record<string, Chapter>>({});
  const [books, setBooks] = useState<Book[]>([]);
  const [chaptersForSelectedBook, setChaptersForSelectedBook] = useState<Chapter[]>([]);
  const [selectedBookId, setSelectedBookId] = useState("");
  const [selectedChapterId, setSelectedChapterId] = useState("");

  async function refresh() {
    const t = await getTopicById(params.topicId);
    setTopic(t);
    if (t) {
      const topicLinks = await getChapterLinksForTopic(t.id);
      setLinks(topicLinks);
      const chapterMap: Record<string, Chapter> = {};
      await Promise.all(
        topicLinks.map(async (link) => {
          const c = await getChapterById(link.chapterId);
          if (c) chapterMap[link.chapterId] = c;
        })
      );
      setLinkedChapters(chapterMap);
    }
    setLoading(false);
  }

  useEffect(() => {
    refresh();
    getAllBooksAdmin().then(setBooks);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.topicId]);

  useEffect(() => {
    if (!selectedBookId) {
      setChaptersForSelectedBook([]);
      return;
    }
    getAllChaptersForBookAdmin(selectedBookId).then(setChaptersForSelectedBook);
  }, [selectedBookId]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!topic) return;
    setSaving(true);
    try {
      await updateTopic(topic.id, {
        title: topic.title,
        slug: topic.slug,
        description: topic.description,
        artworkUrl: topic.artworkUrl,
        relatedScriptures: topic.relatedScriptures,
        published: topic.published,
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!topic) return;
    if (!confirm(`Delete "${topic.title}"?`)) return;
    await deleteTopic(topic.id);
    router.push("/admin/topics");
  }

  async function handleLinkChapter() {
    if (!topic || !selectedChapterId) return;
    await linkChapterToTopic(topic.id, selectedChapterId);
    setSelectedChapterId("");
    refresh();
  }

  async function handleUnlink(linkId: string) {
    await unlinkChapterFromTopic(linkId);
    refresh();
  }

  if (loading) return <div className="h-40 animate-pulse rounded-2xl bg-white/5" />;
  if (!topic) return <p className="text-mist">Topic not found.</p>;

  return (
    <div>
      <Link href="/admin/topics" className="mb-4 flex items-center gap-1 text-sm text-mist">
        <ChevronLeft size={16} /> Back to Topics
      </Link>

      <form onSubmit={handleSave} className="glass mb-8 space-y-4 rounded-2xl p-4">
        <Field label="Artwork">
          <ArtworkUploader
            kind="topic"
            value={topic.artworkUrl}
            onChange={(url) => setTopic({ ...topic, artworkUrl: url })}
          />
        </Field>
        <Field label="Title">
          <TextInput required value={topic.title} onChange={(e) => setTopic({ ...topic, title: e.target.value })} />
        </Field>
        <Field label="URL Slug">
          <TextInput
            required
            value={topic.slug}
            onChange={(e) => setTopic({ ...topic, slug: slugify(e.target.value) })}
          />
        </Field>
        <Field label="Description">
          <TextArea rows={3} value={topic.description} onChange={(e) => setTopic({ ...topic, description: e.target.value })} />
        </Field>
        <Field label="Related Scriptures" hint="One reference per line, e.g. James 1:5">
          <TextArea
            rows={3}
            value={topic.relatedScriptures.join("\n")}
            onChange={(e) =>
              setTopic({
                ...topic,
                relatedScriptures: e.target.value.split("\n").map((s) => s.trim()).filter(Boolean),
              })
            }
          />
        </Field>
        <Toggle checked={topic.published} onChange={(v) => setTopic({ ...topic, published: v })} label="Published" />
        <SubmitButton disabled={saving}>{saving ? "Saving…" : "Save Changes"}</SubmitButton>
      </form>

      <div className="glass mb-6 space-y-4 rounded-2xl p-4">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-amethyst">
          Linked Chapters
        </h3>

        {links.length === 0 ? (
          <p className="text-sm text-mist">No chapters linked yet.</p>
        ) : (
          <div className="space-y-2">
            {links.map((link) => {
              const chapter = linkedChapters[link.chapterId];
              return (
                <div key={link.id} className="flex items-center justify-between rounded-lg border border-violet-dim/30 px-3 py-2">
                  <span className="text-sm text-bone">
                    {chapter ? `Chapter ${chapter.chapterNumber} · ${chapter.title}` : "Loading…"}
                  </span>
                  <button onClick={() => handleUnlink(link.id)} className="text-mist">
                    <X size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 pt-2">
          <Select value={selectedBookId} onChange={(e) => setSelectedBookId(e.target.value)}>
            <option value="">Choose a book…</option>
            {books.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title}
              </option>
            ))}
          </Select>
          <Select
            value={selectedChapterId}
            onChange={(e) => setSelectedChapterId(e.target.value)}
            disabled={!selectedBookId}
          >
            <option value="">Choose a chapter…</option>
            {chaptersForSelectedBook.map((c) => (
              <option key={c.id} value={c.id}>
                Chapter {c.chapterNumber} · {c.title}
              </option>
            ))}
          </Select>
        </div>
        <button
          type="button"
          onClick={handleLinkChapter}
          disabled={!selectedChapterId}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-violet-dim/40 py-2 text-xs text-amethyst disabled:opacity-50"
        >
          <Plus size={14} />
          Link Chapter
        </button>
      </div>

      <button onClick={handleDelete} className="text-xs text-red-400">
        Delete this topic
      </button>
    </div>
  );
}
