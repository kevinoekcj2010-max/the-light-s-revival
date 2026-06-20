"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Plus, Trash2, ChevronRight, ChevronLeft } from "lucide-react";
import { getBookById, updateBook, deleteBook } from "@/lib/books";
import { getAllChaptersForBookAdmin, deleteChapter } from "@/lib/chapters";
import { ArtworkUploader } from "@/components/admin/ArtworkUploader";
import { Field, TextInput, TextArea, Select, Toggle, SubmitButton } from "@/components/admin/FormFields";
import { slugify } from "@/lib/utils";
import type { Book, Chapter } from "@/types";

export default function AdminBookEditPage() {
  const params = useParams<{ bookId: string }>();
  const router = useRouter();
  const [book, setBook] = useState<Book | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function refresh() {
    const b = await getBookById(params.bookId);
    setBook(b);
    if (b) setChapters(await getAllChaptersForBookAdmin(b.id));
    setLoading(false);
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.bookId]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!book) return;
    setSaving(true);
    try {
      await updateBook(book.id, {
        title: book.title,
        slug: book.slug,
        description: book.description,
        artworkUrl: book.artworkUrl,
        testament: book.testament,
        order: book.order,
        published: book.published,
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteBook() {
    if (!book) return;
    if (!confirm(`Delete "${book.title}"? Its chapters will remain but become orphaned.`)) return;
    await deleteBook(book.id);
    router.push("/admin/books");
  }

  async function handleDeleteChapter(id: string) {
    if (!confirm("Delete this chapter? This cannot be undone.")) return;
    await deleteChapter(id);
    refresh();
  }

  if (loading) {
    return <div className="h-40 animate-pulse rounded-2xl bg-white/5" />;
  }

  if (!book) {
    return <p className="text-mist">Book not found.</p>;
  }

  return (
    <div>
      <Link href="/admin/books" className="mb-4 flex items-center gap-1 text-sm text-mist">
        <ChevronLeft size={16} /> Back to Books
      </Link>

      <form onSubmit={handleSave} className="glass mb-8 space-y-4 rounded-2xl p-4">
        <Field label="Artwork">
          <ArtworkUploader
            value={book.artworkUrl}
            onChange={(url) => setBook({ ...book, artworkUrl: url })}
          />
        </Field>
        <Field label="Title">
          <TextInput
            required
            value={book.title}
            onChange={(e) => setBook({ ...book, title: e.target.value })}
          />
        </Field>
        <Field label="URL Slug">
          <TextInput
            required
            value={book.slug}
            onChange={(e) => setBook({ ...book, slug: slugify(e.target.value) })}
          />
        </Field>
        <Field label="Description">
          <TextArea
            rows={3}
            value={book.description}
            onChange={(e) => setBook({ ...book, description: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Testament">
            <Select
              value={book.testament}
              onChange={(e) => setBook({ ...book, testament: e.target.value as "old" | "new" })}
            >
              <option value="old">Old Testament</option>
              <option value="new">New Testament</option>
            </Select>
          </Field>
          <Field label="Order">
            <TextInput
              type="number"
              value={book.order}
              onChange={(e) => setBook({ ...book, order: Number(e.target.value) })}
            />
          </Field>
        </div>
        <Toggle
          checked={book.published}
          onChange={(v) => setBook({ ...book, published: v })}
          label="Published"
        />
        <SubmitButton disabled={saving}>{saving ? "Saving…" : "Save Changes"}</SubmitButton>
      </form>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg text-bone">Chapters</h2>
        <Link
          href={`/admin/books/${book.id}/chapters/new`}
          className="flex items-center gap-1.5 rounded-full bg-violet-bright px-3 py-1.5 text-xs font-semibold text-void"
        >
          <Plus size={14} />
          New Chapter
        </Link>
      </div>

      {chapters.length === 0 ? (
        <p className="text-mist">No chapters yet.</p>
      ) : (
        <div className="space-y-2">
          {chapters.map((chapter) => (
            <div key={chapter.id} className="glass flex items-center gap-3 rounded-xl p-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-bone">
                  Chapter {chapter.chapterNumber} · {chapter.title}
                </p>
                <p className="text-xs text-mist">
                  {chapter.published ? (
                    <span className="text-violet-bright">Published</span>
                  ) : (
                    "Draft"
                  )}
                  {chapter.audioUrl ? " · Audio added" : " · No audio"}
                </p>
              </div>
              <button onClick={() => handleDeleteChapter(chapter.id)} className="text-mist">
                <Trash2 size={16} />
              </button>
              <Link href={`/admin/books/${book.id}/chapters/${chapter.id}`} className="text-mist">
                <ChevronRight size={18} />
              </Link>
            </div>
          ))}
        </div>
      )}

      <button onClick={handleDeleteBook} className="mt-10 text-xs text-red-400">
        Delete this book
      </button>
    </div>
  );
}
