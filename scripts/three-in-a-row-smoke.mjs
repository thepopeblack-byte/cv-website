// node --import tsx --test scripts/three-in-a-row-smoke.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { replyTo, result } from "../lib/three-in-a-row.ts";

test("always take a win or block an immediate threat on every reachable O turn", () => {
  const seen = new Set();
  let turns = 0;
  function visit(board, player) {
    const key = board.map((x) => x ?? "-").join("");
    if (seen.has(key) || result(board)) return;
    seen.add(key);
    const open = board.flatMap((mark, i) => mark ? [] : [i]);
    if (player === "O") {
      turns++;
      const finishes = (mark) => open.filter((i) => result(board.with(i, mark))?.winner === mark);
      const wins = finishes("O");
      const required = wins.length ? wins : finishes("X");
      for (const roll of [0, 0.4, 0.999]) {
        const reply = replyTo(Object.freeze(board), [], () => roll);
        assert.ok(open.includes(reply), key);
        if (required.length) assert.ok(required.includes(reply), key);
      }
    }
    for (const i of open) visit(board.with(i, player), player === "X" ? "O" : "X");
  }
  visit(Array(9).fill(null), "X");
  assert.equal(turns, 2097);
});

test("all nine starts vary and exclude the last two responses even on identical rolls", () => {
  for (let i = 0; i < 9; i++) {
    const board = Array(9).fill(null).with(i, "X");
    const possible = new Set();
    for (let n = 0; n < 8; n++) {
      const rolls = [0.99, ...(i === 4 ? [] : [0.99]), (n + 0.5) / 8];
      possible.add(replyTo(board, [], () => rolls.shift()));
    }
    assert.equal(possible.size, 8);
    const recent = [];
    for (let n = 0; n < 12; n++) {
      const reply = replyTo(board, recent.slice(-2), () => 0);
      assert.ok(!recent.slice(-2).includes(reply));
      assert.notEqual(i, reply);
      recent.push(reply);
    }
  }
});

test("opposite corners can be defended, but a player can still set a trap", () => {
  const board = ["X", null, null, null, "O", null, null, null, "X"];
  function responses(strategyRoll) {
    const moves = new Set();
    for (let n = 0; n < 12; n++) {
      const rolls = [strategyRoll, (n + 0.5) / 12];
      moves.add(replyTo(board, [], () => rolls.shift()));
    }
    return moves;
  }
  assert.deepEqual(responses(0), new Set([1, 3, 5, 7]));
  assert.deepEqual(responses(0.9), new Set([1, 2, 3, 5, 6, 7]));
});
