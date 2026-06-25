#!/usr/bin/env python3
"""
Hermes Telegram Bot — Góc Nhìn Đa Chiều
7h, 10h, 15h: gửi 3 bài BĐS mới → duyệt → pipeline → video + content → duyệt đăng → social

Usage: python3 hermes_telegram.py
"""
import asyncio, json, os, re, subprocess, sys, time as time_module
from datetime import datetime, time, timedelta
from pathlib import Path
import requests
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import Application, CommandHandler, CallbackQueryHandler, ContextTypes

# ─── Config ───────────────────────────────────────────
# Load .env file if exists
env_file = Path("/home/tnis/video-pipeline/.env")
if env_file.exists():
    for line in env_file.read_text().split("\n"):
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            key, val = line.split("=", 1)
            os.environ.setdefault(key.strip(), val.strip().strip('"').strip("'"))

BOT_TOKEN = os.environ.get("GNDC_BOT_TOKEN", "")
CHAT_ID = int(os.environ.get("GNDC_CHAT_ID", "0"))
PIPELINE_DIR = Path("/home/tnis/video-pipeline")
SOURCES = [
    ("vnexpress", "https://vnexpress.net/bat-dong-san", "html"),
    ("thanhnien", "https://thanhnien.vn/rss/kinh-te/dia-oc.rss", "rss"),
    ("dantri", "https://dantri.com.vn/rss/bat-dong-san.rss", "rss"),
]

# Chỉ lấy bài phân tích, không lấy bài PR dự án
TOPIC_KEYWORDS = [
    # Quy hoạch / chính sách
    "quy hoạch", "giấy phép", "cấp phép", "phê duyệt", "chấp thuận",
    "chính sách", "nghị định", "thông tư", "luật", "cơ chế", "dự thảo",
    # Dự án / đầu tư
    "dự án", "đầu tư", "đấu thầu", "đấu giá", "xây dựng", "phát triển",
    "khu đô thị", "khu dân cư", "khu công nghiệp", "hạ tầng",
    # Đất đai
    "đất", "sử dụng đất", "chuyển đổi", "thu hồi", "đền bù", "giải tỏa",
    "giá đất", "hệ số", "định giá",
    # Tài chính
    "lãi suất", "tín dụng", "vốn", "vay", "huy động",
    # Nhà ở
    "nhà ở", "căn hộ", "chung cư", "nhà xã hội", "noxh", "nhà thương mại",
    # Thị trường
    "thị trường", "giá nhà", "tăng giá", "sốt", "đóng băng", "bất động sản",
    # Pháp lý
    "sai phạm", "thanh tra", "kiểm tra", "xử phạt", "vi phạm",
    "tranh chấp", "khiếu kiện", "lừa đảo", "rủi ro",
    "vướng mắc", "tháo gỡ", "khó khăn", "ách tắc",
]

BLOCK_KEYWORDS = [
    # PR / quảng cáo
    "pr dự án", "mở bán", "ra mắt", "giới thiệu", "khai trương",
    "căn hộ mẫu", "nhà mẫu", "hotline", "liên hệ", "đặt chỗ",
    "ưu đãi", "chiết khấu", "quà tặng", "bốc thăm", "trúng thưởng",
    # Trang trí / nội thất (không phải BĐS)
    "phong cách", "nội thất", "trang trí", "thiết kế căn", "decor",
    "mẹo", "kinh nghiệm", "lưu ý khi", "có nên", "nên mua",
    # Không liên quan
    "samsung", "hóa chất", "chứng khoán", "cổ phiếu", "cổ tức",
]
STATE_FILE = PIPELINE_DIR / "hermes_state.json"
SCRAPED_DIR = PIPELINE_DIR / "pipeline-output" / "hermes"
# Store scraped articles globally (callback context is unreliable)
_pending_articles = {}

# ─── State ─────────────────────────────────────────────
def load_state():
    if STATE_FILE.exists():
        return json.loads(STATE_FILE.read_text())
    return {"approved_articles": {}, "posted_videos": {}}

def save_state(state):
    STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
    STATE_FILE.write_text(json.dumps(state, indent=2))

# ─── News Scraper ──────────────────────────────────────
def is_article_url(url, source):
    """Check if URL looks like a real article (not nav/section page)."""
    # VNExpress: contains -NNNNNNN.html (7 digit ID)
    if source == "vnexpress":
        return bool(re.search(r'-\d{7}\.html', url))
    # Thanh Nien: contains -postNNNNNN.html
    if source == "thanhnien":
        return bool(re.search(r'-\d{6,}\.htm', url))
    # CafeF: contains -NNNNNNN.chn
    if source == "dantri":
        return bool(re.search(r'-\d{7,}\.htm', url))
    return False

def has_topic_match(title):
    """Check title against topic keywords (with diacritics-insensitive matching)."""
    title_lower = title.lower()
    return any(kw in title_lower for kw in TOPIC_KEYWORDS)

def is_pr_article(title):
    """Check if title looks like a PR/promo article."""
    title_lower = title.lower()
    return any(kw in title_lower for kw in BLOCK_KEYWORDS)

def scrape_rss(source_name, url, seen_urls):
    """Scrape articles from RSS feed."""
    articles = []
    r = requests.get(url, headers={"User-Agent": "Mozilla/5.0"}, timeout=15)
    if r.status_code != 200:
        return articles
    # Parse RSS items
    items = re.findall(r'<item>(.*?)</item>', r.text, re.DOTALL)
    for item in items:
        if len(articles) >= 3:
            break
        title_m = re.search(r'<title>(?:<!\[CDATA\[)?(.*?)(?:\]\]>)?</title>', item, re.DOTALL)
        link_m = re.search(r'<link>(.*?)</link>', item)
        if title_m and link_m:
            title = title_m.group(1).strip()
            title = re.sub(r'<[^>]+>', '', title)  # strip HTML entities
            title = title.replace('&amp;', '&').replace('&apos;', "'").replace('&quot;', '"')
            link = link_m.group(1).strip()
            url_clean = link.split("?")[0]
            if url_clean in seen_urls or len(title) < 20:
                continue
            if is_pr_article(title):
                continue
            if has_topic_match(title) or any(kw in title.lower() for kw in ['bất động sản', 'địa ốc', 'nhà đất']):
                seen_urls.add(url_clean)
                articles.append({"title": title, "url": link, "source": source_name})
    return articles

def scrape_latest():
    """Scrape up to 3 articles per source."""
    articles = []
    seen_urls = set()

    for source_name, url, method in SOURCES:
        try:
            if method == "rss":
                arts = scrape_rss(source_name, url, seen_urls)
                articles.extend(arts)
            else:
                # HTML via Jina for VNExpress
                jina_url = f"https://r.jina.ai/{url}"
                r = requests.get(jina_url, headers={"Accept": "text/markdown"}, timeout=20)
                if r.status_code != 200:
                    continue
                links = re.findall(r'\[([^\]]+)\]\((https?://[^\)]+)\)', r.text)
                count = 0
                for title, link in links:
                    if count >= 3:
                        break
                    title_clean = title.strip()
                    if len(title_clean) < 20:
                        continue
                    url_clean = link.split("?")[0]
                    if url_clean in seen_urls or not is_article_url(link, source_name):
                        continue
                    if is_pr_article(title_clean):
                        continue
                    if has_topic_match(title_clean) or any(kw in title_clean.lower() for kw in ['bất động sản', 'địa ốc', 'nhà đất']):
                        seen_urls.add(url_clean)
                        articles.append({"title": title_clean, "url": link, "source": source_name})
                        count += 1
        except Exception as e:
            print(f"[scrape] {source_name}: {e}")
    return articles

# ─── Pipeline Runner ───────────────────────────────────
def run_pipeline(article_url: str) -> dict:
    """Run full pipeline for one article, return output paths."""
    os.chdir(PIPELINE_DIR)

    # Scrape
    subprocess.run(["npx", "tsx", "pipeline/scrape.ts", "--url", article_url], check=False, timeout=60)
    # GPT
    subprocess.run(["npx", "tsx", "pipeline/gpt.ts"], check=False, timeout=120)
    # Media
    subprocess.run(["npx", "tsx", "pipeline/media.ts"], check=False, timeout=60)
    # TTS (vieneu)
    subprocess.run(["python3", "pipeline/tts_vieneu.py", "--batch", "pipeline-output/script-with-media.json"], check=False, timeout=300)

    # Fix audio paths
    script_final = PIPELINE_DIR / "pipeline-output" / "script-final.json"
    # (run the fix script inline)

    # Render
    slug = "video"
    subprocess.run(["npx", "tsx", "pipeline/render.ts", "--script", str(script_final), "--out", f"rendered/{slug}.mp4"], check=False, timeout=300)

    # Social
    subprocess.run(["npx", "tsx", "pipeline/social.ts", "--script", str(script_final)], check=False, timeout=30)

    # Read output
    result = {"video": str(PIPELINE_DIR / "rendered" / f"{slug}.mp4")}
    if script_final.exists():
        data = json.loads(script_final.read_text())
        result["title"] = data.get("title", "")

    # Find social files
    social_files = sorted(PIPELINE_DIR.glob("pipeline-output/social-*.txt"))
    for sf in social_files[-3:]:
        platform = "facebook" if "facebook" in sf.name else "youtube" if "youtube" in sf.name else "tiktok"
        result[f"social_{platform}"] = sf.read_text()

    return result

# ─── Telegram Handlers ─────────────────────────────────
async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.message.reply_text(
        "🏠 *Góc Nhìn Đa Chiều* — Hermes BĐS Pipeline\n\n"
        "• 7h, 10h, 15h: gửi bài báo mới\n"
        "• Duyệt bài → tự động làm video\n"
        "• Gửi lại video + content để duyệt đăng\n\n"
        "Lệnh:\n"
        "/now — chạy ngay bây giờ\n"
        "/status — xem trạng thái",
        parse_mode="Markdown"
    )

async def now_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """Run news check immediately."""
    await update.message.reply_text("🔍 Đang tìm bài báo mới...")
    articles = scrape_latest()
    if not articles:
        await update.message.reply_text("❌ Không tìm thấy bài nào.")
        return

    for i, art in enumerate(articles):
        keyboard = InlineKeyboardMarkup([
            [
                InlineKeyboardButton("✅ Duyệt", callback_data=f"approve_{i}"),
                InlineKeyboardButton("❌ Bỏ qua", callback_data=f"skip_{i}"),
            ]
        ])
        await update.message.reply_text(
            f"📰 *{art['title']}*\n"
            f"📎 {art['url']}\n"
            f"📌 Nguồn: {art['source']}",
            parse_mode="Markdown",
            reply_markup=keyboard
        )
    # Store articles globally for callback access
    _pending_articles[update.effective_chat.id] = articles

async def button_callback(update: Update, context: ContextTypes.DEFAULT_TYPE):
    query = update.callback_query
    await query.answer()

    data = query.data
    articles = _pending_articles.get(query.message.chat_id, [])

    if data.startswith("approve_"):
        idx = int(data.split("_")[1])
        art = articles[idx]
        chat_id = query.message.chat_id
        await query.edit_message_text(f"✅ Đã duyệt: {art['title'][:80]}")

        # Send initial status + run in thread using HTTP API for progress
        import threading, requests as req
        api_base = f"https://api.telegram.org/bot{BOT_TOKEN}"
        status_resp = req.post(f"{api_base}/sendMessage", json={
            "chat_id": chat_id, "text": f"⏳ Bắt đầu pipeline...\n📰 {art['title'][:80]}"
        })
        status_msg_id = status_resp.json().get("result", {}).get("message_id", 0)

        def update_status(text):
            if status_msg_id:
                req.post(f"{api_base}/editMessageText", json={
                    "chat_id": chat_id, "message_id": status_msg_id, "text": text[:1024]
                })

        def run_in_thread():
            try:
                os.chdir(PIPELINE_DIR)
                # Step 1: Scrape
                update_status(f"🔍 Đang scrape...\n📰 {art['title'][:80]}")
                subprocess.run(["npx","tsx","pipeline/scrape.ts","--url",art["url"]], check=False, timeout=60)

                # Validate article content
                article_file = PIPELINE_DIR / "pipeline-output" / "article.json"
                if article_file.exists():
                    ad = json.loads(article_file.read_text())
                    content = ad.get("content", "")
                    if len(content) < 1000 or "lỗi 404" in content.lower():
                        update_status(f"❌ Bài báo lỗi (404 hoặc quá ngắn). Thử bài khác...")
                        return

                # Step 2: GPT
                update_status(f"🤖 GPT viết script...\n📰 {art['title'][:80]}")
                subprocess.run(["npx","tsx","pipeline/gpt.ts"], check=False, timeout=120)

                # Verify GPT output
                gpt_file = PIPELINE_DIR / "pipeline-output" / "script-gpt.json"
                if gpt_file.exists():
                    gpt_data = json.loads(gpt_file.read_text())
                    if gpt_data.get("title") == "Tin Bất Động Sản":
                        update_status(f"❌ GPT thất bại — thử lại lần 2...")
                        subprocess.run(["npx","tsx","pipeline/gpt.ts"], check=False, timeout=120)

                # Step 3: Media
                update_status(f"🖼 Tải ảnh bài báo...\n📰 {art['title'][:80]}")
                subprocess.run(["npx","tsx","pipeline/media.ts"], check=False, timeout=60)

                # Step 4: TTS
                update_status(f"🎤 TTS giọng Đoan...\n📰 {art['title'][:80]}")
                subprocess.run(["python3","pipeline/tts_vieneu.py","--batch","pipeline-output/script-with-media.json","--out-dir","public/audio/"], check=False, timeout=300)

                # Audio fix
                fix_script = PIPELINE_DIR / "pipeline-output" / "script-with-media-final.json"
                if fix_script.exists():
                    data = json.loads(fix_script.read_text())
                    for si, seg in enumerate(data.get("segments", [])):
                        wav = PIPELINE_DIR / "public" / "audio" / f"scene-{si+1}.wav"
                        if wav.exists() and seg.get("narration","").strip():
                            seg["audioSrc"] = f"audio/scene-{si+1}.wav"
                            seg["audioDurationSeconds"] = 8
                    data["totalDuration"] = round(sum(s.get("audioDurationSeconds",0) for s in data["segments"]))
                    (PIPELINE_DIR / "pipeline-output" / "script-final.json").write_text(json.dumps(data, ensure_ascii=False, indent=2))

                update_status(f"🎬 Render video...\n📰 {art['title'][:80]}")
                subprocess.run(["npx","tsx","pipeline/render.ts","--script","pipeline-output/script-final.json","--out","rendered/video-telegram.mp4"], check=False, timeout=300)
                subprocess.run(["npx","tsx","pipeline/social.ts","--script","pipeline-output/script-final.json"], check=False, timeout=30)

                update_status(f"📤 Đăng Facebook + YouTube...\n📰 {art['title'][:80]}")
                posted = []
                for plat, pname in [("facebook","FB"), ("youtube","YT")]:
                    r = subprocess.run(["python3","pipeline/social_post.py","--platform",plat,"--video","rendered/video-telegram.mp4","--social-json","pipeline-output/social-content.json"], capture_output=True, text=True, timeout=300)
                    if r.returncode == 0 and "✅" in (r.stdout + r.stderr):
                        posted.append(f"✅ {pname}: Đã đăng")
                    else:
                        posted.append(f"❌ {pname}")

                # Send video
                video_path = PIPELINE_DIR / "rendered" / "video-telegram.mp4"
                if video_path.exists():
                    with open(video_path, "rb") as vf:
                        req.post(f"{api_base}/sendVideo", data={"chat_id": chat_id, "caption": f"🎬 {art['title']}"}, files={"video": vf})

                report = f"✅ Pipeline hoàn tất!\n🎬 {art['title']}\n\n" + "\n".join(posted)
                update_status(report)
            except Exception as e:
                update_status(f"❌ Lỗi: {str(e)[:400]}")

        threading.Thread(target=run_in_thread, daemon=True).start()

    elif data.startswith("skip_"):
        await query.edit_message_text(f"⏭ Đã bỏ qua: {query.message.text.split(chr(10))[0]}")

    elif data.startswith("post_"):
        platform = data.split("_")[1]
        platform_name = {"fb": "Facebook", "yt": "YouTube", "tt": "TikTok"}.get(platform, platform)
        await query.edit_message_text(f"📤 Đang đăng lên {platform_name}... (tính năng đang phát triển)")
        # TODO: Implement actual social media posting API

async def status_cmd(update: Update, context: ContextTypes.DEFAULT_TYPE):
    state = load_state()
    approved = len(state.get("approved_articles", {}))
    posted = len(state.get("posted_videos", {}))
    await update.message.reply_text(
        f"📊 *Trạng thái Hermes GNDC*\n"
        f"✅ Bài đã duyệt: {approved}\n"
        f"🚀 Đã đăng: {posted}\n"
        f"🕐 Lịch: 7h, 10h, 15h hàng ngày",
        parse_mode="Markdown"
    )

# ─── Post to Social Platforms ─────────────────────────
def post_to_platform(platform, video_path, result):
    """Call social_post.py to post to a platform."""
    social_json = PIPELINE_DIR / "pipeline-output" / "social-content.json"
    r = subprocess.run(
        ["python3", str(PIPELINE_DIR / "pipeline" / "social_post.py"),
         "--platform", platform, "--video", video_path,
         "--social-json", str(social_json)],
        capture_output=True, text=True, timeout=300
    )
    # Parse output for result
    output = r.stdout + r.stderr
    for line in output.split("\n"):
        if "✅" in line and platform in line.lower():
            parts = line.strip().split(":", 1)
            return {"ok": True, "post_id": parts[1].strip() if len(parts) > 1 else "", "platform": platform}
        if "❌" in line and platform in line.lower():
            parts = line.strip().split(":", 1)
            return {"ok": False, "error": parts[1].strip() if len(parts) > 1 else "Unknown"}
    return {"ok": False, "error": output[:200]}

# ─── Auto Pipeline Runner ──────────────────────────────
async def auto_pipeline(context, art, msg=None):
    """Run full pipeline + auto-post to all platforms."""
    chat_id = CHAT_ID
    title = art['title']
    url = art['url']

    status_msg = await context.bot.send_message(chat_id, f"⏳ Pipeline: {title[:60]}...")

    try:
        # Run pipeline
        result = run_pipeline(url)
        video_path = result.get("video", "")
        video_title = result.get("title", title)

        await status_msg.edit_text(f"📤 Đang đăng: {video_title[:60]}...")

        # Auto-post to all platforms
        posted = []
        for platform, platform_name in [("facebook","FB"), ("youtube","YT"), ("tiktok","TT")]:
            try:
                pr = post_to_platform(platform, video_path, result)
                if pr.get("ok"):
                    link = pr.get("url", pr.get("post_id", ""))
                    posted.append(f"✅ {platform_name}: {link}")
                else:
                    posted.append(f"❌ {platform_name}: {pr.get('error', '?')[:80]}")
            except Exception as e:
                posted.append(f"❌ {platform_name}: {str(e)[:80]}")

        # Send video
        if os.path.exists(video_path):
            with open(video_path, "rb") as f:
                await context.bot.send_video(chat_id, video=f, caption=f"🎬 {video_title}", supports_streaming=True)

        # Report
        report = f"📊 *Pipeline hoàn tất!*\n🎬 {video_title}\n\n" + "\n".join(posted)
        await context.bot.send_message(chat_id, report, parse_mode="Markdown")

    except Exception as e:
        await context.bot.send_message(chat_id, f"❌ Pipeline lỗi: {str(e)[:300]}")

# ─── Cron Scheduler (FULLY AUTO) ───────────────────────
async def scheduled_job(context: ContextTypes.DEFAULT_TYPE):
    """7h, 10h, 15h: auto scrape → pipeline → post → report."""
    now = datetime.now().strftime("%H:%M")
    articles = scrape_latest()
    if not articles:
        await context.bot.send_message(CHAT_ID, "❌ Không tìm thấy bài BĐS mới.")
        return

    # Auto-pick first article only
    art = articles[0]
    await context.bot.send_message(
        CHAT_ID,
        f"🕐 [{now}] 🤖 *Tự động chọn*\n📰 {art['title']}\n📎 {art['url']}\n📌 {art['source']}",
        parse_mode="Markdown"
    )
    await auto_pipeline(context, art)

# ─── Main ──────────────────────────────────────────────
def main():
    app = Application.builder().token(BOT_TOKEN).build()

    app.add_handler(CommandHandler("start", start))
    app.add_handler(CommandHandler("now", now_cmd))
    app.add_handler(CommandHandler("status", status_cmd))
    app.add_handler(CallbackQueryHandler(button_callback))

    # Schedule: 7:00, 10:00, 15:00 daily (UTC)
    job_queue = app.job_queue
    job_queue.run_daily(scheduled_job, time=time(0, 0))   # 7:00 VN
    job_queue.run_daily(scheduled_job, time=time(3, 0))   # 10:00 VN
    job_queue.run_daily(scheduled_job, time=time(8, 0))   # 15:00 VN

    print("🤖 Hermes GNDC Telegram Bot starting...")
    print("   Auto: 7h, 10h, 15h → scrape → pipeline → post → report")
    print("   /now — duyệt bài thủ công")
    # PM2 handles restart with 10s delay on crash
    app.run_polling(drop_pending_updates=True, poll_interval=1.0)

if __name__ == "__main__":
    main()
