import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { getThoughtSource } from "../../lib/thoughtContent";
import { sourceLevelLabels } from "../../lib/thoughtContent";
import { ExternalIcon } from "../Icons";

interface SourceTagProps {
  sourceId: string;
  compact?: boolean;
}

export function SourceTag({ sourceId, compact = false }: SourceTagProps) {
  const source = getThoughtSource(sourceId);
  if (!source) return null;
  return (
    <a
      className={compact ? "thought-source-tag is-compact" : "thought-source-tag"}
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      title={`${source.title}｜${source.institution}`}
    >
      <span className="thought-source-level" aria-hidden="true">
        {source.level}
      </span>
      <span>{compact ? source.title : source.institution}</span>
      <ExternalIcon size={10} />
    </a>
  );
}

interface SourceListProps {
  sourceIds: string[];
  label?: string;
  showLevel?: boolean;
}

export function SourceList({
  sourceIds,
  label = "依据",
  showLevel = true,
}: SourceListProps) {
  const sources = Array.from(new Set(sourceIds))
    .map((id) => getThoughtSource(id))
    .filter((source): source is NonNullable<typeof source> => Boolean(source));
  if (sources.length === 0) return null;

  return (
    <div className="thought-source-list">
      <span className="thought-source-list-label">{label}</span>
      <ul>
        {sources.map((source) => (
          <li key={source.id}>
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="thought-source-row"
            >
              {showLevel && (
                <span className="thought-source-level" aria-hidden="true">
                  {source.level}
                </span>
              )}
              <span className="thought-source-row-main">
                <strong>{source.title}</strong>
                <em>
                  {source.author ? `${source.author}｜` : ""}
                  {source.institution}｜{source.publishDate}
                  {sourceLevelLabels[source.level]
                    ? `｜${sourceLevelLabels[source.level]}`
                    : ""}
                </em>
              </span>
              <ExternalIcon size={11} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SourceLinks({
  sourceIds,
  label = "参见",
}: {
  sourceIds: string[];
  label?: string;
}) {
  const sources = Array.from(new Set(sourceIds))
    .map((id) => getThoughtSource(id))
    .filter((source): source is NonNullable<typeof source> => Boolean(source));
  if (sources.length === 0) return null;
  return (
    <p className="thought-inline-sources">
      <span>{label}</span>
      {sources.map((source) => (
        <a
          key={source.id}
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {source.institution}
          <ExternalIcon size={9} />
        </a>
      ))}
    </p>
  );
}

export function ClassicLink({
  classicId,
  children,
}: {
  classicId: string;
  children?: ReactNode;
}) {
  return (
    <Link className="thought-entity-link" to={`/thought/classics/${classicId}`}>
      {children ?? "查看经典精读"}
    </Link>
  );
}

export function CaseLink({
  caseId,
  children,
}: {
  caseId: string;
  children?: ReactNode;
}) {
  return (
    <Link className="thought-entity-link" to={`/thought/cases/${caseId}`}>
      {children ?? "查看决策复盘"}
    </Link>
  );
}
