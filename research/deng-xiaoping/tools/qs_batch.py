#!/usr/bin/env python3
"""求是网批量搜索：读取查询列表，逐条调用公开搜索 API，合并保存。"""
import argparse
import importlib.util
import json
import pathlib
import time


def load_mod():
    p = pathlib.Path(__file__).with_name("qs_search.py")
    spec = importlib.util.spec_from_file_location("qs_search_mod", p)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("queries_file", help="每行一个查询；可用 title:: 前缀限定标题")
    ap.add_argument("--size", type=int, default=10)
    ap.add_argument("--out", required=True)
    ap.add_argument("--delay", type=float, default=2.0)
    args = ap.parse_args()

    mod = load_mod()
    queries = []
    with open(args.queries_file, encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            field = ""
            if line.startswith("title::"):
                field, line = "title", line[len("title::"):].strip()
            queries.append((line, field))

    out = []
    for kw, field in queries:
        payload = {"pageNum": 1, "pageSize": args.size, "sortField": "_score",
                   "highlight": False, "keyword": kw}
        if field:
            payload["searchFields"] = [field]
        try:
            r = mod.post_json(payload)
            items = r.get("data", {}).get("list", []) if isinstance(r, dict) else []
            total = r.get("data", {}).get("total") if isinstance(r, dict) else None
        except Exception as e:  # noqa: BLE001
            items, total = [], None
            print(json.dumps({"query": kw, "error": str(e)}, ensure_ascii=False))
        rec = {"query": kw, "field": field or "all", "total": total,
               "results": [{"title": x.get("title"), "url": x.get("origin_url"),
                            "date": x.get("release_date"), "origin": x.get("origin"),
                            "author": x.get("author"),
                            "desc": (x.get("description") or "")[:200]}
                           for x in items]}
        out.append(rec)
        print(json.dumps({"query": kw, "total": total, "got": len(items)},
                         ensure_ascii=False))
        time.sleep(args.delay)

    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
    print(json.dumps({"queries": len(out), "out": args.out}, ensure_ascii=False))


if __name__ == "__main__":
    main()
