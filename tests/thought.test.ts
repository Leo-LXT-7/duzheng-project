import { describe, expect, it } from "vitest";
import {
  caseStudies,
  classicStudies,
  comparisonStudies,
  conceptNodes,
  conceptRelations,
  evolutionTracks,
  getThoughtSource,
  problemStudies,
  thoughtSection,
  thoughtSources,
  thoughtSystems,
  thoughtTopic,
} from "../src/lib/thoughtContent";

const sourceIds = new Set(thoughtSources.map((source) => source.id));
const nodeIds = new Set(conceptNodes.map((node) => node.id));
const classicIds = new Set(classicStudies.map((item) => item.id));
const caseIds = new Set(caseStudies.map((item) => item.id));

function expectSources(ids: string[] | undefined, label: string) {
  for (const id of ids ?? []) {
    expect(getThoughtSource(id), `${label} -> ${id}`).toBeTruthy();
  }
}

describe("思想研究内容完整性", () => {
  it("来源标识唯一，链接与等级完整", () => {
    const ids = thoughtSources.map((source) => source.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(thoughtSources.length).toBeGreaterThanOrEqual(40);
    for (const source of thoughtSources) {
      expect(source.title.length, source.id).toBeGreaterThan(3);
      expect(source.institution.length, source.id).toBeGreaterThan(1);
      expect(source.publishDate, source.id).toMatch(
        /^\d{4}-\d{2}-\d{2}(\/\d{4}-\d{2}-\d{2})?$/,
      );
      expect(source.url, source.id).toMatch(/^https?:\/\//);
      expect(["S1", "S2", "S3", "S4", "S5"]).toContain(source.level);
      expect(source.verification).toBe("verified");
    }
  });

  it("专题包含六个模块且路径唯一", () => {
    expect(thoughtTopic.modules).toHaveLength(6);
    const paths = thoughtTopic.modules.map((module) => module.path);
    expect(new Set(paths).size).toBe(paths.length);
    expect(thoughtTopic.stats.length).toBeGreaterThanOrEqual(6);
  });

  it("三个思想体系并列，两个专题明确标注待研究", () => {
    expect(thoughtSection.title).toBe("思想理论研究");
    expect(thoughtSection.currentSystemId).toBe("deng-xiaoping");
    expect(thoughtSection.systemsTitle.length).toBeGreaterThan(5);
    expect(thoughtSection.systemsDescription.length).toBeGreaterThan(20);
    expect(thoughtSystems).toHaveLength(3);
    expect(new Set(thoughtSystems.map((system) => system.id)).size).toBe(3);

    const published = thoughtSystems.filter(
      (system) => system.status === "published",
    );
    const upcoming = thoughtSystems.filter(
      (system) => system.status === "upcoming",
    );

    expect(published.map((system) => system.id)).toEqual(["deng-xiaoping"]);
    expect(upcoming.map((system) => system.id).sort()).toEqual([
      "mao-zedong",
      "xi-jinping",
    ]);
    expect(upcoming.map((system) => system.shortTitle)).toEqual([
      "毛泽东思想",
      "习近平新时代中国特色社会主义思想",
    ]);

    for (const system of upcoming) {
      expect(system.statusLabel, system.id).toBe("待研究");
      expect(system.period.length, system.id).toBeGreaterThan(3);
      expect(system.summary.length, system.id).toBeGreaterThan(30);
      expect(system.questions?.length, system.id).toBeGreaterThanOrEqual(2);
      expect(system.note?.length, system.id).toBeGreaterThan(20);
      expect(system.href, system.id).toBeUndefined();
    }

    for (const system of thoughtSystems) {
      expect(system.title.length, system.id).toBeGreaterThan(3);
      expect(system.shortTitle.length, system.id).toBeGreaterThan(2);
      expect(["published", "upcoming"], system.id).toContain(system.status);
      expect(system.portrait.src, system.id).toMatch(
        /^\/images\/thought\/portrait-.+\.jpg$/,
      );
      expect(system.portrait.alt.length, system.id).toBeGreaterThan(5);
      expect(system.portrait.caption.length, system.id).toBeGreaterThan(5);
      expect(system.portrait.credit.length, system.id).toBeGreaterThan(10);
      expect(
        [
          "Public domain",
          "Public domain (U.S. Government work)",
          "CC BY 4.0",
        ],
        system.id,
      ).toContain(system.portrait.license);
      expect(system.portrait.licenseUrl, system.id).toMatch(
        /^https:\/\/creativecommons\.org\//,
      );
      expect(system.portrait.sourceUrl, system.id).toMatch(
        /^https:\/\/commons\.wikimedia\.org\//,
      );
      expect(system.portrait.position, system.id).toMatch(/^\d+% \d+%$/);
    }

    const portraitSources = thoughtSystems.map(
      (system) => system.portrait.src,
    );
    expect(new Set(portraitSources).size).toBe(portraitSources.length);
  });

  it("思想图谱节点与关系可解析", () => {
    expect(conceptNodes).toHaveLength(12);
    expect(conceptRelations).toHaveLength(16);
    expect(new Set(conceptNodes.map((node) => node.id)).size).toBe(
      conceptNodes.length,
    );
    for (const relation of conceptRelations) {
      expect(nodeIds.has(relation.from), relation.id).toBe(true);
      expect(nodeIds.has(relation.to), relation.id).toBe(true);
      expectSources(relation.sourceIds, relation.id);
      for (const id of relation.classicIds) {
        expect(classicIds.has(id), `${relation.id} -> ${id}`).toBe(true);
      }
      for (const id of relation.caseIds) {
        expect(caseIds.has(id), `${relation.id} -> ${id}`).toBe(true);
      }
      expect(relation.explanation.length, relation.id).toBeGreaterThan(30);
    }
    for (const node of conceptNodes) {
      expectSources(node.sourceIds, node.id);
      for (const id of node.classicIds) {
        expect(classicIds.has(id), `${node.id} -> ${id}`).toBe(true);
      }
      for (const id of node.caseIds) {
        expect(caseIds.has(id), `${node.id} -> ${id}`).toBe(true);
      }
    }
  });

  it("四篇经典精读结构完整", () => {
    expect(classicStudies).toHaveLength(4);
    for (const classic of classicStudies) {
      expect(getThoughtSource(classic.archive.sourceId), classic.id).toBeTruthy();
      expect(classic.background.length).toBeGreaterThanOrEqual(2);
      expect(classic.propositions.length).toBeGreaterThanOrEqual(4);
      expect(classic.quotes.length).toBeGreaterThanOrEqual(4);
      expect(classic.interpretation.length).toBeGreaterThanOrEqual(3);
      expect(classic.argument).toHaveLength(5);
      expect(classic.evidence).toHaveLength(6);
      expect(classic.notes.discoveries.length).toBeGreaterThan(0);
      expect(classic.notes.connections.length).toBeGreaterThan(0);
      expect(classic.notes.boundaries.length).toBeGreaterThan(0);
      expect(classic.notes.questions.length).toBeGreaterThan(0);
      for (const quote of classic.quotes) {
        expectSources([quote.sourceId], `${classic.id} quote`);
        expect(quote.text.length, classic.id).toBeGreaterThan(5);
      }
      expectSources(classic.evidence.flatMap((stage) => stage.sourceIds), classic.id);
    }
  });

  it("三条思想演化线节点可解析", () => {
    expect(evolutionTracks).toHaveLength(3);
    for (const track of evolutionTracks) {
      expect(track.nodes.length, track.id).toBeGreaterThanOrEqual(5);
      expect(track.evidence).toHaveLength(6);
      expectSources(
        track.evidence.flatMap((stage) => stage.sourceIds),
        track.id,
      );
      for (const node of track.nodes) {
        if (node.quote) {
          expectSources([node.quote.sourceId], node.id);
        }
        for (const id of node.classicIds) {
          expect(classicIds.has(id), `${node.id} -> ${id}`).toBe(true);
        }
        expect(node.problem.length, node.id).toBeGreaterThan(10);
        expect(node.change.length, node.id).toBeGreaterThan(5);
      }
    }
  });

  it("四个决策复盘按统一框架展开", () => {
    expect(caseStudies).toHaveLength(4);
    const requiredStages = [
      "problem",
      "context",
      "constraints",
      "choices",
      "implementation",
      "outcome",
      "reflection",
    ];
    for (const study of caseStudies) {
      expect(study.stages.map((stage) => stage.id)).toEqual(requiredStages);
      expect(study.timeline.length, study.id).toBeGreaterThan(0);
      expect(study.evidence).toHaveLength(6);
      expect(study.notes.discoveries.length).toBeGreaterThan(0);
      expect(study.notes.connections.length).toBeGreaterThan(0);
      expect(study.notes.boundaries.length).toBeGreaterThan(0);
      expect(study.notes.questions.length).toBeGreaterThan(0);
      for (const stage of study.stages) {
        expectSources(stage.sourceIds, `${study.id}/${stage.id}`);
      }
      for (const item of study.data) {
        expectSources([item.sourceId], `${study.id} data`);
      }
      for (const id of study.classicIds) {
        expect(classicIds.has(id), `${study.id} -> ${id}`).toBe(true);
      }
      for (const id of study.relatedNodeIds) {
        expect(nodeIds.has(id), `${study.id} -> ${id}`).toBe(true);
      }
    }
  });

  it("五个问题研究结构完整", () => {
    expect(problemStudies).toHaveLength(5);
    for (const problem of problemStudies) {
      expect(problem.causes.length).toBeGreaterThanOrEqual(3);
      expect(problem.methods.length).toBeGreaterThanOrEqual(3);
      expect(problem.framework.length).toBeGreaterThanOrEqual(4);
      expect(problem.evidence).toHaveLength(6);
      expect(problem.notes.questions.length).toBeGreaterThan(0);
      for (const method of problem.methods) {
        expectSources(method.sourceIds, `${problem.id}/${method.title}`);
      }
      for (const id of problem.classicIds) {
        expect(classicIds.has(id), `${problem.id} -> ${id}`).toBe(true);
      }
      for (const id of problem.caseIds) {
        expect(caseIds.has(id), `${problem.id} -> ${id}`).toBe(true);
      }
    }
  });

  it("三组跨时代对照结构完整", () => {
    expect(comparisonStudies).toHaveLength(3);
    for (const study of comparisonStudies) {
      expectSources([study.historical.sourceId], `${study.id} historical`);
      expectSources([study.contemporary.sourceId], `${study.id} contemporary`);
      expect(study.differences.length).toBeGreaterThanOrEqual(3);
      expect(study.evidence).toHaveLength(6);
      expect(study.notes.questions.length).toBeGreaterThan(0);
      for (const quote of [
        ...study.historical.quotes,
        ...study.contemporary.quotes,
      ]) {
        expectSources([quote.sourceId], `${study.id} quote`);
      }
      for (const id of study.relatedNodeIds) {
        expect(nodeIds.has(id), `${study.id} -> ${id}`).toBe(true);
      }
    }
  });

  it("不包含占位或虚构标记", () => {
    const serialized = JSON.stringify({
      thoughtSection,
      thoughtSystems,
      thoughtTopic,
      thoughtSources,
      conceptNodes,
      conceptRelations,
      classicStudies,
      evolutionTracks,
      caseStudies,
      problemStudies,
      comparisonStudies,
    });
    for (const token of ["TODO", "Lorem ipsum", "待填充", "示例内容", "虚构内容"]) {
      expect(serialized).not.toContain(token);
    }
  });
});
