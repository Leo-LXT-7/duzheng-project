import type { ResearcherNotes as Notes } from "../../lib/thoughtTypes";

const sections = [
  {
    key: "discoveries" as const,
    index: "01",
    title: "新发现",
  },
  {
    key: "connections" as const,
    index: "02",
    title: "关键联系",
  },
  {
    key: "boundaries" as const,
    index: "03",
    title: "研究边界",
  },
  {
    key: "questions" as const,
    index: "04",
    title: "继续思考",
  },
];

export default function ResearcherNotes({ notes }: { notes: Notes }) {
  return (
    <section className="thought-notes" aria-label="研究者笔记">
      <header className="thought-notes-head">
        <span className="thought-label">RESEARCHER'S NOTES</span>
        <h2>研究者笔记</h2>
        <p>以下为读政研究记录，不是原文观点，也不替代读者自己的判断。</p>
      </header>
      <div className="thought-notes-grid">
        {sections.map((section) => {
          const items = notes[section.key];
          if (!items || items.length === 0) return null;
          return (
            <article className="thought-note" key={section.key}>
              <span className="thought-note-index">{section.index}</span>
              <h3>{section.title}</h3>
              <ul>
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
}
