'use strict';
/**
 * Mata kedua cerita keluarga: sesudah gambarnya lolos mesin 3D, semua potongan digambar kecil-kecil di satu dua lembar bernomor, lalu AI yang bisa melihat menyebut
 * apa yang KELIHATAN di tiap nomor. AI tidak diberi tahu kalimatnya, jadi dia tidak bisa mengarang supaya cocok. Kode yang mencocokkan jawabannya dengan kalimatnya.
 *   lihat({ naskah, kal, gambar, info, minta, lembar, log, hanya }) -> { beda: [{ no, m }], dilihat, jawab }
 * minta(prompt, [{ data, jenis }]) = satu panggilan AI yang mengembalikan JSON; lembar = pengganti pembuat gambar untuk uji. hanya = nomor kalimat yang dilihat ulang.
 * Biaya: satu panggilan, dua gambar 1080x1920 (±3.100 token gambar + ±1.900 token perintah + ±2.500 token jawaban untuk 40 potongan).
 */
const B = require('./bidikan-keluarga'), J = require('./kejadian-keluarga'), P = require('./periksa-keluarga');
const kecil = (s) => String(s || '').toLowerCase(), rapi = (s, n = 200) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n), KOL = 5, BAR = 5, LEBAR = 216, TINGGI = 384, BATAS_BEDA = 3;
const CIRI = { bapak: 'pria berkumis, kepala agak botak, kaus kuning (kadang sarung)', ibu: 'wanita daster hijau bunga-bunga', karin: 'anak perempuan rambut kuncir dua, baju pink', adik: 'anak laki-laki kecil, kaus garis merah putih, kadang berjubah merah', nenek: 'wanita rambut putih, kacamata, baju batik cokelat', kakek: 'pria berpeci hitam, kumis putih, kemeja putih, sarung', burt: 'wanita kerudung kuning, baju ungu', buguru: 'wanita kerudung putih, baju hijau tua', warung: 'wanita rambut keriting, celemek putih', kurir: 'pria berhelm dan seragam oranye', teman: 'anak laki-laki berkacamata bulat, kaus biru', kucing: 'kucing oren', ayam: 'ayam' };
/** perbuatan yang gambarnya memang mirip: jawaban yang satu dianggap mengenali yang lain */
const MIRIP = [['ambil', 'taruh', 'beri', 'umpetin'], ['cari', 'intip', 'geledah', 'bongkar', 'jongkok'], ['lari', 'jalan', 'kejar'], ['duduk', 'tikar', 'nonton', 'jatuh'], ['makan', 'minum'], ['tidur', 'duduk'], ['teriak', 'tunjuk', 'pidato', 'suruh', 'hentak'], ['baca', 'tulis'], ['telepon', 'hp'], ['tanam', 'siram', 'taruh'], ['naik', 'ataslemari', 'ambil'], ['hujan', 'petir', 'gerimis'], ['mendung', 'petir', 'hujan'], ['masak', 'gosong', 'tabur'], ['sapu', 'pel'], ['nangis', 'teriak'], ['joget', 'lompat'], ['bisik', 'beri'], ['nyanyi', 'joget', 'ketawa', 'teriak', 'sorak', 'pidato'], ['ketawa', 'sorak', 'nyanyi'], ['sorak', 'joget', 'lompat', 'ketawa', 'tepuk'], ['joget', 'nyanyi', 'sorak'], ['lompat', 'joget', 'sorak'], ['ngaku', 'maaf', 'pidato', 'lambai', 'tunjuk'], ['maaf', 'ngaku', 'salim'], ['pamer', 'pidato', 'beri', 'tunjuk'], ['tolak', 'geleng'], ['peluk', 'umpetin'], ['ketuk', 'lambai', 'tepuk_tv'], ['buka_aku', 'buka_kulkas', 'ambil', 'taruh'], ['buka_kulkas', 'buka_aku', 'cari', 'intip'], ['pencet', 'tunjuk', 'nonton'], ['matilampu', 'tidur']];
const serupa = (id) => new Set([id, ...MIRIP.filter((L) => L[0] === id || (L.includes(id) && L[0] === id)).flat(), ...MIRIP.filter((L) => L.includes(id)).map((L) => L[0])]);

/** detik ke berapa potongan s digambar: 62%, tetapi yang melompat diambil waktu kakinya di atas */
function saat(s) { const u = (s.selesai - s.mulai) * 0.62, L = (s.lakon || []).find((x) => x.gerak === 'lompat'), sl = (L && L.sela) || 0.62; return s.mulai + (L ? Math.max(0, Math.floor(u / sl)) * sl + sl / 2 : u); }
/** daftar potongan yang digambar: [{ nomor, no (kalimat), j, q }] */
function potongan(gambar, hanya) { const L = []; gambar.forEach((G, i) => G.forEach((q, j) => { if (!hanya || hanya.includes(i)) L.push({ nomor: L.length + 1, no: i, j, q }); })); return L; }

/** lembar gambar kecil bernomor dari mesin film -> [{ data (base64 JPEG), jenis }] */
async function buatLembar(naskah, L) {
  const F = require('../mesin3d/film/susun'), { buka } = require('../mesin3d/render3d'), w = F.waktuKira(naskah.kalimat), st = F.susun(naskah, w, { id: 'mata', diam: true }); st.amplop = w.amplop; st.amplopFps = 30;
  const n = {}, urut = st.syuting.map((s) => { n[s._k] = (n[s._k] ?? -1) + 1; return `${s._k}|${n[s._k]}`; }), D = L.map((x) => { const i = urut.indexOf(`${x.no}|${x.j}`), s = st.syuting[i]; return s ? { nomor: x.nomor, t: saat(s) } : null; }).filter(Boolean), k = await buka(), out = [];
  try { const p = await k.halaman(st, { skala: LEBAR / 1080 }); for (let a = 0; a < D.length; a += KOL * BAR) { const u = await p.evaluate((D, W, H, kol, bar) => { const c = document.createElement('canvas'); c.width = W * kol; c.height = H * bar; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); D.forEach((d, i) => { const X = (i % kol) * W, Y = Math.floor(i / kol) * H; x.drawImage(window.M3.gambar(d.t, { tanpaTeks: 1 }), X, Y, W, H); x.fillStyle = '#000'; x.fillRect(X, Y, 46, 34); x.fillStyle = '#fff'; x.font = 'bold 26px sans-serif'; x.fillText(String(d.nomor), X + 7, Y + 26); x.strokeStyle = '#000'; x.lineWidth = 3; x.strokeRect(X, Y, W, H); }); return c.toDataURL('image/jpeg', 0.85); }, D.slice(a, a + KOL * BAR), LEBAR, TINGGI, KOL, Math.ceil(Math.min(KOL * BAR, D.length - a) / KOL)); out.push({ data: u.slice(u.indexOf(',') + 1), jenis: 'image/jpeg' }); } await p.close(); } finally { await k.tutup(); } return out;
}

/** perintah untuk AI yang melihat. Kalimatnya sengaja tidak ikut: hanya siapa saja yang mungkin ada dan kosakata jawabannya */
function mintaMata(L, info, kal) {
  const orang = [...new Set(L.flatMap((x) => P.peran(x.q).map((o) => o.siapa)).concat(kal.flatMap((k) => P.disebut(k.teks)), ['bapak', 'ibu', 'karin', 'adik']))].filter((s) => CIRI[s]);
  return `Kamu melihat ${L.length} gambar kecil bernomor dari satu film animasi. Tiap gambar diambil dari potongan yang berbeda. Sebutkan HANYA yang benar-benar kelihatan. Jangan menebak jalan ceritanya, jangan mengisi yang tidak terlihat.

ORANG yang mungkin ada: ${orang.map((s) => `${s} (${CIRI[s]})`).join('; ')}; aku (${P.NAMA_BENDA[info.pencerita] || 'benda'} yang punya mata dan mulut).
KEADAAN: ${Object.entries(J.KEADAAN).filter(([id]) => id !== 'agustusan').map(([id, K]) => `${id} (${K.guna})`).join('; ')}.
PERBUATAN: ${J.PERBUATAN.map((p) => `${p.id} (${p.guna})`).join('; ')}; diam (hanya berdiri, tidak berbuat apa-apa); bicara.
BENDA: tulis nama barang yang jelas terlihat dipegang, disorot, atau menonjol (paling banyak tiga); perabot besar tidak usah kecuali menjadi pusat gambar.

Untuk tiap nomor isi: orang, perbuatan (id dari daftar, boleh kosong), keadaan (id, boleh kosong), benda, dan "kejadian" = satu kalimat pendek apa yang sedang terjadi menurut gambarnya. Kalau tidak ada orang dan tidak ada kejadian, tulis kejadian "ruangan kosong". Kalau ada yang ganjil (tangan menembus badan, barang melayang, wajah tertutup), tulis di "ganjil".
Jawab JSON: {"gambar":[{"no":1,"orang":[],"perbuatan":[],"keadaan":[],"benda":[],"kejadian":"","ganjil":""}]}`;
}

const larik = (x) => [].concat(x || []).flatMap((s) => String(s).split(/[,;]/)).map((s) => kecil(s).trim()).filter(Boolean);
/** jawaban AI -> kalimat yang gambarnya tidak terbaca seperti ceritanya */
function cocokkan(j, L, kal, info) {
  const A = [].concat((j && (j.gambar || j.jawaban)) || (Array.isArray(j) ? j : [])).filter((x) => x && Number(x.no) >= 1), per = new Map(A.map((x) => [Number(x.no), x])), beda = [], ganjil = [], isi = new Map();
  if (per.size < L.length * 0.7) return null; L.forEach((x) => { const a = per.get(x.nomor); if (!a) return; const g = isi.get(x.no) || { orang: new Set(), id: new Set(), benda: '', kejadian: [], n: 0 }; larik(a.orang).forEach((o) => g.orang.add(o.replace(/^pencerita$/, 'aku'))); larik(a.perbuatan).concat(larik(a.keadaan)).forEach((o) => g.id.add(o.split(' ')[0])); g.benda += ' ' + larik(a.benda).join(' '); if (rapi(a.kejadian)) g.kejadian.push(rapi(a.kejadian, 140)); g.n++; isi.set(x.no, g); if (rapi(a.ganjil) && !/^(tidak ada|nggak ada|-|kosong)/i.test(rapi(a.ganjil))) ganjil.push({ no: x.no, m: rapi(a.ganjil, 120) }); });
  const kena = (g, id) => [...serupa(id)].some((x) => g.id.has(x)) || ((J.PER[id] || J.KEADAAN[id] || {}).kata || /$^/).test(kecil(g.kejadian.join(' . ')));
  for (const [i, g] of isi) {
    const k = kal[i], t = kecil(k.teks), kurang = [], teks = kecil(g.benda + ' ' + g.kejadian.join(' ')); if (!k) continue;
    if (k.siapa) { if (!g.orang.has(k.siapa) && g.orang.size === 0) kurang.push(k.siapa); }
    else {
      const E = J.sebut(k).filter((x) => !x.lunak), barang = E.some((x) => x.id === 'beri' && /^di/.test(x.kata)) && P.KATA_BENDA.some(([r]) => r.test(t) && r.test(teks)), adaE = E.filter((x) => kena(g, x.id) || (barang && x.id === 'beri') /* "dikasih minyak": minyaknya sudah di tangan */), S = P.TIDAK_ADA.test(k.teks) ? [] : P.disebut(k.teks), O = P.TIDAK_ADA.test(k.teks) ? [] : P.KATA_BENDA.filter(([r, c]) => r.test(t) && !(c.t && c.p) && !c.orang), adaO = O.filter(([r, c]) => r.test(teks) || (c.b || []).some((b) => teks.includes(b.split('_')[0]) || teks.includes(B.namaBarang ? kecil(B.namaBarang(b)) : b)) || (c.g || []).some((x) => g.id.has(x)) || (c.s || []).some((x) => L.some((y) => y.no === i && y.q.bidikan === x)));
      if (E.length && !adaE.length) kurang.push(E.map((x) => `${x.siapa ? x.siapa + ' ' : ''}"${x.kata}"`).join(' dan ')); if (S.length && !S.some((s) => g.orang.has(s))) kurang.push(S.join(' dan ')); if (O.length && !adaO.length && !adaE.length) kurang.push(O.map(([r]) => r.exec(t)[0]).join(' dan '));
    }
    if (!g.orang.size && !g.benda.trim() && ![...g.id].some((x) => J.KEADAAN[x])) kurang.push('siapa pun (terlihat ruangan kosong)');
    if (kurang.length) beda.push({ no: i, m: `penonton yang melihat gambarnya tanpa suara menyebut: "${g.kejadian.join('; ') || 'tidak jelas'}". Yang tidak terlihat: ${[...new Set(kurang)].join(', ')}`, jenis: 'mata' });
  } return { beda, ganjil, dilihat: per.size };
}

/** berkas(nama, isi) = tempat menyimpan lembar gambar dan jawabannya untuk dilihat orang (uji-naskah.js) */
async function lihat({ naskah, kal, gambar, info, minta, lembar, berkas = () => {}, log = () => {}, hanya }) {
  const L = potongan(gambar, hanya); if (!L.length) return { beda: [], dilihat: 0 }; let G; try { G = await (lembar || buatLembar)(naskah, L); } catch (e) { throw Object.assign(new Error('lembar gambar gagal dibuat: ' + e.message), { lembar: true }); }
  const tanda = hanya ? '-ulang' : ''; G.forEach((g, i) => berkas(`lembar${tanda}-${i + 1}.jpg`, Buffer.from(g.data, 'base64')));
  const prompt = mintaMata(L, info, kal); for (let c = 0; c < 2; c++) { const j = await minta(prompt, G); berkas(`mata${tanda}.json`, JSON.stringify({ potongan: L.map((x) => ({ nomor: x.nomor, kalimat: x.no + 1, bidikan: x.q.bidikan })), jawaban: j }, null, 1)); const h = cocokkan(j, L, kal, info); if (h) { log(`mata kedua melihat ${h.dilihat} potongan, ${h.beda.length} kalimat tidak terbaca${h.ganjil.length ? `; ganjil: ${h.ganjil.map((x) => `kalimat ${x.no + 1} ${x.m}`).join(' | ').slice(0, 300)}` : ''}`); return h; } } throw Object.assign(new Error('jawaban mata kedua rusak dua kali'), { lembar: true });
}
module.exports = { lihat, buatLembar, saat, potongan, mintaMata, cocokkan, BATAS_BEDA, CIRI };
