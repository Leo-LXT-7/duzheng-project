import { Link } from "react-router-dom";
import PageTitle from "../../components/PageTitle";
import SectionHeading from "../../components/SectionHeading";
import { ArrowIcon, BookIcon } from "../../components/Icons";
import { classicStudies } from "../../lib/thoughtContent";

export default function ClassicsPage() {
  return (
    <>
      <PageTitle title="经典精读｜邓小平理论研究" />
      <section className="page-section thought-classics-page">
        <div className="container">
          <SectionHeading
            kicker="经典精读 / CLOSE READING"
            title="四篇文献，四种进入思想的方式"
            description="不是摘录名言，而是重建每篇文献的问题、判断、论据与实践指向。原文引用与读政解读在版式上分开，重要判断都附证据链。"
          />

          <div className="thought-classic-list">
            {classicStudies.map((classic, index) => (
              <article className="thought-classic-entry" key={classic.id}>
                <div className="thought-classic-entry-meta">
                  <span className="thought-classic-entry-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{classic.archive.dateLabel}</span>
                  <span>{classic.archive.words}</span>
                </div>
                <div className="thought-classic-entry-main">
                  <h2>
                    <Link to={`/thought/classics/${classic.id}`}>
                      {classic.title}
                    </Link>
                  </h2>
                  <p className="thought-classic-entry-subtitle">
                    {classic.subtitle}
                  </p>
                  <p className="thought-classic-entry-lead">{classic.lead}</p>
                  <div className="thought-classic-entry-tags">
                    <span>{classic.archive.sourceLabel}</span>
                    {classic.propositions.slice(0, 2).map((item) => (
                      <span key={item.title}>{item.title}</span>
                    ))}
                  </div>
                </div>
                <Link
                  to={`/thought/classics/${classic.id}`}
                  className="thought-classic-entry-action"
                  aria-label={`阅读《${classic.title}》精读`}
                >
                  <BookIcon size={18} />
                  进入精读
                  <ArrowIcon size={14} />
                </Link>
              </article>
            ))}
          </div>

          <div className="thought-reading-note">
            <span className="thought-label">阅读方法 / HOW TO READ</span>
            <div>
              <h3>先看原文，再看重建</h3>
              <p>
                每篇精读先给出文献档案与历史背景，再列出核心命题和原文引文。
                “论证结构重建”是读政的研究性解释，用来说明这篇文献如何从问题走向结论，
                不是邓小平本人的写作提纲。
              </p>
              <p>
                阅读时可以先只看原文引文，形成自己的判断，再对照读政的解读与研究者笔记。
                如果不同意某条解释，证据链提供了回到原文与历史资料的路径。
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
