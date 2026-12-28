"use client";

import { useEffect, useState } from "react";
import { CircleCheck } from "lucide-react";
import Link from "next/link";

async function saveGames() {
  if (!("serviceWorker" in navigator) || process.env.NODE_ENV !== "production") return false;
  await navigator.serviceWorker.register("/games-sw.js", { scope: "/games", updateViaCache: "none" });
  const registration = await navigator.serviceWorker.ready;
  if (!registration.active) return false;
  const channel = new MessageChannel();
  const saved = new Promise<boolean>((resolve) => {
    channel.port1.onmessage = (event) => resolve(event.data === "saved");
  });
  registration.active.postMessage("save-games", [channel.port2]);
  return saved;
}

export function OfflineStatus() {
  const [status, setStatus] = useState<"saving" | "ready" | "unavailable">("saving");
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const update = () => {
      setOnline(navigator.onLine);
      void saveGames().then((ok) => setStatus(ok ? "ready" : "unavailable"))
        .catch(() => setStatus("unavailable"));
    };
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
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
            Bookmark this page to play without a connection on this device.
          </>
        ) : status === "saving" ? "Saving games for offline play…" :
          "Offline storage unavailable. You can still play while this page stays open."}
      </p>
      {online && <Link prefetch={false} className="text-link mt-6" href="/">Back to portfolio</Link>}
    </>
  );
}
