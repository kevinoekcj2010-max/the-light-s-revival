"use client";

import { useRef, useState } from "react";
import { Upload, Loader2, Trash2, PlayCircle, Plus, Link } from "lucide-react";
import { uploadAudio, deleteUploadedFile } from "@/lib/storage-upload";
import type { ChapterAudio } from "@/types";

function generateId() {
  return Math.random().toString(36).slice(2, 10);
}

export function MultiAudioUploader({
  value,
  onChange,
}: {
  value: ChapterAudio[];
  onChange: (files: ChapterAudio[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [pastedUrl, setPastedUrl] = useState("");
  const [pastedTitle, setPastedTitle] = useState("");

  async function handleFile(file: File) {
    setError(null);
    setUploading(true);
    setProgress(0);
    try {
      const url = await uploadAudio(file, setProgress);
      const newTrack: ChapterAudio = {
        id: generateId(),
        title: pastedTitle || `Part ${value.length + 1}`,
        url,
        durationSeconds: null,
      };
      onChange([...value, newTrack]);
    } catch {
      setError("Upload failed. Check Firebase Storage is enabled in your project.");
    } finally {
      setUploading(false);
    }
  }

  function handlePasteUrl() {
    if (!pastedUrl.trim()) return;
    const newTrack: ChapterAudio = {
      id: generateId(),
      title: pastedTitle.trim() || `Part ${value.length + 1}`,
      url: pastedUrl.trim(),
      durationSeconds: null,
    };
    onChange([...value, newTrack]);
    setPastedUrl("");
    setPastedTitle("");
    setShowUrlInput(false);
  }

  function updateTitle(id: string, title: string) {
    onChange(value.map((f) => (f.id === id ? { ...f, title } : f)));
  }

  async function removeTrack(track: ChapterAudio) {
    if (!confirm(`Remove "${track.title}"?`)) return;
    // Only delete from Firebase Storage if it's a Firebase URL
    if (track.url.includes("firebasestorage.googleapis.com")) {
      await deleteUploadedFile(track.url);
    }
    onChange(value.filter((f) => f.id !== track.id));
  }

  return (
    <div className="space-y-3">
      {/* Existing tracks */}
      {value.map((track, idx) => (
        <div key={track.id} className="glass rounded-xl p-3 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-mist shrink-0">#{idx + 1}</span>
            <input
              type="text"
              value={track.title}
              onChange={(e) => updateTitle(track.id, e.target.value)}
              placeholder="e.g. Part 1, Full Teaching"
              className="flex-1 min-w-0 bg-transparent border-none outline-none text-sm text-bone placeholder:text-mist/50"
            />
            <button
              type="button"
              onClick={() => removeTrack(track)}
              className="text-mist hover:text-red-400 shrink-0"
            >
              <Trash2 size={15} />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <PlayCircle size={14} className="text-amethyst shrink-0" />
            <audio controls src={track.url} className="h-7 flex-1 min-w-0" />
          </div>
        </div>
      ))}

      {/* Paste URL input (Spotify / external) */}
      {showUrlInput && (
        <div className="glass rounded-xl p-3 space-y-2">
          <p className="text-xs text-amethyst font-medium">Paste external audio URL</p>
          <p className="text-[11px] text-mist">Works with Spotify for Podcasters, Anchor, or any direct .mp3 link</p>
          <input
            type="text"
            value={pastedTitle}
            onChange={(e) => setPastedTitle(e.target.value)}
            placeholder="Track title e.g. Part 1"
            className="w-full rounded-lg border border-violet-dim/40 bg-obsidian px-3 py-2 text-sm text-bone outline-none focus:border-violet-bright placeholder:text-mist/50"
          />
          <input
            type="url"
            value={pastedUrl}
            onChange={(e) => setPastedUrl(e.target.value)}
            placeholder="https://anchor.fm/... or .mp3 link"
            className="w-full rounded-lg border border-violet-dim/40 bg-obsidian px-3 py-2 text-sm text-bone outline-none focus:border-violet-bright placeholder:text-mist/50"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handlePasteUrl}
              disabled={!pastedUrl.trim()}
              className="flex-1 rounded-lg bg-violet-bright py-2 text-xs font-semibold text-void disabled:opacity-50"
            >
              Add Track
            </button>
            <button
              type="button"
              onClick={() => { setShowUrlInput(false); setPastedUrl(""); setPastedTitle(""); }}
              className="rounded-lg border border-white/10 px-4 py-2 text-xs text-mist"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Action buttons */}
      {!showUrlInput && (
        <div className="grid grid-cols-2 gap-2">
          {uploading ? (
            <div className="col-span-2 glass flex items-center gap-2 rounded-xl p-3 text-xs text-mist">
              <Loader2 size={14} className="animate-spin text-amethyst" />
              Uploading… {progress}%
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="glass flex items-center justify-center gap-1.5 rounded-xl p-3 text-xs font-medium text-amethyst"
              >
                <Upload size={13} />
                Upload File
              </button>
              <button
                type="button"
                onClick={() => setShowUrlInput(true)}
                className="glass flex items-center justify-center gap-1.5 rounded-xl p-3 text-xs font-medium text-amethyst"
              >
                <Link size={13} />
                Paste URL
              </button>
            </>
          )}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="audio/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
          e.target.value = "";
        }}
      />

      {error && <p className="text-[11px] text-red-400">{error}</p>}

      {value.length > 0 && (
        <div className="flex items-center gap-2">
          <Plus size={12} className="text-mist" />
          <p className="text-[11px] text-mist">
            {value.length} track{value.length !== 1 ? "s" : ""} added — tap title to rename
          </p>
        </div>
      )}
    </div>
  );
}
