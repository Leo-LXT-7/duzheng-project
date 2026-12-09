import { Link, NavLink, Outlet, useLocation, useParams } from "react-router-dom";
import Breadcrumbs from "../components/Breadcrumbs";
import { ArrowIcon, BookIcon } from "../components/Icons";
import PageTitle from "../components/PageTitle";
import { getChapter, getTopic, getTopicBundle } from "../lib/content";
import { formatDisplayDate } from "../lib/citation";
import { getReadingPosition } from "../lib/storage";

const moduleDefs = [
  { key: "overview", label: "概览", index: "01", suffix: "/overview" },
  { key: "reading", label: "深度解读", index: "02", suffix: "/reading" },
  { key: "perspectives", label: "多视角解读", index: "03", suffix: "/perspectives" },
  { key: "insights", label: "政策洞察", index: "04", suffix: "/insights" },
  { key: "sources", label: "专题资料库", index: "05", suffix: "/sources" },
];

export default function TopicShell() {
  const { topicId = "" } = useParams();
  const location = useLocation();
  const topic = getTopic(topicId);
  const bundle = topic ? getTopicBundle(topicId) : null;
  const isOverview = location.pathname.endsWith("/overview");
  const lastPosition = topic ? getReadingPosition(topic.id) : null;
  const lastChapter =
    bundle && lastPosition
      ? getChapter(bundle.document, lastPosition.chapterId)
      : null;
  const firstChapter = bundle?.document.chapters[0] ?? null;
  const resumeTo =
    lastChapter && lastPosition
      ? `/topics/${topic?.id ?? topicId}/reading/${lastChapter.id}${
          lastPosition.sectionId ? `#${lastPosition.sectionId}` : ""
        }`
      : firstChapter
        ? `/topics/${topic?.id ?? topicId}/reading/${firstChapter.id}`
        : `/topics/${topicId}/reading`;
  const resumeLabel = lastChapter
    ? lastChapter.title === "结束语"
      ? "继续阅读·结束语"
      : "继续阅读"
    : "开始阅读";

  if (!topic) {
    return (
      <section className="status-page">
        <PageTitle title="未找到该专题" />
        <div className="container narrow">
          <span className="kicker">专题库</span>
          <h1>未找到该专题</h1>
          <p>该专题可能尚未建立，或链接地址有误。</p>
          <Link to="/topics" className="button button-primary">
            返回专题库
          </Link>
        </div>
      </section>
    );
  }

  if (topic.status !== "published") {
    return (
      <section className="status-page">
        <PageTitle title={topic.title} />
        <div className="container narrow">
          <Breadcrumbs
            items={[
              { label: "首页", to: "/" },
              { label: "专题库", to: "/topics" },
              { label: topic.title },
            ]}
          />
          <span className="kicker">专题 {topic.issue} · 待更新</span>
          <h1>{topic.title}</h1>
          <p>{topic.description}</p>
          <div className="notice-box">
            该专题尚在筹备中。正式名称、年份、文件版本与资料范围将在研究核实后更新；在内容具备真实资料来源前，不建立空壳详情页。
          </div>
          <Link to="/topics" className="button button-primary">
            返回专题库
          </Link>
        </div>
      </section>
    );
  }

  if (!bundle) {
    return (
      <section className="status-page">
        <div className="container narrow">
          <h1>专题内容加载失败</h1>
          <p>内容数据不完整，请检查 content 目录下的专题数据文件。</p>
        </div>
      </section>
    );
  }

  const counts = {
    reading: bundle.interpretations.length,
    perspectives: bundle.perspectives.length,
    insights: bundle.insights.length,
    sources: bundle.sources.length,
  } as const;

  return (
    <>
      <section className={isOverview ? "topic-hero" : "topic-hero is-compact"}>
        <div className="container">
          <Breadcrumbs
            items={[
              { label: "首页", to: "/" },
              { label: "专题库", to: "/topics" },
              { label: topic.shortTitle },
            ]}
          />
          <div className="topic-hero-grid">
            <div className="topic-hero-main">
              <div className="topic-kicker">
                <span className="kicker">首发专题 · {topic.issue}</span>
                <span className="meta-dot" aria-hidden="true" />
                <span>2026</span>
              </div>
              {isOverview ? (
                <h1>{topic.title}</h1>
              ) : (
                <p className="topic-title">{topic.title}</p>
              )}
              <p className="topic-tagline">{topic.tagline}</p>
              <p className="topic-description">{topic.description}</p>
              <dl className="topic-meta-row">
                <div>
                  <dt>通过日期</dt>
                  <dd>{formatDisplayDate(bundle.document.adoptedAt)}</dd>
                </div>
                <div>
                  <dt>全文播发</dt>
                  <dd>{formatDisplayDate(bundle.document.publishedAt)}</dd>
                </div>
                <div>
                  <dt>文件篇幅</dt>
                  <dd>约 1.7 万字</dd>
                </div>
                <div>
                  <dt>最近更新</dt>
                  <dd>{formatDisplayDate(bundle.overview.updatedAt)}</dd>
                </div>
              </dl>
            </div>

            <aside className="topic-hero-aside" aria-label="专题数据">
              <div className="topic-aside-head">
                <BookIcon size={18} />
                <span>本期研究</span>
              </div>
              <div className="topic-stat-grid">
                <div>
                  <strong>{bundle.document.chapters.length}</strong>
                  <span>阅读单元</span>
                </div>
                <div>
                  <strong>{counts.reading}</strong>
                  <span>重点解读</span>
                </div>
                <div>
                  <strong>{counts.perspectives}</strong>
                  <span>署名文章</span>
                </div>
                <div>
                  <strong>{counts.insights}</strong>
                  <span>洞察条目</span>
                </div>
              </div>
              <Link
                to={resumeTo}
                className="button button-primary button-full"
              >
                {resumeLabel} <ArrowIcon size={15} />
              </Link>
              {lastChapter && firstChapter && lastChapter.id !== firstChapter.id && (
                <Link
                  to={`/topics/${topic.id}/reading/${firstChapter.id}`}
                  className="text-link topic-restart-link"
                >
                  从第一章开始
                </Link>
              )}
              <p className="topic-aside-note">
                原文完整收录；解读按重点段落展开，未逐段解读的部分明确标注。
              </p>
            </aside>
          </div>
        </div>
      </section>

      <div className="module-nav-wrap">
        <div className="container">
          <nav className="module-nav" aria-label="专题模块">
            {moduleDefs.map((item) => {
              const count =
                item.key === "reading"
                  ? counts.reading
                  : item.key === "perspectives"
                    ? counts.perspectives
                    : item.key === "insights"
                      ? counts.insights
                      : item.key === "sources"
                        ? counts.sources
                        : null;
              return (
                <NavLink
                  key={item.key}
                  to={`/topics/${topic.id}${item.suffix}`}
                  className={({ isActive }) =>
                    isActive ? "module-link is-active" : "module-link"
                  }
                >
                  <span className="module-index">{item.index}</span>
                  <span className="module-label">{item.label}</span>
                  {count !== null && (
                    <span className="module-count">{count}</span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      <Outlet context={bundle} />
    </>
  );
}
