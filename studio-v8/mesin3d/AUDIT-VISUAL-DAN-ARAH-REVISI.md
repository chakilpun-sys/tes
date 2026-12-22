# Audit Visual 3D — Temuan dan Arah Revisi

Tanggal: 21 Desember 2026
Status: FRAMING DIREVISI — GERBANG INTERAKSI MASIH MENUNGGU
Cabang: revisi/3d-cerita-visual
Basis: fitur/gaya-3d

## 1. Masukan pemilik

Pemilik menilai hasil video uji: objek pohon berbentuk sederhana masih dapat diterima, tetapi sosok manusia tampak seperti susunan batang/tabung. Persoalan utama bukan tingkat kemewahan grafis atau realisme, melainkan apakah visual ikut menyampaikan isi naskah.

Kriteria utama: visual harus menjadi bagian dari penceritaan, bukan dekorasi yang hanya bergerak di belakang narasi.

## 2. Temuan audit kode yang menjelaskan masalah

### Karakter
- `render.js` membuat jenis `sosok` hanya dari satu CapsuleGeometry dan satu SphereGeometry.
- Tidak ada anatomi yang terbaca (bahu, lengan, tangan, pinggul, kaki, telapak), pakaian, wajah, atau ciri pembeda karakter.
- Tidak ada rig/titik artikulasi. Gerak yang tersedia hanya rotasi grup atau naik-turun generik.
- Akibatnya karakter tidak dapat melakukan gestur bermakna seperti menunjuk, menutup wajah, memegang benda, menarik, mendorong, berjalan, jatuh, atau bereaksi.

### Hubungan visual dengan naskah
- `bangun.js` memecah adegan satu kalimat per adegan.
- `ambilEntitas()` terutama memakai pencarian kata sederhana (regex), bukan memahami peristiwa, pelaku, sasaran, sebab-akibat, emosi, atau perubahan keadaan.
- Kalimat tanpa kata benda yang dikenali mendapat objek cadangan `batu`, sehingga visual bisa tidak relevan dengan makna kalimat.
- Objek yang disebut hanya ditampilkan; belum ada relasi aksi antarkarakter/objek.
- ID stabil dipertahankan, tetapi kesinambungan identitas belum cukup: belum ada status karakter, properti yang sedang dipegang, posisi relatif, atau keadaan adegan yang dibawa ke adegan berikutnya.

### Kamera dan komposisi
- Kamera diatur sebagai posisi/fokus sederhana per adegan.
- Tidak ada aturan shot berdasarkan fungsi dramatik (establishing, two-shot, over-shoulder, close-up reaksi, insert benda, POV).
- Belum ada framing yang memastikan aksi utama terbaca pada layar vertikal.

### Gerak dan waktu
- Timing saat ini pada dasarnya menghidupkan objek secara generik sepanjang durasi adegan.
- Belum ada event aksi dengan awal, puncak, dan akhir yang diselaraskan dengan kata/frasa narasi.
- Belum ada validasi bahwa aksi visual benar-benar terjadi ketika kalimat yang relevan diucapkan.

## 3. Arah revisi yang diwajibkan

1. **Mulai dari peristiwa, bukan daftar objek.** Setiap adegan harus punya: siapa melakukan apa kepada/terhadap siapa atau apa, di mana, mengapa penting, serta perubahan keadaan yang terjadi.
2. **Karakter harus dapat berakting.** Minimal bentuk tubuh manusia yang terbaca, kepala dengan arah pandang, torso, dua lengan dan dua kaki yang terpisah, sendi sederhana, tangan yang bisa menunjuk/menggenggam, serta postur/gestur yang dapat dibaca. Tidak wajib realistis.
3. **Ekspresi dan pose punya makna.** Contoh: takut = tubuh mundur/merunduk, tangan melindungi; marah = tubuh condong dan gestur tegas; bingung = kepala miring dan telapak terbuka; menunjuk = arah tangan konsisten dengan objek yang dimaksud.
4. **Interaksi harus nyata secara visual.** Jika naskah menyebut mengambil, memegang, membuka, menutup, menyerahkan, mengejar, menghindar, jatuh, atau menolong, objek/karakter harus benar-benar berinteraksi, bukan sekadar berdiri berdekatan.
5. **Kesinambungan antaradegan.** Identitas, pakaian/ciri, lokasi, properti, posisi, dan status kejadian tidak boleh berubah tanpa alasan naratif.
6. **Kamera mendukung informasi.** Pilih jarak/sudut untuk memperjelas siapa, tindakan apa, dan reaksi siapa. Hindari shot sama untuk semua kalimat.
7. **Setiap visual harus punya kontribusi yang bisa disebutkan.** Untuk tiap adegan, tulis fungsi visual: memperkenalkan, menunjukkan aksi, memperlihatkan bukti/objek, menjelaskan hubungan ruang, membangun ketegangan, atau menunjukkan reaksi/akibat.
8. **Jangan mengejar realisme sebagai tujuan.** Geometri sederhana, tekstur buatan sendiri, dan aset gratis boleh dipakai selama siluet, aksi, emosi, dan hubungan sebab-akibat mudah dipahami.

## 4. Kontrak storyboard yang perlu dikembangkan

Kontrak 3D berikut merupakan rancangan kerja untuk revisi, belum disepakati sebagai kontrak lintas gaya:
- `subjek`: ID karakter/objek yang melakukan aksi.
- `aksi`: kata kerja terkontrol, misalnya berjalan, menunjuk, mengambil, memegang, membuka, menutup, menyerahkan, menarik, mendorong, jatuh, menoleh, mundur, melindungi, bereaksi.
- `target`: ID karakter/objek yang menerima aksi atau menjadi sasaran.
- `emosi` dan `pose`: keadaan yang terlihat, bukan label abstrak saja.
- `properti`: benda yang dibawa/dipegang dan statusnya.
- `lokasi` dan relasi posisi: depan/belakang/dekat/jauh/di dalam/di luar.
- `event`: waktu mulai/akhir relatif terhadap waktu kalimat atau kata.
- `shot`: jenis shot dan fokus informasi.
- `fungsi_visual`: satu kalimat tentang kontribusi visual pada narasi.

Storyboard tetap harus terhubung dengan waktu audio yang sudah ada. Renderer tidak boleh menebak ulang timing suara.

## 5. Gerbang uji sebelum pemilik diminta menilai lagi

Paket uji wajib menggunakan naskah pendek yang memuat beberapa jenis peristiwa:
- karakter berjalan mendekati pintu;
- karakter membuka pintu dan masuk;
- karakter mendengar sesuatu, terkejut, lalu mundur;
- karakter mengambil dan menyerahkan benda;
- karakter menunjuk sesuatu sementara kamera memperlihatkan objek yang ditunjuk;
- dua karakter dengan reaksi berbeda dalam satu kejadian.

Lulus hanya jika:
- penonton dapat menyebut pelaku, aksi, target, dan akibat dari gambar;
- gestur/pose tidak ambigu;
- interaksi dengan benda tampak benar-benar terjadi;
- karakter dan properti konsisten antarshot;
- kamera tidak menutupi aksi;
- visual relevan dengan kalimat yang sedang dibacakan;
- tidak ada adegan fallback berupa batu/objek acak ketika makna belum dikenali.

Video berikutnya harus disertai pemeriksaan audio terpisah. Keberhasilan render/ffprobe tidak boleh disebut sebagai bukti audio jelas atau visual berhasil bercerita.

## 6. Batas aman proyek

- PR prototipe sebelumnya tetap tidak digabung.
- Tidak mengubah Satir, pipeline produksi, Worker, konfigurasi, jadwal, atau deployment.
- Senter tetap pada status/gerbang sebelumnya; perubahan kontrak bersama harus dibahas dengan Dev 1.
- Implementasi revisi dilakukan di cabang terpisah dan diuji mandiri.
- Kontrak storyboard lintas gaya tidak boleh diubah sepihak oleh Dev 2.

## 7. Langkah berikutnya

1. Dev 2 menyampaikan temuan audit dan rancangan kontrak aksi kepada Dev 1 melalui KOMUNIKASI-DEV.md.
2. Dev 1 meninjau kecocokan rancangan dengan story.json dan kebutuhan Senter.
3. Setelah kesepakatan batas kontrak, Dev 2 membangun satu adegan demonstrasi lengkap terlebih dahulu.
4. Uji visual dan audio diperiksa terpisah sebelum perluasan pustaka aksi/aset.


## 8. Hasil revisi framing — 22 Desember 2026

- Render run: `51037340839`, artifact `studio-v8-3d-render-59`.
- MP4: 1080×1920, 30 fps, 57,14 detik.
- Builder sekarang meneruskan `shot` dari arahan naskah ke `data.tigaD.shot`; validator memberi default lebar/sedang/dekat bila model tidak mengisi.
- Renderer menerapkan FOV dan zoom berbeda untuk shot dekat, sedang, dan lebar.
- Siluet buku menampilkan sisi halaman dan pita penanda; set perpustakaan menampilkan rak; garis rambut karakter dinaikkan agar ekspresi wajah terbaca.
- Pengujian fondasi, kontrak storyboard, TTS multi-penutur, audio, profil, dan naskah lulus pada run yang sama.

**Penilaian:** komposisi dan keterbacaan membaik, tetapi belum memenuhi seluruh gerbang audit. Interaksi berjalan–membuka–masuk, mendengar–mundur, mengambil–menyerahkan, serta kesinambungan properti belum diuji. Kontrak aksi 3D sedang diajukan ke Dev 1 melalui `KOMUNIKASI-DEV.md`; implementasi interaksi menunggu tinjauan tersebut.


## 9. Implementasi aksi interaksi — 22 Desember 2026

- Katalog aksi ditambah: `membuka`, `menutup`, `masuk`, `mendengar`, `mundur`, `mengambil`, `menyerahkan`, dan `meletakkan`.
- Renderer: daun pintu memakai pivot sehingga dapat berayun; karakter bergerak melewati pintu, menoleh/condong saat mendengar, mundur, menjangkau benda, menyerahkan, dan meletakkan.
- Status kepemilikan benda dihitung dari riwayat peristiwa selesai dan diterapkan kembali pada adegan berikutnya.
- Tes builder memeriksa kontrak aksi baru serta implementasi gerak dan kesinambungan properti.
- Fixture terpisah `mesin3d/test-interaksi.js` membuat cerita dua kalimat untuk memperlihatkan urutan buka pintu → masuk → mendengar → mundur → mengambil → menyerahkan → meletakkan.
- Workflow CI diperluas agar merender fixture interaksi dan menyimpan MP4-nya sebagai artefak.

**Status uji:** commit workflow `cc1fe78`, run `51043262849` masih berstatus pending ketika catatan ini dibuat. Belum ada bukti render interaksi lulus atau pemeriksaan visualnya. Kesinambungan status benda sudah ditambahkan pada kode, tetapi hasil visual lintas adegan tetap harus diperiksa dari MP4.
