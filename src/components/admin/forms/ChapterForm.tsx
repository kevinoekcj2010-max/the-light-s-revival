"use client";

import { useState } from "react";
import { createChapter, updateChapter } from "@/lib/chapters";
import { ArtworkUploader } from "@/components/admin/ArtworkUploader";
import { AudioUploader } from "@/components/admin/AudioUploader";
import { Field, TextInput, TextArea, Toggle, SubmitButton } from "@/components/admin/FormFields";
import type { Chapter, ScriptureVerse } from "@/types";

function versesToText(verses: ScriptureVerse[]): string {
  return verses.map((v) => v.text).join("\n");
}

function textToVerses(text: string): ScriptureVerse[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((text, i) => ({ verse: i + 1, text }));
}

function listToText(items: string[]): string {
  return items.join("\n");
}

function textToList(text: string): string[] {
  return text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

export function ChapterForm({
  bookId,
  chapter,
  onSaved,
}: {
  bookId: string;
  chapter?: Chapter;
  onSaved: (chapterId: string) => void;
}) {
  const [chapterNumber, setChapterNumber] = useState(chapter?.chapterNumber ?? 1);
  const [title, setTitle] = useState(chapter?.title ?? "");
  const [artworkUrl, setArtworkUrl] = useState(chapter?.artworkUrl ?? "");
  const [scriptureText, setScriptureText] = useState(
    chapter ? versesToText(chapter.scripture) : ""
  );
  const [audioUrl, setAudioUrl] = useState<string | null>(chapter?.audioUrl ?? null);
  const [overview, setOverview] = useState(chapter?.summary.overview ?? "");
  const [keyLessonsText, setKeyLessonsText] = useState(
    chapter ? listToText(chapter.summary.keyLessons) : ""
  );
  const [practicalApplication, setPracticalApplication] = useState(
    chapter?.summary.practicalApplication ?? ""
  );
  const [published, setPublished] = useState(chapter?.published ?? false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = {
        bookId,
        chapterNumber,
        title,
        artworkUrl,
        scripture: textToVerses(scriptureText),
        summary: {
          overview,
          keyLessons: textToList(keyLessonsText),
          practicalApplication,
        },
        audioUrl,
        audioDurationSeconds: chapter?.audioDurationSeconds ?? null,
        published,
      };

      if (chapter) {
        await updateChapter(chapter.id, data);
        onSaved(chapter.id);
      } else {
        const id = await createChapter(data);
        onSaved(id);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="glass space-y-4 rounded-2xl p-4">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-amethyst">
          Chapter Details
        </h3>
        <Field label="Artwork">
          <ArtworkUploader value={artworkUrl} onChange={setArtworkUrl} />
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Chapter #">
            <TextInput
              type="number"
              min={1}
              required
              value={chapterNumber}
              onChange={(e) => setChapterNumber(Number(e.target.value))}
            />
          </Field>
          <div className="col-span-2">
            <Field label="Title">
              <TextInput required value={title} onChange={(e) => setTitle(e.target.value)} />
            </Field>
          </div>
        </div>
      </div>

      <div className="glass space-y-3 rounded-2xl p-4">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-amethyst">Scripture</h3>
        <Field label="Verse text" hint="One verse per line — verses are numbered automatically in order.">
          <TextArea
            rows={10}
            value={scriptureText}
            onChange={(e) => setScriptureText(e.target.value)}
            placeholder={"In the beginning God created the heavens and the earth.\nNow the earth was formless and empty…"}
          />
        </Field>
      </div>

      <div className="glass space-y-3 rounded-2xl p-4">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-amethyst">Podcast Audio</h3>
        <AudioUploader value={audioUrl} onChange={setAudioUrl} />
      </div>

      <div className="glass space-y-4 rounded-2xl p-4">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-amethyst">Summary</h3>
        <Field label="Chapter Overview">
          <TextArea rows={3} value={overview} onChange={(e) => setOverview(e.target.value)} />
        </Field>
        <Field label="Key Lessons" hint="One lesson per line.">
          <TextArea rows={4} value={keyLessonsText} onChange={(e) => setKeyLessonsText(e.target.value)} />
        </Field>
        <Field label="Practical Application">
          <TextArea
            rows={3}
            value={practicalApplication}
            onChange={(e) => setPracticalApplication(e.target.value)}
          />
        </Field>
      </div>

      <Toggle checked={published} onChange={setPublished} label="Published" />

      <SubmitButton disabled={submitting}>
        {submitting ? "Saving…" : chapter ? "Save Changes" : "Create Chapter"}
      </SubmitButton>
    </form>
  );
}
