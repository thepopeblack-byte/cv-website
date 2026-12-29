import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
import { scamCases } from "../data/scamCases.ts";

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(process.env.PORTFOLIO_PREVIEW_URL ?? "http://127.0.0.1:3010", { timeout: 90000 });
  await page.getByRole("button", { name: "Reject analytics" }).click();
  const launcher = page.getByRole("button", { name: "Play a game" });
  const invite = page.getByRole("button", { name: "Spot the Scam", exact: true });
  const game = page.getByRole("dialog", { name: "Spot the Scam" });
  const button = (name) => game.getByRole("button", { name, exact: true });
  const clock = game.getByRole("timer");
  const hire = game.getByRole("link", { name: "Hire me" });
  const fits = async () => {
    const fitsScreen = await game.evaluate((el) => el.clientHeight >= el.scrollHeight && el.clientWidth >= el.scrollWidth);
    assert.ok(fitsScreen, `Game overflow at ${JSON.stringify(page.viewportSize())}`);
  };
  await page.clock.install();
  await launcher.press("Enter");
  await invite.press("Enter");
  await expect(game).toBeVisible();
  await expect(clock).toHaveCount(0);
  await button("Start game").press("Enter");
  await expect(clock).toHaveText("30s");
  await page.clock.fastForward(3000);
  await button("Looks OK").press("Enter");
  const paused = await clock.innerText();
  await page.clock.fastForward(35000);
  await expect(clock).toHaveText(paused);
  await button("Next").press("Enter");
  await page.clock.fastForward(31000);
  await expect(game.getByText(/4 unanswered/)).toBeVisible();
  await expect(hire).toBeVisible();
  await button("Play again").click();
  await expect(clock).toHaveText("30s");
  await page.keyboard.press("Escape");
  await expect(launcher).toBeFocused();

  for (const [width, height, correct] of [[320, 568, true], [568, 320, false], [1440, 900, true]]) {
    await page.setViewportSize({ width, height });
    await launcher.click();
    await invite.click();
    await fits();
    await game.getByRole("switch").click();
    await button("Start game").click();
    await page.clock.fastForward(40000);
    await expect(clock).toHaveCount(0);
    const topics = new Set();
    const labels = new Set();
    for (let i = 0; i < 5; i++) {
      await expect(button("Looks OK")).toBeVisible();
      const question = await game.getByRole("heading").textContent();
      const item = scamCases.find((entry) => question.endsWith(entry.prompt));
      assert.ok(item, question);
      topics.add(item.topic);
      labels.add(item.redFlag);
      await fits();
      await button(item.redFlag === correct ? "Red flag" : "Looks OK").click();
      await expect(game.getByText(item.clue, { exact: true })).toBeVisible();
      await expect(game.getByText(correct ? /^Correct ·/ : /^Not quite ·/)).toBeVisible();
      await fits();
      await button(i === 4 ? "See score" : "Next").click();
    }
    assert.equal(topics.size, 5);
    assert.equal(labels.size, 2);
    await expect(game.getByRole("heading")).toHaveAccessibleName(new RegExp(correct ? "5 out of 5" : "0 out of 5"));
    await expect(game.getByText("Did you know?")).toBeVisible();
    await expect(hire).toBeInViewport({ ratio: 1 });
    await fits();
    if (width < 1000) await button("Close game").click();
  }
  await hire.click();
  await expect(game).not.toBeVisible();
  await expect(page.locator("#contact form")).toBeInViewport();
  assert.deepEqual(errors, []);
  console.log("PASS: paused clock, timeout, replay, untimed play, both verdicts, scores, mobile, keyboard, contact");
} finally {
  await browser.close();
}
