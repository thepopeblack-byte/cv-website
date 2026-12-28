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

function finish(board: Board, mark: Mark) {
  for (const line of lines) {
    const empty = line.find((i) => !board[i]);
    if (empty !== undefined && line.filter((i) => board[i] === mark).length === 2) {
      return empty;
    }
  }
}

export function hintFor(board: Board) {
  return finish(board, "X") ?? finish(board, "O") ??
    [4, 0, 8, 2, 6, 1, 3, 5, 7].find((i) => !board[i]);
}

export function replyTo(board: Board) {
  const open = board.flatMap((mark, i) => mark ? [] : [i]);
  const win = finish(board, "O");
  if (win !== undefined) return win;
  // Play a friendly opponent: sometimes leave an opening instead of blocking.
  if (Math.random() < 0.65) {
    const block = finish(board, "X");
    if (block !== undefined) return block;
  }
  return open[Math.floor(Math.random() * open.length)];
}
