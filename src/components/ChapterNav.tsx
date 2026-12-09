import { Link } from "react-router-dom";
import type { TopicBundle } from "../lib/types";
import { getChapterInterpretations } from "../lib/content";

interface ChapterNavProps {
  bundle: TopicBundle;
  currentChapterId: string;
  onNavigate?: (chapterId: string) => void;
}

export default function ChapterNav({
  bundle,
  currentChapterId,
  onNavigate,
}: ChapterNavProps) {
  return (
    <>
      <nav className="chapter-nav" aria-label="章节目录">
        {bundle.document.blocks.map((block) => (
          <div className="chapter-group" key={block.id}>
            <span className="chapter-group-label">{block.label}</span>
            {block.chapterIds.map((chapterId) => {
              const chapter = bundle.document.chapters.find(
                (item) => item.id === chapterId,
              );
              if (!chapter) return null;
              const count = getChapterInterpretations(
                bundle.interpretations,
                chapter.id,
              ).length;
              const isCurrent = chapter.id === currentChapterId;
              return (
                <Link
                  key={chapter.id}
                  to={`/topics/${bundle.topic.id}/reading/${chapter.id}`}
                  className={
                    isCurrent ? "chapter-link is-current" : "chapter-link"
                  }
                  aria-current={isCurrent ? "page" : undefined}
                  onClick={() => onNavigate?.(chapter.id)}
                >
                  <span className="chapter-link-number">
                    {chapter.number ?? "·"}
                  </span>
                  <span className="chapter-link-body">
                    <strong>{chapter.title}</strong>
                    <em>
                      {count > 0
                        ? `${count} 篇解读`
                        : chapter.coverage === "researching"
                          ? "研究中"
                          : "原文"}
                    </em>
                  </span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <p className="chapter-nav-note">
        第一至第八部分为原文编号；标「·」的单元为本站阅读导航划分，标题为编者所加。
      </p>
    </>
  );
}
