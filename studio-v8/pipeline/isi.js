'use strict';
/**
 * Studio v8 — pipeline/isi.js: mencari berkas isi (naskah stok, resep) di folder privat/ lebih dulu, lalu di folder biasa.
 * privat/ = isi repo privat yang diambil workflow (langkah "Ambil naskah privat"); tidak pernah ikut tersimpan di repo ini.
 * Susunan foldernya sama: privat/contoh/film-x.json menggantikan contoh/film-x.json.
 */
const fs = require('fs'), path = require('path');
const AKAR = path.join(__dirname, '..'), PRIVAT = process.env.STUDIO_PRIVAT || path.join(AKAR, 'privat'); // STUDIO_PRIVAT: hanya untuk penguji
function jalur(rel) {
  const r = String(rel); for (const d of [PRIVAT, AKAR]) { const f = path.resolve(d, r); if (!f.startsWith(d + path.sep)) throw new Error('berkas harus berada di dalam folder studio-v8'); if (fs.existsSync(f)) return f; }
  return path.resolve(AKAR, r);
}
const baca = (rel, bawaan) => { try { return JSON.parse(fs.readFileSync(jalur(rel), 'utf8')); } catch (e) { if (e.code === 'ENOENT') return bawaan; throw new Error(`${rel}: ${e.message}`); } };
module.exports = { jalur, baca, PRIVAT };
