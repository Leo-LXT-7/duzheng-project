# 读政 V1.0

**读懂政策，洞察变化。**

读政是面向国企及公共组织管理人员的政策学习、深度研究与工作辅助平台。以重要文件解读为入口，以思想研究为知识基础，以治理实践和工作参考为最终价值。

当前版本完成平台框架、阅读引擎、全文搜索、资料库，首发专题「二十届五中全会《决定》」的内容建设，以及并行的「思想理论研究」板块（邓小平理论已开放，毛泽东思想、习近平新时代中国特色社会主义思想待研究）。

---

## 快速开始

环境要求：Node.js 20.19+（建议 22+），npm 10 及以上。

```bash
npm install
npm run dev
```

开发地址：<http://localhost:5173>

生产构建与本地预览：

```bash
npm run build
npm run preview
```

预览地址：<http://localhost:4173>

测试：

```bash
npm test          # 内容完整性与搜索测试
npm run verify    # 测试 + 类型检查 + 生产构建
```

浏览器验收截图（需要本机安装 Chrome）：

```bash
node scripts/screenshot.mjs   # 截图 + 交互检查
node scripts/audit.mjs        # 标题/标题层级/重复 ID/空链接/溢出检查
```

截图输出到 `docs/screenshots/`，同时检查页面控制台错误、横向溢出、阅读模式、字号调节、搜索和移动端抽屉。

---

## 技术栈

- React 19 + TypeScript
- Vite 8
- React Router 7
- 原生 CSS 设计系统（无 UI 框架、无外部字体依赖）
- Vitest 内容与搜索测试
- Playwright Core + 本机 Chrome 验收截图

第一版为纯静态前端，无后端、无数据库、无用户账号。阅读偏好只保存在浏览器 `localStorage`。

---

## 功能清单

| 功能 | 状态 |
|---|---|
| 平台首页 | 完成 |
| 专题库与待更新专题 | 完成 |
| 首发专题 | 完成 |
| 概览 / 深度解读 / 多视角 / 政策洞察 | 完成 |
| 专题资料库与全局资料库 | 完成 |
| 完整章节目录与章节跳转 | 完成 |
| 原文与解读对照 / 仅原文模式 | 完成 |
| 多视角横向对照表与单篇研读 | 完成 |
| 资料原始链接与核实状态 | 完成 |
| 全文搜索（原文、解读、视角、洞察、资料） | 完成 |
| 一键复制 / 带出处复制 | 完成 |
| 字号调节（本地保存） | 完成 |
| 阅读位置记录与继续阅读 | 完成 |
| 移动端适配、章节目录抽屉 | 完成 |
| 404、空状态、研究中提示 | 完成 |
| 思想理论研究专题入口 | 完成 |
| 思想体系导航（3 个体系，2 个待研究） | 完成 |
| 思想体系人物肖像与模块图示 | 完成 |
| 思想全景互动图谱（12 节点 / 16 关系） | 完成 |
| 经典精读（4 篇） | 完成 |
| 思想演化时间轴（3 条） | 完成 |
| 决策复盘（4 个案例） | 完成 |
| 问题研究室（5 个问题） | 完成 |
| 跨时代研究（3 组对照） | 完成 |
| 思想证据链与研究者笔记 | 完成 |
| 思想研究资料索引（60 份资料，含 31 篇原始文献） | 完成 |

本轮按 PRD 暂缓：用户注册登录、支付会员、AI 实时问答、社区评论、自动公文生成、复杂后台、企业权限系统。

---

## 内容覆盖

首发专题研究对象：**《中共中央关于持之以恒推进全面从严治党若干重大问题的决定》**，2026年10月29日党的二十届五中全会通过，2026年11月1日新华社受权全文播发。

| 内容 | 数量 |
|---|---|
| 原文段落 | 69 段，约 1.66 万字 |
| 阅读单元 | 11 个（8 个编号部分 + 第三板块 3 节） |
| 深度解读 | 17 篇，覆盖 19 个重点原文段落 |
| 中央领导署名文章研读 | 3 篇（王沪宁、蔡奇、李希） |
| 政策洞察 | 27 条（新变化 7、战略机遇 6、国企关联 9、文稿参考 5） |
| 资料来源 | 16 份，全部附原始链接 |

内容覆盖原则：原文完整收录；重点段落逐篇解读；未逐段展开的部分保留原文并标注「重点解读」；结束语等尚未展开解读的章节明确提示「解读尚在研究中」，不以低质量内容填充。

全文已与两个独立转载源交叉比对，69 个段落全部匹配。详见 [docs/SOURCE_REGISTER.md](docs/SOURCE_REGISTER.md)。

---

## 思想理论研究专题

读政在重要文件解读之外，新增并行的「思想理论研究」主线。板块并列展示三个长期专题，入口 `/thought`。

| 思想体系 | 状态 | 说明 |
|---|---|---|
| 毛泽东思想 | 待研究 | 原典范围、版本校勘与研究框架准备中，暂不开放阅读页面 |
| 邓小平理论 | 已开放 | 当前完整开放的专题，含六个研究模块与 60 份资料索引 |
| 习近平新时代中国特色社会主义思想 | 待研究 | 当代文献范围与核对标准建立中，暂不开放阅读页面 |

「待研究」是研究状态说明，不是内容占位：只公开拟研究问题，不提供未经核实的结论。思想体系划分与模块分类是读政的研究框架，不是官方理论体系分类。

邓小平理论研究的研究定位：以原始文献为基础，以思想方法论为核心，以历史实践为验证，以治理与管理研究为落脚点。原文引用以《邓小平文选》和正式文献为准，研究分析统一标注为“读政解读”。

邓小平理论研究当前包含以下模块：

| 模块 | 路由 | 内容 |
|---|---|---|
| 思想全景 | `/thought/map` | 12 个概念节点、16 条关系，关系可点击、可筛选 |
| 经典精读 | `/thought/classics` | 4 篇文献：档案、命题、原文、解读、论证重建、证据链、研究者笔记 |
| 思想演化 | `/thought/evolution` | 3 条时间轴：改革开放、计划与市场、发展理论 |
| 决策复盘 | `/thought/cases` | 4 个案例：农村改革、经济特区、国企改革、体制转型 |
| 问题研究室 | `/thought/problems` | 5 个组织管理问题 |
| 跨时代研究 | `/thought/cross-era` | 3 组历史文本与当代文件对照 |
| 资料索引 | `/thought/sources` | 60 份资料（含 31 篇原始文献），S1—S5 分级，可筛选与搜索 |

支撑资料库位于 `research/deng-xiaoping/`：87 篇文献、约 33.3 万字，其中 31 篇《邓小平文选》原始文献（1977—1992）。该资料库与网站内容分离，网站只消费 `content/thought/deng/` 中的结构化研究内容。

思想体系导航使用三张有明确来源与授权的人物肖像：毛泽东 1950 年官方肖像（公有领域）、邓小平 1979 年访美照片（美国政府作品，公有领域）、习近平 2019 年照片（俄罗斯总统新闻局，CC BY 4.0）。页面使用人物居中的 1:1 构图裁切，未改变人物形象；详细来源与授权见 [docs/IMAGE_CREDITS.md](docs/IMAGE_CREDITS.md)。六个模块使用线性图示。

详细交付说明见 [docs/DELIVERY_REPORT_DENG_THEORY.md](docs/DELIVERY_REPORT_DENG_THEORY.md)。

## 项目结构

```text
duzheng/
├── public/images/thought/          # 思想体系人物肖像
├── content/                       # 结构化内容，与页面组件分离
│   ├── topics.json                # 专题
│   ├── sources.json               # 全局资料
│   ├── documents/<key>.json       # 文件、章节、原文段落
│   ├── overview/<key>.json        # 专题概览
│   ├── interpretations/<key>.json # 深度解读
│   ├── perspectives/<key>.json    # 多视角单篇研读
│   ├── perspectives/<key>-comparison.json
│   ├── insights/<key>.json        # 政策洞察
│   └── thought/                   # 思想研究板块内容
│       ├── systems.json           # 三个思想体系与待研究状态
│       └── deng/                  # 邓小平理论研究专题内容
│           ├── topic.json         # 专题框架与模块
│           ├── concepts.json      # 思想图谱节点与关系
│           ├── classics.json      # 经典精读
│           ├── evolution.json     # 思想演化时间轴
│           ├── cases.json         # 决策复盘
│           ├── problems.json      # 问题研究室
│           ├── comparisons.json   # 跨时代研究
│           └── sources.json       # 资料索引（S1—S5）
├── src/
│   ├── components/                # 通用组件
│   │   └── thought/               # 思想研究专用组件
│   ├── pages/                     # 页面
│   │   └── thought/               # 思想研究页面
│   ├── layouts/                   # 站点与专题框架（含 ThoughtShell）
│   ├── hooks/
│   ├── lib/                       # 内容加载、搜索、引用、存储
│   └── styles/                    # 设计系统与响应式（含 thought.css）
├── tests/                         # 内容完整性与搜索测试
├── research/deng-xiaoping/        # 邓小平理论研究原始资料库
├── scripts/screenshot.mjs         # 浏览器验收与截图
├── scripts/screenshot-thought.mjs # 思想研究专题截图与交互验收
├── docs/
│   ├── PRD.md
│   ├── SOURCE_REGISTER.md
│   ├── IMPLEMENTATION_CHECKLIST.md
│   ├── DELIVERY_REPORT.md
│   ├── DELIVERY_REPORT_DENG_THEORY.md
│   └── screenshots/
├── public/favicon.svg
├── README.md
└── CLAUDE.md
```

---

## 内容数据模型

页面组件只消费标准化数据，不硬编码研究内容。

| 实体 | 文件 | 关键字段 |
|---|---|---|
| Topic | `content/topics.json` | id, title, status, contentKey |
| Document | `content/documents/<key>.json` | id, title, adoptedAt, blocks, chapters |
| Chapter | 同上 | id, number, title, coverage, sections |
| Paragraph | 同上 | id, text |
| Interpretation | `content/interpretations/<key>.json` | anchorParagraphId, plain, logic, context, history, evidence, sourceIds |
| Perspective | `content/perspectives/<key>.json` | author, angle, coreViews, structure, documentLinks, increments, writingNotes |
| Insight | `content/insights/<key>.json` | category: change / opportunity / soe / writing |
| Source | `content/sources.json` | title, institution, url, type, verification, relatedChapterIds |

ID 规则：专题 `fifth-plenum-2026`；文件段落 `d5-p-001`；章节 `d5-ch-01`；小节 `d5-ch-01-s01`。所有引用关系使用稳定 ID，测试会验证引用是否可解析。

---

## 如何新增专题

1. 在 `content/topics.json` 增加专题，设置 `status: "published"`、`contentKey`、`featured`。
2. 在 `content/documents/<contentKey>.json` 建立文件、章节与原文段落。
3. 增加 `overview`、`interpretations`、`perspectives`、`insights` 对应 JSON。
4. 在 `content/perspectives/<contentKey>-comparison.json` 建立多视角对照分析。
5. 在 `content/sources.json` 增加资料，并在 `topicIds` 中关联专题。

`src/lib/content.ts` 使用 `import.meta.glob` 自动加载内容文件；只要文件名与 `contentKey` 一致，无需修改页面组件。新增专题后运行 `npm test`，测试会检查 ID 唯一性与引用完整性。

---

## 部署

### 静态托管

```bash
npm run build
```

构建会在 `dist/` 下为主要落地页生成带独立标题、摘要和分享封面（`og:title`、`og:description`、`og:image`）的静态入口，路径包括专题概览、深度解读、多视角、政策洞察、思想研究与经典精读。部署时需让静态文件优先于 SPA 回退（上方 Nginx 的 `try_files $uri $uri/ /index.html` 已满足）；若使用全站 `/* /index.html 200` 式重写，请为这些目录保留静态文件匹配。

将 `dist/` 部署到任意静态托管服务。项目使用 BrowserRouter，需要配置 SPA 回退：

**Nginx**

```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

**Netlify**

在 `public/` 增加 `_redirects`：

```text
/* /index.html 200
```

**Vercel**

在项目根目录增加 `vercel.json`：

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

### 环境变量

无。项目不接入后端、数据库、第三方 API 或密钥。

---

## 内容原则与使用边界

- 通俗而不浅薄，深刻而不晦涩，分析而不臆测。
- 原文、官方公开解读、研究分析、待验证推论、工作启示五类内容明确区分。
- 不虚构会议、文件、文章、人物观点、引文或参考资料。
- 不揣测政治人物个人意图，不将官方职责关联等同于个人立场。
- 不因措辞差异直接认定政策实质性改变；不把潜在机遇表述为确定的政策支持或投资收益。
- 读政是独立研究与学习平台，不代表任何官方机构，不发布政策，也不提供官方解释。
- 仅使用公开资料，不接入国企内部敏感或涉密材料；不收集非必要用户信息。

---

## 已知限制

- 深度解读为「首批重点段落」，尚未逐段覆盖全部 69 个原文段落；未覆盖部分保留原文并标注状态。
- 多视角第一版聚焦 P0 中央领导署名文章，尚未系统收录 P1/P2 资料。
- 资料链接部分使用政府网站全文转载；转载页面可能变更，引用时建议优先使用原始发布机构。
- 首屏主包约 579 KB（gzip 约 180 KB）；思想研究页面已按路由懒加载，内容独立分包约 165 KB（gzip 约 45 KB）；三张人物肖像共约 340 KB，按页面懒加载。既有页面尚未做路由级分割，静态内容场景下可接受。
- 搜索为前端子串匹配，适合当前内容规模；内容量显著增加后可引入预构建索引。
- 阅读位置与字号保存在本地浏览器，不跨设备同步。
- 当前站点仅提供浅色主题，暂不支持跟随系统深色偏好或手动主题切换。
- 毛泽东思想与习近平新时代中国特色社会主义思想两个专题处于「待研究」状态，目前只展示拟研究范围与文献方向，不设阅读页面。
- 思想研究专题的 4 篇经典精读、4 个案例与 3 组跨时代对照为第一版研究稿，正式对外发布前建议经党史/理论专家审读。
- 思想研究内容尚未纳入全站搜索；`/thought/sources` 支持资料筛选与搜索。思想研究长文暂未接入阅读位置记录。
- 邓小平理论研究原文尚未与人民出版社纸质版逐字校勘；求是网连载未标版次、印次。
- 1993 年十四届三中全会材料使用人民网党史数据库摘要页，页面仅引用该页明确载明的表述，不把摘要等同于决定全文。
- 思想体系人物肖像已标注来源与授权，仅用于人物识别与专题说明，不代表人物或相关机构对本平台的认可。图片使用人物居中的 1:1 构图裁切，未作改变人物形象的处理。

---

## 文档

- [产品需求文档](docs/PRD.md)
- [资料来源登记](docs/SOURCE_REGISTER.md)
- [实施任务清单](docs/IMPLEMENTATION_CHECKLIST.md)
- [交付与验收报告](docs/DELIVERY_REPORT.md)
- [邓小平理论研究交付报告](docs/DELIVERY_REPORT_DENG_THEORY.md)
- [思想研究人物肖像来源与授权](docs/IMAGE_CREDITS.md)
- [独立 QA 审查整改记录](docs/QA_REMEDIATION_REPORT.md)
- [项目协作与内容规则](CLAUDE.md)
- [验收截图](docs/screenshots/)
- [思想研究验收截图](docs/screenshots/thought/)

---

© 2026 读政 · 读懂政策，洞察变化。  
内容以公开资料为基础，引用均标注来源。引用资料请遵守相关版权和使用要求。
