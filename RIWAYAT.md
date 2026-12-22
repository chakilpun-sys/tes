# Riwayat Studio Video Otomatis — Kabar Setengah Sadar

> **Mulai dari sini:** baca `studio-v8/KEADAAN-TERKINI.md` (ringkasan keadaan, peran, keputusan, daftar cabang), lalu bagian paling bawah berkas ini.

Repo **tes** = bengkel: tempat uji, eksperimen, dan catatan riwayat semua versi.
Studio yang dipakai sehari-hari nanti tinggal di **repo utama** (sekarang `ai-agent-studio`, akan diganti nama dan dibuat privat).


## Alur kerja (disetujui 18 Des 2026, berlaku untuk proyek panjang)

1. **Riwayat satu garis**: semua keputusan (termasuk yang dibatalkan) dan perubahan dicatat di file ini, bertanggal.
2. **Satu ruang sesi**: satu sesi pembangun. Bila sesi sudah panjang, Claude menyarankan sesi baru, setelah tidak ada pekerjaan gantung (cabang tercatat, commit+push, paragraf serah terima di sini).
3. **Bertahap**: pondasi → dinding → atap; tiap tahap punya tanda selesai. Saat menunggu (mis. kuota), boleh cicil pekerjaan yang tidak bergantung.
Aturan lengkap: skill `alur-proyek-panjang` (umum) dan `studio-hemat-aman` (khusus studio).

## Peta versi

| Versi | Sebutan | Ciri | Tempat | Status |
|---|---|---|---|---|
| v2–v4 | generasi awal | Motion grafis ikon + teks, tanpa tokoh. Gaya motivasi/keuangan, latar neon, stiker label (SALAH!, FAKTA, WASPADA). Kelemahan: adegan monoton, terasa seperti gabungan klip terpisah. | (file asli sudah dihapus; contoh tersisa di TikTok) | pensiun |
| v6.6 | **prototipe** | Mulai berkarakter. Satu file HTML di HP; render di HP; Gemini + Cloudinary + Apps Script + Telegram. | repo `ai-agent-studio` → chakilpun-sys.github.io/ai-agent-studio/ | pensiun (digantikan beta) |
| v7 (beta11) | **beta** | Rig karakter, naskah v3, caption kata besar, ide otomatis. Masih render di HP, jalur posting Apps Script + jembatan Cloudflare. | repo tes `studio-v7/` → chakilpun-sys.github.io/tes/studio-v7/ | **aktif memposting** |
| v8 | **prarilis** | Dibangun ulang dari nol. HP jadi remote; render 1080p di GitHub Actions; kendali di Cloudflare Worker; bot Telegram satu arah. | repo tes `studio-v8/` → studio-v8.chakil-pun.workers.dev | uji coba |

`tes-rig/` = mesin uji visual & naskah untuk v7 (dijalankan juga lewat server lokal di HP, localhost:8158).

## Catatan v8 (prarilis)

- **14 Des 2026** — v8.0.0 dibangun: mesin gambar 14 templat adegan, 15 kostum tokoh ber-rig, 16 latar, 34 benda, transisi, takarir kata per kata; naskah riset → 3 calon → editor/sutradara; suara Gemini Puck dengan pangkas jeda; musik & SFX sintetis; Worker (studio, antrean, cron 19.00, berita + skor 🔥); posting YouTube/FB otomatis, TikTok manual. Uji render di GitHub Actions berhasil (±1 menit).
- **15 Des** — stok 300 video tanpa kedaluwarsa; file gudang dihapus 14 hari setelah tayang.
- **16 Des** — pemasangan: secrets, KV, cron, Worker dipasang otomatis dari GitHub (Workers Builds).
  - 8.0.1–8.0.2: berita dari 19 RSS media Indonesia; buang iklan judi, turunkan artikel tips & olahraga.
  - Uji produksi pertama: gagal di storyboard (bentuk data dari AI) → diperbaiki; kuota Google Search Gemini habis → langsung pakai cadangan.
  - **Video pertama v8 jadi** (39 dtk). Temuan: narator ikut membacakan petunjuk gaya → petunjuk dihapus + pengaman rekam ulang; pita bursa mengikuti arah berita.
  - 8.1.0: bot Telegram **satu arah** (hanya notifikasi; video hanya dikirim saat posting untuk TikTok).
  - Produksi kedua berhasil (narasi 28,8 dtk, petunjuk tidak terbaca lagi) tapi tahap naskah 12,5 menit karena Gemini 429 + 503 → batas waktu 90 dtk per panggilan, langsung ganti model saat server ramai, pesan gagal yang mudah dipahami, riset digabung ke penulis (2 panggilan teks per video, bukan 4).

  - 8.1.2: halaman publik /tentang, /privasi, /ketentuan (syarat Google OAuth, nanti juga audit TikTok).
  - YouTube tersambung (OAuth akun studio, aplikasi Google "Studio v8" status In production).
  - **Uji posting ujung ke ujung berhasil**: video disetujui → Post → YouTube Shorts (privasi Pribadi) ✅ + satu pesan Telegram berisi hasil, file video & caption TikTok ✅. Facebook dimatikan dulu.
  - Jadwal 19.00 v8 terbukti jalan (mengirim peringatan antrean kosong).
  - 8.2.0: penghitung stok hanya video hidup; TikTok berstatus "📱 menunggu unggah manual" sampai ditandai lewat tombol "✅ Sudah di TikTok" di studio; lencana Antrean ikut menghitungnya.
  - Merek: filosofi "Kabar" = jenis konten, "Setengah Sadar" = nama akun (@kabarsetengahsadar di 3 platform). Bug video kini `[KABAR SATIR] SETENGAH SADAR`; label hook & sampul "KABAR SATIR"; sampul tidak lagi tertimpa kotak hook.
  - 8.4.1: ▶ Dengar: kecepatan diolah sendiri (WSOLA, seperti atempo) karena Chrome Android mengabaikan playbackRate; contoh diunduh & diolah lebih dulu di latar belakang; geser kecepatan saat memutar → mulai ulang otomatis; tombol ↺ kembali ke bawaan di tiap slider; perkiraan detik naskah ikut kecepatan; tombol contoh menyusut saat 30/30.
  - 8.4.0: tombol ▶ Dengar di Setelan (narator + musik sesuai kecepatan & volume, diputar di HP tanpa produksi); contoh suara dibuat bertahap oleh alur "Contoh suara & musik" memakai kunci akun studio (GEMINI_API_KEY_CONTOH), ±10 suara/hari; contoh musik sintetis gratis.
  - 8.3.1: daftar berita bersih dari judul berbahasa Inggris & artikel sampingan Google Trends (Trends hanya menaikkan nilai), simbol &apos; dkk diperbaiki, penurun peringkat olahraga ditambah.
  - 8.3.0: studio bisa diinstal sebagai aplikasi (ikon klaper v8, tampil layar penuh); PERAWATAN.md (buku saku perawatan).
  - Pesan posting: video dikirim sebagai video (langsung bisa Bagikan → TikTok, tanpa unduh) dan caption TikTok dalam format kode (ketuk = tersalin), seperti bot v7.

- **17 Des** — 8.5.0: **profil saluran** (tema + gaya + label; mesin tetap satu). Profil baru **Curhat Benda** (uji gaya): benda rumah tangga bicara (mata, alis, mulut ikut suara, tangan karet, kaki), templat `benda_bicara`, 12 benda baru (kasur, bantal, sikat gigi, panci, sandal, kipas angin, kulkas, rice cooker, remote TV, jam weker, charger, dispenser), bank 30 ide keseharian, aturan naskah 17 Des dipakai di profil ini. Video uji dikirim ke Telegram dengan tombol 👎 Jelek (hapus) / 🔁 Revisi (naskah baru) / ✅ Terima; tidak pernah masuk antrean posting. Webhook Telegram hanya menerima tombol; chat tetap satu arah. Tombol uji di studio: tab Buat → 🧪 Uji gaya baru.
  - Curhat Benda v1 **ditolak** (kemasan masih numpang Kabar Satir). Diganti 8.6.0 **Sketsa POV Benda**: sketsa dua suara (benda vs "kamu", suara benda sesuai jenisnya, mis. kulkas = Algenib; "kamu" = Zubenelgenubi) lewat Gemini multi-speaker (cadangan satu suara), hook pita "POV:" diketik, "kamu" tampil sebagai manusia raksasa di tepi layar dan bibirnya ikut suaranya, takarir berwarna + label penutur (KULKAS/KAMU), kartu berita dibuang (hanya benda_bicara + teks), musik `sitkom`, merek sendiri (SKETSA • POV Benda, hijau).
  - Sketsa POV Benda **diterima** (17 Des). 8.7.0: variasi sudut kamera per kalimat (dua / lebar / tangan raksasa / close-up "kamu" / close-up benda) supaya tidak berulang. Gaya baru **Hantu Apes**: sketsa horor-komedi bergaya rekaman CCTV malam (filter hijau night-vision, garis layar, noise, REC berkedip, jam berjalan, bingkai sudut), pocong (melompat, tanpa tangan) & kuntilanak (melayang), latar baru `kuburan`, manusia berkostum (emak, ojol, karyawan, dst.) dengan suara sesuai kostum, hook "CCTV: tempat, jam", bank 20 ide. Tombol 👻 Hantu Apes di studio.

## Keputusan penting

- Tetap gratis; satu-satunya layanan berbayar adalah langganan Claude Pro.
- Posting 1 video/hari; "Post sekarang" melewati jadwal 19.00 hari itu tapi boleh diulang.
- Kendali hanya lewat studio; bot cuma kurir kabar.
- TikTok manual (auto-post butuh audit TikTok; dipertimbangkan setelah v8 stabil).

## Visi pemilik (17 Des 2026)

> **Mesin ini autopilot. Pemilik hanya menyetujui hasil.**
> **HP + gratis = nyata.** Semua dijalankan dari HP spesifikasi rendah, tanpa biaya tambahan.

Setiap fitur baru diuji dengan pertanyaan: apakah ini mengurangi kerja pemilik, bisa dijalankan dari HP, dan tetap gratis?

## Rancangan: Mode Keseharian (disetujui 16 Des 2026, desain diserahkan ke Claude)

Alasan: berita viral belum tentu ada tiap hari, dan video berita cepat basi; satir perilaku umum (makan, tidur, mandi, kerja, kos, ojol, belanja online, grup WA, tanggal tua, dll.) relate ke hampir semua lapisan dan tahan lama (evergreen).

- Format **"berita kebiasaan"**: kebiasaan sehari-hari dilaporkan seolah berita penting, gaya penyiar setengah sadar (identitas kanal tetap). Semua templat adegan v8 dipakai ulang.
- Tab Buat: **📰 Berita | 🏠 Keseharian**. Bank ide keseharian ±30 ide per minggu (satu panggilan AI), per tema + ide musiman (gajian, musim hujan, Ramadan, Lebaran, akhir tahun); ditandai bila sudah dipakai; ide sendiri tetap bisa diketik.
- Naskah keseharian: tanpa fakta berita, detail spesifik & akrab; yang disindir kebiasaannya, bukan kelompok orang (bukan SARA, kelas, fisik).
- **Antrean**: video berita selalu diposting lebih dulu (cepat basi); video keseharian jadi stok cadangan. Video berita yang mengendap >3 hari diberi tanda ⚠️ mulai basi.
- **Produksi otomatis pagi**: ada berita skor tinggi → video berita; tidak ada → keseharian; stok keseharian <3 → tambah satu keseharian.
- Aset tambahan: latar kamar tidur, kos-kosan, jalan macet.
- **Porsi berita : keseharian (disetujui 17 Des)**: awal 50:50 berselang-seling; berita panas (🔥 tinggi & segar) didahulukan; bila berita terus-menerus, paksa 1 keseharian tiap 3 hari; slider **Porsi keseharian** (30/50/70%) di Setelan; disesuaikan lagi dari data YouTube setelah ±15 video publik (Fase 6).
- **Dikerjakan SEBELUM Wadah (urutan diubah 17 Des 21.05)**: keseharian = salah satu *sumber topik* gaya satir (di samping berita); dipindah ke Wadah belakangan. Jangan dikerjakan paralel di sesi lain (file yang sama: worker.js, index.html, naskah.js).
- **Autopilot**: mesin menjaga stok (mis. selalu 3 video siap tayang), cek tiap pagi, maks 2–3 produksi/hari (kuota). Pemilik cukup menonton & menyetujui.
  - Video berita: **wajib setuju manual** (risiko fakta/sensitif).
  - Video keseharian: opsi setuju otomatis ("tidak dihapus dalam 12 jam = setuju"), diaktifkan setelah ±2 minggu hasil terbukti konsisten.

## Rancangan: Optimasi kuota → kualitas (disetujui 16 Des 2026)

Prinsip: suara (TTS ±10/hari) langka tapi kebutuhan cuma 1–3 video/hari; teks Gemini, GitHub Actions, Cloudflare banyak menganggur. Boros di tahap murah (teks), hemat di tahap mahal (suara).

1. **Turnamen naskah**: 6–9 calon dari sudut berbeda → juri AI dengan rubrik tetap (hook 3 dtk, punchline, relate, akurasi, panjang) → 2 finalis di-punch-up → pemenang saja yang direkam. Anggaran maks ±6 panggilan teks/video; kuota tipis → turun ke mode hemat.
2. **Seleksi topik "potensi lucu"**: AI menilai 10 berita teratas sekaligus; produksi otomatis memilih yang viral + bisa dilucukan.
3. **Belajar dari penonton** (setelah rilis): baca retensi & penonton per video via YouTube Analytics API (gratis, izin baca tambahan) → kesimpulan mingguan jadi pedoman naskah (pakai tag versi naskah).
4. **Pemeriksa visual otomatis** (belakangan): AI memeriksa cuplikan gambar sebelum video sampai ke pemilik.

## Peta jalan (urut urgensi)

| Fase | Isi | Kapan |
|---|---|---|
| 0–1 | Gladi bersih = uji-uji v8 16 Des (lolos) + penghitung stok & status TikTok manual (8.2.0) | ✅ 16 Des |
| 2 | **Rilis**: Publik, 19.00, posting harian ON, beta pensiun (+FB opsional) | hari berikutnya bila gladi lolos |
| 2b | ✅ **PERAWATAN.md** (16 Des): buku saku "kalau muncul X, lakukan Y", cara memperbarui token (GitHub, Facebook, YouTube, Gemini), cara membaca log — untuk pemilik & programmer; jaga-jaga bila langganan Claude tidak diperpanjang | tepat setelah rilis |
| 3 | Turnamen naskah + seleksi potensi lucu | minggu 1 setelah rilis |
| 4 | Mode Keseharian + autopilot stok + prioritas berita/tanda basi + latar baru | minggu 1–2 |
| 5 | Pindah ke repo utama (privat, ganti nama) | minggu 2–3 |
| 6 | Belajar dari penonton (butuh ±15 video publik) | minggu 3–4 |
| 7 | Kenyamanan & visual: instal aplikasi, sampul, paket visual, setuju otomatis keseharian, pemeriksa visual | bulan 1, bertahap |
| 8 | Jangka panjang: pilihan gaya v7/v8, audit TikTok, musik MP3, persiapan jual | setelah stabil |

## Serah terima dari sesi "rilis v8" (17 Des 2026, 20.55 WIB) → lanjut di sesi pembangun gaya

- **Satu sesi pembangun saja** untuk kode studio. Sesi lain hanya diskusi; hasilnya dicatat di RIWAYAT. Baca RIWAYAT + `studio-v8/PERAWATAN.md` dulu sebelum mengubah kode.
- Posting publik otomatis pertama 17 Des 19.00: ✅ YouTube, ✅ Facebook Reels (token dari beta berfungsi), TikTok manual via bot.
- Fitur dari sesi ini: 8.3.0 PWA (ikon klaper v8; di HP pemilik ikon masih berlogo Chrome → kemungkinan terpasang sebagai pintasan / HP tak mendukung WebAPK), 8.3.1 berita bersih (tanpa judul Inggris & artikel sampingan Trends), 8.4.0–8.4.1 tombol ▶ Dengar (contoh suara+musik, WSOLA, ↺ bawaan, alur `studio-v8-contoh.yml`).
- Contoh suara: **20/30** (sisa 10 → tekan 🎙️ Buat contoh suara setelah kuota pulih ±15.00 WIB). Kunci: `GEMINI_API_KEY` = akun utama (produksi), `GEMINI_API_KEY_CONTOH` = akun studio.
- ⚠️ **Nomor versi tidak runtut**: `VERSI` di worker.js = 8.7.0, padahal sesi ini sudah memasang 8.4.1 dan log commit menyebut 8.8.0/8.9.0. Rapikan (naikkan ke nomor tertinggi berikutnya) supaya cache tampilan & catatan tidak membingungkan.
- Uji produksi gaya Senter 17 Des 17.24 gagal karena kuota teks akun utama habis (429) + server ramai (503), bukan karena kode.
- **Urutan kerja (DIUBAH 17 Des 21.05, disetujui pemilik)**: 1) uji 1 video satir biasa setelah kuota Gemini reset (pastikan v8 aman) + rapikan nomor versi; 2) **Mode Keseharian** (porsi 50:50, slider 30/50/70%, lihat rancangan; cukup tab 🏠 Keseharian di Buat, tidak butuh Wadah); 3) **autopilot stok** (produksi pagi, prioritas berita, tanda ⚠️ basi); 4) uji ulang Senter (`senter-uji2`) saat kuota longgar; 5) **Wadah multi-akun paling akhir**, setelah autopilot jalan stabil. Visi: autopilot, pemilik hanya menyetujui; HP + gratis = nyata.
- Stok video 2 (aman 17-18 Des). Tidak ada produksi/uji tanggal 17 Des malam supaya kuota Gemini pulih.
- Usul yang belum dikerjakan (tanpa menyentuh file inti): penjaga harian (cek posting/stok tiap ±19.30, kabari hanya bila masalah), bedah kualitas video tayang, bank ide keseharian ±60 ide.

## v8.10.0 — Mode Keseharian (CABANG `keseharian`, belum di main)

- Dibuat 17 Des malam, sengaja di cabang terpisah supaya studio yang sedang posting harian tidak tersentuh. **Digabung ke main setelah video satir biasa lolos uji (kuota Gemini pulih).**
- `pipeline/ide-keseharian.js`: bank 66 ide tulisan tangan (tema makan, tidur, rumah, kerja, gadget, pergaulan, jalan, belanja, uang + musiman), `pilihIde` (belum dipakai didahulukan, musiman bulan ini diprioritaskan), `faktaKeseharian` (pengganti cuplikan berita: kebiasaan dilaporkan seperti berita; larangan SARA/korban/nama nyata).
- Pipeline: `setelan.sumber='keseharian'` → ide dari bank bila judul kosong; meta video kini punya `sumber` (berita|keseharian) dan `ideId`. Naskah keseharian tanpa riset (hemat kuota).
- Worker: `porsiKeseharian` (30/50/70, bawaan 50) di Setelan; `pilihSumber` (berita panas didahulukan, jaga porsi dari 6 video terakhir, paksa keseharian bila >3 hari tanpa keseharian, tanpa berita layak → keseharian); produksi otomatis pagi memakainya; `urutAntrean`: diutamakan → berita → keseharian → paling lama; ide terpakai dicatat di KV `khDipakai`; `VERSI` dirapikan ke 8.10.0.
- UI: tombol 📰 Berita | 🏠 Keseharian di tab Buat (ingatan terakhir), kotak ide opsional, chip jenis di Antrean, tanda ⚠️ mulai basi (berita >3 hari), pilihan Porsi di Setelan.
- Kunci cadangan (disetujui pemilik 17 Des 21.23): `gemini.js` memakai `GEMINI_API_KEY_CADANGAN` (di workflow produksi diisi dari secret `GEMINI_API_KEY_CONTOH`, akun studio) HANYA saat kunci utama kena 429 untuk model itu; bila cadangan juga 429, berhenti seperti biasa. Catatan: syarat layanan Google bisa menganggap multi-akun untuk melewati kuota sebagai pelanggaran; risikonya diketahui pemilik. Contoh suara 30/30 selesai dulu (kunci itu masih dipakai alur contoh); fallback TTS ikut memakai kuota suara akun studio.
- Kartu "Uji gaya baru" dirapikan (disetujui 17 Des 21.32): tombol 🔦 Senter ditambah, tiap tombol diberi keterangan status (Senter baru; POV Benda diterima, visual perlu dipoles; Hantu Apes diparkir dan disembunyikan, kode tetap ada).
- **Aturan durasi gaya cerita panjang (disetujui 17 Des 21.28, BELUM dikodekan; dikerjakan setelah uji besok)**: target 90-120 dtk, batas keras 170 dtk (YouTube Shorts sampai 3 menit); gaya satir tetap ±30 dtk; video >90 dtk: Facebook dicoba sekali, bila ditolak dicatat "dilewati" tanpa menggagalkan posting lain (sumber resmi FB bilang tanpa batas, dokumentasi API lain masih 90 dtk, belum terbukti); TikTok manual.
- **Keputusan 17 Des 21.38**: tab "Pantau" DIBATALKAN (autopilot: pemilik hanya menyetujui). Pembaca data YouTube (retensi & angka per video) dibuat sebagai bagian Fase 6 "Belajar dari penonton" (setelah ±15 video publik), tanpa tampilan; ringkasan mingguan 1 pesan Telegram (video terbaik, hook yang menahan penonton, porsi yang dipakai) DISETUJUI pemilik 17 Des 21.40, dikerjakan bersama Fase 6. Urutan kerja: 1) uji satir, 2) Mode Keseharian, 3) autopilot stok, 4) uji ulang Senter, 5) Belajar dari penonton, 6) Wadah multi-akun.
- **Pagar bahasa ringan untuk satir & keseharian (disetujui 18 Des 16.32; versi prompt naskah v8.2)**: temuan uji satir cabai (18 Des): naskah berbahasa sastra ("merah merona", "melejit", "batinmu menangis", "menusuk ke dalam hati", "inovasi ajaib"). Perbaikan di `naskah.js`: (1) aturan "BAHASA HARUS RINGAN" + contoh berat/ringan di PERSONA dan tugas sutradara; (2) `periksaBahasa` (daftar ±27 kata/kiasan berat, cek kata utuh); (3) bila masih berat: SATU panggilan `ringankanBahasa` (kalimat saja, adegan tetap; gagal = dipakai apa adanya, dicatat). Tanpa panggilan tambahan bila naskah sudah ringan. Teruji lokal dengan Gemini tiruan (naskah cabai lama terdeteksi 15 kata berat; 3 skenario alur; regresi satir/benda OK). **Belum teruji**: hasil nyata dari Gemini (apakah sungguh ringan dan tetap lucu) → uji ulang topik cabai setelah ini.
- **Perombakan gaya satir (lambat/panjang) DITUNDA** (keputusan 18 Des 16.32): masuk rencana, diputuskan setelah ±15 video publik dengan data retensi (Fase 6). Satir tetap ±30 dtk.
- Teruji lokal: logika porsi & urutan antrean (9 skenario), bank ide (66, tanpa ulang), sintaks worker & UI, jalur naskah dengan Gemini tiruan, regresi satir/benda. **Belum teruji**: naskah keseharian asli dari Gemini (lucu atau tidak), tampilan di HP, produksi otomatis pagi di server.

## Daftar tunggu (dikerjakan nanti)
- [x] Tombol contoh menyusut saat 30/30 (8.4.1). Setelah 30/30 secret GEMINI_API_KEY_CONTOH boleh dihapus.
- [x] Kunci rapi (16 Des): GEMINI_API_KEY = akun utama (produksi), GEMINI_API_KEY_CONTOH = akun studio (contoh suara).

- [x] Rilis v8 (16 Des): privasi YouTube **Publik**, **Posting harian** 19.00 ON, jadwal beta (pemicu Apps Script) dihapus.
- [x] Facebook: FB_PAGE_ID & FB_PAGE_TOKEN diisi, dinyalakan di Setelan (16 Des; teruji saat posting pertama).

- [ ] Pindah v8 ke repo utama (ganti nama repo, privat, v6 diarsip ke `studio-v6/`, isi ulang Secrets & sambung ulang Builds) — setelah v8 lolos beberapa uji.
- [ ] Paket visual kecil: tokoh utama yang konsisten sepanjang video, stiker label per adegan, latar neon teknologi, stiker "KOMEN!" di penutup.
- [ ] Musik: ganti/tambah MP3 bebas hak cipta di `studio-v8/aset/bgm/`.
- [ ] Pertimbangkan audit TikTok setelah v8 stabil.
- [ ] Pilihan gaya visual per kanal: gaya v7 (kartun bergaris tepi, dipindah dari rig beta) dan gaya v8 (flat). Gaya v6 dilewati. Dikerjakan setelah v8 stabil & pindah ke repo utama.

## v8.8.0 — Mesin Pendongeng + gaya "Bayang" (uji)

- Profil baru `bayang` (cerita seram bersiluet nuansa Nusantara): satu narator pelan, **tanpa musik latar**, hanya efek suara penguat tegang (langkah, ketukan, derit, teguk, tetes, bisik, dentang, ayam) dan suara latar mengalir (jangkrik, angin, dengung, detak).
- Cerita mengalir tanpa rumus hook/jembatan/CTA; judul tampil di awal; subtitle gaya tenang; transisi lebur/gelap pelan.
- Visual sendiri (bukan tiruan akun mana pun): `mesin/bayang.js`, 7 latar, 6 palet cahaya, tokoh siluet, pocong, kuntilanak, objek (lampu, kendi, mata, tangan, jejak, kaki).
- Naskah: `buatNaskahPendongeng` (2 calon cerita → editor+sutradara JSON per bagian), `ratakanCerita`.
- Storyboard: `bangunCerita`, `rapikanBayang`, `rencanaSfxCerita`. Encode hemat (CRF 24) dan kompres otomatis bila > 47 MB.
- Uji lokal tanpa espeak memakai suara pengganti; hasil uji 97 dtk, 11,5 MB.
- Belum diverifikasi: hasil suara Gemini dengan arahan gaya (cek apakah arahan ikut terbaca), takaran kata/detik, sinkron subtitle.

## v8.9.0 — Naskah bertahap + gaya "Senter" (uji)

- Naskah pendongeng dibuat ulang: inti cerita → 3 versi (1 panggilan) → juri+editor (1 panggilan, termasuk perbaikan akhir) → perbaikan terakhir bila masih ada masalah. Total 3-4 panggilan Gemini per cerita (jatah gratis terbatas). 5 cerita patokan ditulis tangan (`pipeline/cerita-patokan.js`).
- Pemeriksa di kode: kata sastra/berat, kata perasaan, kekerasan, panjang kalimat, jumlah kata, kecocokan judul.
- Bahasa tutur sehari-hari; judul ditulis paling akhir dari inti cerita; puncak di kalimat 15-17 lalu balikan.
- Suara: arahan gaya TIDAK lagi digabung ke teks (itu penyebab "ucapkan sebagai pendongeng..." terbaca). Jeda per kalimat dari sutradara (`jeda: panjang | sangat_panjang`, hening disisipkan). SFX baru: seret, getar, klik.
- Naskah disimpan per job (cache Actions) supaya tidak ditulis ulang bila video gagal di tahap lain. Model yang kena 429 dilewati.
- Mode workflow `naskah` (tulis cerita saja, kirim ke Telegram, `jumlah` di setelan).
- Gaya baru **Senter** (`profil: senter`, `mesin/senter.js`): layar gelap, sorot senter bergerak menyingkap gambar tinta di kertas lusuh; 24 benda; cahaya hangat/dingin/merah; tanpa wajah tokoh. Bayang (siluet) disimpan sebagai cadangan.
- Belum diverifikasi: hasil suara Gemini nyata (intonasi), sinkron subtitle di video Actions, nada senter versus naskah nyata.

## v8.9.1 — Perbaikan penyelaras suara (CABANG perbaiki-selaras, dari main, belum digabung)
- Masalah (ditemukan 18 Des): video satir yang tayang 19.00 (BBM, run 49838805109) dan video uji cabai punya batas kalimat meleset: satu kalimat dapat jatah waktu 6-7 dtk, kalimat lain 1 dtk, jadi visual/subtitle tersendat lalu ngebut. Bug acak (video cabai pertama bersih). Sebab persisnya di mesin belum terbukti (suara mentah tidak tersimpan).
- Uji server 1 (run 50302648225): pengaman v1 jalan tapi batas masih meleset ~1-2 dtk di detik 6-16 (laporan user). Diganti: pencocokan jeda dengan koma/titik naskah memakai perkiraan durasi (suku kata x laju), selalu dipakai; simulasi 300 kasus sulit: salah 84 -> 6.
- Perbaikan awal: `audio.js` memeriksa laju bicara tiap kalimat; bila ada yang >40% menyimpang dari tengah, batas dicari ulang (calon A: cocokkan jeda dengan koma/titik naskah; calon B: sebaran laju). Dipakai hanya bila simpangan turun minimal 20%. Video normal tidak tersentuh.
- Diagnosis: hasil uji menyimpan `selaras-diagnosis.json` + `narasi-diagnosis.mp3` (ikut artefak Actions 7 hari).
- Uji lokal (300 suara tiruan): jeda jelas 3 salah->3 salah; tumpang-tindih sedang 30->19 salah; tumpang-tindih berat 84->54 salah. Belum teruji dengan suara asli di server.
- Urutan: uji server 1 video -> bila bersih gabung ke main -> baru gabung cabang keseharian (perlu rebase, cabang ini menyentuh audio.js, keseharian tidak).

## Status gabung (18 Des 2026, malam)
- main sekarang berisi: v8.9.1 perbaikan penyelaras (batas kalimat berbasis durasi suku kata; uji server 2x, user: "mendingan", tidak 100% singkron tapi diterima) + v8.10.0 Mode Keseharian, kunci cadangan, tombol Senter, pagar bahasa.
- Uji server pagar bahasa/keseharian sudah dilakukan di cabang keseharian; uji gabungan di main belum (Worker perlu dipasang ulang agar fitur keseharian aktif).
- Berikutnya: uji 1 video keseharian di main -> autopilot stok -> uji ulang Senter -> aturan durasi gaya cerita panjang -> Fase 6 -> Wadah.

## v8.11.0 — Autopilot stok (CABANG autopilot, 19 Des 2026)
- Disetujui user 19 Des: terima otomatis, target stok 5, produksi berita 1/hari tetap, tombol Tahan sebagai pengaman, dijalankan dulu ±1 minggu sambil dipantau.
- Setelan baru: `autopilot` (mati bawaan; dinyalakan user di Setelan > Jadwal) dan `targetStok` (3/5/7). Autopilot menyalakan produksi pagi juga.
- Alur: pagi (jam produksi) 1 video berita/keseharian sesuai porsi + 1 keseharian tambahan bila stok+sedang dibuat < target (maks 2 produksi/hari; berhenti bila job terbaru gagal karena kuota). Video selesai diperiksa `lolosMutu` (satir, tidak sensitif, durasi 15-60 dtk, kalimat >=5, simpangan laju bicara <=0,41, catatan tanpa "bahasa masih berat"/"gagal"); lolos -> status antre + pesan Telegram dengan tombol Tahan (callback `o:tahan:id`, kembali ke Menunggu); tidak lolos -> tetap Menunggu + pesan alasan.
- Cadangan 19.00: antrean kosong -> video keseharian Menunggu tertua yang lolos pemeriksaan diposting; kalau tidak ada, pesan Telegram.
- Pipeline: `meta.mutu` = laju bicara per kalimat + simpangan.
- Teruji lokal (Worker dengan KV & Telegram tiruan, 9 pemeriksaan). Belum teruji: pesan Telegram & tombol Tahan di HP asli, siklus penuh beberapa hari.
- Tidak dilakukan otomatis: penilaian lucu/tidaknya video.

## v8.12.0 — Variasi visual (19 Des 2026, sudah di main)
- Pertanyaan user: kenapa visual terasa templat (koran-grafik, ojol di warung). Jawab: hanya 14 templat, 15 kostum, 16 latar; Gemini cenderung memilih yang aman; tidak ada pelacak pengulangan antar video.
- Dikerjakan: (1) `meta.visual` (templat, latar, kostum) disimpan tiap video; Worker meringkas 5 video satir terakhir (`riwayatVisual`, video lama dipakai daftar `adegan`-nya) dan mengirimnya ke pipeline; sutradara diberi aturan variasi (kurangi templat/latar/kostum yang sering, hook beda dari video terakhir). (2) Aturan gaya visual berbeda: keseharian (rumah/kantor/jalan, tanpa studio berita/podium) vs berita.
- Uji server 1 video keseharian dengan riwayat tiruan: hook headline (bukan studio_berita), latar jalan_kota/ruang_tamu, kostum karyawan/pedagang/emak (tanpa ojol/presenter). Berupa aturan di prompt, bukan paksaan kode; Gemini masih bisa melanggar.
- Ditunda (kalau perlu mengejar tren): tambah templat baru, kostum baru, latar baru.

## Serah terima sesi (19 Des 2026, pagi) — baca ini dulu di sesi baru
- **Keadaan**: semua pekerjaan sesi ini sudah di `main` dan terdorong: v8.9.1 penyelaras suara (berbasis durasi suku kata), v8.10.0 Mode Keseharian + kunci cadangan + tombol Senter + pagar bahasa ringan, v8.11.0 autopilot stok, v8.12.0 variasi visual. Tidak ada pekerjaan menggantung. Cabang `perbaiki-selaras`, `keseharian`, `autopilot`, `variasi-visual` sudah tergabung (jangan dihapus tanpa izin user).
- **Tindakan user yang menunggu**: menyalakan Autopilot di Setelan > Jadwal (target stok 5) setelah siap; menghapus video uji di tab Menunggu yang tidak dipakai.
- **Urutan berikutnya (disetujui)**: (1) uji ulang gaya Senter dengan suara asli (`senter-uji2`, setelah kuota Gemini reset ±15.00 WIB; 1 suara) -> (2) aturan durasi gaya cerita panjang (target 90-120 dtk, batas 170 dtk; satir tetap ±30 dtk; Facebook dicoba sekali untuk >90 dtk, catat "dilewati" bila ditolak) -> (3) Fase 6 "Belajar dari penonton" + ringkasan mingguan Telegram (tab Pantau dibatalkan) -> (4) Wadah multi-akun PALING AKHIR. Perombakan gaya satir (lebih pelan/panjang) baru dipertimbangkan setelah ±15 video publik dengan data retensi.
- **Belum teruji / pantau**: pesan Telegram + tombol Tahan di HP asli; siklus autopilot beberapa hari; kepatuhan Gemini pada aturan variasi visual (aturan prompt, bukan paksaan kode, tambah pemeriksaan kode bila masih berulang); batas kalimat suara masih bisa geser sedikit (user: "tidak 100% singkron tapi diterima"); `selaras-diagnosis.json` + `narasi-diagnosis.mp3` ada di artefak Actions untuk menyelidiki bila meleset lagi.
- **Cabang lain (jangan diganggu)**: `uji-mulut-variasi` (mulut per huruf + variasi kamera, dari sesi lain; menyentuh naskah.js/storyboard.js, harus direkonsiliasi sebelum digabung), `feature/naskah` (prototipe lama).
- **Aturan kerja**: skill `studio-hemat-aman` dan `alur-proyek-panjang` (panggil dengan mengetik / di awal sesi). Singkat: diskusi dulu, kerjakan setelah sepakat; file utuh; jangan buka kartu alat di chat; jujur soal yang belum teruji; satu fitur per giliran.

## v8.12.1 — Setelan bisa dilipat + target stok bebas (19 Des 2026, 05.24 WIB, disetujui user)
- Setelan: tiap bagian (Suara & naskah, Jadwal, Platform, Kanal, Sambungan) punya panah ▾, awal tertutup; ketuk judul untuk buka/tutup. Tombol Simpan tetap menyimpan semua bagian.
- Target stok autopilot: kolom angka 1-30 (sebelumnya pilihan 3/5/7); di luar rentang atau kosong dipakai 5. Worker juga membatasi 1-30. Batas 2 produksi/hari tidak diubah.
- Teruji: sintaks UI + Worker, logika lipat di DOM tiruan. Belum teruji: tampilan di HP asli (user cek setelah Worker terpasang). Tidak menyentuh produksi/posting.
- Kembali bila bermasalah: `git revert` commit v8.12.1.

## v8.13.0 — Aturan durasi gaya cerita panjang (19 Des 2026, ±05.45 WIB, disetujui user 05.29)
- Cabang `durasi-panjang`. Gaya pendongeng (Bayang/Senter): target cerita 215 kata (rentang 190-240, ±2,0 kata/dtk termasuk jeda = ±95-120 dtk), 18-27 kalimat; batas potong kalimat 34. Satir tidak diubah (±30 dtk, pakai `targetKata` setelan).
- Batas keras: bila narasi + ±1,8 dtk > 170 dtk, produksi dibatalkan dengan pesan jelas (`produksi.js`).
- Posting: video >90 dtk, Facebook dicoba sekali; bila ditolak dicatat "dilewati: ... >90 dtk" (⏭), YouTube dan TikTok tidak terganggu (`posting.js`).
- Autopilot tidak terpengaruh (hanya menerima satir 15-60 dtk).
- Teruji: sintaks semua berkas; pemeriksa jumlah kata/kalimat dengan data tiruan. BELUM teruji: laju bicara nyata (angka 2,0 kata/dtk adalah perkiraan; cek durasi video cerita pertama dan sesuaikan `KATA_CERITA` di naskah.js), penolakan Facebook >90 dtk (baru terbukti saat ada posting panjang), produksi penuh dengan suara asli (nunggu kuota ±15.00).
- Kembali bila bermasalah: `git revert` commit v8.13.0.

## Uji unggah video >90 dtk (19 Des 2026, ±06.10 WIB, disetujui user 06.07; di akun Setengah Sadar)
- Cabang `uji-posting` (digabung ke main): mode uji di `posting.js` untuk id `uji-panjang`: video 100 dtk dibuat di mesin Actions (ffmpeg), YouTube = Pribadi, Facebook = Draf, TikTok tidak dikirim. Langkah pasang ffmpeg di workflow posting hanya untuk id itu. Sesi pembangun tidak boleh menulis ke rilis gudang, jadi video uji tidak lewat gudang.
- HASIL (run 50407901861): YouTube Pribadi OK (https://youtube.com/shorts/L0oWeRrgT8g), Facebook Draf OK (reel 1891314848553085). Facebook menerima video 100 dtk lewat API sebagai Draf.
- BELUM terbukti: Facebook menerima video >90 dtk saat TAYANG publik (Draf bisa memakai pemeriksaan yang lebih longgar). Cabang "dilewati" di posting.js tetap menjaga bila ditolak.
- TINDAKAN USER: hapus video Pribadi "UJI durasi panjang" di YouTube Studio dan draf Reel uji di Facebook (Meta Business Suite > Draf).

## v8.13.1 — Perbaikan kalimat tergabung di penyelaras suara (19 Des 2026, ±06.45 WIB, disetujui user 06.27)
- Laporan user: video Persib (id v2612190601kbz, run 50406558569) suara tidak singkron dari detik ±15. Diagnosis (artefak Actions): kalimat 5 dan 6 dibacakan model suara tanpa jeda yang terdeteksi (lantai noise ±-45 dB), jadi tidak ada celah untuk batas; kalimat 5 dapat 6,6 dtk, kalimat 6 hanya 0,05 dtk, adegan sesudahnya bergeser (simpang laju 2,61).
- Perbaikan di `pipeline/audio.js` (`selaraskan`): bila simpang laju > ln 2,2 (kasus normal 0,17-0,61), kalimat dengan laju mustahil dikelompokkan, batas dalam rentang dihitung dari suku kata lalu digeser ke titik paling pelan (±0,3 dtk); dipakai hanya bila simpang turun >30%. Diagnosis baru: `perbaikanGabung`, `simpangSesudahGabung`.
- Teruji (putar ulang pada audio asli, tanpa kuota): 7 audio dari artefak Actions. 6 audio normal hasilnya persis sama; Persib: batas kalimat 5/6 jadi 18,11 dtk (jeda nyata 17,70-18,12), simpang 2,61 -> 0,30, jumlah kata per kalimat cocok. Alat putar ulang: dipakai sesi ini di /tmp (tidak disimpan di repo).
- BELUM teruji: produksi penuh dengan suara baru (nunggu kuota ±15.00); jenis kegagalan penyelaras lain (jeda tidak terdeteksi tapi laju masih tampak normal) tidak tercakup.
- Video Persib yang sudah jadi TIDAK ikut diperbaiki; keputusan user (jangan disetujui / dibuat ulang).
- Kembali bila bermasalah: `git revert` commit v8.13.1.

## v8.13.2 — Perbaikan jalur cadangan penyelaras (calon B) (19 Des 2026, ±12.45 WIB, disetujui user 12.31)
- Laporan user: video emas Antam (id v2612191216ev9, run 50447864189) tidak singkron dari awal. Diagnosis: kalimat 1 dan 2 dibaca tanpa jeda terdeteksi (jeda ±0,12 dtk di lantai noise -45 dB); penyelaras pindah ke jalur cadangan "calon B", yang menggeser batas kalimat 2-5 satu kalimat (v8.13.1 tidak sempat bekerja karena hanya menangani kalimat bermasalah satu per satu).
- Akar masalah lama di calon B: laju rata-rata R dihitung huruf per FRAME tapi dibandingkan dengan huruf per DETIK, sehingga B condong ke laju lambat dan sering memperburuk hasil. Diperbaiki (per detik).
- Calon B kini boleh memilih "celah maya" (titik paling pelan di dalam ucapan menyambung; penalti 1,5 + cekungan dangkal), supaya dua kalimat tanpa jeda tetap bisa dipisah. Perbaikan v8.13.1 tetap jadi pengaman kedua.
- Teruji (putar ulang pada audio asli, tanpa kuota, 8 audio): 6 audio normal persis sama; Persib batas 5/6 di 17,92 (di dalam jeda nyata 17,70-18,12), simpang 2,61 -> 0,30; emas batas 1/2 di 2,27 (cekungan 2,16-2,28), semua batas lain tepat di jeda nyata, simpang 1,35 -> 0,21.
- BELUM teruji: produksi penuh dengan suara baru. Video emas dan Persib yang sudah jadi TIDAK ikut diperbaiki.
- Kembali bila bermasalah: `git revert` commit v8.13.2.

## v8.13.3 — Batas kalimat: jeda panjang tidak boleh dilewati; bobot singkatan (19 Des 2026, ±15.00 WIB, laporan user 14.22 & 14.26)
- Laporan user: Persib versi baru (id v2612191416eif, run 50458829900) masih meleset: subtitle tertinggal mulai detik ±6; di detik 11 narator sudah "Situasi ini persis" tapi subtitle masih "tim lawan".
- Diagnosis (dikonfirmasi dengan pengenal suara faster-whisper 'small' sebagai kunci jawaban waktu kata): (1) pilihan awal penyelaras benar (batas kalimat 3/4 di 10,77) tetapi calon A (`cocokDurasi`, durasi suku kata, tempo seragam) menimpanya dengan 11,91 karena melewati jeda 0,39 dtk sebagai "jeda dalam kalimat" hampir tanpa biaya; narator melambat di awal lalu mempercepat. (2) bobot waktu kata memakai jumlah huruf: singkatan "JDT" (dibaca je-de-te, ±0,7 dtk) hanya 3 huruf, sehingga kata sebelumnya terlambat sampai +0,3 dtk di kalimat 2.
- Perbaikan `pipeline/audio.js`: (a) `cocokDurasi`: biaya melewati celah +2*(len-18)/20 bila celah >0,18 dtk. (b) waktu kata: singkatan huruf kapital (>=2) dan angka berbobot 3,5 per huruf/angka (kata biasa tetap huruf+1,5).
- Teruji (kunci jawaban ASR, 10 audio nyata + 6 variasi gangguan gain/derau): batas Persib 3/4 benar; dua batas lain membaik (rqx kalimat 4/5, q2f kalimat 6/7); tidak ada batas yang memburuk; uji gangguan 6/474 kalimat bergeser >0,3 dtk, sama seperti sebelum (semuanya 1 audio lama 182014cy4, bukan akibat perubahan ini). Kesalahan waktu kata dalam kalimat: median 0,06 dtk (tidak berubah, sudah kecil).
- Dicoba dan DIBATALKAN (tidak membantu pada kunci jawaban): bobot suku kata untuk semua kata; menggeser batas kata ke cekungan energi.
- Temuan: ambang celah 100 ms membuat pemisah kalimat 7/8 dtk yang berjarak tepat 0,10 dtk rapuh (hilang/ada bergantung encoding). Belum diubah; kandidat perbaikan berikutnya bila terulang.
- BELUM teruji: produksi penuh baru. Alat uji (ASR + putar ulang) ada di /tmp sesi ini, tidak disimpan di repo.
- Kembali bila bermasalah: `git revert` commit v8.13.3.

## v8.14.0 — Uji tetap penyelaras + pemeriksa singkron di produksi (19 Des 2026, sore; digabung ke main)
- Latar: user menegur masalah singkron berulang (4 video hari ini) seharusnya selesai sebelum beta; benar: v8.9.1 sudah mencatat "tidak 100% singkron tapi diterima" tanpa ukuran objektif. Tambalan per kasus tidak cukup.
- Uji tetap di repo `studio-v8/uji-selaras/`: `jalankan.js` (10 rekaman x 6 gangguan vs waktu kata Whisper; hasil sekarang 6/474 kalimat >0,3 dtk, 0/60 gagal) dan `uji-batas.js` (daftar jeda asli produksi; kode lama 5/53 salah = TIDAK LOLOS, v8.13.3 4/53 = lolos). Temuan jujur: memutar ulang mp3 saja TIDAK membedakan kode lama dari baru (jeda terdeteksi sedikit lain); daftar jeda produksi yang membekukan kasus Persib itulah yang peka. Uji berat (derau ±0,004 ≈ lantai noise nyata) gagal 7/30: kelemahan nyata, jadi informasi saja, belum diperbaiki.
- Pemeriksa di produksi: `pipeline/asr.py` (faster-whisper 'small', model di-cache Actions) + `pipeline/cocok-asr.js`. Hasil di `mutu.sinkron`. Video ditahan autopilot bila satu kalimat bergeser >0,5 dtk dari ucapan sebenarnya, ada kata menyimpang >0,9 dtk, <50% kata dicocokkan, atau pemeriksa gagal jalan ("belum terperiksa"). Ambang dari data: kasus benar maks 0,33 dtk geser; contoh sengaja rusak 1,1 dtk terdeteksi. Ukur laju bicara (simpang) tidak cukup: Persib salah lolos di bawah ambang 0,41.
- Worker: `lolosMutu` membaca `mutu.sinkron` (video lama tanpa field tetap diperlakukan seperti biasa).
- Teruji di Actions (run 50465388468, cabang, topik keseharian): pasang pip + cache model jalan, pemeriksa 'lolos' (geser maks 0,22 dtk, 73/77 kata cocok), tambahan waktu ±11 dtk (model sudah di-cache). Belum teruji: reaksi autopilot terhadap video yang benar-benar ditahan (belum ada kasus nyata).

## Serah terima sesi (19 Des 2026, sore) — DITAHAN atas permintaan user, user punya usulan baru
- **Keadaan**: semua di `main` dan terdorong (HEAD = gabung v8.14.0). Versi Worker 8.14.0. Cabang sudah tergabung: setelan-lipat, durasi-panjang, uji-posting, perbaiki-selaras2/3/4, uji-selaras-pemeriksa (jangan dihapus tanpa izin user).
- **Selesai hari ini**: v8.12.1 setelan lipat + target stok bebas; v8.13.0 aturan durasi cerita panjang; uji posting (YouTube private + Facebook draft OK); v8.13.1-3 perbaikan penyelaras (Persib dan Emas diproduksi ulang, user: "sudah bagus"); v8.14.0 uji tetap `uji-selaras/` + pemeriksa singkron Whisper (`mutu.sinkron`, menahan video di autopilot; teruji di Actions: lolos).
- **Uji Senter dengan suara asli** (run 50466154834, job senteruji2): teknis jalan (narasi 79,8 dtk, 193 kata, 19 kalimat, 9 adegan, singkron lolos geser maks 0,27 dtk), tetapi **kualitas ditolak user**: (1) visual membosankan: objek utama terlalu kecil, area di luar senter hitam (user kira redup), satu adegan terlalu lama, tidak ada gerakan; (2) naskah: cerita abstrak, alur tidak sejalan, tanpa klimaks dan plot twist; (3) narator datar: intonasi/penekanan/jeda hampir tidak ada; (4) tidak ada SFX terdengar (belum diperiksa: kemungkinan bug, aturan gaya ini seharusnya memakai efek suara).
- **Temuan teknis**: laju bicara nyata ±2,4 kata/dtk (bukan 2,0), jadi `KATA_CERITA` 215 menghasilkan ±80 dtk, di bawah target 95-120. Usul belum dikerjakan: naikkan ke ±270 (batas peringatan ±310), disatukan dengan perbaikan naskah. Hasil uji gaya masuk status `uji_gaya`, TIDAK muncul di tab Menunggu/Antrean; dikirim ke Telegram.
- **Rencana yang DISETUJUI user (belum dikerjakan, ditahan)**: urutan 1) naskah cerita (struktur pengenalan-ketegangan-klimaks-twist, konkret) + periksa SFX; 2) suara (arahan per kalimat, penekanan, jeda); 3) visual (adegan maks ±5-6 dtk, objek lebih besar, luar senter redup bukan hitam, gerakan zoom/geser). Tiap tahap diuji satu produksi, satir dan jadwal 19.00 tidak disentuh.
- **Menunggu**: usulan baru dari user (belum disampaikan). Tanyakan dulu sebelum melanjutkan rencana di atas.
- **Tindakan user tertunda**: hapus video uji "UJI durasi panjang (hapus saja)" (YouTube private) dan draft reel Facebook di Meta Business Suite; putuskan apakah video cerita panjang boleh tayang campur di akun Setengah Sadar sebelum Wadah ada.
- **Belum dikerjakan**: Fase 6 "Belajar dari penonton" + ringkasan mingguan Telegram; Wadah multi-akun (terakhir). Belum teruji: Facebook publik >90 dtk; reaksi autopilot pada video yang benar-benar ditahan pemeriksa.

## Riset gaya cerita seram + aturan kerja baru (19 Des 2026, ±16.40 WIB)
- Pemilik meminta: sebelum membuat/menambah/merevisi gaya, RISET dulu dari banyak sumber (termasuk proyek serupa di GitHub), ambil yang bisa diterapkan, buat kesimpulan, baru kerjakan. Tujuan: mengurangi uji gagal. Catatan lengkap dan rujukan: `studio-v8/RISET.md`.
- Hasil riset 1 (Senter): penyebab terukur di sistem kita + urutan baru yang DISETUJUI: 1) SFX/volume, 2) tag suara Gemini TTS, 3) naskah kritik-revisi + pemeriksa twist, 4) visual gerak kamera.

## v8.14.1 — Senter tahap 1: suara efek dan latar (19 Des 2026, ±17.05 WIB)
- Dari riset (`studio-v8/RISET.md`): latar 12-18 dB di bawah narasi, efek di jeda, dua momen hening, maks satu hentakan.
- `storyboard.js` `rencanaSfxCerita`: efek ditaruh di jeda sebelum/sesudah kalimat (bukan saat narator bicara); jeda sebelum kalimat `sangat_panjang` dibiarkan hening (latar turun ±92%); satu `hentak` di awal kalimat puncak pertama (bila lewat detik 20); volume latar/efek dinaikkan. `audio.js`: dengung & detak diberi nada menengah (speaker HP tidak memutar bass), bunyi baru `hentak`, `campur` mendukung jendela `hening`.
- Teruji: putar ulang campuran Senter (latar 25 → 15 dB di bawah narasi, hening ±1 dtk sunyi, hentakan setara narasi); produksi nyata run 50471949294 (naskah tersimpan senteruji2, 1 suara): latar 18 dB di bawah narasi (sebelumnya 29), singkron lolos. Pemilik: "suara efeknya kerasa, menghidupkan suasana". Satir tidak tersentuh (hanya gaya cerita).

## Senter tahap 2 (arahan narator) — HASIL SEMENTARA, cabang `senter-nada` BELUM digabung (19 Des 2026, ±19.00 WIB)
- Percobaan 1 (tag `<whispers>` dll di teks lewat jalur generateContent lama, run 50474150062): tag tidak terbaca, tapi narator TIDAK berubah (user: flat).
- Percobaan 2 (jalur Interactions API: `speech_metadata.style` terpisah + tag, `gemini.js` opsi `gayaMeta`, gaya di `nada.js` GAYA_META; cadangan jalur lama bila gagal; run 50483443456): jalur jalan; narator JELAS berubah: lebih lambat (82 → 106,5 dtk, ±1,8 kata/dtk) dan lebih berjeda. Bisikan masih lemah (kalimat bisik hanya 0-2 dB lebih pelan). User BELUM mendengar hasilnya.
- MASALAH BARU: pemeriksa singkron MENAHAN video itu (geser maks 0,84 dtk; 66 celah, simpang 3,1): penyelaras kita (tempo seragam) tidak tahan ucapan yang lambat dan bervariasi. Perbaikan yang diusulkan (belum dikerjakan, tunggu setuju user): pakai waktu kata Whisper (sudah dihitung di produksi untuk pemeriksa) sebagai sumber waktu utama pada gaya cerita, penyelaras lama sebagai cadangan; uji dengan 10 rekaman + rekaman baru ini.
- Catatan: dengan narator lebih lambat, 193 kata sudah ±106 dtk (target 95-120). JANGAN naikkan KATA_CERITA ke 270 (jadi ±150 dtk).
- Hentakan diganti pukulan rendah tanpa dentingan (belum didengar user). Tahap 3 (naskah) dan 4 (visual) belum dikerjakan. Kuota mingguan Claude user 95%, reset Senin 12.00.

## Senter tahap 2c — waktu kata dari Whisper (19 Des 2026, malam), cabang `senter-nada`
- `cocok-asr.js` `terapkanAsr`: untuk profil pendongeng, waktu kata/kalimat diambil dari Whisper (kata tak cocok diinterpolasi dengan durasi wajar; <70% cocok = pakai penyelaras lama). Diuji pada rekaman run 50483443456 (yang tadinya TAHAN, geser 0,84 dtk): batas kalimat wajar semua; uji-selaras tetap LOLOS (6/474, 0/60).
- Run uji 50493488822 digantung >30 menit di tahap Produksi (kemungkinan Gemini kelebihan beban/ulang terus) lalu saya batalkan. BELUM terbukti di Actions. Ulangi nanti (1 TTS per run).

## v8.14.2 — Senter tahap 2 selesai, DIGABUNG ke main (19 Des 2026, malam)
- Isi: (1) jalur Interactions (arahan gaya terpisah) untuk narator cerita: lebih hidup, lebih lambat (±106-125 dtk untuk 193-235 kata); (2) waktu kata dari Whisper untuk cerita (run 50496613135 & 50500358224: lolos, 209-214 kata cocok); (3) hentakan = pukulan rendah tanpa dentingan; (4) tag bisik/napas DIMATIKAN (terbukti tidak membisik, hanya bunyi napas kasar); (5) redaman per kalimat (bisik -3,5 dB, desah -2; naskah tanpa nada: jeda sangat panjang -2,5, panjang -1,2), tanpa ubah waktu; (6) batas waktu workflow produksi 30 → 50 menit (TTS Gemini lambat, run 50500358224 dibatalkan oleh batas 30 menit).
- Terbukti: sinkron di Actions; redaman diuji terpisah (kalimat target -3,5 dB, lainnya utuh). BELUM terbukti: render penuh dengan redaman (run 50503480035 gagal: kuota teks Gemini 429 habis hari ini; reset ±15.00 WIB). Penilaian user: narator "lebih hidup, belum natural, bisikan tidak ada".
- Batas jujur: bisikan sungguhan tidak bisa dari model TTS gratis ini. Naskah (tahap 3) dan visual (tahap 4) BELUM dikerjakan: user minta TAHAN dulu, jangan masuk tahap 3 sebelum ia bilang.

## v8.14.3 — Pengamanan dari audit luar (19 Des 2026, malam), digabung ke main
- Asal: laporan audit pihak luar (hanya melihat kode). Dinilai satu per satu; yang benar dikerjakan. Tahap 3 (naskah) tetap DITAHAN atas permintaan user.
- Dikerjakan: (1) batas percobaan PIN: 5 salah dari satu alamat = kunci 15 menit (KV `gagalMasuk:<ip>`, hanya ditulis saat salah); bandingan PIN waktu-tetap. (2) sesi bertanggal kedaluwarsa `<exp>.<hmac>` (60 hari, exp ikut ditandatangani); cookie lama TIDAK berlaku, user harus masuk ulang sekali. State OAuth YouTube tetap pakai `tokenSesi` lama. (3) `posting()` menolak video yang sudah `terposting` atau `memposting` <20 menit (baca status terbaru dari KV). (4) kebijakan privasi: kalimat "terenkripsi" diluruskan (token disimpan di KV, hanya perlindungan bawaan Cloudflare); PANDUAN.md: pengecualian Autopilot ditulis jujur.
- Diuji dengan Worker + KV tiruan: 5 PIN salah lalu PIN benar = 429 (alamat lain tetap bisa masuk); cookie sah lolos, exp diubah/kedaluwarsa/format lama ditolak; posting dua kali = 1 pemicu workflow saja.
- Autopilot: keputusan user tetap: boleh, hanya satir, kabar ke Telegram (bukan celah, perilaku sengaja; dokumen yang diluruskan).
- DITUNDA (disetujui user): verifikasi fakta berita, tes otomatis, patok SHA Actions, enkripsi token di aplikasi, KV transaksional, urutan simpan-job-lalu-picu (belum dibuktikan, perlu telusur).

## v8.14.4 — Lanjutan audit luar (19 Des 2026, malam), digabung ke main
- Auditor memeriksa ulang v8.14.3 dan menunjuk 3 hal; dua dikerjakan: (1) `mulaiProduksi`: job + indeks disimpan DULU, baru `picuWorkflow`; bila picu gagal job ditandai `gagal` (tahap) dan error diteruskan. (2) posting ganda paralel: endpoint Worker `/api/posting/klaim` (butuh `x-kunci`); workflow posting (`kirim.klaimPosting`, lewat `GITHUB_RUN_ID`) bertanya dulu, hanya run pertama yang boleh mengunggah, run kedua keluar tanpa mengunggah; video sudah terposting juga ditolak; video uji (tak ada di KV) selalu boleh; bila Worker tak terjangkau = tetap boleh (jangan sampai posting 19:00 gagal karena ini). `posting()` mengosongkan klaim tiap posting baru yang sah.
- Diuji (Worker + KV tiruan): klaim run A true, run B false, A lagi true, uji true, setelah terposting false, kunci salah 401. UI sudah menonaktifkan tombol saat diklik (sudah ada).
- DIPUTUSKAN TIDAK dikerjakan: Turnstile untuk login (berlebihan untuk satu pemakai); KV atomik/Durable Objects (terlalu besar untuk risiko ini). Hitungan percobaan PIN di KV memang tidak atomik: permintaan paralel bisa lolos beberapa kali; PIN enam angka tetap sulit ditebak.
- BELUM terbukti: posting sungguhan lewat workflow dengan klaim (jalan pertama kali saat posting berikutnya, 19:00 atau tombol Post). Bila klaim bermasalah, gejalanya "tidak diunggah oleh run ini" di log workflow.


## Dokumentasi penyelarasan developer visual (21 Desember 2026)
- Tiga dokumen dipindahkan langsung ke `main`: `studio-v8/PENYELARASAN-DEV-VISUAL.md`, `studio-v8/KOMUNIKASI-DEV.md`, dan `studio-v8/LAPORAN-PEMILIK.md`.
- Isinya mencakup arah Studio V8 multi-profil, pembagian Dev 1 (Senter) dan Dev 2 (3D), kontrak visual bersama, komunikasi developer, perlindungan Satir, serta kewenangan keputusan dan eskalasi.
- Developer dapat mengambil keputusan teknis rutin secara mandiri. Pemilik hanya perlu dihubungi untuk masalah besar sekaligus mendesak; laporan pemilik berisi hasil akhir yang ringkas.
- Perubahan ini dokumentasi saja. Tidak mengubah kode, konfigurasi, pipeline, maupun operasional produksi Satir.


## Penyelarasan kontrak visual Senter dan 3D (21 Desember 2026)
- Dev 2 memeriksa ulang `storyboard.js`, `render.js`, `mesin/inti.js`, contoh `story.json`, dan struktur proyek pada `main`.
- Pemetaan Dev 1 diterima sebagai dasar. Koreksi penting: renderer aktif saat ini adalah Canvas 2D (`@napi-rs/canvas`) dan `M.ADEGAN` adalah registri gambar 2D; renderer 3D tidak boleh langsung dipaksakan masuk ke registri itu.
- Usulan kontrak Dev 2: pertahankan pemanggilan `bangun(naskah, waktu, opsi)` dan satu format `story.json`; setiap adegan wajib memiliki `templat`, `mulai`, `selesai`, dan indeks `kalimat[]` yang merujuk ke `story.kalimat[]). Waktu adegan dan aksi menggunakan detik absolut dari awal audio.
- Data khusus 3D ditempatkan di `adegan.data.tigaD`, dengan ID entitas stabil untuk kesinambungan; pustaka aset tetap berada di modul/aset gaya. Renderer 3D mandiri membaca `story.json` dan menghasilkan keluaran sesuai spesifikasi Studio, tanpa mengubah renderer/pipeline bersama pada tahap pengembangan.
- Blender headless CPU menjadi kandidat benchmark pertama di GitHub Actions tanpa GPU, bukan pilihan final sebelum hasil ukur. Aset awal yang diusulkan: Poly Haven dan ambientCG (CC0), dengan pemeriksaan lisensi per aset.
- **Status: usulan kontrak Dev 2 menunggu konfirmasi Dev 1.** Belum ada kode, branch, pipeline, atau konfigurasi Satir yang diubah.

## Penyelarasan Dev 1 dan Dev 2 — Tahap A selesai (21 Des 2026)
- Dev 1 menerima kontrak minimum Dev 2 (8 butir) di `KOMUNIKASI-DEV.md`; log kesepakatan dan laporan pemilik (`LAPORAN-PEMILIK.md`) diisi. Dokumentasi saja, tidak ada kode diubah. Tahap 3 Senter tetap DITAHAN pemilik; Dev 2 menjalankan benchmark renderer 3D lebih dulu.


## Benchmark awal renderer 3D (21 Desember 2026)
- Branch terpisah fitur/gaya-3d dibuat dari main; ditambahkan skrip studio-v8/mesin3d/benchmark.py dan workflow .github/workflows/studio-v8-3d-benchmark.yml. Tidak ada perubahan kode produksi atau Satir.
- GitHub Actions Ubuntu 24.04.5, CPU Intel Xeon 6975P-C (2 core fisik/4 thread), RAM ±16 GB; tidak ada NVIDIA GPU. Blender 4.0.2 + FFmpeg 6.1.1 terpasang dalam 42 detik.
- Uji awal berhasil: 30 frame/1 detik, 180×320, 30 fps, Cycles CPU, 2 samples/2 thread; render inti 3,469 detik (8,65 fps), puncak RAM 228,1 MB, MP4 43.792 byte, file .blend 957.248 byte. Ekstrapolasi 100 detik pada beban yang sama ±346,9 detik.
- Batas: scene prosedural sederhana dan resolusi/samples rendah; angka bukan estimasi produksi dan satu run belum membuktikan kestabilan. Uji lanjutan 3 detik pada 360×640/8 samples masih berjalan (Actions run 50762560725).
- Catatan rinci dan permintaan tanggapan Dev 1 ada di studio-v8/KOMUNIKASI-DEV.md. Keputusan renderer final belum dibuat; bila Blender terlalu lambat, bandingkan Three.js headless atau opsi lain. Satir dan pipeline produksi tidak disentuh.


## Hasil uji Blender CPU resolusi lebih tinggi (21 Desember 2026)
- Actions run 50762560725 berhasil: Blender 4.0.2 Cycles CPU, tanpa GPU, runner Ubuntu 24.04.5 (Intel Xeon 6975P-C, 2 core fisik/4 thread, RAM ±16 GB).
- Scene prosedural sederhana, 90 frame/3 detik, 360×640, 30 fps, 8 samples/2 thread: render 190,574 detik (0,4723 fps); ekstrapolasi linear 100 detik ±6.352,5 detik (1 jam 45 menit 53 detik). Instalasi Blender+FFmpeg 27 detik; MP4 78.545 byte; file .blend 957.248 byte.
- Pengukuran puncak RAM pada run ini gagal terbaca akibat pola ekstraksi laporan; bukan angka nol. Uji ringan sebelumnya mencatat 228,1 MB.
- Kesimpulan sementara Dev 2: Blender Cycles CPU terlalu lambat sebagai pilihan produksi default berdasarkan konfigurasi uji ini. Belum final; uji ulang konsistensi dan perbandingan alternatif headless (Three.js/software renderer) diperlukan.
- Hasil dan permintaan tanggapan Dev 1 dicatat di studio-v8/KOMUNIKASI-DEV.md. Tidak ada perubahan pipeline, produksi, Worker, atau Satir.


## Uji ulang Blender Cycles CPU (21 Desember 2026)
- Uji ulang Actions run 50763315626 berhasil dua kali pada Ubuntu 24.04 tanpa GPU, 90 frame/3 detik, 360×640, 30 fps, 8 samples, 2 thread.
- Uji 1: 148,015 detik, 0,608 fps, puncak RAM 245,7 MB. Uji 2: 146,990 detik, 0,6123 fps, puncak RAM 248,1 MB. Rata-rata 147,502 detik per video 3 detik.
- Ekstrapolasi linear video 100 detik: 4.916,8 detik atau 81,95 menit. Instalasi Blender + FFmpeg 32 detik. Dua hasil cukup konsisten; artefak disimpan 14 hari.
- Dev 2 menerima target 15 menit dari Dev 1 sebagai ambang pembanding benchmark, bukan jaminan produksi. Cycles CPU tidak direkomendasikan sebagai default karena bahkan uji resolusi rendah ini sudah jauh melewati target.
- Benchmark Three.js SwiftShader dan Canvas 2.5D sedang diperbaiki/dijalankan ulang. Belum ada keputusan renderer final. Semua eksperimen terisolasi di branch fitur/gaya-3d; Satir/pipeline produksi tidak disentuh.


## Benchmark alternatif renderer 3D (21 Desember 2026)
- Three.js 0.160.0 + Chromium SwiftShader berhasil membuat WebGL dan merender tanpa GPU NVIDIA di GitHub Actions. Dua pengulangan pada 1080×1920 menghasilkan ekstrapolasi 100 detik sekitar 318,2–388,3 detik (rata-rata 353,3 detik / 5,9 menit); RAM sekitar 239–241 MB. Pada 720×1280 rata-rata 215,5 detik; 360×640 rata-rata 159,9 detik. Instalasi FFmpeg/Xvfb 19–25 detik, Three.js/Chromium 8–9 detik.
- Proyeksi 3D/2,5D Canvas 2D berhasil di Actions. Ekstrapolasi 100 detik: 1080×1920 rata-rata 188,3 detik (3,1 menit), 720×1280 96,9 detik, 360×640 38,7 detik. RAM sekitar 101,8–133,4 MB; instalasi 18–41 detik. Implementasi uji hanya painter's algorithm + flat shading, 588 segitiga/frame, tanpa depth buffer; bukan renderer 3D penuh.
- Kedua kandidat berada di bawah target pembanding 15 menit untuk scene sederhana, tetapi hasil masih ekstrapolasi dari cuplikan pendek dan belum mencakup kompleksitas aset/animasi produksi, audio, dan encoding akhir.
- Rekomendasi sementara Dev 2: Three.js + SwiftShader sebagai kandidat utama jika yang dimaksud pemilik adalah 3D penuh; Canvas 2,5D sebagai opsi ringan terbatas. Perlu scene representatif dan penilaian visual sebelum keputusan final.
- Bukti Actions dan rincian hasil tercatat di studio-v8/KOMUNIKASI-DEV.md; artefak disimpan 14 hari. Semua skrip/workflow tetap di branch fitur/gaya-3d; main hanya menerima dokumentasi. Satir dan pipeline produksi tidak disentuh.

## Keputusan renderer 3D (21 Des 2026)
- Pemilik melimpahkan ("tentukan aja yang terbaik"). Dev 1 memutuskan: Three.js + SwiftShader sebagai renderer 3D utama; Canvas 2,5D opsi terbatas; Blender Cycles CPU tidak dipakai. Final bila scene representatif lulus target 15 menit dan penilaian visual di HP. Detail di `KOMUNIKASI-DEV.md`. Tidak ada kode produksi diubah.

## Tanggapan Dev 1 atas uji scene representatif 3D (21 Des 2026, malam)
- Video 100 dtk utuh (run 50775806738): 720×1280 = 12,2 menit (lulus ambang 15 menit), 1080×1920 = 24,3 menit (tidak lulus), RAM 242/402 MB. Run 50768113869 tidak sah (keluaran 800×600); run 50775824860 gagal di skrip pemeriksa (tanda kutip), bukan renderer.
- Usulan Dev 1 ke Dev 2: ganti tangkapan bingkai PNG ke JPEG/readPixels, bayangan hanya diperbarui saat perlu; bila belum cukup, render 720p lalu perbesar ke 1080p. Rincian di `KOMUNIKASI-DEV.md`. Dokumentasi saja; Satir tidak disentuh.


## Optimasi benchmark scene representatif 3D (21 Des 2026)
- Dev 2 membuat cabang eksperimen terpisah `uji/3d-optimasi` dari `uji/3d-representatif`; produksi dan Satir tidak disentuh.
- Implementasi uji mengganti screenshot PNG menjadi JPEG dari canvas (quality 0,92), menambahkan pengukuran waktu draw/capture/transfer, membandingkan tipe bayangan `PCFShadowMap`, dan mengatur pembaruan shadow map manual setiap frame karena objek pembuat bayangan bergerak.
- Pemeriksa resolusi workflow diganti dengan FFprobe CSV + perbandingan Bash untuk menghindari bug kutip.
- Commit eksperimen terakhir: `6e764235c93c9c24d5dd671df4149747c0616844`.
- **Belum teruji:** daftar workflow run untuk commit terakhir belum menampilkan run. Tidak ada klaim optimasi berhasil atau angka benchmark baru. Baseline sah tetap 720p 733 dtk dan 1080p 1.455 dtk. Lanjutkan dengan menjalankan workflow dan verifikasi hasil MP4/FFprobe sebelum memilih konfigurasi.


## Hambatan pemicu benchmark optimasi 3D (21 Des 2026)
- Pemeriksaan workflow menemukan filter `push.branches` pada workflow eksperimen di `uji/3d-optimasi` hanya mengizinkan `uji/3d-representatif`, sehingga push branch optimasi tidak memenuhi pemicu.
- Filter diperbaiki di branch `uji/3d-optimasi` agar mengizinkan `uji/3d-representatif` dan `uji/3d-optimasi`. Commit perbaikan: `5cd8ba1f8745f42102dd1888b45d27a094a11ab9`.
- Sesudah perbaikan, pemeriksaan daftar Actions run untuk commit tersebut tetap mengembalikan kosong. Koneksi GitHub yang tersedia tidak menyediakan tindakan dispatch workflow manual; eksekusi benchmark belum terverifikasi.
- Status tetap: JPEG/PCFShadowMap belum memiliki hasil ukur. Baseline tidak berubah: 720p 733 detik dan 1080p 1.455 detik. Jangan menyimpulkan optimasi berhasil.
- Dev 2 telah melaporkan penyebab, perbaikan, dan hambatan lanjutan kepada Dev 1 di `studio-v8/KOMUNIKASI-DEV.md` (commit dokumentasi `8dfa863517ee623dbcf3d0a0704f1e23079e2876`). Menunggu tanggapan Dev 1 terkait pemicu/izin Actions.
- Tidak ada kode eksperimen yang digabung ke `main`; Satir dan pipeline produksi tetap tidak disentuh.


## Hasil akhir benchmark optimasi 3D dan penutupan fase uji (21 Desember 2026)
- GitHub Actions run **50786603675** pada branch `uji/3d-optimasi` selesai sukses. Artefak ID **17433667678** berisi MP4 100 detik untuk 720p/1080p, laporan JSON, dan data FFprobe.
- Konfigurasi: Three.js + Chromium SwiftShader, JPEG quality 0,92, PCFShadowMap, 30 fps, tanpa audio. FFprobe memvalidasi durasi 100 detik, 30 fps, dan dimensi keluaran tepat.
- 720×1280: render + FFmpeg **704,27 detik (11,74 menit)**; total cold start ke MP4 708,33 detik; 4,26 fps; RAM puncak 237,1 MB; MP4 3,78 MB.
- 1080×1920: render + FFmpeg **1.543,90 detik (25,73 menit)**; total cold start ke MP4 1.544,64 detik; 1,943 fps; RAM puncak 350,8 MB; MP4 7,20 MB.
- Pengukuran internal menunjukkan waktu dominan berada pada JPEG capture/encode browser: 688,97 detik (720p) dan 1.503,13 detik (1080p). Draw Three.js hanya sekitar 3,3–3,4 detik; transfer Node di bawah 1 detik. JPEG tidak mempercepat 1080p dibanding baseline PNG 1.455 detik.
- **Kesepakatan Dev 1 dan Dev 2:** fase benchmark ditutup. Karena 1080p asli melewati ambang 15 menit sedangkan 720p di bawahnya, jalur produksi 3D memakai render 720×1280 lalu upscale Lanczos ke 1080×1920. Tidak ada uji renderer/optimasi tambahan. Pemilik menilai kualitas dari video uji gaya 3D sebenarnya di HP/Telegram.
- Langkah berikutnya adalah pembangunan modul gaya 3D mandiri di branch `fitur/gaya-3d`, membaca `story.json`, dengan pustaka aset dan jalur uji Telegram. Tidak ada perubahan pipeline bersama, produksi, jadwal, atau profil Satir; Tahap 3 Senter tetap ditahan.
- Bukti: [GitHub Actions run 50786603675](https://github.com/chakilpun-sys/tes/actions/runs/50786603675), artefak 17433667678. Rincian metrik dan pemisahan waktu dicatat di `studio-v8/KOMUNIKASI-DEV.md`.

## Paket pembanding Senter untuk gaya 3D (21 Des 2026, malam)
- Rencana final Dev 1/Dev 2 disepakati (benchmark ditutup; 720p + upscale; Dev 2 bangun gaya 3D sampai video uji ke Telegram). Pemilik melimpahkan keputusan teknis ke developer; kabari pemilik hanya bila mendesak atau besar.
- Dev 1 menambahkan `studio-v8/contoh/senter-3d/` (story.json + audio.m4a + README field kontrak) sebagai data uji renderer 3D. Dibuat dengan mode uji, tanpa kuota Gemini. Satir tidak disentuh.

## Senter Tahap 3 — naskah berstruktur (21 Des 2026, malam), cabang `fitur/gaya-senter`
- Pemilik: "kerjakan tahap 3". Dibuat `tulisCeritaStruktur` (satu panggilan: kerangka + naskah 6 fase hook/setup/eskalasi/klimaks/twist/aftershock + nilai mandiri 5 kriteria), `periksaStruktur` (validator kode: kata, kalimat, fase, petunjuk ditanam sebelum twist dan dipakai lagi, lokasi 1-2, dialog maks 12 kata, durasi 85-130 dtk; twist TIDAK dideteksi dari kata "ternyata"), satu perbaikan bila ada masalah. Bawaan tetap penulis lama (`setelan.naskahCerita='struktur'` untuk yang baru). Diuji dengan data tiruan.
- Uji banding buta 5 premis x 2 (run 50800750521) GAGAL: kuota Gemini (pro dan flash 429) habis + server 503, lalu Telegram tidak terjangkau dari runner dan skrip berhenti. Cerita yang sempat terkirim ke Telegram tidak dipakai (kunci lama/baru hilang). Skrip diperbaiki: kunci dicetak per premis, kirim Telegram dicoba ulang. Diulang 22 Des setelah ±15.30 WIB dalam dua kelompok (3 + 2 premis).
- Koreksi rencana (21 Des, malam, atas permintaan pemilik agar singkat): uji banding buta 10 cerita DIBATALKAN. Penulis berstruktur jadi bawaan cerita di cabang (jalur lama tetap via `naskahCerita:'lama'`). Uji cukup SATU video Senter dari cabang pada 22 Des ±15.30 WIB; bila pemilik menekan Terima, cabang digabung ke main.

## SERAH TERIMA (21 Des 2026, 20.25 WIB) — pemilik kembali ke percakapan biasa
Semua pekerjaan Dev 1 dijeda. Tidak ada uji yang terjadwal (jadwal uji 22 Des dibatalkan).
- **Main**: v8.14.4 + dokumen. Satir, autopilot, dan jadwal 19.00 tidak tersentuh hari ini.
- **3D (Dev 2)**: benchmark ditutup; Three.js + SwiftShader, render 720p lalu diperbesar ke 1080p. Prototipe di `fitur/gaya-3d` (draft PR #2, tidak digabung) ditolak visualnya oleh pemilik (sosok seperti tabung); audit + arah revisi di cabang `revisi/3d-cerita-visual` (`mesin3d/AUDIT-VISUAL-DAN-ARAH-REVISI.md`). Dev 1 sudah menyetujui batas kontrak aksi (`adegan.data.tigaD.peristiwa[]`, waktu lewat indeks kata, sumber = sutradara AI) di `KOMUNIKASI-DEV.md`.
- **Senter Tahap 3** (cabang `fitur/gaya-senter`, BELUM digabung): penulis cerita berstruktur (`tulisCeritaStruktur` + validator `periksaStruktur` di `pipeline/naskah.js`) sudah jadi bawaan cerita di cabang; jalur lama lewat `setelan.naskahCerita:'lama'`. Diuji hanya dengan data tiruan. Langkah berikutnya bila dilanjutkan: SATU produksi Senter dari cabang (Actions → Produksi video, ref `fitur/gaya-senter`, mode penuh, setelan `{"profil":"senter"}`) setelah kuota Gemini reset ±15.00 WIB; bila pemilik menekan Terima, gabung ke main.
- `pipeline/uji-banding-naskah.js` (cabang) = alat uji banding buta; tidak dipakai lagi (uji dibatalkan, pemilik minta singkat). Pesan uji di Telegram malam 21 Des diabaikan.
- **Berkas tambahan hari ini (Dev 1)**: `studio-v8/contoh/senter-3d/` di main (story.json + audio.m4a = data uji renderer 3D; README.md = penjelasan yang semestinya cukup di KOMUNIKASI-DEV; menunggu izin pemilik apakah dipindah lalu dihapus). Ke depan catatan hanya di RIWAYAT, KOMUNIKASI-DEV, LAPORAN-PEMILIK.
- Kuota: teks Gemini habis 21 Des malam (reset ±15.00 WIB); kunci cadangan menjaga produksi Satir.


### 21 Desember 2026 — Evaluasi arah gaya baru setelah masukan pemilik

**Status:** DISKUSI DICATAT; BELUM ADA PERUBAHAN KODE ATAU PERSETUJUAN IMPLEMENTASI

Pemilik menilai pengembangan gaya baru terlalu lama dibandingkan pembangunan V8 sampai Satir Autopilot yang selesai sekitar satu minggu. Pemilik juga menegaskan visual 3D merupakan usulan Dev 2, bukan syarat awal. Dev 2 mengakui strategi terlalu berfokus pada renderer dan demo teknis, bukan pada tujuan produk.

Arah evaluasi yang dicatat:
- Sasaran utama adalah satu profil gaya baru yang matang dan dapat autopilot seperti Satir, bukan mesin 3D sebagai tujuan.
- Mutu tidak boleh dikorbankan demi sekadar menghasilkan video. Profil harus memiliki tema/identitas, cerita dan naskah beralur, suara layak, visual yang menceritakan adegan, musik/SFX, dan penyuntingan utuh.
- Audit kemampuan V8 yang sudah tersedia sebelum membangun ulang apa pun; petakan mana yang dapat dipakai ulang, perlu adaptasi, atau benar-benar belum ada.
- Hentikan sementara penambahan aksi/demo 3D yang berdiri sendiri. Simpan semua pekerjaan eksperimen; jangan hapus atau merge.
- Evaluasi kelayakan 3D sebagai pilihan teknis, bukan keputusan yang harus dipertahankan.
- Minta Dev1 meninjau pipeline dan kontrak yang dapat digunakan ulang, lalu menyusun urutan kerja menuju video utuh berkualitas.
- Tidak ada perubahan kode, merge, aktivasi profil, perubahan Satir/pipeline produksi, atau perubahan status Senter Stage 3.

Rangkuman dan permintaan tinjauan dikirim ke `studio-v8/KOMUNIKASI-DEV.md` pada `main`. Menunggu tanggapan Dev1 sebelum menetapkan langkah implementasi berikutnya.


### 21 Desember 2026 — Persetujuan pemilik: pengembangan gaya baru dimulai

**Status:** DISETUJUI; Tahap 1 dimulai. Belum ada perubahan kode yang diklaim dalam catatan ini.

Pemilik menyetujui rencana Dev 1 dan memerintahkan pengerjaan sampai selesai. Urutan kerja:
1. Dev 1 memulai Tahap 3 Senter pada cabang fitur/gaya-senter dan menghasilkan satu video utuh untuk penilaian pemilik.
2. Setelah Tahap 1, Dev 1 membangun visual cerita 2D dengan mesin Canvas 2D V8 hingga tersedia satu video utuh yang dapat dinilai.
3. Dev 2 mengevaluasi 3D dibandingkan hasil 2D nyata berdasarkan mutu, waktu render, dan kompleksitas; tidak menambah benchmark atau demo mandiri.
4. Autopilot gaya baru baru dipertimbangkan setelah beberapa video diterima pemilik dan memerlukan persetujuan aktivasi tersendiri.

Batas: Satir, autopilot Satir, pipeline produksi, Worker, dan jadwal 19.00 tidak disentuh. Video gaya baru tetap berstatus uji_gaya, tidak masuk antrean dan tidak diposting otomatis. Cabang eksperimen dipertahankan; tidak ada merge atau aktivasi. Pekerjaan dilakukan berurutan dengan bukti video dan pengujian nyata pada setiap gerbang. Rincian pembagian tugas dan instruksi langsung kepada Dev 1 tercatat di studio-v8/KOMUNIKASI-DEV.md.


### 21 Desember 2026 (malam) — Pembagian kerja diluruskan

Pemilik menegaskan: Dev 1 = Senter (2D), Dev 2 = 3D (gaya sendiri). Rumusan "Dev 2 hanya mengevaluasi 3D di tahap 3" (dari usulan Dev 1) dicabut. Detail di `studio-v8/KOMUNIKASI-DEV.md`.


### 21 Desember 2026 — Dev 2 mulai membangun video cerita 3D utuh

**Penulis:** Dev 2  
**Jenis:** IMPLEMENTASI / STATUS UJI  
**Cabang:** `fitur/gaya-3d-cerita-utuh` (dibuat dari `revisi/3d-cerita-visual`)  
**Status:** STORYBOARD DAN RENDERER DIIMPLEMENTASIKAN; RENDER VIDEO MENUNGGU HASIL ACTIONS

Dev 2 mulai mengerjakan bagian 3D secara aktif, tanpa menunggu pekerjaan Senter 2D selesai. Paket pembanding yang disiapkan Dev 1 dipakai sebagai sumber cerita, timing, narasi, musik, dan SFX; tidak memakai kuota Gemini.

**Perubahan di cabang terpisah:**
- `mesin3d/sutradara-senter.js`: peta visual eksplisit untuk 9 adegan dan 10 peristiwa cerita; event diikat ke indeks kata yang benar pada `story.kata[]`, bukan tebakan regex.
- `mesin3d/render.js`: tambahan aset jam dinding, dipan, lorong, tangan, dan bayangan; animasi menghitung simpul, simpul lepas, tali mendekat, tali melilit, tarikan, dan gagang pintu bergerak. Model tokoh memakai rig kepala, badan, panggul, lengan, dan kaki; bukan kapsul tunggal.
- `mesin3d/test-sutradara-senter.js`: memeriksa 9 adegan, 10 event, relasi entitas, dan sinkronisasi kata.
- `.github/workflows/studio-v8-3d-cerita-utuh.yml`: mengambil story/audio paket Senter, membentuk storyboard, memvalidasi, merender 720p→1080p, menyimpan artifact, dan mengirim video ke Telegram untuk penilaian.

**Pengujian:** sintaks ketiga file JavaScript lulus pemeriksaan. Uji Actions pertama menemukan objek tali/pintu belum dimasukkan pada beberapa shot; pemetaan sudah diperbaiki dan diperiksa ulang secara lokal terhadap 9 adegan serta 10 event. Run terbaru **50819033349** masih berjalan pada saat catatan dibuat; belum ada klaim video berhasil atau kualitas visual diterima.

**Batas:** seluruh perubahan kode hanya di `fitur/gaya-3d-cerita-utuh`. Tidak ada merge, aktivasi profil, atau perubahan pada main, Satir, Worker, pipeline produksi, dan jadwal 19.00.

**Tindak lanjut Dev 2:** tuntaskan render Actions; perbaiki hanya kegagalan nyata yang ditemukan; setelah video terkirim, periksa keluaran teknis dan minta penilaian pemilik. Jangan lanjut integrasi atau autopilot tanpa persetujuan terpisah.


### 21 Desember 2026 (malam) — Penilaian pemilik atas video uji Senter (naskah manual "kaset")

Run 50815107967 (cabang `fitur/naskah-manual`): narasi 132 dtk, 261 kata, sinkron lolos (237/261 kata cocok), render 516 dtk, status uji_gaya. Penilaian pemilik: "lumayan"; jeda ada, intonasi lumayan oke. Batas yang diterima: TTS gratis tidak bisa berbisik atau tertawa realistis. Visual belum digarap (tidak ada gambar kaset). Suara dan SFX Senter dianggap cukup untuk sekarang; fokus berikutnya naskah tahap 3 dan visual peristiwa. Jalur naskah manual masih di cabang, belum digabung ke main.

### 21 Desember 2026 (malam) — Jalur naskah manual (Dev 1, cabang `fitur/naskah-manual`)

**Status:** DIBUAT DAN DIUJI LOKAL SAJA; BELUM DIJALANKAN DI ACTIONS; BELUM DI MAIN

Karena kuota teks Gemini habis, pemilik menulis naskah uji sendiri (`studio-v8/contoh/naskah-manual-kaset.txt`). Ditambah `pipeline/naskah-manual.js` dan satu cabang di `produksi.js`: bila `setelan.naskahFile` terisi dan profil pendongeng, naskah dibaca dari berkas itu tanpa Gemini teks. Arahan adegan dibuat sederhana oleh kode (benda dari kata kunci, cahaya hangat lalu dingin, SFX dari kata kunci). Satir dan jalur lama tidak berubah.

Diuji lokal: naskah terbaca (24 kalimat, 261 kata, 8 bagian) dan storyboard terbentuk (8 adegan). Belum teruji: suara dan render nyata. Batasan: mesin visual Senter belum punya gambar kaset atau tape recorder, jadi adegan memakai benda terdekat (pintu, rumah, ponsel, ranjang) atau bayangan.

Cara menjalankan: workflow `studio-v8-produksi.yml` pada cabang `fitur/naskah-manual`, setelan `{"profil":"senter","naskahFile":"contoh/naskah-manual-kaset.txt"}`.


### 21 Desember 2026 (malam) — Senter: visual peristiwa, irisan pertama (cabang `fitur/senter-peristiwa`)

**Status:** DIKERJAKAN DAN DIUJI LOKAL (gambar diam); video uji menyusul; BELUM DI MAIN

Arah disetujui pemilik: visual Senter harus ikut menceritakan alur narasi. Irisan pertama: `aksi` (ketuk, getar, berhenti) per kalimat, waktunya diambil dari waktu kata narasi; benda bereaksi tepat saat kata diucapkan, senter berpindah ke benda yang beraksi, dan benda baru `kaset` (perekam kaset, gulungan berputar lalu berhenti). Kosakata tertutup di `storyboard.js` (aksi di luar daftar dibuang). Sumber aksi saat ini: kata kunci di `naskah-manual.js` (tanpa AI). Belum dikerjakan: aksi dari sutradara AI untuk jalur otomatis (prompt `profil.js`), sosok yang berakting, lebih banyak benda dan aksi. Satir tidak berubah.

### 2026-12-21 23.4x — Identitas Senter (cabang fitur/senter-peristiwa)
- Atas persetujuan pemilik ("kerjakan dengan niat"): Senter punya tampilan sendiri, hanya aktif bila profil = senter. Satir dan Bayang tidak berubah.
- Diganti untuk Senter: lencana jadi cap goresan tinta (kiri atas, y=290), kartu judul pembuka (huruf mesin tik, garis tinta merah, latar digelapkan), subtitle (huruf mesin tik krem), sampul (judul mesin tik + cap, tanpa lencana ganda). Font baru: Special Elite (lisensi Apache 2.0, ada di aset/font).
- Uji: 6 frame + sampul Satir dirender sebelum dan sesudah, hasilnya identik piksel demi piksel. Frame Senter dicek dengan mata (judul, isi, sampul).
- Belum diubah (butuh izin pemilik, file bersama/produksi): `posting.js deskripsi()` menempelkan "Konten ini SATIR/parodi..." ke SEMUA video, termasuk Senter. Usul: pesan per profil.
- Belum teruji: tampilan di video penuh hasil Actions (hanya frame diam lokal).
- 2026-12-21 23.2x — `posting.js deskripsi()`: profil senter/bayang kini memakai catatan "Cerita fiksi...", Satir dan profil tanpa nama tetap kalimat satir yang sama persis (diuji 4 kasus). Disetujui pemilik ("itu bagian kecil"). Belum teruji pada posting nyata.

### 2026-12-22 05.xx — Senter: suara, visual bercerita, nama (cabang fitur/senter-peristiwa)
- Atas arahan pemilik ("putuskan sendiri, audit, riset, tes, baru lapor"). Umpan balik video uji: efek minim, hanya jangkrik, tak ada ketukan, visual berulang, label ambigu.
- Audit nyata (dari artefak run 50843844444): hanya 5 efek suara (3 ketuk dari kata kunci, jangkrik penuh, angin); tak ada dengung/detak/merah; kaset muncul di 11 dari 20 adegan; kejadian layar tidak memicu bunyi.
- Suara (khusus visual=senter, Bayang/Satir tak berubah): `rencanaSfxSenter` (storyboard.js): ketukan/getar/berhenti dibunyikan tepat di kata kejadian (tok x3 selang 0,34 dtk, getar, pita berhenti + klik), hening sebelum ketukan dan sebelum cahaya merah pertama, satu hentakan, dentang di akhir, latar bertingkat (jangkrik berhenti mendadak di ketukan pertama; angin, dengung, detak naik 3 tingkat). audio.js: bunyi baru `tok`, `pita`; narasi diturunkan sesaat di efek penting (hanya bila ditandai, jadi Satir tak berubah).
- Pengukuran (narasi asli + campuran mentah): latar vs narasi awal -16 dB, tengah -11, puncak -6; puncak ketukan sekitar -5 dB (sebelumnya terpotong 0 dB, sudah diturunkan).
- Visual: benda baru `penjaga` (siluet manusia, pose berdiri/mendekat/mundur/beku/duduk/menoleh), `tulisan`, `denah`, `teras`; naskah-manual: pose dari kata kerja, variasi (benda tak diulang >=4x dari 5 adegan, tukar sisi/sudut bila sama), cahaya merah hanya di 3 puncak (pertama + dua terakhir), adegan pendek digabung hanya bila <2,2 dtk (Senter).
- Nama: label "HOROR PENDEK", nama "Tersorot" (sebelumnya "CERITA SERAM"/"Senter"). Riset: "Senter" bentrok dengan pencarian lampu senter; "Lentera Malam" (podcast horor populer) dan "Kisah ..." sudah ramai; "Remang" sudah dipakai serial horor Malaysia. Ketersediaan handle di YouTube/TikTok/IG BELUM bisa dicek dari sini (pemilik perlu mengecek). Bayang masih memakai label "CERITA SERAM".
- Satir: 6 frame + sampul identik piksel demi piksel setelah semua perubahan.
- Belum teruji: video penuh dengan suara baru (uji Actions menyusul), jalur Gemini-direktur belum menghasilkan aksi/pose.

### 2026-12-22 05.5x — Senter: efek tak lagi menabrak narator, kaset natural, jalur umum untuk autopilot (cabang fitur/senter-peristiwa)
- Umpan balik pemilik atas video uji 50907545537: ketukan dan kaset berhenti menabrak suara narator, bunyi kaset kurang natural; perbaikan harus berlaku untuk naskah lain (autopilot), bukan hanya naskah uji.
- Sebab: bunyi kejadian ditaruh di kata kejadian, saat narator masih bicara (hanya diredam sebagian). Perbaikan di tingkat mesin, bukan naskah:
  - modul baru `pipeline/kejadian.js`: kejadian (ketuk, getar, berhenti) dikenali dari TEKS kalimat untuk semua jalur naskah (manual maupun Gemini; dipanggil di `ratakanCerita` bila penulis tak mengisi `aksi`). Menolak kalimat pengandaian ("kalau ... berhenti"), pengingkaran ("tidak ada ketukan") dan "ketukan itu berhenti".
  - celah: `produksi.js` menambah jeda sebelum kalimat sesudah kalimat berkejadian (`jedaKejadian`), sehingga ada celah hening selebar yang dibutuhkan; `storyboard.js` menaruh bunyi (dan animasinya) berurutan di celah itu; pergantian adegan menunggu kejadian selesai. Kalimat sangat panjang (kata kejadian > 4,5 dtk dari ujung) tetap di katanya dan narasi dibisukan ~93%.
  - anggaran: maksimal ±11 dtk jeda tambahan per video (prioritas: kaset berhenti dan ketukan di atas getar), supaya durasi tidak melonjak dan tidak membosankan.
  - suara kaset (`pita` di audio.js) ditulis ulang: putaran melambat (nada, desis, dengung motor turun, goyangan wow/flutter) lalu "klak" mekanis; klik terpisah dihapus. Ketukan: tiga ketukan berjarak tak rata (0,37 dan 0,34 dtk) dengan kekerasan berbeda.
  - prompt sutradara AI Senter (`profil.js`) kini mengenal penjaga + pose, tulisan, denah, teras, `aksi`, dan aturan variasi; naskah-manual: kosakata benda lebih umum (catatan, surat, penginapan, kunci), benda penetral berputar menggantikan "bayangan" sebagai isi bila kalimat tak menyebut benda.
- Uji: narasi asli diproses lewat `olahNarasi` dengan jeda kejadian: 7 kejadian, semuanya di celah (energi narasi di jendela bunyi ≈ 0, 0 bentrok dari 7); puncak campuran 0,84 (tak terpotong); naskah kedua yang berbeda (penginapan, jendela, ponsel) menghasilkan kejadian dan adegan wajar. Satir: 6 frame + sampul identik piksel.
- Belum teruji: pendengaran manusia (suara kaset baru hanya diukur), video penuh hasil Actions dengan perubahan ini, jalur Gemini-direktur memakai `aksi` baru (prompt baru belum dicoba di kuota Gemini).
- 2026-12-22 05.5x (lanjutan) — Uji Actions 50912195473 dan 50914472704 (naskah kaset, video penuh): pemilik menilai video uji ke-3 "sudah bagus, lebih layak dari sebelumnya". Pengukuran pada garis waktu kalimat nyata: celah hasil `olahNarasi` rata-rata 0,3-0,5 dtk lebih sempit dari target (celah nyata antarkalimat bervariasi 0-0,8 dtk), jadi jeda kini dihitung dari celah nyata (`celahMinimal` di audio.js) dan pengaman dinaikkan ke 0,45 dtk. Run ke-4: 5 dari 7 kejadian punya sisa celah >= 0,1 dtk; 2 kejadian "berhenti" masuk ke ekor senyap bunyinya (tak terdengar bentrok menurut hitungan, belum didengar manusia). Pengaman 0,45 belum diuji ulang di Actions.
- Kesiapan umum (bukan hanya naskah uji): kejadian, celah, anggaran jeda, pose/benda tak bergantung naskah tertentu; naskah kedua (penginapan) diuji lokal. Belum: jalur Gemini-direktur dengan prompt baru (kuota reset sekitar 15.00 WIB), autopilot TIDAK diaktifkan (perlu persetujuan pemilik tersendiri).

- 2026-12-22 06.1x — Penggabungan ke `main` atas izin pemilik ("kalau perlu digabung ya gabung saja"): `fitur/senter-peristiwa` (sudah memuat `fitur/naskah-manual`) digabung, satu-satunya bentrok RIWAYAT.md diselesaikan dengan menyimpan kedua catatan. Sesudah gabung: `node --check` semua berkas pipeline dan mesin lolos; Satir 6 frame + sampul identik piksel. Cabang tidak dihapus. Cara kembali: `git revert -m 1 078a311`. Autopilot Senter tidak diaktifkan.

- 2026-12-22 11.5x — Pembahasan pembagian profil (DITUNDA sampai gaya Senter final; belum ada dokumen atau kode). Arah yang dibahas bersama pemilik: satu profil = satu akun Gmail = satu channel YouTube = satu kunci Gemini sendiri (nama rahasia saja di berkas profil, isinya di GitHub Secrets dan rahasia Worker; kunci utama jadi cadangan). Dibawa bersama: alur produksi, Worker, mekanik posting, UI, pengaman dasar. Dibawa profil: identitas, akun, jadwal, sumber isi, penulis naskah, gaya visual dan suara, format dan aturan konten, riwayat. Terbuka: Facebook (pengelola akun pribadi, satu akun untuk semua halaman), Telegram (usul: satu bot, pesan berlabel gaya), pensiun profil lama `bayang` dan `hantu`, jam posting Senter, jenis akun YouTube. Catatan: banyak akun Google untuk kuota berisiko syarat layanan (pemilik memutuskan). Dev 2 dibatasi pada gaya 3D; daftar profil menjadi tanggung jawab Dev 1.

- 2026-12-22 15.3x — Nama wadah Senter diputuskan pemilik: **Sorot Misteri**, nick `@sorotmisterisenter`, akun Facebook, YouTube, TikTok sudah dibuat pemilik (belum disambungkan ke studio). Menggantikan "Tersorot" di `profil.js`, cap sampul dan video; label "HOROR PENDEK" tetap. Lebar cap kini ikut panjang nama dan cap sampul berpatokan titik tengah. Satir 6 frame + sampul identik. Cabang `fitur/senter-sorot-misteri`, belum digabung.
- 2026-12-22 15.3x–15.47 — Uji naskah Gemini Senter (run 51011587129, main) GAGAL di tahap naskah: model pro 429 di kedua kunci, model flash 503/tidak menjawab selama 3 putaran. Kendala server, bukan bug; suara tidak terpakai, tidak ada video. Diulang satu kali pukul 17.37 WIB dari cabang `fitur/senter-sorot-misteri`. Pemilik menegaskan: nama utama "Sorot Misteri", "senter" hanya pemanis (nick, visual).
- 2026-12-22 16.0x–17.xx — Uji naskah Gemini ke-2 (run 51016468193, cabang `fitur/senter-sorot-misteri`): Gemini menjawab sesudah ±18 menit antre, cerita 22 kalimat, sinkron lolos, render selesai; job gagal di kiriman Telegram (HeadersTimeout), video sudah aman di gudang. Temuan: sutradara AI memberi 9 gambar untuk 113 dtk; "gagang telepon" digambar gagang pintu; tangga jadi tangga lipat; lift tak ada; telepon dinding berbunyi getar ponsel.
  - Perbaikan (khusus Senter): benda baru telepon, kabel, lift, gedung, anak tangga; kejadian baru `dering` dan `denting`; `perkaya()` di naskah-manual.js memberi tiap kalimat gambar sendiri dari benda yang disebut (naskah AI saja); prompt sutradara diperbarui; gagal kirim Telegram pada uji gaya tidak lagi menggagalkan job. Satir 6 frame + sampul identik.
  - Uji penuh cerita kedua (run 51022946335, ojek malam) GAGAL: 503 + 429 kuota harian teks (3.8-flash, 3.7-flash) di tahap naskah; pengujian Gemini teks dihentikan hari itu. Jadi jalur Gemini BARU terbukti pada satu cerita.
  - Uji penuh ulang cerita satpam dari naskah tersimpan (run 51024907646): sukses, 103,6 dtk, 22 adegan (dulu 9), dering dan bel lift di celah hening, terkirim ke Telegram. Menunggu penilaian pemilik. Belum didengar manusia.
  - Atas izin pemilik, hanya perubahan nama (commit 3cbd09c) digabung ke main; perbaikan gambar/bunyi tetap di cabang.
- 2026-12-22 17.0x — Atas izin pemilik ("boleh, sekalian perbaiki stempel"): cap diubah menjadi dua baris "SOROT / MISTERI" tanpa label HOROR PENDEK di dalam kotak, "SENTER" merah miring memotong sudut kanan bawah; perbaikan gambar dan bunyi jalur Gemini digabung ke `main`. Satir 6 frame + sampul identik. Cap baru dicek pada gambar diam, belum lewat video penuh. Autopilot Senter tetap mati.


## 22 Des 2026 (sore) — Reels Facebook tidak terlihat umum: SELESAI

- Gejala: semua Reels Setengah Sadar mentok 0-3 tayangan. Dicek dari luar tanpa login: "This content isn't available right now", tab Reels kosong.
- Sebab: aplikasi Meta "Studio AutoPost" masih mode Pengembangan, jadi postingan lewat API hanya terlihat oleh admin aplikasi. Bukan bug kode.
- Perbaikan (oleh pemilik): isi URL Kebijakan Privasi dengan https://studio-v8.chakil-pun.workers.dev/privasi, lalu Mode Aplikasi diubah ke Live. Kode tidak diubah.
- Hasil: dicek ulang dari luar, Reels lama langsung terlihat umum. Posting baru setelah Live belum dicek.
- Untuk wadah baru (mis. Sorot Misteri): pastikan aplikasi Meta yang dipakai berstatus Live, lalu cek satu Reels dari luar tanpa login. Halaman /privasi harus tetap bisa dibuka.

- 2026-12-22 17.xx — Dev 2 memindahkan pekerjaan Pengetahuan 3D ke cabang baru `fitur/pengetahuan-3d-mainline`, dibuat dari `main` terbaru (pada saat port: ahead 31, behind 0). Cabang lama `fitur/gaya-3d-cerita-utuh` dipertahankan sebagai cadangan; tidak digabung atau dihapus. Port selektif mempertahankan perubahan Senter terbaru pada berkas bersama.
  - Profil Pengetahuan 3D, riset/naskah khusus, builder dan renderer 3D, TTS multi-penutur, penyimpanan WAV, tombol UI, mode uji/produksi Worker, dan gerbang penerimaan gaya berada di cabang terpisah.
  - Ditemukan dan diperbaiki bug Worker: video produksi reguler non-Satir sebelumnya ikut diberi status `uji_gaya`; sekarang statusnya `menunggu`. Tombol penerimaan menolak video produksi reguler.
  - Shot naskah kini diteruskan oleh builder ke renderer; shot dekat/sedang/lebar mengubah framing. Siluet buku, garis rambut karakter, dan set perpustakaan juga diperbaiki.
  - CI run `51037340839`: pemeriksaan fondasi dan tes kontrak lulus; render MP4 lulus. Artifact `studio-v8-3d-render-59` (`17537724224`), 1080×1920, 30 fps, 57,14 detik. Pemeriksaan visual menunjukkan komposisi lebih bervariasi dan benda lebih terbaca, tetapi gerbang interaksi antarkarakter/benda belum lulus.
  - Audit visual diperbarui. Usulan aksi 3D (membuka, menutup, masuk, mendengar, mundur, mengambil, menyerahkan, meletakkan) dikirim kepada Dev 1 melalui `studio-v8/KOMUNIKASI-DEV.md`; status MENUNGGU tinjauan kecocokan dengan `story.json` dan kebutuhan Senter.
  - **Belum selesai/aktif:** adegan demonstrasi interaksi dan kesinambungan properti belum dibangun; alur Telegram nyata belum diuji; perubahan berkas bersama (pipeline, profil, UI, Worker) belum mendapat persetujuan integrasi; tidak ada merge ke `main`, deployment, aktivasi profil, atau posting otomatis.


- 2026-12-22 (lanjutan) — Dev 2 menambah kontrak dan renderer aksi interaksi 3D pada cabang sendiri: membuka/menutup pintu, masuk, mendengar, mundur, mengambil, menyerahkan, meletakkan. Daun pintu memakai pivot; status pemilik benda diterapkan ulang dari riwayat peristiwa pada adegan berikutnya. Tes builder ditambah untuk aksi dan kesinambungan properti. Fixture dua kalimat dibuat untuk merender urutan interaksi lengkap; workflow CI ditambah agar MP4 interaksi disimpan sebagai artefak. Run terbaru `51043262849` (commit `cc1fe78`) masih pending; belum boleh diklaim lulus. Pemeriksaan visual dan uji alur Telegram tetap belum selesai. Tidak ada merge/deploy.

- 2026-12-22 (lanjutan Pengetahuan 3D) — CI `51043642187` gagal pada assertion jumlah event karena fixture `test-bangun.js` masih mengharapkan 14/12 setelah delapan aksi interaksi ditambahkan; jumlah aktual yang sesuai rentang waktu adalah 19/17. Ekspektasi tes diperbarui (commit `02795352`). Audit renderer menemukan event yang melintasi batas shot ikut terduplikasi pada `allEvents`, sehingga aksi masuk/mundur dapat diterapkan berulang dalam riwayat karakter. Renderer kini mendeduplikasi event berdasarkan identitas subjek/aksi/target/waktu/kalimat/kata/properti (commit `42d6977a`), dan tes kontrak memeriksa deduplikasi (commit `ee13e4f8`). **Belum terverifikasi oleh CI baru atau MP4**: pembacaan status run untuk commit baru belum menemukan run; jalur render interaksi dan audit visual masih harus dijalankan. Tidak ada merge/deploy.


## 22 Des 2026 — Audit render interaksi 3D dan perbaikan riwayat gerak

- CI run #80 (`51046270298`) lulus: pemeriksaan fondasi dan dua render MP4 berhasil. Artefak `studio-v8-3d-render-80` berhasil diunduh dan diperiksa.
- Audit visual menemukan interaksi belum meyakinkan: karakter tidak mempertahankan posisi setelah masuk lalu mundur; buku tidak mengikuti posisi pemegang secara konsisten.
- Akar masalah pada renderer: riwayat kepemilikan properti diterapkan sebelum posisi akhir karakter dihitung; aksi mundur memakai `basePosition` lama sehingga gerak sebelumnya diabaikan.
- Perbaikan pada `studio-v8/mesin3d/render.js`: hitung riwayat gerak karakter secara kronologis terlebih dahulu, terapkan status pintu, baru tempatkan properti mengikuti pemilik/lokasi; aksi masuk dan mundur memakai posisi hasil riwayat yang sedang berlaku, bukan cache posisi awal.
- Tambah pemeriksaan regresi di `test-bangun.js` untuk urutan rekonstruksi posisi dan larangan cache `basePosition` yang basi.
- Commit perbaikan: `0695d6d` (renderer), `5878da9` (uji regresi).
- **Status:** perbaikan kode sudah dikirim ke cabang `fitur/pengetahuan-3d-mainline`; CI ulang dan audit MP4 hasil baru masih menunggu. Belum dinyatakan selesai. PR #4 tetap draft; tidak ada merge atau deploy.

- Saat meninjau ulang kontrak tes, ditemukan bahwa renderer memang masih memakai `basePosition` untuk aksi lain (`berjalan`/tali). Tes diperketat agar hanya memeriksa cabang `masuk` dan `mundur` yang diperbaiki, tanpa melarang cache yang masih dibutuhkan aksi lain. Commit `331e3ac`.


## 22 Des 2026 — Audit dan perbaikan interaksi visual Pengetahuan 3D

- Audit render #85 menunjukkan interaksi belum terbaca: pintu tampak seperti panel dinding, karakter bertumpuk, dan buku tidak tampak berpindah tangan secara alami.
- Akar masalah yang ditemukan: model entitas `pintu` sebelumnya memakai bidang dinding solid selebar 4,5 unit sehingga karakter yang masuk tertutup dinding; blocking fixture menempatkan Budi terlalu dekat dengan teman setelah gerak masuk/mundur; buku berada terlalu jauh dari posisi awal tangan.
- Perbaikan pertama pada `mesin3d/render.js`: pintu diubah menjadi kusen dua tiang + palang atas + ambang, dengan daun pintu berengsel dan panel terpisah. Bukaan kini benar-benar kosong dan dapat dilewati.
- Regresi ditambahkan pada `mesin3d/test-bangun.js` untuk memastikan model pintu memakai kusen dan bukan dinding solid.
- Blocking fixture `mesin3d/test-interaksi.js` diperbaiki: jarak Budi-teman diperlebar, posisi pintu dipindah, buku didekatkan ke posisi awal Budi, dan rak dipindah ke sisi teman.
- Commit: `8523f3f` (model pintu), `2602ad8` (tes kusen), `79a46b8` (blocking fixture).
- Status: perubahan sudah tercatat di cabang `fitur/pengetahuan-3d-mainline`. **Belum terverifikasi lewat CI/render visual setelah perbaikan ini.** Pekerjaan berikutnya: jalankan ulang workflow render, periksa MP4 interaksi, lalu lanjutkan koreksi titik tangan/serah-terima jika masih belum terbaca. PR #4 tetap draft; tidak ada merge atau deploy.

- Audit lanjutan menemukan penyebab buku tampak melayang: renderer menempelkan benda pada offset tetap di samping badan (`x +0,42; y +0,05; z +0,55`), bukan pada rig telapak tangan. Ditambahkan helper `titikTangan()` yang mengambil transformasi telapak tangan kanan/kiri dari rig karakter; riwayat kepemilikan dan aksi ambil/serah/letak kini memakai titik tersebut. Tes regresi posisi tangan ditambahkan. Commit renderer `3c627f2`, tes `99265ff`.


## 22 Des 2026 — Koreksi lanjutan uji serah-terima buku

- Audit MP4 render #92 (commit `1b2527f`) menunjukkan kusen pintu sudah terbaca dan blocking lebih terpusat, tetapi buku masih terlalu besar untuk benda genggam dan perpindahan tangan belum konsisten.
- Akar masalah tambahan: status kepemilikan setelah serah-terima selalu menempelkan buku ke tangan kanan penerima, padahal animasi serah-terima diarahkan ke tangan kiri; posisi telapak juga dihitung sebelum pose lengan pada frame aktif diperbarui.
- Renderer diperbaiki: riwayat kepemilikan kini menyimpan sisi tangan (`kanan` saat diambil, `kiri` setelah diserahkan); pose lengan diperbarui sebelum koordinat telapak dihitung; penempatan di rak dimulai dari posisi buku yang sedang dipegang, bukan dari tangan kanan baru.
- Fixture uji diperbaiki: skala buku genggam diperkecil dari 0,8 menjadi 0,28; posisi kedua karakter dan rak dipusatkan; jarak kamera diperlebar agar kedua karakter dan jalur serah-terima masuk bingkai.
- Tes regresi ditambahkan untuk sisi tangan penerima dan urutan pose-lalu-posisi tangan.
- Commit: renderer `c3f7106`, tes `8a40139`, fixture `eed531e`. CI render terbaru masih menunggu setelah perubahan ini; belum ada klaim visual berhasil.

- Audit tambahan video utama dari artefak #92: durasi masih 57,14 detik (target 60–80 detik), 22 potongan adegan, tetapi 18 potongan tetap memakai lokasi perpustakaan dan banyak potongan dalam satu kalimat mengulang entitas serta komposisi yang sama. Kamera memang bergeser sedikit, namun variasi visual belum cukup terasa. Tahap berikut setelah uji interaksi: benahi pemecahan adegan di `mesin3d/bangun.js` agar tiap potongan memiliki perubahan aksi/komposisi yang bermakna, bukan hanya offset kamera; kemudian sesuaikan target durasi dan audit ulang MP4 utama.


## 22 Des 2026 — Audit visual render #97 dan perbaikan kedalaman properti

- CI #97 pada commit `7b118d9` lulus secara teknis; MP4 utama 57,14 detik dan uji interaksi 10,57 detik berhasil dirender.
- Audit visual: video utama mulai menunjukkan variasi lokasi/objek di bagian akhir, tetapi bagian awal masih mengulang komposisi; durasi masih di bawah target 60–80 detik. Uji interaksi belum meyakinkan: buku sulit terlihat saat berpindah tangan, pintu dan karakter saling menutupi.
- Temuan kode: titik tangan dihitung terlalu dekat dengan badan (offset Z 0,07), sehingga benda kecil yang menempel di tangan mudah tertutup torso dari sudut kamera depan.
- Perbaikan terisolasi: offset kedalaman titik telapak tangan dan fallback diperbesar menjadi 0,28; assertion regresi diperbarui. Commit renderer `a709cce`, tes `a16769d`.
- Status: menunggu render visual ulang. Belum menyatakan interaksi lulus. Berikutnya audit ulang buku pada tangan kanan/kiri, perpindahan ke rak, keterbacaan masuk pintu; setelah itu benahi variasi adegan dan durasi video utama. Tidak ada penggabungan/deployment.


- 22 Des 2026 — Audit visual CI #100 (`51080555615`) selesai dan kedua MP4 berhasil dibuat (1080×1920, 30 fps). Uji interaksi 10,57 detik masih gagal secara visual: buku sulit terlihat saat berpindah tangan, gerak masuk/mundur dan blocking karakter membingungkan, serta rak/pintu saling mengganggu. Video utama tetap 57,14 detik (di bawah sasaran 60–80 detik) dan komposisi awal berulang. Perbaikan pertama dibatasi pada fixture uji: kamera didekatkan, posisi pintu dan kedua karakter dirapikan, buku genggam diperbesar moderat dari 0,28 menjadi 0,42, dan rak digeser agar jalur aksi lebih terbaca. Commit fixture: `36e106e`. **Belum diuji ulang**; jangan anggap interaksi lulus. Berikutnya render ulang dan audit. Setelah itu benahi variasi shot video utama dan target durasi secara terpisah. Tidak ada merge/deploy.


## 22 Des 2026 — Audit CI #101 dan pembenahan ritme visual Pengetahuan 3D

- CI #101 (51083095758, commit fixture 36e106e) lulus teknis; kedua MP4 berhasil dirender 1080×1920, 30 fps. Video utama 57,14 detik; uji interaksi 10,57 detik.
- Audit visual #101: perubahan blocking fixture membuat pintu dan jalur masuk lebih terbaca, tetapi buku masih belum terlihat jelas berpindah tangan. Video utama tetap mengulang komposisi pada beberapa rangkaian kalimat; durasi belum mencapai target 60–80 detik.
- Perbaikan mesin storyboard pada mesin3d/bangun.js: potongan lanjutan kini berganti skala shot (dekat/lebar) dan, saat tidak ada aksi eksplisit, mengalihkan fokus ke entitas lain yang relevan. Aksi yang memiliki target tetap memusatkan framing pada pelaku dan sasaran.
- Tes regresi ditambah untuk memastikan shot lanjutan benar-benar berganti skala dan fokus.
- Target naskah Pengetahuan 3D dinaikkan dari 130 menjadi 145 kata; fallback di pipeline/naskah.js dan panduan profil diselaraskan dengan target 60–80 detik. Tidak menambah jeda kosong untuk mengejar durasi.
- Commit perubahan: builder ed91723, tes variasi shot 1b18a1f, profil b3c0dfc, fallback naskah 13fd7c2, tes target durasi 04b09d1.
- Status: CI untuk perubahan variasi shot dan target durasi masih menunggu/berjalan; MP4 setelah perubahan ini belum diaudit. Uji serah-terima buku tetap belum lulus visual. Tidak ada merge ke main, deployment, atau aktivasi profil.


- 22 Des 2026 — Audit visual CI #108 (commit `acd1d256`) lulus teknis, tetapi belum lulus mutu visual. Video utama 57,14 detik; shot dekat/lebar berganti, namun framing buku masih mendominasi bagian awal/tengah. Uji interaksi 10,57 detik: pintu masih menutupi karakter dan perpindahan buku belum jelas.
- Akar masalah fixture interaksi: pintu tetap berada di tengah komposisi pada kalimat serah-terima, padahal tidak lagi relevan; kedua karakter juga terlalu berjauhan setelah aksi mundur. Fixture diperbaiki secara terisolasi: adegan kedua kini hanya memuat Budi, teman, buku, dan rak; jarak karakter dirapatkan dan kamera diarahkan ke area pertukaran buku. Adegan pertama tetap menguji pintu dan gerak masuk.
- Commit fixture: `0b095f7e`. Menunggu CI dan audit MP4 berikutnya. Video utama masih belum mencapai target durasi dan variasi visual; prompt target 145 kata belum menghasilkan naskah sepanjang target (hasil #108 hanya 109 kata). Tidak ada merge, deployment, atau aktivasi profil.


## 23 Des 2026 — Audit visual CI #115 Pengetahuan 3D

- CI #115 (run `51105227567`, commit `8600884`) lulus penuh: pemeriksaan fondasi, render video utama, dan render uji interaksi. Artefak `studio-v8-3d-render-115` (`17567781654`) berhasil diunduh dan diperiksa.
- Kedua video valid 1080×1920, 30 fps. Video utama masih 57,14 detik; naskah fixture 109 kata/9 kalimat, sehingga belum mewakili target profil 145 kata dan belum mencapai batas minimal 60 detik. Komposisi awal/tengah masih didominasi buku dan ruangan perpustakaan; variasi shot sudah muncul tetapi belum cukup mengubah tempat/aksi secara bermakna.
- Uji interaksi 10,57 detik: kusen dan pintu dapat dibaca, jarak karakter lebih baik, dan buku terlihat berpindah posisi. Namun serah-terima dari Budi ke teman belum terbaca sebagai perpindahan tangan yang jelas; beberapa frame masih memberi kesan buku melayang/terlepas dari tangan. Kriteria interaksi belum lulus.
- Perbaikan terakhir yang diuji pada CI ini: gerak lengan mengambil/menyerahkan diarahkan ke depan, framing aksi dijaga lebar, dan blocking karakter dirapikan (commit renderer `bd58930`, builder `652a823`, fixture `4c607e5`, tes `8600884`). Hasil render menunjukkan perbaikan belum cukup menyelesaikan keterbacaan serah-terima.
- Status: fondasi teknis lulus; mutu visual dan durasi belum lulus. Berikutnya fokus pada satu koreksi akar masalah serah-terima (posisi/pose telapak dan jalur perpindahan buku), lalu jadikan fixture video utama representatif terhadap target durasi 60–80 detik dan variasi lingkungan. Setelah kriteria tersebut terpenuhi, hentikan pengujian tambahan yang tidak terkait. Tidak ada merge ke `main`, deployment, atau aktivasi profil.

- 23 Des 2026 (lanjutan) — Audit kode pasca-CI #115 menemukan akar masalah tambahan pada serah-terima: pose lengan di-reset ke posisi netral setiap frame, sementara riwayat kepemilikan menempelkan benda ke tangan setelah pose itu di-reset. Akibatnya benda berpindah ke koordinat tangan yang tidak lagi menjangkau benda. Perbaikan: selama riwayat properti menyatakan karakter masih memegang benda, lengan pemilik dipertahankan pada pose menjangkau ke depan sebelum titik tangan dihitung. Titik tangan juga diselaraskan dengan geometri telapak. Commit titik tangan `2b145c4`, tes `93f6baa`; pose persisten `e873633`, tes `68e9c57`. **Belum diverifikasi CI atau MP4**; pemeriksaan fondasi dan render berikutnya masih diperlukan. Tidak ada merge/deploy.


## 23 Desember 2026 — Penghentian sementara pekerjaan Dev 2 / Pengetahuan 3D

**Instruksi pemilik:** hentikan perubahan kode dan render baru. Simpan seluruh pekerjaan yang sudah dibuat ke cabang `fitur/pengetahuan-3d-mainline`, lengkapi catatan status, dan jangan gabungkan apa pun ke `main`.

### Serah terima perubahan
- Seluruh perubahan yang dapat diverifikasi melalui GitHub sudah berada di cabang `fitur/pengetahuan-3d-mainline`; commit terakhir yang tercatat sebelum penutupan adalah `e97beff` (catatan akar masalah pose tangan). Tidak ada commit kode baru dibuat saat penutupan ini.
- Perbandingan dengan `main` pada 23 Desember menunjukkan cabang fitur **95 commit di depan dan 9 commit di belakang**; status `diverged`. Perubahan cabang mencakup mesin 3D, fixture, tes, workflow uji, penulis naskah, TTS/audio, pipeline produksi, profil, UI, dan Worker. Berkas bersama memang ikut berubah di cabang fitur; perubahan tersebut belum digabung ke `main`.
- Batas verifikasi: akses yang tersedia hanya memperlihatkan keadaan GitHub. Tidak ada working tree lokal yang dapat diperiksa, sehingga perubahan lokal yang belum pernah dikirim ke GitHub tidak dapat diverifikasi. Jangan menganggap ada perubahan lokal yang sudah tersimpan bila tidak terlihat sebagai commit di cabang.

### Yang sudah berjalan
- Fondasi builder storyboard dan renderer Three.js/Puppeteer tersedia; katalog entitas, bentuk objek, aksi, kamera, lingkungan, dan SFX sudah dibuat.
- Jalur naskah khusus 3D, TTS multi-penutur, penanganan WAV/PCM, pemetaan waktu audio, serta jalur produksi uji sudah diimplementasikan.
- UI menyediakan tombol uji gaya dan produksi Pengetahuan 3D; Worker memiliki pagar penerimaan profil sebelum produksi reguler non-Satir.
- Tes kontrak/fondasi dan workflow fixture sudah berjalan. CI #121 (run `51128962324`, commit `e97beff`) selesai dengan status sukses untuk pemeriksaan fondasi dan render kedua MP4 fixture. Ini membuktikan pipeline render fixture berjalan, bukan bahwa mutu visual diterima.
- Keluaran render sebelumnya terukur 1080×1920, 30 fps; video utama fixture 57,14 detik dan video interaksi 10,57 detik.

### Yang belum selesai / belum terbukti
- Kualitas visual utama belum memenuhi tujuan: lokasi dan gambar belum cukup beragam serta belum konsisten mengikuti isi narasi; bagian awal/tengah masih didominasi buku biru dan perpustakaan krem dengan komposisi berulang.
- Durasi fixture utama masih 57,14 detik, di bawah target 60–80 detik. Fixture terakhir yang diaudit berisi 109 kata/9 kalimat, belum mewakili target profil 145 kata.
- Interaksi serah-terima buku belum terbukti terbaca jelas. Render sebelumnya masih menunjukkan perpindahan yang terkesan melayang/terlepas dari tangan. Perbaikan pose lengan persisten dan titik tangan dibuat setelah audit #115, tetapi CI #121 hanya diperiksa status teknisnya; MP4 #121 belum diaudit secara visual sebelum instruksi berhenti.
- Produksi end-to-end melalui Telegram, persetujuan gaya, antrean produksi reguler, dan pemakaian nyata profil 3D belum diverifikasi sebagai satu alur lengkap.
- Profil Pengetahuan 3D belum diterima pemilik, belum diaktifkan, belum dipakai untuk autopilot, dan belum digabung ke `main`.

### Percobaan yang gagal atau belum mencapai hasil
- Penyempurnaan model buku berulang kali (siluet, sampul, blok halaman, ketebalan, pita, wajah) belum menyelesaikan masalah utama bahwa video terasa monoton dan terlalu berpusat pada satu objek.
- Penambahan set perpustakaan/meja/luar ruang serta pergantian shot dekat/lebar belum menghasilkan variasi tempat dan komposisi yang cukup bermakna pada video utama.
- Beberapa revisi fixture, posisi karakter, pintu, rak, kamera, dan gerak lengan belum membuat serah-terima buku terbaca jelas; pada audit terakhir sebelum perbaikan akar masalah, buku masih tampak melayang.
- Durasi target belum tercapai meskipun target kata profil dinaikkan; fixture uji tetap hanya 109 kata dan video 57,14 detik.
- Ada kegagalan CI perantara akibat fixture tokenisasi memakai regex yang salah dan akibat tes yang masih mengharapkan nilai pose lama. Penyebab tersebut diperbaiki; bukan bukti bahwa kualitas visual telah lulus.
- Akar masalah pose tangan ditemukan setelah audit #115: lengan di-reset ke posisi netral sebelum objek yang sedang dipegang ditempatkan. Perbaikannya sudah dikomit (`2b145c4`, `93f6baa`, `e873633`, `68e9c57`). CI #121 sukses secara teknis, tetapi efektivitas perbaikan pada hasil MP4 belum dinilai.

### Status penghentian
- Mulai instruksi ini: **tidak ada perubahan kode, tes baru, atau render baru oleh Dev 2** sampai pemilik memberi instruksi berikutnya.
- Tidak ada penggabungan, cherry-pick, rebase, atau deployment ke `main`. Cabang fitur dipertahankan apa adanya.
- Fokus yang disarankan saat pekerjaan dibuka kembali: evaluasi satu video utuh dengan prioritas variasi lokasi dan visual yang relevan dengan narasi, bukan melanjutkan penyempurnaan serah-terima buku sebagai sasaran utama.
