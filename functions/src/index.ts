/**
 * The Light's Revival — Cloud Functions
 *
 * Triggers that send push notifications to all subscribed devices whenever
 * an admin publishes new content.
 *
 * Three triggers are registered:
 *
 *   1. onChapterWritten   — fires when a chapter document is created or updated.
 *      Sends a notification when:
 *        a) A chapter is newly published (published: false → true).
 *        b) A chapter was already published and new audio is uploaded
 *           (audioUrl goes from null/empty → a real URL).
 *
 *   2. onBookPublished    — fires when a book is newly made public.
 *
 *   3. onTopicPublished   — fires when a topic is newly made public.
 *
 * The fan-out pattern: we read every token from /fcmTokens, send in batches
 * of 500 (FCM multicast limit), and delete any tokens that FCM reports as
 * invalid / unregistered so stale tokens don't pile up.
 */

import { onDocumentWritten } from "firebase-functions/v2/firestore";
import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getMessaging, type MulticastMessage } from "firebase-admin/messaging";

initializeApp();
const db = getFirestore();
const fcm = getMessaging();

// --------------------------------------------------------------------------
// Helpers
// --------------------------------------------------------------------------

interface FcmNotification {
  title: string;
  body: string;
  url: string;
}

async function sendToAllSubscribers(notification: FcmNotification): Promise<void> {
  const snapshot = await db.collection("fcmTokens").get();
  if (snapshot.empty) return;

  const tokens = snapshot.docs.map((d) => d.id);

  // FCM multicast accepts up to 500 tokens per request.
  const BATCH = 500;
  const staleTokens: string[] = [];

  for (let i = 0; i < tokens.length; i += BATCH) {
    const batch = tokens.slice(i, i + BATCH);

    const message: MulticastMessage = {
      tokens: batch,
      notification: {
        title: notification.title,
        body: notification.body,
      },
      data: {
        url: notification.url,
      },
      webpush: {
        notification: {
          title: notification.title,
          body: notification.body,
          icon: "/icons/icon-192.png",
          badge: "/icons/icon-192.png",
          requireInteraction: false,
        },
        fcmOptions: {
          link: notification.url,
        },
      },
      android: {
        notification: {
          icon: "ic_notification",
          color: "#A855F7",
        },
      },
    };

    const response = await fcm.sendEachForMulticast(message);

    response.responses.forEach((resp, idx) => {
      if (
        !resp.success &&
        resp.error?.code &&
        [
          "messaging/registration-token-not-registered",
          "messaging/invalid-registration-token",
        ].includes(resp.error.code)
      ) {
        staleTokens.push(batch[idx]);
      }
    });
  }

  // Clean up invalid tokens in a Firestore batch (max 500 per commit).
  for (let i = 0; i < staleTokens.length; i += 500) {
    const writeBatch = db.batch();
    staleTokens.slice(i, i + 500).forEach((token) => {
      writeBatch.delete(db.collection("fcmTokens").doc(token));
    });
    await writeBatch.commit();
  }
}

function wasJustPublished(before: FirebaseFirestore.DocumentData | undefined, after: FirebaseFirestore.DocumentData): boolean {
  return after.published === true && (!before || before.published !== true);
}

function audioWasAdded(before: FirebaseFirestore.DocumentData | undefined, after: FirebaseFirestore.DocumentData): boolean {
  const hadAudio = !!(before?.audioUrl);
  const hasAudio = !!(after.audioUrl);
  return hasAudio && !hadAudio && after.published === true;
}

// --------------------------------------------------------------------------
// Trigger 1 — Chapter created or updated
// --------------------------------------------------------------------------

export const onChapterWritten = onDocumentWritten(
  "chapters/{chapterId}",
  async (event) => {
    const before = event.data?.before?.data();
    const after = event.data?.after?.data();

    // Document was deleted — nothing to do.
    if (!after) return;

    const chapterId = event.params.chapterId;

    // Fetch the parent book for a nicer notification title.
    const bookSnap = await db.collection("books").doc(after.bookId).get();
    const bookTitle: string = bookSnap.exists ? (bookSnap.data()?.title ?? "New content") : "New content";

    // ---- Case A: newly published ----
    if (wasJustPublished(before, after)) {
      const hasAudio = !!after.audioUrl;
      await sendToAllSubscribers({
        title: `New chapter — ${bookTitle}`,
        body: hasAudio
          ? `Chapter ${after.chapterNumber}: "${after.title}" is now available to read and listen to.`
          : `Chapter ${after.chapterNumber}: "${after.title}" is now available to read.`,
        url: `/study/${chapterId}`,
      });
      return;
    }

    // ---- Case B: audio was added to an already-published chapter ----
    if (audioWasAdded(before, after)) {
      await sendToAllSubscribers({
        title: `New teaching — ${bookTitle}`,
        body: `Audio for Chapter ${after.chapterNumber}: "${after.title}" is now available.`,
        url: `/study/${chapterId}`,
      });
    }
  }
);

// --------------------------------------------------------------------------
// Trigger 2 — Book newly published
// --------------------------------------------------------------------------

export const onBookPublished = onDocumentWritten(
  "books/{bookId}",
  async (event) => {
    const before = event.data?.before?.data();
    const after = event.data?.after?.data();
    if (!after || !wasJustPublished(before, after)) return;

    await sendToAllSubscribers({
      title: "New book added",
      body: `"${after.title}" is now available in The Light's Revival.`,
      url: `/books/${after.slug}`,
    });
  }
);

// --------------------------------------------------------------------------
// Trigger 3 — Topic newly published
// --------------------------------------------------------------------------

export const onTopicPublished = onDocumentWritten(
  "topics/{topicId}",
  async (event) => {
    const before = event.data?.before?.data();
    const after = event.data?.after?.data();
    if (!after || !wasJustPublished(before, after)) return;

    await sendToAllSubscribers({
      title: "New topic added",
      body: `Explore "${after.title}" — a new devotional topic is now available.`,
      url: `/topics/${after.slug}`,
    });
  }
);
