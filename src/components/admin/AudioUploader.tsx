"use client";

import { useRef, useState } from "react";
import { Upload, Loader2, Trash2, PlayCircle } from "lucide-react";
import { uploadAudio, deleteUploadedFile } from "@/lib/storage-upload";

export function AudioUploader({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (url: string | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    setProgress(0);
    try {
      const url = await uploadAudio(file, setProgress);
      onChange(url);
    } catch {
      setError("Upload failed. Check your connection and Storage rules.");
    } finally {
      setProgress(null);
    }
  }

  async function handleRemove() {
    if (value) await deleteUploadedFile(value);
    onChange(null);
  }

  return (
    <div className="rounded-xl border border-violet-dim/40 bg-obsidian p-3">
      {value ? (
        <div className="flex items-center gap-2">
          <PlayCircle size={18} className="text-amethyst" />
          <audio controls src={value} className="h-8 flex-1" />
          <button type="button" onClick={handleRemove} className="text-mist">
            <Trash2 size={16} />
          </button>
        </div>
      ) : progress !== null ? (
        <div className="flex items-center gap-2 py-2 text-xs text-mist">
          <Loader2 className="animate-spin text-amethyst" size={16} />
          Uploading… {progress}%
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full items-center justify-center gap-2 py-2 text-xs text-amethyst"
        >
          <Upload size={14} />
          Upload Podcast Audio
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />

      {error && <p className="mt-1 text-[11px] text-red-400">{error}</p>}
    </div>
  );
}
