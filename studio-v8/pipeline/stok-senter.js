'use strict';
/**
 * Stok cerita Senter siap produksi (naskah + arahan gambar), ditulis tangan. Urutan di sini = urutan produksi.
 * Studio mengambil yang pertama belum dipakai (id dicatat Worker di ideDipakai:senter). Habis = kembali ke penulis Gemini.
 * Menambah: taruh contoh/naskah-manual-<berkas>.txt dan .adegan.json, lalu tambah satu baris di sini. Bagian series harus berurutan.
 * seri: { nama: judul bagian pertama, ke, dari } -> tanda "Bagian 2" ±3 detik di awal, "Bersambung..." / "Tamat" di akhir, dan urutan tayang dijaga Worker.
 */
const T = ['sorotmisteri', 'ceritahoror', 'ceritaseram', 'horor', 'ceritamalam'];
const BAWAAN = [
  { id: 'stok-sudah-tidur', berkas: 'sudah-tidur', judul: 'Kak, Sudah Tidur? | Sorot Misteri', caption: 'Kalau malam ini dia tanya lagi, kamu jawab atau diam?', tagar: T },
  { id: 'stok-piring-1', berkas: 'piring-1', judul: 'Piring Bapak | Sorot Misteri', caption: 'Bapak kidal. Jadi, yang makan di meja itu siapa? Sambungannya: Lubang Kunci.', tagar: T, seri: { nama: 'Piring Bapak', ke: 1, dari: 3 } },
  { id: 'stok-piring-2', berkas: 'piring-2', judul: 'Lubang Kunci, Lanjutan Piring Bapak | Sorot Misteri', caption: 'Lanjutan dari Piring Bapak. Sambungannya: Sendok Kiri.', tagar: T, seri: { nama: 'Piring Bapak', ke: 2, dari: 3 } },
  { id: 'stok-piring-3', berkas: 'piring-3', judul: 'Sendok Kiri, Akhir Piring Bapak | Sorot Misteri', caption: 'Akhir dari Piring Bapak. Menurutmu, yang terakhir itu siapa?', tagar: T, seri: { nama: 'Piring Bapak', ke: 3, dari: 3 } },
  { id: 'stok-dua-ketukan', berkas: 'dua-ketukan', judul: 'Dua Ketukan | Sorot Misteri', caption: 'Satu ketukan terakhir itu dari siapa?', tagar: T },
  { id: 'stok-ayah-pulang', berkas: 'ayah-pulang', judul: 'Ayah Sudah Pulang | Sorot Misteri', caption: 'Terus, yang digendong itu siapa?', tagar: T },
  { id: 'stok-adik-1', berkas: 'adik-1', judul: 'Adik Pulang | Sorot Misteri', caption: 'Adikku yang asli yang mana? Sambungannya: Jangan Dibuka.', tagar: T, seri: { nama: 'Adik Pulang', ke: 1, dari: 3 } },
  { id: 'stok-adik-2', berkas: 'adik-2', judul: 'Jangan Dibuka, Lanjutan Adik Pulang | Sorot Misteri', caption: 'Lanjutan dari Adik Pulang. Sambungannya: Ujung Baju.', tagar: T, seri: { nama: 'Adik Pulang', ke: 2, dari: 3 } },
  { id: 'stok-adik-3', berkas: 'adik-3', judul: 'Ujung Baju, Akhir Adik Pulang | Sorot Misteri', caption: 'Akhir dari Adik Pulang. Malam ini, cek ujung bajumu.', tagar: T, seri: { nama: 'Adik Pulang', ke: 3, dari: 3 } },
  { id: 'stok-klakson', berkas: 'klakson', judul: 'Klakson Bapak | Sorot Misteri', caption: 'Kalau klaksonnya bunyi di depan rumahmu, kamu buka pagar?', tagar: T },
  { id: 'stok-cucu-kelima', berkas: 'cucu-kelima', judul: 'Cucu Kelima | Sorot Misteri', caption: 'Kalau kamu yang tidur paling pinggir, berani menoleh?', tagar: T }
];
/** daftar di repo privat (stok/senter.json) menggantikan daftar di atas bila ada */
const STOK = require('./isi').baca('stok/senter.json', BAWAAN);
const BATAS_INGAT = 10;
/** Cerita berikutnya dan sisa sesudahnya. dipakai = daftar id dari Worker. */
function berikutnya(dipakai = []) { const sisa = STOK.filter((s) => !dipakai.includes(s.id)); return sisa.length ? { cerita: sisa[0], sisa: sisa.length - 1 } : null; }
const cari = (berkas) => STOK.find((s) => `contoh/naskah-manual-${s.berkas}.txt` === String(berkas));
module.exports = { STOK, BATAS_INGAT, berikutnya, cari };
