# Penulis cerita Keluarga Karin (akun Pojok Bersuara)

Membuat naskah film 75-90 detik sendiri: ide -> kerangka -> dua draf -> penyunting -> sutradara -> diperiksa -> naskah film (`film: true`) yang langsung bisa direkam dan dirender.

## Berkas
| Berkas | Isi |
|---|---|
| `ide-keluarga.js` | bank ide, giliran tokoh dan pencerita, musim, ingatan keluarga, ide ketikan pemilik |
| `naskah-keluarga.js` | urutan kerja, perintah tiap tahap, simpanan sementara, batas panggilan |
| `bidikan-keluarga.js` | perpustakaan bidikan siap pakai dan titik tiap tempat |
| `rakit-keluarga.js` | pilihan AI -> naskah film; membetulkan yang bisa dibetulkan tanpa AI |
| `periksa-keluarga.js` | semua aturan: kata, durasi, sambungan, isi aman, benda terlihat, variasi, mesin 3D |
| `nada-keluarga.js` | daftar nada pencerita dan tokoh (tergabung ke `suara-rumah.js`) |
| `uji-keluarga.js` | penguji tanpa jaringan |

## Cara kerja
1. **Ide**: `siapkanIde` memilih dari bank yang belum dipakai (catatan Worker `ideDipakai:3d`). Karin tokoh utama 2 dari 6, tokoh dan pencerita tidak berulang berdekatan, ide bermusim hanya keluar pada musimnya (`kalender-musim.js`, menurut tanggal tayang). Sisa bank kurang dari 6: 12 ide baru diminta, yang mirip dibuang.
2. **Kerangka** (1 panggilan), **dua draf** (1), **penyunting** (1). Pemeriksa teks jalan di antaranya; kalimat yang salah diperbaiki paling banyak 2 kali, hanya nomor yang salah.
3. **Sutradara** (1 panggilan): AI memilih nama bidikan, orang, gerak, wajah, dan barang dari daftar. AI tidak pernah menulis koordinat. Pilihan karangan diganti yang terdekat atau bawaan; sisanya diperbaiki paling banyak 2 kali.
4. **Mesin 3D** (tanpa kuota): tembusan dan perabot diperiksa. Yang salah digeser menurut saran pemeriksa perabot, atau geraknya dilepas, atau bidikannya diganti.
5. Masih cacat = **dibatalkan** dengan pesan yang jelas di bot. Tidak ada naskah cacat yang diloloskan.

Lancar = 4 panggilan teks, paling banyak 7. Hasil tiap tahap disimpan di `.cache/keluarga-<job>.json`: pekerjaan yang sama diulang dari tahap terakhir. Kunci Gemini akun ini sendiri (`GEMINI_API_KEY_3D`), tanpa cadangan.

## Aturan yang dijaga pemeriksa
23-36 kalimat, 135-186 kata, 73-89,5 detik, paling panjang 13 kata per kalimat; yang berucap hanya pencerita + SATU tokoh (3-7 ucapan, paling panjang 9 kata); paling banyak 4 tempat, sebagian besar di rumah; pindah tempat/waktu wajib kata sambung; tanpa kata buku, puitis, ejekan, merek, agama, kekerasan; benda dan orang yang disebut harus terlihat (kecuali yang sedang dicari atau tidak ada); bidikan tidak kembar berturut-turut; gambar rata-rata 1,6-3,3 detik. Angkanya di `BATAS`, daftar katanya di atas `periksa-keluarga.js`.

## Menambah ide
Satu baris `I(...)` di `ide-keluarga.js` (keterangan kolom di kepala berkas). Lalu `node -e "console.log(require('./pipeline/ide-keluarga').periksaBank())"` harus `[]`. Ide yang episodenya dibuat dengan tangan: tulis id-nya di daftar di bawah `LAMA`.

## Menambah bidikan, tempat, barang
- Bidikan: `bid({...})` di `bidikan-keluarga.js`. Isi `guna` dibaca AI, jadi tulis kapan dipakai. `isi_kulkas` juga bisa memperlihatkan barang kecil di raknya (`"barang": "garam", "jumlah": 2`).
- Tempat: satu entri `TEMPAT` (pusat, sisi, pintu, lewat, sorot, duduk, luas) + `RINTANG`; semua bidikan umum langsung berlaku. Sekarang 13 tempat (kamar mandi, pos ronda, rumah Nenek, dan pasar sudah masuk). Ide yang tempatnya belum ada otomatis ditahan sampai entrinya diisi.
- Barang: nama di `BARANG`/`PEGANG`/`BAWA`, ukuran di `UKUR`, kata pemicunya di `KATA_BENDA`; hapus dari `TAK_BISA` bila gambarnya sudah ada.
- Sesudahnya wajib: `node alat/periksa-bidikan.js` (semua bidikan x semua pencerita, harus 0 masalah) dan LIHAT gambarnya: `node alat/lembar-bidikan.js <folder> "tempat"`. Keduanya butuh `MODUL3D`.

## Menguji
- `BAHAN_KELUARGA=<folder> node pipeline/uji-keluarga.js` (cerita tiruan dan jawaban rusak; `--mesin` = dengan mesin 3D). Cerita tiruan ada di repo privat (`contoh/bahan-keluarga/`), tidak boleh masuk repo ini.
- Naskah sungguhan tanpa suara dan render: jalankan workflow produksi mode `naskah`, setelan `{"profil":"3d","jumlah":1}`; ide tertentu: `"topik":"kok-sepi"` atau kalimat bebas. Hasilnya ke Telegram.

## Revisi
Tombol Revisi pada cerita keluarga: naskah otomatis ditulis ulang dari ide yang sama; naskah buatan tangan (`naskahFile`) hanya suara dan gambarnya yang diulang. Video lama baru dihapus sesudah penggantinya jadi, dan tidak dihapus bila sudah tayang.

## Mematikan
Hapus baris `penulis: 'keluarga'` di `profil.js` (PROFIL['3d']): kembali ke penulis fakta benda yang lama. Untuk berhenti membuat video sama sekali: matikan autopilot akun di Setelan studio.
