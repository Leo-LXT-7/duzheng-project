import type { Interpretation, PolicyDocument, Source } from "../lib/types";
import { formatInterpretationCitation } from "../lib/citation";
import CopyButton from "./CopyButton";
import { ExternalIcon } from "./Icons";

interface InterpretationCardProps {
  interpretation: Interpretation;
  document: PolicyDocument;
  sources: Source[];
}

export default function InterpretationCard({
  interpretation,
  document,
  sources,
}: InterpretationCardProps) {
  const linkedSources = interpretation.sourceIds
    .map((id) => sources.find((source) => source.id === id))
    .filter((source): source is Source => Boolean(source));
  const documentSource = sources.find(
    (source) => source.id === document.sourceId,
  );

  const citation = documentSource
    ? formatInterpretationCitation(
        document,
        interpretation,
        documentSource.url,
      )
    : "";

  const textSections = [
    interpretation.title,
    "",
    `通俗释义：${interpretation.plain}`,
    `深层逻辑：${interpretation.logic}`,
    `现实背景：${interpretation.context}`,
    interpretation.history ? `历史对比：${interpretation.history}` : "",
    `研究依据：${interpretation.evidence}`,
  ].filter(Boolean);

  const plainText = textSections.join("\n");
  const citedText = `${plainText}\n\n引用：${citation}`;

  return (
    <article className="interpretation-card" id={interpretation.id}>
      <div className="interpretation-head">
        <span className="interpretation-label">
          <span className="label-mark" aria-hidden="true" />
          读政解读
        </span>
        <div className="dimension-tags" aria-label="分析维度">
          {interpretation.dimensions.map((dimension) => (
            <span key={dimension}>{dimension}</span>
          ))}
        </div>
      </div>

      <h3>{interpretation.title}</h3>

      <div className="interpretation-body">
        <section>
          <h4>通俗释义</h4>
          <p>{interpretation.plain}</p>
        </section>
        <section>
          <h4>深层逻辑</h4>
          <p>{interpretation.logic}</p>
        </section>
        <section>
          <h4>现实背景</h4>
          <p>{interpretation.context}</p>
        </section>
        {interpretation.history && (
          <section>
            <h4>历史对比</h4>
            <p>{interpretation.history}</p>
          </section>
        )}
        <section>
          <h4>研究依据</h4>
          <p>{interpretation.evidence}</p>
          {linkedSources.length > 0 && (
            <ul className="inline-source-links">
              {linkedSources.map((source) => (
                <li key={source.id}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {source.title}
                    <ExternalIcon size={12} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <footer className="interpretation-foot">
        <span className="interpretation-footnote">
          原文与解读分栏呈现；本卡为研究者分析，不代表官方解释。
        </span>
        <div className="interpretation-actions">
          <CopyButton text={plainText} label="复制解读" variant="ghost" />
          <CopyButton text={citedText} label="带出处复制" variant="inline" />
        </div>
      </footer>
    </article>
  );
}
