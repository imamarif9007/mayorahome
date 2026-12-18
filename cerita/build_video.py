import json
import os
import re
import subprocess
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
CONFIG_PATH = BASE_DIR / "config.json"
NASKAH_PATH = BASE_DIR / "naskah.txt"
ASSETS_DIR = BASE_DIR / "assets"
OUTPUT_DIR = BASE_DIR / "output"

VOICE_MP3 = BASE_DIR / "voice.mp3"
SUB_SRT = BASE_DIR / "sub.srt"
FINAL_MP4 = OUTPUT_DIR / "latest.mp4"
FINAL_SRT = OUTPUT_DIR / "latest.srt"


def normalize_edge_arg(val: str, default: str) -> str:
    s = str(val or default).strip()
    if not s:
        return default
    if s[0].isdigit():
        return "+" + s
    return s


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    cfg = {}
    if CONFIG_PATH.exists():
        cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8"))

    voice = cfg.get("voice", "id-ID-ArdiNeural")
    rate = normalize_edge_arg(cfg.get("rate", "-10%"), "-10%")
    pitch = normalize_edge_arg(cfg.get("pitch", "-4Hz"), "-4Hz")
    bg_name = cfg.get("bg", "01_stasiun_malam.jpg")
    bgm_name = cfg.get("bgm", "01_hujan_malam.wav")
    bgm_volume = float(cfg.get("bgm_volume", 0.22))

    text = NASKAH_PATH.read_text(encoding="utf-8").strip() if NASKAH_PATH.exists() else ""
    if not text:
        text = "Malam itu hujan turun tanpa suara di stasiun yang sudah lama ditinggalkan."

    bg_path = ASSETS_DIR / "bg" / bg_name
    bgm_path = ASSETS_DIR / "bgm" / bgm_name

    # Gunakan format --arg=value agar argparse edge-tts tidak salah membaca tanda '-'
    cmd_tts = [
        "edge-tts",
        "--voice", voice,
        f"--rate={rate}",
        f"--pitch={pitch}",
        "--text", text,
        "--write-media", str(VOICE_MP3),
        "--write-subtitles", str(SUB_SRT),
    ]
    subprocess.run(cmd_tts, check=True)

    # Fallback SRT sederhana jika edge-tts tidak menghasilkan sub.srt
    if not SUB_SRT.exists():
        sentences = [s.strip() for s in re.split(r"(?<=[.!?])\s+|\n+", text) if s.strip()]
        if not sentences:
            sentences = [text]
        srt_lines = []
        t = 0
        for idx, sent in enumerate(sentences, 1):
            dur = max(2, min(8, len(sent) // 14 + 2))
            h1, m1, s1 = t // 3600, (t % 3600) // 60, t % 60
            t2 = t + dur
            h2, m2, s2 = t2 // 3600, (t2 % 3600) // 60, t2 % 60
            srt_lines.append(
                f"{idx}\n"
                f"{h1:02d}:{m1:02d}:{s1:02d},000 --> {h2:02d}:{m2:02d}:{s2:02d},000\n"
                f"{sent}\n"
            )
            t = t2
        SUB_SRT.write_text("\n".join(srt_lines), encoding="utf-8")

    # Gabungkan background 9:16 + suara narator + BGM loop
    vf_filter = (
        "scale=1080:1920:force_original_aspect_ratio=increase,"
        "crop=1080:1920,setsar=1"
    )
    if SUB_SRT.exists() and SUB_SRT.stat().st_size > 0:
        escaped_srt = str(SUB_SRT).replace("\\", "/").replace(":", "\\:")
        vf_filter += f",subtitles='{escaped_srt}':force_style='FontSize=18,PrimaryColour=&H00FFFFFF,OutlineColour=&H80000000,Outline=2,MarginV=140'"

    inputs = ["-loop", "1", "-i", str(bg_path), "-i", str(VOICE_MP3)]
    has_bgm = bgm_path.exists()
    if has_bgm:
        inputs.extend(["-stream_loop", "-1", "-i", str(bgm_path)])

    if has_bgm:
        filter_complex = (
            f"[1:a]volume=1.0[a_voice];"
            f"[2:a]volume={bgm_volume}[a_bgm];"
            f"[a_voice][a_bgm]amix=inputs=2:duration=first:dropout_transition=2[aout]"
        )
        cmd_ffmpeg = [
            "ffmpeg", "-y",
            *inputs,
            "-filter_complex", filter_complex,
            "-vf", vf_filter,
            "-map", "0:v",
            "-map", "[aout]",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
            "-c:a", "aac", "-b:a", "128k",
            "-shortest",
            str(FINAL_MP4),
        ]
    else:
        cmd_ffmpeg = [
            "ffmpeg", "-y",
            *inputs,
            "-vf", vf_filter,
            "-map", "0:v",
            "-map", "1:a",
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
            "-c:a", "aac", "-b:a", "128k",
            "-shortest",
            str(FINAL_MP4),
        ]

    subprocess.run(cmd_ffmpeg, check=True)

    if SUB_SRT.exists():
        FINAL_SRT.write_text(SUB_SRT.read_text(encoding="utf-8"), encoding="utf-8")


if __name__ == "__main__":
    main()
