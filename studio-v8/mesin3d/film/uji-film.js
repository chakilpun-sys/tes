'use strict';
/**
 * Studio v8 — mesin3d/film/uji-film.js: uji semua gambar cerita keluarga (tanpa suara, tanpa jatah Gemini).
 * node mesin3d/film/uji-film.js [lembar.jpg]  -> tiap tempat (siang+malam), tokoh+baju, gerak, emosi, benda pencerita, dan barang digambar sekali.
 * Gagal bila ada galat, gambar kosong/hitam, atau posisi tidak masuk akal (NaN).
 */
const fs = require('fs'), { buka } = require('../render3d');
(async () => {
  const k = await buka(); let gagal = 0;
  try {
    const dasar = { versi: 'film-1', mesin: 'film', durasi: 2, kalimat: [], hook: null, amplop: Array(90).fill(0.5), amplopFps: 30, efekSuara: [], syuting: [{ tempat: 'dapur', mulai: 0, selesai: 2, kam: { dari: [0, 1.2, 3.4], lihat: [0, 0.8, -0.5], fov: 38 }, lakon: [] }] };
    const p = await k.halaman(dasar, { skala: 0.3 });
    const r = await p.evaluate(async (dasar) => {
      const N = M3.NAMA, D = [], kam = { dari: [0, 1.25, 3.6], lihat: [0, 0.8, -0.3], fov: 38 }, s = (nama, a) => D.push([nama, { tempat: 'kamar', kam, lakon: [], mulai: 0, selesai: 2, ...a }]);
      const luar = { teras: 4.6, halaman: 4, warung: 4.4, jalan: 4, kelas: 4.2 }; for (const t of N.tempat) for (const m of [false, true]) s(`tempat ${t}${m ? ' malam' : ''}`, { tempat: t, malam: m, kam: { dari: [0, 1.4, luar[t] || 3.4], lihat: [0, 1, -1], fov: 42 } }); for (const t of ['teras', 'halaman', 'warung', 'jalan']) s(`hujan ${t}`, { tempat: t, hujan: true, kam: { dari: [0, 1.4, luar[t]], lihat: [0, 1, -1], fov: 42 } });
      for (const o of N.tokoh) { s(`tokoh ${o}`, { lakon: [{ siapa: o, di: [0, 0.4], emosi: 'senang' }] }); for (const b of N.baju[o] || []) s(`tokoh ${o} baju ${b}`, { lakon: [{ siapa: o, di: [0, 0.4], emosi: 'senang', baju: b }] }); } for (const h of N.hewan) s(`hewan ${h}`, { lakon: [{ siapa: h, di: [0, 0.8], emosi: 'datar' }] });
      for (const g of N.gerak) for (const o of ['karin', 'bapak']) s(`gerak ${g} ${o}`, { lakon: [{ siapa: o, di: [0, 0.4], dari: [-0.4, 0.4], ke: [0.4, 0.5], jalan: /jalan|lari/.test(g) ? [0, 2] : undefined, hadap: 20, gerak: g, emosi: 'netral', y: g === 'rebah' ? 0.3 : 0, selimut: 1 }] });
      for (const e of N.emosi) s(`emosi ${e}`, { kam: { dari: [0, 0.95, 1.9], lihat: [0, 0.9, 0.4], fov: 30 }, lakon: [{ siapa: 'karin', di: [0, 0.4], emosi: e }] });
      for (const b of N.pencerita) if (b !== 'kulkas') s(`pencerita ${b}`, { kam: { dari: [0, 0.9, 2.6], lihat: [0, 0.5, 0.4], fov: 36 }, lakon: [{ siapa: b, di: [0, 0.4], y: b === 'jam' ? 0.7 : 0, emosi: 'kaget', bicara: true }] }); for (const b of N.barang) s(`barang ${b}`, { kam: { dari: [0, 0.9, 2.2], lihat: [0, 0.3, 0.4], fov: 32 }, letak: [{ nama: b, di: [0, 0.4], y: 0.1 }] });
      const W = 108, H = 192, kol = 20, c = document.createElement('canvas'); c.width = W * kol; c.height = H * Math.ceil(D.length / kol); const x = c.getContext('2d'), kc = document.createElement('canvas'); kc.width = 27; kc.height = 48; const kx = kc.getContext('2d', { willReadFrequently: true }), salah = [];
      for (let i = 0; i < D.length; i++) { const [n, a] = D[i]; try { M3.ganti({ ...dasar, syuting: [a] }); const kv = M3.gambar(0.9, { tanpaTeks: true }); x.drawImage(kv, (i % kol) * W, Math.floor(i / kol) * H, W, H); kx.drawImage(kv, 0, 0, 27, 48); const d = kx.getImageData(0, 0, 27, 48).data; let j = 0, j2 = 0; for (let q = 0; q < d.length; q += 4) { const v = (d[q] + d[q + 1] + d[q + 2]) / 3; j += v; j2 += v * v; } const m = j / 1296, v = Math.sqrt(Math.max(0, j2 / 1296 - m * m)); if (m < 12 || v < 6) salah.push(`${n}: gambar kosong (terang ${m.toFixed(0)}, ragam ${v.toFixed(0)})`); let nan = false; const R = M3.dalam().ruang[(a.tempat || 'dapur') + (a.malam ? ':malam' : '')]; Object.values(R.orang).forEach((o) => { if (o.g.visible) o.g.traverse((q) => { if (!Number.isFinite(q.position.x + q.position.y + q.position.z + q.quaternion.x)) nan = true; }); }); if (nan) salah.push(`${n}: posisi NaN`); } catch (e) { salah.push(`${n}: ${e.message}`); } }
      return { n: D.length, salah, u: c.toDataURL('image/jpeg', 0.85), nama: { tempat: N.tempat.length, tokoh: N.tokoh.length, gerak: N.gerak.length, emosi: N.emosi.length, pencerita: N.pencerita.length, barang: N.barang.length, daftar: N } };
    }, dasar);
    r.salah.forEach((s) => console.log('GAGAL ' + s)); (p.galat || []).slice(0, 3).forEach((g) => { console.log('GALAT ' + g); r.salah.push(g); }); gagal = r.salah.length; if (process.argv[2]) fs.writeFileSync(process.argv[2], Buffer.from(r.u.split(',')[1], 'base64')); if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(r.nama.daftar));
    console.log(`${r.n} gambar: ${r.nama.tempat} tempat, ${r.nama.tokoh} tokoh, ${r.nama.gerak} gerak, ${r.nama.emosi} emosi, ${r.nama.pencerita} pencerita, ${r.nama.barang} barang | ${gagal} gagal`);
  } finally { await k.tutup(); }
  process.exitCode = gagal ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(1); });
