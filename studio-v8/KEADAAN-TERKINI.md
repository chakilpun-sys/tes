# Keadaan Terkini Studio V8 (dirapikan 21 Desember 2026, 22.10 WIB)

Ringkasan agar sesi baru cepat paham. Sumber kebenaran tetap `RIWAYAT.md` dan `KOMUNIKASI-DEV.md` (tidak diubah, tidak ada yang dihapus). Baca ringkasan ini dulu, lalu bagian bawah kedua berkas itu.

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
- Belum: naskah tahap 3 (cabang `fitur/gaya-senter`, belum diuji video nyata), visual yang menceritakan peristiwa (arah disetujui, daftar aksi 2D belum diajukan), autopilot Senter (butuh izin pemilik terpisah).
- Jalur naskah manual (`setelan.naskahFile`) ada di cabang `fitur/naskah-manual`, belum di main.

## Keputusan penting dari `KOMUNIKASI-DEV.md`
- Kontrak data gaya baru lewat `story.json` (`adegan[]`, `kata[]`, dll.). Satir/Worker/jadwal tidak diubah sepihak.
- Benchmark 3D ditutup. Renderer: Three.js + Chromium SwiftShader, render 720x1280 lalu upscale ke 1080x1920. Blender Cycles CPU tidak dipakai (±82 menit per 100 dtk). Canvas 2.5D opsi terbatas.
- Peristiwa 3D: `adegan.data.tigaD.peristiwa[]`, waktu lewat indeks kata. Prototipe 3D awal ditolak pemilik (visual).
- Arah 3D sekarang: pengetahuan sehari-hari lewat komedi benda, narator + benda (dua suara; tiga suara belum didukung), fakta harus akurat.

## Belum ada / risiko
- Pemeriksa fakta independen, tes otomatis, gambar benda baru di mesin Senter (daftar 24 benda), fase "belajar dari penonton", multi-akun.
- Kuota Gemini gratis: teks reset ±15.00 WIB, TTS ±10/hari. 429/503 = kendala kuota/server, bukan bug.

## Daftar cabang (per 21 Des 22.10; tidak ada yang dihapus)
Hitungan "unik" = commit yang belum ada di main.

| Status | Cabang |
|---|---|
| Isinya sudah di main (unik 0), aman dipertimbangkan untuk dihapus oleh pemilik | `durasi-panjang`, `perbaiki-selaras2`, `perbaiki-selaras3`, `perbaiki-selaras4`, `senter-nada`, `senter-suara`, `setelan-lipat`, `uji-posting`, `uji-selaras-pemeriksa` |
| Lama (14-19 Des), riwayat berbeda dari main; kemungkinan sudah masuk lewat squash, BELUM dipastikan | `autopilot`, `feature/naskah`, `keseharian`, `perbaiki-selaras`, `uji-mulut-variasi`, `variasi-visual` |
| Aktif, Dev 1 | `fitur/gaya-senter` (tahap 3, belum merge), `fitur/naskah-manual` (belum merge) |
| Aktif/eksperimen, Dev 2 (jangan dihapus atau digabung tanpa izin) | `fitur/gaya-3d`, `fitur/gaya-3d-cerita-utuh`, `revisi/3d-cerita-visual`, `uji/3d-optimasi`, `uji/3d-representatif`, `docs/penyelarasan-dev-visual` |

Berkas sementara: `studio-v8/contoh/senter-3d/` (paket pembanding Senter untuk Dev 2; boleh dihapus setelah Dev 2 selesai, atas izin pemilik).
