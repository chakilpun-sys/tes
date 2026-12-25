# Satir cerita di akun Satir

Wadahnya sudah siap: video `profil: 'satir_cerita'` tampil di Menunggu akun Satir (🎭 Satir cerita), diterima dari studio atau bot, masuk Siap tayang yang sama, dan tayang 19.00 pada gilirannya. Satu akun tetap satu video sehari. Uji: `node uji-worker/wadah.mjs`.

Yang belum ada: penulis otomatisnya. Cara menyambungkannya:

1. **Naskah.** Di `pipeline/produksi.js`, cabang `prof.ceritaSatir` sekarang membaca `setelan.naskahFile` atau `naskahBawaan`. Panggil penulisnya di situ bila `naskahFile` kosong. Worker sudah mengirim `setelan.ideDipakai` (ide yang pernah dipakai, KV `ideDipakai:satir_cerita`) dan `setelan.jadwal` (`{ jam, antre }`, untuk memperkirakan hari tayang). Isi `topik.ideId`; Worker mencatatnya sendiri saat videonya jadi, terpisah dari ide Satir harian.
2. **Jadwal.** Di `cronJam` (`worker/worker.js`), pada hari yang dipilih, **ganti** produksi pagi Satir hari itu, jangan ditambahkan:
   ```js
   if ([3, 6].includes(sekarangWib().getUTCDay())) { await mulaiProduksi(env, { judul: '' }, 'otomatis', 'satir_cerita'); /* + kabar */ }
   else if (sumber === 'keseharian') ...
   ```
   Sudah disimulasikan 51 hari: diganti = stok Satir tetap 4, tidak ada hari kosong. Ditambahkan dua kali seminggu = stok menumpuk sampai 18 dan video menunggu sampai 14 hari sebelum tayang, karena akun ini hanya menayangkan satu video sehari. Asalnya harus `'otomatis'`, supaya `susulanSatir` tahu produksi pagi itu sudah ada.
3. **Diterima sendiri.** `PRODUK.satir_cerita.otomatis` di Worker sekarang `false`: selalu menunggu pemilik menekan Terima, walau autopilot Satir menyala. Ubah ke `true` hanya sesudah pemilik setuju; pemeriksanya `lolosMutuAkun` (durasi 20-90 detik, waktu subtitle, catatan naskah), dan sudah diuji.
4. **Revisi.** Masih disembunyikan. Sesudah ada penulis: buang `'satir_cerita'` dari `aksiVideo` (Worker) dan `tombolVideo` (`ui/index.html`), dan ubah `bisaRevisi` di `produksi.js`.
5. **Urutan tayang.** Dianggap stok biasa: di belakang berita, menurut tanggal dibuat (±5 hari sesudah jadi). Kalau harus tayang pada hari tertentu, isi `tayangTanggal` di naskahnya.
6. **Kuota.** Memakai kunci Gemini akun Satir. Satu video = satu jatah suara, sama seperti Satir harian yang digantikannya.
