import { useState } from "react";
import PageTitle from "../components/PageTitle";
import SourceList from "../components/SourceList";
import { SearchIcon } from "../components/Icons";
import { useTopicContext } from "../hooks/useTopicContext";
import { sourceTypeLabels } from "../lib/content";
import type { SourceType } from "../lib/types";

export default function TopicSourcesPage() {
  const bundle = useTopicContext();
  const { topic, sources } = bundle;
  const [type, setType] = useState<SourceType | "all">("all");
  const [query, setQuery] = useState("");

  const types = Array.from(new Set(sources.map((source) => source.type)));
  const normalizedQuery = query.trim().toLowerCase();
  const filtered = sources.filter((source) => {
    if (type !== "all" && source.type !== type) return false;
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

  const verifiedCount = sources.filter(
    (source) => source.verification === "verified",
  ).length;

  return (
    <>
      <PageTitle title={`${topic.shortTitle} · 专题资料库`} />
      <section className="page-section topic-sources-page">
        <div className="container">
          <header className="module-intro">
            <span className="kicker">专题资料库 / SOURCES</span>
            <h1>每一项解读，都可以回到原始资料。</h1>
            <p>
              资料库是四大核心模块的证据基础，收录文件原文、中央领导署名文章、
              权威解读、评论及历史政策文件，并标注核实状态与关联章节。
            </p>
          </header>

          <div className="source-stats">
            <div>
              <strong>{sources.length}</strong>
              <span>份资料</span>
            </div>
            <div>
              <strong>{types.length}</strong>
              <span>种类型</span>
            </div>
            <div>
              <strong>{verifiedCount}</strong>
              <span>份信息已核实</span>
            </div>
            <div>
              <strong>100%</strong>
              <span>附原始链接</span>
            </div>
          </div>

          <div className="source-toolbar">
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
              <span className="sr-only">在资料库中搜索</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜索标题、作者、机构"
              />
            </label>
          </div>

          <p className="source-result-count">
            共 {filtered.length} 份资料
            {type !== "all" && ` · ${sourceTypeLabels[type]}`}
            {query && ` · 关键词“${query}”`}
          </p>

          <SourceList
            sources={filtered}
            emptyText="没有符合筛选条件的资料。"
          />

          <div className="coverage-note">
            <strong>核实说明</strong>
            <p>
              标注“已核实·信息”的资料，表示标题、作者、来源机构、发布日期与原始链接
              已与权威发布交叉核对，不代表对资料观点的认可，也不代表每条分析结论都已复核。转载页面可能变更，引用时建议优先使用中国政府网、
              新华社、人民日报等原始来源。
            </p>
            <p>
              资料库仅收录公开资料；不接入国企内部敏感或涉密材料。
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
