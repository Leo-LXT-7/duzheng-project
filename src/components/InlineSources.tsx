import type { Source } from "../lib/types";
import { ExternalIcon } from "./Icons";

interface InlineSourcesProps {
  sourceIds?: string[];
  sources: Source[];
  label?: string;
}

export default function InlineSources({
  sourceIds,
  sources,
  label = "依据",
}: InlineSourcesProps) {
  if (!sourceIds || sourceIds.length === 0) return null;
  const linked = sourceIds
    .map((id) => sources.find((source) => source.id === id))
    .filter((source): source is Source => Boolean(source));
  if (linked.length === 0) return null;

  return (
    <p className="inline-sources">
      <span>{label}</span>
      {linked.map((source) => (
        <a
          key={source.id}
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
        >
          {source.institution}
          <ExternalIcon size={10} />
        </a>
      ))}
    </p>
  );
}
