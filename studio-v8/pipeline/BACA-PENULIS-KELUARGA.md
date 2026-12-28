# Penulis cerita Keluarga Karin (akun Pojok Bersuara)

Membuat naskah film 75-90 detik sendiri: ide -> kerangka -> dua draf -> penyunting -> juri -> sutradara -> mesin 3D -> mata kedua -> naskah film (`film: true`) yang langsung bisa direkam dan dirender.

## Berkas
| Berkas | Isi |
|---|---|
| `ide-keluarga.js` | bank ide, giliran tokoh dan pencerita, musim, ingatan keluarga, ide ketikan pemilik |
| `naskah-keluarga.js` | urutan kerja, perintah tiap tahap, simpanan sementara, batas panggilan |
| `alur-keluarga.js` | cara membangun alur: lima pola, peran kalimat, ukuran yang dihitung kode, versi yang sengaja dirusak |
| `gaya-keluarga.js` | suara khas tiap benda pencerita, bahasa rumah, irama; contoh dan bedahnya dari gudang |
| `mirip-keluarga.js` | naskah baru tidak boleh menjiplak episode yang sudah ada |
| `juri-keluarga.js`, `uji-juri.js` | juri yang membandingkan dengan patokan, dan kalibrasinya |
| `kejadian-keluarga.js` | keadaan dan perbuatan yang BISA digambar, dicocokkan dengan kata di kalimat |
| `tampak-keluarga.js` | membaca potongan JADI: siapa yang benar-benar terlihat, geraknya, barang di tangannya, langitnya. Dasar semua penilaian "gambar cocok dengan kalimat" |
| `bidikan-keluarga.js`, `bidikan-kejadian.js` | perpustakaan bidikan siap pakai dan titik tiap tempat |
| `rakit-keluarga.js` | pilihan AI -> naskah film; membetulkan yang bisa dibetulkan tanpa AI |
| `periksa-keluarga.js` | aturan bahasa, durasi, sambungan, isi aman, benda terlihat, variasi, mesin 3D |
| `mata-keluarga.js` | mata kedua: AI menyebut apa yang terlihat tanpa diberi tahu kalimatnya |
| `judul-keluarga.js` | judul yang tidak membocorkan, caption, daftar tagar yang diizinkan |
| `nada-keluarga.js` | daftar nada pencerita dan tokoh (tergabung ke `suara-rumah.js`) |
| `uji-keluarga.js` | penguji tanpa jaringan |

## Cara kerja
1. **Ide**: `siapkanIde` memilih dari bank yang belum dipakai (catatan Worker `ideDipakai:3d`). Karin tokoh utama 2 dari 6, tokoh dan pencerita tidak berulang berdekatan, ide bermusim hanya keluar pada musimnya, ide seri bertanggal ditahan. Sisa bank kurang dari 6: 12 ide baru diminta, yang mirip dibuang.
2. **Kerangka** (1 panggilan): memilih satu dari lima pola alur, tiap langkah punya sebab dan bisa digambar. Petunjuk yang sudah jawabannya, atau puncak yang kebetulan: diminta sekali lagi dengan kritiknya.
3. **Dua draf** (1), **penyunting** (1). Tiap kalimat membawa `peran` (masalah, usaha, akibat, petunjuk, kejutan, penutup, ...) dan `lihat` (apa yang terlihat). Pemeriksa kode: bahasa, alur, kemiripan. Yang salah diperbaiki paling banyak 2 kali, lalu ditulis ulang satu kali.
4. **Juri** (1): lihat di bawah. Tidak lolos: kalimat yang ditunjuk diperbaiki, dinilai lagi, lalu ditulis ulang dari kerangka satu kali.
5. **Sutradara** (1): AI memilih nama bidikan, orang, gerak, wajah, dan barang dari daftar. AI tidak pernah menulis koordinat. Tiap kalimat di perintahnya membawa `WAJIB KELIHATAN` (dari `kejadian-keluarga.js`) dan `saran` (gambar pilihan perakit sendiri). Jawabannya dinilai lagi tanpa AI, lihat bagian di bawah.
6. **Mesin 3D** (tanpa kuota): tembusan dan perabot diperiksa. Yang salah digeser, geraknya dilepas, atau bidikannya diganti.
7. **Mata kedua** (1): semua potongan digambar kecil di satu dua lembar; AI menyebut yang terlihat, kode mencocokkan dengan kalimatnya. Lebih dari 3 kalimat tidak terbaca = gambarnya diperbaiki atau dibatalkan; pilihan bidikan yang ditolak disimpan sebagai `gambarGagal` di `gagal-N.json`.
8. Masih cacat = **dibatalkan** dengan pesan yang jelas di bot. Tidak ada naskah cacat yang diloloskan.

Lancar = 6 panggilan, paling banyak 20 (`MAKS_PANGGILAN`), semuanya dalam 35 menit. Server ramai ditunggu paling banyak 3 kali per tahap. Hasil tiap tahap disimpan di `.cache/keluarga-<job>.json`: pekerjaan yang sama diulang dari tahap terakhir. Kunci Gemini akun ini sendiri (`GEMINI_API_KEY_3D`), tanpa cadangan. Kutipan naskah ditutup di catatan Actions; catatan lengkapnya ada di berkas pemeriksaan di repo privat.

## Gambar harus menunjukkan kalimatnya (tanpa AI)
Yang dinilai selalu potongan jadinya, bukan permintaannya: permintaan bisa berubah di jalan (gerak yang dilarang untuk Karin dilepas, `dekat` menghilangkan lompatan, langit tidak masuk bingkai).
- `kejadian-keluarga.js` membaca kalimat: keadaan (`KEADAAN`), perbuatan dan pelakunya (`PERBUATAN`), perasaan (`RASA` di `tampak-keluarga.js`), "semua orang". `periksaKejadian` menagihnya ke potongan jadi.
- `rakit-keluarga.js`: `calon` = semua gambar yang masuk akal untuk satu kalimat; `nilai` = seberapa banyak isi kalimat yang terlihat; `bawaan` = yang nilainya tertinggi. Dipakai untuk kalimat tanpa pilihan, pilihan yang ditolak pemeriksa, dan `hidupkan` (orang yang cuma berdiri diganti bila ada yang jelas lebih baik). `lengkapi` memberi gambar kedua untuk anak kalimat kedua.
- Kata kerja tanpa gerak di mesin masuk `TAK_BISA`: penulisnya diminta mengubah kalimat, bukan digambar asal.
- **Menambah kata kerja**: satu baris di `PERBUATAN` (`id`, `kata`, `guna`, `g` = geraknya atau `bidikan`), lalu ciri terlihatnya di `LAKU` (`tampak-keluarga.js`). Pastikan naskah tulisan tangan di gudang tidak ikut dituduh.

## Juri dan kalibrasinya
Juri membaca empat naskah tanpa tahu mana yang mana: naskah baru, satu episode bagus, satu naskah buruk (n1/n2), satu episode bagus yang sengaja dirusak. Dia memberi nilai per aspek dan membaca alurnya (kejutan di kalimat berapa, mulai mana sudah tertebak, petunjuknya mana, kalimat mana tanpa sebab, penutupnya menagih apa). Juri yang tidak bisa membedakan patokannya, atau tidak mengutip kalimat yang dikritik, jawabannya dibuang.
- Patokan di gudang: `contoh/patokan-juri.json` (lima episode yang dinilai pemilik bagus beserta peran tiap kalimat dan bedahnya, dan n1/n2).
- **Kalibrasi wajib**: `contoh/kalibrasi-juri.json` di gudang. Tanpa itu, atau bila perintah juri, batas, atau patokannya berubah, penulis menolak bekerja. Jalankan workflow Produksi mode `naskah` dengan setelan `{"profil":"3d","kalibrasiJuri":true}` (10 panggilan, paling banyak 16), lalu salin `keluaran/uji-naskah/kalibrasi-juri.json` dari berkas pemeriksaan ke gudang.
- Tidak lulus: `kalibrasi-jawaban.json` berisi semua jawaban juri. Batas (`LULUS`) bisa ditimbang ulang tanpa panggilan: `node pipeline/uji-juri.js --jawaban kalibrasi-jawaban.json`. Kalau perintahnya diubah, kalibrasi diulang dengan Gemini.
- `node pipeline/uji-juri.js` = tabel hitungan kode untuk semua patokan dan versi rusaknya (tanpa Gemini).
- Mengganti patokan: tambah `peran` (satu untuk tiap kalimat) dan `bedah`; hitungan kodenya harus 9 ke atas.

## Aturan yang dijaga pemeriksa
19-34 kalimat, 138-186 kata, 70-89,5 detik, paling panjang 13 kata per kalimat; yang berucap hanya pencerita + SATU tokoh (3-7 ucapan, paling panjang 9 kata); paling banyak 4 tempat, sebagian besar di rumah; pindah tempat/waktu wajib kata sambung; kata sambung yang sama paling banyak dua kali dan tidak berurutan; tanpa kata buku, puitis, ejekan, merek, agama, kekerasan; benda dan orang yang disebut harus terlihat (kecuali yang sedang dicari atau tidak ada); bidikan tidak kembar berturut-turut; gambar rata-rata 1,6-3,3 detik.
Alur (`BATAS` di `alur-keluarga.js`): masalah di dua kalimat pertama; minimal 3 usaha dan 60 persen babaknya berbuah akibat; petunjuk minimal 4 kalimat sebelum kejutan; kejutan di 55-95 persen cerita lalu masih ada putaran terakhir; tiga kalimat terakhir menagih sesuatu dari paruh awal; minimal separuh kalimat pencerita menyebut sebab, akibat, atau kebalikan (diminta diperbaiki; baru menahan di bawah 30 persen, karena dua cerita suntingan yang enak pun 32-35 persen); urutan waktu saja paling banyak 24 persen; tidak ada yang "tiba-tiba".

## Menambah ide
Satu baris `I(...)` di `ide-keluarga.js` (keterangan kolom di kepala berkas). Lalu `node -e "console.log(require('./pipeline/ide-keluarga').periksaBank())"` harus `[]`. Ide yang episodenya dibuat dengan tangan: tulis id-nya di daftar di bawah `LAMA`. Kalau naskahnya bernama `contoh/film-<id>.json` di gudang, idenya otomatis tidak dipilih lagi.

## Menambah bidikan, tempat, barang
- Bidikan: `bid({...})` di `bidikan-keluarga.js`. Isi `guna` dibaca AI, jadi tulis kapan dipakai. `isi_kulkas` juga bisa memperlihatkan barang kecil di raknya (`"barang": "garam", "jumlah": 2`).
- Tempat: satu entri `TEMPAT` (pusat, sisi, pintu, lewat, sorot, duduk, luas) + `RINTANG`; semua bidikan umum langsung berlaku. Sekarang 13 tempat (kamar mandi, pos ronda, rumah Nenek, dan pasar sudah masuk). Ide yang tempatnya belum ada otomatis ditahan sampai entrinya diisi.
- Barang: nama di `BARANG`/`PEGANG`/`BAWA`, ukuran di `UKUR`, kata pemicunya di `KATA_BENDA`; hapus dari `TAK_BISA` bila gambarnya sudah ada.
- Sesudahnya wajib: `node alat/periksa-bidikan.js` (semua bidikan x semua pencerita, harus 0 masalah) dan LIHAT gambarnya: `node alat/lembar-bidikan.js <folder> "tempat"`. Keduanya butuh `MODUL3D`.
- Bidikan tempat orang menyentuh perabot atau pencerita (`SENTUH`, `TENGOK` di `bidikan-kejadian.js`): jarak berdirinya diukur untuk lima tokoh, jangan dikira-kira.

## Menguji
- `BAHAN_KELUARGA=<folder> node pipeline/uji-keluarga.js` (Gemini, juri, dan mata tiruan; `--mesin` = dengan mesin 3D dan lembar gambar sungguhan). Perlu `privat/contoh/patokan-juri.json` dan kelima episodenya. Cerita ujinya di repo privat (`contoh/bahan-mesin/`), tidak boleh masuk repo ini.
- Naskah sungguhan tanpa suara dan render: workflow Produksi mode `naskah`, setelan `{"profil":"3d","jumlah":2}`; ide tertentu: `"topik":"kok-sepi"` atau kalimat bebas; `"diam":true` = tidak dikirim ke Telegram. Isi lengkap, catatan, dan draf yang gagal (`gagal-N.json`) ada di berkas pemeriksaan di repo privat.

## Revisi
Tombol Revisi pada cerita keluarga: naskah otomatis ditulis ulang dari ide yang sama; naskah buatan tangan (`naskahFile`) hanya suara dan gambarnya yang diulang. Video lama baru dihapus sesudah penggantinya jadi, dan tidak dihapus bila sudah tayang.

## Mematikan
Hapus baris `penulis: 'keluarga'` di `profil.js` (PROFIL['3d']): kembali ke penulis fakta benda yang lama. Untuk berhenti membuat video sama sekali: matikan autopilot akun di Setelan studio.
