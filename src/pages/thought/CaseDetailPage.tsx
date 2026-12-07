import { Link, useParams } from "react-router-dom";
import PageTitle from "../../components/PageTitle";
import SectionHeading from "../../components/SectionHeading";
import { ArrowIcon } from "../../components/Icons";
import EvidenceChain from "../../components/thought/EvidenceChain";
import ResearcherNotes from "../../components/thought/ResearcherNotes";
import { SourceList } from "../../components/thought/SourceRefs";
import {
  caseStudies,
  getCase,
  getClassic,
  getConceptNode,
} from "../../lib/thoughtContent";
import type { CaseStudy } from "../../lib/thoughtTypes";

function CaseArticle({ study }: { study: CaseStudy }) {
  const relatedClassics = study.classicIds
    .map((id) => getClassic(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const relatedNodes = study.relatedNodeIds
    .map((id) => getConceptNode(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const allSourceIds = Array.from(
    new Set([
      ...study.stages.flatMap((stage) => stage.sourceIds),
      ...study.evidence.flatMap((stage) => stage.sourceIds),
      ...study.timeline
        .map((item) => item.sourceId)
        .filter((id): id is string => Boolean(id)),
      ...study.data.map((item) => item.sourceId),
    ]),
  );

  return (
    <>
      <header className="thought-article-head">
        <span className="thought-label">决策复盘 / CASE STUDY</span>
        <h1>{study.title}</h1>
        <p className="thought-article-subtitle">{study.subtitle}</p>
        <p className="thought-article-lead">{study.lead}</p>
        <div className="thought-article-meta">
          <span>{study.period}</span>
          <span>{study.stages.length} 个分析环节</span>
          <span>{study.timeline.length} 个时间节点</span>
          <span
            className={
              study.status === "complete"
                ? "thought-status is-complete"
                : "thought-status"
            }
          >
            {study.status === "complete" ? "已完稿" : "研究中"}
          </span>
        </div>
      </header>

      <div className="thought-case-layout">
        <aside className="thought-case-rail">
          <span className="thought-label">案例导航</span>
          <nav aria-label="案例环节">
            {study.stages.map((stage, index) => (
              <a key={stage.id} href={`#case-${stage.id}`}>
                <em>{String(index + 1).padStart(2, "0")}</em>
                {stage.title}
              </a>
            ))}
          </nav>
          <div className="thought-rail-card is-muted">
            <span className="thought-label">阅读提示</span>
            <p>
              案例框架是读政的研究工具，不是历史行动者的决策步骤。
              公开资料没有记载的细节，本页不作补写。
            </p>
          </div>
        </aside>

        <article className="thought-case-body">
          {study.stages.map((stage, index) => (
            <section
              key={stage.id}
              id={`case-${stage.id}`}
              className="thought-case-stage"
            >
              <div className="thought-case-stage-head">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h2>{stage.title}</h2>
              </div>
              <p>{stage.body}</p>
              <SourceList sourceIds={stage.sourceIds} label="依据" />
            </section>
          ))}

          <section className="thought-case-section">
            <SectionHeading kicker="TIMELINE" title="时间线" />
            <ol className="thought-case-timeline">
              {study.timeline.map((item) => (
                <li key={`${item.date}-${item.title}`}>
                  <span>{item.date}</span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {study.data.length > 0 && (
            <section className="thought-case-section">
              <SectionHeading
                kicker="DATA"
                title="关键数据"
                description="数据仅用于说明公开资料记载的事实，不作为因果证明。"
              />
              <div className="thought-data-table">
                {study.data.map((item) => (
                  <div key={item.label}>
                    <span>{item.label}</span>
                    <strong>{item.value}</strong>
                    {item.note && <em>{item.note}</em>}
                    <a
                      href="#case-sources"
                      className="thought-data-source"
                      aria-label={`查看数据来源：${item.label}`}
                    >
                      来源
                    </a>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="thought-case-section">
            <SectionHeading kicker="LESSONS" title="研究启示" />
            <ul className="thought-insight-list">
              {study.lessons.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="thought-case-section">
            <SectionHeading kicker="BOUNDARIES" title="适用边界" />
            <ul className="thought-boundary-list">
              {study.boundaries.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="thought-case-section">
            <EvidenceChain stages={study.evidence} />
          </section>

          <section className="thought-case-section">
            <ResearcherNotes notes={study.notes} />
          </section>

          <section className="thought-case-section" id="case-sources">
            <SourceList sourceIds={allSourceIds} label="本案例引用与依据" />
          </section>
        </article>

        <aside className="thought-case-side">
          <div className="thought-rail-card">
            <span className="thought-label">关联经典</span>
            <div className="thought-rail-links">
              {relatedClassics.map((classic) => (
                <Link
                  key={classic.id}
                  to={`/thought/classics/${classic.id}`}
                  className="thought-rail-link"
                >
                  {classic.title}
                </Link>
              ))}
            </div>
          </div>
          <div className="thought-rail-card">
            <span className="thought-label">关联概念</span>
            <div className="thought-rail-links">
              {relatedNodes.map((node) => (
                <Link key={node.id} to="/thought/map" className="thought-rail-link">
                  {node.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="thought-rail-card is-muted">
            <span className="thought-label">继续阅读</span>
            <div className="thought-rail-links">
              {caseStudies
                .filter((item) => item.id !== study.id)
                .slice(0, 3)
                .map((item) => (
                  <Link
                    key={item.id}
                    to={`/thought/cases/${item.id}`}
                    className="thought-rail-link"
                  >
                    {item.title}
                  </Link>
                ))}
            </div>
          </div>
        </aside>
      </div>

      <div className="thought-article-sources">
        <Link to="/thought/cases" className="text-link">
          返回全部决策复盘 <ArrowIcon size={14} />
        </Link>
      </div>
    </>
  );
}

export default function CaseDetailPage() {
  const { caseId = "" } = useParams();
  const study = getCase(caseId);

  if (!study) {
    return (
      <section className="status-page">
        <div className="container narrow">
          <h1>未找到该决策复盘</h1>
          <p>该案例可能尚未建立，或链接地址有误。</p>
          <Link to="/thought/cases" className="button button-primary">
            返回决策复盘
          </Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <PageTitle title={`${study.title}｜决策复盘`} />
      <section className="page-section thought-case-detail">
        <div className="container">
          <CaseArticle study={study} />
        </div>
      </section>
    </>
  );
}
