import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";
import { storage } from "./firebase";

export type UploadProgressCallback = (percent: number) => void;

function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/-+/g, "-");
}

function uploadFile(
  file: File,
  folder: string,
  onProgress?: UploadProgressCallback
): Promise<string> {
  return new Promise((resolve, reject) => {
    const path = `${folder}/${Date.now()}-${slugify(file.name)}`;
    const storageRef = ref(storage, path);
    const task = uploadBytesResumable(storageRef, file);

    task.on(
      "state_changed",
      (snapshot) => {
        const pct = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.(Math.round(pct));
      },
      reject,
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        resolve(url);
      }
    );
  });
}

/** Upload book or chapter artwork. Returns the public download URL. */
export function uploadArtwork(file: File, onProgress?: UploadProgressCallback) {
  return uploadFile(file, "artwork", onProgress);
}

/** Upload topic artwork. Returns the public download URL. */
export function uploadTopicArtwork(
  file: File,
  onProgress?: UploadProgressCallback
) {
  return uploadFile(file, "topics", onProgress);
}

/** Upload a podcast/teaching audio file. Returns the public download URL. */
export function uploadAudio(file: File, onProgress?: UploadProgressCallback) {
  return uploadFile(file, "audio", onProgress);
}

/** Delete a previously uploaded file given its https download URL. */
export async function deleteUploadedFile(url: string): Promise<void> {
  try {
    const fileRef = ref(storage, url);
    await deleteObject(fileRef);
  } catch {
    // Already deleted or invalid URL — safe to ignore.
  }
}
