import { setTimeout as delay } from "node:timers/promises";
import { isValidSignature, SIGNATURE_HEADER_NAME } from "@sanity/webhook";
import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { isPostSlug } from "@/lib/postInput";

// Sanity sends a projection with only the type and two slugs, not the article.
const maxBytes = 16 * 1024;

async function readPayload(request: Request) {
  if (Number(request.headers.get("content-length")) > maxBytes) return null;
  const reader = request.body?.getReader();
  if (!reader) return "";
  const buffer = new Uint8Array(maxBytes);
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) return new TextDecoder("utf-8", { fatal: true }).decode(buffer.subarray(0, size));
    if (size + value.length > maxBytes) {
      await reader.cancel();
      return null;
    }
    buffer.set(value, size);
    size += value.length;
  }
}

export async function POST(request: Request) {
  const secret = process.env.SANITY_REVALIDATE_SECRET?.trim();

  if (!secret) {
    return NextResponse.json(
      { message: "Revalidation is not configured." },
      { status: 503 },
    );
  }

  const signature = request.headers.get(SIGNATURE_HEADER_NAME);
  const unauthorized = () => NextResponse.json(
    { message: "Invalid webhook signature." }, { status: 401 },
  );
  if (!signature) return unauthorized();
  const invalid = () => NextResponse.json(
    { message: "Invalid webhook payload." }, { status: 400 },
  );
  const raw = await readPayload(request).catch(() => undefined);
  if (raw === null) {
    return NextResponse.json({ message: "Payload too large." }, { status: 413 });
  }
  if (!raw) return invalid();
  if (!(await isValidSignature(raw, signature, secret).catch(() => false))) return unauthorized();

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return invalid();
  }
  if (!body || typeof body !== "object" || !("_type" in body) || typeof body._type !== "string") {
    return invalid();
  }
  if (body._type !== "post") {
    return NextResponse.json({ revalidated: false, ignored: true });
  }

  const slugs: string[] = [];
  for (const field of ["slug", "previousSlug"] as const) {
    const value: unknown = (body as Record<string, unknown>)[field];
    if (value == null) continue;
    const slug = typeof value === "object" && "current" in value ? value.current : value;
    if (!isPostSlug(slug)) return invalid();
    if (!slugs.includes(slug)) slugs.push(slug);
  }
  if (!slugs.length) return invalid();

  // Preserve next-sanity's delay for the Content Lake read replica to catch up.
  await delay(3000);
  revalidateTag("sanity:posts", "max");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/blog/[slug]", "page");
  revalidatePath("/newsletter");
  revalidatePath("/sitemap.xml");

  slugs.forEach((slug) => {
    revalidatePath(`/blog/${slug}`);
  });

  return NextResponse.json({ revalidated: true, slugs });
}
