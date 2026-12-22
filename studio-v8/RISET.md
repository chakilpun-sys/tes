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

## Masukan auditor luar (19 Des 2026, malam) — bahan untuk tahap 3 dan 4, BELUM dikerjakan
Sumber: balasan auditor atas 3 pertanyaan (suara, naskah, visual). Belum diverifikasi ulang oleh kita (tautan dokumentasi dan klaim Piper/Kokoro perlu dicek saat dipakai).
- SUARA: (a) segmen bisik DIPISAH sebagai satu panggilan TTS sendiri dengan gaya bisik eksplisit (close-mic, breathy, extremely quiet), bukan tag di dalam kalimat panjang; auditor sendiri bilang tidak ada jaminan. (b) gaya per segmen (pembukaan tenang → kejanggalan pelan → ancaman lebih cepat → klimaks tegas → twist pelan dingin); kontras lebih penting daripada semua dramatis. (c) preset FFmpeg sederhana per jenis (normal/tegang/bisik); filter tidak bisa mengubah suara biasa jadi bisikan sungguhan. (d) Piper (ada model Indonesia? perlu dicek, dan lisensi per model) hanya untuk uji pembanding; Kokoro dan XTTS-v2 tidak mendukung Indonesia (perlu dicek).
- NASKAH: satu panggilan: kerangka internal + naskah + pemeriksaan mandiri 5 kriteria (hook, koherensi, eskalasi, klimaks, twist yang menjelaskan ulang kejadian dengan petunjuk sebelumnya); struktur waktu ±100 dtk: hook 0-8, setup 8-25, eskalasi 25-50, klimaks 50-75, twist 75-95, aftershock 95-100; sebab-akibat (bukan sekadar urutan); 1 tokoh, maks 2 lokasi, 1 konflik. Validator kode hanya untuk jumlah kata, kalimat, lokasi/tokoh, dialog panjang, durasi; JANGAN mendeteksi twist lewat kata "ternyata". Twist tidak wajib untuk semua gaya (tapi pemilik minta twist untuk Senter). Bandingkan ±10 cerita sebelum/sesudah (hati-hati kuota Gemini).
- VISUAL: objek utama 25-40% tinggi frame (close-up 45-60%); kamera: zoom pelan 1.00→1.08, pan 2-4%, goyang kecil 0,2-0,5% selama 0,2-0,5 dtk hanya saat kejutan; transformasi pada seluruh grup, bukan per objek; parallax 3 lapis (1x/1,5x/2x); senter: cahaya ambient 5-12%, tepi lembut bertahap, kabut tipis; durasi shot 2-8 dtk menurut fungsi, 14-20 shot per 100 dtk; kamera menjaga adegan hidup tanpa ganti gambar.
- URUTAN dari auditor: naskah → suara → visual, satu variabel sekali, ukur sebelum/sesudah. (Suara sudah kita kerjakan lebih dulu.)

## Jawaban lanjutan auditor (19 Des 2026, malam) — bahan tahap 3/4, BELUM dikerjakan
- BISIKAN: dokumentasi Gemini memang menyebut "whispering" sebagai gaya dan tag; tidak ada bukti uji akustik. Saran uji pertama: SATU kalimat pendek, satu panggilan TTS, voice sama, gaya bisik di `speech_metadata.style` (mis. "Whispering, nervous, breathy, intimate, very quiet delivery"), bandingkan dengan gaya normal pada kenyaringan yang DISAMAKAN; berhasil bila ada karakter bisik (berangin, dekat, kurang bernada), bukan hanya pelan. Bila gagal: tetap satu panggilan TTS per video, andalkan jeda dan prosodi. (Catatan kita: percobaan 19 Des memakai gaya satu panggilan untuk seluruh cerita + tag; uji kalimat tunggal berstyle bisik BELUM pernah dilakukan.)
- KESINAMBUNGAN SUARA bila multi-segmen: voice sama, persona singkat sama, normalisasi ringan per segmen (jangan memaksa dinamika sama), jeda 100-200 ms (bukan crossfade panjang, mengganggu Whisper), EQ/kompresi global sesudah gabung, Whisper dijalankan pada audio gabungan akhir.
- UJI MUTU NASKAH: 5 premis x 2 kondisi (prompt lama vs struktur baru) = 10 cerita; premis sama; penilai (pemilik) tidak tahu mana yang lama/baru, urutan diacak; rubrik 0-2 untuk hook, koherensi, eskalasi, klimaks, twist (maks 10); lihat per kriteria, bukan hanya total; lima cerita per kondisi = uji awal, bukan bukti.
- PIPER: model `id_ID-news_tts-medium` ada (22,05 kHz, ±63 MB, satu penutur) tetapi datasetnya CC BY-NC-SA 4.0 (nonkomersial, atribusi, share-alike); repositori Piper lama diarsipkan Okt 2025 (lanjut di OHF-Voice/piper1-gpl). Putusan: hanya pembanding, BUKAN mesin produksi (belum diverifikasi sendiri oleh kita).
- VISUAL: prioritas objek terbaca di HP > ambient 5-12% > zoom 1.00-1.08 > pan 2-3%; parallax ditunda; durasi shot 4-7 dtk normal, 2-4 detail, 2-5 klimaks; jangan semua gerakan di semua shot, sebagian statis.
- URUTAN auditor: naskah (10 cerita) → uji bisik satu kalimat → kesinambungan suara → visual → parallax terakhir.

## Repo privat `studio-referensi` (diperiksa 19 Des 2026, malam) — hanya ide, tanpa salinan
- Isi: salinan template agen, kantor 3D, dan catatan alat suara dari karya pihak lain (lisensi nonkomersial, kredit wajib). Hampir semuanya tidak relevan untuk Studio v8.
- ATURAN PEMILIK: tidak memakai nama atau karya orang lain di proyek ini. Maka TIDAK ada teks, kode, atau berkas dari repo itu yang disalin ke Studio v8. Yang dicatat hanya gagasan umum.
- Gagasan umum yang dicatat (untuk tahap "verifikasi fakta" yang ditunda): pemeriksa fakta berbentuk tabel per klaim: kutipan klaim persis, status (cocok / salah / tidak bersumber / perlu konteks), sumber, catatan; pemeriksa hanya melapor, tidak memperbaiki naskah. Kita tulis sendiri dengan kata-kata dan aturan kita.
- earshot (alat efek suara): tidak dipasang; efek suara kita sudah dibuat dari kode sendiri.

## Riset 2 — bersaing di video pendek (22 Des 2026, untuk Senter)
- Pembuka: beberapa sumber (vidIQ, quso.ai, Shortimize) sepakat kehilangan penonton terbesar ada di ±3 detik pertama; bingkai pertama, kalimat pertama, dan tulisan layar harus langsung jelas. Kartu judul dan logo pembuka merugikan.
- Terukur pada video kita ("Telepon Dinding"): 3,5 detik pertama hampir gelap, tulisan hanya nama benda, kalimat pertama perkenalan. Diperbaiki.
- Durasi: sumber menyebut 15-35 dtk paling aman, cerita bisa 60-90 dtk bila pembuka kuat; tidak ada satu angka resmi. Keputusan durasi Senter (sekarang target 90-120 dtk) ada pada pemilik; di bawah 90 dtk juga lolos batas Reels lewat API.
- YouTube (kebijakan "inauthentic content", diperjelas Juli 2026): video yang terasa memakai satu cetakan atau mudah diganti-ganti bisa membuat SELURUH kanal tidak dimonetisasi; alat AI sendiri tidak dilarang. Karena itu cerita memakai 7 pola bergilir dan contoh bergilir. Risiko tetap ada; peninjauan manusia sebelum tayang membantu.
