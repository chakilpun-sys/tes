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
  satir: { nama: 'satir', label: 'KABAR SATIR', akhiranJudul: ' | Satir', tagarWajib: 'satir', butuhTopik: true },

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

function ambil(nama) { return PROFIL[nama] || PROFIL.satir; }

/** Pilih ide keseharian acak (dari bank), kecuali topik sudah diisi. */
function ideAcak(p, benih = Date.now()) { const d = p.ide || []; return d[Math.abs(Math.floor(benih)) % d.length]; }

module.exports = { PROFIL, ambil, ideAcak, ATURAN_NASKAH };
