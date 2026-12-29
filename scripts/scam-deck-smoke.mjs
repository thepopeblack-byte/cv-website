// node --import tsx --test scripts/scam-deck-smoke.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { checks, combinations } from "../data/gameExercises.ts";
import { scamCases } from "../data/scamCases.ts";
import { nextFact, nextRound } from "../lib/gameDeck.ts";

test("both verdicts are represented and every pattern distinguishes its two outcomes", () => {
  const prompts = new Set(scamCases.map(({ prompt }) => prompt));
  assert.equal(prompts.size, scamCases.length);
  for (const topic of new Set(scamCases.map(({ topic }) => topic))) {
    for (const flag of [true, false]) {
      assert.ok(scamCases.filter(item => item.topic === topic && item.redFlag === flag).length >= 8);
    }
    assert.ok(Object.values(checks).filter(item => item.topic === topic).length >= 12);
  }
  for (const check of Object.values(checks)) {
    for (const a of [10, 1009]) {
      for (const b of [1100, 2099]) {
        for (const flag of [true, false]) {
          const prompt = check.prompt(a, b, flag);
          assert.ok(!prompts.has(prompt), prompt);
          assert.doesNotMatch(prompt, /undefined|NaN|\$\{/);
          prompts.add(prompt);
          assert.ok((flag ? check.flag : check.ok).length);
        }
      }
    }
  }
});

test("a returning player keeps their history and each topic gets a nine-round cooldown", async (t) => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    if (prior) Object.defineProperty(globalThis, "localStorage", prior);
    else delete globalThis.localStorage;
  });
  const key = "popeblack:game-deck:1";
  const seen = scamCases.map(({ prompt }) => prompt);
  let saved = JSON.stringify({
    seen,
    recent: ["case:card"],
    series: { "case:card": { offset: 37, used: 3 } },
  });
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: (id) => id === key ? saved : null,
    setItem: (id, value) => { assert.equal(id, key); saved = value; },
  } });
  const prompts = new Set(seen);
  const lastRound = new Map([["case:card", -1]]);
  for (let i = 0; i < 100; i++) {
    const before = JSON.parse(saved).series;
    const round = await nextRound();
    const after = JSON.parse(saved).series;
    const changed = Object.keys(after).filter(id => before[id]?.used !== after[id].used);
    assert.equal(changed.length, 5);
    for (const id of changed) {
      assert.ok(i - (lastRound.get(id) ?? -Infinity) > 9, id);
      lastRound.set(id, i);
    }
    for (const item of round) {
      assert.ok(!prompts.has(item.prompt), item.prompt);
      prompts.add(item.prompt);
    }
    await nextFact();
  }
  assert.equal(lastRound.size, Object.keys(checks).length);
  const card = JSON.parse(saved).series["case:card"];
  assert.equal(card.offset, 37);
  assert.ok(card.used > 3);

  const exhausted = Object.fromEntries(Object.keys(checks).map(name =>
    ["case:" + name, { offset: 0, used: combinations }]));
  saved = JSON.stringify({ seen, series: exhausted, recent: [] });
  assert.deepEqual(await nextRound(), []);
});
