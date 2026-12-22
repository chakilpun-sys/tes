# Mesin 3D — Profil Pengetahuan 3D

**Status: Eksperimen — belum diaktifkan di produksi.**

Mesin ini adalah renderer untuk profil Pengetahuan 3D Studio V8. Tujuannya bukan membuat satu jenis video, melainkan mendukung berbagai topik pengetahuan dengan narator, komedi visual, karakter/objek ekspresif, dan audio yang menyatu dengan cerita.

## Identitas profil

- Audiens: semua umur, termasuk anak-anak.
- Narasi: bahasa Indonesia sehari-hari, ringan dan jelas.
- Narator selalu menjadi pemandu utama.
- Objek atau karakter boleh menyela dengan suara berbeda bila membantu cerita; tidak wajib ada di setiap episode.
- Humor berasal dari situasi, karakter, dan kejutan visual. Bukan sekadar lelucon tempelan.
- Visual 3D semi-realistis bergaya stilisasi, bentuk dan material mudah dikenali, proporsi meyakinkan, ekspresi jelas, pencahayaan terang-netral.
- Bukan gaya horor dan tidak mengambil alih identitas Senter.
- Naskah tidak wajib memakai pola definisi benda, pertanyaan penutup, atau pesan moral.

## Modul

- `aset.json`: katalog jenis entitas, bentuk objek, ekspresi, aksi, gerak kamera, dan SFX.
- `bangun.js`: mengubah naskah + timing audio menjadi storyboard 3D; memvalidasi ID, jenis entitas, bentuk, aksi, kamera, dan efek suara.
- `render.js`: renderer Three.js melalui Puppeteer/Chromium; menghasilkan MP4 dan dapat mengambil sampul dari frame pertama.
- `test-bangun.js`: uji kontrak builder dan hubungan aksi.
- `../pipeline/profil.js`: profil bernama `3d`.
- `../pipeline/naskah.js`: riset fakta, pemilihan konsep, arahan adegan, dan validasi naskah khusus 3D.
- `../pipeline/gemini.js` dan `../pipeline/audio.js`: TTS multi-penutur serta penanganan WAV/PCM.
- `../pipeline/produksi.js`: jalur eksperimen yang mengarahkan profil 3D ke builder dan renderer ini.

## Kontrak storyboard

Setiap kalimat memiliki `arahan.tigaD` yang berisi:

- `lingkungan`: latar dan suasana adegan.
- `kamera`: posisi, titik fokus, dan gerak kamera.
- `entitas[]`: karakter/objek dengan ID stabil, jenis, posisi, rotasi, dan skala.
- `peristiwa[]`: aksi, subjek, target bila diperlukan, dan rentang kata.
- `sfx[]`: efek suara opsional dengan rentang kata.

Rentang kata pada aksi dan SFX memakai indeks lokal dalam kalimat terkait, mulai dari 0 dan inklusif. Builder memetakannya ke indeks global dan waktu audio dari `story.kata[]`; renderer tidak boleh mengarang timing.

ID entitas yang sama harus mempertahankan jenis yang sama di semua adegan. Entitas `objek` wajib memiliki `bentuk` yang terdaftar. Warna memakai HEX `#RRGGBB`. Wajah objek opsional; jika objek menjadi penutur, wajah harus aktif dan harus ada aksi `berbicara`.

## Kemampuan yang sudah dikodekan

- 12 jenis entitas, termasuk karakter manusia dan objek generik.
- 15 bentuk objek: bola, kubus, balok, tabung, kerucut, cincin, buku, botol, gelas, piring, telur, roda, apel, pensil, dan sendok.
- 6 ekspresi objek.
- 12 aksi yang tercatat di katalog, termasuk bicara, menoleh, mengangguk, menggeleng, terkejut, berjalan, dan melompat.
- 7 gerak kamera.
- 22 jenis SFX yang dipetakan ke waktu narasi.
- TTS dua penutur Gemini 3.8 memakai bagian teks terpisah dan metadata suara per penutur. Audio WAV dari model baru dan PCM mentah model lama ditangani oleh pipeline.

## Peningkatan visual tahap pertama (22 Desember 2026)

- Model buku diperhalus dengan sampul depan-belakang bersudut membulat dan tebal, blok halaman ekstrusi, garis tepi halaman, punggung, pita emas, panel judul, dan ornamen sampul. Wajah dipindah ke bagian atas agar tidak menutupi detail buku.
- Adegan interior dapat mengaktifkan set ruangan dengan dinding, lis, jendela berkaca, kusen, dan tirai. Set hanya tampil saat adegan memuat buku/rak/jendela agar tidak otomatis menimpa adegan luar ruang.
- Entitas bernama `jendela`, `rak`, dan `matahari` mendapat model khusus. Matahari berupa cakram bercahaya dengan halo/radial dan sumber cahaya, bukan bola polos.
- Tes kontrak menambahkan pemeriksaan keberadaan komponen visual tersebut.
- Status: kode sudah dikirim ke branch eksperimen. Hasil Actions dan render ulang belum diverifikasi; jangan menganggap kualitas visual sudah lulus.

## Uji otomatis

GitHub Actions run `50844643702` lulus pada Node 20.20.2. Cakupannya meliputi pemeriksaan sintaks, kontrak storyboard, bentuk dan aksi objek, pemetaan waktu lokal, SFX, format permintaan TTS dua penutur, WAV/PCM, profil, dan fixture naskah 3D.

Perintah uji lokal dari folder `studio-v8`:

```sh
node mesin3d/test-bangun.js
node pipeline/test-tts-multi.js
node pipeline/test-audio-input.js
node pipeline/test-naskah-3d.js
```

## Uji render lengkap

Memerlukan FFmpeg, espeak-ng, Three.js, dan Puppeteer:

```sh
npm ci
npm install --no-save three puppeteer
TOPIK='Uji internal mesin Pengetahuan 3D' SETELAN='{"profil":"3d","suasana":"upbeat_usil"}' node pipeline/produksi.js --uji
```

Mode `--uji` memakai fixture `contoh/contoh-naskah-3d.json` dan tidak membutuhkan API Gemini. Tanpa `GITHUB_TOKEN`, pipeline berhenti setelah menyimpan hasil lokal dan tidak mengunggah ke gudang atau Telegram.

## Batas verifikasi

- Belum ada render MP4 yang berhasil diverifikasi setelah integrasi profil, objek ekspresif, audio, dan storyboard.
- Belum ada pemeriksaan visual terhadap proporsi, material, ekspresi, kesinambungan, atau gerak kamera pada video utuh.
- Belum ada penilaian sinkronisasi dialog/lip-sync dan kualitas campuran musik/SFX pada hasil akhir.
- Kelulusan tes otomatis hanya membuktikan sintaks dan kontrak data; bukan bukti kualitas video.
- Profil tetap berada di branch eksperimen. Belum digabungkan, diaktifkan, atau dijadikan jalur produksi.

## Peningkatan visual tahap kedua — model buku (22 Desember 2026)

- Sampul depan dan belakang memakai geometri ekstrusi bersudut membulat dengan ketebalan nyata.
- Blok halaman dibuat terpisah; tepi halaman diberi garis berlapis. Punggung, pita, panel judul, dan ornamen sampul ditambahkan.
- Wajah buku dipindahkan ke area atas sampul agar tidak menutupi detail visual.
- Tes kontrak memeriksa geometri sampul, blok halaman, garis halaman, dan posisi wajah.
- Status: perubahan kode dan tes dikirim ke branch eksperimen; render baru harus diperiksa sebelum kualitas dinyatakan lulus.

## Tahap berikutnya

1. Jalankan render penuh dari fixture dan periksa apakah buku terbaca sebagai buku dari berbagai sudut.
2. Jika lulus, lanjutkan model objek lain yang paling sering muncul; jika gagal, perbaiki model buku dahulu.
3. Setelah objek stabil, baru lanjutkan karakter dan penyutradaraan.


## Peningkatan visual tahap ketiga — proporsi dan sampul buku (22 Desember 2026)

- Siluet buku diubah menjadi format potret yang lebih tinggi daripada lebar; blok halaman dan kedua sampul diperkecil/diatur ulang agar tepi halaman terlihat.
- Sampul mendapat bingkai emas, panel judul dua garis, dan ornamen. Wajah diperkecil serta dinaikkan agar tidak mendominasi bidang sampul.
- Tes kontrak memeriksa dimensi baru, bingkai dekoratif, dan skala wajah.
- Status: kode dan tes telah dikirim ke branch eksperimen. Menunggu hasil Actions dan render ulang untuk menilai apakah buku kini terbaca jelas sebagai buku.


### Revisi model buku — tahap ketiga

- Blok halaman diperbesar ketebalannya agar sisi kertas terlihat jelas dari sudut kamera.
- Sampul depan dan belakang digeser mengikuti blok halaman baru; bingkai, panel judul, ornamen, dan wajah tetap berada di atas permukaan sampul.
- Buku diberi sudut putar kecil saat dirender agar kamera dapat menangkap ketebalan halaman, bukan hanya bidang sampul dari depan.
- Tes memeriksa ketebalan blok halaman, garis halaman, dan sudut putar. Hasil render visual tetap menjadi gerbang verifikasi berikutnya.

## Tahap keempat — keragaman objek sehari-hari (22 Desember 2026)

- Fokus pengembangan digeser dari penyempurnaan satu model contoh ke kemampuan mesin menggambarkan beragam benda.
- Ditambahkan model apel dengan bentuk buah, tangkai, dan daun; pensil dengan ujung grafit, cincin logam, dan penghapus; serta sendok dengan mangkuk dan gagang.
- Katalog dan tes renderer diperbarui agar setiap bentuk baru wajib memiliki implementasi.
- Status: kode telah dikomit ke cabang eksperimen; tes otomatis dan pemeriksaan render masih harus dijalankan. Belum menjadi standar kualitas visual sampai hasil video diperiksa.


## Uji variasi aset dalam fixture (22 Desember 2026)

- Fixture render tidak lagi hanya menampilkan buku: apel, pensil, dan sendok ikut dimasukkan pada adegan akhir untuk memeriksa bentuk dan keterbacaan aset baru dalam render MP4 nyata.
- Ini masih uji visual internal, bukan episode siap tayang. Hasilnya harus diperiksa sebelum aset dinyatakan layak.


## Tahap kelima — lingkungan adegan (22 Desember 2026)
- Renderer kini mendukung tiga set yang dapat dipilih melalui `lingkungan.lokasi`: `perpustakaan`, `meja`, dan `luar_ruangan`.
- Set perpustakaan mempertahankan interior yang sudah ada; set meja menambahkan bidang meja dan kaki; set luar ruangan menambahkan kontur bukit dan pohon.
- Prompt sutradara meminta lokasi yang sesuai dengan aksi serta kesinambungan lokasi antarkalimat. Lokasi tidak boleh berubah hanya demi variasi visual.
- Fixture memindahkan dua adegan akhir ke set meja agar transisi lokasi dapat diuji. Ini tetap fixture internal, bukan episode siap tayang.
- Lokasi yang tidak terdaftar ditolak oleh renderer.

- Verifikasi tahap kelima dijalankan melalui workflow cabang setelah perubahan lingkungan diterapkan.


## Tahap keenam — penyutradaraan shot berbasis peristiwa (22 Desember 2026)

- Audit MP4 tahap kelima menunjukkan shot panjang mengulang komposisi dan aksi yang sama; potongan kalimat belum benar-benar mengikuti peristiwa yang sedang berlangsung.
- Builder kini hanya memasukkan peristiwa ke shot yang rentang waktunya beririsan dengan aksi tersebut. Aksi yang sudah selesai tidak diulang pada potongan berikutnya.
- Shot lanjutan memusatkan kamera pada pelaku dan sasaran peristiwa, bukan sekadar menggeser kamera dengan offset tetap. Bila tidak ada peristiwa bertarget, framing bergeser secara bergantian agar tidak identik.
- Tes kontrak memeriksa pembatasan peristiwa per-shot dan perubahan fokus kamera.
- Ini perbaikan fondasi penyutradaraan, belum menyelesaikan mutu episode. Render baru dan audit video tetap wajib.


## Peningkatan visual tahap enam — kedalaman lingkungan perpustakaan

- Set perpustakaan kini memiliki rak latar dengan buku-buku beragam warna dan tinggi, bukan dinding kosong.
- Karpet memberi bidang dan skala pada lantai; tanaman pot menambah lapisan kedalaman di sisi ruangan.
- Dekorasi hanya menjadi bagian dari grup perpustakaan, sehingga tidak muncul pada set meja atau luar ruangan.
- Tes kontrak memeriksa keberadaan rak latar, variasi buku, karpet, dan tanaman.
- Tujuan tahap ini adalah memperbaiki kesan ruang dan mengurangi tampilan panggung kosong. Hasil visual tetap harus diperiksa melalui render, bukan disimpulkan dari tes kode.


## Peningkatan visual tahap tujuh — siluet buku

- Blok halaman sedikit digeser keluar dari sampul agar tepi kertas tidak seluruhnya tertutup.
- Sudut putar buku diperbesar untuk memperlihatkan ketebalan dan sisi halaman pada kamera frontal.
- Pita penanda merah ditambahkan sebagai ciri visual buku fisik.
- Tes kontrak memastikan offset halaman, pita penanda, dan rotasi buku tetap ada.
- Kualitas akhir tetap ditentukan lewat inspeksi MP4.


## Integrasi profil 3D sebagai gaya yang dapat dipakai berulang

- Studio menyediakan dua jalur: **Uji gaya Pengetahuan 3D** dan **Produksi Pengetahuan 3D**.
- Uji gaya memakai alur Telegram yang sudah ada. Tombol Terima menyimpan status penerimaan gaya pada KV Worker.
- Produksi reguler profil non-Satir ditolak Worker sebelum gaya diterima. Setelah diterima, produksi 3D memakai jalur antrean dan persetujuan biasa, bukan jalur uji Telegram.
- Setelan `ujiGaya` membedakan uji dan produksi tanpa mengubah alur Satir. Versi Worker dinaikkan untuk membatalkan cache UI lama.
