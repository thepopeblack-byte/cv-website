import { useEffect, useState } from "react";
import type { Game } from "@/lib/gameRooms";
import type { GameStats } from "@/lib/gameStats";

const endpoint = "/api/game-stats";
const prefix = "popeblack:pending-round:";
const updated = "popeblack:game-stats";
const pending = new Map<string, Game>();
let sending = false;

async function flush() {
  if (sending || !navigator.onLine) return;
  sending = true;
  let changed = false;
  try {
    for (const [id, game] of pending) {
      const response = await fetch(endpoint, {
        method: "POST", keepalive: true, credentials: "omit",
        headers: { "X-Solo-Game": game, "X-Round-Id": id },
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok && response.status !== 400) break;
      pending.delete(id);
      try { localStorage.removeItem(prefix + id); } catch { /* Storage is optional. */ }
      changed ||= response.ok;
    }
  } catch {
    // Retry the same receipts when the games reopen or the network returns.
  } finally {
    sending = false;
    if (changed) window.dispatchEvent(new Event(updated));
  }
}

export function finishedSolo(game: Game) {
  if (!globalThis.crypto?.randomUUID) return;
  const id = crypto.randomUUID();
  pending.set(id, game);
  try { localStorage.setItem(prefix + id, game); } catch { /* Keep the in-memory queue. */ }
  void flush();
}

export function useGameStats(active: boolean) {
  const [stats, setStats] = useState<GameStats>();
  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    let sequence = 0;
    const refresh = async () => {
      if (document.hidden || !navigator.onLine) return;
      const current = ++sequence;
      void flush();
      try {
        const response = await fetch(endpoint, {
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(8000)]),
          credentials: "omit", cache: "no-store",
        });
        if (!response.ok) return;
        const data: GameStats = await response.json();
        if (current === sequence && !controller.signal.aborted) setStats(data);
      } catch { /* A counter outage should not interrupt play. */ }
    };
    try {
      for (const key of Object.keys(localStorage)) {
        if (!key.startsWith(prefix)) continue;
        const game = localStorage.getItem(key);
        if (game === "classic" || game === "scam") pending.set(key.slice(prefix.length), game);
      }
    } catch { /* Private browsing can block storage. */ }
    void refresh();
    const timer = window.setInterval(refresh, 45_000);
    window.addEventListener(updated, refresh);
    window.addEventListener("online", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      window.removeEventListener(updated, refresh);
      window.removeEventListener("online", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [active]);
  return stats;
}
