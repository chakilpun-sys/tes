# Keadaan Terkini Studio v8 (24 Desember 2026, 19.10 WIB)

Ringkasan agar sesi baru cepat paham. Sumber kebenaran tetap `RIWAYAT.md` (baca bagian paling bawah). Cara merawat: `PERAWATAN.md`. Catatan dua developer (`KOMUNIKASI-DEV.md`, `PENYELARASAN-DEV-VISUAL.md`, `LAPORAN-PEMILIK.md`) hanya arsip sejarah: sejak 23 Des hanya ada satu developer (Claude).

## Aturan kerja
- Pemilik bekerja dari HP; proyek harus gratis. Hal besar disepakati dulu; hal kecil diputuskan sendiri lalu dilaporkan ringkas.
- Selalu butuh izin pemilik: mengubah Satir, jalur produksi/posting, jadwal, Worker, gabung ke `main`, menghapus cabang/berkas/data, menyalakan Akun aktif atau autopilot, layanan berbayar.
- Kunci, token, sandi, PIN tidak pernah ditulis di chat atau repo.

## Tiga akun
| Akun | Gaya | Posting | Keadaan |
|---|---|---|---|
| **Setengah Sadar** | Satir | 19.00 harian | jalan otomatis (YouTube, Facebook; TikTok manual lewat bot) |
| **Sorot Misteri** (@sorotmisterisenter) | Senter (horor, 2D) | 21.00 | YouTube dan Facebook tersambung; **belum aktif**; antrean berisi 11 video final (24 Des) |
| **Pojok Bersuara** (@pojokbersuara) | 3D: cerita keluarga lucu yang dituturkan benda (arah baru, disetujui 24 Des; acuan @kacaurus) | 20.00 | YouTube dan Facebook tersambung; **belum aktif**; episode contoh diterima pemilik (musik diturunkan); tokoh utama Karin; gambar lengkap, episode pertama Karin (sandal) menunggu penilaian; Bantal dan Telur sudah keluar dari antrean |

- Autopilot Senter dan 3D sudah dibangun tetapi mati. Dinyalakan pemilik setelah beberapa video berturut-turut bagus, dan untuk 3D setelah `GEMINI_API_KEY_3D` terisi.
- Nama 3D di kode sudah **Pojok Bersuara** sejak Worker v8.18.2.

## Yang hidup di `main`
- Worker **v8.19.0**, terpasang otomatis. Tampilan Wadah (ganti akun dari logo kanan atas), menu Buat / Antrean / Setelan, Proses di dalam Antrean, angka penonton di Terposting, layar pembuka.
- Gaya 3D: `mesin3d/` (Three.js + Chrome tanpa kartu grafis, 1080x1920, satu video ±25 menit di GitHub). Naskah `pipeline/naskah-3d.js`, bank topik `ide-3d.js`, pemilih ide `pilih-ide.js`.
- Gaya Senter (disetujui pemilik 23-24 Des): ruangan utuh `mesin/senter-ruang.js`, dua suara, musik sendiri, 60-88 dtk. Cerita diambil dari stok `pipeline/stok-senter.js` (naskah + `.adegan.json`), habis = Gemini. Series: "Lanjutan: ...", "Bersambung...", "Tamat". Gambar cerita Gemini mengikuti tempat tiap kalimat (`pipeline/tempat-sorot.js`, 29 Des): kasur dan kamar tidak dipakai di kantor, sekolah, kendaraan, warung, rumah sakit, atau jalan.
- Paling banyak dua produksi sekaligus; yang ketiga ditolak Worker dengan pesan (di cabang kerja: tiga, karena antrean GitHub sekarang menampung semuanya).

## Kuota (gratis)
- Gemini per kunci: teks dan suara kembali ±15.00 WIB; suara ±10 per hari. 429/503 = kuota/server, bukan bug; jangan diulang-ulang.
- Tiap akun memakai kunci sendiri. Repo publik, jadi menit GitHub Actions tidak dibatasi.

## Penguji (tanpa kuota)
`studio-v8/uji-worker/` (lihat `BACA.md`) dan `studio-v8/mesin3d/uji-3d.js`. Stok cerita: `node pipeline/uji-stok.js`. Jalankan sebelum gabung ke `main`; Satir lama vs baru harus "beda isi 0".

## Arah yang disepakati 24 Des sore (rincian di RIWAYAT)
Studio harus mandiri paling lambat **12 Jan 2027**. Mesin, produk, dan wadah dipisah; repo tetap publik, video dan naskah pindah ke repo privat; Senter tayang ±29 Des 21.00, Karin ±5 Jan 20.00; Senin-Sabtu Shorts, Minggu rekap panjang; mesin belajar sendiri tiap minggu.

## Yang masih terbuka
1. Senter: menulis cerita sampai 30 (11 ada dan semuanya sudah jadi video), menggabungkan cerita baru ke `main`.
2. `GEMINI_API_KEY_3D` (Google menolak membuat proyek; coba lagi ±25 Des). Sementara 3D memakai kunci utama.
3. Posting pertama Sorot Misteri dan 3D yang aman: YouTube Pribadi dan Facebook dimatikan.
4. Belajar dari penonton langkah 3 (ringkasan + satu saran), sesudah ±15 video tayang per akun.
5. Bandingkan retensi naskah Satir v8.4 dengan yang lama (tugas terjadwal 3 Jan 2027).
6. TikTok manual beberapa akun rawan tertukar (dibahas nanti).

## Cabang
- Seluruh isinya sudah ada di `main` (aman dihapus **setelah izin pemilik**): `autopilot`, `fitur/3d-benda`, `fitur/autopilot-akun`, `fitur/cek-akun`, `fitur/naskah-manual`, `fitur/profil-akun`, `fitur/satir-poles`, `fitur/satir-retensi`, `fitur/senter-audit`, `fitur/senter-peristiwa`, `fitur/senter-sorot-misteri`, `keseharian`, `perbaiki-selaras`, `variasi-visual`.
- Masih punya isi yang tidak ada di `main` (jangan dihapus tanpa dilihat): `feature/naskah`, `fitur/gaya-senter`, `uji-mulut-variasi`, dan milik Dev 2: `docs/penyelarasan-dev-visual`, `fitur/gaya-3d`, `fitur/gaya-3d-cerita-utuh`, `fitur/pengetahuan-3d-mainline`, `revisi/3d-cerita-visual`, `uji/3d-optimasi`, `uji/3d-representatif`.
- **`fitur/pojok-cerita`** (24 Des): SATU-SATUNYA cabang aktif. Memuat seluruh `fitur/wadah-tampilan` + mesin film Pojok Bersuara (`mesin3d/film/BACA.md`) + perbaikan Senter; belum digabung ke `main`.
- Cabang sebelumnya: `fitur/wadah-tampilan`; berisi bingkai 3D, riset Wikipedia, penulis 3D v1.2, penulis Senter baru, kosakata gambar, dan satu baris `gemini.js`; belum digabung.
