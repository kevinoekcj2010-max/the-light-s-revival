"use client";

import { useEffect, useState } from "react";

const SPLASH_KEY = "tlr:splashLastShown";
// Show splash on every cold open — cleared when tab is closed
// (sessionStorage resets per session, so it shows once per app launch)

export function SplashScreen() {
  const [visible, setVisible] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Only show if this session hasn't shown it yet
    const shown = sessionStorage.getItem(SPLASH_KEY);
    if (shown) return;

    sessionStorage.setItem(SPLASH_KEY, "1");
    setVisible(true);

    // Start fade out after 2.6 seconds
    const fadeTimer = setTimeout(() => setFadeOut(true), 2600);
    // Fully remove after 3.2 seconds
    const removeTimer = setTimeout(() => setVisible(false), 3200);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[999] flex flex-col items-center justify-center"
      style={{
        background: "#0B0B0F",
        opacity: fadeOut ? 0 : 1,
        transition: "opacity 0.6s ease-in-out",
      }}
    >
      {/* Outer violet glow rings */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 45%, rgba(140,60,220,0.55) 0%, rgba(100,30,180,0.25) 35%, rgba(60,10,100,0.1) 60%, transparent 75%)",
          animation: "breathe 3s ease-in-out infinite",
        }}
      />
      {/* Mid glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 45%, rgba(200,140,255,0.35) 0%, rgba(168,85,247,0.15) 25%, transparent 55%)",
        }}
      />
      {/* Inner white core */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -62%)",
          width: "120px",
          height: "120px",
          background:
            "radial-gradient(circle, rgba(255,255,255,0.9) 0%, rgba(220,180,255,0.4) 50%, transparent 75%)",
          filter: "blur(8px)",
          borderRadius: "50%",
        }}
      />

      {/* Cross SVG — centred in the light */}
      <div
        style={{
          position: "relative",
          zIndex: 10,
          marginBottom: "32px",
          marginTop: "-60px",
          filter: "drop-shadow(0 0 24px rgba(255,255,255,0.9)) drop-shadow(0 0 48px rgba(168,85,247,0.7))",
        }}
      >
        <svg width="72" height="100" viewBox="0 0 72 100" fill="none">
          {/* Vertical bar */}
          <rect x="30" y="0" width="12" height="100" rx="6" fill="white" />
          {/* Horizontal bar */}
          <rect x="0" y="26" width="72" height="12" rx="6" fill="white" />
        </svg>
      </div>

      {/* Title */}
      <div style={{ position: "relative", zIndex: 10, textAlign: "center" }}>
        <h1
          style={{
            fontFamily: "'Georgia', 'Times New Roman', serif",
            fontSize: "36px",
            fontWeight: "700",
            color: "white",
            letterSpacing: "0.04em",
            lineHeight: "1.15",
            textShadow: "0 0 30px rgba(168,85,247,0.8), 0 0 60px rgba(168,85,247,0.4)",
            margin: 0,
          }}
        >
          THE LIGHT&apos;S
          <br />
          REVIVAL
        </h1>

        {/* Separator lines */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
            margin: "14px 0 10px",
          }}
        >
          <div style={{ width: "48px", height: "1px", background: "rgba(196,166,245,0.4)" }} />
          <div style={{ width: "4px", height: "4px", borderRadius: "50%", background: "rgba(196,166,245,0.6)" }} />
          <div style={{ width: "48px", height: "1px", background: "rgba(196,166,245,0.4)" }} />
        </div>

        {/* Tagline */}
        <p
          style={{
            fontFamily: "'Arial', sans-serif",
            fontSize: "15px",
            fontWeight: "400",
            color: "rgba(255,255,255,0.85)",
            letterSpacing: "0.22em",
            margin: 0,
          }}
        >
          Read.&nbsp;&nbsp;Listen.&nbsp;&nbsp;Grow.
        </p>
      </div>

      <style>{`
        @keyframes breathe {
          0%, 100% { opacity: 0.7; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.08); }
        }
      `}</style>
    </div>
  );
}
