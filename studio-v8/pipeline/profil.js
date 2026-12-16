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

  benda: {
    nama: 'benda', label: 'CURHAT BENDA', akhiranJudul: ' | Curhat Benda', tagarWajib: 'curhatbenda', butuhTopik: false,
    latarBawaan: 'ruang_tamu',
    persona: `Kamu penulis utama seri video pendek "Curhat Benda". Di tiap video, SATU benda rumah tangga bicara langsung ke penonton (sudut pandang "aku"), mengomel atau curhat tentang kebiasaan manusia yang hampir semua orang alami.
Gaya: komedi observasi yang relate untuk semua kalangan, nada sinis tapi sayang, sedikit drama. Penonton harus merasa "ini gue banget".
Benda boleh sesekali disahut benda lain lewat balon dialog singkat.
LARANGAN: tanpa merek dagang, tanpa tokoh nyata, tanpa politik/SARA, tanpa menghina fisik, tanpa konten dewasa.
${ATURAN_NASKAH}`,
    panduan: `DAFTAR TEMPLAT ADEGAN (pilih satu per kalimat di "adegan"):
- benda_bicara: UTAMA (minimal 60 persen kalimat). Benda hidup bermata, bermulut, bertangan, berdiri di suatu latar.
  arahan: latar, waktu, tokoh[1-2]{benda, pose, ekspresi, bicara:true untuk yang sedang bicara}, balon{tokoh:0|1, teks maks 6 kata, BUKAN mengulang narasi}, teksLayar (stiker maks 4 kata), dekat:true (close-up wajah, khusus punchline), properti[1 benda kecil melayang, opsional].
  Benda utama (narator) SELALU tokoh pertama dan bicara:true. Pakai benda utama yang sama sepanjang video.
- hp_komentar: layar HP berisi postingan + komentar netizen. arahan: judul, komentar[3-4 komentar lucu maks 8 kata].
- daftar: kartu ceklis. arahan: judul, daftar[{teks maks 6 kata, status:"beres"|"gagal"|"tanya"}].
- angka: angka raksasa menghitung. arahan: angka{dari, ke, awalan, akhiran, label, keterangan, buruk:true/false}.
- teks: tipografi besar. arahan: teksLayar (maks 5 kata).
BENDA: ${BENDA_DAFTAR}
LATAR: ruang_tamu, dapur, warung_kopi, jalan_kota, pasar, spbu, bank_atm, sekolah, kantor_pemerintah, desa_sawah, rumah_mewah
WAKTU: siang, sore, malam, hujan
POSE: diam, bicara, tunjuk, tunjuk_atas, tunjuk_penonton, angkat_bahu, pinggang, panik, dada, tepuk_jidat, dadah, sedekap, sorak, tangan_terbuka, mikir
EKSPRESI: netral, senang, sombong, kaget, sedih, marah, bingung, panik, licik, lelah
ATURAN SUTRADARA:
- Kalimat 1 (hook): benda_bicara dengan teksLayar yang menegaskan hook.
- Pose dan ekspresi WAJIB berganti tiap kalimat. Punchline: dekat:true + ekspresi kuat.
- Minimal 3 templat berbeda per video, tapi benda_bicara tetap dominan.
- Latar harus masuk akal untuk benda itu (kasur/bantal/kipas di ruang_tamu, panci/galon/rice_cooker di dapur, motor di jalan_kota atau spbu).`,
    contohJson: `{
  "judul": "judul YouTube maks 70 karakter, memancing rasa ingin tahu, jujur",
  "judulSampul": "maks 6 kata untuk gambar sampul",
  "hook": { "teks": "kalimat pertama, maks 8 kata", "sorot": "satu kata kunci dari hook" },
  "suasana": "santai_ironis | upbeat_usil | tegang_lucu | datar_dramatis",
  "caption": "caption 1-2 kalimat + 4-6 tagar",
  "tagar": ["curhatbenda", "..."],
  "kalimat": [
    { "teks": "kalimat narasi", "tekan": ["satu kata yang ditekan"], "adegan": "benda_bicara",
      "arahan": { "latar": "dapur", "tokoh": [{ "benda": "galon", "pose": "tunjuk_penonton", "ekspresi": "lelah", "bicara": true }], "teksLayar": "..." } }
  ]
}`,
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
  }
};

function ambil(nama) { return PROFIL[nama] || PROFIL.satir; }

/** Pilih ide keseharian acak (dari bank), kecuali topik sudah diisi. */
function ideAcak(p, benih = Date.now()) { const d = p.ide || []; return d[Math.abs(Math.floor(benih)) % d.length]; }

module.exports = { PROFIL, ambil, ideAcak, ATURAN_NASKAH };
