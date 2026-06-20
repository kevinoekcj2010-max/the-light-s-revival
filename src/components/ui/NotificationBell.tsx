"use client";

import { useEffect, useState } from "react";
import { Bell, BellOff, BellRing, X } from "lucide-react";
import {
  isPushSupported,
  getPermissionState,
  subscribeToNotifications,
  unsubscribeFromNotifications,
  isSubscribed,
} from "@/lib/notifications";

type UIState = "idle" | "prompt" | "subscribing" | "subscribed" | "denied" | "unsupported";

export function NotificationBell() {
  const [state, setState] = useState<UIState>("idle");
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    if (!isPushSupported()) {
      setState("unsupported");
      return;
    }

    const permission = getPermissionState();
    if (permission === "denied") { setState("denied"); return; }
    if (permission === "granted" && isSubscribed()) { setState("subscribed"); return; }
    setState("idle");
  }, []);

  async function handleSubscribe() {
    setState("subscribing");
    setShowPrompt(false);
    const token = await subscribeToNotifications();
    setState(token ? "subscribed" : "denied");
  }

  async function handleUnsubscribe() {
    await unsubscribeFromNotifications();
    setState("idle");
    setShowPrompt(false);
  }

  // Don't render at all if push isn't available in this browser
  if (state === "unsupported") return null;

  return (
    <div className="relative">
      <button
        onClick={() => setShowPrompt((s) => !s)}
        aria-label="Notification settings"
        className="relative flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-bone transition-colors hover:bg-white/10"
      >
        {state === "subscribed" ? (
          <BellRing size={18} className="text-violet-bright" />
        ) : state === "denied" ? (
          <BellOff size={18} className="text-mist" />
        ) : (
          <Bell size={18} />
        )}
        {state === "subscribed" && (
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-violet-bright ring-1 ring-void" />
        )}
      </button>

      {showPrompt && (
        <div className="glass-strong absolute right-0 top-12 z-50 w-72 rounded-2xl p-4 shadow-glow">
          <button
            onClick={() => setShowPrompt(false)}
            className="absolute right-3 top-3 text-mist"
          >
            <X size={14} />
          </button>

          {state === "subscribed" ? (
            <>
              <p className="mb-1 text-sm font-medium text-bone">Notifications on</p>
              <p className="mb-4 text-xs leading-relaxed text-mist">
                You'll be notified whenever a new chapter or teaching is published.
              </p>
              <button
                onClick={handleUnsubscribe}
                className="w-full rounded-lg border border-white/10 py-2 text-xs text-mist"
              >
                Turn off notifications
              </button>
            </>
          ) : state === "denied" ? (
            <>
              <p className="mb-1 text-sm font-medium text-bone">Notifications blocked</p>
              <p className="text-xs leading-relaxed text-mist">
                You've blocked notifications for this site. To re-enable, go to
                your browser's site settings and allow notifications for this app.
              </p>
            </>
          ) : state === "subscribing" ? (
            <p className="text-sm text-mist">Setting up notifications…</p>
          ) : (
            <>
              <BellRing size={20} className="mb-3 text-violet-bright" />
              <p className="mb-1 text-sm font-medium text-bone">Stay up to date</p>
              <p className="mb-4 text-xs leading-relaxed text-mist">
                Get a notification whenever a new chapter, teaching audio, or topic
                is published — even when the app is closed.
              </p>
              <button
                onClick={handleSubscribe}
                className="w-full rounded-lg bg-violet-bright py-2.5 text-xs font-semibold text-void shadow-glow-sm"
              >
                Enable notifications
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
