# Monitoring Mayora Home — GitHub Edition

Seluruh tampilan, logika perhitungan, `config.json`, `mapping.txt`, dan data mentah `slot_*` dipertahankan sama persis seperti versi PHP, hanya backend `api.php` yang dimigrasi ke **GitHub Pages + GitHub Actions**.

## Cara Pakai
1. **Upload semua isi folder ini ke repository GitHub** (misalnya root repo `imamarif9007/mayorahome` atau subfolder `monitoring/`).
2. Pastikan **GitHub Pages** aktif pada branch tersebut (`Settings > Pages`), dan **Workflow permissions** disetel ke **Read and write permissions** (`Settings > Actions > General`).
3. **Buka Dashboard:**
   - PIN View SKH: `2026`
   - PIN Admin: `116230`
4. **Update Data dari HP (Mode Admin):**
   - Upload file baru langsung di panel **Dashboard & Data** seperti biasa. Saat pertama kali upload/simpan config, aplikasi akan meminta `Owner`, `Repo`, `Branch`, dan `GitHub Personal Access Token (PAT)` (cukup izin `Contents: Read & Write` untuk repo tersebut) yang disimpan lokal di HP kamu.
   - Setelah file ter-push ke `data/slot_*`, GitHub Actions otomatis menjalankan `scripts/build_bundle.mjs` untuk memperbarui `data/manifest.json` dan `data/parts/*.json` terkompresi gzip sehingga HP tim SKH tetap hemat kuota dan memakai cache lokal (`IndexedDB`) jika versi belum berubah.
