# Buku Panduan Pemilik

Untuk kamu yang menjalankan studio dari HP, tanpa Claude. Tidak perlu mengerti kode.

**Cara membaca:**
- Tulisan di antara “tanda petik” adalah tombol atau pesan yang benar-benar muncul di layar. Tanda … berarti isinya berganti-ganti.
- Panduan ini untuk Studio v8.25.0 ke atas. Cara tahu versimu: studio → “Setelan”, lihat tulisan “Studio v…” paling bawah. Tanda 🔜 dipakai untuk hal yang baru ada sesudah versi berikutnya dipasang.
- Hal yang butuh kunci atau kode ada di [PERAWATAN.md](PERAWATAN.md).

**Isi:** [Yang baru](#yang-berubah-di-v8230) · [Gambaran](#gambaran-satu-hari) · [Tiap hari](#tiap-hari-5-menit) · [Tiap minggu](#tiap-senin-10-menit) · [Membuat video sendiri](#membuat-video-sendiri) · [Autopilot](#autopilot-menyalakan-dan-mematikan) · [Arti pesan bot](#arti-pesan-bot) · [Kalau ada masalah](#kalau-ada-masalah) · [Tanggal tayang dan Lebaran](#tanggal-tayang-dan-seri-lebaran) · [Tanggal penting](#tanggal-penting) · [Memanggil Claude](#kapan-memanggil-claude)

---

## Lima hal yang paling penting

1. **Kerjamu cuma satu: menonton video di Telegram, lalu menekan tombolnya.** Sisanya jalan sendiri.
2. **Tidak yakin sudah tayang atau belum? Buka YouTube dan Facebook dulu.** Jangan langsung menekan “↻ Coba lagi”, nanti dobel.
3. **Satu hari kosong itu tidak apa-apa.** Jangan panik dan jangan menekan banyak tombol. Besok jalan lagi.
4. **Pesan ❌ dari bot tidak merusak apa pun.** Videomu yang lain tetap aman di “Siap tayang”.
5. **PIN, kunci, dan sandi jangan pernah ditulis** di chat, di repo, atau di tangkapan layar yang dibagikan.

---

## Yang berubah di v8.27.0

- **Penulis cerita Karin lebih tahan gangguan.** Kalau server Gemini mati di tengah jalan, naskah yang sudah jadi tidak dibuang. Yang belum lolos penilaian penuh selalu menunggu kamu Terima.
- **Percobaan malam.** Kalau yang sore juga gagal karena server ramai, dicoba sekali lagi: Sorot Misteri 22.00, Pojok Bersuara 23.00.
- **Lebih aman dari tayang dobel.** Kalau sambungan ke YouTube putus di tengah unggahan, mesin menanyakan dulu ke YouTube apakah videonya sudah masuk, lalu meneruskan sisanya. Kalau studio tidak bisa dihubungi, mesin memeriksa catatan GitHub sebelum mengunggah.
- **TikTok bisa otomatis** lewat Buffer, per akun. Selama belum disambungkan, TikTok tetap kamu unggah sendiri dari bot. Kalau suatu hari gagal, videonya otomatis dikirim ke bot lagi.
- Gambar Karin diperiksa lebih teliti: benda yang bercerita tidak boleh masuk lantai, dan barang kecil yang terbenam ke meja atau lantai diberi peringatan.

## Yang berubah di v8.26.0

- **Naskah Karin tulisanmu langsung jadi film.** Pojok Bersuara → “Buat” → “📝 Tulis naskah sendiri” → tempel naskahnya (misalnya dari Claude gratis) → “🔍 Periksa naskah” → “✅ Simpan”. Mesin membacanya ±3 menit, lalu tekan “🎬 Buat video”. Filmnya jadi ±45 menit kemudian dan menunggu kamu Terima.
- Kata-katamu tidak diubah. Tempat, waktu, dan yang terlihat boleh dikosongkan; mesin yang melengkapi.
- Batasnya: satu pencerita dan satu orang yang berucap, dan paling panjang ±90 detik. Kalau lewat, studio memberi tahu sebelum disimpan.
- Naskah Karin yang dulu hanya tersimpan sekarang bisa dibuat juga.

## Yang berubah di v8.25.0

**Tetap sama:** jam tayang dan jumlah tayangmu tidak berubah sampai kamu sendiri yang mengubahnya. Stok tetap utuh.

**Langsung terasa:**
- Menu “Buat” sekarang tempat membuat video dari berita, dari bank ide, dari idemu sendiri, atau dari naskah tulisanmu.
- “Keseharian” berganti nama jadi “Receh”. Isinya sama.
- Pojok Bersuara: kalau “🤖 Autopilot” menyala, mesin memakai cerita tulisan tangan yang sudah siap dulu. Sesudah habis, ceritanya ditulis mesin. Bot mengabari waktu sisanya 6, 3, dan habis.
- Kalau semua percobaan membuat video hari itu gagal, mesin mencoba sekali lagi sore harinya.
- Gambar Sorot Misteri mengikuti tempat ceritanya: di kantor ya kantor, bukan kamar.
- Di Pojok Bersuara, tombol “🤖 Tulis otomatis” belum bisa ditekan sampai penulis cerita Karin selesai diuji.

**Baru bekerja kalau kamu yang menyalakan** (“Setelan” akun Setengah Sadar):
- Tayang 2 atau 3 kali sehari, tiap jam punya isi sendiri: berita atau Receh.
- “Tambahan per hari kalau stok kurang”: mesin boleh membuat lebih banyak dari jumlah tayang, sampai stoknya cukup.

**Instagram:** studio mengunggah Reels sendiri, bersamaan dengan YouTube dan Facebook. Mematikannya: “Setelan” → Platform → Instagram Reels. Kalau Instagram ❌ tapi yang lain ✅, videonya tetap sudah tayang, jangan diposting ulang.

## Yang berubah di v8.23.0

**Tetap sama:** Setengah Sadar dibuat 06.00 dan tayang 19.00, Sorot Misteri tayang 21.00. Setelan dan stokmu tidak berubah. Tidak ada autopilot yang menyala sendiri.

**Langsung terasa:**
- Sesudah “👎 Jelek (hapus)” kamu ditanya “Apa yang paling kurang?”. Boleh “Lewati”.
- Di studio, video baru punya baris 📝: apa yang baik dan apa yang perlu dicek.
- Video bisa diberi hari tayang lewat “📆 Tanggal”.
- Kalau semua tempat gagal, judul pesannya sekarang “❌ Gagal tayang di …”.
- Topik ikut musim (hujan, Ramadan, akhir tahun), dihitung dari hari tayangnya. Yang musimnya sudah lewat tidak tayang sendiri.
- Tiga video boleh dibuat bersamaan, dulu dua.
- Di Sorot Misteri dan Pojok Bersuara, sakelar Akun aktif berganti nama jadi “Posting harian”.

**Baru bekerja kalau kamu yang menyalakan:**
- “🤖 Autopilot” Sorot Misteri dan Pojok Bersuara. Kalau menyala, “Kejar stok” ikut menambah satu video saat stok kurang.
- “📆 Seri bertanggal” untuk Lebaran. Nyalakan sekitar awal Februari.
- “🎭 Satir cerita, Rabu dan Sabtu”: dua pagi seminggu video Setengah Sadar diganti Satir cerita.
- “🧠 Belajar mingguan”: tiap Senin mesin mencoba satu perubahan kecil menurut angka penonton.

**Sesudah dipasang, cukup dua hal:** lihat angka “Studio v…” di “Setelan” sudah naik, lalu malamnya pastikan jam 19.00 dan 21.00 tetap tayang. Ada yang aneh? Panggil Claude, atau ikuti PERAWATAN.md bagian "Memasang dan mundur".

**Tambahan v8.23.1 (Setengah Sadar):** berita yang dibuat pagi tayang malam itu juga. Paling banyak 2 berita berturut-turut, lalu Receh. Berita yang lewat 2 hari pindah ke belakang Receh; mau tetap ditayangkan, tekan ⭐.

---

## Gambaran satu hari

Tiga akun, masing-masing punya jam sendiri. Ini jam bawaan; bisa kamu ganti di “Setelan”.

| Akun | Video dibuat | Tayang |
|---|---|---|
| 😵 Setengah Sadar (Satir) | 06.00 | 19.00 |
| 🔦 Sorot Misteri | 04.00 | 21.00 |
| 🧽 Pojok Bersuara (Karin) | 05.00 | 20.00 |

- Satu akun menayangkan satu video per hari, diambil dari “Siap tayang” paling atas.
- Video yang dibuat hari ini biasanya tayang di hari lain. Jadi selalu ada tabungan.
- Akun yang sakelarnya belum dinyalakan tidak membuat dan tidak menayangkan apa pun.
- Video bertanda 🎭 Satir cerita ikut tayang di Setengah Sadar, bergiliran dengan Satir biasa. Video ini selalu menunggu kamu terima dulu, dan belum punya tombol 🔁. Perbaikannya ditulis di chat Claude.
- “🎭 Satir cerita, Rabu dan Sabtu” (Setelan → Jadwal, bawaan mati): dua pagi seminggu satu video paginya diganti Satir cerita. Kalau tabungan untuk jam itu tinggal sedikit, video biasanya tetap dibuat dan ceritanya jadi tambahan. Kalau kamu belum menerimanya, atau ceritanya gagal dibuat, tetap tayang Satir biasa.

**Isi studio:** menu bawah ada “Buat”, “Antrean”, dan “Setelan”. Di “Antrean” ada empat bagian: “Proses” (sedang dibuat), “Menunggu” (butuh keputusanmu), “Siap tayang” (tinggal menunggu giliran), “Terposting” (sudah tayang).

**Ganti akun:** ketuk logo di kanan atas. Selalu lihat nama akun di kiri atas sebelum menekan sesuatu.

---

## Tiap hari (5 menit)

### Pagi, kapan saja sesudah jam 07.00
Buka Telegram. Untuk tiap video baru, tonton sampai habis.

**Kalau di bawah videonya ada “✋ Tahan”:** video itu sudah diterima sendiri oleh autopilot.
- Bagus: tidak perlu menekan apa-apa.
- Tidak suka: tekan “✋ Tahan”. Videonya pindah ke “Menunggu” dan tidak akan tayang.

**Kalau di bawah videonya ada “✅ Terima”:** video itu menunggu kamu.
- Bagus: “✅ Terima”. Videonya masuk “Siap tayang”.
- Jelek: “👎 Jelek (hapus)”.
- Idenya bagus tapi hasilnya kurang: “🔁 Revisi”. Video lama dihapus dan dibuat lagi dengan naskah baru. Untuk cerita Karin dari naskah yang sudah jadi, naskahnya tetap sama; hanya suara dan gambarnya yang dibuat ulang, dan video lama baru hilang sesudah gantinya jadi.

Salah tekan “✅ Terima” atau “✋ Tahan” tidak apa-apa. Tombolnya langsung berganti jadi kebalikannya, tekan saja lagi. Yang tidak bisa dibatalkan hanya “👎 Jelek (hapus)” dan “🔁 Revisi”.

Sesudah “👎 Jelek (hapus)” (atau 🗑 di studio) kamu ditanya “Apa yang paling kurang?”. Tekan satu: “📖 Cerita”, “🖼 Gambar”, “🔊 Suara”, atau “Lewati”. Videonya sudah terhapus lebih dulu, jadi tidak menjawab juga tidak apa-apa. Jawabanmu dicatat supaya kelihatan apa yang paling sering kurang.

Di studio, tiap video baru punya baris 📝 kecil: berapa yang baik, apa yang perlu dicek (tulisan kuning “cek:”), dan berapa yang “belum dinilai”. Ketuk barisnya untuk melihat rinciannya. Pertanyaannya beda tiap akun: Setengah Sadar soal lucu dan pertanyaan penutup, Sorot Misteri soal seram dan petunjuk cerita, Pojok Bersuara soal peran tokoh dan akhir cerita. Ini hanya bantuan sebelum kamu menonton. Nilainya dari mesin, jadi bisa salah, dan tidak pernah menahan atau meloloskan video.

### Malam, sesudah jam 19.15
Bot mengirim “📤 Tayang di …” untuk setiap akun, beserta videonya. Pesannya menyebut akun TikTok yang harus dipakai. Untuk TikTok:
1. Simpan videonya ke HP.
2. Tekan “📋 Salin caption”. Kalau tombolnya tidak ada, ketuk tulisan captionnya, otomatis tersalin.
3. Pastikan TikTok sedang memakai akun yang disebut di pesan, unggah, lalu tempel captionnya.
4. Tekan “☑️ Sudah diunggah ke TikTok”.

### Malam, sesudah jam 21.15
Lihat sebentar apakah bot sudah mengirim “📤 Tayang di …” untuk tiap akun yang aktif. ✅ berarti berhasil, ❌ berarti gagal, ⏭ berarti memang dilewati. Untuk TikTok, langkahnya sama seperti di atas, tapi pakai akun TikTok yang disebut di pesannya.

**Tanda studio masih hidup:** tiap jam 06.00 ada pesan dari Setengah Sadar (selama “Produksi otomatis” atau “🤖 Autopilot”-nya menyala). Kalau seharian tidak ada pesan sama sekali, baca [Bot diam seharian](#bot-diam-seharian).

---

## Tiap Senin (10 menit)

1. **Stok.** Ketuk logo kanan atas. Di tiap akun tertulis “Siap tayang …”. Yang nyaman: 3 atau lebih. Kurang dari itu, baca [Stok menipis](#stok-menipis).
2. **Yang menunggu.** Buka “Antrean” → “Menunggu” di tiap akun. Habiskan: “✅ Setujui” atau 🗑. Berita yang sudah lama diberi tanda “⚠️ mulai basi”, sebaiknya dihapus.
3. **TikTok.** Kalau ada tulisan “belum diunggah ke TikTok”, unggah yang tertinggal.
4. **Sambungan.** Buka “Antrean” → “Terposting” di ketiga akun. Kalau muncul “⚠️ Belum bisa membaca angka terbaru dari YouTube” berhari-hari, izinnya mungkin putus. Tulisan “Terhubung ✅” di “Setelan” bukan jaminan, karena tetap muncul walau izinnya sudah dicabut Google.
5. **Belajar dari penonton.** “Antrean” → “Terposting”, tekan “🔥 Paling ramai” dan “🏃 Paling cepat ditinggal”. Catat topik yang ramai, pakai lagi idenya.

Tiap Senin jam 09.00 bot juga memberi tahu kalau ada bagian cerita bersambung yang tertahan.

**Tiap awal bulan:** periksa kapan kunci GitHub habis, lihat [Tanggal penting](#tanggal-penting).

---

## Membuat video sendiri

Semuanya di menu “Buat”. Baris 📦 paling atas menyebut berapa video yang siap tayang dan cukup untuk berapa hari. Ketuk barisnya untuk ke “Antrean”.

Pilihan yang bertanda “belum siap” tidak bisa ditekan. Penulisnya masih diuji.

### Dibuatkan mesin
- **Setengah Sadar:** pilih “Topik” dulu.
  - “📰 Berita”: ketuk satu berita, lalu “📖 Baca naskahnya dulu” atau “⚡ Langsung buat”. Tombol “👇 Pilihkan berita teratas” hanya membuka beritanya, belum membuat apa-apa.
  - “🏠 Receh”: “🏠 Buat dari bank ide”.
- **Sorot Misteri:** pilih “🔦 Solo”, “🧩 Series”, atau “⏭ Lanjutkan series”, lalu “🎬 Buat video”.
- **Pojok Bersuara:** ada “🏡 Biasa”, “📆 Spesial”, dan “🎁 Edisi khusus”. Yang bisa sekarang hanya menyimpan naskah tulisanmu.

### Tulis ide
1. “💡 Tulis ide”, tulis idemu, lalu “✍️ Tulis naskahnya”.
2. Tunggu sekitar 3 menit. Bot mengirim “Naskah siap dibaca”. Di studio ada di “🗒 Naskah kamu”.
3. Baca, lalu pilih: “🎬 Buat video”, “✏️ Ubah”, atau “✖️ Batal”.

### Naskah sendiri
1. “📝 Naskah sendiri”, tempel naskahmu. Satu kalimat satu baris. Baris kosong dan titik ganda dirapikan sendiri.
2. “🔍 Periksa naskah”. Tanda ⚠️ hanya pengingat, boleh diteruskan. Tanda ⛔ harus dibetulkan dulu: isinya tidak aman, atau gambarnya tidak bisa dibuat.
3. “✅ Simpan, lalu dibaca mesin”. Mesin memberi nilai dan saran.
4. Kata-katamu tidak pernah diubah sendiri. Kalimat baru dipakai hanya kalau kamu tekan “Pakai kalimat ini”.

Naskah Pojok Bersuara baru disimpan saja, belum jadi video, sampai pembuat gambarnya siap.

**Video dari tulisanmu selalu menunggu kamu terima,** walau autopilot menyala. Alasannya tertulis: “ini dari tulisanmu sendiri, jadi menunggu kamu tekan Terima”.

### Setengah Sadar lebih dari sekali sehari
Bawaannya satu kali, sama seperti sebelumnya. Mau ditambah:
1. “Setelan” → “📅 Jadwal” → “Berapa kali sehari”, pilih “2 kali” atau “3 kali”.
2. Atur jam dan isinya: “Berita”, “Receh dan cerita”, atau “Campur”. “Receh” = kejadian kecil sehari-hari yang diberitakan seolah penting (dulu namanya keseharian).
3. “💾 Simpan setelan”.

Yang berubah sesudahnya:
- Di “Siap tayang” ada tab untuk tiap jam. Video masuk tab menurut jenisnya. Mau ditukar: “🕐 Pindah jam”.
- ⭐ berlaku di tabnya sendiri.
- Tab kosong berarti jam itu dilewati. Bot memberi tahu: “dilewati: belum ada video untuk jam ini”. Tidak mengambil dari jam lain.
- Video yang dibuat dan yang kamu unggah ke TikTok ikut bertambah.
- Diganti di tengah hari: jumlah tayang hari itu tidak melebihi pilihan barumu. Jam yang dilewati disebut sesudah disimpan.

---

## Autopilot: menyalakan dan mematikan

Autopilot = video dibuat tiap hari, diperiksa, dan yang lolos diterima sendiri. Yang meragukan tetap menunggu kamu. Pemeriksaannya hanya soal teknis (panjang, suara, tulisan). **Isi ceritanya tetap perlu kamu tonton.**

### Setengah Sadar
“Setelan” → bagian “📅 Jadwal”:
- “Posting harian”: menayangkan satu video tiap hari.
- “Produksi otomatis”: membuat satu video tiap pagi, kamu yang menerima.
- “🤖 Autopilot”: yang lolos diterima sendiri, dan stok diisi sampai “Target stok antrean”.
- “Tambahan per hari kalau stok kurang”: 1, 2, atau 3 video di luar jumlah tayang harian. Isinya Receh, karena berita cepat basi. Berhenti sendiri kalau stok sudah sampai target, atau kalau kuota Gemini habis. Sehari paling banyak 5 video.

### Sorot Misteri dan Pojok Bersuara
Pilih akunnya dulu, lalu “Setelan” → bagian “📅 Jadwal”:
- “Posting harian” (dulu bernama Akun aktif): menayangkan satu video tiap hari.
- “🤖 Autopilot”: membuat dan menerima video sendiri sampai “Target stok”.
- “Kejar stok”: kalau stok masih di bawah “Target stok”, dibuat satu video tambahan, 4 jam sesudah jam membuat video. Paling banyak sekali sehari, dan tidak jalan kalau kuota Gemini habis. Kalau semua percobaan hari itu gagal, dicoba sekali lagi sore hari sesudah kuota pulih (Sorot Misteri 16.00, Pojok Bersuara 17.00). Kalau yang sore juga gagal karena server ramai, dicoba sekali lagi malamnya (Sorot Misteri 22.00, Pojok Bersuara 23.00). Bawaannya menyala, tapi hanya bekerja selama “🤖 Autopilot” menyala.
- “Posting harian” dan “🤖 Autopilot” berdiri sendiri. Kalau “Posting harian” mati dan “🤖 Autopilot” menyala, akun itu menabung video sampai “Target stok” tanpa menayangkannya.

**Selalu tekan “💾 Simpan setelan”.** Tanpa itu perubahannya hilang.

> **Pojok Bersuara:** autopilotnya sudah boleh dinyalakan (diuji 29 Des 2026: satu film dari stok jadi sendiri dalam 28 menit). Isi “Target stok” 15 supaya mesinnya bekerja tiap hari dan ada tabungan kalau suatu hari gagal. Episode tulisan tangan dipakai dulu; sesudah habis, ceritanya ditulis mesin, dan yang belum rapi menunggu kamu menekan Terima.

### Mau berhenti dulu
- **Berhenti membuat, stok tetap tayang:** matikan “🤖 Autopilot”. Untuk Setengah Sadar matikan juga “Produksi otomatis”.
- **Berhenti menayangkan, stok tetap dibuat:** matikan “Posting harian” saja.
- **Berhenti total satu akun:** matikan “Posting harian” dan “🤖 Autopilot”. Untuk Setengah Sadar matikan juga “Produksi otomatis”.
- **Satu video saja:** tekan “✋ Tahan” pada video itu.

Video di “Siap tayang” tidak hilang. Nyalakan lagi, dan semuanya lanjut.

### Cerita bersambung Sorot Misteri
“Porsi series (cerita bersambung 3 bagian)” mengatur seberapa sering cerita tiga bagian. Series baru tayang sesudah ketiga bagiannya jadi dan diterima, tiga malam berturut-turut. Tanda “⏳ menunggu bagian lain” berarti bagian itu sedang menunggu temannya. Biarkan saja.

Series baru dimulai hanya kalau ada stok cadangan. “Kejar stok” yang menyala menjaga cadangan itu.

### Belajar mingguan
Mesin melihat sendiri video mana yang lebih betah ditonton, lalu mengubah **paling banyak satu hal per minggu**. Bawaannya mati, dan sakelarnya sendiri-sendiri tiap akun.

**Menyalakan:** pilih akunnya → “Setelan” → “🧠 Belajar mingguan” → nyalakan “Belajar dari angka penonton”. Langsung berlaku, tidak perlu “💾 Simpan setelan”. Untuk Setengah Sadar, tunggu dulu hasil 3 Januari.

Tiap Senin, antara jam 10.00 dan 13.00, datang satu pesan untuk semua akun yang menyala. Tidak perlu dijawab.

| Akun | Yang boleh diubah sendiri |
|---|---|
| Setengah Sadar | jenis pembuka, panjang naskah, porsi Receh, jam tayang |
| Sorot Misteri | porsi series, jam tayang |
| Pojok Bersuara | jam tayang |

Tokoh, gambar, suara, batas isi, dan jumlah video per hari tidak pernah disentuh.

- **Kebanyakan minggu tidak ada yang berubah.** Itu wajar. Mesin baru mengubah sesuatu kalau ada minimal 10 video di tiap sisi yang dibandingkan, umurnya sudah 7 hari, dan bedanya terlalu besar untuk sekadar kebetulan. Beda kecil biasanya tidak ketahuan.
- **Percobaan biasanya dinilai dalam 2 sampai 4 minggu** (jam tayang 5 minggu). Kalau turun, dikembalikan sendiri. Selama itu tidak ada hal lain yang diubah.
- **Jam tayang paling akhir.** Baru dicoba sesudah 8 minggu, kalau hal lain tidak menunjukkan beda. Digeser paling jauh satu jam, bergantian tiap minggu dengan jam lama, dan tidak pernah sama dengan jam akun lain. Pojok Bersuara (20.00) diapit jam dua akun lain, jadi selama jamnya begitu belum ada yang bisa dicoba.
- **Kamu selalu menang.** Kalau setelan yang sedang dicoba kamu ganti sendiri, percobaannya berhenti dan pilihanmu yang dipakai.
- **Mematikan:** tekan sakelarnya lagi. Percobaan yang belum selesai dikembalikan. Yang sudah diterima tetap, kecuali jenis pembuka: itu ikut kembali seperti semula.

---

## Arti pesan bot

### Tidak perlu apa-apa
| Pesan | Artinya |
|---|---|
| “🤖 Produksi otomatis pagi dimulai” | Video Setengah Sadar sedang dibuat. |
| “🤖 Autopilot mengisi stok” | Dibuat satu video lagi untuk tabungan. |
| “cukup. Tidak ada tambahan.” atau “cukup. Hari ini tidak membuat video.” | Stok penuh, mesin istirahat. |
| “membuat video baru” | Sorot Misteri atau Pojok Bersuara sedang membuat video. |
| “memposting:” atau “📤 Memposting:” | Sedang diunggah. Hasilnya menyusul beberapa menit lagi. |
| “📤 Tayang di …” | Sudah tayang, ada tautannya. |
| “🛟 Antrean kosong, memakai cadangan:” | Stok habis, tapi autopilot menemukan video yang menunggu dan layak. Malam ini aman, isi stoknya. |
| “🤖 Produksi pagi tadi terhenti, disusul sekarang” | Tadi pagi gagal mulai, sekarang dicoba lagi. |
| “⚠️ Pembuatan video berhenti tanpa kabar” | Satu video batal dibuat. Jadwal berikutnya tetap jalan. |
| “melanjutkan series …” | Bagian berikutnya dari cerita bersambung sedang dibuat. |
| “mengejar stok: satu video tambahan hari ini” | Stok di bawah target, jadi hari itu dibuat dua video. |
| “🧠 Belajar mingguan” | Laporan tiap Senin, antara jam 10.00 dan 13.00, hanya kalau sakelarnya menyala. “tidak ada yang diubah” artinya buktinya belum cukup. “sudah dikembalikan” artinya percobaannya turun atau tidak jelas lebih baik. |
| “Angka YouTube belum bisa dibaca, jadi minggu ini tidak ada yang diubah.” | Dicoba lagi Senin depan. Kalau dua minggu berturut-turut, baca [Izin YouTube putus](#izin-youtube-putus). |
| “membuat episode seri nomor …” | Satu episode seri Lebaran sedang dibuat. Hari tayangnya tertulis di pesannya. |

### Butuh kamu
| Pesan | Yang dilakukan |
|---|---|
| “Menunggu keputusanmu.” | Tonton, lalu tekan salah satu tombolnya. |
| “Tidak diterima otomatis: …” | Mesin ragu, alasannya tertulis. Tonton. Kalau menurutmu bagus, tekan “✅ Terima”. |
| “Naskah siap dibaca” | Naskah dari idemu atau tulisanmu. Ketuk bagian yang tertutup untuk membaca, lalu “🎬 Buat video” atau “✖️ Batal”. |
| “Idemu belum jadi ditulis” | Mesinnya gagal, idemu tersimpan. “Buat” → “Naskah kamu” → “↻ Coba lagi”. |
| “Naskahmu tidak bisa dibuat” | Isinya tidak bisa ditayangkan, sebabnya tertulis. Ubah dulu di studio. |
| “⚠️ Topik sensitif: periksa dulu sebelum diterima” | Tonton dengan teliti. Ragu sedikit saja, hapus. |
| “tapi antrean kosong” atau “tapi antreannya kosong” | Malam ini tidak ada yang tayang. Baca [Stok menipis](#stok-menipis). |
| “❌ Posting gagal” | Baca [Gagal tayang](#gagal-tayang). |
| “❌ Gagal tayang di …” | Sama. |
| “produksi gagal” | Baca [Video tidak datang](#video-tidak-datang). |
| “🛑 Autopilot: kuota Gemini habis” | Baca [Kuota habis](#kuota-habis). |
| “stok cerita tinggal …” | Cerita tulisan tangan Sorot Misteri hampir habis. Sesudah habis, mesin menulis sendiri. Tonton video-video pertamanya lebih teliti. |
| “⚠️ Gudang privat tidak bisa dipakai” | Kunci gudang habis. Baca [Kunci GitHub](#kunci-github-habis). |
| “❌ Cron: …” | Muncul sekali: abaikan. Berulang tiap jam: baca [Bot diam seharian](#bot-diam-seharian). |
| “⚠️ Perlu dibetulkan hari ini” | Datang jam 09.00, hanya kalau ada yang rusak. Kerjakan sebelum malam. Isinya bisa izin YouTube putus atau kunci hampir habis. Tiap Senin juga cerita bersambung yang tertahan. |
| “⚠️ Posting berhenti tanpa kabar” | **Buka YouTube dan Facebook dulu.** Belum ada: “Antrean” → “Terposting” → “↻ Coba lagi”. Sudah ada: biarkan. |
| “⚠️ Tayang sebagian” | Tayang di salah satu saja. Jangan diposting ulang. |
| “🗓️ Tidak diposting karena waktunya sudah lewat” | Cerita musiman (Lebaran, hujan, akhir tahun) kelewat musimnya. Hapus, atau setujui lagi kalau tetap mau. |
| “perlu kamu tonton dulu. Terima = series dilanjutkan.” | Satu bagian cerita bersambung diragukan mesin. Tonton, lalu terima atau hapus. Menghapus satu bagian berarti seluruh series batal. |
| “Series … tertahan karena bagian … gagal diposting.” | Buka “Terposting”, tekan “↻ Coba lagi” pada bagian itu. |
| “daftar seri bertanggal tidak terbaca” | Serinya tetap jalan memakai salinan terakhir, atau diganti video biasa kalau salinannya belum ada. Besoknya lihat “Setelan” akun itu. Kalau masih tertulis “Daftar tidak terbaca”, panggil Claude. |
| “tidak sempat jadi dan dilewati” | Satu episode seri gagal dibuat sampai harinya lewat. Malam itu tayang video biasa. Tidak perlu apa-apa. |
| “menunggu naskahnya, jadi tidak dibuat sendiri” | Episode itu (misalnya minta maaf) perlu naskah. Panggil Claude, masih ada tiga hari. |
| pesan berawalan 📆 | Baca [Tanggal tayang](#tanggal-tayang-dan-seri-lebaran). |

---

## Kalau ada masalah

### Video tidak datang
1. Baca pesan ❌ terakhir dari bot.
   - “Kuota gratis Gemini habis untuk hari ini”: baca [Kuota habis](#kuota-habis).
   - “Server Gemini sedang ramai dan tidak menjawab.”: coba lagi satu jam kemudian, atau biarkan sampai besok.
   - “Kunci Gemini ditolak.”: panggil Claude, atau ikuti PERAWATAN.md bagian Kunci.
2. Tidak ada pesan ❌? Buka “Antrean” → “Proses”. Masih berjalan berarti tunggu. Satir sekitar 5 menit, akun lain 10 sampai 25 menit atau lebih.
3. Tertulis “Berhenti tanpa kabar”: buat satu lagi dari menu “Buat”.
4. Muncul “Masih ada … produksi berjalan”: memang dibatasi tiga sekaligus. Tunggu salah satunya selesai.

Tiga hari berturut-turut gagal dengan pesan yang sama: panggil Claude.

### Gagal tayang
1. Lihat tanda ✅ dan ❌ di samping YouTube dan Facebook, jangan hanya judulnya. Kalau salah satu ✅ dan yang lain ❌, videonya sudah tayang di satu tempat. **Jangan diulang.** Kalau sayang, unggah sendiri ke tempat yang gagal: videonya ada di Telegram.
2. Kalau semuanya ❌:
   - Tertulis “izin YouTube … putus” atau invalid_grant: baca [Izin YouTube putus](#izin-youtube-putus), baru tekan “↻ Coba lagi”.
   - Tertulis “kunci Facebook … mati” atau ada kata token di samping Facebook: ikuti PERAWATAN.md bagian Kunci. YouTube tetap bisa jalan tanpa Facebook.
   - Yang lain: buka YouTube dan Facebook, pastikan memang belum ada, lalu “Antrean” → “Terposting” → “↻ Coba lagi”.
3. Tertulis “batal posting” atau “Batal posting”: videonya belum keluar dari “Siap tayang”. Kalau tertulis “Dicoba lagi otomatis tiap jam, paling banyak 3 kali.”, tunggu saja. Kalau tidak, tekan “📤 Post” sendiri.
4. Facebook ⏭ “dilewati” karena lebih dari 90 detik: normal, Facebook memang menolaknya.

### Izin YouTube putus
Tandanya: hasil YouTube ❌ tiap malam. Bot juga memberi tahu jam 09.00: “Izin YouTube … putus.”
1. Ketuk logo kanan atas, **pilih akun yang putus**.
2. “Setelan” → “🔌 Sambungan” → tombol “Ulangi” (atau “Hubungkan”) di baris YouTube.
3. Pilih akun Google yang memiliki kanal itu. Tiap kanal punya akun Google sendiri. Kalau HP selalu membuka akun yang salah, ulangi dari mode samaran.
4. Kalau Google menampilkan peringatan "belum diverifikasi": *Lanjutan* → *Buka studio*. Itu aplikasimu sendiri.
5. **Centang semua izin.**
6. Berhasil kalau tertulis “terhubung”. Kalau tertulis “❌ Tidak diubah” atau “❌ Belum tersambung”, akunnya keliru. Yang lama tidak rusak, ulangi saja.

Video yang hanya tayang di Facebook selama izin putus tidak otomatis menyusul ke YouTube. Kalau mau, unggah sendiri dari Telegram.

### Kuota habis
Jatah gratis pulih sekitar jam 15.00 WIB. Tidak ada yang rusak.
- Masih ada stok: tidak perlu apa-apa.
- Stok kosong: sesudah jam 15.00 buka “Buat” dan buat satu video.
- Terjadi hampir tiap hari: turunkan target stok, dan jangan sering menekan “🔁 Revisi”. Satu revisi sama borosnya dengan satu video baru.

### Stok menipis
1. Buka “Antrean” → “Menunggu”. Sering kali videonya ada, hanya belum diterima.
2. Buat tambahan dari menu “Buat”, satu atau dua sekali jalan:
   - Setengah Sadar: ketuk satu berita lalu “⚡ Langsung buat”, atau “🏠 Receh” lalu “🏠 Buat dari bank ide”.
   - Setengah Sadar sebelum versi itu dipasang: pilih berita lalu tombol produksinya, atau Receh lalu tombol produksinya. Kotak idenya boleh dikosongkan.
   - Sorot Misteri: “🎬 Buat video”.
3. Supaya tidak terulang: nyalakan autopilot, atau naikkan target stoknya.

Kalau kamu mau pergi beberapa hari: pastikan stok tiap akun lebih banyak daripada jumlah harinya, dan autopilot menyala.

### Studio tidak bisa dibuka
- **Diminta PIN:** normal, tiap 60 hari atau sesudah PIN diganti.
- **“Terlalu banyak percobaan.”:** PIN salah berkali-kali. Tunggu 15 menit.
- **“Tampilan belum bisa dimuat dari GitHub.”:** kunci GitHub habis. Baca [Kunci GitHub](#kunci-github-habis).
- **Tertulis “offline” di samping logo:** internet HP-mu yang bermasalah.
- **Layar kosong atau lama sekali:** tutup, buka lagi. Masih sama, buka alamatnya dari peramban, bukan dari ikon.

Selama studio tidak bisa dibuka, tombol di Telegram biasanya tetap berfungsi.

### Bot diam seharian
1. Buka studio. Bisa dibuka: “Setelan” → “Uji notifikasi”. Kalau pesannya sampai, bot sehat. Periksa apakah sakelar jadwalnya menyala.
2. Pesan uji tidak sampai: buka chat bot di Telegram, pastikan tidak kamu blokir.
3. Studio juga tidak bisa dibuka: buka situs status Cloudflare. Kalau mereka sedang gangguan, tunggu.
4. Bukan gangguan, dan sudah lebih dari sehari: panggil Claude.

Ada tulisan "limit exceeded": jatah harian Cloudflare habis. Pulih sendiri jam 07.00 WIB. Jangan membiarkan studio terbuka di banyak HP sekaligus.

### Kunci GitHub habis
Tandanya: studio tidak bisa dimuat, atau membuat video gagal dengan “Gagal memicu …” dan angka 401 atau 403. Ada dua kunci: untuk studio dan untuk gudang video.
1. Buka github.com → foto profil → *Settings* → *Developer settings* → *Personal access tokens* → *Fine-grained tokens*.
2. Ketuk kunci yang habis → *Regenerate token* → pilih masa berlaku paling panjang → salin.
3. Tempel di tempatnya. Kunci studio di Cloudflare, kunci gudang di GitHub. Nama persis dan letaknya ada di PERAWATAN.md.
4. Catat tanggal habis yang baru di kalender HP-mu.

Kuncinya cukup kamu salin dari GitHub lalu langsung tempel. Jangan disimpan di chat mana pun.

### Terlanjur tayang padahal salah
Hapus langsung di aplikasi YouTube dan Facebook. Studio tidak bisa menarik video yang sudah tayang.

---

## Tanggal tayang dan seri Lebaran

Dipakai untuk video yang **harus** tayang pada hari tertentu.

1. “Antrean” → “Menunggu” atau “Siap tayang”, ketuk “📆 Tanggal” di kartu videonya.
2. Isi “Tayang hanya pada”, lalu “Simpan”.
3. Kalau videonya masih di “Menunggu”, jangan lupa “✅ Setujui”.

Yang terjadi:
- Pada tanggalnya, video itu didahulukan dari yang lain. Di hari lain tidak akan tayang.
- “Tunggu aku tekan Post”: tidak tayang sendiri. Pada harinya bot mengirim “📆 Hari ini waktunya, dan video ini menunggu kamu”. Cocok untuk video minta maaf Lebaran.
- “📆 Dijadwalkan tayang hari ini jam …”: kamu belum menerimanya, atau akunnya belum aktif. Tekan “✅ Terima” sebelum jam tayang.
- “📆 Tidak jadi tayang, tanggalnya sudah lewat”: pilih tanggal baru, atau tekan “Tanpa tanggal, antre seperti biasa”.
- “⚠️ tanggalnya dobel”: dua video di tanggal yang sama. Hanya satu yang tayang, ubah salah satunya.

### Seri Lebaran
Video serinya sudah membawa tanggal sendiri. Tugasmu:
1. **Sebelum seri mulai:** tonton dan terima episodenya. Yang belum diterima tidak akan tayang.
   - Seri bisa dibuat sendiri tiap hari: pilih akun Pojok Bersuara → “Setelan” → “📅 Jadwal” → nyalakan “📆 Seri bertanggal” → “💾 Simpan setelan”. Bawaannya mati. Perlu “🤖 Autopilot” menyala; biarkan “Kejar stok” juga menyala. Nyalakan sekitar awal Februari.
   - Sesudah disimpan, di bawah sakelarnya tertulis jumlah episode dan yang berikutnya. Kalau tertulis “Daftar tidak terbaca”, panggil Claude.
   - Tiap episode dibuat tiga hari sebelum tayang. Kalau gagal, dicoba lagi sendiri. Tetap gagal: malam itu tayang video biasa.
   - Tidak suka satu episode? Hapus. Tidak dibuat lagi, malamnya video biasa.
   - Sesudah serinya selesai, matikan lagi sakelarnya.
2. **Sesudah pemerintah menetapkan hari Lebaran:** kalau berbeda dari perkiraan, buka kotak “🌙 Hari Lebaran bergeser” di “Siap tayang”, pilih “1 hari lebih awal” atau “1 hari lebih lambat”. Semua tanggal ikut bergeser. Salah pilih? Tekan “Sesuai rencana”.
3. **Hari Lebaran:** buka “Siap tayang”, tekan “📤 Post” pada video minta maaf.

Isi tanggal episodenya lebih dulu, baru digeser. Geserannya hilang sendiri sesudah sekitar empat bulan.

---

## Tanggal penting

Salin ke kalender HP-mu.

| Kapan | Apa | Yang dilakukan |
|---|---|---|
| **Sebelum 21 Januari 2027** | Facebook menghentikan cara sambung versi lama | Ganti versinya. Langkah di PERAWATAN.md, bagian "ganti versi Graph API". Kemungkinan posting tetap jalan walau terlambat, tapi jangan diandalkan. |
| **Awal Februari 2027** | Persiapan seri Lebaran | Terima episode-episodenya. |
| **8 Februari 2027** (perkiraan) | Awal puasa, 30 hari sebelum Lebaran | Seri Lebaran mulai. |
| **8 atau 9 Maret 2027** malam | Pemerintah mengumumkan hari Lebaran | Geser kalau berbeda. |
| **10 Maret 2027** (perkiraan) | Lebaran | Tekan “📤 Post” pada video minta maaf. |
| Tanggalmu sendiri: ____ | **Kunci GitHub untuk studio habis** | Perbarui paling lambat seminggu sebelumnya. Kalau lewat, studio berhenti total. |
| Tanggalmu sendiri: ____ | **Kunci GitHub untuk gudang video habis** | Sama. Kalau lewat, video baru Sorot Misteri dan Karin gagal disimpan. |
| Tiap 60 hari | Studio meminta PIN lagi | Masukkan PIN. |

**Melihat tanggal habis kunci:** github.com → foto profil → *Settings* → *Developer settings* → *Personal access tokens* → *Fine-grained tokens*. Tanggalnya tertulis di bawah nama kunci.

Bot mengingatkan 14, 7, 3, 2, dan 1 hari sebelum kunci habis: “habis … hari lagi”.

Izin YouTube tidak punya tanggal habis, tapi bisa putus kalau sandi Google diganti. Kunci Facebook bisa mati kalau sandi Facebook diganti.

---

## Kapan memanggil Claude

**Tidak perlu:** satu video gagal, kuota habis, stok menipis, izin YouTube putus, diminta PIN.

**Perlu:** pesan ❌ yang sama tiga hari berturut-turut, bot diam lebih dari sehari dan bukan gangguan Cloudflare, video tayang dobel, video masuk akun yang salah, mau mengubah tokoh atau gaya, mau menambah akun.

Buka sesi baru, sambungkan ke repo ini, lalu salin salah satu kalimat. Isi bagian titik-titik. **Jangan ikut menyalin PIN atau kunci.**

Ada yang rusak:
```text
Baca RIWAYAT.md bagian paling bawah, studio-v8/PANDUAN.md, dan studio-v8/PERAWATAN.md dulu. Masalahnya: ... Mulai tanggal ... Pesan botnya: "...". Cari sebabnya dan jelaskan dengan bahasa sederhana. Jangan mengubah yang sudah jalan sebelum aku setuju.
```

Bot diam:
```text
Baca studio-v8/PERAWATAN.md dulu. Bot studio diam sejak ... Studio bisa/tidak bisa dibuka. Periksa jadwal dan mesinnya, lalu beri aku langkah yang bisa dikerjakan dari HP.
```

Ganti versi Facebook (sebelum 21 Januari 2027):
```text
Baca studio-v8/PERAWATAN.md bagian "Facebook: ganti versi Graph API". Pandu aku langkah demi langkah dari HP. Uji dengan draf dulu, jangan sampai ada yang tayang.
```

Menambah cerita tulisan tangan Sorot Misteri:
```text
Baca RIWAYAT.md bagian paling bawah. Tambah stok cerita Sorot Misteri sebanyak ... Mutunya harus setara dengan yang sudah ada. Tunjukkan judul dan ringkasannya sebelum dipasang.
```

Menyiapkan Lebaran:
```text
Baca RIWAYAT.md bagian seri Lebaran dan studio-v8/PERAWATAN.md bagian "Tanggal tayang". Periksa episode mana yang belum jadi, urutkan menurut tanggalnya, dan kabari aku mana yang perlu kutonton.
```

Memperbarui buku ini:
```text
Cocokkan studio-v8/PANDUAN.md dengan kode terbaru, hapus tanda 🔜 yang sudah berlaku, lalu jalankan pengujinya (studio-v8/uji-worker/panduan.mjs).
```
