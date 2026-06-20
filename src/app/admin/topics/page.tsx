"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Trash2, ChevronRight } from "lucide-react";
import { getAllTopicsAdmin, createTopic, deleteTopic } from "@/lib/topics";
import { ArtworkUploader } from "@/components/admin/ArtworkUploader";
import { Field, TextInput, TextArea, Toggle, SubmitButton } from "@/components/admin/FormFields";
import { slugify } from "@/lib/utils";
import type { Topic } from "@/types";

export default function AdminTopicsPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  async function refresh() {
    setTopics(await getAllTopicsAdmin());
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this topic? This cannot be undone.")) return;
    await deleteTopic(id);
    refresh();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl text-bone">Topics</h1>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-1.5 rounded-full bg-violet-bright px-4 py-2 text-sm font-semibold text-void"
        >
          <Plus size={16} />
          New Topic
        </button>
      </div>

      {showForm && (
        <NewTopicForm
          onCreated={() => {
            setShowForm(false);
            refresh();
          }}
        />
      )}

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-white/5" />
          ))}
        </div>
      ) : topics.length === 0 ? (
        <p className="text-mist">No topics yet — create your first one above.</p>
      ) : (
        <div className="space-y-2">
          {topics.map((topic) => (
            <div key={topic.id} className="glass flex items-center gap-3 rounded-xl p-3">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-plum">
                {topic.artworkUrl && <Image src={topic.artworkUrl} alt="" fill className="object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-bone">{topic.title}</p>
                <p className="text-xs text-mist">
                  {topic.published ? <span className="text-violet-bright">Published</span> : "Draft"}
                </p>
              </div>
              <button onClick={() => handleDelete(topic.id)} className="text-mist">
                <Trash2 size={16} />
              </button>
              <Link href={`/admin/topics/${topic.id}`} className="text-mist">
                <ChevronRight size={18} />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function NewTopicForm({ onCreated }: { onCreated: () => void }) {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [artworkUrl, setArtworkUrl] = useState("");
  const [scripturesText, setScripturesText] = useState("");
  const [published, setPublished] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createTopic({
        title,
        slug: slug || slugify(title),
        description,
        artworkUrl,
        relatedScriptures: scripturesText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        published,
      });
      onCreated();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="glass mb-6 space-y-4 rounded-2xl p-4">
      <Field label="Artwork">
        <ArtworkUploader kind="topic" value={artworkUrl} onChange={setArtworkUrl} />
      </Field>
      <Field label="Title">
        <TextInput
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
          placeholder="Faith"
        />
      </Field>
      <Field label="URL Slug">
        <TextInput
          required
          value={slug}
          onChange={(e) => {
            setSlug(e.target.value);
            setSlugTouched(true);
          }}
        />
      </Field>
      <Field label="Description">
        <TextArea rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>
      <Field label="Related Scriptures" hint="One reference per line, e.g. James 1:5">
        <TextArea rows={3} value={scripturesText} onChange={(e) => setScripturesText(e.target.value)} />
      </Field>
      <Toggle checked={published} onChange={setPublished} label="Published" />
      <SubmitButton disabled={submitting}>{submitting ? "Creating…" : "Create Topic"}</SubmitButton>
    </form>
  );
}
