#!/usr/bin/env python3
"""Scraper riêng cho VNExpress — dùng Jina (HTML→Markdown)."""
import json, re, requests, sys

URL = "https://vnexpress.net/bat-dong-san"

def scrape():
    articles = []
    try:
        r = requests.get(f"https://r.jina.ai/{URL}", headers={"Accept": "text/markdown"}, timeout=20)
        links = re.findall(r'\[([^\]]+)\]\((https?://[^\)]+)\)', r.text)
        for t, l in links:
            if len(t.strip()) < 20 or not re.search(r'-\d{7}\.html', l):
                continue
            articles.append({"title": t.strip(), "url": l, "source": "vnexpress"})
            if len(articles) >= 3:
                break
    except Exception as e:
        print(f"[vnexpress] Error: {e}", file=sys.stderr)
    return articles

if __name__ == "__main__":
    import os
    out = os.environ.get("OUTPUT", "pipeline-output/vnexpress.json")
    json.dump(scrape(), open(out, "w"), ensure_ascii=False)
    print(f"VNExpress: {len(json.load(open(out)))} articles")
