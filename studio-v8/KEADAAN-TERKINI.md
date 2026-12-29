# Keadaan Terkini Studio v8 (29 Desember 2026)

Ringkasan agar sesi baru cepat paham. Sumber kebenaran tetap `RIWAYAT.md` (baca bagian paling bawah). Cara merawat: `PERAWATAN.md`. Untuk pemilik: `PANDUAN.md`. `KOMUNIKASI-DEV.md`, `PENYELARASAN-DEV-VISUAL.md`, `LAPORAN-PEMILIK.md` hanya arsip.

## Arah sekarang (pemilik, 29 Des)
Mesin harus bisa jalan sendiri sebelum langganan Claude habis (±11-13 Jan 2027). Dahulukan yang membuat produksi dan posting tidak berhenti; memoles gambar belakangan.

## Aturan kerja
- Pemilik bekerja dari HP; proyek harus gratis. Hal kecil langsung dikerjakan lalu dilaporkan ringkas; yang sangat besar ditanyakan dulu.
- Hanya pemilik yang menyalakan akun, autopilot, sakelar baru, dan menekan Terima.
- Kunci, token, sandi, PIN tidak pernah ditulis di chat atau repo. Isi cerita tidak ditulis di repo ini (terbuka umum); tempatnya di gudang privat.

## Tiga akun
| Akun | Gaya | Tayang | Dibuat | Keadaan |
|---|---|---|---|---|
| **Setengah Sadar** | Satir berita, Receh, Satir cerita | 12.00 dan 19.00 (12.00 sesudah pemilik memilih 2 kali sehari) | 06.00 | jalan otomatis |
| **Sorot Misteri** | horor 2D | 21.00 | 04.00 | jalan otomatis |
| **Pojok Bersuara** | cerita keluarga Karin 3D | 20.00 | 05.00 | tayang harian mulai 1 Jan 2027; autopilot dinyalakan pemilik |

Tempat tayang: YouTube, Facebook, Instagram (otomatis), TikTok (diunggah pemilik dari bot).

## Dari mana ceritanya, dan apa yang terjadi kalau gagal
| Akun | Urutan sumber | Kalau gagal |
|---|---|---|
| Satir | berita hari itu, Receh dari bank, karangan cerita dari gudang | diganti Receh hari itu juga |
| Sorot | stok gudang (`stok/senter.json`), habis = penulis otomatis | dicoba lagi jam produksi + 4, lalu 16.00 |
| Karin | stok gudang (`stok/keluarga.json`), habis = penulis otomatis | dicoba lagi jam produksi + 4, lalu 17.00 |

Penulis otomatis Karin (`pipeline/naskah-keluarga.js`) memakai cara "longgar" di produksi harian: cacat ringan menjadi catatan "belum lolos ..." dan videonya menunggu Terima; yang batal hanya isi terlarang, cerita setara naskah buruk, atau gambar yang rusak banyak.

## Kuota (gratis)
Gemini per kunci: teks dan suara kembali ±15.00 WIB; suara ±10 per hari. 429/503 = kuota atau server, bukan bug; jangan diulang-ulang. Tiap akun memakai kunci sendiri.

## Penguji (tanpa kuota)
`uji-worker/` (lihat `BACA.md`), `mesin3d/uji-3d.js`, `mesin3d/film/uji-film.js`, `pipeline/uji-keluarga.js`. Jalankan sebelum gabung ke `main`.

## Yang masih terbuka
Lihat catatan paling bawah `RIWAYAT.md`.
