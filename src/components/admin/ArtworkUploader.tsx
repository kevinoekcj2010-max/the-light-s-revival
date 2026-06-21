"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Upload, Loader2, Link } from "lucide-react";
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
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [pastedUrl, setPastedUrl] = useState("");

  async function handleFile(file: File) {
    setError(null);
    setProgress(0);
    try {
      const upload = kind === "topic" ? uploadTopicArtwork : uploadArtwork;
      const url = await upload(file, setProgress);
      onChange(url);
    } catch {
      setError("Upload failed. You can also paste a free image URL instead — try uploading your image to imgur.com first.");
    } finally {
      setProgress(null);
    }
  }

  function handlePasteUrl() {
    if (!pastedUrl.trim()) return;
    onChange(pastedUrl.trim());
    setPastedUrl("");
    setShowUrlInput(false);
  }

  return (
    <div>
      {/* Preview */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-violet-dim/40 bg-obsidian mb-2">
        {value ? (
          <Image src={value} alt="Artwork" fill className="object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-mist">
            <span className="text-xs">No artwork yet</span>
          </div>
        )}
        {progress !== null && (
          <div className="absolute inset-0 flex items-center justify-center bg-void/70">
            <Loader2 className="animate-spin text-amethyst" size={22} />
            <span className="ml-2 text-xs text-bone">{progress}%</span>
          </div>
        )}
      </div>

      {/* Paste URL input */}
      {showUrlInput ? (
        <div className="space-y-2">
          <p className="text-[11px] text-mist">
            Upload your image to <strong className="text-amethyst">imgur.com</strong> for free, then paste the direct image link here.
          </p>
          <input
            type="url"
            value={pastedUrl}
            onChange={(e) => setPastedUrl(e.target.value)}
            placeholder="https://i.imgur.com/..."
            className="w-full rounded-lg border border-violet-dim/40 bg-obsidian px-3 py-2 text-sm text-bone outline-none focus:border-violet-bright placeholder:text-mist/50"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handlePasteUrl}
              disabled={!pastedUrl.trim()}
              className="flex-1 rounded-lg bg-violet-bright py-2 text-xs font-semibold text-void disabled:opacity-50"
            >
              Use This Image
            </button>
            <button
              type="button"
              onClick={() => { setShowUrlInput(false); setPastedUrl(""); }}
              className="rounded-lg border border-white/10 px-4 py-2 text-xs text-mist"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex items-center justify-center gap-2 rounded-lg border border-violet-dim/40 py-2 text-xs text-amethyst"
          >
            <Upload size={13} />
            {value ? "Replace" : "Upload"}
          </button>
          <button
            type="button"
            onClick={() => setShowUrlInput(true)}
            className="flex items-center justify-center gap-2 rounded-lg border border-violet-dim/40 py-2 text-xs text-amethyst"
          >
            <Link size={13} />
            Paste URL
          </button>
        </div>
      )}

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

      {error && <p className="mt-1 text-[11px] text-red-400">{error}</p>}
    </div>
  );
}
