import json
import re
import urllib.parse
import urllib.request
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
CONFIG_PATH = BASE_DIR / "config.json"
NASKAH_PATH = BASE_DIR / "naskah.txt"
ASSETS_BG = BASE_DIR / "assets" / "bg"
SCENES_DIR = BASE_DIR / "output" / "scenes"
MANIFEST_PATH = SCENES_DIR / "manifest.json"


def split_scenes(text: str) -> list[str]:
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    if len(lines) == 1:
        lines = [s.strip() for s in re.split(r"(?<=[.!?])\s+", lines[0]) if s.strip()]
    return lines or ["Malam itu hujan turun tanpa suara di stasiun yang sepi."]


def build_prompt(scene_text: str, idx: int) -> str:
    t = scene_text.lower()
    style = "dark Indonesian horror mystery cinema, moody shadows, photorealistic, vertical 9:16, no text, no watermark"
    if any(k in t for k in ["stasiun", "peron", "rel", "kereta", "gerbong", "loket", "karcis"]):
        subj = "empty misty night train station, wet tracks, dim flickering neon light"
    elif any(k in t for k in ["hujan", "gang", "payung", "genangan", "pintu", "pagar"]):
        subj = "rainy dark Indonesian alley at night, glowing streetlight reflections on wet asphalt"
    elif any(k in t for k in ["hutan", "bambu", "kebun", "kabut", "senter"]):
        subj = "dense foggy bamboo forest at midnight, eerie moonlight, silhouettes"
    elif any(k in t for k in ["cermin", "lorong", "lift", "kamar", "lemari", "sekolah"]):
        subj = "creepy dark hallway and dusty mirror with faint red emergency light"
    elif any(k in t for k in ["jam", "pukul", "detik", "01.", "00."]):
        subj = "close up vintage clock and glowing digital board at midnight in dark room"
    else:
        subj = f"mysterious dark night scene, eerie fog, suspenseful frame {idx}"
    return f"{subj}, {style}"


def download_image(prompt: str, out_path: Path, seed: int) -> bool:
    encoded = urllib.parse.quote(prompt)
    url = f"https://image.pollinations.ai/prompt/{encoded}?width=720&height=1280&seed={seed}&nologo=true"
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = resp.read()
            if len(data) > 5000:
                out_path.write_bytes(data)
                return True
    except Exception:
        return False
    return False


def main() -> None:
    SCENES_DIR.mkdir(parents=True, exist_ok=True)

    cfg = json.loads(CONFIG_PATH.read_text(encoding="utf-8")) if CONFIG_PATH.exists() else {}
    fallback_bg = ASSETS_BG / cfg.get("bg", "01_stasiun_malam.jpg")
    all_bgs = sorted(ASSETS_BG.glob("*.jpg"))

    text = NASKAH_PATH.read_text(encoding="utf-8").strip() if NASKAH_PATH.exists() else ""
    scenes = split_scenes(text)

    manifest = []
    for i, scene_text in enumerate(scenes, start=1):
        filename = f"scene_{i:02d}.jpg"
        out_path = SCENES_DIR / filename
        prompt = build_prompt(scene_text, i)
        ok = download_image(prompt, out_path, seed=200 + i)
        source = "pollinations"

        if not ok:
            fb = all_bgs[(i - 1) % len(all_bgs)] if all_bgs else fallback_bg
            if fb.exists():
                out_path.write_bytes(fb.read_bytes())
                source = f"fallback:{fb.name}"

        manifest.append({
            "index": i,
            "file": filename,
            "source": source,
            "text": scene_text,
        })

    MANIFEST_PATH.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")


if __name__ == "__main__":
    main()
