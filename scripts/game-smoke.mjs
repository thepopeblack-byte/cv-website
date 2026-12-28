import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";

const browser = await chromium.launch();
const url = process.env.PORTFOLIO_PREVIEW_URL ?? "http://127.0.0.1:3010";
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const invite = page.getByRole("button", { name: /Spot the Scam/ });
  const classic = page.getByRole("button", { name: /Play tic-tac-toe/ });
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
  await classic.click();
  await expect(squares).toHaveCount(9);
  await game.getByRole("button", { name: "Show hint" }).click();
  await expect(squares.nth(4)).toHaveAccessibleName(/suggested move/);
  await expect(game.locator("[data-square][aria-disabled=false]")).toHaveCount(9);
  await squares.nth(4).press("ArrowLeft");
  await expect(squares.nth(3)).toBeFocused();
  await squares.nth(3).press("Enter");
  assert.equal(await game.locator("[data-square][aria-disabled=true]").count(), 2, "Immediate reply");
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

  // Make the casual opponent take the last open square unless it can win.
  await page.evaluate(() => { Math.random = () => 0.95; });
  for (const [moves, message] of [
    [[0, 1, 2], "You won!"],
    [[0, 1, 3], "Popeblack wins"],
    [[4, 6, 5, 1, 0], "It’s a draw"],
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
  for (const [width, height] of [[320, 568], [390, 844], [844, 390], [568, 320], [768, 1024], [1024, 640]]) {
    await page.setViewportSize({ width, height });
    await expect(invite).toHaveCSS("animation-name", "none");
    await invite.click();
    await classic.click();
    await expect(squares.last()).toBeInViewport({ ratio: 1 });
    await expect(restart).toBeInViewport({ ratio: 1 });
    assert.ok(await game.evaluate((el) => el.scrollWidth <= el.clientWidth));
    for (const i of [0, 1, 2]) await squares.nth(i).click();
    await checkFinish();
    await replay.click();
    await game.getByRole("button", { name: "Close game" }).click();
    await expect(game).not.toBeVisible();
  }
  assert.equal(new Set(facts).size, facts.length);
  await invite.click();
  await classic.click();
  for (const i of [0, 1, 3]) await squares.nth(i).click();
  await hire.click();
  await expect(game).not.toBeVisible();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.locator("#contact form")).toBeInViewport();
  console.log("PASS: instant replies, keyboard, scores, win/loss/draw, distinct facts, responsive layout and Hire me");
} finally {
  await browser.close();
}
