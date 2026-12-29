import type { KeyboardEvent } from "react";
import type { Board, Mark } from "@/lib/three-in-a-row";
import styles from "./GameInvite.module.css";

export const positions = [
  "Top left", "Top middle", "Top right",
  "Middle left", "Centre", "Middle right",
  "Bottom left", "Bottom middle", "Bottom right",
];

export function Piece({ mark }: { mark: Mark }) {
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

type Props = {
  board: Board;
  play: (index: number) => void;
  line?: number[];
  hint?: number;
  mark?: Mark;
  locked?: boolean;
};

export function GameBoard({ board, play, line, hint, mark: guide = "X", locked = false }: Props) {
  return (
    <div className={styles.board} role="group" aria-label="Tic-tac-toe board">
      {board.map((mark, i) => (
        <button
          type="button"
          key={i}
          data-square={i}
          data-win={line?.includes(i) || undefined}
          data-hint={hint === i || undefined}
          aria-label={`${positions[i]}, ${mark || "empty"}${hint === i ? ", suggested move" : ""}`}
          aria-disabled={Boolean(mark || locked)}
          tabIndex={locked ? -1 : 0}
          onClick={() => !locked && !mark && play(i)}
          onKeyDown={(event) => navigateBoard(event, i)}
        >
          {mark ? <Piece mark={mark} /> : <span className={styles.guide}><Piece mark={guide} /></span>}
        </button>
      ))}
    </div>
  );
}
