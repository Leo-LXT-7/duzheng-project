# 读政 V1.0

**读懂政策，洞察变化。**

读政是面向国企及公共组织管理人员的政策学习、深度研究与工作辅助平台。以重要文件解读为入口，以思想研究为知识基础，以治理实践和工作参考为最终价值。

当前版本完成平台框架、阅读引擎、全文搜索、资料库，以及首发专题「二十届五中全会《决定》」的内容建设。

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

## 项目结构

```text
duzheng/
├── content/                       # 结构化内容，与页面组件分离
│   ├── topics.json                # 专题
│   ├── sources.json               # 全局资料
│   ├── documents/<key>.json       # 文件、章节、原文段落
│   ├── overview/<key>.json        # 专题概览
│   ├── interpretations/<key>.json # 深度解读
│   ├── perspectives/<key>.json    # 多视角单篇研读
│   ├── perspectives/<key>-comparison.json
│   └── insights/<key>.json        # 政策洞察
├── src/
│   ├── components/                # 通用组件
│   ├── pages/                     # 页面
│   ├── layouts/                   # 站点与专题框架
│   ├── hooks/
│   ├── lib/                       # 内容加载、搜索、引用、存储
│   └── styles/                    # 设计系统与响应式
├── tests/                         # 内容完整性与搜索测试
├── scripts/screenshot.mjs         # 浏览器验收与截图
├── docs/
│   ├── PRD.md
│   ├── SOURCE_REGISTER.md
│   ├── IMPLEMENTATION_CHECKLIST.md
│   ├── DELIVERY_REPORT.md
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
- 单页 JS 体积约 558 KB（gzip 约 172 KB），暂无路由级代码分割；静态内容场景下可接受，后续可优化。
- 搜索为前端子串匹配，适合当前内容规模；内容量显著增加后可引入预构建索引。
- 阅读位置与字号保存在本地浏览器，不跨设备同步。

---

## 文档

- [产品需求文档](docs/PRD.md)
- [资料来源登记](docs/SOURCE_REGISTER.md)
- [实施任务清单](docs/IMPLEMENTATION_CHECKLIST.md)
- [交付与验收报告](docs/DELIVERY_REPORT.md)
- [项目协作与内容规则](CLAUDE.md)
- [验收截图](docs/screenshots/)

---

© 2026 读政 · 读懂政策，洞察变化。  
内容以公开资料为基础，引用均标注来源。引用资料请遵守相关版权和使用要求。
