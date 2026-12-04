import { chromium } from "playwright-core";

const BASE = "http://localhost:5173";
const CHROME =
  process.env.CHROME_PATH ||
  "C:/Program Files/Google/Chrome/Application/chrome.exe";

const routes = [
  "/",
  "/topics",
  "/topics/fifth-plenum-2026/overview",
  "/topics/fifth-plenum-2026/reading",
  "/topics/fifth-plenum-2026/reading/d5-ch-02",
  "/topics/fifth-plenum-2026/perspectives",
  "/topics/fifth-plenum-2026/perspectives/persp-wang",
  "/topics/fifth-plenum-2026/insights",
  "/topics/fifth-plenum-2026/sources",
  "/library",
  "/search?q=%E4%B9%A0%E8%BF%91%E5%B9%B3%E5%85%9A%E5%BB%BA%E6%80%9D%E6%83%B3",
  "/about",
  "/not-a-real-page",
];

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
});
const page = await context.newPage();
const consoleErrors = [];
page.on("console", (message) => {
  if (message.type() === "error") {
    consoleErrors.push({ url: page.url(), text: message.text() });
  }
});
page.on("pageerror", (error) => {
  consoleErrors.push({ url: page.url(), text: error.message });
});

const results = [];
for (const route of routes) {
  await page.goto(`${BASE}${route}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(250);
  const audit = await page.evaluate(() => {
    const ids = Array.from(document.querySelectorAll("[id]")).map(
      (element) => element.id,
    );
    const duplicateIds = ids.filter(
      (id, index) => ids.indexOf(id) !== index,
    );
    const emptyLinks = Array.from(document.querySelectorAll("a")).filter(
      (anchor) => {
        const href = anchor.getAttribute("href");
        return !href || href === "#" || href.trim() === "";
      },
    ).length;
    const h1s = Array.from(document.querySelectorAll("h1")).map(
      (element) => element.textContent?.trim() ?? "",
    );
    return {
      title: document.title,
      h1Count: h1s.length,
      h1s,
      duplicateIds: Array.from(new Set(duplicateIds)),
      emptyLinks,
      overflow:
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth + 1,
    };
  });
  results.push({ route, ...audit });
}

await page.goto(`${BASE}/topics/fifth-plenum-2026/reading`, {
  waitUntil: "networkidle",
});
await page.waitForTimeout(300);
const readingTitle = await page.title();
results.push({ route: "/reading (redirect title)", title: readingTitle });

console.log(JSON.stringify({ results, consoleErrors }, null, 2));
await browser.close();
