# Mesin film "Pojok Bersuara" (sejak 24 Des 2026)

Cerita keluarga lucu yang **dituturkan benda di rumah**. Acuan konsep: akun TikTok @kacaurus (kiriman pemilik, video 23,8 juta tayangan). Yang ditiru hanya resepnya, bukan tokoh, bentuk, atau ceritanya.

## Resep dari acuan (terukur dari satu video 2 menit)
- 39 potongan gambar, rata-rata 3 detik; hampir tidak ada tokoh yang cuma berdiri bicara.
- Masalah muncul di kalimat pertama, buktinya konkret (angka, jam, nama), tiap petunjuk mempersempit tersangka, kejutan di akhir.
- Kira-kira 1,8-1,9 kata per detik, 45 jeda pendek (total 20 detik).
- Bukti disorot dari dekat; tempat berpindah-pindah; tokoh pendukung punya ciri yang langsung dikenali.

## Ciri kita sendiri
- Pencerita = benda yang menyaksikan (kulkas, jam dinding, TV, motor...). Ia tahu segalanya tetapi tidak bisa memberi tahu siapa pun.
- Kamera sering mengintip DARI DALAM benda itu.
- Boneka kain bulat, cahaya hangat, tanpa garis tepi. Lantai tegel, kaos "JUARA 3 CATUR RT 05", kertas tempel sebagai judul.

## Keluarga tetap
| Tokoh | Ciri | Watak |
|---|---|---|
| Bapak | kumis, rambut tipis, kaos kuning | niatnya baik, hasilnya petaka |
| Ibu | daster hijau bunga; malam pakai rol rambut | tegas, teliti, sering jadi sebabnya sendiri |
| **Karin** (`karin`, si Kakak, TOKOH UTAMA) | ±5 tahun, kuncir dua panjang, ikat kuning, baju pink tua gambar hati, dua gigi depan atas ompong (ciri tetap) | serba ingin tahu, suka jadi detektif di rumah, polos tapi teliti |
| Adik | laki-laki, lebih kecil dari Karin, kaos garis, jubah handuk, gigi utuh | peniru Karin, membocorkan rahasia di saat yang salah |
| `kakak` (remaja berheadset) | hanya dipakai video contoh pertama | digantikan Karin |
| Kucing oren | bukan milik mereka | selalu ada, tidak ada yang tahu kenapa |

## Berkas
`bahan.js` permukaan dan bentuk; `muka.js` ekspresi; `orang.js` keluarga; `hewan.js` kucing; `gerak.js` perbuatan (jalan, tunjuk, sapu, minum, angkat_kaki, makan, ...); `tempat.js` dapur dan jalan; `panggung.js` kamera, cahaya, tulisan; `susun.js` naskah + waktu suara -> story.
Suara `pipeline/suara-rumah.js` (pencerita + satu tokoh), musik `pipeline/suasana-rumah.js`.

## Naskah
Contoh lengkap: `contoh/film-kue.json`. Tiap kalimat punya `teks`, `siapa` (kosong = pencerita), `nada`, `celah` (jeda sebelum kalimat), dan `syuting` (potongan gambar). `pada: "kata"` = potongan dimulai saat kata itu diucapkan; `"@kata"` = detik kata itu di dalam potongan; `hening` = musik berhenti untuk jeda lucu.
Produksi: mode `penuh` + setelan `{"profil":"3d","naskahFile":"contoh/film-kue.json"}`.
