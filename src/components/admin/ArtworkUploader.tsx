"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Upload, Loader2 } from "lucide-react";
import { uploadArtwork, uploadTopicArtwork } from "@/lib/storage-upload";

export function ArtworkUploader({
  value,
  onChange,
  kind = "artwork",
}: {
  value: string;
  onChange: (url: string) => void;
  kind?: "artwork" | "topic";
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    setProgress(0);
    try {
      const upload = kind === "topic" ? uploadTopicArtwork : uploadArtwork;
      const url = await upload(file, setProgress);
      onChange(url);
    } catch {
      setError("Upload failed. Check your connection and Storage rules.");
    } finally {
      setProgress(null);
    }
  }

  return (
    <div>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-violet-dim/40 bg-obsidian">
        {value ? (
          <Image src={value} alt="Artwork" fill className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-mist">
            <span className="text-xs">No artwork uploaded</span>
          </div>
        )}

        {progress !== null && (
          <div className="absolute inset-0 flex items-center justify-center bg-void/70">
            <Loader2 className="animate-spin text-amethyst" size={22} />
            <span className="ml-2 text-xs text-bone">{progress}%</span>
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg border border-violet-dim/40 py-2 text-xs text-amethyst"
      >
        <Upload size={14} />
        {value ? "Replace Artwork" : "Upload Artwork"}
      </button>

      {error && <p className="mt-1 text-[11px] text-red-400">{error}</p>}
    </div>
  );
}
