import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ChapterNav from "../components/ChapterNav";
import CopyButton from "../components/CopyButton";
import FontSizeControl from "../components/FontSizeControl";
import { CloseIcon, ListIcon } from "../components/Icons";
import InterpretationCard from "../components/InterpretationCard";
import PageTitle from "../components/PageTitle";
import ReadingRail, { type OutlineItem } from "../components/ReadingRail";
import { useTopicContext } from "../hooks/useTopicContext";
import {
  countWords,
  coverageLabels,
  estimateReadingMinutes,
  getChapter,
  getChapterInterpretations,
  getNextChapter,
  getPreviousChapter,
} from "../lib/content";
import { formatDisplayDate, formatDocumentCitation } from "../lib/citation";
import {
  FONT_SCALE_STEPS,
  getFontScale,
  getReadingPosition,
  saveReadingPosition,
  setFontScale as persistFontScale,
} from "../lib/storage";
import type {
  Chapter,
  Interpretation,
  Paragraph,
  PolicyDocument,
  Source,
} from "../lib/types";

interface ParagraphBlockProps {
  paragraph: Paragraph;
  chapter: Chapter;
  policyDocument: PolicyDocument;
  documentUrl: string;
  sectionLabel?: string;
  interpretations: Interpretation[];
  sources: Source[];
  mode: "compare" | "original";
}

function ParagraphBlock({
  paragraph,
  chapter,
  policyDocument,
  documentUrl,
  sectionLabel,
  interpretations,
  sources,
  mode,
}: ParagraphBlockProps) {
  const anchored = interpretations.filter(
    (item) => item.anchorParagraphId === paragraph.id,
  );
  const citation = formatDocumentCitation(
    policyDocument,
    documentUrl,
    chapter,
    sectionLabel,
  );

  return (
    <div className="paragraph-group">
      <div className="original-paragraph" id={paragraph.id}>
        <p>{paragraph.text}</p>
        <div className="paragraph-tools">
          <CopyButton text={paragraph.text} label="复制原文" variant="ghost" />
          <CopyButton
            text={`${paragraph.text}\n\n出处：${citation}`}
            label="带出处复制"
            variant="ghost"
          />
        </div>
      </div>
      {mode === "compare" &&
        anchored.map((interpretation) => (
          <InterpretationCard
            key={interpretation.id}
            interpretation={interpretation}
            document={policyDocument}
            sources={sources}
          />
        ))}
    </div>
  );
}

export default function ReadingPage() {
  const bundle = useTopicContext();
  const {
    topic,
    document: policyDocument,
    interpretations,
    sources,
  } = bundle;
  const { chapterId } = useParams();
  const navigate = useNavigate();

  const lastPosition = getReadingPosition(topic.id);
  const fallbackChapterId =
    lastPosition?.chapterId ?? policyDocument.chapters[0].id;
  const chapter =
    (chapterId ? getChapter(policyDocument, chapterId) : undefined) ??
    getChapter(policyDocument, fallbackChapterId) ??
    policyDocument.chapters[0];

  const [mode, setMode] = useState<"compare" | "original">("compare");
  const [fontScale, setFontScale] = useState(() => getFontScale());
  const [activeSection, setActiveSection] = useState("");
  const [drawer, setDrawer] = useState<"chapters" | "sources" | null>(null);
  const [progress, setProgress] = useState(0);
  const chaptersButtonRef = useRef<HTMLButtonElement>(null);
  const sourcesButtonRef = useRef<HTMLButtonElement>(null);
  const chaptersDrawerRef = useRef<HTMLElement>(null);
  const sourcesDrawerRef = useRef<HTMLElement>(null);
  const chapterTitleRef = useRef<HTMLHeadingElement>(null);
  const focusChapterAfterNavigation = useRef(false);

  const isFirstChapter = chapter.id === policyDocument.chapters[0].id;
  const chapterInterpretations = getChapterInterpretations(
    interpretations,
    chapter.id,
  );
  const previousChapter = getPreviousChapter(policyDocument, chapter.id);
  const nextChapter = getNextChapter(policyDocument, chapter.id);
  const block = policyDocument.blocks.find((item) =>
    item.chapterIds.includes(chapter.id),
  );
  const coverage = coverageLabels[chapter.coverage];

  const chapterText = [
    ...chapter.introParagraphs.map((paragraph) => paragraph.text),
    ...chapter.sections.flatMap((section) =>
      section.paragraphs.map((paragraph) => paragraph.text),
    ),
  ].join("");
  const chapterMinutes = estimateReadingMinutes(chapterText);
  const chapterChars = countWords(chapterText);

  const outline = useMemo<OutlineItem[]>(() => {
    const items: OutlineItem[] = [];
    if (isFirstChapter && policyDocument.preamble.length > 0) {
      items.push({ id: "document-preamble", label: "开头语" });
    }
    if (chapter.introParagraphs.length > 0) {
      items.push({ id: `${chapter.id}-intro`, label: "本章导读" });
    }
    for (const section of chapter.sections) {
      items.push({
        id: section.id,
        label: `${section.label} ${section.navTitle}`,
      });
    }
    return items;
  }, [chapter, isFirstChapter, policyDocument.preamble.length]);

  const chapterSourceIds = new Set<string>([
    policyDocument.sourceId,
    ...chapterInterpretations.flatMap((item) => item.sourceIds),
  ]);
  const chapterSources = sources.filter(
    (source) =>
      chapterSourceIds.has(source.id) ||
      source.relatedChapterIds?.includes(chapter.id),
  );
  const documentUrl =
    sources.find((source) => source.id === policyDocument.sourceId)?.url ??
    sources[0]?.url ??
    "";

  useEffect(() => {
    if (!chapterId || !getChapter(policyDocument, chapterId)) {
      navigate(`/topics/${topic.id}/reading/${chapter.id}`, { replace: true });
    }
  }, [chapterId, chapter.id, navigate, policyDocument, topic.id]);

  useEffect(() => {
    setActiveSection(outline[0]?.id ?? chapter.id);
    setDrawer(null);
  }, [chapter.id, outline]);

  useEffect(() => {
    saveReadingPosition(topic.id, {
      chapterId: chapter.id,
      sectionId: activeSection || undefined,
    });
  }, [topic.id, chapter.id, activeSection]);

  useEffect(() => {
    function onScroll() {
      const max =
        window.document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [chapter.id]);

  useEffect(() => {
    const elements = outline
      .map((item) => window.document.getElementById(item.id))
      .filter((element): element is HTMLElement => Boolean(element));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top,
          );
        if (visible[0]) {
          setActiveSection(visible[0].target.id);
        }
      },
      { rootMargin: "-160px 0px -62% 0px", threshold: [0, 1] },
    );

    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [outline]);

  useEffect(() => {
    if (!focusChapterAfterNavigation.current) return;
    focusChapterAfterNavigation.current = false;
    const timer = window.setTimeout(() => {
      chapterTitleRef.current?.focus();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [chapter.id]);

  useEffect(() => {
    if (!drawer) return;
    const panel =
      drawer === "chapters"
        ? chaptersDrawerRef.current
        : sourcesDrawerRef.current;
    const trigger =
      drawer === "chapters"
        ? chaptersButtonRef.current
        : sourcesButtonRef.current;
    if (!panel) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function getFocusable() {
      return Array.from(
        panel!.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter(
        (element) =>
          element.getClientRects().length > 0 &&
          element.getAttribute("aria-hidden") !== "true",
      );
    }

    const initial =
      panel.querySelector<HTMLElement>(".drawer-head button") ??
      getFocusable()[0];
    const focusTimer = window.setTimeout(() => initial?.focus(), 0);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setDrawer(null);
        return;
      }
      if (event.key !== "Tab") return;

      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (!active || !panel!.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }
      if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [drawer]);

  function handleChapterDrawerNavigate(nextChapterId: string) {
    if (nextChapterId !== chapter.id) {
      focusChapterAfterNavigation.current = true;
    }
    setDrawer(null);
  }

  function handleFontChange(next: number) {
    setFontScale(next);
    persistFontScale(next);
  }

  return (
    <>
      <PageTitle title={`${topic.shortTitle} · ${chapter.title}`} />
      <section
        className="page-section reading-page"
        style={
          {
            "--reading-size": `${FONT_SCALE_STEPS[fontScale].value}px`,
          } as CSSProperties
        }
      >
        <div className="reading-progress" aria-hidden="true">
          <span style={{ width: `${progress}%` }} />
        </div>

        <div
          className="container reading-layout"
          inert={drawer !== null ? true : undefined}
        >
          <aside className="reading-sidebar" aria-label="章节目录">
            <div className="sidebar-sticky">
              <div className="sidebar-head">
                <span className="kicker">目录 / CONTENTS</span>
                <p>{policyDocument.shortTitle}全文</p>
              </div>
              <ChapterNav
                bundle={bundle}
                currentChapterId={chapter.id}
              />
            </div>
          </aside>

          <article className="reading-main">
            <header className="chapter-header">
              <div className="chapter-kicker">
                <span>{block?.label ?? "第三板块"}</span>
                <span className={`coverage-badge is-${coverage.tone}`}>
                  {coverage.label}
                </span>
              </div>
              <h1 ref={chapterTitleRef} tabIndex={-1}>
                {chapter.number ? `${chapter.number}、` : ""}
                {chapter.title}
              </h1>
              {chapter.editorialTitle && (
                <p className="editorial-note">
                  本节标题为编者所加；原文中该部分未单独编章。
                </p>
              )}
              <p className="chapter-summary">{chapter.summary}</p>
              <div className="chapter-meta">
                <span>{chapterChars} 字原文</span>
                <span className="meta-dot" aria-hidden="true" />
                <span>约 {chapterMinutes} 分钟</span>
                <span className="meta-dot" aria-hidden="true" />
                <span>{chapterInterpretations.length} 篇解读</span>
              </div>
              <p className="coverage-inline">
                {chapterInterpretations.length > 0
                  ? `本章已完成 ${chapterInterpretations.length} 篇重点段落解读，其余原文保留，解读持续补充中。`
                  : "本章原文已完整收录，解读尚在研究中；未完成的解读不以低质量内容填充。"}
              </p>
            </header>

            <div className="reading-toolbar">
              <div className="mode-toggle" role="group" aria-label="阅读模式">
                <button
                  type="button"
                  className={mode === "compare" ? "is-active" : undefined}
                  onClick={() => setMode("compare")}
                  aria-pressed={mode === "compare"}
                >
                  对照阅读
                </button>
                <button
                  type="button"
                  className={mode === "original" ? "is-active" : undefined}
                  onClick={() => setMode("original")}
                  aria-pressed={mode === "original"}
                >
                  仅原文
                </button>
              </div>
              <div className="reading-tools">
                <button
                  ref={chaptersButtonRef}
                  type="button"
                  className="mobile-tool-button"
                  aria-expanded={drawer === "chapters"}
                  aria-controls="reading-chapters-drawer"
                  onClick={() => setDrawer("chapters")}
                >
                  <ListIcon size={16} /> 目录
                </button>
                <FontSizeControl value={fontScale} onChange={handleFontChange} />
                <button
                  ref={sourcesButtonRef}
                  type="button"
                  className="mobile-tool-button"
                  aria-expanded={drawer === "sources"}
                  aria-controls="reading-sources-drawer"
                  onClick={() => setDrawer("sources")}
                >
                  资料
                </button>
              </div>
            </div>

            {mode === "original" && chapterInterpretations.length > 0 && (
              <div className="mode-note">
                当前为原文模式，已隐藏 {chapterInterpretations.length} 篇解读。
                <button type="button" onClick={() => setMode("compare")}>
                  切换回对照
                </button>
              </div>
            )}

            {isFirstChapter && policyDocument.preamble.length > 0 && (
              <section className="reading-section" id="document-preamble">
                <div className="section-head">
                  <span className="section-label">开头语</span>
                  <h2>文件开头语</h2>
                </div>
                <div className="original-label">文件原文</div>
                {policyDocument.preamble.map((paragraph) => (
                  <ParagraphBlock
                    key={paragraph.id}
                    paragraph={paragraph}
                    chapter={chapter}
                    policyDocument={policyDocument}
                    documentUrl={documentUrl}
                    sectionLabel="开头语"
                    interpretations={interpretations}
                    sources={sources}
                    mode={mode}
                  />
                ))}
              </section>
            )}

            {chapter.introParagraphs.length > 0 && (
              <section
                className="reading-section chapter-intro-section"
                id={`${chapter.id}-intro`}
              >
                <div className="section-head">
                  <span className="section-label">导读</span>
                  <h2>本章导读</h2>
                </div>
                <div className="original-label">文件原文</div>
                {chapter.introParagraphs.map((paragraph) => (
                  <ParagraphBlock
                    key={paragraph.id}
                    paragraph={paragraph}
                    chapter={chapter}
                    policyDocument={policyDocument}
                    documentUrl={documentUrl}
                    interpretations={interpretations}
                    sources={sources}
                    mode={mode}
                  />
                ))}
              </section>
            )}

            {chapter.sections.map((section) => (
              <section
                className="reading-section"
                id={section.id}
                key={section.id}
              >
                <div className="section-head">
                  <span className="section-label">{section.label}</span>
                  <h2>{section.heading ?? section.navTitle}</h2>
                  {!section.heading && (
                    <span className="editorial-tag">编者提要</span>
                  )}
                </div>
                <div className="original-label">文件原文</div>
                {section.paragraphs.map((paragraph) => (
                  <ParagraphBlock
                    key={paragraph.id}
                    paragraph={paragraph}
                    chapter={chapter}
                    policyDocument={policyDocument}
                    documentUrl={documentUrl}
                    sectionLabel={`${section.label}“${section.navTitle}”`}
                    interpretations={interpretations}
                    sources={sources}
                    mode={mode}
                  />
                ))}
              </section>
            ))}

            {chapter.sections.length === 0 &&
              chapter.introParagraphs.length === 0 && (
                <p className="muted-text">本章暂无正文内容。</p>
              )}

            <div className="chapter-source-note">
              <strong>原文来源</strong>
              <p>
                《{policyDocument.title}》，新华社
                {formatDisplayDate(policyDocument.publishedAt)} 受权发布。平台仅对转载提取造成的标点格式作规范化处理，不改动文字。
              </p>
              {documentUrl && (
                <a
                  href={documentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  查看原文
                </a>
              )}
            </div>

            <nav className="chapter-pager" aria-label="章节翻页">
              {previousChapter ? (
                <Link
                  to={`/topics/${topic.id}/reading/${previousChapter.id}`}
                  className="pager-link pager-prev"
                >
                  <span>上一章</span>
                  <strong>
                    {previousChapter.number
                      ? `${previousChapter.number}、`
                      : ""}
                    {previousChapter.title}
                  </strong>
                </Link>
              ) : (
                <span />
              )}
              {nextChapter ? (
                <Link
                  to={`/topics/${topic.id}/reading/${nextChapter.id}`}
                  className="pager-link pager-next"
                >
                  <span>下一章</span>
                  <strong>
                    {nextChapter.number ? `${nextChapter.number}、` : ""}
                    {nextChapter.title}
                  </strong>
                </Link>
              ) : (
                <span />
              )}
            </nav>

            <div className="reading-footer-links">
              <Link to={`/topics/${topic.id}/overview`} className="text-link">
                返回专题概览
              </Link>
              <Link
                to={`/topics/${topic.id}/perspectives`}
                className="text-link"
              >
                阅读多视角解读
              </Link>
            </div>
          </article>

          <aside className="reading-rail" aria-label="资料与依据">
            <div className="rail-sticky">
              <ReadingRail
                bundle={bundle}
                chapter={chapter}
                outline={outline}
                activeSection={activeSection}
                chapterSources={chapterSources}
                documentUrl={documentUrl}
              />
            </div>
          </aside>
        </div>

        {drawer && (
          <button
            type="button"
            className="drawer-backdrop"
            aria-label="关闭面板"
            tabIndex={-1}
            onClick={() => setDrawer(null)}
          />
        )}

        <aside
          ref={chaptersDrawerRef}
          id="reading-chapters-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reading-chapters-title"
          className={
            drawer === "chapters"
              ? "mobile-drawer mobile-drawer-chapters is-open"
              : "mobile-drawer mobile-drawer-chapters"
          }
          aria-hidden={drawer !== "chapters"}
          inert={drawer !== "chapters" ? true : undefined}
        >
          <div className="drawer-head">
            <h2 id="reading-chapters-title">章节目录</h2>
            <button
              type="button"
              aria-label="关闭目录"
              onClick={() => setDrawer(null)}
            >
              <CloseIcon />
            </button>
          </div>
          <ChapterNav
            bundle={bundle}
            currentChapterId={chapter.id}
            onNavigate={handleChapterDrawerNavigate}
          />
        </aside>

        <aside
          ref={sourcesDrawerRef}
          id="reading-sources-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reading-sources-title"
          className={
            drawer === "sources"
              ? "mobile-drawer mobile-drawer-sources is-open"
              : "mobile-drawer mobile-drawer-sources"
          }
          aria-hidden={drawer !== "sources"}
          inert={drawer !== "sources" ? true : undefined}
        >
          <div className="drawer-head">
            <h2 id="reading-sources-title">资料与依据</h2>
            <button
              type="button"
              aria-label="关闭资料"
              onClick={() => setDrawer(null)}
            >
              <CloseIcon />
            </button>
          </div>
          <ReadingRail
            bundle={bundle}
            chapter={chapter}
            outline={outline}
            activeSection={activeSection}
            chapterSources={chapterSources}
            documentUrl={documentUrl}
          />
        </aside>
      </section>
    </>
  );
}
