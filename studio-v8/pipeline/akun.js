'use strict';
/**
 * Studio v8 — pipeline/akun.js: akun tujuan tiap gaya (dipakai produksi.js dan posting.js).
 * Hanya NAMA rahasia yang ditulis di sini; isinya ada di GitHub Secrets. Satir memakai nama lama tanpa akhiran.
 * Gaya yang tidak terdaftar di sini TIDAK BOLEH diposting (supaya tidak nyasar ke akun lain).
 * Menambah gaya: tambah satu baris di sini, satu entri AKUN di worker/worker.js, dan secret di kedua workflow.
 */
const AKUN = {
  satir: { nama: 'Setengah Sadar', akhiran: '' },
  senter: { nama: 'Sorot Misteri', akhiran: '_SENTER' },
  '3d': { nama: 'Benda Bercerita', akhiran: '_3D' }
};
const ambilAkun = (profil) => AKUN[profil || 'satir'] || null;

/** Kunci Gemini milik gaya itu sendiri bila sudah diisi; kalau belum, kunci bersama yang lama tetap dipakai. Kunci sendiri tidak meminjam cadangan. */
function pakaiKunciGemini(profil, env = process.env) {
  const a = ambilAkun(profil); const k = a && a.akhiran && env['GEMINI_API_KEY' + a.akhiran];
  if (!k) return false;
  env.GEMINI_API_KEY = k; delete env.GEMINI_API_KEY_CADANGAN; return true;
}
module.exports = { AKUN, ambilAkun, pakaiKunciGemini };
