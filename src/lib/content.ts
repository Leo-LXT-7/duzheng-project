import topicsJson from "../../content/topics.json";
import sourcesJson from "../../content/sources.json";
import type {
  Chapter,
  Insight,
  InsightCategory,
  Interpretation,
  Paragraph,
  Perspective,
  PerspectiveComparison,
  PolicyDocument,
  Source,
  SourceType,
  Topic,
  TopicBundle,
  TopicOverview,
} from "./types";

const topics = topicsJson as unknown as Topic[];
const sources = sourcesJson as unknown as Source[];

const documentModules = import.meta.glob("../../content/documents/*.json", {
  eager: true,
  import: "default",
}) as Record<string, PolicyDocument>;

const overviewModules = import.meta.glob("../../content/overview/*.json", {
  eager: true,
  import: "default",
}) as Record<string, TopicOverview>;

const interpretationModules = import.meta.glob(
  "../../content/interpretations/*.json",
  { eager: true, import: "default" },
) as Record<string, Interpretation[]>;

const perspectiveModules = import.meta.glob(
  "../../content/perspectives/*.json",
  { eager: true, import: "default" },
) as Record<string, unknown>;

const insightModules = import.meta.glob("../../content/insights/*.json", {
  eager: true,
  import: "default",
}) as Record<string, Insight[]>;

function findModule<T>(
  modules: Record<string, unknown>,
  key: string,
  suffix = "",
): T | undefined {
  const path = Object.keys(modules).find((item) =>
    item.endsWith(`/${key}${suffix}.json`),
  );
  return path ? (modules[path] as T) : undefined;
}

export function getAllTopics(): Topic[] {
  return topics;
}

export function getPublishedTopics(): Topic[] {
  return topics.filter((topic) => topic.status === "published");
}

export function getUpcomingTopics(): Topic[] {
  return topics.filter((topic) => topic.status === "upcoming");
}

export function getFeaturedTopic(): Topic | undefined {
  return topics.find((topic) => topic.featured);
}

export function getTopic(topicId: string): Topic | undefined {
  return topics.find((topic) => topic.id === topicId);
}

export function getTopicBundle(topicId: string): TopicBundle | null {
  const topic = getTopic(topicId);
  if (!topic || topic.status !== "published" || !topic.contentKey) {
    return null;
  }

  const key = topic.contentKey;
  const document = findModule<PolicyDocument>(documentModules, key);
  const overview = findModule<TopicOverview>(overviewModules, key);
  const interpretations = findModule<Interpretation[]>(
    interpretationModules,
    key,
  );
  const perspectives = findModule<Perspective[]>(perspectiveModules, key);
  const comparison = findModule<PerspectiveComparison>(
    perspectiveModules,
    key,
    "-comparison",
  );
  const insights = findModule<Insight[]>(insightModules, key);

  if (
    !document ||
    !overview ||
    !interpretations ||
    !perspectives ||
    !comparison ||
    !insights
  ) {
    throw new Error(`专题内容不完整：${key}`);
  }

  return {
    topic,
    document,
    overview,
    interpretations,
    perspectives,
    comparison,
    insights,
    sources: sources.filter((source) => source.topicIds.includes(topicId)),
  };
}

export function getAllSources(): Source[] {
  return sources;
}

export function getSource(sourceId: string): Source | undefined {
  return sources.find((source) => source.id === sourceId);
}

export function getSourcesByIds(sourceIds: string[]): Source[] {
  return sourceIds
    .map((id) => getSource(id))
    .filter((source): source is Source => Boolean(source));
}

export function getAllChapters(document: PolicyDocument): Chapter[] {
  return document.chapters;
}

export function getChapter(
  document: PolicyDocument,
  chapterId: string,
): Chapter | undefined {
  return document.chapters.find((chapter) => chapter.id === chapterId);
}

export function getFirstChapter(document: PolicyDocument): Chapter {
  return document.chapters[0];
}

export function getNextChapter(
  document: PolicyDocument,
  chapterId: string,
): Chapter | undefined {
  const index = document.chapters.findIndex((item) => item.id === chapterId);
  return index >= 0 ? document.chapters[index + 1] : undefined;
}

export function getPreviousChapter(
  document: PolicyDocument,
  chapterId: string,
): Chapter | undefined {
  const index = document.chapters.findIndex((item) => item.id === chapterId);
  return index > 0 ? document.chapters[index - 1] : undefined;
}

export function getAllParagraphs(document: PolicyDocument): Paragraph[] {
  const paragraphs: Paragraph[] = [...document.preamble];
  for (const chapter of document.chapters) {
    paragraphs.push(...chapter.introParagraphs);
    for (const section of chapter.sections) {
      paragraphs.push(...section.paragraphs);
    }
  }
  return paragraphs;
}

export function getParagraph(
  document: PolicyDocument,
  paragraphId: string,
): Paragraph | undefined {
  return getAllParagraphs(document).find((item) => item.id === paragraphId);
}

export function getParagraphs(
  document: PolicyDocument,
  paragraphIds: string[],
): Paragraph[] {
  return paragraphIds
    .map((id) => getParagraph(document, id))
    .filter((item): item is Paragraph => Boolean(item));
}

export function getChapterInterpretations(
  interpretations: Interpretation[],
  chapterId: string,
): Interpretation[] {
  return interpretations.filter((item) => item.chapterId === chapterId);
}

export function getInterpretationsForParagraph(
  interpretations: Interpretation[],
  paragraphId: string,
): Interpretation[] {
  return interpretations.filter(
    (item) => item.anchorParagraphId === paragraphId,
  );
}

export function getInsightsByCategory(
  insights: Insight[],
  category: InsightCategory,
): Insight[] {
  return insights.filter((item) => item.category === category);
}

export const sourceTypeLabels: Record<SourceType, string> = {
  document: "文件原文",
  "leadership-article": "中央领导署名文章",
  "official-interpretation": "权威解读",
  commentary: "权威评论",
  "historical-document": "历史政策文件",
  data: "数据资料",
  video: "音视频资料",
};

export const insightCategoryLabels: Record<
  InsightCategory,
  { title: string; short: string; description: string }
> = {
  change: {
    title: "政策新变化",
    short: "新变化",
    description: "对照历史文件与当前文件，识别可验证的表述变化、背景与可能影响。",
  },
  opportunity: {
    title: "战略机遇",
    short: "机遇",
    description: "从文件部署中梳理潜在发展方向，同时标注适用条件与不确定性。",
  },
  soe: {
    title: "国企关联",
    short: "国企",
    description: "区分文件明确要求与研究启示，回到国企经营管理场景。",
  },
  writing: {
    title: "文稿参考",
    short: "文稿",
    description: "面向综合文秘人员，提供原文摘录、分析框架、提纲与引用信息。",
  },
};

export const coverageLabels: Record<
  Chapter["coverage"],
  { label: string; tone: string }
> = {
  complete: { label: "已完整解读", tone: "complete" },
  partial: { label: "重点解读", tone: "partial" },
  researching: { label: "研究中", tone: "researching" },
};

export function countWords(text: string): number {
  return text.replace(/\s/g, "").length;
}

export function estimateReadingMinutes(text: string): number {
  return Math.max(1, Math.round(countWords(text) / 400));
}
