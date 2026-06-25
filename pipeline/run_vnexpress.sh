#!/bin/bash
# Pipeline riêng cho VNExpress — Puppeteer ảnh
set +e
URL="${1:?Usage: $0 <article-url>}"
cd ~/video-pipeline
rm -f pipeline-output/script-gpt.json pipeline-output/script-final.json pipeline-output/script-with-media.json pipeline-output/script-with-media-final.json pipeline-output/script-gpt-final.json

echo "=== VNExpress Pipeline ==="
npx tsx pipeline/scrape.ts --url "$URL" 2>&1 | tail -1
npx tsx pipeline/gpt.ts 2>&1 | tail -1
node pipeline/scrape_vne_images.js "$URL" public/media/generated 2>&1 | grep -E 'Saved|Done'
npx tsx pipeline/media.ts 2>&1 | tail -1
python3 pipeline/tts_vieneu.py --batch pipeline-output/script-with-media.json 2>&1 | tail -1
python3 /tmp/fix_audio.py 2>&1 | tail -1
python3 /tmp/merge_bg.py 2>&1
npx tsx pipeline/render.ts --script pipeline-output/script-final.json --out "rendered/vne-$(date +%Y%m%d-%H%M).mp4" 2>&1 | tail -2
echo "Done: $(ls -t rendered/vne-*.mp4 | head -1)"
