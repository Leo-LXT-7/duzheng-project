import { useState, type CSSProperties } from "react";
import { Link, useParams } from "react-router-dom";
import PageTitle from "../../components/PageTitle";
import SectionHeading from "../../components/SectionHeading";
import FontSizeControl from "../../components/FontSizeControl";
import { ExternalIcon } from "../../components/Icons";
import QuoteBlock from "../../components/thought/QuoteBlock";
import EvidenceChain from "../../components/thought/EvidenceChain";
import ResearcherNotes from "../../components/thought/ResearcherNotes";
import { SourceList } from "../../components/thought/SourceRefs";
import {
  conceptNodes,
  getCase,
  getClassic,
  getConceptNode,
  getThoughtSource,
  caseStudies,
} from "../../lib/thoughtContent";
import { FONT_SCALE_STEPS, getFontScale, setFontScale } from "../../lib/storage";
import type { ClassicStudy } from "../../lib/thoughtTypes";

const toc = [
  ["archive", "文献档案"],
  ["background", "历史背景"],
  ["question", "核心问题"],
  ["propositions", "核心命题"],
  ["concepts", "关键概念"],
  ["quotes", "代表性原文"],
  ["interpretation", "读政解读"],
  ["argument", "论证结构重建"],
  ["impact", "历史影响"],
  ["boundaries", "适用条件与局限"],
  ["evidence", "思想证据链"],
  ["notes", "研究者笔记"],
];

function ClassicArticle({ classic }: { classic: ClassicStudy }) {
  const [fontScale, setFontScaleState] = useState(() => getFontScale());
  const readingStyle = {
    "--thought-reading-size": `${FONT_SCALE_STEPS[fontScale].value}px`,
  } as CSSProperties;
  const archiveSource = getThoughtSource(classic.archive.sourceId);
  const relatedNodes = classic.relatedNodeIds
    .map((id) => getConceptNode(id))
    .filter((node): node is NonNullable<typeof node> => Boolean(node));

  return (
    <>
      <header className="thought-article-head">
        <span className="thought-label">经典精读 / CLOSE READING</span>
        <h1>{classic.title}</h1>
        <p className="thought-article-subtitle">{classic.subtitle}</p>
        <p className="thought-article-lead">{classic.lead}</p>
        <div className="thought-article-meta">
          <span>{classic.archive.dateLabel}</span>
          <span>{classic.archive.sourceLabel}</span>
          <span>{classic.archive.words}</span>
          <span>文献编号 {classic.archive.documentId}</span>
        </div>
        <div className="thought-article-toolbar">
          <FontSizeControl
            value={fontScale}
            onChange={(next) => {
              setFontScale(next);
              setFontScaleState(next);
            }}
          />
          <span className="thought-article-toolbar-note">
            字号设置保存在本地浏览器
          </span>
        </div>
      </header>

      <div className="thought-article-layout">
        <nav className="thought-article-toc" aria-label="本文目录">
          <span>本文目录</span>
          {toc.map(([id, label], index) => (
            <a key={id} href={`#${id}`}>
              <em>{String(index + 1).padStart(2, "0")}</em>
              {label}
            </a>
          ))}
        </nav>

        <article className="thought-article-body" style={readingStyle}>
          <section id="archive" className="thought-article-section">
            <SectionHeading kicker="01 / ARCHIVE" title="文献档案" />
            <dl className="thought-archive-grid">
              <div>
                <dt>文献日期</dt>
                <dd>{classic.archive.dateLabel}</dd>
              </div>
              <div>
                <dt>出处</dt>
                <dd>{classic.archive.sourceLabel}</dd>
              </div>
              <div>
                <dt>篇幅</dt>
                <dd>{classic.archive.words}</dd>
              </div>
              <div>
                <dt>文献编号</dt>
                <dd>{classic.archive.documentId}</dd>
              </div>
            </dl>
            <p className="thought-archive-context">{classic.archive.context}</p>
            {archiveSource && (
              <a
                className="thought-external-link"
                href={archiveSource.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                查看原文页面 <ExternalIcon size={12} />
              </a>
            )}
          </section>

          <section id="background" className="thought-article-section">
            <SectionHeading kicker="02 / BACKGROUND" title="历史背景" />
            <div className="thought-prose">
              {classic.background.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>

          <section id="question" className="thought-article-section">
            <div className="thought-question-block">
              <span>核心问题</span>
              <h2>{classic.coreQuestion}</h2>
            </div>
          </section>

          <section id="propositions" className="thought-article-section">
            <SectionHeading
              kicker="03 / PROPOSITIONS"
              title="核心命题"
              description="每一条命题都给出原文依据；命题概括是读政解读，不是原文小标题。"
            />
            <div className="thought-proposition-list">
              {classic.propositions.map((proposition, index) => (
                <article className="thought-proposition" key={proposition.title}>
                  <span className="thought-proposition-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3>{proposition.title}</h3>
                    <p>{proposition.body}</p>
                    {proposition.quote && <QuoteBlock quote={proposition.quote} />}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section id="concepts" className="thought-article-section">
            <SectionHeading
              kicker="04 / CONCEPTS"
              title="关键概念"
              description="阅读原文前值得先掌握的术语。展开查看释义与提示。"
            />
            <div className="thought-concept-list">
              {classic.concepts.map((concept) => (
                <details className="thought-concept" key={concept.term}>
                  <summary>
                    <span>{concept.term}</span>
                    <em>展开</em>
                  </summary>
                  <div>
                    <p>{concept.definition}</p>
                    {concept.note && <p className="thought-concept-note">{concept.note}</p>}
                  </div>
                </details>
              ))}
            </div>
          </section>

          <section id="quotes" className="thought-article-section">
            <SectionHeading
              kicker="05 / QUOTES"
              title="代表性原文"
              description="引文保持原文表述，可复制为带出处的引文格式。"
            />
            <div className="thought-quote-list">
              {classic.quotes.map((quote) => (
                <QuoteBlock key={`${quote.text}-${quote.locator ?? ""}`} quote={quote} />
              ))}
            </div>
          </section>

          <section id="interpretation" className="thought-article-section">
            <SectionHeading
              kicker="06 / READING"
              title="读政解读"
              description="以下为研究分析，不是原文观点。"
            />
            <div className="thought-interpretation-list">
              {classic.interpretation.map((section) => (
                <article key={section.title}>
                  <h3>{section.title}</h3>
                  <p>{section.body}</p>
                </article>
              ))}
            </div>
          </section>

          <section id="argument" className="thought-article-section">
            <SectionHeading
              kicker="07 / ARGUMENT"
              title="论证结构重建"
              description="读政根据原文重建的论述过程，不是邓小平本人的写作提纲。"
            />
            <ol className="thought-argument-chain">
              {classic.argument.map((step) => (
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

          <section id="impact" className="thought-article-section">
            <SectionHeading kicker="08 / IMPACT" title="历史影响" />
            <div className="thought-prose">
              {classic.impact.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>

          <section id="boundaries" className="thought-article-section">
            <SectionHeading kicker="09 / BOUNDARIES" title="适用条件与局限" />
            <ul className="thought-boundary-list">
              {classic.boundaries.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section id="evidence" className="thought-article-section">
            <EvidenceChain stages={classic.evidence} />
          </section>

          <section id="notes" className="thought-article-section">
            <ResearcherNotes notes={classic.notes} />
          </section>
        </article>

        <aside className="thought-article-rail">
          <div className="thought-rail-card">
            <span className="thought-label">文献档案</span>
            <dl>
              <div>
                <dt>日期</dt>
                <dd>{classic.archive.dateLabel}</dd>
              </div>
              <div>
                <dt>出处</dt>
                <dd>{classic.archive.sourceLabel}</dd>
              </div>
              <div>
                <dt>篇幅</dt>
                <dd>{classic.archive.words}</dd>
              </div>
            </dl>
            {archiveSource && (
              <a
                href={archiveSource.url}
                target="_blank"
                rel="noopener noreferrer"
                className="thought-rail-link"
              >
                原文页面 <ExternalIcon size={11} />
              </a>
            )}
          </div>

          <div className="thought-rail-card">
            <span className="thought-label">关联图谱节点</span>
            <div className="thought-rail-links">
              {relatedNodes.map((node) => (
                <Link key={node.id} to="/thought/map" className="thought-rail-link">
                  {node.label}
                </Link>
              ))}
            </div>
            <Link to="/thought/map" className="thought-rail-link is-muted">
              打开思想全景
            </Link>
          </div>

          <div className="thought-rail-card">
            <span className="thought-label">关联案例</span>
            <div className="thought-rail-links">
              {classic.relatedCaseIds.map((id) => {
                const study = getCase(id);
                return study ? (
                  <Link
                    key={id}
                    to={`/thought/cases/${id}`}
                    className="thought-rail-link"
                  >
                    {study.title}
                  </Link>
                ) : null;
              })}
            </div>
          </div>

          <div className="thought-rail-card is-muted">
            <span className="thought-label">引用提示</span>
            <p>
              原文引用以《邓小平文选》纸质版或原发页面为准。本页引文用于研究定位，
              带出处复制已包含文献名称、来源与链接。
            </p>
          </div>
        </aside>
      </div>

      <div className="thought-article-sources">
        <SourceList
          sourceIds={[
            classic.archive.sourceId,
            ...classic.quotes.map((quote) => quote.sourceId),
          ]}
          label="本篇引用与依据"
        />
      </div>
    </>
  );
}

export default function ClassicDetailPage() {
  const { classicId = "" } = useParams();
  const classic = getClassic(classicId);

  if (!classic) {
    return (
      <section className="status-page">
        <div className="container narrow">
          <h1>未找到该经典精读</h1>
          <p>该篇目可能尚未建立，或链接地址有误。</p>
          <Link to="/thought/classics" className="button button-primary">
            返回经典精读
          </Link>
        </div>
      </section>
    );
  }

  const relatedNodes = classic.relatedNodeIds
    .map((id) => conceptNodes.find((node) => node.id === id))
    .filter(Boolean);
  const relatedCases = caseStudies.filter((study) =>
    classic.relatedCaseIds.includes(study.id),
  );

  return (
    <>
      <PageTitle title={`${classic.title}｜经典精读`} />
      <section className="page-section thought-classic-detail">
        <div className="container">
          <ClassicArticle classic={classic} />
          {(relatedNodes.length > 0 || relatedCases.length > 0) && (
            <div className="thought-related-strip">
              <span className="thought-label">继续研究</span>
              <div>
                {relatedCases.map((study) => (
                  <Link
                    key={study.id}
                    to={`/thought/cases/${study.id}`}
                    className="thought-related-link"
                  >
                    {study.title}
                  </Link>
                ))}
                <Link to="/thought/map" className="thought-related-link">
                  思想全景图谱
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
