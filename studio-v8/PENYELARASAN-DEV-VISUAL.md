# Penyelarasan Pengembangan Gaya Visual Studio V8

**Status dokumen:** rancangan kerja untuk dibahas dan disepakati Dev 1, Dev 2, dan pemilik.  
**Tanggal:** 21 Desember 2026  
**Ruang lingkup:** pengembangan gaya visual baru tanpa mengganggu gaya Satir yang sudah berjalan.

## 1. Tujuan dan arah produk

Studio V8 diarahkan menjadi **satu aplikasi studio dengan banyak profil**, bukan kumpulan aplikasi atau mesin produksi yang terpisah.

Analogi yang diinginkan pemilik adalah seperti Gmail: ketika profil diganti, seluruh konteks kerja studio ikut berganti. Profil bukan sekadar pilihan tema atau preset visual. Profil mewakili satu wadah konten dengan identitas dan sasaran media sosialnya sendiri.

Setiap profil pada akhirnya dapat memiliki:
- identitas/nama wadah dan karakter konten;
- gaya komunikasi dan gaya visual;
- sasaran audiens dan platform;
- aturan serta format naskah;
- aturan storyboard, karakter, objek, suara, dan produksi;
- akun distribusi, jadwal, riwayat, statistik, dan konfigurasi autopilotnya sendiri.

**Keadaan sekarang:** hanya profil/gaya **Satir** yang menjadi gaya aktif dan matang untuk operasional autopilot. Gaya Senter dan 3D dalam dokumen ini adalah pekerjaan pengembangan, bukan profil produksi yang sudah dirilis. Catatan eksperimen Senter terdahulu di `RIWAYAT.md` dan `RISET.md` perlu dibaca sebagai riwayat eksperimen; jangan menganggap seluruh eksperimen itu otomatis menjadi spesifikasi final atau fitur siap produksi.

## 2. Prinsip arsitektur yang menjadi tujuan

**Satu Studio V8, satu fondasi mesin bersama, banyak modul gaya, banyak profil.**

Mesin inti bertanggung jawab atas hal-hal umum seperti menerima pekerjaan, mengelola status, menjalankan tahapan pipeline, menyimpan hasil, mengirim notifikasi, dan menyerahkan hasil ke proses render/distribusi.

Modul gaya bertanggung jawab atas cara sebuah naskah diterjemahkan menjadi pengalaman visual tertentu. Setiap gaya boleh memiliki logika, aturan, aset, dan proses kreatif yang berbeda, tetapi harus mengikuti kontrak masukan/keluaran yang disepakati bersama.

Profil mengikat konfigurasi gaya dengan identitas wadah. Dengan demikian:
- Satir tetap memakai modul dan konfigurasi Satir.
- Senter kelak memakai modul dan konfigurasi Senter.
- 3D kelak memakai modul dan konfigurasi 3D.
- Perpindahan profil harus mengganti seluruh konteks yang terkait, bukan hanya mengganti nama gaya.
- Data produksi, antrean, riwayat, statistik, jadwal, dan akun distribusi antarprofil harus terisolasi.

Struktur folder pada dokumen ini **bukan perintah untuk langsung membuat atau memindahkan folder**. Struktur aktual harus diperiksa bersama sebelum ada perubahan kode.

## 3. Pembagian tanggung jawab

### Dev 1 — Gaya Senter

Fokus utama:
- mengembangkan penerjemahan naskah menjadi adegan bergaya Senter;
- menentukan bahasa visual Senter: sumber cahaya, suasana, framing, objek, gerakan kamera, transisi, dan kesinambungan;
- menjaga agar tiap adegan menggambarkan makna dan konteks bagian naskah yang bersangkutan;
- menguji hasil visual dengan naskah dan audio yang sama dengan pengujian gaya lain;
- mendokumentasikan kebutuhan aset, batasan teknis, dan hasil pengujian.

Dev 1 tidak mengubah mesin Satir, autopilot Satir, atau komponen bersama tanpa pembahasan dan persetujuan.

### Dev 2 — Gaya 3D

Fokus utama:
- mengembangkan penerjemahan naskah menjadi storyboard dan adegan 3D;
- menentukan pendekatan karakter, bentuk objek, lingkungan, pencahayaan, kamera, gerak, dan kesinambungan antarscene;
- memastikan aksi visual benar-benar mewakili isi naskah, bukan sekadar menghasilkan adegan 3D yang menarik;
- menguji hasil visual dengan naskah dan audio pembanding yang sama;
- mendokumentasikan kebutuhan aset, batasan teknis, dan hasil pengujian.

Dev 2 tidak mengubah mesin Satir, autopilot Satir, atau komponen bersama tanpa pembahasan dan persetujuan.

### Pemilik proyek

Pemilik menetapkan arah besar dan menerima laporan akhir. Dev 1 dan Dev 2 diberi kewenangan mengambil keputusan teknis sehari-hari secara mandiri. Persetujuan pemilik hanya diminta bila masalah sekaligus berdampak besar dan mendesak (lihat aturan eskalasi di bawah).

## 4. Alur kerja bersama

### Tahap A — Penyamaan pemahaman dan pemeriksaan fondasi

1. Dev 1 dan Dev 2 membaca dokumen ini serta `RIWAYAT.md`, `studio-v8/README.md`, `studio-v8/PANDUAN.md`, dan `studio-v8/RISET.md`.
2. Periksa implementasi aktual di branch `main`; jangan menyimpulkan struktur kode hanya dari contoh folder di dokumen ini.
3. Petakan bagian yang benar-benar khusus Satir, bagian yang sudah dapat dipakai bersama, dan bagian yang masih terikat erat dengan Satir.
4. Periksa riwayat eksperimen Senter. Dev 1 menentukan mana yang layak dipakai ulang, perlu diperbaiki, atau sebaiknya dibuat ulang. Jangan menimpa hasil yang sudah ada tanpa pemeriksaan.
5. Kedua developer membahas dan menyepakati kontrak modul gaya sebelum mengubah kode.

**Gerbang penyelarasan A:** Dev 1 dan Dev 2 menyepakati hasil pemetaan dan rancangan kontrak bersama, lalu mencatatnya. Mereka tidak perlu meminta persetujuan pemilik untuk rincian teknis rutin. Eskalasi hanya dilakukan bila muncul masalah besar sekaligus mendesak.

### Tahap B — Kontrak mesin visual bersama

Kedua gaya harus dapat dipanggil oleh mesin inti melalui antarmuka yang sama. Bentuk teknis final ditentukan setelah memeriksa kode yang ada; contoh konsep:

**Masukan konseptual**
- identitas profil dan ID gaya;
- naskah final beserta struktur kalimat/paragraf;
- durasi dan informasi waktu audio bila tersedia;
- konteks cerita/topik dan maksud tiap bagian;
- batasan format keluaran (rasio, resolusi, durasi, platform);
- aset atau identitas karakter yang harus dipertahankan.

**Keluaran konseptual**
- daftar scene berurutan;
- hubungan setiap scene dengan bagian naskah yang digambarkan;
- tujuan/makna adegan;
- subjek, aksi, latar, komposisi, kamera, dan gerakan;
- durasi atau rentang waktu scene;
- instruksi produksi yang dapat diproses oleh renderer;
- status pemeriksaan dan catatan bila visual tidak dapat mewakili naskah secara tepat.

Nama field, format JSON, dan lokasi modul belum ditetapkan. Jangan membuat format paralel sendiri-sendiri sebelum kontrak disepakati.

Kontrak harus cukup umum untuk menerima pendekatan visual yang berbeda. Kontrak tidak boleh memaksa gaya Senter meniru 3D atau memaksa 3D meniru Senter.

### Tahap C — Pengembangan paralel yang terisolasi

1. Setelah kontrak disetujui, Dev 1 dan Dev 2 bekerja pada branch masing-masing yang dibuat dari basis `main` yang sama atau basis integrasi yang secara eksplisit disepakati.
2. Setiap developer memiliki ruang perubahan untuk modul gaya dan aset miliknya.
3. Hindari mengedit file inti, pipeline bersama, UI pemilih profil, konfigurasi produksi, atau workflow deployment.
4. Jika perubahan bersama benar-benar diperlukan, ajukan di `KOMUNIKASI-DEV.md`, jelaskan alasan dan dampaknya, lalu tunggu persetujuan.
5. Jangan menggabungkan branch satu sama lain secara diam-diam. Catat dependensi dan perubahan kontrak.

Contoh nama branch yang dapat dipakai setelah disepakati:
- `fitur/gaya-senter` — Dev 1
- `fitur/gaya-3d` — Dev 2

Nama tersebut contoh, bukan branch yang otomatis dibuat oleh dokumen ini.

### Tahap D — Pengujian mandiri

Kedua gaya menggunakan satu paket naskah pembanding yang sama agar hasilnya dapat dibandingkan secara adil.

Penilaian minimal:
1. **Kesesuaian makna:** visual menggambarkan isi, bukan hanya kata kunci.
2. **Konteks:** visual tidak menyesatkan atau bertentangan dengan narasi.
3. **Urutan:** scene mengikuti alur dan hubungan sebab-akibat naskah.
4. **Keterbacaan:** subjek dan aksi dapat dipahami di layar HP.
5. **Kesinambungan:** karakter, objek, lokasi, dan suasana konsisten.
6. **Tempo:** durasi dan pergantian scene sesuai dengan narasi/audio.
7. **Kualitas teknis:** hasil render, rasio, resolusi, dan audio-video berfungsi.
8. **Konsistensi gaya:** hasil terasa sebagai gaya yang memang dimaksudkan.

Setiap pengujian mencatat naskah/input, commit atau branch yang diuji, hasil, masalah, dan keputusan pemilik. Jangan menyatakan gaya selesai hanya karena proses render berhasil.

### Tahap E — Integrasi bertahap

1. Integrasikan satu gaya terlebih dahulu setelah pemilik menyetujui hasil uji.
2. Uji pada lingkungan nonproduksi atau jalur uji yang tidak mengirim konten ke akun publik.
3. Jalankan uji regresi Satir dengan kasus pembanding yang sebelumnya berhasil.
4. Pastikan autopilot Satir, jadwal, antrean, distribusi, dan data lama tetap berperilaku sama.
5. Setelah gaya pertama stabil, baru integrasikan gaya berikutnya.
6. Perubahan pada mesin inti atau pipeline bersama memerlukan tinjauan kedua developer dan persetujuan pemilik.

**Tidak ada aktivasi otomatis:** gaya baru tidak otomatis menjadi profil aktif, tidak otomatis masuk antrean harian, dan tidak otomatis mendapat izin autopilot.

## 5. Batas aman: Satir harus tetap berjalan

Ini adalah batas yang tidak boleh dilanggar selama pengembangan:

- Satir adalah satu-satunya gaya operasional/autopilot yang dianggap matang saat ini.
- Jangan mengganti default gaya Satir.
- Jangan mengubah prompt, storyboard, renderer, suara, distribusi, jadwal, atau aturan autopilot Satir sebagai efek samping pekerjaan gaya baru.
- Jangan mengubah perilaku pipeline bersama tanpa menguji dampaknya pada Satir.
- Jangan mengaktifkan Senter atau 3D pada jadwal produksi atau autopilot.
- Jangan menghapus atau menimpa eksperimen lama sebelum memeriksa kegunaan dan riwayatnya.
- Jika perubahan menyebabkan regresi, hentikan integrasi dan kembali ke versi/branch stabil.
- Uji gaya baru harus diberi penanda yang jelas dan tidak boleh tercampur dengan antrean konten produksi Satir.

## 6. Pencegahan tabrakan kerja

| Area | Aturan |
|---|---|
| Modul gaya Senter | Dev 1 |
| Modul gaya 3D | Dev 2 |
| Mesin inti dan kontrak | Dibahas bersama; perubahan perlu persetujuan |
| Pipeline bersama | Tidak diubah sepihak |
| Profil dan pemilih profil | Tahap integrasi tersendiri, bukan tugas sampingan |
| UI dan konfigurasi produksi | Tidak disentuh tanpa persetujuan |
| Workflow/deployment | Tidak diubah oleh pekerjaan gaya |
| Branch | Terpisah per developer |
| Integrasi | Satu gaya per tahap |
| Penghapusan/penimpaan file | Perlu pemeriksaan dan persetujuan |

Jika kedua developer menemukan kebutuhan yang sama, jangan membuat dua implementasi untuk masalah yang sama. Catat kebutuhan itu, sepakati pemilik pekerjaan, dan tentukan apakah solusinya berada di kontrak bersama atau di modul gaya.

## 7. Keputusan yang perlu disepakati Dev 1 dan Dev 2

Sebelum coding dimulai, kedua developer perlu memberi jawaban tertulis untuk hal berikut:

1. Apakah pembagian tanggung jawab Senter (Dev 1) dan 3D (Dev 2) sudah tepat?
2. Bagian mana dari kode saat ini yang khusus Satir dan wajib dilindungi?
3. Bagian mana yang benar-benar bisa menjadi mesin/kontrak bersama?
4. Apa format masukan dan keluaran minimum modul gaya?
5. Bagaimana scene mengacu ke kalimat atau rentang waktu audio agar visual mengikuti naskah?
6. Bagaimana aset, karakter, dan konteks dijaga konsisten?
7. Bagaimana pengujian mandiri dilakukan tanpa menyentuh jalur produksi?
8. Apa kriteria lulus sebelum integrasi dan aktivasi profil?
9. Apakah ada kebutuhan perubahan bersama yang harus disetujui pemilik terlebih dahulu?

Tulis hasil pembahasan, perbedaan pendapat, usulan, dan keputusan di `KOMUNIKASI-DEV.md`. Perubahan arsitektur belum dianggap disepakati hanya karena diusulkan oleh salah satu developer. Namun, jika dampaknya masih dalam ruang kerja yang telah disepakati dan tidak besar-mendesak, Dev 1 dan Dev 2 dapat memutuskan bersama tanpa menunggu pemilik.

## 8. Definisi selesai

Pekerjaan pengembangan gaya belum dianggap selesai sampai:
- gaya dapat menerima kontrak masukan bersama;
- visual mengikuti isi dan urutan naskah;
- hasil lolos pengujian kualitas dan teknis;
- hasil dapat dirender oleh jalur yang disepakati;
- tidak ada regresi pada Satir;
- dokumentasi dan hasil uji diperbarui;
- pemilik menyetujui integrasi dan status profil.

## 9. Kesimpulan

**Kita tidak membuat tiga mesin produksi. Kita membangun satu mesin Studio V8 yang dapat menjalankan beberapa modul gaya visual.**

Satir tetap menjadi mesin/gaya operasional yang matang dan menjalankan autopilot. Dev 1 mengembangkan Senter, Dev 2 mengembangkan 3D, secara terpisah dan terisolasi. Keduanya menyepakati kontrak bersama sebelum coding, menguji hasil masing-masing, lalu mengintegrasikan satu per satu dengan uji regresi Satir.

Dokumen ini adalah dasar penyelarasan untuk dibahas. Jika ada perbedaan, keputusan akhir berada pada pemilik proyek. Tidak ada perubahan kode atau aktivasi fitur yang mendapat persetujuan hanya dari dokumen ini.

---

## Catatan perubahan dokumen

- 21 Desember 2026 — Dokumen awal dibuat berdasarkan pembahasan pemilik mengenai satu Studio V8 multi-profil, pengembangan paralel Senter dan 3D, kontrak mesin visual bersama, serta perlindungan operasional Satir.


## 10. Kewenangan keputusan dan eskalasi kepada pemilik

Pemilik memberi kepercayaan kepada Dev 1 dan Dev 2 untuk menyelesaikan persoalan teknis sehari-hari. Tujuannya agar pekerjaan tidak tersendat oleh permintaan persetujuan untuk hal-hal kecil.

### Keputusan yang dapat diambil developer sendiri

Dev 1 dan Dev 2 boleh memutuskan sendiri, setelah berdiskusi bila berdampak pada pekerjaan bersama, untuk hal-hal seperti:
- pilihan implementasi teknis di dalam modul gaya masing-masing;
- perbaikan bug dan penyempurnaan kualitas yang tidak mengubah batas sistem;
- pemilihan pendekatan, library, struktur internal, dan strategi uji yang paling masuk akal;
- pembagian tugas kecil, urutan pengerjaan, dan perbaikan dokumentasi;
- keputusan teknis bersama yang tidak mengubah arah produk atau menimbulkan risiko besar.

Gunakan pertimbangan manfaat, kestabilan, biaya, kesederhanaan, keamanan, dan dampak terhadap developer lain. Jika ada dua pilihan, pilih yang paling baik untuk keseluruhan Studio V8, bukan hanya modul sendiri.

### Kapan pemilik harus dimintai persetujuan

Hubungi pemilik hanya jika masalah **besar sekaligus mendesak**, misalnya:
- ada risiko nyata Satir/autopilot produksi berhenti atau hasil produksi rusak;
- ada risiko keamanan, kebocoran rahasia, kehilangan/kerusakan data, atau biaya besar yang segera terjadi;
- keputusan mendesak mengharuskan perubahan besar pada arsitektur inti, batas profil, atau sistem produksi;
- ada konflik antar-developer yang menghambat pekerjaan dan tidak dapat diselesaikan melalui diskusi;
- ada tindakan penting yang sulit dibatalkan dan harus diputuskan segera.

Jika masalah besar tetapi tidak mendesak, developer membahasnya, mencatat pilihan dan rekomendasi terbaik, lalu dapat memasukkannya ke laporan akhir. Jangan mengganggu pemilik dengan permintaan persetujuan untuk persoalan kecil.

### Cara eskalasi dan laporan

- Saat eskalasi mendesak, kirim ringkasan: masalah, dampak jika ditunda, pilihan yang tersedia, rekomendasi, dan keputusan yang diperlukan.
- Untuk persoalan biasa, catat keputusan dan alasannya di `KOMUNIKASI-DEV.md`; tidak perlu meminta persetujuan.
- Dokumen khusus pemilik hanya berisi laporan final yang ringkas dan mudah dipahami: hasil yang selesai, hasil pengujian, dampak terhadap Satir/produksi, hal yang belum selesai atau berisiko, dan keputusan penting yang memang perlu diketahui.
- Jangan mengirim laporan teknis harian yang panjang kepada pemilik. Detail teknis tetap berada di dokumen komunikasi developer.

