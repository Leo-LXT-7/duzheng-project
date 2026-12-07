import { useMemo, useState } from "react";
import PageTitle from "../../components/PageTitle";
import SectionHeading from "../../components/SectionHeading";
import { ExternalIcon } from "../../components/Icons";
import { SourceList } from "../../components/thought/SourceRefs";
import {
  sourceLevelLabels,
  thoughtSources,
} from "../../lib/thoughtContent";

const levels = ["全部", "S1", "S2", "S3", "S4", "S5"] as const;

export default function ThoughtSourcesPage() {
  const [level, setLevel] = useState<(typeof levels)[number]>("全部");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const keyword = query.trim();
    return thoughtSources.filter((source) => {
      const levelMatch = level === "全部" || source.level === level;
      const textMatch =
        !keyword ||
        [source.title, source.author, source.institution, source.note]
          .filter(Boolean)
          .some((value) => value?.includes(keyword));
      return levelMatch && textMatch;
    });
  }, [level, query]);

  return (
    <>
      <PageTitle title="资料索引｜邓小平理论研究" />
      <section className="page-section thought-sources-page">
        <div className="container">
          <SectionHeading
            kicker="资料索引 / SOURCES"
            title="每条判断，都能回到一份资料"
            description="资料按来源性质分级，S1 经典原著、S2 正式文献、S3 权威研究、S4 学术研究、S5 补充资料。分级不代表所有结论都已验证。"
          />

          <div className="thought-source-toolbar">
            <div className="thought-source-filters" role="group" aria-label="资料级别筛选">
              {levels.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={item === level ? "is-active" : ""}
                  onClick={() => setLevel(item)}
                >
                  {item === "全部" ? "全部" : item}
                  {item !== "全部" && (
                    <em>{sourceLevelLabels[item]}</em>
                  )}
                </button>
              ))}
            </div>
            <label className="thought-source-search">
              <span className="sr-only">搜索资料</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="搜索标题、作者或机构"
              />
            </label>
          </div>

          <p className="thought-source-count">
            共 {filtered.length} 份资料
            {level !== "全部" ? `（${level}｜${sourceLevelLabels[level]}）` : ""}
          </p>

          <div className="thought-source-table">
            {filtered.map((source) => (
              <article className="thought-source-entry" key={source.id}>
                <span className="thought-source-entry-level">{source.level}</span>
                <div className="thought-source-entry-main">
                  <h2>
                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {source.title}
                      <ExternalIcon size={12} />
                    </a>
                  </h2>
                  <p className="thought-source-entry-meta">
                    {source.author ? `${source.author}｜` : ""}
                    {source.institution}｜{source.publishDate}｜
                    {sourceLevelLabels[source.level]}
                  </p>
                  {source.note && (
                    <p className="thought-source-entry-note">{source.note}</p>
                  )}
                </div>
                <span className="thought-source-entry-id">{source.id}</span>
              </article>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="thought-source-empty">
              <p>没有匹配的资料。尝试更换关键词或级别。</p>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => {
                  setLevel("全部");
                  setQuery("");
                }}
              >
                清除筛选
              </button>
            </div>
          )}

          <div className="thought-source-note">
            <span className="thought-label">使用说明 / NOTE</span>
            <div>
              <h3>资料层级说明来源性质，不替代验证</h3>
              <p>
                S1 为《邓小平文选》篇目，S2 为中央文件与正式文献，S3 为权威机构研究，
                S5 为历史报道与补充资料。转载页面可能变更，引用时应优先回溯原发机构
                或纸质版；具体到每一条引文，请使用页面中的“复制引文”功能保留出处。
              </p>
              <p>
                本轮尚未系统收录 S4 学术期刊论文；S4 筛选为空是真实状态，
                不使用低质量资料填充。
              </p>
              <SourceList
                sourceIds={["dxp-ps-031", "src-2024-decision"]}
                label="示例"
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
