# Through The Word

A premium Bible study & podcast PWA — read Scripture, listen to chapter-by-chapter
teachings, and explore devotional topics. Built with Next.js 15, TypeScript,
Tailwind CSS, and Firebase (Auth, Firestore, Storage).

This is **not** a social platform and **not** an AI chatbot — it's a focused,
content-driven reading and listening experience with a hidden admin dashboard
for managing everything.

---

## 1. Prerequisites

- [Node.js](https://nodejs.org/) 18.18 or newer
- A free [Firebase](https://firebase.google.com/) account
- (Optional, for deploying security rules) the [Firebase CLI](https://firebase.google.com/docs/cli):
  `npm install -g firebase-tools`

---

## 2. Create your Firebase project

1. Go to the [Firebase Console](https://console.firebase.google.com/) → **Add project**.
2. Once created, click the **Web** icon (`</>`) to register a web app. Copy the
   config values it gives you — you'll need them in step 4.
3. **Authentication** → **Get started** → enable the **Email/Password** sign-in
   method. This is how the admin account signs in (there is no public sign-up).
4. **Firestore Database** → **Create database** → start in production mode,
   pick a region close to you.
5. **Storage** → **Get started** → production mode, same region.

---

## 3. Install dependencies

```bash
npm install
```

---

## 4. Configure environment variables

Copy the example file and fill in the values from your Firebase web app config:

```bash
cp .env.local.example .env.local
```

```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

---

## 5. Deploy security rules

The app ships with `firestore.rules` and `storage.rules` that:

- Let anyone read **published** books/chapters/topics.
- Only let signed-in users with a doc at `/admins/{uid}` write content.
- Block all writes to the `admins` collection from the client — admin status
  can only be granted from the Firebase console or a trusted script (see step 6).

Deploy them with the Firebase CLI:

```bash
firebase login
cp .firebaserc.example .firebaserc   # then edit it with your project id
firebase deploy --only firestore:rules,storage:rules
```

(You can also paste the contents of each `.rules` file directly into the
Firestore/Storage **Rules** tab in the console, if you'd rather skip the CLI.)

---

## 6. Create your admin account

The admin dashboard lives at a URL nobody links to from the app:
**`/admin/login`**. Regular visitors never see it.

1. Firebase Console → **Authentication** → **Users** → **Add user** → create
   yourself an email/password account. Copy the **User UID**.
2. Grant that UID admin rights by creating a document at `/admins/{uid}` in
   Firestore. Two ways to do this:
   - **By hand:** Firestore console → Start collection → `admins` → Document
     ID = the UID you copied → save (the document's fields don't matter, only
     its existence/ID).
   - **With the bootstrap script** (handier if you'll create more admins later):
     ```bash
     npm install firebase-admin --no-save
     # Firebase Console > Project settings > Service accounts > Generate new private key
     node scripts/set-admin.mjs ./serviceAccountKey.json <USER_UID>
     ```

Now sign in at `/admin/login` with that account.

---

## 7. Run it locally

```bash
npm run dev
```

Visit `http://localhost:3000`. The public app is empty until you publish your
first book/chapter from the admin dashboard at `/admin`.

### Adding your first content
1. `/admin/books` → **New Book** → fill in title, testament, upload artwork,
   toggle **Published**.
2. Open that book → **New Chapter** → add the chapter number/title, paste
   Scripture (one verse per line — they're numbered automatically), upload
   the teaching audio, write the summary, toggle **Published**.
3. `/admin/topics` → **New Topic** → link it to chapters from any book.
4. Refresh the home page — your content now appears under Recently Added,
   Books, and Topics.

---

## 8. Building for production

```bash
npm run build
npm start
```

## 9. Deployment

The easiest path for a Next.js app is **[Vercel](https://vercel.com)**:

1. Push this project to a GitHub repo.
2. Import it in Vercel → it auto-detects Next.js.
3. Add the same `NEXT_PUBLIC_FIREBASE_*` variables from `.env.local` in the
   Vercel project's Environment Variables settings.
4. Deploy. Vercel gives you an HTTPS URL, which you need anyway for PWA
   installability and Firebase Auth to work correctly.

You can also deploy to **Firebase Hosting** with the
[`firebase-frameworks`](https://firebase.google.com/docs/hosting/frameworks/nextjs)
integration if you'd rather keep everything inside one Firebase project.

After deploying, add your production domain to Firebase Console →
**Authentication** → **Settings** → **Authorized domains**, or sign-in will
be blocked.

---

## Project structure

```
src/
  app/                    Next.js App Router pages
    page.tsx              Home
    books/                Books list + Book Detail
    study/[chapterId]/    Study Hub (Scripture / Podcast / Summary tabs)
    topics/                Topics list + Topic Detail
    library/               Recently opened/played, saved topics (localStorage)
    admin/                 Hidden admin dashboard (guarded, see below)
  components/
    layout/                Bottom nav, mini player, full player
    ui/                     Book/Topic/Chapter cards, install button, etc.
    admin/                  Admin nav, guard, uploaders, forms
  contexts/                 Auth + global audio player state
  lib/                      Firestore data access, Storage uploads, localStorage helpers
  types/                    Shared TypeScript types (mirrors the Firestore schema)
```

## How the admin area stays hidden

- No link to `/admin` exists anywhere in the user-facing UI or bottom nav.
- `AdminGuard` (in `src/components/admin/AdminGuard.tsx`) wraps every admin
  route. If you're not signed in, or you're signed in but don't have an
  `/admins/{uid}` document, you're redirected straight to the Home page —
  the dashboard's existence is never revealed.
- Firestore and Storage **security rules** enforce the same restriction
  server-side, so this isn't just a UI-level check — even a direct API call
  without admin credentials is rejected.

## Data model

| Collection      | Fields                                                                 |
|------------------|------------------------------------------------------------------------|
| `books`          | title, slug, description, artworkUrl, order, testament, published     |
| `chapters`       | bookId, chapterNumber, title, artworkUrl, scripture[], summary, audioUrl, published |
| `topics`         | title, slug, description, artworkUrl, relatedScriptures[], published  |
| `topicChapters`  | topicId, chapterId (join collection)                                  |
| `admins`         | doc ID = user UID; existence = admin rights (no fields needed)        |

## Notes & known limitations

- The PWA icons in `public/icons/` are simple generated placeholders — swap
  them for real artwork before shipping (192×192, 512×512, plus maskable
  variants of each).
- "Continue Listening" / "Recently Opened" / "Saved Topics" are stored in
  the browser's `localStorage`, per the spec's focus on content consumption
  without requiring accounts. They're per-device, not synced across devices.
- The service worker (`public/sw.js`) caches the app shell for offline
  loading; it intentionally does **not** cache Firestore data or media, so
  admin edits always show up immediately for users back online.
