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
/** penjaga sebelum render penuh: mencetak semua temuan, berhenti hanya untuk yang parah (`henti`). PERABOT_BOLEH=1 melewati semuanya kecuali aturan kamera tokoh anak */
async function jagaPerabot(p) {
  const r = await periksaHalaman(p), ber = r.gagal.filter((x) => x.henti && (x.jenis === 'aturan-anak' || !process.env.PERABOT_BOLEH)), baris = (x) => `potongan ${x.potongan} (kalimat ${x.kalimat}) detik ${x.detik}: ${x.pesan}`; console.log(r.gagal.length ? `[perabot] ${r.gagal.length} gagal (${ber.length} menghentikan render), ${r.peringatan.length} peringatan, ${r.ukur.detik} dtk:\n  ${r.gagal.map((x) => (x.henti ? 'BERHENTI ' : '') + baris(x)).join('\n  ')}` : `[perabot] bersih: tidak ada yang menembus perabot, melayang, atau tidak kelihatan (${r.peringatan.length} peringatan, ${r.ukur.detik} dtk)`);
  if (ber.length) { const s = r.saran.find((x) => x.potongan === ber[0].potongan); throw new Error(`Gambar tidak layak, render dihentikan sebelum mulai (${ber.length} masalah). ${baris(ber[0])}.${s ? ' Saran: ' + s.pesan + '.' : ''} Lihat semuanya: node alat/periksa-perabot.js naskah.json --gambar folder`); } return r;
}
async function denganHalaman(naskah, opsi, f) { const { buka } = require('../render3d'), k = opsi.k || (await buka()); try { const p = await k.halaman(jadiStory(naskah), { skala: opsi.skala || 0.1 }); try { return await f(p); } finally { await p.close(); } } finally { if (!opsi.k) await k.tutup(); } }
const periksaPerabot = (naskah, opsi = {}) => denganHalaman(naskah, opsi, async (p) => { const r = await periksaHalaman(p, opsi); if (p.galat.length) throw new Error('Galat 3D: ' + p.galat[0]); return r; });

/** terapkan saran ke salinan naskah. Dua saran untuk tokoh yang sama: yang pertama (paling pas) yang dipakai */
function terapkan(naskah, saran) {
  const n = JSON.parse(JSON.stringify(naskah)), sudah = new Set(), buang = []; let jml = 0; for (const s of saran) { const k = `${s.potongan}|${s.tujuan || s.untuk}`; if (sudah.has(k)) continue; const a = n.syuting ? n.syuting[s.potongan - 1] : ((n.kalimat[s.kalimat - 1] || {}).syuting || [])[s.syuting - 1]; if (!a) continue; const no = parseInt(String(s.tujuan || '').replace(/\D/g, ''), 10), ke = s.untuk === 'kam' ? a.kam : String(s.tujuan).startsWith('letak') ? (a.letak || [])[no] : (a.lakon || [])[no]; if (!ke) continue; if (s.hapus) buang.push([a.lakon, ke]); else Object.assign(ke, s.ubah); sudah.add(k); jml++; }
  buang.forEach(([L, x]) => L.splice(L.indexOf(x), 1)); return { naskah: n, jml };
}
async function betulkan(naskah, opsi = {}) {
  const { buka } = require('../render3d'), k = opsi.k || (await buka()); try { const berat = (r) => r.gagal.reduce((s, x) => s + 20 + (x.lebih || x.cm || 0), 0); let n = naskah, r = await periksaPerabot(n, { ...opsi, k }), i = 0; const awal = r; while (i < (opsi.putaran || 3) && r.gagal.length) { const pot = new Set(r.gagal.map((x) => x.potongan)), t = terapkan(n, r.saran.filter((x) => pot.has(x.potongan))); if (!t.jml) break; const r2 = await periksaPerabot(t.naskah, { ...opsi, k }); if (berat(r2) >= berat(r)) break; n = t.naskah; r = r2; i++; } return { naskah: n, hasil: r, awal, putaran: i }; } finally { if (!opsi.k) await k.tutup(); }
}
module.exports = { periksaPerabot, periksaHalaman, jagaPerabot, terapkan, betulkan, jadiStory, denganHalaman };
