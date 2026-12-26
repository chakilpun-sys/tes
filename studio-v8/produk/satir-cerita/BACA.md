# Satir cerita di akun Satir

Wadahnya sudah siap: video `profil: 'satir_cerita'` tampil di Menunggu akun Satir (🎭 Satir cerita), diterima dari studio atau bot, masuk Siap tayang yang sama, dan tayang 19.00 pada gilirannya. Satu akun tetap satu video sehari. Uji: `node uji-worker/wadah.mjs`.

Jadwalnya satu sakelar di Setelan Satir: **🎭 Satir cerita, Rabu dan Sabtu** (`setelan.satirCerita`), bawaan MATI. Mati = Worker berjalan persis seperti sebelum ada jadwal ini. Tiap video selalu menunggu pemilik menekan Terima.

Naskahnya dari `pipeline/penulis-satir-cerita.js`, dipanggil `produksi.js` bila `setelan.naskahFile` kosong.

- **Karangan tangan dulu** (keputusan pemilik, 26 Des): `siapkan({ topik, setelan, tayang, log, batasWaktu })` memakai karangan di `contoh/karangan-satir/` (repo privat, tanpa Gemini) yang belum tayang: sesuai musim, tema dan penutup tidak berulang berdekatan. Habis = tulisan mesin. Dibalik dengan `KARANGAN_DULU = false` di `penulis-satir-cerita.js`, atau `setelan.karanganDulu: false` untuk satu video. Sisa 3 = pemilik dikabari lewat bot, sekali. `setelan.tulisUlang` = selalu menulis baru. Bila Gemini gagal dan topiknya bukan ketikan pemilik, diganti karangan lain yang belum dipakai.
- **Menulis baru, bertahap** (tiap tahap satu panggilan Gemini; biasanya 4, paling banyak 6, atau 7 bila bank ide habis; 14 permintaan ke server, 6 per model, 12 menit):
  1. *Kerangka*: dua susunan sebab-akibat (langkah ini gara-gara langkah berapa, seberapa repot, bendanya apa). Kode memilih yang cacatnya paling sedikit (`periksaKerangka`).
  2. *Kalimat*: dua versi dari kerangka itu. Bagian inti, angka, dan puncak idenya dikirim satu per satu dan wajib ada.
  3. *Kode memeriksa* (`alur-satir.js`): kalimat yang tidak punya sambungan dengan kalimat sebelumnya, bagian ide atau angka yang hilang, puncak yang bocor, benda awal yang tidak kembali. Ke-16 karangan tangan nilainya 10.
  4. *Juri* (`juri-satir.js`) membaca versi baru bersama satu karangan tangan, satu karangan yang tiga kalimatnya diganti kejadian tidak nyambung, dan satu cerita datar, tanpa tahu mana yang mana. Nilainya dihitung kode terhadap patokan itu. Juri yang tidak menemukan kalimat sisipannya, atau menilai semuanya sama, jawabannya dibuang.
  5. Belum lolos = *diperbaiki sekali*, lalu dinilai lagi. Tetap belum lolos = **ditolak**: tidak jadi video, dan idenya tidak dipilih lagi 30 hari.
  6. *Gambar*: kejadian tiap kalimat, diperiksa dan dibetulkan kode (`mutu-satir.js`, `gambar-satir.js`).
- **Ditunda, bukan diluluskan.** Server sibuk, kuota habis, atau jurinya tidak bisa dipercaya = ceritanya ditahan. Yang sudah jadi disimpan di rilis `catatan` repo privat (`satir-cerita.json`), hari itu diganti Satir biasa, dan besok paginya dilanjutkan dari tahap yang berhenti, sekali. Sesudah itu menunggu hari cerita berikutnya; tiga giliran tertunda = dilepas. Yang boleh meluluskan hanya model yang ikut terkalibrasi atau yang lebih atas; menulis dan memilih gambar boleh model mana saja.
- **Kalibrasi juri wajib** sebelum mesin boleh menulis: ke-16 karangan tangan harus lolos (paling banyak dua meleset), cerita datar dan versi sisipan tidak boleh ada yang lolos. Bahannya `contoh/patokan-satir.json`, hasilnya `contoh/kalibrasi-juri-satir.json`, dua-duanya di repo privat. Perintah juri atau batasnya berubah, atau lebih dari seperempat patokannya diganti = kalibrasi diulang; menambah karangan baru tidak. Karangan tangan tetap dipakai tanpa kalibrasi.
- Catatan berawalan `sisa:` = ada yang kurang, videonya harus ditahan untuk ditonton. Larangan isi atau gambar rusak = galat, tidak jadi video.
- `cerita: { tema, tempat, penutup, inti }` di hasilnya disimpan Worker sebagai `ceritaTerakhir` (lima terakhir), supaya cerita berikutnya tidak sama.
- Uji teks dengan Gemini sungguhan (tanpa suara dan video, hasil hanya ke repo privat): workflow Produksi, mode `naskah`, setelan `{"profil":"satir_cerita","ujiPenulisSatir":true}`; dengan `"kalibrasiJuri":true` jurinya dikalibrasi dulu (8 panggilan, paling banyak 11), dan `"jumlah":1` sesudahnya langsung menulis. Tambahan lain ada di `pipeline/uji-penulis-satir.js`. Isi cerita tidak pernah tercetak di catatan Actions.

Benda pukulan akhir (kalimat `diam`) diperiksa kode, untuk karangan maupun tulisan mesin (`mutu-satir.js` `pukulan`): utuh di layar, tidak tertutup tulisan kalimat, sisi tumpukannya sedikitnya 150 piksel dan tiap barangnya 100 piksel dari layar 1080 × 1920, kelihatan 0,6 detik, dan tokohnya tidak tertawa. Kameranya mendekat sendiri (`bidikPuncak` di `mesin/cerita-umum.js`).

Bagaimana jadwalnya bekerja (`pagiCerita` dan `susulanCerita` di `worker/worker.js`; uji `node uji-worker/satir-cerita.mjs`):

1. **Mengganti, bukan menambah.** Rabu dan Sabtu, produksi pagi Satir diganti Satir cerita. Pengisi stok autopilot tetap jalan bila stok di bawah target, jadi paling banyak dua video sehari seperti biasa. Harinya `HARI_CERITA`.
2. **Berita panas didahulukan** (skor 60 ke atas): beritanya dibuat, ceritanya mundur sehari. Berita biasa yang digantikan tidak ditandai terpakai, jadi besok masih bisa dibuat.
3. **Gagal dibuat** = hari itu juga diganti Satir biasa, dengan berita yang tadi digantikan. Kuota habis = ditunggu sampai jam 15.00. Pesannya diawali "Ditunda" = ceritanya dilanjutkan besok pagi, sekali saja.
4. **Terima belum ditekan** = malamnya tetap tayang stok Satir biasa. Dua cerita masih menunggu = pagi itu Satir biasa.
5. **Porsi berita** tidak berkurang: Satir cerita dihitung sebagai keseharian.
6. **Urutan tayang.** Stok biasa, di belakang berita, menurut tanggal dibuat. Kalau beritanya banyak, sebuah cerita bisa menunggu sampai dua minggu. Kalau harus tayang pada hari tertentu, isi tanggal tayangnya.
7. **Kuota.** Memakai kunci Gemini akun Satir. Satu video = satu jatah suara; karangan tangan tidak memakai jatah teks.

Yang masih ditahan:

- **Diterima sendiri.** `PRODUK.satir_cerita.otomatis` di Worker `false`. Ubah ke `true` hanya sesudah pemilik setuju; pemeriksanya `lolosMutuAkun`, dan sudah diuji.
- **Revisi.** Masih disembunyikan. Untuk membukanya: buang `'satir_cerita'` dari `aksiVideo` (Worker) dan `tombolVideo` (`ui/index.html`), ubah `bisaRevisi` di `produksi.js`, dan kirim `tulisUlang`.
