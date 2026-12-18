# Studio Video Misteri Otomatis (GitHub Pages + Actions)

## Struktur Paket
- `index.html` — Panel web untuk menulis cerita, memilih 5 Background & 5 BGM, memperbarui `naskah.txt` secara otomatis, serta menonton & mengunduh video hasil render.
- `naskah.txt` — File teks cerita aktif.
- `config.json` — Pengaturan suara, kecepatan, background, dan BGM aktif.
- `build_video.py` — Skrip Python pembuat voice-over (`edge-tts`), subtitle `.srt`, dan video vertikal `9:16` (`FFmpeg`).
- `.github/workflows/render.yml` — Otomatis merender video setiap kali `naskah.txt` diperbarui dan menyimpannya ke `output/latest.mp4`.
- `assets/bg/` — 5 gambar latar vertikal siap pakai.
- `assets/bgm/` — 5 audio ambient misteri siap pakai.

## Cara Pasang dari HP
1. Ekstrak file ZIP ini, lalu unggah seluruh isinya ke repositori GitHub baru (misalnya `misteri-video-bot`). Pastikan folder tersembunyi `.github/workflows/render.yml` ikut terunggah.
2. Buka **Settings > Pages** pada repositori tersebut, pilih **Deploy from a branch** (`main` / `root`), lalu simpan.
3. Buat **GitHub Personal Access Token (Fine-grained)** di *Settings > Developer settings > Personal access tokens*, pilih khusus repositori tersebut, dan beri izin **Contents: Read and write**.
4. Buka halaman web GitHub Pages repositori kamu, masukkan Username, Nama Repo, dan Token lalu klik **Simpan Koneksi**.
5. Tulis cerita, pilih BG/BGM, klik **Update naskah.txt & Mulai Render Video**, tunggu 1-2 menit, lalu klik **Segarkan Video Terbaru** dan **Unduh Video (.MP4)**.
