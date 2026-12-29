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
  await online.getByRole("button", { name: "Play a game" }).click();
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
    // The score appears before the asynchronous fact draw completes.
    const readFact = () => game.locator("div:has(> div > span:text-is('Did you know?')) > p").innerText();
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
    const facts = [await readFact()];
    await click("Games");
    await page.getByRole("button", { name: "Tic-tac-toe", exact: true }).click();
    const open = game.locator("[data-square][aria-disabled=false]");
    for (let i = 0; i < 5 && await open.count(); i++) await open.first().click();
    facts.push(await readFact());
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
  const facts = [...a.facts, ...b.facts, ...c.facts];
  assert.deepEqual(facts.filter((fact, i) => facts.indexOf(fact) !== i), []);
  const questions = [...a.questions, ...b.questions, ...c.questions];
  assert.deepEqual(questions.filter((q, i) => questions.indexOf(q) !== i), []);
  assert.deepEqual(errors, []);
  console.log("PASS: closed original tab, reopened two offline tabs, played both games without repeats");
} finally {
  await browser.close();
}
