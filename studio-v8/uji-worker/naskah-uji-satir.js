'use strict';
// Cerita UJI untuk penulis Satir cerita (bukan stok, tidak pernah dijadikan video): jawaban yang benar dari Gemini tiruan. Dipakai uji-worker/penulis-satir.js.
const e = (saat, apa, x = {}) => ({ ...(saat ? { saat } : {}), apa, ...x }), g = (saat, jadi) => e(saat, 'gaya', { jadi });
const TEKS = { judul: 'Jemuran salah cuaca', sorot: 'cuaca', caption: 'Diangkat panas, dijemur hujan.', kalimat: [
  { teks: 'Kamu jemur baju, langitnya cerah banget.', tempat: 'teras', waktu: 'pagi', kelihatan: 'baju di gantungan', puncak: false },
  { teks: 'Terus kamu rebahan sebentar, sambil lihat HP.', tempat: 'kamar', waktu: 'pagi', kelihatan: 'rebahan pegang HP' },
  { teks: 'Baru lima menit, kok suaranya kayak hujan.', tempat: 'kamar', waktu: 'pagi', kelihatan: 'jam bergerak, kaget' },
  { teks: 'Jadi kamu lari keluar, bajunya diangkat semua.', tempat: 'teras', waktu: 'pagi', kelihatan: 'hujan, baju diangkat' },
  { teks: 'Eh, begitu diangkat, hujannya malah berhenti.', tempat: 'teras', waktu: 'pagi', kelihatan: 'cerah lagi' },
  { teks: 'Karena kesal, bajunya kamu jemur lagi.', tempat: 'teras', waktu: 'pagi', kelihatan: 'baju ditaruh lagi di gantungan' },
  { teks: 'Habis itu kamu nonton, biar nggak kepikiran.', tempat: 'ruang_tamu', waktu: 'siang', kelihatan: 'duduk, TV nyala' },
  { teks: 'Sorenya hujan beneran, kamu udah ketiduran di sofa.', tempat: 'ruang_tamu', waktu: 'sore', kelihatan: 'tertidur' },
  { teks: 'Besoknya, yang kering cuma baju yang kamu pakai.', tempat: 'lemari', waktu: 'pagi', kelihatan: 'kursi kosong', puncak: true },
  { teks: 'Mumpung pagi ini panas,', tempat: 'teras', waktu: 'pagi' }
] };
const GAMBAR = [
  { no: 1, awal: [e('', 'muncul', { benda: 'kaos', di: 'gantungan' }), e('', 'muncul', { benda: 'celana', di: 'gantungan' })], kejadian: [g('cerah', 'bangga')], tekan: ['cerah'] },
  { no: 2, awal: [e('', 'sikap', { jadi: 'duduk' })], kejadian: [e('lihat', 'hp', { layar: 'video', benda: 'kucing', teks: 'Kucing pinter' }), g('rebahan', 'senang')] },
  { no: 3, kejadian: [e('', 'hp_tutup'), e('lima', 'jam', { dari: '07.00', ke: '07.05' }), g('hujan', 'kaget')], tekan: ['hujan'] },
  { no: 4, awal: [e('', 'cuaca', { jadi: 'hujan' })], kejadian: [e('diangkat', 'pegang', { benda: 'kaos', dari: 'gantungan' }), e('semua', 'hilang', { di: 'gantungan' }), g('lari', 'panik')] },
  { no: 5, kejadian: [e('hujannya', 'cuaca', { jadi: 'cerah' }), g('berhenti', 'kesal')], tekan: ['berhenti'] },
  { no: 6, kejadian: [e('jemur', 'lepas', { ke: 'gantungan' }), e('lagi', 'muncul', { benda: 'celana', di: 'gantungan' }), g('lagi', 'lelah')] },
  { no: 7, awal: [e('', 'sikap', { jadi: 'duduk' })], kejadian: [e('nonton', 'buka', { apa_yang: 'tv' }), g('nonton', 'senang')] },
  { no: 8, kejadian: [e('hujan', 'tanda', { jenis: 'zzz' }), e('ketiduran', 'tutup', { apa_yang: 'tv' }), g('ketiduran', 'lelah')] },
  { no: 9, awal: [e('', 'buka', { apa_yang: 'lemari' })], kejadian: [e('kering', 'kosong', { benda: 'kaos', di: 'kursi' }), g('pakai', 'tepuk_jidat')], tekan: ['pakai'] }
];
module.exports = { TEKS, GAMBAR };
