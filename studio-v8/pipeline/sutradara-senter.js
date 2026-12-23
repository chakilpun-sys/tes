/**
 * Studio v8 — pipeline/sutradara-senter.js
 * Sutradara gaya Senter dari TEKS cerita (tanpa AI): tiap kalimat mendapat gambar dari benda dan orang yang benar-benar disebut.
 * Berlaku untuk naskah apa pun (Gemini maupun manual). Bila kalimat tidak menyebut benda, dipakai benda yang terakhir dibicarakan
 * cerita itu sendiri (bukan pengisi acak). Kosakata gambar tertutup: jenis harus ada di mesin/senter.js dan SN (storyboard.js).
 */
'use strict';

const K = (s) => new RegExp('(?<![a-z])(' + s + ')(ku|mu|nya)?(?![a-z])', 'gi');
const BENDA = [
  ['denah', K('denah')], ['tulisan', K('tulisan|label|catatan|surat|kertas')], ['foto', K('foto|album|potret')], ['kaset', K('kaset|tape|perekam')], ['kabel', K('kabel')],
  ['ponsel', K('ponsel|hp|handphone|menelepon|layar|memotret|grup|obrolan|notifikasi|mengetik|(?:kirim|mengirim|dikirimi|dapat|baca|balas|membalas) pesan|pesan (?:suara|masuk|singkat|baru|terakhir)|nomor (?:itu|baru|asing|tak dikenal|tidak dikenal)|panggilan (?:video|masuk|tak terjawab)')], ['telepon', K('telepon|telpon')], ['lift', K('lift')], ['tangga', K('tangga')], ['gedung', K('gedung|kantor|apartemen')],
  ['helm', K('helm')], ['jaket', K('jaket|jas hujan|mantel')], ['motor', K('motor|ojek|jok|spion')], ['mobil', K('mobil|taksi|truk')], ['pagar', K('pagar|gerbang')],
  ['pintu', /(?<![a-z])(pintu(?! lift)|gagang(?! tele?pon)|mengunci|terkunci|diketuk|mengetuk|ketukan)(ku|mu|nya)?(?![a-z])/gi], ['teras', K('teras|beranda')], ['rumah', K('rumah|kos|kosan|penginapan|losmen|vila|gubuk')],
  ['sandal', K('sandal')], ['jejak', K('langkah|jejak|sepatu')], ['lampu', K('lampu|teplok|senter')], ['cermin', K('cermin|kaca')], ['jendela', K('jendela|gorden')],
  ['lorong', K('lorong|koridor|gang|jalan pulang|di jalan')], ['tangan', K('tangan|jari|telapak')], ['mata', /(?<![a-z])mata (merah|menyala|itu)(?![a-z])/gi], ['sumur', K('sumur|timba|menimba')],
  ['kursi', K('kursi|bangku|sofa')], ['tali', K('tali|simpul')], ['pohon', K('pohon|beringin')], ['daun', K('kebun|pisang')], ['sapu', K('sapu|menyapu')], ['kendi', K('kendi')],
  ['mangkuk', K('mangkuk|semangkuk|bakso|sendok|kuah|nasi|piring')], ['gelas', K('gelas|kopi|teh')], ['boneka', K('boneka')], ['uang', K('uang|kembalian')], ['meja', K('meja')],
  ['dipan', K('kamar|ranjang|kasur|dipan|bantal|selimut|terbangun|tertidur')],
  ['bayangan', /(?<![a-z])(makhluk|sosok|hantu|bayangan|belakang (leher|punggung|tubuh)\w*)(?![a-z])/gi],
  ...Object.entries(require('../mesin/senter-benda').BENDA_TAMBAHAN).map(([j, d]) => [j, K(d.kata)]) // perpustakaan benda tambahan
];
const ANGKA = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10, sebelas: 11, 'dua belas': 12 };
const NA = '(dua belas|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas)';
const JAM = new RegExp('(?<!' + NA + ' )(?<![a-z])(?:jam|pukul|lewat jam) ' + NA + '(?![a-z])', 'i');
const ORANG = [
  ['perempuan', /(?<![a-z])(ibu|bu [A-Z]\w+|perempuan|nenek|mbak|istri|wanita|bibi|tante|kakak perempuan|adik perempuan)(ku|mu|nya)?(?![a-z])/g],
  ['anak', /(?<![a-z])(anak(?! tangga| kunci| buah| tunggal)( kecil)?|bocah|adik)(ku|mu|nya)?(?![a-z])/g],
  ['lelaki', /(?<![a-z])(?<!bukan )(bapak|pak [A-Z]\w+|ayah|kakek|kakak(?! perempuan)|abang|mas [A-Z]\w+|paman|om [A-Z]\w+|suami|sepupu|satpam|komandan|penjaga|penumpang|seseorang|tetangga|teman|laki-laki|pria|sopir|pemilik)\w*(?![a-z])/g]
];
const POSE = [
  ['mendekat', /(?<![a-z])(mendekat\w*|menghampiri|melangkah|masuk|berjalan|pulang|naik|turun)(?![a-z])/i], ['mundur', /(?<![a-z])(mundur|berlari|lari)(?![a-z])/i],
  ['beku', /(?<![a-z])(membeku|terpaku|terdiam|diam|bernapas|(?:aku|dia) berhenti(?! (?:bekerja|kerja))|napasku|kutahan)(?![a-z])|menahan napas/i], ['duduk', /(?<![a-z])(duduk|jongkok)(?![a-z])/i],
  ['menunduk', /(?<![a-z])(menunduk|membungkuk|mengintip)(?![a-z])/i],
  ['mengulur', /(?<![a-z])(menyodorkan|memegang|kupegang|mengambil|mengangkat|menempelkan|meletakkan|menaruh|membuka\w*|menutup|menunjuk|meraba|menggenggam|mengelap|memberi|menyimpan)(?![a-z])/i],
  ['menoleh', /(?<![a-z])(menoleh|melirik|menatap|melihat|bertanya|menggeleng|mengangguk|bilang|berkata|menjawab|berbisik|berpesan|menyebut)(?![a-z])/i]
];
const UCAP = /(?<![a-z])(bilang|berkata|menjawab|berbisik|bertanya|berpesan|menyuruh|memanggil)(?![a-z])/i;
const { SFX } = (() => { try { return require('./naskah-manual'); } catch (e) { return {}; } })();
const TIDAK_BUNYI = /(?<![a-z])(tidak|tak|tanpa) (ada )?(suara|bunyi|langkah|ketukan)/i;

function kenaliBenda(teks, ctx) {
  const a = [];
  BENDA.forEach(([j, re]) => { re.lastIndex = 0; const m = re.exec(teks); if (m && !a.some((x) => x.jenis === j)) a.push({ jenis: j, m: m.index }); });
  if (/(?<![a-z])(jam (dinding|tangan|weker|warisan|tua|itu)|arloji|jarum jam|jamku)(?![a-z])/i.test(teks) && !JAM.test(teks)) a.push({ jenis: 'jam', m: teks.search(/(?<![a-z])(jam|arloji|jarum)/i) });
  const jm = JAM.exec(teks); if (jm) a.push({ jenis: 'jam', m: jm.index, jam: ANGKA[jm[jm.length - 1].toLowerCase()] });
  if (ctx.adaPonsel && !a.some((x) => x.jenis === 'ponsel') && /(?<![a-z])di (dalam )?(video|rekaman|foto)(nya)?(?![a-z])/i.test(teks) && !/foto/i.test(teks)) a.push({ jenis: 'ponsel', m: -1 }); // isi video dilihat di layar ponsel
  let b = a.sort((x, y) => x.m - y.m);
  if (ctx.adaPonsel && !ctx.teleponRumah) b.forEach((x) => { if (x.jenis === 'telepon') x.jenis = 'ponsel'; }); // cerita ponsel: "telepon" = ponsel
  const ada = (j) => b.some((x) => x.jenis === j);
  if (ada('telepon') || ada('lift') || ada('ponsel')) b = b.filter((x) => x.jenis !== 'lampu' && !(x.jenis === 'cermin' && /kaca/i.test(teks)));
  if (ada('ranjang_rs')) b = b.filter((x) => !['rumah', 'dipan'].includes(x.jenis)); // rumah sakit bukan rumah
  if (ada('keran') && /kamar mandi/i.test(teks)) b = b.filter((x) => x.jenis !== 'dipan');
  if (ada('foto') || (ada('ponsel') && /(?<![a-z])kamera(?! pintu)/i.test(teks))) b = b.filter((x) => x.jenis !== 'kamera');
  if (/gerbang stasiun/i.test(teks) && ada('kereta')) b = b.filter((x) => x.jenis !== 'pagar'); // gerbang stasiun bukan pagar rumah
  if (/sofa/i.test(teks) && ada('ponsel')) b = b.filter((x) => x.jenis !== 'kursi'); // ponsel di tangan lebih penting daripada tempat duduk
  if (ada('kabel')) b = b.filter((x) => x.jenis === 'kabel');
  if (ada('sandal') || ada('foto')) b = b.filter((x) => !['dipan', 'jejak'].includes(x.jenis));
  if (/pintu kamar/i.test(teks) && ada('pintu')) b = b.filter((x) => x.jenis !== 'dipan');
  if (/depan kamar|kamar sebelah|kamarku/i.test(teks)) b.forEach((x) => { if (x.jenis === 'dipan') x.jenis = 'pintu'; });
  b = b.filter((x, i) => b.findIndex((y) => y.jenis === x.jenis) === i);
  const num = new RegExp(NA + ' (pasang|bayangan|gelas)', 'i').exec(teks); const n = num && ANGKA[num[1].toLowerCase()];
  b.forEach((x) => { if (x.jenis === 'sandal' && n > 2 && /pasang/i.test(num[2])) x.pasang = Math.min(7, n); if (x.jenis === 'gelas' && n && /gelas/i.test(num[2])) x.n = Math.min(7, n); });
  // rincian yang disebut kalimat: pintu terbuka, sandal hilang, cetakan sepatu, isi rekaman di layar ponsel
  b.forEach((x) => {
    if (x.jenis === 'pintu' && /pintu[^,.]{0,28}(?<!tidak |tak |belum )(?<![a-z])(terbuka|membuka|renggang)|(?<![a-z])(membuka|membukakan|celah) pintu/i.test(teks)) x.buka = true;
    if (x.jenis === 'sandal' && x.pasang == null && !/rak sandal/i.test(teks) && (/satu pasang|sepasang/i.test(teks) || /sandal(ku|nya| (hitam|merah|putih|biru|kecil|itu|milik|asing|basah|jepit))/i.test(teks))) x.pasang = 1; // satu pasang tertentu, bukan deretan
    if (x.jenis === 'sandal' && /sandal[^,.]{0,40}(hilang|tidak ada|lenyap)/i.test(teks)) x.kosong = true;
    if (x.jenis === 'jejak' && /sepatu|boot/i.test(teks)) x.sepatu = true;
    if (x.jenis === 'kunci' && ctx.kunciSatu) x.n = 1; // "kuncinya cuma satu": di seluruh cerita jangan gambar dua
    if (x.jenis === 'ponsel' && /(?<![a-z])(video(nya)?|rekaman(nya)?|kamera|cctv|layar)/i.test(teks) && !/notifikasi|panggilan|pesan|nomor|nama|layar[^,.]{0,22}menyala/i.test(teks)) x.isi = /(?<![a-z])(aku|\w+ku|sosok|orang|dia|seseorang)(?![a-z])/i.test(teks.replace(/(ponsel|pintu|hp|kamera)ku/gi, '')) ? 'sosok' : 'pintu';
  });
  if (n > 2 && /bayangan/i.test(num[2])) b = b.map((x) => (x.jenis === 'bayangan' ? { jenis: 'kelompok', n: Math.min(7, n), m: x.m, bayang: true } : x));
  return b;
}

function kenaliOrang(teks, ctx) {
  const a = [];
  // awal kalimat ditulis kapital: samakan, tapi biarkan nama sesudah "Pak/Bu" tetap kapital
  const t = teks.replace(/(?<![A-Za-z])(Ibu|Bapak|Pak|Bu|Perempuan|Nenek|Kakek|Anak|Penumpang|Seseorang|Ayah|Tetangga|Komandan|Penjaga|Mbak|Satpam|Pemilik|Kakak|Abang|Paman|Tante|Suami|Istri|Adik|Sepupu)/g, (s) => s.toLowerCase());
  ORANG.forEach(([bentuk, re]) => { re.lastIndex = 0; const m = re.exec(t); if (m) a.push({ jenis: 'penjaga', bentuk, m: m.index }); });
  const k = /(?<![a-z])(kami|mereka|warga|orang-orang|semua orang|melingkar)(?![a-z])/i.exec(t); const km = new RegExp(NA + ' orang|ber(tiga|empat|lima|enam|tujuh)(?![a-z])', 'i').exec(t);
  if (!/berdua/i.test(t) && (k || (km && !/satu orang/i.test(km[0])))) { const n = km ? ANGKA[(km[1] || km[2] || '').toLowerCase()] || 4 : 4; if (n > 2) a.push({ jenis: 'kelompok', n: Math.min(7, n), m: (k || km).index }); }
  if (/kami berdua/i.test(t)) a.push({ jenis: 'penjaga', bentuk: 'lelaki', aku: true, m: 0 }, { jenis: 'penjaga', bentuk: (ctx.dia || {}).bentuk || 'lelaki', m: 1 });
  if (a.length && a[0].bentuk) ctx.dia = a.slice().sort((x, y) => x.m - y.m).find((x) => x.bentuk) || ctx.dia;
  if (/(?<![a-z])dia(?![a-z])/i.test(t) && !a.length && ctx.dia) a.push({ jenis: 'penjaga', bentuk: ctx.dia.bentuk, m: t.search(/(?<![a-z])dia(?![a-z])/i) });
  const aku = /(?<![a-z])(aku|saya|napasku|jantungku|kakiku|badanku|kutahan)(?![a-z])/i.exec(t); if (aku) a.push({ jenis: 'penjaga', bentuk: 'lelaki', aku: true, m: aku.index });
  return a.sort((x, y) => x.m - y.m);
}

const SHOT = ['sedang', 'dekat', 'lebar', 'sedang'];
const sidik = (a) => a.map((b) => b.jenis + (b.bentuk || '')).sort().join('+');

/** Isi arahan (gambar), cahaya, jeda, dan sfx tiap kalimat. Mengubah array di tempat; aman dipanggil berulang. */
function sutradarai(kalimat) {
  const semua = kalimat.map((k) => k.teks).join(' '); const total = kalimat.length;
  const ctx = { adaPonsel: /(?<![a-z])(ponsel|hp)/i.test(semua), kunciSatu: /kunci[^,.]{0,24}(?<![a-z])(satu|sebuah)(?![a-z]| lagi)|(?<![a-z])(satu|sebuah) kunci/i.test(semua), teleponRumah: /telepon (dinding|rumah|kabel)|gagang telepon/i.test(semua), dia: null };
  const punya = (k) => k.arahan && k.arahan.cahaya; const tiapPunya = kalimat.every(punya); const adaFase = kalimat.some((k) => k.fase); let ai = null;
  const bagian0 = kalimat.map((k) => k.bagian);
  const klim = kalimat.map((k, i) => (k.fase === 'klimaks' ? i : -1)).filter((i) => i >= 0);
  const merahFase = new Set(klim.slice(-3)); if (!adaFase) { const p = Math.round(total * 0.74); [p - 1, p].forEach((i) => merahFase.add(i)); }
  const kolam = []; const riwayat = []; const hasil = [];
  kalimat.forEach((k, i) => {
    if (punya(k)) ai = k.arahan; const teks = k.teks; const sebelum = riwayat[riwayat.length - 1] || { sig: '', shot: '' };
    const benda = kenaliBenda(teks, ctx), orang = kenaliOrang(teks, ctx); const pose = (POSE.find(([, re]) => re.test(teks)) || [])[0];
    let daftar;
    if (benda.length >= 2 && !(orang.length && pose)) daftar = benda.slice(0, 2);
    else if (benda.length && orang.length) daftar = orang[0].m <= benda[0].m ? [orang[0], benda[0]] : [benda[0], orang[0]];
    else if (benda.length) daftar = benda.slice(0, 2);
    else if (orang.length >= 2) daftar = orang.slice(0, 2);
    else if (orang.length) {
      daftar = [orang[0]]; // satu orang: lawan bicara (bila ada ucapan) atau benda terakhir yang sedang dibicarakan
      if (UCAP.test(teks) && !orang[0].aku) daftar.push({ jenis: 'penjaga', bentuk: 'lelaki', aku: true }); else { const lama = kolam.find((x) => !sebelum.sig.includes(x.jenis)); if (lama && i % 2) daftar.push({ ...lama }); }
    } else {
      const lama = kolam.filter((x) => !sebelum.sig.includes(x.jenis)); daftar = [lama[0] ? { ...lama[0] } : kolam[0] ? { ...kolam[0] } : { jenis: 'penjaga', bentuk: 'lelaki', aku: true }];
    }
    benda.filter((x) => x.jenis !== 'jam').reverse().forEach((x) => { const at = kolam.findIndex((y) => y.jenis === x.jenis); if (at >= 0) kolam.splice(at, 1); kolam.unshift({ ...x }); }); // yang terakhir disebut paling depan
    let sig = sidik(daftar);
    if (sig === sebelum.sig && daftar.length === 1 && daftar[0].jenis !== 'penjaga' && orang.length === 0 && i % 2) { daftar = [{ jenis: 'penjaga', bentuk: 'lelaki', aku: true }, daftar[0]]; sig = sidik(daftar); }
    const berdua = daftar.length > 1; let shot = berdua ? 'sedang' : SHOT[i % 4]; if (!berdua && sig === sebelum.sig) shot = sebelum.shot === 'dekat' ? 'lebar' : 'dekat';
    const balik = berdua && (sig === sebelum.sig ? !sebelum.balik : false); const pos = berdua ? (balik ? [0.7, 0.3] : [0.3, 0.7]) : [0.5];
    const gambar = daftar.map((b, q) => {
      const o = { jenis: b.jenis, x: pos[q], y: 0.5 };
      if (b.jenis === 'penjaga') { o.bentuk = b.bentuk || 'lelaki'; o.pose = q === 0 || !berdua || daftar[0].jenis !== 'penjaga' ? (pose || ['berdiri', 'menoleh', 'beku'][i % 3]) : 'berdiri'; o.skala = berdua ? 0.98 : shot === 'dekat' ? 1.6 : 1.3; if (o.x > 0.5) o.balik = true; }
      else o.skala = berdua ? 0.9 : shot === 'dekat' ? 1.45 : shot === 'lebar' ? 1.2 : 1.32;
      ['jam', 'pasang', 'n', 'bayang', 'buka', 'kosong', 'sepatu', 'isi'].forEach((f) => { if (b[f] != null) o[f] = b[f]; });
      return o;
    });
    // cahaya: arahan tiap kalimat (naskah manual) > fase cerita > usulan AI per bagian > letak kalimat
    let cahaya;
    if (tiapPunya) cahaya = k.arahan.cahaya; else if (adaFase) cahaya = merahFase.has(i) || i === total - 1 ? 'merah' : ['hook', 'setup'].includes(k.fase) ? 'hangat' : 'dingin';
    else if (ai) { const sisa = kalimat.filter((x, y) => y > i && bagian0[y] === bagian0[i]).length; cahaya = ai.cahaya === 'merah' && sisa > 1 ? 'dingin' : ai.cahaya; } else cahaya = merahFase.has(i) || i === total - 1 ? 'merah' : i < total * 0.2 ? 'hangat' : 'dingin';
    hasil.push({ cahaya, shot, sorot: berdua ? 'menyapu' : i % 3 === 2 ? 'mendekat' : 'tahan', kedip: cahaya === 'merah' && (/tiba-tiba|mendadak|sendiri/i.test(teks) || (riwayat.length && hasil[i - 1] && hasil[i - 1].cahaya !== 'merah')), benda: gambar, ...(ai && ai.bunyiLatar ? { bunyiLatar: ai.bunyiLatar } : {}) });
    riwayat.push({ sig, shot, balik });
    if (!(k.sfx || []).length && SFX && !TIDAK_BUNYI.test(teks)) { const s = SFX.find(([re]) => re.test(teks)); if (s) k.sfx = [s[1]]; }
  });
  for (let i = Math.max(1, total - 3); i < total; i++) if (/(?<![a-z])di (depan|belakang|sebelah|samping)ku(?![a-z])/i.test(kalimat[i].teks) && !tiapPunya) { hasil[i].cahaya = 'merah'; hasil[i].kedip = hasil[i - 1].cahaya !== 'merah'; } // dia sudah sampai: cahaya merah
  kalimat.forEach((k, i) => { k.arahan = hasil[i]; k.bagian = i; });
  // jeda dramatis bila penulis tidak menentukan: sebelum tiap fase baru, dan paling panjang sebelum puncak merah
  if (adaFase && !kalimat.some((k) => k.jeda)) { kalimat.forEach((k, i) => { if (i && k.fase !== kalimat[i - 1].fase && ['eskalasi', 'klimaks', 'twist'].includes(k.fase)) k.jeda = 'panjang'; }); const p = klim.length > 3 ? klim[klim.length - 3] : klim[0]; if (p) kalimat[p].jeda = 'sangat_panjang'; }
  // naskah jadi tanpa fase: tetap butuh hening dan satu hentakan sebelum puncak (dulu hilang, videonya terasa datar)
  if (!adaFase && !kalimat.some((k) => k.jeda)) { const b = require('./suara-senter').babak(kalimat), kl = b.indexOf('klimaks'), tw = b.indexOf('twist'); if (kl > 0) kalimat[kl].jeda = 'panjang'; if (tw > 0) kalimat[Math.max(tw, total - 2)].jeda = 'sangat_panjang'; }
  if (total > 6 && !kalimat[total - 1].jeda) kalimat[total - 1].jeda = 'sangat_panjang'; // hening sebelum kalimat terakhir
  return kalimat;
}

/** Tulisan pembuka di layar (maks 9 kata): usulan penulis, kalimat larangan, kalimat pertama yang pendek, atau judul. */
function hookLayar(naskah) {
  const rapi = (s) => String(s || '').replace(/[.!?…]+$/, '').replace(/["“”]/g, '').trim(); const n = (s) => rapi(s).split(/\s+/).filter(Boolean).length; const ks = (naskah.kalimat || []).map((k) => rapi(k.teks));
  if (naskah.hookLayar && n(naskah.hookLayar) >= 3 && n(naskah.hookLayar) <= 10) return rapi(naskah.hookLayar);
  if (ks[0] && n(ks[0]) <= 11 && !PERKENALAN.test(ks[0])) return ks[0];
  for (const k of ks.slice(0, 5)) { const m = /(?<![a-z])(jangan .+)$/i.exec(k); if (m && n(m[1]) >= 3 && n(m[1]) <= 10) return m[1]; }
  return rapi(naskah.judulSampul || naskah.judul);
}
const PERKENALAN = /^(aku (baru|sudah|bekerja|kerja|tinggal|punya|adalah)|namaku|perkenalkan|ini cerita|cerita ini|waktu itu|suatu (hari|malam))(?![a-z])/i;

/** Nama benda yang punya gambar (kata pemicu pertamanya), untuk disarankan ke penulis. Bertambah sendiri saat perpustakaan bertambah. */
const KATA_TERGAMBAR = ['pintu', 'sandal', 'jam dinding', 'ponsel', 'telepon', 'motor', 'mobil', 'helm', 'jaket', 'pagar', 'tangga', 'lift', 'lorong', 'jendela', 'cermin', 'kursi', 'meja', 'ranjang', 'lampu', 'foto', 'surat', 'gelas', 'mangkuk', 'boneka', 'uang', 'sumur', 'pohon', 'sapu', 'tali', 'kendi', 'jejak kaki', ...Object.values(require('../mesin/senter-benda').BENDA_TAMBAHAN).map((d) => d.kata.split('|')[0])];

module.exports = { KATA_TERGAMBAR, sutradarai, hookLayar, kenaliBenda, kenaliOrang, PERKENALAN };
