# The Light's Revival

> Read. Listen. Grow.

A premium Bible study & podcast PWA — read Scripture, listen to chapter-by-chapter
teachings, and explore devotional topics. Built with Next.js 15, TypeScript,
Tailwind CSS, and Firebase (Auth, Firestore, Storage).

---

## Quick Setup

1. Install Node.js from nodejs.org
2. Create a Firebase project at console.firebase.google.com
3. Copy `.env.local.example` to `.env.local` and fill in your Firebase keys
4. Run `npm install` then `npm run dev`
5. Open `http://localhost:3000`

See the full step-by-step setup guide in your conversation with Claude.

## Admin Dashboard

The admin dashboard is at `/admin/login` — this URL is never linked anywhere
in the app. Regular users never know it exists.

To create your admin account:
1. Firebase Console → Authentication → Add user
2. Firestore → Create collection `admins` → Document ID = your user UID

## Deploy

Push to GitHub, connect to Netlify, add your environment variables, deploy.
