'use strict';
/**
 * Pemeriksa MUTU cerita Sorot Misteri yang bisa dihitung kode (tanpa Gemini): tanaman yang dibalik, kalimat pengisi, kalimat berulang, bagian series yang tidak membawa hal baru.
 *   satu(kalimat, ops)     -> [masalah]          satu cerita
 *   seri([kalimat, ...])   -> [[masalah], ...]   tiap bagian, termasuk dibandingkan dengan bagian sebelumnya
 *   bahasa(kalimat)        -> [catatan]          benda yang diulang canggung, kata kerja aku yang tidak lisan (diperbaiki bila sempat, tidak menahan)
 *   rancangan(R)           -> [catatan]          bagian yang belum punya fakta baru
 *   juri(jawaban, batas)   -> { rendah, masalah } nilai di bawah batas, tanaman yang tidak dibayar, fakta kosong
 * Masalah di sini diperbaiki dulu; yang tetap tersisa membuat videonya ditahan untuk ditonton. Patokannya: semua cerita yang sudah diterima pemilik 0 tuduhan (uji-worker/mutu-cerita.js).
 */
const { polos, penutur } = require('./gambar-sorot');
const kata = (s) => String(s || '').trim().split(/\s+/).filter(Boolean), kecil = (t) => polos(t).toLowerCase().replace(/[^a-z ,]+/g, '').trim();
const UMUM = new Set('yang dan terus tapi jadi padahal lagi sudah belum tidak bukan ada aku dia itu ini dari sampai waktu habis satu dua tiga masih cuma juga sama kalau tiap selalu pelan sekali semua biar buat supaya untuk dengan sangat banget baru tadi sejak malam pas lalu saja masuk'.split(' ')), SAMA = { aroma: 'bau', wangi: 'bau', harum: 'bau', nafas: 'napas' };
const akar = (t) => new Set(kecil(t).replace(/,/g, ' ').split(' ').filter((w) => w.length > 2 && !UMUM.has(w)).map((w) => w.replace(/^(meng|mem|men|me|ber|ter|di|ke|ku)(?=[a-z]{4})/, '').replace(/(?<=[a-z]{3})(nya|ku|mu)$/, '').replace(/(?<=[a-z]{4})(kan|an|i)$/, '')).map((w) => (SAMA[w] || w).slice(0, 5)));
const irisan = (A, B) => [...A].filter((x) => B.has(x));
/** Kemiripan dua kalimat, 0 sampai 1, dari akar kata yang bermakna. */
const mirip = (a, b) => { const A = akar(a), B = akar(b), n = irisan(A, B).length; return n ? n / (A.size + B.size - n) : 0; };

// ---------------------------------------------------------------- kalimat pengisi: cuma suasana, badan, atau sifat benda, tanpa kejadian baru
const SIFAT = 'panas|hangat|dingin|manis|harum|wangi|pelan|keras|lembut|teratur|jelas|mengepul|menyengat|gelap|terang|redup|sepi|sunyi|hening|samar|berat|serak|parau';
const PENGISI = [
  /^(?:(?:terus|habis itu|malam itu|di (?:sana|luar|dalam)|semua(?:nya)?|suasana(?:nya)?|udara|hawa(?:nya)?|ruangan|malam)[ ,]+)?(?:[a-z ]{0,30}(?:terasa|jadi|makin) )?(?:sangat |makin )?(?:gelap|sepi|sunyi|hening|dingin|senyap)(?: sekali| banget)?$/,
  /^(?:terus |jadi )?(?:napas|nafas|lutut|badan|tubuh|jantung|tangan|kaki|jari|bulu kuduk|tengkuk|keringat|dada|langkah|mulut)(?:ku)?(?: \w+){0,2} (?:kutahan|tertahan|lemas|memburu|kaku|gemetar|dingin|berdebar|terhenti|membeku|sesak|berhenti)(?: \w+)?$/,
  new RegExp(`^(?:terus |padahal )?[a-z]+nya(?: (?:masih|sangat|terdengar|terasa|tercium|makin|juga|tetap|berdentang|mengepul|berbunyi))*(?: (?:${SIFAT}))+(?: sekali| banget| lagi)?$`),
];
const pengisi = (t) => !penutur(t) && kata(polos(t)).length <= 8 && PENGISI.some((r) => r.test(kecil(t)));
const BATAS_PENGISI = 2;

// ---------------------------------------------------------------- tanaman: sifat benda yang disebut di awal tidak boleh dibalik di akhir
const LAWAN = [[/(?<![a-z])(hangat|panas|anget)(?![a-z])/, /(?<![a-z])(dingin|beku)(?![a-z])/], [/(?<![a-z])(wangi|harum)(?![a-z])/, /(?<![a-z])(busuk|apek|amis)(?![a-z])/]];
/** badan orang boleh berubah (tangan yang biasanya hangat jadi dingin memang kejanggalannya) */
const BADAN = /^(tang|jari|kaki|bada|tubu|pipi|dahi|kuli|lehe|pungg|telap|peluk|gengg|napas|mulut|rambu)/, ORANG = akar('adik ibu bapak ayah nenek kakek kakak istri teman anak orang tetangga kata');
const benda = (t) => new Set([...akar(t)].filter((x) => !BADAN.test(x) && !ORANG.has(x) && !/^(hanga|panas|dingi|wangi|harum|bau|sekal|kos|rumah|kamar)$/.test(x)));
function dibalik(K) {
  const m = [], akhir = K.slice(-4); K.slice(0, Math.ceil(K.length * 0.4)).forEach((t, i) => LAWAN.forEach((p) => [[p[0], p[1]], [p[1], p[0]]].forEach(([a, b]) => {
    const s = kecil(t).match(a); if (!s || m.length) return; const x = akhir.findIndex((z) => b.test(kecil(z)) && !a.test(kecil(z)) && irisan(benda(t), benda(z)).length); if (x < 0 || akhir.some((z) => a.test(kecil(z)))) return;
    m.push(`tanaman dibalik: kalimat ${i + 1} menyebut "${s[0]}", tetapi di kalimat ${K.length - 4 + x + 1} benda yang sama malah "${kecil(akhir[x]).match(b)[0]}". Bayar tanamannya: di akhir benda itu tetap ${s[0]}, dan justru itu yang membuktikan siapa yang datang`);
  })));
  return m;
}
/** hubungan yang tidak masuk akal: orang dekat pasti tahu rumahku */
const JANGGAL = [[/(?<![a-z])(tidak|belum)( pernah)? (memberi ?tahu|kasih tahu|ngasih tahu|bilang|memberikan|menyebut)[a-z ]*(alamat|rumahku|tempat tinggalku)/, 'orang dekat pasti tahu rumahku: pakai alasan lain kenapa kejadian ini tidak mungkin']];

// ---------------------------------------------------------------- bahasa: benda yang diulang canggung dan kata kerja aku yang tidak pernah diucapkan orang
const KU_JANGGAL = [[/(?<![a-z])(napas|nafas)(ku)? (ku(?!tahan|hela|hembus|tarik|atur|buang)[a-z]+)/, 'Aku menahan napas'], [/(?<![a-z])ku(berikan|serahkan)(?![a-z])/, 'kukasih'], [/(?<![a-z])ku(letakkan|tempatkan)(?![a-z])/, 'kutaruh'], [/(?<![a-z])ku(katakan|ucapkan|ujarkan)(?![a-z])/, 'kubilang'], [/(?<![a-z])ku(dapati|saksikan|pandangi|pandang)(?![a-z])/, 'kulihat'], [/(?<![a-z])kutelepon nomor/, 'aku telepon temanku']];
const pangkal = (w) => w.replace(/(?<=[a-z]{3})(nya|ku|mu)$/, '');
/** pasangan kata bermakna yang berurutan tanpa tanda baca di antaranya, misalnya "cangkir kopi"; sebutan orang tidak dihitung */
const pasangan = (t) => new Set(kecil(t).split(',').flatMap((b) => { const w = b.trim().split(' '); return w.slice(1).map((x, i) => [w[i], pangkal(x)]); }).filter((p) => p.every((x) => x.length > 3 && !UMUM.has(x) && ![...akar(x)].some((y) => ORANG.has(y)))).map((p) => p.join(' ')));
function bahasa(K) {
  const m = [], ucapan = (t) => /^[A-Z]{3,12}\s*:/.test(t), GANTI = 'pakai situ, sana, dia, atau akhiran nya'; K.forEach((t, i) => {
    if (ucapan(t)) return; KU_JANGGAL.forEach(([r, s]) => { const x = kecil(t).match(r); if (x) m.push(`kalimat ${i + 1}: "${x[0].trim()}" tidak pernah diucapkan orang, pakai kalimat lisan seperti "${s}"`); });
    const w = kecil(t).replace(/,/g, ' ').split(/ +/), dua = w.find((x, k) => k > 1 && x.length > 3 && !UMUM.has(x) && /^(di|ke|dari|pada)$/.test(w[k - 1]) && w.slice(0, k - 1).some((y) => pangkal(y) === x)); if (dua) m.push(`kalimat ${i + 1} menyebut "${dua}" dua kali: yang kedua ${GANTI}`);
    if (i && !ucapan(K[i - 1])) { const L = pasangan(K[i - 1]), x = [...pasangan(t)].find((y) => L.has(y)); if (x) m.push(`kalimat ${i} dan ${i + 1} sama-sama menyebut "${x}": di kalimat ${i + 1} ${GANTI}`); }
  });
  return m;
}

/** ops: { gantung: bagian series yang belum tuntas, lalu: kalimat bagian sebelumnya } */
function satu(K, { gantung = false, lalu = [] } = {}) {
  const m = dibalik(K), awal = lalu.concat(K.slice(0, Math.ceil(K.length * 0.45))), p = K.map((t, i) => (pengisi(t) && !(!gantung && i >= K.length - 4 && awal.some((x) => irisan(akar(t), akar(x)).length >= Math.max(2, akar(t).size))) ? i + 1 : 0)).filter(Boolean) /* membayar tanaman di akhir bukan pengisi */, semua = (L) => new Set(L.flatMap((t) => [...akar(t)]).filter((x) => !ORANG.has(x)));
  if (p.length > BATAS_PENGISI) m.push(`terlalu banyak kalimat pengisi (kalimat ${p.join(', ')}): sisakan paling banyak ${BATAS_PENGISI}, yang lain diganti kejadian baru, perbuatanku, atau hal kecil tentang orangnya`);
  if (!gantung && K.length > 8 && !irisan(semua(awal), semua(K.slice(-4))).length) m.push('tanaman tidak dibayar: empat kalimat terakhir harus memakai benda atau kalimat kebiasaan yang sama dengan pembuka');
  K.forEach((t, i) => JANGGAL.forEach(([r, s]) => { if (r.test(kecil(t))) m.push(`kalimat ${i + 1}: ${s}`); }));
  return m;
}
/** Rangkaian tiga kejadian atau lebih di K yang urutannya sama dengan di L: [dari, sampai] (nomor kalimat) atau null. */
function rangkaian(K, L) {
  for (let a = 0; a + 2 < K.length; a++) for (let j = 0; j + 2 < L.length; j++) { let p = 0; while (a + p < K.length && j + p < L.length && mirip(K[a + p], L[j + p]) >= 0.4) p++; if (p >= 3) return [a + 1, a + p]; }
  return null;
}
/** Tiap bagian dibandingkan dengan semua bagian sebelumnya. Mengulang kalimat kebiasaan untuk membaliknya di akhir boleh; mengulang pengisi atau rangkaian kejadian tidak. */
function seri(S) {
  return S.map((K, k) => {
    const m = satu(K, { gantung: k < S.length - 1, lalu: S.slice(0, k).flat() }), ulang = K.map((t, i) => (pengisi(t) && S.slice(0, k).some((L) => L.some((x) => pengisi(x) && mirip(t, x) >= 0.4)) ? i + 1 : 0)).filter(Boolean);
    if (ulang.length) m.push(`kalimat ${ulang.join(', ')} mengulang gambaran yang sudah dipakai di bagian sebelumnya: ganti dengan hal baru`);
    S.slice(0, k).some((L, l) => { const r = rangkaian(K, L); if (r) m.push(`kalimat ${r[0]} sampai ${r[1]} mengulang kejadian bagian ${l + 1} dengan urutan yang sama: ganti dengan kejadian yang membuka fakta baru`); return r; });
    return m;
  });
}
const kosong = (f) => kata(f).length < 4 || /^(tidak ada|belum ada|sama (saja|dengan)|hanya mengulang|-)/i.test(String(f || '').trim());
/** Fakta baru tiap bagian harus ada, dan tidak sama dengan fakta bagian sebelumnya. F = [bagian 1, 2, 3]. */
const faktaKurang = (F) => F.map((f, i) => (i && (kosong(f) || F.slice(0, i).some((x) => mirip(f, x) >= 0.6)) ? i + 1 : 0)).filter(Boolean);
const rancangan = (R) => faktaKurang(R.bagian.map((b) => b && b.fakta_baru)).map((i) => `Bagian ${i} di rancangan belum membawa fakta baru. Tentukan dulu satu fakta yang belum diketahui penonton dan mengubah arti bagian ${i - 1}, lalu tulis kejadiannya.`);

const NAMA = { paham: 'paham', peduli: 'peduli pada orangnya', seram: 'seram', akhir: 'akhir cerita', sambung: 'sambungan antarbagian', baru: 'hal baru di tiap bagian' };
const CARA = { paham: 'buat bukti di tengah cerita lebih polos', peduli: 'ganti satu atau dua kalimat awal dengan hal kecil yang hangat dan khas antara aku dan orang itu, yang membuat kehilangannya terasa', seram: 'buat kejadiannya selangkah lebih dekat ke tubuhku tiap beberapa kalimat', akhir: 'akhiri dengan benda atau kalimat kebiasaan dari pembuka, dalam keadaan yang tidak mungkin', sambung: 'tiap bagian lanjut dari akibat bagian sebelumnya', baru: 'bagian 2 dan 3 masing-masing membuka satu fakta yang mengubah arti bagian sebelumnya' };
/** nilai: { paham: 8, ... }; batas: { paham: 7, ... }; J = jawaban penilai utuh (tanam, fakta). */
function juri(nilai, batas, J = {}) {
  const rendah = Object.keys(batas).filter((k) => nilai && nilai[k] !== null && nilai[k] !== '' && Number.isFinite(Number(nilai[k])) && Number(nilai[k]) < batas[k]), masalah = rendah.map((k) => `penilai memberi ${nilai[k]} dari 10 untuk ${NAMA[k]} (minimal ${batas[k]}): ${CARA[k]}`);
  (Array.isArray(J.tanam) ? J.tanam : []).filter((x) => x && x.hal && x.cocok === false).slice(0, 2).forEach((x) => masalah.push(`tanaman "${String(x.hal).slice(0, 80)}" belum dibayar: munculkan lagi di akhir dengan benda, sifat, atau kalimat yang sama`));
  const kurang = Array.isArray(J.fakta) ? faktaKurang([0, 1, 2].map((i) => J.fakta[i])) : []; kurang.forEach((i) => masalah.push(`bagian ${i}: belum ada fakta baru yang mengubah arti bagian sebelumnya: tambahkan satu, dan buang kejadian yang mengulang`));
  return { rendah: rendah.map((k) => NAMA[k]).concat(kurang.length ? ['fakta baru di bagian ' + kurang.join(' dan ')] : []), masalah };
}
module.exports = { satu, seri, bahasa, rancangan, juri, pengisi, mirip, faktaKurang, BATAS_PENGISI };
