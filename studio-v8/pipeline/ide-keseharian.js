/**
 * Bank ide MODE KESEHARIAN (gaya satir "berita kebiasaan").
 * Ditulis tangan, tanpa Gemini. Yang disindir adalah KEBIASAAN, bukan kelompok orang
 * (tidak menyentuh SARA, kelas, fisik, korban). Tiap ide = satu kebiasaan spesifik yang akrab.
 * `musim` (opsional) = kunci dari kalender-musim.js: idenya hanya dipakai saat musim itu berjalan pada hari tayangnya, dan saat itu didahulukan.
 * Bank tinggal sedikit = ide baru diminta ke Gemini (pilihIdeSegar); sisa bank jadi cadangan bila Gemini gagal.
 */
const IDE = [
  // makan
  { tema: 'makan', ide: 'Nasi tinggal sedikit di rice cooker, tapi tidak ada yang mau mencucinya' },
  { tema: 'makan', ide: 'Buka kulkas tiga kali dalam sepuluh menit, berharap isinya berubah' },
  { tema: 'makan', ide: 'Bilang diet, tapi gorengan di meja selalu "cuma satu"' },
  { tema: 'makan', ide: 'Mie instan jam dua belas malam yang katanya terakhir kali' },
  { tema: 'makan', ide: 'Bingung mau makan apa, ujungnya pesan yang sama seperti kemarin' },
  { tema: 'makan', ide: 'Sambal dioles setipis rahasia negara, tapi kerupuk habis sendirian' },
  { tema: 'makan', ide: 'Ngaku kenyang, lalu mencicipi makanan orang lain sampai habis' },
  { tema: 'makan', ide: 'Es teh manis yang di pesanan tertulis "kurang manis" tapi tetap manis' },
  // tidur
  { tema: 'tidur', ide: 'Alarm dipasang sepuluh kali, bangun di alarm kesebelas' },
  { tema: 'tidur', ide: 'Bilang tidur jam sepuluh, aslinya scroll HP sampai jam dua' },
  { tema: 'tidur', ide: 'Baru ngantuk persis saat harus bangun' },
  { tema: 'tidur', ide: 'Lima menit lagi, yang ternyata satu jam' },
  { tema: 'tidur', ide: 'Rebahan sebentar sepulang kerja, bangun sudah tengah malam' },
  { tema: 'tidur', ide: 'Mimpi indah selalu terputus tepat sebelum bagian terbaiknya' },
  // mandi dan rumah
  { tema: 'rumah', ide: 'Mandi dipikirkan lama, dikerjakan sebentar, dikeringkan di kasur' },
  { tema: 'rumah', ide: 'Lampu dapur dibiarkan menyala sejak kapan tidak ada yang tahu' },
  { tema: 'rumah', ide: 'Jemuran yang sengaja dibiarkan sampai kering sendiri di dalam rumah' },
  { tema: 'rumah', ide: 'Cucian piring menumpuk, dengan alasan "nanti sekalian"' },
  { tema: 'rumah', ide: 'Colokan charger yang selalu jadi rebutan satu rumah' },
  { tema: 'rumah', ide: 'Remote TV hilang, ternyata duduk di bawah bantal sendiri' },
  { tema: 'rumah', ide: 'Rapi-rapi satu jam, lalu menemukan foto lama dan malah melamun' },
  // kerja dan sekolah
  { tema: 'kerja', ide: 'Rapat satu jam yang sebenarnya cukup dengan satu pesan singkat' },
  { tema: 'kerja', ide: 'Bilang "sudah saya kirim" padahal baru mau dibuka filenya' },
  { tema: 'kerja', ide: 'Deadline besok, produktif baru mulai jam sepuluh malam' },
  { tema: 'kerja', ide: 'Hari Senin terasa lebih panjang dari hari lain, entah kenapa' },
  { tema: 'kerja', ide: 'Menunggu jam pulang sambil melihat jam setiap lima menit' },
  { tema: 'kerja', ide: 'Kopi ketiga yang katanya biar fokus, padahal cuma biar kuat' },
  { tema: 'kerja', ide: 'Sibuk membuat daftar tugas, tapi daftarnya tidak pernah dikerjakan' },
  // gadget dan medsos
  { tema: 'gadget', ide: 'Baterai HP tinggal sepuluh persen, tetap nekat main sampai mati' },
  { tema: 'gadget', ide: 'Mencari HP ke seluruh rumah sambil memegang HP lain' },
  { tema: 'gadget', ide: 'Notifikasi muncul, dibuka, lupa tadi mau ngapain' },
  { tema: 'gadget', ide: 'Menyimpan seribu foto, tidak pernah dilihat lagi satu pun' },
  { tema: 'gadget', ide: 'Kuota habis tepat saat videonya sampai bagian seru' },
  { tema: 'gadget', ide: 'Sinyal hilang di dalam kamar, ada di satu pojok dekat jendela' },
  { tema: 'gadget', ide: 'Ngetik panjang di kolom komentar, lalu dihapus semua' },
  { tema: 'gadget', ide: 'Update aplikasi yang tiap hari minta izin dan tiap hari ditunda' },
  // grup WA dan pergaulan
  { tema: 'pergaulan', ide: 'Grup WhatsApp keluarga: sepi sepanjang tahun, ramai karena satu stiker' },
  { tema: 'pergaulan', ide: 'Dibaca tapi tidak dibalas, karena bingung mau jawab apa' },
  { tema: 'pergaulan', ide: 'Janji ketemu jam tujuh, semua datang jam delapan lewat' },
  { tema: 'pergaulan', ide: 'Bilang "nanti kabari ya", dan keduanya tidak saling mengabari' },
  { tema: 'pergaulan', ide: 'Ngobrol di depan pintu pamit lima belas menit sebelum benar-benar pulang' },
  { tema: 'pergaulan', ide: 'Patungan makan, yang hitung-hitungan selalu yang paling sedikit makan' },
  // jalan dan transportasi
  { tema: 'jalan', ide: 'Macet pagi hari yang selalu "lebih parah dari kemarin"' },
  { tema: 'jalan', ide: 'Lampu sein menyala ke kiri, motornya belok ke kanan' },
  { tema: 'jalan', ide: 'Parkir mundur tiga kali, tetap miring' },
  { tema: 'jalan', ide: 'Ojek online menunggu di titik yang beda dengan di peta' },
  { tema: 'jalan', ide: 'Bensin tinggal garis terakhir, dipaksa sampai SPBU berikutnya' },
  // belanja
  { tema: 'belanja', ide: 'Keranjang belanja online penuh, tapi yang dibayar cuma satu' },
  { tema: 'belanja', ide: 'Beli barang diskon yang sebenarnya tidak dibutuhkan, demi hemat' },
  { tema: 'belanja', ide: 'Cek ongkir dulu, lalu batal beli karena ongkirnya lebih mahal dari barangnya' },
  { tema: 'belanja', ide: 'Belanja ke minimarket mau beli satu barang, keluar membawa lima' },
  { tema: 'belanja', ide: 'Baju baru dibeli, dipakai sekali, lalu masuk lemari untuk selamanya' },
  // uang
  { tema: 'uang', ide: 'Dompet isinya struk, nota, dan satu kartu yang tidak pernah dipakai' },
  { tema: 'uang', ide: 'Tabungan niatnya sepuluh persen, kenyataannya sisa-sisa' },
  { tema: 'uang', ide: 'Cek saldo berkali-kali berharap angkanya bertambah sendiri' },
  { tema: 'uang', ide: 'Gaji masuk pagi, jam makan siang sudah terasa seperti tanggal tua' },
  // musiman
  { tema: 'gajian', ide: 'Tanggal muda: makan enak. Tanggal tua: makan mie. Tanggal tengah: bingung' },
  { tema: 'hujan', ide: 'Mendung sedikit, jemuran diselamatkan; hujan tidak jadi turun', musim: 'hujan' },
  { tema: 'hujan', ide: 'Hujan deras tepat saat baru keluar rumah tanpa payung', musim: 'hujan' },
  { tema: 'ramadan', ide: 'Sahur ditunggu, kalau sudah ada makanan malah bingung mau makan apa', musim: 'ramadan' },
  { tema: 'ramadan', ide: 'Jam empat sore belanja takjil, semua jadi ingin dibeli', musim: 'ramadan' },
  { tema: 'lebaran', ide: 'Pertanyaan pas kumpul keluarga: "kapan" apa pun, selalu ada saja', musim: 'lebaran' },
  { tema: 'akhir tahun', ide: 'Resolusi tahun baru yang tinggal tiga hari bertahan', musim: 'tahunbaru' },
  { tema: 'akhir tahun', ide: 'Rencana liburan akhir tahun: dibahas ramai, dibatalkan sendiri', musim: 'akhirtahun' },
  { tema: 'agustus', ide: 'Lomba tujuh belasan: yang paling serius justru yang tidak ikut lomba', musim: 'agustus' },
  { tema: 'sekolah', ide: 'Tahun ajaran baru: beli perlengkapan, yang terpakai cuma satu pulpen', musim: 'sekolah' }
];
IDE.forEach((x, i) => { x.id = 'kh' + String(i + 1).padStart(2, '0'); });

/** Ide yang boleh tayang pada tanggal itu: yang tidak musiman, dan yang musimnya sedang berjalan. */
function boleh(tayang) { const aktif = require('./kalender-musim').aktif(tayang); return IDE.filter((x) => !x.musim || aktif.includes(x.musim)); }

/**
 * Pilih satu ide dari bank: yang musimnya sedang berjalan diprioritaskan (separuh peluang), yang belum dipakai didahulukan.
 * Semua sudah dipakai = ambil dari lima yang PALING LAMA tidak dipakai (urutan `dipakai` = urutan pemakaian), bukan mengulang dari awal.
 */
function pilihIde({ dipakai = [], benih = Math.random(), tayang } = {}) {
  const pakai = new Set(dipakai), ada = boleh(tayang);
  const sisa = ada.filter((x) => !pakai.has(x.id));
  if (!sisa.length) { const tua = ada.slice().sort((a, b) => dipakai.lastIndexOf(a.id) - dipakai.lastIndexOf(b.id)).slice(0, 5); return tua[Math.min(tua.length - 1, Math.floor(benih * tua.length))]; }
  const musim = sisa.filter((x) => x.musim);
  const kolam = musim.length && benih < 0.5 ? musim : sisa;
  const i = Math.min(kolam.length - 1, Math.floor((benih < 0.5 && musim.length ? benih * 2 : benih) * kolam.length));
  return kolam[i];
}

// ---------------------------------------------------------------- isi ulang
const BATAS_ISI = 8; // sisa ide biasa (bukan musiman) sebanyak ini = mulai minta ide baru; sisanya disimpan untuk hari Gemini macet
const TEMA = ['makan', 'tidur', 'rumah', 'kerja', 'gadget', 'pergaulan', 'jalan', 'belanja', 'uang'];
/** Bahan yang tidak boleh ditertawakan atau berisiko. Ibadah tidak dijadikan bahan lucu, jadi Ramadan hanya soal makan, belanja, dan bangunnya. */
const LARANG = /\b(sh?[ao]lat|sembahyang|doa|berdoa|tarawih|teraweh|taraweh|mengaji|ngaji|zakat|sedekah|khotbah|khutbah|masjid|mesjid|musala|mushola|gereja|(?<!pura-)pura(?!-)|wihara|vihara|ustadz?|ustaz|kiai|kyai|pendeta|pastor|biksu|nabi|tuhan|allah|alquran|quran|injil|haji|umrah|hijab|jilbab|agama|kafir|haram|dosa|suku|ras|jawa|sunda|batak|minang|madura|papua|cina|tionghoa|pribumi|miskin|orang kaya|gendut|gemuk|jelek|cacat|autis|gila|janda|perawan|banci|presiden|menteri|dpr|partai|pemilu|polisi|tentara|korupsi|korban|banjir|gempa|longsor|kebakaran|tewas|meninggal|mati lemas|bunuh|perkosa|narkoba|judi|miras|bir|rokok|seks|porno|telanjang)\b/i;
/** Kata yang menandai musim: ide seperti ini hanya boleh lewat saat musimnya berjalan, dan videonya diberi tanda musim. */
const TANDA = [['ramadan', /\b(puasa|sahur|takjil|buka bersama|bukber|berbuka|ngabuburit|imsak|ramadh?an)\b/i], ['lebaran', /\b(lebaran|mudik|thr|ketupat|halal ?bihalal|idul fitri|open house|kue kering)\b/i], ['agustus', /\b(tujuh ?belasan|agustusan|17 agustus|panjat pinang|balap karung|lomba kemerdekaan)\b/i], ['tahunbaru', /\b(tahun baru|resolusi)\b/i], ['akhirtahun', /\b(akhir tahun|libur natal)\b/i], ['sekolah', /\b(tahun ajaran|masuk sekolah|hari pertama sekolah|seragam baru)\b/i], ['hujan', /\b(hujan|payung|jas hujan|mendung)\b/i]];
const musimIde = (j) => (TANDA.find((x) => x[1].test(j)) || [])[0];

function promptIsi(lama, aktif) {
  const nama = { ramadan: 'Ramadan (sahur, takjil, bangunnya; JANGAN menyentuh ibadah)', lebaran: 'mudik dan Lebaran (kumpul keluarga, kue, jalanan; JANGAN menyentuh ibadah)', agustus: 'lomba tujuh belasan', sekolah: 'tahun ajaran baru', tahunbaru: 'tahun baru', akhirtahun: 'akhir tahun', hujan: 'musim hujan' };
  const musim = aktif.filter((k) => nama[k]).map((k) => nama[k]);
  return `Buat 14 IDE baru untuk satir "berita kebiasaan": penyiar yang setengah sadar melaporkan KEBIASAAN SEHARI-HARI orang Indonesia seolah berita penting.
Tiap ide: satu kebiasaan yang sangat spesifik dan akrab, 6 sampai 14 kata, penonton langsung merasa "itu aku". Ada kebiasaan DAN kenyataannya yang berlawanan atau konyol. Bahasa sehari-hari yang ringan.
Contoh bentuk:\n${[1, 8, 12, 29, 38, 51].map((i) => '- ' + IDE[i].ide).join('\n')}
Pakai tema yang beragam dari: ${TEMA.join(', ')}. Paling banyak dua ide per tema.${musim.length ? `\nDua sampai empat ide bertema yang sedang ramai sekarang: ${musim.join('; ')}.` : ''} Jangan menyebut hari raya, bulan, atau musim lain.
Yang disindir KEBIASAANNYA, bukan kelompok orang. Larangan: agama dan ibadah, SARA, suku, daerah, politik, pejabat, bentuk tubuh, orang miskin atau kaya, musibah, nama orang, merek, angka statistik.
SUDAH DIPAKAI (jangan diulang dan jangan yang mirip, baik bendanya maupun leluconnya):\n${lama.slice(-150).map((x) => '- ' + x).join('\n')}
Jawab JSON: {"ide":[{"tema":"salah satu tema di atas atau musim","ide":"..."}]}`;
}
/** Saring calon ide dari Gemini: bentuknya wajar, tidak menyentuh larangan, musimnya cocok, dan tidak mirip yang sudah ada. */
function saringIsi(calon, lama, aktif) {
  const { mirip, slug } = require('./pilih-ide'), hasil = [];
  for (const c of Array.isArray(calon) ? calon : []) {
    const j = String((c && c.ide) || '').replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().replace(/\.$/, ''), n = j.split(' ').length;
    if (n < 5 || n > 18 || j.length > 130 || LARANG.test(j) || /[—–<>{}]/.test(j)) continue;
    const musim = musimIde(j); if (musim && !aktif.includes(musim)) continue;
    if (lama.concat(hasil.map((x) => x.ide)).some((x) => mirip(j, x) >= 0.6)) continue;
    hasil.push({ id: 'g-' + slug(j).slice(0, 80), tema: String(c.tema || 'baru').slice(0, 20), ide: j, ...(musim ? { musim } : {}) });
  }
  return hasil;
}
/**
 * Pemilih ide untuk produksi harian. Selama bank masih cukup = pilihIde biasa tanpa Gemini.
 * Bank menipis = satu permintaan ide baru (sekali saja, dibatasi waktu). Apa pun yang gagal di sini TIDAK PERNAH menggagalkan produksi: kembali ke sisa bank,
 * lalu ke ide yang paling lama dipakai.
 */
async function pilihIdeSegar({ dipakai = [], benih = Math.random(), tayang, log = () => {}, buat, batasMs = 100000 } = {}) {
  dipakai = Array.isArray(dipakai) ? dipakai : [];
  const cadangan = () => pilihIde({ dipakai, benih, tayang });
  try {
    const pakai = new Set(dipakai), sisa = boleh(tayang).filter((x) => !pakai.has(x.id)), biasa = sisa.filter((x) => !x.musim);
    if (biasa.length > BATAS_ISI) return cadangan();
    if (biasa.length < sisa.length && benih < 0.5) return cadangan(); // ide musiman dari bank masih ada dan gilirannya
    const aktif = require('./kalender-musim').aktif(tayang), bank = new Map(IDE.map((x) => [x.id, x.ide]));
    // semua ide bank ikut dihitung (juga yang belum dipakai), ditambah ide buatan yang pernah dipakai: judulnya terbaca dari id
    const lama = IDE.map((x) => x.ide).concat(dipakai.filter((id) => !bank.has(id)).map((id) => String(id).replace(/^g-/, '').replace(/-/g, ' ')));
    log(`bank ide keseharian tinggal ${biasa.length}, meminta ide baru…`);
    let jam; const teks = buat || require('./gemini').buatTeks;
    const r = await Promise.race([teks(promptIsi(lama, aktif), { json: true, suhu: 1.1, maks: 4096, batasMs: 45000 }), new Promise((_, tolak) => { jam = setTimeout(() => tolak(new Error('tidak menjawab')), batasMs); })]).finally(() => clearTimeout(jam));
    const h = saringIsi(r && r.json && (r.json.ide || r.json), lama, aktif);
    if (h.length) { const musim = h.filter((x) => x.musim), p = benih < 0.5 && musim.length ? musim[0] : h.find((x) => !x.musim) || h[0]; log(`ide keseharian baru: ${p.ide} (${h.length} calon lolos)`); return p; }
    log('tidak ada ide baru yang lolos, memakai simpanan bank');
  } catch (e) { log('ide baru gagal (' + String((e && e.message) || e).slice(0, 120) + '), memakai simpanan bank'); }
  return cadangan();
}

/** Teks "fakta" untuk penulis naskah (pengganti cuplikan berita). */
function faktaKeseharian(ide) {
  return `- KEBIASAAN SEHARI-HARI (bukan berita): ${ide}\n(Ini bukan kejadian nyata. Laporkan kebiasaan ini seolah berita penting oleh penyiar yang setengah sadar, dengan detail spesifik dan akrab yang dialami banyak orang. Yang disindir adalah KEBIASAANNYA, bukan kelompok orang tertentu. Dilarang menyebut SARA, kelas sosial, fisik, korban, atau nama orang/lembaga nyata. Jangan menambah angka statistik palsu yang terdengar seperti data resmi.)\nSENSITIF: tidak`;
}

module.exports = { IDE, LARANG, pilihIde, pilihIdeSegar, saringIsi, promptIsi, musimIde, faktaKeseharian };
