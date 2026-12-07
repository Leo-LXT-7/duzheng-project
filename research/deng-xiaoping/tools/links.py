#!/usr/bin/env python3
"""从本地 HTML 中提取链接与可见文本，输出 JSON。

用法：
  python -I links.py page.html [--base URL] [--out links.json] [--min-len 2]
"""
import argparse
import html as htmllib
import json
import re
from urllib.parse import urljoin

A_RE = re.compile(r'<a\b([^>]*)>(.*?)</a>', re.S | re.I)
HREF_RE = re.compile(r'href\s*=\s*["\']([^"\']+)["\']', re.I)
TAG_RE = re.compile(r"<[^>]+>")
WS_RE = re.compile(r"\s+")


def clean(s):
    return WS_RE.sub(" ", htmllib.unescape(TAG_RE.sub("", s))).strip()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("file")
    ap.add_argument("--base", default="")
    ap.add_argument("--out")
    ap.add_argument("--min-len", type=int, default=2)
    args = ap.parse_args()

    with open(args.file, encoding="utf-8", errors="replace") as f:
        page = f.read()
    base = args.base or "file:///"
    out, seen = [], set()
    for m in A_RE.finditer(page):
        attrs, inner = m.group(1), m.group(2)
        hm = HREF_RE.search(attrs)
        if not hm:
            continue
        href = htmllib.unescape(hm.group(1)).strip()
        text = clean(inner)
        if href.startswith(("javascript:", "#", "mailto:")):
            continue
        url = urljoin(base, href)
        if url in seen:
            continue
        seen.add(url)
        if len(text) < args.min_len:
            continue
        out.append({"text": text, "url": url})
    payload = json.dumps(out, ensure_ascii=False, indent=2)
    if args.out:
        with open(args.out, "w", encoding="utf-8") as f:
            f.write(payload)
        print(json.dumps({"count": len(out), "out": args.out}))
    else:
        print(payload)


if __name__ == "__main__":
    main()
