#!/usr/bin/env python3
"""由 metadata/index.json 生成 SOURCES.md 文献来源总索引。"""
import io
import json
import os
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
META = os.path.join(ROOT, "metadata")
CATS = [
    ("01_primary_sources", "一、原始思想文献（A 级）"),
    ("02_theoretical_research", "二、邓小平理论体系研究"),
    ("03_methodology", "三、邓小平思想方法论研究"),
    ("04_governance_practice", "四、治理实践"),
    ("05_historical_context", "五、历史与政策资料"),
]


def esc(s):
    return (s or "—").replace("|", "｜").replace("\n", " ")


def main():
    docs = json.load(io.open(os.path.join(META, "index.json"), encoding="utf-8"))
    by_cat = {}
    for d in docs:
        by_cat.setdefault(d["category"], []).append(d)

    lines = [
        "# 读政 · 邓小平理论研究专题 · 文献来源总索引",
        "",
        "本索引由 `metadata/index.json` 自动生成，覆盖本轮已采集并核验的全部文献。",
        "采集截止：2026-12-07。所有链接均为采集时实际访问成功的原始页面。",
        "",
        "## 总览",
        "",
        "| 类别 | 篇数 | 正文字数 |",
        "|---|---:|---:|",
    ]
    for key, name in CATS:
        items = by_cat.get(key, [])
        lines.append("| %s | %d | %d |" % (name, len(items),
                                           sum(x.get("chars", 0) for x in items)))
    lines.append("| **合计** | **%d** | **%d** |" % (
        len(docs), sum(d.get("chars", 0) for d in docs)))
    lines += [
        "",
        "等级说明：A 权威原始文献；B 权威理论研究；C 可靠历史及政策资料；D 辅助性资料。",
        "相关度说明：core 直接讨论邓小平或邓小平理论；supporting 有实质关联；background 背景性资料。",
        "",
    ]

    for key, name in CATS:
        items = sorted(by_cat.get(key, []), key=lambda x: x["id"])
        lines += ["## " + name, ""]
        if key == "01_primary_sources":
            lines += [
                "文本均取自求是网 2019 年 7 月 31 日发布的《邓小平文选》第二卷、第三卷分页连载。",
                "求是网页面未标注版次与印次；本轮未与人民出版社纸质版逐字校勘，未跨版本拼接。",
                "文献日期优先取原文括号标注；页面未显示日期者，依据《邓小平文选》篇目信息补入并在元数据中注明。",
                "另有《邓小平文选》第二、三卷“注释”附录两份，存于 `01_primary_sources/appendix/`，不计入统计。",
                "",
            ]
        lines += [
            "| ID | 标题 | 作者 | 来源 | 日期 | 等级 | 相关度 | 字数 | 链接 |",
            "|---|---|---|---|---|---|---|---:|---|",
        ]
        for d in items:
            lines.append("| %s | %s | %s | %s | %s | %s | %s | %d | [原文](%s) |" % (
                d["id"], esc(d.get("title")), esc(d.get("author")),
                esc(d.get("source")), esc(d.get("date_iso") or d.get("publish_date")),
                esc(d.get("grade")), esc(d.get("relevance")),
                d.get("chars", 0), d.get("url")))
        lines.append("")

    domains = Counter(d.get("source_domain") for d in docs)
    lines += [
        "## 来源站点分布",
        "",
        "| 站点 | 篇数 | 说明 |",
        "|---|---:|---|",
    ]
    domain_note = {
        "www.qstheory.cn": "求是网；含《求是》《红旗文稿》文章及《邓小平文选》第二、三卷连载",
        "www.news.cn": "新华网",
        "www.dswxyjy.org.cn": "中共中央党史和文献研究院",
        "dangshi.people.cn": "人民网党史频道",
        "theory.people.com.cn": "人民网理论频道",
        "marxism.cass.cn": "中国社会科学院马克思主义研究网",
    }
    for dom, n in domains.most_common():
        lines.append("| %s | %d | %s |" % (dom or "—", n, domain_note.get(dom, "")))
    lines += [
        "",
        "## 使用与版权说明",
        "",
        "1. 本资料库仅用于读政项目的内部研究与写作，不对外发布、不重新出版。",
        "2. 原始文献的著作权归人民出版社等原出版机构所有；理论文章的著作权归原作者与原发表机构所有。",
        "3. 引用时请以纸质版或原发机构页面为准，并遵循 `src/lib/citation.ts` 的统一引用格式。",
        "4. 求是网、人民网、新华网等转载页可能变更或下线，引用前应复核链接。",
        "",
    ]
    out = os.path.join(ROOT, "SOURCES.md")
    with io.open(out, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))
    print(json.dumps({"out": out, "docs": len(docs), "domains": len(domains)},
                     ensure_ascii=False))


if __name__ == "__main__":
    main()
