export type Mark = "X" | "O";
export type Board = (Mark | null)[];

const lines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

export function result(board: Board): { winner: Mark | "draw"; line: number[] } | null {
  const line = lines.find(([a, b, c]) =>
    board[a] && board[a] === board[b] && board[b] === board[c],
  );
  const winner = line && board[line[0]];
  if (line && winner) return { winner, line };
  if (board.every(Boolean)) return { winner: "draw", line: [] };
  return null;
}

function winningMoves(board: Board, mark: Mark) {
  const moves: number[] = [];
  for (const line of lines) {
    const empty = line.find((i) => !board[i]);
    if (empty !== undefined && !moves.includes(empty) &&
        line.every((i) => i === empty || board[i] === mark)) {
      moves.push(empty);
    }
  }
  return moves;
}

export function hintFor(board: Board) {
  return winningMoves(board, "X")[0] ?? winningMoves(board, "O")[0] ??
    [4, 0, 8, 2, 6, 1, 3, 5, 7].find((i) => !board[i]);
}

function after(board: Board, square: number, mark: Mark) {
  const next = [...board];
  next[square] = mark;
  return next;
}

function allowsFork(board: Board, move: number, open: number[]) {
  const next = after(board, move, "O");
  // If O threatens a win, X can only play a fork that also blocks it.
  const [forced] = winningMoves(next, "O");
  return (forced === undefined ? open : [forced]).some((i) =>
    i !== move && winningMoves(after(next, i, "X"), "X").length >= 2,
  );
}

export function replyTo(board: Board, recentOpenings: readonly number[] = [], random = Math.random) {
  const open = board.flatMap((mark, i) => mark ? [] : [i]);
  const pick = (moves: number[]) => moves[Math.floor(random() * moves.length)];
  const wins = winningMoves(board, "O");
  if (wins.length) return pick(wins);
  const blocks = winningMoves(board, "X");
  if (blocks.length) return pick(blocks);

  if (open.length === 8) {
    const fresh = open.filter((i) => !recentOpenings.includes(i));
    if (fresh.includes(4) && random() < 0.35) return 4;
    const corners = fresh.filter((i) => i !== 4 && i % 2 === 0);
    return pick(corners.length && random() < 0.5 ? corners : fresh);
  }

  const forks = open.filter((i) => winningMoves(after(board, i, "O"), "O").length >= 2);
  if (forks.length) return pick(forks);
  // Occasionally look ahead for a trap, but leave room for a well-timed fork.
  if (open.length >= 4 && random() < 1 / 3) {
    const safe = open.filter((i) => !allowsFork(board, i, open));
    if (safe.length) return pick(safe);
  }
  return pick(open);
}
