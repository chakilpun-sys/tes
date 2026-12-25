'use strict';
/**
 * Studio v8 — produk/daftar.js: semua produk (jenis video) dan wadah (akun) yang ditempatinya.
 *   kunci  = nama yang tertulis di catatan video, KV, gudang, dan secret. JANGAN diganti, walau nama tampilnya berubah.
 *   tampil = nama untuk pemilik.   folder = produk/<folder>/produk.js.   wadah = nama akun di pipeline/akun.js dan AKUN di worker/worker.js ('satir' = akun utama).
 * Satu wadah boleh diisi beberapa produk. Menambah produk: satu folder + satu baris di sini + satu baris PRODUK di worker.js bila wadahnya bukan namanya sendiri.
 * Uji: node uji-worker/wadah.mjs (daftar ini, akun.js, dan Worker harus sepakat).
 */
const PRODUK = {
  satir: { tampil: 'Satir', folder: 'satir', wadah: 'satir' },
  satir_cerita: { tampil: 'Satir cerita', folder: 'satir-cerita', wadah: 'satir' },
  senter: { tampil: 'Senter', folder: 'senter', wadah: 'senter' },
  '3d': { tampil: 'Keluarga Karin', folder: 'karin', wadah: '3d' }
};
/** Wadah satu gaya. Gaya percobaan yang tidak terdaftar (benda, bayang, hantu) memakai namanya sendiri, dan nama itu tidak punya akun, jadi tetap ditolak saat posting. */
const wadahDari = (profil) => (Object.hasOwn(PRODUK, profil || 'satir') ? PRODUK[profil || 'satir'].wadah : profil);
/** Isi lengkap satu produk. Berkasnya baru dibaca saat diminta, supaya posting tidak ikut memuat mesin gambar. */
const ambilProduk = (profil) => { const p = profil || 'satir'; return Object.hasOwn(PRODUK, p) ? { kunci: p, ...PRODUK[p], ...require('./' + PRODUK[p].folder + '/produk') } : null; };
module.exports = { PRODUK, wadahDari, ambilProduk };
