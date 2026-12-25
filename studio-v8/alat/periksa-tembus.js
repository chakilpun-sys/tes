'use strict';
/** Periksa tangan/barang/badan yang saling menembus. Tanpa suara, tanpa kuota.
 * node alat/periksa-tembus.js naskah.json   -> satu cerita (waktu perkiraan), semua potongan
 * node alat/periksa-tembus.js               -> semua gerak untuk semua tokoh dan baju, sendirian
 * --tanpa-tahan = perilaku lama, untuk membandingkan. Keluar dengan kode 1 bila ada tembusan. */
const fs = require('fs'), { buka } = require('../mesin3d/render3d'), F = require('../mesin3d/film/susun');
(async () => {
  const arg = process.argv.slice(2).filter((x) => !x.startsWith('--')), lama = process.argv.includes('--tanpa-tahan'), k = await buka(); let n = 0;
  try {
    let story = { versi: 'film-1', mesin: 'film', durasi: 2, kalimat: [], hook: null, amplop: Array(90).fill(0.5), amplopFps: 30, efekSuara: [], syuting: [{ tempat: 'kamar', mulai: 0, selesai: 2, kam: { dari: [0, 1.2, 3.4], lihat: [0, 0.8, -0.5], fov: 38 }, lakon: [] }] };
    if (arg[0]) { const nk = JSON.parse(fs.readFileSync(arg[0], 'utf8')), w = F.waktuKira(nk.kalimat); story = F.susun(nk, w, { id: 'tembus' }); story.amplop = w.amplop; story.amplopFps = 30; }
    const p = await k.halaman(story, { skala: 0.1 }), r = await p.evaluate((film, lama) => {
      M3.matikanTahan(lama); const H = {}, N = M3.NAMA, catat = (awal, t) => { for (const x of M3.tembus()) { const kc = `${awal} | ${x.siapa} ${x.gerak}: ${x.apa} -> ${x.bagian} ${x.ke}`; if (!H[kc] || H[kc].mm < x.mm) H[kc] = { mm: x.mm, t }; } };
      if (film) return M3.periksaCerita(0.1);
      const G = N.gerak.flatMap((g) => (g === 'pegang' ? ['payung', 'kaca', 'senter', 'belanja', 'permen', 'struk', 'boneka', 'kunci', 'uang', 'sandal_biru', ...(N.dipegang || [])].map((b) => [g, b]) : g === 'bawa' ? ['paket', 'boneka', 'ember', ...(N.dibawa || [])].map((b) => [g, b]) : [[g]]));
      for (const o of N.tokoh) for (const baju of [undefined, ...(N.baju[o] || [])]) for (const [g, barang] of G) { try { M3.ganti({ ...window.__s, syuting: [{ ...window.__s.syuting[0], lakon: [{ siapa: o, baju, di: [0, 0.4], dari: [-0.4, 0.4], ke: [0.4, 0.5], jalan: /jalan|lari/.test(g) ? [0, 2] : undefined, gerak: g, barang, jejak: g === 'injak' ? [-0.08, 0, 0.62] : undefined, arahTunjuk: [0.2, 1, 3], emosi: 'netral' }] }] }); for (let t = 0.05; t < 2; t += 0.13) { M3.gambar(t, { hanyaPose: true }); catat(`${o}${baju ? ':' + baju : ''}${barang ? ' ' + barang : ''}`, t); } } catch (e) { H[`${o} ${g} ${barang || ''}: ${e.message}`] = { mm: 0, t: 0 }; } }
      return H;
    }, !!arg[0], lama);
    (p.galat || []).slice(0, 4).forEach((g) => { n++; console.log('GALAT', g); }); const b = Array.isArray(r) ? r : Object.entries(r).sort((x, y) => y[1].mm - x[1].mm).map(([a, x]) => `${x.mm} mm  ${a}  (detik ${x.t.toFixed(1)})`); n += b.length; b.forEach((x) => console.log(x)); console.log(b.length ? `${b.length} tembusan` : 'tidak ada yang menembus');
  } finally { await k.tutup(); }
  process.exitCode = n ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(1); });
