'use strict';
/** Pemeriksa stok cerita Senter. node pipeline/uji-stok.js  (0 = lolos). Jalankan setiap menambah cerita. */
const fs = require('fs'), path = require('path'); const A = path.join(__dirname, '..'); const { STOK, berikutnya } = require('./stok-senter'); const P = require('./profil').PROFIL.senter, N = require('./naskah-manual'), S = require('./suara-senter'); const M = require('./render').muatMesin();
let g = 0; const salah = (id, p) => { g++; console.log('GAGAL', id, p); };
const ids = new Set(), seri = {};
STOK.forEach((s, i) => {
  if (ids.has(s.id)) salah(s.id, 'id ganda'); ids.add(s.id); const f = 'contoh/naskah-manual-' + s.berkas; if (!s.judul.endsWith(' | Sorot Misteri') || s.judul.length > 95 || !s.caption || !s.tagar.includes('sorotmisteri')) salah(s.id, 'judul/keterangan');
  try {
    const I = require('./isi').jalur; const ruang = JSON.parse(fs.readFileSync(I(f + '.adegan.json'), 'utf8')); const n = N.dariTeks(fs.readFileSync(I(f + '.txt'), 'utf8'), P, ruang, s.seri).naskah; const kata = n.kalimat.reduce((a, k) => a + k.teks.split(/\s+/).length, 0);
    ruang.forEach((r, k) => { if (!M.RUANG.GAMBAR.includes(r.gambar)) salah(s.id, `kalimat ${k + 1}: gambar "${r.gambar}" tidak ada`); });
    if (n.kalimat.length < 14 || n.kalimat.length > 26) salah(s.id, 'jumlah kalimat ' + n.kalimat.length); if (kata < 90 || kata > 150) salah(s.id, 'jumlah kata ' + kata); n.kalimat.forEach((k) => { if (/[—–]/.test(k.teks)) salah(s.id, 'tanda pisah panjang: ' + k.teks); if (k.teks.split(/\s+/).length > 17) salah(s.id, 'kalimat terlalu panjang: ' + k.teks); });
    const akhir = n.kalimat[n.kalimat.length - 1].ruang.tutup; if (s.seri && akhir !== (s.seri.ke < s.seri.dari ? 'Bersambung...' : 'Tamat')) salah(s.id, 'penutup ' + akhir); if (s.seri && s.seri.ke > 1 && !n.kalimat.every((k) => k.ruang.lanjutan === s.seri.nama)) salah(s.id, 'tanda lanjutan');
    const jeda = S.rencanaCelah(n.kalimat).reduce((a, b) => a + b, 0); console.log('ok', String(i + 1).padStart(2), s.id.padEnd(24), n.kalimat.length + ' kalimat', kata + ' kata', `±${Math.round(kata / 2.15 + jeda)} dtk`, s.seri ? `${s.seri.nama} ${s.seri.ke}/${s.seri.dari}` : '');
  } catch (e) { salah(s.id, e.message); }
  if (s.seri) { const l = seri[s.seri.nama] = seri[s.seri.nama] || []; if (s.seri.ke !== l.length + 1 || (l.length && l[l.length - 1] !== i - 1)) salah(s.id, 'urutan series'); l.push(i); if (s.seri.ke === 1 && s.judul.split(' | ')[0] !== s.seri.nama) salah(s.id, 'nama series harus sama dengan judul bagian 1'); if (s.seri.ke > 1 && (!s.judul.includes(s.seri.nama) || !s.caption.includes(s.seri.nama))) salah(s.id, 'judul/keterangan tidak menyebut series'); }
});
const d = []; for (let b; (b = berikutnya(d));) d.push(b.cerita.id); if (d.join() !== STOK.map((s) => s.id).join()) salah('-', 'urutan ambil'); if (berikutnya(d) !== null) salah('-', 'habis');
console.log(g ? g + ' gagal' : `${STOK.length} cerita lolos`); process.exit(g ? 1 : 0);
