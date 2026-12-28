import assert from "node:assert/strict";

const site = "https://www.popeblack.com";
const base = process.env.PORTFOLIO_PREVIEW_URL || "http://127.0.0.1:3010";
const get = (path) => fetch(new URL(path, base), { redirect: "manual" });
const html = async (path) => {
  const response = await get(path);
  assert.equal(response.status, 200, path);
  assert.doesNotMatch(response.headers.get("x-robots-tag") ?? "", /noindex/i, path);
  return response.text();
};

assert.ok((await html("/robots.txt")).includes(`Sitemap: ${site}/sitemap.xml`));
const sitemap = await html("/sitemap.xml");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc));
const paths = new Set(urls.map(({ pathname }) => pathname));
assert.equal(paths.size, urls.length, "Duplicate sitemap URL");
for (const path of ["/", "/impact", "/profile", "/experience", "/expertise", "/blog", "/blog/from-forum-to-blockchain"]) {
  assert.ok(paths.has(path), `Sitemap missing ${path}`);
}

const titles = new Set();
const descriptions = new Set();
for (const { origin, pathname } of urls) {
  assert.equal(origin, site);
  const page = await html(pathname);
  const title = page.match(/<title>([^<]+)<\/title>/)?.[1];
  const description = page.match(/<meta name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && !titles.has(title), `Missing or duplicate title: ${pathname}`);
  assert.ok(description && !descriptions.has(description), `Missing or duplicate description: ${pathname}`);
  titles.add(title);
  descriptions.add(description);
  assert.doesNotMatch(page, /<meta name="(?:robots|googlebot)"[^>]*noindex/i, pathname);
  assert.equal((page.match(/<h1[ >]/g) ?? []).length, 1, pathname);
  for (const tag of ['link rel="canonical" href', 'meta property="og:url" content']) {
    const values = [...page.matchAll(new RegExp('<' + tag + '="([^"]+)"', "g"))];
    assert.equal(values.length, 1, `${pathname} ${tag}`);
    assert.equal(new URL(values[0][1]).href, site + pathname, pathname);
  }
  const schemas = [...page.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(([, data]) => JSON.parse(data)).flatMap((node) => node["@graph"] ?? node);
  assert.equal(schemas.some((node) => node["@type"] === "ProfilePage"), pathname === "/profile", pathname);
  if (pathname === "/blog/from-forum-to-blockchain") {
    const post = schemas.find((node) => node["@type"] === "BlogPosting");
    assert.equal(post?.author[0].url, site + "/profile");
    assert.equal(post.mainEntityOfPage, site + pathname);
  }
}

for (const slug of ["ai-agent-security", "tracing-bybit-billion"]) {
  const path = "/blog/" + slug;
  assert.ok(!paths.has(path), path);
  assert.ok((await html(path)).includes(`rel="canonical" href="https://hacken.io/discover/${slug}/"`), path);
}
const legacy = await get("/blog/secret-network-africa-cryptocurrency-academy-kenya-blockchain-crypto-adoption");
assert.equal(legacy.status, 308);
assert.equal(new URL(legacy.headers.get("location"), base).href, base + "/impact#secret-africa");
assert.ok((await html("/impact")).includes('id="secret-africa"'));
console.log(`PASS: ${paths.size} canonical pages, article attribution and Kenya case redirect on ${base}`);
