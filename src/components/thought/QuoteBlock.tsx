import type { Quote } from "../../lib/thoughtTypes";
import { getThoughtSource } from "../../lib/thoughtContent";
import CopyButton from "../CopyButton";

export default function QuoteBlock({
  quote,
  showMeta = true,
}: {
  quote: Quote;
  showMeta?: boolean;
}) {
  const source = getThoughtSource(quote.sourceId);
  const citation = source
    ? `“${quote.text}”\n——${source.author ? source.author + "：" : ""}《${source.title}》，${source.institution}，${source.publishDate}，${source.url}`
    : `“${quote.text}”`;

  return (
    <figure className="thought-quote">
      <blockquote>
        <p>{quote.text}</p>
      </blockquote>
      {showMeta && (
        <figcaption>
          <span className="thought-quote-source">
            {source?.author ? `${source.author}｜` : ""}
            {source?.title ?? "原文"}
            {quote.locator ? `｜${quote.locator}` : ""}
          </span>
          <CopyButton text={citation} label="复制引文" variant="inline" />
        </figcaption>
      )}
    </figure>
  );
}
