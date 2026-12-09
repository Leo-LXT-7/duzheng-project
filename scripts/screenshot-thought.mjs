import { chromium } from "playwright-core";
import fs from "node:fs";

const BASE = "http://127.0.0.1:5173";
const OUT = "docs/screenshots/thought";
const CHROME =
  process.env.CHROME_PATH ||
  "C:/Program Files/Google/Chrome/Application/chrome.exe";

fs.mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
});

const errors = [];
const summary = [];

function watch(page) {
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push({ url: page.url(), text: message.text() });
    }
  });
  page.on("pageerror", (error) => {
    errors.push({ url: page.url(), text: error.message });
  });
}

async function capture(page, name, path, options = {}) {
  await page.goto(`${BASE}${path}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  if (options.anchor) {
    await page.locator(options.anchor).first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
  }
  const overflow = await page.evaluate(() => {
    const width = window.document.documentElement.clientWidth;
    return {
      scrollWidth: window.document.documentElement.scrollWidth,
      clientWidth: width,
      overflow: window.document.documentElement.scrollWidth > width + 1,
    };
  });
  await page.screenshot({
    path: `${OUT}/${name}.png`,
    fullPage: options.fullPage ?? false,
  });
  summary.push({ name, path, viewport: page.viewportSize(), overflow });
}

const desktop = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
const page = await desktop.newPage();
watch(page);

await capture(page, "thought-home", "/thought", { fullPage: true });
await capture(page, "thought-systems", "/thought", { anchor: "#systems" });
await capture(page, "thought-map", "/thought/map", { fullPage: true });
await capture(page, "thought-classics", "/thought/classics", {
  fullPage: true,
});
await capture(
  page,
  "thought-classic-detail",
  "/thought/classics/classic-emancipate",
  { fullPage: true },
);
await capture(page, "thought-evolution", "/thought/evolution", {
  fullPage: true,
});
await capture(page, "thought-cases", "/thought/cases", { fullPage: true });
await capture(page, "thought-case-detail", "/thought/cases/case-rural", {
  fullPage: true,
});
await capture(page, "thought-problems", "/thought/problems", {
  fullPage: true,
});
await capture(
  page,
  "thought-problem-detail",
  "/thought/problems/problem-path-dependence",
  { fullPage: true },
);
await capture(page, "thought-cross-era", "/thought/cross-era", {
  fullPage: true,
});
await capture(
  page,
  "thought-cross-detail",
  "/thought/cross-era/compare-reform-method",
  { fullPage: true },
);
await capture(page, "thought-sources", "/thought/sources", { fullPage: true });

// Interaction: graph node, relation, filter.
await page.goto(`${BASE}/thought/map`, { waitUntil: "networkidle" });
await page.waitForTimeout(300);
const nodeBefore = await page.locator(".thought-map-panel h2").innerText();
await page.locator(".concept-node").nth(3).click();
await page.waitForTimeout(300);
const nodeAfter = await page.locator(".thought-map-panel h2").innerText();
await page.locator(".thought-edge-hit").first().click({ force: true });
await page.waitForTimeout(300);
const relationAfter = await page
  .locator(".thought-map-panel h2")
  .innerText();
await page.getByRole("button", { name: "实践反馈", exact: true }).click();
await page.waitForTimeout(300);
const dimmed = await page.locator(".thought-edge.is-dimmed").count();
const graphFilterHint = await page.locator(".thought-map-hint").innerText();

// Interaction: evolution track switching.
await page.goto(`${BASE}/thought/evolution`, { waitUntil: "networkidle" });
await page.waitForTimeout(300);
const trackBefore = await page
  .locator(".thought-timeline-node strong")
  .first()
  .innerText();
await page.getByRole("tab", { name: /计划与市场/ }).click();
await page.waitForTimeout(300);
const trackAfter = await page
  .locator(".thought-timeline-node strong")
  .first()
  .innerText();

// Interaction: font size control on classic reading.
await page.goto(`${BASE}/thought/classics/classic-emancipate`, {
  waitUntil: "networkidle",
});
await page.waitForTimeout(300);
const fontBefore = await page
  .locator(".thought-prose p")
  .first()
  .evaluate((element) => getComputedStyle(element).fontSize);
await page.getByRole("button", { name: "放大字号" }).click();
await page.waitForTimeout(250);
const fontAfter = await page
  .locator(".thought-prose p")
  .first()
  .evaluate((element) => getComputedStyle(element).fontSize);

// Interaction: thought system cards and pending state.
await page.goto(`${BASE}/thought`, { waitUntil: "networkidle" });
await page.waitForTimeout(300);
const systemCards = await page.locator(".thought-system-card").count();
const systemPortraits = await page
  .locator(".thought-system-portrait img")
  .count();
const portraitCreditLinks = await page
  .locator(".thought-portrait-credits a")
  .count();
const pendingSystems = await page
  .locator(".thought-system-card.is-upcoming")
  .count();
const pendingSystemLinks = await page
  .locator(".thought-system-card.is-upcoming a")
  .count();
const publishedSystemLinks = await page
  .locator(".thought-system-card.is-published a")
  .count();

// Mobile captures.
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
});
const mobilePage = await mobile.newPage();
watch(mobilePage);

await capture(mobilePage, "thought-home-mobile", "/thought", {
  fullPage: true,
});
await capture(mobilePage, "thought-map-mobile", "/thought/map", {
  fullPage: true,
});
await capture(
  mobilePage,
  "thought-classic-mobile",
  "/thought/classics/classic-emancipate",
  { fullPage: true },
);
await capture(mobilePage, "thought-case-mobile", "/thought/cases/case-rural", {
  fullPage: true,
});
await capture(
  mobilePage,
  "thought-problem-mobile",
  "/thought/problems/problem-path-dependence",
  { fullPage: true },
);

const report = {
  errors,
  summary,
  interactions: {
    graphNodeChanged: nodeBefore !== nodeAfter,
    graphRelationSelected: relationAfter.length > 0,
    graphDimmedEdges: dimmed,
    graphFilterHint,
    evolutionTrackChanged: trackBefore !== trackAfter,
    classicFontChanged: fontBefore !== fontAfter,
    classicFontBefore: fontBefore,
    classicFontAfter: fontAfter,
    systemCards,
    systemPortraits,
    portraitCreditLinks,
    pendingSystems,
    pendingSystemLinks,
    publishedSystemLinks,
  },
};

fs.writeFileSync(
  `${OUT}/report.json`,
  JSON.stringify(report, null, 2),
  "utf8",
);
console.log(JSON.stringify(report, null, 2));

await browser.close();
