/**
 * One-time bootstrap script: grants admin rights to a user by creating
 * a document at /admins/{uid} in Firestore.
 *
 * This is the ONLY supported way to create an admin (besides doing it
 * by hand in the Firebase console) — the client app can never write to
 * the `admins` collection, by design (see firestore.rules).
 *
 * Usage:
 *   1. Firebase console > Project settings > Service accounts >
 *      "Generate new private key" — save the JSON file.
 *   2. node scripts/set-admin.mjs ./path/to/serviceAccountKey.json <USER_UID>
 *
 * Find a user's UID in Firebase console > Authentication > Users.
 */
import { readFileSync } from "fs";
import { initializeApp, cert } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const [, , keyPath, uid] = process.argv;

if (!keyPath || !uid) {
  console.error("Usage: node scripts/set-admin.mjs <serviceAccountKey.json> <USER_UID>");
  process.exit(1);
}

const serviceAccount = JSON.parse(readFileSync(keyPath, "utf-8"));

initializeApp({ credential: cert(serviceAccount) });
const db = getFirestore();

await db.collection("admins").doc(uid).set({
  grantedAt: new Date().toISOString(),
});

console.log(`✅ ${uid} is now an admin.`);
process.exit(0);
