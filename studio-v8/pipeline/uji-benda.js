'use strict';
/** Studio v8 — uji perpustakaan benda Senter: tiap benda tergambar, muat di lingkaran, bergerak tanpa galat, dan kata pemicunya dikenali sutradara.
 *  Jalankan: node pipeline/uji-benda.js [lembar.png] */
const path = require('path'), fs = require('fs'); const AKAR = path.join(__dirname, '..');
const { createCanvas } = require('@napi-rs/canvas'); const R = require('./render'); const M = R.muatMesin(); const { BENDA_TAMBAHAN } = require('../mesin/senter-benda'); const S = require('./sutradara-senter'), SB = require('./storyboard');
const nama = Object.keys(BENDA_TAMBAHAN); const kol = 8, L = 250, T = 250, lembar = createCanvas(kol * L, Math.ceil(nama.length / kol) * T), x = lembar.getContext('2d'); let salah = 0;
const gagal = (n, s) => { salah++; console.log('GAGAL', n, s); };
nama.forEach((n, i) => {
  const kata = BENDA_TAMBAHAN[n].kata.split('|')[0].replace(/\(.*?\)\??/g, '').trim(); const k = [{ teks: 'Awal.' }, { teks: `Di sana ada ${kata}.` }]; S.sutradarai(k); if (!k[1].arahan.benda.some((b) => b.jenis === n)) gagal(n, `kata "${kata}" menjadi ${k[1].arahan.benda.map((b) => b.jenis)}`);
  const s = SB.bangun({ judul: 'Uji', kalimat: [{ teks: 'uji', bagian: 0, arahan: { cahaya: 'hangat', shot: 'sedang', sorot: 'tahan', benda: [{ jenis: n, x: 0.5, y: 0.5, skala: 1.2 }] } }] }, { kalimat: [{ mulai: 0, selesai: 6 }], kata: [{ w: 'uji', mulai: 0, selesai: 0.3 }], durasi: 6, amplop: [], amplopFps: 30 }, { id: 'u', channel: 'Sorot Misteri', profil: 'senter', label: '', pendongeng: true, visual: 'senter' });
  if (!s.adegan[0].data.benda.some((b) => b.jenis === n)) gagal(n, 'ditolak storyboard');
  const c = createCanvas(M.W, M.H); try { for (const t of [1, 4.7]) M.renderFrame(c.getContext('2d'), s, Math.floor(t * M.FPS), { buatKanvas: R.buatKanvas }); } catch (e) { gagal(n, e.message); }
  x.drawImage(c, 40, 440, 1000, 1000, (i % kol) * L, Math.floor(i / kol) * T, L, T); x.fillStyle = '#fff'; x.font = '18px Poppins'; x.fillText(n, (i % kol) * L + 8, Math.floor(i / kol) * T + 22);
});
if (process.argv[2]) fs.writeFileSync(process.argv[2], lembar.toBuffer('image/png'));
console.log(`${nama.length} benda, ${salah} gagal`); process.exitCode = salah ? 1 : 0;
