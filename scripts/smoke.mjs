import fs from "node:fs/promises";
import { chromium } from "../.tmp/pw/node_modules/playwright-core/index.mjs";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:4173";
const CHROME = process.env.CHROME_PATH ?? "C:/Program Files/Google/Chrome/Application/chrome.exe";
const SHOTS = "screenshots";
const errors = [];
const checks = [];

function check(condition, label) {
  checks.push({ label, ok: Boolean(condition) });
  if (!condition) throw new Error(`Check failed: ${label}`);
}

async function overflow(page) {
  return page.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));
}

async function open(page, path) {
  await page.goto(`${BASE}${path}`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForLoadState("load");
  await page.waitForTimeout(700);
}

async function revealAll(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let top = 0; top < height; top += 520) {
    await page.evaluate((y) => window.scrollTo(0, y), top);
    await page.waitForTimeout(90);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1000);
}

await fs.mkdir(SHOTS, { recursive: true });
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  colorScheme: "dark",
  reducedMotion: "no-preference",
});
const page = await context.newPage();
page.on("console", (message) => {
  if (message.type() === "error") errors.push(`console: ${message.text()}`);
});
page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
page.on("response", (response) => {
  if (response.status() >= 400) errors.push(`http ${response.status()}: ${response.url()}`);
});

try {
  await open(page, "/");
  await page.evaluate(() => document.fonts.ready);
  check((await page.title()).includes("Rick Ren"), "home title contains Rick Ren");
  check((await page.locator("h1").first().innerText()).includes("Rick Ren"), "hero heading is Rick Ren");
  check((await page.locator(".hero-sub").innerText()) === "ask not How, but Why", "hero tagline is ask not How, but Why");
  check(
    (await page.getByRole("link", { name: /Read the notes/i }).getAttribute("href")) ===
      "https://rickren23.github.io/Rick-s-Math-Note/",
    "read the notes points to the math notebook",
  );
  check((await page.locator("#riemann").count()) === 1, "Riemann section present");
  check((await page.locator(".zeta-flow-canvas").count()) === 1, "Riemann parameter animation present");
  check((await overflow(page)) <= 1, "desktop home has no horizontal overflow");
  await revealAll(page);
  await page.screenshot({ path: `${SHOTS}/home-1440.png`, fullPage: true });

  await page.getByRole("button", { name: "Change color theme" }).click();
  await page.getByRole("menuitemradio", { name: "Day" }).click();
  check((await page.evaluate(() => document.documentElement.dataset.theme)) === "day", "day theme applies");
  await page.waitForTimeout(700);
  await page.screenshot({ path: `${SHOTS}/home-day-1440.png`, fullPage: false });
  await page.evaluate(() => localStorage.setItem("rr-theme", "night"));
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(700);

  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page.getByRole("dialog", { name: "Search this site" }).waitFor();
  await page.getByRole("textbox", { name: "Search" }).fill("topology");
  await page.waitForTimeout(250);
  check((await page.locator(".search-result").count()) > 0, "search returns results");
  await page.screenshot({ path: `${SHOTS}/search-1440.png`, fullPage: false });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  check((await page.locator("dialog.search-dialog").count()) === 0, "search closes with Escape");

  await page.locator("#riemann").scrollIntoViewIfNeeded();
  await page.locator(".zeta-flow-canvas").waitFor();
  await page.getByRole("button", { name: "Pause" }).click();
  check((await page.getByRole("button", { name: "Play" }).count()) === 1, "Riemann animation pauses");
  await page.locator(".zeta-flow-slider").focus();
  await page.keyboard.press("End");
  await page.waitForTimeout(200);
  const afterTrace = await page.locator(".zeta-flow-readout").innerText();
  check(afterTrace.includes("40.00"), "Riemann parameter slider scrubs the path");
  await page.screenshot({ path: `${SHOTS}/riemann-flow-1440.png`, fullPage: false });

  await open(page, "/photos/");
  await revealAll(page);
  await page.screenshot({ path: `${SHOTS}/photos-1440.png`, fullPage: true });
  await page.getByRole("button", { name: /Open photo/ }).first().click();
  await page.locator("dialog.lightbox[open]").waitFor();
  await page.screenshot({ path: `${SHOTS}/photos-lightbox-1440.png`, fullPage: false });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  check((await page.locator("dialog.lightbox[open]").count()) === 0, "lightbox closes with Escape");
  check((await overflow(page)) <= 1, "desktop photos has no horizontal overflow");

  await open(page, "/writing/a-small-map-of-the-shape-of-space/");
  check((await page.locator(".prose h2").count()) > 0, "article prose renders headings");
  check((await page.locator(".prose img").count()) === 3, "topology figures render");
  await revealAll(page);
  await page.screenshot({ path: `${SHOTS}/article-1440.png`, fullPage: true });

  await open(page, "/writing/");
  await revealAll(page);
  await page.screenshot({ path: `${SHOTS}/writing-1440.png`, fullPage: true });

  await open(page, "/about/");
  await revealAll(page);
  await page.screenshot({ path: `${SHOTS}/about-1440.png`, fullPage: true });

  await open(page, "/contact/");
  await revealAll(page);
  await page.screenshot({ path: `${SHOTS}/contact-1440.png`, fullPage: true });

  await page.setViewportSize({ width: 768, height: 1024 });
  await open(page, "/");
  check((await overflow(page)) <= 1, "tablet home has no horizontal overflow");
  await revealAll(page);
  await page.screenshot({ path: `${SHOTS}/home-768.png`, fullPage: true });

  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "/");
  check((await overflow(page)) <= 1, "mobile home has no horizontal overflow");
  await revealAll(page);
  await page.screenshot({ path: `${SHOTS}/home-390.png`, fullPage: true });
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.locator(".mobile-menu").waitFor();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${SHOTS}/menu-390.png`, fullPage: false });
  await page.keyboard.press("Escape");

  const reduced = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const reducedPage = await reduced.newPage();
  reducedPage.on("pageerror", (error) => errors.push(`reduced-motion pageerror: ${error.message}`));
  await reducedPage.goto(`${BASE}/`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await reducedPage.waitForLoadState("load");
  await reducedPage.waitForTimeout(500);
  check((await overflow(reducedPage)) <= 1, "reduced-motion home has no horizontal overflow");
  await reduced.close();

  const report = {
    base: BASE,
    checks,
    errors,
    generatedAt: new Date().toISOString(),
  };
  await fs.writeFile(`${SHOTS}/report.json`, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  console.log(JSON.stringify(report, null, 2));
  if (errors.length) {
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}
