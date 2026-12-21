# Paket pembanding Senter untuk gaya 3D

Disiapkan Dev 1 (21 Des 2026) untuk Dev 2. Isinya data nyata dari pipeline Senter, supaya renderer 3D bisa dibangun dan diuji tanpa produksi (tanpa Gemini, tanpa kuota).

| Berkas | Isi |
|---|---|
| `story.json` | storyboard Senter lengkap: 101,09 dtk, 20 kalimat, 193 kata, 9 adegan (naskah `contoh/contoh-naskah-senter.json`, "Simpul Tali Beringin") |
| `audio.m4a` | campuran audio akhir (narasi + musik + SFX), 101,09 dtk, 48 kHz |

**Batas jujur:** dibuat dengan mode uji (`--uji`) tanpa espeak dan tanpa Gemini, jadi narasinya **suara pengganti sintetis**, bukan suara manusia. Waktu kata dan kalimat tetap sah sebagai bentuk data, cukup untuk sinkron gerak, takarir, dan potongan adegan. Pada produksi sungguhan, waktu kata pendongeng berasal dari Whisper (`pipeline/cocok-asr.js`).

## Cara membuat ulang (lokal atau Actions)

```
cd studio-v8 && npm ci
SETELAN='{"profil":"senter"}' TOPIK=manual node pipeline/produksi.js --uji
# hasil: keluaran/<id>/story.json, audio.wav, <id>.mp4 (versi 2D Senter sebagai pembanding)
```

## Field yang dipakai renderer 3D

Semua waktu dalam **detik absolut dari awal audio**.

- `durasi`: panjang video. Jumlah bingkai = `ceil(durasi × 30)`.
- `adegan[]`: `templat`, `mulai`, `selesai`, `kalimat[]` (indeks ke `kalimat`), `transisi` (mis. `gelap`), `kamera`, `data`.
  - Senter `data`: `cahaya` (hangat/dingin/merah), `shot` (lebar/sedang/dekat), `benda[]` (`jenis`, `x`, `y`, `skala`, opsi lain seperti `simpul`), `sorot`, `kedip`, `bunyiLatar`.
  - Data khusus 3D boleh ditambah di `data.tigaD` (sesuai kontrak); renderer 3D wajib tetap jalan bila `tigaD` tidak ada, dengan memetakan `data` Senter di atas.
- `kalimat[]`: `teks`, `mulai`, `selesai`, `penutur`.
- `kata[]`: `w`, `kalimat`, `mulai`, `selesai`, `tekan`, `penutur`. Ini sumber takarir kata per kata.
- `amplop` + `amplopFps` (30): kerasnya suara per bingkai (0–1). Bisa untuk denyut cahaya, mulut, atau getar kamera.
- `efekSuara[]`: `jenis`, `t`, `dur`, `vol`, `bed`. Bisa untuk aksi visual yang serentak dengan SFX (mis. `dentang`, `tetes`).
- `hook` (`teks`, `selesai`, `label`, `gaya`), `labelKonten`, `warnaLabel`, `gayaTakarir`, `takarirY`: lapisan teks.
- `encode` (`crf`, `maxrate`, `bufsize`): pakai saat encode akhir, sama seperti `pipeline/render.js`.

## Keluaran yang diharapkan pipeline

Sama dengan renderer 2D (`pipeline/render.js`): MP4 1080×1920 30 fps (render 720×1280 lalu `scale=1080:1920:flags=lanczos`), audio dari `audio.wav` (AAC 192k 48 kHz, `-shortest`), serta sampul JPG. Takarir dan hook digambar oleh renderer 3D sendiri (mis. kanvas 2D di atas WebGL di halaman yang sama), supaya mesin 2D bersama tidak diubah.
