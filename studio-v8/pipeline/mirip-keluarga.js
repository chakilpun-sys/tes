'use strict';
/**
 * Naskah baru tidak boleh menjiplak episode Keluarga Karin yang sudah ada: yang ditiru cara membangunnya, bukan topik, benda, atau kalimatnya.
 *   pustaka()                 -> episode pembanding dari gudang privat (contoh/film-*.json yang terbaca)
 *   miripKalimat(teks, P)     -> { id, teks, sebab } kalimat lama yang terlalu dekat, atau null
 *   periksaMirip(kal, info)   -> [{ no, m, jenis: 'mirip' }]    no -1 = ceritanya sendiri yang terlalu dekat; info = { idSendiri, pustaka }
 * Ucapan ciri khas serial ("Aku mau bilang. Tapi aku cuma ...") bukan jiplakan; jumlahnya dibatasi di gaya-keluarga.js.
 */
const A = require('./alur-keluarga'), kecil = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 -]+/g, ' ').replace(/\s+/g, ' ').trim(), kt = (s) => kecil(s).split(' ').filter(Boolean);
const DAFTAR = 'telinga kakek kipas ibu-diam pahlawan kue-karin sandal kue belanja-garam denda-bentar diet-berdua kebun-permen kok-sepi remot-kulkas'.split(' ');
const CIRI = /\baku (cuma|hanya) \w+|aku mau bilang\b/, SERI = /^(aku mau bilang|tapi aku cuma)/;
const BATAS = { runtun: 5, serupa: 0.6, isi: 3, cerita: 0.3, benda: 9, kalimat: 3 };
let simpan = null;
function pustaka() { if (simpan) return simpan; const isi = require('./isi'), out = []; for (const id of DAFTAR) { let n = null; try { n = isi.baca(`contoh/film-${id}.json`, null); } catch { n = null; } if (n && Array.isArray(n.kalimat)) out.push(siap(id, n)); } return (simpan = out); }
const siap = (id, n) => ({ id, judul: n.judul || '', kalimat: n.kalimat.map((k) => ({ teks: k.teks, k: kt(k.teks), a: new Set(A.isi(k.teks)) })), semua: new Set(A.isi(n.kalimat.map((k) => k.teks).join(' '))) });
/** deretan kata yang sama persis paling panjang */
function runtun(a, b) { let m = 0; for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) { let p = 0; while (a[i + p] && a[i + p] === b[j + p]) p++; if (p > m) m = p; } return m; }
function miripKalimat(teks, P) {
  if (CIRI.test(kecil(teks))) return null; const k = kt(teks), a = new Set(A.isi(teks)); if (k.length < 4) return null;
  for (const e of P) for (const x of e.kalimat) { if (SERI.test(x.k.join(' '))) continue; const r = runtun(k, x.k); if (r >= BATAS.runtun) return { id: e.id, teks: x.teks, sebab: `${r} kata berurutan sama` }; const s = [...a].filter((w) => x.a.has(w)).length; if (s >= BATAS.isi && s / (a.size + x.a.size - s) >= BATAS.serupa) return { id: e.id, teks: x.teks, sebab: 'isinya hampir sama' }; }
  return null;
}
function periksaMirip(kal, info = {}) {
  const P = (info.pustaka || pustaka()).filter((e) => e.id !== info.idSendiri), M = []; if (!P.length) return M; const kena = [];
  kal.forEach((k, i) => { const h = miripKalimat(k.teks, P); if (h) { kena.push(h.id); M.push({ no: i, m: `kalimatnya terlalu dekat dengan episode lama ("${h.teks}", ${h.sebab}): tulis kalimat sendiri`, jenis: 'mirip' }); } });
  const S = new Set(A.isi(kal.map((k) => k.teks).join(' '))); for (const e of P) { const s = [...S].filter((w) => e.semua.has(w)), v = s.length / Math.min(S.size, e.semua.size || 1); if ((v >= BATAS.cerita && s.length >= BATAS.benda) || kena.filter((x) => x === e.id).length >= BATAS.kalimat) M.push({ no: -1, m: `ceritanya terlalu dekat dengan episode "${e.judul}" (sama-sama: ${s.slice(0, 8).join(', ')}): ganti kejadian, benda, dan leluconnya`, jenis: 'mirip' }); }
  return M;
}
module.exports = { periksaMirip, miripKalimat, pustaka, siap, runtun, BATAS, DAFTAR };
