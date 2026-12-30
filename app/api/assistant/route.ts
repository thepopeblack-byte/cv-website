import { cases } from "@/data/investigationCases";
import { ask, review } from "@/lib/portfolioAssistant";

const visitors = new Map<string, { until: number; calls: number }>();
let day = 0;
let dailyCalls = 0;

// A small per-process budget for the single-server preview. Extra requests
// fall back to the public index, without contacting the model.
function budget(request: Request) {
  if (!process.env.OPENAI_API_KEY) return false;
  const now = Date.now();
  const today = Math.floor(now / 86400000);
  if (today !== day) { day = today; dailyCalls = 0; }
  if (dailyCalls >= 150) return false;
  const key = request.headers.get("x-forwarded-for")?.split(",")[0].trim().slice(0, 64) || "local";
  for (const [name, record] of visitors) if (record.until <= now) visitors.delete(name);
  const record = visitors.get(key) || { until: now + 60000, calls: 0 };
  if (record.calls >= 8) return false;
  visitors.set(key, { ...record, calls: record.calls + 1 });
  dailyCalls++;
  return true;
}

async function read(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let raw = "";
  let length = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > 3072) {
      await reader.cancel();
      return null;
    }
    raw += decoder.decode(value, { stream: true });
  }
  return JSON.parse(raw + decoder.decode());
}

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store, private" };
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return new Response(null, { status: 403 });
  if (request.headers.get("content-type") !== "application/json") return new Response(null, { status: 415 });
  const body = await read(request).catch(() => null);
  if (body?.kind === "ask" && typeof body.question === "string" && body.question.trim() && body.question.length <= 360) {
    const previous = Array.isArray(body.previous) ? body.previous.slice(0, 2) : [];
    // A page opened in local mode must stay local even after a key is added.
    return Response.json(await ask(body.question.trim(), previous, body.useAI === true && budget(request)), { headers });
  }
  if (body?.kind === "review" && Number.isInteger(body.index) && cases[body.index]
    && Array.isArray(body.answers) && body.answers.length === cases[body.index].decisions.length
    && body.answers.every((value: number) => Number.isInteger(value) && value >= 0 && value <= 2)
    && typeof body.finding === "string" && body.finding.length <= 360) {
    return Response.json(await review(body.index, body.answers, body.finding, budget(request)), { headers });
  }
  return new Response(null, { status: 400 });
}
