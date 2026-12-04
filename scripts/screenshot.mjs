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
await page.getByRole("button", { name: "仅原文" }).click();
await page.waitForTimeout(250);
const afterOriginal = await page.locator(".interpretation-card").count();
await page.getByRole("button", { name: "对照阅读" }).click();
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

summary.push({
  interaction: "reading-mode",
  beforeOriginal,
  afterOriginal,
  afterCompare,
  fontBefore,
  fontAfter,
});
summary.push({ interaction: "search", searchResults, searchUrl });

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
await mobilePage.screenshot({
  path: `${OUT}/mobile-drawer.png`,
  fullPage: false,
});
summary.push({ interaction: "mobile-drawer", drawerOpen });

// Mobile menu.
await mobilePage.goto(`${BASE}/`, { waitUntil: "networkidle" });
await mobilePage.getByRole("button", { name: "打开导航" }).click();
await mobilePage.waitForTimeout(300);
const mobileNavOpen = await mobilePage.locator(".mobile-panel.is-open").count();
summary.push({ interaction: "mobile-nav", mobileNavOpen });

console.log(JSON.stringify({ summary, errors }, null, 2));

await browser.close();
