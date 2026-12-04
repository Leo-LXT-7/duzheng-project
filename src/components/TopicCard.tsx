import { Link } from "react-router-dom";
import type { Topic } from "../lib/types";
import { ArrowIcon } from "./Icons";

export default function TopicCard({ topic }: { topic: Topic }) {
  const isPublished = topic.status === "published";

  const content = (
    <>
      <div className="topic-card-top">
        <span className="topic-card-issue">专题 {topic.issue}</span>
        <span
          className={
            isPublished ? "status-pill is-live" : "status-pill is-upcoming"
          }
        >
          {isPublished ? "已发布" : "待更新"}
        </span>
      </div>
      <h3>{topic.title}</h3>
      <p className="topic-card-tagline">{topic.tagline}</p>
      <p className="topic-card-desc">{topic.description}</p>
      <div className="topic-card-foot">
        {isPublished ? (
          <span className="text-link">
            进入专题 <ArrowIcon size={14} />
          </span>
        ) : (
          <span className="topic-card-note">{topic.expectedNote}</span>
        )}
      </div>
    </>
  );

  if (!isPublished) {
    return <article className="topic-card is-upcoming">{content}</article>;
  }

  return (
    <Link to={`/topics/${topic.id}/overview`} className="topic-card">
      {content}
    </Link>
  );
}
