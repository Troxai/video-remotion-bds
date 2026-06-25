#!/usr/bin/env python3
"""
TTS wrapper — VieNeu-TTS giọng Thục Đoan.
Cải thiện: temperature cao → biểu cảm, ffmpeg atempo → speed 1.2, silence thấp → nhanh hơn.
"""
import argparse, json, os, subprocess, sys, warnings
warnings.filterwarnings("ignore")
import numpy as np
import soundfile as sf

VOICE_ID = "Doan"           # Thục Đoan (nữ miền Nam)

def normalize_text(text: str) -> str:
    """Chuyển văn viết → văn nói tự nhiên cho TTS."""
    import re

    # ── Dấu câu → ngắt nghỉ tự nhiên ──
    text = text.replace(" — ", ", ")        # dash → pause
    text = text.replace("...", ", ")         # ellipsis → pause
    text = re.sub(r'\s*\.\s*$', '', text)    # bỏ dấu chấm cuối câu

    # ── Số + đơn vị → dạng nói ──
    # "450 triệu/m²" → "450 triệu một mét vuông"
    text = re.sub(r'/m²', ' một mét vuông', text)
    text = re.sub(r'/m2', ' một mét vuông', text)
    # "m2" → "mét vuông"
    text = re.sub(r'\b(m2|m²)\b', 'mét vuông', text)
    # "km2" → "ki lô mét vuông"
    text = re.sub(r'\bkm2\b', 'ki lô mét vuông', text)
    # "ha" → "héc ta"
    text = re.sub(r'\b(\d+)\s*ha\b', r'\1 héc ta', text)
    # "%" → "phần trăm"
    text = re.sub(r'(\d+)\s*%', r'\1 phần trăm', text)

    # ── Khoảng giá trị (chạy TRƯỚC khi đổi % → phần trăm) ──
    # "10-13%" → "từ 10 đến 13 phần trăm"
    text = re.sub(r'(\d+)\s*[-–]\s*(\d+)\s*%', r'từ \1 đến \2 phần trăm', text)
    # "6-7 năm" → "từ 6 đến 7 năm"
    text = re.sub(r'(\d+)\s*[-–]\s*(\d+)\s*(năm|tháng|ngày|tuần|giờ|phút|giây|triệu|tỷ|tỉ|phần trăm)', r'từ \1 đến \2 \3', text)

    # ── Số lớn → đọc tự nhiên ──
    # "1.000 căn" → "một nghìn căn"
    text = re.sub(r'\b1\.000\b', 'một nghìn', text)
    text = re.sub(r'\b1\.400\b', 'một nghìn bốn trăm', text)
    # "1 triệu" → "một triệu"
    text = re.sub(r'\b1\s+triệu\b', 'một triệu', text)

    # ── Viết tắt → nói đầy đủ ──
    text = re.sub(r'\bTP\.?HCM\b', 'Thành phố Hồ Chí Minh', text)
    text = re.sub(r'\bTOD\b', 'T O D', text)  # đọc từng chữ
    text = re.sub(r'\bFSI\b', 'F S I', text)
    text = re.sub(r'\bFAR\b', 'F A R', text)
    text = re.sub(r'\bGPMB\b', 'giải phóng mặt bằng', text)
    text = re.sub(r'\bNĐT\b', 'nhà đầu tư', text)
    text = re.sub(r'\bBĐS\b', 'bất động sản', text)

    # ── Ký hiệu → lời nói ──
    text = text.replace('↔', ' so với ')
    text = text.replace('→', ' dẫn đến ')

    return text
TEMPERATURE = 1.0            # ổn định (1.3 gây im lặng kéo dài)
TOP_K = 50                   # sampling
SILENCE_P = 0.02             # ngắt nghỉ rất ngắn
CROSSFADE_P = 0.02           # crossfade mượt
SPEED_FACTOR = 1.2           # nhanh, dứt khoát
SAMPLE_RATE = 24000

_tts = None

def get_tts():
    global _tts
    if _tts is None:
        from vieneu import Vieneu
        _tts = Vieneu()
    return _tts

def synthesize(text: str, out_path: str) -> float:
    tts = get_tts()
    voice = tts.get_preset_voice(VOICE_ID)

    audio = tts.infer(
        text,
        voice=voice,
        temperature=TEMPERATURE,
        top_k=TOP_K,
        silence_p=SILENCE_P,
        crossfade_p=0.02,
        skip_normalize=False,
    )

    tmp_path = out_path + ".tmp.wav"
    if isinstance(audio, np.ndarray):
        sf.write(tmp_path, audio, SAMPLE_RATE)
    else:
        arr = np.array(audio) if hasattr(audio, '__len__') else np.frombuffer(audio, dtype=np.float32)
        sf.write(tmp_path, arr, SAMPLE_RATE)

    # Apply speed-up + gentle silence trim
    subprocess.run([
        "ffmpeg", "-y", "-i", tmp_path,
        "-filter:a", f"atempo={SPEED_FACTOR},silenceremove=stop_periods=-1:stop_duration=0.5:stop_threshold=-30dB",
        "-ac", "1", out_path
    ], capture_output=True)
    os.remove(tmp_path)

    # Measure duration
    result = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out_path],
        capture_output=True, text=True
    )
    return float(result.stdout.strip()) if result.stdout.strip() else 0.0

def batch_generate(script_path: str, out_dir: str):
    with open(script_path, "r", encoding="utf-8") as f:
        script = json.load(f)

    os.makedirs(out_dir, exist_ok=True)
    segments = script.get("segments", [])
    total_duration = 0

    for i, seg in enumerate(segments):
        narration = seg.get("narration", "").strip()
        if not narration:
            continue

        narration = normalize_text(narration)
        out_path = os.path.join(out_dir, f"scene-{i+1}.wav")
        print(f"[tts] Scene {i+1}:", end=" ", flush=True)

        try:
            duration = synthesize(narration, out_path)
            seg["audioDurationSeconds"] = round(duration, 1)
            seg["audioSrc"] = f"audio/scene-{i+1}.wav"
            total_duration += duration
            print(f"{duration:.1f}s → {out_path}")
        except Exception as e:
            print(f"ERROR: {e}")
            seg["audioDurationSeconds"] = max(8, len(narration.split()) // 3)
            seg["audioSrc"] = None

    script["totalDuration"] = round(total_duration)

    out_script = script_path.replace(".json", "-final.json")
    with open(out_script, "w", encoding="utf-8") as f:
        json.dump(script, f, ensure_ascii=False, indent=2)

    print(f"\n✓ Total: {total_duration:.1f}s (speed {SPEED_FACTOR}x) → {out_script}")
    return out_script

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="VieNeu-TTS — giọng Thục Đoan")
    parser.add_argument("--batch", required=True, help="Path to script JSON")
    parser.add_argument("--out-dir", default="public/audio/", help="Output directory")
    args = parser.parse_args()
    batch_generate(args.batch, args.out_dir)
