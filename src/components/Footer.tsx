import { Link } from "react-router-dom";
import { getFeaturedTopic } from "../lib/content";

export default function Footer() {
  const featured = getFeaturedTopic();
  const topicBase = featured ? `/topics/${featured.id}` : null;
  const topicLinks = {
    overview: topicBase ? `${topicBase}/overview` : "/topics",
    reading: topicBase ? `${topicBase}/reading` : "/topics",
    perspectives: topicBase ? `${topicBase}/perspectives` : "/topics",
    insights: topicBase ? `${topicBase}/insights` : "/topics",
  };

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            读政
          </Link>
          <p className="footer-tagline">读懂政策，洞察变化。</p>
          <p className="footer-intro">
            面向国企及公共组织管理人员的政策学习、深度研究与工作辅助平台。
          </p>
        </div>

        <div className="footer-column">
          <h2>阅读</h2>
          <Link to="/">首页</Link>
          <Link to="/topics">专题库</Link>
          <Link to="/thought">思想研究</Link>
          <Link to="/library">政策资料库</Link>
          <Link to="/search">政策专题搜索</Link>
        </div>

        <div className="footer-column">
          <h2>首发专题</h2>
          <Link to={topicLinks.overview}>专题概览</Link>
          <Link to={topicLinks.reading}>深度解读</Link>
          <Link to={topicLinks.perspectives}>多视角解读</Link>
          <Link to={topicLinks.insights}>政策洞察</Link>
        </div>

        <div className="footer-column footer-about">
          <h2>关于</h2>
          <Link to="/about">关于读政</Link>
          <p>
            读政是独立研究与学习平台，不代表任何官方机构，不发布政策，也不提供官方解释。
          </p>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© 2026 读政 · 读懂政策，洞察变化。</span>
        <span>内容以公开资料为基础，引用均标注来源。</span>
      </div>
    </footer>
  );
}
