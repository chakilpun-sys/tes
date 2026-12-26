'use strict';
/**
 * Gaya bahasa cerita Keluarga Karin: suara khas tiap pencerita, bahasa rumah (bukan bahasa buku), dan irama kalimat.
 *   SUARA_BENDA[pencerita] = { sikap, tahu, keluhan, contoh }        -> masuk ke perintah penulis
 *   santaikan(teks)                                                  -> kata buku diganti kata rumah, ejaan "puncaku" dibetulkan, koma sesudah kata sambung
 *   ukur(kal) dan periksaGaya(kal)                                   -> angka dan masalahnya. Batasnya diambil dari 13 episode buatan tangan yang sudah disetujui:
 *     kata buku paling banyak 2 persen, 76-100 persen kalimat terdiri dari dua pecahan atau lebih, 41-89 persen berakhir pendek (1-3 kata), kalimat laporan ("Terus Bapak ambil sapu.") paling banyak 14 persen.
 *     Dua naskah otomatis pertama (25 Des 2026): 8 persen, 0, 0, dan 50-56 persen. Itu sebabnya terdengar seperti laporan.
 */
const kt = (s) => String(s || '').trim().split(/\s+/).filter(Boolean), kecil = (s) => String(s || '').toLowerCase();

// ------------------------------------------------------------------ suara pencerita
const SUARA_BENDA = {
  kulkas: { sikap: 'merasa paling dibutuhkan serumah, gampang tersinggung, sok dingin', tahu: 'siapa yang membuka pintunya, jam berapa, dan apa yang berkurang', keluhan: 'dibuka cuma dilihat, terus ditutup lagi; pintunya sering nggak rapat', contoh: ['Aku dibuka, dilihat, ditutup lagi. Dikira isinya berubah.', 'Aku ini dingin. Tapi soal kue, aku bisa panas.'] },
  tv: { sikap: 'kerjanya ngomong seharian tapi nggak pernah didengar; gengsian, sok tahu kayak pembaca berita', tahu: 'siapa yang ketiduran di sofa dan siapa yang ganti saluran', keluhan: 'yang salah orang lain, yang ditepuk-tepuk dia', contoh: ['Yang nonton aku, Bapak. Yang nonton Bapak tidur, aku.', 'Aku ngomong dari pagi. Yang dengar cuma sofa.'] },
  jam: { sikap: 'paling merasa benar, menghitung semuanya pakai menit, gemas sama orang telat', tahu: 'jam berapa tepatnya semua kejadian dan siapa yang bohong soal waktu', keluhan: 'dilihat cuma kalau orang sudah telat', contoh: ['Katanya lima menit. Aku hitung, empat puluh.', 'Kalau telat, aku yang dipelototin. Padahal aku tepat.'] },
  kipas: { sikap: 'geleng-geleng terus, jadi dikira selalu nggak setuju; gampang pusing, suka menghela napas', tahu: 'siapa yang gerah karena panas dan siapa yang gerah karena takut ketahuan', keluhan: 'semua mau dekat dia kalau panas, nggak ada yang mau ngelap', contoh: ['Aku geleng bukan berarti nggak setuju. Memang kerjaku begitu.', 'Kali ini, gelengku sungguhan.'] },
  sandal: { sikap: 'diinjak tiap hari tapi tetap bangga, setia sama pasangannya', tahu: 'semua orang pergi ke mana, sampai jejak lumpurnya', keluhan: 'dipakai siapa saja, dikembalikan entah ke mana', contoh: ['Hilang satu, yang satu ikut nggak laku.', 'Aku diinjak dari subuh. Biasa. Yang ini nggak biasa.'] },
  motor: { sikap: 'masih merasa gagah padahal lebih sering diparkir, gampang ngos-ngosan', tahu: 'Bapak sebenarnya pergi ke mana dan berapa lama', keluhan: 'warungnya sepuluh langkah, tetap dia yang disuruh jalan', contoh: ['Warungnya kelihatan dari sini. Tetap, aku yang dipanasin.', 'Aku kuat nanjak. Yang nggak kuat, dompetnya.'] },
  celengan: { sikap: 'pelit, curigaan, hafal tiap koin, deg-degan kalau ada yang mendekat', tahu: 'jumlah uang yang masuk dan siapa yang mengorek keluar', keluhan: 'diisi pelan-pelan, dikeluarkan dibalik sekaligus', contoh: ['Isiku delapan belas ribu. Tadi pagi.', 'Masuknya satu-satu. Keluarnya, aku dijungkir balik.'] },
  tas: { sikap: 'pegal, sabar, menyimpan rahasia anak sekolah, suka mengomel pelan', tahu: 'PR yang belum dikerjakan dan barang aneh di kantong depan', keluhan: 'bukunya dua, sisanya batu dan bungkus permen', contoh: ['Bukunya cuma satu. Batunya, enam.', 'Aku digendong ke mana-mana. Tapi yang capek, katanya dia.'] },
  lemari: { sikap: 'sok tenang karena paling tua di kamar, kaku, gengsi kalau dibilang sempit', tahu: 'baju siapa yang nggak muat lagi dan apa yang disembunyikan di belakang baju', keluhan: 'penuh sesak, tapi tetap dibilang nggak punya baju', contoh: ['Aku penuh sampai susah napas. Katanya, nggak ada baju.', 'Aku berdiri di sini sepuluh tahun. Baru sekarang aku dilihat.'] },
  magicom: { sikap: 'keibuan, selalu hangat, cemas kalau nasinya bersisa', tahu: 'siapa yang nambah diam-diam malam-malam', keluhan: 'kerjanya cuma masak sama menunggu', contoh: ['Kerjaku cuma dua. Masak, sama nunggu.', 'Aku hangat terus. Yang dingin, Ibu.'] },
  sapu: { sikap: 'paling tahu kotoran siapa, merasa dicari cuma kalau ada yang marah', tahu: 'remah di bawah kursi itu punya siapa', keluhan: 'yang mengotori banyak, yang kerja dia', contoh: ['Yang ngotorin empat orang. Yang kerja, aku.', 'Aku berdiri di pojok. Bukan dihukum, memang tempatku.'] },
  bantal: { sikap: 'pasrah, lembek, tapi tahu semua rahasia karena orang suka bisik-bisik di atasnya', tahu: 'siapa yang pura-pura tidur dan siapa yang mengigau', keluhan: 'semua curhat ke dia, nggak ada yang tanya kabarnya', contoh: ['Semua curhat ke aku. Kabarku, nggak ada yang nanya.', 'Napasnya terlalu rapi. Itu pasti pura-pura tidur.'] },
  hp: { sikap: 'paling banyak tahu, gampang capek karena baterai, cerewet', tahu: 'isi pesan yang salah kirim dan apa yang dicari orang tengah malam', keluhan: 'dipegang tiap menit, dicas kalau sudah mau mati', contoh: ['Dipegang tiap menit. Dicasnya, nunggu aku mati dulu.', 'Aku tahu dia ngetik apa. Aku yang malu.'] },
  kok: { sikap: 'kecil, ringan, gampang kaget, merasa jadi korban', tahu: 'siapa yang memukul paling keras', keluhan: 'dipukul terus, yang dapat piala orang lain', contoh: ['Aku kok. Itu namaku, bukan nanya.'] },
  anting: { sikap: 'kecil, centil, merasa paling dekat dengan telinga jadi paling tahu', tahu: 'semua yang masuk ke telinga pemakainya', keluhan: 'ikut kejepit tiap telepon ditempel', contoh: ['Yang kelihatan di layar cuma telinga. Sama aku, antingnya.'] }
};
const suaraUntuk = (p) => { const s = SUARA_BENDA[p]; return s ? `SUARA PENCERITA: ${s.sikap}. Yang dia tahu: ${s.tahu}. Keluhannya: ${s.keluhan}. Contoh caranya bicara (tiru sikapnya, jangan disalin): ${s.contoh.join(' / ')}` : ''; };

/** dari datar ke hidup: contoh untuk perintah penulis dan perbaikan. Bukan dari episode mana pun */
const UBAH = [
  ['Terus Bapak mengambil obeng untuk memperbaiki kursi.', 'Bapak ambil obeng. Kursinya, langsung takut.'],
  ['Habis itu Ibu bertanya siapa yang menghabiskan kerupuk.', 'Ibu nanya, siapa yang habisin kerupuk. Sepi.'],
  ['Adik diam karena dia takut ketahuan.', 'Adik diam. Tapi mulutnya, masih bunyi kriuk.'],
  ['Dia menunggu paket itu sejak pagi hari.', 'Paketnya ditunggu dari subuh. Kurirnya saja belum mandi.'],
  ['Ternyata kacamatanya ada di atas kepalanya sendiri.', 'Ternyata, dari tadi di kepalanya. Dipakai, malah.']
];
const teksUbah = () => UBAH.map(([a, b]) => `- DATAR: "${a}"\n  HIDUP: "${b}"`).join('\n');

// ------------------------------------------------------------------ bahasa rumah
const RUMAH = { memanggil: 'manggil', menabur: 'nabur', berteriak: 'teriak', berkumpul: 'ngumpul', berjoget: 'joget', menghitung: 'ngitung', membawa: 'bawa', menuduh: 'nuduh', mengunyah: 'ngunyah', menemukan: 'nemu', memakai: 'pakai', mengambil: 'ambil', membuka: 'buka', menutup: 'nutup', melihat: 'lihat', mencari: 'nyari', menunggu: 'nunggu', bertanya: 'nanya', menanyakan: 'nanyain', menjawab: 'jawab', berlari: 'lari', memasak: 'masak', membeli: 'beli', meminta: 'minta', meminjam: 'minjam', menangis: 'nangis', tertidur: 'ketiduran', tertawa: 'ketawa', menonton: 'nonton', mencoba: 'nyoba', memegang: 'pegang', menyimpan: 'nyimpan', menyembunyikan: 'ngumpetin', disembunyikan: 'diumpetin', bersembunyi: 'ngumpet', membersihkan: 'bersihin', memperbaiki: 'benerin', diperbaiki: 'dibenerin', menjemur: 'jemur', mengepel: 'ngepel', menyapu: 'nyapu', menulis: 'nulis', membaca: 'baca', mengaku: 'ngaku', menoleh: 'nengok', memeluk: 'peluk', menyuruh: 'nyuruh', menaruh: 'naruh', meletakkan: 'naruh', mengangkat: 'angkat', menolong: 'nolong', membantu: 'bantu', membangunkan: 'bangunin', memberikan: 'ngasih', memberi: 'ngasih', diberikan: 'dikasih', diberi: 'dikasih', menyeruput: 'nyeruput', menelepon: 'nelepon', mengintip: 'ngintip', menunjuk: 'nunjuk', mengomel: 'ngomel', memarahi: 'marahin', dimarahi: 'dimarahin', membicarakan: 'ngomongin', berbicara: 'ngomong', bicara: 'ngomong', mengobrol: 'ngobrol', berbisik: 'bisik-bisik', menghabiskan: 'habisin', dihabiskan: 'dihabisin', memakan: 'makan', meminum: 'minum', menyiapkan: 'nyiapin', memeriksa: 'meriksa', mengejar: 'ngejar', memanjat: 'manjat', mengetuk: 'ngetuk', mengelap: 'ngelap', menampung: 'nadahin', menumpahkan: 'numpahin', menghilangkan: 'ngilangin', mengeluarkan: 'ngeluarin', memasukkan: 'masukin', dimasukkan: 'dimasukin', mendengar: 'dengar', mendengarkan: 'dengerin', memikirkan: 'mikirin', berpikir: 'mikir', menggeleng: 'geleng', mengangguk: 'angguk', melompat: 'lompat', meloncat: 'loncat', terjatuh: 'jatuh', terpeleset: 'kepeleset', berpura: 'pura', membuat: 'bikin', dibuat: 'dibikin', mengeluh: 'ngeluh', menemani: 'nemenin', menunjukkan: 'nunjukin', memperlihatkan: 'lihatin', mengembalikan: 'balikin', dikembalikan: 'dibalikin', menyalakan: 'nyalain', dinyalakan: 'dinyalain', mematikan: 'matiin', menempel: 'nempel', menetes: 'netes', menghentakkan: 'hentakin', membagikan: 'bagiin', mengajak: 'ngajak', mengira: 'ngira', kepada: 'ke', terhadap: 'ke', sedang: 'lagi', saja: 'saja', mengapa: 'kenapa', bagaimana: 'gimana', hendak: 'mau', ingin: 'pengin', segera: 'langsung', mulai: 'mulai', memutuskan: 'mutusin' };
const R_RUMAH = new RegExp(`\\b(${Object.keys(RUMAH).join('|')})(nya)?\\b`, 'gi'), SINGKATAN = /^(RT|RW|TV|HP|TK|PR|SD|KTP|AC|SMS|LCD|DVD|VIP)$/;
/** ejaan "-ku" sesudah huruf k: puncaku -> puncakku */
const EJAAN = [[/\b(punca|kota|ota|pojo|kaka|punda|telapa|gera|dete|kole|bapa|ana|isa)ku(\b|lah)/gi, '$1kku$2'], [/\bdi (buka|tutup|makan|ambil|cari|pukul|suruh|kasih|taruh|bawa|kira)\b/gi, 'di$1'], [/\bdi(atas|bawah|dalam|depan|belakang|samping|luar|mana|sini|situ|sana|rumah|dapur|kamar|teras|halaman)\b/gi, 'di $1'], [/\bke(atas|bawah|dalam|depan|belakang|mana|sini|situ|sana|rumah|dapur|kamar|teras|halaman)\b(?!an)/gi, 'ke $1'], [/\bapotik\b/gi, 'apotek'], [/\bnafas\b/gi, 'napas']];
function santaikan(s) {
  let t = String(s || ''); t = t.replace(R_RUMAH, (x, a, nya) => { const b = RUMAH[a.toLowerCase()] + (nya || ''); return /^[A-Z]/.test(x) ? b[0].toUpperCase() + b.slice(1) : b; }); for (const [a, b] of EJAAN) t = t.replace(a, b);
  t = t.replace(/\b[A-Z]{3,}\b/g, (x) => (SINGKATAN.test(x) ? x : x[0] + x.slice(1).toLowerCase()));
  /* koma sesudah kata sambung: suara pencerita jadi berjeda wajar */
  t = t.replace(/(^|[.?!] )(Nah|Eh|Sementara itu|Untungnya|Masalahnya|Anehnya|Sayangnya|Besoknya|Paginya|Siangnya|Sorenya|Malamnya)(?=\s)/g, '$1$2,'); return t;
}

// ------------------------------------------------------------------ irama
const AWAL = /^(terus|habis itu|nah|padahal|soalnya|makanya|ternyata|akhirnya|tapi|eh|jadi|sementara itu|tiba-tiba|untung|sampai|malah|untungnya|masalahnya|anehnya)\b/;
/** kata berawalan me-, ber-, ter- yang memang dipakai sehari-hari */
const BIASA = /^(memang|mereka|menang|menit|mesin|meja|merah|merem|mending|mendingan|melon|melek|melar|melongo|melotot|menu|mewah|mentah|mentega|merasa|meriang|meleset|menteri|menara|metode|besok|belum|berapa|bersih|bersihin|berat|berani|berarti|berdua|bertiga|berempat|berlima|berisik|beres|bentar|beras|berita|bebas|bekas|belas|belah|belanja|belanjaan|belajar|beliin|benerin|benar|bener|beneran|bendera|berhenti|berangkat|berdiri|berubah|berantakan|berserakan|berantem|bergerak|berkokok|bersin|beda|beli|ternyata|terus|terusin|terakhir|terima|teras|terlalu|terang|terbang|terasa|terbuka|terpaksa|terbalik|terkenal|tersangka|teriak|termos|terong|terbaik|tersisa|menantu|merapat|melirik|menor|mendarat)$/;
const bagian = (s) => String(s).split(/[.?!]\s*/).map((x) => x.trim()).filter(Boolean), pecahan = (s) => String(s).split(/[,.?!]\s*/).map((x) => x.trim()).filter(Boolean);
const kataBuku = (t) => kt(kecil(t).replace(/[^a-z\s-]/g, ' ')).filter((w) => /^(me[mnlrwy]?[a-z]{4,}|ber[a-z]{4,}|ter[a-z]{4,})$/.test(w) && !BIASA.test(w));
/** "Terus Bapak ambil sapu di dapur." = satu kalimat utuh, orang + kerjanya, tanpa sikap */
const laporan = (t) => /^((terus|habis itu|nah|padahal|soalnya|makanya|ternyata|akhirnya|tapi|jadi|sementara itu|tiba-tiba|sorenya|malamnya|siangnya|paginya|besoknya),?\s+)?(bapak|ibu|karin|adik|dia|nenek|kakek|mereka|semua)\s+\S+/i.test(t) && bagian(t).length === 1 && pecahan(t.replace(AWAL_HAPUS, '')).length === 1;
const AWAL_HAPUS = /^(terus|habis itu|nah|padahal|soalnya|makanya|ternyata|akhirnya|tapi|jadi|sementara itu|tiba-tiba|sorenya|malamnya|siangnya|paginya|besoknya),?\s+/i;
function ukur(kal) {
  const T = kal.filter((k) => !k.siapa), W = kt(kal.map((k) => k.teks).join(' ')).length, n = T.length || 1, awal = {}; T.forEach((k) => { const m = AWAL.exec(kecil(k.teks)); if (m) awal[m[1]] = (awal[m[1]] || 0) + 1; });
  return { buku: kal.reduce((a, k) => a + kataBuku(k.teks).length, 0) / W, pecah: T.filter((k) => bagian(k.teks).length > 1 || pecahan(k.teks.replace(AWAL_HAPUS, '')).length > 1).length / n, jatuh: T.filter((k) => bagian(k.teks).some((x) => kt(x).length <= 3) || kt(pecahan(k.teks).slice(-1)[0]).length <= 2).length / n, lapor: T.filter((k) => laporan(k.teks)).length / n, aku: T.filter((k) => /\b(aku|\w{3,}ku)\b/i.test(k.teks)).length, awal };
}
const BATAS = { buku: 0.025, pecah: 0.6, jatuh: 0.35, lapor: 0.2, awal: 2, aku: 2 };
const LUCU_DIJELASKAN = /\b(lucu (banget|sekali)|bikin ngakak|kocak|menggelitik|sungguh menggemaskan|bikin ketawa)\b/i;
/** masalah gaya: { no, m, jenis: 'gaya' }. Kalimat yang paling datar ditunjuk satu-satu supaya perbaikannya terarah */
function periksaGaya(kal) {
  const M = [], add = (no, m) => M.push({ no, m, jenis: 'gaya' }), u = ukur(kal), hit = {}; let lalu = '';
  kal.forEach((k, i) => {
    const x = LUCU_DIJELASKAN.exec(k.teks); if (x) add(i, `leluconnya dijelaskan ("${x[0]}"): perlihatkan kelakuannya saja`); if (k.siapa) return;
    const a = (AWAL.exec(kecil(k.teks)) || [])[1] || ''; if (a) { hit[a] = (hit[a] || 0) + 1; if (a === lalu) add(i, `kata sambung "${a}" dipakai dua kalimat berturut-turut, ganti atau buang`); else if (hit[a] > BATAS.awal) add(i, `kata sambung "${a}" sudah dipakai ${BATAS.awal} kali, pakai yang lain (soalnya, makanya, padahal, sampai, untung, malah) atau mulai dari kejadiannya`); } lalu = a;
  });
  if (u.buku > BATAS.buku) kal.forEach((k, i) => { const b = kataBuku(k.teks); if (b.length) add(i, `bahasa buku: ${b.map((w) => `"${w}"`).join(', ')}; pakai bahasa rumah`); });
  const T = kal.map((k, i) => ({ k, i })).filter((x) => !x.k.siapa), datar = T.filter((x) => laporan(x.k.teks)), lebih = Math.max(Math.ceil((u.lapor - BATAS.lapor) * T.length), Math.ceil((BATAS.pecah - u.pecah) * T.length), Math.ceil((BATAS.jatuh - u.jatuh) * T.length), 0);
  const pilih = datar.concat(T.filter((x) => !datar.includes(x) && bagian(x.k.teks).length === 1 && kt(x.k.teks).length > 5)).slice(0, lebih); pilih.forEach((x) => add(x.i, 'datar seperti laporan: pecah jadi dua, bagian keduanya 1-4 kata dan punya sikap (contoh: "Bapak ambil obeng. Kursinya, langsung takut.")'));
  return M;
}

/**
 * Contoh mutu dari gudang privat: lima episode yang dinilai pemilik "bagus semua, alurnya kuat". Naskahnya tidak ditulis di repo ini.
 * bedahContoh() = cara kelimanya dibangun (untuk kerangka); contohMutu(ide) = dua naskah lengkap yang pencerita dan tokohnya paling jauh dari ide ini, supaya tidak dijiplak.
 */
const bahanContoh = () => { try { return (require('./juri-keluarga').bahan() || {}).baik || []; } catch { return []; } };
const tulisContoh = (n) => n.kalimat.map((k, i) => `${i + 1}. ${k.siapa ? `[${k.siapa}] ` : ''}${k.teks}`).join('\n');
const LARANG_TIRU = 'TIRU CARA MEMBANGUNNYA: rantai sebab-akibat, petunjuk yang terasa biasa, kejutan, penutup yang menagih awal, irama kalimat. DILARANG meniru topiknya, bendanya, kejadiannya, leluconnya, atau kalimatnya. Naskah yang mirip salah satunya ditolak mesin.';
function bedahContoh() { const L = bahanContoh().filter((b) => b.bedah); return L.length ? `CARA LIMA EPISODE YANG PALING DISUKAI DIBANGUN:\n${L.map((b) => `- pola "${b.bedah.pola}". Rantai: ${b.bedah.rantai}. Petunjuk: ${b.bedah.petunjuk}. Kejutan: ${b.bedah.kejutan}. Tokoh: ${b.bedah.tokoh}. Penutup: ${b.bedah.penutup}.`).join('\n')}\n${LARANG_TIRU}` : ''; }
function contohMutu(ide = {}, jumlah = 2) {
  const jauh = (b) => ((b.pencerita || '') === (ide.pencerita || '-') ? 4 : 0) + ((b.tokoh || [])[0] === ide.tokoh ? 2 : 0) + (b.jenis === ide.jenis ? 1 : 0), L = bahanContoh().map((b, i) => ({ b, i, v: jauh(b) })).sort((x, y) => x.v - y.v || x.i - y.i).slice(0, jumlah);
  return L.length ? `EPISODE BUATAN TANGAN YANG PALING DISUKAI. Perhatikan: satu kalimat sering dua pecahan, pecahan keduanya pendek dan nakal; penceritanya punya pendapat; tiap kalimat bisa dilihat dan terjadi karena kalimat sebelumnya. ${LARANG_TIRU}\n${L.map((x, i) => `CONTOH ${i + 1} (pencerita ${x.b.pencerita}):\n${tulisContoh(x.b)}`).join('\n\n')}` : '';
}
module.exports = { SUARA_BENDA, suaraUntuk, UBAH, teksUbah, santaikan, ukur, periksaGaya, kataBuku, laporan, BATAS, contohMutu, bedahContoh, tulisContoh, LARANG_TIRU };
