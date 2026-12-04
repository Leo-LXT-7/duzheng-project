import { Link } from "react-router-dom";
import PageTitle from "../components/PageTitle";

export default function NotFoundPage() {
  return (
    <>
      <PageTitle title="页面未找到" />
      <section className="status-page">
        <div className="container narrow">
          <span className="kicker">404 / NOT FOUND</span>
          <h1>没有找到这个页面。</h1>
          <p>链接可能已经变更，或地址输入有误。</p>
          <div className="status-actions">
            <Link to="/" className="button button-primary">
              返回首页
            </Link>
            <Link to="/topics" className="text-link">
              浏览专题库
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
