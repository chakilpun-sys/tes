# Ide Gila: Gaya 4, video panjang suara alam

**Status (23 Des 2026): IDE, belum disetujui untuk dibangun.** Hasil sesi tanya jawab pemilik dan Claude. Belum ada kode, akun, atau profil yang dibuat.
Dibahas lagi **setelah studio aman** (Satir, Sorot Misteri, dan Pojok Bersuara berjalan stabil).

Untuk sesi berikutnya: baca file ini, cek ulang aturan YouTube (cepat berubah), lalu diskusikan dulu dengan pemilik. Jangan langsung membangun.

## 1. Ide dari pemilik
| Hal | Isi |
|---|---|
| Wadah | YouTube saja |
| Isi | Video panjang ASMR / suara alam: hujan, sungai, air gemericik, dan sejenisnya |
| Durasi | 1-3 jam per video |
| Penonton | Amerika Serikat |
| Target sukses | Wajib bisa dimonetisasi |
| Target hasil | Membiayai pengembangan berikutnya, termasuk langganan Claude |

Temuan pemilik dari YouTuber yang sudah mapan di bidang ini:
- Mereka berburu lokasi dengan menyusuri kali.
- Rekaman sekitar 1 menit katanya cukup untuk satu video, lalu diulang dengan FFmpeg.
- Alat mereka lumayan bagus; ada yang sampai pindah ke Kalimantan demi lokasi alami.

## 2. Kesimpulan sementara
**Layak diuji, belum layak dibangun.** Mesinnya punya harapan, uangnya masih taruhan.

- Gratis: ya (FFmpeg, GitHub Actions, unggah YouTube).
- Cukup HP: ya (iPhone 11 untuk merekam, HP utama untuk mengontrol).
- Kuota Gemini: hampir tidak terpakai, karena tanpa narator.
- Autopilot 100%: **tidak**. Bahan asli tetap direkam manual, kira-kira sekali jalan untuk 3-4 video.

## 3. Syarat uang dan pasar (dicek 23 Des 2026)
**Syarat bagi hasil iklan YouTube**
- Sampai 31 Jan 2027: 1.000 subscriber + 4.000 jam tonton dalam 365 hari.
- **Mulai 1 Feb 2027, pendaftar baru: 1.000 subscriber + 8.000 jam tonton.** Kanal baru hampir pasti kena aturan ini. [vidIQ]
- Hitungan kasar: bila rata-rata ditonton 20 menit (asumsi), 8.000 jam = sekitar 24.000 tayangan.

**Yang mendukung**
- Satu audit: 58% video yang meledak di niche tidur/hujan berasal dari kanal di bawah 1.000 subscriber. [OutlierKit]
- Tema spesifik lebih terbuka daripada "rain sounds" polos, yang sudah dikuasai kanal besar. [Higgsfield]

**Yang memberatkan**
- YouTube tidak memonetisasi konten massal, bertemplat, atau minim variasi. Penilaiannya per kanal. [YouTube]
- Kanal musik ambient termasuk yang sering ditolak monetisasinya. [Dynamoi]
- Banyak kanal kehilangan iklan pada akhir Nov - awal Des 2026. [Vidai]
- Subscriber sulit didapat. Contoh kanal Rain Sounds: 20,2 juta tayangan, 3.596 video, hanya 11.250 subscriber. [SocialCounts]

**Perkiraan uang**
- Satu panduan menyebut $2-6 per 1.000 tayangan [FluxNote]; sumber lain menyebut lebih tinggi. Angka ini belum terbukti untuk kanal kita.
- Dengan $2, langganan Claude sekitar $20 per bulan butuh kira-kira 10.000 tayangan per bulan, **setelah** lolos monetisasi.
- Siapkan diri bila 6-12 bulan pertama belum menghasilkan apa-apa (perkiraan Claude, bukan data).

Catatan: kebanyakan sumber pasar di atas menjual alat YouTube dan datanya saling bertentangan soal tingkat persaingan.

## 4. Arah yang disarankan Claude (belum diputuskan pemilik)
1. **Pakai rekaman asli, bukan suara sintetis.** Tiap lokasi beda, sulit ditiru, dan bisa jadi bukti keaslian. Simpan file mentahnya.
2. **Jangan melawan alam liar dan alat mahal.** Ambil suasana Indonesia yang dekat: hujan di atap seng atau genteng, teras malam dengan kodok dan jangkrik, warung kopi sepi, bawah terpal. Peminatnya di Amerika belum dicek.
3. **Jangan harian.** 1-2 video per minggu, tiap video jelas beda tempat dan suara.
4. **Suara lebih penting dari gambar.** 1 menit cukup untuk gambar; untuk suara sebaiknya 5-10 menit per lokasi supaya pengulangan tidak terasa.
5. **Jangan keluar uang** untuk alat atau perjalanan sebelum 10-12 video pertama menunjukkan tanda hidup. Kalau nanti perlu beli, mikrofon dan pelindung angin lebih dulu, bukan kamera.

**Pembagian kerja:** pemilik merekam dan mengirim bahan. Mesin membersihkan suara, menghaluskan sambungan, mengulang jadi 1-3 jam, membuat judul bahasa Inggris dan sampul, lalu mengunggah.

## 5. Yang belum terbukti dan urutan uji
Berhenti atau cari jalan lain bila satu langkah gagal.

| No | Uji | Lolos bila |
|---|---|---|
| 1 | Rekam hujan dari teras dengan iPhone 11: Memo Suara 5 menit + video 1 menit (1080p 30fps) | Suara bersih, sambungan tidak terasa |
| 2 | Verifikasi nomor HP di kanal calon wadah (syarat unggah di atas 15 menit) | Kanal bisa mengunggah video panjang. Risiko: nomor pemilik pernah ditolak saat membuat akun Google baru |
| 3 | Render dan unggah satu video 1-3 jam, privasi Pribadi | Selesai tanpa gagal |
| 4 | Uji pasar 10-12 video, sekitar 3 bulan | Tayangan dan subscriber bergerak naik |

Saat merekam: mode pesawat, terlindung dari angin, HP di tempat kering dan tidak disentuh. Memori iPhone 64GB, jadi hapus file setelah terkirim.

## 6. Catatan teknis (dari membaca kode, belum diuji)
- FFmpeg sudah dipakai di pipeline v8, jadi bukan alat baru.
- Cara hemat: render satu putaran pendek yang mulus, lalu ulang tanpa render ulang (`-stream_loop` + `-c copy`).
- `pipeline/posting.js` belum cocok untuk file besar: seluruh video dibaca ke memori, disimpan dulu di GitHub Releases (batas 2 GB per file), dan batas waktu kerja posting 20 menit. Gaya 4 butuh jalur unggah sendiri secara bertahap, langsung dari tempat render.
- Deskripsi sekarang selalu menambah `#shorts` dan tautannya berbentuk `/shorts/`; keduanya tidak cocok untuk video panjang.
- Gambar perlu mendatar (16:9), sedangkan mesin sekarang tegak.
- Dibuat sebagai profil terpisah; Satir, Senter, dan 3D tidak disentuh.

## 7. Pertanyaan yang masih terbuka
- Apakah pemilik sanggup merekam rutin di sela kesibukan?
- Nama kanal dan akun Google mana yang dipakai?
- Lokasi mana yang dekat, sepi, dan aman?
- Apakah layar hitam, gambar diam, atau video berulang yang dipakai?

## Sumber
- [YouTube] https://support.google.com/youtube/answer/1311392?hl=en
- [vidIQ] https://vidiq.com/blog/post/youtube-partner-program-changes-2027/
- [OutlierKit] https://outlierkit.com/resources/youtube-music-channel-growth-strategy/
- [Higgsfield] https://higgsfield.ai/@sanjii/blogs/how-to-make-ai-sleep-videos-that-run-all-night
- [Dynamoi] https://dynamoi.com/learn/youtube-music-promotion/ambient-music-channel-monetization-rules
- [Vidai] https://vidai.help/youtube-demonetization
- [SocialCounts] https://socialcounts.org/youtube-live-subscriber-count/UCOOpfJP4CBtbvA5GyS-5CjA
- [FluxNote] https://fluxnote.io/guides/how-much-sleep-sounds-channel-makes
