import { Link } from "react-router-dom";
import PageTitle from "../../components/PageTitle";
import SectionHeading from "../../components/SectionHeading";
import { ArrowIcon } from "../../components/Icons";
import { problemStudies } from "../../lib/thoughtContent";

export default function ProblemsPage() {
  return (
    <>
      <PageTitle title="问题研究室｜邓小平理论研究" />
      <section className="page-section thought-problems-page">
        <div className="container">
          <SectionHeading
            kicker="问题研究室 / PROBLEM LAB"
            title="从今天的组织问题，回到经典思想"
            description="五个问题，不是五篇标准答案。每个问题都拆成定义、原因、相关原文、历史案例、分析框架与适用边界，帮助建立判断，而不是替代判断。"
          />

          <div className="thought-problem-list">
            {problemStudies.map((problem, index) => (
              <article className="thought-problem-entry" key={problem.id}>
                <span className="thought-problem-entry-index">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="thought-problem-entry-main">
                  <h2>
                    <Link to={`/thought/problems/${problem.id}`}>
                      {problem.question}
                    </Link>
                  </h2>
                  <p>{problem.lead}</p>
                  <div className="thought-problem-entry-meta">
                    <span>{problem.causes.length} 个原因维度</span>
                    <span>{problem.methods.length} 条思想方法</span>
                    <span>{problem.caseIds.length} 个历史案例</span>
                    <span>{problem.framework.length} 步分析框架</span>
                  </div>
                </div>
                <Link
                  to={`/thought/problems/${problem.id}`}
                  className="thought-problem-entry-action"
                >
                  进入研究 <ArrowIcon size={14} />
                </Link>
              </article>
            ))}
          </div>

          <div className="thought-problem-note">
            <span className="thought-label">使用边界 / BOUNDARIES</span>
            <div>
              <h3>历史经验不是当代政策要求</h3>
              <p>
                问题研究室把邓小平的思想方法用于分析当代组织问题，但两者处于不同历史条件。
                页面中的“现代组织”类比是研究性分析，不构成政策解释，也不意味着历史经验可以直接复制。
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
