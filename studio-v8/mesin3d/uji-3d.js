'use strict';
/**
 * Penguji mesin 3D. Jalankan setelah menambah benda, latar, pose, emosi, atau jenis adegan:
 *   node mesin3d/uji-3d.js [folder]   -> memperbarui kosakata.json (daftar yang dibaca penulis naskah), lalu menggambar SEMUA benda, latar, dan jenis adegan.
 * Gagal bila ada galat, muka tidak menempel, atau gambar kosong.
 */
const fs = require('fs'), path = require('path'), { buka } = require('./render3d');
(async () => {
  const out = process.argv[2] || '/tmp/uji3d'; fs.mkdirSync(out, { recursive: true }); const k = await buka(); let gagal = 0;
  try {
    const kosong = { durasi: 1, adegan: [], kalimat: [], amplop: [], hook: null }; const p = await k.halaman(kosong, { skala: 0.34 });
    const kos = await p.evaluate(async () => { const b = await import('/m/benda.js'), l = await import('/m/latar.js'), t = await import('/m/tokoh.js'); return { benda: Object.fromEntries(Object.entries(b.BENDA).map(([a, c]) => [a, c.kata])), latar: l.NAMA_LATAR, jenis: M3.NAMA_JENIS, emosi: Object.keys(t.EMOSI), pose: Object.keys(t.POSE), kondisi: M3.NAMA_KONDISI }; });
    const f = path.join(__dirname, 'kosakata.json'), isi = JSON.stringify(kos, null, 1); if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== isi) { fs.writeFileSync(f, isi); console.log('kosakata.json diperbarui'); }
    const nm = Object.keys(kos.benda), daftar = []; nm.forEach((b, i) => daftar.push({ nama: b, a: { jenis: 'bicara', latar: 'polos', benih: i, pelaku: { benda: b, emosi: kos.emosi[i % kos.emosi.length], pose: kos.pose[i % kos.pose.length] } } }));
    kos.latar.forEach((l, i) => [false, true].forEach((m) => daftar.push({ nama: l + (m ? ' malam' : ''), a: { jenis: 'bicara', latar: l, malam: m, benih: i, pelaku: { benda: 'galon', emosi: 'senang', pose: 'diam' } } })));
    kos.jenis.forEach((j, i) => daftar.push({ nama: j, a: { jenis: j, latar: kos.latar[i % kos.latar.length], benih: i, label: 'CONTOH', angka: '54\nMILIAR', pelaku: { benda: 'spons', emosi: 'senang', pose: 'jelaskan' }, tamu: [{ benda: 'kuman', jumlah: 8 }, { benda: 'orang' }], kiri: { benda: 'toilet', label: 'TOILET' }, kanan: { benda: 'spons', label: 'SPONS' }, menang: 'kanan', jadi: { kondisi: 'kotor' } } }));
    kos.kondisi.forEach((q, i) => daftar.push({ nama: 'kondisi ' + q, a: { jenis: 'berubah', latar: 'dapur', benih: i, pelaku: { benda: nm[(i * 11) % nm.length] }, jadi: { kondisi: q } } }));
    for (let s = 0; s < daftar.length; s += 40) {
      const d = daftar.slice(s, s + 40), r = await p.evaluate(async (d) => { const c = document.createElement('canvas'), w = 230, h = 409; c.width = w * 10; c.height = h * Math.ceil(d.length / 10); const x = c.getContext('2d'), g = []; for (let i = 0; i < d.length; i++) { try { M3.ganti({ durasi: 4, kalimat: [], amplop: Array(130).fill(i % 2 ? 0.8 : 0), hook: null, adegan: [{ mulai: 0, selesai: 0.01, jenis: 'bicara', latar: 'polos', pelaku: { benda: 'spons' } }, { mulai: 0.01, selesai: 4, ...d[i].a }] }); const kv = M3.gambar(3.2); x.drawImage(kv, (i % 10) * w, Math.floor(i / 10) * h, w, h); const px = x.getImageData((i % 10) * w, Math.floor(i / 10) * h, w, h).data, z = new Set(); for (let q = 0; q < px.length; q += 404) z.add((px[q] >> 4) * 256 + (px[q + 1] >> 4) * 16 + (px[q + 2] >> 4)); if (z.size < 12) g.push(d[i].nama + ': gambar kosong'); } catch (e) { g.push(d[i].nama + ': ' + e.message); } x.fillStyle = '#000'; x.font = 'bold 15px sans-serif'; x.fillText(d[i].nama, (i % 10) * w + 5, Math.floor(i / 10) * h + 18); } return { u: c.toDataURL('image/jpeg', 0.88), g }; }, d);
      fs.writeFileSync(path.join(out, `lembar-${s / 40 + 1}.jpg`), Buffer.from(r.u.slice(23), 'base64')); r.g.forEach((e) => { gagal++; console.log('GAGAL', e); });
    }
    console.log(`${nm.length} benda, ${kos.latar.length} latar, ${kos.jenis.length} jenis adegan, ${kos.kondisi.length} kondisi: ${gagal} gagal. Lembar: ${out}`);
  } finally { await k.tutup(); }
  process.exit(gagal ? 1 : 0);
})();
