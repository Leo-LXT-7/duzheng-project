import { useState } from "react";
import { Link } from "react-router-dom";
import PageTitle from "../components/PageTitle";
import SectionHeading from "../components/SectionHeading";
import InlineSources from "../components/InlineSources";
import { ArrowIcon, BookIcon } from "../components/Icons";
import { useTopicContext } from "../hooks/useTopicContext";
import {
  coverageLabels,
  estimateReadingMinutes,
  getAllParagraphs,
  getChapter,
} from "../lib/content";
import { formatDisplayDate } from "../lib/citation";
import { getReadingPosition } from "../lib/storage";
import type { Concept } from "../lib/types";

function ConceptItem({ concept }: { concept: Concept }) {
  const [open, setOpen] = useState(false);
  return (
    <details
      className="concept-item"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>
        <span>{concept.term}</span>
        <span className="concept-toggle" aria-hidden="true">
          {open ? "收起" : "展开"}
        </span>
      </summary>
      <div className="concept-body">
        <p>{concept.definition}</p>
        {concept.note && <em>{concept.note}</em>}
      </div>
    </details>
  );
}

export default function TopicOverviewPage() {
  const bundle = useTopicContext();
  const { topic, overview, document, sources, interpretations } = bundle;
  const lastPosition = getReadingPosition(topic.id);
  const lastChapter = lastPosition
    ? getChapter(document, lastPosition.chapterId)
    : null;
  const totalText = getAllParagraphs(document)
    .map((paragraph) => paragraph.text)
    .join("");
  const readingMinutes = estimateReadingMinutes(totalText);

  return (
    <>
      <PageTitle
        title={`${topic.shortTitle} · 概览`}
        description={topic.description}
      />
      <section className="page-section overview-page">
        <div className="container overview-layout">
          <article className="overview-main">
            <p className="lead-paragraph">{overview.lead}</p>

            <div className="fact-grid">
              {overview.facts.map((fact) => (
                <div className="fact-card" key={fact.label}>
                  <span className="fact-label">{fact.label}</span>
                  <strong>{fact.value}</strong>
                  {fact.note && <em>{fact.note}</em>}
                </div>
              ))}
            </div>

            <section className="content-block" id="background">
              <SectionHeading
                kicker="01 / BACKGROUND"
                title="出台背景"
                description="把文件放回时间、问题与理论脉络中理解。"
              />
              <div className="stack-list">
                {overview.background.map((item, index) => (
                  <article className="research-note" key={item.title}>
                    <span className="note-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.body}</p>
                      <InlineSources
                        sourceIds={item.sourceIds}
                        sources={sources}
                      />
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="content-block" id="core">
              <SectionHeading
                kicker="02 / CORE IDEAS"
                title="核心思想"
                description="抓住文件的主线，而不是平均用力地复述全文。"
              />
              <div className="idea-grid">
                {overview.coreIdeas.map((item, index) => (
                  <article className="idea-card" key={item.title}>
                    <span className="idea-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                    <InlineSources
                      sourceIds={item.sourceIds}
                      sources={sources}
                    />
                  </article>
                ))}
              </div>
            </section>

            <section className="content-block" id="topics">
              <SectionHeading
                kicker="03 / AGENDA"
                title="主要议题"
                description="先看文件回答了哪些问题，再看每个部分如何展开。"
              />
              <div className="agenda-grid">
                {overview.mainTopics.map((item, index) => (
                  <article className="agenda-item" key={item.title}>
                    <span className="agenda-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.body}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="content-block" id="structure">
              <SectionHeading
                kicker="04 / STRUCTURE"
                title="文件总体结构"
                description={`${document.structureNote} 全文约需 ${readingMinutes} 分钟。`}
              />
              <div className="structure-blocks">
                {document.blocks.map((block) => (
                  <div className="structure-block" key={block.id}>
                    <div className="structure-block-head">
                      <span>{block.label}</span>
                      <p>{block.description}</p>
                    </div>
                    <div className="chapter-summary-list">
                      {block.chapterIds.map((chapterId) => {
                        const chapter = getChapter(document, chapterId);
                        if (!chapter) return null;
                        const summary = overview.chapterSummaries.find(
                          (item) => item.chapterId === chapterId,
                        );
                        const coverage = coverageLabels[chapter.coverage];
                        return (
                          <Link
                            key={chapter.id}
                            to={`/topics/${topic.id}/reading/${chapter.id}`}
                            className="chapter-summary-row"
                          >
                            <span className="chapter-number">
                              {chapter.number
                                ? `${chapter.number}、`
                                : "—"}
                            </span>
                            <span className="chapter-summary-body">
                              <strong>{chapter.title}</strong>
                              <em>{summary?.body ?? chapter.summary}</em>
                              {summary && (
                                <span className="keyword-row">
                                  {summary.keywords.map((keyword) => (
                                    <span key={keyword}>{keyword}</span>
                                  ))}
                                </span>
                              )}
                            </span>
                            <span
                              className={`coverage-badge is-${coverage.tone}`}
                            >
                              {coverage.label}
                            </span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="content-block" id="chapters">
              <SectionHeading
                kicker="05 / LOGIC"
                title="重点部署及其逻辑关系"
                description="读政梳理的阅读路径，不是文件原文的章节顺序复述。"
              />
              <ol className="logic-chain">
                {overview.logicChain.map((item) => (
                  <li key={item.step}>
                    <span className="logic-step">{item.step}</span>
                    <div>
                      <h3>{item.title}</h3>
                      <p>{item.body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            <section className="content-block" id="concepts">
              <SectionHeading
                kicker="06 / CONCEPTS"
                title="核心概念解释"
                description="阅读文件前值得先掌握的术语。展开查看释义与提示。"
              />
              <div className="concept-list">
                {overview.concepts.map((concept) => (
                  <ConceptItem key={concept.term} concept={concept} />
                ))}
              </div>
            </section>

            <div className="coverage-note">
              <strong>内容覆盖说明</strong>
              <p>{overview.coverageNote}</p>
              <p>
                已收录 {document.chapters.length} 个阅读单元、{interpretations.length}{" "}
                篇重点解读、{sources.length} 份资料。最近更新：
                {formatDisplayDate(overview.updatedAt)}。
              </p>
            </div>
          </article>

          <aside className="overview-rail">
            <div className="rail-card">
              <h2>本页目录</h2>
              <nav className="rail-toc" aria-label="概览目录">
                <a href="#background">01 出台背景</a>
                <a href="#core">02 核心思想</a>
                <a href="#topics">03 主要议题</a>
                <a href="#structure">04 文件结构</a>
                <a href="#chapters">05 部署逻辑</a>
                <a href="#concepts">06 核心概念</a>
              </nav>
            </div>

            {lastChapter && (
              <div className="rail-card rail-card-accent">
                <h2>继续阅读</h2>
                <p className="rail-last">
                  上次读到：
                  <strong>{lastChapter.title}</strong>
                </p>
                <Link
                  to={`/topics/${topic.id}/reading/${lastChapter.id}${
                    lastPosition?.sectionId
                      ? `#${lastPosition.sectionId}`
                      : ""
                  }`}
                  className="text-link"
                >
                  回到阅读位置 <ArrowIcon size={14} />
                </Link>
              </div>
            )}

            <div className="rail-card">
              <h2>快速进入</h2>
              <nav className="rail-links">
                <Link to={`/topics/${topic.id}/reading`}>
                  <BookIcon size={15} /> 原文与深度解读
                </Link>
                <Link to={`/topics/${topic.id}/perspectives`}>
                  <BookIcon size={15} /> 多视角对照
                </Link>
                <Link to={`/topics/${topic.id}/insights`}>
                  <BookIcon size={15} /> 政策洞察
                </Link>
                <Link to={`/topics/${topic.id}/sources`}>
                  <BookIcon size={15} /> 专题资料库
                </Link>
              </nav>
            </div>

            <div className="rail-card rail-card-muted">
              <h2>阅读提示</h2>
              <p>
                原文以衬线字体呈现，解读以无衬线字体呈现。每篇解读都在原文之后，
                可复制并附带出处。
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
