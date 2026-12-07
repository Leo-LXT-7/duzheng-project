import type { EvidenceStage } from "../../lib/thoughtTypes";
import { SourceLinks } from "./SourceRefs";

export default function EvidenceChain({
  stages,
  title = "思想证据链",
  intro = "从历史问题到适用边界：一个重要判断如何被证据支撑，又在哪些条件下需要修正。",
}: {
  stages: EvidenceStage[];
  title?: string;
  intro?: string;
}) {
  return (
    <section className="thought-evidence" aria-label={title}>
      <header className="thought-evidence-head">
        <span className="thought-label">EVIDENCE CHAIN</span>
        <h2>{title}</h2>
        <p>{intro}</p>
      </header>
      <ol className="thought-evidence-list">
        {stages.map((stage, index) => (
          <li key={stage.id} className={`thought-evidence-item is-${stage.id}`}>
            <span className="thought-evidence-index" aria-hidden="true">
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className="thought-evidence-body">
              <h3>{stage.title}</h3>
              <p>{stage.body}</p>
              <SourceLinks sourceIds={stage.sourceIds} label="依据" />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
