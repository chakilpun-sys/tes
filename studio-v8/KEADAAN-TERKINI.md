# Keadaan Terkini Studio V8 (dirapikan 21 Desember 2026, 22.10 WIB)

Ringkasan agar sesi baru cepat paham. Sumber kebenaran: `RIWAYAT.md` (riwayat), `PENYELARASAN-DEV-VISUAL.md` (pedoman kerja aktif) dan `KOMUNIKASI-DEV.md` (koordinasi aktif, dimulai ulang 21 Des). Dokumen lama ada di `studio-v8/arsip/dokumen-lama-2026-12-21/`. Baca ringkasan ini dulu.

## Peran
- **Pemilik:** menentukan arah, menyetujui, aktivasi. Kerja dari HP, proyek harus gratis.
- **Dev 1:** gaya **Senter** (horor, 2D). **Dev 2:** gaya **3D** (pengetahuan sehari-hari, komedi benda, audiens umum; dasar profil `benda`).
- Dua gaya terpisah, tidak digabung. Yang dipakai bersama hanya pipeline dasar.

## Yang berjalan di produksi
- **Satir** (satu-satunya yang boleh autopilot) posting harian 19.00 WIB. Tidak boleh diubah tanpa izin.
- Gaya lain berstatus `uji_gaya` (ke Telegram, tidak masuk antrean/autopilot).
- Worker v8.14.4: batas PIN, sesi kedaluwarsa, penjaga posting ganda. Belum terbukti di posting sungguhan.

## Senter (Dev 1)
- Selesai di main: SFX dan suara narator (v8.14.2), waktu kata lewat Whisper.
- Dinilai pemilik: suara, jeda, intonasi "lumayan" (TTS gratis tidak bisa berbisik/tertawa).
- Di main sejak 22 Des 2026 (digabung atas izin pemilik): jalur naskah manual (`setelan.naskahFile`), nama "Sorot Misteri" (akun FB, YouTube, TikTok sudah dibuat pemilik, nick @sorotmisterisenter), label "HOROR PENDEK", sosok penjaga + benda baru (tulisan, denah, teras), suara dari kejadian layar (ketukan, kaset berhenti, ponsel bergetar) yang dibunyikan di celah hening narasi (`pipeline/kejadian.js`), latar bertingkat, stempel dan font mesin tik. Pemilik menilai suara dan video uji "sudah bagus, lebih layak".
- Berlaku untuk naskah apa pun: kejadian dikenali dari teks kalimat; anggaran jeda maks ~11 dtk per video.
- Senter: durasi 75-88 dtk (`durasiMaks` di profil.js), senter di bawah layar dengan sorot mengikuti lingkaran.
- Audit Senter 22 Des sore (di main sejak 22 Des malam): pembuka terang sejak bingkai pertama dengan kalimat paling aneh, `pipeline/sutradara-senter.js` memilih gambar dari teks (menggantikan `perkaya()`), orang lelaki/perempuan/anak/kelompok, 9 benda baru, penulis 1-2 panggilan Gemini dengan 7 pola bergilir, sampul baru, kategori YouTube Hiburan.
- Jalur Gemini Senter (22 Des): tiap kalimat punya gambar sendiri (`perkaya()` di naskah-manual.js), benda telepon/lift/kabel/gedung/anak tangga, bunyi dering dan bel lift. Terbukti pada SATU cerita (run 51024907646); cerita kedua belum (server penuh/kuota).
- Cap: "SOROT / MISTERI" dua baris dalam kotak, "SENTER" merah miring memotong sudut kanan bawah.
- Uji Gemini teks Senter memakan jatah yang sama dengan Satir: maksimal satu uji per hari sampai kunci per profil ada.
- Belum: uji Gemini dengan cerita lain, naskah tahap 3 (cabang `fitur/gaya-senter`, belum diuji video nyata), autopilot Senter (butuh izin pemilik terpisah, belum diaktifkan). Menunggu: ketajaman naskah (alur, cerita, pilihan kata).

## Keputusan penting dari `KOMUNIKASI-DEV.md`
- Kontrak data gaya baru lewat `story.json` (`adegan[]`, `kata[]`, dll.). Satir/Worker/jadwal tidak diubah sepihak.
- Benchmark 3D ditutup. Renderer: Three.js + Chromium SwiftShader, render 720x1280 lalu upscale ke 1080x1920. Blender Cycles CPU tidak dipakai (±82 menit per 100 dtk). Canvas 2.5D opsi terbatas.
- Peristiwa 3D: `adegan.data.tigaD.peristiwa[]`, waktu lewat indeks kata. Prototipe 3D awal ditolak pemilik (visual).
- Arah 3D sekarang: pengetahuan sehari-hari lewat komedi benda, narator + benda (dua suara; tiga suara belum didukung), fakta harus akurat.

## Belum ada / risiko
- Pemeriksa fakta independen, tes otomatis, gambar benda baru di mesin Senter (daftar 24 benda), fase "belajar dari penonton", multi-akun.
- Kuota Gemini gratis: teks reset ±15.00 WIB, TTS ±10/hari. 429/503 = kendala kuota/server, bukan bug.

## Daftar cabang (per 21 Des 22.45; sembilan cabang lama yang sudah di main telah dihapus)
| Status | Cabang |
|---|---|
| Lama (14-19 Des), riwayat berbeda dari main; kemungkinan sudah masuk lewat squash, BELUM dipastikan; jangan dihapus dulu | `autopilot`, `feature/naskah`, `keseharian`, `perbaiki-selaras`, `uji-mulut-variasi`, `variasi-visual` |
| Aktif, Dev 1 | `fitur/gaya-senter` (tahap 3, belum merge). `fitur/naskah-manual` dan `fitur/senter-peristiwa` sudah masuk main (belum dihapus; penghapusan menunggu izin pemilik) |
| Aktif/eksperimen, Dev 2 | `fitur/gaya-3d`, `fitur/gaya-3d-cerita-utuh`, `revisi/3d-cerita-visual`, `uji/3d-optimasi`, `uji/3d-representatif`, `docs/penyelarasan-dev-visual` |

Berkas sementara: `studio-v8/contoh/senter-3d/` (paket pembanding Senter untuk Dev 2; boleh dihapus setelah Dev 2 selesai, atas izin pemilik).
