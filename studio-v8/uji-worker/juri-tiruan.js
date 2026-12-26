'use strict';
// Juri tiruan untuk penguji Satir cerita: membaca lembar dari perintahnya, lalu menjawab seperti juri yang teliti, murah hati, atau mengarang sebab-akibat. Tanpa jaringan.
const A = require('../pipeline/alur-satir'), JR = require('../pipeline/juri-satir');
/** cerita-cerita di perintah juri: [{ huruf, kalimat: [teks] }] */
const baca = (p) => [...p.matchAll(/CERITA ([A-E])\n((?:\d+\. .*\n)+)/g)].map((m) => ({ huruf: m[1], kalimat: m[2].trim().split('\n').map((x) => x.replace(/^\d+\. /, '')) }));
const acakan = (benih) => { let n = benih * 7919 + 17; return () => ((n = (n * 1103515245 + 12345) % 2147483648) / 2147483648); };
/**
 * cara: 'teliti' (kalimat yang tidak nyambung ketahuan), 'murah' (semua bagus), 'mengarang' (sebab selalu kalimat sebelumnya, nilainya sedikit berbeda).
 * mutu(kalimat[]) -> 'baik' | 'datar' | { lepas:[no], nilai } untuk cerita yang bukan sisipan; goyah = besar acakan nilainya.
 */
function jawab(p, { cara = 'teliti', mutu = () => 'baik', goyah = 0, benih = 1, puncak = () => 0 } = {}) {
  const r = acakan(benih), g = () => (r() - 0.5) * 2 * goyah, o = {};
  for (const c of baca(p)) {
    const n = c.kalimat.length, sisip = c.kalimat.map((k, i) => (A.LEWAT.includes(k) ? i + 1 : 0)).filter(Boolean), m = mutu(c.kalimat), datar = sisip.length > 0 || m === 'datar', x = typeof m === 'object' ? m : {}, pk = puncak(c.kalimat) || n - 1, bulat = (v) => Math.max(1, Math.min(10, Math.round(v)));
    const lepas = cara === 'teliti' ? new Set(x.lepas || (sisip.length ? sisip : datar ? [3, 4, 5, 6].slice(0, 3 + Math.round(r())) : r() < goyah * 0.4 ? [3] : [])) : new Set(), dasar = cara === 'murah' ? 9 : x.nilai || (datar ? (cara === 'teliti' ? 4 : 7) : 8);
    o[c.huruf] = { sebab: Array.from({ length: n - 2 }, (_, i) => (lepas.has(i + 2) ? 0 : i + 1)), repot: Array.from({ length: n - 1 }, (_, i) => (datar && cara === 'teliti' ? (i === n - 2 ? 2 : 0) : Math.min(5, Math.round((i / Math.max(1, pk - 1)) * 5)))), puncak: pk, tertebak: x.tertebak || pk, kembali: datar && cara === 'teliti' ? '' : 'benda awal', nilai: Object.fromEntries(Object.keys(JR.ASPEK).map((a) => [a, bulat(((x.aspek || {})[a] || dasar) + g())])), lemah: [2, 4].map((no) => ({ no, kutip: c.kalimat[no - 1].split(' ').slice(0, 3).join(' '), kenapa: 'belum terasa akibatnya', usul: 'Jadi makin repot.' })) };
  }
  return o;
}
module.exports = { baca, jawab };
