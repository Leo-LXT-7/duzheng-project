# 元数据说明

本目录保存邓小平理论研究专题的结构化文献元数据。`index.json` 是总索引，`dxp-*.json` 是单篇记录，`jobs_*.json` 是采集任务，`catalog_dxpwj*.jsonl` 是《邓小平文选》分页连载的篇目编目。

## 单篇字段

| 字段 | 含义 |
|---|---|
| `id` | 稳定文献 ID，规则见根目录 README |
| `title` | 文献标题（以正文标题为准） |
| `author` | 作者；无法确认时为空，不虚构 |
| `source` | 原发来源（报刊、出版社、机构或网站栏目） |
| `publish_date` | 文献日期或页面标注日期 |
| `date_iso` | 规范化后的日期；区间保留为 `起始/结束` |
| `doc_date_display` | 原文括号中的日期原文（原始文献用） |
| `date_basis` | 日期依据：`原文标注` / `网站页面标注` / 篇目信息补入 |
| `site_publish_date` | 网站页面显示的时间（可能与文献日期不同） |
| `url` | 采集入口 URL |
| `final_url` | 跟随重定向后的最终 URL |
| `source_domain` | 最终 URL 的域名 |
| `fetched_at` | 采集时间（东八区） |
| `chars` | 去空白后的正文字数 |
| `paragraphs` | 提取到的段落数 |
| `sha256` | 正文 SHA-256，用于重复检测 |
| `encoding` | 页面解码所用编码 |
| `category` | 目录分类（`01_primary_sources` 等） |
| `category_name` | 分类中文名 |
| `grade` | A/B/C/D 文献等级 |
| `relevance` | core/supporting/background 相关度 |
| `doc_type` | `primary` 原始文献；`research` 研究或资料 |
| `deng_mentions` | 正文中“邓小平”出现次数（相关度辅助指标） |
| `status` | `ok` / `incomplete` / `failed` |
| `verified` | 是否通过正文长度与状态校验 |
| `checks` | UTF-8、站点杂质、字数、URL 等检查结果 |
| `note` | 采集备注（作者、原发信息、版本说明等） |
| `error` | 失败原因（仅失败记录） |

## 任务字段

`jobs_*.json` 为数组，每项：

- 必填：`id`, `url`, `site`, `category`, `grade`
- 可选：`title_hint`, `note`, `doc_type`, `force_title`
- 原始文献专用：`source_override`, `author_override`, `publish_date`, `doc_date_display`, `date_basis`, `edition_note`

`site` 取值：`qstheory`, `people`, `news`, `gov`, `cpc`, `cass`, `auto`。

## 索引与统计

- `index.json`：按 ID 排序的全部记录。
- `index.csv`：Excel 可读版本（UTF-8 BOM）。
- `stats.json`：总数、总字数、分类、等级、相关度、站点分布。

重建命令：

```bash
python -I research/deng-xiaoping/tools/finalize_metadata.py
python -I research/deng-xiaoping/tools/build_sources_md.py
```
