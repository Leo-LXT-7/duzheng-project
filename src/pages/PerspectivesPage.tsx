import { useState } from "react";
import { Link } from "react-router-dom";
import PageTitle from "../components/PageTitle";
import SectionHeading from "../components/SectionHeading";
import { ArrowIcon } from "../components/Icons";
import { useTopicContext } from "../hooks/useTopicContext";
import { formatDisplayDate } from "../lib/citation";

type ViewMode = "table" | "articles";

export default function PerspectivesPage() {
  const bundle = useTopicContext();
  const { topic, perspectives, comparison } = bundle;
  const [view, setView] = useState<ViewMode>("table");

  return (
    <>
      <PageTitle title={`${topic.shortTitle} · 多视角解读`} />
      <section className="page-section perspectives-page">
        <div className="container">
          <header className="module-intro">
            <span className="kicker">多视角解读 / PERSPECTIVES</span>
            <h1>同一份文件，不同的公开解读角度。</h1>
            <p>
              本模块研究中央领导同志和权威部门如何提出问题、组织观点、展开论证，
              而不只是摘录结论。第一版重点收录 P0 级中央领导署名文章。
            </p>
            <div className="method-note">
              <strong>研究边界</strong>
              <p>{comparison.note}</p>
            </div>
          </header>

          <div className="view-switch" role="group" aria-label="多视角呈现方式">
            <button
              type="button"
              className={view === "table" ? "is-active" : undefined}
              onClick={() => setView("table")}
              aria-pressed={view === "table"}
            >
              A. 横向对照表
            </button>
            <button
              type="button"
              className={view === "articles" ? "is-active" : undefined}
              onClick={() => setView("articles")}
              aria-pressed={view === "articles"}
            >
              B. 单篇研读
            </button>
          </div>

          {view === "table" ? (
            <>
              <div className="table-note">{comparison.tableNote}</div>
              <p className="table-scroll-hint" id="perspective-table-scroll-hint">
                表格较宽，可左右滑动查看完整对照；首列会保持可见。
              </p>
              <div
                className="perspective-table-wrap"
                aria-describedby="perspective-table-scroll-hint"
              >
                <table className="perspective-table">
                  <caption className="sr-only">
                    中央领导署名文章横向对照表
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">解读者</th>
                      <th scope="col">文章标题</th>
                      <th scope="col">切入视角</th>
                      <th scope="col">核心观点</th>
                      <th scope="col">原文关联</th>
                      <th scope="col">增量信息</th>
                    </tr>
                  </thead>
                  <tbody>
                    {perspectives.map((perspective) => (
                      <tr key={perspective.id}>
                        <th scope="row">
                          <span className="table-author">
                            {perspective.author}
                          </span>
                          <span className="table-role">
                            {perspective.authorRole}
                          </span>
                        </th>
                        <td>
                          <Link
                            to={`/topics/${topic.id}/perspectives/${perspective.id}`}
                            className="table-article-link"
                          >
                            {perspective.title}
                            <ArrowIcon size={13} />
                          </Link>
                          <span className="table-date">
                            {perspective.publication} ·{" "}
                            {formatDisplayDate(perspective.publishDate)}
                          </span>
                        </td>
                        <td>{perspective.angle}</td>
                        <td>
                          <ul className="compact-list">
                            {perspective.coreViews.slice(0, 2).map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </td>
                        <td>
                          <ul className="compact-list">
                            {perspective.documentLinks
                              .slice(0, 2)
                              .map((item) => (
                                <li key={item}>{item}</li>
                              ))}
                          </ul>
                        </td>
                        <td>
                          <ul className="compact-list">
                            {perspective.increments.slice(0, 2).map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="perspective-mobile-list">
                {perspectives.map((perspective) => (
                  <Link
                    key={perspective.id}
                    to={`/topics/${topic.id}/perspectives/${perspective.id}`}
                    className="perspective-mobile-card"
                  >
                    <span className="mobile-perspective-author">
                      {perspective.author}
                      <em>{perspective.authorRole}</em>
                    </span>
                    <h3>{perspective.title}</h3>
                    <p>{perspective.angle}</p>
                    <span className="text-link">
                      单篇研读 <ArrowIcon size={14} />
                    </span>
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <div className="perspective-card-grid">
              {perspectives.map((perspective) => (
                <Link
                  key={perspective.id}
                  to={`/topics/${topic.id}/perspectives/${perspective.id}`}
                  className="perspective-card"
                >
                  <div className="perspective-card-head">
                    <span className="perspective-author">
                      {perspective.author}
                    </span>
                    <span className="priority-badge">
                      {perspective.priority}
                    </span>
                  </div>
                  <span className="perspective-role">
                    {perspective.authorRole}
                  </span>
                  <h3>{perspective.title}</h3>
                  <p>{perspective.angle}</p>
                  <div className="perspective-card-foot">
                    <span>
                      {perspective.publication} ·{" "}
                      {formatDisplayDate(perspective.publishDate)}
                    </span>
                    <span className="text-link">
                      研读 <ArrowIcon size={13} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}

          <section className="comparison-section" id="comparison">
            <SectionHeading
              kicker="对照分析 / COMPARISON"
              title="共同关注、视角差异与互补关系"
              description="比较的是公开文本的论述方式，不作政治人物优劣排名，也不把侧重点差异包装成政治分歧。"
            />

            <div className="comparison-block">
              <h3>共同关注的议题</h3>
              <div className="comparison-grid">
                {comparison.commonThemes.map((item) => (
                  <article className="comparison-card" key={item.title}>
                    <h4>{item.title}</h4>
                    <p>{item.body}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="comparison-block">
              <h3>不同文章的侧重点</h3>
              <div className="comparison-grid">
                {comparison.differences.map((item) => (
                  <article className="comparison-card" key={item.title}>
                    <h4>{item.title}</h4>
                    <p>{item.body}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="comparison-block">
              <h3>互补关系</h3>
              <div className="comparison-grid">
                {comparison.complementarity.map((item) => (
                  <article className="comparison-card" key={item.title}>
                    <h4>{item.title}</h4>
                    <p>{item.body}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="comparison-block">
              <h3>对理解原文的新视角</h3>
              <div className="comparison-grid">
                {comparison.newPerspectives.map((item) => (
                  <article className="comparison-card" key={item.title}>
                    <h4>{item.title}</h4>
                    <p>{item.body}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
        </div>
      </section>
    </>
  );
}
