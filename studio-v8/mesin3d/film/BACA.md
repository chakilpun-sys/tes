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
Baju ganti lewat `"baju"`: karin `sekolah|tidur|hujan`, adik `tidur`, bapak `sarung|kerja`, ibu `pergi`; ditambah baju rumah (lihat Isi rumah); semuanya (juga `kakak`) punya `kondangan`. Tanpa `baju` = baju merek; pakai baju merek sesering mungkin.

## Pencerita
Kulkas (dapur, lewat `kulkas`) dan 16 benda di `pencerita.js`: tv, jam, kipas, sandal, motor, tas, celengan, magicom, sapu, bantal, hp, lemari, kaleng (kaleng biskuit tanpa merek), toples, kok, anting.
- Tulis `"pencerita": "tv"` di tingkat naskah supaya mukanya selalu ada. Dalam potongan ia ditulis di `lakon` seperti tokoh: `{ "siapa": "tv", "emosi": "kaget", "bicara": true, "lihat": "karin" }`.
- Benda yang menetap di sebuah tempat tidak perlu `di`: ruangtamu (tv, jam, kipas), kamar (celengan, lemari, tas), kamarbapak (lemari), teras (sandal, motor). Di tempat lain beri `di: [x, z]`.
- Kaleng biskuit tinggal di rak ruang tamu, tetapi hanya tampil bila dipakai potongan itu, jadi penceritanya, atau disebut di `tetapan`; di potongan lain raknya tetap seperti dulu.
- Khusus: tv `acara: dangdut|bola|berita|film|semut` (di tingkat potongan: `"acara": "film"`); jam `jam: [2, 10]`; lemari `buka: 0..1`; magicom `tutup: 0..1`; kipas `putar`, `nengok`; motor `dari/ke/jalan`; sandal `tegak`; bantal `rebah`; hp `getar`; kok `terbang`, `rebah`, `miring` (lihat bagian Bulu tangkis); anting `layar`, `pakai` (lihat bagian Anting dan telinga).
- Suara pencerita tetap satu untuk semua benda (penonton mengenali suaranya, bendanya boleh ganti).

## Tempat
`dapur`, `ruangtamu`, `kamar` (Karin dan Adik), `kamarbapak`, `teras`, `halaman` (jemuran), `jalan`, `warung`, `kelas`. Semua punya siang dan `malam: true`; yang di luar rumah punya `hujan: true`.
Setiap tempat memberi `titik` (nama yang boleh dipakai di `lihat`) dan `duduk`/`rebah` (posisi yang sudah pas) di `tempat-rumah.js` dan `tempat-luar.js`.

Empat tempat tambahan (25 Des) di `tempat-lagi.js`; jumlahnya sengaja berhenti di **13**, yang ditambah sesudah ini keadaan dan bendanya. Semuanya juga memberi `berdiri` dan (bila ada) `bersila`: `[x, z, hadap, tinggi]`.
| Tempat | Isi | Pilihan di potongan | `titik` |
|---|---|---|---|
| `kamarmandi` | wastafel, cermin yang benar-benar memantul, ember, gayung, handuk, pintu. Tokoh SELALU berpakaian lengkap, tidak ada adegan mandi | `keran: 1`, `pintu: 0..1`, `bangku: [x, z]`, `tanpaBangku: 1` | cermin, wastafel, sikat, ember, handuk, pintu, pesan |
| `ronda` | pos ronda, kentongan, papan catur, lapangan bulu tangkis RT | `kentongan: 1`, `tanpaCatur: 1` | kentongan, catur, papan, jadwal, net, lampu, jalan, langit |
| `nenek` | rumah Nenek di kampung: teras papan, kursi rotan, balai bambu, kurungan ayam | | pintu, jendela, kursi, balai, kendi, kurungan, tampah, pohon, sawah, gunung, jalan |
| `pasar` | lapak sayur, buah, ikan; tanpa tulisan dan merek | `timbang: 0..1` (jarum timbangan) | sayur, buah, ikan, timbangan, pisang, penjual, jalan, langit |

- Karin bercermin: `"di": [0.32, -0.8], "y": 0.2, "hadap": 180` dan `"bangku": [0.32, -0.8]`. Dengan `blur` pantulan tokohnya tidak ikut tergambar, jadi jangan dipakai di depan cermin.
- Duduk di balai ronda `tinggi: 0.42`, kursi rotan 0.43, balai bambu 0.4. Penjual pasar berdiri di z −1.62, pembeli mulai z 0.1.

## Kendaraan (`kendaraan.js`)
Angkot dan mobil adalah BARANG, bukan tempat; ditulis di `lakon` di `jalan`, `teras`, `warung`, `ronda`, `nenek`, `pasar`.
```json
{ "siapa": "angkot", "dari": -7, "ke": 0.5, "jalan": [0, 2], "laju": "datang", "pintu": [0, 1, 2, 2.4] }
{ "siapa": "karin", "naik": "angkot", "kursi": 1, "emosi": "senang" }
{ "siapa": "bapak", "dorong": "mobil", "sisi": -0.8 }
```
- `dari`/`ke`/`di` satu angka = letak di jalur jalan tempat itu; `[x, z]` = bebas. `laju`: `lewat`, `datang` (mengerem), `pergi`; tanpa `laju` = mulai dan berhenti halus. Roda berputar sesuai jarak.
- Pintu 0..1 atau `[dari, ke, mulai, selesai]`: `pintu` (samping penumpang), `pintuDepan`, `pintuSopir`, `pintuKanan`; mobil juga `kap`. Keadaan: `mogok: 1` (bergetar, berasap), `lampu`, `belok`, `muatan: 1` (barang di atap), `taksi: 1`, `warna`. Dengan `emosi` atau `bicara` ia bermuka seperti pencerita.
- Kursi: angkot `1`..`5`, `sopir`, `depan`; mobil `1`, `2` (belakang), `sopir`, `depan`. Penumpang ikut bergerak sendiri dan tidak perlu `di`.
- `hadap: -90` = pintu ke arah kamera yang berdiri di seberang (bawaan di `jalan`); `hadap: 90` = pintu ke arah rumah (bawaan tempat lain, kamera melihat keluar). Di `jalan` kamera jangan lebih jauh dari z 5,6.

## Keadaan (`keadaan.js`)
Dipasang di tempat mana pun lewat satu kolom di potongan, boleh lebih dari satu: `"keadaan": ["mati_lampu", "bocor"]` atau `[{ "nama": "mati_lampu", "mulai": "@padam" }]`. Tulis di SETIAP potongan yang masih dalam keadaan itu (seperti `malam`).
| Nama | Yang terjadi | Pilihan |
|---|---|---|
| `lampu` | malam di dalam rumah dengan lampu menyala (malam biasa = lampu sudah dimatikan) | |
| `mati_lampu` | semua lampu, TV, dan kipas padam; malam: lilin menyala di tempatnya. Lilin atau senter yang dipegang/diletakkan ikut menerangi | `mulai` (sebelumnya lampu menyala, lalu berkedip padam), `nyala` = detik sesudah padam lilin dinyalakan, `lilin: 0` atau `[[x, z]]` |
| `bocor` | tetes dari plafon, ember dan baskom, genangan, mendung; suara hujan dipasang sendiri | `di: [[x, z]]`, `ember: 0` = belum ditadah |
| `berantakan` | barang berserakan; di luar rumah juga daun kering | `kecuali: ["bola"]` |
| `arisan` | tikar, toples, kue, sirup, gelas tamu; meja ruang tamu disingkirkan | `di: [x, z]`; tamunya `{ "siapa": "ibu", "tikar": 1 }` (1-4) |
| `kondangan` | sekeluarga otomatis berbatik seragam (yang sudah punya `baju` tidak diganti) | `hias: 1` = janur (hanya tempat di luar) |
| `tujuhbelasan` | tali segitiga merah putih, bendera di tiang | `lomba: "kerupuk"` (halaman, warung, ronda, nenek; di tempat lain beri `di`), `jumlah`, `tinggi` = satu angka atau satu per kerupuk (setinggi mulut: Karin 0.72) |
| `puasa` | malam = sahur: lampu rumah menyala, rumah tetangga di balik jendela menyala satu per satu; siang = menjelang buka: langit dan cahaya senja. Hidangan sahur atau takjil di tikar (dapur: di meja makan) | `saat: "sahur"\|"buka"` memaksa hidangannya, `sajian: 0`, `di: [x, z]`, `tikar: 1` = digelar walaupun tidak ada yang duduk, `menyala: 1` = tetangga sudah bangun semua, `senja: 0..1`; yang makan `{ "siapa": "ibu", "tikar": 1 }` (1-4), boleh `"sambil": "suap"` |
| `lebaran` | sekeluarga berbaju kondangan, ketupat dan janur di tali, kue dan sirup di meja tamu (dapur: ketupat dan opor di meja; tempat lain di tikar); di luar janur di jalan masuk; malam: kembang api di langit atau di balik jendela | `baju: 0`, `hias: 0`, `sajian: 0`, `kembang: 0`, `di`, `tikar` seperti `puasa` |
| `belang` | hanya ruangtamu: sofa digeser ke kanan 0,95 m, di tembok tertinggal warna lama berbentuk sofa, jam, foto, dan TV | `geser: [x, z]` (0 = sofa tetap), `sofa: 0` = sofanya sedang di luar; yang duduk ikut digeser: x + 0.95 |
| `buat_tamu` | hanya ruangtamu: pintu ke dapur ditali rafia dua lapis dengan kertas BUAT TAMU | `tulisan`, `di: [x, y, z, hadap, lebar]` = pintu lain; yang dilarang masuk berdiri di balik tali `[-2.7, -0.05]`, `hadap: 90` |

- Tikar `puasa`/`lebaran` hanya digelar bila ada yang duduk di situ (`tikar: 1`-`4`), diminta, atau tidak ada orang. Jadi foto keluarga yang berdiri tidak menginjak hidangan.
- Baju Lebaran memakai `kondangan`. Kerudung dan peci: `"dandan"` di potongannya, lihat "Kerudung dan peci" di bawah.
- Semua punya `mulai` dan `selesai`. `mati_lampu` dan `kondangan` jalan di semua tempat; `lampu` hanya di dalam rumah dan kelas; `bocor` tidak di halaman dan jalan; `arisan` tidak di kamarmandi, jalan, pasar; `tujuhbelasan` tidak di kamarmandi.
- Boleh digabung, tetapi `arisan` bersama `bocor`/`berantakan` di tempat yang sama saling tindih di tikar: geser lewat `di` atau `kecuali`. Barang `berantakan` dan ember `bocor` ada di lantai, jadi lihat dulu letaknya sebelum menaruh tokoh di dekatnya.
- Menambah keadaan: satu entri di `KEADAAN`, titiknya per tempat di `TITIK`. Cahaya dan bahan diubah lewat `ubah()`/`ubahWarna()` supaya pulih sendiri; `uji-film.js` gagal bila ada yang berbekas.

## Foto keluarga (`foto.js`)
`{ "tempat": "ruangtamu", "foto": 1, "lakon": [] }` = ketujuhnya utuh di layar tegak: belakang Bapak, Kakak, Ibu; tengah Kakek dan Nenek di kursi; depan Karin dan Adik. Letak, kursi, dan kamera diisi sendiri; jangan menulis `kam`.
- Yang ditulis di `lakon` tetap berlaku untuk orang itu (`gerak`, `emosi`, `baju`, `bicara`, `tempel`); sisanya tersenyum ke kamera.
- Semua sekaligus: `"foto": { "gerak": "maaf", "emosi": "malu", "baju": "kondangan" }`. `orang: ["bapak", "ibu", "karin", "adik"]` = hanya mereka. `maju: 0` = kamera diam. `di: [x, z]` memindah barisannya.
- Ada titiknya di ruangtamu, teras, halaman, nenek, jalan, warung, pasar, kamar, kamarbapak, dapur. Kamar mandi, kelas, ronda: tulis `di` dan lihat dulu gambarnya.

## Gerak tambahan
duduk, bersila, jongkok (semuanya bisa digabung: `"gerak": "duduk", "sambil": "suap"`), rebah, lari, lompat, joget, lambai, salim + ulur, tangis, peluk, tulis, telepon, suap, setir, tepuk, mikir, bisik, tutup_mulut, bawa, pegang, detektif, jemur, ketuk, baca. Duduk memakai `tinggi` (sofa 0.42, kursi kelas 0.33, boncengan 0.71).
Barang lepas: `"letak": [{ "nama": "bola", "di": [0, 1], "ke": [1, 1], "gerak": [0, 0.8], "lambung": 0.3 }]`.

## Paket benda (`barang-lagi.js`, 25 Des)
Barang tipis yang tergeletak (kunci, remot, HP): `"rebah": 90` = telentang rata dengan muka ke atas (`y` = tinggi alas + setengah tebalnya), jangan `miring: 90` (berdiri di sisi tipisnya, separuhnya tertelan alas). Sandal yang sedang dipakai: `alas` pada orangnya, bukan barang di lantai.

Semua boleh di `letak`; **tebal** = bisa dipegang satu tangan (`"gerak": "pegang", "barang": "telur"`), *miring* = dibawa dua tangan (`"gerak": "bawa"`).
- Dapur dan belanja: *galon*, *panci*, **telur**, *telur_rak*, **garam**, **cabai**, **bon**, timbangan (lama: belanja, ember, gayung, uang, struk).
- Sekolah: **buku_pr**, **rapor**, rapor_buka, **tas_sekolah** (lama: buku, buku_buka, pensil, kertas; seragam lewat `baju`).
- Tamu: *toples*, **sirup**, **gelas_sirup**, *nampan*, *piring_kue*, **termos**, **rantang**, tikar.
- Rumah tangga: **jas_hujan**, **setrika**, jemuran, tangga (injakan ke-n di y = 0.27 n), **bohlam**, **kacamata**, **lilin**, **dingklik**, bantal_sofa, **mobilan** (lama: payung, senter, kunci, paket).
- Lapangan dan perayaan: **raket**, **kok**, **kerupuk**, **bendera**.
- Rantang dan jas_hujan menggantung dari pegangannya: di `letak` beri `y` (rantang 0.3, jas_hujan 0.42).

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

### Tangan memegang barang (`genggam.js`, 27 Des; temuan pemilik di Karin Nanam Permen: 10 barang menembus tangan padahal pemeriksa bilang bersih)
- Gerak cukup menaruh barang (`taruh`) dan mengira-ngira letak tangannya. `genggam.js` lalu memaskan tangan ke barang menurut bentuknya dan menutup jari serta jempol sampai menyentuh permukaan yang sebenarnya. JANGAN menulis angka lipatan jari di gerak baru.
- Caranya ada di tabel `CARA`: `gagang` (batang, gelas, pegangan tas), `lembar` (kertas, uang, tepi piring dan nampan), `papan` (telapak di bawah), `sisi` (barang besar dua tangan), `jepit` (barang kecil), `umum`. Barang baru yang tidak tercantum ditebak dari bentuknya; kalau hasilnya kurang pas, tambahkan satu baris di tabel itu.
- Gerak yang memakai dua barang (sendok dan piring, pensil dan buku) didaftarkan di `PILIH`. Barang yang tidak terjangkau: tangan bergeser menyusuri tepinya, lalu barangnya yang mendekat; siku berputar sendiri menghindari barang.
- Wadah yang menuang memberi `userData.corong = [x, y, z, jari-jari lubang]`, alirannya `userData.sumber`; `air_siram` menempel sendiri ke corong gembor terdekat.
- Menaruh dan mengambil (`letakkan`): `tk.kuat` 0..1 = eratnya genggaman menurut waktu (jarinya membuka dulu, baru tangannya menjauh), `tk.tetap` 0..1 = barangnya tinggal di tempatnya walau lengannya kurang panjang. Bila `lepas` diisi, badannya otomatis lebih condong sampai sasarannya terjangkau. Genggaman harus murni menurut waktu dan halus: jangan menyimpan hasil bingkai sebelumnya, dan hindari pilihan yang berganti mendadak.
- Dua tangan pada satu barang tidak boleh saling masuk; `tembus.js` merenggangkannya. Barang yang hanya muat satu tangan (`satu: 1`, kecil, atau batang pendek) dipegang tangan yang lebih dekat saja. `kiri: "barang"` jalan untuk semua barang: yang kecil digenggam, yang bertali dijinjing, yang lebar ditadah telapak di depan pinggul.
- Diperiksa di tiga tempat dengan daftar yang sama (`uji-tangan.js`): `uji-film.js`, `alat/periksa-tembus.js`, dan saat render. Tersentuh boleh, masuk lebih dari 4,5 mm tidak; barang yang digenggam juga tidak boleh melayang. Lihat sendiri dari dekat: `node alat/lembar-tangan.js naskah.json <folder> 3.4:karin:kanan 28:bapak:kaki`.

### Perabot, dinding, lantai, orang lain, dan kamera (`tembus-perabot.js`)
- `node alat/periksa-perabot.js naskah.json [--gambar folder] [--json hasil.json] [--betulkan naskah-baru.json]` (±10 detik untuk ±45 potongan). GAGAL = wajib dibetulkan sebelum tayang; tanda `*` = cukup parah untuk menghentikan render; peringatan = lihat gambarnya.
- **Yang disebut kalimat wajib kelihatan.** "Kakek menunduk paling lama" harus menampilkan Kakek yang menunduk, bukan Nenek yang melihatnya. Diperiksa (`tembus-sebut.js`, jenis `sebut`): nama pelaku di ucapan pencerita yang ada di `lakon` tetapi tidak kelihatan = GAGAL; tidak ada di `lakon` sama sekali = peringatan. Mesin hanya bisa memeriksa ORANGNYA; kejadian dan barangnya (kancing copot, tutup dibuka) tetap harus dilihat sendiri.
- Yang diperiksa tiap 0,1 detik: badan, kepala, tangan, kaki, rok, dan barang yang dipegang terhadap SEMUA benda di tempat itu; orang dengan orang dan hewan; barang `letak`; kaki melayang atau tenggelam; duduk/tidur tanpa alas; barang mengapung; kamera di dalam benda atau kepala; tokoh di lakon yang tidak kelihatan; muka yang tertutup atau terpotong (GAGAL bila ia sedang `bicara`); dan aturan kamera tokoh anak di atas.
- Perabot dibaca langsung dari geometri adegan (`padat.js`). Tempat, kendaraan, atau barang baru langsung ikut diperiksa tanpa daftar. Supaya namanya jelas di laporan: simpan di `H` (mis. `H.sofa = grup`) atau isi `userData.nama`. Permukaan air: `userData.air = true` (selokan sudah dikenali lewat `H.arus`).
- Yang memang boleh: duduk di sofa/kursi/tepi ranjang, rebah di kasur dan bantal, bersandar, memegang meja, naik motor/angkot, tangan masuk kulkas yang terbuka, `peluk`/`salim`/`ulur`. Barang yang sengaja di udara: `"melayang": true` pada `letak`-nya.
- Sentuhan yang tidak kelihatan di gambar (tertutup badan sendiri, di luar bingkai) hanya peringatan. Ujung jari kaki yang masuk lantai saat melangkah juga peringatan: itu cacat gerak, bukan salah naskah (jalan, lari, jinjit, dan dorong sudah dibetulkan: telapak miring bertumpu di ujung jari atau tumit lewat `naikTumpu` di gerak.js; gerak langkah baru wajib memakainya).
- Untuk penulis otomatis: `const { periksaPerabot, terapkan, betulkan } = require('./mesin3d/film/periksa-perabot')`. `periksaPerabot(naskah)` -> `{ gagal, peringatan, saran }`; tiap temuan punya `potongan`, `kalimat`, `syuting` (urutan di kalimat itu), `detik`, `jenis`, `siapa`, `bagian`, `benda`, `cm`, `lama`, `terlihat`, `henti`, `pesan`. `betulkan(naskah)` menerapkan sarannya dan memeriksa ulang sampai bersih (paling banyak 3 putaran); syarat tayang `hasil.gagal.length === 0`.
- Render penuh menjalankannya sendiri dan berhenti sebelum mulai bila ada temuan `henti` (menembus 3 cm lebih selama 0,6 detik ke atas, melayang, kamera di dalam benda, yang bicara tidak kelihatan, aturan kamera anak). `PERABOT_BOLEH=1` melewatinya, KECUALI aturan kamera anak.
- `node mesin3d/film/uji-perabot.js [folder]` menguji pemeriksanya: 29 contoh buruk harus tertangkap semua, dan semua tempat duduk/rebah/bersila/berdiri dari tiap tempat untuk semua tokoh tidak boleh dituduh. Jalankan setiap kali menambah tempat atau perabot.
- Jubah dan rambut kuncir yang masuk ke perabot, dan mulut atau mata tokoh yang sedang berucap (`bicara: true`, juga kulkas) yang tertutup subtitle atau kertas judul, dicatat sebagai peringatan. Subtitle ada di sekitar tiga perempat tinggi gambar dan kertas judul di seperlima atas: muka yang bicara ditaruh di antaranya.
- Yang belum diperiksa: jubah saat pemakainya rebah, kain kerudung terhadap perabot, muka tokoh yang TIDAK bicara di balik tulisan, dan benda yang bergerak sangat cepat di antara dua pemeriksaan (0,1 detik).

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

## Puasa sampai Lebaran (25 Des, `barang-lebaran.js`, `gerak-lebaran.js`, `dandan.js`, `pencerita-lagi.js`, `rekam.js`)
Hampir semuanya terpakai di luar musim. Tanpa adegan ibadah dan tanpa tempat ibadah.
- Kaleng: `tutup: 0..1` atau `[0, 1, mulai, selesai]`, `isi: "benang"|"nastar"|"kosong"`, `jumlah` 0..45, `tanpaTutup: 1`, `cahaya: 1`. Toples: `isi: "penuh"|"separuh"|"satu"|"belah"|"kosong"` atau angka 0..28, `tutup`, `lakban: 1`. Sebagai barang tanpa muka namanya `kaleng` dan `toples_nastar`. Kamera di dalam kaleng: kaleng `di: [0, 0.4], y: 0.45, tanpaTutup: 1`, kamera `dari: [0, 0.535, 0.475], lihat: [0, 0.86, 0.13], fov: 96, goyang: 0`, orangnya `gerak: "intip", condong: 0.4` di sisi seberang (z sekitar -0.3) dengan `lihat: [0, 0.55, 0.4]`.
- Semua pencerita: `tunduk: 1` (ikut minta maaf; boleh `[0, 1, mulai, selesai]`), `guling: 180` (dibalik), `ikut: "karin"` = benda bermuka itu dibawa tangan tokoh: `{ "siapa": "karin", "gerak": "suguh", "barang": "kaleng", "opsi": { "isi": "nastar", "jumlah": 3 } }, { "siapa": "kaleng", "ikut": "karin", "emosi": "senang" }`.
- Pilihan barang yang DIPEGANG ditulis di `opsi`; barang kedua di tangan kiri lewat `kiri: "celengan"` dan `opsiKiri`.
- **Minta maaf**: `"gerak": "maaf"` = dua telapak menyatu di dada lalu menunduk. `mulai`, `dalam` (bawaan 0.42), `tahan` (detik), `kali`, `tetap: 1` (tidak tegak lagi), `telapak: 1` (sudah menyatu sejak awal). Duduk: `"gerak": "duduk", "sambil": "maaf"`; bersila dan jongkok juga bisa.
- Adik duduk menempel di samping Nenek (dipangku tidak bisa, pahanya bertabrakan): sofa ruang tamu, nenek `di: [-0.97, -1.2]`, adik `di: [-0.58, -1.2]`, keduanya `duduk`, `tinggi: 0.42`, `hadap: 0`, saling `lihat`. Lebih rapat atau diputar = betisnya menembus.
- **Salaman mencium tangan**: yang muda `"gerak": "salim", "kepada": "nenek"`, yang tua `"gerak": "ulur", "kepada": "bapak"` (atau `duduk` + `sambil: "ulur"`; yang muda boleh `jongkok` + `sambil: "salim"`). Letak dan bungkuk yang muda dihitung sendiri di garis antara keduanya; `mulai`, `lepas`. Tanpa `kepada` = gerak lama.
- Gerak lain: `suguh` (menyodorkan wadah dengan dua tangan; `miring: 0.5` = isinya diperlihatkan ke penonton, kamera sedikit di atas), `kocok` (`berhenti`), `tuang`, `buka_tutup` (`buka`), `umpet` (berjingkat memeluk barang, celingukan; bukan `dekap` yang diam), `cemil` (`sekali`), `teguk` (`habis`), `angka` (`angka: 4` atau `[1, 3]`), `tadah` (`angkat: 1` = di atas dahi), `jinjing` (ember berat), `gosok_tangan`, `jinjit`, `tameng`, `lipat_baju`, `ngakak`, `tarik_struk`, `girang`, `usap_rambut`, `dicukur` + `mencukur` (`kepada`).
- Barang (`letak`): nastar, nastar_belah, nastar_piring, benang, jarum, kancing (`putar`), tutup_kaleng, wadah_es_krim (`isi: benang|es_krim|kosong`), ketupat (`gantung`, `matang`, `getar`, `hp: 1`), ketupat_tumpuk, kolak_plastik, gelas_teh, gelas_susu, piring_kosong, nasi_butir, papan_nama dan catatan (`tulisan`), hp_layar (`layar: jam|pesan|panggilan|uang|rekaman|mati`, `tulisan`), gunting, sisir, cermin_cukur, baterai, ember_air (`isi`, `bocor`, `balik`), air_lantai, cipratan, keran, sandal_putus, daun, koin, amplop_lama, uang_lama, amplop_tumpuk, dompet_lipat, struk_panjang, cahaya, uap.
- Dandanan, terpisah dari baju dan MATI bila tidak ditulis: `pakai: ["peci"]`, `"kerudung"`, `"helm"`, `"tudung"`, `"rapi"`, `"kusut"`, `"sendok"`, `"kain_cukur"`; warna `["kerudung", "#BFE8DE"]`. Untuk satu cerita penuh: `"tetapan": { "ibu": { "pakai": [...] } }`; kerudung dan peci keluarga jangan lewat sini (lihat di bawah). Tempelan muka: `tempel: { nasi, gembung, permen, remah, susu, bedak, kacamata }` (`kacamata: 1` = melorot ke ujung hidung).
- **Kerudung dan peci** (keputusan 26 Des 2026, `momen.js` + `kerudung.js`): hanya pada momennya, ditulis per potongan: `"dandan": "lebaran"` (hari Lebaran), `"silaturahmi"`, `"tarawih"` (berangkat atau pulang), `"maaf"` (video minta maaf). Ibu dan Nenek berkerudung, Bapak dan Kakek berpeci; Adik berpeci kecil hanya di `"lebaran"`; Karin dan Kakak seperti biasa. Sehari-hari di rumah, termasuk sahur dan masak, TIDAK ditulis. Tanpa `dandan` gambarnya sama persis dengan dulu. Bisa bersama `foto`. Satu tokoh dikecualikan: `"pakai": []`; warna lain: `"pakai": [["kerudung", "#BFE8DE"]]` (bawaan: warna bajunya sendiri yang dimudakan).
  - Tulis `dandan` di SEMUA potongan satu adegan. Berganti kerudung, peci, atau baju di tempat dan waktu yang sama = `[dandanan]` di pemeriksa perabot (penutup kepala gagal, baju peringatan). Yang memang sudah lain waktu harus terdengar di kalimatnya ("besoknya", "malamnya", "pulang tarawih"), atau `"adeganBaru": 1`.
  - Kain di pundak dihitung tiap bingkai: rebah di atas pundak, tersibak di tempat lengan keluar, dan selalu di balik tangan. Tangan ditahan di luar kain dan peci; `tembus()` melaporkan tangan atau lengan yang menembusnya dan rambut yang menyembul. Yang berpeci menggaruk belakang telinga, bukan ubun-ubun. Uji: `node alat/periksa-tembus.js --dandan`.
  - Peluk orang dewasa: jarak 0,62 m ke atas; Bapak dan Kakek berpeci 0,7 m (0,55 m menembus, dengan atau tanpa kerudung).
- Hidangan (`barang-hidang.js`, `letak` atau `bawa`/`suguh`): bakul_nasi, telur_dadar, tempe, sayur, kolak (mangkuk), kurma, es_buah, opor, teko.
- Baju: `kondangan` kini juga untuk kakek dan nenek; bapak `kondangan_copot` (satu kancing lepas, kaus dalam putih). Orang lewat: `"siapa": "warga"`, `baju` `1`..`8`, `ibu1`..`ibu3`, `cukur`.
- `"bingkai": "hp"` = potongan tampak sedang direkam ponsel. `"rekaman": [{ tempat, kam, lakon, durasi }]` = potongan yang diputar di `hp_layar` ber-`layar: "rekaman"`.
- Kucing berjalan: `dari`, `ke`, `jalan`, `lari: 1`.

## Isi rumah (26 Des, `barang-isi-rumah.js`, `gerak-isi-rumah.js`, `plastik.js`, `keadaan-isi-rumah.js`)
Terpakai sepanjang tahun.
- Kertas dan foto (tengah gambar = titik nol, menghadap +z; bisa ditempel, dipegang, atau disodorkan; yang ditempel di dinding atau digantung, juga `meteran`, `spanduk`, `tali_tamu`, ditulis `melayang: true`): `gambar_anak` (`gambar: ibu_marah|bapak_tidur|mi|celana_bolong|keluarga`, `tulisan`, `magnet: 1`), `foto_cetak` (`foto: keluarga|adik_merem|bapak|jempol`, `magnet: 1`).
- Barang: `kardus_oleh` (`lubang: 1`), `piala` (`tulisan`), `kaleng_cat` (`warna`, `tutup`), `kuas`, `rol_cat` (`warna`), `sapuan_cat` (cat di tembok; `isi: [0, 1, mulai, selesai]` = makin tinggi, `lebar`, `tinggi`, `warna`), `lakban` (`berdiri: 1`), `janur`, `anyaman` (`jadi: 0..1`), `meteran` (`tulisan`, `kedip: 1`, `mati: 1`), `spanduk` (`tulisan`, `lebar`, `warna`), `sandal_jejer` (`warna: [...]`, `jumlah`, `acak: 1`), `tali_tamu`, `semut` (`berhenti: 1`), `remot_plastik`, `kembang_api` (kawat; `mulai`, `nyala: 0`).
- **Kembang api kawat selalu dipegang orang dewasa**, anak menonton dari samping, minimal setengah meter.
- Gerak: `anyam` (bersila atau duduk + `sambil: "anyam"`; `jadi`, `berhenti`), `cat` (menghadap tembok; `barang: "rol_cat"|"kuas"`, `jarak` = jauh dari tembok, `laju`, `warna`). Pengecat membelakangi kamera: ambil dari samping belakang, `dari` di sisi tangan kanannya, supaya rolnya kelihatan.
- Plastik yang tidak pernah dibuka: `{ "siapa": "motor", "plastik": 1 }` (atau lewat `tetapan`), `remot_plastik`, dan sandal terbungkus kresek saat dipakai: `"alas": [["#2F7FC4", 1, 1], ["#2F7FC4", 1, 1]]` (angka ketiga).
- Baju: bapak `robek` (di dalamnya celana pendek kotak-kotak) dan `tambal` (tambalan hati), dua-duanya kelihatan dari BELAKANG; ibu `daster2` (kegedean, warnanya salah); adik `kebesaran` (lengan menutup tangan: jangan dipakai memegang barang); burt dan teman `seragam` (batik kembar dengan `kondangan`).

## Mencatat, mengaku, kertas dua muka (25 Des, `barang-cerita.js`, episode "Ibu Diam")
- Barang: `buku_ibu` (papan catatan; dari depan hanya punggungnya yang kelihatan), `kertas_ibu` (muka 1 "IBU SARIAWAN", muka 2 daftar pengakuan; `balik: 0..1` atau `[0, 1, mulai, selesai]`), `lap_daster` (motif sama dengan daster Ibu).
- Gerak: `catat` (berdiri atau `gerak: "duduk", sambil: "catat"`; `henti: 1` = berhenti menulis dan mengangkat muka), `tunjukkan` (mengangkat kertas; `mulai`, `balik`), `pegang_pipi` (sariawan, sakit gigi), `lap` (`sasaran: [x, y, z]`, `jauh` = lebar ayunan), `unjuk` (mengacungkan tangan, mengaku).
- Jam: `berhenti: detik` = bandulnya diam sejak detik itu di potongan.
- Dua orang berhadapan: `lihat` diarahkan ke titik di antara lawan bicara dan kamera, supaya yang tampak mukanya, bukan tengkuknya. Kamera untuk dua orang di ruang tamu z 2.2 ke atas; di z 1.4 sampai 1.9 dekat x = 0 kamera masuk ke TV.
- Emosi `curiga` dari atas atau dari depan dekat terbaca sebagai mengedip; untuk tatapan dingin pakai `datar`.

## Kolong ranjang, petir (25 Des, `barang-pahlawan.js`, episode "Pahlawan Beres")
- `tetapan: { "ranjangTinggi": 0.35 }` = semua ranjang naik 0,35 m sepanjang cerita, kakinya ikut memanjang (kasur jadi y 0,77, kolong 0,47). Tanpa pilihan ini ranjangnya sama persis dengan biasanya. Bantal pencerita di ranjang Adik: `di: [1.55, -1.35], y: kasur + 0.045`.
- Gelap: `keadaan: [{ "nama": "mati_lampu", "lilin": 0 }]` di setiap potongan yang gelap, bersama `malam: true` (lihat bagian Keadaan).
- `kam: { "kilat": [detik | "@kata", ...] }` = kilat petir dua kedip (±0,35 dtk); bunyinya `gemuruh` ditulis sendiri.
- Barang: `pendar_kolong` (lampu hangat; `kuat`, `tinggi`, `tumpah: 0` = tanpa bercak cahaya di lantai, dipakai sebagai cahaya pantulan supaya muka terbaca di gelap), `selimut_mini` (menyelimuti barang kecil), `ujung_jubah`.
- Gerak: `gaya_pahlawan` (satu kepalan ke atas; `mulai`), `dekap` (memeluk satu `barang` di dada, boleh `jalan` dan `lari`), `tengkurap` (kepala tegak menghadap `hadap`, tangan terjulur; titik tokoh = pinggul, muka ±0,65 m di depannya untuk dewasa, ±0,45 m untuk anak). Orang di kolong: tengkurap dengan muka di luar tepi ranjang; kaki yang menjulur dari kolong dalam gelap terbaca seram.
- Tiga orang di kamar dilihat dari atas bantal Adik: kamera `[1.2, 1.42, -1.35]` ke `[-0.4, 0.7, 0.86]`, fov 54.

## Bulu tangkis, papan skor, nyamuk (25 Des, `barang-raket.js`, episode "Kalah Sama Kakek")
- Pencerita `kok` (titik nol di ujung bulu, tinggi 0,26 m). Terbang: `"di": [0, 0], "melayang": true, "terbang": [[0, [x, y, z]], ["@dipukul", [x, y, z], lambung], ["penuh", [x, y, z]]]`; titiknya ruang dunia, `penuh` = akhir potongan. Lewat di atas net: y minimal 1,31 di z 0,5.
- Barang: `papan_skor` (`kiri: ["KAKEK", 21]`, `kanan: ["BAPAK", 0]`; angka boleh `[dari, ke, detik]`), `nyamuk` (`jumlah` sampai 8, `jari`, `besar`; tulis `"melayang": true`).
- Gerak: `raket` (`pukul` = detik kena, angka atau daftar; `atas: 1` smes; `kecil: 1` pergelangan saja; `loncat: [detik, tinggi]`; boleh `jalan`/`lari`, atau duduk lewat `sambil`), `tepok_nyamuk` (`pukul`; di antaranya menggaruk), `cermati` (benda kecil di depan mata; `mulai`, `barang`, `samping: 1.2` = di sebelah muka).
- Kepala: `"hias": ["ikat_kepala", "bentol"]` pada tokoh di `lakon`.
- Bunyi: `raket`, `nging` (`dur` = panjangnya). Nada Kakek: `puas`, `lugu`.
- Kamera di pos ronda: pita net (1,28) mudah menutup muka; dari seberang net pakai y kamera 1,5 ke atas. Kamera di antara net dan kursi (z 0,44) cuma muat satu orang, fov 56 sampai 68.

## Anting dan telinga (25 Des, `barang-telinga.js`, episode "Adik Nggak Kenal Neneknya Sendiri")
- Pencerita `anting`, tiga keadaan: `"layar": 1` = di layar ponsel yang bersandar (tinggi 0,34 m, di meja pendek `y: 0.4`), menggantung di telinga Nenek; `"tekan": [0, 1, mulai, selesai]` = telinganya makin nempel, antingnya gepeng. `"pakai": "nenek", "melayang": true` (dengan `di` = tempat Nenek, `y: 1.1`) = menempel di telinga kanan Nenek dan ikut kepalanya. Tanpa keduanya: tergeletak.
- Supaya telinga di layar dan telinga asli sama bentuknya, beri tokohnya `"hias": ["telinga"]`. Padanan: layar `[-0.5, 0.585, 1.1]` ke `[-0.5, 0.54, 0.1]` fov 25; telinga asli kamera ±1,05 m tegak lurus, fov 20, tokohnya `hadap: 90`.
- Barang: `gambar_nenek` (gambar buatan Adik), `foto_bayi`, `bayi` (untuk `dekap`), `tulisan_kelas` (`teks`; menutup papan tulis kelas: `di: [0, -1.935]`, `y: 1.55`, `melayang`), `bingkai_foto` (`lebar`, `tinggi` lubangnya; dipasang ±1,1 m di depan kamera, yang di belakangnya jadi isi foto).
- Gerak: `rentang` (membuka tangan), `pamer` (kertas di depan dada; `barang`, `ukuran`, `angkat`, `samping`, `balik: 1` = gambarnya ke dirinya), `sodor` (mengulurkan `barang`; `angkat`), `jauhkan` (dua telapak mendorong; `tunda`).
- Nenek memeluk Adik tanpa tembus: jarak 0,45 m, Nenek `peluk` dengan `tinggiTangan: 0.48, lebar: 0.19`, Adik `peluk` dengan `lebar: 0.21`.
- Nada Nenek: `sahut` (berseru di telepon), `cari` (bingung manis), `haru` (mengenali suara cucu).

## Kebun permen, remot hilang (25 Des, `barang-kebun.js`, `barang-remot.js`, cerita stok yang disunting ulang)
- `letakkan`: tangan benar-benar menaruh atau menancapkan `barang` di `sasaran: [x, y, z]` (tempat ALAS barangnya, ruang dunia). `mulai`, `lama`, `lepas` = tangan ditarik dan barangnya tinggal; `ambil: 1` = kebalikannya (barang terangkat sejak `lepas`); `condong`, `turun` = membungkuk dan menekuk lutut; `isi` = pilihan untuk barangnya; `tampung` = barang di tangan lain. Sesudah potongan itu, tulis barangnya sendiri di `letak`.
- `pencet` (`barang: "remot"`/`"botol"`/`""` = tangan kosong, `arah: [x, y, z]`, `ujung` = dongak), `tepuk_benda` (`sasaran` = permukaan, `tempo`), `obok` (membungkuk mengobok-obok `sasaran`, `lebar`), `angkat_tangan` (`goyang` = digeledah), `gigit` (`barang`), `emut` (permen bertangkai), `siram`.
- Barang kebun: `bak_tanam` (`tulisan`, `lebar`, `warna`; permukaan tanah y 0,185), `permen_jejer` (`jumlah: [4, 7, mulai, selesai]` = muncul satu-satu), `permen_kebun`, `uang_tegak`, `brokoli`, `brokoli_rimbun` (`besar: [1, 4.9, mulai, selesai]`), `piring_brokoli`, `gunung_brokoli`, `buku_dongeng` (pakai `pamer`), `gembor`, `air_siram` (`melayang: true`), `dompet_tutup`.
- Barang remot: `garis_remot` (garis kapur di meja), `kunci_motor` (pakai `cermati`), `sisir_pink`, `kaus_kaki`, `bakwan`, `keranjang_mainan`, `alas_sofa`, `bantal_kuning`, `bantal_merah`.
- Ruang tamu `keadaan: [{ "nama": "sofa_bongkar", "serak": [[nama, x, z, hadap, y], ...], "isi": [[nama, x, z, hadap], ...] }]`: bantal alasnya copot. Duduk di atasnya `tinggi: 0.33`; anak maju ke z -1,0 supaya betisnya tidak masuk sofa.
- Pencerita `tv`: `acara: "juara"` (pertandingan selesai) dengan lakon tv `"muka": false`; `goyang: 1` = diguncang.
- Kamera ruang tamu dari arah TV: taruh di z 2,6-3,4 (dinding depan dan TV hilang sendiri di atas z 1,9). Di dalam ruangan terlalu dekat: satu orang pun terpotong.

## Kejadian yang sering disebut cerita (25 Des, `kejadian.js`)
- Keadaan `cuaca` (`jenis: "mendung"|"hujan"`, `rintik: 1` = gerimis, `kilat: [detik | "@kata"]` = petir, `gelap`): di luar langit, awan, garis hujan, air dari ujung atap; di dalam rumah hujannya di balik jendela. Suara hujan dipasang sendiri.
- Keadaan `tetes` (`di: [x, z]`, `dari`, `ke`, `genang`), `asap` (`di: [x, y, z]`, `warna: "asap"|"uap"`), `serbuk` (garam atau gula di lantai: `di`, `lebar`, `dalam`, `lama`). `berantakan` menerima `hindari: [[x, z]]` = titik berdiri tokoh.
- Gerak: `seruput` (`barang: "cangkir"|"gelas"|"gelas_sirup"`), `santap` (`permen|es|gorengan|kerupuk|potong`), `tabur_isi`, `aduk` (`wajan: [x, y, z]`), `cuci` (`bak`), `umpet_belakang` (`barang`), `pel`, `panggul` (bawaan tangga, boleh `jalan`), `hentak`, `cari`, `terduduk` (dewasa dan Adik saja).
- Barang: `selimut_atas`, `sarung_atas` (basah, menjuntai di atas lemari), `sarung`, `selimut_lipat`, `cangkir`, `payung_tutup`, `sutil`, `busa`, `piring_cuci`, `pel`, `bangku` (tinggi 0,42, untuk dinaiki), `pecahan`.
- Naik tangga: pakai `tangga_pijak`, bukan `tangga` (rok dan lengannya menembus rangka). Anak tangga pertama menjorok 0,24 m: tokoh berdiri 0,48 m dari titik tangganya, `y: 0.28`. Contoh letaknya di `pipeline/bidikan-kejadian.js` (`naik`).

## Warung garam, denda bentar (26 Des, `barang-stok.js`, cerita stok yang disunting ulang)
- Pencerita `garam` (bungkus di warung; `rasa: "gula"` = kembarannya yang tertukar, `loncat` = melompat minta dipilih, `harga: 1` = kartu harga, `ikat: 1` = diikat dengan sekantong gorengan). Dibawa orang: `{siapa: "garam", ikut: "ibu"}` dan orangnya `gerak: "bawa", barang: "bungkus_garam"`.
- Pencerita `celengan` dapat pilihan baru: `getar` (menindih ponsel yang berdering, 1 atau `[a, b, mulai, selesai]`), `penuh: 1` (koin menyembul), `remah: 1` (remah kerupuk di kepala). Tanpa pilihan itu bentuknya sama seperti dulu.
- Gerak: `lap_tangan` (mengelap tangan dengan `barang` kertas), `angkat_piala` (mengangkat barang di samping kepala, muka tidak tertutup), `tutup_mata` (berhitung petak umpet; `intip` = detik mengintip).
- Barang: `bungkus_garam`, `bungkus_gula`, `kantong_gorengan`, `kecap`, `sabun`, `kerupuk_bungkus`, `catatan_garam` (`noda` 0..1), `catatan_minyak`, `panci_sayur`, `butir_tuang` (`jatuh`, `mulai`, `selesai`), `mangkuk_koin`.
- Koin jatuh ke celengan: `koin` di `letak` dengan `y`, `y2`, `gerak: [a, b]`, `masuk`, `keluar`, `skala: 2.3`, `melayang: true`.
- Anak di belakang meja jualan atau meja makan: beri `dingklik` (`skala: 1.5`) dan naikkan anaknya `y` 0,3; tanpa itu cuma kelihatan dahinya.

- Jari dekat kamera: gerak `sodor_jari` (`angka` 1..4, `punggung: 1` = punggung tangan menghadap kamera, paling terbaca; `samping`, `angkat`, `maju`, `besar` = tangan dibesarkan seolah dekat lensa).

## Diet dan sepi (26 Des, juga di `barang-stok.js`)
- Pencerita `magicom` dapat pilihan: `isi` (0 = tinggal sebutir, 1 = penuh, 1..2 = menggunung dan tutupnya terdorong naik; boleh `[dari, ke, mulai, selesai]`), `kertas` (`"MALAM|TUTUP"`, atau `[lama, baru, detik]` = dibalik), `tanpaTutup: 1` (sedang dituangi beras, supaya tutup terbuka tidak menutupi muka orang). Magicom di meja dapur menyingkir sendiri selama magicom yang bercerita.
- Menuang beras: orang di belakang meja z -0,31, magicom z 0,36, `gerak: "tuang", barang: "baskom_beras", tinggiTuang: 1.09`, ditambah `butir_tuang` di `letak`.
- Gerak `bawa` menerima `angkatBawa` (m): barang diangkat lebih tinggi supaya tidak tertutup meja dan benda di depannya.
- Pencerita `toples` dapat pilihan: `kerupuk` 0..1 (isinya kerupuk), `busa: 1` (sedang dicuci di baskom penuh busa).
- Gerak `raba_kumis` (dua tangan memastikan kumisnya masih ada; Bapak dan Kakek).
- Barang: `piring_nasi` (`nasi` 0..1), `centong`, `baskom_beras` (`beras: 0` = kosong), `timbangan_badan` (`jarum` 0..1; orangnya `y: 0.056`), `nomor_antre` (`nomor`), `piring_kotor` (`jumlah` 1..14, `goyang: 1`), `kertas_meja` (`tulisan`, tergeletak di meja).
- Empat orang di belakang meja makan: Bapak (-1.18, -0.74), Ibu (-0.6, -0.6), anak di `dingklik` (-1.42, -0.1) dan (-0.4, -0.1) `y: 0.3`; kamera z 2,5 fov 50; pencerita di tepi depan meja (-0.92, 0.72) supaya besar.
- Butir banyak (`InstancedMesh`): ukuran butirnya taruh di bentuk dasarnya, bukan di skala tiap butir; pemeriksa perabot hanya membaca bentuk dasar dan akan mengira ada bola semeter.

## Hiasan dan barang tambahan (28 Des, `keadaan-tahun-baru.js`, `dandan.js`)
Semuanya mati bila tidak ditulis; film yang tidak memakainya sama persis dengan sebelumnya. Tidak ada unsur agama; kembang api hanya di luar rumah, tidak pernah dipegang anak.
- Keadaan `tahun_baru` (tempat yang punya titik `tali`: `ruangtamu`, `teras`, `halaman`, dan lain-lain; tulis juga `"malam": true`): bendera kertas segitiga warna-warni di tali, kembang api besar di balik jendela atau di langit. `hias: 0` = tanpa bendera, `kembang: 0` = tanpa kembang api. Hanya untuk malam itu; adegan sesudahnya dibiarkan polos supaya videonya tetap enak ditonton kapan saja.
- `pakai: ["topi_pesta"]` = topi kerucut kertas, warnanya sendiri per orang; `["topi_pesta", "#D8452F"]` untuk memilih. Dalam satu adegan semua yang memakai harus tetap memakai (diperiksa `tembus-sebut.js`).
- Keadaan `kasur_basah` (hanya `kamarbapak`): noda basah abu-abu kebiruan di seprai, selimutnya terkumpul di kaki ranjang. `di: [x, z]`, `besar` (0,2). Yang digambar hanya seprainya, tidak pernah baju atau badan orang.
- `gambar_anak` punya gambar tanpa tulisan: `kasur_dicoret`, `motor_busa`, `marah_dicoret`, `bola_rumput`, dan `kertas: "#CFEBC4"` = warna kertasnya (ada bekas lipatan, belakangnya polos). Untuk barang yang DIPEGANG pilihannya ditulis di `opsi`: `{ "gerak": "pamer", "barang": "gambar_anak", "opsi": { "gambar": "motor_busa", "kertas": "#FFE9A8" } }`. `pamer` + `balik: 1` = dibaca sendiri, penonton melihat belakangnya. Warna kertas yang sama dipakai terus untuk satu pemilik, supaya penonton bisa mengikuti kertasnya.
- `kertas_lipat` (`warna`) = selembar kecil yang sudah dilipat. Toples: `kertas: 0..4` = isinya kertas lipat, melompat-lompat saat gerak `kocok`; `tanpaTutup: 1` = mulutnya terbuka.
- `letakkan` dengan `lepas` + `jatuh: 0.17` = barangnya dilepas di atas wadah lalu jatuh sejauh itu (meter).
- `catat` + `polos: 1` = sampul bukunya tanpa label BELANJA. `rebah` + `selimut: 1.1` = selimut sedikit lebih tebal, untuk yang bersarung.
- `buih` = gumpalan busa sabun tanpa spons, ditempelkan di motor atau kepala kucing (`skala`). Bukan benda padat, jadi boleh menempel.
- Bunyi `kembang_api` (`pipeline/audio.js`, 1,9 detik): siulan, letusan jauh, gemeretak.
- Kaca toples bening dilewati `genggam.js`, jadi jari bisa masuk ke kaca. Toples kertas yang tertutup sudah punya dinding padat tak terlihat; toples kue belum (dibiarkan supaya film lama tidak berubah).
- Bidikan empat orang: layar tegak hanya selebar ±1,5 m pada jarak 4 m. Empat orang muat bila anak di depan (z 0,4) berselang-seling dengan orang dewasa di belakang (z -0,35), kamera z 4,1 fov 38.

## Episode khusus: banyak yang bicara, lebih panjang, versi pendek (28 Des)
Contoh yang bisa ditiru: `contoh/film-khusus-contoh.json` (karangan netral untuk uji). Episode biasa tidak berubah: satu pencerita + paling banyak satu tokoh, 88 detik.
- **Nama berkas wajib diawali `film-khusus`** (mis. `contoh/film-khusus-lebaran.json`) dan naskahnya berisi `"khusus": true`. Dari nama itu GitHub memberi waktu mesin 180 menit (biasanya 90).
- **Siapa bicara**: `"siapa"` boleh tokoh (`bapak`, `ibu`, `karin`, `adik`, `nenek`, `kakek`, `kakak`, `burt`, `buguru`, `warung`, `kurir`, `teman`) atau benda (`kulkas`, `tv`, `sapu`, ...). Kosong = pencerita utama. Setiap kalimat tokoh wajib punya `nada` miliknya; salah nada = pemeriksa menyebut pilihannya. Paling banyak 8 pengisi suara.
- **Mulut dan label**: yang mulutnya bergerak hanya yang sedang bicara, juga bila satu potongan berisi beberapa ucapan. `"bicara"` tidak perlu ditulis; `"bicara": false` = mulutnya sengaja diam. Label nama muncul untuk tokoh dan benda kedua; pencerita utama tanpa label. Ekspresi seperti `kaget` memang membuka mulut sedikit: untuk yang mendengarkan lebih aman `bingung` atau `datar`.
- **Lama**: `"durasiMaks": 150` (paling banyak 150; tanpa itu 88).
- **Versi pendek untuk Facebook** (menolak di atas 90 detik): beri `"pendek": true` pada kalimat yang ikut, jumlahnya paling lama 88 detik. Kalimat 1 wajib ikut (judul), kalimat terakhir sebaiknya ikut. Gambarnya ikut kalimatnya, jadi kalimat yang ikut sebaiknya punya `syuting` sendiri. Baca ulang hanya kalimat bertanda: ceritanya harus tetap utuh dan ada kata sambungnya. Tanpa tanda = tidak tayang di Facebook bila lebih dari 90 detik.
- Periksa: `node alat/periksa-perabot.js contoh/film-khusus-x.json` mencetak aturan naskah, perkiraan lama kedua versi, dan jumlah rekaman suaranya sebelum memeriksa gambar.
- Tokoh atau benda baru yang boleh bicara: tambah satu baris di `penutur.js` (suara, watak, label). Suara tidak boleh sama dengan yang lain; `node uji-worker/suara-banyak.js` memeriksanya.

## Rumah, pasar, telepon, sekolah (28 Des, `barang-stok2.js`, `barang-parkir.js`, `barang-ponsel.js`, `barang-kelas.js`, `keadaan-stok2.js`)
Semuanya mati bila tidak ditulis. Uraian tiap pilihan ada di kepala berkasnya; di sini hanya yang sering dipakai.
- `tetapan.<pencerita>` = pilihan tetap benda itu sepanjang cerita (contoh `{ "sapu": { "debu": 1 }, "hp": { "casing": "#92BFDF" } }`); yang ditulis di lakon menang. `tetapan.naik` = kaki perabot lebih tinggi supaya kolongnya bisa disapu, `tetapan.jemuranKosong` = tempat kosong di tali jemuran.
- Benda bermuka yang dibawa orang: orangnya memegang barang polosnya, bendanya ditulis `{ "siapa": "tas", "ikut": "nenek", "di": [x, z] }` (WAJIB ada `di`). Pasangannya: sapu `sapu_muka`, hp `ponsel_muka`, tas `tas_muka`, toples `toples_nastar`, garam `bungkus_garam`.
- Pencerita `jam`: `putarJam: [[j, m], [j, m], mulai, selesai]`, tangan yang memutarnya `gerak: "putar_jarum"`. Pencerita `kipas`: `tengok`, `ayun`, `cobaAngguk`, `tombolGeleng`. Pencerita `tas`: `buka` dan `buku` 0..1 (boleh `[dari, ke, mulai, selesai]`).
- Gerak rumah: `menyapu`, `sapu_kolong`, `tumpu_sapu`, `bawa_sapu`, `buka_dompet`, `jemur_kain`, `cuci_piring`, `ketok_palu`, `lap_barang`, `kibas_tangan`. `sapu_kolong` genggamannya sudah bersih untuk Ibu, Bapak, Adik; untuk Karin, Nenek, Kakek jarinya masih masuk gagang 7-11 mm, jadi betulkan dulu sebelum dipakai. Parkir: `aba_aba`, `tepuk_saku`, `beri_uang`, `setir_rapi`, `setir_makan`. Telepon: `telepon_muka`, `lihat_ponsel`, `sodor_ponsel`, `telepon_omel`, `omel`, `tegap`.
- `raih` menerima `jari: "buka"` = telapak terbuka yang diam di atas barang (menepuk tas, menahan tutup).
- Bergandengan: orang pertama `gerak: "digandeng"` (`tangan`, `temu: [x, y, z]` ruang tokoh, `arahTangan`), LALU pasangannya `gerak: "gandeng"` (`kepada`, `tangan`). Urutan di `lakon` harus begitu karena yang kedua membaca tangan yang pertama. Jarak berdampingan ±0.62 m (dewasa-anak); lebih dari ±0.68 tangannya tidak sampai. Boleh sambil `jalan` dengan `dari`/`ke` yang sejajar, dan tangan satunya boleh membawa barang (`kiri`).
- Mengintip dari jendela kelas: `keadaan: ["jendela_luas"]`, orangnya di luar `di: [-2.93, z]`, `hadap: 90`, `gerak: "ngintip"`, `muncul: [[detik, 0..1], ...]`. z tengah daun jendela: 1.125, 1.675, -0.225, -0.775. `y` 0.2 supaya mulutnya kelihatan. Pemeriksa perabot akan menyebut kepalanya menembus dinding kiri: lubang jendelanya tidak dihitung, jadi periksa lewat gambar.
- Murid: bangku x -1.05 / 0.05 / 1.15, z 0.57 / 1.67, `hadap: 180`, `tinggi: 0.33`; meja di z - 0.42 setinggi 0.518. Teman sekelas `baju` `"sekolah"`, `"2"`, `"3"`, `"4"` dengan `no` berbeda. Yang menulis diberi `kertas_meja`.
- `papan_bintang` di dinding kiri papan tulis: `di: [-1.93, -1.96], y: 1.62, melayang: true`.
- Keadaan `sore` (`kuat` 0..1): matahari rendah, langit jingga; di dalam rumah dari jendelanya.
- `pergelangan.js`: tangan kosong yang masih tergantung di sisi badan lalu mulai terangkat diluruskan mengikuti lengan bawahnya, supaya jarinya tidak masuk lengan baju sendiri. Berlaku untuk semua film, hanya pada bingkai awal gerak.

## Uji
`MODUL3D=/tmp/modul3d node mesin3d/film/uji-film.js lembar.jpg` menggambar semuanya sekali (±2,5 menit) dan gagal bila ada galat, gambar kosong, atau posisi rusak. Jalankan setiap kali mesin film diubah.

## Berkas
`bahan.js` permukaan dan bentuk; `muka.js` ekspresi; `orang.js` keluarga; `hewan.js` kucing; `gerak.js` perbuatan (jalan, tunjuk, sapu, minum, angkat_kaki, makan, ...); `gerak-lagi.js` gerak dan barang tambahan; `kejadian.js` cuaca, tetes, asap, dan perbuatan rumah tangga; `barang-kipas.js` kipas bongkar pasang, alat listrik, gerak tukang; `barang-pahlawan.js` kolong ranjang, kilat petir, tengkurap; `barang-raket.js` kok, raket, papan skor, nyamuk; `barang-telinga.js` anting, ponsel berisi telinga, gambar Adik, bingkai foto; `barang-kebun.js` bak tanam, permen, brokoli, menaruh barang; `barang-remot.js` memencet, mengobok, sofa dibongkar; `tamu.js` tamu dan baju; `pencerita.js` benda bicara; `ruang.js` bahan bangunan; `tempat.js` dapur dan jalan; `tempat-rumah.js`, `tempat-luar.js`, `tempat-lagi.js` tempat lain; `kendaraan.js` angkot dan mobil; `keadaan.js` mati lampu, bocor, arisan, ...; `barang-lagi.js` paket benda; `barang-lebaran.js`, `gerak-lebaran.js`, `dandan.js`, `pencerita-lagi.js`, `rekam.js`, `hewan-lagi.js` puasa sampai Lebaran; `baju-lagi.js` baju kondangan; `panggung.js` kamera, cahaya, tulisan; `susun.js` naskah + waktu suara -> story; `tembus.js`, `padat.js`, `tembus-perabot.js`, `periksa-perabot.js` pemeriksa tembusan dan kamera.

`bahan.js` permukaan dan bentuk; `muka.js` ekspresi; `orang.js` keluarga; `kerudung.js` kain kerudung dan ukuran peci; `momen.js` kapan dipakai; `hewan.js` kucing; `gerak.js` perbuatan (jalan, tunjuk, sapu, minum, angkat_kaki, makan, ...); `gerak-lagi.js` gerak dan barang tambahan; `barang-kipas.js` kipas bongkar pasang, alat listrik, gerak tukang; `barang-pahlawan.js` kolong ranjang, kilat petir, tengkurap; `barang-raket.js` kok, raket, papan skor, nyamuk; `barang-telinga.js` anting, ponsel berisi telinga, gambar Adik, bingkai foto; `barang-kebun.js` bak tanam, permen, brokoli, menaruh barang; `barang-remot.js` memencet, mengobok, sofa dibongkar; `tamu.js` tamu dan baju; `pencerita.js` benda bicara; `ruang.js` bahan bangunan; `tempat.js` dapur dan jalan; `tempat-rumah.js`, `tempat-luar.js`, `tempat-lagi.js` tempat lain; `kendaraan.js` angkot dan mobil; `keadaan.js` mati lampu, bocor, arisan, ...; `barang-lagi.js` paket benda; `barang-lebaran.js`, `gerak-lebaran.js`, `dandan.js`, `pencerita-lagi.js`, `rekam.js`, `hewan-lagi.js` puasa sampai Lebaran; `barang-isi-rumah.js`, `gerak-isi-rumah.js`, `plastik.js`, `keadaan-isi-rumah.js` isi rumah; `baju-lagi.js` baju kondangan; `panggung.js` kamera, cahaya, tulisan; `susun.js` naskah + waktu suara -> story; `tembus.js`, `padat.js`, `tembus-perabot.js`, `periksa-perabot.js` pemeriksa tembusan dan kamera.
Suara `pipeline/suara-rumah.js` (pencerita + satu tokoh); episode khusus `penutur.js` (daftar suara) + `pipeline/suara-banyak.js` (rekaman) + `pipeline/film-khusus.js` (aturan, versi pendek); musik `pipeline/suasana-rumah.js`.

## Naskah
Contoh lengkap: `contoh/film-kue.json`. Tiap kalimat punya `teks`, `siapa` (kosong = pencerita), `nada`, `celah` (jeda sebelum kalimat), dan `syuting` (potongan gambar). `pada: "kata"` = potongan dimulai saat kata itu diucapkan; `"@kata"` = detik kata itu di dalam potongan; `hening` = musik berhenti untuk jeda lucu.
Produksi: mode `penuh` + setelan `{"profil":"3d","naskahFile":"contoh/film-kue.json"}`.
