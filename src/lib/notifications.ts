/**
 * notifications.ts
 *
 * Handles the full browser push-notification lifecycle:
 *   1. Check / request notification permission.
 *   2. Get an FCM registration token for this device.
 *   3. Persist it to Firestore `/fcmTokens/{token}` so the Cloud Function
 *      can fan-out to all subscribers when new content is published.
 *   4. Delete the token on unsubscribe.
 *
 * The Cloud Function (functions/src/index.ts) watches for new chapters /
 * audio uploads and calls the FCM HTTP v1 API to send the push.
 */

import { getMessaging, getToken, deleteToken } from "firebase/messaging";
import { doc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { app, db } from "./firebase";

const VAPID_KEY = process.env.NEXT_PUBLIC_FCM_VAPID_KEY ?? "";

function isBrowser() {
  return typeof window !== "undefined";
}

/** True when the browser supports push and the service worker is registered. */
export function isPushSupported(): boolean {
  return (
    isBrowser() &&
    "Notification" in window &&
    "serviceWorker" in navigator &&
    "PushManager" in window
  );
}

/** Current browser permission state without requesting anything. */
export function getPermissionState(): NotificationPermission | "unsupported" {
  if (!isBrowser() || !("Notification" in window)) return "unsupported";
  return Notification.permission;
}

/**
 * Request permission (if not already granted), get the FCM token for this
 * device and store it in Firestore.  Returns the token on success, null if
 * the user denied or the environment doesn't support push.
 */
export async function subscribeToNotifications(): Promise<string | null> {
  if (!isPushSupported()) return null;
  if (!VAPID_KEY) {
    console.warn("NEXT_PUBLIC_FCM_VAPID_KEY is not set — push notifications are disabled.");
    return null;
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return null;

    // FCM requires the service worker to be registered first.
    const swReg = await navigator.serviceWorker.ready;

    const messaging = getMessaging(app);
    const token = await getToken(messaging, {
      vapidKey: VAPID_KEY,
      serviceWorkerRegistration: swReg,
    });

    if (!token) return null;

    // Store the token so the Cloud Function can fan-out to it.
    await setDoc(doc(db, "fcmTokens", token), {
      createdAt: serverTimestamp(),
      // No PII — we just need to know this token is active.
    });

    localStorage.setItem("ttw:fcmToken", token);
    return token;
  } catch (err) {
    console.error("Push subscription failed:", err);
    return null;
  }
}

/**
 * Delete the stored token from FCM and Firestore so this device no longer
 * receives notifications.
 */
export async function unsubscribeFromNotifications(): Promise<void> {
  if (!isPushSupported()) return;

  try {
    const token = localStorage.getItem("ttw:fcmToken");
    const messaging = getMessaging(app);
    await deleteToken(messaging);

    if (token) {
      await deleteDoc(doc(db, "fcmTokens", token));
      localStorage.removeItem("ttw:fcmToken");
    }
  } catch (err) {
    console.error("Push unsubscription failed:", err);
  }
}

/** Whether this device has an active push subscription stored locally. */
export function isSubscribed(): boolean {
  if (!isBrowser()) return false;
  return !!localStorage.getItem("ttw:fcmToken");
}
