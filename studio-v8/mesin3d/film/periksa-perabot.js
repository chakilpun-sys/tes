'use strict';
/**
 * Studio v8 — mesin3d/film/periksa-perabot.js (node): pintu ke tembus-perabot.js untuk penulis otomatis dan jalur produksi.
 *   periksaPerabot(naskah | story, { potongan:[3,7], langkah:0.1, k }) -> { gagal:[...], peringatan:[...], saran:[...], ukur }
 *   terapkan(naskah, saran)  -> salinan naskah yang sudah dibetulkan menurut saran (naskah asli tidak diubah)
 *   betulkan(naskah, { putaran:3 }) -> { naskah, hasil, putaran } : periksa, terapkan, periksa lagi sampai bersih atau tidak membaik
 * naskah = { kalimat:[{ teks, syuting }] } (waktu suara diperkirakan) atau story hasil susun() (waktu sungguhan). `k` = hasil buka() yang sudah ada, supaya Chrome tidak dibuka dua kali.
 */
const { susun, waktuKira } = require('./susun');
const jadiStory = (n) => { if (n.syuting && n.mesin === 'film') return n; const w = waktuKira(n.kalimat), s = susun(n, w, { id: 'periksa', diam: true }); s.amplop = w.amplop; s.amplopFps = 30; return s; };
/** dipakai juga oleh render3d.js, di halaman yang sudah terbuka */
const periksaHalaman = (p, opsi = {}) => p.evaluate(async (o) => { const m = await import('/m/film/tembus-perabot.js'); return m.periksa(window.M3, o); }, { langkah: opsi.langkah, potongan: opsi.potongan });
async function denganHalaman(naskah, opsi, f) { const { buka } = require('../render3d'), k = opsi.k || (await buka()); try { const p = await k.halaman(jadiStory(naskah), { skala: opsi.skala || 0.1 }); try { return await f(p); } finally { await p.close(); } } finally { if (!opsi.k) await k.tutup(); } }
const periksaPerabot = (naskah, opsi = {}) => denganHalaman(naskah, opsi, async (p) => { const r = await periksaHalaman(p, opsi); if (p.galat.length) throw new Error('Galat 3D: ' + p.galat[0]); return r; });

/** terapkan saran ke salinan naskah. Dua saran untuk tokoh yang sama: yang pertama (paling pas) yang dipakai */
function terapkan(naskah, saran) {
  const n = JSON.parse(JSON.stringify(naskah)), sudah = new Set(); let jml = 0; for (const s of saran) { const k = `${s.potongan}|${s.tujuan || s.untuk}`; if (sudah.has(k)) continue; const a = n.syuting ? n.syuting[s.potongan - 1] : ((n.kalimat[s.kalimat - 1] || {}).syuting || [])[s.syuting - 1]; if (!a) continue; const no = parseInt(String(s.tujuan || '').replace(/\D/g, ''), 10), ke = s.untuk === 'kam' ? a.kam : String(s.tujuan).startsWith('letak') ? (a.letak || [])[no] : (a.lakon || [])[no]; if (!ke) continue; Object.assign(ke, s.ubah); sudah.add(k); jml++; }
  return { naskah: n, jml };
}
async function betulkan(naskah, opsi = {}) {
  const { buka } = require('../render3d'), k = opsi.k || (await buka()); try { let n = naskah, r = await periksaPerabot(n, { ...opsi, k }), i = 0; const awal = r; for (; i < (opsi.putaran || 3) && r.gagal.length; i++) { const pot = new Set(r.gagal.map((x) => x.potongan)), t = terapkan(n, r.saran.filter((x) => pot.has(x.potongan))); if (!t.jml) break; const r2 = await periksaPerabot(t.naskah, { ...opsi, k }); if (r2.gagal.length > r.gagal.length) break; const sama = r2.gagal.length === r.gagal.length; n = t.naskah; r = r2; if (sama && i) break; } return { naskah: n, hasil: r, awal, putaran: i }; } finally { if (!opsi.k) await k.tutup(); }
}
module.exports = { periksaPerabot, periksaHalaman, terapkan, betulkan, jadiStory, denganHalaman };
