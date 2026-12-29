import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { GET, POST } from "../app/api/game-stats/route.ts";
import { readStats, recordChallenge } from "../lib/gameStats.ts";

test("completed games persist and only one solo receipt is counted across retries and restarts", async () => {
  process.env.GAME_DATA_DIR = mkdtempSync(join(tmpdir(), "popeblack-stats-"));
  const id = randomUUID();
  const submit = (game, receipt = id, site = "same-origin") => POST(new Request("https://example.org/api/game-stats", {
    method: "POST",
    headers: { "x-round-id": receipt, "x-solo-game": game, "sec-fetch-site": site },
  })).status;
  assert.equal(submit("scam", id, "cross-site"), 403);
  assert.equal(submit("challenge"), 400);
  assert.equal(submit("classic", "invalid"), 400);
  assert.equal(submit("classic"), 204);
  assert.equal(submit("classic"), 204);
  assert.equal(submit("scam", randomUUID()), 204);
  recordChallenge("scam");
  recordChallenge("scam");
  const stats = readStats();
  assert.deepEqual(stats.classic, { solo: 1, challenge: 0 });
  assert.deepEqual(stats.scam, { solo: 1, challenge: 2 });
  assert.match(stats.since, /^\d{4}-\d\d-\d\d$/);
  const response = GET();
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.deepEqual(await response.json(), stats);
  const stored = execFileSync(process.execPath, ["--require", "tsx/cjs", "-e",
    "const db=require('./lib/gameStats.ts');db.recordSolo('classic',process.argv[1]);console.log(JSON.stringify(db.readStats()))", id],
    { encoding: "utf8" });
  assert.deepEqual(JSON.parse(stored), stats);
});
