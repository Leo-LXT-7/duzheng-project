import { Link } from "react-router-dom";
import PageTitle from "../../components/PageTitle";
import SectionHeading from "../../components/SectionHeading";
import { ArrowIcon } from "../../components/Icons";
import { caseStudies } from "../../lib/thoughtContent";

const framework = [
  "现实问题",
  "历史环境",
  "现实约束",
  "政策选择",
  "实施过程",
  "实际结果",
  "历史反思",
];

export default function CasesPage() {
  return (
    <>
      <PageTitle title="决策复盘｜邓小平理论研究" />
      <section className="page-section thought-cases-page">
        <div className="container">
          <SectionHeading
            kicker="决策复盘 / CASE STUDIES"
            title="思想进入实践时，遇到了什么？"
            description="四个案例按统一框架展开：问题、环境、约束、选择、实施、结果、反思。我们既呈现成效，也呈现代价、争议与局限。"
          />

          <div className="thought-case-framework" aria-label="案例研究框架">
            {framework.map((step, index) => (
              <div key={step}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {step}
              </div>
            ))}
          </div>

          <div className="thought-case-list">
            {caseStudies.map((study, index) => (
              <article className="thought-case-entry" key={study.id}>
                <div className="thought-case-entry-side">
                  <span className="thought-case-entry-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{study.period}</span>
                  <span
                    className={
                      study.status === "complete"
                        ? "thought-status is-complete"
                        : "thought-status"
                    }
                  >
                    {study.status === "complete" ? "已完稿" : "研究中"}
                  </span>
                </div>
                <div className="thought-case-entry-main">
                  <h2>
                    <Link to={`/thought/cases/${study.id}`}>{study.title}</Link>
                  </h2>
                  <p className="thought-case-entry-subtitle">{study.subtitle}</p>
                  <p className="thought-case-entry-lead">{study.lead}</p>
                  <div className="thought-case-entry-stages">
                    {study.stages.slice(0, 4).map((stage) => (
                      <span key={stage.id}>{stage.title}</span>
                    ))}
                    <span>＋{Math.max(0, study.stages.length - 4)}</span>
                  </div>
                </div>
                <Link
                  to={`/thought/cases/${study.id}`}
                  className="thought-case-entry-action"
                >
                  进入复盘 <ArrowIcon size={14} />
                </Link>
              </article>
            ))}
          </div>

          <div className="thought-case-note">
            <span className="thought-label">写作原则 / PRINCIPLES</span>
            <div>
              <h3>不虚构决策过程，不把集体决策归因于个人</h3>
              <p>
                案例依据公开文献、政策文件与权威研究整理。对公开资料没有记载的会议细节、
                候选方案与个人心理，不作推测。结果部分同时呈现成效、困难与代价，
                避免把复杂历史写成单一成功叙事。
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
