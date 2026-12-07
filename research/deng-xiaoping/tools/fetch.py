#!/usr/bin/env python3
"""读政 · 邓小平理论研究专题 文献采集工具（标准库实现）。

技术路线：
- Python 3.10 + urllib + OpenSSL
- 本地代理 127.0.0.1:12450（SakuraCat）
- TLS 证书验证保持开启
- 合理超时与访问间隔，不绕过验证码、登录或访问限制

用法：
  python -I fetch.py probe URL [URL ...]
  python -I fetch.py get URL --out FILE [--raw FILE] [--no-proxy]
  python -I fetch.py batch jobs.json --outdir DIR [--delay 3]

注意：-I 隔离模式避免从当前目录加载第三方同名模块。
"""
import argparse
import codecs
import gzip
import io
import json
import os
import re
import ssl
import sys
import time
import zlib
from html.parser import HTMLParser
from urllib.error import HTTPError, URLError
from urllib.parse import urlparse
from urllib.request import HTTPSHandler, ProxyHandler, Request, build_opener

PROXY = "http://127.0.0.1:12450"
UA = (
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
)
DEFAULT_TIMEOUT = 30


def make_opener(use_proxy=True):
    ctx = ssl.create_default_context()  # 证书验证开启
    handlers = [HTTPSHandler(context=ctx)]
    if use_proxy:
        handlers.insert(0, ProxyHandler({"http": PROXY, "https": PROXY}))
    return build_opener(*handlers)


def decode_body(raw, content_type):
    charset = None
    m = re.search(r"charset=([\w-]+)", content_type or "", re.I)
    if m:
        charset = m.group(1)
    if not charset:
        head = raw[:4096].decode("ascii", errors="ignore")
        m = re.search(r'<meta[^>]+charset=["\']?([\w-]+)', head, re.I)
        if m:
            charset = m.group(1)
    candidates = []
    if charset:
        candidates.append(charset)
    candidates += ["utf-8", "gb18030", "gbk", "big5"]
    for enc in candidates:
        try:
            codecs.lookup(enc)
            return raw.decode(enc), enc
        except (LookupError, UnicodeDecodeError):
            continue
    return raw.decode("utf-8", errors="replace"), "utf-8(replace)"


def fetch(url, use_proxy=True, timeout=DEFAULT_TIMEOUT):
    req = Request(
        url,
        headers={
            "User-Agent": UA,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.5",
            "Accept-Encoding": "gzip, deflate",
        },
    )
    opener = make_opener(use_proxy)
    t0 = time.time()
    try:
        with opener.open(req, timeout=timeout) as resp:
            raw = resp.read()
            status = resp.status
            final_url = resp.geturl()
            ctype = resp.headers.get("Content-Type", "")
            if resp.headers.get("Content-Encoding", "").lower() == "gzip" or raw[:2] == b"\x1f\x8b":
                raw = gzip.decompress(raw)
            elif resp.headers.get("Content-Encoding", "").lower() == "deflate":
                try:
                    raw = zlib.decompress(raw)
                except zlib.error:
                    raw = zlib.decompress(raw, -zlib.MAX_WBITS)
            text, enc = decode_body(raw, ctype)
            return {
                "ok": True, "status": status, "url": url, "final_url": final_url,
                "bytes": len(raw), "encoding": enc, "content_type": ctype,
                "elapsed": round(time.time() - t0, 2), "text": text,
            }
    except HTTPError as e:
        body = b""
        try:
            body = e.read()
        except Exception:
            pass
        return {
            "ok": False, "error": f"HTTP {e.code}: {e.reason}", "url": url,
            "status": e.code, "bytes": len(body), "elapsed": round(time.time() - t0, 2),
        }
    except URLError as e:
        return {
            "ok": False, "error": f"URLError: {e.reason}", "url": url,
            "elapsed": round(time.time() - t0, 2),
        }
    except Exception as e:  # noqa: BLE001
        return {
            "ok": False, "error": f"{type(e).__name__}: {e}", "url": url,
            "elapsed": round(time.time() - t0, 2),
        }


class TitleParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.in_title = False
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag.lower() == "title":
            self.in_title = True

    def handle_endtag(self, tag):
        if tag.lower() == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.parts.append(data)


def extract_title(html):
    p = TitleParser()
    try:
        p.feed(html)
    except Exception:
        pass
    title = re.sub(r"\s+", " ", "".join(p.parts)).strip()
    return title


def cmd_probe(args):
    for url in args.urls:
        r = fetch(url, use_proxy=not args.no_proxy)
        if r["ok"]:
            title = extract_title(r["text"])
            print(json.dumps({
                "ok": True, "status": r["status"], "bytes": r["bytes"],
                "encoding": r["encoding"], "elapsed": r["elapsed"],
                "final_url": r["final_url"], "title": title[:120],
            }, ensure_ascii=False))
        else:
            print(json.dumps({"ok": False, "url": r["url"], "error": r.get("error"),
                              "status": r.get("status"), "elapsed": r.get("elapsed")},
                             ensure_ascii=False))
        time.sleep(args.delay)


def cmd_get(args):
    r = fetch(args.url, use_proxy=not args.no_proxy)
    if not r["ok"]:
        print(json.dumps({"ok": False, "error": r.get("error"), "url": args.url},
                         ensure_ascii=False))
        return 1
    with open(args.out, "w", encoding="utf-8", newline="\n") as f:
        f.write(r["text"])
    if args.raw:
        with open(args.raw, "w", encoding="utf-8", newline="\n") as f:
            f.write(r["text"])
    print(json.dumps({
        "ok": True, "status": r["status"], "bytes": r["bytes"],
        "encoding": r["encoding"], "final_url": r["final_url"],
        "title": extract_title(r["text"])[:160], "elapsed": r["elapsed"],
    }, ensure_ascii=False))
    return 0


def cmd_batch(args):
    with open(args.jobs, encoding="utf-8") as f:
        jobs = json.load(f)
    results = []
    for job in jobs:
        url = job["url"]
        out = os.path.join(args.outdir, job["file"])
        raw_path = os.path.join(args.outdir, job.get("raw", job["file"].replace(".txt", ".html")))
        os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
        r = fetch(url, use_proxy=not args.no_proxy)
        rec = {"id": job.get("id"), "url": url, "ok": r["ok"]}
        if r["ok"]:
            with open(out, "w", encoding="utf-8", newline="\n") as f:
                f.write(r["text"])
            if job.get("save_raw"):
                with open(raw_path, "w", encoding="utf-8", newline="\n") as f:
                    f.write(r["text"])
            rec.update({"status": r["status"], "bytes": r["bytes"],
                        "encoding": r["encoding"], "final_url": r["final_url"],
                        "title": extract_title(r["text"])[:160]})
        else:
            rec["error"] = r.get("error")
        results.append(rec)
        print(json.dumps(rec, ensure_ascii=False))
        sys.stdout.flush()
        time.sleep(args.delay)
    if args.report:
        with open(args.report, "w", encoding="utf-8") as f:
            json.dump(results, f, ensure_ascii=False, indent=2)
    return 0


def main():
    ap = argparse.ArgumentParser(description="读政文献采集工具")
    ap.add_argument("--no-proxy", action="store_true", help="直连（默认经本地代理）")
    sub = ap.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("probe")
    p.add_argument("urls", nargs="+")
    p.add_argument("--delay", type=float, default=2.0)
    p.set_defaults(func=cmd_probe)

    g = sub.add_parser("get")
    g.add_argument("url")
    g.add_argument("--out", required=True)
    g.add_argument("--raw")
    g.set_defaults(func=cmd_get)

    b = sub.add_parser("batch")
    b.add_argument("jobs")
    b.add_argument("--outdir", required=True)
    b.add_argument("--delay", type=float, default=3.0)
    b.add_argument("--report")
    b.set_defaults(func=cmd_batch)

    args = ap.parse_args()
    sys.exit(args.func(args) or 0)


if __name__ == "__main__":
    main()
