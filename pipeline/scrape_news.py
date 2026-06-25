#!/usr/bin/env python3
"""Scrape 3 articles each from VNE, Thanh Nien, Dan Tri. Output JSON array."""
import json, requests, re, sys, os

SOURCES = [
    ("vnexpress", "https://vnexpress.net/bat-dong-san", "html"),
    ("thanhnien", "https://thanhnien.vn/rss/kinh-te/dia-oc.rss", "rss"),
    ("dantri", "https://dantri.com.vn/rss/bat-dong-san.rss", "rss"),
]

TOPIC = [
    "quy hoạch", "giấy phép", "phê duyệt", "đấu thầu", "đấu giá",
    "giải cứu", "tháo gỡ", "sai phạm", "thanh tra", "xử phạt", "vi phạm",
    "tranh chấp", "lừa đảo", "rủi ro", "lãi suất", "tín dụng", "vốn vay",
    "chính sách", "nghị định", "thông tư", "luật", "thị trường", "giá nhà",
    "tăng giá", "sốt đất", "đóng băng", "dự án", "đầu tư",
    "bất động sản", "địa ốc", "nhà đất", "căn hộ", "chung cư",
    "khu đô thị", "hạ tầng",
]

BLOCK = [
    "mở bán", "ra mắt", "giới thiệu", "khai trương", "căn hộ mẫu",
    "nhà mẫu", "hotline", "ưu đãi", "chiết khấu", "quà tặng", "bốc thăm",
    "phong cách", "nội thất", "trang trí", "decor", "samsung",
    "chứng khoán", "cổ phiếu",
]

def main():
    articles = []
    seen = set()

    for sn, url, method in SOURCES:
        count = 0
        try:
            if method == "rss":
                r = requests.get(url, headers={"User-Agent": "Mozilla/5.0"}, timeout=15)
                if r.status_code != 200:
                    continue
                items = re.findall(r'<item>(.*?)</item>', r.text, re.DOTALL)
                for item in items:
                    if count >= 3:
                        break
                    tm = re.search(r'<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</title>', item, re.DOTALL)
                    lm = re.search(r'<link>(.*?)</link>', item)
                    if tm and lm:
                        t = re.sub(r'<[^>]+>', '', tm.group(1).strip())
                        t = t.replace('&amp;', '&').replace('&apos;', "'").replace('&quot;', '"')
                        l = lm.group(1).strip()
                        if l.split("?")[0] in seen or len(t) < 20:
                            continue
                        if any(kw in t.lower() for kw in BLOCK):
                            continue
                        if any(kw in t.lower() for kw in TOPIC):
                            seen.add(l.split("?")[0])
                            articles.append({"title": t, "url": l, "source": sn})
                            count += 1
            else:
                r = requests.get(f"https://r.jina.ai/{url}", headers={"Accept": "text/markdown"}, timeout=20)
                if r.status_code != 200:
                    continue
                links = re.findall(r'\[([^\]]+)\]\((https?://[^\)]+)\)', r.text)
                for t, l in links:
                    if count >= 3:
                        break
                    if len(t.strip()) < 20 or not re.search(r'-\d{7}\.html', l):
                        continue
                    if l.split("?")[0] in seen:
                        continue
                    if any(kw in t.lower() for kw in BLOCK):
                        continue
                    if any(kw in t.lower() for kw in TOPIC):
                        seen.add(l.split("?")[0])
                        articles.append({"title": t.strip(), "url": l, "source": sn})
                        count += 1
        except Exception as e:
            print(f"[scrape] {sn}: {e}", file=sys.stderr)

    out = os.environ.get("SCRAPE_OUT", "pipeline-output/hermes-articles.json")
    with open(out, "w") as f:
        json.dump(articles, f, ensure_ascii=False)
    print(f"Scraped {len(articles)} articles → {out}")

if __name__ == "__main__":
    main()
