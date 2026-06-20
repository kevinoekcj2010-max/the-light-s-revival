import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "firebasestorage.googleapis.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
    ],
  },

  // After each build, write Firebase config values into the FCM service
  // worker so it can initialise Firebase without exposing keys in JS source.
  webpack(config, { isServer, dev }) {
    if (!isServer && !dev) {
      config.plugins.push({
        apply(compiler) {
          compiler.hooks.done.tap("InjectFCMConfig", () => {
            const swPath = join(process.cwd(), "public", "firebase-messaging-sw.js");
            let sw = readFileSync(swPath, "utf-8");

            const replacements = {
              __FIREBASE_API_KEY__:     process.env.NEXT_PUBLIC_FIREBASE_API_KEY     ?? "",
              __FIREBASE_AUTH_DOMAIN__: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
              __FIREBASE_PROJECT_ID__:  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID  ?? "",
              __FIREBASE_STORAGE_BUCKET__: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
              __FIREBASE_SENDER_ID__:   process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
              __FIREBASE_APP_ID__:      process.env.NEXT_PUBLIC_FIREBASE_APP_ID      ?? "",
            };

            for (const [placeholder, value] of Object.entries(replacements)) {
              sw = sw.replaceAll(placeholder, JSON.stringify(value));
            }

            writeFileSync(swPath, sw);
          });
        },
      });
    }
    return config;
  },
};

export default nextConfig;
