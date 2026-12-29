// Run locally with node --import tsx --test scripts/maintenance-smoke.mjs
import assert from "node:assert/strict";
import { test } from "node:test";
import { encodeSignatureHeader, SIGNATURE_HEADER_NAME } from "@sanity/webhook";
import { POST } from "../app/api/revalidate/route.ts";
import { normalizePost } from "../lib/sanity.ts";
import { nextFact, nextRound } from "../lib/gameDeck.ts";
import { gameFacts } from "../data/gameFacts.ts";
import { examples } from "../data/gameExercises.ts";

test("Sanity webhook only handles signed, bounded post notifications", async (t) => {
  const original = process.env.SANITY_REVALIDATE_SECRET;
  t.after(() => {
    if (original === undefined) delete process.env.SANITY_REVALIDATE_SECRET;
    else process.env.SANITY_REVALIDATE_SECRET = original;
  });
  const secret = "local-unit-test-only";
  const send = async (body, signed = true) => POST(new Request("http://localhost/api/revalidate", {
    method: "POST",
    headers: signed ? {
      [SIGNATURE_HEADER_NAME]: await encodeSignatureHeader(body, Date.now(), secret),
    } : {},
    body,
  }));
  process.env.SANITY_REVALIDATE_SECRET = " ";
  assert.equal((await send("{}")).status, 503);
  process.env.SANITY_REVALIDATE_SECRET = secret;
  assert.equal((await send("{}", false)).status, 401);
  assert.equal((await send("not json")).status, 400);
  assert.equal((await send(" ".repeat(17000))).status, 413);
  assert.equal((await send('{"_type":"post","slug":"not/a/slug"}')).status, 400);
  assert.equal((await send('{"_type":"post"}')).status, 400);
  const ignored = await send('{"_type":"category"}');
  assert.deepEqual(await ignored.json(), { revalidated: false, ignored: true });
});

test("incomplete CMS posts don't break the blog or change visibility", () => {
  const base = { _id: "sample", slug: "sample", date: "2026-01-01", title: "Example", excerpt: "Text" };
  assert.equal(normalizePost({ ...base, date: "unknown" }), null);
  assert.equal(normalizePost({ ...base, slug: "a/b" }), null);
  assert.equal(normalizePost({ ...base, contentType: "external", externalUrl: "not a URL" }), null);
  const post = normalizePost({
    ...base, visibility: "hidden", tags: [null, "  valid  ", {}, ""],
    body: [null, { _type: "block", children: [{ _type: "span", text: "Keep me" }],
      markDefs: [{ _type: "link", href: "https://example.org/" }, { _type: "link", href: "file:local" }] }],
  });
  assert.equal(post.visibility, "hidden");
  assert.deepEqual(post.tags, ["valid"]);
  assert.equal(post.body[0].children[0].text, "Keep me");
  assert.equal(post.body[0].markDefs.length, 1);
});

test("damaged game saves recover and a full quota still allows new draws", async (t) => {
  let saved = "{";
  let writable = true;
  const previous = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "localStorage", previous);
    else delete globalThis.localStorage;
  });
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: {
    getItem: () => saved,
    setItem: (_, value) => {
      if (!writable) throw new Error("quota");
      saved = value;
    },
  } });
  const first = await nextFact();
  assert.deepEqual(JSON.parse(saved).seen, [first.text]);
  saved = JSON.stringify({
    seen: gameFacts.map(f => f.text), recent: [null],
    series: Object.fromEntries(Object.keys(examples).map(id => ["example:" + id, { used: -1 }])),
  });
  const worked = await nextFact();
  assert.equal(worked.source, "Worked example");
  assert.doesNotMatch(worked.text, /NaN|undefined/);
  assert.equal((await nextRound()).length, 5);
  writable = false;
  const rounds = new Set();
  for (let i = 0; i < 20; i++) rounds.add((await nextFact()).text);
  assert.equal(rounds.size, 20);
});
