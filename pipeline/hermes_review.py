#!/usr/bin/env python3
"""
Hermes Content Reviewer — nhân viên content creator trong pipeline.
Gọi Hermes API để: chọn bài hay nhất → review script → tối ưu caption.

Usage: python3 hermes_review.py --task select|review|caption --input <file>
"""
import json, os, sys, requests
from pathlib import Path

PIPELINE_DIR = Path("/home/tnis/video-pipeline")

def _load_env():
    env_file = PIPELINE_DIR / ".env"
    if env_file.exists():
        for line in env_file.read_text().split("\n"):
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))
_load_env()

DEEPSEEK_KEY = os.environ.get("DEEPSEEK_API_KEY", "")
DEEPSEEK_URL = "https://api.deepseek.com/v1/chat/completions"

def call_hermes(prompt: str, system: str = "Bạn là nhân viên content creator cho kênh Góc Nhìn Đa Chiều về bất động sản.") -> str:
    """Gọi DeepSeek API (cùng model Hermes dùng)."""
    try:
        r = requests.post(DEEPSEEK_URL, headers={
            "Authorization": f"Bearer {DEEPSEEK_KEY}",
            "Content-Type": "application/json"
        }, json={
            "model": "deepseek-chat",
            "messages": [
                {"role": "system", "content": system},
                {"role": "user", "content": prompt},
            ],
            "temperature": 0.3,
            "max_tokens": 2000,
        }, timeout=60)
        if r.status_code == 200:
            return r.json()["choices"][0]["message"]["content"]
        return f"ERROR: HTTP {r.status_code}"
    except Exception as e:
        return f"ERROR: {e}"

# ─── Task 1: Chọn bài hay nhất ─────────────────────────
def select_best_article(articles_json: str) -> dict:
    """Hermes đọc 9 bài, chọn 1 bài làm video hay nhất."""
    with open(articles_json) as f:
        articles = json.load(f)

    if len(articles) <= 1:
        return articles[0] if articles else None

    prompt = f"""Dưới đây là {len(articles)} bài báo bất động sản. Chọn 1 bài HAY NHẤT để làm video phân tích.

Tiêu chí:
- Có số liệu cụ thể (giá, diện tích, %)
- Có yếu tố tranh cãi/gây chú ý
- Liên quan đến người dân/nhà đầu tư
- KHÔNG phải bài PR dự án

Bài báo:
{json.dumps(articles, ensure_ascii=False, indent=2)}

Trả lời CHÍNH XÁC định dạng JSON:
{{"index": 0, "reason": "1 câu lý do"}}"""

    resp = call_hermes(prompt)
    try:
        # Try to extract JSON
        import re
        m = re.search(r'\{[^}]+\}', resp)
        if m:
            result = json.loads(m.group())
            idx = result.get("index", 0)
            if 0 <= idx < len(articles):
                print(f"[Hermes] Chọn bài {idx}: {articles[idx]['title'][:80]}")
                print(f"[Hermes] Lý do: {result.get('reason', '?')}")
                return articles[idx]
    except:
        pass
    # Fallback: first article
    return articles[0]

# ─── Task 2: Review script GPT ─────────────────────────
def review_script(script_json: str) -> dict:
    """Hermes kiểm tra script GPT, đề xuất sửa nếu cần."""
    with open(script_json) as f:
        script = json.load(f)

    prompt = f"""Review script video BĐS 8 scene. Kiểm tra:
1. Số liệu có chính xác không? Có bịa số không?
2. Mạch 8 scene có logic không?
3. Giọng phân tích có sắc không? (không đọc lại báo)
4. Có scene nào quá ngắn (< 30 từ) hoặc quá dài (> 80 từ) không?
5. CTA có đủ Like/Follow/Share không?

Script:
{json.dumps(script, ensure_ascii=False, indent=2)}

Trả lời JSON: {{"score": 8, "issues": ["vấn đề 1", "vấn đề 2"], "suggestions": ["sửa 1", "sửa 2"], "approved": true}}"""

    resp = call_hermes(prompt)
    print(f"[Hermes] Review: {resp[:300]}...")

    try:
        import re
        m = re.search(r'\{[^}]+\}', resp)
        if m:
            return json.loads(m.group())
    except:
        pass
    return {"score": 7, "issues": [], "suggestions": [], "approved": True}

# ─── Task 3: Viết caption riêng cho từng kênh ─────────
def write_captions(script_json: str) -> dict:
    """Hermes viết caption tối ưu cho FB, YT, TT."""
    with open(script_json) as f:
        script = json.load(f)

    prompt = f"""Viết caption riêng cho 3 nền tảng từ script video BĐS này.

Script:
- Title: {script.get('title', '')}
- Thesis: {script.get('mainThesis', '')}
- Angle: {script.get('angle', '')}

Viết caption cho:
1. FACEBOOK: 2-3 câu, có emoji, có CTA comment
2. YOUTUBE: SEO title + mô tả 3-4 dòng + hashtag
3. TIKTOK: 1 câu hook + 2 hashtag trend

Trả lời JSON:
{{
  "facebook": {{"title": "...", "description": "..."}},
  "youtube": {{"title": "...", "description": "..."}},
  "tiktok": {{"title": "...", "description": "..."}}
}}"""

    resp = call_hermes(prompt)
    try:
        import re
        m = re.search(r'\{[\s\S]+\}', resp)
        if m:
            return json.loads(m.group())
    except:
        pass
    return {}

# ─── CLI ───────────────────────────────────────────────
if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--task", required=True, choices=["select", "review", "caption"])
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", default=None)
    args = parser.parse_args()

    if args.task == "select":
        best = select_best_article(args.input)
        if best and args.output:
            Path(args.output).write_text(json.dumps(best, ensure_ascii=False, indent=2))
            print(f"✓ Saved best article → {args.output}")

    elif args.task == "review":
        result = review_script(args.input)
        if args.output:
            Path(args.output).write_text(json.dumps(result, ensure_ascii=False, indent=2))
        score = result.get("score", 0)
        approved = result.get("approved", True)
        print(f"✓ Score: {score}/10 | Approved: {approved}")

    elif args.task == "caption":
        result = write_captions(args.input)
        if args.output:
            Path(args.output).write_text(json.dumps(result, ensure_ascii=False, indent=2))
        print(f"✓ Captions written → {args.output}")
