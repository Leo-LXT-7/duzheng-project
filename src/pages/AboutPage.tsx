import { Link } from "react-router-dom";
import PageTitle from "../components/PageTitle";
import SectionHeading from "../components/SectionHeading";
import { ArrowIcon } from "../components/Icons";

const contentTypes = [
  {
    index: "01",
    title: "文件原文",
    body: "以新华社受权发布文本为准，完整收录，不改写、不删改引文。",
  },
  {
    index: "02",
    title: "官方公开解读",
    body: "中央领导署名文章、新闻发布会、权威评论等公开材料，标注作者与出处。",
  },
  {
    index: "03",
    title: "基于证据的研究分析",
    body: "读政研究团队基于原文和公开资料的分析，明确标注为“读政解读”或“读政研究分析”。",
  },
  {
    index: "04",
    title: "尚待验证的推论",
    body: "在资料不足时保留判断，标注不确定性；不以推测填充事实空白。",
  },
  {
    index: "05",
    title: "面向实际工作的参考性启示",
    body: "面向国企工作场景的研究启示，不等同于政策要求，也不构成投资或经营建议。",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageTitle title="关于读政" />
      <section className="page-hero about-hero">
        <div className="container">
          <span className="kicker">关于读政 / ABOUT</span>
          <h1>读懂政策，洞察变化。</h1>
          <p className="page-hero-desc">
            读政是一款面向国企及公共组织管理人员的政策学习、深度研究与工作辅助平台。
            以重要文件解读为入口，以思想研究为知识基础，以治理实践和工作参考为最终价值。
          </p>
          <div className="page-hero-meta">
            <span>独立研究与学习平台</span>
            <span className="meta-dot" aria-hidden="true" />
            <span>V1.0</span>
            <span className="meta-dot" aria-hidden="true" />
            <span>2026.12.04</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container about-layout">
          <article className="about-main">
            <section className="content-block" id="position">
              <SectionHeading
                kicker="01 / POSITION"
                title="产品定位"
                description="不是资讯门户，也不是通用 AI 工具，而是围绕重要文件的政策研究产品。"
              />
              <p className="lead-paragraph">
                读政围绕“读懂—读深—读广—读出价值”的认知链路组织内容：
                先帮助用户建立对整份文件的全局认识，再逐章理解表述背后的思想与逻辑，
                然后对照不同中央领导和权威部门的公开解读，最后落到国企工作和文稿准备的实际价值。
              </p>
              <div className="about-two-col">
                <div className="about-list-card">
                  <h3>读政是什么</h3>
                  <ul>
                    <li>面向国企综合文秘及管理人员的政策研究平台。</li>
                    <li>以重要文件为入口的深度阅读与研究工具。</li>
                    <li>强调原文、出处、可追溯性的资料型产品。</li>
                    <li>提供多视角对照与工作参考，而不是单一结论。</li>
                  </ul>
                </div>
                <div className="about-list-card is-muted">
                  <h3>读政不是什么</h3>
                  <ul>
                    <li>不是官方政策发布或解释平台。</li>
                    <li>不是新闻聚合或政务资讯门户。</li>
                    <li>不是简单的政策摘要工具。</li>
                    <li>不是自动生成公文或冒充领导身份的工具。</li>
                    <li>不是通用 AI 聊天机器人。</li>
                  </ul>
                </div>
              </div>
            </section>

            <section className="content-block" id="method">
              <SectionHeading
                kicker="02 / METHOD"
                title="五类内容，清晰区分"
                description="统一内容原则：通俗而不浅薄，深刻而不晦涩，分析而不臆测。"
              />
              <div className="content-type-list">
                {contentTypes.map((type) => (
                  <div className="content-type-row" key={type.index}>
                    <span>{type.index}</span>
                    <div>
                      <strong>{type.title}</strong>
                      <p>{type.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="content-block" id="path">
              <SectionHeading
                kicker="03 / PATH"
                title="认知链路"
                description="四大模块不是内容分类，而是从理解文件到联系实际工作的完整过程。"
              />
              <div className="about-path-grid">
                <div>
                  <span>01</span>
                  <strong>读懂</strong>
                  <p>概览：这份文件讲了什么？</p>
                </div>
                <div>
                  <span>02</span>
                  <strong>读深</strong>
                  <p>深度解读：为什么这样讲？</p>
                </div>
                <div>
                  <span>03</span>
                  <strong>读广</strong>
                  <p>多视角：不同人从哪些角度解读？</p>
                </div>
                <div>
                  <span>04</span>
                  <strong>读出价值</strong>
                  <p>政策洞察：对国企工作有什么参考？</p>
                </div>
              </div>
            </section>

            <section className="content-block" id="sources">
              <SectionHeading
                kicker="04 / SOURCES"
                title="资料来源与核实"
                description="只使用合法取得的公开资料，所有引用尽可能链接到原始出处。"
              />
              <p>
                首发专题优先使用中国政府网、新华社、人民日报、中央有关部门官方网站等权威来源。
                资料库为每份资料标注标题、作者、来源机构、发布日期、原始链接、资料类型、
                所属专题、关联章节和核实状态。
              </p>
              <p>
                原文与研究分析分栏呈现。引用原文时，平台提供“复制原文”和“带出处复制”；
                引用研究分析时，请标注“读政研究分析”，不要写成官方解释或作者原意。
              </p>
              <div className="about-links">
                <Link to="/library" className="text-link">
                  打开资料库 <ArrowIcon size={14} />
                </Link>
                <Link
                  to="/topics/fifth-plenum-2026/sources"
                  className="text-link"
                >
                  查看首发专题资料 <ArrowIcon size={14} />
                </Link>
              </div>
            </section>

            <section className="content-block" id="boundary">
              <SectionHeading
                kicker="05 / BOUNDARY"
                title="独立性与使用边界"
                description="清楚标明平台身份，避免被误认为官方机构。"
              />
              <div className="boundary-note">
                <p>
                  读政是独立研究与学习平台，不代表任何官方机构，不发布政策，也不提供官方解释。
                  平台不使用容易与官方标识混淆的视觉元素。
                </p>
                <p>
                  平台内容不构成政策承诺、投资建议或经营决策依据。涉及具体政策适用、
                  合规判断和重大决策，请以权威文件原文及主管部门意见为准。
                </p>
                <p>
                  平台不收集非必要用户信息，不接入国企内部敏感或涉密资料。
                  字体大小和阅读位置仅保存在本地浏览器，不上传服务器。
                </p>
              </div>
            </section>

            <section className="content-block" id="tech">
              <SectionHeading
                kicker="06 / TECHNOLOGY"
                title="技术与更新"
                description="轻量静态站点，内容与页面组件分离，便于持续新增专题。"
              />
              <p>
                平台采用 React、TypeScript 与 Vite 构建，内容以结构化数据存放在
                content 目录。新增专题时，添加专题、文件、解读、多视角、洞察与资料数据即可，
                页面组件无需改写。
              </p>
              <p>
                本版本为 V1.0，最近更新于 2026年12月4日。首发专题为党的二十届五中全会
                《中共中央关于持之以恒推进全面从严治党若干重大问题的决定》。
              </p>
              <div className="about-links">
                <Link
                  to="/topics/fifth-plenum-2026/overview"
                  className="text-link"
                >
                  进入首发专题 <ArrowIcon size={14} />
                </Link>
                <Link to="/topics" className="text-link">
                  查看专题库 <ArrowIcon size={14} />
                </Link>
              </div>
            </section>
          </article>

          <aside className="about-rail">
            <div className="rail-card">
              <h2>本页目录</h2>
              <nav className="rail-toc">
                <a href="#position">01 产品定位</a>
                <a href="#method">02 内容方法</a>
                <a href="#path">03 认知链路</a>
                <a href="#sources">04 资料来源</a>
                <a href="#boundary">05 使用边界</a>
                <a href="#tech">06 技术与更新</a>
              </nav>
            </div>
            <div className="rail-card rail-card-accent">
              <h2>版本</h2>
              <p className="rail-version">V1.0</p>
              <p>2026年12月4日更新</p>
            </div>
            <div className="rail-card">
              <h2>首发专题</h2>
              <nav className="rail-links">
                <Link to="/topics/fifth-plenum-2026/overview">
                  专题概览
                </Link>
                <Link to="/topics/fifth-plenum-2026/reading">
                  原文与深度解读
                </Link>
                <Link to="/topics/fifth-plenum-2026/perspectives">
                  多视角对照
                </Link>
                <Link to="/topics/fifth-plenum-2026/insights">
                  政策洞察
                </Link>
              </nav>
            </div>
            <div className="rail-card rail-card-muted">
              <h2>免责声明</h2>
              <p>
                读政为独立研究项目，与任何党政机关、国有企业无隶属或合作关系。
                平台内容仅供学习研究参考。
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
