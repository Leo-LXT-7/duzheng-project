#!/usr/bin/env python3
"""读政文献批量采集器：抓取 → 提取 → Markdown + JSON 元数据。

输入 jobs JSON 数组，每项：
  {"id":"dxp-tr-001","url":"...","site":"qstheory","category":"02_theoretical_research",
   "grade":"B","note":"..."}

用法：
  python -I collect.py jobs.json --delay 3 [--force] [--raw]
"""
import argparse
import hashlib
import importlib.util
import json
import os
import pathlib
import re
import time
from datetime import datetime, timezone, timedelta

ROOT = pathlib.Path(__file__).resolve().parents[1]
CST = timezone(timedelta(hours=8))


def load(name):
    p = pathlib.Path(__file__).with_name(name + ".py")
    spec = importlib.util.spec_from_file_location("dzh_" + name, p)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


fetch_mod = load("fetch")
extract_mod = load("extract")

BOILERPLATE = ["网站声明", "关于我们", "联系方式", "招聘英才", "投稿本网",
               "版权所有", "互联网新闻信息服务许可证", "京ICP证"]

CN_DIGITS = {"〇": 0, "零": 0, "一": 1, "二": 2, "三": 3, "四": 4,
             "五": 5, "六": 6, "七": 7, "八": 8, "九": 9}


def cn_num(s):
    if "十" in s:
        parts = s.split("十")
        tens = CN_DIGITS.get(parts[0], 1) if parts[0] else 1
        ones = CN_DIGITS.get(parts[1], 0) if len(parts) > 1 and parts[1] else 0
        return tens * 10 + ones
    return int("".join(str(CN_DIGITS[c]) for c in s))


def parse_cn_date(body):
    """从正文括号日期中提取文献日期，如（一九七八年十二月十三日）。"""
    m = re.search(
        r"（\s*([〇零一二三四五六七八九]{4})年([一二三四五六七八九十]{1,3})月"
        r"([一二三四五六七八九十]{1,3})日[^）]*）", body)
    if not m:
        return "", ""
    try:
        y = int("".join(str(CN_DIGITS[c]) for c in m.group(1)))
        mo, d = cn_num(m.group(2)), cn_num(m.group(3))
        iso = "%04d-%02d-%02d" % (y, mo, d)
        return iso, m.group(0).strip("（）")
    except (KeyError, ValueError):
        return "", m.group(0).strip("（）")


def now_cst():
    return datetime.now(CST).strftime("%Y-%m-%d %H:%M:%S")


def clean_body(body, title):
    lines = body.split("\n\n")
    # 去掉与标题重复的首段
    if lines and lines[0].strip() == title.strip():
        lines = lines[1:]
    # 去掉末尾分页导航与版权块
    out = []
    for line in lines:
        s = line.strip()
        if not s:
            continue
        if re.search(r"^(?:\|?<<\s*)?(?:\d+\s*){3,}下一页", s):
            continue
        if s.count("下一页") and len(s) < 80:
            continue
        if any(b in s for b in BOILERPLATE) and len(s) < 120:
            continue
        if s.startswith(("责任编辑", "责编：", "(责编：", "（责编：",
                         "编辑：", "编辑 -", "分享到", "分享：")):
            continue
        if s.startswith(("扫描二维码", "标签 -", "网站编辑",
                         "打印本页", "关闭窗口", "【纠错】",
                         "分享让更多人看到", "Copyright", "返回顶部")):
            break
        out.append(s)
    return "\n\n".join(out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("jobs")
    ap.add_argument("--delay", type=float, default=3.0)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--raw", action="store_true", help="保存原始 HTML")
    ap.add_argument("--report", default=str(ROOT / "reports" / "collect_log.jsonl"))
    args = ap.parse_args()

    with open(args.jobs, encoding="utf-8") as f:
        jobs = json.load(f)

    os.makedirs(ROOT / "reports", exist_ok=True)
    log = open(args.report, "a", encoding="utf-8")
    stats = {"ok": 0, "skipped": 0, "failed": 0}

    for job in jobs:
        jid = job["id"]
        meta_path = ROOT / "metadata" / (jid + ".json")
        if meta_path.exists() and not args.force:
            try:
                old = json.loads(meta_path.read_text(encoding="utf-8"))
                if old.get("status") == "ok" and old.get("url") == job["url"]:
                    stats["skipped"] += 1
                    print(json.dumps({"id": jid, "skipped": True}, ensure_ascii=False))
                    continue
            except Exception:
                pass

        r = None
        for attempt in range(3):
            r = fetch_mod.fetch(job["url"], timeout=35)
            if r["ok"]:
                break
            time.sleep(4 * (attempt + 1))

        rec = {
            "id": jid, "url": job["url"], "category": job["category"],
            "grade": job.get("grade", ""), "note": job.get("note", ""),
            "fetched_at": now_cst(), "status": "failed",
        }
        if not r or not r["ok"]:
            rec["error"] = (r or {}).get("error", "unknown")
            meta_path.write_text(json.dumps(rec, ensure_ascii=False, indent=2),
                                 encoding="utf-8")
            log.write(json.dumps(rec, ensure_ascii=False) + "\n")
            log.flush()
            stats["failed"] += 1
            print(json.dumps({"id": jid, "failed": rec["error"]}, ensure_ascii=False))
            time.sleep(args.delay)
            continue

        parser = extract_mod.ContainerParser(
            extract_mod.SITE_SELECTORS.get(job.get("site", "auto"),
                                           extract_mod.SITE_SELECTORS["auto"]))
        try:
            parser.feed(r["text"])
        except Exception:
            pass
        parser._flush_paragraph()
        first_para = parser.paragraphs[0].strip() if parser.paragraphs else ""
        hint = job.get("title_hint", "")
        if hint and (first_para.startswith(hint[:12])
                     or job.get("doc_type") == "primary"
                     or job.get("force_title")):
            title = hint
        else:
            title = (parser.h1[0] if parser.h1 else "") or hint
        if not title:
            m = re.search(r'<div[^>]*class="[^"]*headline[^"]*"[^>]*>(.*?)</div>',
                          r["text"], re.S)
            if m:
                title = extract_mod.strip_tags(m.group(1))
        body = clean_body("\n\n".join(parser.paragraphs), title)

        author = job.get("author_override") or \
            extract_mod.extract_span_label(r["text"], ["作者", "撰稿"]) or \
            extract_mod.meta_value(r["text"], ["author", "Author", "articleauthor"])
        if author in extract_mod.SITE_NAMES or author.isdigit() or len(author) < 2:
            author = ""
        source = job.get("source_override") or \
            (extract_mod.extract_span_label(r["text"], ["来源", "文章来源", "稿源"])
             or extract_mod.meta_value(r["text"], ["source", "Source"]))
        pubtime = re.search(r'<span[^>]*class="[^"]*pubtime[^"]*"[^>]*>\s*([^<]+)</span>',
                            r["text"])
        site_date = (extract_mod.strip_tags(pubtime.group(1)) if pubtime
                     else extract_mod.extract_date(r["text"], body))
        doc_date, doc_date_display = parse_cn_date(body)
        publish_date = job.get("publish_date") or doc_date or site_date

        chars = len(body.replace("\n", ""))
        rec.update({
            "title": title, "author": author, "source": source,
            "publish_date": publish_date, "site_publish_date": site_date,
            "doc_date_display": doc_date_display,
            "date_basis": job.get("date_basis") or (
                "原文标注" if doc_date else "网站页面标注"),
            "final_url": r["final_url"],
            "doc_type": job.get("doc_type", "research"),
            "chars": chars, "paragraphs": len(parser.paragraphs),
            "sha256": hashlib.sha256(body.encode("utf-8")).hexdigest(),
            "encoding": r["encoding"],
            "status": "ok" if chars >= 300 else "incomplete",
        })
        if chars < 300:
            rec["warning"] = "正文少于 300 字，需人工复核"
        meta_path.write_text(json.dumps(rec, ensure_ascii=False, indent=2),
                             encoding="utf-8")

        doc_dir = ROOT / job["category"] / "docs"
        os.makedirs(doc_dir, exist_ok=True)
        header = [
            "# " + (title or job.get("title_hint", "")),
            "",
            "> 来源：%s ｜ 作者：%s ｜ 文献日期：%s" % (
                source or "见原文", author or "见原文",
                (doc_date_display or publish_date or "见原文")),
            "> 原文链接：%s" % job["url"],
            "> 采集时间：%s ｜ 文献分级：%s" % (rec["fetched_at"], rec.get("grade", "")),
            "> 说明：全文仅用于读政内部研究，版权归原出版机构所有。",
        ]
        if job.get("edition_note"):
            header.insert(3, "> 版本说明：%s" % job["edition_note"])
        header += ["", body, ""]
        (doc_dir / (jid + ".md")).write_text("\n".join(header), encoding="utf-8")

        if args.raw:
            (ROOT / "raw_html" / (jid + ".html")).write_text(r["text"], encoding="utf-8")

        log.write(json.dumps(rec, ensure_ascii=False) + "\n")
        log.flush()
        stats["ok"] += 1
        print(json.dumps({"id": jid, "chars": chars, "status": rec["status"]},
                         ensure_ascii=False))
        time.sleep(args.delay)

    log.close()
    print(json.dumps(stats, ensure_ascii=False))


if __name__ == "__main__":
    main()
