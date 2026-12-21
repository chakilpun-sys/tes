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

