import { Link } from "react-router-dom";
import CopyButton from "../components/CopyButton";
import { ExternalIcon } from "../components/Icons";
import PageTitle from "../components/PageTitle";
import SectionHeading from "../components/SectionHeading";
import { useTopicContext } from "../hooks/useTopicContext";
import { insightCategoryLabels, getParagraph } from "../lib/content";
import { formatDocumentCitation } from "../lib/citation";
import type {
  ChangeInsight,
  Insight,
  InsightCategory,
  OpportunityInsight,
  PolicyDocument,
  SoeInsight,
  Source,
  WritingInsight,
} from "../lib/types";

const categoryOrder: InsightCategory[] = [
  "change",
  "opportunity",
  "soe",
  "writing",
];

function sourceLinks(sourceIds: string[], sources: Source[]) {
  const linked = sourceIds
    .map((id) => sources.find((source) => source.id === id))
    .filter((source): source is Source => Boolean(source));
  if (linked.length === 0) return null;
  return (
    <span className="insight-source-links">
      {linked.map((source) => (
        <a
          key={source.id}
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {source.institution}
          <ExternalIcon size={11} />
        </a>
      ))}
    </span>
  );
}

function insightText(insight: Insight, sources: Source[]): string {
  const parts: string[] = [insight.title, "", insight.summary];
  if (insight.category === "change") {
    parts.push(
      "",
      `历史表述：${insight.historical}`,
      `当前表述：${insight.current}`,
      `可验证的变化：${insight.verifiableChange}`,
      `背景：${insight.background}`,
      `可能影响：${insight.impact}`,
      `阅读提示：${insight.caveat}`,
    );
  }
  if (insight.category === "opportunity") {
    parts.push(
      "",
      `政策依据：${insight.policyBasis}`,
      `相关领域：${insight.fields.join("、")}`,
      `适用条件：${insight.conditions}`,
      `潜在影响：${insight.impact}`,
      `约束与不确定性：${insight.constraints}`,
    );
  }
  if (insight.category === "soe") {
    parts.push(
      "",
      insight.explicitBasis ? `文件明确要求：${insight.explicitBasis}` : "",
      `研究启示：${insight.implication}`,
      `可对照行动：${insight.actions.join("；")}`,
      `注意：${insight.caveat}`,
    );
  }
  if (insight.category === "writing") {
    parts.push(
      "",
      `核心论点：${insight.coreArguments.join("；")}`,
      `政策依据：${insight.policyBasis}`,
      `分析框架：${insight.framework
        .map((item) => `${item.label}——${item.body}`)
        .join("；")}`,
      `提纲：${insight.outline.join("；")}`,
      `引用说明：${insight.citationNote}`,
    );
  }
  const linked = insight.sourceIds
    .map((id) => sources.find((source) => source.id === id))
    .filter((source): source is Source => Boolean(source));
  if (linked.length > 0) {
    parts.push(
      "",
      `资料依据：${linked
        .map(
          (source) =>
            `《${source.title}》，${source.institution}，${source.publishDate}，${source.url}`,
        )
        .join("；")}`,
    );
  }
  parts.push("", "—— 读政研究分析，不代表官方解释。");
  return parts.filter((part) => part !== "").join("\n");
}

function ChangeCard({
  insight,
  sources,
}: {
  insight: ChangeInsight;
  sources: Source[];
}) {
  return (
    <article className="insight-card" id={insight.id}>
      <header className="insight-card-head">
        <span className="insight-category">政策新变化</span>
        <h3>{insight.title}</h3>
        <p>{insight.summary}</p>
      </header>

      <div className="compare-grid">
        <div className="compare-column is-history">
          <span className="compare-label">历史表述</span>
          <p>{insight.historical}</p>
          {insight.historicalSourceId &&
            sourceLinks([insight.historicalSourceId], sources)}
        </div>
        <div className="compare-column is-current">
          <span className="compare-label">当前表述</span>
          <p>{insight.current}</p>
          {sourceLinks([insight.currentSourceId], sources)}
        </div>
      </div>

      <dl className="insight-fields">
        <div>
          <dt>可验证的变化</dt>
          <dd>{insight.verifiableChange}</dd>
        </div>
        <div>
          <dt>变化的背景</dt>
          <dd>{insight.background}</dd>
        </div>
        <div>
          <dt>可能产生的影响</dt>
          <dd>{insight.impact}</dd>
        </div>
      </dl>

      <div className="caveat-box">
        <strong>阅读提示</strong>
        <p>{insight.caveat}</p>
      </div>

      <footer className="insight-card-foot">
        <div className="tag-row">
          {insight.tags?.map((tag) => <span key={tag}>{tag}</span>)}
        </div>
        <CopyButton
          text={insightText(insight, sources)}
          label="复制本条"
          variant="ghost"
        />
      </footer>
    </article>
  );
}

function OpportunityCard({
  insight,
  sources,
}: {
  insight: OpportunityInsight;
  sources: Source[];
}) {
  return (
    <article className="insight-card" id={insight.id}>
      <header className="insight-card-head">
        <span className="insight-category">战略机遇</span>
        <h3>{insight.title}</h3>
        <p>{insight.summary}</p>
      </header>

      <blockquote className="policy-quote">
        <span>政策依据</span>
        <p>{insight.policyBasis}</p>
        {sourceLinks(insight.sourceIds, sources)}
      </blockquote>

      <div className="tag-row field-tags">
        {insight.fields.map((field) => (
          <span key={field}>{field}</span>
        ))}
      </div>

      <dl className="insight-fields">
        <div>
          <dt>适用条件</dt>
          <dd>{insight.conditions}</dd>
        </div>
        <div>
          <dt>潜在影响</dt>
          <dd>{insight.impact}</dd>
        </div>
        <div>
          <dt>约束与不确定性</dt>
          <dd>{insight.constraints}</dd>
        </div>
      </dl>

      <footer className="insight-card-foot">
        <span className="insight-footnote">
          潜在机遇不等于确定的政策支持、投资收益或资源配置承诺。
        </span>
        <CopyButton
          text={insightText(insight, sources)}
          label="复制本条"
          variant="ghost"
        />
      </footer>
    </article>
  );
}

function SoeCard({
  insight,
  sources,
}: {
  insight: SoeInsight;
  sources: Source[];
}) {
  const explicit = insight.relation === "explicit";
  return (
    <article className="insight-card" id={insight.id}>
      <header className="insight-card-head">
        <div className="insight-labels">
          <span className="insight-category">国企关联</span>
          <span
            className={
              explicit ? "relation-badge is-explicit" : "relation-badge"
            }
          >
            {explicit ? "文件明确要求" : "研究启示"}
          </span>
        </div>
        <h3>{insight.title}</h3>
        <p>{insight.summary}</p>
      </header>

      {insight.explicitBasis && (
        <blockquote className="policy-quote">
          <span>原文依据</span>
          <p>{insight.explicitBasis}</p>
          {sourceLinks(insight.sourceIds, sources)}
        </blockquote>
      )}

      <div className="soe-implication">
        <h4>{explicit ? "对国企工作的含义" : "研究启示"}</h4>
        <p>{insight.implication}</p>
      </div>

      <div className="soe-actions">
        <h4>可对照的行动</h4>
        <ul>
          {insight.actions.map((action) => (
            <li key={action}>{action}</li>
          ))}
        </ul>
      </div>

      <div className="caveat-box">
        <strong>注意</strong>
        <p>{insight.caveat}</p>
      </div>

      <footer className="insight-card-foot">
        <div className="tag-row">
          {insight.tags?.map((tag) => <span key={tag}>{tag}</span>)}
        </div>
        <CopyButton
          text={insightText(insight, sources)}
          label="复制本条"
          variant="ghost"
        />
      </footer>
    </article>
  );
}

function ExcerptQuote({
  paragraphId,
  note,
  document,
  sources,
}: {
  paragraphId: string;
  note?: string;
  document: PolicyDocument;
  sources: Source[];
}) {
  const paragraph = getParagraph(document, paragraphId);
  if (!paragraph) return null;
  const text = paragraph.text;
  const short = text.length > 260 ? `${text.slice(0, 260)}…` : text;
  const documentSource = sources.find(
    (source) => source.id === document.sourceId,
  );
  const citation = documentSource
    ? formatDocumentCitation(document, documentSource.url)
    : "";
  return (
    <blockquote className="excerpt-quote">
      <div className="excerpt-head">
        <span>原文摘录</span>
        {note && <em>{note}</em>}
      </div>
      <p>{short}</p>
      {text.length > 260 && (
        <details>
          <summary>展开原文</summary>
          <p>{text}</p>
        </details>
      )}
      <div className="excerpt-actions">
        <CopyButton text={text} label="复制原文" variant="ghost" />
        {citation && (
          <CopyButton
            text={`${text}\n\n出处：${citation}`}
            label="带出处复制"
            variant="ghost"
          />
        )}
      </div>
      {sourceLinks([document.sourceId], sources)}
    </blockquote>
  );
}

function WritingCard({
  insight,
  document,
  sources,
}: {
  insight: WritingInsight;
  document: PolicyDocument;
  sources: Source[];
}) {
  return (
    <article className="insight-card writing-card" id={insight.id}>
      <header className="insight-card-head">
        <span className="insight-category">文稿参考</span>
        <h3>{insight.title}</h3>
        <p>{insight.summary}</p>
      </header>

      <div className="excerpt-list">
        {insight.originalExcerpts.map((excerpt) => (
          <ExcerptQuote
            key={excerpt.paragraphId}
            paragraphId={excerpt.paragraphId}
            note={excerpt.note}
            document={document}
            sources={sources}
          />
        ))}
      </div>

      <div className="writing-block">
        <h4>核心论点</h4>
        <ul className="analysis-list">
          {insight.coreArguments.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="writing-block">
        <h4>分析框架</h4>
        <div className="framework-grid">
          {insight.framework.map((item) => (
            <div key={item.label}>
              <strong>{item.label}</strong>
              <p>{item.body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="writing-block">
        <h4>参考提纲</h4>
        <ol className="analysis-list is-numbered">
          {insight.outline.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </div>

      <div className="citation-note">
        <strong>引用说明</strong>
        <p>{insight.citationNote}</p>
      </div>

      <footer className="insight-card-foot">
        <span className="insight-footnote">
          本模块定位为资料研究与写作辅助，不自动代写完整公文，不冒充领导身份。
        </span>
        <CopyButton
          text={insightText(insight, sources)}
          label="复制素材"
          variant="ghost"
        />
      </footer>
    </article>
  );
}

export default function InsightsPage() {
  const bundle = useTopicContext();
  const { topic, insights, sources, document } = bundle;

  const counts = categoryOrder.reduce(
    (accumulator, category) => {
      accumulator[category] = insights.filter(
        (item) => item.category === category,
      ).length;
      return accumulator;
    },
    {} as Record<InsightCategory, number>,
  );

  return (
    <>
      <PageTitle title={`${topic.shortTitle} · 政策洞察`} />
      <section className="page-section insights-page">
        <div className="container">
          <header className="module-intro">
            <span className="kicker">政策洞察 / INSIGHTS</span>
            <h1>从文件表述，到国企工作的现实问题。</h1>
            <p>
              本模块把原文、公开解读与研究分析放在一起，聚焦政策变化、潜在机遇、
              国企关联和文稿参考四个方向。所有判断标注依据，区分“文件明确要求”与“研究启示”。
            </p>
          </header>

          <nav className="insight-subnav" aria-label="政策洞察分类">
            {categoryOrder.map((category, index) => {
              const meta = insightCategoryLabels[category];
              return (
                <a key={category} href={`#${category}`}>
                  <span className="subnav-index">0{index + 1}</span>
                  <span className="subnav-body">
                    <strong>{meta.title}</strong>
                    <em>{meta.description}</em>
                  </span>
                  <span className="subnav-count">{counts[category]}</span>
                </a>
              );
            })}
          </nav>

          <section className="insight-section" id="change">
            <SectionHeading
              kicker="01 / CHANGES"
              title="政策新变化"
              description="对照历史文件与当前文件，识别可验证的表述变化、背景与可能影响。不因措辞不同直接认定政策发生实质性改变。"
            />
            <div className="insight-list">
              {insights
                .filter(
                  (insight): insight is ChangeInsight =>
                    insight.category === "change",
                )
                .map((insight) => (
                  <ChangeCard
                    key={insight.id}
                    insight={insight}
                    sources={sources}
                  />
                ))}
            </div>
          </section>

          <section className="insight-section" id="opportunity">
            <SectionHeading
              kicker="02 / OPPORTUNITIES"
              title="战略机遇"
              description="研究文件涉及的发展方向与潜在机遇，同时说明适用条件、约束与不确定性。"
            />
            <div className="insight-list">
              {insights
                .filter(
                  (insight): insight is OpportunityInsight =>
                    insight.category === "opportunity",
                )
                .map((insight) => (
                  <OpportunityCard
                    key={insight.id}
                    insight={insight}
                    sources={sources}
                  />
                ))}
            </div>
          </section>

          <section className="insight-section" id="soe">
            <SectionHeading
              kicker="03 / SOE RELEVANCE"
              title="国企关联"
              description="站在国有企业综合管理场景，区分文件明确涉及的要求与基于公开资料提出的研究启示。"
            />
            <div className="insight-list">
              {insights
                .filter(
                  (insight): insight is SoeInsight =>
                    insight.category === "soe",
                )
                .map((insight) => (
                  <SoeCard
                    key={insight.id}
                    insight={insight}
                    sources={sources}
                  />
                ))}
            </div>
          </section>

          <section className="insight-section" id="writing">
            <SectionHeading
              kicker="04 / WRITING"
              title="文稿参考"
              description="为国企办公室综合文秘人员提供原文摘录、分析框架、提纲与引用信息。支持复制与带出处复制。"
            />
            <div className="insight-list">
              {insights
                .filter(
                  (insight): insight is WritingInsight =>
                    insight.category === "writing",
                )
                .map((insight) => (
                  <WritingCard
                    key={insight.id}
                    insight={insight}
                    document={document}
                    sources={sources}
                  />
                ))}
            </div>
            <div className="writing-disclaimer">
              <strong>使用边界</strong>
              <p>
                文稿参考以公开资料研究和写作辅助为定位，不自动生成完整公文，
                不冒充领导身份，不生成未经核实的政策表态。正式文稿请以权威文件原文为准。
              </p>
              <Link to={`/topics/${topic.id}/sources`} className="text-link">
                查阅专题资料库
              </Link>
            </div>
          </section>
        </div>
      </section>
    </>
  );
}
