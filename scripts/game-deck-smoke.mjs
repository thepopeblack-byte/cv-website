// Run with node --import tsx scripts/game-deck-smoke.mjs.
import assert from "node:assert/strict";
import { nextFact, nextRound } from "../lib/gameDeck.ts";
import { checks, combinations, examples } from "../data/gameExercises.ts";
import { gameFacts } from "../data/gameFacts.ts";
import { scamCases } from "../data/scamCases.ts";

const facts = new Set();
const prompts = new Set();
for (let i = 0; i < 5000; i++) {
  const fact = await nextFact();
  assert.ok(fact && !facts.has(fact.text), fact?.text);
  facts.add(fact.text);
  const cases = await nextRound();
  const flags = cases.filter((item) => item.redFlag).length;
  assert.ok(flags === 2 || flags === 3);
  assert.equal(new Set(cases.map((item) => item.topic)).size, 5);
  for (const item of cases) {
    assert.ok(!prompts.has(item.prompt), item.prompt);
    prompts.add(item.prompt);
  }
}
console.log({
  uniqueFacts: facts.size, uniqueQuestions: prompts.size,
  sourcedFacts: gameFacts.length, authoredQuestions: scamCases.length,
  exampleCombinations: Object.keys(examples).length * combinations,
  scenarioCombinations: Object.keys(checks).length * combinations,
});
