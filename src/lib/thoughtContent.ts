import topicJson from "../../content/thought/deng/topic.json";
import systemsJson from "../../content/thought/systems.json";
import sourcesJson from "../../content/thought/deng/sources.json";
import conceptsJson from "../../content/thought/deng/concepts.json";
import classicsJson from "../../content/thought/deng/classics.json";
import evolutionJson from "../../content/thought/deng/evolution.json";
import casesJson from "../../content/thought/deng/cases.json";
import problemsJson from "../../content/thought/deng/problems.json";
import comparisonsJson from "../../content/thought/deng/comparisons.json";
import type {
  CaseStudy,
  ClassicStudy,
  ConceptNode,
  ConceptRelation,
  ComparisonStudy,
  EvolutionTrack,
  ProblemStudy,
  ThoughtSection,
  ThoughtSource,
  ThoughtSystem,
  ThoughtSystemsData,
  ThoughtTopic,
} from "./thoughtTypes";

const thoughtSystemsData = systemsJson as unknown as ThoughtSystemsData;

export const thoughtSection: ThoughtSection = thoughtSystemsData.section;
export const thoughtSystems: ThoughtSystem[] = thoughtSystemsData.systems;
export const thoughtTopic = topicJson as unknown as ThoughtTopic;
export const thoughtSources = sourcesJson as unknown as ThoughtSource[];
export const conceptNodes = (conceptsJson as unknown as {
  nodes: ConceptNode[];
}).nodes;
export const conceptRelations = (conceptsJson as unknown as {
  relations: ConceptRelation[];
}).relations;
export const classicStudies = classicsJson as unknown as ClassicStudy[];
export const evolutionTracks = evolutionJson as unknown as EvolutionTrack[];
export const caseStudies = casesJson as unknown as CaseStudy[];
export const problemStudies = problemsJson as unknown as ProblemStudy[];
export const comparisonStudies = comparisonsJson as unknown as ComparisonStudy[];

export function getThoughtSource(
  sourceId: string,
): ThoughtSource | undefined {
  return thoughtSources.find((source) => source.id === sourceId);
}

export function getThoughtSystem(
  systemId: string,
): ThoughtSystem | undefined {
  return thoughtSystems.find((system) => system.id === systemId);
}

export function getThoughtSources(sourceIds: string[]): ThoughtSource[] {
  return sourceIds
    .map((id) => getThoughtSource(id))
    .filter((source): source is ThoughtSource => Boolean(source));
}

export function getConceptNode(nodeId: string): ConceptNode | undefined {
  return conceptNodes.find((node) => node.id === nodeId);
}

export function getConceptRelation(
  relationId: string,
): ConceptRelation | undefined {
  return conceptRelations.find((relation) => relation.id === relationId);
}

export function getClassic(classicId: string): ClassicStudy | undefined {
  return classicStudies.find((item) => item.id === classicId);
}

export function getEvolutionTrack(trackId: string): EvolutionTrack | undefined {
  return evolutionTracks.find((item) => item.id === trackId);
}

export function getCase(caseId: string): CaseStudy | undefined {
  return caseStudies.find((item) => item.id === caseId);
}

export function getProblem(problemId: string): ProblemStudy | undefined {
  return problemStudies.find((item) => item.id === problemId);
}

export function getComparison(
  comparisonId: string,
): ComparisonStudy | undefined {
  return comparisonStudies.find((item) => item.id === comparisonId);
}

export const thoughtModulePaths = thoughtTopic.modules.map(
  (module) => `/thought/${module.path}`,
);

export const sourceLevelLabels: Record<string, string> = {
  S1: "经典原著",
  S2: "正式文献",
  S3: "权威研究",
  S4: "学术研究",
  S5: "补充资料",
};
