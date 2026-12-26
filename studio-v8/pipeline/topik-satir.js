'use strict';
/**
 * Studio v8 — pipeline/topik-satir.js: memilih IDE SATIR CERITA (stok/ide-satir-cerita.json di folder privat).
 *   cadangan({ setelan, tayang }) -> [ide] yang punya karangan siap pakai (tanpa Gemini)
 *   pilih({ setelan, tayang, benih, log, buat, anggaran }) -> ide { id, tema, judul, tempat[], inti, puncak, sambung, contoh? }
 *   penutupLalu(setelan)  -> kalimat penutup lima cerita terakhir, lama ke baru (dipakai supaya penutupnya tidak sejenis)
 * Aturan: ide yang sudah dipakai dibuang; ide bermusim hanya di musimnya pada HARI TAYANG, dan saat itu didahulukan; tema dua cerita terakhir dan
 * tempat pembuka cerita terakhir dihindari; penutup yang sejenis dengan lima cerita terakhir dihindari. Bank habis = SATU panggilan Gemini untuk ide baru.
 * setelan dari Worker: ideDipakai (id, lama ke baru) dan, bila sudah ada, ceritaTerakhir [{ ideId, judul, cerita:{ tema, tempat, penutup } }].
 */
const { mirip, slug } = require('./pilih-ide'), M = require('./mutu-satir');
const kata = (s) => String(s || '').trim().split(/\s+/).filter(Boolean), rapi = (s) => String(s || '').replace(/\s+/g, ' ').replace(/[<>{}]/g, '').trim();
const TEMA = ['makan', 'tidur', 'gadget', 'belanja', 'pergaulan', 'jalan', 'olahraga', 'cuaca', 'rumah', 'uang', 'kerja', 'akhir tahun'];
const TEMPAT = () => require('./cerita-potong').TITIK, BANK = () => require('./isi').baca('stok/ide-satir-cerita.json', []);
const sah = (x) => !!(x && x.id && x.judul && Array.isArray(x.tempat) && x.tempat.length && x.tempat.every((t) => TEMPAT()[t]) && kata(x.inti).length >= 15 && kata(x.puncak).length >= 3 && kata(x.sambung).length >= 1 && !M.larangan([x.judul, x.inti, x.puncak, x.sambung].join(' . ')));

/** Cerita terakhir, lama ke baru. Cerita dari bank dikenali lewat id; ide buatan Gemini lewat label yang disimpan Worker. */
function riwayat(setelan = {}) {
  const B = BANK(), label = new Map((setelan.ceritaTerakhir || []).map((c) => [c.ideId, c]));
  const satu = (id, c) => { const b = B.find((x) => x.id === id) || {}, l = (c && c.cerita) || {}; return { id, judul: (c && c.judul) || b.judul || String(id).replace(/-/g, ' '), inti: b.inti || l.inti || '', tema: l.tema || b.tema || '', buka: l.tempat || (b.tempat || [])[0] || '', penutup: l.penutup || b.sambung || '' }; };
  const ids = (setelan.ideDipakai || []).filter((id) => !label.has(id)); return [...ids.map((id) => satu(id)), ...[...label].map(([id, c]) => satu(id, c))];
}
const penutupLalu = (setelan) => riwayat(setelan).map((r) => r.penutup).filter(Boolean).slice(-5);

/** Tingkat kelonggaran: 0 = aturan penuh; berikutnya hanya bila tidak ada calon lain. */
const ATURAN = [{ tema: 2, buka: 1, penutup: true }, { tema: 1, buka: 0, penutup: true }, { tema: 0, buka: 0, penutup: false }];
function terlaluMirip(x, r, tingkat = 0) {
  const a = ATURAN[tingkat], akhir = (k, n) => (n ? r.slice(-n).map((y) => y[k]).filter(Boolean) : []);
  if (akhir('tema', a.tema).includes(x.tema)) return `tema ${x.tema} baru saja dipakai`; if (akhir('buka', a.buka).includes(x.tempat[0])) return `cerita terakhir juga dibuka di ${x.tempat[0]}`;
  if (a.penutup && M.periksaPenutup(x.sambung.replace(/[.\s]+$/, ''), r.map((y) => y.penutup).filter(Boolean).slice(-5)).some((m) => /lima cerita terakhir/.test(m))) return 'penutupnya sejenis dengan cerita terakhir';
  const s = r.find((y) => (y.inti && mirip(x.inti, y.inti) >= 0.62) || (kata(y.judul).length >= 3 && mirip(x.judul, y.judul) >= 0.75)); return s ? 'mirip dengan ' + s.judul : '';
}

/** Suasana musim untuk ide baru; tanpa ibadah. */
const SUASANA = { hujan: 'musim hujan: jemuran, payung, sandal basah', akhirtahun: 'akhir tahun: libur, rencana jalan-jalan, diskon', tahunbaru: 'tahun baru: daftar janji, kalender baru', sekolah: 'awal sekolah: buku, seragam, bangun pagi', agustus: 'tujuh belasan: lomba antar tetangga', ramadan: 'sore mencari takjil, bangun sebelum subuh (hanya soal makan dan ngantuk, ibadah tidak dibahas)', lebaran: 'mudik, kaleng biskuit, baju baru, amplop (ibadah tidak dibahas)', gajian: 'tanggal gajian: belanja, janji nabung' };
const suasana = (tayang) => (tayang ? require('./kalender-musim').aktif(tayang).map((k) => SUASANA[k]).filter(Boolean) : []);
function promptIde(r, dipakai, tayang) {
  const t = Object.keys(TEMPAT()), larang = [...new Set(r.slice(-2).map((x) => x.tema).filter(Boolean))], jenis = [...new Set(r.slice(-5).map((x) => M.penutup(x.penutup || '')).filter((x) => x !== 'lain'))], s = suasana(tayang);
  return `Buat 8 IDE cerita satir pendek untuk akun "Setengah Sadar": satu orang biasa ("kamu") menertawakan KEBIASAANNYA SENDIRI. Penonton harus berkata "ini gue banget".
Resep tiap ide: niat kecil yang wajar, lalu satu masalah yang akibatnya membawa ke masalah berikutnya (minimal tiga kali), lalu puncak yang membalik niat tadi, dan kalimat akhir yang membuat semuanya bisa terulang.
Contoh yang diterima:
- inti: "Kamu antre di kasir, antrean sebelah kelihatan lebih cepat, jadi pindah. Baru sampai, yang di depan bayarnya pakai isi celengan, antrean yang tadi malah habis. Balik ke sana, sudah empat orang." puncak: "Setengah jam kemudian giliran kamu, dompetnya ketinggalan di rumah."
- inti: "Kabel cas hilang, dicari sampai kolong kasur, HP keburu mati, jadi beli lagi. Biar nggak hilang disimpan di laci, tapi lacinya nggak bisa ditutup." puncak: "Di dalam laci sudah ada lima kabel."
"tempat" hanya dari: ${t.join(', ')} (dua sampai empat tempat, yang pertama tempat cerita dimulai). "tema" hanya dari: ${TEMA.join(', ')}.
${larang.length ? `JANGAN memakai tema: ${larang.join(', ')}.\n` : ''}Semua kejadian harus BISA DILIHAT: barang bertambah, antrean bergeser, layar HP, laci dibuka, orang datang. Bukan pikiran saja.
"sambung" = awal kalimat (paling banyak enam kata, tanpa titik) yang disambung ke kalimat pertama saat video berulang.${jenis.length ? ` Jangan sejenis dengan: ${jenis.join(', ')}.` : ''}
Yang disindir kebiasaan diri sendiri. Tanpa: agama, ibadah, politik, suku, kaya atau miskin, bentuk tubuh, orang tertentu yang dijelekkan, korban, penyakit, merek, nama kota, tokoh nyata.
${s.length ? `Boleh memakai suasana ini untuk satu atau dua ide: ${s.join('; ')}.\n` : ''}SUDAH DIPAKAI (jangan diulang, jangan yang mirip):
${r.map((x) => x.judul).concat(BANK().filter((x) => dipakai.includes(x.id)).map((x) => x.judul)).filter((x, i, a) => x && a.indexOf(x) === i).slice(-60).map((x) => '- ' + x).join('\n') || '- (belum ada)'}
Jawab JSON: {"ide":[{"tema":"","judul":"dua sampai lima kata","tempat":["",""],"inti":"25 sampai 50 kata","puncak":"satu kalimat","sambung":""}]}`;
}
function saringIde(mentah, r, dipakai) {
  const hasil = [], lama = r.map((x) => x.inti).concat(BANK().map((x) => x.inti)).filter(Boolean);
  for (const c of Array.isArray(mentah) ? mentah : []) {
    if (!c || typeof c !== 'object') continue; const x = { tema: rapi(c.tema).toLowerCase(), judul: rapi(c.judul).replace(/[.!?]+$/, ''), tempat: (Array.isArray(c.tempat) ? c.tempat : [c.tempat]).map((t) => rapi(t).toLowerCase().replace(/ /g, '_')).filter((t) => TEMPAT()[t]), inti: rapi(c.inti), puncak: rapi(c.puncak), sambung: rapi(c.sambung).replace(/[.\s]+$/, '') };
    x.id = 'sg-' + slug(x.judul).slice(0, 50); if (!TEMA.includes(x.tema) || !sah(x) || kata(x.inti).length > 80 || kata(x.judul).length > 6 || dipakai.includes(x.id) || terlaluMirip(x, r) || lama.concat(hasil.map((h) => h.inti)).some((y) => mirip(x.inti, y) >= 0.62)) continue; hasil.push(x);
  }
  return hasil;
}

/** Ide yang punya karangan tangan dan belum pernah dipakai: yang paling berbeda dengan cerita terakhir dulu, lalu yang sedang musimnya, lalu tema yang sisanya paling banyak (supaya di akhir tidak tersisa tema yang sama semua). maks = tingkat kelonggaran tertinggi (1 = tema dan penutup tidak berulang berdekatan). */
function cadangan({ setelan = {}, tayang, maks = 2 } = {}) {
  const r = riwayat(setelan), dipakai = setelan.ideDipakai || [], aktif = tayang ? require('./kalender-musim').aktif(tayang) : [], bank = BANK().filter((x) => x.contoh && sah(x) && !dipakai.includes(x.id) && (!x.musim || aktif.includes(x.musim))), t = (x) => ATURAN.findIndex((_, i) => !terlaluMirip(x, r, i)), ramai = (x) => bank.filter((y) => y.tema === x.tema).length;
  return bank.map((x) => [x, t(x)]).filter(([, n]) => n >= 0 && n <= maks).sort((a, b) => a[1] - b[1] || !!b[0].musim - !!a[0].musim || ramai(b[0]) - ramai(a[0])).map(([x]) => x);
}
/** jumlah karangan tangan yang belum pernah dipakai, termasuk yang belum musimnya */
const sisaKarangan = (setelan = {}, ...juga) => BANK().filter((x) => x.contoh && sah(x) && !(setelan.ideDipakai || []).includes(x.id) && !juga.includes(x.id)).length;

async function pilih({ setelan = {}, tayang, benih = Math.random(), log = () => {}, buat, anggaran } = {}) {
  const r = riwayat(setelan), dipakai = setelan.ideDipakai || [], aktif = tayang ? require('./kalender-musim').aktif(tayang) : [], bank = BANK().filter((x) => sah(x) && !dipakai.includes(x.id) && (!x.musim || aktif.includes(x.musim)));
  const ambil = (t) => { const c = bank.filter((x) => !terlaluMirip(x, r, t)), m = c.filter((x) => x.musim), k = m.length ? m : c; return k.length ? { ...k[Math.min(k.length - 1, Math.floor(benih * k.length))] } : null; };
  for (const t of [0, 1]) { const x = ambil(t); if (x) { log(`ide dari bank, sisa ${bank.length - 1}${t ? ' (temanya baru dipakai)' : ''}`); return x; } }
  let galat = ''; try { const j = await (buat || require('./gemini').buatTeks)(promptIde(r, dipakai, tayang), { json: true, suhu: 1.1, maks: 4096, batasMs: 80000, tenggat: Date.now() + 150000, ...(anggaran ? { anggaran } : {}) }), h = saringIde(j.json && (j.json.ide || j.json), r, dipakai); if (h.length) { log(`ide baru: ${h.length} calon lolos`); return h[0]; } galat = 'tidak ada calon yang cukup berbeda'; } catch (e) { galat = String(e.message || e).split('\n')[0].slice(0, 160); }
  const x = ambil(2); if (x) { log(`ide baru gagal (${galat}); memakai sisa bank`); return x; } throw new Error(`Tidak ada ide satir cerita yang cukup berbeda (${galat}). Coba lagi besok atau tambah stok/ide-satir-cerita.json.`);
}
/** Topik ketikan pemilik: tanpa label, tidak disaring kemiripannya. */
const dariJudul = (judul) => ({ id: slug(judul), tema: '', judul: rapi(judul), tempat: [], inti: rapi(judul), puncak: '', sambung: '', milikPemilik: true });
module.exports = { TEMA, BANK, sah, riwayat, penutupLalu, terlaluMirip, suasana, promptIde, saringIde, cadangan, sisaKarangan, pilih, dariJudul };
