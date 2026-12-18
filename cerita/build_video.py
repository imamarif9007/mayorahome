import json
import re
import subprocess
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
CONFIG_PATH = BASE_DIR / "config.json"
NASKAH_PATH = BASE_DIR / "naskah.txt"
ASSETS_DIR = BASE_DIR / "assets"
OUTPUT_DIR = BASE_DIR / "output"
SCENES_DIR = OUTPUT_DIR / "scenes"
WORK_DIR = BASE_DIR / "work_tmp"

FINAL_MP4 = OUTPUT_DIR / "latest.mp4"
FINAL_SRT = OUTPUT_DIR / "latest.srt"


def normalize_edge_arg(val: str, default: str) -> str:
    s = str(val or default).strip()
    if not s:
        return default
    return ("+" + s) if s[0].isdigit() else s


def get_audio_duration(audio_path: Path) -> float:
    res = subprocess.run(
        [
            "ffprobe", "-v", "error",
            "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1",
            str(audio_path),
        ],
        capture_output=True, text=True, check=True,
    )
    return max(1.5, float(res.stdout.strip()))


def fmt_srt_time(sec: float) -> str:
    ms = int(round(sec * 1000))
    h, rem = divmod(ms, 3_600_000)
    m, rem = divmod(rem, 60_000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def wrap_subtitle(text: str, max_chars: int = 34) -> str:
    words = text.split()
    lines, cur = [], ""
    for w in words:
        if len(cur) + len(w) + 1 <= max_chars:
            cur = f"{cur} {w}".strip()
        else:
            if cur:
                lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    return "\n".join(lines[:3])


def main() -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    WORK_DIR.mkdir(parents=True, exist_ok=True)

    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8")) if CONFIG_PATH.exists() else {}
    voice = cfg.get("voice", "id-ID-ArdiNeural")
    rate = normalize_edge_arg(cfg.get("rate", "-10%"), "-10%")
    pitch = normalize_edge_arg(cfg.get("pitch", "-4Hz"), "-4Hz")
    bgm_name = cfg.get("bgm", "01_hujan_malam.wav")
    bgm_volume = float(cfg.get("bgm_volume", 0.22))

    raw_text = NASKAH_PATH.read_text(encoding="utf-8").strip() if NASKAH_PATH.exists() else ""
    scenes = [line.strip() for line in raw_text.splitlines() if line.strip()]
    if len(scenes) == 1:
        scenes = [s.strip() for s in re.split(r"(?<=[.!?])\s+", scenes[0]) if s.strip()]
    if not scenes:
        scenes = ["Malam itu hujan turun tanpa suara di stasiun yang sepi."]

    fallback_bg = ASSETS_DIR / "bg" / cfg.get("bg", "01_stasiun_malam.jpg")
    bgm_path = ASSETS_DIR / "bgm" / bgm_name

    clip_paths = []
    srt_entries = []
    cursor = 0.0

    for idx, scene_text in enumerate(scenes, start=1):
        mp3_path = WORK_DIR / f"voice_{idx:02d}.mp3"
        clip_path = WORK_DIR / f"clip_{idx:02d}.mp4"

        subprocess.run(
            [
                "edge-tts",
                "--voice", voice,
                f"--rate={rate}",
                f"--pitch={pitch}",
                "--text", scene_text,
                "--write-media", str(mp3_path),
            ],
            check=True,
        )

        dur = get_audio_duration(mp3_path) + 0.35
        scene_img = SCENES_DIR / f"scene_{idx:02d}.jpg"
        img_path = scene_img if scene_img.exists() else fallback_bg

        frames = int(dur * 25)
        vf = (
            "scale=1200:2134:force_original_aspect_ratio=increase,"
            "crop=1200:2134,"
            f"zoompan=z='min(zoom+0.0008,1.12)':d={frames}:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920:fps=25,"
            "setsar=1"
        )
        subprocess.run(
            [
                "ffmpeg", "-y",
                "-loop", "1", "-t", f"{dur:.2f}", "-i", str(img_path),
                "-i", str(mp3_path),
                "-vf", vf,
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
                "-c:a", "aac", "-b:a", "128k",
                "-t", f"{dur:.2f}",
                str(clip_path),
            ],
            check=True,
        )
        clip_paths.append(clip_path)

        srt_entries.append(
            f"{idx}\n"
            f"{fmt_srt_time(cursor)} --> {fmt_srt_time(cursor + dur - 0.1)}\n"
            f"{wrap_subtitle(scene_text)}\n"
        )
        cursor += dur

    FINAL_SRT.write_text("\n".join(srt_entries), encoding="utf-8")

    concat_file = WORK_DIR / "concat.txt"
    concat_file.write_text("\n".join(f"file '{p.resolve()}'" for p in clip_paths), encoding="utf-8")
    merged_mp4 = WORK_DIR / "merged.mp4"
    subprocess.run(
        ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_file), "-c", "copy", str(merged_mp4)],
        check=True,
    )

    escaped_srt = str(FINAL_SRT).replace("\\", "/").replace(":", "\\:")
    sub_style = (
        "FontName=DejaVu Sans,FontSize=14,Bold=1,"
        "PrimaryColour=&H00FFFFFF,BackColour=&H80000000,BorderStyle=4,"
        "Outline=0,Shadow=0,Alignment=2,MarginV=220"
    )
    vf_final = f"subtitles='{escaped_srt}':force_style='{sub_style}'"

    if bgm_path.exists():
        filter_complex = (
            f"[0:a]volume=1.0[a_voice];"
            f"[1:a]volume={bgm_volume}[a_bgm];"
            f"[a_voice][a_bgm]amix=inputs=2:duration=first:dropout_transition=2[aout]"
        )
        subprocess.run(
            [
                "ffmpeg", "-y",
                "-i", str(merged_mp4),
                "-stream_loop", "-1", "-i", str(bgm_path),
                "-filter_complex", filter_complex,
                "-vf", vf_final,
                "-map", "0:v", "-map", "[aout]",
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
                "-c:a", "aac", "-b:a", "128k",
                "-shortest",
                str(FINAL_MP4),
            ],
            check=True,
        )
    else:
        subprocess.run(
            [
                "ffmpeg", "-y",
                "-i", str(merged_mp4),
                "-vf", vf_final,
                "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
                "-c:a", "copy",
                str(FINAL_MP4),
            ],
            check=True,
        )


if __name__ == "__main__":
    main()
