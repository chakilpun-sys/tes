'use strict';
/** Periksa tangan/barang/badan yang saling menembus. Tanpa suara, tanpa kuota.
 * node alat/periksa-tembus.js naskah.json   -> satu cerita (waktu perkiraan), semua potongan
 * node alat/periksa-tembus.js               -> semua gerak untuk semua tokoh dan baju, sendirian
 * node alat/periksa-tembus.js --dandan      -> hanya kerudung dan peci: semua gerak dan barang, salim, peluk (±3 menit). Ikut juga di pemeriksaan penuh.
 * --tanpa-tahan = perilaku lama, untuk membandingkan. Keluar dengan kode 1 bila ada tembusan. */
const fs = require('fs'), { buka } = require('../mesin3d/render3d'), F = require('../mesin3d/film/susun'), { MOMEN } = require('../mesin3d/film/momen');
(async () => {
  const arg = process.argv.slice(2).filter((x) => !x.startsWith('--')), lama = process.argv.includes('--tanpa-tahan'), dandan = process.argv.includes('--dandan'), k = await buka(); let n = 0;
  try {
    let story = { versi: 'film-1', mesin: 'film', durasi: 2, kalimat: [], hook: null, amplop: Array(90).fill(0.5), amplopFps: 30, efekSuara: [], syuting: [{ tempat: 'kamar', mulai: 0, selesai: 2, kam: { dari: [0, 1.2, 3.4], lihat: [0, 0.8, -0.5], fov: 38 }, lakon: [] }] };
    if (arg[0]) { const nk = JSON.parse(fs.readFileSync(arg[0], 'utf8')), w = F.waktuKira(nk.kalimat); story = F.susun(nk, w, { id: 'tembus' }); story.amplop = w.amplop; story.amplopFps = 30; }
    const p = await k.halaman(story, { skala: 0.1 }), r = await p.evaluate((film, lama, dandan, momen) => {
      M3.matikanTahan(lama); const H = {}, N = M3.NAMA, catat = (awal, t) => { for (const x of M3.tembus()) { const kc = `${awal} | ${x.siapa} ${x.gerak}: ${x.apa} -> ${x.bagian} ${x.ke}`; if (!H[kc] || H[kc].mm < x.mm) H[kc] = { mm: x.mm, t }; } };
      if (film) return M3.periksaCerita(0.1);
      const G = N.gerak.flatMap((g) => (g === 'pegang' ? ['payung', 'kaca', 'senter', 'belanja', 'permen', 'struk', 'boneka', 'kunci', 'uang', 'sandal_biru', ...(N.dipegang || [])].map((b) => [g, b]) : g === 'bawa' ? ['paket', 'boneka', 'ember', ...(N.dibawa || [])].map((b) => [g, b]) : [[g]]));
      const coba = (awal, lakon) => { try { M3.ganti({ ...window.__s, syuting: [{ ...window.__s.syuting[0], lakon }] }); for (let t = 0.05; t < 2; t += 0.13) { M3.gambar(t, { hanyaPose: true }); catat(awal, t); } } catch (e) { H[`${awal}: ${e.message}`] = { mm: 0, t: 0 }; } };
      /* kerudung dan peci: sendirian, bersalaman, berpelukan */ const D = (siapa, o) => ({ siapa, pakai: momen[siapa] ? [momen[siapa]] : undefined, baju: 'kondangan', emosi: 'netral', ...o });
      for (const o of [...Object.keys(momen), ...N.tokoh.filter((x) => !momen[x] && N.berkerudung.includes(x))]) for (const baju of momen[o] ? [undefined, 'kondangan'] : [undefined]) { for (const [g, barang] of G) coba(`${o}+${momen[o] || 'kerudung'}${baju ? ':' + baju : ''} ${barang || ''}`, [D(o, { baju, di: [0, 0.4], dari: [-0.4, 0.4], ke: [0.4, 0.5], jalan: /jalan|lari/.test(g) ? [0, 2] : undefined, gerak: g, barang, jejak: g === 'injak' ? [-0.08, 0, 0.62] : undefined, arahTunjuk: [0.2, 1, 3] })]); for (const s of ['maaf', 'telepon', 'suguh', 'hp', 'teguk', 'cemil', 'garuk', 'usap_rambut', 'tepok_nyamuk', 'pinggang']) for (const g of ['duduk', 'bersila']) coba(`${o}+${momen[o] || 'kerudung'}${baju ? ':' + baju : ''} ${s}`, [D(o, { baju, di: [0, 0.4], gerak: g, sambil: s, tinggi: g === 'duduk' ? 0.42 : undefined })]); }
      for (const [m, t] of [['bapak', 'nenek'], ['bapak', 'kakek'], ['ibu', 'nenek'], ['ibu', 'kakek'], ['adik', 'ibu'], ['adik', 'bapak'], ['adik', 'nenek'], ['karin', 'ibu'], ['karin', 'bapak']]) for (const dd of [0, 1]) coba(`salim ${m} ke ${t}${dd ? ' yang duduk' : ''}`, [D(m, { di: [-0.35, 0.4], hadap: 80, gerak: 'salim', kepada: t }), D(t, { di: [0.3, 0.4], hadap: -70, kepada: m, ...(dd ? { gerak: 'duduk', sambil: 'ulur', tinggi: 0.42 } : { gerak: 'ulur' }) })]);
      for (const [a, b, j, x, y] of [['ibu', 'nenek', 0.62], ['bapak', 'kakek', 0.7], ['ibu', 'bapak', 0.62], ['nenek', 'adik', 0.45, { tinggiTangan: 0.48, lebar: 0.19 }, { lebar: 0.21 }]]) coba(`peluk ${a} dan ${b}`, [D(a, { di: [-j / 2, 0.4], hadap: 90, gerak: 'peluk', ...x }), D(b, { di: [j / 2, 0.4], hadap: -90, gerak: 'peluk', ...y })]);
      if (dandan) return H;
      for (const o of N.tokoh) for (const baju of [undefined, ...(N.baju[o] || [])]) for (const [g, barang] of G) { try { M3.ganti({ ...window.__s, syuting: [{ ...window.__s.syuting[0], lakon: [{ siapa: o, baju, di: [0, 0.4], dari: [-0.4, 0.4], ke: [0.4, 0.5], jalan: /jalan|lari/.test(g) ? [0, 2] : undefined, gerak: g, barang, jejak: g === 'injak' ? [-0.08, 0, 0.62] : undefined, arahTunjuk: [0.2, 1, 3], emosi: 'netral' }] }] }); for (let t = 0.05; t < 2; t += 0.13) { M3.gambar(t, { hanyaPose: true }); catat(`${o}${baju ? ':' + baju : ''}${barang ? ' ' + barang : ''}`, t); } } catch (e) { H[`${o} ${g} ${barang || ''}: ${e.message}`] = { mm: 0, t: 0 }; } }
      return H;
    }, !!arg[0], lama, dandan, MOMEN.lebaran);
    (p.galat || []).slice(0, 4).forEach((g) => { n++; console.log('GALAT', g); }); const b = Array.isArray(r) ? r : Object.entries(r).sort((x, y) => y[1].mm - x[1].mm).map(([a, x]) => `${x.mm} mm  ${a}  (detik ${x.t.toFixed(1)})`); n += b.length; b.forEach((x) => console.log(x)); console.log(b.length ? `${b.length} tembusan` : 'tidak ada yang menembus');
  } finally { await k.tutup(); }
  process.exitCode = n ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(1); });
