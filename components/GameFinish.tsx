import { ArrowRight, ArrowUpRight, Lightbulb, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { GameFact } from "@/data/gameFacts";
import { profile } from "@/data/profile";
import { nextFact } from "@/lib/gameDeck";
import styles from "./GameInvite.module.css";

export function GameFinish({ replay, label = "Play again", disabled }: {
  replay: () => void; label?: string; disabled?: boolean;
}) {
  const [fact, setFact] = useState<GameFact | null>(null);
  const request = useRef<Promise<GameFact | null> | null>(null);
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    request.current ??= nextFact();
    void request.current.then(setFact);
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return (
    <>
      {fact && (
      <div className={styles.fact}>
        <div>
          <span><Lightbulb size={16} aria-hidden="true" /> Did you know?</span>
          {online && fact.href ? (
            <a href={fact.href} target="_blank" rel="noopener noreferrer"
              aria-label={`Source: ${fact.source} (opens in a new tab)`}>
              {fact.source} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : <small>{fact.source}</small>}
        </div>
        <p>{fact.text}</p>
      </div>
      )}
      <div className={styles.actions}>
        <button className={styles.replay} onClick={replay} disabled={disabled}>
          <RotateCcw size={15} aria-hidden="true" /> {label}
        </button>
        <a className={styles.hire} href={online ? "/#contact" : `mailto:${profile.email}`} onClick={(event) => event.currentTarget.closest("dialog")?.close()}>
          Hire me <ArrowRight size={16} aria-hidden="true" />
        </a>
      </div>
    </>
  );
}
