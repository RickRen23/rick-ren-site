import fs from "node:fs/promises";
import { pathToFileURL } from "node:url";
const playwrightModule = process.env.PLAYWRIGHT_MODULE ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href : new URL("../.tmp/pw/node_modules/playwright-core/index.mjs", import.meta.url).href;
const { chromium } = await import(playwrightModule);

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
const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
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
    (await page.getByRole("link", { name: /Read the notes/i }).getAttribute("href")).endsWith("/notes/"),
    "read the notes opens the new notebook reading page",
  );
  check((await page.locator("#riemann").count()) === 1, "Riemann section present");
  check((await page.locator(".zeta-flow-canvas").count()) === 1, "Riemann parameter animation present");
  check((await overflow(page)) <= 1, "desktop home has no horizontal overflow");
  check((await page.locator('a[href^="mailto:"]').count()) === 0, "home does not expose an email address");
  check((await page.locator('.desktop-nav a[href$="/notes/"]').count()) === 1, "Notes is in the primary navigation");
  await revealAll(page);
  await page.screenshot({ path: `${SHOTS}/home-1440.png`, fullPage: true });

  const notebook = page.locator(".notebook-preview").first();
  await notebook.scrollIntoViewIfNeeded();
  const firstTitle = await notebook.locator("h3").innerText();
  await notebook.getByRole("button", { name: "Next note" }).click();
  check((await notebook.locator("h3").innerText()) !== firstTitle, "notebook control changes the selected excerpt");
  await notebook.locator(".notebook-reader").focus();
  await page.keyboard.press("End");
  await page.waitForFunction(() => document.querySelector(".notebook-reader").scrollTop > 0 && document.querySelector(".notebook-progress").value > 0);
  check((await notebook.locator("progress").getAttribute("value")) > 0, "notebook excerpt scrolls and updates progress");
  await notebook.getByRole("button", { name: "Expand", exact: true }).click();
  await page.locator(".notebook-dialog[open]").waitFor();
  check((await page.locator(".notebook-dialog[open] h2").innerText()) === (await notebook.locator("h3").innerText()), "expanded reader shows the selected note");
  await page.screenshot({ path: `${SHOTS}/notebook-expanded-1440.png` });
  await page.keyboard.press("Escape");
  check((await page.locator(".notebook-dialog[open]").count()) === 0, "expanded notebook closes with Escape");
  await notebook.getByRole("button", { name: "Previous note" }).click();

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
  await page.getByRole("textbox", { name: "Search" }).fill("MAT158 compactness");
  await page.waitForTimeout(250);
  check((await page.locator(".search-result").count()) > 0, "search finds notes by course and concept together");
  check((await page.locator('.search-result[href*="/notes/#note-"]').count()) > 0, "search results deep-link to notebook excerpts");
  await page.screenshot({ path: `${SHOTS}/search-1440.png`, fullPage: false });
  await page.locator('.search-result[href*="/notes/#note-"]').first().click();
  await page.waitForURL(/\/notes\/#note-/);
  check((await page.locator(".notebook-preview").count()) === 3, "search navigation opens the notebook reading page");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  check((await page.locator("dialog.search-dialog").count()) === 0, "search closes with Escape");

  await page.getByRole("button", { name: "Search", exact: true }).click();
  await page.getByRole("textbox", { name: "Search" }).fill("Calabi");
  await page.waitForTimeout(300);
  check((await page.locator('.search-result[href$="/atlas/"]').count()) > 0, "search finds the Atlas page");
  await page.keyboard.press("Escape");

  await open(page, "/");
  const riemann = page.locator("#riemann");
  await riemann.scrollIntoViewIfNeeded();
  await riemann.locator(".zeta-flow-canvas").waitFor();
  await riemann.getByRole("button", { name: "Pause", exact: true }).click();
  check((await riemann.getByRole("button", { name: "Play", exact: true }).count()) === 1, "Riemann animation pauses");
  await page.locator(".zeta-flow-slider").focus();
  await page.keyboard.press("End");
  await page.waitForTimeout(200);
  const afterTrace = await page.locator(".zeta-flow-readout").innerText();
  check(afterTrace.includes("40.00"), "Riemann parameter slider scrubs the path");
  await page.screenshot({ path: `${SHOTS}/riemann-flow-1440.png`, fullPage: false });

  const surface = page.locator("#riemann-surface");
  await surface.scrollIntoViewIfNeeded();
  await page.locator(".rsp-scene.is-ready").waitFor({ timeout: 30000 });
  check((await surface.locator(".rsp-canvas").count()) === 1, "Riemann surface canvas present");
  check(
    (await surface.getByRole("button", { name: "Pause surface rotation" }).count()) === 1,
    "Riemann surface starts in motion",
  );
  await surface.getByRole("button", { name: "Pause surface rotation" }).click();
  check(
    (await surface.getByRole("button", { name: "Play surface rotation" }).count()) === 1,
    "Riemann surface pauses",
  );
  await surface.getByRole("button", { name: "Reset surface view" }).click();
  await page.waitForTimeout(300);
  await surface.screenshot({ path: `${SHOTS}/riemann-surface-1440.png` });

  await open(page, "/atlas/");
  check((await page.title()).includes("Atlas"), "atlas title is present");
  check((await page.locator(".atlas-scene").count()) === 4, "atlas contains four visual scenes");
  check((await page.locator(".atlas-rail a").count()) === 4, "atlas has a four-part index");
  check(
    (await page.locator(".atlas-scene p:not(.atlas-notation)").count()) === 0,
    "atlas has no explanatory copy",
  );
  for (const id of ["hopf", "calabi-yau", "klein", "enneper"]) {
    const scene = page.locator(`#${id}`);
    await scene.scrollIntoViewIfNeeded();
    await scene.locator('.atlas-stage[data-ready="true"]').waitFor({ timeout: 30000 });
    await page.waitForTimeout(600);
    check((await scene.locator('canvas[role="img"]').count()) === 1, `${id} has a WebGL canvas`);
    await scene.screenshot({ path: `${SHOTS}/atlas-${id}-1440.png` });
  }
  check((await overflow(page)) <= 1, "atlas has no horizontal overflow");

  await open(page, "/gallery/");
  await revealAll(page);
  await page.screenshot({ path: `${SHOTS}/photos-1440.png`, fullPage: true });
  check((await page.locator(".math-visual").count()) === 6, "gallery contains four computed visuals and two real blackboards");
  check(await page.locator(".math-visual img").evaluateAll((images) => images.every((image) => image.complete && image.naturalWidth > 0)), "all gallery assets load locally");
  await page.getByRole("button", { name: /Open visual/ }).first().click();
  await page.locator("dialog.lightbox[open]").waitFor();
  await page.screenshot({ path: `${SHOTS}/photos-lightbox-1440.png`, fullPage: false });
  await page.keyboard.press("ArrowRight");
  check((await page.locator(".math-lightbox-caption h2").innerText()) === "A loop that remembers", "gallery supports keyboard image navigation");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  check((await page.locator("dialog.lightbox[open]").count()) === 0, "lightbox closes with Escape");
  check((await overflow(page)) <= 1, "desktop gallery has no horizontal overflow");
  await open(page, "/photos/");
  check((await page.locator(".math-visual").count()) === 6, "old Photos bookmarks still open the new gallery");

  await open(page, "/notes/#note-compactness");
  check((await page.locator("#note-compactness h3").innerText()).includes("Compactness"), "notes deep link reaches the right excerpt");
  await page.screenshot({ path: `${SHOTS}/notes-1440.png`, fullPage: true });

  await open(page, "/writing/a-small-map-of-the-shape-of-space/");
  check((await page.locator(".prose h2").count()) > 0, "article prose renders headings");
  check((await page.locator(".prose img").count()) === 3, "topology figures render");
  check((await page.locator('.prose .related-note a[href*="#16-the-package-unpacked"]').count()) === 1, "topology essay links to a relevant notebook section");
  await revealAll(page);
  await page.screenshot({ path: `${SHOTS}/article-1440.png`, fullPage: true });

  await open(page, "/writing/");
  await revealAll(page);
  await page.screenshot({ path: `${SHOTS}/writing-1440.png`, fullPage: true });

  await open(page, "/about/");
  check((await page.locator(".about-facts").innerText()).includes("Advanced Calculus"), "About identifies current study");
  check((await page.locator(".about-copy").first().innerText()).toLowerCase().includes("preparing to join"), "DRP is described as preparation");
  await revealAll(page);
  await page.screenshot({ path: `${SHOTS}/about-1440.png`, fullPage: true });

  await open(page, "/contact/");
  check((await page.locator('a[href^="mailto:"], form').count()) === 0, "contact page has no email or mail form");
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

  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of ["/", "/notes/", "/gallery/", "/atlas/", "/about/", "/contact/"]) {
      await open(page, route);
      check((await overflow(page)) <= 1, `${route} has no horizontal overflow at ${width}px`);
    }
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "/notes/");
  await page.locator(".notebook-preview").first().getByRole("button", { name: "Expand", exact: true }).click();
  await page.locator(".notebook-dialog[open]").waitFor();
  check((await overflow(page)) <= 1, "expanded reader fits a mobile viewport");
  await page.screenshot({ path: `${SHOTS}/notebook-expanded-390.png` });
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
  await reducedPage.locator("#riemann-surface").scrollIntoViewIfNeeded();
  await reducedPage.locator(".rsp-scene.is-ready").waitFor({ timeout: 30000 });
  check(
    (await reducedPage.getByRole("button", { name: "Play surface rotation" }).count()) === 1,
    "reduced motion starts the Riemann surface paused",
  );
  await reducedPage.goto(`${BASE}/atlas/`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await reducedPage.waitForLoadState("load");
  await reducedPage.waitForTimeout(500);
  check((await overflow(reducedPage)) <= 1, "reduced-motion atlas has no horizontal overflow");
  await reducedPage.locator("#hopf").scrollIntoViewIfNeeded();
  await reducedPage.locator('#hopf .atlas-stage[data-ready="true"]').waitFor({ timeout: 30000 });
  check((await reducedPage.locator(".atlas-stage[data-ready='true']").count()) === 4, "atlas renders in reduced motion");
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
