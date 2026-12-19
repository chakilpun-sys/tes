# Catatan riset (referensi sebelum membuat, menambah, atau merevisi gaya)

**Aturan kerja (disepakati pemilik, 19 Des 2026):** sebelum membuat, menambah, atau merevisi gaya, riset dulu dari banyak sumber
(panduan pembuat konten, dokumentasi resmi, proyek serupa di GitHub). Ambil yang bisa diterapkan, catat di sini, baru kerjakan.
Tujuannya mengurangi uji yang gagal. Bila nanti butuh referensi lagi, tengok sekitar dulu seperti ini.

## Riset 1 — gaya cerita seram (Senter/Bayang), 19 Des 2026
Pemicu: uji Senter dengan suara asli ditolak pemilik (visual membosankan, naskah abstrak tanpa klimaks/twist, narator datar, SFX tak terdengar).

### Penyebab di sistem kita (diukur)
- Naskah: prompt sudah meminta puncak dan twist, tetapi tidak ada pemeriksa yang memaksa.
- Suara: `tekan` dan `jeda` dari naskah tidak pernah sampai ke mesin suara (TTS hanya menerima teks polos).
- SFX: suara latar ±25-29 dB di bawah narasi (panduan: 12-18 dB); efek ditaruh di awal kalimat sehingga tertutup suara narator;
  dengung/detak sebagian besar bass (<250 Hz) yang tidak terdengar di speaker HP.
- Visual: 9 adegan 6-13 dtk, diam.

### Rujukan dan yang diambil
- **kros-create/horror-repo** (GitHub; `story/horror-craft.md`, `story/story-structures.md`, `sound/sound-design.md`):
  - Tangga eskalasi: normal → aneh → salah → personal → tak bisa lari. Satu detail janggal per adegan.
  - Twist diberi petunjuk minimal 2 kali sebelumnya. Akhir: loop (kalimat terakhir mengulang yang pertama dengan makna baru),
    narator ternyata ancamannya, pintu dibiarkan terbuka, bukti kecil. Hindari "ternyata mimpi" dan ceramah.
  - Struktur 2-3 menit: hook 8 dtk, dunia normal, keanehan 1, keanehan 2 (lebih besar), aturan/penemuan, titik tak bisa kembali,
    pengungkapan, gambar penutup. 12-20 adegan 7-10 dtk (versi 30-60 dtk: 6-10 adegan 4-6 dtk).
  - Suara: tenang, rendah, stabil, tidak berteriak; 2,0-2,6 kata/dtk; jeda ±0,5 dtk setelah kalimat paling seram.
  - Mix: latar 12-18 dB di bawah narasi, efek kecil 6-10 dB di bawah, hentakan maks 1 per video dan tidak lebih keras dari narasi;
    minimal dua momen hening (sebelum keanehan pertama dipastikan dan sebelum pengungkapan).
- **satyalaxminarasimha/AI_Video_Generator** (GitHub): cerita Gemini lewat tulis → kritik → revisi; rencana per shot (emosi, aksi,
  gerak kamera, efek suara, bobot durasi); gerak kamera dorong/tarik/geser/miring/goyang/diam menggantikan satu zoom berulang.
- **Gemini TTS (dokumentasi resmi Google)**: tag di dalam teks (bisik, desah, napas, terkesiap, jeda pendek/panjang), penekanan
  dengan HURUF KAPITAL, bahasa Indonesia didukung, tag ditulis dalam bahasa Inggris. Dua format tag di dokumen ([..] dan <..>): uji dulu.
- **Gambar AI gratis**: generasi gambar Gemini tidak tersedia di tier gratis API (dokumen harga resmi). Tetap pakai gambar kode sendiri.
- **MoneyPrinterTurbo** (proyek paling populer): menempel video stok, tanpa lapisan tempo adegan/narasi; tidak cocok ditiru.

### Urutan perbaikan yang disepakati
1. SFX dan volume (kode saja) → 2. tag suara (uji satu suara dulu) → 3. naskah: kritik-revisi + pemeriksa twist → 4. visual: gerak kamera,
objek besar, luar senter redup, adegan lebih pendek. Tiap tahap diuji satu produksi Senter; satir dan jadwal 19.00 tidak disentuh.
