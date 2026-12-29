import { readStats, recordSolo } from "@/lib/gameStats";

const headers = { "Cache-Control": "private, no-store" };
const limits = new Map<string, { until: number; count: number }>();

export function GET() {
  try {
    return Response.json(readStats(), { headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}

// The browser can report one solo result, never a number or a friend match.
export function POST(request: Request) {
  const game = request.headers.get("x-solo-game");
  const id = request.headers.get("x-round-id");
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return new Response(null, { status: 403 });
  if ((game !== "scam" && game !== "classic") || !id ||
      !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(id)) {
    return new Response(null, { status: 400 });
  }
  const now = Date.now();
  const key = request.headers.get("x-forwarded-for")?.split(",")[0].trim().slice(0, 64) || "local";
  const limit = limits.get(key);
  if (!limit || limit.until <= now) {
    for (const [ip, value] of limits) if (value.until <= now) limits.delete(ip);
    if (limits.size >= 1000) return new Response(null, { status: 429 });
    limits.set(key, { until: now + 60_000, count: 1 });
  } else if (++limit.count > 60) {
    return new Response(null, { status: 429 });
  }
  try {
    recordSolo(game, id);
    return new Response(null, { status: 204, headers });
  } catch {
    return new Response(null, { status: 503, headers });
  }
}
