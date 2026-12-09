import { Link } from "react-router-dom";
import PageTitle from "../components/PageTitle";
import SectionHeading from "../components/SectionHeading";
import TopicCard from "../components/TopicCard";
import { ArrowIcon } from "../components/Icons";
import { getAllTopics, getPublishedTopics, getUpcomingTopics } from "../lib/content";

export default function TopicsPage() {
  const published = getPublishedTopics();
  const upcoming = getUpcomingTopics();
  const total = getAllTopics().length;

  return (
    <>
      <PageTitle title="专题库" />
      <section className="page-hero">
        <div className="container">
          <span className="kicker">专题库 / TOPICS</span>
          <h1>以重要文件为入口，建立完整的认知链路。</h1>
          <p className="page-hero-desc">
            每个专题沿“读懂—读深—读广—读出价值”展开，并配备可追溯的资料库。
            已发布专题均以核实的公开资料为基础；待更新专题不生成空壳内容。
          </p>
          <div className="page-hero-meta">
            <span>{total} 个专题</span>
            <span className="meta-dot" aria-hidden="true" />
            <span>{published.length} 个已发布</span>
            <span className="meta-dot" aria-hidden="true" />
            <span>{upcoming.length} 个筹备中</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading
            kicker="已发布 / PUBLISHED"
            title="本期研究"
            description="完整收录原文，按重点段落研究，并提供署名文章对照与国企工作参考。"
          />
          <div className="topic-grid topic-grid-published">
            {published.map((topic) => (
              <TopicCard key={topic.id} topic={topic} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt">
        <div className="container">
          <SectionHeading
            kicker="待更新专题 / UPCOMING TOPICS"
            title="待更新专题"
            description="以下专题的具体年份、文件版本和正式名称将在后续研究中核实。当前仅展示研究方向，不提供未经验证的内容。"
          />
          <div className="topic-grid">
            {upcoming.map((topic) => (
              <TopicCard key={topic.id} topic={topic} />
            ))}
          </div>
          <div className="topic-note">
            <p>
              读政会持续增加新的文件专题。新增专题时，平台架构、搜索与资料库会自动纳入，
              不需要改动页面组件。
            </p>
            <Link to="/about" className="text-link">
              了解专题建设方法 <ArrowIcon size={14} />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
