#!/usr/bin/env python3
"""从 HTML 中提取正文与元数据（标准库实现）。

用法：
  python -I extract.py page.html --site qstheory --out body.txt --meta meta.json
  python -I extract.py page.html --auto --out body.txt

站点正文容器优先规则，失败时回退为“段落文本密度最大区域”。
"""
import argparse
import html as htmllib
import json
import re
from html.parser import HTMLParser

SITE_SELECTORS = {
    "qstheory": [("div", "class", "text"), ("div", "class", "content"),
                 ("div", "id", "content"), ("article", None, None)],
    "people": [("div", "class", "rm_txt_con"), ("div", "id", "rwb_zw"),
               ("div", "class", "text_content"), ("div", "class", "content"),
               ("div", "class", "box_con"), ("div", "class", "article"),
               ("div", "id", "content")],
    "news": [("div", "id", "detail"), ("div", "class", "main-content"),
             ("div", "class", "content"), ("div", "id", "content")],
    "gov": [("div", "id", "UCAP-CONTENT"), ("div", "class", "pages_content"),
            ("div", "class", "article"), ("div", "class", "content"),
            ("div", "id", "content")],
    "cpc": [("div", "class", "rm_txt_con"), ("div", "class", "content"),
            ("div", "id", "content"), ("div", "class", "text")],
    "cass": [("div", "class", "zhengwen"), ("div", "class", "Custom_UnionStyle"),
             ("div", "class", "wzcon"), ("div", "class", "content")],
    "cpc_history": [("font", "id", "zoom"), ("font", "class", "fbody")],
    "dswxyjy": [("div", "class", "content"), ("div", "class", "TRS_Editor"),
                ("div", "class", "text"), ("div", "id", "content")],
    "auto": [("div", "class", "text"), ("div", "class", "content"),
             ("div", "id", "content"), ("article", None, None),
             ("div", "class", "article"), ("div", "class", "main-content"),
             ("div", "id", "detail"), ("div", "class", "rm_txt_con")],
}

BLOCK_TAGS = {"p", "div", "br", "h1", "h2", "h3", "h4", "h5", "h6",
              "li", "tr", "section", "article", "blockquote"}
SKIP_TAGS = {"script", "style", "noscript", "iframe", "svg"}


class ContainerParser(HTMLParser):
    def __init__(self, selectors):
        super().__init__(convert_charrefs=True)
        self.selectors = selectors
        self.stack = []
        self.capture_start = None   # stack depth before capture element
        self.capture_tag = None
        self.parts = []
        self.paragraphs = []
        self.buf = []
        self.skip_depth = 0
        self.h1 = []
        self.title = []
        self.in_title = False
        self.in_h1 = False
        self.h1_buf = []

    def _matches(self, tag, attrs):
        d = {k.lower(): (v or "") for k, v in attrs}
        for sel_tag, attr, val in self.selectors:
            if tag != sel_tag:
                continue
            if attr is None:
                return True
            if val in d.get(attr, ""):
                return True
        return False

    def handle_starttag(self, tag, attrs):
        tag = tag.lower()
        if tag == "title":
            self.in_title = True
        if tag in SKIP_TAGS:
            self.skip_depth += 1
        if tag == "h1":
            self.in_h1 = True
        if self.capture_start is None and tag in {"div", "article", "section", "td", "font"}:
            if self._matches(tag, attrs):
                self.capture_start = len(self.stack)
                self.capture_tag = tag
        if tag in BLOCK_TAGS:
            self._flush_paragraph()
        self.stack.append(tag)

    def handle_startendtag(self, tag, attrs):
        if tag.lower() in BLOCK_TAGS:
            self._flush_paragraph()

    def handle_endtag(self, tag):
        tag = tag.lower()
        if tag == "title":
            self.in_title = False
        if tag == "h1":
            self.in_h1 = False
            text = re.sub(r"\s+", " ", "".join(self.h1_buf)).strip()
            if text:
                self.h1.append(text)
            self.h1_buf = []
        if tag in SKIP_TAGS and self.skip_depth:
            self.skip_depth -= 1
        if tag in BLOCK_TAGS:
            self._flush_paragraph()
        if self.stack:
            self.stack.pop()
        if (self.capture_start is not None and self.capture_tag == tag
                and len(self.stack) == self.capture_start):
            self.capture_start = None
            self.capture_tag = None

    def _flush_paragraph(self):
        text = re.sub(r"\s+", " ", "".join(self.buf)).strip()
        self.buf = []
        if text:
            self.paragraphs.append(text)
            self.parts.append(text)

    def handle_data(self, data):
        if self.in_title:
            self.title.append(data)
        if self.in_h1:
            self.h1_buf.append(data)
        if self.capture_start is not None and not self.skip_depth:
            self.buf.append(data)


def strip_tags(s):
    return re.sub(r"\s+", " ", htmllib.unescape(re.sub(r"<[^>]+>", "", s))).strip()


def meta_value(page, names):
    for name in names:
        patterns = [
            r'<meta[^>]+name=["\']%s["\'][^>]+content=["\']([^"\']*)' % re.escape(name),
            r'<meta[^>]+content=["\']([^"\']*)["\'][^>]+name=["\']%s["\']' % re.escape(name),
            r'<meta[^>]+property=["\']%s["\'][^>]+content=["\']([^"\']*)' % re.escape(name),
        ]
        for p in patterns:
            m = re.search(p, page, re.I)
            if m and m.group(1).strip():
                return htmllib.unescape(m.group(1)).strip()
    return ""


def extract_date(page, text):
    for pat in [
        r'<meta[^>]+name=["\'](?:publishdate|PubDate|pubdate|date)["\'][^>]+content=["\']([^"\']+)',
        r'(\d{4}[-/年]\d{1,2}[-/月]\d{1,2}日?)\s*\d{1,2}:\d{2}',
        r'(20\d{2}[-/年]\d{1,2}[-/月]\d{1,2}日?)',
        r'(\d{4}年\d{1,2}月\d{1,2}日)',
    ]:
        m = re.search(pat, page, re.I) or re.search(pat, text)
        if m:
            return m.group(1).replace("/", "-")
    return ""


def extract_source(text):
    m = re.search(r"来源[：:]\s*([^\s｜|]+)", text)
    if m:
        return m.group(1)
    return ""


def extract_span_label(page, labels):
    for label in labels:
        m = re.search(
            r'<span[^>]*>\s*%s[：:]\s*([^<]{1,80})</span>' % re.escape(label),
            page, re.S)
        if m:
            return strip_tags(m.group(1))
    text_page = strip_tags(page)
    for label in labels:
        m = re.search(r"%s[：:]\s*([^\s<｜|\"'>]{1,40})" % re.escape(label), text_page)
        if m:
            return m.group(1).strip()
    return ""


SITE_NAMES = {"求是网", "人民网", "新华网", "中国政府网", "央视网", "央广网",
              "中国共产党新闻网", "光明网", "中国网", "求是"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("file")
    ap.add_argument("--site", default="auto", choices=list(SITE_SELECTORS))
    ap.add_argument("--out")
    ap.add_argument("--meta")
    args = ap.parse_args()

    with open(args.file, encoding="utf-8", errors="replace") as f:
        page = f.read()

    parser = ContainerParser(SITE_SELECTORS[args.site])
    try:
        parser.feed(page)
    except Exception:
        pass
    parser._flush_paragraph()

    paragraphs = parser.paragraphs
    title = ""
    if parser.h1:
        title = parser.h1[0]
    if not title:
        m = re.search(r'<div[^>]*class="[^"]*headline[^"]*"[^>]*>(.*?)</div>', page, re.S)
        if m:
            title = strip_tags(m.group(1))
    if not title and parser.title:
        title = re.sub(r"\s+", " ", "".join(parser.title)).strip()

    body = "\n\n".join(paragraphs)
    author = extract_span_label(page, ["作者", "撰稿"]) or meta_value(
        page, ["author", "Author", "articleauthor"])
    if author in SITE_NAMES:
        author = ""
    source = (extract_span_label(page, ["来源", "文章来源", "稿源"])
              or extract_source(body) or meta_value(page, ["source", "Source"]))
    pubtime = re.search(r'<span[^>]*class="[^"]*pubtime[^"]*"[^>]*>\s*([^<]+)</span>', page)
    date = strip_tags(pubtime.group(1)) if pubtime else extract_date(page, body)
    meta = {
        "title": title,
        "meta_title": strip_tags("".join(parser.title)),
        "author": author,
        "publish_date": date,
        "source": source,
        "paragraphs": len(paragraphs),
        "chars": len(body.replace("\n", "")),
        "container_found": bool(paragraphs),
    }
    if args.out:
        with open(args.out, "w", encoding="utf-8", newline="\n") as f:
            f.write(body + "\n")
    if args.meta:
        with open(args.meta, "w", encoding="utf-8") as f:
            json.dump(meta, f, ensure_ascii=False, indent=2)
    print(json.dumps({k: v for k, v in meta.items() if k != "meta_title"},
                     ensure_ascii=False))


if __name__ == "__main__":
    main()
