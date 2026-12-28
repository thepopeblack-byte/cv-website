import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";

const url = process.env.PORTFOLIO_PREVIEW_URL ?? "http://127.0.0.1:3017";
const browser = await chromium.launch();
try {
  const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 375, height: 667 } });
  const errors = [];
  context.on("page", (page) => page.on("pageerror", (error) => errors.push(error.message)));
  const online = await context.newPage();
  await online.goto(url);
  await online.getByRole("button", { name: "Reject analytics" }).click();
  await online.getByRole("button", { name: /Spot the Scam/ }).click();
  await online.getByRole("link", { name: "Play offline" }).click();
  await expect(online.getByText("Ready offline")).toBeVisible({ timeout: 25000 });
  const cache = await online.evaluate(async () => {
    const store = await caches.open("popeblack-games-v1");
    return (await store.keys()).map((entry) => new URL(entry.url).pathname);
  });
  assert.ok(cache.includes("/games") && cache.includes("/scam-inspector.svg"));
  assert.ok(cache.every((path) => path === "/games" || path === "/scam-inspector.svg" || path.startsWith("/_next/static/")));

  async function play(page) {
    const game = page.locator("dialog[open]");
    const click = async (name) => game.getByRole("button", { name, exact: true }).click();
    await page.getByRole("button", { name: /Spot the Scam/ }).click();
    await game.getByRole("switch").click();
    await click("Start game");
    const questions = [];
    for (let i = 0; i < 5; i++) {
      await expect(game.getByRole("button", { name: "Looks OK" })).toBeVisible();
      questions.push((await game.getByRole("heading").innerText()).replace(/^Case \d+\.\s*/, ""));
      await click("Looks OK");
      await click(i === 4 ? "See score" : "Next");
    }
    const facts = [await game.locator("div:has(> div > span) > p").last().innerText()];
    await click("Close game");
    await page.getByRole("button", { name: "Tic-tac-toe", exact: true }).click();
    await page.evaluate(() => { Math.random = () => 0.95; });
    for (const i of [0, 1, 2]) await game.locator("[data-square]").nth(i).click();
    await expect(game.getByText("Did you know?")).toBeVisible();
    facts.push(await game.locator("p").innerText());
    await click("Close game");
    return { questions, facts };
  }
  const a = await play(online);
  await online.close();
  await context.setOffline(true);
  async function reopen() {
    const page = await context.newPage();
    const response = await page.goto(url + "/games");
    assert.ok(response.fromServiceWorker());
    await expect(page.getByText("Ready offline")).toBeVisible();
    return play(page);
  }
  const [b, c] = await Promise.all([reopen(), reopen()]);
  assert.equal(new Set([...a.facts, ...b.facts, ...c.facts]).size, 6);
  const questions = [...a.questions, ...b.questions, ...c.questions];
  assert.deepEqual(questions.filter((q, i) => questions.indexOf(q) !== i), []);
  assert.deepEqual(errors, []);
  console.log("PASS: closed original tab, reopened two offline tabs, played both games without repeats");
} finally {
  await browser.close();
}
