"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ref, listAll, getDownloadURL, deleteObject } from "firebase/storage";
import { Trash2, Image as ImageIcon, Music } from "lucide-react";
import { storage } from "@/lib/firebase";

interface MediaFile {
  path: string;
  url: string;
  name: string;
}

const FOLDERS = ["artwork", "topics", "audio"] as const;

export default function AdminMediaPage() {
  const [files, setFiles] = useState<Record<string, MediaFile[]>>({
    artwork: [],
    topics: [],
    audio: [],
  });
  const [loading, setLoading] = useState(true);

  async function refresh() {
    setLoading(true);
    const result: Record<string, MediaFile[]> = { artwork: [], topics: [], audio: [] };
    await Promise.all(
      FOLDERS.map(async (folder) => {
        try {
          const listRef = ref(storage, folder);
          const res = await listAll(listRef);
          result[folder] = await Promise.all(
            res.items.map(async (itemRef) => ({
              path: itemRef.fullPath,
              url: await getDownloadURL(itemRef),
              name: itemRef.name,
            }))
          );
        } catch {
          result[folder] = [];
        }
      })
    );
    setFiles(result);
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleDelete(path: string) {
    if (!confirm("Delete this file permanently? Any chapter, book, or topic referencing it will show a broken image/audio link.")) return;
    await deleteObject(ref(storage, path));
    refresh();
  }

  return (
    <div>
      <h1 className="mb-1 font-display text-2xl text-bone">Media Library</h1>
      <p className="mb-6 text-sm text-mist">
        Files uploaded through book, chapter, and topic forms. Deleting here does not
        automatically remove references in your content — update those separately.
      </p>

      {loading ? (
        <div className="grid grid-cols-3 gap-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <div key={i} className="aspect-square animate-pulse rounded-xl bg-white/5" />
          ))}
        </div>
      ) : (
        <>
          <MediaSection title="Book & Chapter Artwork" icon={ImageIcon} files={files.artwork} onDelete={handleDelete} isImage />
          <MediaSection title="Topic Artwork" icon={ImageIcon} files={files.topics} onDelete={handleDelete} isImage />
          <MediaSection title="Podcast Audio" icon={Music} files={files.audio} onDelete={handleDelete} isImage={false} />
        </>
      )}
    </div>
  );
}

function MediaSection({
  title,
  icon: Icon,
  files,
  onDelete,
  isImage,
}: {
  title: string;
  icon: typeof ImageIcon;
  files: MediaFile[];
  onDelete: (path: string) => void;
  isImage: boolean;
}) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-mist">
        <Icon size={14} />
        {title} ({files.length})
      </h2>

      {files.length === 0 ? (
        <p className="text-sm text-mist">No files uploaded here yet.</p>
      ) : isImage ? (
        <div className="grid grid-cols-3 gap-3">
          {files.map((file) => (
            <div key={file.path} className="group relative aspect-square overflow-hidden rounded-xl bg-plum">
              <Image src={file.url} alt={file.name} fill className="object-cover" />
              <button
                onClick={() => onDelete(file.path)}
                className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-void/70 text-bone"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {files.map((file) => (
            <div key={file.path} className="glass flex items-center gap-2 rounded-xl p-2">
              <audio controls src={file.url} className="h-8 flex-1" />
              <button onClick={() => onDelete(file.path)} className="text-mist">
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
