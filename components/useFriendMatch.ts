import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import type { Game, MatchView } from "@/lib/gameRooms";

export type Invite = { game: Game; id?: string; token?: string };
type Seat = { game: Game; id: string; token: string };
type Update = { view: MatchView; token?: string };
type Play = { action: "ready" } | { action: "move"; square: number } | { action: "answer"; flag: boolean };
const storageKey = "popeblack:match";

function fragment({ game, id }: Invite) {
  return "#challenge=" + game + "." + id;
}

export function readInvite(): Invite | null {
  const match = /^#challenge=(classic|scam)\.([a-f0-9-]{36})$/.exec(location.hash);
  if (!match) return null;
  const game = match[1] as Game;
  const id = match[2];
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) || "null");
    if (saved?.id === id && saved.game === game) return { game, id, token: saved.token };
  } catch { /* Reload recovery is optional in private browsing. */ }
  return { game, id };
}

class Unavailable extends Error {}

async function request(body: object, signal: AbortSignal): Promise<Update> {
  const response = await fetch("/api/challenge", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body), signal: AbortSignal.any([signal, AbortSignal.timeout(23_000)]),
    cache: "no-store", credentials: "omit",
  });
  const data = await response.json();
  if (!response.ok) {
    if (response.status >= 500 && !data.error) throw new Error();
    throw new Unavailable(data.error || "This game is unavailable.");
  }
  return data;
}

function exit({ id, token }: Seat) {
  void fetch("/api/challenge", {
    method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true,
    credentials: "omit", body: JSON.stringify({ id, token, action: "leave" }),
  }).catch(() => {});
}

export function useFriendMatch(invite: Invite, leave: Ref<() => void>) {
  const [seat, setSeat] = useState<Seat | null>(() =>
    invite.id && invite.token ? { game: invite.game, id: invite.id, token: invite.token } : null);
  const [view, setView] = useState<MatchView | null>(null);
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(() => !navigator.onLine);
  const [error, setError] = useState("");
  const [ended, setEnded] = useState("");
  const version = useRef(0);
  const closed = useRef(false);
  const originalHash = useRef(invite.id ? "" : location.hash);

  function update(next: MatchView) {
    if (closed.current || next.version < version.current) return;
    version.current = next.version;
    setView(next);
    setOffline(false);
    setError("");
  }

  useImperativeHandle(leave, () => () => {
    if (closed.current) return;
    closed.current = true;
    if (seat) {
      exit(seat);
      try { sessionStorage.removeItem(storageKey); } catch { /* Optional storage. */ }
    }
    if (location.hash.startsWith("#challenge=")) {
      history.replaceState(history.state, "", location.pathname + location.search + originalHash.current);
    }
  }, [seat]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let retry: number;
    const watch = async () => {
      if (!seat) return;
      while (!signal.aborted && !closed.current) {
        try {
          const { view } = await request({ ...seat, action: "watch", version: version.current }, signal);
          if (signal.aborted) return;
          update(view);
          if (view.phase === "left") return;
        } catch (e) {
          if (signal.aborted) return;
          if (e instanceof Unavailable) {
            setEnded(e.message);
            return;
          }
          setOffline(true);
          retry = window.setTimeout(watch, 1800);
          return;
        }
      }
    };
    const disconnect = () => setOffline(true);
    const connect = () => setOffline(false);
    window.addEventListener("offline", disconnect);
    window.addEventListener("online", connect);
    void watch();
    return () => {
      controller.abort();
      window.clearTimeout(retry);
      window.removeEventListener("offline", disconnect);
      window.removeEventListener("online", connect);
    };
  }, [seat]);

  async function enter(name: string) {
    if (busy || seat) return;
    setBusy(true);
    setError("");
    try {
      const { view, token } = await request({
        action: invite.id ? "join" : "create", game: invite.game, id: invite.id, name,
      }, AbortSignal.timeout(12_000));
      if (!token) throw new Error();
      const player = { game: view.game, id: view.id, token };
      if (closed.current) return exit(player);
      // Only the room ID is shareable. The seat token never enters the URL.
      try { sessionStorage.setItem(storageKey, JSON.stringify(player)); } catch { /* Optional storage. */ }
      history.replaceState(history.state, "", fragment(player));
      setSeat(player);
      update(view);
    } catch (e) {
      setError(e instanceof Unavailable ? e.message : "Couldn’t connect. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  async function play(move: Play) {
    if (busy || !seat || !view) return;
    setBusy(true);
    try {
      const body = { ...seat, ...move, round: view.round, step: view.step };
      const data = await request(body, AbortSignal.timeout(8000));
      update(data.view);
    } catch (e) {
      if (e instanceof Unavailable) setEnded(e.message);
      else setError("Connection interrupted. Check your move and try again.");
    } finally {
      setBusy(false);
    }
  }

  const link = seat ? location.origin + "/games" + fragment(seat) : "";
  return { view, link, busy, offline, error, ended, enter, play };
}
