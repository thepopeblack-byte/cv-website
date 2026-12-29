"use client";

import { ArrowLeft, ChevronRight, Download, Gamepad2, Lightbulb, RotateCcw, X } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { GameFinish } from "./GameFinish";
import { SpotTheScam } from "./SpotTheScam";
import { hintFor, replyTo, result, type Board, type Mark } from "@/lib/three-in-a-row";
import styles from "./GameInvite.module.css";

const positions = [
  "Top left", "Top middle", "Top right",
  "Middle left", "Centre", "Middle right",
  "Bottom left", "Bottom middle", "Bottom right",
];

const emptyBoard: Board = Array(9).fill(null);
const initialGame = {
  board: emptyBoard,
  scores: { X: 0, O: 0, draw: 0 },
  openings: {} as Record<number, number[]>,
};

function playTurn(game: typeof initialGame, index: number) {
  const board = [...game.board];
  board[index] = "X";
  let openings = game.openings;
  // Resolve both moves together so the next tap never waits on an animation.
  if (!result(board)) {
    const firstTurn = !game.board.includes("X");
    const recent = firstTurn ? openings[index] ?? [] : [];
    const reply = replyTo(board, recent);
    board[reply] = "O";
    if (firstTurn) openings = { ...openings, [index]: [reply, ...recent].slice(0, 2) };
  }
  const winner = result(board)?.winner;
  if (!winner) return { ...game, board, openings };

  return {
    board,
    openings,
    scores: { ...game.scores, [winner]: game.scores[winner] + 1 },
  };
}

function Piece({ mark }: { mark: Mark }) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true" className={styles[mark]}>
      {mark === "X" ? (
        <path d="M10 10 50 50 M50 10 10 50" />
      ) : (
        <circle cx="30" cy="30" r="22" />
      )}
    </svg>
  );
}

function navigateBoard(event: KeyboardEvent<HTMLButtonElement>, index: number) {
  const row = Math.floor(index / 3);
  const col = index % 3;
  const keys: Record<string, number> = {
    ArrowLeft: row * 3 + (col + 2) % 3,
    ArrowRight: row * 3 + (col + 1) % 3,
    ArrowUp: (index + 6) % 9,
    ArrowDown: (index + 3) % 9,
  };
  if (!(event.key in keys)) return;
  event.preventDefault();
  event.currentTarget.parentElement?.querySelectorAll("button")[keys[event.key]].focus();
}

type Game = "scam" | "classic";

function GameChoices({ choose }: { choose: (game: Game) => void }) {
  return (
    <div className={styles.choices}>
      <button type="button" data-game="scam" aria-label="Spot the Scam" onClick={() => choose("scam")}>
        <span className={styles.envelope} aria-hidden="true" />
        <strong>Spot the Scam</strong>
        <small>Find the red flags</small>
      </button>
      <button type="button" data-game="classic" aria-label="Tic-tac-toe" onClick={() => choose("classic")}>
        <span className={styles.miniBoard} aria-hidden="true">
          <span>
            <Piece mark="X" /><Piece mark="O" /><i />
            <i /><Piece mark="X" /><Piece mark="O" />
            <Piece mark="O" /><i /><Piece mark="X" />
          </span>
        </span>
        <strong>Tic-tac-toe</strong>
        <small>Beat Popeblack</small>
      </button>
    </div>
  );
}

export function GameInvite({ placement = "hero" }: { placement?: "hero" | "floating" | "standalone" }) {
  const standalone = placement === "standalone";
  const floating = placement === "floating";
  const track = useRef<HTMLDivElement>(null);
  const [dock, setDock] = useState<HTMLElement | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [screen, setScreen] = useState<Game | "menu" | null>(null);
  const previous = useRef<Game>("scam");
  const [game, setGame] = useState(initialGame);
  const [hint, setHint] = useState<number>();
  const { board, scores } = game;
  const outcome = result(board);
  const status = outcome
    ? { X: "You won!", O: "Popeblack wins", draw: "It’s a draw" }[outcome.winner]
    : hint !== undefined ? `Try ${positions[hint].toLowerCase()}` : "Your turn";

  useEffect(() => {
    const home = track.current;
    if (standalone || !home) return;

    const mobile = window.matchMedia("(max-width: 1023px)");
    let inView = !floating;
    const update = () => {
      const slot = mobile.matches ? "mobile-game-slot" : "desktop-game-slot";
      setDock(inView ? null : document.getElementById(slot));
    };

    // Observe the reserved space, not the moving button, so docking never shifts the page.
    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[entries.length - 1].intersectionRatio >= 0.99;
        update();
      },
      { rootMargin: "-110px 0px 0px", threshold: 0.99 },
    );
    if (floating) update();
    else observer.observe(home);
    mobile.addEventListener("change", update);
    return () => {
      observer.disconnect();
      mobile.removeEventListener("change", update);
    };
  }, [standalone, floating]);

  useLayoutEffect(() => {
    const modal = dialog.current;
    if (!screen || !modal) return;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    if (screen === "menu") {
      modal.querySelector<HTMLButtonElement>(`[data-game="${previous.current}"]`)?.focus();
    } else {
      previous.current = screen;
      if (screen === "classic") modal.querySelector<HTMLHeadingElement>("h2")?.focus();
    }
  }, [screen]);

  function back() {
    if (standalone) dialog.current?.close();
    else setScreen("menu");
  }

  function play(index: number) {
    if (outcome || board[index]) return;
    setHint(undefined);
    setGame(playTurn(game, index));
  }

  function restart() {
    setHint(undefined);
    setGame({ ...game, board: emptyBoard });
    dialog.current?.querySelector<HTMLButtonElement>("[data-square]")?.focus();
  }

  return (
    <div className={styles.track} ref={track} data-placement={placement}>
      {standalone ? (
        <GameChoices choose={setScreen} />
      ) : dock ? (
        createPortal(
          <button
            type="button"
            className={styles.docked}
            aria-haspopup="dialog"
            aria-label="Play a game"
            title="Play a game"
            onClick={() => setScreen("menu")}
          >
            <Gamepad2 size={23} aria-hidden="true" />
            <span>Play</span>
          </button>,
          dock,
        )
      ) : !floating && (
        <button className={styles.invite} onClick={() => setScreen("menu")} aria-haspopup="dialog" type="button">
          <Gamepad2 size={21} aria-hidden="true" /> Play a game <ChevronRight size={16} aria-hidden="true" />
        </button>
      )}

      <dialog
        className={styles.dialog}
        ref={dialog}
        data-screen={screen}
        aria-label={screen === "classic" ? "You vs. Popeblack" : screen === "scam" ? "Spot the Scam" : "Pick a game"}
        aria-describedby={screen === "classic" && !outcome ? "match-rules" : undefined}
        onClose={(event) => { if (!event.currentTarget.open) setScreen(null); }}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <button className={styles.close} aria-label="Close game" onClick={() => dialog.current?.close()}>
          <X size={19} aria-hidden="true" />
        </button>
        {screen === "menu" && (
          <div className={styles.menu}>
            <h2>Pick a game</h2>
            <GameChoices choose={setScreen} />
            <a href="/games" className={styles.offline}><Download size={16} aria-hidden="true" /> Play offline</a>
          </div>
        )}
        {(screen === "scam" || screen === "classic") && (
          <button type="button" className={styles.back} onClick={back}>
            <ArrowLeft size={16} aria-hidden="true" /> Games
          </button>
        )}
        {screen === "scam" && <SpotTheScam />}
        <div className={styles.match} data-finished={outcome ? true : undefined} hidden={screen !== "classic"}>
          <h2 tabIndex={-1}>{outcome ? status : "You vs. Popeblack"}</h2>
          {!outcome && <p id="match-rules">You’re X. Get three in a row to win.</p>}
          <span className="sr-only" role="status" aria-atomic="true">{status}</span>

          <div className={styles.scores} aria-label="Score" role="group">
            <div><Piece mark="X" /> You <strong>{scores.X}</strong></div>
            <div>Draws <strong>{scores.draw}</strong></div>
            <div><Piece mark="O" /> Popeblack <strong>{scores.O}</strong></div>
          </div>

          <div className={styles.board} role="group" aria-label="Tic-tac-toe board">
            {board.map((mark, i) => (
              <button
                type="button"
                key={i}
                data-square={i}
                data-win={outcome?.line.includes(i) || undefined}
                data-hint={hint === i || undefined}
                aria-label={`${positions[i]}, ${mark || "empty"}${hint === i ? ", suggested move" : ""}`}
                aria-disabled={Boolean(mark || outcome)}
                tabIndex={outcome ? -1 : 0}
                onClick={() => play(i)}
                onKeyDown={(event) => navigateBoard(event, i)}
              >
                {mark ? <Piece mark={mark} /> : <span className={styles.guide}><Piece mark="X" /></span>}
              </button>
            ))}
          </div>

          {outcome ? (
            <GameFinish replay={restart} />
          ) : (
            <div className={styles.controls}>
              <div className={styles.status} aria-hidden="true">
                <span />
                {status}
              </div>
              <div className={styles.tools}>
                <button
                  aria-label="Show hint"
                  title="Show hint"
                  onClick={() => setHint(hintFor(board))}
                >
                  <Lightbulb size={17} aria-hidden="true" /> Hint
                </button>
                <button aria-label="Restart round" title="Restart round" onClick={restart}>
                  <RotateCcw size={17} aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>
      </dialog>
    </div>
  );
}
