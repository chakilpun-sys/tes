# Penguji Worker (tanpa jaringan, tanpa kuota)
Worker lama sebagai pembanding: `git show origin/main:studio-v8/worker/worker.js > lama.mjs` (jangan di-commit). Lalu dari folder ini:
- `node banding2.mjs` : ribuan langkah simulasi Satir, lama vs baru harus "beda 0".
- `node sorot.mjs`, `node oauth.mjs`, `node auto.mjs` : akun terpisah, sambungan YouTube, autopilot akun.
- `node ide.js` : pemilih ide.
- `node revisi.mjs` : tombol Revisi cerita keluarga (ide sama, video lama selamat sampai gantinya jadi).
- `node darurat-*.mjs` : keadaan darurat (GitHub, Telegram, KV, YouTube mati), memakai `tiruan.mjs`; tidak butuh `lama.mjs`. Menguji Worker lain: `WORKER=/jalur/worker.js node darurat-posting.mjs`.
- `node graph.js` : versi Graph Facebook, bawaan dan lewat env, tanpa jaringan.
- `node awal.js` : layar pembuka (cepat, lambat, putus, macet); `layar.js` : seluruh menu studio.
- `node ulang.mjs` : tombol ulang: keseharian tetap keseharian, berita tetap berita.
- `node series.mjs` : giliran solo/series Sorot Misteri, simpanan naskah series, penahanan, gagal dan revisi, Porsi series. `node musim-antrean.mjs` : antrean musiman ketiga akun. `node tanggal-tayang.mjs` : tanggal tayang, tekan Post, geser Lebaran.
- `node uji-penulis.js` : mode uji teks saja penulis Sorot Misteri (Gemini tiruan): isi cerita tidak tercetak, hanya kunci Sorot Misteri yang dipakai.
- `node jam-cerita.js` : jam dinding di gambar ikut jam yang disebut cerita.
- `node gambar-sorot.js` : pemilih gambar Sorot Misteri (pembuka memperlihatkan orangnya, layar ponsel pesan atau telepon).
- `node mutu-cerita.js` : mutu cerita yang dihitung kode (tanaman dibalik, kalimat pengisi, bagian series yang mengulang).
- `node waktu-gemini.js` : batas waktu menulis saat server Gemini lambat, dengan jam tiruan; juga memastikan pemakai lain (tanpa tenggat) tidak berubah.
- `node penulis-sorot.js`, `node topik-sorot.js`, `node musim.js`, `node keseharian.js` : penulis otomatis (jawaban rusak, jatah panggilan), pemilih topik, kalender musim, ide keseharian.
- `node panduan.mjs` : tiap tombol dan pesan yang dikutip di PANDUAN.md masih ada di kode, tidak ada alamat, email, atau nama kunci di sana. Dengan `LAMA=<folder studio-v8 versi terpasang>`: yang belum terpasang harus bertanda 🔜.
- `node darurat-antre.mjs` : produksi yang lama diam: antre di belakang film, laporannya tidak sampai, atau benar-benar mati. Memakai `mesin.mjs` (antrean GitHub tiruan: satu berjalan, sisanya menunggu, yang antre tidak melapor).
- `node simulasi-45.mjs` : tiga akun bersamaan, 25 Des 2026 sampai 13 Feb 2027, enam rencana dengan dan tanpa gangguan (±40 detik). `node simulasi-45.mjs B rinci` = sebab tiap hari kosong. Angkanya perkiraan: panjang produksi dan peluang gagal adalah anggapan di awal berkas. Menguji Worker lain: `WORKER=/jalur/worker.js`.
