import { Link } from "react-router-dom";
import PageTitle from "../components/PageTitle";
import SectionHeading from "../components/SectionHeading";
import TopicCard from "../components/TopicCard";
import { ArrowIcon, BookIcon } from "../components/Icons";
import {
  getFeaturedTopic,
  getTopicBundle,
  getUpcomingTopics,
} from "../lib/content";

const readingPath = [
  { index: "01", title: "读懂", text: "建立对整份文件的全局认识" },
  { index: "02", title: "读深", text: "理解表述背后的思想与逻辑" },
  { index: "03", title: "读广", text: "对照不同公开解读的视角" },
  { index: "04", title: "读出价值", text: "联系国企工作与文稿准备" },
];

export default function HomePage() {
  const featured = getFeaturedTopic();
  const bundle = featured?.contentKey
    ? getTopicBundle(featured.id)
    : null;
  const upcoming = getUpcomingTopics();

  return (
    <>
      <PageTitle title="读懂政策，洞察变化" />

      <section className="home-hero">
        <div className="container hero-grid">
          <div className="hero-main">
            <span className="kicker">政策研究 · 深度阅读</span>
            <h1>
              读懂政策，
              <br />
              <em>洞察变化。</em>
            </h1>
            <p className="hero-sub">从重要文件到思想理解与工作实践。</p>
            <p className="hero-desc">
              读政面向国企及公共组织管理人员，以重要文件解读为入口，
              提供准确、深入、多视角、可追溯的政策研究内容。
            </p>
            <div className="hero-actions">
              {featured && (
                <Link
                  to={`/topics/${featured.id}/overview`}
                  className="button button-primary"
                >
                  进入首发专题 <ArrowIcon size={15} />
                </Link>
              )}
              <Link to="/topics" className="text-link">
                浏览专题库 <ArrowIcon size={14} />
              </Link>
            </div>
          </div>

          <aside className="hero-path" aria-label="阅读路径">
            <div className="hero-path-head">
              <span>阅读路径</span>
              <span className="hero-path-en">READING PATH</span>
            </div>
            <ol>
              {readingPath.map((item) => (
                <li key={item.index}>
                  <span className="hero-path-index">{item.index}</span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="hero-path-foot">
              <BookIcon size={15} />
              本期研究：{featured?.shortTitle ?? "首发专题"}
            </div>
          </aside>
        </div>
      </section>

      {featured && bundle && (
        <section className="section featured-section">
          <div className="container">
            <SectionHeading
              kicker="首发专题 / FEATURED"
              title="一份文件的完整认知地图"
              description="从概览到深读，从多视角对照到国企工作参考，沿一条完整的认知链路进入文件。"
              action={
                <Link to="/topics" className="text-link">
                  全部专题 <ArrowIcon size={14} />
                </Link>
              }
            />

            <article className="featured-topic">
              <div className="featured-main">
                <div className="featured-meta">
                  <span>专题 {featured.issue}</span>
                  <span className="meta-dot" aria-hidden="true" />
                  <span>已发布</span>
                  <span className="meta-dot" aria-hidden="true" />
                  <span>{featured.publishedAt?.replaceAll("-", ".")}</span>
                </div>
                <h2>{featured.tagline}</h2>
                <p className="featured-doc">{featured.documentTitle}</p>
                <p className="featured-desc">{featured.description}</p>
                <div className="featured-actions">
                  <Link
                    to={`/topics/${featured.id}/overview`}
                    className="button button-primary"
                  >
                    进入专题 <ArrowIcon size={15} />
                  </Link>
                  <Link
                    to={`/topics/${featured.id}/reading`}
                    className="text-link"
                  >
                    直接阅读原文与解读
                  </Link>
                </div>
              </div>

              <div className="featured-modules">
                {[
                  {
                    index: "01",
                    title: "概览",
                    text: "文件讲了什么",
                    to: "overview",
                  },
                  {
                    index: "02",
                    title: "深度解读",
                    text: `${bundle.interpretations.length} 篇重点段落研究`,
                    to: "reading",
                  },
                  {
                    index: "03",
                    title: "领导署名文章对照",
                    text: `${bundle.perspectives.length} 篇中央领导署名文章`,
                    to: "perspectives",
                  },
                  {
                    index: "04",
                    title: "政策洞察",
                    text: `${bundle.insights.length} 条变化、机遇与文稿参考`,
                    to: "insights",
                  },
                  {
                    index: "05",
                    title: "专题资料库",
                    text: `${bundle.sources.length} 份可追溯资料`,
                    to: "sources",
                  },
                ].map((module) => (
                  <Link
                    key={module.index}
                    to={`/topics/${featured.id}/${module.to}`}
                    className="featured-module"
                  >
                    <span className="featured-module-index">
                      {module.index}
                    </span>
                    <span className="featured-module-body">
                      <strong>{module.title}</strong>
                      <em>{module.text}</em>
                    </span>
                    <ArrowIcon size={14} />
                  </Link>
                ))}
              </div>
            </article>

            <div className="stat-strip">
              <div>
                <strong>1.7万</strong>
                <span>字原文完整收录</span>
              </div>
              <div>
                <strong>{bundle.document.chapters.length}</strong>
                <span>个阅读单元</span>
              </div>
              <div>
                <strong>{bundle.interpretations.length}</strong>
                <span>篇重点段落解读</span>
              </div>
              <div>
                <strong>{bundle.perspectives.length}</strong>
                <span>篇署名文章研读</span>
              </div>
              <div>
                <strong>{bundle.sources.length}</strong>
                <span>份资料来源</span>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="section thought-entry-section">
        <div className="container thought-entry-grid">
          <div className="thought-entry-main">
            <span className="kicker">思想理论研究 / THOUGHT LAB</span>
            <h2>读懂政策，也要读懂思想如何形成。</h2>
            <p>
              以 31 篇原始文献为底座，重建邓小平理论的思想逻辑，
              追踪概念在历史中的演化，并在农村改革、经济特区、国企改革与体制转型中检验它的解释力。
              毛泽东思想与习近平新时代中国特色社会主义思想研究正在准备中。
            </p>
            <div className="thought-entry-actions">
              <Link to="/thought" className="button button-primary">
                进入思想研究 <ArrowIcon size={15} />
              </Link>
              <Link to="/thought/map" className="text-link">
                打开思想全景
              </Link>
            </div>
          </div>
          <div className="thought-entry-list" aria-label="思想研究模块">
            {[
              ["思想全景", "概念之间的关系，以及每条关系的证据", "map"],
              ["经典精读", "四篇文献的论证结构重建", "classics"],
              ["思想演化", "三条概念时间轴", "evolution"],
              ["决策复盘", "四个历史案例的约束与选择", "cases"],
              ["问题研究室", "五个当代组织问题", "problems"],
              ["跨时代研究", "历史文本与当代文件对照", "cross-era"],
            ].map(([title, text, path], index) => (
              <Link
                to={`/thought/${path}`}
                key={title}
                className="thought-entry-row"
              >
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <strong>{title}</strong>
                  <em>{text}</em>
                </div>
                <ArrowIcon size={13} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section principles-section">
        <div className="container">
          <div className="principles-grid">
            <div>
              <span className="kicker">内容原则 / PRINCIPLES</span>
              <h2>通俗而不浅薄，深刻而不晦涩，分析而不臆测。</h2>
            </div>
            <div className="principle-list">
              <div>
                <span>01</span>
                <div>
                  <strong>原文与解读分开</strong>
                  <p>文件原文、官方解读、研究分析、待验证推论、工作启示，五类内容清晰区分。</p>
                </div>
              </div>
              <div>
                <span>02</span>
                <div>
                  <strong>每一处判断都有出处</strong>
                  <p>引用标注来源，资料可追溯；不虚构文件、文章、人物观点或引文。</p>
                </div>
              </div>
              <div>
                <span>03</span>
                <div>
                  <strong>回到真实工作场景</strong>
                  <p>从国企综合文秘的实际问题出发，而不是堆砌政策术语。</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section upcoming-section">
        <div className="container">
          <SectionHeading
            kicker="待更新专题 / UPCOMING TOPICS"
            title="持续建设中的研究专题"
            description="以下专题尚未完成资料核实与内容研究，标注为待更新。不生成虚假内容，也不建立空壳详情页。"
            action={
              <Link to="/topics" className="text-link">
                查看专题库 <ArrowIcon size={14} />
              </Link>
            }
          />
          <div className="topic-grid">
            {upcoming.map((topic) => (
              <TopicCard key={topic.id} topic={topic} />
            ))}
          </div>
        </div>
      </section>

      <section className="home-about">
        <div className="container home-about-grid">
          <div>
            <span className="kicker">关于读政 / ABOUT</span>
            <h2>不是资讯聚合，而是政策研究。</h2>
          </div>
          <div className="home-about-copy">
            <p>
              读政不追求信息数量，而是围绕重要文件建立一条从理解到工作的认知链路：
              先把文件读懂，再把逻辑读深，把不同公开解读读广，最后落到国企工作和文稿准备的实际价值。
            </p>
            <p>
              读政是独立研究与学习平台，不代表任何官方机构，不发布政策，也不提供官方解释。
            </p>
            <Link to="/about" className="text-link">
              了解内容方法与边界 <ArrowIcon size={14} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
