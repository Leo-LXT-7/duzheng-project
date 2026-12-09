import {
  getAllParagraphs,
  getPublishedTopics,
  getTopicBundle,
  sourceTypeLabels,
} from "./content";
import type {
  Insight,
  SearchRecord,
  Source,
} from "./types";

export const typeOrder: SearchRecord["type"][] = [
  "专题",
  "深度解读",
  "多视角",
  "政策洞察",
  "章节",
  "原文",
  "文件",
  "资料",
];

function collectStrings(value: unknown, output: string[]): void {
  if (typeof value === "string") {
    output.push(value);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, output);
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      if (
        ["id", "topicId", "category", "sourceIds", "tags", "paragraphId"].includes(
          key,
        )
      ) {
        continue;
      }
      collectStrings(item, output);
    }
  }
}

function insightText(insight: Insight): string {
  const parts: string[] = [];
  collectStrings(insight, parts);
  return parts.join(" ");
}

function sourceText(source: Source): string {
  return [
    source.title,
    source.author ?? "",
    source.institution,
    source.note ?? "",
    sourceTypeLabels[source.type],
  ].join(" ");
}

let cachedIndex: SearchRecord[] | null = null;

export function getSearchIndex(): SearchRecord[] {
  if (cachedIndex) return cachedIndex;

  const records: SearchRecord[] = [];

  for (const topic of getPublishedTopics()) {
    const bundle = getTopicBundle(topic.id);
    if (!bundle) continue;

    records.push({
      id: `topic-${topic.id}`,
      type: "专题",
      title: topic.title,
      excerpt: topic.description,
      href: `/topics/${topic.id}/overview`,
      keywords: `${topic.title} ${topic.shortTitle} ${topic.tagline} ${topic.documentTitle ?? ""}`,
    });

    records.push({
      id: `doc-${bundle.document.id}`,
      type: "文件",
      title: bundle.document.title,
      excerpt: bundle.document.structureNote,
      href: `/topics/${topic.id}/overview`,
      keywords: `${bundle.document.shortTitle} 原文 全文 决定 文件`,
      sourceIds: [bundle.document.sourceId],
    });

    const paragraphChapter = new Map<string, string>();
    for (const chapter of bundle.document.chapters) {
      for (const paragraph of chapter.introParagraphs) {
        paragraphChapter.set(paragraph.id, chapter.id);
      }
      for (const section of chapter.sections) {
        for (const paragraph of section.paragraphs) {
          paragraphChapter.set(paragraph.id, chapter.id);
        }
      }
    }
    for (const paragraph of getAllParagraphs(bundle.document)) {
      if (!paragraphChapter.has(paragraph.id)) {
        paragraphChapter.set(paragraph.id, bundle.document.chapters[0].id);
      }
    }

    for (const chapter of bundle.document.chapters) {
      const chapterInterpretations = bundle.interpretations.filter(
        (item) => item.chapterId === chapter.id,
      );
      records.push({
        id: `chapter-${chapter.id}`,
        type: "章节",
        title: `${chapter.number ? chapter.number + "、" : ""}${chapter.title}`,
        excerpt: chapter.summary,
        href: `/topics/${topic.id}/reading/${chapter.id}`,
        keywords: `${chapter.title} ${chapter.summary} ${chapter.sections
          .map((section) => section.navTitle)
          .join(" ")}`,
        sourceIds: chapterInterpretations.flatMap((item) => item.sourceIds),
      });

      for (const paragraph of getAllParagraphs(bundle.document)) {
        if (paragraphChapter.get(paragraph.id) !== chapter.id) continue;
        records.push({
          id: `paragraph-${paragraph.id}`,
          type: "原文",
          title: `${bundle.document.shortTitle} · ${chapter.title}`,
          excerpt: paragraph.text,
          href: `/topics/${topic.id}/reading/${chapter.id}#${paragraph.id}`,
          keywords: paragraph.text,
          sourceIds: [bundle.document.sourceId],
        });
      }
    }

    for (const interpretation of bundle.interpretations) {
      records.push({
        id: `interpretation-${interpretation.id}`,
        type: "深度解读",
        title: interpretation.title,
        excerpt: interpretation.plain,
        href: `/topics/${topic.id}/reading/${interpretation.chapterId}#${interpretation.id}`,
        keywords: [
          interpretation.title,
          interpretation.plain,
          interpretation.logic,
          interpretation.context,
          interpretation.history ?? "",
          interpretation.evidence,
          interpretation.dimensions.join(" "),
        ].join(" "),
        sourceIds: interpretation.sourceIds,
      });
    }

    for (const perspective of bundle.perspectives) {
      records.push({
        id: `perspective-${perspective.id}`,
        type: "多视角",
        title: `${perspective.author}：${perspective.title}`,
        excerpt: perspective.angle,
        href: `/topics/${topic.id}/perspectives/${perspective.id}`,
        keywords: [
          perspective.author,
          perspective.authorRole,
          perspective.title,
          perspective.angle,
          perspective.coreViews.join(" "),
          perspective.increments.join(" "),
          perspective.updates?.map((update) => update.text).join(" ") ?? "",
        ].join(" "),
        sourceIds: [perspective.sourceId],
      });
    }

    for (const insight of bundle.insights) {
      records.push({
        id: `insight-${insight.id}`,
        type: "政策洞察",
        title: insight.title,
        excerpt: insight.summary,
        href: `/topics/${topic.id}/insights#${insight.id}`,
        keywords: insightText(insight),
        sourceIds: insight.sourceIds,
      });
    }

    for (const source of bundle.sources) {
      records.push({
        id: `source-${source.id}`,
        type: "资料",
        title: source.title,
        excerpt: source.note ?? sourceText(source),
        href: `/library?source=${source.id}`,
        keywords: sourceText(source),
        sourceIds: [source.id],
      });
    }
  }

  // De-duplicate source records that belong to more than one topic.
  const seen = new Set<string>();
  cachedIndex = records.filter((record) => {
    if (seen.has(record.id)) return false;
    seen.add(record.id);
    return true;
  });
  return cachedIndex;
}

export function tokenizeQuery(query: string): string[] {
  return query
    .trim()
    .split(/\s+/)
    .map((term) => term.trim())
    .filter(Boolean);
}

export interface SearchHit extends SearchRecord {
  score: number;
  snippet: string;
}

export function searchContent(query: string, limit = 80): SearchHit[] {
  const terms = tokenizeQuery(query);
  if (terms.length === 0) return [];
  const normalizedTerms = terms.map((term) => term.toLowerCase());

  const hits: SearchHit[] = [];
  for (const record of getSearchIndex()) {
    const title = record.title.toLowerCase();
    const keywords = record.keywords.toLowerCase();
    const excerpt = record.excerpt.toLowerCase();
    const haystack = `${title} ${keywords} ${excerpt}`;
    if (!normalizedTerms.every((term) => haystack.includes(term))) continue;

    let score = 0;
    for (const term of normalizedTerms) {
      if (title.includes(term)) score += 8;
      if (record.keywords.toLowerCase().includes(term)) score += 3;
      if (excerpt.includes(term)) score += 2;
      const occurrences = haystack.split(term).length - 1;
      score += Math.min(occurrences, 8);
    }

    hits.push({
      ...record,
      score,
      snippet: makeSnippet(record.excerpt || record.keywords, terms),
    });
  }

  return hits
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const typeDiff = typeOrder.indexOf(a.type) - typeOrder.indexOf(b.type);
      if (typeDiff !== 0) return typeDiff;
      return a.title.localeCompare(b.title, "zh-CN");
    })
    .slice(0, limit);
}

export function makeSnippet(text: string, terms: string[], length = 150): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const lower = clean.toLowerCase();
  const positions = terms
    .map((term) => lower.indexOf(term.toLowerCase()))
    .filter((index) => index >= 0);
  const first = positions.length ? Math.min(...positions) : 0;
  const start = Math.max(0, first - Math.floor(length / 3));
  const end = Math.min(clean.length, start + length);
  return `${start > 0 ? "…" : ""}${clean.slice(start, end)}${
    end < clean.length ? "…" : ""
  }`;
}
