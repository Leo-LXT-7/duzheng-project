import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const distDir = path.join(root, "dist");
const templatePath = path.join(distDir, "index.html");

if (!fs.existsSync(templatePath)) {
  console.error("prerender-og: dist/index.html not found; run vite build first.");
  process.exit(1);
}

const readJson = (relativePath) =>
  JSON.parse(fs.readFileSync(path.join(root, relativePath), "utf8"));

const topics = readJson("content/topics.json");
const topic = topics.find((item) => item.id === "fifth-plenum-2026");
const overview = readJson("content/overview/fifth-plenum-2026.json");
const comparison = readJson(
  "content/perspectives/fifth-plenum-2026-comparison.json",
);
const systems = readJson("content/thought/systems.json");
const classics = readJson("content/thought/deng/classics.json");
const classic = classics.find((item) => item.id === "classic-emancipate");

if (!topic || !classic) {
  console.error("prerender-og: required topic or classic content not found.");
  process.exit(1);
}

const site = "https://duzheng-project.pages.dev";
const image = `${site}/og-cover.png`;

const trim = (text, max = 120) =>
  text.length > max ? `${text.slice(0, max - 1)}…` : text;

const routes = [
  {
    route: "/topics/fifth-plenum-2026/overview",
    title: `${topic.shortTitle} · 概览｜读政`,
    description: topic.description,
  },
  {
    route: "/topics/fifth-plenum-2026/reading",
    title: `${topic.shortTitle} · 深度解读｜读政`,
    description:
      "逐章阅读《决定》原文，并查看已完成标注的重点段落解读；原文与读政解读分栏呈现，可切换全文原文。",
  },
  {
    route: "/topics/fifth-plenum-2026/perspectives",
    title: `${topic.shortTitle} · 多视角解读｜读政`,
    description: trim(comparison.note),
  },
  {
    route: "/topics/fifth-plenum-2026/insights",
    title: `${topic.shortTitle} · 政策洞察｜读政`,
    description:
      "梳理《决定》带来的政策变化、战略机遇、国企关联与文稿参考，并标注适用条件与不确定性。",
  },
  {
    route: "/thought",
    title: "思想理论研究｜读政",
    description: systems.section.lead,
  },
  {
    route: "/thought/classics/classic-emancipate",
    title: `${classic.title}｜经典精读｜读政`,
    description: classic.lead,
  },
];

const template = fs.readFileSync(templatePath, "utf8");
const escapeHtml = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

function replaceMeta(html, attribute, key, content) {
  const pattern = new RegExp(
    `<meta\\s+${attribute}="${key}"\\s+content="[^"]*"\\s*\\/?>`,
    "s",
  );
  const tag = `<meta ${attribute}="${key}" content="${escapeHtml(content)}" />`;
  if (!pattern.test(html)) {
    throw new Error(`prerender-og: meta ${attribute}="${key}" not found`);
  }
  return html.replace(pattern, tag);
}

for (const item of routes) {
  let html = template;
  html = html.replace(
    /<title>.*?<\/title>/s,
    `<title>${escapeHtml(item.title)}</title>`,
  );
  html = replaceMeta(html, "name", "description", item.description);
  html = replaceMeta(html, "property", "og:title", item.title);
  html = replaceMeta(html, "property", "og:description", item.description);
  html = replaceMeta(html, "property", "og:url", `${site}${item.route}`);
  html = replaceMeta(html, "name", "twitter:title", item.title);
  html = replaceMeta(html, "name", "twitter:description", item.description);
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/s,
    `<meta property="og:image" content="${image}" />`,
  );

  const outputDir = path.join(distDir, item.route);
  fs.mkdirSync(outputDir, { recursive: true });
  fs.writeFileSync(path.join(outputDir, "index.html"), html);
  console.log(`prerender-og: ${item.route}/index.html`);
}
