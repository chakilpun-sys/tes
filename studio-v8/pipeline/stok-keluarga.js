'use strict';
/**
 * Stok episode Keluarga Karin yang sudah lengkap (naskah + gambar tiap kalimat), ditulis tangan: contoh/film-<berkas>.json di repo privat.
 * Urutannya di stok/keluarga.json (repo privat) = urutan produksi: [{ id, berkas, musim? }]. Autopilot mengambil yang pertama belum dipakai (id dicatat Worker di ideDipakai:3d); habis = penulis otomatis.
 * Tanpa Gemini teks, jadi tidak bisa gagal karena servernya ramai; yang dipakai hanya jatah suara.
 */
const fs = require('fs'), I = require('./isi'), BATAS_INGAT = [6, 3, 0];
const daftar = () => { const d = I.baca('stok/keluarga.json', []); return Array.isArray(d) ? d.filter((x) => x && x.id && /^[\w-]+$/.test(x.berkas || '')) : []; };
const jalurFilm = (s) => `contoh/film-${s.berkas}.json`, ada = (s) => { try { return JSON.parse(fs.readFileSync(I.jalur(jalurFilm(s)), 'utf8')).film === true; } catch { return false; } };
/** { cerita, sisa } atau null. dipakai = id dari Worker, aktif = musim yang sedang berjalan pada hari tayangnya (episode bermusim lain ditahan, bukan dibuang). Berkas yang hilang atau rusak dilewati. */
function berikutnya(dipakai = [], aktif = []) { const sisa = daftar().filter((s) => !dipakai.includes(s.id) && (!s.musim || aktif.includes(s.musim)) && ada(s)); return sisa.length ? { cerita: { ...sisa[0], naskahFile: jalurFilm(sisa[0]) }, sisa: sisa.length - 1 } : null; }
module.exports = { berikutnya, daftar, BATAS_INGAT };
