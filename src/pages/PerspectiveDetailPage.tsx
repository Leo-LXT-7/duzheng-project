import { Link, useParams } from "react-router-dom";
import CopyButton from "../components/CopyButton";
import { ArrowIcon, ExternalIcon } from "../components/Icons";
import PageTitle from "../components/PageTitle";
import { useTopicContext } from "../hooks/useTopicContext";
import { getSource } from "../lib/content";
import { formatDisplayDate, formatSourceCitation } from "../lib/citation";

export default function PerspectiveDetailPage() {
  const bundle = useTopicContext();
  const { topic, perspectives } = bundle;
  const { perspectiveId = "" } = useParams();
  const perspective = perspectives.find((item) => item.id === perspectiveId);

  if (!perspective) {
    return (
      <section className="page-section">
        <div className="container narrow">
          <PageTitle title="未找到该篇研读" />
          <h1>未找到该篇研读</h1>
          <p>文章可能尚未收录，或链接地址有误。</p>
          <Link
            to={`/topics/${topic.id}/perspectives`}
            className="button button-primary"
          >
            返回多视角解读
          </Link>
        </div>
      </section>
    );
  }

  const source = getSource(perspective.sourceId);
  const citation = source
    ? formatSourceCitation(source)
    : `${perspective.author}：《${perspective.title}》，《${perspective.publication}》，${formatDisplayDate(perspective.publishDate)}。`;
  const otherPerspectives = perspectives.filter(
    (item) => item.id !== perspective.id,
  );

  return (
    <>
      <PageTitle title={`${perspective.author} · ${perspective.title}`} />
      <section className="page-section perspective-detail-page">
        <div className="container">
          <Link
            to={`/topics/${topic.id}/perspectives#comparison`}
            className="back-link"
          >
            ← 返回横向对照
          </Link>

          <div className="perspective-detail-layout">
            <article className="perspective-main">
              <header className="perspective-hero">
                <div className="perspective-hero-meta">
                  <span>{perspective.publication}</span>
                  <span className="meta-dot" aria-hidden="true" />
                  <span>{formatDisplayDate(perspective.publishDate)}</span>
                </div>
                <div className="perspective-author-line">
                  <strong>{perspective.author}</strong>
                  <span>{perspective.authorRole}</span>
                </div>
                <h1>{perspective.title}</h1>
                <p className="perspective-angle">{perspective.angle}</p>
                <div className="perspective-hero-actions">
                  {source && (
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="button button-secondary"
                    >
                      阅读原始出处 <ExternalIcon size={13} />
                    </a>
                  )}
                  <CopyButton
                    text={`${citation}\n\n${perspective.title}\n${perspective.angle}`}
                    label="复制引用"
                    variant="inline"
                  />
                </div>
              </header>

              {perspective.updates?.map((update) => {
                const updateSource = getSource(update.sourceId);
                return (
                  <div className="perspective-update" key={`${update.date}-${update.sourceId}`}>
                    <span className="perspective-update-label">
                      现状更新 / UPDATE · {formatDisplayDate(update.date)}
                    </span>
                    <p>{update.text}</p>
                    {updateSource && (
                      <a
                        href={updateSource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-link"
                      >
                        查看来源文件 <ExternalIcon size={12} />
                      </a>
                    )}
                  </div>
                );
              })}

              <section className="analysis-section" id="basic">
                <div className="analysis-head">
                  <span>01</span>
                  <h2>基本信息</h2>
                </div>
                <dl className="analysis-meta">
                  <div>
                    <dt>作者</dt>
                    <dd>{perspective.author}</dd>
                  </div>
                  <div>
                    <dt>发表时职务</dt>
                    <dd>{perspective.authorRole}</dd>
                  </div>
                  <div>
                    <dt>文章标题</dt>
                    <dd>{perspective.title}</dd>
                  </div>
                  <div>
                    <dt>发表信息</dt>
                    <dd>
                      {perspective.publication} ·{" "}
                      {formatDisplayDate(perspective.publishDate)}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="analysis-section" id="angle">
                <div className="analysis-head">
                  <span>02</span>
                  <h2>切入视角</h2>
                </div>
                <p className="analysis-lead">{perspective.angle}</p>
              </section>

              <section className="analysis-section" id="views">
                <div className="analysis-head">
                  <span>03</span>
                  <h2>核心观点</h2>
                </div>
                <ol className="analysis-list is-numbered">
                  {perspective.coreViews.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              </section>

              <section className="analysis-section" id="structure">
                <div className="analysis-head">
                  <span>04</span>
                  <h2>论述结构</h2>
                </div>
                <ol className="analysis-list is-numbered">
                  {perspective.structure.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              </section>

              <section className="analysis-section" id="links">
                <div className="analysis-head">
                  <span>05</span>
                  <h2>原文关联</h2>
                </div>
                <ul className="analysis-list">
                  {perspective.documentLinks.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>

              <section className="analysis-section" id="increments">
                <div className="analysis-head">
                  <span>06</span>
                  <h2>增量信息</h2>
                </div>
                <ul className="analysis-list">
                  {perspective.increments.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>

              <section className="analysis-section" id="writing">
                <div className="analysis-head">
                  <span>07</span>
                  <h2>文稿参考</h2>
                </div>
                <ul className="analysis-list">
                  {perspective.writingNotes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>

              <section className="analysis-section" id="source">
                <div className="analysis-head">
                  <span>08</span>
                  <h2>原始出处</h2>
                </div>
                {source ? (
                  <div className="single-source-card">
                    <div className="single-source-head">
                      <span>信息已核实</span>
                      <span>{source.institution}</span>
                    </div>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {source.title}
                      <ExternalIcon size={13} />
                    </a>
                    <p>
                      {source.author} · {formatDisplayDate(source.publishDate)}
                    </p>
                    {source.note && <p>{source.note}</p>}
                  </div>
                ) : (
                  <p className="muted-text">原始出处信息待补充。</p>
                )}
                <div className="citation-box">
                  <span>引用格式</span>
                  <p>{citation}</p>
                  <CopyButton text={citation} label="复制引用" variant="ghost" />
                </div>
              </section>

              <div className="boundary-note">
                <strong>研究边界</strong>
                <p>{perspective.boundaryNote}</p>
              </div>
            </article>

            <aside className="perspective-rail">
              <div className="rail-card">
                <h2>本文导航</h2>
                <nav className="rail-toc">
                  <a href="#basic">01 基本信息</a>
                  <a href="#angle">02 切入视角</a>
                  <a href="#views">03 核心观点</a>
                  <a href="#structure">04 论述结构</a>
                  <a href="#links">05 原文关联</a>
                  <a href="#increments">06 增量信息</a>
                  <a href="#writing">07 文稿参考</a>
                  <a href="#source">08 原始出处</a>
                </nav>
              </div>

              <div className="rail-card">
                <h2>其他署名文章</h2>
                <div className="other-perspectives">
                  {otherPerspectives.map((item) => (
                    <Link
                      key={item.id}
                      to={`/topics/${topic.id}/perspectives/${item.id}`}
                    >
                      <span>{item.author}</span>
                      <strong>{item.title}</strong>
                      <em>{item.angle}</em>
                    </Link>
                  ))}
                </div>
                <Link
                  to={`/topics/${topic.id}/perspectives`}
                  className="text-link"
                >
                  查看横向对照 <ArrowIcon size={13} />
                </Link>
              </div>

              <div className="rail-card rail-card-muted">
                <h2>引用提示</h2>
                <p>
                  引用文章观点时，请直接引用原文并注明作者、标题、报刊日期；
                  引用本页分析时，请标注“读政研究分析”，不要写成作者原意。
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
