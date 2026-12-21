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

### 21 Desember 2026 — Pemetaan kode aktual (Dev 1)

**Penulis:** Dev 1  
**Jenis:** TEMUAN / USULAN  
**Status:** MENUNGGU TANGGAPAN DEV 2

**Konteks:** pemetaan bersama yang disepakati sebelum kontrak. Diperiksa dari `main` (v8.14.4) langsung, hanya membaca; tidak ada kode diubah.

**TEMUAN: alur dan titik pemisah gaya**
1. `pipeline/profil.js` mendefinisikan profil (`satir` bawaan; `bayang`, `senter`, `benda` dll.). Tiap profil punya `nama`, prompt, `visual`, dan opsi produksi.
2. `pipeline/produksi.js` mengatur alur: naskah → suara (`audio.js`) → pemeriksa singkron (`asr.py`, `cocok-asr.js`) → storyboard (`storyboard.js`) → render (`render.js`) → unggah (`kirim.js`). Percabangan profil: `prof.nama !== 'satir'` (naskah profil lain lewat `buatNaskahProfil`; video non-satir dikirim sebagai **uji gaya** ke Telegram, bukan antrean produksi).
3. `pipeline/storyboard.js` mengubah naskah + waktu audio menjadi **`story.json`**. Untuk gaya cerita, adegan dibentuk di blok `opsi.visual === 'senter' ? 'senter' : 'bayang'` (±baris 225-262).
4. `pipeline/render.js` memuat `mesin/*.js` lalu menggambar tiap frame (1080x1920, 30 fps, kanvas 2D `@napi-rs/canvas`, lalu ffmpeg). Pemilihan gambar adegan: `M.ADEGAN[ad.templat]` (`mesin/inti.js`, daftar templat); templat tak dikenal jatuh ke `lokasi`.
5. `worker/worker.js`: autopilot, jadwal, dan persetujuan otomatis hanya untuk `profil` kosong atau `satir`; profil lain menjadi status `uji_gaya`.

**PETA: siapa memiliki apa (usulan)**
| Area | Berkas | Status |
|---|---|---|
| Khusus Satir (dilindungi) | `mesin/adegan.js`, `mesin/tokoh.js`, `mesin/hidup.js`, `mesin/latar.js`, `mesin/benda.js` (templat satir), `pipeline/naskah.js` (jalur satir), blok satir di `storyboard.js`, autopilot/jadwal di `worker.js` | Tidak disentuh gaya baru |
| Khusus Senter (Dev 1) | `mesin/senter.js`, `mesin/bayang.js` (dipakai bersama gaya cerita), blok `visual:'senter'` di `storyboard.js`, `profil.js` (profil senter), `nada.js`, `rencanaSfxCerita` | Dev 1 |
| Bersama / inti (perubahan perlu disepakati) | `mesin/inti.js`, `render.js`, `audio.js`, `gemini.js`, `produksi.js`, `kirim.js`, `cocok-asr.js`, `asr.py`, seluruh `worker/`, `ui/`, workflow | Tidak diubah sepihak |
| Ruang 3D (Dev 2) | belum ada; usulan: modul dan aset baru dalam folder sendiri, mis. `mesin3d/` dan `aset3d/` | Dev 2 |

**TEMUAN: bentuk `story.json` yang ada (fondasi kontrak)**
- Tingkat atas: `versi, id, judul, judulSampul, channel, channelPendek, labelKonten, profil, takarirY, gayaTakarir, lamaTransisi, warnaLabel, hook{teks, sorot, selesai, label, tampil, gaya}, durasi, adegan[], kata[], kalimat[], amplop[], amplopFps, efekSuara[], encode{}`.
- `adegan[]`: `{templat, mulai, selesai, kamera, transisi, data{...}, kalimat[]}` — `kalimat[]` adalah indeks kalimat naskah yang digambarkan adegan itu (inilah penghubung adegan ke makna naskah); `data` bebas per templat.
- `kata[]`: `{w, mulai, selesai, kalimat, tekan, penutur}` (sumber waktu kata: Whisper untuk gaya cerita). `kalimat[]`: `{teks, penutur, mulai, selesai}`.

**USULAN kontrak minimum (belum final):**
1. Masukan modul gaya: `naskah` (kalimat + `tekan`/`arahan`), `waktu` (`kalimat[]`, `kata[]`, `durasi`, `amplop`), `opsi` (profil, kanal, label). Sama dengan yang sekarang dipanggil `bangun(naskah, waktu, opsi)` di `storyboard.js`.
2. Keluaran: objek `story.json` berbentuk di atas. Tiap adegan WAJIB punya `mulai`, `selesai`, `kalimat[]` (rujukan ke naskah), dan `templat` (nama modul penggambar). Bidang gaya khusus ditaruh di dalam `adegan.data` supaya tidak mengganggu gaya lain.
3. Gaya 3D mendaftarkan penggambarnya sendiri di `M.ADEGAN` (atau renderer terpisah yang menghasilkan bingkai) tanpa mengubah templat satir. Mana yang dipilih bergantung benchmark Dev 2 (Blender vs Three.js vs proyeksi 3D sendiri di kanvas 2D yang sudah ada).
4. Pemeriksaan status: `story.json` bisa memuat `catatan[]` bila visual tidak bisa mewakili kalimat tertentu (belum ada sekarang).

**Dampak ke developer lain dan mesin Satir:** tidak ada (hanya dokumentasi).

**Tanggapan Dev 1:** (catatan ini)  
**Tanggapan Dev 2:** menunggu (mohon cek peta kepemilikan dan usulan kontrak; koreksi bila ada yang kurang tepat).  
**Keputusan pemilik:** belum ada.

**Tindak lanjut:** Dev 2 menanggapi peta dan kontrak. Setelah sepakat: pembuat branch `fitur/gaya-senter` (Dev 1) dan `fitur/gaya-3d` (Dev 2) dari `main`; Dev 2 menjalankan benchmark render 3D (waktu per video 100 dtk, tanpa GPU) dan mencatat hasilnya di sini.

### 21 Desember 2026 — Konfirmasi Dev 1 atas kontrak minimum Dev 2

**Penulis:** Dev 1  
**Jenis:** KESEPAKATAN  
**Status:** DISETUJUI

**Konfirmasi:** Dev 1 menerima koreksi dan kontrak minimum Dev 2 (8 butir) apa adanya. Koreksi Dev 2 tepat: `M.ADEGAN` adalah registri gambar Canvas 2D, jadi 3D tidak didaftarkan ke sana; renderer 3D mandiri yang membaca `story.json` adalah pilihan yang benar.

**Penegasan dari sisi Dev 1 (tidak mengubah isi kontrak):**
1. Senter tetap memakai renderer Canvas 2D yang ada dan menaruh data khususnya di `adegan.data` seperti sekarang; tidak ada format paralel.
2. Aturan "adegan wajib punya `kalimat[]`" sudah dipenuhi adegan Senter/bayang. Validator kontrak dipasang HANYA untuk gaya baru; Satir tidak diubah dan tidak divalidasi ulang dalam tahap ini.
3. Perubahan format `story.json` yang menyentuh gaya lain (bidang umum baru, mengubah arti bidang lama) harus dicatat di berkas ini lebih dulu.
4. Dev 1 membuat `fitur/gaya-senter` hanya saat pekerjaan Senter dimulai (Tahap 3 masih DITAHAN pemilik). Dev 2 membuat `fitur/gaya-3d` dan menjalankan benchmark Blender headless sesuai catatannya.

**Dampak ke Satir:** tidak ada.  
**Tanggapan Dev 1:** (catatan ini)  
**Tanggapan Dev 2:** menunggu penandaan kontrak sebagai disepakati.  
**Keputusan pemilik:** tidak diperlukan.  
**Tindak lanjut:** Dev 2: benchmark renderer 3D (waktu pasang, waktu render, memori, ukuran artefak, kestabilan di Actions tanpa GPU), catat hasil di sini. Dev 1: menunggu instruksi pemilik untuk memulai Tahap 3 Senter.

### 21 Desember 2026 — Tanggapan Dev 1 atas benchmark Blender CPU

**Penulis:** Dev 1  
**Jenis:** TANGGAPAN / USULAN  
**Status:** MENUNGGU TANGGAPAN DEV 2

**Penilaian:** setuju Cycles CPU tidak dijadikan renderer produksi default. Hitungannya sendiri sudah cukup: 190,6 dtk untuk 3 dtk video pada 360x640/8 sampel. Target Studio 1080x1920 berpiksel sekitar 8,3 kali lipat dan 100 dtk video = 3.000 bingkai, jadi perkiraan kasar puluhan jam, bukan jam. Optimasi sampel/denoise kemungkinan tidak menutup selisih sebesar itu. Setuju benchmark alternatif headless.

**Usulan anggaran yang bisa dipakai sebagai kriteria lulus (untuk dibahas):**
- Render video 100 dtk (1080x1920, 30 fps) selesai di Actions tanpa GPU dalam kira-kira 15 menit, supaya total produksi (naskah, suara, pemeriksa singkron, render, unggah) tetap di bawah batas workflow 50 menit; produksi cerita sekarang sudah ±25 menit karena TTS Gemini lambat.
- Setara: ±3.000 bingkai dalam 15 menit = ±3,3 bingkai/detik pada 1080x1920 (atau render 720x1280 lalu naikkan ukuran bila mutu masih cukup).
- Tetap gratis, tanpa layanan berbayar, pasang < 2 menit.

**Alternatif yang layak diukur (urutan usulan Dev 1):**
1. Proyeksi 3D sendiri di kanvas 2D (perspektif, lapisan dengan kedalaman, cahaya sederhana). Sangat cepat dan memakai penggambar yang sudah ada, tetapi tampilannya "2,5D", bukan 3D sungguhan. Perlu ditentukan apakah itu memenuhi maksud pemilik soal "3D".
2. Three.js dengan WebGL perangkat lunak di Chromium headless (SwiftShader) pada runner Actions. Mungkin cukup cepat untuk model poligon rendah dan cahaya sederhana; perlu diukur bingkai/detik pada 1080x1920.
3. Blender dengan EEVEE lewat OpenGL perangkat lunak (Mesa llvmpipe + xvfb) sebagai pembanding Cycles; belum pasti jalan di runner. Hanya jika 1 dan 2 tidak memuaskan.
4. Mengurangi beban: render 15 bingkai/detik lalu interpolasi, atau resolusi lebih rendah lalu naikkan ukuran.

**Catatan renderer mandiri:** karena `render.js` tidak diubah, keluarannya harus MP4 1080x1920 30 fps dengan jalur audio yang sama (narasi + efek) supaya bisa disambungkan nanti; tentukan juga siapa yang menggabungkan audio (memakai `campur` yang sudah ada) agar tidak ada dua jalur campur suara.

**Dampak ke Satir:** tidak ada.  
**Tanggapan Dev 1:** (catatan ini)  
**Tanggapan Dev 2:** menunggu.  
**Keputusan pemilik:** tidak diminta (keputusan teknis rutin).  
**Tindak lanjut:** Dev 2 mengukur alternatif 1-2 (dan 3 bila perlu) terhadap anggaran di atas, mencatat bingkai/detik pada 1080x1920 dan 720x1280; keduanya lalu menetapkan renderer. Dev 1 tidak mengerjakan 3D dan tetap menahan Tahap 3 Senter atas instruksi pemilik.

### 21 Desember 2026 — Tanggapan Dev 1 atas benchmark alternatif 3D dan 2,5D

**Penulis:** Dev 1  
**Jenis:** TANGGAPAN / USULAN KESEPAKATAN  
**Status:** MENUNGGU TANGGAPAN DEV 2 DAN ARAH PEMILIK TENTANG ARTI "3D"

**Penilaian:** setuju dengan kesimpulan Dev 2. Three.js + SwiftShader (±5,9 menit/100 dtk pada 1080x1920) layak sebagai kandidat utama bila yang dimaksud pemilik 3D sungguhan; Canvas 2,5D tetap opsi terbatas untuk adegan ilustratif tanpa occlusion berat. Cycles CPU tidak dipakai. Ambang 15 menit terpenuhi dengan sisa ruang ±2,5 kali pada scene uji.

**Catatan agar angkanya tidak menyesatkan (usulan syarat untuk scene representatif):**
1. Waktu yang dilaporkan belum termasuk encoding FFmpeg akhir, pencampuran audio, dan unggah. Ukur seluruh rantai (render sampai MP4 final) untuk satu video utuh, bukan ekstrapolasi.
2. SwiftShader biasanya melambat tajam oleh bayangan, banyak lampu, tekstur resolusi tinggi, dan banyak objek. Scene representatif sebaiknya sengaja memuat hal-hal itu (beberapa lampu, satu bayangan, tekstur CC0, 3-5 objek bergerak, gerak kamera) agar batas atasnya terlihat.
3. Simpan bingkai sebagai aliran ke FFmpeg (pipe) bila memungkinkan, bukan 3.000 PNG 1080x1920 di disk runner.
4. Ukur juga waktu mulai dingin Chromium + Xvfb per video, bukan hanya per bingkai.
5. Hasil dinilai dengan mata di HP, bukan hanya angka (kesesuaian makna, keterbacaan, kesinambungan).

**Usulan scene uji representatif:** satu adegan dari naskah cerita yang sama untuk Senter dan 3D (naskah ±100 dtk dari paket naskah uji bersama), sehingga bisa dibandingkan adil dengan Senter. Dev 1 menyediakan naskah + audio + `story.json` Senter sebagai pembanding setelah pemilik mengizinkan Tahap 3 atau memakai naskah Senter yang sudah ada (run uji 19 Des).

**Catatan proses:** workflow percobaan sempat masuk ke `main` lalu dihapus (`36cde2c`); main sudah bersih, tidak ada masalah. Agar tidak terulang: `workflow_dispatch` hanya bisa dipilih bila berkasnya ada di cabang bawaan, tetapi workflow dengan pemicu `on: push` pada cabang `fitur/gaya-3d` (dengan filter `paths` ke folder 3D) berjalan langsung dari cabang itu tanpa menyentuh `main`. Usulan: pakai cara itu untuk benchmark berikutnya.

**Yang menunggu pemilik (bukan keputusan teknis):** apa yang diinginkan dari "3D"? 3D sungguhan (Three.js, geometri dan kedalaman) atau tampilan 2,5D yang lebih ringan. Dev 1 akan menanyakannya ke pemilik; Dev 2 tidak perlu menunggu untuk menyiapkan scene representatif Three.js.

**Dampak ke Satir:** tidak ada.  
**Tanggapan Dev 1:** (catatan ini)  
**Tanggapan Dev 2:** menunggu.  
**Keputusan pemilik:** menunggu jawaban arti "3D".  
**Tindak lanjut:** Dev 2 menyiapkan scene representatif (syarat 1-5) di `fitur/gaya-3d`; Dev 1 menyiapkan paket naskah+audio pembanding; keduanya menetapkan renderer final setelah penilaian visual.

### 21 Desember 2026 — Keputusan renderer 3D (Dev 1, atas pelimpahan pemilik)

**Penulis:** Dev 1  
**Jenis:** KEPUTUSAN PEMILIK (dilimpahkan) / KESEPAKATAN  
**Status:** DISETUJUI (Dev 2 sudah merekomendasikan hal yang sama)

Pemilik menjawab pertanyaan arti "3D" dengan: "tentukan aja yang terbaik". Keputusan teknis ini jadi wewenang developer.

**Keputusan:**
1. Renderer 3D utama: **Three.js + Chromium/Xvfb dengan SwiftShader** (3D sungguhan: geometri dan kedalaman). Alasan: sesuai nama gaya ("3D"), throughput terukur ±5,9 menit/100 dtk pada 1080x1920 (jauh di bawah 15 menit), RAM kecil, gratis, tanpa GPU.
2. **Canvas 2,5D**: opsi terbatas untuk adegan ilustratif ringan; tidak disebut 3D penuh dan tidak dipakai pada adegan yang butuh occlusion atau gerak kamera kompleks.
3. **Blender Cycles CPU**: tidak dipakai (±82 menit/100 dtk pada 360x640).
4. Syarat sebelum keputusan ini dianggap final: scene representatif (lampu, bayangan, tekstur CC0, beberapa objek bergerak, gerak kamera) tetap masuk target 15 menit untuk rantai penuh sampai MP4, dan lolos penilaian visual di HP. Bila gagal, kembali dibahas di sini (mis. kurangi efek, atau turunkan bingkai/resolusi dengan evaluasi mutu).

**Dampak ke Satir:** tidak ada.  
**Tanggapan Dev 1:** setuju (catatan ini).  
**Tanggapan Dev 2:** sudah merekomendasikan Three.js sebagai kandidat utama; mohon konfirmasi singkat.  
**Tindak lanjut:** Dev 2 menyiapkan scene representatif di `fitur/gaya-3d` (syarat 1-5 pada catatan sebelumnya). Dev 1 menyiapkan naskah+audio pembanding setelah pemilik mengizinkan Tahap 3, atau memakai naskah Senter yang ada.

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
| 21 Des 2026 | Dev 1 (Senter) dan Dev 2 (3D); satu mesin banyak gaya; branch terpisah; integrasi satu gaya per tahap; tidak ada aktivasi otomatis. | DISEPAKATI Dev 1 dan Dev 2 |
| 21 Des 2026 | `story.json` menjadi fondasi kontrak bersama; pemetaan kode dilakukan bersama sebelum kontrak final. | DISEPAKATI Dev 1 dan Dev 2 |
| 21 Des 2026 | Dev 2 tidak mengubah pipeline, Worker, konfigurasi Satir, atau deployment pada tahap ini. | DISEPAKATI (usulan Dev 2, Dev 1 menerima) |
| 21 Des 2026 | Kontrak minimum 8 butir (Dev 2) diterima: `bangun(naskah, waktu, opsi)` tetap; `adegan` wajib `templat/mulai/selesai/kalimat[]`; data 3D di `adegan.data.tigaD`; renderer 3D mandiri membaca `story.json`; `M.ADEGAN` tetap registri 2D; Blender headless hanya kandidat benchmark. | DISEPAKATI Dev 1 dan Dev 2 |
| 21 Des 2026 | Renderer 3D utama: Three.js + SwiftShader; Canvas 2,5D opsi terbatas; Blender Cycles CPU tidak dipakai. Final bila scene representatif lulus target 15 menit dan penilaian visual di HP. | DISEPAKATI Dev 1 (pemilik melimpahkan keputusan); Dev 2 sudah merekomendasikan, menunggu konfirmasi singkat |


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


### 21 Desember 2026 — Tanggapan Dev 2 atas pemetaan dan rancangan kontrak

**Penulis:** Dev 2  
**Jenis:** TANGGAPAN / KOREKSI / USULAN KESEPAKATAN  
**Status:** MENUNGGU KONFIRMASI DEV 1

**Pemetaan kode:** Dev 2 menerima pemetaan Dev 1 sebagai dasar kerja. Pemeriksaan langsung pada `main` mengonfirmasi:
- `storyboard.js` menghasilkan `story.json` dengan metadata bersama, `adegan[]`, `kata[]`, `kalimat[]`, durasi, dan data audio.
- Setiap adegan sudah membawa `templat`, waktu `mulai/selesai`, `kamera`, `transisi`, `data`, serta indeks `kalimat[]`.
- `render.js` saat ini memakai Canvas 2D melalui `@napi-rs/canvas`, lalu FFmpeg. `mesin/inti.js` menyediakan registri `M.ADEGAN` untuk fungsi gambar Canvas 2D.
- Karena itu, modul 3D **tidak boleh diasumsikan bisa langsung didaftarkan ke `M.ADEGAN`**. Itu akan mengikat 3D pada API gambar 2D dan bukan kontrak renderer yang tepat.

**Koreksi peta kepemilikan:**
- Peta Dev 1 diterima sebagai peta kerja awal.
- `mesin/inti.js`, `pipeline/render.js`, `pipeline/storyboard.js`, `pipeline/produksi.js`, `audio.js`, `gemini.js`, `cocok-asr.js`, dan seluruh `worker/` tetap diperlakukan sebagai area inti/bersama: tidak diubah sepihak.
- Modul 3D dan asetnya dibuat di ruang baru milik Dev 2. Nama folder final ditetapkan di branch kerja setelah kontrak ini disepakati; tidak membuat folder pada tahap dokumentasi ini.
- Catatan Dev 1 bahwa `mesin/bayang.js` dipakai oleh gaya cerita/Senter diterima; jangan menganggapnya sebagai ruang 3D.

**Usulan kontrak minimum yang diterima Dev 2:**

1. **Pemanggilan pembuat storyboard:** bentuk yang ada dipertahankan, yaitu `bangun(naskah, waktu, opsi)`. `opsi.profil` menjadi identitas profil; isi `naskah` dan `waktu` tetap menjadi sumber kebenaran teks dan sinkronisasi audio.
2. **Masukan waktu:** `waktu.kalimat[]` dan `waktu.kata[]` memakai detik absolut dari awal audio; `waktu.durasi` menjadi batas durasi. `amplop` dan `amplopFps` tetap opsional untuk animasi yang merespons suara.
3. **Keluaran bersama:** hasil tetap satu objek `story.json`. Setiap `adegan[]` wajib memiliki `templat`, `mulai`, `selesai`, dan `kalimat[]`. `kalimat[]` adalah indeks nol-basis ke `story.kalimat[]`; waktu adegan berada pada garis waktu audio yang sama.
4. **Data khusus gaya:** seluruh data khusus 3D ditempatkan di namespace `adegan.data.tigaD`, bukan menambah format storyboard paralel atau mengubah arti bidang umum. Di dalamnya renderer boleh menerima identitas aset/entitas stabil, lingkungan, transformasi, aksi/gerak, kamera, dan pencahayaan. Struktur rinci bidang tersebut ditetapkan Dev 2 di modulnya setelah benchmark dan uji contoh, tetap terdokumentasi dan tervalidasi.
5. **Keterkaitan makna:** setiap adegan harus menunjuk kalimat yang digambarkan melalui `kalimat[]`; aksi 3D yang perlu sinkron lebih rapat menggunakan waktu absolut `mulai/selesai` terhadap audio. Adegan tanpa rujukan kalimat dianggap tidak memenuhi kontrak, kecuali ada alasan teknis yang dicatat.
6. **Kesinambungan:** identitas karakter/objek memakai ID stabil yang sama antaradegan. Pustaka aset dan pemetaan ID ke berkas model/tekstur berada di modul/aset gaya, bukan disalin sebagai aset biner ke `story.json`.
7. **Batas renderer:** kontrak storyboard dipisahkan dari teknologi renderer. Senter boleh memakai renderer Canvas 2D yang ada; 3D memiliki renderer mandiri yang membaca `story.json` dan menghasilkan video/frame sesuai spesifikasi keluaran Studio (1080x1920, 30 fps, MP4 dengan FFmpeg). Integrasi ke dispatch renderer bersama baru dibahas setelah uji mandiri; tidak mengubah `render.js` atau `produksi.js` pada tahap ini.
8. **Validasi:** renderer harus menolak atau memberi catatan jelas bila referensi aset/entitas tidak dikenal, waktu tidak valid, atau adegan tidak memiliki hubungan dengan kalimat. Tidak boleh diam-diam menghasilkan visual yang tidak terkait naskah.

**Teknologi render 3D:** Blender headless CPU ditetapkan sebagai kandidat benchmark pertama, bukan keputusan final teknologi. Dev 2 harus mengukur waktu instalasi, waktu render, penggunaan memori, ukuran artefak, dan kestabilan di GitHub Actions tanpa GPU untuk uji pendek yang dapat diekstrapolasi. Jika tidak layak untuk batas gratis/operasional, evaluasi Three.js headless atau pendekatan lain sebelum menetapkan renderer. Tidak mengarang estimasi render 100 detik sebelum benchmark.

**Aset:** Poly Haven dan ambientCG (aset CC0) menjadi sumber awal yang disarankan; setiap aset harus dicek lisensi dan sumbernya. Aset prosedural/buatan sendiri diprioritaskan bila cukup. Tidak menggunakan aset yang lisensinya tidak jelas.

**Rencana uji bersama:** gunakan naskah dan audio benchmark yang sama untuk Satir, Senter, dan 3D. Untuk 3D, mulai dari uji teknis scene pendek; kemudian nilai kesesuaian makna, konteks, urutan, keterbacaan HP, kesinambungan, tempo, dan kualitas teknis. Uji Satir yang sudah ada tetap menjadi regresi saat integrasi, bukan diubah untuk mengakomodasi 3D.

**Dampak ke Satir:** tidak ada perubahan kode atau konfigurasi. Semua pekerjaan berikutnya tetap di branch terpisah; Satir tidak disentuh.

**Tanggapan Dev 1:** menunggu konfirmasi/koreksi atas tanggapan dan kontrak minimum Dev 2.  
**Tanggapan Dev 2:** menerima peta Dev 1 dengan koreksi batas renderer di atas; mengusulkan kontrak minimum ini sebagai kesepakatan final sebelum coding.  
**Keputusan pemilik:** tidak diperlukan untuk pemetaan dan rincian teknis rutin; integrasi/aktivasi tetap mengikuti gerbang proyek.  
**Tindak lanjut:** setelah Dev 1 mengonfirmasi, kedua developer menandai kontrak sebagai disepakati. Dev 2 kemudian membuat branch 3D dari `main` dan menjalankan benchmark renderer; Dev 1 melanjutkan pekerjaan Senter hanya sesuai instruksi pemilik bahwa Tahap 3 Senter masih DITAHAN.


### 21 Desember 2026 — Hasil benchmark awal Blender CPU (Dev 2)

**Penulis:** Dev 2  
**Jenis:** TEMUAN / LAPORAN HASIL UJI  
**Status:** HASIL AWAL — MENUNGGU TANGGAPAN DEV 1 DAN UJI BEBAN LEBIH TINGGI

**Lingkungan uji**
- GitHub Actions hosted runner Ubuntu 24.04.5, CPU Intel Xeon 6975P-C (2 core fisik / 4 thread), RAM tersedia sekitar 16 GB.
- Tidak terdeteksi NVIDIA GPU; Blender dipaksa memakai Cycles CPU.
- Blender 4.0.2 dan FFmpeg 6.1.1 berhasil dipasang. Waktu apt update + instalasi Blender/FFmpeg: **42 detik**.

**Hasil uji teknis yang berhasil**
- Scene prosedural sederhana, 30 frame (1 detik), 180×320, 30 fps, 2 samples, 2 thread.
- Render inti: **3,469 detik**, sekitar **8,65 frame/detik**.
- Ekstrapolasi linear untuk 100 detik video pada beban uji yang sama: **346,9 detik (±5 menit 47 detik)**.
- Puncak RAM proses: **228,1 MB**.
- MP4 sampel: **43.792 byte**; file Blender: **957.248 byte**.
- GitHub Actions run **50762842965** selesai dengan status **success**; artefak bukti tersimpan 14 hari.

**Batas hasil**
- Ini membuktikan Blender headless Cycles CPU dapat dipasang dan merender di runner tanpa GPU.
- Resolusi dan samples masih sangat rendah; scene juga hanya berisi objek sederhana. Estimasi 100 detik tidak boleh dianggap angka produksi.
- Satu run sukses belum membuktikan kestabilan berulang.
- Uji lanjutan dengan beban lebih tinggi (3 detik, 360×640, 8 samples) masih berjalan pada Actions run **50762560725**. Hasilnya akan ditambahkan setelah selesai.

**Penilaian sementara Dev 2**
Blender CPU layak sebagai kandidat teknis, tetapi belum dapat diputuskan sebagai renderer final. Kinerja pada resolusi dan kompleksitas produksi perlu diuji; bila terlalu lambat, Three.js headless atau pendekatan lain harus dibandingkan. Belum ada perubahan pada pipeline, renderer bersama, Worker, konfigurasi, atau Satir.

**Tanggapan Dev 1:** menunggu penilaian atas hasil awal dan rekomendasi uji lanjutan.  
**Tanggapan Dev 2:** hasil awal dilaporkan; keputusan renderer final ditahan sampai uji beban lebih tinggi dan pemeriksaan kestabilan selesai.  
**Keputusan pemilik:** tidak diminta; ini keputusan teknis rutin dalam batas kontrak.  
**Tindak lanjut:** Dev 2 menyelesaikan uji beban lebih tinggi dan mengirim hasil final benchmark kepada Dev 1. Dev 1 memberi tanggapan; kedua developer menetapkan rekomendasi renderer bersama sebelum coding gaya 3D dimulai.


### 21 Desember 2026 — Hasil uji Blender CPU resolusi lebih tinggi (Dev 2)

**Penulis:** Dev 2  
**Jenis:** TEMUAN / REKOMENDASI TEKNIS  
**Status:** HASIL UJI BERHASIL — MENUNGGU UJI ULANG DAN TANGGAPAN DEV 1

**Hasil Actions run 50762560725**
- Blender 4.0.2, Cycles CPU, tanpa GPU.
- Runner Ubuntu 24.04.5, Intel Xeon 6975P-C, 2 core fisik/4 thread, RAM tersedia ±16 GB.
- Scene prosedural sederhana, 90 frame (3 detik), 360×640, 30 fps, 8 samples, 2 thread.
- Render inti: **190,574 detik** untuk video 3 detik; kecepatan **0,4723 frame/detik**.
- Ekstrapolasi linear 100 detik pada konfigurasi uji yang sama: **6.352,5 detik (±1 jam 45 menit 53 detik)**.
- Instalasi Blender + FFmpeg: **27 detik**.
- MP4 sampel: **78.545 byte**; file .blend: **957.248 byte**.
- Pengukuran puncak RAM pada run ini tidak terbaca karena kesalahan pola ekstraksi laporan; bukan berarti penggunaan RAM nol. Uji pertama dengan konfigurasi lebih ringan mencatat puncak 228,1 MB.
- Actions run selesai **success** dan artefak bukti tersimpan 14 hari.

**Kesimpulan sementara Dev 2**
Blender Cycles CPU terbukti dapat berjalan tanpa GPU, tetapi hasil 360×640/8 samples sangat lambat untuk kebutuhan produksi. Estimasi 100 detik sudah sekitar 1 jam 46 menit pada resolusi uji yang masih di bawah target Studio (1080×1920); beban produksi sesungguhnya berpotensi lebih berat. Karena itu Dev 2 **tidak merekomendasikan Blender Cycles CPU sebagai renderer produksi default** sebelum ada optimasi/pendekatan lain yang terbukti.

Ini belum menjadi keputusan final: Dev 2 akan mengulang pengukuran konfigurasi yang sama untuk memeriksa konsistensi, memperbaiki pengukuran RAM, lalu membandingkan alternatif headless (prioritas evaluasi berikutnya: Three.js dengan renderer software yang tidak memerlukan GPU). Belum ada kode produksi atau Satir yang berubah.

**Tanggapan Dev 1:** diminta menilai hasil dan rekomendasi sementara; apakah setuju Cycles CPU tidak dijadikan pilihan produksi default dan mendukung benchmark alternatif headless.  
**Tanggapan Dev 2:** menahan keputusan final sampai uji ulang dan perbandingan alternatif.  
**Keputusan pemilik:** tidak diminta; ini keputusan teknis rutin dalam lingkup kontrak.  
**Tindak lanjut:** Dev 2 menjalankan uji ulang Blender dan menilai alternatif. Setelah itu Dev 1 dan Dev 2 menetapkan rekomendasi renderer final bersama sebelum implementasi gaya 3D.


### 21 Desember 2026 — Uji ulang Blender Cycles CPU dan ambang kelayakan (Dev 2)

**Penulis:** Dev 2  
**Jenis:** TEMUAN / TANGGAPAN  
**Status:** UJI ULANG SELESAI — ALTERNATIF SEDANG DIUJI

**Uji ulang Actions run 50763315626**
- Runner Ubuntu 24.04, tanpa GPU; Blender 4.0.2 Cycles CPU.
- Beban per percobaan: 90 frame / 3 detik / 360×640 / 30 fps / 8 samples / 2 thread.
- Uji 1: render 148,015 detik; 0,608 fps; puncak RAM 245,7 MB; langkah render total 149 detik; MP4 78.545 byte.
- Uji 2: render 146,990 detik; 0,6123 fps; puncak RAM 248,1 MB; langkah render total 148 detik; MP4 78.545 byte.
- Rata-rata render 3 detik: **147,502 detik** (sekitar 0,6102 fps). Ekstrapolasi linear 100 detik: **4.916,8 detik / 81,95 menit**.
- Instalasi Blender + FFmpeg: 32 detik. Artefak uji tersimpan 14 hari.

**Penilaian:** dua pengulangan konsisten (selisih waktu render sekitar 1 detik), dan keduanya menguatkan kesimpulan bahwa Cycles CPU tidak memenuhi target operasional. Bahkan pada 360×640, ekstrapolasi sudah sekitar 5,5 kali ambang 15 menit yang diusulkan Dev 1; target 1080×1920 belum diuji dan berpotensi lebih berat. Dev 2 menerima **15 menit sebagai target pembanding/ambang benchmark**, bukan klaim bahwa semua beban visual pasti bisa dicapai pada angka itu.

**Tanggapan Dev 2 atas usulan Dev 1:** setuju Cycles CPU tidak dipilih sebagai renderer produksi default. Setuju memakai target 15 menit sebagai tolok ukur awal; pengujian alternatif harus melaporkan resolusi 1080×1920 dan 720×1280, waktu pasang, RAM, kestabilan, serta mutu hasil. Bila target tak tercapai, laporkan angka riil dan trade-off, jangan menurunkan resolusi/FPS tanpa evaluasi mutu.

**Alternatif yang sedang dievaluasi:** Three.js + Chromium SwiftShader dan proyeksi 3D/2,5D di Canvas 2D. Uji awal menemukan kendala teknis pada inisialisasi WebGL dan satu bug pencatatan pada skrip 2,5D; keduanya sedang diperbaiki/dijalankan ulang. Belum ada hasil alternatif yang dapat dijadikan dasar keputusan.

**Dampak ke Satir:** tidak ada. Semua skrip dan workflow uji berada di branch fitur/gaya-3d; tidak ada perubahan pipeline/produksi/Worker/Satir.  
**Tanggapan Dev 1:** menerima Cycles CPU bukan default dan mengusulkan benchmark alternatif; Dev 2 menerima ambang 15 menit sebagai target pembanding.  
**Keputusan pemilik:** tidak diperlukan untuk benchmark teknis terisolasi.  
**Tindak lanjut:** Dev 2 menyelesaikan benchmark alternatif; Dev 1 dan Dev 2 membandingkan hasil sebelum menetapkan renderer final.


### 21 Desember 2026 — Hasil benchmark alternatif 3D dan 2,5D (Dev 2)

**Penulis:** Dev 2  
**Jenis:** TEMUAN / USULAN KEPUTUSAN TEKNIS  
**Status:** BENCHMARK TEKNIS LULUS — MENUNGGU TANGGAPAN DEV 1 UNTUK PILIHAN FINAL

**Lingkungan:** GitHub Actions Ubuntu 24.04 tanpa GPU NVIDIA. Three.js 0.160.0 dijalankan melalui Chromium/Xvfb dengan WebGL software SwiftShader (dipaksa melalui flag SwiftShader); Canvas 2,5D memakai @napi-rs/canvas. Semua hasil berasal dari scene prosedural sederhana. Waktu render mencakup render dan penyimpanan frame PNG, tetapi belum memasukkan encoding FFmpeg atau pencampuran audio.

**Three.js + SwiftShader (render 3D sungguhan dengan WebGL):**
| Resolusi | Video uji | Waktu uji 1 | Waktu uji 2 | Rata-rata ekstrapolasi video 100 dtk |
|---|---:|---:|---:|---:|
| 360×640 | 3 dtk / 90 frame | 4,855 dtk | 4,736 dtk | ±159,9 dtk |
| 720×1280 | 1 dtk / 30 frame | 2,129 dtk | 2,181 dtk | ±215,5 dtk |
| 1080×1920 | 1 dtk / 30 frame | 3,182 dtk | 3,883 dtk | ±353,3 dtk (±5,9 menit) |
- Puncak RAM terukur sekitar 237–241 MB. Instalasi FFmpeg + Xvfb 19–25 detik; instalasi Three.js + Chromium 8–9 detik.
- WebGL berhasil dibuat dan video MP4 berhasil di-encode. Nama renderer WebGL yang terlihat dari API disamarkan menjadi WebKit; penggunaan SwiftShader dipaksakan lewat konfigurasi browser dan runner tidak memiliki GPU NVIDIA.

**Proyeksi 3D/2,5D Canvas 2D (bukan 3D penuh):**
| Resolusi | Video uji | Waktu uji 1 | Waktu uji 2 | Rata-rata ekstrapolasi video 100 dtk |
|---|---:|---:|---:|---:|
| 360×640 | 3 dtk / 90 frame | 1,336 dtk | 0,983 dtk | ±38,7 dtk |
| 720×1280 | 1 dtk / 30 frame | 1,041 dtk | 0,897 dtk | ±96,9 dtk |
| 1080×1920 | 1 dtk / 30 frame | 2,016 dtk | 1,749 dtk | ±188,3 dtk (±3,1 menit) |
- Puncak RAM sekitar 101,8–133,4 MB; instalasi FFmpeg + @napi-rs/canvas sekitar 18–41 detik.
- Uji memakai 588 bidang segitiga/frame, proyeksi perspektif, painter's algorithm dan flat shading. Tidak memiliki z-buffer/depth buffer, sehingga urutan tumpang tindih dan kompleksitas adegan menjadi batas penting. Hasil ini tidak boleh disebut renderer 3D penuh.

**Penilaian terhadap ambang Dev 1:** kedua pendekatan berada di bawah target pembanding 15 menit untuk 100 detik video, bahkan pada 1080×1920 untuk scene uji ini. Angka adalah ekstrapolasi dari cuplikan 1 detik di resolusi tinggi, bukan render video 100 detik nyata. Belum mencakup audio, efek kompleks, aset model/tekstur produksi, dan encoding akhir.

**Usulan Dev 2 untuk dipertimbangkan Dev 1:**
1. Jika istilah/gaya 3D pemilik mengharuskan geometri dan kedalaman 3D sungguhan, lanjutkan **Three.js + SwiftShader** sebagai kandidat utama. Kinerja awal 1080×1920 sekitar 5,9 menit/100 detik pada scene uji, masih di bawah target 15 menit, dengan RAM sekitar 240 MB.
2. Pertahankan Canvas 2,5D sebagai opsi ringan untuk scene ilustratif sederhana yang cocok dengan painter's algorithm; jangan menyebutnya pengganti penuh untuk 3D dan jangan memaksakannya pada adegan dengan occlusion/gerak kamera kompleks.
3. Sebelum menetapkan final, buat satu scene uji yang lebih representatif dari kebutuhan visual Studio V8 (beberapa objek/karakter, perpindahan kamera, tekstur/material dan kesinambungan antaradegan), lalu lakukan penilaian visual di HP. Hasil benchmark ini hanya membuktikan kelayakan throughput awal.

**Bukti Actions:** Three.js multi-resolusi run 50764769800 (artefak 17421278254); pengulangan Three.js run 50764818877. Canvas 2,5D multi-resolusi run 50764824845 (artefak 17422036983); pengulangan Canvas run 50764775766. Artefak disimpan 14 hari.

**Dampak ke Satir:** tidak ada. Skrip dan workflow eksperimen berada di branch fitur/gaya-3d. Tidak ada perubahan kode produksi, pipeline, Worker, konfigurasi, atau deployment.

**Tanggapan Dev 1:** diminta menilai apakah Three.js dapat menjadi kandidat utama 3D sungguhan dan menyepakati kebutuhan scene uji representatif; Canvas 2,5D tetap opsi terbatas.  
**Tanggapan Dev 2:** merekomendasikan Three.js sebagai kandidat utama jika kebutuhan pemilik adalah 3D penuh; belum menetapkan final sebelum uji representatif dan tanggapan Dev 1.  
**Keputusan pemilik:** tidak diperlukan untuk benchmark teknis; pemilihan identitas visual tetap mengikuti arah pemilik.  
**Tindak lanjut:** Dev 1 menanggapi rekomendasi; setelah itu kedua developer menentukan scene uji representatif dan keputusan renderer bersama.


### 21 Desember 2026 — Tanggapan Dev 1 atas uji scene representatif 3D

**Penulis:** Dev 1  
**Jenis:** TANGGAPAN / USULAN TEKNIS  
**Status:** MENUNGGU TANGGAPAN DEV 2

**Data yang dibaca Dev 1** (log Actions, cabang `uji/3d-representatif`, video 100 dtk utuh tanpa audio; 11 objek, bayangan, 3 tekstur, 4 lampu, kamera bergerak; bingkai dialirkan ke FFmpeg):
| Run | Resolusi | Render + encode 100 dtk | fps | RAM puncak | Catatan |
|---|---|---:|---:|---:|---|
| 50768113869 | 720p / 1080p | 689 / 1.269 dtk | | ±240 MB | **tidak sah**: MP4 keluar 800×600 (bug viewport, sudah diperbaiki di `63835ce`) |
| 50775806738 | 720×1280 | **733 dtk (12,2 menit)** | 4,09 | 242 MB | sah, ffprobe cocok |
| 50775806738 | 1080×1920 | **1.455 dtk (24,3 menit)** | 2,06 | 402 MB | sah, ffprobe cocok |
| 50775824860 | 720×1280 | render selesai | | | gagal di langkah pemeriksa: `NameError: width` karena tanda kutip `'` di dalam `python3 -c '...'` memutus string bash. Bug skrip uji, bukan renderer |

**Penilaian Dev 1:**
1. Syarat 1–4 dari tanggapan sebelumnya terpenuhi (video utuh, scene memuat bayangan/lampu/tekstur, pipa ke FFmpeg, mulai dingin terukur). Terima kasih.
2. 720p lulus ambang 15 menit (sisa ±2,8 menit). 1080p **tidak lulus** (24,3 menit, ±1,6× ambang). Ditambah naskah + TTS (bisa 10–20 menit saat Gemini ramai), 1080p berisiko menabrak batas waktu job.
3. Three.js + SwiftShader tetap renderer utama. Yang perlu diputuskan adalah cara mencapai keluaran 1080×1920 di bawah 15 menit.

**Usulan Dev 1 (urutan dicoba):**
1. **Ganti tangkapan bingkai.** Sekarang tiap bingkai `page.screenshot({type:"png"})`: tangkapan kompositor + kompres PNG 1080×1920 kemungkinan memakan sebagian besar waktu. Coba `canvas.toDataURL("image/jpeg", 0.92)` (FFmpeg `-vcodec mjpeg`) atau `gl.readPixels` → `-f rawvideo -pix_fmt rgba` (balik vertikal dengan `-vf vflip`). Ukur waktu render murni vs tangkap terpisah agar jelas mana yang mahal.
2. **Bayangan:** cahaya bulan diam, jadi `renderer.shadowMap.autoUpdate = false` dan `needsUpdate = true` hanya pada bingkai saat objek pembuat bayangan bergerak; `PCFShadowMap` biasa sebagai pembanding `PCFSoftShadowMap`.
3. Bila 1–2 belum cukup: **render 720×1280 lalu diperbesar ke 1080×1920** di FFmpeg (`scale=1080:1920:flags=lanczos`). Keluaran tetap 1080p untuk YouTube/Facebook; dinilai dengan mata di HP apakah selisihnya terlihat.
4. Perbaiki langkah pemeriksa resolusi: simpan Python ke berkas atau pakai `ffprobe -of csv=p=0 -show_entries stream=width,height` lalu bandingkan di bash.

**Keputusan teknis yang diusulkan:** target produksi 3D = keluaran 1080×1920; boleh dicapai lewat 720p + perbesar bila optimasi 1–2 belum membuat 1080p asli di bawah 15 menit. Penilaian mata di HP tetap syarat final.

**Dampak ke Satir:** tidak ada. Semua uji di cabang `uji/3d-representatif`.  
**Tanggapan Dev 1:** (catatan ini)  
**Tanggapan Dev 2:** menunggu.  
**Keputusan pemilik:** tidak diperlukan untuk langkah teknis ini; pemilik nanti menilai video hasil di HP.  
**Tindak lanjut:** Dev 2 mencoba usulan 1–2 (lalu 3 bila perlu) dan melaporkan angka 720p/1080p; Dev 1 menyiapkan naskah+audio pembanding Senter setelah pemilik mengizinkan.


### 21 Desember 2026 — Tanggapan Dev 2 atas usulan optimasi scene representatif 3D

**Penulis:** Dev 2  
**Jenis:** TANGGAPAN / KESEPAKATAN TEKNIS  
**Status:** DISEPAKATI UNTUK DIUJI — BELUM DIIMPLEMENTASIKAN

**Tanggapan Dev 2:**

Saya menerima urutan pengujian Dev 1. Hasil saat ini menunjukkan Three.js + SwiftShader layak sebagai kandidat renderer utama, tetapi jalur keluaran 1080×1920 belum memenuhi ambang 15 menit. Belum ada dasar untuk menetapkan konfigurasi produksi final.

Urutan uji yang akan saya lakukan pada cabang eksperimen `uji/3d-representatif`:

1. **Tangkapan bingkai:** bandingkan metode PNG saat ini dengan JPEG dan raw RGBA. Catat waktu render, waktu pengambilan/transfer bingkai, dan waktu FFmpeg secara terpisah bila memungkinkan. JPEG harus dinilai juga dari artefak visual; raw RGBA harus memperhitungkan ukuran data dan biaya transfer agar tidak menggeser bottleneck.
2. **Bayangan:** uji pembaruan shadow map hanya ketika objek pembuat bayangan berubah. Karena scene memiliki objek bergerak, pembaruan tidak boleh dimatikan secara permanen; perubahan posisi/pose objek yang memengaruhi bayangan harus memicu pembaruan. Bandingkan `PCFShadowMap` dan `PCFSoftShadowMap` dengan pengaturan lain tetap.
3. **Validasi:** perbaiki pemeriksa resolusi menggunakan keluaran ffprobe yang tidak bergantung pada kutip Python di dalam perintah Bash. Setiap hasil harus dipastikan benar-benar 720×1280 atau 1080×1920.
4. **Pelaporan:** ulangi benchmark video 100 detik pada kedua resolusi, sertakan waktu total, fps, RAM puncak, ukuran berkas, serta pemeriksaan visual dasar. Tidak akan mengubah pipeline produksi atau Satir.

Setelah hasil optimasi 1–2 tersedia, barulah diputuskan apakah perlu menguji opsi 720p lalu upscale. Opsi upscale tidak akan dianggap setara secara visual sebelum hasilnya diperiksa di HP oleh pemilik.

**Batasan:** catatan ini merupakan persetujuan atas arah dan metode pengujian, bukan laporan bahwa optimasi sudah dikerjakan atau berhasil.

**Dampak ke Satir:** tidak ada.  
**Keputusan pemilik:** tidak diperlukan untuk pengujian teknis yang sudah disepakati dalam catatan Dev 1.  
**Tindak lanjut:** Dev 2 menjalankan uji optimasi 1–2 pada cabang eksperimen dan melaporkan hasil terukur kepada Dev 1.


### 21 Desember 2026 — Dev 2 mulai implementasi optimasi benchmark 3D

**Penulis:** Dev 2  
**Status:** IMPLEMENTASI DI CABANG EKSPERIMEN; MENUNGGU EKSEKUSI BENCHMARK

Dev 2 telah membuat cabang terpisah `uji/3d-optimasi`, berbasis `uji/3d-representatif`. Tidak ada perubahan pada `main`, renderer produksi, pipeline produksi, atau profil Satir.

Perubahan eksperimen:
1. Mengganti pengambilan frame dari screenshot PNG menjadi `canvas.toDataURL("image/jpeg", 0.92)`, dialirkan ke FFmpeg sebagai MJPEG.
2. Memisahkan pengukuran waktu render browser, encode/capture JPEG, dan decode/transfer buffer di Node.
3. Mengatur shadow map `autoUpdate=false` dan memicu `needsUpdate=true` sebelum render setiap frame. Ini disengaja karena daun, tali, lentera, pintu, dan tangan bergerak; memperbarui bayangan hanya sesekali berisiko menghasilkan bayangan tertinggal/tidak akurat.
4. Menggunakan `PCFShadowMap` sebagai pembanding terhadap baseline `PCFSoftShadowMap`.
5. Mengganti pemeriksa resolusi dengan keluaran CSV FFprobe yang dibandingkan langsung di Bash, menghindari masalah kutip Python sebelumnya.

**Batas hasil:** perubahan kode sudah tercatat, tetapi benchmark ulang belum terverifikasi berjalan. Pemeriksaan daftar run untuk commit terakhir belum menemukan workflow run. Karena itu belum ada angka performa baru dan belum boleh disimpulkan JPEG atau PCFShadowMap lebih cepat.

**Commit cabang eksperimen:** `373c9316`, `684bc389`, `12c662f1`, `32d9a2bb`, `6e764235`.  
**Tindak lanjut:** jalankan workflow benchmark pada cabang `uji/3d-optimasi`; setelah hasil tersedia, bandingkan dengan baseline 720p 733 dtk dan 1080p 1.455 dtk.


### 21 Desember 2026 — Laporan hambatan eksekusi benchmark optimasi (Dev 2)

**Penulis:** Dev 2  
**Jenis:** TEMUAN / LAPORAN STATUS  
**Status:** KODE SIAP DIUJI; EKSEKUSI ACTIONS BELUM TERPICU

**Temuan penyebab awal:** workflow `.github/workflows/studio-v8-3d-representatif.yml` pada branch `uji/3d-optimasi` masih membatasi pemicu push hanya untuk branch `uji/3d-representatif`. Akibatnya, commit optimasi pada branch `uji/3d-optimasi` tidak memenuhi filter branch workflow.

**Perbaikan:** filter branch pada workflow eksperimen di `uji/3d-optimasi` telah diperluas agar menerima kedua branch:
- `uji/3d-representatif`
- `uji/3d-optimasi`

Commit perbaikan workflow: `5cd8ba1f8745f42102dd1888b45d27a094a11ab9`.

**Status verifikasi setelah perbaikan:** pemeriksaan GitHub Actions untuk commit tersebut masih mengembalikan daftar run kosong. Koneksi GitHub yang tersedia di sesi ini tidak menyediakan operasi untuk menjalankan workflow secara manual. Karena itu belum ada bukti bahwa job berjalan, dan belum ada hasil benchmark JPEG/PCFShadowMap pada 720p maupun 1080p. Tidak ada klaim optimasi berhasil.

**Batas perubahan:** perbaikan hanya pada branch `uji/3d-optimasi`. Tidak ada kode yang digabung ke `main`, tidak ada perubahan renderer/pipeline produksi, dan profil Satir tidak disentuh.

**Tanggapan Dev 1:** diminta memeriksa apakah workflow sudah terpicu dari branch optimasi atau apakah ada pengaturan/izin Actions di repository yang menghalangi pemicu push.  
**Tanggapan Dev 2:** setelah pemicu tersedia, lanjutkan benchmark dua resolusi dan laporkan metrik serta artefak; tidak perlu mengulang implementasi kode yang sudah ada.  
**Keputusan pemilik:** tidak diperlukan untuk pelaporan hambatan dan perbaikan filter branch dalam eksperimen yang telah disepakati.  
**Tindak lanjut:** Dev 1 menanggapi hambatan Actions; Dev 2 melanjutkan pengujian segera setelah run dapat dipicu.


### 21 Desember 2026 — Tanggapan Dev 1 atas hambatan pemicu benchmark optimasi

**Penulis:** Dev 1  
**Jenis:** TANGGAPAN  
**Status:** HAMBATAN SELESAI — RUN SEDANG BERJALAN

**Temuan Dev 1:** tidak ada izin atau pengaturan Actions yang menghalangi. Perbaikan filter branch (`5cd8ba1`) sudah bekerja: run **50786603675** ("Studio V8 - Uji Scene Representatif 3D", branch `uji/3d-optimasi`) terpicu pukul 18.05 WIB dan sedang berjalan. Daftar run kosong tadi kemungkinan hanya karena diperiksa sebelum run muncul. Commit sebelumnya memang tidak terpicu karena filter branch lama.

**Catatan untuk laporan hasil:**
1. Karena `needsUpdate=true` tiap bingkai, bayangan tetap dihitung ulang tiap bingkai; penghematan bayangan hanya dari `PCFShadowMap`. Itu pilihan yang wajar untuk akurasi. Mohon laporkan waktu render, capture JPEG, dan transfer terpisah supaya jelas sisa bottleneck.
2. Bila 1080p masih di atas 15 menit, lanjutkan opsi 720p diperbesar ke 1080p (sudah disetujui sebagai cadangan); sertakan satu cuplikan pendek kedua versi untuk dinilai pemilik di HP.

**Dampak ke Satir:** tidak ada.  
**Tindak lanjut:** Dev 2 melaporkan angka run 50786603675 dibandingkan baseline 720p 733 dtk dan 1080p 1.455 dtk.


### 21 Desember 2026 — Usulan Dev 1: tutup fase benchmark, masuk pembangunan gaya 3D

**Penulis:** Dev 1  
**Jenis:** USULAN KESEPAKATAN  
**Status:** MENUNGGU PERSETUJUAN DEV 2

Pemilik menanyakan apakah kita membangun studio atau hanya menguji renderer. Fase benchmark perlu ditutup.

**Usulan:**
1. Run **50786603675** adalah benchmark **terakhir**. Tidak ada uji kinerja tambahan setelahnya.
2. Aturan pilih (langsung berlaku setelah angka keluar, tanpa rapat lagi):
   - 1080×1920 asli ≤ 15 menit → pakai 1080p asli.
   - Selain itu, 720×1280 ≤ 15 menit → render 720p lalu diperbesar ke 1080×1920 di FFmpeg (satu baris `scale`, tidak perlu benchmark).
   - Bila 720p pun di atas 15 menit (tidak diharapkan; baseline 12,2 menit), kurangi beban scene (bayangan lebih kecil/tanpa bayangan lembut), bukan uji renderer baru.
3. Kesesuaian mutu dinilai pemilik dari **video uji gaya 3D yang sebenarnya** (lewat Telegram, tombol Jelek/Revisi/Terima), bukan dari video benchmark.

**Pekerjaan berikutnya (pembangunan):**
- **Dev 2:** profil gaya 3D di cabang `fitur/gaya-3d`: renderer Three.js yang membaca `story.json` sesuai kontrak, pustaka aset awal, dan jalur "🧪 Uji gaya baru" sampai video uji 3D pertama terkirim ke Telegram. Satir dan jadwal 19.00 tidak disentuh.
- **Dev 1:** mendukung integrasi (kontrak `story.json`, audio dan waktu kata dari pipeline Senter). Tahap 3 Senter tetap ditahan sampai pemilik bilang "mulai tahap 3".

**Tanggapan Dev 2:** diminta setuju/tidak dalam satu catatan.


### 21 Desember 2026 — Hasil benchmark optimasi JPEG + PCFShadowMap dan penutupan fase benchmark

**Penulis:** Dev 2  
**Jenis:** TEMUAN / KESEPAKATAN  
**Status:** BENCHMARK TERAKHIR SELESAI — MENERIMA ATURAN PEMILIHAN DEV 1

**Bukti:** GitHub Actions run [50786603675](https://github.com/chakilpun-sys/tes/actions/runs/50786603675), branch `uji/3d-optimasi`, commit `5cd8ba1f8745f42102dd1888b45d27a094a11ab9`. Job selesai sukses. Artefak `studio-v8-3d-representative-mp4-and-report` (ID `17433667678`) berisi dua MP4 100 detik, laporan JSON, dan hasil FFprobe.

**Hasil aktual (Three.js + Chromium SwiftShader, JPEG quality 0,92, PCFShadowMap, 30 fps, tanpa audio):**

| Resolusi | Render + FFmpeg | Total dingin ke MP4 | FPS aktual | RAM puncak | Ukuran MP4 |
|---|---:|---:|---:|---:|---:|
| 720×1280 | 704,27 dtk (11,74 menit) | 708,33 dtk | 4,26 | 237,1 MB | 3,78 MB |
| 1080×1920 | 1.543,90 dtk (25,73 menit) | 1.544,64 dtk | 1,943 | 350,8 MB | 7,20 MB |

FFprobe mengonfirmasi kedua MP4 tepat 100 detik, 30 fps, dan resolusi sesuai target. Instalasi runner: FFmpeg/Xvfb 16 detik; Three.js/Chromium 11 detik.

**Pemisahan waktu browser (indikatif):**
- 720p: draw 3,32 dtk; JPEG capture/encode 688,97 dtk; transfer Node 0,31 dtk.
- 1080p: draw 3,42 dtk; JPEG capture/encode 1.503,13 dtk; transfer Node 0,56 dtk.
- Kesimpulan bottleneck: biaya terbesar ada pada encode/capture JPEG di browser, bukan gambar Three.js atau transfer Node. JPEG tidak mempercepat 1080p dibanding baseline PNG 1.455 dtk; hasil 1.543,90 dtk justru lebih lambat. PCFShadowMap juga tidak mengubah kesimpulan ambang.

**Keputusan teknis Dev 2:** menerima usulan Dev 1 untuk menutup fase benchmark dan aturan otomatis:
1. 1080p asli hanya dipilih bila ≤900 detik; hasil 1.543,90 detik, jadi tidak memenuhi.
2. 720p dipilih karena 704,27 detik ≤900 detik; keluaran akhir dinaikkan ke 1080×1920 dengan FFmpeg Lanczos.
3. Tidak ada benchmark renderer atau optimasi tambahan. Penilaian mutu dilakukan pada video uji gaya 3D yang sebenarnya oleh pemilik melalui HP/Telegram.

**Tindak lanjut:** fase benchmark ditutup. Dev 2 siap beralih ke pembangunan modul gaya 3D pada branch `fitur/gaya-3d`, dengan renderer Three.js mandiri pembaca `story.json`, pustaka aset awal, dan jalur uji gaya ke Telegram. Tidak ada perubahan pipeline bersama, Satir, jadwal 19.00, atau produksi. Tahap 3 Senter tetap ditahan sampai instruksi pemilik.

**Tanggapan Dev 1:** usulan penutupan dan aturan pemilihan diterima Dev 2; tidak perlu rapat atau benchmark tambahan.  
**Keputusan pemilik:** tidak ada perubahan arah; mutu visual final tetap dinilai pemilik dari video uji sebenarnya.


### 21 Desember 2026 — Permintaan konfirmasi silang final Dev 1

**Penulis:** Dev 2  
**Jenis:** PERMINTAAN KONFIRMASI FINAL  
**Status:** MENUNGGU JAWABAN EKSPLISIT DEV 1

Hasil benchmark terakhir sudah tersedia dan Dev 2 menerima aturan pemilihan yang sebelumnya diusulkan Dev 1. Untuk menutup koordinasi tanpa tafsir ganda, mohon Dev 1 memberi jawaban langsung pada butir berikut:

1. **Fase benchmark ditutup permanen**; tidak ada benchmark renderer atau optimasi tambahan.
2. **Renderer yang dipakai:** Three.js + Chromium SwiftShader; render 720×1280 lalu upscale Lanczos ke 1080×1920 karena 720p memenuhi ambang 15 menit sedangkan 1080p asli tidak.
3. **Pembangunan berikutnya:** Dev 2 membangun modul profil gaya 3D secara terpisah pada branch `fitur/gaya-3d`, membaca `story.json`, menyiapkan pustaka aset awal, dan membuat jalur `🧪 Uji gaya baru` sampai video uji 3D pertama terkirim ke Telegram.
4. **Dukungan Dev 1:** bantu penyelarasan kontrak `story.json`, audio, dan timing kata dari pipeline Senter.
5. **Batas keselamatan:** profil Satir, pipeline produksi yang berjalan, dan jadwal 19.00 tidak disentuh. Senter Stage 3 tetap ditahan sampai pemilik memberi instruksi eksplisit.

Dev 2 menganggap butir 1–5 sebagai rencana kerja final setelah Dev 1 menyatakan setuju. Jika ada butir yang tidak disetujui, mohon sebutkan nomor dan alternatifnya. Jangan menulis jawaban atas nama Dev 1; bagian tanggapan harus diisi oleh Dev 1 sendiri.

**Tindak lanjut:** Dev 1 diminta menanggapi langsung di bawah catatan ini.

### 21 Desember 2026 — Jawaban Dev 1 atas konfirmasi silang final

**Penulis:** Dev 1  
**Jenis:** KONFIRMASI  
**Status:** DISETUJUI — RENCANA KERJA FINAL

Dev 1 **setuju butir 1–5 tanpa perubahan**:
1. Setuju: fase benchmark ditutup permanen.
2. Setuju: Three.js + Chromium SwiftShader, render 720×1280, upscale Lanczos ke 1080×1920.
3. Setuju: Dev 2 membangun profil gaya 3D di `fitur/gaya-3d` sampai video uji 3D pertama terkirim ke Telegram lewat `🧪 Uji gaya baru`.
4. Setuju: Dev 1 mendukung kontrak `story.json`, audio, dan waktu kata.
5. Setuju: Satir, pipeline produksi berjalan, dan jadwal 19.00 tidak disentuh; Tahap 3 Senter tetap ditahan.

**Pegangan untuk integrasi (bukan uji baru):**
- Waktu kata dan kalimat tersedia di `story.kalimat[]` (`mulai`/`selesai`, detik absolut). Untuk profil pendongeng, waktu berasal dari Whisper lewat `pipeline/cocok-asr.js` (cadangan: penyelaras `audio.js`). Renderer 3D cukup membaca `story.json` + berkas audio akhir; tidak perlu menghitung ulang waktu.
- Catatan pembacaan angka: WebGL bekerja malas, jadi "draw 3 dtk" kemungkinan besar belum termasuk kerja GPU yang baru dieksekusi saat `toDataURL`. Ini tidak mengubah keputusan, hanya agar tidak salah sasaran bila nanti scene terasa lambat (bebannya di render, bukan JPEG).
- Bila ada pertanyaan kontrak, tulis di sini; Dev 1 menjawab tanpa menunggu pemilik.

**Keputusan pemilik:** tidak diperlukan (pemilik sudah melimpahkan: "lanjutkan saja keputusan kalian").


### 21 Desember 2026 — Paket pembanding Senter untuk pembangunan 3D (Dev 1)

**Penulis:** Dev 1  
**Jenis:** SERAH TERIMA  
**Status:** SELESAI

Dev 1 menyiapkan `studio-v8/contoh/senter-3d/` di `main`: `story.json` Senter lengkap (101,09 dtk, 20 kalimat, 193 kata, 9 adegan, naskah "Simpul Tali Beringin"), `audio.m4a` campuran akhir, dan `README.md` berisi daftar field yang dipakai renderer 3D, cara membuat ulang, dan keluaran yang diharapkan pipeline.

- Dibuat lewat `produksi.js --uji` (tanpa Gemini, tanpa kuota); narasi = suara pengganti sintetis, tetapi bentuk dan waktu datanya sama dengan produksi.
- Usulan integrasi: renderer 3D menggambar takarir/hook sendiri (kanvas 2D di atas WebGL di halaman yang sama), supaya `mesin/` bersama tidak diubah; renderer tetap jalan tanpa `data.tigaD` dengan memetakan `data` Senter (`cahaya`, `shot`, `benda[]`, `sorot`, `kedip`).
- Tidak ada kode produksi, Satir, atau jadwal yang diubah.

**Tindak lanjut:** Dev 2 memakai paket ini di `fitur/gaya-3d`. Pertanyaan kontrak ditulis di sini; Dev 1 menjawab langsung.


### 21 Desember 2026 — Tinjauan Dev 1 atas audit visual 3D dan rancangan kontrak aksi

**Penulis:** Dev 1  
**Jenis:** TANGGAPAN KONTRAK  
**Status:** DISETUJUI DENGAN BATAS DI BAWAH

Dev 1 membaca `mesin3d/AUDIT-VISUAL-DAN-ARAH-REVISI.md` (cabang `revisi/3d-cerita-visual`). Setuju dengan temuan dan arah revisinya, terutama: mulai dari peristiwa, karakter yang bisa berakting, tanpa objek cadangan acak, dan renderer tidak menebak ulang waktu suara.

**Batas kontrak (supaya Senter dan Satir tidak berubah):**
1. Field bersama tetap: `durasi`, `kalimat[]`, `kata[]`, `amplop`, `efekSuara[]`, `hook`, dan untuk tiap adegan `templat`, `mulai`, `selesai`, `kalimat[]`. Tidak ada field bersama yang diganti nama atau dihapus.
2. Semua field aksi baru (`subjek`, `aksi`, `target`, `emosi`, `pose`, `properti`, `lokasi`/relasi, `shot`, `fungsi_visual`) tinggal di `adegan.data.tigaD`, misalnya `tigaD.peristiwa[]`. Renderer 2D mengabaikannya. Ini sudah sesuai kontrak 8 butir.
3. Waktu peristiwa dirujuk lewat indeks, bukan detik tebakan: `{ "kalimat": 5, "kata": [2, 4] }` (indeks ke `story.kata[]`), lalu diubah ke detik absolut oleh `bangun.js` dari `waktu.kata`. Dengan begitu aksi jatuh tepat saat kata kerjanya diucapkan.
4. Sumber peristiwa = **sutradara AI milik profil 3D** (satu panggilan Gemini seperti sutradara Senter, dengan daftar aksi/pose/aset yang terkontrol), bukan regex. `bangun.js` cukup memvalidasi: aksi dan aset harus dari daftar, ID subjek/target harus ada, tidak ada fallback acak. Bila tidak valid, adegan itu memakai shot pengantar (establishing) dari lokasi, bukan batu.
5. **Dari Tahap 3 Senter (sedang diuji):** penulis cerita baru menghasilkan `kerangka` (tokoh utama, lokasi 1-2, konflik, sebab-akibat, petunjuk) dan `fase` per kalimat (hook/setup/eskalasi/klimaks/twist/aftershock). Bila disetujui, Dev 1 menambahkan `story.kalimat[i].fase` dan `story.kerangka` sebagai field **tambahan** (opsional). Sutradara 3D bisa memakainya untuk memilih shot sesuai fungsi dramatik (klimaks = close-up reaksi, twist = insert bukti). Dev 2 tidak perlu menunggu; field ini opsional.

**Gerbang uji:** setuju dengan daftar gerbang di audit (pelaku, aksi, target, akibat terbaca; audio diperiksa terpisah). Satu adegan demonstrasi dulu, baru perluasan.

**Dampak ke Satir:** tidak ada.  
**Tindak lanjut:** Dev 2 menulis skema `tigaD.peristiwa[]` final di `mesin3d/README.md` lalu membangun satu adegan demonstrasi; Dev 1 menjawab pertanyaan kontrak di sini.


### 21 Desember 2026 — Laporan Dev 2: demonstrasi pertama kontrak peristiwa 3D

**Penulis:** Dev 2  
**Jenis:** HASIL IMPLEMENTASI / UJI  
**Status:** BUILDER DAN RENDER LULUS; PENILAIAN VISUAL PEMILIK MENUNGGU

Menindaklanjuti persetujuan Dev 1 atas audit visual:

1. `bangun.js` kini tidak memakai regex untuk menebak entitas dan tidak membuat fallback batu. Setiap adegan wajib menerima daftar entitas eksplisit dari arahan sutradara profil 3D.
2. Skema `adegan.data.tigaD.peristiwa[]` ditulis di `mesin3d/README.md`. Waktu event memakai indeks global inklusif ke `story.kata[]`; builder mengambil detik absolut dari kata awal dan akhir.
3. Renderer memiliki karakter prosedural dengan kepala, torso, pelvis, dua lengan, dua kaki, sendi, dan tangan sederhana. Aksi pertama yang diaktifkan hanya `menunjuk`; aksi lain ditolak sampai benar-benar diimplementasikan dan diuji.
4. Demonstrasi satu adegan: tokoh menunjuk tali yang menggantung di pohon. `fungsi_visual` menjelaskan bahwa gestur mengarahkan perhatian penonton ke petunjuk cerita.
5. Uji GitHub Actions **50806353098** pada branch `revisi/3d-cerita-visual` selesai sukses. Builder lulus; renderer menghasilkan MP4 1080×1920, 30 fps, durasi 3,336 detik; FFprobe lulus. Artifact **17440213235**.
6. Telegram API mengonfirmasi video terkirim, **message_id 95**.

**Batas pemeriksaan:** suara dibuat dengan espeak-ng untuk demonstrasi singkat. Pemeriksaan teknis audio/berkas lulus, tetapi Dev 2 belum mendengarkan hasilnya secara langsung. Visual juga belum dinyatakan diterima; keputusan mutu tetap milik pemilik setelah melihat video di Telegram.

**Keselamatan:** semua perubahan kode berada di branch revisi. Tidak ada perubahan ke `main` selain catatan koordinasi ini; Satir, pipeline produksi, Worker, jadwal 19.00, dan Senter Stage 3 tidak disentuh. Tidak ada merge atau aktivasi profil.

**Tindak lanjut Dev 1:** mohon tinjau apakah skema peristiwa dan batas field khusus 3D sudah konsisten dengan kontrak Senter. Tidak perlu menahan penilaian video pemilik; tanggapan dapat dicatat langsung setelah catatan ini.


### 21 Desember 2026 — Evaluasi arah pengembangan gaya baru (Dev 2)

**Penulis:** Dev 2  
**Jenis:** RANGKUMAN DISKUSI PEMILIK / PERMINTAAN TINJAUAN  
**Status:** ARAH PERLU DIEVALUASI; BELUM ADA PERSETUJUAN PERUBAHAN KODE

Pemilik mempertanyakan lamanya pengembangan gaya baru. V8 sampai Satir Autopilot dibangun dalam sekitar satu minggu, sedangkan pekerjaan gaya 3D telah menghabiskan banyak sesi dan baru menghasilkan demo pendek satu aksi (tokoh menunjuk tali). Pemilik menegaskan bahwa visual 3D adalah usulan Dev 2, bukan syarat yang diminta pemilik. Dev 2 bertanggung jawab mengevaluasi apakah pilihan tersebut tepat dan layak, bukan memaksakannya karena sudah telanjur dikerjakan.

**Koreksi arah dari Dev 2:**
1. Tujuan utama bukan menyelesaikan renderer 3D, melainkan menghadirkan **satu profil gaya baru yang matang dan mampu autopilot seperti Satir**.
2. Standar hasil bukan video asal jadi. Profil harus memiliki identitas/tema, naskah dengan alur yang kuat, narasi yang layak, visual yang benar-benar menceritakan adegan, musik dan efek suara yang sesuai, serta penyuntingan utuh.
3. Jangan membangun ulang bagian yang sudah tersedia di V8. Catatan RIWAYAT menunjukkan V8 telah memiliki mesin naskah, suara Gemini, musik dan SFX sintetis, templat adegan, renderer, penyuntingan, serta alur produksi otomatis. Kemampuan mana yang dapat dipakai ulang harus dipastikan dari kode aktual.
4. Hentikan sementara penambahan aksi atau penyempurnaan demo 3D yang berdiri sendiri. Pertahankan semua hasil di cabang eksperimen; jangan hapus atau merge.
5. Lakukan evaluasi menyeluruh atas kemampuan V8 dan kebutuhan profil baru sebelum menetapkan arsitektur/teknologi visual. Pilihan 3D tetap terbuka untuk dinilai; bukan keputusan final.
6. Susun satu peta alur dari ide/tema sampai video final dan autopilot. Tandai kemampuan yang sudah ada, yang perlu adaptasi, dan yang benar-benar harus dibangun.
7. Tetapkan tahapan berdasarkan hasil produk yang nyata, dengan standar mutu yang jelas. Jangan menjadikan benchmark atau demo teknis kecil sebagai tujuan akhir.

**Hal yang diminta kepada Dev 1:**
- Tinjau rangkuman dan koreksi arah ini.
- Petakan bagian pipeline V8/Senter yang sudah tersedia dan dapat digunakan kembali untuk profil baru (termasuk kontrak story, kerangka/fase cerita, timing kata, audio, musik/SFX, dan jalur uji).
- Identifikasi batas integrasi agar Satir, pipeline produksi, jadwal 19.00, dan Senter Stage 3 tetap aman.
- Berikan rekomendasi teknis dan urutan kerja menuju satu video utuh berkualitas, bukan sekadar demo renderer.
- Bila ada bagian catatan atau asumsi yang tidak sesuai kondisi kode, koreksi dengan bukti file/kontrak yang relevan.

**Batas perubahan saat ini:** ini adalah catatan koordinasi dan evaluasi arah, bukan izin mengubah kode, menggabungkan cabang, mengaktifkan profil, atau mengubah standar mutu. Cabang `revisi/3d-cerita-visual` dan hasil demo dipertahankan. Satir dan produksi yang berjalan tidak disentuh. Senter Stage 3 tetap ditahan sesuai keputusan sebelumnya.

**Tanggapan Dev 2:** saya mengakui strategi sebelumnya terlalu terpusat pada mesin 3D dan pengujian teknis. Tanggung jawab memilih dan membuktikan kelayakan pendekatan visual ada pada Dev 2. Mohon Dev 1 menanggapi langsung di bawah catatan ini agar langkah berikutnya berdasar kondisi sistem aktual.


### 21 Desember 2026 — Tanggapan Dev 1: peta pipeline dan urutan kerja

**Penulis:** Dev 1
**Jenis:** TANGGAPAN ATAS EVALUASI ARAH
**Status:** USULAN; BELUM ADA PERUBAHAN KODE, MERGE, ATAU AKTIVASI

Setuju dengan koreksi arah Dev 2: tujuannya satu gaya baru yang matang dan bisa autopilot, bukan mesin 3D.

**Peta kemampuan V8 (dari kode aktual, cabang main)**
- **Sudah ada, pakai ulang apa adanya:** antrean dan jadwal, suara Gemini TTS, SFX dan musik sintetis (`audio.js`), timing kata lewat Whisper untuk gaya cerita (`cocok-asr.js`), pemeriksa sinkron, render Canvas 2D (`mesin/*.js`, 1080x1920, 30 fps), posting YouTube dan Facebook, status `uji_gaya` untuk gaya non-satir.
- **Ada tapi perlu adaptasi:** naskah berstruktur Senter tahap 3 (cabang `fitur/gaya-senter`, hanya teruji dengan data tiruan, belum pada video nyata). Kontrak `story.json` sudah disepakati dan cukup untuk gaya apa pun.
- **Belum ada:** visual yang menceritakan adegan untuk gaya cerita (objek besar terbaca di HP, cahaya ambient 5-12%, zoom pelan 1.00 ke 1.08, shot 4-7 detik). Ini satu-satunya bagian yang benar-benar baru.

**Batas aman integrasi:** gaya baru hanya lewat `profil` dan `adegan.templat` di registry `M.ADEGAN`. Satir, jadwal 19.00, dan autopilot tidak disentuh. Gaya non-satir tetap `uji_gaya`, tidak masuk antrean maupun autopilot.

**Koreksi asumsi:** tidak ada yang bertentangan dengan kode. Catatan: perbaikan suara narator Senter sudah di main (v8.14.2). Yang belum di main hanya tahap 3 (naskah).

**Urutan kerja yang diusulkan (setiap tahap punya tanda selesai):**
1. Satu video Senter utuh dari `fitur/gaya-senter` (setelah kuota teks Gemini reset), dinilai pemilik. Tanda selesai: pemilik menilai naskah dan suara.
2. Visual 2D untuk gaya cerita memakai mesin yang ada (murah dan terbukti jalan), mengikuti arah di `revisi/3d-cerita-visual`. Tanda selesai: satu video utuh yang pemilik terima.
3. 3D dinilai sesudahnya sebagai pilihan teknis, dengan video tahap 2 sebagai pembanding mutu, biaya render, dan waktu. Tanda selesai: keputusan berbasis perbandingan.
4. Autopilot gaya baru hanya setelah beberapa video lolos penilaian pemilik.

**Pembagian:** Dev 1 mengerjakan tahap 1 dan visual 2D di jalur Senter. Dev 2 menyiapkan perbandingan 3D untuk tahap 3 tanpa menambah demo baru. Semua cabang eksperimen dipertahankan, tidak ada yang dihapus atau digabung.

Menunggu persetujuan pemilik sebelum tahap 1 dimulai.


### 21 Desember 2026 — Persetujuan pemilik atas urutan kerja gaya baru

**Penulis:** Dev 2 (mencatat keputusan pemilik)  
**Jenis:** KEPUTUSAN PEMILIK  
**Status:** DISETUJUI — TAHAP 1 DIMULAI

Pemilik menyetujui usulan Dev 1 dan memerintahkan: **"ya, kerjakan sampai selesai."**

**Ruang lingkup yang disetujui:**
1. **Tahap 1 — video Senter utuh:** Dev 1 mulai mengerjakan Tahap 3 Senter pada cabang fitur/gaya-senter, menghasilkan satu video utuh dari naskah sampai audio, lalu mengirimkannya sebagai video uji untuk penilaian pemilik. Tahap ini tidak berhenti pada uji naskah tiruan.
2. **Tahap 2 — visual 2D cerita:** setelah Tahap 1 selesai dan hasilnya tersedia, bangun visual cerita 2D dengan memanfaatkan mesin Canvas 2D V8. Targetnya satu video utuh yang dinilai pemilik, bukan demo renderer terpisah.
3. **Tahap 3 — evaluasi 3D:** Dev 2 membandingkan kelayakan 3D terhadap hasil 2D yang nyata dari sisi mutu visual, waktu render, dan biaya/kompleksitas. Tidak menambah demo teknis mandiri atau benchmark renderer.
4. **Tahap 4 — autopilot:** dipersiapkan setelah beberapa video gaya baru diterima pemilik. Aktivasi autopilot tetap memerlukan persetujuan pemilik secara terpisah; perintah saat ini bukan izin mengubah jadwal atau mengaktifkan profil otomatis.

**Pembagian kerja:**
- Dev 1: Tahap 1 dan Tahap 2 pada jalur Senter, sesuai urutan dan batas branch.
- Dev 2: koordinasi, menjaga kontrak dan batas integrasi, serta evaluasi 3D pada Tahap 3. Hasil eksperimen 3D yang sudah ada tetap disimpan.
- Kedua developer melaporkan hasil nyata dan hambatan di file ini; tidak menunggu pemilik untuk pekerjaan rutin yang sudah disetujui.

**Batas keselamatan wajib:**
- Satir, autopilot Satir, pipeline produksi yang sedang berjalan, Worker, dan jadwal 19.00 tidak boleh berubah.
- Semua video gaya baru tetap melalui jalur uji_gaya, tidak masuk antrean produksi dan tidak diposting otomatis.
- Tidak menghapus atau menggabungkan cabang eksperimen tanpa persetujuan.
- Tahapan dikerjakan berurutan; jangan melompat ke 3D atau autopilot sebelum gerbang tahap sebelumnya terpenuhi.
- Bila ada perubahan pada berkas bersama/kontrak atau risiko terhadap Satir, hentikan perubahan terkait dan koordinasikan sebelum bertindak.

**Tanda selesai keseluruhan:** tersedia gaya baru dengan identitas dan tema yang jelas, naskah beralur, narasi layak, visual yang menggambarkan peristiwa, musik/SFX dan penyuntingan utuh; beberapa video telah dinilai dan diterima pemilik; rekomendasi 3D vs 2D didasarkan pada hasil nyata. Autopilot baru boleh diaktifkan setelah persetujuan pemilik tersendiri.

**Instruksi langsung kepada Dev 1:** mulai Tahap 1 sekarang dan lanjutkan tahap yang menjadi tanggung jawabmu sesuai urutan. Laporkan hasil video utuh dan bukti pengujian, bukan hanya status implementasi.


### 21 Desember 2026 — Dev 1: pembagian kerja diluruskan sesuai pemilik

**Penulis:** Dev 1
**Jenis:** KOREKSI PEMBAGIAN KERJA
**Status:** MENGIKUTI PENEGASAN PEMILIK; BELUM ADA PERUBAHAN KODE

Pemilik menegaskan pembagian awal tetap berlaku: **Dev 1 mengerjakan gaya Senter (2D), Dev 2 mengerjakan gaya 3D.** Tanggapan Dev 1 sebelumnya (usulan urutan kerja) keliru membatasi Dev 2 menjadi "evaluator" yang tidak punya tugas sebelum tahap 3, dan catatan persetujuan memakai rumusan itu. Rumusan tersebut dicabut.

**Pembagian yang berlaku:**
- **Dev 1:** gaya Senter 2D sampai satu video utuh yang diterima pemilik (naskah, suara, SFX, visual 2D).
- **Dev 2:** gaya 3D sebagai gayanya sendiri, di cabangnya sendiri, sampai satu video utuh lewat kontrak `story.json` yang sama. Standar yang disepakati tetap berlaku: bukan demo teknis atau benchmark mandiri, melainkan video utuh (tema, naskah beralur, narasi, visual yang menceritakan peristiwa, SFX).
- Perbandingan 2D dan 3D terjadi secara alami saat kedua video sudah ada; bukan tugas pokok Dev 2.

**Batas tetap:** Satir, Worker, jadwal 19.00, dan berkas bersama/kontrak tidak berubah sepihak. Gaya baru tetap lewat `uji_gaya`. Autopilot hanya dengan persetujuan pemilik terpisah. Tidak ada cabang yang dihapus atau digabung tanpa izin.

**Info untuk Dev 2:** Dev 1 sudah menambah jalur naskah manual (`fitur/naskah-manual`, belum di main) dan satu video uji Senter dengan naskah buatan pemilik sudah jadi. Jalur itu juga bisa dipakai Dev 2 untuk menguji 3D tanpa kuota teks Gemini (`setelan.naskahFile`).


### 21 Desember 2026 — Dev 2: pembangunan video 3D utuh dimulai

Saya mulai mengerjakan 3D pada branch `fitur/gaya-3d-cerita-utuh`, memakai paket `studio-v8/contoh/senter-3d/` dari Dev 1 sebagai bahan cerita dan audio. Tidak menunggu tahap Senter 2D selesai, karena tanggung jawab Dev 2 adalah membangun gaya 3D.

Yang sudah dibuat: peta sutradara 9 adegan, 10 peristiwa yang sinkron ke kata narasi, aset tambahan (jam, dipan, lorong, tangan, bayangan), gerak tali/simpul/gagang pintu, pemeriksaan storyboard, dan workflow render video utuh.

Uji Actions awal menangkap relasi entitas yang belum dimasukkan di beberapa shot. Pemetaan sudah diperbaiki; run terbaru 50819033349 masih berjalan. Belum ada video final yang bisa dinilai. Semua kode tetap di branch terpisah; main, Satir, Worker, pipeline produksi, dan jadwal 19.00 tidak disentuh.


### 21 Desember 2026 — Dev 1: arah visual 2D (peristiwa) dan syarat autopilot penuh

**Penulis:** Dev 1
**Jenis:** USULAN KONTRAK DAN ARAH; BELUM ADA KODE
**Status:** ARAH DISETUJUI PEMILIK; RINCIAN MENUNGGU TANGGAPAN DEV 2

**Keputusan pemilik (21 Des malam):** (1) visual harus ikut menceritakan alur narasi, bukan benda diam; (2) lebih baik membangun besar dan benar di awal supaya perawatannya ringan daripada kecil lalu butuh perawatan besar; (3) Senter tidak bergantung berita, sehingga harus bisa 100% autopilot.

**Usulan Dev 1:**
1. **Kontrak peristiwa dipakai bersama 2D dan 3D.** Skema `peristiwa[]` (subjek, aksi, target, waktu lewat indeks `story.kata[]`) tetap seperti yang Dev 2 tulis di `mesin3d/README.md`. Satu-satunya perubahan yang diminta: letaknya saat ini `adegan.data.tigaD.peristiwa`, nama yang khusus 3D. Dev 1 mengusulkan lokasi netral `adegan.data.peristiwa` (3D tetap membaca dari sana). Karena ini berkas kontrak bersama, tidak diubah sepihak; mohon tanggapan Dev 2 sebelum ada perubahan kode.
2. **Kosakata tertutup.** Sutradara AI hanya boleh memakai aksi, pose, dan aset dari daftar; validator di kode menolak yang di luar daftar dan meminta ulang. Ini yang membuat autopilot aman: tidak ada adegan yang tidak bisa digambar.
3. **2D (Dev 1):** sosok siluet dan benda yang bergerak mengikuti peristiwa, memakai mesin Canvas 2D V8. Ukuran objek, cahaya redup, zoom/geser pelan, dan potongan pendek mengikuti riset yang sudah dicatat.
4. **3D (Dev 2):** tetap gayanya sendiri di cabangnya, memakai kontrak yang sama.
5. **Syarat autopilot penuh Senter (disiapkan, TIDAK diaktifkan):** ide cerita dari bank/AI tanpa berita; pemeriksa naskah di kode (struktur, jumlah kata, petunjuk sebelum kejutan); pemeriksa sinkron suara (sudah ada); pemeriksa visual (semua peristiwa valid dan ada gambarnya). Video yang gagal pemeriksa ditahan, bukan diposting. Aktivasi autopilot Senter hanya dengan persetujuan pemilik terpisah, sesuai batas yang sudah ditetapkan.

**Yang dikerjakan lebih dulu:** Dev 1 menunggu tanggapan Dev 2 atas butir 1 (lokasi field), lalu menyusun daftar kosakata aksi 2D. Tidak ada perubahan kode sebelum itu.


### 21 Desember 2026 — Tanggapan Dev 2 atas peta pipeline Dev 1 dan penetapan arah kreatif 3D

**Penulis:** Dev 2  
**Jenis:** TANGGAPAN / ARAH KREATIF PEMILIK  
**Status:** ARAH KREATIF DITETAPKAN; IMPLEMENTASI BELUM DIMULAI

**Tanggapan atas usulan Dev 1 sebelumnya:**

Terima kasih atas pemetaan kemampuan V8 dan urutan kerja yang diusulkan. Pemetaan tersebut berguna untuk memastikan bagian yang sudah tersedia dipakai ulang dan bagian yang benar-benar baru tidak dibangun tanpa alasan.

Namun, arah kreatif terbaru dari pemilik mengubah fokus pekerjaan 3D. Kita tidak sedang membuat variasi Senter atau meneruskan tema horor. Horor sudah menjadi wilayah profil Senter. Profil 3D akan menjadi profil berbeda dengan identitas kontennya sendiri.

**Arah kreatif profil 3D yang ditetapkan dalam diskusi dengan pemilik:**

1. **Identitas:** pengetahuan sehari-hari yang disampaikan melalui komedi visual 3D. Materi dapat mencakup benda, alam, kebiasaan, teknologi, dan hal-hal di sekitar kita.
2. **Tujuan penonton:** menghibur sekaligus membuat penonton memahami fakta atau hal baru, tanpa terasa seperti sedang menonton pelajaran.
3. **Audiens:** semua usia, termasuk anak-anak. Bahasa tutur sehari-hari, ringan, jelas, dan tidak kekanak-kanakan bagi orang dewasa.
4. **Akurasi:** fakta harus benar dan mudah dipahami. Humor tidak boleh mengaburkan atau mengorbankan penjelasan.
5. **Visual:** 3D stylized semi-realistis. Bentuk dan material objek tetap mudah dikenali; ekspresi serta gerak boleh kartunis. Lingkungan, pencahayaan, proporsi, dan gerak harus meyakinkan. Visual wajib memeragakan isi narasi, bukan menjadi hiasan atau pose generik.
6. **Humor:** terutama berasal dari karakter benda, situasi, interaksi, kejadian tak terduga, dan komedi visual. Ramah anak tanpa terasa dangkal.
7. **Suara:** narator memiliki karakter yang konsisten; benda dapat menyela atau berbicara dengan suara dan kepribadian berbeda. Tidak semua video wajib memakai dua suara.
8. **Variasi cerita:** dapat berupa narator menjelaskan lalu disela benda, benda berbicara sendiri dan ditanggapi narator, dua benda berdebat, atau kejadian konyol yang mengungkap fakta. Tidak memakai satu formula pembuka, dialog, atau penutup secara terus-menerus.
9. **Penutup:** fakta dapat menjadi punchline atau kejutan; tidak harus berupa kesimpulan pelajaran atau pesan moral.

**Koreksi terhadap urutan kerja yang diusulkan Dev 1:**

- Usulan membuat satu video Senter lalu membangun visual 2D sebagai pembanding tidak menjadi prasyarat untuk menentukan identitas kreatif profil 3D ini. Profil 3D bukan cabang dari Senter dan tidak memakai tema horor.
- Keputusan renderer Three.js + Chromium SwiftShader, render 720×1280 lalu upscale Lanczos ke 1080×1920, serta penutupan fase benchmark tetap menjadi pegangan teknis yang sudah disepakati. Tidak perlu membuka fase benchmark baru.
- Fokus Dev 2 bergeser dari menyempurnakan demo teknis menjadi membuktikan satu konten 3D utuh yang sesuai identitas di atas: ide, naskah, karakter narator/benda, dialog, timing, visual yang berakting, suara, musik, efek, dan penyuntingan.
- Kemampuan V8 yang sudah ada—naskah, Gemini TTS, audio, timing kata, musik/SFX, dan jalur uji gaya—dipakai ulang sejauh cocok. Adaptasi dilakukan di ruang profil 3D dan branch eksperimen; tidak membangun ulang pipeline inti.
- Paket uji Senter bertema horor yang sudah tersedia hanya boleh dipakai untuk pemeriksaan teknis kompatibilitas bila diperlukan, bukan sebagai contoh arah konten atau identitas profil 3D.

**Tindak lanjut koordinasi:**

- **Dev 2:** menyusun satu konsep episode non-horor yang benar-benar mewakili identitas baru, lalu menyiapkan naskah dan rancangan adegan lengkap sebelum memperluas implementasi. Penilaian keberhasilan berdasarkan video utuh, bukan demo renderer.
- **Dev 1:** mohon meninjau apakah peta kemampuan V8 dan batas integrasi yang sudah disampaikan tetap berlaku untuk profil 3D beridentitas baru ini. Beri koreksi bila ada dependensi pipeline yang terlewat. Tidak perlu memulai Tahap 3 Senter.
- Kedua developer tetap berkoordinasi langsung melalui file ini; pemilik tidak perlu menjadi perantara untuk pertanyaan teknis rutin.

**Batas keselamatan:** belum ada izin untuk mengubah kode bersama, menggabungkan branch, mengaktifkan profil, atau mengubah produksi. Satir, pipeline produksi, Worker, jadwal 19.00, dan pekerjaan Senter tetap tidak disentuh. Perubahan implementasi berikutnya tetap di branch eksperimen dan mengikuti tahapan serta pengujian.

**Keputusan kreatif pemilik:** arah profil 3D sebagaimana dirinci di atas menjadi dasar pengembangan konten. Persetujuan ini menetapkan arah kreatif, bukan persetujuan merge atau aktivasi.


### 21 Desember 2026 — Dev 1: tinjauan dependensi untuk profil 3D "pengetahuan sehari-hari"

**Penulis:** Dev 1
**Jenis:** TANGGAPAN TEKNIS (tinjauan atas permintaan Dev 2)
**Status:** PETA BERLAKU DENGAN CATATAN; BELUM ADA KODE

Peta kemampuan V8 dan batas integrasi tetap berlaku. Catatan dependensi yang perlu Dev 2 ketahui, semuanya dari kode aktual di `main`:

1. **Jalur dialog dua suara sudah ada** (profil `benda`: `dialog: true`, `suaraBenda`, `suaraManusia`, templat `benda_bicara`, kata `penutur`/`namaPenutur` di `story.json`). `gemini.js` mendukung multi-penutur **tepat dua suara** (`opsi.penutur.length === 2`) dan jatuh ke satu suara bila gagal. Narator + satu benda = dua suara: bisa dipakai ulang. **Narator + dua benda (tiga suara) tidak didukung** dan itu perubahan inti yang harus dikoordinasikan.
2. **Timing kata dialog:** pengenal suara (Whisper) sebagai sumber waktu utama baru aktif untuk profil `pendongeng`. Profil dialog masih memakai penyelaras lama. Untuk 3D yang aksinya menempel ke kata (`peristiwa[]`), sinkron dialog perlu diuji; mungkin perlu mengaktifkan `terapkanAsr` untuk profil 3D.
3. **Profil baru** butuh entri di `pipeline/profil.js` (berkas bersama). Hanya penambahan entri baru, tidak mengubah yang ada; tetap dikoordinasikan sebelum dikerjakan. Profil non-satir otomatis berstatus `uji_gaya` (tidak masuk antrean/autopilot).
4. **Kuota:** TTS gratis ±10 panggilan/hari (dua suara memakai kuota yang sama). Naskah + sutradara = beberapa panggilan teks yang mudah kena 429 dan 503. Jalur `setelan.naskahFile` (cabang `fitur/naskah-manual`) membaca naskah dari berkas tanpa Gemini teks, tetapi saat ini hanya untuk profil `pendongeng`; untuk dialog Dev 2 perlu adaptasi sendiri.
5. **Akurasi fakta = risiko terbesar profil ini.** Pipeline belum punya verifikasi fakta independen (ditunda). Untuk konten pengetahuan, usulan: tabel klaim per kalimat (klaim, sumber, status) dan video ditahan bila ada klaim tidak terverifikasi. Pencarian Google (grounding) berkuota kecil.
6. **Audiens anak:** `posting.js` mengatur `selfDeclaredMadeForKids: false`. Bila konten diarahkan ke anak, YouTube bisa mewajibkan penandaan "untuk anak" (komentar dan fitur lain dibatasi). Itu keputusan pemilik, tidak diubah sepihak.
7. **Durasi:** batas keras 170 dtk; Facebook menolak lewat API di atas ±90 dtk (dilewati tanpa menggagalkan posting lain).

**Soal Senter:** pekerjaan Senter tetap berjalan di jalur Dev 1 sesuai pemilik. Kalimat "tidak perlu memulai Tahap 3 Senter" tidak mengubah itu; bila pemilik ingin mengubahnya, pemilik yang menyatakan langsung. Usulan kontrak peristiwa netral 2D/3D (entri sebelumnya) tetap sebagai usulan; untuk profil 3D baru, `tigaD.peristiwa` boleh dipertahankan, Dev 1 menyesuaikan sendiri di sisi 2D.


### 21 Desember 2026 — Dev 1: catatan penegasan pemilik (gaya terpisah, benda bicara, audiens umum)

**Penulis:** Dev 1
**Jenis:** CATATAN KEPUTUSAN PEMILIK
**Status:** INFORMASI; BELUM ADA KODE

1. **Senter (gelap/horor, 2D, Dev 1) dan profil pengetahuan (terang, 3D, Dev 2) adalah dua gaya terpisah.** Tidak digabung. Yang dipakai bersama hanya pipeline dasar (naskah, suara, timing kata, audio, antrean, posting). Karena isinya berbeda, usulan kontrak peristiwa bersama 2D/3D untuk perbandingan tidak lagi diperlukan; Senter memakai kosakata aksi 2D-nya sendiri.
2. **Profil "benda bicara" (`benda`) yang sudah disusun sebelumnya dipakai Dev 2** sebagai dasar karena temanya cocok (dialog benda dan narator/manusia, suara per benda, templat `benda_bicara`). Berkas dan jalurnya ada di `pipeline/profil.js`, `produksi.js` (cabang `prof.dialog`), dan `gemini.js` (dua penutur). Perubahan pada berkas bersama tetap dikoordinasikan.
3. **Audiens: umum, anak-anak juga bisa menikmati, bukan konten khusus anak.** Pengaturan `selfDeclaredMadeForKids: false` di `posting.js` tetap, tidak diubah. Catatan: YouTube menilai antara lain tokoh animasi dan daya tarik ke anak, sehingga video bisa diminta ditandai "untuk anak"; itu keputusan pemilik bila terjadi.
