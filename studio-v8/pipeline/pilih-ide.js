'use strict';
/**
 * Pemilih ide untuk akun autopilot (Sorot Misteri, Benda Bercerita).
 *   1. ide bank yang belum pernah dipakai (diacak);
 *   2. kalau bank habis: minta 12 ide baru ke Gemini, buang yang mirip dengan yang sudah dipakai, ambil yang pertama lolos.
 * dipakai = daftar id dari Worker (KV ideDipakai:<profil>). Id ide baru = judulnya sendiri dalam bentuk pendek, jadi judul lama tetap bisa dibaca dari id.
 */
const BUANG = new Set('yang dan di ke dari ini itu untuk dengan pada dalam akan tidak juga ada atau oleh karena jadi bisa sudah saat lebih aku kamu kenapa ternyata bukan cuma selalu setiap tiap orang satu punya jangan mu nya padahal lalu malam rumah'.split(' '));
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 90);
const isi = (s) => new Set(String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').split(' ').filter((w) => w.length > 2 && !BUANG.has(w)).map((w) => w.replace(/(nya|mu|ku)$/, '').slice(0, 6)));
/** 0..1: bagian kata penting ide baru yang sudah ada di ide lama */
function mirip(a, b) { const A = isi(a), B = isi(b); if (!A.size || !B.size) return 0; let n = 0; A.forEach((w) => { if (B.has(w)) n++; }); return n / Math.min(A.size, B.size); }
const bank = (prof) => (prof.nama === '3d' ? require('./ide-3d').map((x) => ({ ideId: x.id, judul: x.judul, benda: x.benda })) : (prof.ide || []).map((j) => ({ ideId: slug(j), judul: j })));
const idDari = (prof, judul) => (bank(prof).find((x) => x.judul === judul) || { ideId: slug(judul) }).ideId;
/** judul semua ide yang pernah dipakai */
const judulLama = (prof, dipakai) => { const b = bank(prof); return dipakai.map((id) => (b.find((x) => x.ideId === id) || { judul: String(id).replace(/-/g, ' ') }).judul); };

function prompt(prof, lama) {
  const terakhir = lama.slice(-80).map((x) => '- ' + x).join('\n');
  if (prof.nama === '3d') return `Buat 12 TOPIK baru untuk video pendek "Benda Bercerita": benda sehari-hari, organ tubuh, atau hewan membongkar satu fakta tentang dirinya yang membuat orang berkata "lho, ternyata?".
Syarat: faktanya sudah mapan dan mudah diperiksa di sumber resmi (bukan mitos, bukan klaim kesehatan yang diperdebatkan); dekat dengan kehidupan orang Indonesia; satu topik satu fakta utama; ada saran atau akibat yang terasa di rumah. Tanpa merek, tanpa tokoh nyata, tanpa SARA, tanpa obat atau pengobatan.
Tokoh utama harus salah satu dari: ${Object.keys(require('../mesin3d/kosakata.json').benda).filter((b) => !['orang', 'ibu', 'anak', 'nenek'].includes(b)).join(', ')}. Pakai 12 tokoh yang berbeda.
SUDAH DIPAKAI (jangan diulang dan jangan yang mirip):\n${terakhir}
Jawab JSON: {"ide":[{"judul":"satu kalimat, maks 12 kata","benda":"nama tokoh persis dari daftar"}]}`;
  return `Buat 12 IDE cerita horor pendek baru untuk akun "Sorot Misteri" (cerita rekaan, orang pertama, tanpa darah).
Tiap ide satu kalimat, 10 sampai 20 kata: orang biasa di tempat sehari-hari Indonesia, SATU kejanggalan konkret yang bisa dilihat atau didengar, dan menyiratkan kejutan. Bukan suasana umum seperti "rumah angker".
Contoh bentuk:\n${(prof.ide || []).slice(0, 5).map((x) => '- ' + x).join('\n')}
Larangan: agama, doa, tokoh agama, tempat atau tokoh nyata, bunuh diri, korban bencana, cerita yang sudah terkenal.
SUDAH DIPAKAI (jangan diulang dan jangan yang mirip, baik benda, tempat, maupun kejanggalannya):\n${terakhir}
Jawab JSON: {"ide":[{"judul":"..."}]}`;
}
/** Saring calon ide dari Gemini. */
function saring(prof, calon, lama) {
  const kos = prof.nama === '3d' ? require('../mesin3d/kosakata.json').benda : null, hasil = [];
  for (const c of calon || []) { const j = String((c && c.judul) || '').replace(/\s+/g, ' ').trim(); if (j.split(' ').length < 4 || j.length > 160) continue; if (kos && !kos[c.benda]) continue; if (lama.concat(hasil.map((x) => x.judul)).some((x) => mirip(j, x) >= 0.6)) continue; hasil.push({ judul: j, ideId: slug(j), ...(kos ? { benda: c.benda } : {}) }); }
  return hasil;
}
async function pilihIde(prof, dipakai = [], log = console.log, buat) {
  const D = new Set(dipakai), sisa = bank(prof).filter((x) => !D.has(x.ideId));
  if (sisa.length) { const p = sisa[Math.floor(Math.random() * sisa.length)]; log(`ide bank: ${p.judul} (sisa ${sisa.length - 1})`); return p; }
  const lama = judulLama(prof, dipakai); log('bank ide habis, meminta ide baru…');
  const teks = buat || require('./gemini').buatTeks;
  for (let c = 0; c < 2; c++) { const r = await teks(prompt(prof, lama), { json: true, suhu: 1.1, maks: 4096 }); const h = saring(prof, r.json && r.json.ide, lama); if (h.length) { log(`ide baru: ${h[0].judul} (${h.length} calon lolos)`); return h[0]; } }
  throw new Error('Tidak ada ide baru yang cukup berbeda. Coba lagi besok atau tambah bank ide.');
}
module.exports = { pilihIde, idDari, mirip, saring, prompt, slug };
