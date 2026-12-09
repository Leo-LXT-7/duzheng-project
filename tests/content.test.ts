import { describe, expect, it } from "vitest";
import {
  getAllChapters,
  getAllParagraphs,
  getAllSources,
  getAllTopics,
  getPublishedTopics,
  getSource,
  getTopicBundle,
} from "../src/lib/content";
import { formatDisplayDate, formatSourceCitation } from "../src/lib/citation";
import { searchContent } from "../src/lib/search";
import type {
  ChangeInsight,
  OpportunityInsight,
  SoeInsight,
  WritingInsight,
} from "../src/lib/types";

const bundle = getTopicBundle("fifth-plenum-2026");

describe("内容基础完整性", () => {
  it("专题与资料标识唯一", () => {
    const topicIds = getAllTopics().map((topic) => topic.id);
    expect(new Set(topicIds).size).toBe(topicIds.length);

    const sourceIds = getAllSources().map((source) => source.id);
    expect(new Set(sourceIds).size).toBe(sourceIds.length);
  });

  it("关键资料使用权威链接并记录最近检查日期", () => {
    const decision = getSource("src-decision-2026");
    const cai = getSource("src-cai-2026");

    expect(decision).toBeTruthy();
    expect(decision!.url).toContain("news.cn");
    expect(decision!.archiveUrl).toContain("gov.cn");
    expect(decision!.lastCheckedAt).toBe("2026-12-09");

    expect(cai).toBeTruthy();
    expect(cai!.url).toContain("gov.cn");
    expect(cai!.archiveUrl).toContain("nmg.gov.cn");
    expect(cai!.lastCheckedAt).toBe("2026-12-09");
  });

  it("首发专题已发布且内容完整", () => {
    expect(bundle).not.toBeNull();
    expect(getPublishedTopics().length).toBeGreaterThanOrEqual(1);
    expect(bundle!.topic.id).toBe("fifth-plenum-2026");
    expect(bundle!.document.title).toBe(
      "中共中央关于持之以恒推进全面从严治党若干重大问题的决定",
    );
    expect(bundle!.document.adoptedAt).toBe("2026-10-29");
    expect(bundle!.document.publishedAt).toBe("2026-11-01");
  });

  it("全文与阅读单元数量正确", () => {
    expect(bundle!.document.chapters.length).toBe(11);
    expect(getAllChapters(bundle!.document).length).toBe(11);
    expect(getAllParagraphs(bundle!.document).length).toBe(69);
  });

  it("所有段落 ID 唯一、正文非空", () => {
    const paragraphs = getAllParagraphs(bundle!.document);
    const ids = paragraphs.map((paragraph) => paragraph.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const paragraph of paragraphs) {
      expect(paragraph.text.trim().length).toBeGreaterThan(10);
    }
  });

  it("原文段落不含 HTML 提取残留的半角标点", () => {
    for (const paragraph of getAllParagraphs(bundle!.document)) {
      expect(paragraph.text).not.toMatch(/[();:]/);
    }
  });

  it("章节与解读引用关系可解析", () => {
    for (const interpretation of bundle!.interpretations) {
      const chapter = bundle!.document.chapters.find(
        (item) => item.id === interpretation.chapterId,
      );
      expect(chapter, interpretation.id).toBeTruthy();

      for (const paragraphId of interpretation.originalParagraphIds) {
        const paragraph = getAllParagraphs(bundle!.document).find(
          (item) => item.id === paragraphId,
        );
        expect(paragraph, `${interpretation.id} -> ${paragraphId}`).toBeTruthy();
      }

      const anchor = getAllParagraphs(bundle!.document).find(
        (item) => item.id === interpretation.anchorParagraphId,
      );
      expect(anchor, interpretation.id).toBeTruthy();

      for (const sourceId of interpretation.sourceIds) {
        expect(getSource(sourceId), sourceId).toBeTruthy();
      }
    }
  });
});

describe("内容字段完整性", () => {
  it("每篇解读具备六类研究内容", () => {
    expect(bundle!.interpretations.length).toBeGreaterThanOrEqual(15);
    for (const interpretation of bundle!.interpretations) {
      expect(interpretation.plain.length, interpretation.id).toBeGreaterThan(50);
      expect(interpretation.logic.length, interpretation.id).toBeGreaterThan(50);
      expect(interpretation.context.length, interpretation.id).toBeGreaterThan(
        30,
      );
      expect(interpretation.evidence.length, interpretation.id).toBeGreaterThan(
        20,
      );
      expect(interpretation.dimensions.length, interpretation.id).toBeGreaterThan(
        0,
      );
    }
  });

  it("三篇中央领导署名文章均为 P0 且具备八项分析", () => {
    expect(bundle!.perspectives.length).toBe(3);
    for (const perspective of bundle!.perspectives) {
      expect(perspective.priority).toBe("P0");
      expect(perspective.angle.length).toBeGreaterThan(40);
      expect(perspective.coreViews.length).toBeGreaterThanOrEqual(3);
      expect(perspective.structure.length).toBeGreaterThanOrEqual(3);
      expect(perspective.documentLinks.length).toBeGreaterThanOrEqual(2);
      expect(perspective.increments.length).toBeGreaterThanOrEqual(3);
      expect(perspective.writingNotes.length).toBeGreaterThanOrEqual(3);
      expect(getSource(perspective.sourceId)).toBeTruthy();
      for (const update of perspective.updates ?? []) {
        expect(getSource(update.sourceId), `${perspective.id} -> ${update.sourceId}`).toBeTruthy();
      }
    }
  });

  it("政策洞察覆盖四个子模块", () => {
    const categories = bundle!.insights.map((insight) => insight.category);
    expect(categories.filter((item) => item === "change").length).toBeGreaterThanOrEqual(5);
    expect(categories.filter((item) => item === "opportunity").length).toBeGreaterThanOrEqual(4);
    expect(categories.filter((item) => item === "soe").length).toBeGreaterThanOrEqual(5);
    expect(categories.filter((item) => item === "writing").length).toBeGreaterThanOrEqual(4);

    for (const insight of bundle!.insights) {
      for (const sourceId of insight.sourceIds) {
        expect(getSource(sourceId), `${insight.id} -> ${sourceId}`).toBeTruthy();
      }
      if (insight.category === "change") {
        const change = insight as ChangeInsight;
        expect(change.verifiableChange.length).toBeGreaterThan(20);
        expect(change.caveat.length).toBeGreaterThan(20);
      }
      if (insight.category === "opportunity") {
        const opportunity = insight as OpportunityInsight;
        expect(opportunity.constraints.length).toBeGreaterThan(20);
      }
      if (insight.category === "soe") {
        const soe = insight as SoeInsight;
        expect(soe.actions.length).toBeGreaterThanOrEqual(3);
        expect(soe.caveat.length).toBeGreaterThan(20);
      }
      if (insight.category === "writing") {
        const writing = insight as WritingInsight;
        expect(writing.framework.length).toBeGreaterThanOrEqual(3);
        expect(writing.outline.length).toBeGreaterThanOrEqual(3);
        for (const excerpt of writing.originalExcerpts) {
          const paragraph = getAllParagraphs(bundle!.document).find(
            (item) => item.id === excerpt.paragraphId,
          );
          expect(paragraph, excerpt.paragraphId).toBeTruthy();
        }
      }
    }
  });

  it("资料元数据完整且附有原始链接", () => {
    for (const source of bundle!.sources) {
      expect(source.title.length).toBeGreaterThan(3);
      expect(source.institution.length).toBeGreaterThan(1);
      expect(source.publishDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(source.url).toMatch(/^https:\/\//);
      expect(source.verification).toBe("verified");
    }
  });

  it("不包含占位或虚构标记", () => {
    const serialized = JSON.stringify(bundle);
    for (const token of ["TODO", "Lorem ipsum", "待填充", "示例文件", "虚构内容"]) {
      expect(serialized).not.toContain(token);
    }
  });
});

describe("搜索与引用", () => {
  it("可以搜到核心概念与国企关联内容", () => {
    expect(searchContent("习近平党建思想").length).toBeGreaterThan(0);
    expect(searchContent("一把手").length).toBeGreaterThan(0);
    expect(searchContent("国有企业").length).toBeGreaterThan(0);
    expect(searchContent("三不腐").length).toBeGreaterThan(0);
    expect(searchContent("政绩观").length).toBeGreaterThan(0);
  });

  it("空查询与无结果查询返回空数组", () => {
    expect(searchContent("")).toEqual([]);
    expect(searchContent("   ")).toEqual([]);
    expect(searchContent("这是一个不存在的检索词xyz")).toEqual([]);
  });

  it("引用格式包含来源与日期", () => {
    const source = bundle!.sources[0];
    const citation = formatSourceCitation(source);
    expect(citation).toContain(source.url);
    expect(citation).toContain(formatDisplayDate(source.publishDate));
  });
});
