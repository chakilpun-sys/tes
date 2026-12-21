# Mesin 3D Studio V8

Status: eksperimen mandiri di branch `fitur/gaya-3d-cerita-utuh`. Belum terhubung ke jalur produksi dan belum disetujui untuk aktivasi.

## Identitas profil 3D

Konten pengetahuan sehari-hari yang dibawakan dengan humor visual 3D. Sasaran semua umur, termasuk anak-anak. Narasi memakai bahasa Indonesia sehari-hari yang ringan dan jelas. Fakta harus akurat; humor ramah anak. Bukan profil horor dan bukan turunan konten Senter.

Bentuk konten tidak memakai satu rumus tetap. Narator dapat menjelaskan lalu disela benda; dua benda dapat berdebat; sebuah kejadian lucu dapat memperlihatkan fakta; atau benda dapat berbicara sementara narator menanggapi. Tidak semua benda harus berbicara.

## Batas aman

- Semua pekerjaan tetap di branch eksperimen ini.
- Tidak mendaftarkan modul ke `MESIN.ADEGAN` dan tidak mengubah pipeline produksi, Worker, konfigurasi, jadwal, atau profil Satir.
- Tidak ada output uji yang masuk antrean posting.
- Integrasi, merge ke `main`, dan aktivasi profil memerlukan keputusan pemilik.
- Workflow dan sutradara khusus cerita Senter telah dikeluarkan dari branch 3D agar kedua profil tidak tercampur.

## Fondasi teknis yang masih dipakai

- `bangun.js`: membentuk storyboard dari arahan eksplisit `naskah.kalimat[i].arahan.tigaD`.
- `render.js`: renderer mandiri Three.js 0.160.0 + Chromium SwiftShader.
- `aset.json`: katalog jenis aset prosedural.
- `test-bangun.js`: uji builder dan validasi relasi peristiwa.
- Data khusus 3D ditempatkan di `adegan.data.tigaD`; data timing narasi tetap berasal dari `story.kata[]`.

## Kontrak storyboard

Setiap adegan 3D memuat:
- `lingkungan`: suasana dan pencahayaan.
- `kamera`: posisi kamera dan titik fokus.
- `entitas[]`: objek/karakter dengan ID stabil, jenis, posisi, rotasi, dan skala.
- `peristiwa[]`: pelaku, aksi, target, ekspresi/pose, properti, shot, fungsi visual, serta rentang kata.

Rentang kata memakai indeks global dan inklusif pada `story.kata[]`. Waktu mulai dan selesai peristiwa diambil dari timing kata tersebut; renderer tidak boleh mengarang ulang timing audio.

## Status kemampuan — jangan dilebihkan

- Builder saat ini hanya mengaktifkan aksi `menunjuk`; aksi lain ditolak sampai implementasi dan tesnya tersedia.
- Renderer memiliki beberapa bentuk aset dan animasi eksperimental, tetapi belum membuktikan interaksi cerita yang lengkap dan konsisten.
- Karakter masih berupa geometri prosedural sederhana; kualitas gestur, ekspresi, dan kesinambungan belum dinyatakan lulus.
- Renderer masih memiliki fallback geometri generik untuk jenis objek yang tidak dikenali. Ini harus diperbaiki agar kesalahan aset tidak diam-diam berubah menjadi objek yang tidak relevan.
- Belum ada episode 3D yang sesuai identitas baru dan telah dinilai lulus oleh pemilik.
- Keberhasilan proses render atau ffprobe hanya membuktikan keluaran teknis, bukan mutu visual, cerita, atau audio.

## Menjalankan uji builder

Dari folder `studio-v8`:

```sh
npm install --no-save three@0.160.0 puppeteer@22.15.0
node mesin3d/test-bangun.js
```

Render mandiri membutuhkan paket story 3D yang telah dibentuk, audio, FFmpeg, dan lingkungan Xvfb:

```sh
xvfb-run -a node mesin3d/render.js --story /tmp/story-3d-generated.json --audio /tmp/narasi.wav --keluar /tmp/uji-gaya-3d.mp4
```

Render internal 720x1280 pada 30 fps; FFmpeg melakukan upscale Lanczos ke 1080x1920 dan mux audio.

## Urutan pekerjaan berikutnya

1. Bersihkan kontrak aset dan hapus fallback objek generik yang menutupi kesalahan storyboard.
2. Perkuat karakter dan aksi yang benar-benar diperlukan oleh cerita; satu aksi diuji sampai layak sebelum menambah aksi lain.
3. Susun satu episode orisinal sesuai identitas profil 3D, lengkap dengan naskah, suara, efek, alur, dan storyboard.
4. Periksa video dan audio secara terpisah sebelum meminta penilaian pemilik.
5. Baru setelah episode dinilai layak, bahas integrasi pipeline.

