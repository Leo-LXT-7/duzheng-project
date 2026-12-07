# 读政 · 邓小平理论研究专题 · 研究资料库

本目录是「读政」项目为邓小平理论研究专题建立的第一阶段文献基础设施。目标不是汇编名言或链接清单，而是提供一套**可核验、可追溯、可继续扩展**的原始文献与研究资料底座，供后续思想史研究、方法论重建和治理实践分析直接使用。

> 读政是独立研究与学习平台，不代表任何官方机构。本资料库仅用于项目内部研究，不对外发布，不重新出版。

## 一、当前规模

截至 2026-12-07：

| 类别 | 篇数 | 正文字数 |
|---|---:|---:|
| 原始思想文献（A 级） | 31 | 126,502 |
| 邓小平理论体系研究 | 17 | 74,445 |
| 邓小平思想方法论研究 | 18 | 79,872 |
| 治理实践 | 11 | 31,578 |
| 历史与政策资料 | 10 | 20,560 |
| **合计** | **87** | **332,957** |

- 87 篇均实际抓取到正文，无搜索摘要冒充全文。
- 87 篇均通过 UTF-8 编码、重复文本、尾部网站杂质检查。
- 原始文献覆盖 1977—1992 年，含《解放思想，实事求是，团结一致向前看》《坚持四项基本原则》《党和国家领导制度的改革》《南方谈话》等 31 篇《邓小平文选》第二、三卷篇目。

完整清单见 [SOURCES.md](SOURCES.md)。《邓小平文选》第二、三卷的“注释”附录另存于 `01_primary_sources/appendix/`，用于回查正文脚注编号，不计入 87 篇统计。

## 二、目录结构

```
research/deng-xiaoping/
├── README.md                  # 本文件
├── SOURCES.md                 # 文献来源总索引（自动生成）
├── 01_primary_sources/
│   └── docs/                  # 邓小平原文，dxp-ps-*.md
├── 02_theoretical_research/
│   └── docs/                  # 理论体系研究，dxp-tr-*.md
├── 03_methodology/
│   └── docs/                  # 思想方法论研究，dxp-mt-*.md
├── 04_governance_practice/
│   └── docs/                  # 治理实践，dxp-gp-*.md
├── 05_historical_context/
│   └── docs/                  # 历史与政策资料，dxp-hc-*.md
├── metadata/
│   ├── index.json             # 全部文献的结构化总索引
│   ├── index.csv              # Excel 可读索引（UTF-8 BOM）
│   ├── stats.json             # 分类、等级、来源统计
│   ├── dxp-*.json             # 单篇结构化元数据
│   ├── jobs_*.json            # 采集任务清单
│   └── catalog_dxpwj2/3.*     # 《邓小平文选》第二、三卷篇目索引
├── raw_html/                  # 已采集页面的原始 HTML（核验用）
├── reports/                   # 采集日志与中间报告
├── tools/                     # 采集、解析、索引脚本
├── COLLECTION_REPORT.md       # 采集报告
├── QUALITY_REPORT.md          # 质量审核报告
├── FAILED_SOURCES.md          # 失败与受限来源
└── RESEARCH_READINESS.md      # 研究准备度评估
```

## 三、文献 ID 规则

| 前缀 | 含义 | 示例 |
|---|---|---|
| `dxp-ps-` | 原始思想文献（primary source） | `dxp-ps-001` |
| `dxp-tr-` | 理论体系研究（theory） | `dxp-tr-001` |
| `dxp-mt-` | 思想方法论（methodology） | `dxp-mt-001` |
| `dxp-gp-` | 治理实践（governance practice） | `dxp-gp-001` |
| `dxp-hc-` | 历史与政策资料（historical context） | `dxp-hc-001` |

ID 一经入库不再变更。新增文献按类别顺序追加，不复用已删除编号。

## 四、单篇文件格式

正文为 Markdown，头部为引用元数据：

```markdown
# 标题

> 来源：《邓小平文选》第二卷 ｜ 作者：邓小平 ｜ 文献日期：一九七八年十二月十三日
> 版本说明：求是网2019年7月31日发布的《邓小平文选》第二卷分页连载……
> 原文链接：https://www.qstheory.cn/...
> 采集时间：2026-12-07 11:51:39 ｜ 文献分级：A
> 说明：全文仅用于读政内部研究，版权归原出版机构所有。
```

对应的 `metadata/dxp-*.json` 记录：标题、作者、来源、发布日期、文献日期、日期依据、原文链接、最终链接、采集时间、正文字数、段落数、SHA-256、编码、分级、相关度、邓小平提及次数、完整性检查结果、采集备注。

字段说明见 [metadata/README.md](metadata/README.md)。

## 五、采集方法

- Python 3.10 + `urllib` + OpenSSL，经本机 SakuraCat 代理（`127.0.0.1:12450`）访问。
- TLS 证书验证始终开启。
- 请求超时 30—60 秒；批量采集间隔 2—3 秒；失败自动重试 3 次。
- 不绕过验证码、登录、签名接口或访问限制。遇到 403、验证码、签名 API 即停止，并记录于 [FAILED_SOURCES.md](FAILED_SOURCES.md)。
- 仅保存公开页面正文；不使用搜索引擎摘要充当全文。
- 原始 HTML 保留在 `raw_html/`，用于复核标题、作者、日期与正文完整性。

## 六、分级与相关度

**文献等级**（按来源性质）：

- **A**：权威原始文献（邓小平本人的讲话、谈话、文章；中央正式文献）。
- **B**：权威理论研究（《求是》《红旗文稿》、人民日报、光明日报、学习时报、中央党史和文献研究院、中国社会科学院等）。
- **C**：可靠历史及政策资料（新华社、人民网、中国政府网等历史报道与政策资料）。
- **D**：辅助性资料（本库暂未收录）。

**相关度**（按正文与邓小平的直接关联）：

- **core**：直接讨论邓小平或邓小平理论。
- **supporting**：有实质关联，但主题更宽。
- **background**：作为时代背景、政策过程或历史事件资料使用。

等级与相关度分开标注，避免把“来源权威”误当成“与邓小平直接相关”。

## 七、使用规则

1. 引用原文时，以《邓小平文选》纸质版或原发机构页面为准；本库文本用于检索、对读和写作准备。
2. 本库未与纸质版逐字校勘，**不得**把本库文本当作版本校勘依据；如发现异文，应另建版本记录，不得直接改写正文。
3. 引用理论文章时，注明作者、原发报刊、日期与转载页面；转载页不能替代原发信息。
4. 所有引用统一使用 `src/lib/citation.ts` 的格式；带出处复制须包含 URL。
5. 不对外发布、不重新出版本库全文；研究摘录应控制在合理引用范围内。

## 八、如何新增文献

1. 在 `metadata/jobs_*.json` 增加任务：

```json
{
  "id": "dxp-tr-018",
  "url": "https://www.qstheory.cn/...",
  "site": "qstheory",
  "category": "02_theoretical_research",
  "grade": "B",
  "title_hint": "文章标题",
  "note": "作者、原发报刊、日期"
}
```

2. 运行采集：

```bash
python -I research/deng-xiaoping/tools/collect.py research/deng-xiaoping/metadata/jobs_phaseX.json --delay 2.5 --raw
```

3. 重建索引与统计：

```bash
python -I research/deng-xiaoping/tools/finalize_metadata.py
python -I research/deng-xiaoping/tools/build_sources_md.py
```

4. 人工复核：正文首尾、标题、作者、日期、来源、是否截断、是否混入网站导航。
5. 若采集失败，将原因写入 `reports/failed_sources.jsonl` 与 [FAILED_SOURCES.md](FAILED_SOURCES.md)，不得用其他版本拼接冒充。

## 九、工具说明

| 脚本 | 用途 |
|---|---|
| `tools/fetch.py` | 经代理抓取网页，TLS 验证、超时、编码识别、原始 HTML 保存 |
| `tools/discover.py` | Bing/百度结果解析（仅用于发现 URL，不作为内容来源） |
| `tools/links.py` | 从本地 HTML 提取链接 |
| `tools/extract.py` | 按站点容器提取正文与元数据 |
| `tools/qs_search.py`/`qs_batch.py` | 求是网公开站内搜索 API |
| `tools/catalog_book.py` | 《邓小平文选》分页连载篇目编目 |
| `tools/collect.py` | 批量采集、正文清洗、Markdown/JSON 落盘 |
| `tools/finalize_metadata.py` | 元数据规范化、总索引与统计 |
| `tools/build_sources_md.py` | 生成 SOURCES.md |

## 十、已知限制

1. **版本校勘未完成**：求是网连载未标注版次、印次，本库未与人民出版社纸质版逐字对校。原始文献的版本差异研究需在下一阶段补充纸质版或权威扫描件。
2. **部分文献日期依据篇目信息**：求是网部分分页未显示文献日期，元数据 `date_basis` 已注明；这些日期来自《邓小平文选》篇目信息，尚未与纸质版逐条复核。
3. **来源结构偏重求是网**：87 篇中 78 篇来自求是网，其中不少是人民日报、光明日报、学习时报的转载。直接来自人民网、新华网、中央党史和文献研究院、中国社会科学院的文献已补充，但中国政府网暂未入库。
4. **理论专著与学术论文不足**：本库以报刊理论文章为主，尚未系统收录《党的文献》《中共党史研究》论文及石仲泉、龚育之、杨胜群等学者的专著。
5. **尚无段落级引用索引**：当前为篇级元数据，后续需建立段落 ID、主题标签与原文—解读对照索引。

## 十一、相关文档

- [SOURCES.md](SOURCES.md)：全部文献清单与来源分布
- [COLLECTION_REPORT.md](COLLECTION_REPORT.md)：本轮采集过程、方法与数量
- [QUALITY_REPORT.md](QUALITY_REPORT.md)：逐项质量检查与问题清单
- [FAILED_SOURCES.md](FAILED_SOURCES.md)：失败、受限与未获取来源
- [RESEARCH_READINESS.md](RESEARCH_READINESS.md)：资料库对后续研究的支撑度评估
