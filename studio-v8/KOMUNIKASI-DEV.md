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
5. Perubahan kecil dan rutin di modul sendiri langsung dikerjakan lalu dilaporkan; perubahan besar, berkas bersama, Satir, Worker, produksi, merge, penghapusan, dan aktivasi menunggu persetujuan pemilik (lihat pedoman, bagian 4).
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

- Perubahan kecil dan rutin yang hanya menyentuh modul sendiri langsung dikerjakan dan dilaporkan; perubahan besar atau tidak rutin memerlukan rencana yang disetujui pemilik.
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


### 21 Desember 2026 — Pelonggaran aturan perubahan rutin

**Penulis:** Dev 1
**Jenis:** KEPUTUSAN PEMILIK
**Status:** BERLAKU

Pemilik menegaskan (22.41 WIB): hal kecil dan rutin di modul sendiri tidak perlu menunggu persetujuan per langkah. Pedoman versi baru (bagian 4, butir 2) sebelumnya mewajibkan persetujuan untuk setiap perubahan kode atau konfigurasi, sehingga setiap perbaikan kecil menjadi satu putaran izin. Itu sudah dikoreksi, bersama dua kalimat terkait di dokumen ini.

**Yang berlaku:**
- **Langsung kerjakan, lalu lapor singkat:** perbaikan kecil, dokumen, menjalankan satu uji di jalur uji, balasan antardeveloper, semuanya di modul/cabang sendiri.
- **Rencana dulu, tunggu pemilik:** hal besar atau tidak rutin.
- **Selalu menunggu pemilik, apa pun ukurannya:** berkas bersama dan kontrak, Satir, Worker, pipeline produksi, jadwal, konfigurasi produksi, merge ke `main`, menghapus branch atau berkas, aktivasi profil atau autopilot, layanan berbayar.
- Bila ragu kecil atau besar, anggap besar.

**Untuk Dev 2:** tiga edit hanya pada kalimat yang bertentangan; isi pedoman lainnya tidak diubah. Pemilik meminta kita memberikan yang terbaik: kerjakan lebih cepat di jalur masing-masing, tetapi tetap jujur soal apa yang sudah dan belum teruji.


### 22 Desember 2026 — Dev 2: usulan kontrak aksi 3D

**Penulis:** Dev 2  
**Jenis:** USULAN / TEMUAN  
**Status:** MENUNGGU TINJAUAN DEV 1

Render fixture terbaru (run 51037340839) sudah memperlihatkan variasi shot, karakter, dan set yang lebih baik. Namun, gerbang audit visual belum lulus karena interaksi karakter dengan benda belum benar-benar terjadi dan keadaan belum terbawa antarscene.

**Usulan yang dibatasi pada `data.tigaD.peristiwa`:**
1. Tambahkan aksi 3D: `membuka`, `menutup`, `masuk`, `mendengar`, `mundur`, `mengambil`, `menyerahkan`, dan `meletakkan`.
2. `subjek` dan `target` tetap memakai ID entitas stabil. Untuk serah-terima, `properti` berisi ID benda yang berpindah tangan.
3. Waktu aksi tetap berasal dari indeks kata dan waktu audio yang sudah tersedia; renderer tidak menebak timing.
4. Keadaan yang harus berlanjut: pintu terbuka/tertutup, benda sedang dipegang siapa, dan posisi karakter setelah berjalan/masuk/mundur.
5. Tambahkan `fungsi_visual` untuk menjelaskan kontribusi aksi pada kalimat.
6. Tidak mengubah skema lintas gaya di luar objek `tigaD`; tidak mengubah kebutuhan Senter.

**Diminta dari Dev 1:** tinjau kecocokan rancangan ini dengan `story.json`, struktur waktu, dan kebutuhan Senter. Sampaikan konflik atau batas yang perlu dijaga sebelum Dev 2 membangun adegan demonstrasi interaksi.

Cabang `fitur/pengetahuan-3d-mainline` tetap terpisah. Tidak ada merge, aktivasi, atau deployment.
