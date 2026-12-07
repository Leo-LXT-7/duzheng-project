import { Link } from "react-router-dom";
import PageTitle from "../../components/PageTitle";
import SectionHeading from "../../components/SectionHeading";
import { ArrowIcon, BookIcon } from "../../components/Icons";
import ModuleGlyph from "../../components/thought/ModuleGlyph";
import SystemGrid from "../../components/thought/SystemGrid";
import {
  caseStudies,
  classicStudies,
  problemStudies,
  thoughtSection,
  thoughtSystems,
  thoughtTopic,
} from "../../lib/thoughtContent";

const evidenceSteps = [
  "历史问题",
  "原始文献",
  "思想逻辑",
  "历史实践",
  "研究结论",
  "适用边界",
];

export default function ThoughtHomePage() {
  const firstProblem = problemStudies[0];
  return (
    <>
      <PageTitle title="思想理论研究" />
      <section className="page-section thought-home">
        <div className="container">
          <section className="thought-systems" id="systems">
            <SectionHeading
              kicker={thoughtSection.systemsKicker}
              title={thoughtSection.systemsTitle}
              description={thoughtSection.systemsDescription}
            />
            <SystemGrid systems={thoughtSystems} />
            <p className="thought-systems-note">{thoughtSection.systemsNote}</p>
          </section>

          <section className="thought-opening">
            <div className="thought-opening-main">
              <span className="thought-label">研究问题 / RESEARCH QUESTION</span>
              <h2>思想如何形成，又如何进入实践？</h2>
              <p>
                我们不把理论当作结论的集合，而把它当作一个不断面对现实问题的过程。
                先看历史问题，再看原始文献如何回答；先看思想逻辑，再看实践如何检验；
                最后看哪些经验仍然有效，哪些条件已经改变。
              </p>
            </div>
            <ol className="thought-opening-steps" aria-label="研究路径">
              {evidenceSteps.map((step, index) => (
                <li key={step}>
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  {step}
                </li>
              ))}
            </ol>
          </section>

          <section className="thought-modules">
            <SectionHeading
              kicker="研究入口 / MODULES"
              title="六个模块，一条从原文到现实的路径"
              description="每个模块都可以独立阅读，也可以按“全景—精读—演化—复盘—问题—对照”的顺序进入。"
            />
            <div className="thought-module-list">
              {thoughtTopic.modules.map((module, index) => (
                <Link
                  key={module.id}
                  to={`/thought/${module.path}`}
                  className="thought-module-row"
                >
                  <span className="thought-module-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="thought-module-main">
                    <span className="thought-module-title">
                      <ModuleGlyph moduleId={module.id} />
                      <strong>{module.title}</strong>
                    </span>
                    <em>{module.question}</em>
                  </span>
                  <span className="thought-module-desc">{module.description}</span>
                  <span className="thought-module-count">{module.count}</span>
                  <ArrowIcon size={15} />
                </Link>
              ))}
            </div>
          </section>

          <section className="thought-featured-classics">
            <SectionHeading
              kicker="经典精读 / CLOSE READING"
              title="从四篇文献开始"
              description="每篇都按“档案—背景—问题—命题—论证—影响—边界”展开，原文引用可复制、可追溯。"
              action={
                <Link to="/thought/classics" className="text-link">
                  全部经典精读 <ArrowIcon size={14} />
                </Link>
              }
            />
            <div className="thought-classic-grid">
              {classicStudies.map((classic, index) => (
                <Link
                  key={classic.id}
                  to={`/thought/classics/${classic.id}`}
                  className="thought-classic-card"
                >
                  <span className="thought-classic-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="thought-classic-date">
                    {classic.archive.dateLabel}
                  </span>
                  <h3>{classic.title}</h3>
                  <p>{classic.subtitle}</p>
                  <span className="thought-classic-meta">
                    {classic.archive.words}｜{classic.archive.sourceLabel}
                  </span>
                  <span className="thought-classic-arrow">
                    <BookIcon size={15} />
                    进入精读
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {firstProblem && (
            <section className="thought-problem-teaser">
              <div className="thought-problem-teaser-main">
                <span className="thought-label">问题研究室 / PROBLEM LAB</span>
                <h2>{firstProblem.question}</h2>
                <p>
                  历史经验不能直接回答今天的问题，但可以提供分析框架。
                  问题研究室不提供万能答案，而是把问题拆开，标出证据、条件与边界。
                </p>
                <Link
                  to={`/thought/problems/${firstProblem.id}`}
                  className="button button-primary"
                >
                  进入问题研究 <ArrowIcon size={15} />
                </Link>
              </div>
              <div className="thought-problem-teaser-list">
                {problemStudies.map((problem, index) => (
                  <Link
                    key={problem.id}
                    to={`/thought/problems/${problem.id}`}
                    className="thought-problem-row"
                  >
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {problem.question}
                    <ArrowIcon size={13} />
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section className="thought-cases-strip">
            <div className="thought-cases-strip-head">
              <span className="thought-label">决策复盘 / CASES</span>
              <h2>思想进入实践时，遇到了什么？</h2>
              <Link to="/thought/cases" className="text-link">
                查看四个案例 <ArrowIcon size={14} />
              </Link>
            </div>
            <div className="thought-case-mini-grid">
              {caseStudies.map((study) => (
                <Link
                  key={study.id}
                  to={`/thought/cases/${study.id}`}
                  className="thought-case-mini"
                >
                  <span>{study.period}</span>
                  <h3>{study.title}</h3>
                  <p>{study.subtitle}</p>
                </Link>
              ))}
            </div>
          </section>

          <section className="thought-method-note">
            <div>
              <span className="thought-label">研究边界 / BOUNDARIES</span>
              <h2>我们展示证据，也展示不确定性。</h2>
            </div>
            <div>
              <p>
                原文引用以《邓小平文选》和正式文献为准；研究分析统一标注为“读政解读”。
                图谱中的关系、案例中的因果解释、问题研究中的框架，都是研究性判断，不是官方结论。
              </p>
              <p>
                未完成或证据不足的部分会明确标注，不用空洞表述填充。读政是独立研究平台，
                不代表任何官方机构。
              </p>
            </div>
          </section>
        </div>
      </section>
    </>
  );
}
