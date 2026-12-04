import type { Chapter, Source, TopicBundle } from "../lib/types";
import { formatDocumentCitation } from "../lib/citation";
import CopyButton from "./CopyButton";
import SourceList from "./SourceList";

export interface OutlineItem {
  id: string;
  label: string;
}

interface ReadingRailProps {
  bundle: TopicBundle;
  chapter: Chapter;
  outline: OutlineItem[];
  activeSection: string;
  chapterSources: Source[];
  documentUrl: string;
}

export default function ReadingRail({
  bundle,
  chapter,
  outline,
  activeSection,
  chapterSources,
  documentUrl,
}: ReadingRailProps) {
  const citation = formatDocumentCitation(
    bundle.document,
    documentUrl,
    chapter,
  );

  return (
    <div className="reading-rail-inner">
      <section className="rail-card">
        <h2>本章目录</h2>
        <nav className="rail-toc" aria-label="本章目录">
          {outline.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={activeSection === item.id ? "is-active" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </section>

      <section className="rail-card">
        <h2>资料与依据</h2>
        <SourceList
          sources={chapterSources}
          compact
          showType={false}
          emptyText="本章暂无单独关联资料，可查阅专题资料库。"
        />
        <CopyButton
          text={citation}
          label="复制本章引用"
          variant="inline"
          className="rail-copy"
        />
      </section>

      <section className="rail-card rail-card-muted">
        <h2>阅读说明</h2>
        <p>
          原文以衬线字体呈现，解读以无衬线字体呈现。点击原文旁的复制按钮，
          可获取原文或带出处文本。
        </p>
      </section>
    </div>
  );
}
