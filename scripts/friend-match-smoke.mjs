// node --import tsx --test scripts/friend-match-smoke.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { createLobby } from "../lib/gameRooms.ts";
import { scamCases } from "../data/scamCases.ts";

async function start(t, game) {
  let now = Date.now();
  t.mock.method(Date, "now", () => now);
  const tick = (ms) => { now += ms; };
  const played = [];
  const request = createLobby(game => played.push(game));
  await assert.rejects(request({ action: "create", game, name: "  " }), /nickname/);
  const host = await request({ action: "create", name: "Kay", game });
  const { id } = host.view;
  assert.ok(!JSON.stringify(host.view).includes(host.token));
  const pending = request({ action: "watch", token: host.token, version: host.view.version, id });
  const join = () => request({ action: "join", id, name: "Jo", game });
  const guest = await join();
  assert.notEqual(guest.token, host.token);
  const connected = await pending;
  assert.equal(connected.view.peer.name, "Jo");
  assert.ok(!JSON.stringify(connected).includes(guest.token));
  await assert.rejects(join(), /available/);
  await assert.rejects(request({ action: "watch", id }), /invitation/);
  const send = (token) => async (view, action = "watch", extra = {}) => {
    const { round, step } = view;
    return (await request({ token, id, round, step, action, ...extra })).view;
  };
  const x = send(host.token);
  const o = send(guest.token);
  const waiting = await x(connected.view, "ready");
  assert.equal(waiting.phase, "lobby");
  const countdown = await o(waiting, "ready");
  assert.equal(countdown.phase, "countdown");
  assert.equal(countdown.question, null);
  tick(3000);
  return { x, o, tick, played, view: await x(countdown) };
}

test("private seats, live updates, legal turns, scores, rematches and expiry", async t => {
  const { x, o, tick, played, view } = await start(t, "classic");
  const move = (fn, state, square) => fn(state, "move", { square });
  assert.equal((await move(o, view, 0)).step, 0);
  assert.equal((await move(x, view, -1)).step, 0);
  const watch = o(view, "watch", { version: view.version });
  const first = await move(x, view, 0);
  assert.equal((await watch).board[0], "X");
  assert.equal((await move(o, first, 0)).step, 1);
  const second = await move(o, first, 3);
  assert.equal((await move(x, view, 1)).step, 2);
  const third = await move(x, second, 1);
  const fourth = await move(o, third, 4);
  const win = await move(x, fourth, 2);
  assert.equal(win.winner, "X");
  assert.equal(win.me.wins, 1);
  await o(win);
  await x(win);
  assert.deepEqual(played, ["classic"]);
  assert.equal((await x(win, "ready")).phase, "result");
  const rematch = await o(win, "ready");
  assert.equal(rematch.turn, "O");
  assert.equal(rematch.peer.wins, 1);
  tick(3000);
  assert.equal((await move(o, first, 3)).step, 0);
  tick(30_000);
  const timeout = await o(rematch);
  assert.equal(timeout.winner, "X");
  assert.equal(timeout.peer.wins, 2);
  assert.deepEqual(played, ["classic"]); // Nobody moved in the second round.
  await x(timeout, "leave");
  assert.equal((await o(timeout)).phase, "left");
  tick(31_000);
  await assert.rejects(o(timeout), /expired/);
});

test("synchronised quiz hides the verdict, locks answers, applies a speed bonus and rotates cases", async t => {
  const { x, o, tick, played, view } = await start(t, "scam");
  const seen = new Set();
  let state = view;
  for (let i = 0; i < 5; i++) {
    const peer = await o(state);
    assert.deepEqual(state.question, peer.question);
    assert.equal(state.step, i);
    assert.equal(state.reveal, null);
    const item = scamCases.find(c => c.prompt === state.question.prompt);
    assert.ok(item);
    seen.add(item.prompt);
    assert.ok(!JSON.stringify(peer).includes(item.clue));
    const first = await x(state, "answer", { flag: item.redFlag });
    const duplicate = await x(state, "answer", { flag: !item.redFlag });
    assert.equal(duplicate.answer, item.redFlag);
    const waiting = await o(first);
    assert.equal(waiting.peer.points, i * 110);
    assert.equal(waiting.answer, null);
    assert.equal(waiting.reveal, null);
    tick(3000);
    const reveal = await o(state, "answer", { flag: item.redFlag });
    assert.equal(reveal.phase, "reveal");
    assert.equal(reveal.reveal.clue, item.clue);
    assert.equal(reveal.me.points, (i + 1) * 108);
    tick(4000);
    state = await x(reveal);
  }
  assert.equal(seen.size, 5);
  assert.equal(state.winner, "X");
  assert.deepEqual(played, ["scam"]);
  await x(state, "ready");
  await o(state, "ready");
  tick(3000);
  const again = await x(state);
  assert.equal(again.me.points, 0);
  assert.ok(!seen.has(again.question.prompt));
  tick(15_000);
  const late = await o(again, "answer", { flag: true });
  assert.equal(late.phase, "reveal");
  assert.equal(late.answer, null);
  tick(100_000);
  assert.equal((await x(late)).winner, "draw");
  assert.deepEqual(played, ["scam"]);
});
