// node --import tsx --test scripts/assistant-smoke.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { POST } from "../app/api/assistant/route.ts";
import { assess, cases } from "../data/investigationCases.ts";
import { matchPassages, passages } from "../data/portfolioAnswers.ts";
import { ask, review } from "../lib/portfolioAssistant.ts";

function post(payload, site = "same-origin") {
  return POST(new Request("http://localhost/api/assistant", {
    method: "POST",
    headers: { "content-type": "application/json", "sec-fetch-site": site },
    body: JSON.stringify(payload),
  }));
}

test("the local index answers the starter questions and declines unrelated ones", () => {
  assert.equal(new Set(passages.map(item => item.id)).size, passages.length);
  assert.deepEqual(matchPassages("How does Kayode trace a crypto payment?"), ["forum", "intelligence"]);
  assert.deepEqual(matchPassages("Which partnerships has he worked on?"), ["commercial"]);
  assert.deepEqual(matchPassages("What did he teach on the RCMP course?"), ["rcmp", "courtroom"]);
  assert.deepEqual(matchPassages("Who is the president of Italy?"), []);
});

test("each case has a fixed result and targeted feedback without OpenAI", async () => {
  for (const [index, answers] of [[1, 2, 0], [0, 2, 1]].entries()) {
    const file = cases[index];
    assert.equal(assess(file, answers).filter(item => item.passed).length, 3);
    answers[1] = 0;
    const results = assess(file, answers);
    assert.deepEqual(results.map(item => item.passed), [true, false, true]);
    assert.ok((await review(index, answers, "", false)).note.includes(results[1].reason));
  }
});

test("cross-site, oversized and invalid review requests cannot trigger AI", async () => {
  assert.equal((await post({ kind: "ask", question: "Who is Kayode?" }, "cross-site")).status, 403);
  for (const payload of [
    { kind: "ask", question: " " },
    { kind: "ask", question: "x".repeat(361) },
    { kind: "ask", question: "CV", extra: "x".repeat(5000) },
    { kind: "review", index: 2, answers: [0, 1, 2], finding: "" },
    { kind: "review", index: 0, answers: [0, 1, -1], finding: "" },
  ]) assert.equal((await post(payload)).status, 400);
});

test("mocked AI uses only portfolio links, filters output and falls back safely", async t => {
  const original = process.env.OPENAI_API_KEY;
  process.env.OPENAI_API_KEY = "mock";
  t.after(() => {
    if (original === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = original;
  });
  let output = { answer: "Kayode helped develop partnerships with Morpheus and AITECH Cloud Network.", ids: ["commercial"] };
  const mock = t.mock.method(globalThis, "fetch", async () => {
    if (!output) throw Error("offline");
    return Response.json({
      status: "completed",
      output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify(output) }] }],
    });
  });
  await post({ kind: "ask", question: "Partnerships?", useAI: false });
  assert.equal(mock.mock.callCount(), 0);
  const response = await post({ kind: "ask", question: "Partnerships?", useAI: true, previous: ["profile", "not-a-source"] });
  assert.match(response.headers.get("cache-control"), /no-store/);
  const reply = await response.json();
  assert.equal(reply.answer, output.answer);
  assert.equal(reply.sources[0].href, "/impact#secret-foundation");
  const [url, opts] = mock.mock.calls[0].arguments;
  assert.equal(url, "https://api.openai.com/v1/responses");
  const body = JSON.parse(opts.body);
  assert.equal(body.store, false);
  assert.deepEqual(JSON.parse(body.input).previous, ["profile"]);
  for (const answer of ["Fake 9000", "Read https://bad.example"]) {
    output = { ids: ["commercial"], answer };
    assert.equal((await ask("Sales", [], true)).answer, undefined);
  }
  output = { ids: ["unknown"], answer: "Fake" };
  assert.equal((await ask("Sales", [], true)).mode, "local");
  output = { note: "You checked both addresses. Note who remains unidentified." };
  assert.deepEqual(await review(0, [1, 2, 0], "", true), { mode: "ai", ...output });
  output = null;
  assert.equal((await ask("RCMP", [], true)).sources[0].id, "rcmp");
  assert.equal((await review(0, [1, 2, 0], "", true)).mode, "local");
});
