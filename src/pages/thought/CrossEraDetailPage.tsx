import { Link, useParams } from "react-router-dom";
import PageTitle from "../../components/PageTitle";
import SectionHeading from "../../components/SectionHeading";
import { ArrowIcon } from "../../components/Icons";
import EvidenceChain from "../../components/thought/EvidenceChain";
import ResearcherNotes from "../../components/thought/ResearcherNotes";
import QuoteBlock from "../../components/thought/QuoteBlock";
import { SourceList } from "../../components/thought/SourceRefs";
import {
  comparisonStudies,
  getComparison,
  getConceptNode,
} from "../../lib/thoughtContent";
import type { ComparisonStudy } from "../../lib/thoughtTypes";

function ComparisonArticle({ study }: { study: ComparisonStudy }) {
  const relatedNodes = study.relatedNodeIds
    .map((id) => getConceptNode(id))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const allSourceIds = Array.from(
    new Set([
      study.historical.sourceId,
      study.contemporary.sourceId,
      ...study.historical.quotes.map((quote) => quote.sourceId),
      ...study.contemporary.quotes.map((quote) => quote.sourceId),
      ...study.evidence.flatMap((stage) => stage.sourceIds),
    ]),
  );

  return (
    <>
      <header className="thought-article-head">
        <span className="thought-label">跨时代研究 / CROSS-ERA</span>
        <h1>{study.title}</h1>
        <p className="thought-article-subtitle">{study.subtitle}</p>
        <div className="thought-article-meta">
          <span>主题：{study.theme}</span>
          <span>{study.continuities.length} 条延续</span>
          <span>{study.differences.length} 个差异</span>
        </div>
      </header>

      <div className="thought-cross-layout">
        <article className="thought-cross-body">
          <section className="thought-cross-section">
            <SectionHeading
              kicker="01 / TWO TEXTS"
              title="两份文本，一张桌子"
              description="左侧为历史文本，右侧为当代正式文件。引文保持原文，比较部分为读政分析。"
            />
            <div className="thought-cross-columns">
              <div className="thought-cross-side is-historical">
                <span className="thought-cross-side-label">
                  {study.historical.label}
                </span>
                <h3>{study.historical.title}</h3>
                <em>{study.historical.date}</em>
                <ul>
                  {study.historical.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                {study.historical.quotes.map((quote) => (
                  <QuoteBlock
                    key={`${quote.text}-${quote.locator ?? ""}`}
                    quote={quote}
                  />
                ))}
                <SourceList
                  sourceIds={[study.historical.sourceId]}
                  label="历史文本来源"
                />
              </div>
              <div className="thought-cross-side is-contemporary">
                <span className="thought-cross-side-label">
                  {study.contemporary.label}
                </span>
                <h3>{study.contemporary.title}</h3>
                <em>{study.contemporary.date}</em>
                <ul>
                  {study.contemporary.points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                {study.contemporary.quotes.map((quote) => (
                  <QuoteBlock
                    key={`${quote.text}-${quote.locator ?? ""}`}
                    quote={quote}
                  />
                ))}
                <SourceList
                  sourceIds={[study.contemporary.sourceId]}
                  label="当代文件来源"
                />
              </div>
            </div>
          </section>

          <section className="thought-cross-section">
            <SectionHeading
              kicker="02 / CONTINUITIES"
              title="哪些判断仍在延续"
              description="延续不等于相同；这里只列出文本之间可辨认的共同问题意识与方法。"
            />
            <ul className="thought-continuity-list">
              {study.continuities.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="thought-cross-section">
            <SectionHeading
              kicker="03 / DIFFERENCES"
              title="哪些条件已经改变"
              description="比较差异，是为了避免把历史经验直接套用到今天。"
            />
            <div className="thought-difference-table">
              <div className="thought-difference-head">
                <span>维度</span>
                <span>历史文本</span>
                <span>当代文件</span>
              </div>
              {study.differences.map((item) => (
                <div className="thought-difference-row" key={item.dimension}>
                  <strong>{item.dimension}</strong>
                  <p>{item.historical}</p>
                  <p>{item.contemporary}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="thought-cross-section">
            <SectionHeading kicker="04 / IMPLICATIONS" title="研究启示" />
            <ul className="thought-insight-list">
              {study.implications.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="thought-cross-section">
            <SectionHeading kicker="05 / BOUNDARIES" title="比较的边界" />
            <ul className="thought-boundary-list">
              {study.boundaries.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section className="thought-cross-section">
            <EvidenceChain stages={study.evidence} />
          </section>

          <section className="thought-cross-section">
            <ResearcherNotes notes={study.notes} />
          </section>

          <section className="thought-cross-section">
            <SourceList sourceIds={allSourceIds} label="本篇引用与依据" />
          </section>
        </article>

        <aside className="thought-cross-sidebar">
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
            <span className="thought-label">其他对照</span>
            <div className="thought-rail-links">
              {comparisonStudies
                .filter((item) => item.id !== study.id)
                .map((item) => (
                  <Link
                    key={item.id}
                    to={`/thought/cross-era/${item.id}`}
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
        <Link to="/thought/cross-era" className="text-link">
          返回跨时代研究 <ArrowIcon size={14} />
        </Link>
      </div>
    </>
  );
}

export default function CrossEraDetailPage() {
  const { studyId = "" } = useParams();
  const study = getComparison(studyId);

  if (!study) {
    return (
      <section className="status-page">
        <div className="container narrow">
          <h1>未找到该对照研究</h1>
          <p>该研究可能尚未建立，或链接地址有误。</p>
          <Link to="/thought/cross-era" className="button button-primary">
            返回跨时代研究
          </Link>
        </div>
      </section>
    );
  }

  return (
    <>
      <PageTitle title={`${study.title}｜跨时代研究`} />
      <section className="page-section thought-cross-detail">
        <div className="container">
          <ComparisonArticle study={study} />
        </div>
      </section>
    </>
  );
}
