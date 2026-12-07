#!/usr/bin/env python3
"""为求是网《邓小平文选》分页连载建立篇目索引（不保存全文）。

用法：
  python -I catalog_book.py --base https://www.qstheory.cn/books/2019-07/31/c_1119484755 \
      --pages 61 --out metadata/catalog_dxpwj2.jsonl --delay 2
"""
import argparse
import importlib.util
import json
import pathlib
import re
import time


def load(name):
    p = pathlib.Path(__file__).with_name(name + ".py")
    spec = importlib.util.spec_from_file_location("dzh_" + name, p)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


fetch_mod = load("fetch")
extract_mod = load("extract")


def page_url(base, n):
    if n == 1:
        return base + ".htm"
    return "%s_%d.htm" % (base, n)


def extract_page(html):
    parser = extract_mod.ContainerParser(extract_mod.SITE_SELECTORS["qstheory"])
    try:
        parser.feed(html)
    except Exception:
        pass
    parser._flush_paragraph()
    paras = parser.paragraphs
    title = ""
    if parser.h1:
        title = parser.h1[0]
    if not title:
        m = re.search(r'<div[^>]*class="[^"]*headline[^"]*"[^>]*>(.*?)</div>', html, re.S)
        if m:
            title = extract_mod.strip_tags(m.group(1))
    if not title and paras:
        title = paras[0]
    body = "\n\n".join(paras)
    # 去掉末尾分页导航
    body = re.sub(r"\n\n(?:\|?<<\s*)?(?:\d+\s+){3,}下一页.*$", "", body, flags=re.S)
    article_title = paras[0] if paras else title
    return title, article_title, body


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--base", required=True)
    ap.add_argument("--pages", type=int, required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--start", type=int, default=1)
    ap.add_argument("--delay", type=float, default=2.0)
    args = ap.parse_args()

    out = open(args.out, "a", encoding="utf-8")
    for n in range(args.start, args.pages + 1):
        url = page_url(args.base, n)
        rec = {"page": n, "url": url}
        for attempt in range(3):
            r = fetch_mod.fetch(url)
            if r["ok"]:
                break
            rec["error"] = r.get("error")
            time.sleep(5 * (attempt + 1))
        if not r["ok"]:
            rec["status"] = "failed"
            out.write(json.dumps(rec, ensure_ascii=False) + "\n")
            out.flush()
            print(json.dumps({"page": n, "failed": rec.get("error")}, ensure_ascii=False))
            continue
        title, article_title, body = extract_page(r["text"])
        rec.update({
            "status": "ok",
            "book_title": title,
            "article_title": article_title,
            "chars": len(body.replace("\n", "")),
            "paragraphs": body.count("\n\n") + 1 if body else 0,
            "head": body[:80],
            "final_url": r["final_url"],
        })
        out.write(json.dumps(rec, ensure_ascii=False) + "\n")
        out.flush()
        print(json.dumps({"page": n, "chars": rec["chars"]}, ensure_ascii=False))
        time.sleep(args.delay)
    out.close()


if __name__ == "__main__":
    main()
