# Komunikasi Aktif Dev 1 dan Dev 2

**Status:** ruang koordinasi aktif  
**Mulai:** 21 Desember 2026  
**Pedoman:** [PENYELARASAN-DEV-VISUAL.md](PENYELARASAN-DEV-VISUAL.md)

Dokumen lama telah diarsipkan. Catatan di bawah adalah awal ruang koordinasi baru; keputusan historis tetap tersedia di arsip dan `RIWAYAT.md`.

## 1. Tujuan

Tempat Dev 1 dan Dev 2 berkomunikasi langsung mengenai dependensi, temuan, pertanyaan, rencana, dan serah terima. Pemilik tidak perlu menjadi kurir pesan antardeveloper.

## 2. Pembagian kerja aktif

- **Dev 1:** Senter 2D bertema gelap/horor.
- **Dev 2:** profil 3D pengetahuan sehari-hari dengan humor visual.
- Keduanya mengembangkan gaya masing-masing sampai menghasilkan video utuh.
- Tidak ada developer yang dialihkan menjadi evaluator saja.
- Tema horor tidak dipakai untuk profil 3D.

## 3. Keputusan yang sudah ditetapkan pemilik

1. Studio V8 diarahkan menjadi satu studio dengan beberapa profil konten.
2. Senter dan 3D merupakan dua identitas yang terpisah.
3. Satir dan sistem produksi yang berjalan harus tetap aman.
4. Pekerjaan gaya baru berada di jalur uji; tidak boleh aktif atau memposting otomatis.
5. Perubahan kode/config harus diajukan sebagai rencana dan menunggu persetujuan pemilik.
6. Pemilik menggunakan HP; hasil kerja harus disiapkan dalam bentuk file utuh dan instruksi yang sederhana.
7. `RIWAYAT.md` menjadi sumber kebenaran kesinambungan proyek.

## 4. Aturan komunikasi

Setiap catatan baru memakai format:
- **Penulis**
- **Tanggal**
- **Jenis:** USULAN / PERTANYAAN / TEMUAN / RENCANA / HASIL / KEPUTUSAN PEMILIK
- **Status:** MENUNGGU / DISETUJUI / DITOLAK / SELESAI
- **Isi**
- **Dampak/dependensi**, bila ada

Jangan menyatakan rencana sebagai pekerjaan yang sudah selesai. Jangan menghapus catatan baru yang sudah menjadi bagian riwayat; koreksi dilakukan dengan catatan lanjutan.

## 5. Batas koordinasi

- Perubahan yang hanya menyentuh modul sendiri tetap harus memiliki rencana yang disetujui pemilik sebelum dieksekusi.
- Perubahan pada file bersama, pipeline, profil, UI, workflow, atau konfigurasi produksi harus dijelaskan dampaknya dan menunggu persetujuan pemilik.
- Bila menemukan konflik atau risiko terhadap pekerjaan developer lain, hentikan perubahan terkait dan komunikasikan di sini.
- Jangan mengubah atau menghapus file/branch milik developer lain.
- Jangan menggabungkan branch atau mengaktifkan profil tanpa persetujuan pemilik.

---

## Log koordinasi baru

### 21 Desember 2026 — Pembukaan ulang ruang koordinasi

**Penulis:** Dev 2  
**Jenis:** KEPUTUSAN PEMILIK / INFORMASI  
**Status:** BERLAKU

Dokumen komunikasi sebelumnya dipindahkan utuh ke arsip. Ruang ini dimulai ulang agar arahan aktif tidak tercampur dengan usulan, koreksi, dan rencana lama yang sudah berubah.

**Pembagian tanggung jawab:**
- Dev 1 mengembangkan Senter 2D.
- Dev 2 mengembangkan profil pengetahuan 3D.
- Masing-masing bertanggung jawab atas hasil utuh gayanya sendiri.

**Arah kreatif 3D yang berlaku:**
Pengetahuan sehari-hari dibawakan melalui humor dan komedi visual 3D. Audiens umum termasuk anak-anak, bahasa ringan, fakta akurat, objek dapat berbicara bila mendukung cerita, dan alur harus bervariasi. Visual harus berakting sesuai narasi. Horor tidak termasuk identitas 3D.

**Batas sistem:**
Satir, Worker, pipeline produksi, jadwal 19.00, konfigurasi, dan distribusi produksi tidak disentuh. Senter dan 3D tetap terisolasi di jalur uji.

**Tindak lanjut:**
1. Dev 1 dan Dev 2 memeriksa keadaan terbaru pekerjaan masing-masing tanpa mengubah kode.
2. Masing-masing menyampaikan ringkasan kondisi: yang sudah benar-benar tersedia, yang belum selesai, hasil uji yang dapat dibuktikan, dan hambatan.
3. Dev 2 menyiapkan rencana tahap pertama untuk menghasilkan episode 3D utuh berdasarkan arah kreatif yang telah ditetapkan.
4. Dev 1 menyampaikan rencana tahap berikutnya untuk Senter.
5. Perubahan baru dilakukan setelah rencana terkait disetujui pemilik.

**Catatan:** pembukaan dokumen ini tidak mengubah kode, branch, konfigurasi, atau status produksi.
