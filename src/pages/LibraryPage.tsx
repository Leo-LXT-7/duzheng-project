import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PageTitle from "../components/PageTitle";
import SourceList from "../components/SourceList";
import { ArrowIcon, SearchIcon } from "../components/Icons";
import {
  getAllSources,
  getPublishedTopics,
  sourceTypeLabels,
} from "../lib/content";
import type { SourceType } from "../lib/types";

export default function LibraryPage() {
  const [searchParams] = useSearchParams();
  const highlightId = searchParams.get("source") ?? undefined;
  const [type, setType] = useState<SourceType | "all">("all");
  const [topicId, setTopicId] = useState("all");
  const [query, setQuery] = useState("");

  const sources = getAllSources();
  const topics = getPublishedTopics();
  const types = Array.from(new Set(sources.map((source) => source.type)));
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = sources.filter((source) => {
    if (type !== "all" && source.type !== type) return false;
    if (topicId !== "all" && !source.topicIds.includes(topicId)) return false;
    if (!normalizedQuery) return true;
    return [
      source.title,
      source.author ?? "",
      source.institution,
      source.note ?? "",
    ]
      .join(" ")
      .toLowerCase()
      .includes(normalizedQuery);
  });

  useEffect(() => {
    if (!highlightId) return;
    const timer = window.setTimeout(() => {
      const target = window.document.getElementById(highlightId);
      target?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [highlightId]);

  return (
    <>
      <PageTitle title="政策资料库" />
      <section className="page-hero">
        <div className="container">
          <span className="kicker">政策资料库 / POLICY SOURCE LIBRARY</span>
          <h1>所有研究，回到可核实的来源。</h1>
          <p className="page-hero-desc">
            本资料库收录首发政策专题的文件原文、中央领导署名文章、权威解读、评论与历史政策文件。
            思想研究的资料另见思想资料索引。
          </p>
          <div className="page-hero-meta">
            <span>{sources.length} 份资料</span>
            <span className="meta-dot" aria-hidden="true" />
            <span>{types.length} 种类型</span>
            <span className="meta-dot" aria-hidden="true" />
            <span>全部附原始链接</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="source-toolbar library-toolbar">
            <div className="filter-chips" role="group" aria-label="资料类型筛选">
              <button
                type="button"
                className={type === "all" ? "is-active" : undefined}
                onClick={() => setType("all")}
              >
                全部 <span>{sources.length}</span>
              </button>
              {types.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={type === item ? "is-active" : undefined}
                  onClick={() => setType(item)}
                >
                  {sourceTypeLabels[item]}{" "}
                  <span>
                    {sources.filter((source) => source.type === item).length}
                  </span>
                </button>
              ))}
            </div>
            <label className="source-search">
              <SearchIcon size={15} />
              <span className="sr-only">搜索资料库</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜索标题、作者、机构"
              />
            </label>
          </div>

          {topics.length > 1 && (
            <div className="filter-chips topic-filter">
              <button
                type="button"
                className={topicId === "all" ? "is-active" : undefined}
                onClick={() => setTopicId("all")}
              >
                全部专题
              </button>
              {topics.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  className={topicId === topic.id ? "is-active" : undefined}
                  onClick={() => setTopicId(topic.id)}
                >
                  {topic.shortTitle}
                </button>
              ))}
            </div>
          )}

          <p className="source-result-count">
            共 {filtered.length} 份资料
            {type !== "all" && ` · ${sourceTypeLabels[type]}`}
            {query && ` · 关键词“${query}”`}
          </p>

          <SourceList
            sources={filtered}
            highlightId={highlightId}
            emptyText="没有符合筛选条件的资料。"
          />

          <div className="coverage-note">
            <strong>使用说明</strong>
            <p>
              本资料库是政策专题解读与洞察的证据基础。引用资料时请遵守相关版权和使用要求，
              并优先链接原始发布机构。标注“已核实·信息”指标题、作者、来源机构、发布日期与原始链接已核对，
              不代表对资料观点的认可，也不代表每条分析结论都已复核。
            </p>
            <p>
              思想研究的资料来源另见
              <Link to="/thought/sources" className="text-link">
                思想资料索引 <ArrowIcon size={12} />
              </Link>
              。
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
