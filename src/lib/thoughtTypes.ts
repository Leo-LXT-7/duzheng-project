export type ThoughtSourceLevel = "S1" | "S2" | "S3" | "S4" | "S5";
export type ThoughtVerification = "verified" | "partial" | "pending";

export interface ThoughtSource {
  id: string;
  title: string;
  author?: string;
  institution: string;
  publishDate: string;
  level: ThoughtSourceLevel;
  url: string;
  note?: string;
  verification: ThoughtVerification;
}

export interface ThoughtModule {
  id: string;
  path: string;
  title: string;
  question: string;
  description: string;
  count: string;
}

export interface ThoughtStat {
  label: string;
  value: string;
  note?: string;
}

export interface ThoughtTopic {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  lead: string;
  description: string;
  stats: ThoughtStat[];
  modules: ThoughtModule[];
  updatedAt: string;
  disclaimer: string;
  methodNote: string;
}

export type ThoughtSystemStatus = "published" | "upcoming";

export interface ThoughtPortrait {
  src: string;
  alt: string;
  caption: string;
  credit: string;
  license: string;
  licenseUrl: string;
  sourceUrl: string;
  position: string;
}

export interface ThoughtSystem {
  id: string;
  title: string;
  shortTitle: string;
  period: string;
  status: ThoughtSystemStatus;
  statusLabel: string;
  summary: string;
  questions?: string[];
  note?: string;
  highlights?: string[];
  href?: string;
  portrait: ThoughtPortrait;
}

export interface ThoughtSection {
  kicker: string;
  title: string;
  subtitle: string;
  lead: string;
  description: string;
  currentSystemId: string;
  methodNote: string;
  disclaimer: string;
  systemsKicker: string;
  systemsTitle: string;
  systemsDescription: string;
  systemsNote: string;
}

export interface ThoughtSystemsData {
  section: ThoughtSection;
  systems: ThoughtSystem[];
}

export interface Quote {
  text: string;
  sourceId: string;
  locator?: string;
  note?: string;
}

export interface ResearcherNotes {
  discoveries: string[];
  connections: string[];
  boundaries: string[];
  questions: string[];
}

export type EvidenceStageId =
  | "problem"
  | "primary"
  | "logic"
  | "practice"
  | "conclusion"
  | "boundary";

export interface EvidenceStage {
  id: EvidenceStageId;
  title: string;
  body: string;
  sourceIds: string[];
}

export interface ConceptNode {
  id: string;
  label: string;
  short: string;
  group: "思想前提" | "理论判断" | "实践路径" | "发展目标" | "检验与保障";
  definition: string;
  question: string;
  classicIds: string[];
  caseIds: string[];
  sourceIds: string[];
  boundary: string;
  x: number;
  y: number;
}

export type ConceptRelationType =
  | "理论基础"
  | "思想关联"
  | "历史演化"
  | "实践应用"
  | "实践反馈";

export interface ConceptRelation {
  id: string;
  from: string;
  to: string;
  type: ConceptRelationType;
  title: string;
  explanation: string;
  sourceIds: string[];
  classicIds: string[];
  caseIds: string[];
  boundary: string;
}

export interface ClassicArchive {
  documentId: string;
  date: string;
  dateLabel: string;
  sourceLabel: string;
  sourceId: string;
  url: string;
  words: string;
  context: string;
}

export interface ClassicProposition {
  title: string;
  body: string;
  quote?: Quote;
}

export interface ClassicConcept {
  term: string;
  definition: string;
  note?: string;
}

export interface ArgumentStep {
  step: string;
  title: string;
  body: string;
}

export interface ClassicSection {
  title: string;
  body: string;
}

export interface ClassicStudy {
  id: string;
  title: string;
  subtitle: string;
  archive: ClassicArchive;
  lead: string;
  background: string[];
  coreQuestion: string;
  propositions: ClassicProposition[];
  concepts: ClassicConcept[];
  quotes: Quote[];
  interpretation: ClassicSection[];
  argument: ArgumentStep[];
  impact: string[];
  boundaries: string[];
  relatedNodeIds: string[];
  relatedCaseIds: string[];
  evidence: EvidenceStage[];
  notes: ResearcherNotes;
}

export interface TimelineNode {
  id: string;
  year: string;
  date: string;
  title: string;
  problem: string;
  text: string;
  quote?: Quote;
  change: string;
  practice: string;
  significance: string;
  classicIds: string[];
}

export interface EvolutionTrack {
  id: string;
  title: string;
  question: string;
  summary: string;
  caveat: string;
  nodes: TimelineNode[];
  evidence: EvidenceStage[];
}

export type CaseStageId =
  | "problem"
  | "context"
  | "constraints"
  | "choices"
  | "implementation"
  | "outcome"
  | "reflection";

export interface CaseStage {
  id: CaseStageId;
  title: string;
  body: string;
  sourceIds: string[];
}

export interface CaseTimelineItem {
  date: string;
  title: string;
  body: string;
  sourceId?: string;
}

export interface CaseDataPoint {
  label: string;
  value: string;
  note?: string;
  sourceId: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  subtitle: string;
  period: string;
  status: "complete" | "researching";
  lead: string;
  stages: CaseStage[];
  timeline: CaseTimelineItem[];
  data: CaseDataPoint[];
  lessons: string[];
  boundaries: string[];
  relatedNodeIds: string[];
  classicIds: string[];
  evidence: EvidenceStage[];
  notes: ResearcherNotes;
}

export interface ProblemCause {
  title: string;
  body: string;
}

export interface ProblemMethod {
  title: string;
  body: string;
  sourceIds: string[];
}

export interface ProblemComparison {
  dimension: string;
  historical: string;
  modern: string;
  difference: string;
}

export interface ProblemFrameworkStep {
  step: string;
  title: string;
  body: string;
}

export interface ProblemStudy {
  id: string;
  question: string;
  lead: string;
  definition: string;
  causes: ProblemCause[];
  classicIds: string[];
  methods: ProblemMethod[];
  caseIds: string[];
  comparison: ProblemComparison[];
  perspectives: ProblemCause[];
  framework: ProblemFrameworkStep[];
  boundaries: string[];
  furtherQuestions: string[];
  evidence: EvidenceStage[];
  notes: ResearcherNotes;
}

export interface ComparisonSide {
  label: string;
  title: string;
  date: string;
  sourceId: string;
  points: string[];
  quotes: Quote[];
}

export interface ComparisonDimension {
  dimension: string;
  historical: string;
  contemporary: string;
}

export interface ComparisonStudy {
  id: string;
  title: string;
  subtitle: string;
  theme: string;
  historical: ComparisonSide;
  contemporary: ComparisonSide;
  continuities: string[];
  differences: ComparisonDimension[];
  implications: string[];
  boundaries: string[];
  relatedNodeIds: string[];
  evidence: EvidenceStage[];
  notes: ResearcherNotes;
}
