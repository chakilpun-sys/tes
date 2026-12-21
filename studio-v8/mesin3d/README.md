# Mesin 3D Studio V8

Status: prototipe mandiri, belum terhubung ke jalur produksi.

## Batas aman
- Modul ini berdiri di `mesin3d/`; tidak mendaftarkan diri ke `MESIN.ADEGAN`.
- Tidak mengubah `pipeline/render.js`, `pipeline/produksi.js`, Worker, konfigurasi, maupun profil Satir.
- Jalankan hanya dari workflow uji pada branch `fitur/gaya-3d`.
- Output uji tidak masuk antrean posting.

## Kontrak masukan
Renderer membaca satu `story.json` yang memiliki:
- `durasi` dalam detik;
- `kalimat[]` dengan `teks` dan waktu audio;
- `adegan[]` dengan `templat`, `mulai`, `selesai`, dan indeks nol-basis `kalimat[]`;
- `adegan[].data.tigaD` berisi `lingkungan`, `kamera`, dan `entitas[]`.

Setiap entitas wajib memiliki `id` stabil dan `jenis`. Jenis awal: `pohon`, `tali`, `rumah`/`pintu`, `lampu`, dan `sosok`. Posisi, rotasi, skala, dan gerak opsional.

## Menjalankan uji
Dari folder `studio-v8`:
```sh
npm install --no-save three@0.160.0 puppeteer@22.15.0
xvfb-run -a node mesin3d/render.js --story contoh/story-3d.json --audio /tmp/narasi.wav --keluar /tmp/uji-gaya-3d.mp4
```

Render internal 720x1280 pada 30 fps memakai Three.js + Chromium SwiftShader. FFmpeg mengubahnya menjadi 1080x1920 dengan Lanczos dan menyatukan audio. Renderer memeriksa struktur storyboard dan memeriksa keluaran dengan ffprobe.

## Batas prototipe
- Aset saat ini dibuat prosedural dari geometri Three.js; belum ada model eksternal.
- Pustaka jenis objek masih kecil dan perlu diperluas berdasarkan hasil penilaian visual.
- Timing kalimat berasal dari `story.json`; renderer tidak menjalankan ASR atau menyelaraskan audio ulang.
- Integrasi ke pipeline umum dan aktivasi profil 3D belum dilakukan. Perlu gerbang terpisah setelah hasil visual diterima pemilik dan uji regresi Satir.
