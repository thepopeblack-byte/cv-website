import type { BlogPostBody } from "@/data/articles";

export function isPostSlug(value: unknown): value is string {
  return typeof value === "string" && value.length <= 256 &&
    /^[\p{L}\p{N}][\p{L}\p{N}\p{M}._-]*$/u.test(value);
}

export function isWebUrl(value: unknown): value is string {
  if (typeof value !== "string" || !/^https?:\/\//i.test(value)) return false;
  try {
    const url = new URL(value);
    return !url.username && !url.password;
  } catch {
    return false;
  }
}

export function optionalText(value: unknown) {
  return typeof value === "string" ? value.trim() || undefined : undefined;
}

function isArticleLink(href: unknown) {
  return isWebUrl(href) || (typeof href === "string" &&
    /^(?:mailto:[^\s]+|\/(?![\/\\])[^\\]*|#[^\s]+)$/i.test(href));
}

export function normalizeBody(body: BlogPostBody | undefined, excerpt: string): BlogPostBody {
  if (!Array.isArray(body)) return optionalText(body) ?? excerpt;
  const blocks: Exclude<BlogPostBody, string> = [];
  for (const block of body) {
    if (block?._type === "image" && "url" in block) {
      if (typeof block.url === "string" && block.url.startsWith("https://cdn.sanity.io/images/")) {
        blocks.push(block);
      }
    } else if (block?._type === "block" && "children" in block && Array.isArray(block.children)) {
      blocks.push({
        ...block,
        children: block.children.filter((child) => child && typeof child.text === "string"),
        markDefs: Array.isArray(block.markDefs)
          ? block.markDefs.filter((mark) => mark && (mark._type !== "link" || isArticleLink(mark.href)))
          : [],
      });
    }
  }
  return blocks.length ? blocks : excerpt;
}
