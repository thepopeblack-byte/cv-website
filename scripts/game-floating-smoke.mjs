import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";

const url = process.env.PORTFOLIO_PREVIEW_URL ?? "http://127.0.0.1:3016";
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const play = page.getByRole("button", { name: "Play a game", exact: true });
  const picker = page.getByRole("dialog", { name: "Pick a game" });
  const scroll = async (fraction) => {
    await page.evaluate((fraction) => {
      const top = (document.documentElement.scrollHeight - innerHeight) * fraction;
      window.scrollTo({ top, behavior: "instant" });
    }, fraction);
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  };
  async function checkLauncher() {
    await expect(play).toHaveCount(1);
    await expect(play).toBeInViewport({ ratio: 1 });
    const { width } = page.viewportSize();
    if (width >= 1280) {
      await expect(play).toHaveText("Play");
      const box = await play.boundingBox();
      const content = await page.locator("main .container-shell").first().boundingBox();
      assert.ok(box.x + box.width <= content.x, `Launcher crosses content at ${width}px`);
    } else {
      await expect(page.locator(".site-header-panel").getByRole("button", { name: "Play a game" })).toBeVisible();
      const panel = await page.locator(".site-header-panel").boundingBox();
      const box = await play.boundingBox();
      assert.ok(box.y >= panel.y && box.y + box.height <= panel.y + panel.height);
      if (width >= 1024) {
        const labels = page.locator(".desktop-nav-link, .desktop-nav-cta");
        assert.ok(await labels.evaluateAll((links) => links.every((link) => {
          const text = document.createRange();
          text.selectNodeContents(link);
          return text.getClientRects().length === 1;
        })), "Desktop navigation labels must fit on one line");
      }
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  }
  async function checkPicker() {
    const before = await page.evaluate(() => scrollY);
    const box = await play.boundingBox();
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    if (page.viewportSize().width >= 1280 && await page.evaluate(() => !matchMedia("(prefers-reduced-motion: reduce)").matches)) {
      await expect(play).toHaveCSS("animation-play-state", /^paused/);
    }
    // Use the pointer at its on-screen position. Locator.click auto-scrolls sticky elements.
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(picker).toBeVisible();
    await expect(picker.getByRole("button", { name: "Spot the Scam" })).toBeVisible();
    await expect(picker.getByRole("button", { name: "Tic-tac-toe" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(play).toBeFocused();
    assert.equal(await page.evaluate(() => scrollY), before);
  }

  await page.goto(url);
  await page.getByRole("button", { name: "Reject analytics" }).click();
  await expect(play).toHaveText("Play a game");
  await scroll(0.3);
  await checkLauncher();
  const upper = await play.boundingBox();
  await scroll(1);
  await checkLauncher();
  if (await page.evaluate(() => CSS.supports("animation-timeline: scroll(root block)"))) {
    assert.ok((await play.boundingBox()).y > upper.y + 100, "Launcher follows the scroll");
  }
  await checkPicker();
  await scroll(0);
  await expect(play).toHaveText("Play a game");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await scroll(0.5);
  await checkLauncher();
  await expect(play).toHaveCSS("animation-name", "none");
  await page.setViewportSize({ width: 1024, height: 640 });
  await checkLauncher();
  await checkPicker();

  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto(url + "/blog");
  await checkLauncher();
  await scroll(0.5);
  await checkLauncher();
  await checkPicker();
  await page.locator('main article a[href^="/blog/"]').first().click();
  await expect(page).toHaveURL(/\/blog\/.+/);
  await checkLauncher();
  await scroll(1);
  await checkLauncher();
  await checkPicker();
  await page.setViewportSize({ width: 375, height: 667 });
  await checkLauncher();
  await checkPicker();
  await page.goto(url + "/experience");
  await expect(play).toHaveCount(0);
  console.log("PASS: homepage scroll, wide and narrow screens, reduced motion, blog and article launchers, scroll restoration");
} finally {
  await browser.close();
}
