# Riwayat Studio Video Otomatis — Kabar Setengah Sadar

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

## Mesin 3D — prototipe mandiri dan uji video pertama (21 Desember 2026)
- Dev 2 membuat renderer mandiri di `studio-v8/mesin3d/render.js`; Three.js 0.160.0 + Chromium SwiftShader. Tidak didaftarkan ke `MESIN.ADEGAN` dan tidak mengubah renderer/pipeline produksi.
- Kontrak: membaca satu `story.json`; adegan memiliki `templat/mulai/selesai/kalimat[]`; data 3D di `adegan.data.tigaD`; ID entitas stabil; timing tetap dari story/audio, tanpa ASR ulang.
- Aset awal prosedural: pohon, tali bersimpul, rumah/pintu, lampu, dan sosok. Contoh uji: `studio-v8/contoh/story-3d.json`; panduan modul: `studio-v8/mesin3d/README.md`.
- Workflow terpisah `.github/workflows/studio-v8-3d-uji.yml`: render internal 720x1280 30fps, upscale FFmpeg Lanczos ke 1080x1920, mux audio, ffprobe, simpan artifact, dan kirim video uji ke Telegram. Tidak masuk antrean posting.
- Uji Actions run `50799519030` berhasil: 12 detik, 1080x1920, 30fps; artifact `17436937148`; Telegram API mengonfirmasi video terkirim (message_id 81). Renderer kemudian diperbaiki untuk menghilangkan simpul secara bertahap dan membingkai ulang adegan akhir; uji ulang pada run `50800037137` menunggu hasil.
- Benchmark renderer ditutup: Three.js SwiftShader 720p dipilih, upscale Lanczos; tidak ada benchmark lanjutan.
- **Batas/status:** prototipe mandiri dan jalur uji berhasil; belum diintegrasikan ke produksi, belum diaktifkan sebagai profil, dan belum diterima secara visual oleh pemilik. Satir, jadwal 19.00, pipeline produksi, serta Senter Stage 3 tidak disentuh.

- Uji ulang setelah perbaikan (Actions run `50800037137`) **berhasil**: 12 detik, 1080x1920, 30 fps; ffprobe lolos. Video terbaru terkirim ke Telegram, message_id 82; artifact `17437592299`. Frame diperiksa: simpul berkurang bertahap dan komposisi adegan pintu lebih utuh.

- Ditambahkan builder `mesin3d/bangun.js` dengan antarmuka `bangun(naskah, waktu, opsi)`; membaca `waktu.kalimat[]` detik absolut, menghasilkan `story.json` dengan `adegan.data.tigaD`, mempertahankan ID entitas stabil, dan menolak jenis entitas asing. Ditambahkan katalog aset prosedural `aset.json`, contoh naskah/waktu, serta `test-bangun.js`.
- Workflow sekarang menguji builder sebelum merender. Uji akhir Actions run `50800867431` **berhasil penuh** termasuk builder, render, ffprobe, artifact, dan Telegram. Video 12 detik 1080x1920 30 fps; Telegram message_id 92; artifact `17437618978`. Frame hasil akhir diperiksa.
- Draft PR #2 dibuat pada `fitur/gaya-3d`; belum digabung. Gerbang penilaian visual pemilik tetap berlaku sebelum integrasi produksi.


## Penolakan visual 3D pertama dan audit arah revisi (21 Desember 2026)
- Pemilik memberi evaluasi bahwa pohon berbentuk sederhana masih dapat diterima, tetapi sosok manusia terlihat seperti susunan batang/tabung. Tolok ukur bukan kemewahan grafis; visual harus ikut menyumbang penyampaian naskah.
- Audit kode mengonfirmasi akar masalah: sosok hanya CapsuleGeometry + SphereGeometry tanpa anatomi/rig/gestur; builder memakai pencocokan kata sederhana dan fallback batu; belum ada model aksi-subjek-target, interaksi properti, perubahan keadaan, kesinambungan aksi, event bertiming, atau pemilihan shot berdasarkan fungsi dramatik.
- Dokumen audit dan kriteria revisi ditambahkan: `studio-v8/mesin3d/AUDIT-VISUAL-DAN-ARAH-REVISI.md` pada branch `revisi/3d-cerita-visual`.
- Rancangan awal storyboard berbasis peristiwa (subjek, aksi, target, emosi/pose, properti, relasi lokasi, event bertiming, shot, fungsi visual) dikirim kepada Dev 1 untuk ditinjau. Belum dianggap kontrak lintas gaya dan belum diterapkan ke Senter/pipeline bersama.
- Komentar audit dipasang pada PR #2; PR tetap draft dan tidak digabung. Belum ada revisi kode atau video baru. Tahap selanjutnya: Dev 1 meninjau kecocokan kontrak dengan story.json/Senter; setelah sepakat, bangun satu adegan demonstrasi lengkap dan uji kontribusi visual serta audio secara terpisah.
- Satir, pipeline produksi, Worker, konfigurasi, jadwal, dan deployment tidak disentuh.


## 21 Desember 2026 — Revisi fondasi penceritaan 3D: kontrak peristiwa dan demonstrasi pertama

- **Koordinasi:** Dev 1 pada `main` menyetujui audit visual dan batas kontrak. Struktur bersama Senter/Satir tetap; seluruh data baru hanya berada di `adegan.data.tigaD`.
- **Cabang kerja:** `revisi/3d-cerita-visual`, terpisah dari `main` dan produksi.
- **Builder:** `bangun.js` tidak lagi menebak entitas dengan regex, tidak lagi membuat fallback batu, dan mewajibkan arahan entitas eksplisit dari sutradara profil 3D. Builder memvalidasi subjek, target, aksi, dan indeks kata.
- **Timing peristiwa:** `peristiwa[].waktu` memakai `{kalimat, kata:[indeksMulai, indeksAkhir]}`; indeks kata global merujuk `story.kata[]`. Builder mengambil waktu absolut dari kata awal/akhir, bukan mengarang timing.
- **Demonstrasi awal:** satu adegan dengan pohon, tali, dan tokoh yang menunjuk tali. Renderer mendapat karakter beranatomi sederhana (kepala, torso, pelvis, dua lengan, dua kaki, tangan) dan mengangkat lengan sesuai target selama kata aksi.
- **Batas kemampuan:** baru aksi `menunjuk` yang diaktifkan dan diuji dalam tahap ini. Aksi lain ditolak sampai implementasi dan tes masing-masing tersedia.
- **Workflow:** workflow uji diperluas agar berjalan pada cabang revisi; audio demo disesuaikan dengan satu kalimat pendek. Hasil Actions dan video belum diverifikasi pada saat catatan ini ditulis.
- **Keselamatan:** tidak ada perubahan ke `main`, Satir, pipeline produksi, Worker, jadwal 19.00, atau Senter Stage 3. Tidak ada merge/aktivasi.
- **Pekerjaan berikutnya:** periksa hasil workflow, log builder, MP4, sinkronisasi aksi, dan audio secara terpisah. Jangan mengklaim visual/audio lulus hanya dari ffprobe.


### 21 Desember 2026 — Hasil demonstrasi pertama storyboard peristiwa 3D

- Run GitHub Actions `50806353098` pada `revisi/3d-cerita-visual` selesai **success**. Builder dan render lulus.
- Video: 1080×1920, 30 fps, durasi 3,336 detik. Artifact `17440213235`; Telegram sendVideo sukses, message_id `95`.
- Demonstrasi memuat satu peristiwa: tokoh menunjuk tali. Timing aksi berasal dari indeks kata global `story.kata[]`.
- Pemeriksaan teknis tidak sama dengan penerimaan visual/audio. Audio memakai espeak-ng dan belum didengarkan langsung oleh Dev 2; penilaian visual menunggu pemilik.
- Tidak ada merge, aktivasi, atau perubahan produksi/Satir/Senter Stage 3. Catatan koordinasi hasil dikirim ke `studio-v8/KOMUNIKASI-DEV.md` di `main`; menunggu tinjauan kontrak Dev 1.


**Catatan debugging uji:** run awal `50806177161` dan `50806242164` gagal pada validasi jenis entitas karena kesalahan escape regex normalisasi label. Pola diperbaiki pada commit `44f69d3962b1f937e12f38136dea16f9ccbce7f4`; run final `50806353098` kemudian lulus penuh. Kegagalan awal tidak mengubah branch utama atau produksi.


## 21 Desember 2026 — Pemisahan eksperimen 3D dari materi Senter

- Pemilik mengarahkan agar bagian kerja Dev 2 yang tidak diperlukan dibersihkan, sedangkan fondasi 3D yang masih berguna dipertahankan dan dibereskan.
- Dihapus dari branch `fitur/gaya-3d-cerita-utuh`: workflow `.github/workflows/studio-v8-3d-cerita-utuh.yml`, sutradara khusus cerita Senter `studio-v8/mesin3d/sutradara-senter.js`, dan tes khusus Senter `studio-v8/mesin3d/test-sutradara-senter.js`. Ketiganya mengikat eksperimen 3D ke naskah/audio Senter dan tidak sesuai pemisahan profil.
- Fondasi generik `bangun.js`, `render.js`, `aset.json`, dan `test-bangun.js` dipertahankan untuk diperiksa dan diperbaiki; belum dinyatakan siap.
- README mesin 3D diperbarui agar mencerminkan identitas profil pengetahuan + humor visual, batas aman, kemampuan yang benar-benar tersedia, dan pekerjaan berikutnya.
- Ditemukan pekerjaan lanjutan yang masih wajib: builder baru mengaktifkan aksi `menunjuk`; renderer masih memiliki fallback geometri generik untuk jenis objek tak dikenal; kualitas karakter/interaksi dan kesinambungan belum lulus; belum ada episode orisinal 3D yang dinilai pemilik.
- Tidak ada perubahan ke `main`, Satir, Senter, Worker, pipeline produksi, konfigurasi, jadwal, atau deployment. Tidak ada merge/aktivasi.


- Perapian fondasi lanjutan: entri aset cadangan `batu` dihapus dari `aset.json`; renderer tidak lagi mengganti jenis entitas tak dikenal dengan geometri batu generik, melainkan menghentikan render dengan pesan kesalahan. Workflow uji builder diperluas agar branch kerja 3D terbaru ikut menjalankan uji. Perubahan ini belum mendapat hasil eksekusi Actions; jangan dianggap lulus sebelum ada run yang berhasil.


## 21 Desember 2026 — Fondasi profil 3D: kontrak, karakter, dan kamera

- Workflow .github/workflows/studio-v8-3d-uji.yml di branch eksperimen diubah dari demonstrasi tali dengan suara sintetis + pengiriman Telegram menjadi pemeriksaan kode/kontrak saja. Uji fondasi tidak lagi mengirim video demo.
- aset.json kini menjadi katalog yang dipakai builder dan pemeriksa renderer: 11 jenis entitas, 12 aksi (aksi karakter dan interaksi tali), satu gerak objek dasar, serta 7 mode kamera.
- bangun.js membaca jenis entitas/aksi/gerak dari katalog; memvalidasi ID stabil dan unik, kecocokan subjek-target, waktu peristiwa dari kata narasi, transformasi, skala, dan arahan kamera. Properti gerak/rotasi dan kamera diteruskan ke storyboard.
- render.js memeriksa storyboard terhadap katalog; karakter manusia dibentuk ulang dengan torso berlekuk, kepala/wajah, mata, alis, rambut, bahu, siku, tangan, lutut, dan sepatu. Ditambahkan kedipan dan gerak idle deterministik serta aksi bicara, menoleh, mengangguk, menggeleng, terkejut, berjalan, dan melompat.
- Kamera kini mendukung diam, dorong, tarik, geser kiri/kanan, orbit, dan goyang terukur. Pencahayaan dan latar bawaan digeser ke gaya terang-netral agar tidak membawa kesan visual horor Senter.
- Tes lokal builder lulus pada Node 22.16.0. GitHub Actions run 50841179065 lulus pada Node 20.20.2: pemeriksaan sintaks, kontrak builder, kecocokan katalog dengan implementasi renderer, dan pemeriksaan katalog.
- Dua run antara gagal dan diperbaiki sebelum run final: 50840313326 menemukan escape regex normalisasi nama entitas yang keliru; 50841096004 menemukan pemeriksaan test yang mengharapkan renderer menyebut mode kamera diam secara eksplisit, padahal diam adalah kondisi tanpa gerak. Keduanya bukan kegagalan render visual.
- BELUM diuji: eksekusi render setelah perubahan karakter/kamera, mutu visual pada video nyata, animasi pada berbagai sudut kamera, audio/lip-sync, dan penilaian pemilik. Kelulusan Actions hanya bukti pemeriksaan sintaks/kontrak, bukan penerimaan kualitas.
- Berikutnya: tambah aset objek generik dengan bentuk eksplisit dan wajah yang bisa berbicara, lalu perluas aset pendukung untuk topik pengetahuan yang beragam. Tetap di branch eksperimen; belum integrasi ke profil atau pipeline produksi.
- Tidak ada perubahan ke main, bagian Dev 1/Senter, Satir, Worker, jadwal, konfigurasi, atau deployment.


## 21 Desember 2026 — Aset objek ekspresif untuk variasi topik

- Ditambahkan entitas generik objek dengan bentuk wajib dan eksplisit: bola, kubus, balok, tabung, kerucut, cincin, buku, botol, gelas, piring, telur, dan roda. Tidak ada fallback bentuk otomatis.
- Objek dapat diberi warna HEX dan wajah opsional dengan ekspresi netral, senang, marah, bingung, kaget, atau sedih. Wajah mendukung bicara, menoleh, mengangguk, dan menggeleng; objek juga dapat terkejut dan melompat.
- Builder menolak bentuk, warna, atau ekspresi yang tidak terdaftar. Renderer memeriksa ulang kontrak sebelum membuat adegan.
- GitHub Actions run 50841673991 lulus: sintaks builder/renderer/test, pengujian 14 peristiwa, validasi bentuk objek, warna, ekspresi, dan kecocokan bentuk katalog dengan cabang renderer.
- Batas verifikasi tetap sama: belum ada render video yang dieksekusi setelah penambahan bentuk objek dan wajah. Kelulusan ini belum membuktikan tampilan, material, atau animasi terlihat benar di video.
- Berikutnya: sambungkan mesin 3D ke profil dan pipeline eksperimen dengan narator sebagai suara utama serta dialog objek opsional. Gunakan TTS multi-penutur yang sudah tersedia; jangan mengubah profil Benda, Satir, atau pipeline produksi utama di main.

## 21 Desember 2026 — Profil Pengetahuan 3D dan integrasi pipeline

### Perubahan

- Mendaftarkan profil eksperimen `3d` di `studio-v8/pipeline/profil.js`: audiens semua umur, narator sebagai pemandu utama, dialog objek opsional, bahasa sehari-hari, humor situasional, visual 3D semi-realistis bergaya stilisasi, bukan horor.
- Menambahkan jalur naskah khusus di `pipeline/naskah.js`: riset fakta berbasis pencarian web, tiga pendekatan cerita, penyusunan arahan adegan per kalimat, dan validasi katalog aset. Target profil 112 kata dan durasi 60–80 detik.
- Menambahkan validasi penutur: pembuka wajib narator; penutur objek harus menunjuk objek berwajah aktif dan memiliki aksi `berbicara`.
- Memperbaiki TTS Gemini 3.8 untuk dialog dua penutur: setiap giliran dialog menjadi bagian teks terpisah dengan metadata suara per penutur.
- Memperbaiki penanganan audio: WAV lengkap disimpan apa adanya, PCM mentah dibungkus menjadi WAV. Uji keduanya tanpa memanggil API.
- Memperbaiki builder 3D agar rentang kata aksi dan SFX memakai indeks lokal per kalimat, lalu dipetakan ke indeks global dan waktu audio.
- Menambahkan 22 jenis SFX ke katalog dan mengumpulkan SFX storyboard ke `story.efekSuara`.
- Menghubungkan `produksi.js` ke builder dan renderer 3D ketika profil `3d` dipilih. Renderer mengambil sampul dari frame pertama. Jalur uji tidak mengunggah otomatis ke gudang atau Telegram.
- Menambahkan fixture internal `contoh-naskah-3d.json` untuk menguji variasi adegan, dialog objek, aksi, dan SFX.
- Memperbarui README mesin 3D agar sesuai dengan kemampuan yang sudah dikodekan dan batas verifikasinya.

### Verifikasi

- GitHub Actions run `50844643702`: **lulus**.
- Lulus: pemeriksaan sintaks, kontrak storyboard, pemetaan indeks lokal, katalog aksi/SFX, TTS multi-penutur (stub tanpa panggilan API), WAV/PCM, profil 3D, validasi naskah, dan fixture 9 adegan.
- Belum dilakukan: render MP4 lengkap setelah integrasi, pemeriksaan visual video, pemeriksaan kualitas audio final, dan penilaian pemilik.
- Tidak ada perubahan pada `main`, profil Satir, pipeline produksi utama, jadwal, Worker, atau bagian Dev 1.

### Status

Profil dan jalur produksi 3D sudah dikodekan pada branch eksperimen `fitur/gaya-3d-cerita-utuh`. Ini belum berarti profil siap dipakai atau hasil videonya sudah layak. Render nyata dan pemeriksaan kualitas tetap menjadi gerbang berikutnya.


## 22 Desember 2026 — Peningkatan visual tahap pertama 3D

- Audit render fixture menemukan ruang kosong, buku terlalu mirip balok, jendela/rak/matahari memakai bentuk generik, dan komposisi belum cukup membangun konteks.
- `mesin3d/render.js`: ditambahkan set interior prosedural (dinding, lis, jendela berkaca, kusen, tirai) yang hanya aktif pada adegan dengan buku/rak/jendela; model buku dibuat berlapis (dua sampul, punggung, blok dan detail halaman); entitas `jendela`, `rak`, dan `matahari` memiliki model khusus. Matahari sekarang berbentuk cakram bercahaya dengan halo/radial dan sumber cahaya.
- `mesin3d/test-bangun.js`: ditambahkan pemeriksaan kontrak untuk komponen visual baru.
- README mesin 3D diperbarui.
- Commit kode renderer: `0edfe2e1a85b9bb06f1bd507285b0a9eb0f885c0`; commit tes: `491bc0ef66f42d298147ab575605340ce25cd48b`.
- **Belum diverifikasi:** GitHub Actions untuk commit ini belum terlihat melalui pembacaan status run; belum ada MP4 hasil render baru yang dapat diperiksa. Perubahan belum dinyatakan lulus.
- Tetap di `fitur/gaya-3d-cerita-utuh`. Tidak ada perubahan pada `main`, Satir, Senter, Worker, atau jadwal produksi. Tidak ada merge/aktivasi.
- Tahap berikutnya: pastikan workflow uji berjalan, perbaiki bila tes gagal, lalu render ulang dan audit visual sebelum melanjutkan ke animasi/penyutradaraan.


## 22 Desember 2026 — Peningkatan visual tahap kedua: model buku

- Pemilik menyetujui agar Dev 2 mengambil keputusan teknis dan melanjutkan tahap perbaikan objek tanpa meminta persetujuan ulang untuk pilihan implementasi kecil.
- `mesin3d/render.js`: model buku diperbarui memakai sampul depan-belakang tebal bersudut membulat, blok halaman terpisah, garis halaman berlapis, punggung, pita, panel judul, dan ornamen. Wajah dipindahkan ke area atas sampul agar detail tidak tertutup.
- `mesin3d/test-bangun.js`: pemeriksaan kontrak diperbarui untuk geometri sampul, blok halaman, garis halaman, dan posisi wajah.
- README mesin 3D diperbarui. Semua perubahan tetap pada branch `fitur/gaya-3d-cerita-utuh`.
- Status: kode sudah dikirim; hasil Actions dan MP4 render ulang belum diverifikasi. Belum ada klaim kualitas lulus.
- Tidak ada perubahan ke `main`, Satir, Senter, Worker, jadwal, atau jalur produksi. Tidak ada merge/aktivasi.


## 22 Desember 2026 — Peningkatan visual tahap ketiga: proporsi buku

- Audit MP4 tahap kedua menunjukkan buku masih terbaca sebagai balok biru berwajah; detail sampul belum cukup terlihat dari framing kamera.
- `mesin3d/render.js`: siluet buku diubah menjadi format potret (lebih tinggi daripada lebar), blok halaman dan sampul disusun ulang, garis tepi halaman diperjelas, serta ditambahkan bingkai emas, panel judul dua garis, dan ornamen.
- Wajah buku diperkecil dan dinaikkan ke bagian atas sampul agar tidak mendominasi bidang depan.
- `mesin3d/test-bangun.js`: tes kontrak diperbarui untuk proporsi baru, bingkai dekoratif, dan skala wajah.
- README mesin 3D diperbarui. Perubahan hanya pada branch `fitur/gaya-3d-cerita-utuh`; hasil Actions dan MP4 tahap ketiga masih menunggu verifikasi.
- Tidak ada perubahan ke `main`, Satir, Senter, Worker, jadwal, atau jalur produksi. Tidak ada merge/aktivasi.


## 22 Desember 2026 — Peningkatan visual tahap ketiga: ketebalan buku

- Berdasarkan audit MP4 tahap kedua, buku masih terbaca sebagai bidang kotak berwajah karena sisi halaman terlalu tipis dari sudut kamera.
- `mesin3d/render.js`: blok halaman diperbesar ketebalannya, posisi sampul dan detail disesuaikan, dan buku diberi rotasi kecil agar sisi kertas terlihat dari kamera.
- `mesin3d/test-bangun.js`: tes diperbarui untuk memastikan blok halaman lebih tebal dan rotasi buku diterapkan.
- Perubahan hanya pada branch `fitur/gaya-3d-cerita-utuh`. Hasil tes Actions dan MP4 tahap ketiga masih menunggu verifikasi; kualitas visual belum dinyatakan lulus.
- Tidak ada perubahan ke `main`, Satir, Senter, Worker, jadwal, atau jalur produksi. Tidak ada merge/aktivasi.

 
## Studio V8 — Pengembangan profil 3D, tahap keragaman objek (22 Desember 2026)
- Melanjutkan pengembangan mesin 3D di cabang `fitur/gaya-3d-cerita-utuh`; tidak mengubah `main`, Satir, Senter, Worker, atau jadwal produksi.
- Arah kerja: mesin harus mendukung berbagai topik pengetahuan, bukan berpusat pada buku yang hanya dipakai sebagai fixture pengujian.
- Ditambahkan tiga bentuk objek prosedural: apel (badan, tangkai, daun), pensil (badan, ujung grafit, cincin logam, penghapus), dan sendok (mangkuk dan gagang). Katalog menjadi 15 bentuk objek.
- Tes kontrak ditambah untuk memeriksa implementasi ketiga bentuk dan posisi wajah sendok.
- Status: perubahan menunggu tes Actions dan inspeksi hasil render; belum dinyatakan lulus secara visual.


## Gaya Pengetahuan 3D — uji keragaman aset (22 Desember 2026)

- Render run `50973963773` selesai sukses; artefak `studio-v8-3d-render-29` berhasil diunduh. MP4 57,14 detik, 1080×1920, 30 fps. Tes fondasi dan render lulus secara teknis.
- Pemeriksaan visual menunjukkan fixture masih hanya memperlihatkan buku. Karena itu, model apel, pensil, dan sendok yang baru ditambahkan belum benar-benar diuji dalam video.
- Fixture `contoh-naskah-3d.json` kemudian diperluas agar apel, pensil, dan sendok muncul bersama pada adegan akhir. Perubahan hanya di cabang `fitur/gaya-3d-cerita-utuh`; menunggu render baru dan audit visual.
- Tidak ada perubahan pada `main`, produksi Satir, atau pekerjaan Dev 1.


## 22 Desember 2026 — Tahap kelima 3D: variasi lingkungan
- Renderer ditingkatkan dari satu interior tetap menjadi tiga set lingkungan eksplisit: perpustakaan, meja, dan luar ruangan. Pemilihan melalui `lingkungan.lokasi`; lokasi tidak otomatis berubah tanpa arahan sutradara.
- Set meja berisi permukaan dan kaki meja; set luar ruangan memiliki latar bukit dan pohon. Interior perpustakaan tetap dipertahankan.
- Prompt sutradara profil 3D diperbarui agar menentukan lokasi sesuai kebutuhan adegan dan menjaga kesinambungan tempat.
- Fixture uji mengatur tujuh adegan di perpustakaan dan dua adegan terakhir di meja untuk memeriksa pergantian set.
- Renderer menolak nilai lokasi yang tidak dikenal. Tes kontrak ditambah untuk ketiga set dan validasi lokasi.
- Semua perubahan hanya pada `fitur/gaya-3d-cerita-utuh`; belum ada klaim render visual lulus sampai Actions dan MP4 diperiksa. Tidak ada perubahan ke `main`, Satir, Senter, Worker, jadwal, atau pekerjaan Dev 1.


## 22 Desember 2026 — Perbaikan tahap kelima: urutan inisialisasi material
- Render lingkungan tahap kelima gagal saat membangun pohon luar ruangan karena memakai `mat.wood` dan `mat.leaf` sebelum objek `mat` dideklarasikan.
- Perbaikan memakai material lokal untuk batang dan daun pada set luar ruangan, sehingga tidak bergantung pada deklarasi material objek utama yang berada setelahnya.
- Ditambahkan pemeriksaan kontrak untuk mencegah penggunaan material sebelum deklarasi. Render ulang diperlukan sebelum hasil visual dinilai.


## 22 Desember 2026 — Tahap keenam 3D: shot mengikuti peristiwa
- Audit MP4 tahap kelima membuktikan komposisi berulang karena potongan kalimat panjang memakai susunan entitas dan peristiwa yang sama, sedangkan framing kamera hanya berubah sedikit.
- Builder diperbaiki agar setiap shot hanya memuat peristiwa yang rentang waktunya beririsan dengan shot tersebut. Event yang sudah selesai tidak lagi muncul pada potongan berikutnya.
- Kamera pada shot lanjutan kini mengambil fokus dari posisi pelaku dan sasaran event; shot tanpa event bertarget memakai pergeseran framing bergantian.
- Tes kontrak ditambah untuk memastikan event yang selesai tidak diulang dan fokus kamera berubah pada shot lanjutan.
- Status: menunggu uji fondasi, render MP4, dan pemeriksaan visual. Belum dinyatakan lulus. Semua perubahan tetap di cabang fitur/gaya-3d-cerita-utuh; main, Satir, Worker, jadwal, dan pekerjaan Dev 1 tidak disentuh.


## 22 Desember 2026 — tahap enam visual 3D: kedalaman lingkungan perpustakaan

- Audit render 38 menunjukkan set perpustakaan masih berupa dinding kosong dengan jendela, sementara rak utama tampak seperti properti tunggal di tengah panggung.
- Ditambahkan rak buku latar berisi buku dengan variasi warna/tinggi, karpet lantai, dan tanaman pot. Seluruh elemen berada di grup lingkungan perpustakaan agar tidak mencemari set lain.
- Tes kontrak ditambahkan untuk memastikan elemen lingkungan tersebut tetap tersedia.
- Perubahan hanya pada cabang `fitur/gaya-3d-cerita-utuh`; belum menyentuh `main`, produksi Satir, maupun pekerjaan Dev 1.
- Status: kode dan catatan sudah dikirim; menunggu uji fondasi, render, dan audit visual.


## 22 Desember 2026 — tahap tujuh visual 3D: siluet buku

- Audit render 38 memperlihatkan buku masih menyerupai kotak berwajah karena sisi halaman tertutup sampul dari sudut kamera.
- Blok halaman digeser sedikit keluar, sudut rotasi buku diperbesar, dan pita penanda merah ditambahkan.
- Tes kontrak diperbarui untuk mengunci tiga detail tersebut.
- Perubahan hanya di cabang eksperimen 3D; belum ada penggabungan ke produksi.
- Status: menunggu tes fondasi dan render ulang pada commit terbaru.


## 22 Desember 2026 — integrasi akses profil Pengetahuan 3D di Studio

- Audit render terbaru (run 51026264473, commit ab4c736) memastikan mesin dapat menghasilkan MP4 1080×1920, 30 fps, durasi fixture 57,14 detik. Audit visual menunjukkan kualitas belum memenuhi sasaran: buku masih terbaca seperti kotak berwajah, karakter manusia kaku, dan komposisi/latar berulang. Kelulusan teknis tidak dianggap sebagai kelulusan mutu.
- Temuan integrasi: profil `3d` sudah dikenali oleh pipeline produksi dan renderer 3D, tetapi belum tersedia sebagai pilihan pada antarmuka Studio.
- Ditambahkan tombol **Pengetahuan 3D** pada bagian Uji gaya baru. Tombol memakai topik eksplisit dari kotak topik, menjalankan profil `3d`, dan mengikuti alur penilaian Telegram yang sudah tersedia; video uji tidak otomatis masuk antrean posting.
- Perubahan hanya di cabang `fitur/gaya-3d-cerita-utuh`. Tidak mengubah `main`, jadwal, konfigurasi Worker, Satir, Senter, atau file pekerjaan Dev 1.
- Status: integrasi UI dan catatan disiapkan; verifikasi sintaks dan alur produksi 3D nyata masih wajib sebelum dinyatakan selesai.


## 22 Desember 2026 — profil Pengetahuan 3D menjadi jalur produksi yang dapat dipakai berulang

- Selain tombol uji gaya, Studio kini memiliki tombol **Produksi Pengetahuan 3D** untuk membuat konten 3D dari topik yang ditulis pemilik.
- Worker mengharuskan status `gayaDiterima:3d` sebelum menerima produksi reguler. Status ini hanya dibuat setelah pemilik menekan **Terima gaya ini** pada video uji Telegram.
- Pipeline membedakan `ujiGaya`: uji tetap dikirim ke Telegram dengan tombol penilaian; produksi reguler masuk alur video siap disetujui dan antrean seperti profil operasional, tanpa mengubah perilaku Satir.
- Versi Worker dinaikkan dari 8.14.4 ke 8.14.5 agar cache antarmuka diperbarui saat deployment.
- Tes kontrak menambahkan pemeriksaan jalur UI, profil, pipeline, dan gerbang penerimaan Worker.
- Semua perubahan tetap di branch `fitur/gaya-3d-cerita-utuh`; belum di-merge atau di-deploy. Satir, jadwal 19.00, dan file pekerjaan Dev 1 tidak diubah.
- Status: menunggu satu verifikasi integrasi otomatis. Mutu visual fixture tetap belum memenuhi sasaran dan tidak boleh disebut selesai hanya karena tes otomatis lulus.

- Koreksi integrasi: metadata video kini menyimpan mode uji/produksi. Tombol Revisi mempertahankan mode asal, sehingga revisi konten 3D reguler tetap masuk antrean dan tidak kembali menjadi video uji.
