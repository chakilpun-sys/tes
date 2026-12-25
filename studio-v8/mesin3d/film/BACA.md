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

## Tamu dan baju ganti
Tamu: `nenek`, `kakek`, `burt` (Bu RT), `buguru`, `warung` (Bu Warung), `kurir`, `teman`. Hewan: `kucing`, `ayam`.
Baju ganti lewat `"baju"`: karin `sekolah|tidur|hujan`, adik `tidur`, bapak `sarung|kerja`, ibu `pergi`. Tanpa `baju` = baju merek; pakai baju merek sesering mungkin.

## Pencerita
Kulkas (dapur, lewat `kulkas`) dan 12 benda di `pencerita.js`: tv, jam, kipas, sandal, motor, tas, celengan, magicom, sapu, bantal, hp, lemari.
- Tulis `"pencerita": "tv"` di tingkat naskah supaya mukanya selalu ada. Dalam potongan ia ditulis di `lakon` seperti tokoh: `{ "siapa": "tv", "emosi": "kaget", "bicara": true, "lihat": "karin" }`.
- Benda yang menetap di sebuah tempat tidak perlu `di`: ruangtamu (tv, jam, kipas), kamar (celengan, lemari, tas), kamarbapak (lemari), teras (sandal, motor). Di tempat lain beri `di: [x, z]`.
- Khusus: tv `acara: dangdut|bola|berita|semut`; jam `jam: [2, 10]`; lemari `buka: 0..1`; magicom `tutup: 0..1`; kipas `putar`, `nengok`; motor `dari/ke/jalan`; sandal `tegak`; bantal `rebah`; hp `getar`.
- Suara pencerita tetap satu untuk semua benda (penonton mengenali suaranya, bendanya boleh ganti).

## Tempat
`dapur`, `ruangtamu`, `kamar` (Karin dan Adik), `kamarbapak`, `teras`, `halaman` (jemuran), `jalan`, `warung`, `kelas`. Semua punya siang dan `malam: true`; yang di luar rumah punya `hujan: true`.
Setiap tempat memberi `titik` (nama yang boleh dipakai di `lihat`) dan `duduk`/`rebah` (posisi yang sudah pas) di `tempat-rumah.js` dan `tempat-luar.js`.

## Gerak tambahan
duduk, bersila, jongkok (semuanya bisa digabung: `"gerak": "duduk", "sambil": "suap"`), rebah, lari, lompat, joget, lambai, salim + ulur, tangis, peluk, tulis, telepon, suap, setir, tepuk, mikir, bisik, tutup_mulut, bawa, pegang, detektif, jemur, ketuk, baca. Duduk memakai `tinggi` (sofa 0.42, kursi kelas 0.33, boncengan 0.71).
Barang lepas: `"letak": [{ "nama": "bola", "di": [0, 1], "ke": [1, 1], "gerak": [0, 0.8], "lambung": 0.3 }]`.

## Aturan kamera untuk tokoh anak (wajib)
- Kamera tidak pernah lebih rendah daripada pinggang Karin bila roknya masuk gambar, dan tidak pernah mengarah ke atas dari kakinya. Sudut pandang benda di lantai dipakai untuk melihat bendanya, bukan Karin.
- Karin jongkok atau duduk hanya dari depan dengan kamera lebih tinggi dari lututnya; untuk memeriksa sesuatu pakai `detektif` berdiri.
- Penulis otomatis harus menolak susunan yang melanggar ini. Diperiksa mesin (`alat/periksa-perabot.js`) dan selalu GAGAL; render tidak akan jalan.

## Barang dan pilihan baru (24 Des malam)
- `"tetapan": { "sandal": { "satu": "kiri" } }` = keadaan benda sepanjang cerita. Sandal: `satu`, `apung`, `cermin`; kembarannya ditulis `"siapa": "sandal", "kembar": 1, "cermin": 1`.
- Orang: `"alas": [["#EE4C8B", 0.78], ["#2F7FC4", 1]]` = sandal kanan dan kiri; `mataBesar`; gerak `injak` (`jejak`, `mulai`).
- Jalan: `air: 1` memunculkan selokan berair, `arus` = kecepatannya. Barang: `sandal_biru`, `sandal_pink`, `struk`, `jejak`, `ranting`.
- `"jalan": "penuh"` atau `"gerak": "penuh"` = sepanjang potongan. Suara hujan mengikuti potongan yang `hujan`.
- Di gambar tidak ada nama kanal (keputusan pemilik), supaya video bisa dipakai di akun mana pun.
- Suara anak: Karin = Leda naik 16%, Adik = Achernar naik 26% (`NAIK` di `pipeline/suara-rumah.js`), pilihan pemilik.

## Kain (24 Des malam, temuan pemilik: lutut Karin menembus baju saat jongkok)
- `rok.js`: rok, daster, dan sarung mengikuti arah paha yang sebenarnya, lewat lutut lalu jatuh, dan didorong keluar dari kaki. Berlaku sendiri untuk semua gerak dan semua tokoh berbaju tanpa celana; tidak ada yang perlu ditulis di naskah.
- `uji-film.js` memeriksa 12 tokoh/baju di semua gerak: kaki menembus kain, kain melar, kain meloncat. Harus 0 gagal sebelum ada produksi.
- Kakek dan Bapak bersarung: pakai `bersila` atau `duduk`, jangan `jongkok` (warna baju sedikit tertarik ke lutut).

## Tidak boleh ada yang menembus (24 Des malam, temuan pemilik: gagang sapu menembus perut Bapak, tangan yang menunjuk tembus ke belakang kepala Adik)
- `tembus.js` bekerja sendiri di semua gerak: tangan dan barang didorong keluar dari badan, kepala, dan hidung pemiliknya; tangan yang akan mengenai ORANG LAIN ditekuk sampai berhenti di depannya. Pengecualian: `peluk`, `salim`, `ulur` (memang bersentuhan).
- Wajib 0 temuan sebelum produksi: `node alat/periksa-tembus.js` (semua gerak, semua tokoh dan baju) dan `node alat/periksa-tembus.js naskah.json` (satu cerita). Render juga memeriksanya sendiri dan berhenti bila ada yang masuk 3 cm ke atas.

### Perabot, dinding, lantai, orang lain, dan kamera (`tembus-perabot.js`)
- `node alat/periksa-perabot.js naskah.json [--gambar folder] [--json hasil.json] [--betulkan naskah-baru.json]` (±10 detik untuk ±45 potongan). GAGAL = wajib dibetulkan sebelum tayang; tanda `*` = cukup parah untuk menghentikan render; peringatan = lihat gambarnya.
- Yang diperiksa tiap 0,1 detik: badan, kepala, tangan, kaki, rok, dan barang yang dipegang terhadap SEMUA benda di tempat itu; orang dengan orang dan hewan; barang `letak`; kaki melayang atau tenggelam; duduk/tidur tanpa alas; barang mengapung; kamera di dalam benda atau kepala; tokoh di lakon yang tidak kelihatan; muka yang tertutup atau terpotong (GAGAL bila ia sedang `bicara`); dan aturan kamera tokoh anak di atas.
- Perabot dibaca langsung dari geometri adegan (`padat.js`). Tempat, kendaraan, atau barang baru langsung ikut diperiksa tanpa daftar. Supaya namanya jelas di laporan: simpan di `H` (mis. `H.sofa = grup`) atau isi `userData.nama`. Permukaan air: `userData.air = true` (selokan sudah dikenali lewat `H.arus`).
- Yang memang boleh: duduk di sofa/kursi/tepi ranjang, rebah di kasur dan bantal, bersandar, memegang meja, naik motor/angkot, tangan masuk kulkas yang terbuka, `peluk`/`salim`/`ulur`. Barang yang sengaja di udara: `"melayang": true` pada `letak`-nya.
- Sentuhan yang tidak kelihatan di gambar (tertutup badan sendiri, di luar bingkai) hanya peringatan. Ujung jari kaki yang masuk lantai saat melangkah juga peringatan: itu cacat gerak jalan, bukan salah naskah.
- Untuk penulis otomatis: `const { periksaPerabot, terapkan, betulkan } = require('./mesin3d/film/periksa-perabot')`. `periksaPerabot(naskah)` -> `{ gagal, peringatan, saran }`; tiap temuan punya `potongan`, `kalimat`, `syuting` (urutan di kalimat itu), `detik`, `jenis`, `siapa`, `bagian`, `benda`, `cm`, `lama`, `terlihat`, `henti`, `pesan`. `betulkan(naskah)` menerapkan sarannya dan memeriksa ulang sampai bersih (paling banyak 3 putaran); syarat tayang `hasil.gagal.length === 0`.
- Render penuh menjalankannya sendiri dan berhenti sebelum mulai bila ada temuan `henti` (menembus 3 cm lebih selama 0,6 detik ke atas, melayang, kamera di dalam benda, yang bicara tidak kelihatan, aturan kamera anak). `PERABOT_BOLEH=1` melewatinya, KECUALI aturan kamera anak.
- `node mesin3d/film/uji-perabot.js [folder]` menguji pemeriksanya: 29 contoh buruk harus tertangkap semua, dan semua tempat duduk/rebah/bersila/berdiri dari tiap tempat untuk semua tokoh tidak boleh dituduh. Jalankan setiap kali menambah tempat atau perabot.
- Yang belum diperiksa: jubah/kerudung dan rambut kuncir terhadap benda (jubah Adik tembus sandaran kursi), muka yang tertutup tulisan subtitle atau judul, dan benda yang bergerak sangat cepat di antara dua pemeriksaan (0,1 detik).

## Aturan kalimat (24 Des malam, temuan pemilik: "tiap adegan berganti tanpa kata penyambung, jadi bikin mikir")
- Setiap kalimat yang pindah adegan, waktu, atau tersangka WAJIB dibuka atau disambung kata hubung yang menjelaskan hubungannya dengan kalimat sebelumnya: terus, habis itu, nah, padahal, soalnya, makanya, gara-gara itu, ternyata, sementara itu, akhirnya, tapi, eh.
- Pakai kata yang berbeda-beda dan benar maknanya; jangan "terus" berturut-turut.
- Kalimat pendek tanpa sambungan hanya untuk bagian lucu (jawaban atau akibat yang sengaja dipatahkan), paling banyak dua berturut-turut.
- Uji: baca naskah tanpa gambar. Kalau ada kalimat yang membuat orang bertanya "ini siapa, kapan, kenapa?", sambungannya kurang.

## Kipas bongkar pasang dan alat listrik (25 Des, `barang-kipas.js`)
- Kipas (`lakon`): `laju` = kecepatan baling yang boleh berubah, mis. `[1, 0, 0.3, 1.6]`; `lepas` 0 utuh .. 1 terbongkar di lantai (boleh `[0, 1, mulai, selesai]`), satu bagian saja lewat `bagian: { "kap": { "di", "putar", "u" } }` (kap, baling, kepala, badan, alas); `serong` = kap terpasang miring; `baut` 0..4 di leher (dilihat dari belakang); `miring`, `tunduk` = kepala oleng (derajat); `tepok: [detik]`; `jatuh` = detik kepala lepas dari leher, `jatuhKe` = tempatnya. Muka ikut kap dan tetap hidup. Tanpa satu pun pilihan ini gambarnya sama persis dengan kipas lama. Kipas yang mati sepanjang cerita: `"tetapan": { "kipas": { "laju": 0 } }`.
- Barang (`letak`): `baut`, `baut_jejer` (`jumlah` 0..20), `obeng`, `kotak_alat`, `koran_lantai`, `stopkontak` (`isi: kipas|charger`, `cabut` = jarak dari dinding), `colokan`, `charger`, `hp_cas` (`persen`), `hp_mancing`, `kipas_sate`, `angin` (`kuat`), `kabel` (`di: [0, 0]`, `titik: [[x, z] atau [x, y, z], ...]`, `ujung: "karin"` = menyambung ke colokan di tangannya, `denyut: [mulai, selesai]` = cahaya listrik lewat).
- Gerak: `raih` (tangan ke titik `sasaran: [x, y, z]`; `barang`, `arahBarang`, `condong`, `turun`, `mulai`, `lepas`, `tepok`, `tangan: "kiri"`), `obeng` (sendiri atau `sambil` bersila), `acung`, `bungkuk`, `telusur` (Karin membungkuk dengan kaca pembesar, boleh `jalan`), `ngipas`, `tonton`. Emosi baru: `gerah`.
- `kam.blur` hanya mempertajam orang dan benda yang diberi `di`; kipas/tv/jam di tempat tetapnya ikut kabur, jadi jangan pakai `blur` untuk gambar dekat benda itu.
- Nada Bapak di `suara-rumah.js`: `gengsi`, `ngeles`, `jumawa`. Bunyi baru: `tepuk_tangan`, `kipas_muter`, `baut`, `gedubrak`.
- Barang baru yang punya keadaan cukup menaruh fungsi `K.g.userData.hidup = (L, u, d) => {...}`; panggung memanggilnya tiap gambar.

## Mencatat, mengaku, kertas dua muka (25 Des, `barang-cerita.js`, episode "Ibu Diam")
- Barang: `buku_ibu` (papan catatan; dari depan hanya punggungnya yang kelihatan), `kertas_ibu` (muka 1 "IBU SARIAWAN", muka 2 daftar pengakuan; `balik: 0..1` atau `[0, 1, mulai, selesai]`), `lap_daster` (motif sama dengan daster Ibu).
- Gerak: `catat` (berdiri atau `gerak: "duduk", sambil: "catat"`; `henti: 1` = berhenti menulis dan mengangkat muka), `tunjukkan` (mengangkat kertas; `mulai`, `balik`), `pegang_pipi` (sariawan, sakit gigi), `lap` (`sasaran: [x, y, z]`, `jauh` = lebar ayunan), `unjuk` (mengacungkan tangan, mengaku).
- Jam: `berhenti: detik` = bandulnya diam sejak detik itu di potongan.
- Dua orang berhadapan: `lihat` diarahkan ke titik di antara lawan bicara dan kamera, supaya yang tampak mukanya, bukan tengkuknya. Kamera untuk dua orang di ruang tamu z 2.2 ke atas; di z 1.4 sampai 1.9 dekat x = 0 kamera masuk ke TV.
- Emosi `curiga` dari atas atau dari depan dekat terbaca sebagai mengedip; untuk tatapan dingin pakai `datar`.

## Kolong ranjang, gelap, petir (25 Des, `barang-pahlawan.js`, episode "Pahlawan Beres")
- `tetapan: { "ranjangTinggi": 0.35 }` = semua ranjang naik 0,35 m sepanjang cerita, kakinya ikut memanjang (kasur jadi y 0,77, kolong 0,47). Tanpa pilihan ini ranjangnya sama persis dengan biasanya. Bantal pencerita di ranjang Adik: `di: [1.55, -1.35], y: kasur + 0.045`.
- `keadaan: [{ "nama": "mati_lampu", "lilin": 0 }]` di setiap potongan yang gelap, bersama `malam: true`. Ini bentuk paling sederhana (lampu tempat padam, cahaya umum redup). Nama dan bentuknya sengaja sama dengan `keadaan.js` di cabang tempat; sesudah cabang itu digabung, hapus `matiLampu`, `lampuTempat`, `tepi`, `PADAM`, dan baris `a.keadaan` di `aturPahlawan`.
- `kam: { "kilat": [detik | "@kata", ...] }` = kilat petir dua kedip (±0,35 dtk); bunyinya `gemuruh` ditulis sendiri.
- Barang: `pendar_kolong` (lampu hangat; `kuat`, `tinggi`, `tumpah: 0` = tanpa bercak cahaya di lantai, dipakai sebagai cahaya pantulan supaya muka terbaca di gelap), `selimut_mini` (menyelimuti barang kecil), `ujung_jubah`.
- Gerak: `gaya_pahlawan` (satu kepalan ke atas; `mulai`), `dekap` (memeluk satu `barang` di dada, boleh `jalan` dan `lari`), `tengkurap` (kepala tegak menghadap `hadap`, tangan terjulur; titik tokoh = pinggul, muka ±0,65 m di depannya untuk dewasa, ±0,45 m untuk anak). Orang di kolong: tengkurap dengan muka di luar tepi ranjang; kaki yang menjulur dari kolong dalam gelap terbaca seram.
- Tiga orang di kamar dilihat dari atas bantal Adik: kamera `[1.2, 1.42, -1.35]` ke `[-0.4, 0.7, 0.86]`, fov 54.

## Uji
`MODUL3D=/tmp/modul3d node mesin3d/film/uji-film.js lembar.jpg` menggambar semuanya sekali (±1 menit) dan gagal bila ada galat, gambar kosong, atau posisi rusak. Jalankan setiap kali mesin film diubah.

## Berkas
`bahan.js` permukaan dan bentuk; `muka.js` ekspresi; `orang.js` keluarga; `hewan.js` kucing; `gerak.js` perbuatan (jalan, tunjuk, sapu, minum, angkat_kaki, makan, ...); `gerak-lagi.js` gerak dan barang tambahan; `barang-kipas.js` kipas bongkar pasang, alat listrik, gerak tukang; `barang-pahlawan.js` kolong ranjang, gelap, kilat; `tamu.js` tamu dan baju; `pencerita.js` benda bicara; `ruang.js` bahan bangunan; `tempat.js` dapur dan jalan; `tempat-rumah.js`, `tempat-luar.js` tempat lain; `panggung.js` kamera, cahaya, tulisan; `susun.js` naskah + waktu suara -> story; `tembus.js`, `padat.js`, `tembus-perabot.js`, `periksa-perabot.js` pemeriksa tembusan dan kamera.
Suara `pipeline/suara-rumah.js` (pencerita + satu tokoh), musik `pipeline/suasana-rumah.js`.

## Naskah
Contoh lengkap: `contoh/film-kue.json`. Tiap kalimat punya `teks`, `siapa` (kosong = pencerita), `nada`, `celah` (jeda sebelum kalimat), dan `syuting` (potongan gambar). `pada: "kata"` = potongan dimulai saat kata itu diucapkan; `"@kata"` = detik kata itu di dalam potongan; `hening` = musik berhenti untuk jeda lucu.
Produksi: mode `penuh` + setelan `{"profil":"3d","naskahFile":"contoh/film-kue.json"}`.
