import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";

const browser = await chromium.launch();
const url = process.env.PORTFOLIO_PREVIEW_URL ?? "http://127.0.0.1:3010";
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const invite = page.getByRole("button", { name: "Play a game" });
  const picker = page.getByRole("dialog", { name: "Pick a game" });
  const classic = picker.getByRole("button", { name: "Tic-tac-toe", exact: true });
  const scam = picker.getByRole("button", { name: "Spot the Scam", exact: true });
  const game = page.getByRole("dialog", { name: "You vs. Popeblack" });
  const squares = game.locator("[data-square]");
  const status = game.getByRole("status");
  const scores = game.getByRole("group", { name: "Score" });
  const restart = game.getByRole("button", { name: "Restart round" });
  const replay = game.getByRole("button", { name: "Play again" });
  const hire = game.getByRole("link", { name: "Hire me" });
  const source = game.getByRole("link", { name: /^Source:/ });
  const facts = [];
  async function checkFinish() {
    await expect(game.getByText("Did you know?")).toBeVisible();
    await expect(source).toHaveAttribute("href", /^https:\/\//);
    await expect(hire).toHaveAttribute("href", "/#contact");
    await expect(hire).toBeInViewport({ ratio: 1 });
    await expect(replay).toBeInViewport({ ratio: 1 });
    const fits = await game.evaluate((el) => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight);
    assert.ok(fits, `Result overflow at ${JSON.stringify(page.viewportSize())}`);
    facts.push(await game.locator("p").innerText());
  }
  await page.goto(url, { timeout: 90000 });
  await page.getByRole("button", { name: "Reject analytics" }).click();
  await page.evaluate(() => document.fonts.ready);
  const start = await invite.boundingBox();
  await expect.poll(async () => Math.abs((await invite.boundingBox()).x - start.x)).toBeGreaterThan(4);
  await page.mouse.move(start.x + 10, start.y + 10);
  await invite.click();
  await expect(scam).toBeFocused();
  await classic.click();
  await expect(squares).toHaveCount(9);
  await game.getByRole("button", { name: "Show hint" }).click();
  await expect(squares.nth(4)).toHaveAccessibleName(/suggested move/);
  await expect(game.locator("[data-square][aria-disabled=false]")).toHaveCount(9);
  await squares.nth(4).press("ArrowLeft");
  await expect(squares.nth(3)).toBeFocused();
  await squares.nth(3).press("Enter");
  assert.equal(await game.locator("[data-square][aria-disabled=true]").count(), 2, "Immediate reply");
  await game.getByRole("button", { name: "Games" }).click();
  await expect(classic).toBeFocused();
  await scam.click();
  await page.getByRole("dialog", { name: "Spot the Scam" }).getByRole("button", { name: "Games" }).click();
  await expect(scam).toBeFocused();
  await classic.click();
  await expect(game.locator("[data-square][aria-disabled=true]")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(invite).toBeFocused();
  await invite.press("Enter");
  await classic.press("Enter");
  await expect(status).toHaveText("Your turn");
  await expect(game.locator("[data-square][aria-disabled=true]")).toHaveCount(2);
  await restart.click();
  await squares.first().click();
  await restart.click();
  await expect(game.locator("[data-square][aria-disabled=false]")).toHaveCount(9);

  // Use fresh openings for reproducible wins, losses and draws.
  await page.evaluate(() => { Math.random = () => 0.95; });
  for (const [moves, message] of [
    [[1, 2, 4, 7], "You won!"],
    [[5, 0, 1], "Popeblack wins"],
    [[4, 0, 6, 5, 1], "It’s a draw"],
  ]) {
    for (const i of moves) {
      await expect(status).toHaveText("Your turn");
      await squares.nth(i).click();
    }
    await expect(status).toHaveText(message);
    await expect(game.locator("[data-win]")).toHaveCount(moves.length === 5 ? 0 : 3);
    await checkFinish();
    await replay.click();
    await expect(hire).toHaveCount(0);
    await expect(source).toHaveCount(0);
  }
  await expect(scores.locator("strong")).toHaveText(["1", "1", "1"]);
  await page.mouse.click(8, 10);
  await expect(game).not.toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(() => { document.documentElement.dataset.theme = "light"; });
  const openings = [];
  async function finishRound() {
    await squares.first().click();
    const reply = await game.locator('[data-square][aria-label$=", O"]').getAttribute("data-square");
    assert.ok(!openings.slice(-2).includes(reply), "Repeated a recent opening reply");
    openings.push(reply);
    const available = game.locator("[data-square][aria-disabled=false]");
    for (let i = 0; i < 4 && await available.count(); i++) await available.first().click();
  }
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [568, 320], [768, 1024], [1024, 640]]) {
    await page.setViewportSize({ width, height });
    await expect(invite).toHaveCSS("animation-name", "none");
    await invite.click();
    await expect(scam).toBeInViewport({ ratio: 1 });
    await expect(classic).toBeInViewport({ ratio: 1 });
    await expect(picker.getByRole("link", { name: "Play offline" })).toBeInViewport({ ratio: 1 });
    for (const choice of [classic, scam]) {
      const art = await choice.locator("span:empty, span > span").first().boundingBox();
      const title = await choice.locator("strong").boundingBox();
      assert.ok(art.y + art.height < title.y, `Game illustration overlaps its title at ${width}x${height}`);
    }
    await classic.click();
    await expect(squares.last()).toBeInViewport({ ratio: 1 });
    await expect(restart).toBeInViewport({ ratio: 1 });
    assert.ok(await game.evaluate((el) => el.scrollWidth <= el.clientWidth));
    await finishRound();
    await checkFinish();
    await replay.click();
    await game.getByRole("button", { name: "Close game" }).click();
    await expect(game).not.toBeVisible();
  }
  assert.equal(new Set(facts).size, facts.length);
  await invite.click();
  await classic.click();
  await finishRound();
  await hire.click();
  await expect(game).not.toBeVisible();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator("#contact form")).toBeInViewport();
  console.log("PASS: instant replies, keyboard, scores, win/loss/draw, distinct facts, responsive layout and Hire me");

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await mobile.goto(url, { timeout: 90000 });
  await mobile.getByRole("button", { name: "Reject analytics" }).tap();
  const play = mobile.getByRole("button", { name: "Play a game" });
  const dock = mobile.locator("header").getByRole("button", { name: "Play a game" });
  const scrollTo = (top) => mobile.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);
  await expect(play).toHaveText("Play a game");
  await scrollTo(1300);
  await expect(dock).toBeInViewport({ ratio: 1 });
  await expect(play).toHaveCount(1);
  await expect(dock.locator("svg")).not.toHaveCSS("animation-name", "none");
  const position = await mobile.evaluate(() => window.scrollY);
  await dock.tap();
  const choices = mobile.getByRole("dialog", { name: "Pick a game" });
  await expect(choices.getByRole("button", { name: "Spot the Scam" })).toBeVisible();
  await expect(choices.getByRole("button", { name: "Tic-tac-toe" })).toBeVisible();
  await choices.getByRole("button", { name: "Close game" }).tap();
  await expect(dock).toBeInViewport({ ratio: 1 });
  assert.equal(await mobile.evaluate(() => window.scrollY), position);
  await mobile.setViewportSize({ width: 320, height: 568 });
  await mobile.emulateMedia({ reducedMotion: "reduce" });
  await scrollTo(await mobile.evaluate(() => document.body.scrollHeight));
  await expect(dock).toBeInViewport({ ratio: 1 });
  await expect(dock.locator("svg")).toHaveCSS("animation-name", "none");
  await mobile.getByRole("button", { name: "Open navigation" }).tap();
  await expect(dock).toBeHidden();
  await mobile.getByRole("button", { name: "Close navigation" }).tap();
  await expect(dock).toBeVisible();
  await scrollTo(0);
  await expect(play).toHaveText("Play a game");
  await expect(play).toBeInViewport({ ratio: 1 });
  await expect(dock).toHaveCount(0);
  console.log("PASS: mobile game docking, touch, scroll position, navigation, reduced motion and return to hero");
} finally {
  await browser.close();
}
