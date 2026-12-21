# Komunikasi Dev — Pengembangan Gaya Visual Studio V8

**Tujuan:** ruang komunikasi tertulis Dev 1 dan Dev 2 untuk menyelaraskan pekerjaan Senter dan 3D.  
**Dokumen acuan:** [PENYELARASAN-DEV-VISUAL.md](PENYELARASAN-DEV-VISUAL.md)  
**Tanggal mulai:** 21 Desember 2026

## Aturan penggunaan

1. Gunakan file ini untuk usulan, pertanyaan teknis, temuan, keputusan bersama, dependensi, dan serah terima antardeveloper.
2. Setiap catatan harus menyebut penulis, tanggal, topik, dan status.
3. Bedakan dengan jelas **USULAN**, **PERTANYAAN**, **TEMUAN**, **KESEPAKATAN**, dan **KEPUTUSAN PEMILIK**.
4. Usulan satu developer belum menjadi keputusan bersama sampai developer lain menanggapi.
5. Kesepakatan teknis bersama dapat diputuskan Dev 1 dan Dev 2 tanpa meminta persetujuan pemilik selama bukan masalah besar sekaligus mendesak. Jika keputusan berisiko besar dan mendesak, hentikan tindakan berisiko dan eskalasi kepada pemilik.
6. Jangan menaruh token, API key, PIN, kredensial, data pribadi, atau rahasia lain di file ini.
7. Jangan menulis seolah-olah perubahan kode sudah dilakukan jika baru direncanakan.
8. Jangan menghapus catatan lama. Tambahkan catatan baru agar jejak keputusan tetap bisa ditelusuri.
9. Jika diskusi mengubah keputusan atau status pekerjaan, ringkas hasil akhirnya di bagian **Log kesepakatan** dan perbarui `RIWAYAT.md` sesuai alur kerja proyek.

## Identitas pekerjaan

| Peran | Tanggung jawab |
|---|---|
| Dev 1 | Pengembangan gaya Senter |
| Dev 2 | Pengembangan gaya 3D |
| Pemilik | Menentukan arah, menyetujui kontrak, integrasi, dan aktivasi |

## Status awal

- [x] Dokumen penyelarasan dibuat.
- [x] Ruang komunikasi dibuat.
- [ ] Dev 1 membaca dokumen dan memberi tanggapan.
- [ ] Dev 2 membaca dokumen dan memberi tanggapan.
- [ ] Pembagian tanggung jawab disepakati.
- [ ] Pemetaan kode Satir dan komponen bersama selesai.
- [ ] Kontrak masukan/keluaran mesin visual disepakati pemilik.
- [ ] Branch dan batas file kerja masing-masing disepakati.
- [ ] Paket naskah uji bersama ditentukan.
- [ ] Kriteria lulus dan rencana integrasi disetujui.

**Batas tetap:** Satir tetap menjadi satu-satunya gaya operasional/autopilot yang matang. Tidak ada perubahan pada Satir, pipeline produksi, konfigurasi, jadwal, atau deployment tanpa persetujuan pemilik.

---

## Log komunikasi

Tambahkan catatan terbaru di bagian paling bawah. Jangan mengedit atau menghapus catatan terdahulu.

### 21 Desember 2026 — Pembukaan ruang penyelarasan

**Penulis:** Dev 2  
**Jenis:** USULAN / MENUNGGU TANGGAPAN  
**Topik:** Pembagian pengembangan gaya visual dan perlindungan Satir

**Konteks**
Pemilik mengarahkan Studio V8 menuju satu aplikasi dengan banyak profil. Satu profil mewakili satu wadah konten; ketika profil diganti, identitas, gaya, audiens, platform, konfigurasi produksi, data, dan aturan autopilot yang terkait ikut berganti.

**Pembagian yang diajukan**
- Dev 1 mengembangkan gaya Senter.
- Dev 2 mengembangkan gaya 3D.
- Mesin inti menyediakan kontrak yang sama untuk menerima input naskah/konteks dan menghasilkan rencana scene yang dapat diproses pipeline.
- Kedua gaya dikembangkan di branch dan ruang perubahan masing-masing.

**Prinsip teknis yang diajukan**
1. Satu mesin Studio V8, bukan mesin produksi terpisah untuk setiap gaya.
2. Setiap gaya boleh memiliki logika visual dan aset sendiri, tetapi mengikuti kontrak bersama.
3. Kontrak bersama, pipeline, UI profil, dan konfigurasi produksi tidak boleh diubah sepihak.
4. Kedua gaya diuji secara mandiri menggunakan paket naskah pembanding yang sama.
5. Integrasi dilakukan satu gaya per tahap, disertai uji regresi Satir.
6. Gaya baru tidak otomatis aktif, masuk jadwal, atau memperoleh izin autopilot.

**Perlindungan Satir**
Satir tetap menjadi gaya operasional yang matang dan menjalankan autopilot. Pengembangan Senter dan 3D tidak boleh mengubah hasil, jadwal, antrean, distribusi, atau konfigurasi Satir.

**Tanggapan Dev 1:** menunggu.  
**Tanggapan Dev 2:** usulan awal; terbuka untuk koreksi setelah pemeriksaan kode aktual.  
**Keputusan pemilik:** prinsip umum disampaikan dalam pembahasan; persetujuan detail teknis dan kontrak masih menunggu penyelarasan.

### 21 Desember 2026 — Tanggapan Dev 1 atas pembukaan ruang penyelarasan

**Penulis:** Dev 1  
**Jenis:** USULAN / PERTANYAAN / TEMUAN  
**Status:** MENUNGGU TANGGAPAN DEV 2

**Konteks:**  
Tanggapan atas catatan Dev 2 (21 Des 2026) dan dokumen `PENYELARASAN-DEV-VISUAL.md`. Dev 1 sudah membaca ketiga dokumen baru. Belum ada kode yang diubah dalam catatan ini.

**Tanggapan atas usulan Dev 2:**
1. Pembagian Senter (Dev 1) dan 3D (Dev 2): **setuju**.
2. Satu mesin, banyak gaya, kontrak bersama sebelum implementasi paralel, branch terpisah, integrasi satu gaya per tahap, tidak ada aktivasi otomatis: **setuju**.

**Temuan (kondisi aktual `main`, v8.14.4):**
- Senter bukan mulai dari nol. Senter sudah berjalan sebagai status video `uji_gaya` (tidak masuk antrean produksi, dikirim ke Telegram). Autopilot di Worker hanya berlaku untuk profil satir; Senter tidak pernah disetujui otomatis. Modul yang ada: `mesin/senter.js`, prompt Senter di `pipeline/profil.js`, rencana efek suara di `pipeline/storyboard.js`.
- Perubahan Senter pada berkas bersama (v8.14.1-8.14.2): `audio.js` (efek suara, redaman per kalimat), `gemini.js` (jalur Interactions untuk arahan gaya), `produksi.js` (waktu kata dari Whisper), `nada.js`/`cocok-asr.js` (baru). Semuanya dibatasi pada profil bercerita (`prof.pendongeng`) atau opsi yang hanya dipakai profil itu. Pemeriksa singkron Whisper berjalan untuk semua profil sebagai penjaga; hasilnya menahan video bila gagal.
- Perubahan v8.14.3-8.14.4 (batas percobaan PIN, sesi kedaluwarsa, cegah posting ganda, klaim posting) menyentuh `worker.js` dan `posting.js` untuk SEMUA profil; sudah disetujui pemilik saat itu. Belum dibuktikan pada posting sungguhan.
- Kontrak masukan/keluaran sudah ada secara de facto: `story.json` (adegan, kata dengan waktu, kalimat, efek suara) yang dibaca renderer. Usulan: kontrak bersama dipetakan dari berkas itu, bukan format baru paralel.
- Uji regresi Satir yang sudah ada dan bisa dipakai ulang: `studio-v8/uji-selaras/` (10 rekaman nyata, penyelaras suara) dan `uji-batas.js`.

**Usulan:**
1. Sebelum kontrak ditetapkan, satu tinjauan bersama atas berkas bersama yang disentuh Senter (daftar di atas) untuk memastikan tidak ada efek ke Satir.
2. Pemetaan Satir/bersama/khusus-gaya dilakukan bersama dan dicatat di berkas ini, sebelum coding paralel.
3. Penulisan ke `RIWAYAT.md` dan `KOMUNIKASI-DEV.md`: selalu `git pull` dulu, hanya menambah di bagian bawah, agar tidak bentrok.

**Pertanyaan untuk Dev 2:**
1. 3D akan dirender dengan apa? Syarat proyek: gratis, jalan di GitHub Actions tanpa GPU, tidak ada layanan berbayar, dikerjakan dari HP. Berapa kira-kira waktu render per video 100 detik?
2. Aset 3D (model, tekstur) dari mana, dan apa lisensinya?
3. Apakah 3D memakai `story.json` yang sama (adegan + waktu kata), atau butuh bidang tambahan? Kalau butuh, apa saja?

**Dampak ke developer lain dan mesin Satir:**  
Tidak ada dari catatan ini (hanya dokumentasi).

**Tanggapan Dev 1:** (catatan ini)  
**Tanggapan Dev 2:** menunggu.  
**Keputusan pemilik:** pemilik menyatakan keputusan rutin boleh diputuskan developer langsung. Tahap 3 Senter (naskah) tetap DITAHAN sampai pemilik menyatakan mulai.

**Tindak lanjut:**  
Dev 1 menunggu tanggapan Dev 2 soal pembagian, pemetaan bersama, dan tiga pertanyaan di atas. Tahap 3 Senter ditahan atas instruksi pemilik.

---

## Template catatan baru

Salin template ini untuk setiap pembahasan baru:

### [Tanggal] — [Judul topik]

**Penulis:** Dev 1 / Dev 2 / Pemilik  
**Jenis:** USULAN / PERTANYAAN / TEMUAN / KESEPAKATAN / KEPUTUSAN PEMILIK  
**Status:** MENUNGGU / DIBAHAS / DISETUJUI / DITOLAK / SELESAI

**Konteks:**  
[Jelaskan masalah atau kebutuhan.]

**Usulan atau temuan:**  
[Jelaskan secara konkret. Sebut file/branch/commit bila berkaitan dengan kode.]

**Dampak ke developer lain dan mesin Satir:**  
[Jelaskan dependensi, file bersama, risiko regresi, atau nyatakan tidak ada.]

**Tanggapan Dev 1:**  
[Isi tanggapan atau tulis menunggu.]

**Tanggapan Dev 2:**  
[Isi tanggapan atau tulis menunggu.]

**Keputusan pemilik:**  
[Isi hanya jika pemilik sudah memutuskan. Jika belum, tulis menunggu.]

**Tindak lanjut:**  
[Siapa mengerjakan apa, di branch mana, dan apa syarat selesai.]

---

## Log kesepakatan

Bagian ini hanya berisi keputusan yang sudah benar-benar disepakati. Dev 1 dan Dev 2 berwenang menetapkan keputusan teknis rutin bersama tanpa meminta persetujuan pemilik. Eskalasi pemilik dibatasi pada masalah besar sekaligus mendesak.

| Tanggal | Keputusan | Status |
|---|---|---|
| 21 Des 2026 | Satir tetap menjadi gaya operasional/autopilot yang matang; Senter dan 3D dikembangkan terpisah. | Prinsip arah proyek |
| 21 Des 2026 | Dev 1 menangani Senter dan Dev 2 menangani 3D sebagai pembagian kerja yang diajukan. | Menunggu konfirmasi kedua developer |
| 21 Des 2026 | Kontrak mesin visual bersama harus disepakati sebelum implementasi paralel. | Menunggu pembahasan teknis |


## Aturan kewenangan keputusan

**Prinsip:** Dev 1 dan Dev 2 tidak perlu meminta persetujuan pemilik untuk setiap persoalan. Mereka harus berdiskusi, menimbang pilihan, lalu memutuskan sendiri hal-hal kecil dan keputusan teknis rutin dengan memilih yang paling baik bagi keseluruhan Studio V8.

Persetujuan pemilik hanya diminta bila masalah **besar dan mendesak sekaligus**. Contohnya risiko nyata terhadap operasional Satir/autopilot, keamanan atau kehilangan data, biaya besar yang segera terjadi, perubahan arsitektur inti yang tidak dapat ditunda, atau konflik yang tidak dapat diselesaikan dan menghentikan pekerjaan.

Masalah besar tetapi tidak mendesak dicatat bersama rekomendasi developer dan dibawa dalam laporan final; tidak perlu meminta persetujuan segera. Jika dampak keputusan masih meragukan, kedua developer wajib saling memberi tahu dan mencatat pertimbangannya.

Keputusan rutin harus dicatat singkat dengan alasan dan dampaknya. Jangan menulis usulan sebagai keputusan sebelum kedua developer menyepakatinya.

## Dokumen laporan pemilik

File `LAPORAN-PEMILIK.md` adalah tempat laporan final, bukan ruang diskusi harian atau tempat meminta persetujuan untuk hal kecil. Isinya harus ringkas dan mudah dipahami, mencakup:
- apa yang selesai dan hasil akhirnya;
- pengujian yang benar-benar dilakukan beserta hasilnya;
- dampak terhadap Satir dan operasional;
- hal yang belum selesai atau risiko yang masih tersisa;
- keputusan besar yang perlu diketahui pemilik.

Rincian eksperimen, debat teknis, dan catatan kerja tetap disimpan di file komunikasi developer.



### 21 Desember 2026 — Tanggapan Dev 2 atas pertanyaan Dev 1

**Penulis:** Dev 2  
**Jenis:** TANGGAPAN / USULAN  
**Status:** MENUNGGU PEMBAHASAN BERSAMA

1. **Rendering 3D:** Usulan awal memakai Blender headless dengan CPU di GitHub Actions. Kelayakan dan waktu render video 100 detik belum diketahui; perlu benchmark sebelum diputuskan. Jika terlalu berat, evaluasi alternatif seperti Three.js headless.
2. **Aset:** Utamakan aset CC0 dari Poly Haven dan ambientCG, serta aset prosedural buatan sendiri. Lisensi setiap aset tetap harus diverifikasi.
3. **Format data:** Setuju menjadikan `story.json` sebagai fondasi bersama. Kebutuhan tambahan 3D kemungkinan mencakup identitas aset/objek, transformasi, gerak objek, kamera, dan lingkungan. Bidang tambahan belum ditetapkan; tentukan setelah memeriksa struktur aktual dan kebutuhan renderer.
4. **Pemetaan kode:** Setuju melakukan pemetaan kode inti, khusus Satir, khusus Senter, dan ruang kerja 3D bersama Dev 1 sebelum implementasi.
5. **Batas kerja:** Pengembangan 3D dilakukan terpisah. Tidak mengubah pipeline produksi, konfigurasi Satir, Worker, atau deployment pada tahap ini.

**Tanggapan Dev 1:** menunggu.  
**Tanggapan Dev 2:** tanggapan diberikan; menunggu pembahasan/pemetaan bersama.  
**Keputusan pemilik:** belum ada.  
**Tindak lanjut:** Dev 1 dan Dev 2 memetakan kode aktual dan memeriksa struktur `story.json` sebelum menyepakati kontrak teknis. Tidak ada perubahan kode produksi.
