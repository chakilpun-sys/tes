# Mesin 3D Studio V8

Status: prototipe mandiri; revisi penceritaan sedang dibangun di cabang `revisi/3d-cerita-visual`. Belum terhubung ke jalur produksi.

## Batas aman
- Modul ini berdiri di `mesin3d/`; tidak mendaftarkan diri ke `MESIN.ADEGAN`.
- Tidak mengubah `pipeline/render.js`, `pipeline/produksi.js`, Worker, konfigurasi, jadwal, maupun profil Satir.
- Jalankan hanya dari workflow uji terpisah. Output uji tidak masuk antrean posting.
- PR prototipe tidak digabung dan tidak ada aktivasi profil 3D.

## Prinsip storyboard
Storyboard 3D dimulai dari peristiwa, bukan hasil tebak kata benda. Sutradara AI profil 3D mengisi arahan eksplisit pada `naskah.kalimat[i].arahan.tigaD`. Builder hanya memvalidasi dan mengubah referensi waktu; builder tidak memakai regex, tidak menciptakan entitas, dan tidak membuat objek cadangan.

## Kontrak `adegan.data.tigaD`
- `lingkungan`: warna/langit dan pengaturan lingkungan.
- `kamera`: posisi dan titik fokus.
- `entitas[]`: daftar objek/karakter dengan `id` stabil, `jenis`, posisi, rotasi, dan skala.
- `peristiwa[]`: aksi terikat waktu yang menjelaskan hubungan antarantitas.

Contoh peristiwa:
```json
{
  "subjek": "tokoh-utama",
  "aksi": "menunjuk",
  "target": "tali-utama",
  "emosi": "waspada",
  "pose": "lengan_menunjuk",
  "properti": [],
  "lokasi": "di bawah pohon",
  "shot": "over-shoulder",
  "fungsi_visual": "Tangan tokoh mengarahkan perhatian penonton ke tali.",
  "waktu": { "kalimat": 0, "kata": [1, 2] }
}
```

`waktu.kata` berisi indeks **global dan inklusif** ke `story.kata[]`. Kedua kata harus berada pada indeks kalimat yang disebut. `bangun.js` mengambil `mulai` dari kata pertama dan `selesai` dari kata terakhir; tidak ada detik buatan atau penyelarasan ulang audio. Indeks tidak sah, subjek/target yang tidak tersedia, atau aksi yang belum didukung menyebabkan builder berhenti dengan pesan kesalahan.

## Implementasi tahap demonstrasi
- Aksi aktif pertama: `menunjuk`. Aksi lain belum boleh dipakai sampai renderer dan uji khususnya tersedia.
- Karakter demonstrasi memiliki kepala, torso, pelvis, dua lengan, dua kaki, sendi, dan tangan sederhana; aksi menunjuk mengangkat lengan ke arah target.
- Satu adegan demonstrasi menguji tokoh menunjuk tali. Ini menguji relasi pelaku-aksi-target dan sinkronisasi kata, bukan klaim bahwa seluruh daftar aksi sudah selesai.
- `fungsi_visual` wajib menjelaskan kontribusi visual pada cerita.

## Menjalankan uji
Dari folder `studio-v8`:
```sh
npm install --no-save three@0.160.0 puppeteer@22.15.0
node mesin3d/test-bangun.js
xvfb-run -a node mesin3d/render.js --story /tmp/story-3d-generated.json --audio /tmp/narasi.wav --keluar /tmp/uji-gaya-3d.mp4
```

Render internal 720x1280 pada 30 fps memakai Three.js + Chromium SwiftShader. FFmpeg mengubahnya menjadi 1080x1920 dengan Lanczos dan menyatukan audio.

## Status dan batas
- Aset prosedural; belum memakai model eksternal.
- Baru satu aksi dan satu demonstrasi; belum cukup untuk menyatakan sistem 3D siap.
- Data bersama `durasi`, `kalimat[]`, `kata[]`, `amplop`, `efekSuara[]`, `hook`, dan field adegan tetap utuh. Semua tambahan khusus 3D berada di `adegan.data.tigaD`.
- Integrasi pipeline dan aktivasi profil menunggu penilaian visual pemilik serta uji regresi terpisah.
