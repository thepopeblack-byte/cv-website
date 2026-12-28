"use client";

import { Gamepad2, Lightbulb, RotateCcw, X } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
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
const initialGame = { board: emptyBoard, scores: { X: 0, O: 0, draw: 0 } };

function playTurn(game: typeof initialGame, index: number) {
  const board = [...game.board];
  board[index] = "X";
  // Resolve both moves together so the next tap never waits on an animation.
  if (!result(board)) board[replyTo(board)] = "O";
  const winner = result(board)?.winner;
  if (!winner) return { ...game, board };

  return {
    board,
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

export function GameInvite({ standalone = false }: { standalone?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [game, setGame] = useState(initialGame);
  const [hint, setHint] = useState<number>();
  const { board, scores } = game;
  const outcome = result(board);
  const status = outcome
    ? { X: "You won!", O: "Popeblack wins", draw: "It’s a draw" }[outcome.winner]
    : hint !== undefined ? `Try ${positions[hint].toLowerCase()}` : "Your turn";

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
    <div className={styles.track} data-standalone={standalone || undefined}>
      <SpotTheScam standalone={standalone} onClassic={() => dialog.current?.showModal()} />
      {standalone && (
        <button className="button-secondary" onClick={() => dialog.current?.showModal()} aria-haspopup="dialog">
          <Gamepad2 size={20} aria-hidden="true" /> Tic-tac-toe
        </button>
      )}

      <dialog
        className={styles.dialog}
        ref={dialog}
        aria-label="You vs. Popeblack"
        aria-describedby={outcome ? undefined : "match-rules"}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className={styles.match} data-finished={outcome ? true : undefined}>
          <button className={styles.close} aria-label="Close game" onClick={() => dialog.current?.close()}>
            <X size={19} aria-hidden="true" />
          </button>
          <div className={styles.kicker}><Gamepad2 size={18} aria-hidden="true" /> Tic-tac-toe</div>
          <h2>{outcome ? status : "You vs. Popeblack"}</h2>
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
