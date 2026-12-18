import json
import os
import subprocess

with open("config.json", "r", encoding="utf-8") as f:
    cfg = json.load(f)

with open("naskah.txt", "r", encoding="utf-8") as f:
    teks = f.read().strip()

if not teks:
    raise ValueError("naskah.txt kosong!")

voice = cfg.get("voice", "id-ID-ArdiNeural")
rate = cfg.get("rate", "-10%")
pitch = cfg.get("pitch", "-4Hz")
bg_file = os.path.join("assets", "bg", cfg.get("bg", "01_stasiun_malam.jpg"))
bgm_file = os.path.join("assets", "bgm", cfg.get("bgm", "01_hujan_malam.wav"))
bgm_vol = float(cfg.get("bgm_volume", 0.22))

if not os.path.exists(bg_file):
    bg_file = os.path.join("assets", "bg", sorted(os.listdir("assets/bg"))[0])
if not os.path.exists(bgm_file):
    bgm_file = os.path.join("assets", "bgm", sorted(os.listdir("assets/bgm"))[0])

os.makedirs("output", exist_ok=True)

# 1. Generate Voice-Over + Subtitle SRT via edge-tts
subprocess.run([
    "edge-tts",
    "--voice", voice,
    "--rate", rate,
    "--pitch", pitch,
    "--text", teks,
    "--write-media", "voice.mp3",
    "--write-subtitles", "sub.srt"
], check=True)

# 2. Render Vertical 9:16 Video with subtle Ken Burns zoom + BGM + Subtitles
filter_kompleks = (
    "[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,"
    "zoompan=z='min(zoom+0.0004,1.08)':d=1:x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s=1080x1920,"
    "subtitles=sub.srt:force_style='Fontsize=17,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=1,Outline=2,Alignment=2,MarginV=95'[v];"
    f"[2:a]volume={bgm_vol}[bgm];"
    "[1:a][bgm]amix=inputs=2:duration=first:dropout_transition=2[a]"
)

out_mp4 = os.path.join("output", "latest.mp4")
subprocess.run([
    "ffmpeg", "-y",
    "-loop", "1", "-i", bg_file,
    "-i", "voice.mp3",
    "-stream_loop", "-1", "-i", bgm_file,
    "-filter_complex", filter_kompleks,
    "-map", "[v]", "-map", "[a]",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", "30",
    "-shortest", out_mp4
], check=True)

with open("sub.srt", "r", encoding="utf-8") as src, open(os.path.join("output", "latest.srt"), "w", encoding="utf-8") as dst:
    dst.write(src.read())
