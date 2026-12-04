import type {
  Chapter,
  Interpretation,
  PolicyDocument,
  Source,
} from "./types";

export function formatDisplayDate(value: string): string {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return value;
  return `${match[1]}年${Number(match[2])}月${Number(match[3])}日`;
}

export function formatSourceCitation(source: Source): string {
  const author = source.author ? `${source.author}：` : "";
  return `${author}《${source.title}》，《${source.institution}》，${formatDisplayDate(
    source.publishDate,
  )}，${source.url}`;
}

export function formatDocumentCitation(
  document: PolicyDocument,
  sourceUrl: string,
  chapter?: Chapter,
  sectionLabel?: string,
): string {
  const part = chapter
    ? chapter.number
      ? `第${chapter.number}部分“${chapter.title}”`
      : `“${chapter.title}”`
    : "";
  const section = sectionLabel ? `，${sectionLabel}` : "";
  return `《${document.title}》${part}${section}，${formatDisplayDate(
    document.adoptedAt,
  )}通过，新华社${formatDisplayDate(document.publishedAt)}受权发布，${sourceUrl}`;
}

export function formatInterpretationCitation(
  document: PolicyDocument,
  interpretation: Interpretation,
  sourceUrl: string,
): string {
  const chapter = document.chapters.find(
    (item) => item.id === interpretation.chapterId,
  );
  const chapterLabel = chapter
    ? chapter.number
      ? `第${chapter.number}部分`
      : `“${chapter.title}”`
    : "";
  return `读政研究：《${interpretation.title}》，解读对象为《${document.title}》${chapterLabel}，${sourceUrl}`;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textarea);
      return ok;
    } catch {
      return false;
    }
  }
}
