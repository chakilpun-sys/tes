'use strict';
/**
 * Juri cerita keluarga yang DIKALIBRASI. Penyunting yang menilai karyanya sendiri memberi 10/10 pada naskah yang belum layak (uji 25 Des 2026), jadi penilaian dipisah:
 *   - juri membaca TIGA naskah tanpa diberi tahu mana yang mana: naskah baru, satu patokan bagus (buatan tangan, bernilai 9), satu patokan buruk (bernilai 4,5). Urutannya diacak.
 *   - nilai naskah baru dibaca relatif terhadap kedua patokan. Juri yang tidak bisa membedakan patokan bagus dari yang buruk (misalnya memberi 10 untuk semuanya) TIDAK SAH: jawabannya dibuang.
 *   - juri wajib menunjuk kalimat terlemah naskah baru dengan nomor DAN kutipannya; kutipan yang tidak ada di kalimat itu tidak dihitung. Tanpa minimal tiga penunjukan yang benar, penilaiannya tidak sah.
 * Patokan ada di gudang privat (contoh/patokan-juri.json dan contoh/film-telinga.json). Kalau patokan buruknya tidak ada, dibuat dari patokan bagus yang dirusak (rusakkan()).
 */
const G = require('./gaya-keluarga'), kecil = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(), rapi = (s, n = 300) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
const ASPEK = { jelas: 'sekali dengar langsung paham siapa berbuat apa, kapan, dan kenapa', sebab: 'tiap kejadian akibat dari yang sebelumnya; tidak ada yang tiba-tiba', suara: 'penceritanya punya sikap, kebiasaan, dan keluhan sendiri; bukan laporan "dia ke sana, terus dia begini"', lucu: 'lucunya dari kelakuan dan alasan orangnya, disampaikan datar; bukan dijelaskan', kejutan: 'akhirnya tidak tertebak tetapi masuk akal, petunjuknya sudah ada di awal, tidak bocor duluan', akhir: 'ceritanya selesai dan putaran terakhirnya mengulang awal dengan lucu', tampak: 'tiap kalimat bisa dibayangkan gambarnya: ada orang yang berbuat sesuatu atau benda yang kelihatan' };
const LULUS = { nilai: 7.5, aspek: 5.5, jarak: 2, tunjuk: 3 }, NILAI = { baik: 9, buruk: 4.5 };

/** patokan bagus dijadikan buruk: pecahannya disambung jadi laporan, kata sambungnya disamakan, sebab-akibatnya dilubangi */
function rusakkan(kal) { return kal.filter((_, i) => i % 4 !== 2).map((k, i) => ({ siapa: k.siapa || '', teks: k.siapa ? k.teks : `${i % 2 ? 'Terus' : 'Habis itu'} ${k.teks.replace(/^(terus|habis itu|nah|padahal|soalnya|makanya|ternyata|akhirnya|tapi|jadi|untung|sampai),?\s+/i, '').replace(/[.,?!]+\s+/g, ' ').toLowerCase()}` })); }
/** { baik: {kalimat}, buruk: {kalimat} } atau null bila gudang tidak terbaca */
function patokan(giliran = 0) {
  const isi = require('./isi'); let p = null; try { p = isi.baca('contoh/patokan-juri.json', null); } catch { p = null; } const buruk = ((p && p.buruk) || []).filter((x) => x && Array.isArray(x.kalimat)), baik = G.CONTOH_BAIK.slice(0, 2).map(G.bacaContoh).filter(Boolean);
  if (!baik.length) return null; const b = baik[giliran % baik.length]; return { baik: b, buruk: buruk.length ? buruk[giliran % buruk.length] : { pencerita: b.pencerita, kalimat: rusakkan((baik[(giliran + 1) % baik.length] || b).kalimat), buatan: true } };
}
const URUT = [['baru', 'baik', 'buruk'], ['buruk', 'baru', 'baik'], ['baik', 'buruk', 'baru'], ['buruk', 'baik', 'baru'], ['baru', 'buruk', 'baik'], ['baik', 'baru', 'buruk']];
const tulis = (n) => `(pencerita: ${n.pencerita || 'benda di rumah'})\n${n.kalimat.map((k, i) => `${i + 1}. ${k.siapa ? `[${k.siapa}] ` : ''}${k.teks}`).join('\n')}`;
/** perintah juri. bahan = { kalimat, pencerita }; urut = salah satu URUT. Kejutannya ikut ditulis hanya untuk dicek apakah bocor, tanpa menyebut naskah mana */
function mintaJuri(baru, pt, urut) {
  const isi = { baru, baik: pt.baik, buruk: pt.buruk }, huruf = 'ABC';
  return `Kamu juri lomba naskah komedi keluarga yang terkenal pelit nilai. Kamu mewakili penonton dewasa yang mendengar SEKALI sambil rebahan, dan gampang pindah video.

${urut.map((u, i) => `NASKAH ${huruf[i]} ${tulis(isi[u])}`).join('\n\n')}

NILAI tiap naskah 1-10 untuk: ${Object.entries(ASPEK).map(([a, b]) => `${a} (${b})`).join('; ')}.
UKURAN: 9 = mau ditonton ulang dan dikirim ke keluarga; 7 = enak diikuti, ada satu dua yang lucu; 5 = paham ceritanya tetapi datar, seperti laporan; 3 = bingung. Ketiga naskah ini mutunya BERBEDA; nilai yang sama untuk semuanya berarti kamu tidak membaca.
Lalu untuk TIAP naskah tunjuk kalimat yang paling lemah: nomornya, kutipan persis 3-6 kata dari kalimat itu, kenapa lemah, dan usul gantinya (pendek, bahasa rumah). Paling sedikit empat kalimat per naskah.
Jawab JSON: {"A":{"nilai":{${Object.keys(ASPEK).map((a) => `"${a}":0`).join(',')}},"lemah":[{"no":0,"kutip":"","kenapa":"","usul":""}]},"B":{...},"C":{...}}`;
}
const rata = (n) => Object.keys(ASPEK).reduce((a, k) => a + n[k], 0) / Object.keys(ASPEK).length;
/** jawaban juri -> { sah, sebab, nilai (skala patokan), aspek, mentah, lemah: [{ no, m }], lolos } */
function bacaJuri(j, baru, urut) {
  const tidak = (sebab) => ({ sah: false, sebab, lolos: false, lemah: [] }); if (!j || typeof j !== 'object') return tidak('jawaban kosong'); const H = {};
  for (let i = 0; i < 3; i++) { const x = j['ABC'[i]] || j['NASKAH ' + 'ABC'[i]] || {}, n = {}; for (const a of Object.keys(ASPEK)) { const v = Number((x.nilai || {})[a]); if (!(v >= 1 && v <= 10)) return tidak(`nilai ${a} naskah ${'ABC'[i]} tidak ada`); n[a] = v; } H[urut[i]] = { n, r: rata(n), lemah: [].concat(x.lemah || []) }; }
  const { baru: b, baik, buruk } = H, jarak = baik.r - buruk.r, mentah = { baru: +b.r.toFixed(1), baik: +baik.r.toFixed(1), buruk: +buruk.r.toFixed(1) };
  if (jarak < LULUS.jarak) return { ...tidak(`juri tidak bisa membedakan patokan bagus (${mentah.baik}) dari patokan buruk (${mentah.buruk})`), mentah };
  const lemah = []; for (const x of b.lemah) { const no = Number(x && x.no) - 1, k = baru.kalimat[no], q = kecil(x && x.kutip); if (!k || q.split(' ').length < 2 || !kecil(k.teks).includes(q) || !rapi(x.kenapa)) continue; if (!lemah.some((y) => y.no === no)) lemah.push({ no, m: `kata juri: ${rapi(x.kenapa, 160)}${rapi(x.usul) ? `. Usul: "${rapi(x.usul, 120)}"` : ''}`, jenis: 'juri' }); }
  if (lemah.length < LULUS.tunjuk) return { ...tidak(`juri tidak menunjuk kalimatnya (${lemah.length} penunjukan yang benar, seharusnya ${LULUS.tunjuk})`), mentah };
  /* skala patokan: nilai baru dibaca di antara patokan buruk (4,5) dan patokan bagus (9) */
  const skala = (v, lo, hi) => NILAI.buruk + ((v - lo) / Math.max(1, hi - lo)) * (NILAI.baik - NILAI.buruk), nilai = +Math.min(10, skala(b.r, buruk.r, baik.r)).toFixed(1), aspek = {}; for (const a of Object.keys(ASPEK)) aspek[a] = b.n[a];
  const kurang = Object.keys(ASPEK).filter((a) => b.n[a] < LULUS.aspek); return { sah: true, sebab: '', nilai, aspek, mentah, lemah, kurang, lolos: nilai >= LULUS.nilai && !kurang.length };
}
module.exports = { ASPEK, LULUS, NILAI, URUT, patokan, rusakkan, mintaJuri, bacaJuri };
