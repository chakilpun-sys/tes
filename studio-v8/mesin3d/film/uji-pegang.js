'use strict';
// Tangan penunggang motor harus di gagang setang, dan tangan yang berbisik tidak masuk kuncir (1 Jan 2027: dua cacat yang lolos dari semua pemeriksa).
// Yang diuji: cetakan adegan yang dipakai penulis otomatis, plus versi salahnya supaya penjaganya sendiri terbukti bekerja.
// MODUL3D=<folder modul> CHROME=<chrome> node mesin3d/film/uji-pegang.js   (±20 dtk)
const { buka } = require('../render3d'), BK = require('../../pipeline/bidikan-keluarga');
const K = (pencerita, variasi = 0) => ({ pencerita, variasi, ucapan: null }), kasus = [];
const buat = (nama, isi, k, tempat, salah) => { const s = BK.buat({ tempat, ...isi }, k); kasus.push([nama, s, salah]); };
for (const siapa of ['bapak', 'ibu', 'kakek', 'karin', 'adik']) for (const pc of ['motor', 'tv']) buat(`${siapa} duduk di motor (pencerita ${pc})`, { bidikan: 'naik_motor', a: { siapa, emosi: 'senang' } }, K(pc), 'teras');
for (const v of [0, 1, 2]) for (const [a, b] of [['karin', 'nenek'], ['karin', 'bapak'], ['karin', 'adik'], ['ibu', 'karin'], ['adik', 'karin']]) buat(`${a} membisiki ${b}, sudut ${v}`, { bidikan: 'bisik', a: { siapa: a, emosi: 'takut' }, b: { siapa: b, emosi: 'datar' } }, K('tv', v), 'ruangtamu');
for (const g of ['garuk', 'lambai', 'joget', 'lompat', 'kaget', 'unjuk']) for (const h of [-60, -30, 0, 30, 60]) kasus.push([`karin ${g}, hadap ${h}`, { tempat: 'ruangtamu', kam: { dari: [0.62, 1, 2.6], lihat: [0.62, 0.8, -0.42], fov: 38 }, lakon: [{ siapa: 'karin', di: [0.62, -0.42], hadap: h, gerak: g, emosi: 'bingung', lihat: 'kamera' }] }]);
for (const g of ['lambai', 'joget', 'unjuk', 'bisik']) for (const h of [36, -36, 0]) for (const x of [1.4, -1.4]) kasus.push([`karin ${g}, hadap ${h}, menoleh ke ${x > 0 ? 'kiri' : 'kanan'}`, { tempat: 'ruangtamu', kam: { dari: [0.62, 1, 2.6], lihat: [0.62, 0.8, -0.42], fov: 38 }, lakon: [{ siapa: 'karin', di: [0.62, -0.42], hadap: h, gerak: g, emosi: 'senang', lihat: [0.62 + x, 1.3, -0.6] }] }]);
const kam = { dari: [0.5, 1.45, 2.6], lihat: [1.62, 1, -0.5], fov: 38 };
kasus.push(['SALAH: tangan di atas setang', { tempat: 'teras', kam, lakon: [{ siapa: 'bapak', di: [1.68, -0.72], hadap: -20, gerak: 'duduk', tinggi: 0.71, sambil: 'setir', emosi: 'senang' }] }, 'gagang setang']);
kasus.push(['jari berbisik lewat kuncir: kuncirnya menyingkir', { tempat: 'ruangtamu', kam, lakon: [{ siapa: 'karin', di: [0.34, -0.28], hadap: 31, gerak: 'bisik', tangan: 'kanan', emosi: 'senang', lihat: 'nenek' }, { siapa: 'nenek', di: [0.89, -0.54], hadap: -30, emosi: 'datar', lihat: 'kamera' }] }]);
kasus.push(['SALAH: jari di dalam kuncir (kuncirnya ditahan diam)', kasus[kasus.length - 1][1], 'kuncir']);
(async () => {
  let gagal = 0; const n = kasus.length, k = await buka();
  try {
    const st = { versi: 'film-1', mesin: 'film', durasi: n, kalimat: [{ teks: '', mulai: 0, selesai: n, kata: [] }], hook: null, amplop: Array(n * 30).fill(0), amplopFps: 30, efekSuara: [], syuting: kasus.map(([, s], i) => ({ ...s, mulai: i, selesai: i + 1, _k: 0 })) };
    const p = await k.halaman(st, { skala: 0.1 }), r = await p.evaluate(async (n) => { const { Orang } = await import('/m/film/orang.js'), asli = Orang.prototype.kuncirMinggir; return Array.from({ length: n }, (_, i) => { Orang.prototype.kuncirMinggir = i === n - 1 ? () => {} : asli; return [0.1, 0.4, 0.7, 0.95].flatMap((t) => { M3.gambar(i + t, { hanyaPose: true }); return M3.tembus().map((x) => `${x.siapa} ${x.apa} ${x.bagian} ${x.ke} ${x.mm} mm`); }); }); }, n);
    kasus.forEach(([nama, , salah], i) => { const ya = salah ? r[i].some((x) => x.includes(salah)) : !r[i].length; if (!ya) gagal++; console.log(`${ya ? '✅' : '❌'} ${nama}${ya ? '' : ': ' + (r[i][0] || 'tidak tertangkap')}`); }); if ((p.galat || []).length) { gagal++; console.log('GALAT', p.galat[0]); }
  } finally { await k.tutup(); } console.log(gagal ? gagal + ' gagal' : 'semua lolos'); process.exit(gagal ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
