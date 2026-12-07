#!/usr/bin/env python3
"""搜索结果发现工具：Bing / 百度，仅用于发现文章 URL，不作为内容来源。

用法：
  python -I discover.py bing "site:qstheory.cn 邓小平理论" --pages 2
  python -I discover.py baidu "site:people.com.cn 南方谈话" --pages 1
输出：JSON 数组（rank, title, url, snippet），写入 --out 或打印。
"""
import argparse
import html as htmllib
import importlib.util
import json
import pathlib
import re
import sys
import time
from urllib.parse import quote

_fetch_path = pathlib.Path(__file__).with_name("fetch.py")
_spec = importlib.util.spec_from_file_location("dzh_fetch", _fetch_path)
_mod = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_mod)
fetch = _mod.fetch

TAG_RE = re.compile(r"<[^>]+>")
WS_RE = re.compile(r"\s+")


def clean(s):
    s = TAG_RE.sub("", s)
    s = htmllib.unescape(s)
    return WS_RE.sub(" ", s).strip()


def parse_bing(page):
    out = []
    # 结果块以 <li class="b_algo"> 开头
    blocks = re.split(r'<li class="b_algo"', page)[1:]
    for i, block in enumerate(blocks, 1):
        block = block.split("</li>")[0]
        m = re.search(r'<h2[^>]*>\s*<a[^>]+href="([^"]+)"[^>]*>(.*?)</a>', block, re.S)
        if not m:
            continue
        url, title = htmllib.unescape(m.group(1)), clean(m.group(2))
        sn = ""
        sp = re.search(r'<p[^>]*>(.*?)</p>', block, re.S)
        if sp:
            sn = clean(sp.group(1))
        if url.startswith("/"):
            url = "https://cn.bing.com" + url
        out.append({"rank": i, "title": title, "url": url, "snippet": sn})
    return out


def parse_baidu(page):
    out = []
    blocks = re.split(r'<h3[^>]*class="[^"]*t[^"]*"', page)[1:]
    for i, block in enumerate(blocks, 1):
        block = block.split("</h3>")[0]
        m = re.search(r'<a[^>]+href="([^"]+)"[^>]*>(.*?)</a>', block, re.S)
        if not m:
            continue
        out.append({"rank": i, "title": clean(m.group(2)),
                    "url": htmllib.unescape(m.group(1)), "snippet": ""})
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("engine", choices=["bing", "baidu"])
    ap.add_argument("query")
    ap.add_argument("--pages", type=int, default=1)
    ap.add_argument("--out")
    ap.add_argument("--delay", type=float, default=3.0)
    args = ap.parse_args()

    all_results = []
    for p in range(args.pages):
        if args.engine == "bing":
            url = "https://cn.bing.com/search?q=%s&first=%d&setlang=zh-CN" % (
                quote(args.query), p * 10 + 1)
            parser = parse_bing
        else:
            url = "https://www.baidu.com/s?wd=%s&pn=%d" % (quote(args.query), p * 10)
            parser = parse_baidu
        r = fetch(url)
        if not r["ok"]:
            print(json.dumps({"error": r.get("error"), "url": url},
                             ensure_ascii=False), file=sys.stderr)
            break
        res = parser(r["text"])
        for item in res:
            item["page"] = p + 1
            item["query"] = args.query
            item["engine"] = args.engine
        all_results.extend(res)
        print(json.dumps({"page": p + 1, "count": len(res)}, ensure_ascii=False),
              file=sys.stderr)
        time.sleep(args.delay)

    payload = json.dumps(all_results, ensure_ascii=False, indent=2)
    if args.out:
        with open(args.out, "w", encoding="utf-8") as f:
            f.write(payload)
        print(json.dumps({"total": len(all_results), "out": args.out},
                         ensure_ascii=False))
    else:
        print(payload)


if __name__ == "__main__":
    main()
