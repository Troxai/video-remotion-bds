#!/usr/bin/env python3
"""
Social Media Auto-Poster — Facebook, YouTube, TikTok
Đọc social-content.json + video → đăng lên các nền tảng.

Setup mỗi nền tảng cần API keys riêng (xem hướng dẫn bên dưới).
"""
import json, os, sys, time
from pathlib import Path
from datetime import datetime

PIPELINE_DIR = Path("/home/tnis/video-pipeline")

def _load_env():
    """Read .env into os.environ."""
    env_file = PIPELINE_DIR / ".env"
    if env_file.exists():
        for line in env_file.read_text().split("\n"):
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

_load_env()

def load_config():
    """Load social API keys from environment."""
    return {
        # Facebook: Page Access Token từ Facebook Graph API
        "fb_page_token": os.environ.get("FB_PAGE_TOKEN", ""),
        "fb_page_id": os.environ.get("FB_PAGE_ID", ""),
        # YouTube: OAuth2 credentials
        "yt_client_id": os.environ.get("YT_CLIENT_ID", ""),
        "yt_client_secret": os.environ.get("YT_CLIENT_SECRET", ""),
        "yt_refresh_token": os.environ.get("YT_REFRESH_TOKEN", ""),
        # TikTok: Access Token từ TikTok for Developers
        "tt_access_token": os.environ.get("TT_ACCESS_TOKEN", ""),
        "tt_open_id": os.environ.get("TT_OPEN_ID", ""),
    }

# ═══════════════════════════════════════════════════════════
# FACEBOOK
# ═══════════════════════════════════════════════════════════
def post_facebook(video_path: str, title: str, description: str) -> dict:
    """
    Đăng video lên Facebook Page.
    Cần: FB_PAGE_TOKEN, FB_PAGE_ID
    Setup: https://developers.facebook.com/docs/video-api
    """
    import requests
    cfg = load_config()
    token = cfg["fb_page_token"]
    page_id = cfg["fb_page_id"]

    if not token or not page_id:
        return {"ok": False, "error": "Missing FB_PAGE_TOKEN or FB_PAGE_ID in .env"}

    # Step 1: Init upload session
    file_size = os.path.getsize(video_path)
    url = f"https://graph.facebook.com/v19.0/{page_id}/videos"
    params = {
        "access_token": token,
        "upload_phase": "start",
        "file_size": file_size,
    }
    r = requests.post(url, json=params)
    data = r.json()
    if "error" in data:
        return {"ok": False, "error": data["error"]["message"]}

    upload_session_id = data["upload_session_id"]
    video_id = data.get("video_id", "")

    # Step 2: Upload video chunks
    chunk_size = 10 * 1024 * 1024  # 10MB chunks
    with open(video_path, "rb") as f:
        offset = 0
        while True:
            chunk = f.read(chunk_size)
            if not chunk:
                break
            url2 = f"https://graph.facebook.com/v19.0/{page_id}/videos"
            files = {"video_file_chunk": ("video.mp4", chunk, "video/mp4")}
            params2 = {
                "access_token": token,
                "upload_phase": "transfer",
                "upload_session_id": upload_session_id,
                "start_offset": offset,
            }
            r2 = requests.post(url2, params=params2, files=files)
            offset += len(chunk)

    # Step 3: Finish upload with metadata
    url3 = f"https://graph.facebook.com/v19.0/{page_id}/videos"
    params3 = {
        "access_token": token,
        "upload_phase": "finish",
        "upload_session_id": upload_session_id,
        "title": title,
        "description": description,
    }
    r3 = requests.post(url3, json=params3)
    result = r3.json()

    if result.get("success"):
        return {"ok": True, "post_id": result.get("video_id", ""), "platform": "facebook"}
    return {"ok": False, "error": str(result)}


# ═══════════════════════════════════════════════════════════
# YOUTUBE
# ═══════════════════════════════════════════════════════════
def post_youtube(video_path: str, title: str, description: str, hashtags: list = None) -> dict:
    """
    Upload video lên YouTube.
    Cần: YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN
    Setup: https://console.cloud.google.com/ → YouTube Data API v3
    """
    try:
        from google.oauth2.credentials import Credentials
        from googleapiclient.discovery import build
        from googleapiclient.http import MediaFileUpload
    except ImportError:
        return {"ok": False, "error": "Missing google-auth/google-api-python-client. Run: pip install google-auth google-api-python-client"}

    cfg = load_config()
    client_id = cfg["yt_client_id"]
    client_secret = cfg["yt_client_secret"]
    refresh_token = cfg["yt_refresh_token"]

    if not all([client_id, client_secret, refresh_token]):
        return {"ok": False, "error": "Missing YT_CLIENT_ID/YT_CLIENT_SECRET/YT_REFRESH_TOKEN"}

    creds = Credentials(
        token=None,
        refresh_token=refresh_token,
        client_id=client_id,
        client_secret=client_secret,
        token_uri="https://oauth2.googleapis.com/token",
    )
    youtube = build("youtube", "v3", credentials=creds)

    body = {
        "snippet": {
            "title": title[:100],
            "description": description[:5000],
            "tags": hashtags[:15] if hashtags else [],
            "categoryId": "22",  # People & Blogs
        },
        "status": {"privacyStatus": "public"},
    }

    media = MediaFileUpload(video_path, mimetype="video/mp4", resumable=True)
    request = youtube.videos().insert(part="snippet,status", body=body, media_body=media)

    response = None
    while response is None:
        status, response = request.next_chunk()
        if status:
            print(f"   YouTube upload: {int(status.progress() * 100)}%")

    return {"ok": True, "post_id": response["id"], "platform": "youtube",
            "url": f"https://youtube.com/watch?v={response['id']}"}


# ═══════════════════════════════════════════════════════════
# TIKTOK
# ═══════════════════════════════════════════════════════════
def post_tiktok(video_path: str, title: str, description: str) -> dict:
    """
    Đăng video lên TikTok.
    Cần: TT_ACCESS_TOKEN, TT_OPEN_ID
    Setup: https://developers.tiktok.com/ → Content Posting API
    """
    import requests
    cfg = load_config()
    token = cfg["tt_access_token"]
    open_id = cfg["tt_open_id"]

    if not token or not open_id:
        return {"ok": False, "error": "Missing TT_ACCESS_TOKEN or TT_OPEN_ID in .env"}

    # Step 1: Initialize upload
    url = "https://open.tiktokapis.com/v2/post/publish/video/init/"
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    body = {
        "post_info": {
            "title": title[:150],
            "description": description[:400],
            "privacy_level": "PUBLIC",
            "disable_duet": False,
            "disable_comment": False,
            "disable_stitch": False,
        },
        "source_info": {"source": "FILE_UPLOAD", "video_size": os.path.getsize(video_path)},
    }
    r = requests.post(url, headers=headers, json=body)
    data = r.json()
    if data.get("error"):
        return {"ok": False, "error": data["error"]["message"]}

    upload_url = data["data"]["upload_url"]

    # Step 2: Upload video
    with open(video_path, "rb") as f:
        r2 = requests.put(upload_url, data=f, headers={"Content-Type": "video/mp4"})

    if r2.status_code not in [200, 201]:
        return {"ok": False, "error": f"Upload failed: {r2.status_code}"}

    # Step 3: Check status
    publish_id = data["data"]["publish_id"]
    for _ in range(10):
        time.sleep(3)
        url3 = "https://open.tiktokapis.com/v2/post/publish/status/fetch/"
        body3 = {"publish_id": publish_id}
        r3 = requests.post(url3, headers=headers, json=body3)
        status_data = r3.json()
        if status_data.get("data", {}).get("status") == "PUBLISH_COMPLETE":
            return {"ok": True, "post_id": publish_id, "platform": "tiktok"}

    return {"ok": True, "post_id": publish_id, "platform": "tiktok", "status": "processing"}


# ═══════════════════════════════════════════════════════════
# MAIN
# ═══════════════════════════════════════════════════════════
if __name__ == "__main__":
    parser = __import__("argparse").ArgumentParser(description="Social Media Auto-Poster")
    parser.add_argument("--platform", required=True, choices=["facebook", "youtube", "tiktok", "all"])
    parser.add_argument("--video", help="Path to video file")
    parser.add_argument("--social-json", help="Path to social-content.json")
    args = parser.parse_args()

    # Load social content
    social = {}
    json_path = args.social_json or str(PIPELINE_DIR / "pipeline-output" / "social-content.json")
    if Path(json_path).exists():
        with open(json_path) as f:
            social = json.load(f)

    video = args.video or social.get("videoFile", "")
    if not video or not Path(video).exists():
        print("❌ Video not found. Use --video <path>")
        sys.exit(1)

    platforms = ["facebook", "youtube", "tiktok"] if args.platform == "all" else [args.platform]

    for platform in platforms:
        print(f"\n📤 Posting to {platform.upper()}...")
        post_data = social.get(platform, {})
        title = post_data.get("title", social.get("videoTitle", "Video BĐS"))
        desc = post_data.get("description", "")
        tags = post_data.get("hashtags", [])

        try:
            if platform == "facebook":
                result = post_facebook(video, title, desc)
            elif platform == "youtube":
                result = post_youtube(video, title, desc, tags)
            elif platform == "tiktok":
                result = post_tiktok(video, title, desc)

            if result.get("ok"):
                print(f"✅ {platform}: {result.get('url', result.get('post_id', ''))}")
            else:
                print(f"❌ {platform}: {result.get('error', 'Unknown error')}")
        except Exception as e:
            print(f"❌ {platform}: {str(e)[:200]}")
