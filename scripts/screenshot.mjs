import { chromium } from "playwright-core";
import fs from "node:fs";

const BASE = "http://localhost:5173";
const OUT = "docs/screenshots";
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
  await page.waitForTimeout(450);
  if (options.anchor) {
    await page.locator(options.anchor).first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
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
  summary.push({ name, path, overflow });
}

const desktop = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
const page = await desktop.newPage();
watch(page);

await capture(page, "home", "/", { fullPage: false });
await capture(page, "home-full", "/", { fullPage: true });
await capture(page, "topics", "/topics", { fullPage: true });
await capture(page, "overview", "/topics/fifth-plenum-2026/overview", {
  fullPage: true,
});
await capture(page, "reading", "/topics/fifth-plenum-2026/reading", {
  fullPage: false,
});
await capture(
  page,
  "reading-interpretation",
  "/topics/fifth-plenum-2026/reading/d5-ch-02",
  { fullPage: false, anchor: "#int-04-loyalty" },
);
await capture(
  page,
  "perspectives",
  "/topics/fifth-plenum-2026/perspectives",
  { fullPage: true },
);
await capture(
  page,
  "perspective-detail",
  "/topics/fifth-plenum-2026/perspectives/persp-wang",
  { fullPage: false },
);
await capture(page, "insights", "/topics/fifth-plenum-2026/insights", {
  fullPage: false,
});
await capture(
  page,
  "insights-soe",
  "/topics/fifth-plenum-2026/insights",
  { fullPage: false, anchor: "#soe" },
);
await capture(page, "sources", "/topics/fifth-plenum-2026/sources", {
  fullPage: false,
});
await capture(page, "library", "/library", { fullPage: false });
await capture(page, "search", "/search?q=%E4%B9%A0%E8%BF%91%E5%B9%B3%E5%85%9A%E5%BB%BA%E6%80%9D%E6%83%B3", {
  fullPage: false,
});
await capture(page, "about", "/about", { fullPage: false });

// Interaction checks on desktop.
await page.goto(`${BASE}/topics/fifth-plenum-2026/reading/d5-ch-02`, {
  waitUntil: "networkidle",
});
await page.waitForTimeout(300);
const beforeOriginal = await page.locator(".interpretation-card").count();
await page.getByRole("button", { name: "全文原文", exact: true }).click();
await page.waitForTimeout(250);
const afterOriginal = await page.locator(".interpretation-card").count();
await page.getByRole("button", { name: "重点解读", exact: true }).click();
await page.waitForTimeout(250);
const afterCompare = await page.locator(".interpretation-card").count();

const fontBefore = await page
  .locator(".reading-page")
  .evaluate((element) =>
    getComputedStyle(element).getPropertyValue("--reading-size").trim(),
  );
await page.getByRole("button", { name: "放大字号" }).click();
await page.waitForTimeout(150);
const fontAfter = await page
  .locator(".reading-page")
  .evaluate((element) =>
    getComputedStyle(element).getPropertyValue("--reading-size").trim(),
  );

// Search interaction.
await page.goto(`${BASE}/search`, { waitUntil: "networkidle" });
await page.locator(".search-form input").fill("国有企业");
await page.locator(".search-form button[type=submit]").click();
await page.waitForTimeout(600);
const searchResults = await page.locator(".search-result").count();
const searchUrl = page.url();
const searchScopeNote = await page.locator(".search-scope-note").innerText();

// Concept toggle state.
await page.goto(`${BASE}/topics/fifth-plenum-2026/overview`, {
  waitUntil: "networkidle",
});
await page.waitForTimeout(300);
await page.locator(".concept-item summary").first().click();
await page.waitForTimeout(200);
const conceptToggleText = await page
  .locator(".concept-item .concept-toggle")
  .first()
  .innerText();

// Search empty-state link to thought research.
await page.goto(`${BASE}/search?q=${encodeURIComponent("团结一致向前看")}`, {
  waitUntil: "networkidle",
});
await page.waitForTimeout(300);
const thoughtSearchLinks = await page
  .getByRole("link", { name: /浏览思想研究/ })
  .count();

summary.push({
  interaction: "reading-mode",
  beforeOriginal,
  afterOriginal,
  afterCompare,
  fontBefore,
  fontAfter,
});
summary.push({ interaction: "search", searchResults, searchUrl, searchScopeNote });
summary.push({
  interaction: "concept-toggle",
  conceptToggleText,
  thoughtSearchLinks,
});

// Mobile checks.
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
});
const mobilePage = await mobile.newPage();
watch(mobilePage);

await capture(mobilePage, "mobile-home", "/", { fullPage: false });
await capture(
  mobilePage,
  "mobile-reading",
  "/topics/fifth-plenum-2026/reading/d5-ch-01",
  { fullPage: false },
);

await mobilePage
  .getByRole("button", { name: /目录/ })
  .first()
  .click();
await mobilePage.waitForTimeout(350);
const drawerOpen = await mobilePage.locator(".mobile-drawer.is-open").count();
const drawerFocusInside = await mobilePage.evaluate(() => {
  const drawer = document.querySelector(".mobile-drawer-chapters");
  return drawer?.contains(document.activeElement) ?? false;
});
await mobilePage.keyboard.press("Tab");
const drawerTabInside = await mobilePage.evaluate(() => {
  const drawer = document.querySelector(".mobile-drawer-chapters");
  return drawer?.contains(document.activeElement) ?? false;
});
await mobilePage.screenshot({
  path: `${OUT}/mobile-drawer.png`,
  fullPage: false,
});
await mobilePage.keyboard.press("Escape");
await mobilePage.waitForTimeout(250);
const drawerClosed = await mobilePage
  .locator(".mobile-drawer-chapters.is-open")
  .count();
const focusRestored = await mobilePage.evaluate(
  () => (document.activeElement?.textContent ?? "").trim() === "目录",
);
summary.push({
  interaction: "mobile-drawer",
  drawerOpen,
  drawerFocusInside,
  drawerTabInside,
  drawerClosed,
  focusRestored,
});

// Tablet comparison table: scroll hint and sticky first column.
const tablet = await browser.newContext({
  viewport: { width: 768, height: 900 },
  deviceScaleFactor: 1,
});
const tabletPage = await tablet.newPage();
watch(tabletPage);
await tabletPage.goto(`${BASE}/topics/fifth-plenum-2026/perspectives`, {
  waitUntil: "networkidle",
});
await tabletPage.waitForTimeout(300);
const tableHintVisible =
  (await tabletPage.locator(".table-scroll-hint").evaluate(
    (element) => getComputedStyle(element).display,
  )) !== "none";
const tableFirstCellBefore = await tabletPage
  .locator(".perspective-table tbody th")
  .first()
  .evaluate((element) => element.getBoundingClientRect().left);
await tabletPage.evaluate(() => {
  const wrap = document.querySelector(".perspective-table-wrap");
  if (wrap) wrap.scrollLeft = 300;
});
await tabletPage.waitForTimeout(200);
const tableFirstCellAfter = await tabletPage
  .locator(".perspective-table tbody th")
  .first()
  .evaluate((element) => element.getBoundingClientRect().left);
summary.push({
  interaction: "tablet-table",
  tableHintVisible,
  tableFirstCellBefore,
  tableFirstCellAfter,
  stickyFirstColumn:
    Math.abs(tableFirstCellBefore - tableFirstCellAfter) < 1,
});

// Narrow navigation: every module link should be visible without horizontal scrolling.
const narrow = await browser.newContext({
  viewport: { width: 320, height: 900 },
  deviceScaleFactor: 1,
  isMobile: true,
  hasTouch: true,
});
const narrowPage = await narrow.newPage();
watch(narrowPage);
await narrowPage.goto(`${BASE}/topics/fifth-plenum-2026/overview`, {
  waitUntil: "networkidle",
});
await narrowPage.waitForTimeout(300);
const narrowModuleLinksVisible = await narrowPage.evaluate(() => {
  const nav = document.querySelector(".module-nav");
  if (!nav) return false;
  const navRect = nav.getBoundingClientRect();
  return Array.from(document.querySelectorAll(".module-link")).every((link) => {
    const rect = link.getBoundingClientRect();
    return rect.left >= navRect.left - 1 && rect.right <= navRect.right + 1;
  });
});
await narrowPage.goto(`${BASE}/thought`, { waitUntil: "networkidle" });
await narrowPage.waitForTimeout(300);
const narrowThoughtLinksVisible = await narrowPage.evaluate(() => {
  const nav = document.querySelector(".thought-nav");
  if (!nav) return false;
  const navRect = nav.getBoundingClientRect();
  return Array.from(document.querySelectorAll(".thought-nav-link")).every(
    (link) => {
      const rect = link.getBoundingClientRect();
      return rect.left >= navRect.left - 1 && rect.right <= navRect.right + 1;
    },
  );
});
summary.push({
  interaction: "narrow-navigation",
  narrowModuleLinksVisible,
  narrowThoughtLinksVisible,
});

// Mobile menu.
await mobilePage.goto(`${BASE}/`, { waitUntil: "networkidle" });
await mobilePage.getByRole("button", { name: "打开导航" }).click();
await mobilePage.waitForTimeout(300);
const mobileNavOpen = await mobilePage.locator(".mobile-panel.is-open").count();
summary.push({ interaction: "mobile-nav", mobileNavOpen });

console.log(JSON.stringify({ summary, errors }, null, 2));

await browser.close();
