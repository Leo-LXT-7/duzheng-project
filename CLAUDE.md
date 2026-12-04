# CLAUDE.md · 读政项目协作与内容规则

## 1. 项目身份

读政是面向国企及公共组织管理人员的政策学习、深度研究与工作辅助平台。品牌语：**读懂政策，洞察变化。**

当前版本 V1.0，首发专题为党的二十届五中全会《中共中央关于持之以恒推进全面从严治党若干重大问题的决定》。

读政是独立研究与学习平台，不代表任何官方机构，不发布政策，不提供官方解释。

## 2. 常用命令

```bash
npm install        # 安装依赖
npm run dev        # 开发服务 http://localhost:5173
npm run build      # 类型检查 + 生产构建
npm run preview    # 预览生产构建 http://localhost:4173
npm test           # Vitest 内容与搜索测试
npm run verify     # 测试 + 类型检查 + 构建
node scripts/screenshot.mjs  # 浏览器验收与截图（需本机 Chrome）
```

## 3. 技术结构

- React 19 + TypeScript + Vite + React Router 7。
- 纯静态站点，无后端、无数据库、无账号体系。
- 内容与组件严格分离：研究内容放在 `content/`，页面只消费 `src/lib/types.ts` 定义的结构化数据。
- `src/lib/content.ts` 用 `import.meta.glob` 自动加载内容；文件名必须与 `topic.contentKey` 一致。
- `src/lib/search.ts` 在运行时构建前端搜索索引。
- `src/lib/citation.ts` 统一引用格式与剪贴板复制。
- `src/lib/storage.ts` 管理字号与阅读位置（localStorage）。
- 样式在 `src/styles/`：`global.css`（基础与首页）、`pages.css`（专题框架与概览）、`reading.css`（阅读器）、`modules.css`（多视角、洞察、资料、搜索、关于）、`responsive.css`。

## 4. 内容实体与 ID

| 实体 | 位置 | ID 示例 |
|---|---|---|
| Topic | `content/topics.json` | `fifth-plenum-2026` |
| Document | `content/documents/<key>.json` | `doc-fifth-plenum-decision-2026` |
| Chapter | 同上 | `d5-ch-01` |
| Section | 同上 | `d5-ch-01-s01` |
| Paragraph | 同上 | `d5-p-001` |
| Interpretation | `content/interpretations/<key>.json` | `int-01-thought` |
| Perspective | `content/perspectives/<key>.json` | `persp-wang` |
| Insight | `content/insights/<key>.json` | `change-theme` |
| Source | `content/sources.json` | `src-decision-2026` |

ID 必须稳定、唯一。修改内容时不要随意重命名已被引用的 ID；如必须重命名，全库搜索并同步更新所有引用，然后运行 `npm test`。

## 5. 新增专题

1. `content/topics.json` 增加专题，设置 `status: "published"`、`contentKey`。
2. 建立 `content/documents/<contentKey>.json`、`overview/`、`interpretations/`、`perspectives/`、`insights/` 对应文件。
3. 建立 `content/perspectives/<contentKey>-comparison.json`。
4. 在 `content/sources.json` 增加资料，设置 `topicIds`、`relatedChapterIds`、`relatedPerspectiveIds`。
5. 运行 `npm test` 和 `npm run build`，无需修改页面组件。

未完成研究的专题必须保持 `status: "upcoming"`，不创建空壳详情页，不生成虚假内容。

## 6. 内容质量硬规则

统一原则：**通俗而不浅薄，深刻而不晦涩，分析而不臆测。**

必须区分五类内容：

1. 文件原文。
2. 官方公开解读。
3. 基于证据的研究分析。
4. 尚待验证的推论。
5. 面向实际工作的参考性启示。

禁止：

- 虚构会议、文件、文章、人物观点、引文、日期或参考资料。
- 将读政分析包装成官方解释或作者原意。
- 揣测政治人物个人意图，把公开职责关联等同于个人立场。
- 对政治人物进行优劣排名，把侧重点差异包装成政治分歧。
- 因措辞不同直接认定政策发生实质性改变。
- 把潜在机遇写成确定的政策支持、投资收益或资源配置承诺。
- 堆砌理论术语、简单复述原文、为数量降低质量。
- 在未完成处填充低质量内容制造完成假象。

引用与出处：

- 文件原文以新华社受权发布文本为准；引文不得改写、删改。
- 每篇解读必须关联 `sourceIds`，每个洞察尽量关联资料。
- 原文引用与研究者分析在 UI 上分栏呈现；分析卡标注「读政解读」。
- 引用格式统一用 `src/lib/citation.ts`，带出处复制应包含 URL。
- 涉及数据（党员人数、反腐败立案数等）必须标注来源与统计时点。
- 转载源可能变更，优先链接中国政府网、新华社、人民日报等原始发布机构。

首发专题的事实基准：

- 文件全称：`中共中央关于持之以恒推进全面从严治党若干重大问题的决定`。
- 2026年10月29日二十届五中全会通过；2026年11月1日新华社受权全文播发。
- 全文约1.7万字，开头语、结束语和三大板块，八个编号部分。
- 三篇 P0 署名文章：王沪宁（11月3日）、蔡奇（11月4日）、李希（11月5日），均发表于《人民日报》。
- 全文已与两个独立转载源交叉比对，69 个段落全部匹配。

## 7. UI / UX 规则

设计关键词：沉稳、克制、大气、简洁、思想深度、现代阅读体验。

- 品牌主色 `#922B21`，背景 `#F8F5EF`，正文 `#292520`，辅助暖灰 `#B8AA95`。
- 标题用中文宋体/衬线字体，正文用清晰无衬线字体。
- 深红只用于品牌、选中状态和必要强调，不大面积铺红。
- 原文用衬线字体，解读用无衬线字体；这是内容类型的视觉区分，不要随意打破。
- 保持充分留白、统一标题层级、中文阅读宽度与行距。
- 不使用容易与官方机构混淆的标识；页脚与关于页明确独立平台身份。
- 动效克制，只使用必要的 hover / 过渡。
- 移动端：单栏阅读、横向模块切换、抽屉式目录与资料面板。

## 8. 测试与验收

提交前至少运行：

```bash
npm test
npm run build
```

如改动 UI，运行：

```bash
node scripts/screenshot.mjs
node scripts/audit.mjs
```

检查：

- 控制台无错误。
- 桌面 1440px 与移动 390px 无横向溢出。
- 阅读模式切换、字号调节、搜索、移动端目录抽屉可用。
- 新增解读的 `anchorParagraphId`、`originalParagraphIds`、`sourceIds` 均可解析。
- 未完成内容有「重点解读」「研究中」等明确标注。

## 9. 不要做

- 不要重新讨论已确认的产品定位与 PRD 方向。
- 不要擅自替换首发研究对象。
- 不要为了填充页面而编造文章、引文、数据或领导观点。
- 不要把 `content/` 中的研究内容硬编码回 React 组件。
- 不要引入不必要的后端、数据库、登录或复杂状态管理。
- 不要提交密钥、凭证、内部资料或非公开信息。
- 不要声称未完成的功能或内容已经完成。

## 10. 文档

- `docs/PRD.md`：产品需求文档。
- `docs/SOURCE_REGISTER.md`：资料来源与核实记录。
- `docs/IMPLEMENTATION_CHECKLIST.md`：实施任务清单。
- `docs/DELIVERY_REPORT.md`：交付与验收报告。
- `README.md`：运行、结构、部署与内容扩展说明。
