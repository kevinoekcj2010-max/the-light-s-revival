"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Plus, Trash2, ChevronRight } from "lucide-react";
import { getAllBooksAdmin, createBook, deleteBook } from "@/lib/books";
import { ArtworkUploader } from "@/components/admin/ArtworkUploader";
import { Field, TextInput, TextArea, Select, Toggle, SubmitButton } from "@/components/admin/FormFields";
import { slugify } from "@/lib/utils";
import type { Book } from "@/types";

export default function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  async function refresh() {
    setBooks(await getAllBooksAdmin());
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this book? Its chapters will remain but become orphaned. This cannot be undone.")) return;
    await deleteBook(id);
    refresh();
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl text-bone">Books</h1>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-1.5 rounded-full bg-violet-bright px-4 py-2 text-sm font-semibold text-void"
        >
          <Plus size={16} />
          New Book
        </button>
      </div>

      {showForm && (
        <NewBookForm
          onCreated={() => {
            setShowForm(false);
            refresh();
          }}
        />
      )}

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-white/5" />
          ))}
        </div>
      ) : books.length === 0 ? (
        <p className="text-mist">No books yet — create your first one above.</p>
      ) : (
        <div className="space-y-2">
          {books.map((book) => (
            <div key={book.id} className="glass flex items-center gap-3 rounded-xl p-3">
              <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-md bg-plum">
                {book.artworkUrl && <Image src={book.artworkUrl} alt="" fill className="object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-bone">{book.title}</p>
                <p className="text-xs text-mist">
                  {book.testament === "old" ? "Old Testament" : "New Testament"} ·{" "}
                  {book.published ? (
                    <span className="text-violet-bright">Published</span>
                  ) : (
                    "Draft"
                  )}
                </p>
              </div>
              <button onClick={() => handleDelete(book.id)} className="text-mist">
                <Trash2 size={16} />
              </button>
              <Link href={`/admin/books/${book.id}`} className="text-mist">
                <ChevronRight size={18} />
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function NewBookForm({ onCreated }: { onCreated: () => void }) {
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [artworkUrl, setArtworkUrl] = useState("");
  const [testament, setTestament] = useState<"old" | "new">("old");
  const [order, setOrder] = useState(1);
  const [published, setPublished] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createBook({
        title,
        slug: slug || slugify(title),
        description,
        artworkUrl,
        order,
        testament,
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
        <ArtworkUploader value={artworkUrl} onChange={setArtworkUrl} />
      </Field>
      <Field label="Title">
        <TextInput
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
          placeholder="Genesis"
        />
      </Field>
      <Field label="URL Slug" hint="Used in the book&apos;s web address.">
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
      <div className="grid grid-cols-2 gap-3">
        <Field label="Testament">
          <Select value={testament} onChange={(e) => setTestament(e.target.value as "old" | "new")}>
            <option value="old">Old Testament</option>
            <option value="new">New Testament</option>
          </Select>
        </Field>
        <Field label="Order">
          <TextInput
            type="number"
            value={order}
            onChange={(e) => setOrder(Number(e.target.value))}
          />
        </Field>
      </div>
      <Toggle checked={published} onChange={setPublished} label="Published" />
      <SubmitButton disabled={submitting}>{submitting ? "Creating…" : "Create Book"}</SubmitButton>
    </form>
  );
}
