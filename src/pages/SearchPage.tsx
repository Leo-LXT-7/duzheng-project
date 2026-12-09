import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PageTitle from "../components/PageTitle";
import { ArrowIcon, SearchIcon } from "../components/Icons";
import { searchContent, tokenizeQuery, typeOrder } from "../lib/search";
import type { SearchRecord } from "../lib/types";

const suggestions = [
  "习近平党建思想",
  "一把手",
  "国有企业",
  "三不腐",
  "政绩观",
  "署名文章",
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (terms.length === 0) return <>{text}</>;
  const pattern = new RegExp(
    `(${terms.map(escapeRegExp).join("|")})`,
    "gi",
  );
  const parts = text.split(pattern);
  const lowerTerms = new Set(terms.map((term) => term.toLowerCase()));
  return (
    <>
      {parts.map((part, index) =>
        lowerTerms.has(part.toLowerCase()) ? (
          <mark key={index}>{part}</mark>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const [input, setInput] = useState(query);
  const [typeFilter, setTypeFilter] = useState<"all" | SearchRecord["type"]>(
    "all",
  );
  const results = useMemo(() => searchContent(query), [query]);
  const terms = tokenizeQuery(query);

  useEffect(() => {
    setInput(query);
  }, [query]);

  const availableTypes = typeOrder.filter((type) =>
    results.some((result) => result.type === type),
  );
  const filtered =
    typeFilter === "all"
      ? results
      : results.filter((result) => result.type === typeFilter);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = input.trim();
    setSearchParams(trimmed ? { q: trimmed } : {});
    setTypeFilter("all");
  }

  return (
    <>
      <PageTitle title={query ? `搜索：${query}` : "政策专题搜索"} />
      <section className="page-hero search-hero">
        <div className="container">
          <span className="kicker">政策专题搜索 / SEARCH</span>
          <h1>在首发政策专题中，检索原文、解读与资料。</h1>
          <form className="search-form" onSubmit={handleSubmit} role="search">
            <SearchIcon size={20} />
            <input
              type="search"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="输入关键词，如“习近平党建思想”“一把手”“国有企业”"
              aria-label="在首发政策专题中搜索"
              autoFocus
            />
            <button type="submit" className="button button-primary">
              搜索
            </button>
          </form>
          <p className="search-scope-note">
            当前检索范围：已发布的政策专题，暂不包含思想研究内容。
            <Link to="/thought/sources">进入思想资料索引 <ArrowIcon size={12} /></Link>
          </p>
          <div className="search-suggestions">
            <span>试试：</span>
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  setInput(suggestion);
                  setSearchParams({ q: suggestion });
                  setTypeFilter("all");
                }}
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section search-section">
        <div className="container">
          {!query ? (
            <div className="search-empty">
              <h2>搜索范围</h2>
              <div className="search-scope-grid">
                <div>
                  <strong>文件原文</strong>
                  <p>按段落检索《决定》全文，直接跳到对应章节。</p>
                </div>
                <div>
                  <strong>深度解读</strong>
                  <p>检索释义、逻辑、背景与历史对比。</p>
                </div>
                <div>
                  <strong>多视角</strong>
                  <p>检索中央领导署名文章的作者、观点与增量信息。</p>
                </div>
                <div>
                  <strong>政策洞察</strong>
                  <p>检索政策变化、战略机遇、国企关联与文稿参考。</p>
                </div>
                <div>
                  <strong>资料库</strong>
                  <p>检索资料来源的标题、作者、机构与说明。</p>
                </div>
              </div>
              <p className="search-hint">
                提示：按 <kbd>/</kbd> 或 <kbd>Ctrl K</kbd> 可随时打开搜索。
              </p>
            </div>
          ) : (
            <>
              <div className="search-result-head">
                <div>
                  <h2>
                    “{query}” 的搜索结果
                  </h2>
                  <p>
                    共 {results.length} 条
                    {typeFilter !== "all" && `，当前显示 ${filtered.length} 条`}
                  </p>
                </div>
                <Link to="/topics" className="text-link">
                  浏览专题 <ArrowIcon size={14} />
                </Link>
              </div>

              {availableTypes.length > 1 && (
                <div className="filter-chips search-filters">
                  <button
                    type="button"
                    className={typeFilter === "all" ? "is-active" : undefined}
                    onClick={() => setTypeFilter("all")}
                  >
                    全部 <span>{results.length}</span>
                  </button>
                  {availableTypes.map((type) => (
                    <button
                      key={type}
                      type="button"
                      className={typeFilter === type ? "is-active" : undefined}
                      onClick={() => setTypeFilter(type)}
                    >
                      {type}{" "}
                      <span>
                        {results.filter((result) => result.type === type).length}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              {filtered.length === 0 ? (
                <div className="search-empty">
                  <h2>没有找到相关内容</h2>
                  <p>
                    可以尝试更短的关键词，或检查输入是否有误。当前搜索只覆盖已发布的政策专题，暂不包含思想研究内容。
                  </p>
                  <div className="search-empty-actions">
                    <Link to="/thought/sources" className="button button-secondary">
                      思想资料索引 <ArrowIcon size={14} />
                    </Link>
                    <Link to="/topics" className="text-link">
                      浏览专题库 <ArrowIcon size={14} />
                    </Link>
                  </div>
                </div>
              ) : (
                <ul className="search-results">
                  {filtered.map((result) => (
                    <li key={result.id} className="search-result">
                      <div className="search-result-top">
                        <span className={`result-type type-${result.type}`}>
                          {result.type}
                        </span>
                        {result.sourceIds && result.sourceIds.length > 0 && (
                          <span className="result-source-count">
                            {result.sourceIds.length} 份资料依据
                          </span>
                        )}
                      </div>
                      <Link to={result.href} className="search-result-title">
                        <Highlight text={result.title} terms={terms} />
                      </Link>
                      <p className="search-result-snippet">
                        <Highlight text={result.snippet} terms={terms} />
                      </p>
                      <Link to={result.href} className="search-result-link">
                        打开 <ArrowIcon size={12} />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
