"use client";

import { useEffect, useState } from "react";
import { CircleCheck } from "lucide-react";
import Link from "next/link";

async function saveGames(signal: AbortSignal) {
  if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return false;
  await navigator.serviceWorker.register("/games-sw.js", { scope: "/games", updateViaCache: "none" });
  if (signal.aborted) return false;
  const registration = await navigator.serviceWorker.ready;
  if (signal.aborted || !registration.active) return false;
  const channel = new MessageChannel();
  try {
    const saved = new Promise<boolean>((resolve) => {
      signal.addEventListener("abort", () => resolve(false), { once: true });
      channel.port1.onmessage = (event) => resolve(event.data === "saved");
    });
    registration.active.postMessage("save-games", [channel.port2]);
    return await saved;
  } finally {
    channel.port1.close();
  }
}

export function OfflineStatus() {
  const [status, setStatus] = useState<"saving" | "ready" | "unavailable">("saving");
  const [online, setOnline] = useState(true);
  useEffect(() => {
    let active: AbortController | undefined;
    let timeout: number | undefined;
    const cancel = () => {
      window.clearTimeout(timeout);
      active?.abort();
    };
    const update = () => {
      cancel();
      const attempt = new AbortController();
      active = attempt;
      setOnline(navigator.onLine);
      timeout = window.setTimeout(() => {
        attempt.abort();
        setStatus("unavailable");
      }, 20000);
      void saveGames(attempt.signal).catch(() => false).then((ok) => {
        if (attempt.signal.aborted) return;
        window.clearTimeout(timeout);
        setStatus(ok ? "ready" : "unavailable");
      });
    };
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      cancel();
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return (
    <>
      <p role="status" className="text-sm leading-6 text-[var(--muted-strong)]">
        {status === "ready" ? (
          <>
            <strong className="mb-1 flex items-center justify-center gap-2 text-[var(--success)]">
              <CircleCheck size={17} aria-hidden="true" /> Ready offline
            </strong>
            Bookmark this page to play solo offline. Friend challenges need a connection.
          </>
        ) : status === "saving" ? "Saving games for offline play…" :
          "Offline storage unavailable. You can still play while this page stays open."}
      </p>
      {online && <Link prefetch={false} className="text-link mt-6" href="/">Back to portfolio</Link>}
    </>
  );
}
