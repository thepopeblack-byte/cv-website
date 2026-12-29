import { createLobby, MatchError } from "@/lib/gameRooms";
import { recordChallenge } from "@/lib/gameStats";

const handle = createLobby(recordChallenge);
const headers = { "Cache-Control": "private, no-store" };
const creates = new Map<string, { count: number; until: number }>();

async function readAction(request: Request) {
  if (request.headers.get("sec-fetch-site") === "cross-site" ||
      request.headers.get("content-type") !== "application/json" || !request.body) {
    throw new MatchError("Invalid request.", 400);
  }
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let text = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 1024) {
      await reader.cancel();
      throw new MatchError("Request too large.", 413);
    }
    text += decoder.decode(value, { stream: true });
  }
  const body: unknown = JSON.parse(text + decoder.decode());
  if (!body || typeof body !== "object" || Array.isArray(body)) throw new MatchError("Invalid action.");
  return body as Record<string, unknown>;
}

export async function POST(request: Request) {
  try {
    const input = await readAction(request);
    if (input.action === "create") {
      const now = Date.now();
      for (const [key, entry] of creates) if (entry.until <= now) creates.delete(key);
      const key = request.headers.get("x-forwarded-for")?.split(",")[0].trim().slice(0, 64) || "local";
      const entry = creates.get(key) ?? { count: 0, until: now + 60_000 };
      if (entry.count >= 12 || creates.size >= 1000) throw new MatchError("Please wait a minute before creating another game.", 429);
      creates.set(key, { ...entry, count: entry.count + 1 });
    }
    const data = await handle(input, request.signal);
    return Response.json(data, { headers });
  } catch (error) {
    const failure = error instanceof MatchError ? error : new MatchError("Could not read that game request.");
    return Response.json({ error: failure.message }, { status: failure.status, headers });
  }
}
