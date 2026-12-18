# MayoraHome — Konten Otomatis ke Telegram

Paket ini sudah disusun agar bisa diekstrak langsung ke **root repository GitHub**. Folder `.github/workflows/` berada di root, sehingga GitHub Actions dapat mendeteksinya.

## Struktur

```text
repository-root/
├── .github/
│   └── workflows/
│       └── konten-pipeline.yml
└── konten-auto/
    ├── config/
    ├── data/
    ├── scripts/
    ├── templates/
    ├── web/
    └── package.json
```

## Setup satu kali

1. Ekstrak seluruh isi ZIP ke root repository `imamarif9007/mayorahome` (jangan ekstrak ke dalam folder `konten-auto`).
2. Pastikan file terlihat di GitHub pada `.github/workflows/konten-pipeline.yml`.
3. Buka **Settings → Secrets and variables → Actions → New repository secret**.
4. Tambahkan:
   - `TELEGRAM_BOT_TOKEN` — token bot dari BotFather.
   - `TELEGRAM_CHAT_ID` — ID grup/channel tujuan Telegram.
   - `PEXELS_API_KEY` — opsional; tanpa ini sistem memakai gambar fallback Picsum.
5. Pastikan bot sudah menjadi anggota grup/channel dan memiliki izin mengirim foto.
6. Buka tab **Actions**, pilih **Konten Otomatis ke Telegram**, lalu **Run workflow** untuk tes pertama.

`TELEGRAM_CHAT_ID` dapat berupa ID grup (umumnya diawali `-100`) atau username channel publik yang sesuai izin bot. Jika tiap akun menggunakan chat berbeda, isi `telegram_chat_id` masing-masing pada `konten-auto/config/accounts.json`; nilai tersebut akan mengalahkan secret global.

## Jadwal otomatis

Cron berjalan pada 07.00, 13.00, dan 19.00 WIB. Batas `active_hours` dan `interval_hours` tiap akun tetap diperiksa oleh script. Karena itu akun A (12 jam) dan akun B (24 jam) tidak harus mengirim pada setiap jadwal.

## Menjalankan manual

1. GitHub → Actions → Konten Otomatis ke Telegram.
2. Klik **Run workflow**.
3. Pilih `manual` untuk mengabaikan jam aktif dan interval otomatis.
4. Pilih akun dan override yang diperlukan.
5. Klik **Run workflow**.

Untuk mode otomatis, pilih `auto`; batas jam aktif dan interval berlaku.

## Arti status

`STAGED_TG` berarti gambar dan caption sudah berhasil dikirim ke Telegram sebagai antrean/review. Sistem **belum** mempublikasikan konten ke Instagram atau TikTok.

## Keamanan

- Jangan memasukkan PAT ke halaman web. `web/index.html` sekarang hanya menjadi shortcut aman menuju halaman Actions.
- Simpan token hanya di GitHub Actions Secrets.
- Jangan commit token, file `.env`, atau kredensial ke repository.
- Workflow memerlukan izin repository `Contents: Read and write` agar dapat memperbarui bank konten, riwayat media, dan log.

## Perbaikan teknis dalam paket

- Workflow berada di root repository.
- Instalasi memakai `npm install`, jadi tidak bergantung pada `package-lock.json` yang sebelumnya tidak disediakan.
- HTML template meng-escape teks konten sebelum dirender.
- Cooldown media Pexels 30 hari benar-benar diterapkan.
- Jadwal per akun mengikuti `interval_hours`.
- Telegram media group dikirim dalam batch maksimal 10 foto.
- Pemeriksaan respons API Telegram lebih ketat.
