#!/usr/bin/env python3
"""求是网站内搜索（公开前端 API）。

用法：
  python -I qs_search.py "邓小平理论" --size 20 --out results.json
"""
import argparse
import json
import ssl
import time
from urllib.request import HTTPSHandler, ProxyHandler, Request, build_opener

PROXY = "http://127.0.0.1:12450"
API = "https://search.qstheory.cn/api/search"
UA = ("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
      "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")


def post_json(payload, timeout=30):
    ctx = ssl.create_default_context()
    opener = build_opener(ProxyHandler({"http": PROXY, "https": PROXY}),
                          HTTPSHandler(context=ctx))
    req = Request(API, data=json.dumps(payload).encode("utf-8"), headers={
        "User-Agent": UA,
        "Content-Type": "application/json;charset=UTF-8",
        "Accept": "application/json, text/plain, */*",
        "Origin": "https://search.qstheory.cn",
        "Referer": "https://search.qstheory.cn/",
    })
    with opener.open(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("keyword")
    ap.add_argument("--field", default="", choices=["", "title", "author", "origin"])
    ap.add_argument("--size", type=int, default=20)
    ap.add_argument("--page", type=int, default=1)
    ap.add_argument("--out")
    args = ap.parse_args()

    payload = {
        "pageNum": args.page,
        "pageSize": args.size,
        "sortField": "_score",
        "highlight": False,
        "keyword": args.keyword,
    }
    if args.field:
        payload["searchFields"] = [args.field]
    r = post_json(payload)
    with open(args.out or "qs_search_result.json", "w", encoding="utf-8") as f:
        json.dump(r, f, ensure_ascii=False, indent=2)
    print(json.dumps({"keys": list(r.keys()) if isinstance(r, dict) else type(r).__name__,
                      "out": args.out}))


if __name__ == "__main__":
    main()
