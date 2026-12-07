#!/usr/bin/env python3
"""规范化文献元数据并生成总索引（index.json / index.csv / stats.json）。"""
import csv
import glob
import io
import json
import os
import re
from collections import Counter
from urllib.parse import urlparse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
META = os.path.join(ROOT, "metadata")
CAT_NAMES = {
    "01_primary_sources": "原始思想文献",
    "02_theoretical_research": "理论体系研究",
    "03_methodology": "思想方法论研究",
    "04_governance_practice": "治理实践",
    "05_historical_context": "历史与政策资料",
}


def norm_one(s):
    s = (s or "").strip()
    m = re.match(r"(\d{4})年(\d{1,2})月(\d{1,2})日?", s)
    if m:
        return "%04d-%02d-%02d" % tuple(int(x) for x in m.groups())
    m = re.match(r"(\d{4})-(\d{1,2})-(\d{1,2})", s)
    if m:
        return "%04d-%02d-%02d" % tuple(int(x) for x in m.groups())
    m = re.match(r"(\d{4})年(\d{1,2})月", s)
    if m:
        return "%04d-%02d" % tuple(int(x) for x in m.groups())
    return ""


def norm_date(s):
    s = (s or "").strip()
    if "/" in s:
        parts = [p for p in s.split("/") if p]
        return "/".join(filter(None, (norm_one(p) for p in parts)))
    return norm_one(s)


def main():
    docs = []
    for p in sorted(glob.glob(os.path.join(META, "dxp-*.json"))):
        with io.open(p, encoding="utf-8") as f:
            m = json.load(f)
        md = os.path.join(ROOT, m.get("category", ""), "docs", m["id"] + ".md")
        body = ""
        if os.path.exists(md):
            body = io.open(md, encoding="utf-8").read()
        deng = body.count("邓小平")
        if m.get("doc_type") == "primary":
            relevance = "core"
        elif deng >= 15:
            relevance = "core"
        elif deng >= 5:
            relevance = "supporting"
        else:
            relevance = "background"
        m["deng_mentions"] = deng
        m["relevance"] = relevance
        m["date_iso"] = norm_date(m.get("publish_date"))
        m["final_url"] = m.get("final_url") or m.get("url")
        m["source_domain"] = urlparse(m.get("final_url") or m.get("url") or "").netloc
        m["category_name"] = CAT_NAMES.get(m.get("category", ""), "")
        m["verified"] = bool(m.get("status") == "ok" and m.get("chars", 0) >= 300)
        m["checks"] = {
            "utf8_no_replacement": "�" not in body,
            "no_site_chrome": not any(k in body for k in
                                      ("扫描二维码", "网站编辑", "分享让更多人看到", "Copyright ©")),
            "body_chars": m.get("chars", 0),
            "has_url": bool(m.get("url")),
        }
        with io.open(p, "w", encoding="utf-8") as f:
            json.dump(m, f, ensure_ascii=False, indent=2)
        docs.append(m)

    docs.sort(key=lambda x: x["id"])
    with io.open(os.path.join(META, "index.json"), "w", encoding="utf-8") as f:
        json.dump(docs, f, ensure_ascii=False, indent=2)

    cols = ["id", "title", "category", "category_name", "grade", "relevance",
            "author", "source", "publish_date", "date_iso", "chars", "url"]
    with io.open(os.path.join(META, "index.csv"), "w", encoding="utf-8-sig",
                 newline="") as f:
        w = csv.DictWriter(f, fieldnames=cols)
        w.writeheader()
        for d in docs:
            w.writerow({k: d.get(k, "") for k in cols})

    by_cat = Counter(d["category_name"] for d in docs)
    by_grade = Counter(d.get("grade", "") for d in docs)
    by_domain = Counter(d["source_domain"] for d in docs)
    stats = {
        "total": len(docs),
        "total_chars": sum(d.get("chars", 0) for d in docs),
        "by_category": dict(by_cat),
        "by_grade": dict(by_grade),
        "by_relevance": dict(Counter(d["relevance"] for d in docs)),
        "by_domain": dict(by_domain.most_common()),
        "primary_count": sum(1 for d in docs if d["category"] == "01_primary_sources"),
        "full_text_ok": sum(1 for d in docs if d["verified"]),
    }
    with io.open(os.path.join(META, "stats.json"), "w", encoding="utf-8") as f:
        json.dump(stats, f, ensure_ascii=False, indent=2)
    print(json.dumps(stats, ensure_ascii=False))


if __name__ == "__main__":
    main()
