import type { Source } from "../lib/types";
import { sourceTypeLabels } from "../lib/content";
import { formatDisplayDate } from "../lib/citation";
import { ExternalIcon } from "./Icons";

const verificationLabels: Record<Source["verification"], string> = {
  verified: "已核实·信息",
  partial: "部分核实",
  pending: "待核实",
};
const verificationDescriptions: Record<Source["verification"], string> = {
  verified: "核实对象：标题、作者、来源机构、发布日期与原始链接",
  partial: "部分信息尚未完成交叉核对",
  pending: "尚未完成核实",
};

interface SourceListProps {
  sources: Source[];
  compact?: boolean;
  showType?: boolean;
  emptyText?: string;
  highlightId?: string;
}

export default function SourceList({
  sources,
  compact = false,
  showType = true,
  emptyText = "本部分暂未关联资料。",
  highlightId,
}: SourceListProps) {
  if (sources.length === 0) {
    return <p className="muted-text">{emptyText}</p>;
  }

  return (
    <ul className={compact ? "source-list is-compact" : "source-list"}>
      {sources.map((source) => (
        <li
          key={source.id}
          id={compact ? undefined : source.id}
          className={
            highlightId === source.id
              ? "source-item is-highlighted"
              : "source-item"
          }
        >
          <div className="source-item-head">
            {showType && (
              <span className="source-type">{sourceTypeLabels[source.type]}</span>
            )}
            <span
              className={`verification-badge is-${source.verification}`}
              title={`核实状态：${verificationDescriptions[source.verification]}`}
            >
              {verificationLabels[source.verification]}
            </span>
          </div>
          <a
            href={source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="source-title"
          >
            {source.title}
            <ExternalIcon size={13} />
          </a>
          <p className="source-meta">
            {source.author ? `${source.author} · ` : ""}
            {source.institution} · {formatDisplayDate(source.publishDate)}
          </p>
          {!compact && source.lastCheckedAt && (
            <p className="source-checked">
              链接最近检查：{formatDisplayDate(source.lastCheckedAt)}
            </p>
          )}
          {!compact && source.note && (
            <p className="source-note">{source.note}</p>
          )}
          {!compact &&
            (Boolean(source.relatedChapterIds?.length) ||
              Boolean(source.relatedPerspectiveIds?.length)) && (
              <p className="source-relations">
                {source.relatedChapterIds?.length
                  ? `关联 ${source.relatedChapterIds.length} 个章节`
                  : ""}
                {source.relatedChapterIds?.length &&
                source.relatedPerspectiveIds?.length
                  ? " · "
                  : ""}
                {source.relatedPerspectiveIds?.length
                  ? `关联 ${source.relatedPerspectiveIds.length} 篇署名文章`
                  : ""}
              </p>
            )}
          {source.archiveUrl && (
            <p className="source-extra">
              备用链接：
              <a
                href={source.archiveUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                查看转载全文
              </a>
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
