import { Link, useParams } from "react-router-dom";
import PageTitle from "../../components/PageTitle";
import SectionHeading from "../../components/SectionHeading";
import { ArrowIcon } from "../../components/Icons";
import EvidenceChain from "../../components/thought/EvidenceChain";
import ResearcherNotes from "../../components/thought/ResearcherNotes";
import { SourceList } from "../../components/thought/SourceRefs";
import {
  getCase,
  getClassic,
  getProblem,
} from "../../lib/thoughtContent";
import type { ProblemStudy } from "../../lib/thoughtTypes";

function ProblemArticle({ problem }: { problem: ProblemStudy }) {
  const classics = problem.classicIds
    .map((id) => getClassic(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const cases = problem.caseIds
    .map((id) => getCase(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const allSourceIds = Array.from(
    new Set([
      ...problem.methods.flatMap((method) => method.sourceIds),
      ...problem.evidence.flatMap((stage) => stage.sourceIds),
    ]),
  );

  return (
    <>
      <header className="thought-article-head">
        <span className="thought-label">问题研究室 / PROBLEM LAB</span>
        <h1>{problem.question}</h1>
        <p className="thought-article-lead">{problem.lead}</p>
        <div className="thought-article-meta">
          <span>{problem.causes.length} 个原因维度</span>
          <span>{problem.methods.length} 条思想方法</span>
          <span>{problem.framework.length} 步分析框架</span>
        </div>
      </header>

      <div className="thought-problem-layout">
        <article className="thought-problem-body">
          <section className="thought-problem-section">
            <SectionHeading kicker="01 / DEFINITION" title="问题定义" />
            <div className="thought-definition-block">
              <p>{problem.definition}</p>
            </div>
          </section>

          <section className="thought-problem-section">
            <SectionHeading
              kicker="02 / CAUSES"
              title="问题从哪里来"
              description="把问题拆成可分析的维度，而不是归因于单一因素。"
            />
            <div className="thought-cause-grid">
              {problem.causes.map((cause, index) => (
                <article key={cause.title}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <h3>{cause.title}</h3>
                  <p>{cause.body}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="thought-problem-section">
            <SectionHeading
              kicker="03 / METHODS"
              title="相关思想方法"
              description="每条方法都回到原文或权威研究，不把读政的概括写成邓小平原话。"
            />
            <div className="thought-method-list">
              {problem.methods.map((method) => (
                <article key={method.title}>
                  <h3>{method.title}</h3>
                  <p>{method.body}</p>
                  <SourceList sourceIds={method.sourceIds} label="依据" />
                </article>
              ))}
            </div>
          </section>

          <section className="thought-problem-section">
            <SectionHeading
              kicker="04 / CLASSICS & CASES"
              title="相关经典与历史案例"
            />
            <div className="thought-related-columns">
              <div>
                <h3>经典精读</h3>
                {classics.map((classic) => (
                  <Link
                    key={classic.id}
                    to={`/thought/classics/${classic.id}`}
                    className="thought-related-card"
                  >
                    <strong>{classic.title}</strong>
                    <em>{classic.archive.dateLabel}</em>
                    <ArrowIcon size={13} />
                  </Link>
                ))}
                {classics.length === 0 && <p className="muted-text">暂无关联精读。</p>}
              </div>
              <div>
                <h3>历史案例</h3>
                {cases.map((study) => (
                  <Link
                    key={study.id}
                    to={`/thought/cases/${study.id}`}
                    className="thought-related-card"
                  >
                    <strong>{study.title}</strong>
                    <em>{study.period}</em>
                    <ArrowIcon size={13} />
                  </Link>
                ))}
                {cases.length === 0 && <p className="muted-text">暂无关联案例。</p>}
              </div>
            </div>
          </section>

          <section className="thought-problem-section">
            <SectionHeading
              kicker="05 / COMPARISON"
              title="历史经验与现代组织的异同"
              description="类比可以帮助理解，但不能抹平条件差异。"
            />
            <div className="thought-comparison-table">
              <div className="thought-comparison-head">
                <span>维度</span>
                <span>历史经验</span>
                <span>现代组织</span>
                <span>差异提示</span>
              </div>
              {problem.comparison.map((item) => (
                <div className="thought-comparison-row" key={item.dimension}>
                  <strong>{item.dimension}</strong>
                  <p>{item.historical}</p>
                  <p>{item.modern}</p>
                  <p>{item.difference}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="thought-problem-section">
            <SectionHeading
              kicker="06 / PERSPECTIVES"
              title="不同分析视角"
              description="同一问题，从不同视角看会得到不同判断。"
            />
            <div className="thought-perspective-grid">
              {problem.perspectives.map((perspective) => (
                <article key={perspective.title}>
                  <h3>{perspective.title}</h3>
                  <p>{perspective.body}</p>
                </article>
              ))}
            </div>
          </section>

          <section className="thought-problem-section">
            <SectionHeading
              kicker="07 / FRAMEWORK"
              title="可参考的分析框架"
              description="框架不是答案，而是帮助你把问题拆开、把证据放回位置。"
            />
            <ol className="thought-framework">
              {problem.framework.map((step) => (
                <li key={step.step}>
                  <span>{step.step}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="thought-problem-section">
            <SectionHeading kicker="08 / BOUNDARIES" title="适用条件与局限" />
            <ul className="thought-boundary-list">
              {problem.boundaries.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="thought-problem-section">
            <SectionHeading
              kicker="09 / FURTHER QUESTIONS"
              title="值得继续研究的问题"
            />
            <ul className="thought-question-list">
              {problem.furtherQuestions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="thought-problem-section">
            <EvidenceChain stages={problem.evidence} />
          </section>

          <section className="thought-problem-section">
            <ResearcherNotes notes={problem.notes} />
          </section>

          <section className="thought-problem-section">
            <SourceList sourceIds={allSourceIds} label="本篇引用与依据" />
          </section>
        </article>
      </div>
    </>
  );
}

export default function ProblemDetailPage() {
  const { problemId = "" } = useParams();
  const problem = getProblem(problemId);

  if (!problem) {
    return (
      <section className="status-page">
        <div className="container narrow">
          <h1>未找到该问题研究</h1>
          <p>该问题可能尚未建立，或链接地址有误。</p>
          <Link to="/thought/problems" className="button button-primary">
            返回问题研究室
          </Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <PageTitle title={`${problem.question}｜问题研究室`} />
      <section className="page-section thought-problem-detail">
        <div className="container">
          <ProblemArticle problem={problem} />
        </div>
      </section>
    </>
  );
}
