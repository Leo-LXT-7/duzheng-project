import { Link } from "react-router-dom";
import PageTitle from "../../components/PageTitle";
import SectionHeading from "../../components/SectionHeading";
import { ArrowIcon } from "../../components/Icons";
import { comparisonStudies } from "../../lib/thoughtContent";

export default function CrossEraPage() {
  return (
    <>
      <PageTitle title="跨时代研究｜邓小平理论研究" />
      <section className="page-section thought-cross-page">
        <div className="container">
          <SectionHeading
            kicker="跨时代研究 / CROSS-ERA"
            title="哪些思想仍在延续，哪些条件已经改变？"
            description="把历史文本与当代正式文件放在同一张桌上，比较概念、判断与条件的异同。不是制造关联，而是辨认关联的边界。"
          />

          <div className="thought-cross-list">
            {comparisonStudies.map((study, index) => (
              <article className="thought-cross-entry" key={study.id}>
                <span className="thought-cross-entry-index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="thought-cross-entry-main">
                  <span className="thought-label">{study.theme}</span>
                  <h2>
                    <Link to={`/thought/cross-era/${study.id}`}>
                      {study.title}
                    </Link>
                  </h2>
                  <p>{study.subtitle}</p>
                  <div className="thought-cross-entry-sides">
                    <span>
                      <em>历史</em>
                      {study.historical.title}
                    </span>
                    <ArrowIcon size={14} />
                    <span>
                      <em>当代</em>
                      {study.contemporary.title}
                    </span>
                  </div>
                </div>
                <div className="thought-cross-entry-meta">
                  <span>{study.continuities.length} 条延续</span>
                  <span>{study.differences.length} 个差异</span>
                  <Link to={`/thought/cross-era/${study.id}`}>
                    进入对照 <ArrowIcon size={13} />
                  </Link>
                </div>
              </article>
            ))}
          </div>

          <div className="thought-cross-note">
            <span className="thought-label">方法说明 / METHOD</span>
            <div>
              <h3>比较的是文本与条件，不是给历史人物“打分”</h3>
              <p>
                跨时代研究只比较公开文本中的概念、判断与政策表述，不推测个人意图，
                不把当代文件中的集体决策归因于历史人物。历史条件与当代条件不同，
                相似表述不等于相同含义。
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
