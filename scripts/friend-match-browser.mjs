import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
import { scamCases } from "../data/scamCases.ts";

const url = process.env.PORTFOLIO_PREVIEW_URL ?? "http://127.0.0.1:3016";
const browser = await chromium.launch();
const errors = [];
const btn = (page, name) => page.getByRole("button", { name, exact: true });
const modal = page => page.getByRole("dialog", { name: "Private challenge" });
async function check(page, label) {
  const el = modal(page);
  await expect(el).toBeVisible();
  if (process.env.GAME_SHOTS) await el.screenshot({ path: process.env.GAME_SHOTS + "/" + label + ".png" });
  assert.ok(await el.evaluate(d => d.clientWidth >= d.scrollWidth && d.clientHeight >= d.scrollHeight), label + " overflow");
}
try {
  const host = await browser.newPage({ reducedMotion: "reduce", viewport: { width: 1366, height: 768 } });
  const guest = await browser.newPage({ reducedMotion: "reduce", viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true });
  for (const page of [host, guest]) {
    page.on("pageerror", error => errors.push(error.message));
    page.setDefaultTimeout(12000);
    await page.goto(url + "/games", { timeout: 60000 });
    await btn(page, "Reject analytics").click();
  }
  await host.goto(url);
  const start = async title => {
    await btn(host, "Play a game").click();
    await btn(host, "Challenge a friend").click();
    if (process.env.GAME_SHOTS) await host.getByRole("dialog").screenshot({ path: process.env.GAME_SHOTS + "/picker.png" });
    await btn(host, title).click();
    await host.getByLabel("Your nickname").fill("Kay");
    await btn(host, "Create invite link").click();
    const link = await host.getByLabel("Invitation link").inputValue();
    assert.ok(link.startsWith(url + "/games#challenge="));
    await check(host, "invite");
    await guest.goto(link);
    await guest.getByLabel("Your nickname").fill("Sam");
    await check(guest, "join");
    await btn(guest, "Join game").tap();
    await btn(guest, "I’m ready").tap();
    await expect(modal(host)).toContainText("Sam is ready.");
    await btn(host, "I’m ready").click();
  };
  await start("Tic-tac-toe");
  const square = (page, index) => modal(page).locator("[data-square]").nth(index);
  for (const [page, index] of [[host, 0], [guest, 3], [host, 1], [guest, 4], [host, 2]]) {
    await expect(square(page, index)).toHaveAttribute("aria-disabled", "false", { timeout: 10000 });
    await square(page, index).click();
    if (index === 0) {
      await guest.reload({ waitUntil: "domcontentloaded" });
      await expect(square(guest, 0)).toHaveAccessibleName("Top left, X");
      await check(guest, "turn");
      await guest.setViewportSize({ width: 568, height: 320 });
      await check(guest, "landscape");
      await guest.setViewportSize({ width: 375, height: 667 });
      await guest.context().setOffline(true);
      await expect(modal(guest)).toContainText("Reconnecting");
      await guest.context().setOffline(false);
      await expect(modal(guest)).not.toContainText("Reconnecting");
    }
  }
  await expect(modal(host)).toContainText("You won!");
  await expect(modal(guest)).toContainText("Kay wins");
  await expect(modal(guest)).toContainText("Did you know?");
  await check(guest, "win");
  await btn(host, "Rematch").click();
  await btn(guest, "Rematch").tap();
  await expect(modal(guest)).toContainText("Your turn", { timeout: 8000 });
  await btn(guest, "Exit").tap();
  await expect(modal(host)).toContainText("Your friend left");
  await btn(host, "Close game").click();
  console.log("PASS: private link, reload, live moves, win, rematch, exit");
  await start("Spot the Scam");
  const seen = new Set();
  for (let i = 0; i < 5; i++) {
    for (const page of [guest, host]) await btn(page, "Looks OK").waitFor();
    const question = await modal(guest).getByRole("heading").textContent();
    assert.equal(question, await modal(host).getByRole("heading").textContent());
    assert.ok(!seen.has(question));
    seen.add(question);
    const item = scamCases.find(c => c.prompt === question);
    assert.ok(item);
    if (!i) await check(guest, "case");
    await btn(host, item.redFlag ? "Red flag" : "Looks OK").click();
    await expect(modal(host)).toContainText("Answer locked");
    await expect(modal(guest)).not.toContainText(item.clue);
    await btn(guest, item.redFlag ? "Looks OK" : "Red flag").tap();
    await expect(modal(host)).toContainText(item.clue);
    await expect(modal(guest)).toContainText(item.clue);
    if (!i) await check(guest, "clue");
  }
  await expect(modal(host)).toContainText("You won!", { timeout: 8000 });
  await expect(modal(guest)).toContainText("Kay wins");
  await expect(modal(guest)).toContainText("Did you know?");
  await check(guest, "finish");
  await expect(modal(guest).getByRole("link", { name: "Hire me" })).toHaveAttribute("href", "/#contact");
  await guest.keyboard.press("Escape");
  await expect(modal(guest)).not.toBeVisible();
  assert.deepEqual(errors, []);
  console.log("PASS: shared questions, hidden answers, feedback, live scores, winner, fact and Hire me");
} finally {
  await browser.close();
}
