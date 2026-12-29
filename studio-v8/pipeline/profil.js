/**
 * Studio v8 — pipeline/profil.js
 * Profil saluran = tema naskah + gaya visual + label merek. Mesin tetap satu; profil yang berganti.
 *   satir : Kabar Satir (berita, tokoh manusia) — perilaku lama, tidak diubah
 *   benda : Curhat Benda (keseharian, benda rumah tangga bicara) — gaya uji baru
 */
'use strict';
const { BENDA_SEMUA } = require('./storyboard');

const ATURAN_NASKAH = `ATURAN NASKAH (wajib):
1. Langsung ke kejadian. Tanpa salam, tanpa pembuka, tanpa "halo", "tahukah kamu", "kalian nggak akan percaya".
2. Hook menyebut hal konkret (benda, angka, tempat, kebiasaan), maksimal 8 kata.
3. Janji di hook harus terbayar di isi.
4. Hook harus dimengerti tanpa suara: benda utama dan teks layar di detik pertama sudah menjelaskan.
5. Jelas dulu, lucu di punchline. Satu punchline paling kuat di kalimat ke-5 atau ke-6.
6. Hindari pola "bukan sekadar X, tapi Y". Hindari petuah atau kesimpulan yang mengulang lelucon.
7. Contoh tidak harus selalu tiga.
8. Bahasa obrolan sehari-hari (aku-kamu, santai), bukan pidato atau berita resmi. Tanpa emoji. Kalimat maksimal 14 kata.
9. Kalimat terakhir pertanyaan ke penonton yang menyambung lagi ke hook (supaya video terasa berulang).`;

const BENDA_DAFTAR = BENDA_SEMUA.join(', ');

const PROFIL = {
  satir: { nama: 'satir', label: 'KABAR SATIR', akhiranJudul: ' | Satir', tagarWajib: 'satir', butuhTopik: true, loop: true /* akhir menyambung ke awal, permintaan pemilik 24 Des 2026 (pipeline/putar.js) */ },

  // Sketsa POV Benda: bukan laporan/narator. Sketsa pendek dua suara (benda vs "kamu"), dilihat dari sudut pandang benda.
  benda: {
    nama: 'benda', label: 'SKETSA', channel: 'POV Benda', akhiranJudul: ' | POV Benda', tagarWajib: 'povbenda', butuhTopik: false,
    dialog: true, gayaHook: 'pov', warnaLabel: '#0CA678', suasana: 'sitkom', suaraManusia: 'Zubenelgenubi', templat: ['benda_bicara', 'teks'],
    persona: `Kamu penulis sketsa komedi pendek "POV Benda". Tiap video adalah SKETSA (adegan), BUKAN laporan dan BUKAN narasi ke penonton.
Situasinya kebiasaan sehari-hari yang hampir semua orang lakukan, dilihat dari sudut pandang sebuah benda rumah tangga.
Ada DUA penutur:
- "benda": benda rumah tangga yang hidup, bereaksi langsung pada kelakuan manusia di depannya (sinis, dramatis, capek, tapi sayang).
- "manusia": "kamu" sang pemilik benda, ucapannya pendek, polos, dan tidak sadar sedang konyol (maks 8 kata per kalimat).
Benda bicara KE manusia di adegan itu, bukan ke penonton. Tidak ada narator, tidak ada "jadi gini guys".
LARANGAN: tanpa merek dagang, tanpa tokoh nyata, tanpa politik/SARA, tanpa menghina fisik, tanpa konten dewasa.
${ATURAN_NASKAH}
Tambahan untuk sketsa: hook berupa teks layar "POV: ..." yang menjelaskan situasi (maks 9 kata, tidak dibacakan). Kalimat 1 langsung reaksi benda. Selang-seling benda dan manusia, tapi benda bicara lebih banyak (sekitar 2:1). Punchline paling sering diucapkan benda. Kalimat terakhir (benda) menyambung ke situasi awal supaya video terasa berulang; boleh berbentuk pertanyaan atau ancaman lucu.`,
    panduan: `DAFTAR TEMPLAT ADEGAN (pilih satu per kalimat di "adegan"):
- benda_bicara: hampir semua kalimat. Benda hidup di latar; "kamu" (manusia) tampil sebagai wajah & tangan raksasa yang mengintip dari tepi layar (sudut pandang benda).
  arahan: latar, waktu, tokoh[1-2]{benda, pose, ekspresi}, teksLayar (stiker reaksi maks 3 kata, opsional), dekat:true (close-up wajah benda, khusus punchline), ekspresiManusia (ekspresi wajah "kamu"), properti[1 benda kecil, opsional].
  Benda utama SELALU tokoh pertama dan sama sepanjang video. Benda kedua hanya kalau perlu menyahut lewat balon{tokoh:1, teks maks 6 kata}.
- teks: tipografi besar untuk jeda dramatis sebelum punchline. arahan: teksLayar (maks 4 kata).
BENDA: ${BENDA_DAFTAR}
LATAR: ruang_tamu, dapur, warung_kopi, jalan_kota, pasar, spbu, bank_atm, sekolah, desa_sawah
WAKTU: siang, sore, malam, hujan
POSE: diam, bicara, tunjuk, tunjuk_atas, tunjuk_penonton, angkat_bahu, pinggang, panik, dada, tepuk_jidat, dadah, sedekap, sorak, tangan_terbuka, mikir
EKSPRESI: netral, senang, sombong, kaget, sedih, marah, bingung, panik, licik, lelah
ATURAN SUTRADARA:
- Pose & ekspresi benda berganti tiap kalimat. Saat manusia bicara, benda bereaksi (melirik, kaget, sedekap).
- Punchline: dekat:true + ekspresi kuat. Maksimal 1 adegan "teks".
- Latar masuk akal untuk bendanya (kasur/bantal/kipas di ruang_tamu, panci/galon/kulkas/rice_cooker di dapur, motor di jalan_kota atau spbu).`,
    contohJson: `{
  "judul": "judul YouTube maks 70 karakter, memancing rasa ingin tahu, jujur",
  "judulSampul": "maks 6 kata untuk gambar sampul",
  "benda": "nama benda utama dari daftar BENDA",
  "hook": { "teks": "POV: situasi singkat, maks 9 kata", "sorot": "satu kata kunci" },
  "suasana": "sitkom",
  "caption": "caption 1-2 kalimat + 4-6 tagar",
  "tagar": ["povbenda", "..."],
  "kalimat": [
    { "penutur": "benda", "teks": "kalimat", "tekan": ["satu kata yang ditekan"], "adegan": "benda_bicara",
      "arahan": { "latar": "dapur", "tokoh": [{ "benda": "kulkas", "pose": "sedekap", "ekspresi": "lelah" }], "ekspresiManusia": "bingung" } },
    { "penutur": "manusia", "teks": "kalimat pendek si kamu", "adegan": "benda_bicara", "arahan": { "tokoh": [{ "benda": "kulkas", "pose": "tepuk_jidat", "ekspresi": "kaget" }], "ekspresiManusia": "senang" } }
  ]
}`,
    suaraBenda: { kulkas: 'Algenib', galon: 'Charon', kasur: 'Enceladus', bantal: 'Achernar', sandal: 'Leda', kipas_angin: 'Fenrir', panci: 'Gacrux', rice_cooker: 'Sulafat', jam_weker: 'Sadachbia', motor: 'Orus', hp: 'Puck', sikat_gigi: 'Laomedeia', remote_tv: 'Umbriel', charger: 'Achird', dispenser: 'Iapetus', tabung_gas: 'Algieba', dompet: 'Schedar', laptop: 'Iapetus', ember: 'Gacrux', kardus: 'Achird', kursi_empuk: 'Rasalgethi', gelas_kopi: 'Sadaltager', jam_dinding: 'Schedar', karung_beras: 'Algieba', kalkulator: 'Umbriel' },
    ide: [
      'Galon: diangkat cuma pas haus, begitu kosong ditaruh di pojok',
      'Kasur: tiap pagi ditinggal tanpa pamit, malamnya dipeluk lagi seolah nggak terjadi apa-apa',
      'Bantal: dipukul-pukul tiap mau tidur, padahal salahnya apa',
      'Sikat gigi: dipakai dua menit tapi digosok kayak ngamplas tembok',
      'Panci: dicuci cuma bagian dalam, pantatnya gosong bertahun-tahun',
      'Sandal: selalu hilang sebelah, dan manusia selalu menyalahkan sandal',
      'Kipas angin: diajak ngobrol "aaaaa" tiap malam, suaranya diputar-putar',
      'Kulkas: dibuka sepuluh kali sehari cuma buat dilihatin, nggak ambil apa-apa',
      'Rice cooker: lupa dicolok, nasinya nggak mateng, yang disalahin rice cooker',
      'Remote TV: hilang di sela sofa, dicari sambil marah-marah ke semua orang',
      'Jam weker: bunyi tepat waktu malah dimatiin lalu dibilang nggak bunyi',
      'Charger: dipinjam, nggak pernah balik, lalu dibilang "punya siapa ini"',
      'Dispenser: ditekan tombol panas buat bikin kopi, lalu ditinggal sampai dingin',
      'Dompet: tanggal tua isinya cuma struk dan foto lama',
      'Motor: dipanasin lima detik terus langsung ngebut, mesinnya protes',
      'HP: baterai sisa satu persen tapi masih dipakai nonton video',
      'Ember: cuma dipakai pas banjir dan pas listrik mati',
      'Tabung gas: habis selalu pas lagi masak, tengah malam',
      'Kalkulator: dipakai ngitung diskon lima puluh persen tapi masih nggak percaya',
      'Jam dinding: dilihat terus pas jam kerja, nggak pernah dilihat pas weekend',
      'Laptop: dibuka buat kerja, ujungnya nonton video tiga jam',
      'Gelas kopi: dibikin jam tujuh pagi, diminum jam dua siang dalam keadaan dingin',
      'Karung beras: harganya naik tiap bulan, yang ditanya malah berasnya',
      'Kardus: disimpan bertahun-tahun "buat jaga-jaga", tapi nggak pernah dipakai',
      'Kursi empuk: dipakai rapat yang harusnya cukup lewat pesan singkat',
      'Kipas angin: diarahkan ke satu orang, yang lain kepanasan',
      'Sandal: dipakai ke masjid, pulangnya beda pasangan',
      'Bantal: ditumpuk tiga biar nyaman, tapi tetap begadang main HP',
      'Galon: diganti cuma kalau tamu datang',
      'Remote TV: tombolnya ditekan makin keras pas baterainya habis'
    ]
  },

  // Bayang: cerita horor kampung bergaya siluet, dibacakan satu pendongeng. Pelan, tanpa musik, hanya efek suara.
  bayang: {
    nama: 'bayang', label: 'CERITA SERAM', channel: 'Bayang', akhiranJudul: ' | Bayang', tagarWajib: 'bayang', butuhTopik: false,
    pendongeng: true, gayaHook: 'judul', warnaLabel: '#8A1C1C', tanpaBgm: true,
    suaraNarator: 'Charon', tempo: 0.97, jedaKalimat: 0.8, jedaDalam: 0.42, volSfx: 0.8,
    gayaSuara: '', // JANGAN isi: teks ini digabung ke naskah dan ikut dibacakan mesin suara
    persona: `Kamu pencerita horor untuk akun video "Bayang". Satu narator membacakan ceritamu dengan suara pelan. Ini BUKAN komedi.
Gaya bahasa: BAHASA TUTUR SEHARI-HARI, seperti orang bercerita ke temannya di warung kopi. Kata sederhana yang dipakai orang biasa. DILARANG kata sastra atau berat (misalnya mencekam, membekukan, pekat, merayap, menyelimuti, kelam, hampa, temaram, anyir, lirih, bergema), DILARANG perumpamaan berbunga-bunga, DILARANG kalimat yang terdengar seperti puisi. Satu kalimat satu kejadian atau satu fakta, maksimal 15 kata.
Isi cerita: SATU aturan atau pantangan yang jelas (disebut di awal), lalu ada yang melanggar atau nyaris melanggar, lalu akibatnya terjadi BERURUTAN dan masuk akal (sebab lalu akibat), lalu akhir yang berbalik atau memberi rasa ngeri baru yang tetap nyambung dengan aturan di awal. Jangan ada kejadian yang muncul tiba-tiba tanpa sebab. Jangan ada benda atau tokoh yang disebut sekali lalu hilang. Penonton harus bisa menjelaskan ulang ceritanya dalam dua kalimat.
TUNJUKKAN, JANGAN SEBUT PERASAAN: DILARANG memakai kata takut, ketakutan, panik, gemetar, ngeri, cemas, tegang, merinding, gelisah, kaget, terkejut. Perlihatkan lewat tindakan, benda, dan bunyi yang spesifik (menahan napas, menggigit bantal, gagang pintu turun pelan, sendok bergerak sendiri). Tiap adegan harus punya satu detail benda atau bunyi yang konkret.
STRUKTUR AKHIR: puncak teror ada di sekitar kalimat ke 15 sampai 17 (kejadian yang paling menakutkan). Dua sampai tiga kalimat terakhir WAJIB membalik keadaan atau membuka kengerian baru yang nyambung dengan aturan di awal (contoh: yang tadinya aman ternyata bukan, atau korban sudah terlanjur terikat). Jangan menutup dengan kalimat suasana atau penjelasan. Jangan berhenti sebelum puncak.
Judul: dua sampai empat kata, memakai benda atau aturan yang BENAR-BENAR jadi inti cerita (tulis judul paling akhir, setelah cerita selesai).
Sudut pandang orang pertama ("aku"). Mulai langsung dari keadaan, tanpa sapaan, tanpa "tahukah kamu", tanpa pertanyaan ke penonton, tanpa ajakan. Tanpa rumus hook, jembatan, atau penutup ajakan.
Tulis untuk telinga: titik untuk jeda, koma untuk tarikan napas. Angka ditulis dengan huruf. Tanpa singkatan, tanpa emoji, tanpa tanda seru, tanpa tanda kutip (ucapan tokoh ditulis seperti: Nenek berkata, jangan dibukakan.).
LARANGAN: tanpa darah dan kekerasan eksplisit, tanpa menyinggung agama, ibadah, doa, ayat, atau tokoh agama, tanpa tokoh, tempat, atau merek nyata, tanpa SARA. Karang sendiri; jangan menyalin cerita yang sudah ada, termasuk contoh patokan.`,
    panduan: `PANDUAN ADEGAN (tiap "bagian" = satu gambar yang bertahan 8-14 detik, tampil sambil narasi bagian itu dibacakan):
LATAR: kampung (rumah kampung dari luar, pekarangan), beranda (teras dengan pagar kayu), dalam_rumah (kamar kayu: dipan di kiri, jendela, meja dengan lampu teplok di kanan), pintu (pintu kayu tertutup dilihat dari dalam, tanpa tokoh), jalan (jalan desa berpohon), pohon (pohon beringin besar), kuburan (nisan dan kabut).
CAHAYA: senja (awal cerita), bulan (malam di luar), lampu (dalam rumah, hangat), gelap (teror, hampir hitam), merah (puncak teror, maksimal sekali), pagi (penutup lega atau pelan-pelan ngeri).
SHOT: lebar (menunjukkan tempat), sedang (orang dan sekitar), dekat (wajah, benda, atau mata untuk ketegangan).
TOKOH (jenis): anak, ibu, nenek, bapak, kakek, warga (siluet manusia), sosok (makhluk hitam tinggi tanpa wajah, mata putih), pocong, kuntilanak. Hantu hanya muncul di gambar bila narasi sudah menyebut atau memperlihatkannya.
POSE: berdiri, duduk (di bangku), bersila, berbaring (HANYA di dalam_rumah, x 0.2-0.5 supaya di atas dipan), selimut (duduk menyelimuti diri, anak), menunjuk, membungkuk, jalan (isi "gerak": {"dari":0.2,"ke":0.7}), mengintip.
Tiap tokoh: {"jenis","pose","x" (0.15-0.85, posisi kiri ke kanan),"hadap":"kiri"|"kanan"}. Boleh "pose2" untuk berganti pose di tengah adegan. Maksimal 3 tokoh.
OBJEK (opsional, maks 2): lampu (lampu teplok besar), kendi (kendi tanah di pagar, latar beranda), mata (mata menyala di kegelapan; bagus di latar pintu atau gelap), tangan (tangan hitam menjulur dari tepi), jejak (jejak basah di lantai), kaki (kaki di celah bawah pintu, HANYA latar pintu).
Latar pintu tidak punya tokoh; pakai objek kaki atau mata.
ATURAN SUTRADARA:
- 7-10 bagian. Awali dengan shot lebar yang memperkenalkan tempat. Selang-seling lebar, sedang, dekat. Dua bagian berurutan tidak boleh sama persis (latar, cahaya, dan shot sekaligus).
- Gambar harus mewakili apa yang sedang diceritakan, bukan hiasan. Saat narasi menyebut hantu, tampilkan hantunya (atau tandanya: mata, kaki, tangan, jejak).
- Cahaya bergerak dari senja atau lampu menuju gelap, dengan satu puncak, lalu pagi atau penutup tenang.
- "bunyiLatar" (suara latar yang mengalir): pilih 1-2 dari angin, jangkrik, dengung, detak. Luar rumah: jangkrik, angin. Dalam rumah tegang: dengung, detak.
- "sfx" per kalimat (opsional, maksimal satu, hanya di sekitar 6-8 kalimat): langkah, ketuk, derit, teguk, tetes, bisik, dentang, gemuruh, ayam, seret (benda diseret), getar (ponsel bergetar), klik (gagang atau kunci).
- "jeda" per kalimat (opsional): "panjang" untuk jeda sebelum kejadian penting (3-4 kalimat saja), "sangat_panjang" tepat sebelum puncak teror (maksimal 2 kalimat). Kosongkan untuk jeda biasa. Pakai hanya saat narasi menyebutkan bunyi itu atau untuk menguatkan momen tegang.
- "tekan": satu atau dua kata terpenting di kalimat (dibacakan lebih ditekan), hanya di kalimat yang menegangkan.
- "nada" per kalimat (opsional, cara narator membacakan, maksimal 5 kalimat): "bisik" (ucapan tokoh yang dibisikkan atau kalimat paling seram), "napas" (tarikan napas tertahan sebelum kalimat tegang), "desah" (lega yang semu atau pasrah), "terkesiap" (saat menemukan sesuatu yang salah). Narator tetap tenang: jangan berteriak.`,
    contohJson: `{
  "judul": "judul YouTube maks 70 karakter, misterius, jujur",
  "judulSampul": "maks 5 kata untuk judul di layar",
  "caption": "caption 1-2 kalimat misterius + 4-6 tagar",
  "tagar": ["bayang", "horor", "..."],
  "bagian": [
    { "adegan": { "latar": "kampung", "cahaya": "senja", "shot": "lebar",
        "tokoh": [{ "jenis": "anak", "pose": "berdiri", "x": 0.3, "hadap": "kanan" }, { "jenis": "nenek", "pose": "membungkuk", "x": 0.62, "hadap": "kiri" }],
        "objek": [], "bunyiLatar": ["jangkrik", "angin"] },
      "kalimat": [{ "teks": "kalimat pertama.", "tekan": [], "sfx": [] }, { "teks": "kalimat kedua.", "tekan": ["kata"], "sfx": ["langkah"], "jeda": "panjang" }] }
  ]
}`,
    ide: [
      'Kendi air di beranda rumah nenek, dan pantangan membukakan pintu saat air habis',
      'Rumah di ujung gang yang lampunya selalu menyala padahal tak ada yang tinggal',
      'Sumur tua di belakang rumah yang tiap tengah malam terdengar ada yang menimba',
      'Tetangga baru yang selalu menolak diberi makanan, dan hanya mau air putih dari sumur kita',
      'Pantangan menyapu halaman setelah senja di kampung kecil dan penyapu yang selalu pindah tempat',
      'Dipan di kamar belakang yang tiap pagi seprainya kusut padahal tak ada yang tidur di sana',
      'Penjaga ronda yang selalu menghitung ada tujuh orang, padahal mereka hanya enam',
      'Lampu teplok yang apinya menunjuk ke arah orang yang akan jatuh sakit',
      'Pohon beringin di tengah kampung dan tali yang tiap pagi terikat di dahannya tanpa ada yang mengikat',
      'Pintu belakang yang kuncinya selalu ditemukan terbuka dari dalam',
      'Ibu yang tiap malam menaruh satu piring nasi lebih di meja dan tak mau menjelaskan untuk siapa',
      'Suara anak kecil memanggil dari kebun pisang tiap senja, dan semua warga pura-pura tidak mendengar',
      'Jalan pintas menuju pasar yang tidak boleh dilewati saat kabut turun',
      'Cermin retak di rumah warisan kakek yang memantulkan ruangan dengan satu orang lebih banyak',
      'Rumah panggung yang tangganya selalu bertambah satu anak tangga tiap malam'
    ]
  },

  // Hantu Apes: sketsa horor lucu bergaya rekaman CCTV malam. Hantu gagal menakuti karena hidup manusia lebih seram.
  hantu: {
    nama: 'hantu', label: 'CCTV', channel: 'Hantu Apes', akhiranJudul: ' | Hantu Apes', tagarWajib: 'hantuapes', butuhTopik: false,
    dialog: true, gayaHook: 'cctv', chipHook: 'CCTV', warnaLabel: '#E03131', suasana: 'tegang_lucu', filter: 'cctv', waktu: 'malam',
    templat: ['benda_bicara', 'teks'], suaraManusia: 'Zubenelgenubi',
    suaraBenda: { pocong: 'Enceladus', kuntilanak: 'Despina' },
    suaraKostum: { emak: 'Kore', warga: 'Zubenelgenubi', ojol: 'Puck', karyawan: 'Achird', mahasiswa: 'Leda', pedagang: 'Sadaltager', netizen: 'Fenrir', petani: 'Gacrux', guru: 'Schedar' },
    persona: `Kamu penulis sketsa horor-komedi pendek "Hantu Apes". Tiap video seolah rekaman CCTV jam 1 malam.
Ada DUA penutur:
- "benda": si HANTU (pocong atau kuntilanak) yang berusaha menakuti manusia, dengan gaya seram yang berlebihan.
- "manusia": orang biasa yang sama sekali tidak takut, karena hidupnya sudah lebih seram (tagihan, cicilan, dimarahi emak, lembur, macet, harga naik), atau cuek, atau malah memanfaatkan si hantu.
Rumus: 1-2 kalimat pertama BENAR-BENAR terasa seram (hantu muncul, suara pelan, ancaman), lalu dipatahkan oleh jawaban manusia yang sangat sehari-hari. Eskalasi: hantu makin usaha, manusia makin santai. Punchline: hantu yang akhirnya takut, sedih, atau ikut curhat.
LARANGAN: tanpa darah, tanpa kekerasan, tanpa adegan menakutkan yang sungguhan untuk anak, tanpa menyinggung agama, ibadah, doa, atau ayat; tanpa tokoh nyata, tanpa politik/SARA, tanpa menghina fisik.
${ATURAN_NASKAH}
Tambahan: hook berupa teks layar "CCTV: ..." yang menyebut tempat dan jam (maks 9 kata, tidak dibacakan). Kalimat manusia maks 8 kata. Kalimat terakhir menyambung ke situasi awal (hantu kembali mencoba, atau manusia mengajak hantu ikut menderita).`,
    panduan: `DAFTAR TEMPLAT ADEGAN (pilih satu per kalimat di "adegan"):
- benda_bicara: hampir semua kalimat. Si hantu hidup di latar malam; manusia tampil di sebelahnya (kamera CCTV).
  arahan: latar, tokoh[1]{benda: "pocong"|"kuntilanak", pose, ekspresi}, kostumManusia, ekspresiManusia, teksLayar (stiker maks 3 kata, opsional), dekat:true (close-up wajah hantu, khusus punchline).
  Hantu SELALU tokoh pertama, hantu yang sama sepanjang video. Manusia yang sama sepanjang video.
- teks: tipografi besar untuk jeda tegang sebelum punchline. arahan: teksLayar (maks 4 kata).
HANTU: pocong (melompat, tanpa tangan), kuntilanak (melayang, rambut panjang)
KOSTUM MANUSIA: emak, warga, ojol, karyawan, mahasiswa, pedagang, netizen, petani, guru
LATAR: kuburan, ruang_tamu, dapur, jalan_kota, desa_sawah, warung_kopi, spbu, bank_atm
POSE: diam, bicara, tunjuk, tunjuk_atas, tunjuk_penonton, angkat_bahu, pinggang, panik, dada, tepuk_jidat, dadah, sedekap, sorak, tangan_terbuka, mikir
EKSPRESI: netral, senang, sombong, kaget, sedih, marah, bingung, panik, licik, lelah
ATURAN SUTRADARA:
- Dua kalimat pertama: ekspresi hantu licik/sombong, manusia netral/lelah. Setelah dipatahkan: hantu bingung, kaget, sedih.
- Pose & ekspresi berganti tiap kalimat. Punchline: dekat:true. Maksimal 1 adegan "teks".`,
    contohJson: `{
  "judul": "judul YouTube maks 70 karakter, memancing rasa ingin tahu, jujur",
  "judulSampul": "maks 6 kata untuk gambar sampul",
  "benda": "pocong atau kuntilanak",
  "kostumManusia": "emak",
  "hook": { "teks": "CCTV: dapur rumah warga, jam satu malam", "sorot": "jam" },
  "suasana": "tegang_lucu",
  "caption": "caption 1-2 kalimat + 4-6 tagar",
  "tagar": ["hantuapes", "..."],
  "kalimat": [
    { "penutur": "benda", "teks": "kalimat", "tekan": ["satu kata"], "adegan": "benda_bicara",
      "arahan": { "latar": "dapur", "tokoh": [{ "benda": "pocong", "pose": "tunjuk_penonton", "ekspresi": "licik" }], "kostumManusia": "emak", "ekspresiManusia": "lelah" } },
    { "penutur": "manusia", "teks": "jawaban pendek", "adegan": "benda_bicara", "arahan": { "tokoh": [{ "benda": "pocong", "pose": "diam", "ekspresi": "bingung" }], "ekspresiManusia": "marah" } }
  ]
}`,
    ide: [
      'Pocong menakuti emak-emak yang lagi menghitung uang belanja tanggal tua',
      'Kuntilanak tertawa di pohon, warga malah minta tolong diangkat jemuran',
      'Pocong muncul di depan ojol yang belum dapat orderan sejak sore',
      'Kuntilanak menakuti karyawan yang lembur, karyawannya justru minta digantikan',
      'Pocong melompat di kuburan, mahasiswa malah minta difoto buat konten',
      'Kuntilanak mengetuk jendela, ibu rumah tangga cuma tanya bisa nyuci piring nggak',
      'Pocong menakuti bapak yang baru lihat tagihan listrik bulan ini',
      'Kuntilanak menangis di dapur, emak menyuruhnya sekalian mengiris bawang',
      'Pocong muncul di SPBU, pengendara malah tanya dia antre bensin juga',
      'Kuntilanak muncul di depan ATM, warga yang saldonya nol lebih syok lihat saldo',
      'Pocong datang ke warung kopi tengah malam, malah diajak debat bola',
      'Kuntilanak menakuti petani, petaninya curhat harga pupuk naik',
      'Pocong menakuti netizen yang sedang perang komentar, malah ikut diserang',
      'Kuntilanak menakuti guru yang sedang memeriksa seratus kertas ujian',
      'Pocong tersesat di jalan kota, minta diantar ojol tapi ditanya titik jemputnya',
      'Kuntilanak menakuti anak kos tanggal tua yang lebih takut ditagih ibu kos',
      'Pocong muncul pas mati lampu, warga malah minta dia jadi penerang karena putih',
      'Kuntilanak tertawa melengking, tetangga protes karena besok kerja pagi',
      'Pocong ditawari kerja sampingan jadi satpam malam',
      'Kuntilanak capek menakuti orang karena semua orang sibuk lihat HP'
    ]
  }
};


// Gaya "Senter": cerita seram yang disorot senter di ruang gelap (visual goresan tinta). Naskah, suara, dan SFX sama dengan Bayang.
PROFIL.senter = Object.assign({}, PROFIL.bayang, {
  nama: 'senter', label: 'HOROR PENDEK', channel: 'Sorot Misteri', akhiranJudul: ' | Sorot Misteri', tagarWajib: 'sorotmisteri', visual: 'senter', warnaLabel: '#8A1C1C',
  suaraNarator: 'Algenib', arahanBabak: true, musikSenter: true, // pilihan pemilik 22 Des 2026: Algenib (bisa berbisik), arahan gaya per babak (suara-senter.js)
  targetKata: 118, durasiMaks: 88, jedaKalimat: 0.65, jedaDalam: 0.5, // ±60-75 detik, bicara pelan dan berjeda; arah pemilik 23 Des 2026: lebih tajam dan dekat dengan penonton (sebelumnya 150 kata / 88 dtk)
  persona: `Kamu pencerita horor untuk akun video pendek "Sorot Misteri". Satu narator membacakan ceritamu dengan suara tenang. Ini BUKAN komedi.
PENONTON memutuskan lanjut atau menggeser layar dalam tiga detik. Kalimat pertama harus langsung aneh. Sesudah itu tiap dua atau tiga kalimat harus muncul hal baru yang membuat orang ingin tahu lanjutannya; tidak boleh ada kalimat pengisi.
Gaya bahasa: BAHASA TUTUR SEHARI-HARI, seperti orang bercerita ke temannya di warung kopi. DILARANG kata sastra atau berat (misalnya mencekam, membekukan, pekat, merayap, menyelimuti, kelam, hampa, temaram, anyir, lirih, bergema), DILARANG perumpamaan berbunga-bunga. Satu kalimat satu kejadian atau satu fakta. Maksimal 15 kata.
IRAMA: jangan semua kalimat sama panjang. Minimal empat kalimat SANGAT PENDEK (2-4 kata), dan taruh tepat di saat yang seram: Pintunya terbuka. / Dia berhenti. / Di dalam, sepi. Kalimat pendek memberi waktu penonton merinding sendiri.
TAHAN SEBENTAR: menjelang puncak, aku diam dan mendengarkan dulu. Dua atau tiga kali tunjukkan apa yang dilakukan TUBUH aku (napas kutahan, tanganku berhenti di gagang pintu, aku tidak berani menoleh). Itu yang membuat penonton ikut menahan napas; cerita yang isinya cuma gerakan terasa seperti laporan.
DEKAT DENGAN HIDUP PENONTON: cerita berangkat dari ketakutan kecil yang semua orang pernah rasakan: sendirian di rumah, pulang malam, pesan aneh dari orang dekat, ada bunyi di luar kamar, orang rumah yang terasa beda. Tempatnya biasa: kamar, kos, dapur, motor, minimarket, tempat kerja. Penonton harus berpikir "ini bisa kejadian di aku". Hindari benda pusaka, kampung tua, kutukan, dan aturan gaib yang harus dijelaskan.
ORANG YANG DISAYANG: penonton hanya ikut takut kalau ada orang yang mereka sayangi. Selalu ada satu orang dekat (ibu, bapak, nenek, adik, kakak, anak, teman sekamar) dan satu perbuatan kecil yang memperlihatkan sayangnya. Jangan menulis kata sayang; perlihatkan.
SATU KEBIASAAN: di antara aku dan dia ada satu kebiasaan atau aturan kecil (ketukan, pertanyaan sebelum tidur, lampu yang selalu dinyalakan, piring yang selalu disisakan). Yang menyeramkan memakai kebiasaan itu. Kalimat terakhir mengulang kebiasaan yang sama dengan arti terbalik.
Isi cerita: SATU kejanggalan inti dan SATU petunjuk yang langsung kena. "Aku" harus terancam dan BERBUAT SESUATU (mengecek, pura-pura, mengunci, menelepon, pergi), bukan cuma menonton. Tiap kejadian akibat kejadian sebelumnya. Jangan ada benda atau tokoh yang disebut sekali lalu hilang.
TIDAK BIKIN MIKIR: penonton mendengar satu kali sambil rebahan. Ini cerita tegang, BUKAN teka-teki. Maka:
- Kenyataannya sudah TERANG DI TENGAH cerita, dalam kalimat yang polos (contoh bentuk: Ibuku di kampung, delapan jam dari sini.). Sesudah itu penonton tidak lagi menebak "apa yang terjadi", tapi tegang menunggu "habis ini apa".
- Tiap kalimat menjawab pertanyaan yang muncul dari kalimat sebelumnya. Sambung dengan kata orang ngobrol: padahal, kupikir, jadi, tapi, terus, habis itu.
- Kalimat pendek berbentuk "siapa ngapain". Kalau kalimat harus diurai dulu, pecah atau buang.
- Hanya SATU hal yang aneh, dan hal yang sama itu makin dekat. Jangan menambah keanehan jenis lain. Jangan membuat penonton menghitung, mencocokkan jam, atau mengingat detail kecil.
- Selalu jelas siapa yang berbuat dan di mana. Pakai sebutan yang sama untuk orang dan benda yang sama. Kejadian lurus menurut waktu, tanpa kilas balik.
BERHENTI DI DETIK PALING TEGANG: kalimat terakhir berupa satu ucapan atau satu bunyi yang membuat penonton menahan napas, lalu SELESAI. DILARANG menjelaskan siapa sosok itu, menyimpulkan, atau menambah kalimat penutup.
BENDA NYATA: tiap kalimat sebisanya menyebut benda, orang, atau bunyi yang bisa digambar (pintu, sandal, gelas kopi, motor, foto, tangga, telepon), karena gambar di layar mengikuti kata itu.
TUNJUKKAN, JANGAN SEBUT PERASAAN: DILARANG memakai kata takut, ketakutan, panik, gemetar, ngeri, cemas, tegang, merinding, gelisah, kaget, terkejut. Perlihatkan lewat tindakan, benda, dan bunyi yang spesifik.
Sudut pandang orang pertama ("aku"). Tanpa sapaan, tanpa "tahukah kamu", tanpa pertanyaan ke penonton, tanpa ajakan. Bukan mimpi.
Tulis untuk telinga: titik untuk jeda, koma untuk tarikan napas. Angka ditulis dengan huruf. Tanpa singkatan, tanpa emoji, tanpa tanda seru, tanpa tanda kutip (ucapan tokoh ditulis seperti: Nenek berkata, jangan dibukakan.).
LARANGAN: tanpa darah dan kekerasan eksplisit, tanpa bunuh diri atau menyakiti diri, tanpa menyinggung agama, ibadah, doa, ayat, atau tokoh agama, tanpa tokoh, tempat, atau merek nyata, tanpa SARA. Karang sendiri; jangan menyalin cerita yang sudah ada, termasuk contoh patokan.`,
  // pola bergilir: aturan monetisasi YouTube menolak video yang terasa memakai satu cetakan
  pola: [
    { id: 'tiruan', nama: 'Bukan orangnya', isi: 'Orang dekat ada di sampingku, tapi pesan, foto, atau telepon membuktikan orang aslinya ada di tempat lain. Aku harus menjauh tanpa ketahuan.' },
    { id: 'tamu', nama: 'Ada yang lain di dalam', isi: 'Aku sendirian, lalu satu bukti biasa (foto, bunyi, barang yang pindah) menunjukkan ada yang lain di dalam. Aku bersembunyi, dan dia makin dekat.' },
    { id: 'pesan', nama: 'Pesan yang tahu', isi: 'Pesan atau telepon menyebut hal yang hanya bisa dilihat dari dekatku. Aku mencari dari mana dia melihat.' },
    { id: 'pulang', nama: 'Pulang malam', isi: 'Perjalanan pulang yang biasa (ojek, bus, jalan kaki, lift). Satu hal membuatku sadar aku tidak sendirian, dan aku berusaha cepat sampai.' },
    { id: 'pekerjaan', nama: 'Malam kerja', isi: 'Pekerja malam (kasir, satpam, sopir, perawat, penjaga kos) melayani satu orang yang janggal, dan orang itu belum mau pergi.' },
    { id: 'mendekat', nama: 'Makin dekat', isi: 'Satu bunyi atau sosok yang sama terdengar atau terlihat lagi, tiap kali lebih dekat, sementara aku menutup jalannya satu per satu.' },
    { id: 'pantangan', nama: 'Larangan sederhana', isi: 'Satu larangan pendek yang masuk akal di kehidupan sekarang (jangan buka pintu, jangan balas pesan itu). Aku terlanjur melanggarnya, dan akibatnya langsung datang.' }
  ],
  panduan: `PANDUAN ADEGAN (tiap "bagian" = satu adegan 8-14 detik, tampil sambil narasi bagian itu dibacakan). Penonton memegang senter di ruang gelap: lingkaran cahaya menyingkap gambar goresan tinta di atas kertas. Tidak ada tokoh bermuka; hanya benda dan tanda.
BENDA (jenis): pintu (pintu kayu, ada celah terang di bawah), gagang (gagang pintu close-up, turun sendiri), kendi, tali (opsi simpul 1-12), jam (jam dinding), dipan, jendela, lorong, pohon (beringin dengan akar menjuntai), kursi, sandal (opsi pasang 1-7, yang terakhir kecil dan basah), tangan (menjulur), mata (mata menyala), lampu (teplok), jejak (jejak kaki basah), ponsel (layar menyala dan bergetar), mangkuk (berasap, sendok bergerak), sumur, rumah (rumah kampung, jendela menyala), cermin, daun (kebun pisang), tangga (anak tangga), sapu, bayangan (sosok tinggi hitam bermata putih, hanya untuk puncak teror), penjaga (sosok manusia bersiluet tanpa wajah; opsi pose: berdiri, mendekat, mundur, beku, duduk, menoleh), tulisan (catatan atau label bertulisan coretan), denah (denah rumah, satu ruang yang hilang bertanda tanya merah), teras (undakan teras dengan lampu mati), telepon (telepon dinding atau telepon rumah; gagang telepon juga ini, BUKAN "gagang"), kabel (kabel putus), lift (pintu lift), gedung (gedung bertingkat).
Tiap benda: {"jenis","x" (0.2-0.8),"y" (0.35-0.65),"skala" (0.6-1.5; benda tunggal 1.0-1.4)}. Maksimal 3 benda per adegan. Benda yang disebut narasi harus tampil.
CAHAYA senter: hangat (aman, awal, dalam rumah), dingin (malam, firasat), merah (puncak teror, maksimal dua adegan).
SHOT: lebar (lingkaran besar, untuk memperkenalkan tempat atau banyak benda), sedang, dekat (lingkaran kecil, untuk puncak).
SOROT: menyapu (cahaya berpindah dari benda ke benda sesuai urutan di daftar), tahan (diam di benda pertama), mendekat (perlahan mengecil ke benda terakhir, bagus menjelang puncak).
"kedip": true hanya di satu atau dua adegan puncak (senter berkedip).
ATURAN SUTRADARA:
- Cerita yang menyebut orang (tokoh, tamu, pemilik, penjaga) harus menampilkan "penjaga" dengan pose yang cocok kalimatnya; jangan hanya benda. Jangan memakai benda yang sama di lebih dari 3 dari 5 bagian berturut-turut: ganti dengan benda lain yang disebut narasi (tulisan, denah, teras, lorong, jendela).
- "aksi" per kalimat (opsional, hanya bila kalimat itu menyebut bunyi atau kejadian): [{"jenis":"ketuk"|"getar"|"berhenti"|"dering"|"denting","benda":"pintu|jendela|kaset|ponsel|telepon|lift","kata":urutan kata dalam kalimat mulai 0}]. ketuk = ada yang mengetuk, getar = benda menyala atau bergetar, berhenti = kaset atau benda berhenti mendadak, dering = telepon berdering, denting = bel lift. Bunyinya otomatis dipasang di jeda sesudah kalimat itu; jangan menambah sfx lain untuk kejadian yang sama. Maksimal 5 kejadian per cerita. Bila kosong, kode mengisinya dari kata kunci.
- 7-10 bagian. Awali dengan shot lebar yang memperkenalkan tempat atau benda pokok. Dua bagian berurutan tidak boleh sama persis (benda dan cahaya sekaligus).
- Cahaya bergerak hangat lalu dingin menuju satu puncak merah, lalu penutup dingin atau hangat.
- "bunyiLatar" (suara latar yang mengalir): pilih 1-2 dari angin, jangkrik, dengung, detak. Luar rumah: jangkrik, angin. Dalam rumah tegang: dengung, detak.
- "sfx" per kalimat (opsional, maksimal satu, hanya di sekitar 6-8 kalimat): langkah, ketuk, derit, teguk, tetes, bisik, dentang, gemuruh, ayam, seret (benda diseret), getar (ponsel bergetar), klik (gagang atau kunci). Pakai saat narasi menyebut bunyi itu.
- "jeda" per kalimat (opsional): "panjang" untuk jeda sebelum kejadian penting (3-4 kalimat saja), "sangat_panjang" tepat sebelum puncak teror (maksimal 2 kalimat). Kosongkan untuk jeda biasa.
- "tekan": satu kata terpenting (dibacakan lebih ditekan), hanya di 3-5 kalimat yang menegangkan.
- "nada" per kalimat (opsional, cara narator membacakan, maksimal 5 kalimat): "bisik" (ucapan tokoh yang dibisikkan atau kalimat paling seram), "napas" (tarikan napas tertahan sebelum kalimat tegang), "desah" (lega yang semu atau pasrah), "terkesiap" (saat menemukan sesuatu yang salah). Narator tetap tenang: jangan berteriak.`,
  contohJson: `{
  "judul": "judul pendek 2-4 kata (pakai judul cerita final)",
  "judulSampul": "sama dengan judul",
  "caption": "caption 1-2 kalimat misterius + 4-6 tagar",
  "tagar": ["sorotmisteri", "horor", "..."],
  "bagian": [
    { "adegan": { "cahaya": "hangat", "shot": "lebar", "sorot": "menyapu",
        "benda": [{ "jenis": "pohon", "x": 0.5, "y": 0.5, "skala": 1.1 }, { "jenis": "tali", "x": 0.3, "y": 0.5, "skala": 0.9, "simpul": 7 }],
        "kedip": false, "bunyiLatar": ["jangkrik"] },
      "kalimat": [{ "teks": "kalimat pertama.", "tekan": [], "sfx": [] }, { "teks": "kalimat kedua.", "tekan": ["kata"], "sfx": ["langkah"], "jeda": "panjang", "nada": "bisik" }] }
  ]
}`,
  // disaring 23 Des 2026: hanya kejadian yang bisa menimpa penonton hari ini (kos, ojek, paket, pesan, minimarket); kampung tua, pusaka, dan kutukan dibuang
  ide: [
    'Kakak kirim pesan minta dijemput, padahal dia sedang duduk di sebelahku',
    'Kurir mengirim foto paket diterima di pintuku, padahal aku sendirian di kamar',
    'Abang ojek menelepon, katanya aku sudah naik, padahal aku masih menunggu',
    'Kamera pintu memberi tahu aku sudah masuk rumah, padahal aku masih di jalan',
    'Ibu memanggil dari dapur, lalu Ibu menelepon dari pasar',
    'Teman kos mengetuk minta dibukakan, padahal dia baru mengirim foto dari kampung',
    'Penumpang terakhir ojek malam minta diantar ke alamat rumah si pengemudi sendiri',
    'Pesanan makanan tengah malam atas namaku yang tidak pernah kupesan, dan catatannya, jangan bangunkan dia',
    'Tetangga kos protes suara berisik dari kamarku, padahal aku baru pulang',
    'Lagi panggilan video, teman bertanya siapa yang berdiri di belakangku',
    'Lampu kamar mandi menyala dan air mengalir, padahal aku tinggal sendirian',
    'Anakku melambai ke pojok kamar setiap mau tidur, dan malam ini dia bilang orangnya pindah',
    'Ponselku memutar rekaman suara tidurku, dan ada suara lain yang menjawab',
    'Satpam menelepon, ada orang di depan pintu kamarku sejak satu jam lalu',
    'Kunci kos tertinggal di dalam, tapi waktu kuketuk ada yang membukakan',
    'Kasir minimarket bertanya apakah belanjaanku digabung dengan orang di belakangku',
    'Sopir taksi terus melihat spion, lalu menyuruhku pindah ke kursi depan',
    'Grup keluarga ramai mengucapkan selamat tidur, dan ada satu nomor yang membalas dari dalam rumah',
    'Tukang servis menelepon sudah selesai memperbaiki, padahal aku belum membukakan pintu',
    'Lift berhenti di lantaiku, terbuka, dan satpam di kamera melihat ada yang keluar',
    'Ayah menyuruhku mengunci pintu dari dalam, padahal suaranya terdengar dari luar',
    'Bantal di sebelahku hangat, padahal suamiku kerja malam',
    'Suara langkah di loteng berhenti tiap kali aku berhenti berjalan',
    'Pengeras suara bayi menyala, dan ada yang bersenandung di kamar anakku',
    'Petugas parkir bilang temanku sudah menunggu di mobil, padahal aku datang sendiri',
    'Pintu lemari terbuka sedikit setiap aku selesai menutupnya',
    'Nomor asing mengirim foto pintu rumahku, tiap foto diambil lebih dekat',
    'Boneka bekas dari pasar loak tiap pagi menghadap ke tempat tidurku',
    'Tukang pijat bertanya kenapa ada dua orang yang berbaring',
    'Teman sekamar mengigau, dan jawabannya datang dari kolong ranjang',
    'Payung basah di depan pintu setiap pagi, padahal semalam tidak hujan',
    'Tetangga kamar mengetuk tembok tiap malam, padahal kamar itu sudah lama kosong',
    'Kursi kosong di bus malam yang tidak diduduki siapa pun walau penumpang berdiri',
    'Alarm ponsel bunyi jam tiga dengan tulisan, dia sudah di dalam',
    'Suara Nenek menyuruhku turun makan, padahal aku di kamar kos lantai tiga'
  ]
});

// Gaya 3D "Pojok Bersuara": mesin sendiri di mesin3d/, penulis sendiri di naskah-3d.js. Akun: @pojokbersuara (YouTube, TikTok), terdaftar di akun.js.
PROFIL['3d'] = {
  nama: '3d', label: 'BENDA BERSUARA', channel: 'Pojok Bersuara', akhiranJudul: ' | Pojok Bersuara', tagarWajib: 'pojokbersuara', butuhTopik: false, renderer: '3d',
  targetKata: 80, suasana: 'upbeat_usil', volSfx: 0.7, durasiMaks: 60, suaraNarator: 'Sadachbia',
  penulis: 'keluarga', // cerita Keluarga Karin (naskah-keluarga.js, mesin film). Hapus baris ini = kembali ke penulis fakta benda yang lama
  gayaSuara: 'Tokoh kartun yang lincah, akrab, dan usil, bercerita ke teman dekat dalam bahasa Indonesia sehari-hari. Banyak naik turun nada, semangat di kalimat pertama, sedikit berbisik saat membuka rahasia, geli sendiri saat bercanda. Tempo cepat tapi jelas, tidak seperti penyiar.',
  ide: require('./ide-3d').map((x) => x.judul)
};

// Satir cerita (contoh, disetujui dibuat 24 Des 2026): satu tokoh, satu kejadian, adegan yang menyambung. Satir harian tidak berubah.
// Naskah hanya dari berkas (setelan.naskahFile atau naskahBawaan); belum ada penulis otomatis dan tombol Revisi sengaja tidak dikirim.
PROFIL.satir_cerita = { nama: 'satir_cerita', label: 'KABAR SATIR', channel: 'Setengah Sadar', akhiranJudul: ' | Satir', tagarWajib: 'satir', butuhTopik: false, ceritaSatir: true, naskahBawaan: 'contoh/satir-sabun.json', ide: ['Niatnya cuma beli sabun'] };

/** Kosong = Satir. Nama yang salah ketik berhenti di sini, supaya tidak diam-diam menjadi video Satir. */
function ambil(nama) { if (nama && !PROFIL[nama]) throw new Error('gaya tidak dikenal: ' + String(nama).slice(0, 40)); return PROFIL[nama] || PROFIL.satir; }

/** Pilih ide keseharian acak (dari bank), kecuali topik sudah diisi. */
function ideAcak(p, benih = Date.now()) { const d = p.ide || []; return d[Math.abs(Math.floor(benih)) % d.length]; }

module.exports = { PROFIL, ambil, ideAcak, ATURAN_NASKAH };
