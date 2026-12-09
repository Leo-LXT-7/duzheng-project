export type TopicStatus = "published" | "upcoming";

export interface Topic {
  id: string;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  status: TopicStatus;
  featured: boolean;
  issue: string;
  contentKey?: string;
  documentTitle?: string;
  publishedAt?: string;
  updatedAt?: string;
  expectedNote?: string;
}

export interface Paragraph {
  id: string;
  text: string;
}

export interface DocumentSection {
  id: string;
  label: string;
  heading: string | null;
  navTitle: string;
  paragraphs: Paragraph[];
}

export type Coverage = "complete" | "partial" | "researching";

export interface Chapter {
  id: string;
  number: string | null;
  title: string;
  editorialTitle: boolean;
  summary: string;
  coverage: Coverage;
  introParagraphs: Paragraph[];
  sections: DocumentSection[];
}

export interface DocumentBlock {
  id: string;
  label: string;
  description: string;
  chapterIds: string[];
}

export interface PolicyDocument {
  id: string;
  topicId: string;
  title: string;
  shortTitle: string;
  documentType: string;
  issuer: string;
  adoptedAt: string;
  publishedAt: string;
  sourceId: string;
  structureNote: string;
  preamble: Paragraph[];
  blocks: DocumentBlock[];
  chapters: Chapter[];
}

export interface BasicFact {
  label: string;
  value: string;
  note?: string;
}

export interface OverviewBlock {
  title: string;
  body: string;
  sourceIds?: string[];
}

export interface OverviewChapterSummary {
  chapterId: string;
  title: string;
  body: string;
  keywords: string[];
}

export interface Concept {
  term: string;
  definition: string;
  note?: string;
}

export interface TopicOverview {
  topicId: string;
  kicker: string;
  lead: string;
  facts: BasicFact[];
  background: OverviewBlock[];
  coreIdeas: OverviewBlock[];
  mainTopics: OverviewBlock[];
  logicChain: { step: string; title: string; body: string }[];
  chapterSummaries: OverviewChapterSummary[];
  concepts: Concept[];
  coverageNote: string;
  updatedAt: string;
}

export interface Interpretation {
  id: string;
  topicId: string;
  chapterId: string;
  sectionId: string;
  anchorParagraphId: string;
  originalParagraphIds: string[];
  title: string;
  dimensions: string[];
  plain: string;
  logic: string;
  context: string;
  history?: string;
  evidence: string;
  sourceIds: string[];
  status: "published";
}

export type PerspectivePriority = "P0" | "P1" | "P2";

export interface PerspectiveUpdate {
  date: string;
  text: string;
  sourceId: string;
}

export interface Perspective {
  id: string;
  topicId: string;
  author: string;
  authorRole: string;
  title: string;
  publication: string;
  publishDate: string;
  sourceId: string;
  priority: PerspectivePriority;
  angle: string;
  coreViews: string[];
  structure: string[];
  documentLinks: string[];
  increments: string[];
  writingNotes: string[];
  updates?: PerspectiveUpdate[];
  boundaryNote: string;
}

export interface ComparisonTheme {
  title: string;
  body: string;
  relatedPerspectiveIds: string[];
}

export interface PerspectiveComparison {
  topicId: string;
  note: string;
  tableNote: string;
  commonThemes: ComparisonTheme[];
  differences: ComparisonTheme[];
  complementarity: ComparisonTheme[];
  newPerspectives: ComparisonTheme[];
}

export type InsightCategory = "change" | "opportunity" | "soe" | "writing";

export interface InsightBase {
  id: string;
  topicId: string;
  category: InsightCategory;
  title: string;
  summary: string;
  sourceIds: string[];
  tags?: string[];
}

export interface ChangeInsight extends InsightBase {
  category: "change";
  historical: string;
  historicalSourceId?: string;
  current: string;
  currentSourceId: string;
  verifiableChange: string;
  background: string;
  impact: string;
  caveat: string;
}

export interface OpportunityInsight extends InsightBase {
  category: "opportunity";
  policyBasis: string;
  fields: string[];
  conditions: string;
  impact: string;
  constraints: string;
}

export type SoeRelation = "explicit" | "implication";

export interface SoeInsight extends InsightBase {
  category: "soe";
  relation: SoeRelation;
  explicitBasis?: string;
  implication: string;
  actions: string[];
  caveat: string;
}

export interface WritingExcerpt {
  paragraphId: string;
  note?: string;
}

export interface WritingInsight extends InsightBase {
  category: "writing";
  originalExcerpts: WritingExcerpt[];
  coreArguments: string[];
  policyBasis: string;
  framework: { label: string; body: string }[];
  outline: string[];
  citationNote: string;
}

export type Insight =
  | ChangeInsight
  | OpportunityInsight
  | SoeInsight
  | WritingInsight;

export type SourceType =
  | "document"
  | "leadership-article"
  | "official-interpretation"
  | "commentary"
  | "historical-document"
  | "data"
  | "video";

export type Verification = "verified" | "partial" | "pending";

export interface Source {
  id: string;
  title: string;
  author?: string;
  institution: string;
  publishDate: string;
  url: string;
  archiveUrl?: string;
  lastCheckedAt?: string;
  type: SourceType;
  topicIds: string[];
  relatedChapterIds?: string[];
  relatedPerspectiveIds?: string[];
  verification: Verification;
  note?: string;
}

export interface TopicBundle {
  topic: Topic;
  document: PolicyDocument;
  overview: TopicOverview;
  interpretations: Interpretation[];
  perspectives: Perspective[];
  comparison: PerspectiveComparison;
  insights: Insight[];
  sources: Source[];
}

export interface SearchRecord {
  id: string;
  type:
    | "专题"
    | "文件"
    | "章节"
    | "原文"
    | "深度解读"
    | "多视角"
    | "政策洞察"
    | "资料";
  title: string;
  excerpt: string;
  href: string;
  keywords: string;
  sourceIds?: string[];
}
