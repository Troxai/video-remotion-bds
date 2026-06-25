#!/usr/bin/env python3
"""Scraper riêng cho Thanh Niên — dùng RSS feed."""
import json, re, requests, sys

URL = "https://thanhnien.vn/rss/kinh-te/dia-oc.rss"

def scrape():
    articles = []
    try:
        r = requests.get(URL, headers={"User-Agent": "Mozilla/5.0"}, timeout=15)
        if r.status_code != 200:
            return articles
        items = re.findall(r'<item>(.*?)</item>', r.text, re.DOTALL)
        for item in items:
            tm = re.search(r'<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</title>', item, re.DOTALL)
            lm = re.search(r'<link>(.*?)</link>', item)
            if tm and lm:
                import html
                t = re.sub(r'<[^>]+>', '', tm.group(1).strip())
                t = html.unescape(t)
                l = lm.group(1).strip()
                if len(t) >= 20:
                    articles.append({"title": t, "url": l, "source": "thanhnien"})
                if len(articles) >= 3:
                    break
    except Exception as e:
        print(f"[thanhnien] Error: {e}", file=sys.stderr)
    return articles

if __name__ == "__main__":
    import os
    out = os.environ.get("OUTPUT", "pipeline-output/thanhnien.json")
    json.dump(scrape(), open(out, "w"), ensure_ascii=False)
    print(f"Thanh Nien: {len(json.load(open(out)))} articles")
