import assert from "node:assert/strict";
import { chromium } from "@playwright/test";

const live = process.argv.includes("--live");
const origin = live ? "https://www.popeblack.com" : (process.env.PORTFOLIO_PREVIEW_URL || "http://127.0.0.1:3010");
const browser = await chromium.launch(process.env.CI ? { channel: "chrome" } : {});
const consent = (page, name) => page.getByRole("button", { name, exact: true }).click();
const commands = (page) => page.evaluate(() =>
  (window.dataLayer ?? []).filter(item => item[0]).map(item => Array.from(item)));
const waitForEvent = (page, name) => page.waitForFunction(
  event => window.dataLayer?.some(item => item[0] === "event" && item[1] === event), name);

async function checkConsentAndEvents() {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const scripts = [];
  // Stub all analytics and external requests, including the form endpoint.
  await page.route("**/*", route => {
    const request = route.request();
    const url = new URL(request.url());
    if (request.method() === "POST") return route.fulfill({ json: { ok: true } });
    if (url.origin === origin) return route.continue();
    if (["www.googletagmanager.com", "www.clarity.ms"].includes(url.hostname)) {
      scripts.push(url.hostname);
      return route.fulfill({ body: "", contentType: "text/javascript" });
    }
    return route.abort();
  });
  await page.goto(origin + "/newsletter", { waitUntil: "domcontentloaded" });
  await consent(page, "Reject analytics");
  await page.reload({ waitUntil: "domcontentloaded" });
  await consent(page, "Change analytics preferences");
  assert.deepEqual(scripts, []);
  assert.deepEqual(await commands(page), []);
  await consent(page, "Accept analytics");
  await waitForEvent(page, "newsletter_page_view");
  await page.locator(".substack-signup").scrollIntoViewIfNeeded();
  await waitForEvent(page, "newsletter_section_view");
  await page.waitForFunction(() => document.getElementById("popeblack-ga4-script"));
  assert.equal(await page.evaluate(() => window.dataLayer.every(
    item => Object.prototype.toString.call(item) === "[object Arguments]")), true);
  const initial = await commands(page);
  assert.equal(initial.filter(([cmd]) => cmd === "config").length, 1);
  assert.equal(initial.find(([cmd]) => cmd === "config")[2].send_page_view, false);
  assert.equal(initial.filter(([, name]) => name === "page_view").length, 1);
  assert.equal(initial.find(([cmd, op]) => cmd === "consent" && op === "update")[2].ad_storage, "denied");

  await page.goto(origin + "/?probe=private_marker", { waitUntil: "domcontentloaded" });
  await waitForEvent(page, "page_view");
  const hero = page.locator("#profile");
  for (const label of ["Discuss a role", "Book a Call", "Download CV"]) {
    await hero.getByRole("link", { name: label }).evaluate(link => {
      link.addEventListener("click", event => event.preventDefault(), { once: true });
      link.click();
    });
  }
  await page.locator("#contact input[name=name]").fill("private_marker");
  await page.locator("#contact input[name=email]").fill("private_marker@example.org");
  await page.locator("#contact textarea").fill("private_marker");
  await page.locator("#contact button[type=submit]").click();
  await waitForEvent(page, "generate_lead");
  const history = await commands(page);
  for (const name of ["email_click", "book_call_click", "cv_download", "generate_lead", "contact_form_start"]) {
    const hits = history.filter(([, event]) => event === name);
    assert.equal(hits.length, 1, name);
    if (name.endsWith("click") || name === "cv_download") assert.equal(hits[0][2].location, "hero");
  }
  assert(!JSON.stringify(history).includes("private_marker"), "Private data in analytics commands");
  await hero.getByRole("link", { name: "Selected Work" }).click();
  await page.locator("#cipherowl").scrollIntoViewIfNeeded();
  await waitForEvent(page, "work_case_view");
  await page.locator("#cipherowl a[href='/blog/from-forum-to-blockchain']").click();
  await waitForEvent(page, "blog_post_view");
  const journey = await commands(page);
  assert.equal(journey.filter(([, name]) => name === "blog_post_click").length, 1);
  // Google is stubbed here: only the landing view is manual. The live check covers history.
  assert.deepEqual(journey.filter(([, name]) => name === "page_view").map(([, , data]) => data.page_path), ["/"]);
  assert.equal(journey.find(([, name]) => name === "work_case_view")[2].page_location, origin + "/impact");
  assert.equal(journey.find(([, name]) => name === "blog_post_view")[2].page_location,
    origin + "/blog/from-forum-to-blockchain");
  await consent(page, "Change analytics preferences");
  const previous = scripts.length;
  await Promise.all([
    page.waitForEvent("domcontentloaded"),
    consent(page, "Reject analytics"),
  ]);
  await page.getByRole("button", { name: "Change analytics preferences" }).waitFor();
  assert.equal(scripts.length, previous);
  assert.deepEqual(await commands(page), []);
  await page.close();
  console.log("PASS: consent, withdrawal, navigation, article, case, newsletter and private form tests.");
}

async function checkSharedConsent() {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  await context.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin === origin) return route.continue();
    return route.fulfill({ body: "", contentType: "text/javascript" });
  });
  const first = await context.newPage();
  const second = await context.newPage();
  for (const page of [first, second]) {
    await page.goto(origin + "/privacy", { waitUntil: "domcontentloaded" });
    await page.getByRole("button", { name: "Accept analytics" }).waitFor();
  }
  await consent(first, "Reject analytics");
  const change = second.getByRole("button", { name: "Change analytics preferences" });
  await change.waitFor();
  assert.deepEqual(await commands(second), []);
  await consent(first, "Change analytics preferences");
  await consent(first, "Accept analytics");
  await waitForEvent(second, "page_view");
  await consent(first, "Change analytics preferences");
  await Promise.all([
    second.waitForEvent("domcontentloaded"),
    consent(first, "Reject analytics"),
  ]);
  await change.waitFor();
  assert.deepEqual(await commands(second), []);
  await context.close();
}

async function checkGoogleTag() {
  const id = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  assert.match(id ?? "", /^G-[A-Z0-9]+$/);
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const events = [];
  let tagLoads = 0;
  let responseStatus = 0;
  let forwarded = false;
  await page.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === origin) return route.continue();
    if (url.hostname === "www.googletagmanager.com" && url.pathname === "/gtag/js") {
      tagLoads++;
      return route.continue();
    }
    if (!/(^|\.)(google-analytics\.com|analytics\.google\.com)$/.test(url.hostname) ||
        url.pathname !== "/g/collect" || url.searchParams.get("tid") !== id) return route.abort();
    const batch = (request.postData() ?? "").split("\n").map(body => {
      const data = new URLSearchParams(url.search + "&" + body);
      return { name: data.get("en"), path: new URL(data.get("dl") || origin).pathname };
    });
    events.push(...batch);
    // Only the initial consented visit can reach GA. Never forward simulated clicks or leads.
    if (!forwarded && batch.some(event => event.name === "page_view" && event.path === "/")) {
      forwarded = true;
      const response = await route.fetch({ maxRedirects: 0 });
      responseStatus = response.status();
      return route.fulfill({ response });
    }
    return route.fulfill({ status: 204 });
  });
  await page.goto(origin + "/", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Accept analytics" }).waitFor();
  assert.equal(tagLoads, 0);
  assert.equal(events.length, 0);
  await consent(page, "Accept analytics");
  await page.waitForFunction(() => window.google_tag_manager, null, { timeout: 20000 });
  const waitFor = async predicate => {
    for (let i = 0; i < 60 && !predicate(); i++) await page.waitForTimeout(250);
  };
  await waitFor(() => responseStatus > 0);
  console.log("Google tag loads:", tagLoads, "GA4 response:", responseStatus, "events:", events);
  assert.equal(tagLoads, 1);
  assert(responseStatus >= 200 && responseStatus < 300, "No successful GA4 collection response");
  await page.locator(".desktop-nav a[href='/blog']").click();
  await page.waitForURL(origin + "/blog");
  await waitFor(() => events.some(e => e.name === "page_view" && e.path === "/blog"));
  // Google batches hits, including any second, history-triggered page view.
  await page.waitForTimeout(4500);
  const views = events.filter(e => e.name === "page_view").map(e => e.path);
  console.log("GA4 page views generated:", views, "event names:", events.map(e => e.name));
  assert.deepEqual(views, ["/", "/blog"]);
  assert(events.some(e => e.name === "navigation_click"));
  await page.close();
}

try {
  if (live) await checkGoogleTag();
  else {
    await checkConsentAndEvents();
    await checkSharedConsent();
  }
} finally {
  await browser.close();
}
