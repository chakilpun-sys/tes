'use strict';
// Latar kabur, pencerita tajam: benda yang tetap di tempatnya (tas, tivi, lemari) dulu ikut kabur, dan perbaikan pertamanya membuat benda itu berbalik di potongan kedua.
// MODUL3D=<folder modul> CHROME=<chrome> node mesin3d/film/uji-buram.js   (±15 dtk)
const { buka } = require('../render3d');
const KASUS = [['tas', 'kamar', { dari: [0.546, 0.269, 0.264], lihat: [0.35, 0.156, 1.66], fov: 38 }], ['tv', 'ruangtamu'], ['lemari', 'kamarbapak']];
(async () => {
  const fs = require('fs'), path = require('path'), G = process.env.GUDANG; let gagal = 0; const ok = (n, x, k = '') => { if (!x) gagal++; console.log((x ? '✅ ' : '❌ ') + n + (x ? '' : ' ' + k)); };
  const cari = (nama) => { for (const f of fs.readdirSync(path.join(G, 'contoh')).filter((q) => /^film-.*\.json$/.test(q))) for (const k of JSON.parse(fs.readFileSync(path.join(G, 'contoh', f), 'utf8')).kalimat || []) for (const s of k.syuting || []) if (s.kam && s.kam.blur && (s.lakon || []).some((l) => l.siapa === nama && !l.di && !l.dari)) return s; return null; };
  const k = await buka(); try { for (const [nama, tempat, kam] of KASUS) {
    const s0 = kam ? { tempat, kam } : G && cari(nama); if (!s0) { console.log(`⏭️ ${nama} dilewati (isi GUDANG)`); continue; }
    const bid = (blur, i) => ({ tempat: s0.tempat || tempat, mulai: i, selesai: i + 1, _k: 0, kam: { dari: s0.kam.dari, lihat: s0.kam.lihat, fov: s0.kam.fov, ...(blur ? { blur } : {}) }, lakon: [{ siapa: nama, emosi: 'datar', lihat: 'kamera' }] });
    const st = { versi: 'film-1', mesin: 'film', durasi: 4, kalimat: [{ teks: '', mulai: 0, selesai: 4, kata: [] }], hook: null, amplop: Array(120).fill(0), amplopFps: 30, efekSuara: [], syuting: [bid(0, 0), bid(2.4, 1), bid(2.4, 2), bid(0, 3)] };
    const p = await k.halaman(st, { skala: 0.4 }), r = await p.evaluate(() => { const A = [0.5, 1.5, 2.5, 3.5].map((t) => { const c = document.createElement('canvas'); c.width = 432; c.height = 768; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(M3.gambar(t), 0, 0, 432, 768); return x.getImageData(110, 150, 212, 400).data; });
      const tepi = (d) => { let n = 0; for (let i = 4; i < d.length; i += 4) { const q = Math.abs(d[i] - d[i - 4]) + Math.abs(d[i + 1] - d[i - 3]); if (q > 60) n++; } return n; }, beda = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) > 90) n++; return n / (a.length / 4); }; return { tepi: A.map(tepi), b2: beda(A[1], A[2]), b3: beda(A[0], A[3]) }; });
    ok(`${nama}: tajam walau latarnya kabur`, r.tepi[1] > r.tepi[0] * 0.6 && r.tepi[0] > 50, JSON.stringify(r)); if (process.env.LIHAT) console.log(nama, JSON.stringify(r)); ok(`${nama}: potongan berikutnya tetap menghadap ke arah yang sama`, r.b2 < 0.08 && r.b3 < 0.16, JSON.stringify(r)); await p.close();
  } } finally { await k.tutup(); } console.log(gagal ? gagal + ' gagal' : 'semua lolos'); process.exit(gagal ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
