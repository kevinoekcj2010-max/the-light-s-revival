/**
 * firebase-messaging-sw.js
 *
 * FCM requires this file to exist at the root of the site so it can deliver
 * push messages even when the PWA is closed or in the background.
 *
 * IMPORTANT: Keep the Firebase version in importScripts() in sync with the
 * version you have installed in package.json (firebase@10.x).
 */

importScripts("https://www.gstatic.com/firebasejs/10.13.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.13.2/firebase-messaging-compat.js");

// These are injected at deploy time via next.config.mjs (see below) so we
// can keep the real keys out of source control.
// In development they come from the NEXT_PUBLIC_* env vars baked in by Next.
const firebaseConfig = {
  apiKey:            self.__FIREBASE_API_KEY__,
  authDomain:        self.__FIREBASE_AUTH_DOMAIN__,
  projectId:         self.__FIREBASE_PROJECT_ID__,
  storageBucket:     self.__FIREBASE_STORAGE_BUCKET__,
  messagingSenderId: self.__FIREBASE_SENDER_ID__,
  appId:             self.__FIREBASE_APP_ID__,
};

firebase.initializeApp(firebaseConfig);
const messaging = firebase.messaging();

// --------------------------------------------------------------------------
// Background message handler
// Runs when the app is NOT in the foreground.
// The `payload` is whatever the Cloud Function sent; we surface title/body.
// --------------------------------------------------------------------------
messaging.onBackgroundMessage((payload) => {
  const { title = "The Light's Revival", body = "New content is available." } =
    payload.notification ?? {};

  const notificationOptions = {
    body,
    icon:  "/icons/icon-192.png",
    badge: "/icons/icon-192.png",
    // data.url is set by the Cloud Function so tapping the notification opens
    // the right page (e.g. /study/<chapterId>).
    data: payload.data ?? {},
  };

  self.registration.showNotification(title, notificationOptions);
});

// --------------------------------------------------------------------------
// Tap / click handler — open the deep-link URL sent by the Cloud Function.
// --------------------------------------------------------------------------
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  const url = event.notification.data?.url ?? "/";

  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windowClients) => {
        // If the app is already open in a tab, focus it and navigate.
        for (const client of windowClients) {
          if (client.url === url && "focus" in client) {
            return client.focus();
          }
        }
        // Otherwise open a new window.
        if (clients.openWindow) return clients.openWindow(url);
      })
  );
});
