#!/bin/bash
# Hermes GNDC Auto Pipeline
set +e
cd ~/video-pipeline
LOG="pipeline-output/auto-$(date +%Y%m%d-%H%M).log"
exec > >(tee -a "$LOG") 2>&1
echo "🤖 Auto Pipeline — $(date)"

# ── 1. SCRAPE ──
echo "📰 Scraping..."
python3 pipeline/scrape_news.py
ART_COUNT=$(python3 -c "import json; print(len(json.load(open('pipeline-output/hermes-articles.json'))))")
echo "   Found $ART_COUNT articles"
[ "$ART_COUNT" -eq 0 ] && echo "❌ No articles" && exit 0

# ── 2. HERMES SELECT ──
echo "🧠 Hermes selecting..."
python3 pipeline/hermes_review.py --task select --input pipeline-output/hermes-articles.json --output pipeline-output/best-article.json
BEST_URL=$(python3 -c "import json; print(json.load(open('pipeline-output/best-article.json'))['url'])")
echo "   Selected: $BEST_URL"

# ── 3. PIPELINE ──
echo "⚙️ Pipeline..."
rm -f pipeline-output/script-*.json pipeline-output/article.json

npx tsx pipeline/scrape.ts --url "$BEST_URL" 2>&1 | tail -1
npx tsx pipeline/gpt.ts 2>&1 | tail -1
npx tsx pipeline/media.ts 2>&1 | tail -1
python3 pipeline/tts_vieneu.py --batch pipeline-output/script-with-media.json --out-dir public/audio/ 2>&1 | tail -1

python3 -c "
import json,os,subprocess
p='/home/tnis/video-pipeline'
with open(f'{p}/pipeline-output/script-with-media-final.json') as f: s=json.load(f)
for i,seg in enumerate(s['segments']):
    w=f'{p}/public/audio/scene-{i+1}.wav'
    if os.path.exists(w) and seg.get('narration','').strip():
        r=subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',w],capture_output=True,text=True)
        seg['audioDurationSeconds']=round(float(r.stdout.strip()) or 12,1)
        seg['audioSrc']=f'audio/scene-{i+1}.wav'
    else: seg['audioDurationSeconds']=12
s['totalDuration']=round(sum(x.get('audioDurationSeconds',0) for x in s['segments']))
with open(f'{p}/pipeline-output/script-final.json','w') as f: json.dump(s,f,ensure_ascii=False,indent=2)
"

npx tsx pipeline/social.ts --script pipeline-output/script-final.json 2>&1 | tail -1
VIDEO_NAME="auto-$(date +%Y%m%d-%H%M)"
npx tsx pipeline/render.ts --script pipeline-output/script-final.json --out "rendered/$VIDEO_NAME.mp4" 2>&1 | tail -1
echo "   Video: rendered/$VIDEO_NAME.mp4"

# ── 4. HERMES CAPTIONS + POST ──
echo "📤 Posting FB + YT..."
python3 pipeline/hermes_review.py --task caption --input pipeline-output/script-final.json --output pipeline-output/hermes-captions.json

VIDEO=$(ls -t rendered/auto-*.mp4 2>/dev/null | head -1)
if [ -n "$VIDEO" ]; then
    python3 pipeline/social_post.py --platform facebook --video "$VIDEO" --social-json pipeline-output/social-content.json 2>&1 | tail -1
    python3 pipeline/social_post.py --platform youtube --video "$VIDEO" --social-json pipeline-output/social-content.json 2>&1 | tail -1
fi

# ── 5. TELEGRAM ──
echo "📡 Telegram report..."
python3 -c "
import json,os,requests
for line in open('/home/tnis/video-pipeline/.env'):
    line=line.strip()
    if line and not line.startswith('#') and '=' in line:
        k,v=line.split('=',1)
        os.environ.setdefault(k.strip(),v.strip().strip(chr(34)).strip(chr(39)))
token=os.environ.get('GNDC_BOT_TOKEN','')
cid=os.environ.get('GNDC_CHAT_ID','')
if token and cid:
    try:
        s=json.load(open('pipeline-output/script-final.json'))
        msg=f'✅ Auto Pipeline Done!\n🎬 {s.get(\"title\",\"\")}\n📹 {VIDEO}'
        requests.post(f'https://api.telegram.org/bot{token}/sendMessage',json={'chat_id':int(cid),'text':msg[:4000]},timeout=10)
    except Exception as e: print(f'Telegram: {e}')
"

echo "✅ Done — $(date)"
