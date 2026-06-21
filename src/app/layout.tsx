import type { Metadata, Viewport } from "next";
import { Fraunces, Inter, Lora } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { AudioPlayerProvider } from "@/contexts/AudioPlayerContext";
import { BottomNav } from "@/components/layout/BottomNav";
import { MiniPlayer } from "@/components/layout/MiniPlayer";
import { FullPlayer } from "@/components/layout/FullPlayer";
import { ServiceWorkerRegister } from "@/components/ui/ServiceWorkerRegister";
import { SplashScreen } from "@/components/ui/SplashScreen";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  weight: ["400", "500", "600"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "The Light's Revival",
  description: "Read. Listen. Grow.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "The Light's Revival",
    startupImage: "/splash.png",
  },
  icons: {
    apple: "/icons/icon-512.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#07050B",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} ${lora.variable}`}>
      <body className="font-body">
        <AuthProvider>
          <AudioPlayerProvider>
            <ServiceWorkerRegister />
            <SplashScreen />
            <main className="min-h-screen pb-32">{children}</main>
            <MiniPlayer />
            <BottomNav />
            <FullPlayer />
          </AudioPlayerProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
