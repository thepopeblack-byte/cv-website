import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

const port = 3017;
const base = `http://127.0.0.1:${port}`;
const output = path.resolve("tmp-media/speaking-video-review");
await mkdir(output, { recursive: true });

const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-p", String(port)],
  { cwd: process.cwd(), stdio: ["ignore", "pipe", "pipe"] },
);
let serverOutput = "";
server.stdout.on("data", (chunk) => { serverOutput += chunk.toString(); });
server.stderr.on("data", (chunk) => { serverOutput += chunk.toString(); });

let browser;
try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (server.exitCode !== null) break;
    try {
      const response = await fetch(`${base}/expertise`, {
        signal: AbortSignal.timeout(1500),
      });
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  assert.ok(ready, `Local site did not start: ${serverOutput}`);

  const chromePath = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  browser = await chromium.launch(existsSync(chromePath) ? { executablePath: chromePath } : {});
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.addInitScript(() => localStorage.setItem("popeblack-analytics-consent", "rejected"));
  await page.goto(`${base}/expertise#speaking`, { waitUntil: "domcontentloaded" });
  const tabs = page.locator("#speaking .controlled-scene-tabs button");

  for (const width of [1440, 768, 375]) {
    await page.setViewportSize({ width, height: 900 });
    for (const index of [0, 1, 6, 9]) {
      await tabs.nth(index).click();
      const card = page.locator("#speaking .controlled-scene-panel.is-active .media-feature-card");
      const frame = card.locator(".media-image-panel");
      await frame.scrollIntoViewIfNeeded();
      await frame.locator("img").evaluate((image) => image.decode());
      const bounds = await frame.boundingBox();
      assert.ok(bounds, "Missing video poster");
      assert.ok(Math.abs(bounds.width / bounds.height - 16 / 9) < 0.02);
      assert.equal(await frame.locator("img").evaluate((image) => getComputedStyle(image).objectFit), "cover");
      assert.ok(await frame.getByRole("button", { name: /Play video:/ }).isVisible());
      await frame.screenshot({ path: path.join(output, `poster-${width}-${index}.png`) });
    }
    if (width !== 768) {
      await tabs.first().click();
      await page.locator("#speaking").screenshot({ path: path.join(output, `speaking-section-${width}.png`) });
    }
    if (width <= 768) {
      const trackBounds = await page.locator("#speaking .controlled-scene-panel-track").boundingBox();
      const activeBounds = await page.locator("#speaking .media-scene-panel.is-active").boundingBox();
      assert.ok(activeBounds.width >= trackBounds.width - 2, "Mobile video card is cut off");
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2), `Horizontal overflow at ${width}px`);
  }

  await tabs.nth(1).click();
  const play = page.locator("#speaking .controlled-scene-panel.is-active").getByRole("button", { name: /Play video:/ });
  await play.click();
  const dialog = page.getByRole("dialog");
  await dialog.waitFor();
  assert.match(await dialog.locator("iframe").getAttribute("src"), /start=19342.*autoplay=1/);
  await dialog.getByRole("button", { name: "Close media modal" }).click();
  await dialog.waitFor({ state: "detached" });
  assert.ok(await play.evaluate((button) => button === document.activeElement));

  await page.getByRole("button", { name: "Switch to light theme" }).filter({ visible: true }).click();
  await tabs.nth(0).click();
  const lightFrame = page.locator("#speaking .controlled-scene-panel.is-active .media-image-panel");
  await lightFrame.screenshot({ path: path.join(output, "poster-light-375.png") });

  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(base, { waitUntil: "domcontentloaded" });
    const homeFrame = page.locator(".home-speaking-image");
    const bounds = await homeFrame.boundingBox();
    assert.ok(bounds, "Missing featured-speaking poster on homepage");
    assert.ok(Math.abs(bounds.width / bounds.height - 16 / 9) < 0.02);
    assert.equal(await homeFrame.locator("img").evaluate((image) => getComputedStyle(image).objectFit), "cover");
    await homeFrame.screenshot({ path: path.join(output, `homepage-poster-${width}.png`) });
  }
  console.log(`PASS: speaking video posters, modal, focus and responsive layout. Screenshots: ${output}`);
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    await new Promise((resolve) => {
      server.once("exit", resolve);
      server.kill();
    });
  }
}
