'use strict';
/**
 * Bobot jenis pembuka (kalimat 1) Satir harian. setelan.hook = { jenis, bobot }: bobot 0-100 = berapa dari 100 video yang diminta memakai jenis itu, sisanya tetap bebas.
 * Diisi Worker (belajar mingguan) hanya sesudah ada bukti dari angka penonton. Tanpa setelan ini perintah penulis tidak berubah satu huruf pun dan tidak ada angka acak yang terpakai.
 * Nama jenisnya sama dengan jenisHook() di worker.js. Uji: node uji-worker/hook.js
 */
const JENIS = {
  kamu: 'langsung menyapa penonton dengan "kamu", tentang kelakuan atau barang miliknya',
  angka: 'menyebut satu angka yang mengejutkan (hanya angka dari FAKTA, atau hitungan kecil sehari-hari)',
  nyata: 'pernyataan pendek yang ironis, tanpa menyapa penonton dan tanpa bertanya'
};
/** Perintah untuk video ini, atau '' */
function arahHook(setelan = {}, acak = Math.random) { const h = setelan.hook, b = h ? Number(h.bobot) : 0; return h && Object.hasOwn(JENIS, h.jenis) && b > 0 && acak() * 100 < b ? JENIS[h.jenis] : ''; }
module.exports = { JENIS, arahHook };
