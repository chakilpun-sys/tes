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

- 2026-12-22 17.3x–18.xx — Pemilik MENERIMA gaya Senter ("sudah cukup bagus, aku terima") dan meminta audit menyeluruh sebelum lanjut. Cabang `fitur/senter-audit`:
  - Temuan: (1) 3,5 dtk pertama hampir gelap, judul hanya nama benda; (2) ±40% gambar pengisi acak, banyak benda disebut tapi tak tergambar, semua orang bersiluet sama, jam selalu pukul satu; (3) penulis memakai 4-6 panggilan Gemini dengan satu pola cerita dan masih menyebut akun "Bayang"; (4) dua hentakan per video, bunyi langkah menimpa bel lift; (5) kategori YouTube Komedi; (6) tiap pergantian gambar lewat hitam 0,9 dtk; (7) sampul gelap.
  - Perbaikan: `sutradara-senter.js` (gambar, orang, pose, jam, jumlah, cahaya, jeda, bunyi dari teks), benda baru kelompok/motor/mobil/pagar/foto/gelas/boneka/uang/meja, pembuka dan sampul baru, transisi 0,44 dtk, satu hentakan, persona sendiri, 7 pola, 20 ide baru, dua cerita patokan baru, penulis berstruktur dari `fitur/gaya-senter` (validator + syarat pembuka), kategori 24 untuk senter/bayang (satir tetap 23).
  - Uji: 7 cerita berbeda (gambar per kalimat), jalur Gemini dengan jawaban tiruan (1-2 panggilan), video penuh cerita ojek run 51036001350 sukses (78 dtk, 20 adegan, -14,2 LUFS, terkirim Telegram). Satir 6 frame + sampul identik.
  - Belum teruji: penulis baru dengan Gemini sungguhan (kuota habis, uji besok sesudah 15.00); sampul baru dan bingkai pertama versi akhir hanya dicek pada gambar diam; bunyi belum didengar manusia; posting sungguhan ke akun Sorot Misteri.
- 2026-12-22 18.0x–18.2x — Pemilik menyetujui durasi 75-88 dtk dan penggabungan ("setuju semua", "boleh digabung kalau udah pas"), serta mengusulkan senter di bawah layar dengan sorot tipis dan lingkaran lebih besar. Dikerjakan: `gambarSenter()` di mesin/senter.js (berputar mengikuti sorot, warna dan kedip ikut cahaya), lingkaran 285/350/420 → 385/440/490, benda dibesarkan, target 150 kata, batas 88 dtk (jeda dipendekkan dulu, lalu tempo maks +8%), anggaran jeda kejadian 11 → 7 dtk (nilai bawaan hanya dipakai Senter), cap sampul pindah ke kiri bawah. Uji penuh run 51041169758: 84,0 dtk, sinkron lolos, terkirim Telegram. Satir identik. Digabung ke `main`. Autopilot Senter tetap mati.
- 2026-12-22 18.2x — Permintaan pemilik: stempel dikecilkan (video 0,8 → 0,58; sampul 1 → 0,75). Satir identik. Dicek pada gambar diam. Langsung di `main` karena perubahan kecil yang diminta pemilik.

- 2026-12-22 18.2x–18.4x — Tahap pembagian profil, LANGKAH 1 (pondasi), disetujui pemilik ("aku setuju semua dan kerjakanlah"). Cabang `fitur/profil-akun`, Worker v8.15.0. Digabung sesudah posting 19.00 (Worker terpasang otomatis dari main).
  - Keputusan: satu Worker; Sorot Misteri posting 21.00, satu per hari; autopilot Senter belum ada dan butuh izin terpisah.
  - **PR (nanti, setelah studio beres): unggah TikTok manual di dua akun rawan tertukar.** Untuk sementara TikTok Sorot Misteri dimatikan; TikTok Satir tetap seperti biasa.
  - Celah lama yang ditutup: antrean tidak membedakan gaya, jadi video Senter yang disetujui lewat studio bisa terposting ke Setengah Sadar pukul 19.00.
  - Isi: `AKUN` di worker.js dan `pipeline/akun.js` (tambah gaya = satu entri di keduanya + secret di dua workflow). Setelan, jadwal, stok, tanda hari, dan token YouTube per akun (`setelanAkun:senter`, `yt_refresh:senter`). Satir tetap memakai kunci lama tanpa akhiran. Gaya tanpa akun ditolak masuk antrean dan ditolak posting.js. Sambungan YouTube menolak kanal Satir yang salah pilih. Kunci Gemini dan halaman FB: secret berakhiran `_SENTER`; bila kunci Gemini belum diisi, kunci bersama tetap dipakai.
  - Uji: Worker lama vs baru dijalankan berdampingan dengan data tiruan, 10 skenario x 4 hari, 3.094 langkah Satir identik; permintaan posting.js Satir identik; 24 uji pengaman Sorot Misteri lolos; layar studio dicek di ukuran HP. BELUM: Worker sungguhan, sambungan akun sungguhan.
  - Kembali: `git revert -m 1 <commit gabungan>`; data KV Satir tidak diubah bentuknya.

### 23 Des 2026 dini hari — Audit dan poles Satir (cabang `fitur/satir-poles`, BELUM digabung)
- Pemilik: "kerjakanlah, audit dulu, cek, benerin yang salah, cek lagi audit lagi". Diaudit: 10 video tayang + sampul + naskahnya.
- Temuan: (1) Facebook memakai BINGKAI PERTAMA video sebagai gambar; saat itu kartu judul masih membesar (terpotong, menutup kepala) atau koran masih kosong. Sampul buatan studio tidak pernah dikirim. (2) Tiap templat selalu berwarna dan bertata letak sama di semua video. (3) Benda yang diucapkan sering tidak tergambar (cerita payung tanpa payung). (4) Subtitle menutup wajah/isi kartu, tulisan bertumpuk dengan merek dan balon. (5) Penutup hanya tulisan di layar kosong. (6) Penulis tidak diberi tanggal: video BBM 20 Des 2026 menyebut "dua tahun ke depan" untuk batas 31 Des 2026, video pajak 2029 menyebut "lima tahun lebih awal". Suara tidak datar (9,7-13 semiton), tidak diubah.
- Perbaikan: bingkai pertama = sampul jadi; `mesin/satir.js` (8 tema warna, 6 motif, 2-3 tata letak per templat, templat baru chat/kalender/timbangan, latar baru kamar/minimarket/stadion/kantor/stasiun); `mesin/satir-benda.js` (29 benda + kata pemicu, dipasang otomatis dari narasi); tokoh utama muncul di penutup, daftar, komentar; `naskah.js` memuat tanggal hari ini di riset, penulis, sutradara, dan memeriksa ungkapan "N tahun lagi/ke depan".
- Uji: `node pipeline/uji-satir.js <folder>` 29 tampilan + 29 benda, 0 gagal; 7 video lama dibangun ulang dan dilihat; gambar benda/hantu/bayang/senter identik dengan `main`; alur penulis dengan Gemini tiruan. BELUM: penulis dengan Gemini sungguhan, tampilan nyata di kisi Facebook/YouTube.
- 01.48 Pemilik menyukai tampilan baru: "kalau dirasa perlu perlengkap sekalian, baru gabung" = izin melengkapi lalu menggabung. Ditambah: tata letak kedua/ketiga untuk lokasi, dialog (panggilan video), grafik batang, angka (kalkulator), urutan kerumunan; 12 benda lagi (total 41).
- Uji penulis dengan Gemini sungguhan (teks saja, run 51141058191): berhasil, tanggal dan adegan baru dipakai. Temuan: sutradara mengarang "-50%" di grafik padahal tidak ada di fakta. Ditutup: aturan di perintah + `buangAngkaKarangan` (persen/angka gambar yang tidak ada di fakta atau narasi dibuang; grafik tanpa nilai menulis TURUN/NAIK).
- Suara: pengaturan Satir selalu "Puck"; perbedaan yang didengar pemilik antar video berasal dari model suara Gemini (nada tengah 113-135 Hz antar rekaman), bukan pergantian suara. Belum ditangani.
- Uji akhir: 39 tampilan + 41 benda 0 gagal, 8 cerita x 10 id acak tanpa bingkai kosong, produksi lokal mode uji selesai, profil lain identik.
- 23 Des 02.00 `fitur/satir-poles` digabung ke `main` (`9e347734`), dicek dari `main`: render dan kirim Telegram sukses, Worker terpasang. Cara batal: `git revert -m 1 9e347734`. Pantau: produksi 06.00 (video pertama tampilan baru), posting, dan gambar di kisi Facebook/YouTube.
- 23 Des 02.04 Keputusan pemilik: variasi nada suara Satir antar video dibiarkan, tidak diseragamkan ("jadi lebih menghidupkan sesuai suasana").
- 23 Des 02.08 Pemilik: video "Iran" di stok dibiarkan tampil lama. Keterangan pemilik: aplikasi Meta tadinya masih mode developer, jadi posting Facebook sebelum itu tidak tersebar ke publik; video pertama setelah mode aktif dapat 200 tayangan. Kelalaian panduan: langkah ini tidak disebut saat menyambungkan Facebook.
- 23 Des 02.16 Pemilik setuju menambah izin baca YouTube Analytics ("berguna buat tahap belajar dari penonton"). Worker v8.15.1: scope `yt-analytics.readonly`; menyambung ulang tidak lagi menimpa sambungan lama bila kanalnya salah atau izin unggah tidak dicentang (celah lama Satir). `cek-akun` dan `cek-analitik` (hanya membaca) masuk ke workflow Posting. Uji: 3.054 langkah Satir 0 beda, 24 uji Sorot Misteri dan 7 uji sambungan lolos.
- Data YouTube awal (23 Des 02.10): 12 video publik, ±11.200 tayangan, 68 suka, 1 komentar. Teratas: hujan konser BTS 1.771. Menunggu pemilik: nyalakan YouTube Analytics API di Google Cloud, lalu sambung ulang kedua akun.
- 23 Des 02.25 Pemilik menyalakan YouTube Analytics API dan menyambung ulang kedua akun; dicek dari `main`: semua sambungan baik, izin analitik aktif di keduanya.
- Retensi pertama (data YouTube baru sampai ±19 Des, 8 video): 7.402 tayangan dari Shorts, 2.809 (38%) lanjut menonton. Penonton paling banyak pergi di 16-31% durasi (±detik 4-9), tepat di kalimat 2-3 yang oleh aturan naskah WAJIB berisi fakta. Rata-rata ditonton 46-68%; pengecualian "Tol gratis" 98% (video terpendek, ±23,5 dtk). 0 dibagikan, 0 pelanggan baru. Sampel kecil. Usulan perubahan struktur naskah menunggu persetujuan.

- 23 Des 02.27 Pemilik setuju tiga perubahan dari data retensi. Naskah v8.4: (1) kalimat 2 = kejutan maks 11 kata dengan fakta terselip, adegannya orang bukan koran, kalimat 3 langsung ke hidup penonton; (2) target 65 kata (22-25 dtk), bawaan studio ikut berubah (Worker v8.15.2; pilihan yang disimpan pemilik sesudahnya dihormati); (3) satu "kalimat kirim" yang mengingatkan pada teman, tanpa menyuruh membagikan. Kode: `masalahRetensi` memicu satu tulis ulang. Uji Gemini sungguhan (run 51149340290): 70 kata, 7 kalimat, sesuai pola.
- PEMBANDING: video lama = versiNaskah v8.2/v8.3, pola baru = v8.4 (tersimpan di metadata). Patokan lama: 38% lanjut menonton, 46-68% durasi, 0 dibagikan, 0 pelanggan. Nilai setelah 7 video pola baru tayang (data YouTube terlambat ±3 hari): naik dipertahankan, turun dikembalikan. Perlu diingat tampilan juga berubah pada hari yang sama, jadi pengaruh naskah dan tampilan tidak bisa dipisahkan sepenuhnya.

## 23 Des 2026 dini hari: gaya 3D diambil alih dan dibangun ulang ("Benda Bercerita")

Pemilik: "dev 2 udah stop, kamu yang lanjutkan... kerjakan aja sampai jadi, nanti tinggal buat wadahnya, semua kupercayakan padamu."

- Cabang `fitur/3d-benda`, dibuat dari `main` terbaru (bukan dari cabang Dev 2; cabang lama tidak disentuh dan tidak dihapus). Belum digabung.
- Arah: benda sehari-hari hidup dan membongkar fakta tentang dirinya (satu suara, "aku" ke "kamu"). Gambar memperagakan kalimat: dikerumuni kuman, podium perbandingan, angka raksasa, jam siang-malam, berubah kotor, dikejar, hujan benda, dan lain-lain.
- Isi: 81 tokoh, 11 latar (siang/malam), 13 jenis adegan, 11 emosi, 13 pose, 8 kondisi, huruf 3D, subtitle per kata, sampul = bingkai pertama. Penulis naskah sendiri dengan riset fakta dan larangan angka karangan. 30 topik awal.
- Yang berubah di berkas bersama hanya `pipeline/produksi.js` (cabang khusus renderer 3d) dan `pipeline/profil.js` (satu profil baru).
- Teruji: penguji mesin 0 gagal; video penuh 41,8 dtk (suara pengganti) jadi di mesin lokal; Satir lama vs baru dengan benih sama: storyboard, audio, sampul identik, 835 bingkai; Senter: storyboard dan audio identik.
- Belum teruji: naskah dan suara Gemini, render di GitHub Actions, kiriman Telegram. Dijadwalkan setelah produksi Satir 06.00.
- **Uji penuh pertama (23 Des, 04.51-05.16, run 51179048458, atas permintaan pemilik "buat sekarang aja"):** naskah + suara Gemini (Sadachbia) + render GitHub (610 dtk) + Telegram berhasil. Kekurangan yang ditemukan dan sudah dibetulkan di cabang (diuji lewat gambar, belum lewat video baru): subtitle meleset sampai 1,3 dtk (kini memakai waktu dari pengenal suara seperti Senter), tamu terlambat muncul, meja jajaran kosong, "berubah bersih" tidak terlihat, jari menutupi muka teman. Aturan naskah diperketat (tanpa istilah ilmiah, maksimal dua angka, minimal dua kalimat lucu), belum diuji Gemini. Riset lewat pencarian gagal karena kuota habis, jadi memakai fakta bank; jalur pencarian belum teruji.

### 22 Des 2026 malam — Langkah 2: akun Sorot Misteri tersambung, uji cerita Gemini
- Pemilik mengisi secret Facebook dan Gemini Sorot Misteri. Mode baru `cek-akun` (workflow Posting, video_id `cek-akun`) memeriksa semua sambungan TANPA memposting: YouTube dan Facebook kedua akun lolos, token halaman tanpa batas waktu.
- Uji penuh pertama dengan kunci Gemini sendiri (run 51081475177, "Kamera Pintuku", 88 dtk): sukses, ditulis gemini-3.6-flash setelah model lain 429/503. Temuan: 7 dari 16 kalimat kaku seperti laporan; jaket, helm, sepatu, pintu terbuka, sandal hilang, dan isi rekaman ponsel salah atau tidak tergambar.
- Perbaikan (cabang `fitur/cek-akun`): pemeriksa bahasa laporan `cekKaku` + contoh salah/benar di perintah penulis; gambar baru jaket, helm, cetakan sepatu, pintu terbuka, rak sandal kosong, rekaman di layar ponsel. 7 cerita patokan lolos pemeriksa, gambar Satir identik.
- "Akun aktif" masih mati; belum ada posting ke Sorot Misteri.
- Masukan pemilik (21.37): "perketat alur cerita supaya mudah dicerna". Penyebab di "Kamera Pintuku": empat waktu berbeda, dan siapa sosoknya tidak pernah dikatakan. Aturan baru penulis: satu keanehan saja, paling banyak dua waktu, urutan lurus, satu kalimat pembalikan mengatakan kenyataannya dengan terang, inti cerita muat satu kalimat. Kode memeriksa jumlah waktu, inti, dan letak kalimat terang; "pembaca buta" (panggilan Gemini terpisah, hanya membaca naskah) menilai paham 0-10, lalu maksimal dua perbaikan. Contoh "Telepon Dari Ibu" disederhanakan waktunya.
- Uji sungguhan aturan baru (run 51084764929) GAGAL karena server Gemini penuh (503, tidak menjawab), bukan galat kode. Alur baru baru terbukti di uji tiruan. Run 51084199369 dihentikan sendiri (masih aturan lama).
- Permintaan pemilik (21.53): gambar diperluas untuk jangka panjang. Dibuat perpustakaan `mesin/senter-benda.js`: 43 benda baru, satu tempat untuk menambah gambar, uji otomatis `pipeline/uji-benda.js` (0 gagal). Kata bermakna ganda diuji 21 kalimat, 0 salah. Penulis Gemini diberi daftar benda yang punya gambar. Satir identik. Masih di cabang `fitur/cek-akun`, belum digabung.
- PR (pemilik, 22.09), dikerjakan SETELAH Senter digabung: poles Satir. (1) gambar sampul kurang presisi, (2) adegan kurang banyak, terasa itu-itu saja. Satir sedang tayang harian: rencana dulu, kerja di cabang, setujui contoh sebelum digabung.
  - Bukti pemilik (tangkapan layar kisi Reels Setengah Sadar, 22 Des): di 5 dari 9 video, judul terpotong kiri-kanan dan label "KABAR SATIR" ikut terpotong; kartu judul menutupi kepala pembawa berita; 5 video itu memakai studio berita yang sama; 3 lainnya kota/SPBU tanpa tokoh jelas. DUGAAN (belum diperiksa): gambar yang dipakai Facebook adalah bingkai video saat judul sedang membesar, bukan sampul buatan studio. Periksa saat PR dikerjakan.
- Uji Gemini kedua dengan aturan baru (run 51093367450, 22.17) GAGAL lagi: semua model 503. Dibuat naskah manual `contoh/naskah-manual-kamera.txt` (ditulis Claude, aturan mudah dicerna) supaya gambar, suara, dan alur tetap bisa dinilai; penulis Gemini versi baru BELUM terbukti.
- Video penuh "Kamera Pintu" dari naskah manual (run 51095455725): sukses, 88,3 dtk, 25 adegan, gambar sesuai kalimat (kamera, hujan+warung, isi video di ponsel, jaket, helm, pintu terbuka, kamar mandi). Menunggu nilai pemilik. Sisa: satu cerita yang ditulis Gemini dengan aturan baru.
- 22.38 Pemilik menilai "Kamera Pintu" lebih baik dari sebelumnya, tapi suara narator datar. Penyebab: satu arahan gaya untuk seluruh cerita yang memang meminta kalimat biasa dibaca datar (`GAYA_META`), dan `tekan`/`nada` kosong sejak sutradara dari kode. Dibuat `pipeline/suara-senter.js` (arahan per babak dalam satu rekaman, kata pembalik ditekan) dan `pipeline/uji-suara.js`. Uji run 51098747549, 3 suara terkirim ke Telegram: variasi nada Charon lama 9,5 semiton; Charon baru 9,5; Algenib 13,6; Enceladus 8,6. BELUM dipakai produksi, menunggu pilihan pemilik.
- 22.56 Pemilik memilih Algenib dari tiga suara lelaki (Charon "paling parah", Enceladus lumayan) dan meminta contoh perempuan. Run 51102361108: Gacrux, Achernar, Sulafat. Menunggu pilihan akhir.
- 23.06 Pemilik setuju: Algenib jadi narator utama Sorot Misteri (bisa berbisik), dipasang bersama arahan per babak. Sulafat (paling natural, elegan, muda) disimpan sebagai suara kedua untuk cerita bertokoh "aku" perempuan, dikerjakan SETELAH Senter digabung dan stabil (gambar tokoh ikut perempuan). Gacrux ternyata terdengar laki-laki; Achernar agak cempreng.
- Video penuh Algenib (run 51104695041): sukses, 88,1 dtk, -14,2 LUFS, arahan per babak terpakai (11 bagian), semua kalimat terbaca pengenal suara, arahan tidak ikut terbaca. Satir identik. Menunggu nilai pemilik. Sisa sebelum gabung: satu cerita Gemini dengan aturan baru, izin gabung.
- 23.17 Uji Gemini aturan baru (run 51107252475): BERHASIL ditulis gemini-3.6-flash, 60,7 dtk, dua perbaikan, pembaca buta 6 → 8 dari 10, suara Algenib. Lama 26 menit karena server ramai dan kuota teks beberapa model habis. Temuan: (1) cerita melenceng: ide "penjaga parkir dan karcis" menjadi cerita sandal, mirip contoh patokan; (2) kejutan bocor ("Sosok mirip Doni" di awal); (3) satu pasang sandal tergambar sederet; (4) kiriman Telegram gagal (fetch failed).
- Perbaikan: IDE mengalahkan pola cerita, `periksaIde` dan `periksaBocor` di pemeriksa, sandal tunggal digambar satu pasang, kirim video uji gaya dicoba sampai 3 kali (jalur Satir tidak berubah), alat `kirimUlang` di mode naskah. Belum diuji dengan Gemini sungguhan (kuota teks malam ini habis).
- 23 Des 01.14 Pemilik menghentikan Dev 2 (gaya 3D) dulu. Keadaan terakhir: cabang `fitur/pengetahuan-3d-mainline` commit `e97beffe` (cabang lama: `fitur/gaya-3d-cerita-utuh`), tidak diubah oleh Dev 1. Penilaian Dev 1 atas render 118: tempat dan komposisi berulang, gambar belum mengikuti narasi (udara lembap = bola biru), tokoh manusia kaku, serah-terima buku melayang; bentrok dengan cabang Senter di RIWAYAT.md, naskah.js, produksi.js, worker.js. Usulan bila Dev 1 melanjutkan (BELUM diputuskan pemilik): fokus benda yang bercerita, hindari adegan sulit dengan potongan kamera, perpustakaan benda dan tempat seperti Senter, cek gambar diam sebelum render penuh. Urutan usulan: Senter, lalu Satir, lalu 3D.

## 23 Des 2026 pagi: autopilot akun (persetujuan pemilik 05.30: "ya, aku setuju itu, yang bisa dikerjakan sekarang kerjakanlah")

- Pemilik menilai video 3D pertama: "ini bagus, suaranya juga bagus". Disepakati: satu suara dulu, gaya bicara mengikuti watak benda; suara kedua menyusul.
- Cabang `fitur/autopilot-akun` = gabungan percobaan `fitur/3d-benda` + `fitur/cek-akun` (Senter) + autopilot. Bentrokan dengan `main` sudah diselesaikan di sini, jadi nanti cukup menggabung cabang ini saja. BELUM digabung.
- Isi: Worker v8.16.0 (produksi harian per akun, pemeriksa mutu, terima otomatis + Tahan, catatan ide terpakai), `pilih-ide.js`, pendaftaran akun 3D, kartu setelan per akun di studio, teks dan kategori YouTube untuk 3D.
- Teruji tanpa kuota: Satir lama vs baru 3.054 langkah beda 0; 24 uji akun, uji sambungan, 32 uji autopilot, 11 uji ide lolos; layar setelan diuji di ukuran HP; storyboard dan audio Satir sama dengan `main`, Senter sama dengan `fitur/cek-akun`.
- Belum teruji: pembuatan ide baru oleh Gemini sungguhan (baru dipakai setelah bank habis), autopilot di Worker sungguhan, posting pertama ke akun 3D.

## 23 Des 2026 06.12: tampilan Wadah seperti ganti akun Gmail (persetujuan pemilik: "ya, aku setuju semua usulanmu... jangan tinggalkan celah bug ke masa mendatang")

- Rancangan 17 Des dihidupkan. Keputusan baru pemilik: menu Proses dipindah ke Antrean di samping Menunggu. Token Facebook tetap di GitHub Secrets. Usul "tombol saring akun di antrean" dibatalkan.
- Cabang `fitur/wadah-tampilan` (berisi juga `fitur/autopilot-akun`, 3D, Senter). BELUM digabung.
- Celah yang ditutup: produksi ketiga dibatalkan GitHub tanpa kabar; daftar Terposting 40 video berebut antar akun; video uji tidak tampak di studio; tombol ulang menghapus video lama sebelum produksi baru pasti jalan; proses yang mati diam-diam; setelan belum disimpan hilang saat pindah; pesan bot Satir tanpa nama akun.
- Teruji: 55 uji layar, Satir lama vs baru 3.054 langkah beda isi 0 (urutan berbeda hanya di tombol ulang, disengaja), uji akun/sambungan/autopilot lolos.
- Belum: angka penonton per video di Terposting (langkah 2, disetujui, dikerjakan sesudah tampilan ini dinilai), ringkasan + satu saran dengan Terapkan/Abaikan (langkah 3, sesudah ±15 video per akun; tidak mengubah naskah tanpa persetujuan).

## 23 Des 2026 08.41: angka penonton per video (langkah 2, tampilan Wadah dinilai cocok oleh pemilik)

- Antrean > Terposting, per akun: tayangan, suka, komentar, persen lanjut menonton, rata-rata detik ditonton. Worker v8.18.0, cabang `fitur/wadah-tampilan`, BELUM digabung.
- Teruji di tiruan: 15 uji angka, 58 uji layar, Satir beda isi 0. Belum teruji ke YouTube sungguhan (baru bisa sesudah digabung).
- Langkah 3 (ringkasan + satu saran Terapkan/Abaikan) belum dibuat, menunggu ±15 video tayang per akun.

## 23 Des 2026 08.46: digabung ke main (izin pemilik: "ya boleh")

- Digabung sekaligus: tampilan Wadah + angka penonton (Worker v8.18.0), autopilot akun (mati bawaan), gaya Senter, gaya 3D. Akun Sorot Misteri dan Benda Bercerita tetap TIDAK aktif sampai pemilik menyalakannya.
- Cara batal: `git revert -m 1 <commit gabungan>` lalu push; Worker terpasang ulang sendiri. Data KV lama tetap terbaca versi sebelumnya.
- Masih terbuka: uji cerita Senter dan 3D versi kedua dengan Gemini (sesudah 15.00), wadah 3D dari pemilik, posting pertama yang aman (YouTube Pribadi, Facebook dimatikan).

## 23 Des 2026 09.08–09.20 WIB — ikon baru dan layar pembuka (Worker v8.18.1)
- Permintaan pemilik: layar pertama dibenahi ("kapan waktunya kamu atur sendiri") dan ditambah loading.
- Ikon digambar ulang (tajam, lebih besar; latar = warna layar pembuka Android sehingga kotaknya hilang). Sumber tunggal `studio-v8/ui/gambar_ikon.py`; tiap gambar diganti, naikkan `?v=` di MANIFEST (worker.js) dan `index.html`.
- Layar pembuka `#awal` di `ui/index.html`: klaket mengetuk + "Menyiapkan studio…"; 6 dtk = koneksi lambat, 15 dtk = tombol Coba lagi, putus = pesan jelas, internet kembali = masuk sendiri, skrip macet = hilang sendiri sesudah 25 dtk.
- Nama aplikasi terinstal "Studio v8 — Setengah Sadar" menjadi "Studio v8" (sekarang tiga akun).
- Uji: `uji-worker/awal.js` 15/15, layar 58/58, auto 55/55, sorot & oauth lolos, Satir lama vs baru 3.054 langkah beda 0. Belum dilihat di HP pemilik.
- Nama akun 3D: "Benda Bercerita" dan "Benda Bawel" sudah dipakai kanal YouTube lain dengan konsep serupa. Usul: "Benda Buka Suara" (@bendabukasuara, cadangan @bendabukasuara3d). Pemilik mengecek ketersediaan dulu; nama di studio BELUM diganti, menunggu username final.

## 23 Des 2026 10.47–11.20 WIB — 3D: bingkai mengukur sendiri (pemilik: "kalau ada yang bisa dikerjakan sekarang, kamu kerjakan saja")
- Diuji tanpa kuota: naskah dan suara video 3D pertama dirender ulang utuh (41,8 dtk) dengan mesin terbaru. Temuan dan perbaikan, semuanya di `mesin3d/`:
  - Tokoh, tamu, atau tulisan terpotong tepi; kaki tertutup subtitle → `ukurBingkai()` di `pentas.js`: kamera mundur/naik otomatis untuk benda dan adegan apa pun.
  - Adegan `dekat` tidak menampilkan tamu yang disebut → otomatis memakai `bicara` bila ada tamu. Tamu adegan `berdua` datang lebih cepat.
  - Adegan jalan/kejar keluar dari ujung latar → jarak tempuh disesuaikan dengan lama adegan (`laju()`).
  - Spons kuning diganti merah muda supaya tidak dikira tokoh kartun terkenal.
- Teruji: 81 benda, 11 latar, 13 adegan, 8 kondisi 0 gagal; video utuh tanpa bingkai beku/hitam, lonjakan gambar hanya di pergantian adegan, -14,1 LUFS. Belum: naskah dan suara baru dari Gemini (sesudah 15.00).
- `cek-akun`: Setengah Sadar dan Sorot Misteri baik semua; "gagal" hanya karena akun 3D belum disiapkan.
- `KEADAAN-TERKINI.md` ditulis ulang (satu developer, tiga akun, Worker v8.18.1, daftar cabang).
- Cabang `fitur/wadah-tampilan`, BELUM digabung ke `main`.

## 23 Des 2026 11.54 WIB — nama akun 3D dipilih pemilik: "Pojok Bersuara"
- Nama tampilan **Pojok Bersuara**; username rencana `pojokbendabersuara` (kosong di YouTube dan TikTok saat dicek; Facebook belum bisa dicek), cadangan `pojokbersuarabenda` (juga kosong di keduanya).
- Nama di kode (Worker, akun.js, teks posting, tagar) BELUM diganti: menunggu pemilik berhasil mendaftarkan username.

## 23 Des 2026 15.13–15.25 WIB — uji 3D ke-2 tertunda (server Gemini penuh) dan sebab riset selalu gagal
- Run 51283947593 (`uji3d-2`, topik telur) gagal di tahap naskah: 503 di semua model selama 3 putaran. Kendala server, bukan kode. Belum ada suara yang terpakai. Dicoba lagi ±1 jam kemudian, sekali saja.
- Ditemukan: pencarian Google (grounding) di paket gratis tidak tersedia untuk Gemini 3 ke atas, hanya 2.5 (halaman harga Google). Jadi riset 3D selama ini selalu 429 dan memakai fakta bank; 429 itu juga membuat kunci cadangan dianggap habis sepanjang produksi.
- Perbaikan di cabang (`pipeline/gemini.js`, berkas bersama; `naskah-3d.js`): opsi `cariGratis` (hanya dipakai 3D) memakai gemini-2.5-flash / flash-lite; 429 pencarian tidak lagi menandai kunci habis. Uji tiruan 5/5. Belum teruji dengan Gemini asli.
- Untuk Satir: riset berita juga selalu jatuh ke cuplikan berita karena sebab yang sama. TIDAK diubah; perlu keputusan pemilik.

## 23 Des 2026 15.35 WIB — akun 3D resmi bernama "Pojok Bersuara" (Worker v8.18.2)
- Pemilik sudah membuat: YouTube @pojokbersuara, TikTok @pojokbersuara, halaman Facebook "Pojok Bersuara" (username halaman menyusul/opsional). Memakai akun Google lama milik pemilik, bukan akun baru.
- Nama diganti di Worker, pipeline (akun, profil, penulis, pemilih ide), contoh, dan penguji. Tagar wajib #pojokbersuara, akhiran judul "| Pojok Bersuara".
- Uji: auto 55/55, layar 58/58, sorot dan oauth lolos, Satir lama vs baru 3.054 langkah beda 0.
- Akun 3D tetap TIDAK aktif dan autopilotnya mati. Berikutnya: pemilik menghubungkan YouTube di studio dan mengisi rahasia `GEMINI_API_KEY_3D`, `FB_PAGE_ID_3D`, `FB_PAGE_TOKEN_3D`.

## 23 Des 2026 15.45 WIB — foto profil, banner, sampul Facebook, dan bio dua akun
- Berkas di `studio-v8/merek/` (foto profil 1000x1000, banner YouTube 2560x1440 dengan isi di area aman 1546x423, sampul Facebook 1640x924). Pojok Bersuara dirender dari tokoh `mesin3d`; Sorot Misteri digambar ulang dengan gaya senter.
- Bio (maks. 80 huruf TikTok), sama di semua platform. Sorot Misteri: "Cerita horor pendek. Nyalakan sentermu, jangan menoleh ke belakang. 🔦" Pojok Bersuara: "Benda di rumahmu ternyata bisa bicara. Dengarkan rahasia mereka! ⏰"

## 23 Des 2026 16.25–17.20 WIB — uji 3D ke-2 dan uji Senter pertama berhasil, lalu diperbaiki (cabang `fitur/wadah-tampilan`)
- **3D** run 51297530411 (telur, 34,8 dtk): naskah tertunda 8 menit karena 503, lalu jadi. Singkron lolos, -14,2 LUFS, tidak ada yang terpotong. Kelemahan: dua kalimat tidak nyambung (iri pada pisang/tomat), "baju pelindung" tidak diperagakan, label keluar kotak.
- **Koreksi catatan 15.25:** gemini-2.5-flash/lite sudah DITUTUP untuk kunci kita (404), jadi `cariGratis` dibuang. Akibat yang lebih penting: topik di luar bank (ide baru setelah 30 topik habis, ketikan pemilik) pasti gagal. Ganti: `pipeline/rujukan.js` mengambil bacaan Wikipedia (id lalu en, gratis tanpa kunci), Gemini menyarikan fakta HANYA dari bacaan itu. Topik bank tetap memakai fakta bank.
- Penulis 3D v3d-1.1: aturan alur sebab-akibat, larangan membandingkan benda tak berhubungan, kepastian fakta tidak dibesar-besarkan. Adegan baru: perisai muncul (`berpelindung`) dan pecah (`luntur`). Tamu tunggal di `jajaran` jadi `berdua`. uji-3d 0 gagal.
- **Senter** run 51301846738 ("grup percakapan", 71,9 dtk, 15 kalimat, Algenib per babak): cerita dan suara bagus, singkron lolos. Gambar salah di kalimat 9, 11, 15 (kereta terus) karena kosakata sutradara tidak kenal Kakak, grup, pesan suara, sofa. Ditambah; 10 cerita lama berubah 0; video dirender ulang lokal dan gambarnya sudah cocok.
- `pipeline/gemini.js` (berkas bersama): hanya satu baris, 429 pencarian Google tidak lagi menandai kunci habis.
- Run 51306069059 (`uji3d-4`, topik "bantal", di luar bank) gagal di riset karena 503 semua model; tidak diulang. Sore 23 Des 15.13-17.17: 3 dari 4 uji 3D kena 503, sedangkan produksi Satir 06.00 lancar. Jadwal autopilot bawaan Senter (16.00) dan 3D (17.00) jatuh tepat di jam ramai: USUL dipindah ke dini hari, menunggu izin pemilik. Uji berikutnya dijadwalkan 24 Des 04.20.

## 23 Des 2026 17.25 WIB — jam produksi autopilot dipindah ke dini hari (Worker v8.18.3, izin pemilik: "ya, boleh, atur aja demi kebaikan bersama")
- Senter 16.00 -> 04.00, 3D 17.00 -> 05.00; jam tayang tetap 21.00 dan 20.00. Sebab: sore 23 Des tiga dari empat uji 3D kena server Gemini penuh (503).
- Simpanan lama yang masih memakai jam bawaan lama ikut pindah; jam yang dipilih pemilik sesudah ini dihormati (tanda `v: 2`).
- Uji: auto 58/58, layar 58/58, sorot lolos, Satir lama vs baru beda 0. Autopilot dan Akun aktif tetap mati.
- YouTube **Pojok Bersuara** sudah tersambung (dicek lewat `cek-akun`). Sisa wadah 3D: `FB_PAGE_ID_3D`, `FB_PAGE_TOKEN_3D`, `GEMINI_API_KEY_3D`.

## 23 Des 2026 21.45 WIB — ide Gaya 4 dicatat (permintaan pemilik, hanya dokumen)
- Ide video panjang suara alam untuk YouTube dirangkum di `IDE-GILA.md`. Status: ide, BELUM disetujui untuk dibangun; dibahas lagi setelah studio aman. Tidak ada kode yang diubah.

## 23 Des 2026 17.52–19.45 WIB — wadah 3D lengkap; penulis 3D v1.2 dan Senter ditulis ulang (cabang `fitur/wadah-tampilan`)
- `cek-akun` 17.52: Facebook dan YouTube ketiga akun OK. `GEMINI_API_KEY_3D` belum ada (Google menolak pembuatan proyek, coba lagi ±25 Des); 3D sementara memakai kunci utama.
- Masukan pemilik: video Senter "kurang tajam, arah yang dituju kurang relatable"; video telur "masih rada mikir gitu, padahal bahasanya udah enteng". Contoh naskah baru disetujui ("ya itu lebih baik").
- **3D (`naskah-3d.js` v3d-1.2):** riset -> 3 calon -> didengarkan sebagai penonton -> sutradara dengan kalimat dikunci. Tiap kalimat menyambung kalimat sebelumnya, satu perumpamaan sampai habis, istilah boleh disederhanakan asal faktanya tetap benar. Target 80 kata.
- **Senter (`naskah.js`, `profil.js`, `cerita-patokan-dekat.js`):** ancaman dari hal sehari-hari (kos, grup keluarga, ojek, paket), satu petunjuk, ditutup satu kejadian tanpa penjelasan. Target 112 kata / ±50-65 dtk (sebelumnya 75-88 dtk). 35 ide baru. Pembaca buta kini juga menilai `dekat` dan `bosan`.
- **Teruji dengan Gemini asli (teks):** 3D 2/2 (run 51319315223: bantal lewat Wikipedia, bawang lewat bank). Senter 1/2 (run 51323706836: "Pintu Kamar", paham 10/10, dekat 9/10); yang kedua gagal karena 503.
- Kelemahan yang diperbaiki sesudahnya: naskah bantal menyebut tungau "kutu" (keliru) -> aturan ditambah, belum diuji ulang.
- Sutradara Senter: "kirim/baca/balas pesan" digambar ponsel. Cerita lama berubah 0.
- Posting Satir 19.00 dengan Worker baru: YouTube dan Facebook berhasil (run 51326957660).
- Kesalahan Claude: run 51328251669 memakai mode `uji`, yang selalu merender contoh spons lama dengan suara robot dan terkirim ke Telegram. Abaikan video itu. Untuk naskah jadi pakai mode `penuh` + `naskahFile`.

## 23 Des 2026 19.31–20.10 WIB — dua video uji penulis baru (cabang `fitur/wadah-tampilan`)
- **3D "bantal"** run 51332919514 (32,5 dtk, 12 kalimat, singkron lolos, -14,1 LUFS). Naskahnya disunting Claude dari hasil Gemini ("kutu" -> "tungau"), jadi video ini BUKAN bukti jalur otomatis penuh. Kesalahan: bantal kotor mendadak bersih di 3 adegan. Perbaikan di `bangun.js`: kotor/gosong/basi/beku bertahan sampai dibersihkan. Render ulang lokal, suara sama.
- **Senter "Pintu Kamar"** run 51332948439 (52,9 dtk, 14 kalimat asli Gemini, singkron lolos, -14,4 LUFS). Kesalahan: "kuncinya cuma satu" tampil dua kunci, "layar menyala" tampil rekaman. Sudah diperbaiki dan dirender ulang lokal.
- `pipeline/storyboard.js` (berkas bersama): satu kata, jumlah `n` juga berlaku untuk `kunci`. Storyboard Satir lama vs baru, 60 benih: beda 0. uji-3d dan uji-benda 0 gagal.
- Jatah suara terpakai hari ini sejak 15.00: 4. Menunggu penilaian pemilik, lalu izin gabung ke `main`. Uji otomatis penuh berikutnya 24 Des 04.20: pakai topik lain, bantal sudah dibuat.

## 23 Des 2026 20.10–21.05 WIB — Senter: "belum dapet feelnya, apa kecepetan atau gaada jeda" (cabang `fitur/wadah-tampilan`)
- Pemilik: video 3D bantal "oke udah bagus". Senter Pintu Kamar belum dapat rasanya.
- Terukur: Pintu Kamar 2,54 kata/dtk, jeda total 8 dtk; video Senter yang dulu disetujui 2,0-2,2 kata/dtk, jeda 13-16 dtk. Sebab: (1) arahan suara puncak "urgent, heart racing" membuat narator ngebut; (2) naskah tanpa fase kehilangan jeda panjang, jadi keheningan sebelum puncak ikut hilang; (3) kalimat sama panjang dan tanpa reaksi tubuh.
- Perbaikan: `suara-senter.js` (arahan pelan dan ditahan, tanpa huruf besar di puncak, `rencanaCelah`, `tempoTenang` dua arah menuju 1,9-2,1 kata/dtk); `sutradara-senter.js` (hening sebelum puncak dan kalimat terakhir, merah saat dia sudah di depanku); penulis: aturan IRAMA dan TAHAN SEBENTAR, pemeriksa irama; patokan ke-4 "Jangan Berisik". Target 105 kata, batas 80 dtk. `storyboard.js`: getar ponsel 1,3 -> 0,4 (tadinya jauh lebih keras dari narator; bagian khusus Senter).
- Run 51341023304 (73,8 dtk, singkron lolos), lalu dirapikan lokal dari rekaman yang sama: 69,2 dtk, 1,88 kata/dtk, -14,9 LUFS. Suara tetap Algenib. Ceritanya ditulis ulang Claude dari Pintu Kamar.
- BELUM teruji: penulis Gemini dengan aturan irama, dan penyesuaian tempo dua arah di server. Jatah suara terpakai sejak 15.00: 5. Satir lama vs baru (storyboard, 60 benih): beda 0.
- Menunggu penilaian pemilik. Bila masih kurang pas: bandingkan suara narator lain dengan naskah yang sama.

## 23 Des 2026 20.39–20.55 WIB — acuan dari pemilik: "Satu Lidi", akun Kelir Malam (pemilik: tembus 24,5 juta tayangan di TikTok)
- Dibedah: 234 dtk, 359 kata, 1,54 kata/dtk, 67 jeda (25% durasi), jeda SELALU berisi musik dan bunyi (±10 dB di bawah narator); narator perempuan ±205 Hz ditambah suara tokoh lain (lelaki ±115 Hz); gambar satu layar penuh (rumah, tangga, tangan, bayangan) yang bergerak; ada orang yang disayang (cucu menjaga nenek), satu aturan (pukul sekali saja), dan akhir yang mengulang bunyi awal.
- Akun: TikTok 2,9 juta pengikut, cerita bersambung 3-14 bagian; YouTube 192 ribu, video terlarisnya hanya 85 ribu. Jadi keberhasilannya terutama di TikTok.
- Punya kita: satu suara, tanpa musik, "jangkrik" lama ternyata tiga nada elektronik; gambar berupa benda satu-satu.
- Dibuat `pipeline/suasana-senter.js` (musik latar gubahan sendiri, sintetis, ikut cahaya adegan, putus sebelum puncak; jangkrik tidak beraturan). BELUM dipasang ke jalur produksi; baru contoh yang dirakit lokal dari rekaman "Jangan Berisik".
- USUL ke pemilik (belum disetujui): musik, penulis (orang yang disayang + satu aturan + akhir yang bergema), suara kedua untuk dialog, lalu adegan satu layar penuh di dalam cahaya senter. Tidak meniru gaya wayang, warna lampu minyak, atau ceritanya.

## 23 Des 2026 20.55–21.55 WIB — Senter versi "Sudah Tidur" (izin pemilik: "kerjakanlah dan beri yang terbaik"), cabang `fitur/wadah-tampilan`
- **Cerita:** penulis berpusat pada orang yang disayang + satu kebiasaan + akhir yang mengulang kebiasaan itu. Patokan baru: Sudah Tidur, Dua Ketukan, Jemput Kakak. Pemeriksa: gema di akhir, satu tokoh berucap; pembaca buta menilai `peduli`.
- **Suara kedua:** baris `ADIK: ...` dibaca suara lain (`suara-senter.js`, dua penutur dalam SATU permintaan TTS, jadi jatah tetap satu). Suara anak dinaikkan (`ruangkan` di `suasana-senter.js`).
- **Musik:** `suasana-senter.js` terpasang di produksi Senter (nada dasar di atas suara narator). Jangkrik lama dibuang.
- **Gambar:** mesin baru `mesin/senter-ruang.js` (kamar utuh, orang bersendi, bayangan di dinding, senter tetap jadi ciri). 7 gambar: dua_kasur, di_kasur, aku_rebah, ponsel_pesan, bohlam, kaki_turun, di_samping. Arahan per kalimat di `contoh/naskah-manual-*.adegan.json`.
- **Teruji:** run 51353513007 (penuh, singkron lolos), lalu dirapikan lokal dari rekaman yang sama: 71,3 dtk, -14,7 LUFS. Satir: storyboard 60 benih beda 0, 4 bingkai sama persis.
- **Belum:** pemilihan gambar otomatis untuk cerita Gemini (cerita dan arahan gambar video ini ditulis Claude); baru satu tempat (kamar). Uji teks Gemini 51350062706: 2 cerita jadi, strukturnya benar, mutunya di bawah patokan.
- Senter punya kunci Gemini sendiri (terpisah dari Satir). Jatah TEKS Senter habis malam ini karena uji (kembali ±15.00); jatah suara terpakai 4.

## 23 Des 2026 21.50–23.05 WIB — paket pertama Senter: series "Piring Bapak" (3 bagian) dan "Dua Ketukan" (cabang `fitur/wadah-tampilan`)
- Pemilik: hasil "Sudah Tidur" "diatas ekspektasiku"; rencana diterima (stok awal 30 cerita, termasuk series). Series ditutup tulisan **"Bersambung..."**, tanpa "part 2". Pemilik juga menjelaskan "bagus" untuk 3D bantal = lebih baik dari sebelumnya -> 3D dibedah terhadap video terbaik sejenis SETELAH paket ini.
- Cerita (`contoh/naskah-manual-*.txt` + `.adegan.json`): `piring-1` Piring Bapak (76,9 dtk), `piring-2` Lubang Kunci (74,3), `piring-3` Sendok Kiri (81,2), `dua-ketukan` (84,9). Urutan series wajib 1-2-3.
- `senter-ruang.js`: ruang makan, dapur, halaman, lorong, pintu/lubang kunci, tangan mengetuk, tangan bersendok, pelukan, punggung orang makan, kasur kosong, `panggung` bebas dari data; penutup `tutup`.
- Kesalahan yang ditemukan dan diperbaiki: ketukan selalu berbunyi tiga kali dan "mengetuk" tidak dikenali (kini jumlahnya persis); bunyi kursi diseret tiap kata "kursi"; hentakan jatuh di kilasan merah awal; judul pembuka menutupi tokoh.
- Uji: keempat rekaman lolos singkron (run 51363962133, 51365161124, 51365208999, 51367159587). Bagian 2, 3, dan Dua Ketukan dirakit ulang lokal dari rekaman yang sama. Satir storyboard 60 benih beda 0. Jatah suara Senter terpakai 8 sejak 15.00.
- Belum: gabung ke `main` (menunggu izin), stok berurutan di autopilot, pengingat stok tinggal 10, pemilihan gambar otomatis untuk cerita Gemini.

## 24 Des 2026 02.56–03.30 WIB — keputusan series, antrean dirapikan, Senter ruangan masuk `main`, 6 cerita baru

- **Keputusan pemilik**: series ditutup "Bersambung..." tiap episode, "Tamat" di episode terakhir, dan episode lanjutan diberi tanda sejak awal (kata-kata diserahkan ke Claude); "series bapak gak perlu direvisi, untuk kedepanya aja"; "keseluruhan bagus dan teruskan. bereskan juga antrean ini".
- **Tanda series**: label kertas "Lanjutan: <judul bagian 1>" di atas layar, jelas 5 detik lalu meredup tapi tetap ada; judul dan keterangan posting juga menyebut lanjutan. Data `seri {nama, ke, dari}` di `pipeline/stok-senter.js`.
- **Digabung ke `main`** (cb9990a), Worker **v8.19.0** terpasang (Workers Builds sukses). Worker ikut berubah: urutan series dijaga (`urutAntrean`: bagian 2 tidak bisa tayang sebelum bagian 1), dan perapi antrean `jenis: rapikan` di `/api/lapor` (dilindungi kunci rahasia, tidak berlaku untuk Satir, tidak menghapus berkas gudang).
- Penguji sebelum gabung: banding2 3.054 langkah beda 0; sorot, oauth, auto 58, awal 15, layar 58, antrean 13 (baru), ide, uji-satir, uji-benda, uji-3d 0 gagal; uji-selaras LOLOS; Satir lama vs baru 60 susunan + 16 bingkai sama persis.
- **Stok cerita**: `pipeline/stok-senter.js`; studio mengambil yang pertama belum dipakai, habis = penulis Gemini. Pengingat Telegram saat sisa 10, 3, 0. Pemeriksa: `node pipeline/uji-stok.js`.
- **Antrean Sorot Misteri dirapikan** (run 51427102490, `stok/rapikan-senter-24des.json`): 7 video uji lama keluar dari daftar, sisa 5 (Sudah Tidur, Piring Bapak 1-3, Dua Ketukan). Berkas lama tetap di gudang.
- **Belum beres**: Lubang Kunci, Sendok Kiri, Dua Ketukan, Sudah Tidur di antrean masih versi SEBELUM dirapikan. Mengunggah versi rapi langsung ke gudang ditolak (sesi Claude tidak boleh mengubah rilis GitHub), dan tidak diakali. Diproduksi ulang lewat studio sesudah kuota suara kembali ±15.00; suaranya rekaman baru. Penting: posting mengambil berkas menurut NAMA `<id>.mp4`, jadi mengganti nomor aset saja tidak cukup.
- **6 cerita baru** (di cabang): Ayah Sudah Pulang; series Adik Pulang (Adik Pulang, Jangan Dibuka, Ujung Baju); Klakson Bapak; Cucu Kelima. Gambar baru di `mesin/senter-ruang.js`: jendela, ujung_baju, berjejer, peluk_leher, pagar, hadap, sofa, menggendong, wajah dari depan; tokoh anak dan istri. Bunyi klakson di `suasana-senter.js`.
- `storyboard.js` (bersama): kalimat sangat pendek pada Senter ruangan tidak lagi menumpang gambar sebelumnya; Satir tetap sama persis.
- **Diproduksi penuh dan terkirim ke Telegram** (24 Des 03.17-03.31): Ayah Sudah Pulang (run 51428875881, 69,5 dtk) dan Klakson Bapak (run 51428895563, 80,1 dtk); subtitle singkron lolos, tiap gambar dilihat. Belum dinilai pemilik. Sisa produksi dijadwalkan 24 Des 15.12 WIB (`trig_011jhhhu3ARC7wHpzEuvfDRR`).

## 24 Des 2026 04.20–04.40 WIB — uji 3D dini hari gagal karena kuota

- Run 51440889254 (`uji3d-5`, topik nasi sisa semalam; bantal tidak diulang karena sudah jadi dan disetujui): gagal di tahap naskah. Kunci utama DAN cadangan habis kuota teks (429), selingan 503. Tidak diulang. Tidak ada video.
- Pelajaran: kunci utama dipakai bersama Satir dan 3D, sedangkan kuota baru kembali ±15.00 WIB; uji 3D sesudah hari yang padat bisa membuat produksi Satir 06.00 ikut kehabisan. Pertanyaan "dini hari lebih sepi atau tidak" BELUM terjawab.
- Posting Satir 19.00 tanggal 23 Des (Worker baru): YouTube dan Facebook berhasil (run 51326957660).
- Pemilik bertanya apakah perlu menghapus video menunggu di Pojok Bersuara: disarankan jangan pakai tombol Hapus (permanen); usul Claude mengeluarkan dari daftar tanpa hapus berkas, menunggu jawaban.

## 24 Des 2026 04.41–04.55 WIB — antrean Pojok Bersuara dirapikan; SERAH TERIMA ke sesi baru

- Izin pemilik ("ya boleh"): antrean Pojok Bersuara dirapikan (run 51444797555): 2 video keluar tanpa hapus berkas, sisa Bantal (v2612231936s6r) dan Telur (v2612231626ie5). Bank ide mencatat bantal dan telur_cuci sudah dipakai.
- Permintaan pemilik: **Pojok Bersuara diatur ulang seperti Senter**, yaitu belajar dari kanal yang sudah terbukti, bukan menambal sedikit-sedikit.
- Pemilik menegur: sudah lama tidak diingatkan membuka sesi baru. Aturannya masih ada (skill alur-proyek-panjang bagian A.2); Claude yang lalai. Sesi berikutnya wajib mengingatkan setiap satu pekerjaan besar selesai.
- Alat bantu lokal dipindah ke `studio-v8/alat/` (lihat `BACA.md`).

### Serah terima (baca ini dulu di sesi baru)
**Keadaan**: `main` = Worker v8.19.0 (Senter ruangan, penulis 3D, stok cerita). Cabang aktif satu: `fitur/wadah-tampilan`, lebih maju dari `main` dengan 6 cerita Senter baru + gambarnya, klakson, alat bantu, dokumen. Semua sudah di-push. Akun aktif dan autopilot Senter/3D MATI; hanya pemilik yang menyalakan.

**Langkah pertama sesi baru**: jadwal milik sesi lama jangan sampai berjalan ganda. Hapus `trig_01BxE18ebFeZEnzeTLmuFVxH` (cek Satir 06.25), `trig_011jhhhu3ARC7wHpzEuvfDRR` (produksi Senter 15.12), `trig_01BKprf9v7Cshq2nKkbwkusL` (retensi Satir 3 Jan 16.07) bila belum berjalan, lalu buat lagi yang sama di sesi baru. Jangan menyentuh jadwal Petualangan Pintar.

**Pekerjaan berikutnya, berurutan**:
1. Cek produksi Satir 06.00 (24 Des); mungkin gagal karena kuota kunci utama habis sejak 04.21. Posting 19.00 memakai stok.
2. Sesudah ±15.00: produksi ulang Senter `sudah-tidur`, `piring-2`, `piring-3`, `dua-ketukan` (versi di antrean belum rapi), lalu `adik-1..3`, `cucu-kelima`. Sesudah bagus, keluarkan versi lama lewat `stok/rapikan-*.json` + workflow posting `video_id=rapikan-...` (daftar `tetap` HARUS memuat semua id yang disimpan, termasuk Ayah Sudah Pulang dan Klakson Bapak).
3. **3D Pojok Bersuara**: cari dan bedah kanal benda bicara yang terbukti ramai (naskah, tempo, suara, gambar), bandingkan jujur dengan milik kita, periksa pondasi dulu, ajukan rencana singkat, tunggu setuju, baru dibangun. Jangan meniru tokoh/tampilan orang lain.
4. Ulangi uji 3D "nasi" (`{"judul":"Nasi sisa semalam tidak boleh dibiarkan di meja","ideId":"nasi","benda":"nasi"}`) sesudah kuota kembali, atau sesudah nomor 3 selesai.
5. Senter: menulis cerita sampai 30 (sekarang 11), gabung cabang ke `main` (perlu izin pemilik; `storyboard.js` dan `kejadian.js` ikut berubah).
6. `GEMINI_API_KEY_3D` dicoba lagi ±25 Des. Posting percobaan Sorot Misteri: YouTube Pribadi, Facebook mati.

**Menunggu penilaian pemilik**: video Ayah Sudah Pulang dan Klakson Bapak di Telegram.
**Belum teruji**: produksi lewat stok otomatis (autopilot) di mesin sungguhan; label "Lanjutan" dan "Tamat" di video jadi (baru di bingkai uji); perapian urutan series dengan video sungguhan.

## 24 Des 2026 04.46–05.00 WIB — sesi baru mengambil alih jadwal; riset 3D Pojok Bersuara (belum ada kode yang diubah)

- **Jadwal diambil alih**: tiga jadwal sesi lama dihapus sesudah penggantinya dibuat. Yang baru: `trig_01G3fuMfNZXfVgpEeMgEaUpB` (cek Satir, 24 Des 06.25), `trig_01J57ptyU13YB5vJNXUJmUgW` (produksi Senter, 24 Des 15.12; ayah-pulang dan klakson tidak diulang), `trig_01BG4UZQuH1y7zVD7iaTeD9X` (retensi Satir, 3 Jan 16.07). Jadwal Petualangan Pintar tidak disentuh.
- **Riset kanal benda bicara** (angka dilihat langsung 24 Des, bisa berubah):
  - YouTube Sambatan Benda AI: 7,04 ribu pelanggan, 57 video. Dari 45 Shorts yang tampil, nilai tengah ±25 ribu tayangan pada 37 yang lebih lama, tetapi ±1,35 ribu pada 8 terbaru. Tertinggi 90 ribu (benda kamar mandi). Judulnya kebanyakan kumpulan "7 benda protes".
  - TikTok bendabicara1 (benda marah, "bagian 2-6"): 2.226 pengikut. TikTok bendabicara.objecttalk (keluarga tetap: anak, Papa, Mama; benda ikut bicara; ada series 21 bagian): 17,6 ribu pengikut. Jumlah tayangan per video tidak terbaca.
  - Hasil pencarian YouTube Indonesia lain: umumnya di bawah 40 ribu tayangan.
  - Luar negeri: Fruit Love Island (tokoh buah tetap, drama bersambung) 3 juta pengikut dalam 9 hari, rata-rata 10 juta per episode, tetapi banyak dikritik dan sebagian episodenya dihapus TikTok. Zack D. Films (3D fakta) 27,8 juta pelanggan; video terbesarnya 31 detik, satu pertanyaan, selesai begitu terjawab.
  - Halaman "format viral" lain berasal dari penjual alat AI dan tidak menyebut kanal; tidak dipakai sebagai bukti.
- **Belum bisa**: menonton video pesaing (pemutar YouTube menolak, daftar video TikTok tidak termuat). Jadi naskah, tempo, dan suara pesaing BELUM dibedah; yang terbandingkan baru angka, bentuk isi, dan gambar sampul.
- **Milik kita (Bantal, 32,5 dtk, 12 gambar contoh)**: tokoh berdiri di tengah bicara hampir sepanjang video; ekspresi lembut; seperempat bawah layar lantai kosong; bantal tidak langsung dikenali sebagai bantal; tampilannya terasa untuk balita padahal sasarannya umum; perbuatan salah si manusia tidak pernah diperagakan.
- **USUL (menunggu setuju pemilik, belum dibangun)**: serumah dengan penghuni tetap, bukan benda baru tiap video. Tiap episode: manusia berbuat salah -> benda bereaksi dan berdebat (dua suara) -> satu fakta diperagakan -> akhir lucu. Dimulai satu episode contoh yang ditulis Claude, seperti cara Senter.

## 24 Des 2026 05.10–05.20 WIB — penilaian dua video Senter; ACUAN ASLI gaya 3D akhirnya tercatat

- **Pemilik menilai**: Ayah Sudah Pulang "bagus" (ia mengenali latar hidupnya sendiri di cerita itu dan tertawa); Klakson Bapak "lumayan". Keduanya disimpan di antrean.
- **Acuan asli gaya 3D menurut pemilik: akun TikTok @kacaurus.** Nama ini belum pernah tertulis di berkas .md mana pun di repo, jadi pembangunan 3D melenceng menjadi "benda membongkar fakta". WAJIB dibaca sebelum menyentuh gaya 3D lagi.
- **Yang terlihat dari Kacaurus** (24 Des): TikTok 4,4 juta pengikut, 42,7 juta suka. YouTube menurut Playboard: 256 ribu pelanggan, 81,3 juta tayangan, 127 video. Isinya komedi keluarga dengan tokoh tetap (remaja, ayah, ibu, kakak), masalah rumah sehari-hari, kejutan di akhir; satu cerita dibagi tiga bagian di malam yang sama, versi lengkap besok siang. Contoh video 32 detik: 728 ribu suka, 36 ribu dibagikan. Banyak akun tiruannya.
- **Belum dibedah**: tempo, suara, dan bahasa gambarnya (TikTok meminta tanggal lahir/masuk akun; tidak diteruskan). Perlu berkas video dari pemilik.
- **Pendapat Claude ke pemilik**: pasar "benda membongkar fakta" sepi karena sudah banyak dicoba dan sedikit yang menonton, jadi jangan diteruskan. Mesin 3D tetap dipakai, isinya diganti cerita keluarga lucu. Pembeda: ceritanya dituturkan benda di rumah yang menyaksikan, sehingga nama Pojok Bersuara tetap cocok dan tidak meniru tokoh Kacaurus. Ini menggantikan usul "penghuni tetap" 24 Des 05.00. MENUNGGU keputusan pemilik; belum ada kode.

## 24 Des 2026 06.06 WIB — produksi Satir 06.00 berhasil
- Run 51458999309: mode keseharian ("Tanggal muda: makan enak. Tanggal tua: makan mie."), 22,6 dtk, singkron lolos, selesai dalam 4 menit. Kekhawatiran kuota habis sejak 04.21 tidak terjadi. Tidak perlu produksi susulan.

## 24 Des 2026 05.20–07.45 WIB — Pojok Bersuara diatur ulang: cerita keluarga lucu yang dituturkan benda (izin pemilik: "aku setuju perubahan arah", "kerjakanlah perubahannya")

- **Keputusan pemilik**: arah baru disetujui. Nama Pojok Bersuara memang sengaja tanpa kata "benda" supaya temanya bisa umum. Kemiripan Ayah Sudah Pulang dengan hidupnya "gak masalah".
- **Acuan dibedah** dari video kiriman pemilik (Kacaurus, 2 menit, 23,8 juta tayangan di TikTok menurut pemilik): 39 potongan gambar (±3 detik), ±1,85 kata per detik, 45 jeda pendek total 20 detik, dua suara, masalah di kalimat pertama, bukti konkret disorot dari dekat, tersangka dipersempit, ditutup "BERSAMBUNG". Resep ini dicatat di `studio-v8/mesin3d/film/BACA.md`.
- **Mesin baru** `studio-v8/mesin3d/film/` (mesin 3D lama tidak diubah): 4 anggota keluarga bersendi dengan muka hidup, kucing, kulkas pencerita yang bisa dibuka, dapur utuh, jalan depan rumah, 18 perbuatan, kamera per kalimat, latar kabur, siang/malam. Ciri sendiri: kamera mengintip dari dalam kulkas; boneka kain bulat tanpa garis tepi.
- **Suara dan musik**: `suara-rumah.js` (pencerita + satu tokoh dalam satu permintaan), `suasana-rumah.js` (musik gubahan sendiri yang berhenti di jeda lucu), 6 bunyi rumah baru di `audio.js`.
- **Episode contoh** `contoh/film-kue.json` "Siapa yang Makan Kue Ibu?": 32 kalimat, 154 kata, 42 potongan. Ditulis Claude.
- **Uji sebelum produksi**: Satir lama vs baru sama persis; 21 bunyi dan 5 musik lama sama persis; uji-satir, uji-stok, uji-3d 0 gagal; jalur produksi lolos dengan suara tiruan.
- **Produksi berhasil** run 51469351722, video `v2612240705gdu`, terkirim ke Telegram: 82,0 dtk, 42 potongan, 1080x1920, -14,2 LUFS, singkron lolos (130/154 kata), narator ±120 Hz dan Ibu ±230-350 Hz (dua suara jelas berbeda). Semua potongan dilihat dari video jadi. Suara TIDAK bisa didengar Claude: intonasi dan kelucuan ucapannya menunggu telinga pemilik.
- **Dua masalah yang ditemukan dan dibereskan**: (1) run 51459933447 kehabisan batas 50 menit karena render ±1 bingkai/dtk di server: penghalus tepi diganti cara murah, batas waktu jadi 90 menit, render sekarang 28 menit; (2) jeda komedi sempat jatuh di tempat yang salah karena disisipkan sebelum waktu kata pasti: sekarang `rapatkan` + `susunJeda` di `suara-rumah.js` bekerja sesudah pengenal suara, hanya di hening asli. Rekaman suara disimpan per job, jadi mengulang render tidak memakai jatah suara.
- **Kesalahan Claude**: run 51469216166 terlanjur dijalankan dengan galat sintaks, dibatalkan dalam satu menit (tidak memakai jatah suara).
- Jatah suara kunci utama terpakai untuk ini: 2.
- Cabang `fitur/pojok-cerita` (dari `fitur/wadah-tampilan`, jadi memuat semua isinya), BELUM digabung ke `main`.
- **Jangan tekan "Revisi"** untuk video ini di Telegram: tombol itu masih memanggil penulis 3D lama (benda membongkar fakta).

### Berikutnya untuk Pojok Bersuara (sesudah pemilik menilai)
1. Diterima: tulis stok cerita (seperti Senter), tambah tempat (ruang tamu, warung, sekolah), pencerita lain (jam dinding, TV, motor), lalu penulis otomatis yang memilih gerak dan kamera dari daftar yang ada.
2. Antrean Pojok Bersuara masih berisi Bantal dan Telur dari konsep lama: usul dikeluarkan dari daftar, perlu izin pemilik.
3. Batas henti yang disepakati sebagai usul: tayangkan 10-15 video; bila tetap sepi, gaya ini dihentikan.
4. Tombol Revisi untuk cerita film harus memakai naskah yang sama (seperti cerita stok Senter).

## 24 Des 2026 11.46–12.35 WIB — Pojok Bersuara: konsep serial dan tokoh utama Karin
- **Pemilik menilai konsep**: karakternya paling kuat dibanding gaya lain; modelnya serial (tokoh dan lingkungan tetap, masalah berganti) dengan sudut pandang benda sebagai narator. Isi video contohnya belum dikomentari.
- **Diputuskan bersama**: narator tetap tulang cerita, tokoh hanya nyeletuk pendek; narator TIDAK hanya kulkas, benda berganti menurut tempat (usul Claude: suaranya tetap satu); satu tokoh bernama untuk merek jangka panjang: **Karin**, si Kakak. Yang lain tetap Bapak, Ibu, Adik.
- **Rupa Karin (pilihan pemilik dari tiga contoh)**: kuncir dua panjang, baju pink tua, motif hati, dua gigi depan atas ompong. Adik laki-laki, lebih kecil, gigi utuh. Baju Ibu jadi hijau supaya tidak berdekatan dengan pink Karin.
- **Batas**: Karin tokoh boneka; jangan menambahkan foto, suara, atau cerita pribadi orang sungguhan. Ompongnya hal menggemaskan, bukan bahan ejekan.
- **Kode** (cabang `fitur/pojok-cerita`): tokoh `karin`, ukuran badan per tokoh (`skala`), emosi `nyengir`, alis `senang` dibuat lebih ramah, chip subtitle KARIN, suara sementara Leda.
- **Diuji**: 42 potongan episode contoh digambar ulang tanpa galat; Karin dicoba di 7 adegan dapur dan satu foto keluarga. Belum: Karin berjalan, bergerak dalam video, dan suaranya.
- Video contoh di Telegram masih memakai Kakak remaja dan baju Ibu merah.

## 24 Des 2026 12.22–12.45 WIB — Pojok Bersuara: musik diturunkan, gambar untuk cerita ke depan dilengkapi
- **Pemilik menilai episode contoh "Siapa yang Makan Kue Ibu?"**: "aku oke, cuma bgm terlalu mendominasi, ... ukuran pasnya juga belum tau", lalu meminta kebutuhan gambar dilengkapi untuk ke depan.
- **Musik**: terukur di video itu musik hanya 15 dB di bawah suara saat orang bicara dan 10 dB saat jeda. `volBgm` untuk cerita film diturunkan 0,55 ke **0,2** (24 dB dan 19 dB di bawah suara). Contoh tiga tingkat (0,3 / 0,2 / 0,13) dikirim ke pemilik; pilihannya BELUM dijawab. Campuran gaya lain terbukti tidak berubah (berkas hasil sama persis).
- **Tempat baru (7)**: ruang tamu, kamar Karin dan Adik, kamar Bapak-Ibu, teras, halaman jemuran, warung, kelas; siang dan malam; hujan untuk yang di luar. Bersama dapur dan jalan jadi 9.
- **Pencerita baru (12)**: TV, jam dinding, kipas, sandal, motor, tas sekolah, celengan, magic com, sapu, bantal, HP, lemari. Bersama kulkas jadi 13.
- **Tamu (7)**: Nenek, Kakek, Bu RT, Bu Guru, Bu Warung, kurir, teman; ditambah ayam. **Baju ganti (7)**: Karin sekolah/tidur/hujan, Adik tidur, Bapak sarung/kerja, Ibu pergi.
- **Gerak** jadi 48 (duduk, bersila, tidur, lari, salim, menangis, naik motor, detektif, dll.), **emosi** 24, **barang** 43.
- **Uji otomatis baru** `mesin3d/film/uji-film.js`: 218 gambar, 0 gagal. Episode contoh digambar ulang 42 potongan: utuh. `uji-satir` 0 gagal. Waktu render tiap tempat setara dapur (0,6-0,9 dtk per bingkai di sesi ini).
- **Belum**: belum ada video bergerak yang memakai gambar baru ini (baru dicek per bingkai), suara tamu belum dipilih, penulis otomatis belum ada, tombol Revisi untuk cerita film belum disambungkan.
- Panduan pemakaian: `mesin3d/film/BACA.md`. Cabang `fitur/pojok-cerita`, belum digabung ke `main`.

## 24 Des 2026 15.12–16.35 WIB — Senter: 8 video diproduksi, antrean Sorot Misteri berisi 11 video final
- **Produksi (cabang `fitur/wadah-tampilan`, satu per giliran), semua singkron lolos dan tiap gambar dilihat:**

| Cerita | Video | Durasi | Run |
|---|---|---|---|
| Kak, Sudah Tidur? | `v2612241513fd3` | 66,7 | 51543166680 |
| Lubang Kunci (Piring Bapak 2) | `v2612241522wu3` | 73,8 | 51544594025 |
| Sendok Kiri (Piring Bapak 3) | `v2612241529bsx` | 79,6 | 51545795431 |
| Dua Ketukan | `v26122415518v9` | 87,8 | 51549315941 |
| Adik Pulang (1) | `v261224160080s` | 65,7 | 51550725191 |
| Jangan Dibuka (2) | `v26122416050db` | 64,7 | 51551696383 |
| Ujung Baju (3) | `v2612241611v9f` | 68,2 | 51552650499 |
| Cucu Kelima | `v26122416188b6` | 81,0 | 51553822225 |

- **Label "Lanjutan: ..." , "Bersambung...", dan "Tamat" terbukti tampil di video jadi.**
- **Dua rekaman pertama diulang**: Dua Ketukan (run 51546809898) kena HTTP 503 saat rekaman dua suara, jatuh ke cara cadangan satu suara dan jadi 90,3 dtk; Adik Pulang (run 51548083245) rekaman dua suaranya dibuang karena dianggap terlalu panjang (72,7 dtk untuk 91 kata) dan jadi satu suara.
- **Perbaikan** (`pipeline/produksi.js`, hanya kena Senter): batas durasi sekarang menghitung penutup 3,6 dtk; rekaman per babak diberi batas panjang yang lebih longgar. Gambar: pose `peluk_anak` (tangan Ibu di Adik Pulang tadinya melayang lewat di atas Adik).
- **Kesalahan Claude**: komentar `//` di tengah baris sempat membuat `produksi.js` di cabang ini gagal dibaca (kejadian ketiga). Ketahuan sebelum ada produksi yang memakainya. Aturan: komentar sisipan selalu `/* */`, dan simpan hanya bila `node --check` lolos (sambung dengan `&&`, bukan `;`).
- **Antrean dirapikan** (run 51555755921, `stok/rapikan-senter-24des-b.json`): 6 keluar dari daftar tanpa hapus berkas (4 versi lama + 2 rekaman satu suara), sisa 11: delapan di atas, Piring Bapak 1 (`v2612232205c9k`), Ayah Sudah Pulang (`v2612240318wws`), Klakson Bapak (`v26122403250hk`).
- Suara belum didengar manusia untuk 8 video ini. Jatah suara Senter terpakai ±11 sejak 15.00; tidak ada 429.
- Kesebelas cerita stok sudah menjadi video; stok naskah yang belum diproduksi: 0. Berikutnya menulis cerita baru sampai 30.
- **Cabang**: semua perbaikan ini sudah digabung ke `fitur/pojok-cerita`. Mulai sekarang **satu cabang aktif saja: `fitur/pojok-cerita`** (memuat seluruh isi `fitur/wadah-tampilan`).

### Serah terima (baca ini dulu di sesi baru)
**Keadaan**: `main` = Worker v8.19.0, tidak berubah kode hari ini. Cabang aktif `fitur/pojok-cerita`, semua sudah di-push. Akun aktif dan autopilot Senter/3D MATI; hanya pemilik yang menyalakan. Satir 06.00 hari ini berhasil.

**Langkah pertama**: jadwal retensi Satir (3 Jan 2027 16.07, `trig_01BG4UZQuH1y7zVD7iaTeD9X`) milik sesi ini. Buat penggantinya di sesi baru, lalu hapus yang lama. Jangan menyentuh jadwal Petualangan Pintar.

**Menunggu jawaban pemilik**:
1. Musik Pojok Bersuara: pilihan 1, 2, atau 3 (`volBgm` 0,3 / 0,2 / 0,13; terpasang 0,2).
2. Narator episode pertama Karin: sandal, TV, atau benda lain.
3. Penilaian 8 video Senter baru di Telegram.

**Pekerjaan berikutnya, berurutan**:
1. Pojok Bersuara episode pertama Karin: tulis naskah, tunjukkan ke pemilik, sesudah setuju baru dibuat videonya. Format dan daftar gambar: `mesin3d/film/BACA.md`; contoh: `contoh/film-kue.json`. Uji gerak Karin dan pilih suaranya (sementara Leda). Jangan menulis di repo hal pribadi keluarga pemilik.
2. Diterima: stok cerita keluarga, tombol Revisi untuk cerita film, lalu penulis otomatis.
3. Senter: cerita baru sampai 30.
4. Gabung `fitur/pojok-cerita` ke `main` (perlu izin pemilik; `audio.js`, `produksi.js`, `storyboard.js`, `kejadian.js`, dan workflow ikut berubah; uji Satir lama vs baru dulu).
5. Antrean Pojok Bersuara masih berisi Bantal dan Telur (konsep lama): usul dikeluarkan, perlu izin.
6. `GEMINI_API_KEY_3D` dicoba lagi ±25 Des. Posting percobaan Sorot Misteri: YouTube Pribadi, Facebook mati.

**Belum teruji**: gambar baru Pojok Bersuara di video bergerak; stok otomatis (autopilot) Senter di mesin sungguhan.

## 24 Des 2026 16.43–16.50 WIB — sesi baru mengambil alih; draf naskah episode pertama Karin (belum ada kode mesin yang diubah)
- **Jadwal retensi Satir dipindah**: pengganti `trig_01VxsCqXw7zS2oxPtzwKmfia` (3 Jan 2027 16.07) dibuat dulu, lalu `trig_01BG4UZQuH1y7zVD7iaTeD9X` dihapus. Jadwal Petualangan Pintar tidak disentuh.
- **Draf naskah** `studio-v8/contoh/film-sandal.draf.md` (cabang `fitur/pojok-cerita`): "Siapa yang Nyolong Sandal Bapak?", 30 kalimat, 150 kata, perkiraan 79 detik (dihitung, belum direkam). Pencerita: sandal kiri Bapak (USUL Claude, pemilik belum memilih). Yang berucap hanya Karin. MENUNGGU persetujuan pemilik; sesudah setuju baru dibuat videonya.
- **Gerak Karin diuji** di gambar bergerak (8 adegan, 32 bingkai, 0 galat): jalan sambil memakai kaca pembesar, lari, jongkok, angkat kaki, bicara; semuanya wajar dilihat. Suaranya belum diuji.
- **Temuan**: dengan jas hujan, kuncir Karin tidak kelihatan sehingga ia seperti anak lain. Dibetulkan sebelum videonya dibuat.
- Masih menunggu pemilik: pilihan musik (0,3 / 0,2 / 0,13), penilaian 8 video Senter, izin mengeluarkan Bantal dan Telur dari antrean.

## 24 Des 2026 16.47–17.40 WIB — obrolan arah studio: empat poin DISEPAKATI pemilik (belum ada yang dikerjakan)
**Jawaban atas pertanyaan sesi lama**: musik Pojok Bersuara pilihan 2 (`volBgm` 0,2, sudah terpasang); narator dan naskah episode pertama Karin diserahkan ke Claude (jadi sandal, draf `film-sandal.draf.md` boleh dilanjutkan jadi video); 8 video Senter diterima, tidak diubah. Bantal dan Telur dikeluarkan dari antrean (tanpa hapus berkas) supaya kanal penuh karakter baru sejak awal.

**Senter, untuk series BERIKUTNYA saja**: awal bagian 2, 3, dst. menampilkan tulisan "Bagian 2" (judul series kecil di bawahnya), hilang sesudah ±3 detik. Akhirnya tetap "Bersambung...".

1. **Produk dan wadah dipisah.** Yang dipilih di studio adalah produk; nama dalam kurung mengikuti akun yang tersambung: Satir (Setengah Sadar), Senter (Sorot Misteri), Keluarga Karin (Pojok Bersuara). Akun dilepas = "(belum tersambung)": produksi dan stok tetap jalan, hanya posting berhenti. Nama akun, akhiran judul, dan tagar ditempel saat posting. Di dalam video dipakai nama produk; **video Karin polos** (tulisan POJOK BERSUARA di pojok dihilangkan; kertas judul, subtitle, dan label KARIN tetap).
2. **Mesin dan produk dipisah.** Mesin = pekerjaan umum; tiap produk satu folder (tokoh, gaya, aturan naskah, musik, stok). Tanda selesai: satu produk contoh bisa jadi video tanpa mengubah berkas produk lain, lalu dibuang.
3. **Mesin belajar sendiri tiap minggu, per produk.** Satu perubahan per minggu, dicek minggu berikutnya, turun = dikembalikan sendiri; satu pesan Telegram, tidak perlu dijawab. Boleh sendiri: jenis hook, panjang video, porsi topik, jam tayang. Harus izin: tokoh, gaya gambar, suara, batas isi aman, jumlah posting per hari. Angka tiap video disimpan permanen (tampilan Terposting tetap 40 per akun). Filter pelajaran: video baru atau penonton sedikit belum dihitung; video yang meledak karena beritanya dinilai terpisah. Filter tampilan Terposting: Terbaru, Paling ramai, Paling lama ditonton, Paling cepat ditinggal. Mulai dari Satir, sesudah hasil 3 Jan 2027.
4. **Repo dibereskan, tetap PUBLIK** (rencana pindah ke repo utama privat DIBATALKAN karena menit render gratis). Repo v6 dibiarkan apa adanya.
   - Cabang yang seluruh isinya ada di `main` dihapus; cabang percobaan diberi tag arsip dulu, baru dihapus.
   - `studio-v7` dan `tes-rig` masuk folder arsip; riwayat lama dipindah ke berkas arsip.
   - Video, naskah stok, dan resep penulisan tiap produk dipindah ke satu repo privat; hasil cadangan produksi di Actions dimatikan. Selesai SEBELUM akun Senter dan Karin diaktifkan.
   - Cadangan rutin kode dan naskah di luar GitHub (misalnya Google Drive pemilik).
   - Risiko yang sudah disampaikan: aturan GitHub Actions membatasi mesin gratis untuk keperluan proyek perangkat lunak di repo itu, jadi render video harian termasuk wilayah abu-abu; akibat terburuknya akun dibatasi. Karena itu tempat render dibuat mudah dipindah. Studio tidak boleh dijual sebagai layanan yang berjalan di GitHub Actions.

**Urutan yang disampaikan ke pemilik**: video pertama Karin -> pemisahan mesin/produk/wadah untuk Karin dan Senter + tampilan baru -> Satir paling akhir, pemilik dikabari sebelum digabung ke `main`. Waktu pengerjaan diserahkan ke Claude.

## 24 Des 2026 17.42–18.00 WIB — obrolan lanjutan: batas mandiri, gaya 4, hak cipta Karin, jadwal tayang (DISEPAKATI, belum dikerjakan)
5. **Studio harus bisa jalan tanpa Claude paling lambat 12 Jan 2027.** Ini patokan utama; kalau waktu mepet, yang dikorbankan pemisahan dan beres-beres repo, bukan kemandirian.
   - s.d. 28 Des: video pertama Karin, repo privat untuk video dan naskah, cadangan di luar GitHub.
   - 29 Des - 4 Jan: penulis otomatis Karin, stok cerita, pemisahan mesin/produk/wadah.
   - 5 - 8 Jan: autopilot Senter dan Karin (dinyalakan pemilik), Satir mulai belajar sendiri.
   - 9 - 12 Jan: tanpa fitur baru; studio jalan sendiri, Claude hanya mengamati dan menutup yang bocor.
   - Wajib: jalan cadangan saat gagal + kabar Telegram berbahasa biasa, buku panduan pemilik ("kalau muncul ini, lakukan ini"), panduan teknis untuk AI/programmer lain.
   - Kalau penulis otomatis Karin belum layak pada 4 Jan: dialihkan ke membuat stok sebanyak mungkin, Karin tayang 2-3 kali seminggu.
6. **Gaya 4 (suara alam, `IDE-GILA.md`) jadi produk percobaan** untuk membuktikan poin 2, dikecilkan: satu rekaman hujan (suara 5 menit, video 1 menit, direkam pemilik), jadi satu video 1 jam, diunggah Pribadi. Menunggu rekaman pemilik. Mengalah bila Karin molor.
7. **Hak cipta Karin** (Claude bukan pengacara): bahan di dalamnya buatan sendiri; huruf OFL/Apache. DJKI tidak mencatat karya yang murni buatan AI, tetapi karya dengan kontribusi manusia yang signifikan bisa dilindungi; pencatatan hak cipta Rp0 sejak 30 Nov 2026. Rencana, tidak mendesak: pemilik menggambar tokoh dengan tangan (bertanggal hari menggambar), dicatatkan dengan menyebut jujur AI sebagai alat bantu; Claude menyiapkan lembar tokoh dan deskripsi sebelum 12 Jan; model Karin ikut pindah ke repo privat; merek "Keluarga Karin" belakangan. README diberi kalimat hak cipta. Dari acuan hanya cara bercerita yang ditiru, bukan tokoh atau gambar.
8. **Target tayang**: Senter 29 Des pukul 21.00 (11 video siap; syarat: repo privat selesai, satu uji posting Pribadi lolos, pemilik yang menyalakan). Karin 5 Jan pukul 20.00, sesudah minimal 5 episode diterima. TikTok manual: Satir dan Karin dulu, Senter bila sempat.
9. **Jadwal mingguan Senter dan Karin**: Senin-Sabtu satu Shorts, Minggu satu video panjang (rekap minggu itu) dengan pembuka, penghubung, dan penutup, bukan ditempel saja. Senter mulai dari series yang sudah lengkap. Jalur unggah video panjang dipakai bersama gaya 4. Dua Shorts sehari = kemungkinan tahap berikutnya, dibuat sebagai setelan, tetap perlu izin pemilik.

## 24 Des 2026 18.00–19.10 WIB — episode pertama Karin jadi; suara anak dipilih; antrean Pojok Bersuara dirapikan
- **Keputusan tambahan pemilik**: cerita ini tentang SEKELUARGA, bukan Karin saja; sasarannya umum, bukan anak (masalahnya masalah orang dewasa; semua video tetap ditandai "bukan khusus anak"). Kira-kira 2 dari 6 episode seminggu bertumpu pada Karin.
- **Ketergantungan pada Google** (disampaikan ke pemilik, usul belum dijawab tegas): cadangan penulis naskah lewat Cloudflare Workers AI, stok minimal 10 video per produk, YouTube tidak bisa diganti.
- **Suara dipilih pemilik**: Karin = Leda naik 16%, Adik = Achernar naik 26% (kiriman pertama; Adik perlu dipastikan lagi sebelum ia pertama kali bicara). Alat: `pipeline/uji-tokoh.js`. Bu RT, Bu Guru, Bu Warung, kurir, teman belum punya suara.
- **Episode "Siapa yang Nyolong Sandal Bapak?"** `contoh/film-sandal.json`: run 51574397289, video `v2612241822u8v`, 81,4 dtk, 32 kalimat, 41 potongan, -13,8 LUFS, singkron lolos (141/156 kata), Karin ±300-430 Hz dan pencerita ±115 Hz. Tiap potongan dilihat dari video jadi. Suara TIDAK bisa didengar Claude. MENUNGGU penilaian pemilik di Telegram. Render 37 menit.
- **Mesin film** bertambah: sandal satuan/kembar/mengapung, sandal dipakai di kaki, selokan berair, jejak kaki, struk, ranting, gerak `injak`, mata besar, suara hujan. Nama kanal di gambar dihapus. Kategori YouTube 3D dari Pendidikan jadi Komedi (di cabang).
- **Aturan kamera tokoh anak** ditulis di `mesin3d/film/BACA.md` (wajib dipatuhi juga oleh penulis otomatis).
- **Antrean Pojok Bersuara**: Bantal dan Telur keluar tanpa hapus berkas (run 51574477067), tersisa `v2612240705gdu` (Kue Ibu; masih memakai Kakak remaja dan baju Ibu merah, jadi belum memakai rupa baru).
- **Senter**: label "Bagian N" tampil 3 detik lalu hilang, untuk series berikutnya (dicek di gambar uji). Video yang sudah jadi tidak diubah.
- **Uji**: uji-film 226 gambar 0 gagal; Satir `main` vs cabang sama persis (dicek sebelum perubahan label Senter); uji-satir dan uji-stok 0 gagal.
- Jatah suara kunci utama terpakai: 4 (3 contoh tokoh, 1 episode).

### Serah terima (baca ini dulu di sesi baru)
**Keadaan**: `main` = Worker v8.19.0, kode tidak berubah. Cabang aktif `fitur/pojok-cerita`, semua sudah di-push. Autopilot Senter/3D dan kedua akun MATI. Arah yang disepakati: poin 1-9 di dua bagian 24 Des sore di atas; **batas mandiri 12 Jan 2027**.
**Jadwal**: retensi Satir `trig_01VxsCqXw7zS2oxPtzwKmfia` (3 Jan 2027 16.07) milik sesi ini; sesi baru membuat pengganti dulu lalu menghapus yang lama. Jangan menyentuh jadwal Petualangan Pintar.
**Menunggu pemilik**: penilaian video sandal; suara Adik kiriman pertama atau kedua; rekaman hujan untuk percobaan gaya 4 (tidak mendesak); verifikasi 2 langkah akun Google.
**Berikutnya, berurutan**:
1. Repo privat untuk video, naskah stok, dan resep (syarat sebelum akun Senter/Karin aktif). Perlu token GitHub yang bisa membaca repo itu dari workflow dan Worker; jelaskan langkahnya ke pemilik.
2. Uji posting Sorot Misteri dengan privasi Pribadi, target tayang 29 Des pukul 21.00.
3. Episode Karin berikutnya (yang kedua bertumpu pada Bapak), lalu penulis otomatis cerita film. Tombol Revisi untuk cerita film belum disambungkan.
4. Pemisahan mesin, produk, wadah; tampilan baru dan filter Terposting; rekap mingguan; mesin belajar sendiri sesudah 3 Jan; cadangan di luar GitHub; beres-beres cabang.

## 24 Des 2026 19.36–19.45 WIB — pemilik menemukan kata tersendat di video sandal; penyebab dibetulkan; SERAH TERIMA
- **Temuan pemilik**: 1.01 "dica...ri" dan 1.17 "nye...ker". Penyebab: waktu kata dari pengenal suara bergeser sampai ±0,3 dtk menjelang akhir, sehingga jeda cerita disisipkan saat kata belum selesai (±10 tempat).
- **Perbaikan** `pipeline/suara-rumah.js`: `kunciBatas` memasangkan tiap batas kalimat dengan hening yang benar-benar ada di rekaman, lalu waktu kata digeser mengikuti; `susunJeda` hanya menyisipkan jeda di hening itu; `periksaPotong` mencatat titik yang perlu didengar di catatan produksi. Uji: rekaman episode ini (disusun ulang dari MP3) 46/46 batas terkunci, 0 potongan; 30 cerita acak 0 dari 390 jeda jatuh di tengah kata. Belum diuji di produksi sungguhan sampai run di bawah selesai.
- **Render ulang** run 51586675006 (job `film-sandal-1`, rekaman suara yang sama, seharusnya tanpa jatah suara), dimulai ±19.39, selesai ±20.20. Belum diperiksa saat sesi ditutup.

### Serah terima (baca ini dulu di sesi baru; menggantikan serah terima 19.10)
**Keadaan**: `main` = Worker v8.19.0, kode tidak berubah. Cabang aktif `fitur/pojok-cerita`, semua sudah di-push. Autopilot Senter/3D dan kedua akun MATI. Arah yang disepakati ada di dua bagian "obrolan" 24 Des sore (poin 1-9); **batas mandiri 12 Jan 2027**.
**Jadwal**: retensi Satir `trig_01VxsCqXw7zS2oxPtzwKmfia` (3 Jan 2027 16.07) milik sesi lama; buat penggantinya dulu, lalu hapus yang lama. Jangan menyentuh jadwal Petualangan Pintar.

**Langkah pertama: periksa run 51586675006**
1. Di catatannya harus ada "rekaman tersimpan", "batas terkunci ke hening", dan "pemeriksa jeda". Unduh hasilnya, ukur jeda di `narasi-diagnosis.mp3` (terutama kata "dicari", "baru", "sandal", "nyeker"), dan lihat beberapa bingkai.
2. Bila baik: keluarkan versi lama `v2612241822u8v` dari antrean lewat `stok/rapikan-*.json` + workflow posting `video_id=rapikan-...`. Daftar `tetap` HARUS memuat video baru dan `v2612240705gdu` (Kue Ibu). Kabari pemilik.

**Menunggu pemilik**: penilaian versi baru (suara Karin, jeda lucu, musik); suara Adik nomor 2 dari kiriman pertama atau kedua (terpasang yang pertama); "Kue Ibu" dibuat ulang dengan Karin atau dikeluarkan (saran: dibuat ulang); rekaman hujan (tidak mendesak); verifikasi 2 langkah akun Google. Tombol Revisi untuk cerita film JANGAN dipakai, masih memanggil penulis lama.
**Berikutnya, berurutan**: nomor 1-4 di serah terima 19.10 (repo privat, uji posting Sorot Misteri Pribadi dengan target tayang 29 Des 21.00, episode Karin berikutnya dan penulis otomatis, lalu pemisahan mesin/produk/wadah dan sisanya).

## 24 Des 2026 20.29–20.55 WIB — video sandal versi jeda rapi lolos; kode gudang privat jadi (belum dinyalakan)
- **Jadwal diambil alih**: retensi Satir sekarang `trig_01HLTqjnCrTwXQ2yFnSH4eyU` (3 Jan 2027 16.07); `trig_01VxsCqXw7zS2oxPtzwKmfia` dihapus sesudahnya.
- **Run 51586675006 diperiksa**: video `v2612241939j6q`, 81,5 dtk, -13,8 LUFS, rekaman lama terpakai (tanpa jatah suara), 46/46 batas terkunci, pemeriksa jeda bersih. Diukur ulang TERPISAH dari mesin (`alat/cek-jeda.py`, pengenal suara di sesi Claude): versi lama 15 jeda jatuh di dalam kata, versi baru 1 dan itu jeda koma yang wajar ("Sorenya, | hujan lagi"). "dicari" terbaca utuh di kedua versi, "nyeker" terbaca "nyekir" (di versi lama terputus "nyek"). Gambar dilihat dari 40 bingkai: utuh. Telinga manusia tetap penentu: MENUNGGU pemilik.
- **Antrean Pojok Bersuara** (run 51595521676): versi lama `v2612241822u8v` keluar tanpa hapus berkas; sisa `v2612241939j6q` dan `v2612240705gdu`.
- Posting Satir 19.00 berhasil (YouTube dan Facebook).
- **Gudang privat** (cabang `fitur/pojok-cerita`, Worker di cabang v8.20.0): `pipeline/gudang.js`, `isi.js`, `simpan-periksa.js`. Mati sampai rahasia `GUDANG_TOKEN` diisi; selama kosong semuanya seperti sekarang. Sesudah diisi: video dan sampul ke rilis repo privat `studio-gudang`, naskah stok dibaca dari sana, cadangan produksi di Actions berhenti (diganti berkas pemeriksaan di repo privat), naskah Senter/Karin tidak lagi tercetak di catatan umum. Token rusak: Satir tetap jalan lewat gudang lama + peringatan bot; Senter/Karin gagal dengan pesan jelas. Cara pakai: `PERAWATAN.md` bagian "Gudang privat".
- **Uji**: gudang 30 lolos (GitHub tiruan); Worker lama vs baru untuk Satir 3.054 langkah beda 0; sorot, auto, antrean, awal, ide, uji-stok lolos; uji-satir 0 gagal; susunan Satir `main` vs cabang sama persis; produksi uji lokal selesai; alur kerja sah di GitHub (run 51596474021). BELUM diuji dengan repo privat sungguhan.
- **Ukuran masalah sekarang**: 204 berkas (±1 GB) di rilis publik dan 100 cadangan produksi masih bisa diunduh orang.
- **Batas yang harus diketahui pemilik**: naskah yang sudah pernah ada di repo publik tetap ada di riwayat git walau berkasnya dipindah. Menghapusnya berarti menulis ulang riwayat; belum dibahas.

### Serah terima (baca ini dulu di sesi baru; menggantikan serah terima 19.45)
**Keadaan**: `main` = Worker v8.19.0, kode tidak berubah. Cabang aktif `fitur/pojok-cerita` siap digabung (gabungan bersih, uji Satir sama persis), MENUNGGU izin pemilik. Autopilot Senter/3D dan kedua akun MATI. Batas mandiri 12 Jan 2027.
**Jadwal**: `trig_01HLTqjnCrTwXQ2yFnSH4eyU` milik sesi ini; sesi baru membuat pengganti dulu lalu menghapus yang lama. Jangan menyentuh jadwal Petualangan Pintar.
**Menunggu pemilik**: (1) repo `studio-gudang` privat + README, akses GH_TOKEN ditambah, rahasia `GUDANG_TOKEN`, akses GitHub Claude ke repo itu; (2) izin gabung ke `main`; (3) penilaian video sandal; (4) Kue Ibu dibuat ulang dengan Karin atau dikeluarkan (saran: dibuat ulang); (5) suara Adik kiriman pertama atau kedua; rekaman hujan (tidak mendesak); verifikasi 2 langkah Google.
**Berikutnya, berurutan**:
1. Sesudah token dan gabung: `{"cekGudang":true}` harus `tulis:true, worker:true` -> `{"pindahGudang":"salin"}` -> cek pemutaran di studio -> `{"pindahGudang":"hapus"}` -> pindahkan naskah stok Senter dan film ke repo privat.
2. Uji posting Sorot Misteri Pribadi, target tayang 29 Des 21.00.
3. Episode Karin kedua (bertumpu pada Bapak), lalu penulis otomatis cerita film; tombol Revisi untuk cerita film belum disambungkan (JANGAN dipakai).
4. Nomor 4 di serah terima 19.10.

## 24 Des 2026 21.00–22.00 WIB — gudang privat menyala; lutut menembus baju dibetulkan; kata sambung; ffmpeg macet
- **Pemilik**: repo `studio-gudang` (privat), `GUDANG_TOKEN`, akses GH_TOKEN, dan akses Claude selesai; mengizinkan gabung ke `main` ("ya", 21.13). Digabung: 20515ee, Worker v8.20.0. `cekGudang`: tulis true, worker true.
- **Penilaian pemilik**: video sandal tidak tersendat lagi, dibiarkan apa adanya. Dua temuan untuk ke depan: (1) lutut Karin menembus baju saat jongkok; (2) kurang kata penyambung antar adegan, penonton harus berpikir. Kue Ibu boleh dibuat ulang. "Kamu aturlah waktumu sendiri, apa apa yang bisa dikerjakan kerjakanlah, paralel juga gapapa."
- **Kain** (`mesin3d/film/rok.js`): rok, daster, sarung mengikuti paha dan didorong keluar dari kaki di SEMUA gerak (ternyata duduk, bersila, dan lari juga tembus). `uji-film.js` sekarang memeriksa 6.996 keadaan: tembus 0 mm, 0 gagal.
- **Aturan kata sambung** ditulis di `mesin3d/film/BACA.md` (berlaku juga untuk penulis otomatis nanti).
- **Kue Ibu versi Karin**: `studio-gudang/contoh/film-kue-karin.json`, 32 kalimat, 176 kata, 43 potongan; ditambah gambar lantai bersih supaya jelas kenapa tidak ada jejak. Run 51605702729.
- **Video lama disalin** ke repo privat (147 berkas, ±793 MB, sidik jari sama). Yang publik BELUM dihapus.
- **Kesalahan Claude**: penyalinan memunculkan lagi 16 video uji lama Senter (19-22 Des) di daftar, karena perapi menyimpan ulang indeks. Tidak ada yang berstatus antre. Dibetulkan di Worker v8.20.1 (cabang, BELUM dipasang; menunggu izin), rencana perapian `stok/rapikan-senter-24des-c.json` belum dibuat.
- **GitHub macet**: langkah "Pasang ffmpeg" menggantung 12 menit (run 51604396394, dibatalkan). Sekarang `alat/pasang-ffmpeg.sh`: apt dibatasi waktu, lalu cadangan dari PyPI (dites lokal). Baru di cabang.
- **Uji posting Sorot Misteri** (run 51606433989): BERHASIL ke YouTube sebagai Pribadi, videonya dibaca dari repo privat; Facebook dimatikan. `cek-akun`: ketiga akun YouTube dan Facebook tersambung baik. Kabar bot untuk uji sekarang tertulis UJI (cabang).
- **Naskah stok** Senter dan film disalin ke `studio-gudang`; yang di repo `tes` belum dihapus.
- **Draf episode 3** (Bapak, pencerita kipas): `studio-gudang/contoh/film-kipas.draf.md`. Perlu bahan baru di mesin: kipas terbongkar, baut, colokan, kabel, kepala kipas jatuh.

## 24 Des 2026 22.00–22.40 WIB — Kue Ibu versi Karin jadi; irama Satir diperlambat; berkas basi dihapus
- **Izin pemilik 21.55**: perbaikan digabung ke `main` (4f2b3c8, Worker v8.20.1) dan 16 video uji lama Senter keluar dari daftar. Antrean: Sorot Misteri 11, Pojok Bersuara 3 (sandal `v2612241939j6q`, Kue Ibu lama `v2612240705gdu`, Kue Ibu baru `v2612242140664`).
- **Izin pemilik 21.59, dihapus PERMANEN**: 147 salinan publik (sidik jarinya sama dengan yang privat) dan 36 video basi (108 berkas) di gudang privat. Sisa: publik 57 berkas (Satir), privat 14 video, semuanya lengkap. Video uji [UJI] Dua Ketukan sudah dihapus pemilik dari YouTube.
- **Kue Ibu versi Karin** run 51605702729: 88,0 dtk, 43 potongan, -14,0 LUFS, 40/40 batas terkunci, tidak ada kata terpotong, subtitle tengah selisih 0,03 dtk; tiap potongan dilihat. MENUNGGU penilaian. Render 45 menit (dulu 37; batas 90).
- **Pemilik: narator Satir terlalu ngebut** ("eh, apa tadi"). Terukur: Satir 2,74 kata/dtk, Karin 1,9, Kacaurus 1,85. Sebab: suara dipercepat 8% DAN jeda antar kalimat dipotong dari ±0,5 jadi 0,16 dtk. Pemilik memilih contoh ke-3 (paling pelan). **Satir v8.5**: tempo 0,93, jeda ±0,5, sebelum kalimat terakhir ±0,8, waktu kata dari pengenal suara, jeda hanya di hening asli. Uji 10 rekaman lama: 0 kata terpotong. Digabung (b91fddd, Worker v8.20.2), dipakai mulai produksi 25 Des 06.00.
- **Pembanding retensi 3 Jan**: bedakan v8.4 (irama lama) dan v8.5 (irama baru).
- **Satir akan dipoles** (pemilik setuju 22.20): dari daftar sindiran jadi satu cerita yang berjalan; efek perpindahan yang punya arti (pindah waktu/tempat = geser + wus di jeda; tempat sama = kamera mendekat; sebelum punchline = musik berhenti + satu bunyi), bukan acak. Dibuat SATU video contoh dulu, Satir harian tidak berubah sampai diterima. Naskah: `studio-gudang/contoh/satir-sabun.draf.md`.

### Serah terima (baca ini dulu di sesi baru; menggantikan yang 20.55)
**Keadaan**: `main` = cabang `fitur/pojok-cerita` = Worker v8.20.2. Gudang privat menyala. Autopilot Senter/Karin dan kedua akun MATI. Batas mandiri 12 Jan 2027. Naskah baru ditaruh di repo privat `studio-gudang` (perlu ditambahkan ke sesi).
**Jadwal**: retensi Satir `trig_01HLTqjnCrTwXQ2yFnSH4eyU` (3 Jan 2027 16.07) milik sesi ini; sesi baru membuat pengganti dulu lalu menghapus yang lama. Jangan menyentuh jadwal Petualangan Pintar.
**Langkah pertama**: periksa produksi Satir 25 Des 06.00 (yang pertama memakai irama baru): catatannya harus ada "irama satir: ... tidak ada kata yang terpotong", lalu ukur kecepatannya.
**Menunggu pemilik**: penilaian Kue Ibu baru (bila diterima, `v2612240705gdu` dikeluarkan dari daftar); suara Adik kiriman pertama atau kedua; rekaman hujan (tidak mendesak); verifikasi 2 langkah Google. Tombol Revisi untuk cerita film JANGAN dipakai.
**Berikutnya, berurutan**:
1. Contoh Satir gaya baru "Cuma Mau Beli Sabun" (sudah disetujui dibuat; kirim ke Telegram, jangan mengubah Satir harian).
2. Senter tayang 29 Des 21.00: uji posting Pribadi sudah LOLOS, 11 video siap; pemilik yang menyalakan akunnya.
3. Episode Karin ke-3 "Gini Doang Mah Gampang" (`studio-gudang/contoh/film-kipas.draf.md`), lalu penulis otomatis cerita film dan tombol Revisi.
4. Hapus naskah stok dari `tes` (salinannya sudah di `studio-gudang`); pemisahan mesin/produk/wadah; sisanya di serah terima 19.10. Cadangan produksi lama di Actions (publik) hilang sendiri paling lambat 31 Des.

## 24 Des 2026 22.30–23.01 WIB — contoh Satir cerita jadi; tangan dan barang tidak lagi menembus badan (cabang `ccr-841e0e66-68hiqd`)
- **Sesi ganda**: sempat ada dua sesi pembangun; yang satu dihentikan pemilik 22.46 sebelum menulis kode apa pun. Sesi ini satu-satunya pembangun.
- **Jadwal diambil alih**: retensi Satir `trig_011bvauNTRvy8pLEDJ5FacHh` (3 Jan 2027 16.07) dan pemeriksaan Satir irama baru `trig_01EkZbJaLBHdLZ5Sv5SFuHTv` (25 Des 06.50). Yang lama (`trig_01HLTqjnCrTwXQ2yFnSH4eyU` dan dua milik sesi yang dihentikan) sudah dihapus.
- **Contoh Satir "Niatnya Cuma Beli Sabun"** run 51618956781, video `v2612242253igf`, 33,9 dtk, profil baru `satir_cerita`: satu tokoh, empat tempat, kamera mendekat di tempat sama, geser + wus saat pindah, musik berhenti 24,8-27,9 dtk dengan satu bunyi tetes. Terukur: singkron lolos (55/62 kata), 9/9 batas di hening, 0 kata terpotong, -14,1 LUFS, musik benar-benar hening sebelum "Eh". Dikirim ke Telegram. MENUNGGU penilaian. Telinga manusia belum mendengar. Terpakai 1 jatah suara.
- **Satir harian tidak berubah**: susunan `main` vs cabang sama persis (59 baris), uji-satir dan uji-stok 0 gagal.
- Naskahnya baru ada di cabang kerja `studio-gudang`; untuk memproduksi ulang dari cabang, tambahkan sementara `ref: ccr-841e0e66-68hiqd` di langkah "Ambil naskah privat", atau gabungkan naskahnya ke `main` gudang dulu (perlu izin).
- **Keputusan pemilik 22.5x**: suara Adik = kiriman PERTAMA (Achernar naik 26%, memang sudah terpasang). Kue Ibu versi Karin dibiarkan apa adanya, walau ada dua cacat: gagang sapu menembus perut Bapak (0:35) dan tangan Bapak yang menunjuk tembus ke belakang kepala Adik (0:12). "Jangan kejadian lagi, detail kecil gini bisa merusak."
- **Sebab**: gagang sapu dibuat condong ke belakang; gerak menunjuk selalu meluruskan lengan penuh walau orangnya dekat. Pemeriksa lama hanya melihat kaki dan kain.
- **Perbaikan** `mesin3d/film/tembus.js`: tangan dan barang didorong keluar dari badan, kepala, dan hidung pemiliknya; tangan yang akan mengenai orang lain ditekuk. Sapu dan garuk kepala dibentuk ulang. Alat `alat/periksa-tembus.js`; render 3D memeriksa sendiri dan berhenti bila ada yang masuk 3 cm ke atas (dites dengan susunan yang sengaja salah).
- **Uji**: semua gerak x semua tokoh dan baju: 483 temuan jadi 0. Kue Ibu Karin 24 jadi 0, sandal 13 jadi 0. uji-film 226 gambar 0 gagal. Gerakan tangan tidak bertambah patah. Dilihat di gambar sebelum/sesudah. Belum dipakai di produksi penuh.
- **Belum diperiksa otomatis**: tembus dengan perabot, rambut, jubah, hewan; tetap dilihat dengan mata.

### Serah terima (baca ini dulu di sesi baru; menggantikan yang 22.40)
**Keadaan**: `main` tidak berubah (Worker v8.20.2). Pekerjaan baru di cabang `ccr-841e0e66-68hiqd` di `tes` dan `studio-gudang`, sudah di-push, BELUM digabung (perlu izin). Autopilot Senter/Karin dan kedua akun MATI. Batas mandiri 12 Jan 2027.
**Jadwal**: dua di atas milik sesi ini; sesi baru membuat pengganti dulu lalu menghapus yang lama. Jangan menyentuh jadwal Petualangan Pintar.
**Menunggu pemilik**: penilaian contoh Satir; izin gabung cabang; izin mengeluarkan Kue Ibu lama `v2612240705gdu` dari antrean; rekaman hujan (tidak mendesak); verifikasi 2 langkah Google. Tombol Revisi untuk cerita film dan Satir cerita JANGAN dipakai.
**Berikutnya, berurutan**: (1) 25 Des 06.50 periksa Satir irama baru; (2) Senter tayang 29 Des 21.00, pemilik yang menyalakan akunnya; (3) episode Karin ke-3 `film-kipas`, lalu penulis otomatis cerita film dan tombol Revisi; (4) hapus naskah stok dari `tes` (perlu izin), pemisahan mesin/produk/wadah, sisanya di serah terima 19.10.

## 24 Des 2026 23.05 WIB — digabung ke `main`; Kue Ibu lama keluar dari antrean (izin pemilik)
- **Digabung ke `main`** (Worker tidak berubah, tetap v8.20.2): perbaikan tembus badan 3D dan profil `satir_cerita`. Diuji sebelum digabung: susunan Satir harian sama persis (59 baris), uji-satir 39 tampilan dan 41 benda 0 gagal, uji-stok 11 lolos, periksa-tembus bersih. Bila perlu kembali: `main` sebelumnya a166ba7.
- **Antrean Pojok Bersuara** (run 51621035285): `v2612240705gdu` keluar, berkasnya tetap ada di gudang privat. Sisa: Kue Ibu Karin `v2612242140664` dan sandal `v2612241939j6q`.
- **Pertanyaan pemilik**: apakah contoh Satir sabun lebih baik dibuat berulang mulus (loop)? Saran Claude: ya. Gambar akhir sudah hampir sama dengan gambar awal; yang masih memutus adalah hening ±0,75 dtk dan musik mengecil di ujung, ditambah kalimat "niatnya cuma beli sabun" yang jadi terdengar dua kali. Usul: berhenti di "Jadi besok," lalu langsung menyambung ke kalimat pertama, memakai rekaman yang sama. MENUNGGU jawaban.
- **Belum digabung**: naskah sabun di `studio-gudang` masih di cabang kerja (menunggu keputusan loop, lalu izin). Baris "BELUM digabung" di serah terima atas sudah tidak berlaku untuk `tes`.

## 24 Des 2026 23.12 WIB — contoh Satir sabun dibuat berulang (loop), usul pemilik
- **Pemilik**: TikTok mengulang video otomatis, jadi adegan penutupnya sebaiknya menyambung ke awal.
- **Versi loop**: run 51621727964, video `v2612242310a36`, 29,2 dtk, -14,0 LUFS, 8/8 batas terkunci, tidak ada kata terpotong, TANPA jatah suara (rekaman lama dipotong di hening 0,4 dtk sesudah "Jadi besok,"). Berakhir di "Jadi besok," lalu disambung "Kamu masuk minimarket..." di awal. Dikirim ke Telegram, MENUNGGU penilaian. Versi pertama `v2612242253igf` masih ada sebagai pembanding.
- **Cara kerja** (`loop:true` di naskah): adegan penutup memakai waktu mundur ke detik 0, jadi langkah, awan, gelembung, dan kamera bersambung; kartu judul turun sebelum bingkai terakhir; musik mulai lagi sesudah bagian hening dan awal video memakai lanjutannya. `rekaman` di naskah = pakai suara yang sudah ada.
- **Terukur**: selisih gambar akhir ke awal 1,0 (dua gambar berurutan biasa 2,1); bunyi di sambungan tidak meloncat. Pemutar TikTok sendiri bisa memberi jeda sangat singkat saat mengulang; itu di luar kendali kita.
- **Satir harian**: sama persis dengan `main` sebelum hari ini (59 baris), uji-satir 0 gagal. Mode loop BELUM digabung ke `main`; naskah dan rekamannya di cabang kerja `studio-gudang`.

## 24–25 Des 2026, dicatat 24 Des 23.37 WIB — mode loop masuk `main`; Satir harian versi loop dibuat di cabang
- **Pemilik**: sambungan contoh sabun "sudah wajar, gabung aja ke main"; "semua model loop buat seperti itu aja"; lalu "satir berita kan ujungnya tanya (cta ke komen)".
- **Digabung ke `main`** (izin di atas): mode loop Satir cerita (`tes` 01c28c5, sebelumnya 378f0537) dan naskah + rekaman sabun (`studio-gudang` 05fe405).
- **Satir harian versi loop, di cabang `ccr-841e0e66-68hiqd`, BELUM digabung**: `pipeline/putar.js` + `naskah.js` (prompt v8.6). Urutan penutup: pertanyaan untuk komentar, kalimat sambung 1-4 kata, kembali ke kalimat 1. Kalimat 1 dibaca sekali lagi oleh narator lalu dipotong, supaya nadanya menyambung. Selama kalimat sambung, adegan pertama kembali; tempo musik digeser sedikit supaya pas kelipatan birama. Mematikan: `loop` di `PROFIL.satir` atau setelan `{"loop":false}`.
- **Mode contoh** (setelan `{"contoh":true}`): video Satir hanya ke Telegram, tidak masuk gudang, antrean, atau posting.
- **Uji**: 18 jenis adegan pembuka, tidak ada yang meloncat di sambungan; tanpa loop susunan sama persis dengan `main` (59 baris); uji-satir 0 gagal; uji-stok 11 lolos; sabun tidak berubah.
- **Contoh "kulkas"** run 51624172241: 28,0 dtk, -14,1 LUFS, 8/8 batas terkunci, tidak ada kata terpotong, jeda sambungan 0,28 dtk. 1 jatah suara. Temuan: (1) editor menulis pertanyaannya di kolom lain sehingga terpakai pertanyaan cadangan; dibetulkan; (2) tokoh berganti pose tepat di sambungan; dibetulkan, gambarnya dirender ulang dengan suara yang sama dan dikirim di chat. Run 51623888005 dibatalkan sebelum memakai jatah suara (belum ada pertanyaan).
- **Uji naskah berita** (teks saja): run 51625261744 gagal karena server Gemini ramai (503, jawaban terpotong); run 51625692699 berhasil: "Kamu sudah dapat tiket atau masih jadi panitia refresh? Padahal awalnya," lalu "Mau liburan santai, malah dapat tugas lembur." Belum diuji: produksi berita penuh dengan versi terakhir.
- **Belum loop**: POV Benda, CCTV Hantu, 3D benda (tidak sedang diproduksi); dikerjakan bila dipakai lagi.
- **Usul percepatan peta** (MENUNGGU jawaban): Sorot Misteri 25 Des 21.00 (stok 11 video, habis ±5 Jan), Karin ke-3 25-26 Des, penulis otomatis cerita 27-28 Des, Satir cerita otomatis 29 Des, beres-beres 30-31 Des, Pojok Bersuara ±1 Jan (perlu 5 episode diterima), mandiri ±5 Jan. Usul porsi Satir cerita: 1-2 kali seminggu.

## 24 Des 2026 23.46 WIB — pemilik setuju: Satir harian loop masuk `main`, Sorot Misteri maju ke 25 Des 21.00
- **Digabung ke `main`**: Satir harian versi loop (aba41da; sebelumnya 01c28c5). Pertama dipakai produksi 25 Des 06.00. Worker tidak berubah (v8.20.2). Cara kembali tanpa membalik gabungan: `loop: false` di `PROFIL.satir`.
- **Diperiksa**: pemeriksa mutu Worker tetap cocok (contoh kulkas simpang 0,12, batas 0,41).
- **Sorot Misteri** tayang mulai 25 Des 21.00 (tadinya 29 Des). Pemilik menyalakan sendiri: Setelan > Sorot Misteri > Akun aktif, 21.00, YouTube Publik, Facebook menyala, Simpan. Autopilot dibiarkan MATI dulu (stok 11).
- **Jadwal** `trig_01EkZbJaLBHdLZ5Sv5SFuHTv` (25 Des 06.50) diperbarui: memeriksa sambungan loop, mengingatkan Sorot Misteri, lalu lanjut Karin ke-3.
- **Jadwal kerja yang dimajukan** (usul di bagian sebelumnya) jadi patokan: Karin ke-3 25-26 Des, penulis otomatis cerita dan tombol Revisi 27-28 Des, Satir cerita otomatis 29 Des, beres-beres 30-31 Des, Pojok Bersuara ±1 Jan, mandiri ±5 Jan (batas terakhir tetap 12 Jan).

## 25 Des 2026 00.04 WIB — Worker v8.20.3: tombol ✋ Tahan di Siap tayang
- **Pemilik**: "bagaimana cara mengembalikan siap tayang ke menunggu?", lalu "kecil langsung main ja" (perubahan kecil langsung digabung ke `main` tanpa minta izin lagi).
- **Baru**: di Antrean > Siap tayang tiap video punya ✋ Tahan. Video kembali ke Menunggu, berkas tetap, tanda utamakan dilepas, bisa disetujui lagi. Video yang sedang atau sudah diposting ditolak. Tombol Tahan di Telegram memakai jalur yang sama. Berlaku untuk semua akun. 🗑 sekarang kecil di baris kedua supaya tidak salah tekan.
- **Uji**: layar studio 61 lolos, awal 15, autopilot 58, antrean, sorot, oauth, dan gudang lolos; simulasi Satir 3.054 langkah, beda 0 dengan versi lama. Catatan: penguji yang memakai `banding.mjs` jangan dijalankan bersamaan di folder yang sama (berebut `baru.mjs`).
- **Sorot Misteri sudah diaktifkan pemilik**. 11 videonya masih di Menunggu karena dibuat saat akun mati; pemilik perlu menekan Setujui satu per satu (ini tadinya tidak saya sebut).
- Kembali: Worker `main` sebelumnya di aba41da (v8.20.2).

## 25 Des 2026 00.07 WIB — Worker v8.20.4: tandai TikTok langsung dari bot
- **Pemilik**: "bot emang baiknya buat interaktif lagi, kan tu bot kusus buat aku, jadi bot notif - share tiktok - bot tandai - beres, gaperlu buka studio".
- **Baru**: pesan posting di bot punya tombol "📋 Salin caption" (hanya bila caption + tagar maksimal 256 huruf, batas Telegram; selebihnya ketuk teksnya) dan "☑️ Sudah diunggah ke TikTok". Sesudah ditekan berganti "✅ Beres di TikTok (ketuk untuk batal)". Angka "belum diunggah" di studio ikut turun. Caption di pesan tidak berubah.
- **Pengaman**: bila Telegram menolak tombolnya, video tetap dikirim tanpa tombol; tanda yang ditekan sebelum laporan posting sampai tidak hilang; hanya chat pemilik yang diterima.
- **Alat**: menjalankan alur posting dengan `video_id` = `kirim-tiktok-<id video>` mengirim ulang pesan TikTok ke bot tanpa memposting apa pun.
- **Uji**: `uji-worker/kirim-tiktok.js` (baru), antrean, autopilot 58, layar 61, gudang 34, simulasi Satir beda 0.
- **Pemasangan Worker v8.20.4 pertama GAGAL** di Cloudflare (build 237355d6, 24 Des 17.07 UTC). Log hanya terbaca di dasbor Cloudflare; `wrangler deploy --dry-run` di sini lolos, sintaks benar. Yang jalan tetap 8.20.3. Dipicu ulang lewat commit catatan ini.
- **Pemilik menanyakan** kapan filter Terposting dan pemisahan mesin/produk/wadah. Keduanya BELUM dikerjakan. Usul: filter (Terbaru, Paling ramai, Paling lama ditonton, Paling cepat ditinggal) 25 Des karena kecil; pemisahan 30-31 Des untuk Karin dan Senter, Satir paling akhir dan pemilik dikabari sebelum digabung.
- **Bot dipakai sungguhan**: run 51631488618 mengirim ulang pesan TikTok `v26121912354l6` ke bot (Worker 8.20.4 terpasang pada percobaan kedua). Tombolnya belum dikonfirmasi ditekan pemilik.
- **Pemilik bertanya**: "kalau belum autopilot atau mati, tombol bot bagaimana?" Diperiksa di kode: tombol TikTok tidak bergantung autopilot. Dua celah: (1) Satir tanpa autopilot, atau yang ditolak pemeriksa mutu, hanya dikabari teks "buka studio", tanpa video dan tombol; (2) akun yang mati: Terima hanya mencatat "gaya diterima", tombolnya hilang, dan sesudah akun dinyalakan harus disetujui lagi di studio (inilah sebab 11 video Sorot Misteri tertahan).
- **Rencana 25 Des sesudah pemeriksaan 06.50**: Satir dikirim sebagai video + tombol sesuai keadaannya (sudah diterima otomatis = Tahan; belum = Terima/Jelek/Revisi); Terima selalu memasukkan ke Siap tayang walau akun mati, posting tetap hanya jalan bila akun aktif. Lalu filter Terposting.
- **Pemilik bertanya** soal autopilot Sorot Misteri dan Karin (porsi, series atau solo, alur series). **Usul Claude, MENUNGGU persetujuan, belum dikerjakan**:
  - Sorot Misteri: campuran, setelan "Porsi series" (bawaan 50%). Sepekan: Senin solo, Selasa-Kamis satu series 3 bagian, Jumat-Sabtu solo, Minggu rekap panjang (yang terakhir sudah disepakati 24 Des).
  - Keluarga Karin: tiap episode tamat sendiri, tokoh dan lelucon berlanjut; yang diatur porsi tokoh utama (Karin ±2 dari 6, sudah disepakati). Dua bagian hanya untuk acara khusus.
  - Alur series: akhir cerita ditentukan dulu; 3 naskah ditulis dan diperiksa sekaligus; satu video diproduksi per hari; baru boleh tayang sesudah semua bagian jadi; tayang berturut-turut; ada ingatan satu kalimat di awal bagian lanjutan; bagian bermasalah = seluruh series ditahan dan solo mengisi.
  - Sudah ada: urutan series dijaga Worker, label "Bagian N", "Bersambung...", "Tamat". Belum ada: penulis series otomatis, tahan sampai lengkap, setelan porsi.
  - Autopilot Sorot Misteri jangan dinyalakan dulu: naskah stok yang belum diproduksi 0, jadi akan jatuh ke penulis lama (solo saja).
- **DISETUJUI pemilik** (25 Des dini hari, "oke, sementara aku setuju, lalu kita pantau lagi nanti atau kapanpun"): Sorot Misteri 50% series, Karin tamat per episode, Satir cerita otomatis mundur ke 30 Des. Boleh ditinjau ulang kapan saja; tinjauan pertama bersama evaluasi penonton 3 Jan.
- **Pemilihan topik, diperiksa di kode**: berita = skor berita hangat. Keseharian = bank 66 ide (`ide-keseharian.js`), ide musiman bulan itu berpeluang separuh, yang belum dipakai didahulukan; CELAH: bila habis, mengulang dari awal. Sorot Misteri = stok tangan, lalu bank 35 ide acak, lalu Gemini membuat 12 ide baru dan yang mirip dibuang (`pilih-ide.js`). Pojok Bersuara = masih bank 30 fakta benda versi LAMA, belum cocok untuk cerita keluarga.
- **Rencana topik** (disampaikan ke pemilik): keseharian memakai cara isi ulang yang sama dengan Sorot Misteri; Sorot Misteri mencatat tempat, jenis kejanggalan, dan jenis akhir supaya tidak mirip dengan beberapa cerita terakhir; Karin mendapat bank masalah kecil keluarga (tokoh utama, masalah, benda pencerita) dengan giliran tokoh. Dikerjakan bersama penulis otomatis 27-29 Des.
- **Pemilik bertanya**: apakah mesin memperbarui topik sendiri, dan musim "juga berlaku pada sorot dan karin kan?" Keadaan: catatan ide terpakai otomatis di ketiganya; isi ulang otomatis baru di Sorot Misteri dan Pojok Bersuara lama; musim BARU ada di Satir keseharian. **Ditambahkan ke rencana 27-29 Des**: satu kalender musim untuk ketiganya; dihitung dari perkiraan tanggal TAYANG, bukan tanggal dibuat; video musiman didahulukan dan tidak tayang sesudah musimnya lewat; Ramadan/Lebaran memakai tanggal tiap tahun (sekarang bulan tetap, akan meleset karena maju ±11 hari per tahun). Sorot Misteri tetap tanpa unsur agama: musim hanya jadi suasana (hujan, mudik, rumah kosong).
- **Pemilik**: "kalau gitu dilengkapi aja gambar dan tempatnya, tempat karin baiknya dibatasi sih tapi banyak". **Rancangan "dunia Karin"** (disampaikan, belum dibangun): tempat TETAP dan dikenali, variasi dari keadaan dan bendanya.
  - Sudah ada 9: dapur, ruang tamu, kamar anak, kamar Bapak-Ibu, teras, halaman, jalan depan rumah, warung, kelas (siang/malam, luar rumah bisa hujan).
  - Ditambah 5: kamar mandi (hanya wastafel, ember, pintu; tidak ada adegan mandi), pos ronda + lapangan RT, rumah Nenek di kampung, dalam mobil, pasar. Total 14, lalu dikunci; menambah lagi = tanya pemilik.
  - Aturan penulis: ±70% di rumah, paling banyak 4 tempat per episode, tempat jarang (kampung, mobil, pasar) hanya bila ceritanya butuh.
  - Keadaan: mati lampu, bocor/banjir kecil, arisan, Lebaran, tujuh belasan, habis belanja, berantakan, rapi.
  - Benda dikerjakan per paket cerita: listrik dan alat rusak (kipas), dapur dan belanja, sekolah, tamu dan hajatan, hujan dan mudik.
  - Pemeriksa tembus ditambah untuk orang dengan perabot (sekarang belum ada) SEBELUM penulis otomatis dipakai.
  - Sorot Misteri ditambah: dapur gelap, kamar mandi, lorong kos, tangga, dalam mobil malam, kantor lembur.
  - Waktu: dicicil 26 Des - 4 Jan; penulis otomatis mulai dari tempat yang sudah ada.
- **Keputusan pemilik**: angkot/mobil untuk Karin jadi BARANG seperti motor, bukan tempat ("kalau jadi tempat akan membatasi aktifitas"). Tempat tetap jadi 13: 9 yang ada + kamar mandi, pos ronda dan lapangan RT, rumah Nenek, pasar.
- **Ide pemilik**: puasa sampai Lebaran untuk menggaet penonton setia; pas Lebaran semua tokoh minta maaf ke penonton. Pertanyaannya: gambar musiman hanya terpakai setahun sekali? **Usul Claude, menunggu jawaban**:
  - Tidak ada tempat baru; hiasan dan benda dipasang di 13 tempat yang ada. Sebagian besar dipakai ulang di luar musim (toples kue dan sirup = tamu datang; tikar dan hidangan = arisan/syukuran; baju rapi = kondangan; koper dan kardus = mudik/pindahan). Khusus musim hanya ketupat, amplop THR, spanduk, kembang api; dibuat sederhana.
  - Seri "Hitung mundur Lebaran" ±30 episode yang tetap tamat sendiri, dengan satu lelucon berjalan. Yang dilucukan kebiasaan (sahur, takjil, baju baru, THR), bukan ibadahnya.
  - Hari Lebaran: video khusus, semua tokoh menghadap penonton; benda pencerita ikut minta maaf.
  - Perkiraan 2027: puasa ±8 Feb, Lebaran ±10 Mar (ikut penetapan pemerintah). Itu SESUDAH batas mandiri 12 Jan, jadi gambar, daftar ide, dan video minta maaf disiapkan sebelum 9 Jan; perlu fitur "tayang pada tanggal tertentu".
- **DISETUJUI pemilik**: hitung mundur Lebaran (±30 episode) dan video minta maaf masuk rencana Karin.
- **Selesai oleh pemilik**: verifikasi 2 langkah akun Google sudah aktif semua (kata pemilik). Keluar dari daftar tunggu.
- **Rencana Karin, berurutan**: (1) 25-26 Des episode kipas + paket alat rusak; (2) 27-29 Des penulis otomatis, bank topik keluarga, kalender musim, tombol Revisi, pemeriksa tembus perabot; (3) 26 Des - 4 Jan empat tempat baru, angkot dan mobil sebagai barang, paket benda; (4) ±1 Jan mulai tayang 20.00 bila 5 episode diterima; (5) 5-8 Jan paket puasa-Lebaran, daftar ide 30 episode, fitur tanggal tayang, video minta maaf; (6) 9-12 Jan tanpa fitur baru.
- **Masih menunggu pemilik**: tekan Setujui video Sorot Misteri (minimal Piring Bapak bagian 1 sebelum 25 Des 21.00); mencoba tombol TikTok di bot; izin hapus naskah stok dari `tes` (30-31 Des); rekaman hujan (tidak mendesak).

## 25 Des 2026 00.45 WIB — pengerjaan otomatis (permintaan pemilik: "bisa kau kerjakan rencana itu secara otomatis?")
- Sesi ini dibangunkan tiap hari pukul 06.37, 15.37, dan 21.37 WIB sampai 12 Jan 2027, mengerjakan **satu pekerjaan terdepan** dari "Rencana Karin, berurutan" dan daftar di bawah, lalu melapor singkat.
- **Tiap bangun**: baca bagian terakhir RIWAYAT; 06.37 periksa Satir 06.00; 15.37 kuota baru terisi, saatnya produksi (satu per giliran); 21.37 periksa posting 19.00 dan 21.00. Catat hasil sebelum selesai.
- **Tanpa bertanya**: pekerjaan di cabang, uji, perbaikan kecil ke `main`, produksi contoh Karin satu per giliran.
- **Tetap menunggu pemilik**: perubahan besar ke `main`, menghapus, menyalakan akun/autopilot, mengubah tokoh/suara/gaya, layanan baru. Kalau menunggu jawaban, kerjakan yang lain dulu.
- **Daftar 25 Des**: (a) Satir 06.00 pertama versi loop (prompt v8.6): catatan harus memuat "irama satir: ... tidak ada kata yang terpotong" dan "video berulang: ..." tanpa "PERLU DIDENGAR"; kalimat sebelum terakhir = pertanyaan buatan penulis, bukan cadangan; kalimat sambung + kalimat 1 wajar; lihat bingkai akhir dan awal; ukur kata/dtk dan durasi; bila jelek kabari pemilik sebelum 19.00 (cara kembali: `loop` di `PROFIL.satir`). (b) dua celah tombol bot + sembunyikan Revisi untuk video film. (c) filter Terposting. (d) episode kipas.
- **Jadwal**: `trig_01NGDHs4mPNkxSEPxYQCSmwf` (tiap hari 06.37, 15.37, 21.37 WIB; dihapus sesudah 12 Jan). Menggantikan `trig_01EkZbJaLBHdLZ5Sv5SFuHTv` (dihapus, isinya pindah ke daftar (a)). Retensi Satir `trig_011bvauNTRvy8pLEDJ5FacHh` tetap 3 Jan 16.07, petunjuknya diperbarui untuk v8.6. Sesi baru yang mengambil alih: buat pengganti dulu, baru hapus yang ini.

## 25 Des 2026 01.00 WIB — pembantu paralel (permintaan pemilik: "jangan sampai nganggur, kerja terus sampai limit, kerjakan semua yang bisa tanpa nunggu kuota yang lain")
- **Disetujui pemilik**: pekerjaan berat dikerjakan pembantu Opus tingkat ekstra di dalam sesi ini, paralel; sesi utama untuk ngobrol, memeriksa hasil, menggabung, dan perbaikan kecil. Kalau tingkat ekstra tidak bisa dipakai: berhenti dan kabari pemilik, jangan diam-diam memakai yang lebih rendah. Alasannya: jatah Claude sedang dobel dan kedaluwarsa ±26 Des.
- **Pembantu paralel** (folder `/home/user/kerja/<nama>`, cabang lokal `kerja/<nama>`, aturan di `/home/user/kerja/ATURAN.md`; hilang bila mesin diganti, jadi hasilnya digabung ke cabang kerja sesering mungkin):
  1. `kipas`: gambar kipas yang bisa dibongkar + naskah film episode 3 (`gudang-kipas/contoh/film-kipas.json`).
  2. `tempat`: kamar mandi, pos ronda, rumah Nenek, pasar; angkot dan mobil sebagai barang; keadaan (mati lampu, bocor, arisan, dst.); paket benda.
  3. `perabot`: pemeriksa orang menembus perabot, dinding, orang lain, dan kamera di dalam benda.
  4. `penulis`: penulis cerita keluarga otomatis + bank topik + pemeriksa naskah + Revisi untuk film.
  5. `topik`: kalender musim, isi ulang ide keseharian, penulis solo dan series Sorot Misteri, setelan Porsi series.
  6. `lebaran`: daftar ide hitung mundur Lebaran + naskah video minta maaf (teks saja).
  7. `audit`: mencari kelemahan sistem yang akan jalan sendiri sesudah 12 Jan (hanya laporan dan uji).
- **Dikerjakan sesi utama, v8.21.0, SUDAH diuji lokal, BELUM di `main`** (digabung sesudah Satir 06.00 selesai diperiksa):
  - Bot mengirim SATU pesan per video: videonya + tombol yang cocok. Diterima otomatis = Tahan. Selain itu = Jelek, Revisi, Terima, disertai alasan bila ditolak pemeriksa. Dulu Satir hanya dikabari teks "buka studio".
  - Terima di bot langsung masuk Siap tayang, juga bila akunnya belum aktif (tidak akan tayang sampai akun dinyalakan). Dulu harus disetujui dua kali.
  - Salah tekan bisa dibalik di bot: Terima berganti jadi tombol Tahan, Tahan berganti jadi tombol Terima.
  - Revisi disembunyikan dan ditolak untuk cerita keluarga dan Satir cerita, karena masih memanggil penulis lama.
  - Terposting bisa diurutkan: Terbaru, Paling ramai, Paling lama ditonton, Paling cepat ditinggal. Yang angkanya belum ada selalu di bawah.
  - Uji: antrean, auto 59, oauth, sorot 25, layar 66, kirim-tiktok lolos; keputusan antrean sama dengan versi lama di 3.054 langkah. BELUM dicoba dengan bot sungguhan.
- **25 Des 03.15**: jatah 5 jam Claude habis sekitar satu jam sesudah tujuh pembantu mulai, terisi lagi 02.40. Dilanjutkan dari titik terakhir (bukan pembantu baru) lima dulu: kipas, perabot, penulis, topik, tempat; `audit` dan `lebaran` menyusul begitu ada yang selesai, supaya ada yang tuntas sebelum jatah habis lagi. `topik` sudah menghasilkan kalender musim, isi ulang ide keseharian, dan antrean musiman (di cabang lokal `kerja/topik`, belum digabung).
- **Pertanyaan pemilik soal urutan Siap tayang**: menurut kapan video DIBUAT, bukan kapan disetujui; pengecualian: ⭐, berita sebelum keseharian (Satir), series selalu berurutan. Saran Claude: biarkan (pola series/solo terjaga walau disetujui acak). Belum ada tanggapan.
- **25 Des 03.45, episode 3 Karin "Gini Doang Mah Gampang" siap diproduksi** (`studio-gudang/contoh/film-kipas.json`; gambar baru `mesin3d/film/barang-kipas.js`): 21 kalimat, 42 potongan, perkiraan 81 dtk. Semua potongan sudah dilihat; tembus 0; bingkai dua episode lama sama persis (244 dari 244, kata pembantu; belum diulang sendiri). Diperbaiki sesudah dilihat: potongan 20 terbaca seperti perut telanjang, sekarang dari mata Bapak dan kausnya kelihatan. BELUM: suara sungguhan, bunyi baru didengar, durasi nyata (batas 90 dtk). Sedikit beda dari draf: Ibu menyalakan kipas siang itu lalu tidak muter (draf: tiba-tiba berhenti, padahal dicabut sejak pagi).
- **Diproduksi ±15.37** sesudah kuota suara terisi, bukan sekarang, supaya jatah suara Satir 06.00 aman.
- Pembantu kipas lanjut ke episode 4 (Ibu diam) dan 5 (Adik jadi pahlawan); `audit` dan `lebaran` jalan lagi.

## 25 Des 2026 08.15 WIB — Satir 06.00, kunci Karin, v8.21.0 terpasang
- **Kunci Gemini Karin**: pemilik memasang `GEMINI_API_KEY_3D` dari akun dasarnya. Sekarang tiap akun punya kunci sendiri (Satir, Sorot Misteri, Pojok Bersuara) + satu kunci akun utama (`GEMINI_API_KEY_CONTOH`, cadangan Satir). Akibatnya produksi Karin tidak lagi memakan jatah suara Satir, jadi boleh diproduksi kapan saja; Karin tidak punya cadangan bila kuncinya habis.
- **Satir 06.00** (run 51682694760, `v2612250601py3`, "Prabowo Ajak Bersatu di Natal 2026, Toples Nastar Jadi Korban", 28,7 dtk): video harian PERTAMA yang ditulis penulis untuk bentuk berulang. Daftar periksa (a): irama lolos (tidak ada kata terpotong), sambungan "Padahal katanya, ... Bersatu itu gampang, bagi nastarnya yang susah" wajar, bingkai akhir dan awal sama tempat dan orangnya, pertanyaan penutup buatan penulis, singkron 66/73 kata, -14,2 LUFS. Isi: yang disindir rebutan kue, bukan agamanya. Suara tidak bisa didengar Claude. Kekurangan kecil: gambar "toples" tampil sebagai kardus (belum ada gambar toples).
- **Berita Natal cepat basi**: perlu ditekan ⭐ oleh pemilik supaya tayang hari ini, karena antrean berita mendahulukan yang lebih lama.
- **v8.21.0 digabung ke `main`** (5af3c63), sesudah Satir selesai diperiksa.
- **Produksi kipas** dimulai (run 51700123107, job `film-kipas-1`, dari cabang kerja, kunci Karin).
- **Worker v8.21.0 terpasang** (Workers Builds sukses ±08.16).
- **Pemeriksa perabot digabung ke cabang kerja** (`mesin3d/film/tembus-perabot.js`, `padat.js`, `alat/periksa-perabot.js`): orang/barang terhadap perabot, lantai, orang lain; kamera di dalam benda; tokoh tidak kelihatan; aturan kamera anak. Render film berhenti sendiri untuk temuan parah. Diulang sendiri sesudah digabung: kipas 0 gagal, sandal 4 gagal, 6-8 dtk per naskah.
  - Temuan di dua video lama (tidak menghalangi, tidak diubah): Kue Ibu, pintu kulkas mengayun lewat badan dan muka Ibu 0,3-0,5 dtk di 3 potongan (paling jelas potongan 42); Sandal, tiga permen terkubur di lantai (potongan 13) dan kucing yang tidak pernah kelihatan (26). Kue Ibu sudah diterima apa adanya oleh pemilik ("sudah direvisi, jadi biarin aja"). Menunggu pemilik: dirender ulang atau dibiarkan (tanpa jatah suara bila rekamannya masih tersimpan).
  - Cacat mesin lama: barang `letak` dengan `masuk` muncul 1 bingkai di [0,0]; ujung jari kaki masuk lantai 3-5 cm saat jalan. Dibetulkan bersama penggabungan tempat baru.
- **Bahan seri Lebaran jadi** (teks; `studio-gudang/contoh/lebaran/`): 30 ide H-30 sampai H-1 + 5 sesudah Lebaran, naskah video minta maaf (±83 dtk, yang berucap Karin), 6 naskah lengkap, rekap 46 gambar baru (42 terpakai juga di luar musim). Dibaca: ide, video minta maaf, dan satu naskah; mutunya setara dua episode yang diterima. BELUM: suara, gambar, panjang sungguhan.
  - Lelucon berjalan: kaleng biskuit yang isinya selalu benang jahit, terbayar di hari Lebaran (isinya nastar yang hilang).
  - Ditahan selama seri tayang (topik sama di bank ide): `kotak-kue-kosong`, `thr-dititip`, `bukber-wacana`, `nawar-sampai-rugi`; lima lain di kolom `bentrokBank`.
  - **Keputusan pemilik yang diperlukan** (tidak mendesak, sebelum 5 Jan): hari Minggu tetap rekap atau diisi episode; baju Lebaran (Ibu berkerudung? Bapak berpeci? sekarang batik biasa); Nenek dan Kakek menginap dari H-8; pencerita baru kaleng dan toples; video minta maaf ditekan tayang manual sesudah tanggal Lebaran ditetapkan.

## 25 Des 2026 08.27 WIB — Topik, series, dan musim digabung ke cabang kerja (BELUM ke `main`)
- **Isi:** kalender musim (menurut tanggal TAYANG), ide keseharian Satir diisi ulang sendiri, antrean musiman tiga akun (musimnya lewat = kembali ke Menunggu dan dikabari sekali), penulis otomatis Sorot Misteri (solo 3-5 panggilan Gemini, series 3 bagian 6-9 panggilan), giliran series/solo dengan Porsi series 0/25/50/75/100 (bawaan 50), series baru tayang sesudah semua bagian jadi dan diterima, enam tempat baru Sorot Misteri (dapur gelap, kamar mandi, lorong kos, tangga, dalam mobil malam, kantor lembur).
- **Diuji ulang di pohon gabungan:** banding2 3.054 langkah beda 0 (Satir harian sama), auto 59, series 36, gudang 34, penulis 29, layar 69, awal 15, lainnya lolos. Karangan dibaca (Kursi Nenek 1-3 dan 3 solo) dan 3 lembar gambar dilihat.
- **BELUM:** tulisan Gemini sungguhan (risiko terbesar; uji teks saja sedang disiapkan), suara asli, KV asli. Jam dinding di latar belum cocok dengan jam di cerita (sedang dibetulkan).
- **Saat naik ke `main`:** Worker dan pipeline harus bersamaan (endpoint `/api/seri-sorot`). Butuh izin pemilik.
- **Keputusan pemilik:** video otomatis pertama (solo dan series) ditonton dulu; 5 solo + series Kursi Nenek dijadikan stok atau tidak; `ide-sorot.json` versi lengkap (memuat akhir cerita) ditaruh di repo privat.
- **Audit studio jalan sendiri** (masih dikerjakan): sudah ada 14 celah terbukti dan dibetulkan di cabang `kerja/audit`, termasuk video tayang dobel dari layar lama dan video yang hilang dari daftar. Belum diperiksa ulang.

## 25 Des 2026 08.50 WIB — Kipas diterima pemilik, jeda "H....P" dibetulkan
- **Pemilik**: "video kipas udah masuk tele, all bagus, cuma 01.03 masih terjadi jeda 'buat ngecas H....P'". Run 51700123107, video `v26122508155dq`.
- **Sebab**: bukan Gemini, tapi penyisip jeda kita. Di rekaman asli hening akhir kalimat 0,69 dtk dan celah alami sebelum bunyi "P" 0,10 dtk. Sesudah jeda antar kalimat dirapatkan jadi 0,16 dtk keduanya nyaris sama, lalu `kunciBatas` memilih yang di dalam kata dan jeda 0,7 dtk disisipkan di situ. `periksaPotong` tidak menangkapnya.
- **Perbaikan** (cabang kerja): `olahNarasi` mengembalikan `diamAsli` (panjang hening di rekaman asli) dan `kunciBatas` menilai dengan itu. Pemeriksa baru mencatat jeda yang jatuh di hening yang aslinya di bawah 0,2 dtk.
- **Diuji dari rekaman tersimpan**: kejadian lama terulang persis (jeda di 64,31), versi baru benar di 34/34 batas (kipas) dan 40/40 (kue); "lain. | Baut" juga meleset di versi lama dan ikut betul. Celah di dalam "HP" sekarang 0,10 dtk. Dua rekaman (Satir 06.00 dan kue) lewat jalur Satir: sama persis dengan sebelumnya, jadi Satir harian tidak berubah. Satir memakai penyisip yang sama tanpa perbaikan ini; menyalakannya di Satir perlu izin.
- **Belum**: didengar dari video jadi. Pengenal suara terpisah tidak tersedia di sesi ini (situs modelnya tidak diizinkan).
- **Jatah Claude**: batas mingguan sempat tercapai ±08.29, pemilik menekan reset gratis, pembantu dilanjutkan 08.43. Kata pemilik: reset mingguan berikutnya tetap Senin, dan jatah naik 2x sampai 3 Jan 16.00 PST (4 Jan 07.00 WIB).
- **Produksi**: `film-kipas-1` diulang (rekaman tersimpan, seharusnya tanpa jatah suara), lalu `film-ibu-diam-1` (1 jatah suara Karin).

## 25 Des 2026 09.00 WIB — Jeda disempurnakan, audit digabung ke cabang kerja
- **Jeda, perbaikan kedua**: versi pertama membuat serpihan kecil di tepi hening besar ikut bernilai besar (ketahuan saat diuji pada rekaman Satir: "dibeli. | Jadi", dan di kipas "Tuh kan. | Bapak"). Sekarang nilainya menurut bagian hening yang benar-benar ditempati. Film: 40/40 dan 34/34, ditambah tiga batas di kue dan dua di kipas yang kini jatuh di hening kalimat yang lebih panjang. Run 51704172841 dan 51704199376 (memakai versi pertama) dibatalkan Claude dan dijalankan ulang.
- **Satir**: pemilik mengizinkan ("boleh, pasang juga di satir kalau lolos uji"). Diuji pada 4 rekaman Satir: hasilnya sama persis dengan atau tanpa perbaikan, karena Satir tidak merapatkan jeda dulu. Jadi TIDAK dipasang (tidak ada manfaat). Sebab "H....P" tidak ada di jalur Satir.
- **Audit digabung ke cabang kerja** (sampai ff790dc): 23 berkas uji lolos. Perbaikan utama: video tayang dobel (layar lama, Re-run, mesin mati sesudah YouTube berhasil), video terkunci atau hilang, salah kanal YouTube, produksi pagi Satir disusul, kabar izin putus jam 09.00. Dua commit terakhir di `kerja/audit` (queue: max dan batas 3 produksi) belum dipakai, menunggu percobaan di Actions.
- **Paket v8.22.0** (hanya audit, tanpa series/topik) disiapkan di atas `main`: 20 berkas uji lolos. BELUM dipasang, butuh izin pemilik karena menyentuh mesin posting.
- **Keputusan pemilik dari audit**: PIN studio diganti jadi minimal 10 angka; satu pesan ringkasan tiap malam (kalau tidak datang = Worker mati); tombol "ulangi yang gagal saja" bila YouTube gagal tapi Facebook berhasil. Catatan: Facebook Graph v21.0 dihentikan 21 Jan 2027 menurut hasil pencarian pembantu, perlu dinaikkan dan diuji sebelum 12 Jan.
- **Pemilik**: "sekarang hambatan sampai senin adalah batas sesi" (jatah 5 jam).

## 25 Des 2026 08.56 WIB — Tempat, kendaraan, dan keadaan baru Karin digabung ke cabang kerja
- **Jadi**: 4 tempat (kamar mandi, pos ronda + lapangan RT, rumah Nenek, pasar; total 13), angkot dan mobil sebagai barang dengan penumpang, 7 keadaan (`mati_lampu`, `lampu`, `bocor`, `berantakan`, `arisan`, `kondangan`, `tujuhbelasan`), baju kondangan sekeluarga, 33 barang. Panduan di `mesin3d/film/BACA.md`.
- **Diperiksa**: delapan gambar besar dilihat Claude (semua tempat baru, dua kendaraan, mati lampu, 17-an). Naskah kipas dan ibu diam sesudah digabung: 0 gagal, 0 tembus. Laporan pembantu: 427 gambar 0 gagal, 126 gambar tempat lama sama persis.
- **Belum**: dipakai di video utuh bersuara.
- **Berikutnya**: perlengkapan puasa sampai Lebaran (46 gambar) dan fitur tanggal tayang.
- Pemilik: "oke, kerjamu banyak, aku gak ganggu dulu, lanjutkan aja".

## 25 Des 2026 09.09 WIB — Penulis Sorot Misteri: jam dinding cocok, uji teks sungguhan dijalankan
- **Digabung ke cabang kerja** (sampai 4dc9233): jam dinding di gambar mengikuti jam di cerita (`pipeline/jam-cerita.js`; yang salah, mundur, atau berubah membuat video ditahan), tombol ulang pada video keseharian tetap membuat keseharian, dan uji teks penulis Sorot Misteri dengan Gemini sungguhan (`mode=naskah`, hasil hanya ke repo privat).
- **Uji**: 23 berkas uji, banding2 3.106 langkah beda 0, layar 71, jam 12, penulis 6, ulang 5; semuanya lolos.
- **Antrean**: mode `naskah` sekarang punya antrean sendiri, karena GitHub hanya menyimpan satu yang menunggu dan uji teks bisa membatalkan produksi yang antre (baru di cabang kerja).
- **Sedang berjalan**: uji teks solo (run 51706914888) dan series (run 51706934620), memakai kunci Gemini Sorot Misteri. Hasilnya dinilai Claude sebelum dilaporkan.
- **Keputusan pemilik (tidak mendesak)**: sakelar "Tambah cerita bila stok kurang", bawaan mati. Menurut simulasi 60 hari dengan stok 11: bila produksi sesekali gagal, series berhenti sesudah 5 kali kalau sakelar mati, dan tetap jalan (41% hari) kalau nyala. Saran: biarkan mati, tinjau saat stok mendekati 2.
- **Koreksi pemilik**: "ternyata tombol reset gratis tak menambah waktu mingguan, reset mingguan berikutnya masih hari senin".

## 25 Des 2026 09.12 WIB — Kaki tidak masuk lantai, pemeriksa tambahan, Ibu Diam pakai mesin terbaru
- **Digabung ke cabang kerja** (`kerja/perabot` 7bba9f1): jari kaki dan tumit tidak lagi masuk lantai saat jalan, lari, jinjit, dan mendorong (dulu 3-9 cm); barang tidak lagi muncul sekejap di lantai; pemeriksa baru untuk jubah, kuncir, dan muka yang tertutup tulisan (semuanya peringatan).
- **Kue Ibu dan Sandal**: naskah dengan gambar yang dibetulkan sudah siap, suara dan kalimat sama. Potongan yang berubah dilihat Claude, rapi. Belum dirender, menunggu keputusan pemilik: dirender ulang atau dibiarkan.
- **Ibu Diam** (run 51704864903, belum mulai) dibatalkan Claude lalu diantre ulang sebagai run 51707416378 supaya memakai mesin yang sudah dibetulkan. 41 potongan dilihat, 0 tembus, 0 gagal.
- **Kipas** (run 51704842186) masih memakai mesin sebelum perbaikan kaki; perbedaannya kecil dan gambarnya sudah dinilai bagus oleh pemilik.
- **Berikutnya**: jubah menembus papan kursi tipis, jam dinding di film Karin, dan mengukur kecepatan render.

## 25 Des 2026 09.19 WIB — Tanggal tayang untuk seri Lebaran digabung ke cabang kerja
- **Tanggal tayang** (`kerja/audit` ef4a014): ketuk 📆 di kartu Menunggu atau Siap tayang. Video hanya tayang pada tanggalnya dan didahulukan; bila lewat, kembali ke Menunggu dan dikabari sekali. Ada pilihan "Tunggu aku tekan Post" (untuk video minta maaf) dan "Hari Lebaran bergeser" satu hari untuk semua video seri Lebaran. Dari naskah: `tayangTanggal`, `tayangManual`, `tayangIkut: "lebaran"`. Tanpa tanggal, perilaku lama sama persis.
- **Facebook Graph**: versinya di satu tempat (`pipeline/akun.js`), bawaan tetap v21.0, bisa diganti lewat GitHub Variables (`FB_GRAPH_VERSI`, dan `FB_GRAPH_VERSI_UJI` khusus uji). Pembantu menyarankan v25.0 dari ringkasan pencarian; halaman resmi Meta tidak terbaca dari sini, jadi harus diuji dengan draf dulu (langkah di PERAWATAN.md), sebelum 21 Jan 2027.
- **Tab Proses**: pengecekan memanjang sampai 90 detik bila tidak disentuh dan berhenti saat layar mati. Perkiraan bacaan per jam turun dari 16.260 menjadi 381-543.
- **Dicabut dari gabungan**: `queue: max` dan batas 3 produksi (357cfb2, aeb68e4), karena belum dicoba di Actions. Keduanya tetap ada di riwayat cabang.
- **Uji di pohon gabungan**: 23 berkas uji, banding2 3.106 langkah beda 0, tanggal-tayang 43, graph, ulang, jam, penulis; semuanya lolos. Uji layar sedang diulang. Sembilan gambar layar dilihat Claude. BELUM dicoba dengan Facebook, Telegram, atau Cloudflare sungguhan.
- **Keputusan pemilik (tidak mendesak)**: rancangan "ulangi yang gagal saja" dan "ringkasan malam" sudah ditulis, belum dibuat.

## 25 Des 2026 09.20 WIB — Kipas versi betul jadi, penulis Sorot Misteri lolos uji pertama, antrean terbukti
- **Kipas versi betul** (run 51704842186, video v26122508521m6): rekaman suara lama dipakai lagi (tanpa jatah), 78,2 detik, singkron lolos (geser 0), jeda terkunci 34/34, tidak ada kata terpotong, -14,3 LUFS. "ngecas HP" diukur Claude dari berkas suara: di dalam "HP" hanya ada 0,08 detik (letupan P yang alami), jeda panjangnya sesudah kata itu. Dua titik "perlu didengar" (satu-satu | Semuanya; kan | Bapak) diukur juga, jatuhnya di akhir kata. Belum didengar manusia. Render 26 menit.
- **Penulis Sorot Misteri, solo 1** (Gemini sungguhan, run 51706914888): lolos, 4 panggilan, 0 sisa masalah, nilai penilai 8-10. Naskah dan 18 gambarnya dibaca dan dilihat Claude: runtut, akhirnya mengena, jam cocok. Kekurangan kecil: gambar pembuka hanya pintu kosong tanpa tokohnya, dan ponsel menampilkan panggilan padahal ceritanya pesan. Model Pro kena 429 (jatah gratis), yang menulis gemini-3.6-flash; server sempat 503.
- **`queue: max` diterima GitHub**: satu berjalan dan dua menunggu tanpa ada yang dibatalkan (uji teks 51706934620, 51708492700, 51708509268). Menunggu ketiganya selesai sebelum dinyatakan terbukti; sesudah itu batas 3 produksi boleh dikembalikan.
- **Uji layar** sesudah gabungan tanggal tayang: 101 uji, 0 gagal.

## 25 Des 2026 09.23 WIB — Episode 5 Karin "Pahlawan Beres" siap, produksinya antre
- **Naskah dan gambar** (`kerja/kipas`, `studio-gudang/contoh/film-pahlawan.json`): 38 potongan dilihat Claude, 0 tembus, 0 gagal perabot, 2 peringatan kecil yang tidak terlihat di gambar. Jam dinding dibetulkan Claude (9 pagi dan 8 malam; tadinya selalu 12).
- **Produksi**: run 51708862186 (`film-pahlawan-1`), menunggu Ibu Diam (51707416378). Suara asli belum pernah didengar, terutama nada baru `pahlawan` untuk Adik dan bagian "Lampu mati" yang gambarnya cepat.
- **Dengan ini lima episode Karin lengkap**: Kue Ibu dan Sandal sudah diterima, Kipas dinilai bagus (versi betul terkirim), Ibu Diam sedang dirender, Pahlawan antre. Syarat tayang harian (5 episode diterima) tinggal menunggu penilaian pemilik.
- **Berikutnya**: dua episode cadangan (6 dan 7) di tempat baru.

## 25 Des 2026 13.44 WIB — Ibu Diam dan Pahlawan Beres jadi, uji penulis lengkap, temuan pemilik soal batas 40 menit
- **Batas sesi** tercapai sekitar 09.25, pulih 13.40. Semua pembantu dilanjutkan.
- **Ibu Diam** (run 51707416378, v2612250919n3a): 88 detik, singkron lolos, jeda terkunci 40/40 (dirapatkan ke skala 0,44 supaya muat), tidak ada kata terpotong, -14,2 LUFS. **Pahlawan Beres** (run 51708862186, v2612250955jou): 84,5 detik, singkron lolos, jeda 31/31, -14,2 LUFS. Keduanya sudah terkirim; belum dinilai pemilik.
- **Uji penulis Sorot Misteri dengan Gemini sungguhan**: 3 solo dan 1 series, semuanya lolos pemeriksa, 4 sampai 7 panggilan. Penilaian Claude: "Sembunyi Di Pintu" dan "Spion Tengah Mobil" bagus; "Setrika Malam Kos" akhirnya tidak membayar petunjuk awal; series "Kopi Lembur" datar dan kalimatnya berulang (dan memakan 20 menit karena server sibuk). Perbaikan pemeriksanya sedang dikerjakan; diuji ulang sesudah jatah pulih 15.00. Jadi penulis otomatis BELUM siap menyala.
- **`queue: max` terbukti** di Actions: satu berjalan, dua menunggu, ketiganya selesai.
- **Temuan pemilik**: "Batas deteksi job berjalan 40 menit berisiko salah menganggap render panjang sudah selesai. Ini dapat menyebabkan antrean produksi menumpuk... gaperlu buru buru, prioritaskan yang utama dulu". Diperiksa Claude: benar. Yang sedang render aman karena melapor tiap ±7 menit, tetapi yang MENUNGGU tidak pernah melapor; hari ini Pahlawan menunggu 31 menit, dan film Karin memakan 26-35 menit. Sekarang belum berbahaya (hanya Satir yang otomatis), menjadi nyata sesudah Karin dan Sorot Misteri otomatis. Dikerjakan pembantu audit, harus selesai sebelum autopilot kedua dan ketiga menyala.

## 25 Des 2026 13.53 WIB — Batas 40 menit dibetulkan, buku panduan pemilik jadi (cabang kerja)
- **Temuan pemilik terbukti**: di kode lama, job yang antre lebih dari 40 menit membuat tombol Buat dan ulang tetap diterima, Satir pagi membuat satu video lebih, bagian series dihitung gagal lalu dibuat dua kali, dan studio menyuruh "coba buat lagi". 14 dari 22 uji baru gagal di kode lama, sekarang 0.
- **Perbaikan**: sampai 40 menit sama seperti dulu. Sesudah itu Worker melihat keadaan run di GitHub: masih antre atau berjalan = tetap dihitung; sudah berakhir tanpa laporan = langsung bebas dan dikabarkan. Kalau GitHub tidak menjawab: yang antre ditunggu 150 menit, yang berjalan 90 menit. Lewat 6 jam tidak pernah ditunggu. Batas produksi kembali 3 karena `queue: max` terbukti.
- **Belum terbukti di Actions**: run dikenali dari judul `Produksi <nomor job>` (`run-name` baru di workflow). Diperiksa pada run berikutnya. Workflow, Worker, dan `ui/index.html` harus naik ke `main` bersamaan.
- **Buku panduan pemilik** (`studio-v8/PANDUAN.md`): rutinitas harian dan Senin, arti pesan bot, kalau ada masalah, tanggal penting, dan kalimat siap salin untuk memanggil Claude. Dibaca Claude, tidak memuat rahasia. Tanda 🔜 = baru berlaku sesudah versi cabang kerja dipasang. Langkah pasang pertama kali dipindah ke `PASANG.md`.
- **Kabar posting**: bila YouTube dan Facebook sama-sama gagal, judulnya "Gagal tayang", bukan "Tayang".
- **Saat menggabung `kerja/penulis`**: batas 40 menit di `ulangFilm` diganti `await jobHidup(env, j)`.
- **Uji di pohon gabungan**: 24 berkas uji, banding2 3.106 langkah beda 0, tanggal-tayang 43, panduan 205; semuanya lolos. Uji layar sedang diulang.
- **Paket v8.22.0** (izin pemasangan ditanyakan ke pemilik) TIDAK memuat perbaikan ini; menyusul bersama versi berikutnya.

## 25 Des 2026 14.04 WIB — Pemeriksa mutu cerita Sorot Misteri digabung ke cabang kerja
- **Ketahuan**: empat uji Gemini tadi pagi berjalan tanpa akhir cerita, karena bank ide lengkap belum ada di repo privat. Jadi mutunya belum bisa dinilai adil.
- **Baru** (`kerja/topik` a9fc945): pemeriksa mutu dengan kode (petunjuk awal harus dibayar di akhir, kalimat pengisi dibatasi, bagian series tidak boleh mengulang dan wajib membawa fakta baru), ambang nilai dinaikkan (yang lemah ditahan untuk ditonton), gambar pembuka memperlihatkan orangnya, layar ponsel sesuai cerita, batas waktu solo 7 menit dan series 12 menit. Diputar ulang dengan jawaban asli: solo 1 dan 3 lolos, "Setrika" dan "Kopi Lembur" tertangkap.
- **Uji di pohon gabungan**: 24 berkas uji lolos, ditambah mutu 12, gambar 11, waktu Gemini 8, penulis 36, topik 9, jam 12. `gemini.js` dipakai bersama Satir; tanpa batas waktu baru perilakunya sama (dibaca Claude).
- **Bank ide lengkap** ditaruh Claude di CABANG KERJA repo privat saja, dan mode uji teks membaca cabang bernama sama. Menaruhnya di cabang utama repo privat masih menunggu izin pemilik.
- **Berikutnya**: sesudah jatah Gemini pulih (±15.00), empat ide yang sama diuji ulang.

## 25 Des 2026 14.18 WIB — Episode 6 Karin diproduksi, simulasi 45 hari tiga akun (cabang kerja)
- **Episode 6 "Juara Kampung Kalah Sama Kakek"** (pencerita kok bulu tangkis, lapangan RT malam hari; Kakek menang 21-0 karena mengira koknya nyamuk). 37 potongan dilihat Claude; angka dua digit di papan skor keluar dari kotaknya, dibetulkan. Tembus 0, perabot 0 gagal 4 peringatan kecil. Run 51746145439 (`v2612251417kk6`) SEDANG BERJALAN. Naskah juga masuk `main` gudang (6ca3acd). Suara Kakek (Charon) baru pertama kali dipakai di produksi.
- **Judul run `Produksi <nomor job>` terbukti** di Actions, jadi perbaikan batas 40 menit lengkap.
- **Simulasi 45 hari** (`uji-worker/simulasi-45.mjs`, tiruan, angkanya perkiraan): tanpa gangguan semua akun 0 hari kosong. Dengan gangguan wajar dan 1 dari 10 produksi gagal: Satir 0, Sorot ±7, Karin ±4 hari kosong, dan series Sorot hampir berhenti. Sebab: Sorot dan Karin membuat satu video sehari dan menayangkan satu sehari, jadi stok yang terpakai karena gagal tidak pernah kembali. Dengan produksi kedua di hari yang sama bila stok di bawah target ("Kejar stok"), hari kosong jadi 0 dan series kembali ±50%. MENUNGGU izin pemilik; dibuat di cabang dengan bawaan mati.
- **Ditemukan**: Satir cerita belum bisa tayang karena Worker menganggap satu gaya = satu akun. Dibereskan bersama langkah pertama pemisahan mesin dan wadah, sebelum 30 Des.
- **Ditemukan**: ±30 episode Lebaran belum punya pembuat otomatis (tanggal tayangnya sudah beres). Sedang dirancang.
- **Ditemukan dan dibetulkan**: dua series otomatis yang kebetulan bernama sama tayang dengan urutan salah.

## 25 Des 2026 14.26 WIB — v8.22.0 TERPASANG; "Kejar stok" disetujui; masukan pemilik di folder Pengembangan
- **Izin pemilik**: "kejar stok setuju, v8.22.0 pasang aja."
- **v8.22.0 dipasang ke `main`** pukul 14.22 (`22ae1bf`, sebelumnya `28d4507`); Workers Builds sukses 14.23. Isinya hasil audit: posting tidak dobel, video tidak hilang, kegagalan dikabarkan, produksi pagi yang terhenti disusul. Uji sebelum dipasang: 20 berkas uji lolos, banding2 3.106 langkah beda 0. Belum terbukti di pemakaian nyata; dilihat saat posting 19.00 dan 21.00. Cara kembali: `git revert -m 1 22ae1bf`.
- **"Kejar stok"** (produksi kedua di hari yang sama bila stok di bawah target) untuk Sorot Misteri dan Karin: bawaan nyala, hanya bekerja bila autopilot akunnya menyala. Sedang dibuat di cabang.
- **Cabang kerja** sudah memuat `main` v8.22.0. Bentrok diselesaikan dengan versi cabang kerja sesudah diperiksa bahwa tidak ada baris `main` yang hilang; 24 berkas uji lolos, banding2 beda 0, tanggal-tayang 43, simulasi 42.
- **Masukan pemilik** (folder `Pengembangan/`: `Peningkatan-Kualitas.md`, `Rancangan-Gaya4.md`; `IDE-GILA.md` ikut dipindah ke sana). Kata pemilik: "ini hanya saran, baik tidaknya kita bicarakan lagi". STATUS: DIBICARAKAN, belum ada yang disepakati atau dibangun.
- **Aturan YouTube dicek lagi** (blog resmi YouTube, lewat ringkasan pencarian): mulai 1 Feb 2027 pendaftar baru perlu 1.000 subscriber + 8.000 jam tonton setahun, atau 20 juta tayangan Shorts dalam 90 hari.

## 25 Des 2026 18.51 WIB — Episode 6 jadi, penulis Karin digabung, uji ulang penulis Sorot Misteri bagus
- **Batas sesi** habis ±14.40 dan pulih 18.40; lima pembantu dilanjutkan 18.48. **Pemilik meralat soal jatah**: dobel itu ternyata reset gratis yang sudah diambil; boleh boros sampai Senin atau sampai batas mingguan tercapai.
- **Episode 6 "Kalah Sama Kakek"** selesai 15.20 (run 51746145439, video `v2612251418ihk`, 80,6 dtk): jeda 41/41 di hening, tidak ada kata terpotong, singkron lolos (115/144 kata), -13,9 LUFS, tembus 0. Lembar dengan waktu suara asli dilihat Claude, rapi. MENUNGGU penilaian pemilik; suara Kakek baru pertama dipakai dan belum didengar Claude.
- **Perhatian**: rendernya 60 menit (1,48 dtk/bingkai, dua kali biasanya); batas mesin 90 menit. Sebabnya sedang dicari.
- **Penulis cerita keluarga otomatis** (`kerja/penulis` 3e0e3bb) digabung ke cabang kerja: 77 ide, bidikan siap pakai 13 tempat, pemeriksa, Revisi film yang aman (video lama baru dihapus sesudah penggantinya jadi). Uji di pohon gabungan: 24 berkas uji, banding2 beda 0, layar 103, awal 15, film 446 gambar 0 gagal, penulis 34. Enam naskah stok ditaruh di cabang kerja gudang. Uji pertama dengan Gemini sungguhan sedang berjalan (`uji-karin-a`).
- **Uji ulang penulis Sorot Misteri dengan Gemini asli** (jam 15.06, empat ide yang sama): "Setrika", "Batuk Kecil Adik", dan series kantor lolos dengan nilai 7-9 dan akhirnya sekarang membayar petunjuk awal. "Spion" juga bagus, tetapi ditandai gagal karena waktu habis saat server Google penuh; pesannya keliru ("mutu lemah", seharusnya "belum sempat dinilai"), dititipkan ke pembantu. Semua permintaan memakai model cadangan karena model terbaik kena batas atau penuh.

## 25 Des 2026 19.01 WIB — Hasil pembicaraan masukan pemilik (folder Pengembangan)
- **Pojok Bersuara TETAP cerita keluarga Karin.** Kata pemilik, bagian "opini dan argumen" di `Peningkatan-Kualitas.md` "masih mengacu dokumen lama".
- **DISETUJUI pemilik** ("tiga hal tadi setuju masuk rencana"): (1) belajar dari penonton tiap minggu, per akun (rincian sudah disepakati 24 Des 16.47 poin 3); (2) kartu nilai per akun, sekitar lima pertanyaan yang berbeda untuk tiap akun; (3) alasan sekali tekan saat memilih Jelek: cerita, gambar, atau suara. Dikerjakan di cabang `kerja/belajar`.
- **Tidak diambil**: puluhan "engine" terpisah; yang sudah ada tidak dibuat ulang.
- **Gaya 4**: usul Claude mulai sesudah 13 Jan dari satu rekaman jadi video 15 menit, diunggah Pribadi, tanpa suara tambahan buatan. Belum dijawab tegas oleh pemilik; tidak dibangun sekarang.

## 25 Des 2026 19.04 WIB — Satir tayang dengan v8.22.0; Satir cerita punya tempat tayang (cabang kerja)
- **Satir 19.00 tayang** di YouTube dan Facebook (run 51781696918), tayangan pertama dengan v8.22.0, lancar.
- **Satir cerita sekarang menumpang akun Setengah Sadar** (`kerja/audit` c9ef057, digabung): bisa diterima, antre di belakang berita, terpilih 19.00, satu video sehari. Selalu menunggu Terima dari pemilik, tidak pernah diterima sendiri. Revisi tetap disembunyikan. Langkah 0-2 rancangan pemisahan (`produk/daftar.js`, pembanding `alat/kembar.js`) ikut masuk. Belum dipakai sungguhan.
- **Saat Satir cerita otomatis dinyalakan**: produksi pagi Satir di hari itu DIGANTI, bukan ditambah (kalau ditambah, stok menumpuk sampai 18 di simulasi).
- **Worker dan pipeline harus dipasang ke `main` bersamaan**; kalau tidak, Satir cerita terpilih 19.00 lalu unggahannya ditolak.
- **Uji di pohon gabungan**: 24 berkas uji, banding2 beda 0, wadah 29, tanggal-tayang 43, panduan 205. Uji layar dan simulasi sedang berjalan.

## 25 Des 2026 19.14 WIB — Episode 7 Karin diproduksi, Satir cerita tahap 1 digabung (cabang kerja)
- **Episode 7 Karin** "Adik Nggak Kenal Neneknya Sendiri" (pencerita anting Nenek): 37 potongan dilihat, tembus 0, perabot 0 gagal. Sedang dirender (run 51782740691); suara Nenek dan kokok ayam belum didengar siapa pun.
- **Satir cerita tahap 1**: 16 tempat, 82 barang, dan 28 kejadian umum, jadi cerita baru cukup dari naskah, tanpa kode khusus. Bank 35 ide dan 16 karangan contoh ada di repo privat (cabang kerja). Belum memakai suara asli. Catatan: contoh "antre" terlalu diam, diperbaiki di tahap 2.
- **Tahap 2 (penulis otomatis Satir cerita) dimulai.** Tahap 3 (sambungan ke jadwal) nanti bawaannya MATI.
- **Penulis Sorot Misteri**: cerita yang belum sempat dinilai karena server penuh sekarang ditulis begitu, benda yang diulang canggung dan kata kerja yang janggal diperiksa kode.
- **Uji di pohon gabungan**: 24 berkas uji lolos; Satir harian sama persis dengan `main` (60 susunan dan bingkainya); satir-umum 10, mutu 15, penulis Sorot 36; mesin film 460 gambar 0 gagal, perabot 34 contoh buruk 0 lolos.
- **Penyuntingan enam cerita stok Karin dimulai**, supaya kelemahan yang berulang masuk ke aturan penulis otomatis.

## 25 Des 2026 19.23 WIB — Kejar stok dan akun yang bisa "dilepas" (cabang kerja, belum dipasang)
- **Kejar stok** (disetujui pemilik: "kejar stok setuju"): satu video tambahan 4 jam sesudah jam produksi (Sorot 08.00, Karin 09.00) selama stok di bawah target. Paling banyak sekali sehari, hanya bila mesin kosong, tidak jalan sesudah gagal karena kuota. Bawaan nyala, tetapi baru bekerja kalau autopilot akunnya menyala. Menggantikan sakelar "susulan".
- **Simulasi 25 Des - 13 Feb**: hari kosong turun dari 2 (atau 6 bila 1 dari 10 produksi gagal) menjadi 0 sampai 0,2; series Sorot naik dari 8% menjadi 50%. Suara terbanyak 3 dari sekitar 10 sehari per kunci. Pemakaian kuota teks belum terukur.
- **"Posting harian" dan "Autopilot" berdiri sendiri** untuk Sorot dan Karin: akun yang postingnya mati tetap bisa menabung video. Autopilot lama yang tersimpan di akun mati tetap diam sampai pemilik menyalakannya sendiri.
- **Seri bertanggal Lebaran**: rancangannya ada, mesinnya mulai dibuat di cabang, sakelar bawaan MATI.
- **Uji di pohon gabungan**: 24 berkas uji, banding2 beda 0, kejar 23, lepas 15, wadah 29, panduan 211. Layar dan simulasi sedang berjalan.
- **Perlu pemilik**: kapan autopilot Sorot dan Karin dinyalakan. Di simulasi, tanpa itu stok habis sekitar 5 Jan (Sorot) dan 8 Jan (Karin).

## 25 Des 2026 19.24 WIB — Penulis otomatis Karin diuji dengan Gemini asli: jalan, tapi BELUM layak
- Run 51780641169 (dua naskah, tidak dikirim ke Telegram): selesai dengan 4 dan 6 panggilan walau server Gemini sering penuh. Tulang ceritanya bagus dan ada kejutannya.
- **Belum layak tayang**: kejadian penting tidak kelihatan di gambar, banyak potongan ruangan kosong, beberapa barang salah, kalimatnya datar, satu judul membocorkan kejutan, dan ada tagar yang tidak pantas untuk akun keluarga. Penilainya memberi 9-10, jadi belum menyaring apa pun.
- **Akibat untuk peta**: autopilot Karin jangan dinyalakan sebelum putaran mutu ini lolos uji ulang. Rencana tayang 1 Jan tetap bisa dengan episode buatan tangan yang diterima pemilik.
- Perbaikan mulai dikerjakan di `kerja/penulis`; uji ulang dengan Gemini sesudah kuota reset.

## 25 Des 2026 23.44 WIB — v8.22.1: TikTok untuk Sorot Misteri dan Pojok Bersuara
- **Sorot Misteri tayang perdana 21.00** (Piring Bapak bagian 1) di YouTube dan Facebook, run 51796283053.
- **Pemilik**: "bagaimana upload ke tiktok sorot senter? bot ga kirim video dan caption." Sebabnya: TikTok kedua akun ini sengaja dimatikan sejak awal (dua akun rawan tertukar), dan sakelarnya tidak pernah ada di layar.
- **Perbaikan (kecil, langsung ke main)**: sesudah tayang, bot mengirim video dan caption TikTok untuk Sorot dan Karin juga, dengan tulisan "TikTok: unggah ke akun ...". Sakelar TikTok ada di Setelan masing-masing akun.
- **Video malam ini** sudah dikirim ulang ke bot (run 51816272178), tanpa memposting apa pun.
- **Uji**: auto 64, sorot, kirim-tiktok, layar 66, 20 berkas uji lain lolos; Satir beda 0 dari 3.106 langkah. Cara kembali: `git revert` commit ini.
- **Keputusan pemilik lain**: `HOOK_SECRET` buatan sendiri, jadi tidak perlu diganti. Gaya 4: "kamu atur saja setelah 3 gaya dan mesin stabil".

## 25 Des 2026 23.54 WIB — Paket Lebaran 1-3 digabung, episode 7 diperiksa (cabang kerja)
- **Episode 7 Karin** (run 51782740691, 78,6 dtk) terkirim ke bot 19.49. Gambar pada waktu suara asli dilihat, rapi; tembus 0; singkron 116/142 kata cocok; tidak ada kata terpotong. Pemeriksa jeda menandai enam titik untuk didengar pemilik (0:16, 0:18, 0:28, 0:37, 0:46, 1:02). Belum dinilai pemilik.
- **Paket Lebaran 1-3** (`kerja/tempat` 9ec67e5): pencerita kaleng biskuit dan toples, 38 barang, 22 gerak termasuk minta maaf dan salaman, dandanan. Kerudung dan peci bawaannya mati. Karin mencium tangan Adik masih menembus (8 susunan), jangan dipakai.
- **Pembantu** berhenti 19.27-23.40 karena batas sesi, sekarang jalan lagi. Jadwal penjaga 25 Des sudah dihapus.
- **Perlu pemilik (sebelum 5 Jan)**: di video Lebaran, Ibu berkerudung dan Bapak berpeci atau tidak?

## 26 Des 2026 00.12 WIB — Alasan Jelek dan kartu nilai digabung (cabang kerja, belum dipasang)
- **Alasan sekali tekan**: Jelek langsung berlaku seperti biasa, lalu bot dan studio menawarkan Cerita, Gambar, Suara, atau Lewati. Alasannya disimpan permanen, dipakai nanti oleh belajar mingguan.
- **Kartu nilai**: lima pertanyaan berbeda per akun, tampil satu baris di kartu video, ketuk untuk rincian. Meminjam penilai yang sudah ada, tanpa panggilan Gemini tambahan. Hanya keterangan, tidak menahan atau meloloskan video.
- **Batasnya**: nilai "lucu" Satir berasal dari penulisnya sendiri (hampir selalu 8-9), jadi belum banyak membedakan. Cerita tulisan tangan kebanyakan "belum dinilai".
- **Belajar mingguan** mulai dibuat, sakelar per akun, bawaan MATI, mulai dari Satir sesudah hasil 3 Jan. Video dihitung sesudah berumur 7 hari, jadi satu putusan perlu sekitar 2-3 minggu. Jam tayang dicoba paling akhir dan bergeser paling jauh satu jam.
- **Uji di pohon gabungan**: 24 berkas uji, banding2 beda 0, alasan 23, kartu-nilai 45, panduan 219; Satir harian sama persis dengan `main`. Layar masih berjalan.

## 26 Des 2026 04.44 WIB — Seri bertanggal dan penulis Satir cerita digabung (cabang kerja, belum dipasang)
- Pekerjaan berhenti 00.20-04.40 karena batas sesi, lalu semua pembantu dilanjutkan.
- **Seri bertanggal** (hitung mundur Lebaran): Worker membaca daftar 36 episode dari repo privat sekali sehari dan membuat episode tiga hari sebelum tayang. Sakelar di Setelan Karin, bawaan MATI. Simulasi 53 malam: 0 malam kosong pada semua gangguan yang dicoba selama Kejar stok menyala; bila Kejar stok mati dan 1 dari 4 produksi gagal, 6-8 malam kosong. Belum diuji: Worker membaca repo privat sungguhan. 35 dari 36 episode masih berupa ide.
- **Penulis Satir cerita (tahap 2)**: dua versi, penilai, perbaikan, lalu kejadian yang digambar dan diperiksa kode. Biasanya 3 panggilan Gemini, paling banyak 6. Bila Gemini gagal, dipakai karangan tangan yang belum terpakai. Bank ide dan 16 karangan diperbarui di repo privat (cabang kerja). Baru diuji dengan jawaban tiruan, BELUM dengan Gemini sungguhan. Uji sesudah 15.00: mode naskah, `{"profil":"satir_cerita","ujiPenulisSatir":true}`.
- **Uji di pohon gabungan**: 24 berkas uji, seri-tanggal 41, kejar 23, wadah 29, panduan 232, penulis-satir 24, satir-umum 10, penulis-sorot 36; banding2 beda 0 (sebelum penulis Satir, yang tidak menyentuh Worker); Satir harian sama persis dengan `main`. Layar belum diulang sesudah seri bertanggal di pohon ini (pembantu: 127 lolos).
- **Berikutnya**: tahap 3 Satir cerita (jadwal, bawaan mati), gladi bersih pemasangan v8.23.0, belajar mingguan, penulis Karin.
- **Perlu pemilik**: 16 karangan Satir cerita tayang dulu sebelum tulisan mesin? (saran ya); kapan seri bertanggal dinyalakan (saran awal Februari).

## 26 Des 2026 04.58 WIB — Keputusan pemilik
- **16 karangan tangan Satir cerita tayang dulu**, baru sesudah itu tulisan mesin. Disetujui.
- **Lima episode Karin** (Telinga, Kakek, Kipas, Ibu Diam, Pahlawan Beres): "bagus semua, alurnya kuat, bagus buat awalan". Harapannya penulis otomatis bisa sebagus itu, jadi kelimanya dipakai sebagai patokan mutu penulis Karin. Syarat lima episode untuk mulai tayang (rencana sekitar 1 Jan 20.00) terpenuhi dari sisi mutu; tombol Terima di bot belum dipastikan.
- **Kerudung dan peci** diserahkan ke Claude, asal tidak menghambat yang sudah jadi. Diputuskan: dipakai hanya pada momennya (hari Lebaran, silaturahmi, berangkat tarawih, video minta maaf). Ibu dan Nenek berkerudung, Bapak dan Kakek berpeci. Sehari-hari di rumah tetap seperti biasa, jadi episode yang sudah jadi dan wajah tokoh tidak berubah.
- **Uji pohon gabungan** 04.48: layar 127, awal 15, simulasi 48, banding2 beda 0.

## 26 Des 2026 05.11 WIB — Daftar Menunggu Karin dibereskan (izin pemilik)
- **Kipas versi lama** (`v26122508155dq`) keluar dari daftar, berkasnya tetap di gudang privat (run 51855052511). Sisa 7: Telinga, Kakek, Pahlawan, Ibu Diam, Kipas betul `v26122508521m6`, Kue Ibu `v2612242140664`, Sandal `v2612241939j6q`.
- **Kue Ibu dan Sandal dirender ulang gambarnya saja** (izin pemilik). Alat baru `pipeline/gambar-ulang.js`, workflow Produksi mode `gambar`: suara lama disalin utuh (sidik suara harus sama), waktu kata dari storyboard lama, video diganti di id yang sama. Tanpa jatah suara. Naskah yang dibetulkan masuk `main` repo privat (ce9948f). Kedua lembar gambar dilihat Claude: tembus 0, perabot 0 gagal.
- Kue Ibu: run 51855464572 berjalan. Sandal menyusul sesudah produksi Satir 06.00, setelan `{"gambarUlang":{"id":"v2612241939j6q","naskahFile":"contoh/film-sandal.json","arsipRun":51586675006}}` (arsip Actions habis 31 Des).
- Cara kembali: berkas lama `<id>.mp4` tetap di gudang; `ganti` lewat rencana `stok/rapikan-*.json`.

## 26 Des 2026 11.26 WIB — Kue Ibu versi betul jadi, Satir 06.00 lancar, dua cerita Karin baru
- Pekerjaan berhenti lagi karena batas sesi (pulih 09.40, dilanjutkan 11.25).
- **Kue Ibu** (run 51855464572): suara sama persis dengan video lama, 88 dtk, sudah menggantikan yang lama di daftar. Bingkai 0:12 dan 0:35 dilihat Claude dari video jadi: tangan dan sapu tidak menembus. Render 3.055 dtk (jauh lebih lama dari Kipas), sedang diselidiki pembantu perabot.
- **Sandal**: run 51896445878 berjalan.
- **Satir 06.00** (run 51861144426, `v2612260603mgb`, konser BTS di GBK): 28,9 dtk, singkron lolos (63/72 kata), tidak ada kata terpotong, sambungan "Soalnya," kembali ke awal wajar, pertanyaan untuk komentar ada.
- **Kebun Permen dan Remot Hilang** disunting ulang (pembantu kipas) dan digabung (9143a6c): tembus 0, perabot 0 gagal; uji-film 601 gambar 0 gagal, uji-perabot 34 contoh buruk 0 lolos, uji-keluarga 34. Lembar gambar dilihat Claude. Kebun Permen antre produksi sesudah Sandal (1 jatah suara Karin), Remot menyusul. Empat cerita stok lain sedang disunting.

## 26 Des 2026 12.07 WIB — Belajar mingguan dan Satir cerita tahap 3 masuk cabang kerja (belum terpasang, sakelar mati)
- **Belajar mingguan** (kerja/belajar 10e109f): sakelar per akun di Setelan, bawaan mati. Tiap Senin 10.00-13.00 membaca angka penonton, paling banyak satu perubahan per akun, dikembalikan sendiri bila turun. Satir: pembuka, panjang, porsi keseharian, jam. Sorot: porsi series, jam. Karin: hanya jam (sekarang mentok karena jam sebelahnya dipakai). Simulasi 1.000 kanal tiruan: salah mengubah isi 3-6% per setengah tahun; beda besar ketemu 97-99%, beda kecil 10-17%, jam paling lemah. Saran: nyalakan di Satir sesudah hasil 3 Jan. Batas dan alasannya di `BUKTI` (worker.js).
- **Satir cerita tahap 3** (kerja/topik b97f9ca): sakelar "Satir cerita, Rabu dan Sabtu", bawaan mati, menggantikan produksi pagi, tetap menunggu Terima. Berita panas (skor 60 ke atas) didahulukan dan cerita mundur sehari; dua cerita masih menunggu = Satir biasa; gagal = diganti Satir biasa hari itu. Karangan tangan dulu (disetujui pemilik), cukup sampai ±20 Feb bila mulai 30 Des; bot mengabari saat sisa 3. Pukulan akhir sekarang diukur kode (benda utuh, besar, tidak tertutup subtitle); payung, ongkir, masak, takjil, kursi dibetulkan, gambar akhir ke-16 dilihat Claude. Berita selalu tayang lebih dulu, jadi satu cerita bisa menunggu ±2 minggu.
- **Repo privat**: bank ide Satir dan 16 karangan sudah di cabang utama (9821324), karena produksi membaca cabang itu. `ide-sorot.json` belum.
- **Uji gabungan keduanya**: 24 penguji darurat, banding2 3.106 langkah beda 0, banding3 beda 0 (pembanding: cabang kerja sebelum digabung), satir-beda sama persis dengan main, belajar 47, satir-cerita 22, satir-produksi 10, layar 138, panduan 242, simulasi-45 48, simulasi-cerita 27. Belum: Gemini, YouTube, dan Telegram sungguhan.

## 26 Des 2026 12.32 WIB — Sandal betul jadi, Satir cerita otomatis pertama jadi, gladi v8.23.0 lolos, Kebun Permen diulang
- **Sandal** (run 51896445878): 2.446 bingkai 3.007 dtk, suara sama persis, sudah menggantikan yang lama. Lembar gambar dari video jadi dilihat Claude. Antrean Karin tetap 7.
- **Kue Ibu dan Sandal jangan diposting sebelum v8.23.0**: posting versi terpasang mengambil berkas menurut nama (`<id>.mp4` = versi lama). Diperbaiki di cabang kerja (posting memakai nomor berkas dari studio). Sesi ini tidak diizinkan mengubah nama berkas rilis.
- **Satir cerita "Payung yang Salah Hari"** (run 51900804245, `v2612261219m88`, 30,3 dtk): jalur otomatis tahap 3 di produksi sungguhan, karangan tangan dipilih sendiri (sisa 15), singkron 52/61, tidak ada kata terpotong, gambar dilihat Claude. Menunggu dinilai pemilik.
- **Kebun Permen** (run 51896553545) dihentikan pemeriksa perabot: "brokoli rimbun melayang 17 cm". Ternyata salah tuduh: bak tanam membangun ulang isinya saat ganti ukuran, pemeriksa masih memegang yang lama. Dibetulkan di `tembus-perabot.js`, dua contoh ditambahkan ke uji-perabot (kode lama gagal, kode baru lolos: 34 buruk 0 lolos, 7 baik 0 dituduh, 754 posisi 0). Diproduksi ulang dengan job yang sama supaya rekaman suaranya dipakai lagi.
- **Gladi pemasangan v8.23.0** (kerja/audit 64285c1) digabung: pindah 24, campuran 37, layar 25, mundur 17, ganti-gambar 4, berita-sama 2, banding2 dan banding3 beda 0, simulasi-45 48, satir harian sama persis; diulang sendiri oleh Claude. layar.js sekali gagal 1 saat mesin penuh, sedang diulang. Jam teraman 10.05-14.00 WIB tanpa produksi berjalan, lewat PR supaya ada tombol Revert. Langkah mundur ada di PERAWATAN. **Izin pemilik sudah ditanyakan, belum dijawab.**
- Antrean GitHub dan CPU Cloudflare sungguhan belum bisa diuji.

## 26 Des 2026 12.35 WIB — Izin memasang v8.23.0
- Pemilik mengizinkan pemasangan v8.23.0 ke `main` lewat PR sesudah Kebun Permen selesai ("ya boleh"). VERSI dinaikkan ke 8.23.0, tanda 🔜 di PANDUAN dilepas (panduan 254 uji, 0 gagal). Dipasang di jam teraman (sebelum 14.00) saat tidak ada produksi berjalan. Cara mundur: tombol Revert di PR-nya, langkahnya di PERAWATAN.

**26 Des, 16.30 WIB (catatan sesudah jeda batas sesi 12.50-16.20)**
- Karin Nanam Permen jadi (run 51903436631, `v2612261233kmz`, 78,3 dtk, rekaman lama dipakai ulang): singkron lolos, tembus dan perabot bersih, lembar gambar dilihat rapi. Jeda "Tumbuh! | Permenku" 0,6 dtk jatuh di tarikan napas (diperiksa dari gelombang suara, bukan didengar). Menunggu dinilai pemilik.
- Pemasangan v8.23.0 (PR #5, f3af1a4) TIDAK jadi hari ini: render selesai 13.12 saat batas sesi habis, dan jam aman 10.05-14.00 sudah lewat. Dijadwalkan 27 Des 10.05, saat tidak ada produksi berjalan. Cabang kerja dibekukan di f3af1a4 sampai itu. Tanda gagal "Workers Builds" di cabang selain `main` memang selalu begitu sejak 21 Des, bukan masalah.
- Penulis Karin 2.0 (`kerja/penulis`) digabung di salinan terpisah: uji penulis 81 lulus (perlu `STUDIO_PRIVAT` dan `BAHAN_KELUARGA=.../contoh/bahan-mesin`), film 707 gambar 0 gagal, perabot 34 contoh buruk tertangkap semua, 9 cerita lama 0 gagal. Dengan Gemini asli BELUM teruji; autopilot Karin tetap mati. Batas bawah durasi 70 dtk.
- Cerita stok disunting ulang: Beli Garam dan Denda Bentar (perabot 0 gagal, suara belum direkam). Panggil Hujan dan Kamar Bocor jadi calon stok.
- Berjalan: produksi Remot Hilang (run 51928314623), uji penulis cerita Satir dengan Gemini asli (run 51928316434). Pembantu dilanjutkan: cerita stok, tempat dan kerudung, kecepatan render.
- 16.50: `kerja/tempat` digabung di salinan terpisah (eacc887): kerudung dan peci (hanya bila potongan menulis `dandan`: lebaran, silaturahmi, tarawih, maaf), keadaan puasa/lebaran, hidangan, isi rumah, foto keluarga. Uji: penulis 81 lulus, film 824 gambar 0 gagal, perabot 35 contoh buruk tertangkap dan 28 contoh baik tidak dituduh, satir harian sama persis. Gerak kain kerudung baru dilihat dari gambar diam, belum di video utuh.
- Uji Gemini asli pertama penulis cerita Satir (run 51928316434): TIDAK lolos, benar ditolak mesin. Model atas penuh (tanpa jawaban/503), yang menulis model cadangan, dan rangkaian kejadiannya tidak saling menyebabkan. Perbaikan mutu diserahkan ke pembantu penulis dengan 16 karangan tangan sebagai patokan. Tidak mendesak: karangan tangan masih 15.

**26 Des, sesudah 16.50 WIB (uneg-uneg pemilik)**
- **Gambar pecah saat membuka studio** ("gambar pecah dulu baru loading yang kamu bikin itu"): dugaan, BELUM dipastikan: itu layar pembuka bawaan Android dari ikon yang tersimpan saat aplikasi dipasang, sebelum halaman studio dimuat. Berkas ikon di repo tajam (192 dan 512). Saran: hapus lalu pasang ulang aplikasinya; bila masih pecah, minta tangkapan layar dan tambahkan ikon lebih besar.
- **Gaya 4 jadi mesin baru yang 100% terpisah**: saran pemilik (bukan perintah), "kalau waktu dan jatah masih ada". Pendapat Claude: setuju mesin, repo, dan pekerjaannya terpisah; kode unggah YouTube dan kabar Telegram disalin, bukan disambungkan; urutan tetap sesudah 3 gaya stabil (sesudah 12 Jan). Akibatnya Gaya 4 tidak lagi jadi pembukti pemisahan mesin/produk/wadah, sehingga pemisahan itu bisa dikecilkan. MENUNGGU jawaban pemilik.
- Pemilik setuju Gaya 4 terpisah dan dipikirkan nanti ("pekerjaan sekarang lebih utama"); pemisahan mesin/produk/wadah di studio lama dikecilkan. Pemilik juga bilang ketinggalan mengikuti alurnya karena kerja cepat: laporan berikutnya lebih sedikit dan lebih sederhana.
- **Tab Buat dirapikan** (temuan pemilik: "profil setengah sadar masih ada uji pov, profil lainya juga belum diberesin"): kartu "Uji gaya lain" dan tombol Sketsa POV Benda dilepas dari studio (kode gayanya tetap ada). Belum terpasang; ikut pemasangan sesudah v8.23.0. Isi tab Buat Sorot Misteri dan Pojok Bersuara (sekarang cuma satu kotak ide) diusulkan ke pemilik.
- **Remot Hilang jadi** (run 51928314623, `v2612261629apm`, 82,3 dtk, 0,74 dtk/bingkai): singkron lolos, tidak ada kata terpotong, tembus dan perabot bersih, lembar gambar dilihat rapi. Menunggu dinilai pemilik. Beli Garam dan Denda Bentar baru bisa diproduksi sesudah mesin gabungan masuk cabang kerja (27 Des).

**26 Des ±17.10 WIB: isi tab Buat dan jenis konten (DISETUJUI pemilik, "ya usulanmu aku setuju semua")**
- **Setengah Sadar**: topik (berita / sehari-hari) dipisah dari cara membawakan (Berita, Keseharian, Cerita). Keseharian dan Cerita dari berita hanya memakai berita umum (harga, cuaca, libur), berita kasus atau tokoh tetap di Berita; cerita dari berita punya batas hari, terlambat diterima = tidak tayang. Sesudah penulis cerita Satir lolos.
- **Sorot Misteri**: musiman (sudah ada di v8.23.0), tanpa unsur ibadah untuk horor; tab Buat memilih solo atau series.
- **Pojok Bersuara, tiga jenis**: Biasa (otomatis harian), Spesial (terikat tanggal, menggantikan yang biasa malam itu), Edisi khusus (maaf-maafan, permintaan penonton atau donatur: pemilik yang memulai dan memilih tanggal, tidak pernah tayang tanpa Terima).
- Nama penonton hanya disebut bila mengizinkan. Donatur boleh mengusulkan, keputusan cerita di pemilik; yang membayar supaya produknya muncul = iklan, ditandai promosi berbayar.
- Tab Buat disusun begitu sesudah v8.23.0 terpasang; pilihan yang penulisnya belum lolos ditandai "belum siap". Satu baris keadaan stok di atas tiap tab.
- **Alur ide manual DISETUJUI** ("oke"): tulis ide -> mesin menulis dan memeriksa naskah -> naskah dibaca pemilik di bot/studio (Buat video / Ubah / Batal) -> render -> Menunggu -> Terima. Ide manual selalu menunggu Terima walau autopilot menyala (sekarang Satir masih bisa menerima sendiri: diubah). Edisi khusus boleh diberi tanggal. Berita Satir punya tombol "Langsung buat". Karin dan Cerita Satir sesudah penulisnya lolos.
- **Loop di TikTok ada jeda sedikit** saat mengulang; di Telegram dan chat mulus (laporan pemilik). YouTube dan Facebook belum dicek.

**26 Des ±17.30 WIB: hemat jatah Claude sampai pemasangan**
- Jatah mingguan Claude 88% (sesi 57%), reset Senin 28 Des 12.00 WIB (dari pemilik). Semua pembantu dihentikan; yang disimpan dulu untuk pemasangan v8.23.0, 27 Des 10.06. Sampai Senin 12.00: jangan menyalakan pembantu, jadwal 21.37 dan 06.37 hanya pemeriksaan singkat.
- Belum selesai dan BELUM diperiksa: penulis cerita Satir versi baru (`kerja/penulis`, commit simpan sementara), kecepatan render (`kerja/perabot`, commit simpan sementara). Dilanjutkan sesudah reset.
- Diet Berdua dan Kok Sepi selesai dan digabung (0c03244), dilihat sendiri. Stok Karin 15: 9 sudah jadi video, 6 tinggal direkam (Beli Garam, Denda, Diet, Kok Sepi, Panggil Hujan, Kamar Bocor). Loop TikTok dibiarkan (keputusan pemilik).
- Usul urutan tayang Karin: Kipas, Telinga, Garam, Kamar Bocor, Kakek, Kue Ibu, Kebun Permen, Ibu Diam, Pahlawan, Denda, Diet Berdua, Sandal, Kok Sepi, Remot, Panggil Hujan.

**26 Des malam: temuan pemilik di Karin Nanam Permen (`v2612261233kmz`), semuanya BENAR sesudah dilihat bingkai per bingkai**
- 0:03 dan 1:02 air jauh dari ujung corong; 0:04 dan 1:06 tangan tembus buku; 0:18 muka tetangga berkerudung seperti terlipat (dagu masuk kain); 0:21 tangan Adik tembus piring; 0:30, 0:32, 0:35 batang permen tembus tangan Ibu, Nenek, Bapak. Pemilik: "aku sih oke, tapi untuk ukuran profesional ini cukup serius". Di video lain juga ada, dianggapnya kecil.
- **Sebab**: `tembus.js` hanya memeriksa tangan dan barang lawan BADAN atau KEPALA, tidak barang lawan TANGAN pemegangnya; asal air dan kerudung tetangga juga tidak diperiksa. Claude meloloskannya karena hanya melihat lembar gambar kecil. Laporan "tidak ada yang menembus" sebelumnya salah.
- **Rencana sesudah reset Senin 12.00** (pembantu Opus xhigh): (1) genggaman tiap barang dibetulkan di mesin (jari melingkari batang, telapak di bawah piring, jari di tepi buku), air dari lubang corong, kerudung tetangga memakai bentuk kerudung baru; (2) pemeriksa baru: barang lawan tangan pemegang, asal air/tuangan, kain lawan dagu; harus menangkap 9 temuan ini di versi lama; (3) periksa semua episode dan lihat gambar tangan dari dekat; (4) render ulang Kebun Permen dan episode lain yang cacatnya kelihatan, suara lama dipakai.
- Enam cerita baru TIDAK diproduksi sebelum mesin dibetulkan (mengubah rencana 27 Des).
- Pemilik soal Nanam Permen: suara oke; naskah, alur, dan pola akibat-sebabnya bagus dan kreatif, berharap Gemini juga mampu begitu. Temuan ke-10: tali sandal tidak kelihatan saat dipakai Bapak, padahal pada tokoh sandalnya ada.
  - Dilihat: benar, talinya terkubur di dalam kaki (dan jari kaki terpotong punggung kaki). Rencana: bentuk tokoh tetap (tali rendah, atasnya muka); saat DIPAKAI talinya bentuk sendiri, melintang di atas punggung kaki dan menjepit di antara jempol dan telunjuk, warna sama. Pemeriksa: tali harus terlihat saat dipakai. Berlaku juga untuk episode Sandal.
- **Tren tidak menunggu** (pemilik): Karin tayang tiap hari sejak ±1 Jan dari 15 episode; perlu ±24 cerita lagi untuk 16 Jan sampai seri Ramadan (awal Feb). 3-4 kali seminggu hanya cadangan. Belum dijawab tegas.
- **Ralat (sudah dua kali dikatakan pemilik): jatah Claude TIDAK dobel sampai 3 Jan.** Yang dimaksud dobel itu tombol reset gratis, sudah dipakai. Sesudah reset Senin 28 Des 12.00 jatahnya normal. Rencana kerja harus hemat: cerita baru memakai barang, tempat, dan gerak yang sudah ada.
- **Pemilik (26 Des malam)**: "kamu atur aja, sebisa mungkin jalankan sendiri tanpa aku, kecuali urgent atau keputusan yang sangat besar". Urutan kerja mulai Senin disetujui: gambar menembus -> uji penulis Karin -> cerita tambahan -> tab Buat dan alur baca naskah -> percepatan render dan penulis cerita Satir.
- **Catatan untuk nanti (permintaan pemilik)**: revisi foto profil, banner, halaman, dan bio Pojok Bersuara. Yang ada di `studio-v8/merek/` dibuat waktu gayanya masih benda bicara, belum keluarga Karin. Dikerjakan sesudah gambar menembus dibetulkan, sebelum tayang ±1 Jan; berkas dan teks siap tempel dikirim di chat, pemilik yang memasang di akunnya.
- **26 Des 21.37**: posting Satir 19.00 (`v2612220601xkn`) dan Sorot Misteri 21.00 (`v2612241522wu3`) sukses di YouTube dan Facebook. Besok 06.37 periksa Satir pagi, 10.06 pasang v8.23.0; pembantu tetap berhenti sampai Senin 12.00.
- **27 Des 06.37**: produksi Satir 06.00 (`jmy50w9xq`, run 52021816070) GAGAL di penulisan naskah: semua model teks Gemini menjawab 503 (server penuh), bukan kesalahan kode; belum memakai jatah suara. Satir yang terlihat di gudang tinggal satu (`v2612260603mgb`), cukup untuk malam ini. Diulang SATU kali ±07.35 lewat "ulangi yang gagal" (job sama); bila gagal lagi, dibiarkan.
- **27 Des 07.40**: ulangan BERHASIL: Satir berita `v2612270735f09` (Mikrotrans bayar Rp2.000, 24,8 dtk), naskah gemini-3.8-flash, singkron lolos, tidak ada kata terpotong, ujung bertanya lalu "Makanya ingat," menyambung ke kalimat awal. Berkas periksa tidak terunggah karena namanya sama dengan percobaan pertama (HTTP 422; kecil: tambahkan nomor percobaan pada nama berkas).
  - Dilihat sendiri di lembar gambar: adegan `angka` (kalkulator), tulisan kecil "Berlaku tiga jam perjalanan" tertindih subtitle ±2 detik. Kecil, tidak menghalangi tayang; dibetulkan sesudah v8.23.0 terpasang.
- **27 Des 09.45, soal jatah Claude (membetulkan ralat 26 Des)**: menurut layar Penggunaan dan halaman promo yang dikirim pemilik, ada DUA hadiah terpisah: (1) reset gratis sekali pakai, sudah dipakai; (2) pemakaian dihitung setengah (2x) sampai 3 Jan 16.00 PT = **4 Jan 07.00 WIB**, berjalan sendiri. Sekarang mingguan 90%, sesi 6%. Reset mingguan Senin 28 Des 12.00, dan minggu itu hampir seluruhnya masih 2x: waktu terbaik untuk pekerjaan berat. Sampai Senin tetap hemat.
- **27 Des ±09.55, pemilik bertanya**: antrean Satir kenapa berita terus, dan yang baru otomatis masuk barisan 3. **Diperiksa di kode dan catatan produksi**: 25, 26, 27 Des semuanya berita, 24 Des keseharian. (a) `pilihSumber`: berita berskor >= 60 selalu menang atas porsi 50:50, hanya dipaksa keseharian sesudah 3 hari tanpa keseharian; (b) `urutAntrean`: ⭐, lalu semua berita, lalu keseharian, dan sesama berita yang paling LAMA dulu, jadi berita baru di belakang berita lama dan tayang ±2 hari kemudian.
  - **Rencana (sesudah v8.23.0 terpasang, perubahan kecil, diuji dulu)**: paling banyak 2 berita berturut-turut lalu keseharian walau beritanya ramai; berita terbaru tayang lebih dulu; berita lebih dari 4 hari pindah ke belakang keseharian (tidak dihapus). ⭐ tetap paling depan, Satir cerita tetap menunggu Terima.
  - Tanggapan pemilik: stok dibuat sampai 10 terasa jadi penyebab; berita bagusnya tayang hari itu juga selagi segar (contoh konser BTS), "besok pasti udah lupa orang". **Rencana disesuaikan**: berita yang dibuat pagi tayang malam itu juga; berita lebih dari 2 hari (bukan 4) pindah ke belakang keseharian; stok 10 dibiarkan karena gunanya cadangan keseharian yang tidak basi.

**27 Des 10.07 WIB: v8.23.0 TERPASANG** (PR #5 digabung, `main` = 7d665d3; Workers Builds dan Pages sukses 10.07). Mundur: tombol Revert di halaman PR #5 (lihat PERAWATAN). Belum terbukti sampai posting 19.00 dan 21.00 malam ini berjalan.
- **27 Des 10.11 WIB: v8.23.1 TERPASANG** (`main` = 445d8e4, langsung ke main karena kecil; Workers Builds dan Pages sukses). Antrean Satir: ⭐, berita segar (terbaru dulu), keseharian (terlama dulu), berita lewat 2 hari. Produksi: paling banyak 2 berita berturut-turut lalu keseharian. Sorot Misteri dan Karin tidak berubah. Uji: `uji-worker/berita-segar.mjs` 15 uji, antrean, autopilot, wadah, series, musim, tanggal, satir-cerita, darurat, panduan lolos. Mundur: `git revert 445d8e4`.
  - Malam ini tanpa ⭐ yang tayang Mikrotrans; pemilik condong ke konser BTS, dengan ⭐. Besok pagi seharusnya keseharian (3 berita berturut-turut).
- **Kalibrasi juri Karin** (`kalibrasi-karin-1`, run 52048606615) dimulai 10.09, mode naskah, tanpa jatah suara.
- **27 Des ±10.20, pemilik bertanya**: Satir tayang 2-3 kali sehari? **Saran Claude (MENUNGGU jawaban)**: 2 kali, bukan 3. Berita pukul 12.00 (dibuat 06.00), keseharian atau Satir cerita tetap 19.00. Hari tanpa berita bagus = siang kosong. Dicoba 2 minggu dengan sakelar, dibandingkan angka penontonnya. Dikerjakan sesudah gambar Karin dibetulkan. Biaya: TikTok manual tambah satu sehari, naskah Gemini 2 sehari.
- **27 Des 10.33: kalibrasi juri Karin LULUS 10 dari 10** (14 panggilan; lima episode pemilik lolos 8,3-10, lima naskah buruk/rusak gagal). Hasilnya disimpan di gudang `contoh/kalibrasi-juri.json` (cabang kerja). Berikutnya: penulis dengan Gemini asli, job `tulis-karin-1` (topik panggil-hujan), hanya naskah, tidak dikirim ke bot.
- **27 Des ±10.40, pemilik setuju Satir lebih dari sekali sehari** ("baiklah, kalau begitu"), dengan usul: jumlah posting diatur di Setelan, dan antreannya dibuat tab di atas sebanyak jumlah posting. **Rancangan**: Setelan -> posting per hari 1/2/3, tiap jam punya jam dan isi (Berita / Keseharian dan cerita / Campur); saran awal 2 (12.00 berita, 19.00 keseharian). Antrean -> Siap tayang: tab per jam tayang di atas, hanya muncul bila lebih dari satu; video masuk tab menurut jenisnya, tombol Pindah jam bila mau ditukar; ⭐ berlaku per tab. Tab yang kosong = jam itu dilewati, tidak mengambil dari tab lain. Pilihan 1 = persis seperti sekarang. Dikerjakan sesudah gambar Karin dibetulkan; berlaku juga untuk rancangan tab Buat.
- **27 Des 10.55: `tulis-karin-1` BELUM SELESAI** (run 52051362033): kuota teks kunci Karin habis di tahap menyunting (kalibrasi tadi ikut memakai kuota itu; ditambah server penuh 503). Kerangka dan dua draf sudah jadi dan tersimpan di cache job. Dibaca sendiri: kerangkanya masuk akal, masih ada satu langkah kebetulan; draf belum dinilai juri. **Lanjut sesudah 15.00** (jadwal 15.37): jalankan lagi dengan job_id dan setelan yang SAMA supaya tidak mengulang dari awal.
- **27 Des ±11.00, pemilik bertanya**: wadah Instagram, X, atau yang lain perlu? **Saran Claude (belum dijawab)**: Instagram ya, sesudah tiga akun stabil (±sesudah 12 Jan), otomatis lewat Meta seperti Facebook; X dan lainnya tidak dulu; Threads paling akhir. Sekarang cukup pemilik mengamankan nama akun. Syarat dan izin API Instagram/X BELUM dicek ke dokumen resminya; cek dulu sebelum dikerjakan.
- **27 Des**: pemilik akan mengamankan nama Instagram, didaftarkan dengan Gmail kanal masing-masing. Satu akun per produk, nanti akun profesional (Bisnis) yang disambungkan ke halaman Facebook-nya. Penyambungan ke mesin tetap sesudah ±12 Jan.
- **27 Des 11.05**: masuk `main` (944b0d1, kecil): keterangan di adegan `angka` bentuk kalkulator tidak lagi tertindih subtitle (kalkulator sedikit dikecilkan bila ada keterangan), dan berkas periksa produksi yang diulang punya nama sendiri. 59 gambar pembanding Satir tidak berubah; bentuk kalkulator dilihat sendiri. Belum terlihat di video sungguhan.
- **Sampai Senin 12.00 hanya**: 15.37 lanjut `tulis-karin-1`, 21.37 cek posting, 06.37 cek Satir. Sesudah reset: pembantu Opus xhigh untuk gambar menembus.
- **27 Des ±11.30, pemilik (MENGGANTI aturan hemat sampai Senin)**: "sore uji gemini, malam periksa posting. nah habis itu lanjut aja sampai mentok (jatah habis). jangan sampai ada jatah sisa." Jadi sesudah pemeriksaan 21.37 malam ini langsung nyalakan pembantu Opus xhigh untuk **gambar menembus** (rencana di bagian "26 Des malam: temuan pemilik di Karin Nanam Permen"), satu per satu, sering commit, terus sampai jatah mingguan habis. Senin 12.00 jatah penuh, dilanjutkan dari commit terakhir.
- Instagram Pojok Bersuara: nama pengguna `pojok.bersuara`, sedang disambungkan pemilik ke halaman Facebook Pojok Bersuara. Dua akun lain menyusul, satu per hari.
- **27 Des 16.00: uji penulis Karin dengan Gemini asli** (`tulis-karin-1`, run 52082529697), topik panggil-hujan. **Naskah LOLOS juri** (7,6; alur 9,2; episode pemilik di uji yang sama 9,4), draf pertama dibuang sendiri dan ditulis ulang. **Batal di gambar**: 4 kalimat gambarnya tidak menunjukkan kejadiannya, jadi secara keseluruhan BELUM lolos.
  - Dibaca sendiri: sebab-akibatnya nyambung dan ada kejutan yang masuk akal; masih di bawah lima episode pemilik (leluconnya sedikit, satu petunjuk janggal, penutupnya lemah). Kejutannya kemungkinan terbawa dari bank ide.
  - Gambarnya: banyak bidikan Karin hanya berdiri tersenyum padahal kalimatnya memutar payung, menyanyi, melompat; mendung tidak terlihat gelap. Yang perlu dibetulkan di pemilih gambar (sutradara), bukan penulisnya. Hasil lengkap di gudang `contoh/uji-penulis/`.
- **27 Des ±16.15, usul pemilik**: input naskah manual di studio, tetap lewat uji mesin. **Claude setuju, digabung dengan alur ide manual di tab Buat**: dua pilihan, "Tulis ide" (mesin menulis) dan "Tulis naskah sendiri". Naskah: satu kalimat per baris; ucapan tokoh diawali nama dan titik dua; baris pertama pencerita; tempat dan gambar dipilih mesin, boleh diisi. Mesin memeriksa (panjang, sebab-akibat, juri, gambar tersedia, isi aman) dan memberi SARAN; kata-kata pemilik tidak diubah tanpa ditekan setuju. Nilai juri rendah = peringatan, boleh diteruskan; isi tidak aman atau gambar yang tidak bisa dibuat = berhenti. Selalu menunggu Terima.
- **27 Des ±16.40: skill `naskah-karin`** (permintaan pemilik: cadangan bila Gemini kewalahan, dipakai di Claude paket gratis). Ada di repo privat `skill/naskah-karin.zip` (sumbernya di folder yang sama): aturan, larangan, alur, standar mutu, 5 episode patokan, daftar yang bisa digambar, cerita yang sudah ada, dan pemeriksa `alat/cek.py`. Halaman bantuan resmi: skill buatan sendiri bisa di paket gratis, eksekusi kode harus menyala. **Diuji** dengan model Sonnet tanpa bantuan: naskah "Gelas Khusus Tamu" lolos dan bagus (disimpan di `contoh/naskah-usulan/`, belum disetujui). Belum dicoba di akun gratis sungguhan.
  - Bentuk hasil: kepala JUDUL/PENCERITA/BICARA, `---`, lalu `kalimat | tempat | waktu | yang terlihat`. **Input naskah di tab Buat harus menerima bentuk ini** dan bentuk polos tanpa kolom. Bila mesin gambar bertambah, skill dan zipnya diperbarui.
- **27 Des 18.10**: pemilik hanya punya SATU akun Claude dan tidak mau membuat akun gratis tambahan. Skill `naskah-karin` gunanya nanti, sesudah langganan berhenti dan akunnya jadi paket gratis. Selama masih berlangganan jatahnya sama dengan studio. Menu claude.ai sekarang hanya "Unggah plugin", jadi berkasnya `naskah-karin-plugin.zip` (sudah dikirim, belum dipastikan terpasang).
- Pemilik akan mencoba skill naskah sekali di chat biasa dengan Sonnet, lalu menunggu versi final. **Minta diingatkan**: pengingat terpasang 10 Jan 2027 10.20 (`Kirim versi final skill naskah Karin`).
- **27 Des 18.25: skill naskah terbukti dipakai pemilik** di chat biasa: "Kepagian Gara-Gara Sayang" (jam dinding; semua diam-diam memajukan jam, lalu semua diam-diam memundurkannya). Dinilai Claude bagus dan layak jadi stok, dengan satu perbaikan logika di baris 19. Pelajaran untuk versi final skill: tambah pemeriksaan "hitung ulang logika angka, waktu, dan jumlah".
- Baris 19 disetujui pemilik dan sudah diganti; "Kepagian Gara-Gara Sayang" masuk antrean pembuatan film (stok Karin ke-16).
- **27 Des 18.25**: jatah sesi 11% (pulih 20.30), mingguan 92% (pulih Senin 12.00). Pemilik: "selebihnya aku serahkan padamu, aku takkan ganggu lagi sampai senin siang". Pembantu Opus xhigh `kerja/genggam` dinyalakan untuk gambar menembus (10 temuan pemilik), dari a8a1e83 dan sesudahnya.
- **27 Des 21.10, temuan pemilik (urgent): senter Sorot tertutup keterangan TikTok dan YouTube.** Diukur dari dua tangkapan layar pemilik (720x1600): video tampil selebar layar, tidak terpotong; keterangan TikTok mulai ±y 1765 dan nama akun Shorts ±y 1580 (skala 1920), sedangkan kaca senter di y 1655. Di HP pendek 16:9 perkiraannya lebih parah. Perbaikan di `mesin/senter.js`: senter naik 130 px (`NAIK`), gagang diperpanjang dan meredup ke bawah. Dilihat di 8 adegan Piring Bapak bagian 2; Satir harian sama persis. BELUM di `main`, menunggu setuju pemilik karena mengubah tampilan Sorot; stok Sorot lama perlu dirender ulang.
- Posting 27 Des: Satir 19.00 dan Sorot 21.00 sukses di YouTube dan Facebook (run 52105302569, 52119444093).
- **27 Des 21.40, keputusan pemilik soal tampilan Sorot**: video yang sudah jadi DIBIARKAN (tidak dirender ulang), pengaturan hanya untuk video berikutnya, fokus tetap Karin. Senter tertutup keterangan tidak masalah baginya; yang utama stempel dan tulisan tengah dinaikkan supaya tidak menutupi subyek. Dikerjakan: stempel y 280 ke 190 (`mesin/inti.js`), label "Bagian 2" pusat 336 ke 250 (`mesin/senter-ruang.js`; di video baru label ini hanya tampil ±3 detik). Dilihat di 4 adegan: kepala tokoh yang tadinya tertutup label sekarang bebas. Satir sama persis. Senter naik 130 px ikut disimpan karena tidak merugikan.
- **BERIKUTNYA (28 Des, 10.05-14.00)**: bawa perubahan tiga berkas `mesin/inti.js`, `mesin/senter.js`, `mesin/senter-ruang.js` ke `main` (kecil, sudah disetujui).
- **28 Des 12.05**: jatah mingguan habis semalam, pulih Senin 12.00. Pembantu `kerja/genggam` terhenti di dac3d80 lalu dilanjutkan (tugas sama). Jadwal 21.37 dan 06.37 baru terbaca siang ini. Satir 28 Des 06.00 sukses dan memang keseharian: "Niat Nabung Sepuluh Persen Berakhir Jadi Sisa Receh" (29,4 dtk, sinkron lolos; isinya belum ditonton).
- **Perubahan tampilan Sorot masuk `main`** (stempel, label, senter); stok 11 cerita lolos, Satir sama persis.
- **Uji skill naskah di tiga AI gratis (oleh pemilik)**: Claude "Bapak Mendadak Rajin" bagus, calon stok sesudah "saku sarung" dibetulkan; Gemini "Bapak Nungguin Kurir" hanya bahan ide; GPT "Lantai Bersih, Bapak Kotor" tidak dipakai. Ketiganya lolos `cek.py`, jadi pemeriksa belum mengukur mutu cerita. Untuk versi final skill (10 Jan): tambah penilaian sendiri (kejadian berulang, jawaban tertebak dari awal, alasan tokoh, barang sesuai kenyataan), dan contoh naskah jelek beserta sebabnya. Disimpan di studio-gudang `contoh/naskah-usulan/`.
- **28 Des 12.15**: Satir pagi ditonton (lembar 16 gambar): rapi, loopnya menyambung; catatan kecil: di adegan dua orang, subtitle menutup mulut tokoh bawah. Posting tadi malam sudah dicek 27 Des. **Tiga pembantu Opus xhigh berjalan**: `kerja/genggam` (gambar menembus, dari dac3d80), `kerja/sutradara` (pemilih gambar penulis Karin, hanya `pipeline/`), `kerja/tab-buat` (tab Buat, naskah manual, Satir 1-3 kali sehari; bawaan tetap 1, tidak ada yang dinyalakan). Hasilnya belum ada dan wajib diperiksa sebelum digabung.
- Menunggu jawaban pemilik: "Bapak Mendadak Rajin" masuk stok dengan "sarung" diganti "celana".
- **28 Des ±12.30, pemilik**: "Bapak Mendadak Rajin" boleh masuk stok Karin (celana), stok cerita jadi 17 (9 sudah video, 6 naskah film belum direkam, 2 naskah polos: Kepagian Gara-Gara Sayang dan Bapak Mendadak Rajin). Naskah itu baru jadi sesudah direvisi pemilik berkali-kali; penilai di skill masih lemah. Versi final skill wajib punya tahap menilai yang tegas dan revisi sendiri sebelum menyerahkan hasil.
- **Hitungan render ulang semua video Karin**: mode `gambar` (suara lama disalin, tanpa Gemini/TTS) makan 51-52 menit per video. 9 video = ±7-8 jam mesin GitHub, bisa dicicil. Rencana: perbaikan diperiksa 28-29 Des, render ulang 29-30 Des, urut sesuai urutan tayang, dilihat 31 Des. Karena tayang satu per hari, yang wajib selesai sebelum ±1 Jan hanya beberapa episode pertama.
- **28 Des ±12.40, cara pemilik mendapat naskah bagus**: Claude gratis menyebut "bagian paling lemah", pemilik minta revisi, muncul kelemahan berikutnya, diulang dengan pesan "jangan sampai ada yang lemah, semuanya harus bagus dan lucu"; sisanya kalimat penghubung masih biasa. **Dimasukkan ke skill sebagai putaran juri wajib** (3-6 putaran, tiap baris ditandai lucu/penting/biasa) dan pemeriksaan logika dari kesalahan nyata. Baru di sumbernya, BELUM diuji; zip dikirim di versi final. Pertimbangkan cara yang sama untuk penulis Karin (Gemini), dengan hitungan kuota.
- **28 Des 13.15: tab Buat, tulis ide dan naskah sendiri, Satir 1/2/3 kali sehari SELESAI dibuat** (pembantu, 92ce903), digabung ke cabang kerja, BELUM di `main`. Diperiksa Claude: sembilan layar dilihat, jalur masuknya tetap lewat PIN atau kunci mesin, isi naskah tidak dicetak di catatan Actions, bawaan tetap 1 kali. Laporan ujinya: sekali sehari sama persis dengan versi terpasang (3.106 langkah, beda 0), layar 86/138/15 lolos. Satu uji lama gagal sejak sebelumnya (`simulasi-cerita`: "tiap hari panas beritanya dibuat"). Gladi pemasangan sedang dijalankan.
- Pilihan yang dipakai (diputuskan Claude sesuai izin "atur aja"): unsur ibadah di naskah Sorot = berhenti, hantu = peringatan; berita "Langsung buat" boleh diterima autopilot, yang dibaca dulu selalu menunggu Terima; naskah Satir dibacakan satu suara; saran jam ketiga 16.00 Campur; tombol tulis otomatis Karin mati sampai penulisnya lolos. Sebelum pemilik memilih 3 kali: cek batas unggah YouTube dan Facebook.
- Pemasangan: 29 Des 10.05-14.00 paling cepat, sesudah gladi lolos; kabari pemilik sebelum memilih 2 kali.
- **28 Des 13.35: gladi pemasangan tab Buat LOLOS terhadap versi terpasang (8.23.1)**: urutan tayang, produksi, dan kabar bot Satir serta Sorot sama persis sebelum dan sesudah dipasang, mundur dan maju aman, beban dalam batas gratis, layar 138 dan 86 lolos. Kegagalan pertama (10) karena pembanding `lama.mjs` masih 8.22.1. Yang tersisa 5 (gladi-pindah 1, gladi-mundur 2, gladi-layar 2) mengandaikan versi lama = 8.22 (belum kenal tanggal, alasan, dan setelan v3), jadi pengujinya yang perlu disesuaikan, bukan Worker-nya. Pembanding yang benar: `LAMA=<worker.js dari origin/main>`.

## 28 Des 2026 17.15 WIB — Tiga jenis episode Karin, tambahan produksi Satir, pemilih gambar
- **Usul pemilik, Claude setuju**: tiga jenis episode Karin. **Biasa** = seperti sekarang. **Spesial** = episode biasa ditambah benda atau pemanis (Ramadan dan lainnya). **Khusus** = boleh beda sendiri; contoh Lebaran: durasi lebih lama, banyak benda bicara, banyak dialog.
  - Batasnya: Facebook lewat jalur otomatis dibatasi 90 detik, jadi edisi khusus panjang perlu potongan pendek untuk Facebook. Perekam suara sekarang hanya pencerita ditambah satu tokoh, perlu diperluas dan direkam per bagian. Dikerjakan di paket Lebaran (5-8 Jan), naskah ditulis Claude. Tetap menunggu Terima. Belum ada kodenya.
- **Usul pemilik**: produksi otomatis Satir boleh melebihi jumlah tayang per hari, tetap melihat batas stok. **Dibuat di cabang kerja, BELUM di `main`**: Setelan → Jadwal → "Tambahan per hari kalau stok kurang" (1, 2, 3; bawaan 1 = seperti sekarang). Tambahannya keseharian (berita cepat basi), berhenti saat stok sampai target atau kuota habis, sehari paling banyak 5 video, tidak lebih dari 3 sekaligus. Uji: jam-tayang 52 lolos, bawaan sama persis dengan versi terpasang (3.106 langkah, beda 0), panduan 305 lolos. Belum dicoba dengan Gemini sungguhan.
- **Pemilih gambar penulis Karin** (`kerja/sutradara` 985abd0) digabung ke cabang kerja. Menurut laporan pembantu, gambar yang cocok dengan kalimatnya: 61% ke 89% di naskah penyetelan, 55% ke 75% di tiga film lain. Lembar "panggil hujan" dilihat Claude: mendung sudah gelap, tas benar ditaruh, payung diambil; adegan payung diputar masih belum ada geraknya. Uji Gemini asli `tulis-karin-2` (run 52272797226) dijalankan 17.10.
- **28 Des 17.20**: uji layar tab Buat 86 lolos dengan pilihan "Tambahan per hari". **Batas unggah dicek di dokumen resmi**: Facebook 30 Reels per halaman per 24 jam. YouTube 10.000 unit per hari; biaya satu unggahan 1.600 atau 100 unit (versi halamannya berbeda), jadi hitungan paling buruk 6 unggahan sehari untuk semua kanal yang memakai proyek yang sama. Satir 2 kali + Sorot + Karin = 4, Satir 3 kali = 5: masih muat, tetapi unggah ulang yang gagal ikut memakan jatah. Pembantu `kerja/naskah` (repo gudang) menulis 8 cerita Karin baru sekaligus menguji putaran juri skill.
- **28 Des 17.25, keputusan pemilik: Satir 2 kali sehari dulu**, alasannya memisahkan dua model: berita dan keseharian (12.00 Berita, 19.00 Keseharian dan cerita). Dinyalakan pemilik di Setelan sesudah versi baru terpasang (29 Des 10.05-14.00); belum menyala.
- **"Keseharian" diganti "Receh" (disetujui pemilik 28 Des 17.26: "oke, pakai Receh aja, ide yang bagus")**: hanya tulisan di studio, bot, dan panduan; nama di dalam kode dan data tetap `keseharian`, jadi stok lama tidak terpengaruh. Di cabang kerja, dipasang bersama tab Buat 29 Des. Uji: selain namanya, perilaku sama persis dengan versi terpasang (3.106 langkah, beda 0).
- **28 Des ±17.35: delapan cerita Karin baru** (pembantu, putaran juri skill dipakai pertama kali), dibaca utuh oleh Claude, layak semua: Tanya Kipas Dulu, Telur di Kulkas Dijemput Ibunya, Dimarahi Salah Sambung, Nenek Nggak Bisa Tidur, Motor Pura-Pura Rusak, Paket Buat Bapak Ganteng, Rahasia Aman di Kakek, Rapor Bapak dan Ibu. Ada di repo privat `contoh/naskah-usulan/`, masih naskah polos, belum dinilai pemilik. Gelombang kedua (8 lagi, ditargetkan lebih banyak pindah tempat) sedang ditulis.
- Penguji gladi pemasangan disesuaikan untuk versi terpasang 8.23 ke atas: gladi-pindah 24, gladi-mundur 17, gladi-layar 26, semuanya 0 gagal.
- **28 Des 17.44: uji penulis otomatis Karin dengan Gemini asli (`tulis-karin-2`) GAGAL di naskah**, belum sampai ke pemilihan gambar. Server Gemini ramai (banyak 503 dan tidak menjawab), draf terakhir dinilai juri 2,5 dari 10 karena akhirnya sudah ketahuan di kalimat 8. Jadi pemilih gambar yang baru BELUM teruji dengan Gemini. Juri menolak naskah jelek, itu benar. Kesimpulan: penulis otomatis Karin belum bisa diandalkan; selama berlangganan, cerita ditulis Claude. Tidak diulang hari ini supaya kuota tidak habis; uji lagi di jam sepi dengan topik lain.
- **28 Des ±17.50: gelombang kedua, delapan cerita Karin** dibaca utuh, layak semua: Bapak Dikira Tukang Parkir, Ibu Nggak Boleh Makan Kerak, Nenek Nggak Mau Pulang Sekolah, Adik Bawa Payung, Karin Pindah ke Kardus, Bapak Jago Ngumpet, Lampu Mati Tiap Jam Tujuh, Pak Ini Hari Apa. **Stok cerita Karin sekarang 33** (9 sudah video, 6 naskah film belum direkam, 18 naskah polos), cukup untuk tayang harian sampai awal Februari. Berikutnya: mengubah 18 naskah polos menjadi naskah film, sesudah perbaikan genggaman digabung.
- **28 Des 18.07, keputusan pemilik: episode perdana Karin = "Janji Tahun Baru Ketuker"** (jenis spesial, ±85 detik, naskah di repo privat `contoh/naskah-usulan/janji-ketuker.txt`), tayang **1 Jan 2027 20.00**. Rencana: film 28-29 Des, suara dan render 29-30 Des, dilihat pemilik 31 Des. Cadangan: Kipas.
- **Instagram Satir sudah dibuat pemilik**: `@kabarsetengahsadar`, nama tampilan "Setengah Sadar". Pojok Bersuara `pojok.bersuara`. Sorot Misteri belum.
- **28 Des ±18.35: merek baru Pojok Bersuara (keluarga Karin)** di `studio-v8/merek/Karin - 1/2/3` (foto profil Karin, banner YouTube, sampul Facebook), dirender dari mesin film dengan genggaman baru; dilihat dalam bentuk bulat kecil dan potongan aman HP. Gambar lama disimpan. Bio: "Keluarga Karin, diceritakan benda di rumahnya. Episode baru tiap malam! 🏠". Dikirim ke pemilik; belum dipasang di akun.
- **28 Des ±18.45: perbaikan genggaman tangan digabung ke cabang kerja** (dari kerja/genggam, 20 commit). Sebelum digabung Claude melihat sendiri ±190 gambar dekat tangan di 9 film; satu yang masih janggal (jempol menggantung saat membawa dus) dibetulkan. Sesudah itu 15 film diperiksa ulang: tidak ada yang menembus; 9 film yang sudah jadi diperiksa juga dengan waktu suara aslinya: tidak ada yang menembus, durasi dan kalimatnya cocok dengan suara lama, jadi bisa dirender ulang tanpa rekaman baru. `alat/periksa-tembus.js` dan `alat/lembar-film.js` sekarang juga menerima `story.json` hasil produksi.
  - Belum: pemeriksaan penuh semua tokoh x baju baru sebagian kecil; loncatan jari satu bingkai masih ada di beberapa film (tidak kelihatan pada kecepatan biasa).
  - Render ulang 9 video (mode `gambar`, dari cabang kerja) mulai 29 Des 00.12, urut: Sandal dulu (arsipnya habis 31 Des), Kebun Permen, Telinga, Kue Ibu, Pahlawan; sisanya (Ibu Diam, Kipas, Remot, Kakek) sesudah Satir 06.00.
- **28 Des ±18.50: calon v8.24.0 disiapkan** di cabang kerja (belum dipasang): nomor versi, bagian "Yang berubah di v8.24.0" di PANDUAN, tanda 🔜 dilepas, tampilan Sorot dari `main` ikut digabung. Uji: panduan, jam-tayang 52, manual 14, berita-segar 15, wadah 29, kejar 23, simulasi-45 48, belajar 47, satir-cerita 22, seri-tanggal 41, alasan 23, gladi-pindah 24, gladi-mundur 17, semua 0 gagal. Dipasang 29 Des 10.05-14.00 sesudah gladi layar.
- Film stok berikutnya (Jam Dimajuin, Bapak Mendadak Rajin, Kipas Geleng, Tukang Parkir) mulai dikerjakan pembantu di kerja/film-stok.
- **28 Des ±18.55: izin Instagram dicek di dokumen resmi Meta** (developers.facebook.com, Instagram Platform: Overview, App Review, Content Publishing, Resumable Uploads). Untuk akun milik sendiri cukup "Standard Access", TANPA peninjauan aplikasi. Syarat: akun profesional (Bisnis) yang terhubung ke halaman Facebook; izin token `instagram_basic` + `instagram_content_publish`; batas 100 kiriman API per 24 jam; unggahan video langsung lewat `rupload.facebook.com` (tiga langkah: buat wadah `upload_type=resumable`, kirim berkas, `media_publish`), jadi gudang privat tidak perlu tautan umum. Belum dicoba dengan akun sungguhan. Rencana tetap ±13 Jan.
- **28 Des malam, kabar pemilik**: foto profil, banner, sampul, dan bio baru Pojok Bersuara sudah dipasang semua. Instagram Pojok Bersuara dan Setengah Sadar sudah akun Bisnis dan terhubung ke halaman Facebook masing-masing. Yang belum hanya Instagram Sorot Misteri. Sisa untuk Instagram masuk studio: kode posting + token baru dengan izin Instagram (rencana ±13 Jan).
- **28 Des ±19.10: uji besar mesin film lolos.** Percobaan pertama mati karena memori habis (dua uji besar berjalan bersamaan), bukan karena filmnya. `uji-film.js` sekarang bisa dicicil: `--bagian=1..8`, satu bagian paling lama 4 menit. Kedelapan bagian: 0 gagal (835 gambar, kain, kendaraan, bekas keadaan, tangan, nama kembar). Render ulang boleh mulai.
- Jatah sesi 5 jam habis ±19.10, pulih 22.00 WIB. Dua pembantu (film perdana, film stok) terputus dan dilanjutkan 22.05 dari pekerjaan yang tersimpan.
- **28 Des 22.00, kabar pemilik**: Instagram `@sorot.misteri` (nama "Sorot Misteri") jadi, sudah akun Bisnis dan terhubung ke halaman Facebook. Ketiga Instagram sekarang siap.
- **28 Des 22.05**: posting 19.00 (Satir) dan 21.00 (Sorot) berhasil di YouTube dan Facebook. Render ulang dimulai 22.03 (lebih awal), 6 video antre: Sandal 52321493377, Kebun Permen 52321508759, Telinga 52321523249, Kue Ibu 52321538481, Pahlawan 52321553039, Ibu Diam 52321567566. Sisa besok 10.05 ke atas: Kipas, Remot, Kakek. Video hasil render diperiksa Claude dulu sebelum pemilik diminta menilai.
- **28 Des ±22.20, keputusan pemilik**: "karin perdana langsung masuk ig juga, jadi disemua wadah kumplit". Instagram dimajukan dari ±13 Jan. Kodenya selesai (`pipeline/instagram.js`, sakelar di Setelan → Platform, `cek-akun`, `uji-video` tanpa terbit, `susul-instagram-<id>`), masuk v8.24.0. Lolos 18 uji tiruan (contoh resmi Meta dipakai sebagai acuan); BELUM dicoba ke Instagram sungguhan. `cek-akun` 28 Des: ketiga token Facebook yang ada belum punya izin Instagram, jadi pemilik perlu membuat kunci baru `IG_TOKEN_3D` (langkah di PERAWATAN.md). Karin dulu; `IG_TOKEN` dan `IG_TOKEN_SENTER` menyusul sesudah Karin berhasil.
- **28 Des ±22.30: v8.24.0 siap dipasang.** Uji lengkap diulang sesudah Instagram masuk: layar 138, gladi layar 26, gladi campur 37, pindah 24, mundur 17, panduan 311, simulasi 45 hari 48, sisanya 0 gagal; gambar Satir harian sama persis dengan `main`. Dibanding `main` (sesudah kata "Receh" dan sakelar Instagram disamakan) perilaku harian identik: 3.106 + 11.391 catatan, 0 beda. `simulasi-cerita` yang gagal sejak dulu ternyata ujinya yang keliru: sesudah dua berita berturut-turut memang giliran Receh walau beritanya panas; ujinya dibetulkan. Pemasangan 29 Des 10.05–14.00.
- **28 Des 22.50: film episode perdana jadi dan digabung.** 23 kalimat, 47 bidikan, perkiraan 83–87 detik. Diperiksa Claude sendiri: semua bidikan, pergantian adegan, dan 68 tangan dari dekat, rapi. Pemeriksa: tembus 0, perabot 0 gagal, uji film 850 gambar 0 gagal, 16 film lain tidak berubah. Direkam dan dirender malam ini di ujung antrean render ulang (±03.30). Sesudah jadi, periksa lagi dengan `story.json` suara asli: `periksa-tembus`, `periksa-perabot`, bidikan 12, dan sampul detik 2,7. Pemilik melihat paling lambat 31 Des.
- Kunci Instagram: pemilik sudah membuat token baru dengan 8 izin (6 untuk posting + `read_insights`, `instagram_manage_insights` untuk angka); ketiga halaman dan ketiga Instagram terbaca benar. Menunggu `IG_TOKEN_3D` disimpan di GitHub.
- **28 Des 22.55: Instagram ketiga akun lolos uji sungguhan** (videonya diterima dan diolah Instagram, tidak diterbitkan): Pojok Bersuara, Setengah Sadar, Sorot Misteri. `IG_TOKEN_3D` sudah dipasang pemilik; dua yang lain tidak perlu kunci baru karena kunci Facebook lama ikut mendapat izinnya. Unggah langsung ditolak Meta, jadi Instagram mengambil lewat tautan sementara. Yang belum teruji: menekan terbit; pertama kali terjadi pada posting Satir 29 Des 19.00 sesudah v8.24.0 dipasang. Periksa malam itu juga.
- **28 Des 22.58, pemilik**: sempat mengusulkan jam 17/19/21 supaya tidak mepet, lalu setuju "mending jangan dulu". Jam tetap: Satir 12 dan 19, Karin 20, Sorot 21; dilihat lagi ±15 Jan (Karin bisa dicoba 15.00–17.00 dua minggu). TikTok diunggah tangan, boleh tidak tepat waktu. Jatah sesi Claude pulih 12, 17, 22, lalu 03; Claude mengatur jadwal kerjanya sendiri.
- 28 Des 23.00: mulai dicicil lewat pembantu di `/home/user/kerja/suara` (cabang `kerja/suara`): mesin suara banyak tokoh dan versi pendek untuk Facebook (bahan episode khusus Lebaran).
- **28 Des 23.08, hasil render Sandal**: suara sama persis, tali sandal sudah benar, tetapi **kaca pembesar Karin melayang ±13 cm dari tangannya** (di video lama juga). Sebabnya gerak `detektif`: tangannya tidak tercatat memegang, jadi kaca dan tangan didorong keluar dari muka sendiri-sendiri. Sudah dibetulkan (`kuat: 1`), dilihat dari dekat. Pemeriksa tembus sekarang juga melaporkan barang yang **melayang** (tidak disentuh tangan mana pun); 13 film pertama bersih, sisa pemeriksaan semua gerak dijalankan malam ini. Gerak ini dipakai Sandal, Remot, dan Kipas; yang sedang antre tidak memakainya. **Render Sandal lagi 29 Des siang** bersama Kipas, Remot, Kakek.
- **28 Des 23.05, usul pemilik untuk episode khusus Lebaran**: pagi yang sibuk, tiap tokoh punya satu benda yang bicara, lalu semua berkumpul dan Karin menutup dengan kamera mundur. Claude setuju; adegan, alur, dan dialog diserahkan ke Claude. Catatan lengkapnya di repo privat `contoh/lebaran/`. Dikerjakan 5-8 Jan.
- **28 Des 23.20**: pemilik setuju usulan "Pagi Lebaran" (pasangan tokoh dan benda, Ibu yang belum siap, penutup Karin, kamera mundur). Naskah 5-8 Jan, dibaca pemilik dulu.
- 23.20: v8.24.0 siap dipasang 29 Des mulai 10.05; `layar-buat.js` 86 uji 0 gagal sesudah Instagram masuk. Film stok jadi 4 (jam-dimajuin, bapak-mendadak-rajin, kipas-geleng, tukang-parkir), dilihat Claude: rapi, satu janggal kecil (rol rambut Ibu) sedang dibetulkan. Belum digabung.
- **29 Des 03.07, temuan pemilik: tangan semua tokoh terbalik kiri-kanan** ("sepertinya format tangan salah, kebalik kanan kirinya, semua tangan juga begitu"). Benar: jempolnya terpasang di sisi yang salah sejak tokoh 3D pertama dibuat. Dibetulkan (b50df67), genggaman papan catatan, raket, jemuran, dompet, termos, dan kunci ikut disesuaikan. Penguji sekarang menolak tangan yang tertukar.
  - Diperiksa: lembar tangan dari dekat untuk film perdana dan sembilan video yang sudah jadi, dilihat Claude satu per satu.
  - Akibatnya semua video Karin yang sudah dirender harus dirender ulang sekali lagi (gambar saja, suara lama). Urut: perdana, Sandal, Kebun Permen, Telinga, Pahlawan, Kue Ibu, Ibu Diam, Kipas, Remot, Kakek. Versi yang sekarang ada di bot jangan diterima dulu.
- **29 Des: dua render malam gagal di langkah terakhir** (Telinga dan Pahlawan, "fetch failed" saat menyimpan ke gudang). Gangguan jaringan, bukan videonya. Penyimpanan ke gudang sekarang dicoba lagi dua kali.
- 29 Des 03.17: mesin suara banyak tokoh dan versi pendek Facebook selesai di `kerja/suara` (4fb6a13), belum ditinjau dan belum digabung.
- 29 Des 03.33: uji mesin film sesudah tangan dibetulkan: delapan bagian, 0 gagal. Film perdana dengan suara asli 79,8 detik, 47 bidikan dilihat Claude, tidak ada yang menembus. Render ulang gambar: perdana (52379320663) lalu Sandal (52379536726). Rencana: Kebun Permen, Telinga, Pahlawan, Kue Ibu sesudah Satir 06.00 dan harus selesai sebelum pemasangan v8.24.0; Ibu Diam, Kipas, Remot, Kakek siang sampai ±18.30.
- 29 Des 04.58, hasil render tangan baru:
  - Film perdana `v26122902477of` LOLOS diperiksa Claude: 79,8 detik, suara asli, 19 bingkai tangan dilihat ukuran penuh, tidak ada yang menembus (dengan waktu suara asli), bunyi kembang api terdengar, sampul jelas, keras suara -14 LUFS. Tinggal dilihat pemilik (paling lambat 31 Des).
  - Sandal `v2612241939j6q` selesai, 20 bingkai dilihat: rapi. Kebun Permen antre (52393903087).
  - Pemeriksaan semua gerak semua tokoh: yang menyinggung tangan dan belum dipakai film mana pun sudah dibetulkan (busa cuci piring, kerupuk, anyam ketupat, piring ketupat). Tersisa: Karin mengaduk/mencuci di meja dewasa terlalu jauh dari jangkauannya, dan Adik versi baju kebesaran (gembor 14 mm, ember dan toples 8 mm).
  - Mesin suara episode khusus sudah ditinjau dan digabung di folder kerja tersendiri (`kerja/berikut`), diuji di sana, BELUM masuk cabang kerja: menunggu v8.24.0 terpasang.
- 29 Des 05.15:
  - Enam film stok selesai digambar (`kerja/film-stok` 357adaf, naskah `kerja/naskah-stok` b6c4912): jam dimajuin, Bapak mendadak rajin, kipas geleng, tukang parkir, salah sambung, Nenek sekolah. Semua lembarnya dilihat Claude; belum ada suara. Kekurangan kecil: murid tanpa sepatu di kelas.
  - `kerja/berikut` c7deca7 = cabang kerja + suara episode khusus + film stok. Sedang diuji penuh; dipasang SESUDAH v8.24.0.
  - Sorot otomatis 04.00 jalan: "Tiga Ketukan Meja" `v2612290455s9s`, 80 detik, ceritanya kuat. Gambarnya ada yang tidak cocok (pembuka bukan tangan mengetuk meja; adegan akhir di ranjang padahal di kantor). Pemilih gambarnya sedang dibetulkan pembantu di `kerja/sorot-gambar`.
  - Penulis Satir cerita dilanjutkan pembantu di `kerja/penulis`.
  - Antrean render sesudah Satir 06.00 masuk: Telinga, Pahlawan, Kue Ibu, Ibu Diam. Kipas, Remot, Kakek siang sesudah pemasangan.
- 29 Des 05.25:
  - Facebook Graph v25.0 LOLOS uji: `cek-akun` tiga akun baik (52397818117), dan uji unggah Satir diterima sebagai draf Facebook dan Instagram (tidak terbit). Uji sekarang memakai v25.0 dengan sendirinya; posting harian masih v21.0 dan diganti pada versi sesudah v8.24.0, jauh sebelum 21 Jan. Draf Facebook-nya boleh dihapus pemilik di Meta Business Suite (halaman Setengah Sadar).
  - Penguji `ganti-gambar`, `graph`, `panduan` disesuaikan dengan versi terpasang; calon v8.24.0 tetap 0 gagal.
  - Draf naskah "Pagi Lebaran" selesai lebih awal: gudang privat `contoh/lebaran/pagi-lebaran.draf.md` (29 kalimat, ±115 detik; versi pendek ±79 detik). MENUNGGU dibaca pemilik. Perlu dibuat: cermin dan kursi bermuka.
- 29 Des 05.55:
  - **Kebun Permen tangan baru LOLOS** (`v2612261233kmz-gvls6`, run 52393903087, 78,3 detik): 22 bingkai tangan dilihat ukuran besar, semuanya benar.
  - **Penulis Satir cerita selesai dan digabung** ke `kerja/berikut` (897ad81), kodenya ditinjau Claude. Sakelar mati = Satir harian sama persis. Dua kali sehari: berita 12.00 didahulukan, cerita menggantikan Receh hanya bila stok jam itu minimal 2, gagal = diganti Receh hari itu juga. Layak dinyalakan 30 Des untuk 16 karangan tangan; tulisan mesin menunggu juri dikalibrasi (±8 panggilan, sebelum pertengahan Februari). Supaya bisa mulai Rabu 30 Des 06.00, v8.25.0 harus terpasang 29 Des siang.
  - Kerupuk dan HP (film stok Bapak Mendadak Rajin, Kok Sepi, Denda Bentar) tidak lagi menembus telapak.
  - Naskah film stok dan patokan juri sudah di cabang kerja gudang privat (52382eb).
  - Pembantu baru: cermin dan kursi yang bermuka dan bicara (`kerja/cermin-kursi`).
- 29 Des 09.29, **arahan baru pemilik**: "efisiensikan kerja untuk penyempunaan mesin supaya bisa jalan sendiri. jangan sampai mengejar kualitas tapi malah mesin gagal auto pas kamu tinggal." Kuota Claude: reset Senin 4 Jan, 4-11 Jan normal, lalu tinggal 11-13 Jan. Mengganti arahan lama "jangan sampai ada jatah sisa".
  - Titik terlemah = penulis otomatis Karin: dua uji dengan Gemini asli, dua-duanya tanpa video. Dibetulkan di **v8.25.0** (v8.24.0 tidak pernah dipasang sendiri, isinya ikut di sini):
    1. autopilot Karin memakai 12 episode tulisan tangan dulu (`stok/keluarga.json` di gudang, `pipeline/stok-keluarga.js`); bot mengabari saat sisa 6, 3, habis;
    2. penulis otomatis "longgar" di produksi harian: cacat ringan jadi catatan "belum lolos ..." dan videonya menunggu Terima. Yang tetap batal: isi terlarang, setara naskah buruk, gambar rusak banyak. `setelan.longgar:false` = cara lama;
    3. Sorot dan Karin dicoba sekali lagi sore hari (16.00 dan 17.00) bila semua percobaan hari itu gagal;
    4. batas waktu produksi Karin 140 menit (dulu 90: menulis 35 + film 55 bisa lewat).
  - Ikut dipasang: gambar Sorot mengikuti tempat ceritanya (`kerja/sorot-gambar`), penulis Satir cerita dan dua kali tayang (`kerja/penulis`, sakelar mati), suara episode khusus, mesin 12 film stok.
  - Produksi Sorot 08.00 (52421531610) GAGAL: kuota model pro 429 dan server Gemini diam 7 menit, bukan kerusakan kode.
  - Render tangan baru selesai dan rapi: Telinga 78,6 detik, Pahlawan 84,5, Kue Ibu 88,0, Ibu Diam 88,0. Belum: Kipas, Remot, Kakek.
  - Uji: 82 penguji. Beda di `banding3` seluruhnya dari percobaan sore yang baru (dimatikan = beda 0). Penulis Karin 113 uji (Gemini tiruan). BELUM diuji dengan Gemini asli: cara longgar; dijadwalkan sesudah kuota pulih 15.00.
  - Ditunda (pemolesan): cermin dan kursi bicara (`kerja/cermin-kursi`), percepatan render (`kerja/perabot`).
- **29 Des 2026 10.00**: v8.26.0 disiapkan di `kerja/mandiri` (belum dipasang; rencana 30 Des 10.05 sesudah Instagram terbukti).
  - **Naskah Karin tulisan pemilik langsung jadi film** dari tab Buat (`tulisan.js` siapkanKeluarga, `naskah-keluarga.js` dariNaskah). Kata-kata tidak diubah. AI hanya melengkapi keterangan dan memilih gambar; kalau AI-nya mati, gambarnya dipilih kode dan videonya ditandai supaya dilihat dulu.
  - Diuji: 22 naskah usulan, bentuk lengkap dan bentuk polos, semuanya jadi walau AI dimatikan; 6 di antaranya diperiksa mesin 3D. BELUM diuji dengan Gemini asli dan belum dirender penuh.
  - Studio menolak lebih awal: dua orang berucap, benda tanpa wajah, atau naskah jauh lebih dari 90 detik. Daftar tulisan yang penuh sekarang memberi tahu (dulu diam-diam tidak tersimpan).
  - Posting Facebook memakai Graph v25.0.
- **29 Des 2026 10.05**: **v8.25.0 terpasang di `main`** (aee1c0c), pemeriksaan pemasangan lolos. Kembali ke sebelumnya bila perlu: 9719671 (v8.23.1). Render Kipas, Remot, dan Kakek dimulai. v8.26.0 lolos semua penguji.
- **29 Des 2026 11.55**: pemilik mau menghapus stok Receh format lama dan menahan yang bagus; bertanya apakah stok dibagi berita dan Receh. Ditemukan: tab-nya terpisah, tetapi target stok menghitung keduanya, sehingga sisa berita bisa membuat Receh kurang diisi. Dibetulkan di v8.26.0: saat ada jam khusus Berita, target stok hanya menghitung jam selain Berita. Sekali tayang tidak berubah. Uji jam-tayang 54, satir-cerita 49, kejar 27, simulasi 42 lolos.
- **29 Des 2026 siang, keputusan pemilik**: urutan prioritas = (1) Karin, produksi otomatis yang bagus dan stabil; (2) Satir; (3) Sorot, gambarnya sudah bagus, tinggal naskah yang kuat dan stabil. Jatah Claude dibagi menurut urutan ini.
  - Satir sudah dinyalakan pemilik 2 kali sehari. Untuk 3 kali (belum sekarang): saran 12.00 berita, 16.00 Receh + Cerita Rabu dan Sabtu, 19.00 Receh. Pilihan isi jam "Cerita saja" menyusul sebelum 12 Jan bila penulis ceritanya lolos uji.
- **29 Des 2026 12.02**: berita siang perdana (Satir 12.00) terbit di YouTube, Facebook, dan **Instagram** (posting Instagram sungguhan pertama, run 52453075532). Render Kipas, Remot, Kakek (tangan baru) dilihat dekat: rapi. Sepuluh video Karin siap dinilai pemilik; perdana perlu 📆 1 Jan sesudah Terima.
- **29 Des 2026 ±12.15**: v8.26.0 dipasang lebih awal karena Instagram sudah terbukti. Seluruh penguji lolos; beda `banding3` hanya di mode dua kali sehari (perbaikan target stok). Kembali ke sebelumnya: aee1c0c (v8.25.0).

## Rencana bersih-bersih 5 Jan 2027 (disetujui pemilik 29 Des 2026 ±15.31: "iya, hapus aja yang udah g dipake lagi")
- Dikerjakan 5 Jan 10.20 WIB (terjadwal), sebelum masa mesin dibiarkan jalan sendiri. Kode di bawah = commit terakhir tiap cabang, untuk mengembalikan bila perlu.
- Sisa Dev 2 (7 cabang), sekaligus menutup PR 1-4:
  - `docs/penyelarasan-dev-visual` 7e391ff4b74922b9942078c483dafdfe7327948a
  - `fitur/gaya-3d` 268bd4648a537d34e183f6cee8bee3307bc50664
  - `fitur/gaya-3d-cerita-utuh` 06fd974bb596ed796babe6f8845d657907927812
  - `fitur/pengetahuan-3d-mainline` 1e4943f4c8d21bc055a9f30a6ce64c8e68cfff35
  - `revisi/3d-cerita-visual` 62deb5b09277a391e31f9cdc57da8ad051a04f3f
  - `uji/3d-optimasi` 5cd8ba1f8745f42102dd1888b45d27a094a11ab9
  - `uji/3d-representatif` ca2069f32f2aa5d5df47a93a863db6aa20d114f4
- Sudah masuk `main` seluruhnya (16 cabang):
  - `autopilot` 162eeabe6669eef554ff6568367cd665e9950908
  - `fitur/autopilot-akun` 8090c39aa3cba04d32e2244ee7eb7aa95f476ab6
  - `fitur/cek-akun` bf303680b6ae4ce8800912ccbd169daef9d6808d
  - `fitur/naskah-manual` eced69b0b2db9d7e1cb9249c5febc06aef25a8b7
  - `fitur/pojok-cerita` a166ba74766c3ce9cec59de9c9df18cccf0c7fd5
  - `fitur/profil-akun` b8d0b44de5d95f75683f9a44d76bfc4b35bcc048
  - `fitur/satir-poles` d7dbbaaecf9d35a4884e68737061d3b335ca3f47
  - `fitur/satir-retensi` 8f76e0e62e85fda7102aa9593fd9aea89fd34b8d
  - `fitur/senter-audit` b8f925f60964d2efd93e097c26b9eeb5858f665e
  - `fitur/senter-peristiwa` 6277d3ab25c97684f0903d673b38a46cc741dc86
  - `fitur/senter-sorot-misteri` 2958860357ae9e81cf76948632bc0d43836e03b8
  - `fitur/wadah-tampilan` af4f2d118fa8993aee6e6db8a497d986c1cf5560
  - `fitur/3d-benda` 5699103b16a058b5c9cba03877ab95ba53960ed3
  - `keseharian` f027428de2b6f6dd3d070fe02ddfdc343fc8d262
  - `perbaiki-selaras` 4d2e2caceeba8ec4ca29e78eb3733457fd2aa7c9
  - `variasi-visual` 7b4e33a195c2e930be74f043ddd59368305a3e66
- Percobaan lama yang belum masuk `main` (3 cabang), dilihat isinya dulu:
  - `feature/naskah` 6e2ee6b3742a22a3c96cc762aea4349ede544d6d
  - `fitur/gaya-senter` e20992d3acf63a3d3b7db00b513da8e984ad18f5
  - `uji-mulut-variasi` a87208de70e3ae62d2d87697e152611646f933b4
- Folder `tes-rig` (v8 tidak memakainya). Masih bisa diambil dari riwayat git.
- `studio-v7` TIDAK dihapus, tetapi dipindah ke `ai-agent-studio/studio-v7/` bersama v6 (pemilik, 29 Des ±15.40: "studio v7 jangan dihapus. emang gak dipakai, tapi bisa jadi riwayat, kalau ga pindahin aja ke repo agent bareng v6"). Disalin dan dicocokkan dulu, baru dilepas dari `tes`; berkas v6 tidak disentuh.
- Tidak disentuh: `main`, `ccr-841e0e66-68hiqd`, `RIWAYAT.md`, `studio-v8`.

- **29 Des 2026 15.16**: uji nyata dimulai: film Karin dari stok (`uji-stok-karin-1`, run 52480037922) dan penulis Karin longgar dengan Gemini asli (`uji-longgar-1`, run 52480322720).
- **29 Des 2026 15.45, uji stok Karin LOLOS** (`uji-stok-karin-1`, run 52480037922, video `v2612291517j4j` "Kepagian Gara-Gara Sayang", 70,4 dtk): dari naskah stok sampai video tanpa bantuan, 28 menit. Singkron lolos, tidak ada kata terpotong, tembus dan perabot bersih, lembar gambar dan tangan dilihat: rapi. Memenuhi semua syarat terima otomatis (durasi 60-90 dtk, singkron, tanpa catatan). Dijalankan dari Actions, bukan dari jadwal Worker: jadwal 05.00 sendiri baru terbukti sesudah autopilot menyala. Sisa stok 11.
- Saran ke pemilik: nyalakan 🤖 Autopilot Pojok Bersuara, "Target stok" 15 (dengan 11 video siap, target 3 membuat mesin menganggur sampai ±8 Jan sehingga tidak teruji). Panduan diperbarui (di cabang kerja; masuk `main` pada pemasangan berikutnya).
- **29 Des 2026 15.50, keputusan pemilik**: "folder pengembangan dan isinya hapus juga aja, rencana gaya 4 kita tunda sampai kapan tau nanti ada waktu dan bisa langganan lagi, sementara ini lupakan dulu, kawal v8 aja sampai putus". Folder `Pengembangan/` (IDE-GILA.md, Peningkatan-Kualitas.md, Rancangan-Gaya4.md) dihapus di cabang kerja, hilang dari `main` pada pemasangan berikutnya; isinya masih ada di commit c2a7706. **Gaya 4 keluar dari daftar kerja** (termasuk rekaman hujan); tidak ditawarkan lagi kecuali pemilik memulai. Sampai langganan habis: hanya mengawal v8.
- **29 Des 2026 ±15.50**: pemilik menyalakan 🤖 Autopilot Pojok Bersuara, Target stok 15, dan 📆 Seri bertanggal. Pesan "tidak terbaca (HTTP 404)" wajar: `stok/bertanggal.json` belum dibuat (naskah Ramadan 5-9 Jan). Penguji `seri-tanggal` memastikan daftar 404 tidak menghalangi video biasa; sakelar boleh tetap menyala, daftar dibaca lagi tiap 05.00. Belum ada video Karin yang diterima. Bukti jadwal pertama: 30 Des 05.00 dan kejar stok 09.00.
- **29 Des 2026 15.54, uji penulis Karin longgar (Gemini asli) GAGAL** (`uji-longgar-1`, run 52480322720): bukan salah aturan cerita. Server Gemini 503 terus sejak 15.23, kuota teks habis 15.50 (permintaan yang ditolak 503 kemungkinan ikut terhitung). Naskah pertamanya tinggal SATU cacat sepele (kata "makanya" tiga kali) tetapi dibuang karena aturan longgar baru berlaku sesudah tulis ulang, dan tulis ulangnya mati.
- **Dibetulkan ±16.00 (cabang kerja, BELUM di `main`; dipasang 30 Des 10.05-13.50)**, hanya untuk produksi harian (longgar): (1) kata sambung terulang tidak pernah menahan naskah; (2) server mati saat merapikan: naskah dengan paling banyak 3 cacat tetap dipakai; (3) server mati saat menulis ulang: kembali ke naskah pertama; (4) server mati saat memilih gambar: gambar dipilih kode; (5) tahap yang boleh dilewati hanya mengulang sekali, menghemat kuota. Nomor 2-4 ditandai "belum lolos" = menunggu Terima. Isi terlarang, tidak aman, dan juri setara naskah buruk tetap membatalkan. Uji: uji-keluarga 120, tulisan-pipeline 89, stok-keluarga 10, naskah usulan: 0 gagal. Belum dengan Gemini asli: ulangi `{"profil":"3d","longgar":true,"jumlah":1,"diam":true}` mode naskah 30 Des sesudah 15.10 (kuota teks Karin hari ini habis).
- Produksi stok (30 Des 05.00 dan 09.00) tidak memakai kuota teks, jadi tidak terpengaruh.
- Uji Satir cerita TIDAK dijalankan hari ini: kuncinya dipakai produksi 06.00, dan servernya sedang ramai.
- **29 Des 2026 ±16.10, pemilik menanyakan pengamanan aset.** Keadaan: video dan naskah stok sudah di `studio-gudang` (privat); verifikasi 2 langkah aktif. Ditambah `HAK-CIPTA.md` (kalimat hak cipta yang disepakati 24 Des). Cadangan di luar GitHub (sasaran 28 Des, terlambat): berkas pertama dikirim ke pemilik hari ini untuk disimpan di Google Drive; versi akhir ±10 Jan. BELUM: lembar tokoh Karin untuk pencatatan hak cipta (sebelum 12 Jan), dan model Karin masih di repo publik. Saran Claude: model tidak dipindah sekarang (berisiko mengganggu mesin, dan riwayat git lama tetap memuatnya); menunggu keputusan pemilik.
- **29 Des 2026 16.20, pemilik**: setuju ("oke") salinan naskah lama di `tes` dihapus 5 Jan (hanya yang sama persis di repo privat dan tidak dibaca mesin). Pemilik menilai episode Sandal dan Kue Ibu bagus: punchline-nya menghidupkan naskah, salah sasarannya bikin greget, dan callback-nya kuat (rincian di repo privat `contoh/selera-pemilik.md`). Pola itu ditambahkan ke perintah penulis otomatis Karin (ATURAN); kalibrasi juri tetap berlaku, uji-keluarga 120 lolos, BELUM dengan Gemini asli (diuji 30 Des sore bersama perbaikan server mati). Dipakai juga untuk naskah Ramadan dan skill naskah versi akhir.
- **29 Des 2026 16.30, pemilik**: episode Kipas bagus (kejadiannya relate, pembenaran Bapak menguatkan karakter); "sepertinya semua yang kamu bikin diawal bagus. idenya, alur, plot, irama ... baiknya gemini juga bisa gini sih". Sumber lucu keempat ditambahkan ke perintah penulis. **Usul Claude, menunggu jawaban**: 13 naskah usulan yang belum terpakai dijadikan stok sesudah 4 Jan. Hitungan tayang harian: 11 video jadi (1-11 Jan) + 11 stok (s.d. 22 Jan) + 13 usulan (s.d. 4 Feb) + ±3 naskah baru, lalu seri Ramadan dan sesudah Lebaran (±8 Feb - pertengahan Maret); penulis Gemini jadi cadangan.
- **29 Des 2026 ±16.35, pemilik setuju**: "boleh, langsung masukkan ke stok aja, aku percaya kog, hehe". Ke-13 naskah usulan dijadikan film dan masuk stok Karin tanpa dibaca dulu; terjadwal 4 Jan 13.17 WIB (sesudah jatah reset). Karin memakai naskah tulisan tangan selama mungkin, penulis Gemini cadangan.
- **29 Des 2026 ±17.00, angan-angan pemilik (tidak mendesak, bukan tugas)**: kolaborasi dengan akun besar lewat layar di dalam cerita, seperti Bapak menonton tutorial mancing di episode Kipas; misalnya Ibu kurang tidur karena semalam menonton serial. "belum tentu juga butuh kolaborasi ... independent justru bagus malah". Catatan Claude: judul, cuplikan, atau tokoh milik orang lain hanya dengan izin pemiliknya; tanpa izin pakai tontonan karangan sendiri.
- **29 Des 2026, keputusan pemilik**: "oke, sinetron karangan ibu masukkan ke naskah baru nanti". Satu naskah baru (sesudah 4 Jan) berpusat pada sinetron karangan yang ditonton Ibu, dan boleh muncul sekilas di episode lain sebagai ciri khas. Semua buatan sendiri; perlu gambar layar baru. Masuk tugas terjadwal 4 Jan 13.17.
- **29 Des 2026 17.05, ending Kipas rusak (ditemukan pemilik)**: "kepala kipas masuk ke lantai, padahal sebelumnya bagus, jatuh kepalanya doang". Benar, dan lolos dari pemeriksaan Claude (catatan 12.02 "rapi" salah: yang dilihat dekat hanya tangan). Sebab: nama pilihan `tunduk` dipakai dua fungsi (derajat kepala kipas, dan benda pencerita mengangguk 0..1), jadi seluruh kipas ikut miring 46 derajat dan kepalanya tenggelam 39 cm. Tidak kena film lain.
  - Dibetulkan (8e9c86f), ending sama lagi dengan versi 25 Des. Render ulang gambar `gambar-kipas-i` jalan 16.57; versi Kipas yang di bot sekarang jangan diterima dulu.
  - Pemeriksa baru: benda bercerita yang tertelan lantai >5 cm = gagal. Semua film di `contoh/` diperiksa ulang.
  - **Ketemu sekalian**: stok `nenek-sekolah` pasti berhenti sebelum render, karena Kakek yang mengintip dari luar jendela dikira menembus dinding. Pemeriksanya dibetulkan; ke-12 film stok sekarang tidak ada yang menghentikan render. Harus terpasang di `main` sebelum giliran naskah ini (urutan ke-9).
- **29 Des 2026 17.05, Sorot gagal 08.00 dan 16.00** karena server Gemini ramai (503); produksi 04.00 berhasil. Tambahan (belum di `main`): percobaan ulang malam bila yang sore gagal bukan karena kuota, Sorot 22.00 dan Karin 23.00. Uji: kejar 31, auto 64, series 41, panduan 319, 0 gagal.
- **29 Des 2026 17.30, Adik Pahlawan (ditemukan pemilik)**: kunci tertelan meja, remot tenggelam di lantai, tali sandal Bapak tidak kelihatan. Sebab: kunci dan remot dipasang berdiri di sisi tipisnya (`miring: 90`), dan sandal Bapak dipasang sebagai barang di lantai, bukan dipakai. Dibetulkan: pilihan baru `rebah: 90` untuk barang (`letak`), dan `alas` untuk sandal yang dipakai. Pemeriksa baru: barang kecil yang terbenam lebih dari 30% ke alasnya = peringatan (menangkap kasus lama ini; semua film lain dilihat, tidak ada yang sungguhan). Render ulang `gambar-pahlawan-i`.
  - Pemilik: "kalau di revisi mulu, bakal habis duluan jatah mingguan". Usul Claude: catatan dikumpulkan dulu, dibetulkan sekali jalan; cacat kecil yang tidak mengganggu cerita dibiarkan.
- **29 Des 2026 malam, pemilik menerima 9 video Karin** (Siap tayang 9): "gak nemu cacat berat, dikit dikit boleh lah", "episode perdana oke, selebihnya bagus". Kipas dan Pahlawan belum diterima, menunggu versi pengganti. Video lama lainnya selesai, tidak direvisi lagi. Belum dipastikan: 📆 1 Januari pada perdana.
- **29 Des 2026 ±18.00, v8.27.0 siap pasang** (cabang kerja). 83 penguji: seri-tanggal dan simulasi-seri disesuaikan karena percobaan sehari naik dari 3 ke 4 (satu film hanya memakai sedikit rekaman, batas 10 sehari); banding3 terhadap versi sebelum percobaan malam: tanpa gangguan sama persis, bedanya hanya percobaan malam. Film Kipas pengganti (`gambar-kipas-i`) dilihat dari awal sampai ending: rapi, suara sama persis.
- **29 Des 2026 18.00, stok Satir dimulai dari nol (pemilik)**: Satir cerita Sabun dan Payung disetujui; semua video Satir lama di Siap tayang dihapus pemilik karena masih format lama dan sampulnya belum benar. "lihat nanti satir kejar stok". Produksi berikutnya 30 Des 06.00: satu berita (12.00), satu Receh (19.00), dan pengisi stok sebanyak "Tambahan per hari". Diperiksa 30 Des pagi: jumlah yang dibuat dan sampulnya.
- **29 Des 2026 18.05, keputusan pemilik**: berita Satir jam 12.00 tidak perlu cadangan. Kalau pembuatannya gagal, jam itu memang tidak posting ("biar tau juga"). Jangan diganti Receh.
- **29 Des 2026 18.12, monetisasi (ditanya pemilik; hasil pencarian, halaman resmi YouTube/Meta tidak bisa dibuka langsung dari sesi ini)**: YouTube tahap 1 = 500 pelanggan + 3 unggahan/90 hari + 3 juta tayangan Shorts/90 hari (dukungan penonton, bukan iklan); bagi hasil iklan = 1.000 pelanggan + 10 juta, dan untuk pendaftar baru mulai 1 Feb 2027 jadi 20 juta tayangan Shorts/90 hari. Facebook Content Monetization = undangan, isi formulir minat di Dasbor Profesional → Monetisasi. Instagram: Gifts/langganan untuk Indonesia, sumbernya bertentangan, cek dasbor akun. Risiko: aturan YouTube "konten tidak asli" (templat berulang, produksi massal) berlaku untuk seluruh kanal. Belum ada pekerjaan kode.
- **29 Des 2026 18.20, Pahlawan pengganti (`gambar-pahlawan-i`) selesai dan dilihat dari awal sampai ending**: remot dan kunci utuh, tali sandal Bapak kelihatan, suara sama persis. Sisa kecil: remot di sofa (±detik 15, satu potongan pendek) sedikit terangkat, bayangannya terpisah tipis. Dibiarkan sesuai kesepakatan "dikit dikit boleh lah"; tidak dirender lagi.
- **29 Des 2026 21.38, posting malam**: Satir 19.00 dan Sorot 21.00 tayang di YouTube, Facebook, dan Instagram; tidak ada yang gagal.
- **29 Des 2026 ±22.00, celah tayang dobel (masukan yang dikirim pemilik, diperiksa di kode)**: yang SUDAH ada: satu antrean GitHub per video, status dibaca ulang sebelum memicu, hasil dicatat begitu satu wadah berhasil dan dicoba 5 kali, tidak ada unggah ulang otomatis sesudah gagal. Yang benar kurang, dibetulkan di v8.27.0 (cabang kerja): (1) klaim yang gagal dulu langsung "boleh"; sekarang dicoba 5 kali (±3 menit), lalu bertanya ke catatan GitHub (judul run "Posting <id>"), pernah ada = tidak diunggah dan dikabarkan; (2) ditemukan sendiri: klaim yang gagal juga membuat Karin yang gambarnya sudah diganti memakai berkas LAMA; sekarang berkas versi terakhir; (3) sambungan YouTube putus: bertanya ke sesi unggah yang sama, sudah masuk = selesai, separuh = diteruskan, tidak pasti = berhenti dan pemilik memeriksa kanal. Penguji baru `darurat-dobel.js` (12 lolos). Belum teruji: putus sungguhan di YouTube. Facebook dan Instagram yang putus di langkah akhir tetap diperiksa manual. KV tidak atomik: tetap, tertutup oleh antrean per video.
- **29 Des 2026 ±22.30, batas isi repo umum dan privat** (masukan dari pemilik): aturannya di `studio-gudang/CATATAN-PRIVAT.md`. Rencana isi cerita yang belum tayang tidak lagi ditulis di berkas ini. Bersih-bersih 5 Jan: baca juga daftar di sana.
- **29 Des 2026 malam, dokumen Dev 2 dihapus (diminta pemilik: "gak guna lagi, hapus aja")**: `KOMUNIKASI-DEV.md`, `LAPORAN-PEMILIK.md`, `PENYELARASAN-DEV-VISUAL.md`, dan folder `arsip/` berisi versi lamanya. Tidak dibaca mesin. Hilang dari `main` saat v8.27.0 dipasang; masih ada di riwayat Git (b9209f6).
- **29 Des 2026 malam, TikTok otomatis lewat Buffer (disetujui pemilik: "baiknya kita coba, kalau gagal manual masih bisa")**: dibandingkan dengan Tondok (harga tidak jelas, belum teruji), Upload-Post (gratisnya tanpa TikTok), PostWire (20 video sebulan), dan API TikTok langsung (tanpa audit hanya tayang pribadi). Jalurnya sudah dibuat di v8.27.0 (`pipeline/tiktok.js`), MATI sampai `BUFFER_KEY` dan `TIKTOK_NAMA…` diisi. Penguji `uji-worker/tiktok.js` 17 lolos dengan Buffer tiruan. BELUM: dicoba dengan Buffer sungguhan. Urutan: pemilik menyambungkan → `cek-akun` → satu video satu akun (`susul-tiktok-<id>`) → akun lain.
- **29 Des 2026 23.20**: pemilik sudah menyambungkan ketiga akun TikTok ke Buffer (paket Free) dan menyimpan `BUFFER_KEY` (berlaku 1 tahun, habis ±29 Des 2027). `TIKTOK_NAMA` tersimpan di Secrets; mesin membaca Secrets dan Variables. Uji pertama: berita Satir 30 Des 12.00 sesudah v8.27.0 terpasang; bila berhasil, `TIKTOK_NAMA_SENTER` dan `TIKTOK_NAMA_3D` menyusul.
- **29 Des 2026 ±23.35, uji nyata TikTok lewat Buffer BERHASIL** (run 52562319897, diminta pemilik "uji sekarang aja"): *Payung yang Salah Hari* tayang di TikTok Setengah Sadar, tautannya didapat. Menunggu pemilik melihat: tayang untuk umum, suara dan gambar normal. Berlaku otomatis sesudah v8.27.0 terpasang di `main`.
- **29 Des 2026 ±23.45, pemilik: uji TikTok "semua aman"**, nama dua akun lainnya sudah diisi. Ketiga akun otomatis mulai v8.27.0 terpasang.
- **29 Des 2026 ±23.50**: pemilik menerima Kipas dan Pahlawan versi pengganti (stok Karin 11 video, sampai 11 Jan). TikTok Pojok Bersuara: akun pribadi mati, status akun aman. Bot: video hanya dikirim kalau TikTok gagal atau belum pasti (diminta pemilik; memang sudah begitu).
- **29 Des 2026 ±23.55, pemilik**: "jatah juga jangan sampai sisa". Rencana: 13 naskah usulan Karin yang tadinya dijadwalkan 4 Jan mulai dikerjakan 30 Des sesudah v8.27.0 terpasang dan posting 12.00 dicek, beberapa per hari; lalu naskah Ramadan. Sisakan sedikit untuk kejadian mendesak sampai reset 4 Jan.
- **29 Des 2026 23.45, jatah Claude (tangkapan layar)**: mingguan 65% terpakai (pagi tadi 54%), reset Senin 4 Jan 12.00, dobel sampai 4 Jan. Pegangan: ±6% sehari sampai 4 Jan, sisakan ±5%. 4-11 Jan jatah normal. Mulai 11 Jan belum pasti (mungkin jatah seminggu penuh untuk 2-3 hari): yang penting harus selesai sebelum 11 Jan, sesudahnya hanya tambahan.
- **30 Des 2026 dini hari, langganan Claude**: periode berjalan sampai 14 Jan 2027 (tanggal tagihan berikutnya di Google Play). Sesi cloud tidak tersedia di paket gratis, jadi anggap obrolan pembangun tidak bisa dipakai lagi sesudahnya: semua yang dibutuhkan harus ada di repo dan panduan. Batas mandiri mesin tetap 12 Jan.
- **30 Des 2026 dini hari, naskah Karin dari AI gratis (Muse)**: satu naskah dikirim pemilik, lolos pemeriksa, terbaik dari tiga AI gratis yang dicoba. Versi rapinya disetujui masuk stok, jadi ada 14 naskah usulan yang akan difilmkan. Pemilik mencoba beberapa naskah lagi; bila mutunya tetap, caranya masuk panduan mandiri sebagai penulis pengganti sesudah langganan habis.
- **30 Des 2026 dini hari, audit Studio v8 dari AI lain (dikirim pemilik)**: dicocokkan dengan kode. Yang masuk v8.27.0: pita pasar di Satir tidak lagi menampilkan persen karangan (tinggal nama dan panah), gaya salah ketik berhenti dan tidak menjadi video Satir, penyaringan tautan dan nomor video, keterangan lisensi font (`aset/font/BACA.md`). Sudah beres sebelum audit: posting dobel saat Worker mati. Masuk bersih-bersih 5 Jan: workflow `studio-v8-3d-render-uji.yml` (sisa Dev 2, berkasnya sudah tidak ada). Dipertimbangkan sebelum 12 Jan: cadangan setelan dan antrean, batas waktu sambungan. Tidak dikerjakan: rombak besar `produksi.js`, Durable Object, aksesibilitas (berisiko atau tidak menambah kemandirian mesin). Rinciannya di catatan privat.
- **30 Des 2026 06.25, autopilot pagi**: Sorot 04.00, Karin 05.00 (PERTAMA kali otomatis, dari stok naskah, 32 menit), Satir berita dan Satir cerita 06.00: keempatnya berhasil, walau Gemini beberapa kali ramai (503) dan ditangani sendiri. Penguji penuh v8.27.0 selesai: 84 lolos, `banding3` berbeda hanya karena percobaan malam (dibanding versi sebelum audit: beda 0). Siap dipasang 10.05.
- **30 Des 2026 pagi, pemilik soal PIN**: "pin biarin aja, protection perlu, berlebihan malah lebay dan menyusahkan sendiri nanti". PIN tidak diubah dan tidak ditanyakan lagi; pengamanan secukupnya saja.
- **30 Des 2026 pagi**: tiga naskah dari AI gratis (Muse) dirapikan dan disetujui masuk stok (Halaman Bersih, Motor Basah, Ponsel Dicari). Total 16 naskah usulan menunggu difilmkan, mulai hari ini sesudah v8.27.0 terpasang. Kesimpulan: Muse cocok sebagai pencari ide dan penulis draf; kejutan dan penutup tetap perlu dirapikan. Masuk panduan mandiri.
- **30 Des 2026 10.21, v8.27.0 TERPASANG di `main` (e56b098)**. Sebelum dipasang: penguji penuh lolos, penguji film delapan bagian 0 gagal. Mundur: 294532a. Yang berlaku sekarang: TikTok otomatis lewat Buffer, posting tidak dobel saat Worker mati, percobaan malam 22.00/23.00, penulis Karin longgar (belum dinyalakan), perbaikan audit. Produksi susulan 07.00-09.00 juga berhasil (2 Satir, 1 Sorot, 1 Karin).
- **30 Des 2026 11.26, 16 film Karin masuk stok** (`stok/keluarga.json` di gudang privat, `main`; sekarang 28 judul). Semuanya dari naskah yang sudah disetujui pemilik, gambarnya disusun tanpa kuota AI. Sudah diperiksa: pemeriksa tembus dan perabot 0 gagal, lembar gambar tiap film dilihat, tangan yang memegang barang dilihat dari dekat. BELUM: jadi video dengan suara asli. Label paket kurir diganti dari "UNTUK: IBU" jadi "UNTUK: RT 05" supaya cocok dengan semua cerita (uji film bagian 4 dan 5: 0 gagal). Alat pembuatnya disimpan di gudang `contoh/alat-film/`.
- **30 Des 2026 12.02, posting harian Satir berita**: YouTube, Facebook, dan Instagram berhasil. TikTok diterima Buffer dan mendapat jawaban akhir ±46 detik kemudian, tetapi catatan mesin tidak menulis jawabannya (tayang atau ditolak), jadi BELUM dipastikan; pemilik diminta melihat pesan bot. `posting.js` sekarang menulis satu baris hasil TikTok (`ok`, `ragu`, tautan, alasan) supaya mulai posting 19.00 bisa diperiksa sendiri.
- **30 Des 2026 ±15.55, v8.28.0 siap di cabang kerja, BELUM dipasang (rencana 31 Des 10.12)**: cadangan mingguan setelan, antrean, catatan ide, dan naskah tersimpan ke gudang privat, tanpa token dan izin YouTube. Jalan sendiri sesudah posting harian, tiga berkas bergantian. Pemulihan lewat Actions `video_id` = `pulihkan-cadangan`: hanya mengisi yang hilang, dan yang tadinya Siap tayang kembali ke Menunggu supaya tidak tayang dua kali. Penguji baru `uji-worker/cadangan.mjs` 16 lolos. BELUM: dicoba dengan Cloudflare sungguhan. Batas waktu sambungan pendek tidak dikerjakan: Node sudah memutus sendiri sesudah 5 menit diam dan tiap pekerjaan punya batas waktu.
- **30 Des 2026 ±15.55, panduan mandiri untuk pemilik** mulai ditulis di gudang privat (`PANDUAN-MANDIRI.md`, draf, cabang kerja): rutinitas, menambah naskah dari AI gratis, yang dilakukan kalau macet, masa berlaku sambungan. Bagian mutu penulis mesin dan kalender Ramadan dilengkapi sebelum 12 Jan.
- **30 Des 2026 15.37, uji penulis Karin longgar dengan Gemini asli dimulai** (run 52713421548, naskah saja, tanpa video). Hasil ditulis di bawah.
- **30 Des 2026 16.05, uji penulis Karin longgar SELESAI: GAGAL** (run 52713421548). Dua putaran dengan Gemini asli: juri memberi 5,2 lalu 5,3 (batas 7,5; batas bawah longgar 5,5; naskah yang memang buruk ±4,5). Lemah di sebab-akibat, suara pencerita, dan lucunya; di tengah jalan beberapa kali 503 dan satu model 429. Artinya kalau stok naskah habis, mesin bisa memakai kuota tanpa menghasilkan video. Batas TIDAK diturunkan (naskah jelek jadi lolos) dan penulis otomatis Karin tetap MATI. **Keputusan: stok film tulisan tangan ditambah sebanyak mungkin sebelum 12 Jan**; naskah dari AI gratis lewat "naskah tempelan" sudah terbukti jalan walau Gemini mati total (diuji 3 naskah, tanpa AI, 1 detik).
- **30 Des 2026 ±16.00, beban Worker v8.28.0**: penguji `gladi-beban` melaporkan naik ±2 md, ternyata alat ukurnya yang berat sebelah (versi baru selalu diukur belakangan). Diukur bergantian pada isi yang sama: 26,01 lawan 26,03 md, jadi tidak lebih berat.
- **30 Des 2026 16.40, stok Karin ditambah: 13 film tulisan tangan baru** (naskahnya di gudang privat, isinya tidak ditulis di sini): cinta-tertukar (sinetron karangan yang ditonton Ibu, permintaan pemilik), celengan-klotak, langganan-sayur, baju-kondangan, dokter-karin, kursi-kakek, mangkuk-hijau, makan-lagi, guru-datang, kerja-bakti, hemat-listrik, jagain-anak, tamu-lima-menit. Semua lolos pemeriksa naskah. Gambar dipilih satu-satu, dilihat lembarnya, lalu diperiksa tembusan dan perabot.
- **Mesin 3D ikut bertambah untuk film itu** (cabang kerja, dipasang bersama v8.28.0): siaran TV `sinetron` (5 babak) dan `hemat`, barang `setangkai`, `toples_permen`, `kebaya`, bantal sofa bisa dibawa, kebaya Ibu berkancing. Perbaikan yang juga berguna untuk film buatan mesin sendiri: penonton TV tidak lagi terpotong tepi gambar. **Film baru WAJIB menunggu mesin ini ada di `main`** sebelum dimasukkan ke stok, karena memakai barang yang belum dikenal mesin lama.
- Penguji sesudah penambahan mesin: film 3D 8 bagian 0 gagal (bagian 7 sempat 2 gagal: daun bunga mengenai jari, sudah digeser), penguji keluarga 120 lulus 0 gagal.
- 30 Des 16.52: 13 film Karin baru SELESAI (0 gagal di pemeriksa tembus dan perabot; lembar dan tangan dari dekat sudah dilihat). Terakhir dibetulkan: garis bantal yang menonjol, bunga celengan, gorengan Bu RT (barang baru `tahu_goreng`), piring kosong di jagain-anak. Film ada di cabang kerja studio-gudang `contoh/`; masuk `main` gudang sesudah v8.28.0 terpasang (31 Des 10.12). Belum pernah dirakit dengan suara sungguhan.
- 30 Des 17.06: penguji diulang sesudah barang baru: film 3D 8 bagian 0 gagal; keluarga 120 lulus; penguji Worker 87 baris, yang tidak 0 hanya `banding3` (wajar) dan `gladi-beban` (alat ukurnya berat sebelah, sudah dijelaskan). v8.28.0 siap dipasang 31 Des 10.12.
- **30 Des 2026 17.10-18.20, pemilik menemukan kaki Bapak menembus sarung di Karin Manggil Hujan (00:32), "kasus begini ada mulu ya"**. Yang dibetulkan sumbernya, bukan satu adegan:
  - **Sebab**: kain sarung/daster orang yang duduk jatuh sampai bawah telapak, dan mesin kain hanya mengenal paha dan betis. Penguji memakai rumus yang sama, jadi ikut buta; pemeriksa tiap episode malah tidak memeriksa kaki lawan kain sama sekali. Berlaku untuk semua tokoh bersarung, berdaster, atau berrok yang duduk.
  - **Mesin** (`rok.js`, `kaki.js`): telapak ikut mendorong kain; kain orang duduk berhenti di atas mata kaki; begitu juga kaki yang melangkah jauh ke depan (Kakek berlari).
  - **Tangan** (`gerak-lagi.js`): tangan yang menganggur saat duduk dulu tergantung di dalam pahanya sendiri, sekarang di pangkuan. Selimut dinaikkan sedikit untuk yang memakai rok (dulu tepi rok nongol tipis).
  - **Bercak putih di sarung saat jongkok** hilang: batas gambar kaus dan sarung dinaikkan (`tamu.js`, `baju-lagi.js`).
  - **Pemeriksa tiap episode** (`tembus.js`) sekarang juga memeriksa: kaki lawan rok/sarung sendiri, tangan dan barang lawan paha/betis siapa pun, kaki lawan kaki orang lain. Terbukti: kain lama + pemeriksa baru langsung melaporkan potongan 17 Manggil Hujan.
  - Penguji film bagian 4 bisa dipecah: `--bagian=4 --potong=1/6`.
- **30 Des 2026 18.12, pemilik: "aku pencet terima, notif malah hapus"** (Sorot "Dongeng Sebelum Tidur", bot). Diperiksa: tombol Terima tidak menghapus. Videonya sudah tidak ada di daftar sejak sebelum 08.00 pagi itu (terlihat dari setelan produksi Sorot 08.00), jadi terhapus di antara 04.16 dan 08.00; lewat mana tidak tercatat. Yang salah pesannya: tombol di pesan lama tetap ada dan tulisannya cuma "Status video: dihapus". Dibetulkan (ikut v8.28.0): bot bilang jelas "SUDAH dihapus sebelumnya", kapan dan lewat mana, lalu tombolnya hilang; menekan Terima dua kali menjawab "Sudah diterima". Penghapusan sekarang mencatat waktu dan asalnya. Penguji `antrean.mjs` lolos dengan dua uji baru. Videonya dilewati saja (keputusan pemilik).
- **30 Des 2026 18.22, hasil perbaikan kain**: penguji film 8 bagian 0 gagal; penguji keluarga 120 lulus; 52 film Karin diperiksa ulang dengan mesin baru: tidak ada lagi kaki lawan kain atau tangan lawan paha. Sisa 4 catatan kecil 5-11 mm (barang lawan jari, di film Denda dan Kebun Permen), sekejap dan tidak kelihatan. Video jadi yang cacatnya kelihatan: Kakek (banyak potongan, termasuk pembuka), Kebun Permen (2), Manggil Hujan (1); digambar ulang 31 Des 00.12 dengan suara lama. Video Garam 8 mm sekejap, dibiarkan. Kain orang berbaring tidak dihitung (menekan kasur, tidak kelihatan).
- **30 Des 2026 malam, keputusan pemilik ("oke")**: Pojok Bersuara mulai tayang **31 Des 20.00** dengan episode Sandal (`v2612241939j6q`), supaya kena orang yang memegang HP menunggu kembang api. Janji Tahun Baru Ketuker tetap 1 Jan 20.00 (ceritanya terjadi pagi tahun baru). Jadi Posting harian dinyalakan pemilik 31 Des SEBELUM 20.00, sesudah pemasangan dan `cek-akun`; ini menggantikan pesan "sesudah 20.00". Sandal ditaruh di depan lewat tombol ⭐.
- **30 Des 2026 malam, penguji Worker penuh sesudah semua perbaikan**: 87 baris; `banding3` beda (wajar). `instagram.js` gagal satu dari puluhan uji saat mesin sibuk ("unggah dijawab galat tetapi berkasnya masuk"), lalu 6 kali diulang lolos semua, tiga di antaranya saat mesin dibebani. Kode postingnya tidak berubah malam ini. Dianggap goyah karena waktu, sebabnya belum dipastikan; diulang lagi sebelum pemasangan 31 Des.
- **30 Des 2026 21.37, posting malam diperiksa**: Satir 19.00 dan Sorot 21.00 berhasil di YouTube, Facebook, Instagram, dan TikTok. TikTok tercatat pasti tayang (`ok`, tidak ragu, tautannya ada) di kedua akun: pertama kalinya otomatis penuh di empat tempat.
- **31 Des 2026 00.15–06.25, dua permintaan pemilik**: (1) "buat .zip dong, skill untuk proyek berikutnya. biar gak mengulangi kesalahan yang udah ada solusinya" → skill `pelajaran-proyek` (gejala dan obatnya, mulai proyek, posting, AI gratis, suara, gambar, cerita, pengujian, serah terima, templat, contoh kode) di repo privat `skill/`. Bentuk dan isi zip sudah diperiksa; **belum dicoba pada proyek lain** dan belum dipastikan terpasang. Diperbarui sekali lagi bersama skill naskah 10 Jan. (2) "kalau ada waktu lagi, dan kita buat gaya 4 misalnya (bukan asmr). apa pilihanmu?" → dokumen rancangan di repo privat `rancangan/gaya4/`. **Hanya dokumen**: tidak ada yang dibangun, Gaya 4 tetap di luar daftar kerja sampai pemilik memutuskan. Temuan: Buffer gratis hanya 3 akun dan sudah penuh, jadi akun keempat perlu jalan TikTok lain.
- **31 Des 2026 06.39, periksa pagi**: Sorot 04.00, Karin 05.00 ("Bapak Mendadak Rajin", 86 dtk, 39 MB), dan dua Satir 06.00 berhasil, walau Gemini banyak menjawab 503 (cadangan model bekerja). Gambar ulang Kakek dan Permen selesai; **Manggil Hujan gagal** karena videonya di atas 47 MB (hujan sulit dipadatkan) dan alat gambar ulang tidak punya pengecil. Produksi harian tidak kena: pengecilnya sudah ada. Sekarang keduanya memakai `pipeline/muat.js` (laju paling tinggi 3600k, tadinya 2200k, jadi lebih tajam), diuji `pipeline/uji-muat.js`: muat, suara sama persis. Manggil Hujan diantre lagi sebagai `gambar-hujan-2`. Ikut dipasang bersama v8.28.0.
- **31 Des 2026 pagi, gambar ulang dilihat dari dekat**: Kakek (potongan 1, 15, 32) dan Permen (32, 33) bersih, sarung dan tangan tidak lagi tembus. Manggil Hujan menyusul diperiksa 10.12.
- **31 Des 2026 10.12–10.40**: gambar ulang Manggil Hujan berhasil (39 MB, tidak perlu dikecilkan), potongan 17 dilihat dari dekat: kaki Bapak keluar di bawah sarung, tidak tembus. `instagram.js` diulang 3 kali: lolos semua.
- **31 Des 2026, keputusan pemilik soal Gaya 4**: sesudah melihat rancangan "Kos Nomor 9" ia bertanya "itu rig? apa slide show? ko seperti kemunduran ya", lalu "gak usah deh, fokus kawal v8 aja". **Gaya 4 ditutup**, jangan ditawarkan lagi. Pelajaran bila suatu hari dibuka: gaya baru harus terasa naik kelas dari Karin (tokoh berakting), bukan kartu dan gambar bergantian.
- **31 Des 2026, tombol bot** (permintaan pemilik: "tombol bot ini baiknya berubah ketika ditekan, atau hilang dengan status, kamu atur aja"): (1) saat ditekan langsung menjadi "⏳ Sedang diproses", lalu statusnya; bila gagal, tombol aslinya kembali dan alasannya muncul. (2) Keputusan dari studio ikut mengubah tombol di pesan bot ("✅ Diterima lewat studio", "🗑 Sudah dihapus lewat studio"). (3) Sesudah tayang: "🚀 Sudah tayang". Nomor pesan dilaporkan produksi (`jenis: pesanbot`), disimpan di KV `pesanBot:<id>` selama 60 hari, terpisah dari catatan video. Pesan lama (sebelum pemasangan ini) hanya berubah kalau ditekan di bot. Uji: `tombol-bot.mjs`, 18 lolos.
- **31 Des 2026 10.22, v8.28.0 TERPASANG di `main`** (8823b5b; titik mundur 12b4ead): cadangan mingguan, mesin film baru, perbaikan kain/tangan/kaki, pengecil video, tombol bot. Seluruh penguji lolos (`banding3` beda = wajar; `antrean.mjs` disesuaikan lalu lolos). Empat pemeriksaan GitHub/Cloudflare hijau. `cek-akun`: ketiga akun aman di YouTube, Facebook, Instagram, TikTok. `cadangan` pertama tersimpan di gudang privat (126 catatan, tidak ada token di dalamnya; dibuka dan diperiksa).
- **31 Des 2026 10.23, 13 film Karin baru masuk stok produksi** (gudang `main` 2b58bd4, 41 judul), diselang-seling satu baru tiap dua lama supaya beberapa terlihat hasilnya sebelum 12 Jan. Berikutnya yang dibuat: Cinta Tertukar. Stok jadi Karin 15 video (target tercapai), jadi sesudah perdana ±1 video baru per hari.
- **Perdana Pojok Bersuara**: Sandal sudah paling depan (diterima, tanpa tanggal), Janji Tahun Baru Ketuker bertanggal 1 Jan. Tinggal pemilik menyalakan Posting harian sebelum 20.00. Video Sorot "Ayah Sudah Pulang" (28 Des) masih 0 tayangan di YouTube padahal publik: pemilik diminta melihat di YouTube Studio.
- 31 Des 10.24: uji penulis Satir cerita `uji-satir-3112` dikirim; kalibrasi juri dijadwalkan 14.07.
- **31 Des 2026 11.52, "Ayah Sudah Pulang" 0 tayangan di YouTube**: ditanyakan ke API YouTube: selesai diproses, publik, tanpa batas usia, tanpa blokir negara, bukan video anak. Tidak ada tanda kesalahan dari mesin kita; YouTube belum menyebarkannya, sebabnya tidak diketahui. Dibiarkan, jangan diunggah ulang. Video sesudahnya normal (1.276 dan 1.210). `cek-akun` sekarang menulis baris CEK untuk video publik di atas sehari yang di bawah 10 tayangan (baru di cabang kerja, ikut pemasangan berikutnya). Uji penulis Satir `karangan` lolos.
- **31 Des 2026 11.58, Posting harian Pojok Bersuara sudah dinyalakan pemilik** (layar studio: "Tayang 20.00"). Peringatan "Daftar tidak terbaca (HTTP 404)" di Seri bertanggal: berkas `stok/bertanggal.json` memang belum ada karena naskah Ramadan belum ditulis; tidak memengaruhi video biasa. Dibuatkan daftar kosong di gudang `main`, peringatan hilang sesudah dibaca 1 Jan 05.00. Kalimat "Belum ada episode bertanggal" ikut pemasangan berikutnya.
- **31 Des 2026 12.05, urutan Siap tayang dijelaskan di layar**: pemilik bingung kenapa Manggil Hujan (baru) ada di nomor 2. Sebabnya aturan lama yang memang disengaja: ⭐, lalu cerita yang sedang musim, lalu yang paling lama menunggu; yang bertanggal tayang di harinya. Aturannya tidak diubah; sekarang ada label "⏫ didahulukan: musim hujan" dan satu kalimat urutan di atas daftar Karin. Uji: layar 138, layar-buat 87, seri-tanggal 41, alasan 23, semua lolos. Sandal sudah diberi ⭐ dan Janji bertanggal (dikonfirmasi pemilik).
- 31 Des 2026 12.00: Satir tayang di YouTube, Facebook, Instagram, dan TikTok (keempatnya berhasil, TikTok lengkap dengan tautan).
- **31 Des 2026 14.10–14.30, kalibrasi juri penulis Satir cerita**: putaran pertama TIDAK LULUS (karangan tangan lolos 10 dari 16, cerita buruk lolos 0 dari 24). Dibaca satu per satu: semua cerita di lembar yang sah dinilai benar; yang tidak lolos ada di tiga lembar yang jawabannya dibuang. Sebabnya bahan uji: versi "datar" cuma membuang satu dua kalimat (puncaknya utuh, masih lucu), dan syarat sah di kalibrasi lebih ketat daripada di produksi. Diperbaiki: versi "datar" diganti "tukar", syarat sah memakai patokan yang sama dengan produksi (sisipan dan cerita datar), ulangan paling banyak 5. Batas kelulusan TIDAK diubah. Model 3.6 dan 3.5 terbukti lebih lemah; yang boleh meluluskan tetap hanya yang terbukti (3.8).
- **31 Des 2026 14.32, kalibrasi juri Satir LULUS**: karangan tangan 16 dari 16, cerita buruk yang lolos 1 dari 24 (versi rusak ringan, masih dalam batas), 11 jawaban dipakai, hanya 3 panggilan baru. Yang boleh meluluskan cerita: 3.8-flash atau di atasnya. Hasil di gudang `main` `contoh/kalibrasi-juri-satir.json`; berlaku sesudah `juri-satir.js` baru dipasang (rencana 1 Jan 10.05). Berikutnya: satu cerita ditulis mesin (mode naskah, dari cabang) sesudah 15.00, baru satu video penuh.
- **31 Des 2026 15.46, mesin menulis cerita Satir sendiri (`tulis-satir-3112b`)**: kerangka dan dua versi cerita jadi (30,7 dan 32 dtk, tanpa masalah), lalu server Gemini sibuk (503) tepat di tahap juri. Mesin berbuat benar: ditunda, yang sudah jadi disimpan, tidak meluluskan tanpa juri. Dilanjutkan dengan nomor yang sama pukul 18.12. Catatan: uji dari cabang kerja membaca gudang di cabang bernama sama, jadi `main` gudang harus digabung dulu ke sana (sudah).
- **31 Des 2026 18.15, penulis Satir LOLOS uji sungguhan**: melanjutkan `tulis-satir-3112b`, juri 3.8-flash memberi 7,8 dan 7,7, gambar tiap kalimat dipilih mesin (0 diisi kode), 2 panggilan, 100 dtk. Penilaian Claude: alurnya nyambung dan puncaknya kena; judul dan leluconnya masih di bawah karangan tangan, cukup sebagai cadangan sesudah 16 karangan tangan habis. Dijadikan video uji `satir-mesin-1` (menunggu Terima, tidak tayang sendiri). Rencana 1 Jan 10.05: pasang `juri-satir.js` baru + kalimat Seri bertanggal ke `main`.
- 31 Des 16.00-17.00 tidak ada produksi: stok Karin 15 (penuh), Sorot sudah membuat pagi ini.
- **31 Des 2026 18.19, video Satir pertama yang ceritanya ditulis mesin** (`v2612311818fg0`, 32,4 dtk, jurinya 7,7): suara, singkron (65/68 kata), dan gambar rapi; jam berputar 06.00 ke 11.00 sesuai cerita. Menunggu Terima dari pemilik. Percobaan pertama `satir-mesin-1` gagal karena berkasnya ditaruh di cabang kerja gudang: mode `penuh` SELALU membaca gudang `main`, hanya mode `naskah` yang membaca cabang bernama sama. Dengan ini rantai penulis Satir (ide, tulis, juri, gambar, suara, render, bot) terbukti jalan tanpa Claude; tinggal memasang jurinya ke `main` 1 Jan 10.06.
- **31 Des 2026 20.00, PERDANA POJOK BERSUARA**: Sandal (`v2612241939j6q`) tayang di YouTube, Facebook, Instagram, dan TikTok; keempatnya menjawab berhasil dengan tautan. Satir 19.00 juga berhasil di empat tempat.
- **31 Des 2026 20.10, suara pencerita "Dimarahi Salah Sambung" dipuji pemilik** ("trobosan baru nih, suara naratornya ketawa ... banyak penelanan dan variasi intonasi"; ketawa ngakaknya tepat sebelum kalimat "Aku ponselnya"). Sebabnya: tiap baris pencerita di film itu diberi nada sendiri, 10 macam; baris pertamanya bernada `usil` (arahannya "menahan tawa"), lalu mesin suara benar-benar tertawa. Tawanya tidak tertulis di naskah, jadi untung-untungan. Ternyata 29 dari 41 film di stok hampir seluruhnya bernada `cerita`. Ke-29 film itu kini diberi 6-7 nada per episode menurut isi kalimatnya; kata dan gambar tidak berubah. Pemeriksa suara: 41 dari 41 film lolos, tetap satu rekaman per film (jatah suara tidak bertambah). Gudang `main` 2053b0a (titik mundur 912461f). **BELUM didengar**: bukti pertama Cinta Tertukar saat diproduksi. Aturan untuk naskah berikutnya (Ramadan, penulis otomatis): jangan satu nada dari awal sampai akhir. Rencana 1 Jan: coba nada khusus `ngakak` (tertawa lepas di ujung baris, paling banyak sekali per episode) dengan satu rekaman uji sebelum dipasang.
- **31 Des 2026 20.20, Karin Manggil Hujan "seperti kecepetan, ada tumpangnya"** (pemilik). Catatan produksinya (30 Des 09.00, `v26123009022h7`): naskah 177 kata, rekaman 88,1 dtk, jadi mesin mempercepatnya 7,6% dan memeras jeda jadi 71% supaya muat batas 90 detik Facebook; ada juga tiga jeda yang jatuh di hening pendek, salah satunya tepat sesudah Karin bicara ("aku! | Bapak"). Sebab "tumpang" belum pasti (Claude tidak bisa mendengar), dugaan terkuat dua hal itu. Tiga episode pembanding (152-158 kata) tidak dipercepat. **Dibetulkan**: empat naskah terpanjang diringkas (Manggil Hujan 157, Kamar Bocor 163 dari 179, Gelas Tamu 165, Langganan Sayur 163), gambar tetap; penguji stok kini menolak naskah di atas 165 kata. Batas ini berlaku juga untuk naskah Ramadan. Video Manggil Hujan dibuat ulang dengan suara baru 1 Jan 00.12; pemilik diminta menekan Tahan pada versi lama supaya tidak tayang 2 Jan.
- **31 Des 2026 20.25, kartu Terposting** (pemilik: "ini bug?" lalu "tampilannya gak presisi"): pukul 20.04 TikTok belum tertulis di kartu Sandal karena TikTok selalu dikirim terakhir dan baru dicatat sesudah pasti tayang (20.05.27); 20.23 sudah lengkap. Postingnya tidak salah, layarnya yang diam. Sekarang ada tulisan "⏳ TikTok menyusul (±5 menit)" selama 20 menit pertama. Nama platform dibuat dua kolom sejajar, tanda ✅ tidak lagi terpisah baris dari namanya (satu kolom di layar sangat kecil). Dipasang bersama pemasangan 1 Jan 10.06.
- 31 Des 2026 20.23: pemilik sudah menekan Tahan pada Manggil Hujan versi lama (Menunggu 1, Siap tayang 13).
- **31 Des 2026 21.19, percobaan "reaction beat" di SATU episode** (pemilik: "kalau menurutmu bisa buat lebih bagus, boleh", sesudah melihat komentar TikTok tentang idle motion, camera orbit, reaction beat, lighting flicker, shot variation; gaya v8 tidak diubah). Dipasang di film Karin yang memang dibuat ulang 1 Jan 00.12, hanya di naskah filmnya, mesin tidak disentuh: tiga perubahan wajah di depan kamera dan satu kamera memutar. Rinciannya di `studio-gudang/CATATAN-PRIVAT.md` karena ceritanya belum tayang. Gambar uji sudah dilihat: tidak ada yang tembus; videonya belum dibuat. Kalau pemilik suka, baru diterapkan ke film berikutnya (paling banyak 2-3 per episode). Data stok: 1.569 potongan, wajah berubah di depan kamera hanya 49. Sorot 21.00 tayang di 4 platform.
- **31 Des 2026 21.30, rencana pemilik (bukan sekarang)**: generasi baru di atas v8, terpisah total. Rinciannya di `studio-gudang/rancangan/GENERASI-BERIKUTNYA.md`. Tidak dimulai sebelum pemilik bilang mulai; sekarang tetap mengawal v8.
- **31 Des 2026 21.34, keputusan pemilik**: generasi berikutnya dikerjakan saat berlangganan lagi (waktunya belum tentu). v8 tetap memakai prinsip utama (gratis); generasi baru boleh berbeda kalau v8 sudah menghasilkan, dan hasil v8 dipakai untuk membangunnya.
- **31 Des 2026 22.01, audit luar v8 dari pemilik** (snapshot 21360bb, hanya membaca). Dikerjakan di cabang kerja, dipasang 1 Jan 10.06 bersama yang lain: (1) produksi cerita berhenti di awal, sebelum kuota terpakai, kalau gudang privat belum tersambung; keadaan sekarang sudah tersambung, jadi tidak ada yang berubah sehari-hari; (2) unduhan modul 3D dicoba tiga kali; (3) `GUDANG_TOKEN` masuk `PASANG.md`. Uji: gudang 40, gladi campur 37, stok 12, film khusus 46, tulisan 89, seri 22, satir 11, semuanya lolos. Workflow uji 3D yang rusak memang sudah dijadwalkan dihapus 5 Jan. Tidak dikerjakan: memecah berkas besar, uji otomatis tiap push, dan pengunci antrean baru (sudah ada penjaga posting dobel; manfaatnya kecil dibanding risikonya).
- **1 Jan 2027 00.50, film Karin yang suaranya dibuat ulang jadi** (`v2701010013w36`, 80,7 dtk): rekaman 71,6 dtk (dulu 88,1), tempo tidak dipercepat, skala jeda 1,00 (dulu 0,71), tidak ada kata terpotong; 5 sambungan masih perlu didengar. Empat momen reaksi terlihat benar. **Bug lama ketemu**: pencerita yang tetap di tempatnya (tas, tivi, lemari, kipas, jam, motor) ikut kabur bersama latar di bidikan wajahnya; 17 film stok kena, video siap tayang hanya film ini. Diperbaiki di `mesin3d/film/panggung.js` (perbaikan pertama membuat bendanya membelakangi kamera, ketahuan dari gambar, lalu dibetulkan), penjaga baru `uji-buram.js`. Dipasang bersama pemasangan 1 Jan 10.06; gambar film ini diganti dari cabang kerja tanpa kuota suara. Film Karin yang diproduksi sebelum pemasangan perlu diganti gambarnya juga bila penceritanya kena.
- **1 Jan 2027 01.38**: gambar `v2701010013w36` sudah diganti (produksi `gambar-hujan-3`), suara sama persis, wajah pencerita tajam, 18 bingkai dilihat. Uji film 3D bagian 1, 2, 3, 5–8 lolos (bagian 4/kain belum diulang malam ini). Menunggu pemilik mendengar dan menilai; versi lama `v26123009022h7` boleh dihapus pemilik kalau cocok.
- **1 Jan 2027 05.18, pemilik menyetujui film `v2701010013w36`** ("ini oke", kamera memutar berhasil, narator tertawa kecil). Cara yang sama dipasang di 32 film stok Karin: wajah berubah di punchline dan kamera memutar di momen menang, paling banyak 3 per episode; tiap potongan yang diubah dilihat gambarnya, yang wajahnya tidak terlihat dibatalkan. Mesin bertambah satu dandanan: `kacamata` bisa dipinjam tokoh lain (`pakai: ["kacamata"]`, `mesin3d/film/dandan.js`). Pemeriksa tembus dijalankan untuk semua film yang diubah. Rincian ada di CATATAN-PRIVAT gudang. Mengembalikan: revert commit "Jeda reaksi" di gudang.
- **1 Jan 2027 05.33, "ini udah cek?"** (pemilik mengirim lembar gambar uji jeda reaksi). Jawaban jujur: waktu itu baru dilihat ukuran kecil. Sesudah 62 potongan dilihat ukuran besar ketemu cacat LAMA yang lolos dari semua pemeriksa: tangan Bapak melayang ±33 cm dari gagang setang di 2 film; jari Karin masuk kuncirnya 45 mm saat berbisik; gagang payung terbenam sedikit di pipi; telunjuk Ibu terlalu dekat mulut Bapak; kaki Ibu menempel gagang sapu. Dibetulkan di 7 film (gudang `main` 538bce7) dan di mesinnya (cabang kerja, dipasang 10.06): cetakan adegan "naik motor" memakai `setir_rapi`; berbisik memakai tangan di sisi yang ditoleh; kuncir menyingkir halus dari lengan (`orang.js` `kuncirMinggir`, paling banyak 0,65 rad); lompat dan garuk lewat depan kuncir; payung dipegang lebih ke depan. Penjaga baru: `tembus.js` mengukur tangan lawan kuncir dan tangan lawan setang; `mesin3d/film/uji-pegang.js` (dua contoh yang sengaja salah tertangkap). Ketujuh film belum pernah jadi video. Pemeriksaan ulang semua film dengan mesin baru sedang berjalan.
- **1 Jan 2027 05.53, skill `naskah-karin` versi ketat (2.0)** (permintaan pemilik: "buat skill baru yang lebih ketat, biar naskah dari luar hasilnya bagus, trus aku mau uji masukin sendiri ke mesin (setelah kau periksa dulu)"). Pemilik mengingatkan: AI lain juga bisa memasang skill, dan beberapa hasil kemarin tidak layak. Isinya satu berkas utama: empat tahap terpisah (ide, kartu, draf + bukti, bumbu), contoh naskah gagal, mode juri, dan pemeriksa `cek.py` yang kini menangkap ulangan, penutup kosong, dan benda tanpa gambar. Diuji: dua naskah yang dulu ditolak pemilik/Claude sekarang tidak lolos pemeriksa; Sonnet menghasilkan naskah bagus; model kecil jauh lebih baik dari skill lama tetapi alurnya kadang masih kusut; mode juri mengurutkan empat naskah dengan benar. **Belum diuji di Gemini, GPT, dan Muse sungguhan.** Sesudah pemilik mencoba: naskahnya diperiksa Claude, lalu pemilik memasukkannya lewat Studio. Skill versi akhir tetap 10 Jan.
- 1 Jan 05.53: melambai, joget, lompat, dan mengacung untuk tokoh berkuncir lewat depan kuncir; uji film 3D bagian 1-8, uji-buram, uji-perabot, uji-pegang lolos; siap dipasang 10.06.
- 1 Jan 05.53: penulis Karin otomatis BELUM lolos (terakhir 30 Des: 5,2 dan 5,3); diperbaiki lalu diuji sekali lagi 15.12.
- **1 Jan 2027 06.07, penulis Karin otomatis diperbaiki (keluarga-2.3)** untuk tiga kelemahan uji 30 Des: kerangka kini wajib menulis yang sebenarnya dan yang dikira; penyunting diberi uji pendengar (alasan pelaku harus terucap, kata sambung tidak boleh bohong); tahap baru "bumbu" khusus menghidupkan kalimat datar (satu panggilan AI tambahan, kalimat yang bercacat dikembalikan, kuota habis tidak menggagalkan); sasaran kata 145-165. Batas nilai juri tidak diturunkan. Uji kode 123 lulus. **Belum diuji dengan Gemini asli**; dijadwalkan 15.12.
- **1 Jan 2027 06.09, skill naskah ketat ditambah tahap 5 "revisi sendiri sampai lulus"** (pemilik: "standart kualitas tinggi tapi masih bisa dicapai model gratis", "biarkan mereka (gratis itu) banyak mencoba dan merevisi sendiri", "kalau udah mentok dan gagal lalu kita seleksi ai yang dipakai buat manual utama, dan manual cadangan"). Isinya delapan syarat lulus, uji pendengar per baris, tiga putaran tiap "lanjut", putusan SIAP/BELUM/GANTI KARTU/MENTOK. Uji di model kecil: naskah yang tadinya membingungkan menjadi jelas dan lucu dengan dua kali revisi. Belum diuji di Gemini, GPT, Muse. **Berikutnya: pemilik memberi permintaan yang sama ke tiap AI, hasilnya dinilai Claude, dipilih satu manual utama dan satu cadangan, lalu ditulis di panduan mandiri.**
- 1 Jan 06.12: 52 film stok diperiksa ulang dengan mesin terbaru: 50 bersih, 3 potongan di 2 film bersentuhan 5-11 mm (jari dengan ponsel/brokoli); dilihat ukuran besar, tidak kelihatan salah, dibiarkan. Uji film 3D penuh lolos. Penguji penuh sedang berjalan untuk pemasangan 10.06.
- 1 Jan 06.13, produksi pagi: Sorot 1, Karin 1, Satir 2, semuanya berhasil. Sorot bagian 3 TIDAK dobel: run 04.37 (`jmyc34zq6`) adalah pembuatan ulang dari video yang jadi pukul 04.00, dan di gudang hanya ada satu (`v2701010438pkp`).
- 1 Jan 06.22, penguji penuh untuk pemasangan 10.06: semua lolos (`banding3` beda = wajar). Dua uji disesuaikan karena keadaan memang berubah: film-khusus-worker (cerita film kini ditolak bila gudang privat tidak tersambung, ditambah uji khususnya) dan penulis-satir (kalibrasi juri sudah ada di gudang).
- 1 Jan 06.40, cek pagi: Sorot, Karin (Cinta Tertukar), dan dua Satir bersih; tidak ada kata terpotong, tidak ada yang tembus. Skill naskah dibuat satu chat (2.2): pemilik cukup mengetik "buat naskah karin" dan AI-nya berjalan sendiri sampai naskah jadi (permintaan pemilik: "buat semuanya otomatis, jadi aku cukup chat 'buat naskah karin'. ai bisa jalan sendiri sampai hasil ahir").
- **1 Jan 2027 06.50, skill naskah 2.4 (satu chat) dikirim ke pemilik.** Pemilik mencoba versi sebelumnya di Gemini dan bertanya kenapa harus memilih dari lima ide; sekarang tidak ada pilihan dan tidak ada "lanjut". Lembar periksa berupa angka (tanpa sebab, bingung, datar, lucu, pelaku terlihat di baris berapa, alasan, menagih). Uji satu chat: Sonnet menghasilkan naskah sangat bagus; model kecil sekali bagus dan sekali masih kusut, jadi pemilihan AI tetap perlu. Versi 2.3 yang meminta seluruh kertas kerja ditampilkan dihentikan pengaman otomatis di satu uji, jadi bagian itu dibuang. Belum ada laporan hasil naskah dari Gemini, GPT, Muse.
- **1 Jan 2027 07.31, tokoh bisa menyembunyikan sandal di balik punggung.** Ketahuan saat memeriksa naskah "Sandal Nenek Nggak Mau Pulang" (hasil skill satu chat, disetujui pemilik untuk uji "Tulis naskah sendiri"). Dulu hanya barang kecil (permen, kunci, remot). Dilihat dari dekat: Nenek, Bapak, Karin (kuncirnya tidak kena). Naskahnya lolos pemeriksa studio dan gambarnya bersih walau tanpa AI. Ikut dipasang jam 10.06.
- **1 Jan 2027 07.48, semua penguji lolos sesudah gerak sandal** (87 berkas uji, banding3 beda seperti biasa; 123 uji penulis keluarga). Cabang kerja siap dipasang 10.06. Uji AI luar pertama, Gemini gratis: nilai 7, layak; tabel nilainya di gudang `contoh/naskah-usulan/uji-ai-luar/NILAI.md`. Menunggu GPT, Muse, Claude gratis dari pemilik.
- **1 Jan 2027 10.05, v8.29.0 dipasang ke main** (titik mundur 21360bb) atas permintaan pemilik "pasang aja sekarang". Isi: juri dan penulis Satir baru, penulis Karin keluarga-2.3 (tahap bumbu), penguji stok 165 kata, kartu Terposting, kalimat Seri bertanggal kosong, baris CEK, cerita wajib lewat gudang privat, modul 3D dicoba ulang, pencerita tajam saat latar kabur, lambai/acung tidak menembus kuncir, sembunyikan sandal. Pagi ini satu pembuatan Sorot (08.00) gagal karena server Gemini ramai, bukan kerusakan; Karin 09.00 berhasil.
- **Arahan pemilik 1 Jan 2027:** jatah mingguan sudah 90%; cukup pantau, sisa jatah dihabiskan Minggu malam 3 Jan menjelang Senin; reset Senin 4 Jan siang, jatah kembali normal (tidak dobel).
- 1 Jan 2027 10.08, pemasangan v8.29.0 berhasil (empat pemeriksaan GitHub hijau, cek-akun jalan). Ganti gambar Cinta Tertukar sudah diantrekan (`gbrcinta1`, tanpa kuota suara). Jadwal pantau dikurangi jadi sekali sehari, 21.37, supaya jatah awet sampai Minggu malam. Uji penulis Karin 15.12 tetap jalan.
- **1 Jan 2027 10.32, pemilik: "suara bapak dan narator kedengeran sama ya".** Diukur, benar: tinggi nada pencerita/Bapak 115/117 Hz di Kipas dan 125/121 Hz di Remot (saat Bapak teriak baru beda). Usul: suara Bapak diturunkan sesudah direkam, cara yang sama dengan suara Karin dan Adik (`NAIK` di `suara-rumah.js`, tanpa kuota). Contoh asli / 0,90 / 0,82 dikirim; menunggu pilihan pemilik. Kakek juga dekat dengan pencerita (129/119 Hz), belum diubah.
- **1 Jan 2027 10.42, pemilik memilih suara Bapak jalan tengah** ("oke, aku ikut saranmu, tapi video yang udah jadi biarkan saja"). Menurut pemilik suara yang terlalu berat kurang natural dan menghilangkan kesan lucu. Mesin mengukur tiap kalimat Bapak: nada biasa (di bawah 165 Hz) diturunkan ke 0,89; teriak 0,96. Hanya video baru; video yang sudah jadi dibiarkan. Uji suara, film khusus, dan naskah tempelan lolos. Dipasang ke main sesudah `gbrcinta1` selesai.
- **1 Jan 2027 10.53, suara Bapak terpasang di main** (5f31f26, titik mundur be501ef). Empat pemeriksaan GitHub dan cek akun sukses. Angka versi tetap 8.29.0. Belum terdengar di video sungguhan; video baru pertama yang ada Bapak berucap perlu diukur.
- **Ganti gambar Cinta Tertukar (gbrcinta1) selesai, tapi BELUM bagus untuk diterima:** saat Bapak menutup mulut, jarinya tenggelam ke kumis dan pipi. Sebabnya gerak `tutup_mulut` tidak menghitung tebalnya kumis. Dibetulkan di `gerak-lagi.js` hanya untuk tokoh berkumis (dipakai 15 kali oleh Bapak di film stok); Adik dan Ibu tidak berubah. Dilihat dari dekat di lima film. Gambar dirender ulang.
- **VoxCPM2** (usul pemilik, "ya boleh"): mesin suara terbuka, dicoba sekali Senin 4 Jan 14.10 sebagai calon suara CADANGAN bila Gemini gratis berhenti; terpisah dari v8 (`trig_0178xRuoUnrd5LicdUpcXL7t`). Kabar yang dibawa pemilik, belum dibuktikan: bahasa Indonesia resmi didukung dan bagus, agak cepat, kata Claude/GitHub/ChatGPT terbaca benar, Gemini agak melenceng dan bisa ditulis "Jemini". Menurut halaman modelnya: 30 bahasa termasuk Indonesia, boleh dipakai komersial, butuh ±8 GB kartu grafis; kecepatan tanpa kartu grafis belum diketahui.
- **1 Jan 2027 11.54, gambar ulang Cinta Tertukar SELESAI** (`v2701010501y6e-g1ovw`, suara sama persis). Gerak menutup mulut sudah benar, terpasang di main (a77f554, uji film 3D lengkap lolos). Videonya sudah diterima autopilot dan tertukar di tempat yang sama; tidak perlu tombol apa pun. Ingat: autopilot Karin menyala, video Karin masuk antrean sendiri begitu jadi, jadi jangan menyuruh pemilik "jangan terima dulu".
- **1 Jan 2027 15.36, uji penulis Karin otomatis (keluarga-2.3) BERHASIL untuk pertama kali** (run 53111507365, 19 panggilan AI, ±22 menit, server Gemini ramai: banyak 503/429 tetapi tetap selesai). Putaran pertama juri 5,8, ditulis ulang dari kerangka, putaran kedua lolos 9,5 (mentah 8,9; episode bagus 8,1; naskah dirusak 3,3; naskah buruk 6,3). Sebelumnya 5,2 dan 5,3. Batas nilai tidak diturunkan. **Nilai bacaan Claude ±7**, jadi angka juri terlalu murah hati: sebab-akibat dan kejutannya jelas dan kena, tetapi penutupnya lemah, ada dua baris pengisi, satu urutan tanya-jawab janggal, 168 kata (sasaran ≤165). Gambar: 5 dari 25 kalimat belum terlihat di gambarnya (lari, ngumpet, nyari, ambil, ngasih). Uji satu kali belum membuktikan hasilnya stabil. Penulis otomatis tetap mati; isi ceritanya hanya di gudang privat.
- Untuk dikerjakan saat menghabiskan jatah Minggu malam: (1) penutup dan baris pengisi di penulis Karin, (2) lima perbuatan yang belum terlihat, (3) catatan Actions masih memuat potongan usulan kalimat dari juri, perlu disembunyikan saat `diam`.
- **1 Jan 2027 17.05, "Naskah sendiri" pertama kali dipakai pemilik dari HP** (Karin, naskah Nenek): terbaca utuh 24 kalimat, nilai mesin 7,7, satu saran. Saran diabaikan karena menghapus leluconnya. Jalur video menunggu hasil. Urutan uji: Karin hari ini, Satir 2 Jan, Sorot 3 Jan, sesudah 15.00; naskah ujinya dibuat Claude.
- **Pesan bot "Naskah siap dibaca" tampil seperti kotak bintik-bintik** (pemilik: "itu laporan di tele kaya flood"): isinya dulu ditutup spoiler. Diganti kutipan yang terlipat, ketuk untuk membuka. Uji tulisan 79 lolos; BELUM dipasang, dipasang 2 Jan jam aman.
- Tombol "Tulis ide" Karin masih mati dengan sengaja; dinyalakan sesudah penutup dan baris pengisi dibetulkan dan satu uji memakai ide pemilik layak.

### 1 Jan 2027 18.45 WIB - Sorot "jadi abstrak" (temuan pemilik) dan video dari tulisan pemilik
- Pemilik: "fokus ke karin mulu, sorot jadi abstrak, haha". Diperiksa: benar. Empat cerita Sorot berturut-turut (31 Des 04.00 dan 08.00, 1 Jan 04.00 dan 16.00) gambarnya tidak dipilih penulis melainkan kode cadangan, karena server Gemini ramai tepat saat langkah memilih gambar (waktunya cuma sisa jatah menulis). Hasilnya salah tempat dan pengirim pesan di layar ponsel salah.
- Dibetulkan di cabang: (1) memilih gambar dicoba lagi paling banyak dua kali, jeda 1 dan 2 menit, dengan waktunya sendiri (paling lama 5 menit sekali coba), di luar jatah menulis; (2) kode cadangan: kursi teras tetap di teras, pagar dihitung rumah, nama pengirim pesan mengikuti kalimatnya (tetangga, satpam, bos, guru). Uji lolos: penulis-sorot 36, waktu-gemini 9, gambar-sorot 26, jam-cerita 12, penulis-satir 43, tulisan 79, sorot.mjs. Belum diuji dengan server Gemini sungguhan. Dipasang bersama pesan bot yang dilipat, 2 Jan sesudah 10.05.
- Video Sorot yang sudah jadi dibiarkan (keputusan lama). Video bertanda "gambar dipilih kode" memang ditahan, tidak masuk antrean sendiri.
- Uji "Naskah sendiri" Karin selesai (`v2701011708u5n`, 82 dtk): jalan sampai jadi. Yang salah: barang yang menurut cerita hilang masih tampak di gambar (pajangan teras dan pakaian tokoh). Rencana: gambar bisa menyembunyikan pajangan dan kacamata tokoh, lalu digambar ulang tanpa merekam suara lagi.

- 1 Jan 2027 18.50 WIB: pemilik menilai video itu "terlalu melompat lompat", perlu berpikir untuk mengerti alurnya. Naskahnya tulisan Claude (usulan 31 Des), jadi salahnya di tulisan: tiga masalah berturut-turut dan delapan kali pindah tempat atau waktu. Ditulis ulang dengan satu masalah dan lima kali pindah (`contoh/naskah-usulan/sandal-nenek-2.txt` di gudang, cabang kerja, belum disetujui). Aturan "satu masalah saja, paling banyak lima kali pindah" masuk skill naskah 2.6 (belum dikirim). Video lama tidak perlu digambar ulang. Yang tetap dikerjakan: gambar bisa menyembunyikan pajangan yang menurut cerita hilang; aturan yang sama untuk penulis otomatis Karin.
- 1 Jan 2027 WIB malam: pemilik mengira naskah Nenek dari AI gratis; hasil AI gratis juga perlu diuji sampai jadi video. Pemilik sibuk, lebih enak menilai dari video daripada membaca naskah. Rencana Minggu malam: pemeriksa di "Naskah sendiri" ikut menandai cerita yang melompat (lebih dari satu masalah, lebih dari lima kali pindah), lalu satu naskah Claude gratis dan satu naskah Muse (skill 2.6) dijadikan video, paling banyak satu per hari.
- 1 Jan 2027 WIB malam: pemilik setuju ("boleh") tombol **"Ubah naskah"** di Studio: naskah yang videonya sudah jadi bisa dibuka, diganti, lalu videonya dibuat ulang dan menggantikan yang lama (sekarang Revisi memakai naskah yang sama persis, dan `terimaTulisan` menolak mengubah tulisan berstatus jadi). Jatah mingguan 92%, pemilik selesai mengobrol untuk hari ini.
- **Daftar Minggu malam 3 Jan, berurutan**: (1) gambar bisa menyembunyikan pajangan yang hilang di cerita, lalu video Nenek versi 2; (2) pemeriksa cerita melompat di "Naskah sendiri" dan penulis otomatis Karin; (3) tombol "Ubah naskah"; (4) kirim skill naskah 2.6, uji satu naskah Claude gratis dan satu Muse sampai video; (5) sisa daftar lama (penutup penulis Karin, "Cerita saja" Satir, panduan mandiri, Ramadan).
- 1 Jan 2027 ±20.50 WIB: pemilik mengirim folder Google Drive berisi panduan AI gratis buatan kreator lain (±30 berkas; 12 dibaca). Yang layak dilirik: gagasan "pindah otomatis ke penyedia gratis lain saat server penuh" untuk langkah tulisan dan pemilihan gambar saat Gemini ramai (bukan memasang aplikasinya). Perlu dicek dulu syarat penyedianya dan izin pemilik (layanan baru); calon pekerjaan sesudah reset 4 Jan. Sisanya perlu komputer, GPU, atau Claude Code, atau sudah kita punya. Claude API: pemilik memilih tetap gratis.
- 1 Jan 2027 ±21.00 WIB: pemilik setuju ("boleh") dicarikan satu penyedia AI gratis cadangan untuk langkah tulisan dan gambar saat Gemini ramai, sesudah reset 4 Jan; lapor dulu sebelum dipasang. Akses Google Drive di lingkungan kerja dibiarkan terbuka untuk riset. Panduan "Realism Cartoon" (skill Claude: animasi 2D dari kode, latar kota Indonesia, render di komputer) dan otomatisasi YouTube n8n (perlu Claude API, ElevenLabs, Creatomate) dibaca: tidak dipakai, studio sudah punya padanannya.
- **1 Jan 2027 ±21.10 WIB, perdana Pojok Bersuara TAYANG** (`v26122902477of`, 20.00). Empat posting hari ini (Satir 12.00 dan 19.00, Karin 20.00, Sorot 21.00) berhasil di YouTube, Facebook, Instagram, dan TikTok (Karin dan Sorot sudah bertautan video TikTok). Semua produksi hari ini berhasil.
- 1 Jan 2027 malam, kesepakatan: pemilik tetap di sesi ini sampai selesai (pindah hanya kalau lemot atau Claude mulai lupa); repo `tes` dibiarkan umum, pengamanan dianggap cukup; dua minggu ke depan mengawal v8.
- **1 Jan 2027 malam, disetujui bersyarat ("boleh, kalau hasilnya emang bisa, tapi kalau masih kalah dengan claude free tier, maka cukup cadangan aja"):** pemilik mengembangkan sendiri aplikasi meja tulis naskah Karin di Muse gratis. Sesudah reset 4 Jan, bila naskah Muse terbukti setara atau lebih bagus dari Claude gratis (dinilai dari video jadi, skill 2.6), Studio diberi pintu kecil: tautan dari aplikasi membuka kotak "Naskah sendiri" yang sudah terisi, pemilik tetap menekan kirim, tanpa kunci. Bila kalah, Muse cukup cadangan dan pintu itu tidak dibuat.
- **1 Jan 2027 malam, ulasan video Karin dari AI gratis (sandal dan kue), dicocokkan dengan gambar.** Diambil untuk sesudah reset 4 Jan, hanya video baru: (1) warna kulit di adegan malam berubah-ubah (kaki Bapak jauh lebih gelap dari Ibu di adegan tepung); (2) kalimat "tapi aku cuma …" muncul di sekitar 7 dari 52 film stok, penulis diminta memvariasikan; (3) kaki bertepung tampak seperti kaus kaki. Tidak diambil: menaikkan subtitle (sudah di sekitar 71% tinggi layar), memendekkan ke 60-75 detik (durasi sekarang pilihan kita, tunggu data penonton). Video yang sudah jadi tidak dibuat ulang.
- **2 Jan 2027 10.25 WIB, pemasangan ke `main`**: pesan bot "Naskah siap dibaca" dilipat, pemilihan gambar Sorot dicoba lagi saat server ramai dan cadangannya tidak salah tempat. Uji sebelum dipasang lolos semua (penulis-sorot, waktu-gemini, gambar-sorot, jam-cerita, topik-sorot, sorot, tulisan). Belum diuji dengan server Gemini sungguhan: lihat produksi Sorot berikutnya. Mundur: a77f554.
- 2 Jan 2027 ±10.40 WIB: pemasangan hijau semua dan `cek-akun` lolos. Dua produksi Sorot pagi ini (kode lama) gambarnya dipilih AI, tidak jatuh ke cadangan. Naskah uji "Naskah sendiri" Satir dikirim ke pemilik untuk dicoba sesudah 15.00.
- 2 Jan 2027 ±14.00 WIB: pemilik membuat papan pantau "Pengawal Profil" di Muse gratis (pengikut, tayangan, suka, komentar tiap posting di empat wadah, dicek ±07.11 dan ±21.30, hanya membaca halaman umum). Angka YouTube satu video Satir cocok dengan catatan `cek-akun` kita (1.083). Menurut papan itu, perdana Karin sesudah ±17 jam: YouTube 4.058, TikTok 94, Facebook 22 tayangan; Instagram 27 suka, 2 komentar. Dipakai sebagai papan angka umum; angka betah menonton (retensi) tetap dari mesin kita.
- **2 Jan 2027 siang, disetujui pemilik ("ya itu ide brilian"): halaman pantau tiga akun di Studio**, dikerjakan sesudah reset 4 Jan, setelah urusan Karin dan sebelum 11 Jan. Isi: satu layar untuk tiga akun (pengikut, video terakhir, video teratas) dan **komentar baru** dari semua wadah supaya tidak perlu membuka aplikasi satu per satu. Hanya membaca, tidak menyentuh posting. YouTube sudah ada (`angkaPenonton`, /api/angka); Facebook dan Instagram dibaca lewat Actions lalu dikirim ke Studio; TikTok dicek dulu bisa tidaknya lewat Buffer. Isi komentar mungkin perlu izin tambahan: jumlahnya dulu, isinya bila izinnya cukup. Papan di Muse dipakai sementara.
  - Penegasan pemilik (2 Jan siang): semua trafik terbaca di satu layar tanpa membuka aplikasi resmi; kalau ada komentar baru, dilihat di situ, lalu tautannya membuka aplikasi resmi langsung ke komentarnya untuk dibalas. Target: isi komentar + tautan per komentar di wadah yang mengizinkan, cadangannya tautan ke videonya.
  - Keputusan pemilik (2 Jan siang): halaman pantau dipisah dari layar mesin produksi, jadi tab tersendiri di Studio.
- **2 Jan 2027 ±16.10 WIB, ditemukan pemilik: baris stok Satir keliru.** "11 video cukup untuk 5 hari" dihitung dari jumlah dibagi dua kali tayang, padahal Receh dan Cerita hanya mengisi 19.00. Dibetulkan di layar (`gambarStok`): dihitung per jam. Di cabang, ujinya (`layar-buat.js`, perlu ±3 menit) masih berjalan saat ditulis; dipasang 3 Jan siang bila lolos.
- **2 Jan 2027 ±17 WIB: uji "Naskah sendiri" Satir Receh selesai** (`v2701021553rdp`, 34 dtk). Kata pemilik: "pemilihan gambar kadang gak masuk, tapi okelah". Yang kulihat tidak cocok: (1) "matikan alarm sambil merem" digambar berdiri pegang ponsel dengan mata terbuka; (2) "pesannya cuma satu" dari Ibu digambar tiga pesan karangan mesin, pengirimnya malah "Pak RT" dan "Budi"; (3) "lari ke belakang, hujannya sudah reda" digambar di dapur dengan awan hujan. Calon perbaikan sesudah Karin: jumlah yang disebut di naskah wajib sama di gambar, teks pesan hanya dari naskah, tempat mengikuti kalimat.
  - Tambahan pemilik: "11 panggilan tak terjawab malah di kalkulator". Kartu angka perlu bentuk yang mengikuti isinya: panggilan dan pesan di layar ponsel, kalkulator hanya untuk uang atau hitungan.
- **2 Jan 2027 sore, permintaan pemilik: tombol Kembali HP jangan langsung keluar dari studio.** Sekarang menutup yang paling atas dulu (lembar pilihan, pemutar video), lalu tab lain kembali ke Buat; baru dari Buat keluar. Di Setelan yang belum disimpan ditanya dulu. Uji baru `uji-worker/tombol-kembali.js` (23 lolos). Di cabang, dipasang 3 Jan ±10.20 bersama hitungan stok per jam.
