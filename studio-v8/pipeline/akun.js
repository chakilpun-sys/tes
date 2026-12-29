'use strict';
/**
 * Studio v8 — pipeline/akun.js: akun tujuan tiap gaya (dipakai produksi.js dan posting.js).
 * Hanya NAMA rahasia yang ditulis di sini; isinya ada di GitHub Secrets. Satir memakai nama lama tanpa akhiran.
 * Gaya yang tidak terdaftar di sini TIDAK BOLEH diposting (supaya tidak nyasar ke akun lain).
 * Menambah akun: tambah satu baris di sini, satu entri AKUN di worker/worker.js, dan secret di kedua workflow. Gaya yang menumpang di akun lain (Satir cerita): produk/daftar.js.
 */
const { wadahDari } = require('../produk/daftar');
const AKUN = {
  satir: { nama: 'Setengah Sadar', akhiran: '' },
  senter: { nama: 'Sorot Misteri', akhiran: '_SENTER' },
  '3d': { nama: 'Pojok Bersuara', akhiran: '_3D' }
};
const ambilAkun = (profil) => AKUN[wadahDari(profil)] || null;

/** Kunci Gemini milik gaya itu sendiri bila sudah diisi; kalau belum, kunci bersama yang lama tetap dipakai. Kunci sendiri tidak meminjam cadangan. */
function pakaiKunciGemini(profil, env = process.env) {
  const a = ambilAkun(profil); const k = a && a.akhiran && env['GEMINI_API_KEY' + a.akhiran];
  if (!k) return false;
  env.GEMINI_API_KEY = k; delete env.GEMINI_API_KEY_CADANGAN; return true;
}

/**
 * Alamat Graph API Facebook. Satu-satunya tempat versinya ditulis; menggantinya cukup dari GitHub → Settings → Secrets and variables → Actions → Variables:
 * FB_GRAPH_VERSI untuk semua posting, FB_GRAPH_VERSI_UJI hanya untuk uji-video dan cek-akun. Isian yang salah bentuk diabaikan. Langkah ujinya di PERAWATAN.md.
 */
const VERSI_GRAPH = 'v25.0', VERSI_UJI = 'v25.0'; // berlaku sampai 29 Jul 2028 (v21.0 dihapus Meta 21 Jan 2027). VERSI_UJI = calon pengganti berikutnya, hanya dipakai uji-video dan cek-akun
function graphFb({ uji = false, env = process.env } = {}) {
  const sah = (v) => (/^v\d{2}\.\d$/.test(String(v || '').trim()) ? String(v).trim() : ''); return 'https://graph.facebook.com/' + ((uji && sah(env.FB_GRAPH_VERSI_UJI)) || sah(env.FB_GRAPH_VERSI) || (uji ? VERSI_UJI : VERSI_GRAPH));
}
module.exports = { AKUN, ambilAkun, wadahDari, pakaiKunciGemini, graphFb };
