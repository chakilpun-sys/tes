'use strict';
/**
 * Alur Satir cerita yang bisa dihitung kode, dibedah dari karangan tangan pilihan pemilik (gudang privat: contoh/karangan-satir/). Di sini hanya caranya menghitung, bukan isinya.
 *   unsur(ide)            -> bagian inti ide yang tidak boleh hilang: tiap kalimat inti, lalu puncaknya
 *   ukur(kalimat, ide)    -> angka-angkanya: tautan tiap kalimat ke yang sebelumnya, yang terputus, benda yang kembali, unsur yang hilang
 *   periksa(kalimat, ide) -> [masalah] kalimat perintah perbaikan; kosong = lolos
 *   nilai(kalimat, ide)   -> 0-10 (untuk tabel dan memilih versi; bukan pengganti juri)
 *   sambungan(kalimat)    -> [masalah] kalimat yang berdiri sendiri dan kata pembuka yang diulang-ulang
 *   periksaKerangka(kr, ide) -> { masalah[], berat } kerangka yang cacatnya sudah kelihatan sebelum kalimatnya ditulis
 *   rusak(kalimat, cara, giliran) -> { kalimat, sisipan[] } karangan bagus yang sengaja dirusak, bahan juri: sisip | tukar | bocor | hilang | datar
 * Kode hanya melihat kata: "jadi" dan "karena" yang asal tempel lolos di sini, dan itu bagian juri (juri-satir.js).
 */
const kecil = (s) => String(s || '').toLowerCase(), kata = (s) => kecil(s).split(/[^a-z-]+/).filter(Boolean);
const UMUM = new Set(`kamu yang dan itu ini ada dari buat sama juga cuma nggak tidak sudah udah belum masih akan bisa mau untuk pada dengan karena jadi semua orang tahu terus tapi padahal makanya soalnya akhirnya habis malah ternyata sampai kayak kali kalau baru sendiri saja aja sekali banget
langsung begini begitu siang malam pagi sore hari besok besoknya sekarang biar supaya punya pakai lebih paling dulu mana siapa apa kenapa tetap ikut sementara lalu pas eh kok kan sih ya deh dong nah lagi lama lama-lama tahu-tahu tiba-tiba menit jam kemudian minggu bulan setengah tadi satu dua tiga empat lima enam tujuh delapan sembilan
atau ke di se per jangan seperti kayaknya kelihatannya sebentar cepat rasanya datang ambil taruh lihat bilang jawab duduk jalan pulang rumah buka tutup masuk keluar habisnya katanya niatnya mulai kena udahan kita dia mereka`.split(/\s+/));
const ANGKA = 'satu dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas belas puluh ratus seratus ribu juta setengah semua'.split(' ');
const AKHIRAN = /(nya|ku|mu)$/, bersih = (w) => (w.length > 5 ? w.replace(AKHIRAN, '') : w);
/** dua kata serumpun: sama, yang satu memuat yang lain, atau potongan sama yang panjang (nyeberang, seberang) */
function serumpun(a, b) {
  if (a === b) return true; const [p, q] = a.length <= b.length ? [a, b] : [b, a]; if (p.length >= 4 && q.includes(p)) return true; if (p.length < 5) return false;
  for (let n = p.length; n >= Math.max(4, Math.ceil(p.length * 0.7)); n--) for (let i = 0; i + n <= p.length; i++) if (q.includes(p.slice(i, i + n))) return true; return false;
}
const isi = (s) => [...new Set(kata(s).map(bersih).filter((w) => w.length > 2 && !UMUM.has(w)))];
/** untuk unsur ide: angka ikut dihitung, karena "sepuluh janji" dan "jam sebelas" justru lucunya */
const isiUnsur = (s) => [...new Set(kata(s).map(bersih).filter((w) => ANGKA.includes(w) || (w.length > 2 && !UMUM.has(w))))];

const SEBAB = /(?<![a-z])(jadi|jadinya|karena|biar|supaya|soalnya|gara-gara|makanya|akhirnya|terpaksa|daripada|sampai(?! (rumah|di|ke|sana|sini|kantor|toko))|saking|berarti)(?![a-z])/, BALIK = /(?<![a-z])(tapi|malah|eh|padahal|ternyata|kok|tahu-tahu|tiba-tiba|keburu|kan|giliran)(?![a-z])/;
const BUKAN_RUJUK = /^(besok|malam|pagi|siang|sore|akhir|soal|pokok|sayang|harus|biasa|kayak|kelihatan|lusa|rasa|kata|niat|jadi|habis|pulang|maka|minggu|bulan|hari|karena)nya$/, RUJUK = /(?<![a-z])(itu|situ|sana|tadi|lagi|juga|masih|yang (?:satu|lain|lama|tadi|kedua|ketiga|baru)|semuanya)(?![a-z])/;
const rujuk = (t) => RUJUK.test(t) || kata(t).some((w) => /[a-z]{3,}nya$/.test(w) && !BUKAN_RUJUK.test(w));

function unsur(ide = {}) {
  const u = String(ide.inti || '').split(/[.?!]+\s*/).map((t) => t.trim()).filter((t) => kata(t).length > 1).map((teks) => ({ teks, kata: isiUnsur(teks) })).filter((x) => x.kata.length);
  return { inti: u, puncak: ide.puncak ? { teks: ide.puncak, kata: isiUnsur(ide.puncak) } : null };
}
const ada = (K, W) => (K.length ? K.filter((k) => W.some((w) => serumpun(k, w))).length / K.length : 1);

function ukur(kalimat, ide = {}) {
  const T = kalimat.map((k) => kecil(k.teks)), n = T.length, I = T.map(isi), t = kalimat.findIndex((k) => k.diam), p = t < 0 ? n - 2 : t;
  const tautan = T.map((x, i) => { if (!i || i === n - 1) return { jenis: 'ujung' }; const sebab = SEBAB.exec(x), balik = BALIK.exec(x), benda = I[i].filter((w) => I.slice(0, i).some((L) => L.some((y) => serumpun(w, y)))); return { jenis: sebab ? 'sebab' : balik ? 'balik' : benda.length ? 'benda' : rujuk(x) ? 'rujuk' : 'putus', ...(sebab || balik ? { kata: (sebab || balik)[0] } : {}), ...(benda.length ? { benda } : {}) }; });
  let runtun = 0, r = 0; tautan.forEach((x, i) => { if (!i || i === n - 1) return; r = ['sebab', 'balik'].includes(x.jenis) ? 0 : r + 1; runtun = Math.max(runtun, r); });
  const tengah = tautan.slice(1, -1), kembali = [...new Set(I.flatMap((L, i) => (i < n - 1 ? L.filter((w) => I.slice(0, i).some((M) => M.some((y) => serumpun(w, y)))) : [])))];
  const U = unsur(ide), W = T.map(isiUnsur), semua = W.slice(0, n - 1).flat(), angka = [...new Set(U.inti.concat(U.puncak || []).flatMap((u) => u.kata).filter((w) => ANGKA.includes(w)))];
  /* bocor: kalimat jauh sebelum puncak yang isinya sudah sama dengan kalimat puncaknya, atau dengan puncak idenya. Benda yang baru ditanam (sebagian kata saja) bukan bocor */
  const sama = (K, L, min) => K.length >= min && ada(K, L) >= 0.8, bocor = W.map((L, i) => (i < p - 1 && (sama(I[p], I[i], 2) || (U.puncak && sama(U.puncak.kata, L, 3))) ? i : -1)).filter((i) => i >= 0);
  return { n, p, tautan, putus: tautan.map((x, i) => (x.jenis === 'putus' ? i : -1)).filter((i) => i >= 0), runtun, kuat: tengah.filter((x) => ['sebab', 'balik'].includes(x.jenis)).length / Math.max(1, tengah.length), kembali, bocor, unsur: U.inti.map((u) => ({ teks: u.teks, ada: ada(u.kata, semua) })), angkaHilang: angka.filter((a) => !semua.includes(a)), angka: angka.length, puncakIde: U.puncak ? ada(U.puncak.kata, W.slice(Math.max(0, p - 1), n - 1).flat()) : null };
}

/** batas diambil dari 16 karangan tangan (paling banyak 1 kalimat terputus, 3 kalimat beruntun tanpa sebab) */
const BATAS = { putus: 1, runtun: 3, unsur: 0.4, puncak: 0.5, sekali: 2 }, potong = (s, n = 70) => { const t = String(s || '').trim(); return t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + ' dst' : t; };
function daftar(kalimat, ide) {
  const u = ukur(kalimat, ide), o = [], add = (berat, m) => o.push({ berat, m }), K = (i) => potong(kalimat[i].teks);
  if (u.putus.length > BATAS.putus) u.putus.forEach((i) => add(1.5, `kalimat ${i + 1} ("${K(i)}") tidak lahir dari kalimat sebelumnya: ganti dengan akibat dari "${K(i - 1)}"`));
  if (u.runtun > BATAS.runtun) add(2, `${u.runtun} kalimat berturut-turut cuma berjejer (terus, pas, habis itu): tiap kalimat harus terjadi gara-gara kalimat sebelumnya`);
  u.unsur.filter((x) => x.ada < BATAS.unsur).forEach((x) => add(2, `bagian ide ini hilang: "${potong(x.teks, 90)}". Masukkan lagi, itu yang membuatnya lucu`));
  if (u.puncakIde != null && u.puncakIde < BATAS.puncak) add(4, `puncaknya bukan puncak ide lagi: harus "${potong(ide.puncak, 90)}"`);
  if (u.angkaHilang.length > 1 && u.angkaHilang.length > u.angka / 2) add(1, `angka dari ide hilang (${u.angkaHilang.join(', ')}): pakai lagi, angkanya bagian dari lucunya`);
  u.bocor.forEach((i) => add(4, `kalimat ${i + 1} ("${K(i)}") sudah membocorkan puncaknya: buang atau samarkan`));
  if (!u.kembali.length) add(1.5, 'tidak ada benda yang dipakai lagi: benda dari kalimat awal harus kembali di puncak atau sesudahnya');
  return { u, o };
}
const periksa = (kalimat, ide) => daftar(kalimat, ide).o.map((x) => x.m), nilai = (kalimat, ide) => +Math.max(0, 10 - daftar(kalimat, ide).o.reduce((a, x) => a + x.berat, 0)).toFixed(1);

// ---------------------------------------------------------------- kata sambung
/** Batas dari 16 karangan tangan: paling banyak satu kalimat tanpa kata sambung (di depan atau di tengahnya); kata pembuka yang sama paling banyak dua kali dan tidak pernah berturut-turut. */
const TENGAH = /(?<![a-z])(tapi|padahal|jadi|jadinya|karena|soalnya|biar|supaya|terus|sampai|malah|ternyata|eh|kok|makanya|akhirnya|pas|sambil|kalau|daripada|gara-gara|tahu-tahu|tiba-tiba|keburu|begitu|habis|baru)(?![a-z])/;
function sambungan(kalimat) {
  const S = require('./mutu-satir').SAMBUNG, T = kalimat.map((k) => kecil(k.teks).trim()), n = T.length, buka = T.map((t, i) => (i && i < n - 1 ? (S.exec(t) || [''])[0] : '')), lepas = T.map((t, i) => (i && i < n - 1 && !buka[i] && !TENGAH.test(t) ? i : -1)).filter((i) => i >= 0), o = [];
  if (lepas.length > 1) lepas.forEach((i) => o.push(`kalimat ${i + 1} ("${potong(kalimat[i].teks)}") berdiri sendiri: sambungkan ke kalimat sebelumnya dengan kata yang cocok (jadi, tapi, soalnya, biar, eh, padahal, ternyata, pas, baru)`));
  for (const w of new Set(buka.filter(Boolean))) { const j = buka.map((x, i) => (x === w ? i : -1)).filter((i) => i >= 0), dekat = j.find((i) => j.includes(i - 1)); if (dekat || j.length > 2) o.push(`kalimat ${(dekat || j[2]) + 1} diawali "${w}" lagi (${j.length} kalimat): pakai kata sambung lain yang cocok`); }
  return o;
}

// ---------------------------------------------------------------- kerangka
/** kr = { langkah:[{ no, tempat, waktu, kejadian, karena, sebab, benda[], repot }], puncak, dugaan?, akhir }. karena = nomor langkah penyebabnya, dugaan = yang disangka penonton tepat sebelum puncak */
function periksaKerangka(kr, ide = {}) {
  const L = Array.isArray(kr && kr.langkah) ? kr.langkah : [], m = [], n = L.length; let berat = 0; const add = (b, x) => { berat += b; m.push(x); }; if (n < 6) return { masalah: ['kerangkanya belum lengkap'], berat: 99 }; const p = Math.min(n, Math.max(1, Number(kr.puncak) || n)) - 1;
  if (n < 8 || n > 10) add(1, `${n} langkah, sasarannya 8 sampai 10`); if (p < n * 0.6) add(2, `puncaknya terlalu awal (langkah ${p + 1} dari ${n})`); if (n - 1 - p > 2) add(1, 'sesudah puncak paling banyak dua langkah');
  /* sebab yang cuma urutan waktu bukan sebab; dua langkah berturut-turut boleh punya penyebab yang sama (daftar atau tumpukan) */
  L.forEach((l, i) => { if (!i) return; const k = Number(l.karena) || 0, s = kecil(l.sebab), kosong = isi(s).length < 1 || /^(terus|habis itu|lalu|kemudian|setelah itu|sesudah itu|selanjutnya|urutan|lanjut)/.test(s); if (k < 1 || k > i || kosong) add(1.5, `langkah ${i + 1} ("${potong(l.kejadian)}") tidak punya penyebab di langkah sebelumnya`); else if (i + 1 - k > 3 && i !== p) add(0.7, `langkah ${i + 1} penyebabnya terlalu jauh (langkah ${k})`); });
  const R = L.map((l) => Math.max(0, Math.min(5, Number(l.repot) || 0))), naik = R.slice(1, p + 1).filter((x, i) => x > Math.max(...R.slice(0, i + 1))).length; if (naik < 3) add(1.5, `keadaannya tidak makin repot (${R.join(' ')}): naikkan bertahap sampai puncak`); for (let i = 1; i <= p; i++) if (R[i] < R[i - 1] - 1) { add(0.7, `langkah ${i + 1} malah lebih ringan dari langkah ${i}`); break; }
  const kal = L.map((l, i) => ({ teks: `${l.kejadian}`, ...(i === p ? { diam: true } : {}) })).concat({ teks: '' }), { u } = daftar(kal, ide);
  u.unsur.filter((x) => x.ada < BATAS.unsur).forEach((x) => add(2, `bagian wajib ini hilang: "${potong(x.teks, 90)}"`)); if (u.puncakIde != null && u.puncakIde < BATAS.puncak) add(4, `puncaknya harus "${potong(ide.puncak, 90)}"`); u.bocor.forEach((i) => add(3, `langkah ${i + 1} sudah membocorkan puncaknya`)); if (u.angkaHilang.length > 1 && u.angkaHilang.length > u.angka / 2) add(1, `angka ini hilang: ${u.angkaHilang.join(', ')}`);
  const semua = L.map((l) => [].concat(l.benda || []).map((b) => kecil(b).trim()).filter(Boolean)), teks = L.map((l) => kecil(l.kejadian)), wajib = kecil(`${ide.inti} ${ide.puncak}`), sekali = [...new Set(semua.flat())].filter((b) => !kata(b).some((w) => w.length > 2 && wajib.includes(bersih(w))) && semua.filter((S) => S.includes(b)).length < 2 && teks.filter((t) => kata(b).some((w) => w.length > 2 && t.includes(bersih(w)))).length < 2); if (sekali.length > BATAS.sekali) add(1, `terlalu banyak benda yang cuma lewat (${sekali.slice(0, 5).join(', ')}): pakai lagi benda yang sudah ada`);
  const dg = isiUnsur(kr.dugaan); if (dg.length > 1 && ada(dg, isiUnsur(L[p].kejadian)) >= 0.8) add(1, `yang disangka penonton sama dengan puncaknya, jadi tidak ada kejutan: langkah sebelum puncak harus mengarah ke sangkaan lain`);
  return { masalah: m, berat: +berat.toFixed(1), repot: R };
}

// ---------------------------------------------------------------- versi rusak untuk juri
const CARA = { sisip: 'tiga kalimat tengah diganti kejadian yang tidak ada hubungannya', tukar: 'urutan sebab dan akibatnya diacak', bocor: 'puncaknya diceritakan di awal', hilang: 'puncaknya diganti kejadian biasa', datar: 'sebabnya dibuang, tinggal urutan kejadian' };
/** kejadian biasa yang tidak berakibat apa-apa: bentuk yang dipakai penulis otomatis kalau kehabisan ide */
const LEWAT = ['Terus kamu ke dapur, naruh piring.', 'Pas buka laci, isinya cuma sendok.', 'Habis itu kamu duduk di kursi sebentar.', 'Terus kamu lihat keluar jendela sebentar.', 'Pas lewat ruang tamu, TV-nya lagi nyala.', 'Terus kamu rapiin bantal di sofa.', 'Habis itu kamu minum teh hangat.', 'Pas di teras, ada kucing lewat.', 'Terus kamu ngecek jam di dinding.', 'Habis itu kamu nyalain kipas angin.', 'Pas mau duduk, kamu geser kursinya sedikit.', 'Terus kamu cuci tangan di kamar mandi.', 'Habis itu kamu buka gorden kamar.', 'Terus kamu dengerin lagu sebentar.'];
const LEPAS = /^(jadi|karena|biar|supaya|soalnya|tapi|eh|padahal|ternyata|akhirnya|makanya|gara-gara|tahu-tahu|tiba-tiba|terus|pas|habis itu|sementara itu|besoknya|malamnya|paginya|lama-lama|\S+ (menit|jam|hari) kemudian),?\s+/i;
function rusak(kalimat, cara, giliran = 0) {
  const K = kalimat.map(({ teks, tempat, waktu, diam }) => ({ teks, tempat, ...(waktu ? { waktu } : {}), ...(diam ? { diam } : {}) })), n = K.length, t = K.findIndex((k) => k.diam), p = t < 0 ? n - 2 : t, g = Math.abs(Math.floor(giliran)), semua = isi(K.map((k) => k.teks).join(' ')), lewat = LEWAT.filter((x) => !isi(x).some((w) => semua.some((y) => serumpun(w, y)))), L = lewat.length >= 4 ? lewat : LEWAT;
  if (cara === 'sisip') { const bisa = K.map((_, i) => i).filter((i) => i >= 2 && i < p), jml = Math.min(3, bisa.length), awal = g % (bisa.length - jml + 1), kena = bisa.slice(awal, awal + jml); kena.forEach((i, j) => { K[i].teks = L[(g * 3 + j) % L.length]; }); return { kalimat: K, sisipan: kena.map((i) => i + 1) }; }
  if (cara === 'tukar') { const a = K.slice(1, n - 1), b = a.map((_, i) => a[(i * 3 + 2 + (g % 2)) % a.length]), sah = new Set(b).size === a.length ? b : [...a.slice(Math.ceil(a.length / 2)).reverse(), ...a.slice(0, Math.ceil(a.length / 2)).reverse()]; return { kalimat: [K[0], ...sah, K[n - 1]], sisipan: [] }; }
  if (cara === 'bocor') { const { diam, ...x } = K[p]; const y = { ...x, tempat: K[0].tempat, teks: `Ternyata, ${x.teks.replace(LEPAS, '').replace(/^\w/, (c) => c.toLowerCase())}` }; return { kalimat: [K[0], y, ...K.slice(1)], sisipan: [2] }; }
  if (cara === 'hilang') { K[p].teks = L[g % L.length]; for (let i = p + 1; i < n - 1; i++) K[i].teks = L[(g + i) % L.length]; return { kalimat: K, sisipan: [p + 1] }; }
  return { kalimat: K.map((k, i) => (!i || i === n - 1 ? k : { ...k, teks: `${['Terus', 'Habis itu', 'Pas itu'][i % 3]} ${k.teks.replace(LEPAS, '').replace(LEPAS, '').replace(/^\w/, (c) => c.toLowerCase())}`.replace(/,\s*(padahal|soalnya|biar|jadi|eh|kan|sampai)\b.*$/i, '.') })).filter((_, i) => !i || i >= n - 2 || i % 4 !== 2), sisipan: [] };
}
module.exports = { BATAS, CARA, LEWAT, unsur, ukur, periksa, nilai, sambungan, periksaKerangka, rusak, isi, isiUnsur, serumpun };
