# Pedoman Kerja Pengembangan Gaya Studio V8

**Status:** pedoman aktif  
**Mulai berlaku:** 21 Desember 2026  
**Pemilik keputusan:** pemilik proyek

## 1. Tujuan

Studio V8 dikembangkan sebagai satu studio dengan beberapa profil konten. Setiap profil memiliki identitas, tema, audiens, gaya visual, cara bercerita, dan kebutuhan produksi sendiri.

Pengembangan gaya baru tidak boleh merusak atau mengubah sistem yang sudah berjalan. Dokumen ini mengatur pekerjaan Dev 1 dan Dev 2 mulai dari keadaan sekarang.

## 2. Pembagian tanggung jawab

| Penanggung jawab | Ruang kerja |
|---|---|
| Dev 1 | Profil Senter: 2D, tema gelap/horor, cerita dan visual yang membangun suasana |
| Dev 2 | Profil 3D: pengetahuan sehari-hari yang dibawakan melalui humor dan komedi visual 3D |
| Pemilik | Menetapkan arah, menyetujui rencana perubahan, menentukan prioritas, dan menerima hasil |

Dev 1 dan Dev 2 bertanggung jawab menyelesaikan gaya masing-masing sampai menghasilkan video utuh yang dapat dinilai. Keduanya bukan sekadar penguji atau evaluator bagi pekerjaan developer lain.

Setiap developer mengurus modul dan cabangnya sendiri. Koordinasi langsung dilakukan melalui `KOMUNIKASI-DEV.md`; pemilik tidak dijadikan perantara untuk pertanyaan teknis antardeveloper.

## 3. Identitas konten

### Senter — Dev 1

- Gaya visual 2D dengan identitas gelap/horor.
- Cerita, narasi, suara, efek, dan visual harus membentuk satu pengalaman yang utuh.
- Visual harus memperagakan peristiwa cerita, bukan hanya menampilkan gambar dekoratif.
- Tidak bergantung pada berita sebagai sumber ide.
- Target akhirnya adalah gaya yang dapat diproduksi konsisten dan kelak dapat diotomatisasi, tetapi autopilot tidak boleh diaktifkan tanpa persetujuan pemilik.

### 3D — Dev 2

- Identitas: pengetahuan sehari-hari yang menghibur melalui komedi visual 3D.
- Materi dapat mencakup benda, alam, kebiasaan, teknologi, dan hal di sekitar kita.
- Audiens umum, termasuk anak-anak; bukan otomatis berarti konten khusus anak.
- Bahasa narasi sehari-hari, ringan, jelas, dan tidak terlalu sastra.
- Fakta harus akurat. Humor tidak boleh mengaburkan penjelasan.
- Visual bergaya 3D stylized semi-realistis: bentuk dan material mudah dikenali, ekspresi dan gerak dapat kartunis, proporsi serta lingkungan tetap meyakinkan.
- Narasi dapat disela benda yang berbicara. Suara narator dan suara benda memiliki karakter berbeda bila format cerita membutuhkannya.
- Variasi alur wajib dijaga. Tidak memakai satu pola pembuka, dialog, atau penutup secara berulang.
- Horor bukan tema profil 3D karena sudah menjadi wilayah Senter.
- Hasil yang dituju adalah video utuh: ide, naskah, narasi/dialog, timing, visual yang berakting, musik, efek suara, dan penyuntingan.

## 4. Aturan keputusan dan perubahan

1. Pemilik memegang keputusan akhir atas arah produk, prioritas, perubahan ruang lingkup, integrasi, dan aktivasi.
2. **Hal kecil dan rutin di modul/cabang sendiri** (perbaikan kecil, dokumen, menjalankan satu uji di jalur uji, balasan antardeveloper): langsung dikerjakan, lalu dilaporkan singkat. **Hal besar atau tidak rutin:** sampaikan rencana, alasan, file/area terdampak, risiko, dan cara menguji, lalu tunggu persetujuan pemilik. Bila ragu apakah kecil atau besar, anggap besar.
   **Selalu butuh persetujuan pemilik, apa pun ukurannya:** berkas bersama dan kontrak, Satir, Worker, pipeline produksi, jadwal, konfigurasi produksi, merge ke `main`, menghapus branch atau berkas, aktivasi profil atau autopilot, dan layanan berbayar. (Penegasan pemilik, 21 Des 22.40.)
3. Jangan mengeksekusi perubahan yang memerlukan persetujuan sebelum disetujui.
4. Developer boleh melakukan pemeriksaan, membaca kode, membuat analisis, dan menyusun usulan tanpa mengubah sistem.
5. Bila ada kebutuhan teknis yang menyentuh pekerjaan developer lain atau komponen bersama, koordinasikan dahulu dan ajukan rencana kepada pemilik.
6. Jangan menganggap usulan, eksperimen, atau hasil render sebagai keputusan final sebelum dicatat dan disetujui.

## 5. Tahapan kerja

Kerjakan bertahap dan selesaikan satu tahap sebelum melompat ke tahap berikutnya:

1. **Pondasi:** pastikan arah konten, kebutuhan cerita, kemampuan yang sudah tersedia, batas teknis, dan rencana kerja jelas.
2. **Dinding:** bangun naskah, suara, visual, karakter, adegan, serta hubungan antarkomponen.
3. **Atap:** satukan menjadi video utuh, uji kualitas, perbaiki kekurangan, dan siapkan laporan hasil.

Setiap tahap harus memiliki hasil nyata dan kriteria selesai. Jangan mengganti kemajuan kreatif dengan rangkaian demo teknis yang tidak menghasilkan konten utuh.

## 6. Aturan repository dan perlindungan produksi

- `main` adalah acuan produksi dan tidak boleh diubah tanpa persetujuan pemilik.
- Satir tetap menjadi gaya operasional yang sudah berjalan.
- Worker, pipeline produksi, antrean, jadwal 19.00, konfigurasi, akun distribusi, dan autopilot Satir wajib dilindungi.
- Senter dan 3D dikembangkan secara terpisah di branch masing-masing.
- Periksa branch dan versi terbaru sebelum mengusulkan perubahan.
- Jangan menggabungkan branch, menghapus branch, menghapus eksperimen, atau mengaktifkan profil tanpa persetujuan pemilik.
- Pengujian gaya baru harus tetap berada di jalur uji dan tidak boleh memposting ke akun publik secara otomatis.
- Setiap perubahan harus memiliki cara pemulihan yang jelas.
- Jangan mengklaim pengujian lulus jika belum benar-benar dijalankan.

## 7. Standar hasil

Satu gaya belum dianggap selesai hanya karena kode berjalan atau video berhasil dirender. Hasil harus dinilai dari:

- cerita dan alur mudah diikuti;
- narasi dan dialog terdengar layak;
- visual benar-benar menggambarkan peristiwa;
- karakter, bentuk, dan gerakan konsisten;
- musik dan efek suara mendukung adegan;
- tempo dan durasi terasa tepat;
- fakta benar untuk konten pengetahuan;
- video utuh layak ditonton dan dapat dinilai pemilik.

## 8. Kesinambungan proyek

- `RIWAYAT.md` adalah sumber kebenaran riwayat proyek secara keseluruhan.
- `KOMUNIKASI-DEV.md` adalah ruang koordinasi aktif Dev 1 dan Dev 2.
- `LAPORAN-PEMILIK.md` hanya memuat laporan hasil tahap/pekerjaan yang benar-benar selesai.
- Keputusan, perubahan, hasil uji, dan pekerjaan berikutnya harus dicatat agar tidak hilang saat berpindah percakapan.
- Dokumen lama disimpan di `studio-v8/arsip/dokumen-lama-2026-12-21/`; dokumen aktif adalah dokumen pada lokasi utama.

## 9. Kondisi mulai

Pekerjaan dimulai dari pemeriksaan keadaan terkini masing-masing gaya. Tidak ada asumsi bahwa semua eksperimen lama harus diteruskan atau dibuang. Developer memeriksa hasil yang ada, menyampaikan kondisi nyata, lalu mengusulkan tahap berikutnya untuk disetujui pemilik.

---
