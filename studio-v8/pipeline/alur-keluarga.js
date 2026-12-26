'use strict';
/**
 * Alur cerita Keluarga Karin, dibedah dari lima episode buatan tangan yang dinilai pemilik "bagus semua, alurnya kuat" (25 Des 2026). Naskahnya di gudang privat; di sini hanya cara membangunnya.
 *   POLA                     lima cara membangun alur, dipilih penulis di tahap kerangka
 *   PERAN                    tugas tiap kalimat di alurnya (masalah, usaha, akibat, petunjuk, kejutan, penutup, ...): ditulis AI bersama kalimatnya, dihitung di sini
 *   ukurAlur(kal)            angka-angka alurnya
 *   periksaAlur(kal)         masalahnya: { no, m, jenis: 'alur' }
 *   periksaKerangka(kr)      masalah yang sudah kelihatan sebelum ditulis: petunjuk yang membocorkan, puncak yang kebetulan, usaha yang tidak saling menyebabkan
 *   nilaiAlur(kal)           0-10 dari angka tadi (untuk tabel dan uji; bukan pengganti juri)
 *   rusak(kal, cara, info)   naskah bagus yang sengaja dirusak: petunjuk | urutan | bocor | datar | putus. Bahan kalibrasi juri.
 * Kalimat = { siapa, teks, peran: 'usaha' | 'akibat petunjuk' | ..., lihat }.
 */
const kt = (s) => String(s || '').trim().split(/\s+/).filter(Boolean), kecil = (s) => String(s || '').toLowerCase();
const POLA = {
  dua_salah: 'dua orang salah paham dengan sebab yang sama tanpa saling tahu; penonton menunggu yang satu, dapat dua',
  naik_sama: 'usahanya makin besar, jawabannya selalu sama dan enteng; di akhir ketahuan sebabnya sangat sepele',
  gengsi: 'jalan gampang ditolak karena gengsi, usahanya makin melenceng, lalu yang kecil menemukan sebabnya dengan cara sederhana',
  salah_duga: 'satu keadaan disalahartikan, tiap orang bereaksi dengan membuka kelakuannya sendiri, ternyata keadaannya tidak ada hubungannya',
  niat_baik: 'niat baik diulang tiga kali dan tiap kali ada yang rugi, sampai semua ruginya bertemu di satu keadaan genting'
};
const PERAN = {
  masalah: 'masalah atau hal anehnya', latar: 'siapa, di mana, kenapa', usaha: 'orang berbuat sesuatu untuk masalah itu, makin besar atau makin konyol', akibat: 'yang terjadi KARENA kalimat sebelumnya', petunjuk: 'hal kecil yang tampak biasa dan baru terasa artinya sesudah kejutan', sampingan: 'lelucon kecil yang nanti ditagih di penutup', puncak: 'keadaan paling genting', kejutan: 'jawabannya terbuka', sesudah: 'reaksi atas kejutan', penutup: 'putaran lucu terakhir yang menagih hal dari awal'
};
/** "akibat petunjuk", "Akibat, petunjuk" -> 'akibat petunjuk'; kata lain dibuang */
const bakuPeran = (p) => [...new Set(kecil([].concat(p || []).join(' ')).split(/[^a-z]+/).filter((x) => PERAN[x]))].slice(0, 2).join(' ');
const punya = (k, p) => (' ' + (k.peran || '') + ' ').includes(' ' + p + ' ');

// ------------------------------------------------------------------ kata yang bermakna
const UMUM = new Set('yang dan itu ini ada lagi dari buat sama juga cuma nggak tidak sudah belum masih akan bisa mau untuk pada dengan karena jadi satu dua tiga semua orang tahu bilang kata lihat terus tapi padahal makanya soalnya akhirnya habis malah nah untung ternyata sampai tinggal kayak kali kalau waktu tiap baru sendiri saja sekali banget langsung mereka dia aku kamu kita begini segini begitu siang malam pagi sore hari besoknya bapak ibu karin adik nenek kakek katanya sekarang memang biar supaya punya pakai lebih paling dulu mana siapa apa kenapa lama jam menit anehnya masalahnya sejak kasihan jangan tetap ikut habis sementara rupanya'.split(' '));
const akar = (w) => { const x = kecil(w).replace(/[^a-z-]/g, '').replace(/(nya|ku|mu|lah|kah)$/, ''), y = x.replace(/^(meng|meny|men|mem|me|di|ng|ny|ter|ber|ke|se|pe)/, '').replace(/(kan|in|an|i)$/, ''); return y.length >= 4 ? y : x; };
const isi = (s) => [...new Set(kecil(s).split(/[^a-z-]+/).filter((w) => w.length > 3 && !UMUM.has(w)).map(akar).filter((w) => w.length > 2 && !UMUM.has(w)))];
const BALIK = /\b(padahal|tapi|malah|ternyata|rupanya|eh|anehnya|masalahnya|cuma|kok|sekali pun|saja nggak)\b/, SEBAB = /\b(soalnya|makanya|jadi|jadinya|akibatnya|gara-gara|karena|akhirnya|sampai|untung|biar|supaya|sejak|lagian|keburu|sebelum|ikut|kasihan|buat)\b/;
const ALASAN = /\b(soalnya|karena|biar|supaya|katanya|kata (ibu|bapak|karin|adik|nenek|kakek)|kasihan|gara-gara|kayak|buat|itu cadangan|lagian|kalau)\b/, WAKTU = /^(terus|habis itu|lalu|kemudian|sementara itu)\b/, KEBETULAN = /\b(tiba-tiba|mendadak|entah kenapa|kebetulan|tahu-tahu|secara ajaib)\b/;
const tunjuk = (t) => /\b(dia|mereka|itu|begini|di situ|di sini|semua|semuanya|serumah|barengan|gantian|yang (satu|dua|lain|lagi))\b|\b\w{3,}nya\b|\blagi\b/.test(t);

// ------------------------------------------------------------------ angka
const BATAS = { usaha: 3, berbuah: 0.6, petunjukAkhir: 0.75, jarak: 4, kejutan: [0.55, 0.95], sebab: 0.5, sebabKeras: 0.3, waktu: 0.24, putus: 3, alasan: 1, sesudah: 1 };
function ukurAlur(kal) {
  const N = kal.length, T = kal.map((k) => kecil(k.teks)), A = kal.map((k) => isi(`${k.teks}`)), L = kal.map((k) => new Set([...isi(k.teks), ...isi(k.lihat || '')])), cerita = kal.map((k, i) => i).filter((i) => !kal[i].siapa), n = cerita.length || 1, cari = (p) => kal.map((k, i) => (punya(k, p) ? i : -1)).filter((i) => i >= 0);
  const kejutan = cari('kejutan')[0] ?? -1, usaha = cari('usaha'), petunjuk = cari('petunjuk'), penutup = cari('penutup'), akibat = cari('akibat');
  /* usaha dihitung per babak: usaha yang beruntun tanpa akibat = satu usaha */
  const babak = usaha.filter((i, j) => !j || usaha[j - 1] !== i - 1 || akibat.includes(i - 1)), berbuah = babak.filter((i) => akibat.some((a) => a > i && a <= i + 3) || (kejutan > i && kejutan <= i + 3)).length;
  /* tanam: kata yang muncul di 60 persen awal lalu kembali paling dekat enam kalimat kemudian */
  const lama = new Map(); L.forEach((s, i) => s.forEach((w) => { if (!lama.has(w)) lama.set(w, i); })); const tagih = (i) => [...L[i]].filter((w) => lama.get(w) <= N * 0.6 && i - lama.get(w) >= 6);
  /* putus: kalimat yang tidak tersambung ke dua kalimat sebelumnya lewat kata sebab, kata balik, kata ganti, atau benda yang sama */
  const putus = cerita.filter((i) => i > 0 && !SEBAB.test(T[i]) && !BALIK.test(T[i]) && !tunjuk(T[i]) && kt(T[i]).length > 3 && !A[i].some((w) => [1, 2, 3].some((d) => A[i - d] && A[i - d].includes(w))) && !kal[i - 1].siapa);
  return { N, kejutan, usaha: usaha.length, babak: babak.length, telat: kejutan < 0 ? [] : usaha.filter((i) => i > kejutan), maju: kejutan < 0 ? [] : cari('sesudah').filter((i) => i < kejutan), berbuah: babak.length ? berbuah / babak.length : 0, petunjuk, penutup, akibat: akibat.length, tagihAkhir: kal.map((k, i) => (i >= Math.max(1, kejutan) ? tagih(i) : [])).flat(), tagihTutup: kal.map((k, i) => (i >= N - 3 ? tagih(i) : [])).flat(), sebab: cerita.filter((i) => SEBAB.test(T[i]) || BALIK.test(T[i])).length / n, waktu: cerita.filter((i) => WAKTU.test(T[i])).length / n, alasan: T.filter((t) => ALASAN.test(t)).length, kebetulan: cerita.filter((i) => KEBETULAN.test(T[i]) && !/\bkata(nya)?\b/.test(T[i])), putus, sesudah: kejutan < 0 ? 0 : N - 1 - kejutan };
}
/** masalah alurnya. Tanpa isian peran, hanya angka yang bisa dibaca dari kalimatnya yang diperiksa */
function periksaAlur(kal) {
  const M = [], add = (no, m, berat = 1) => M.push({ no, m, jenis: 'alur', berat }), u = ukurAlur(kal), N = u.N, ada = kal.some((k) => k.peran);
  if (ada) {
    if (!punya(kal[0], 'masalah') && !punya(kal[1] || {}, 'masalah')) add(0, 'dua kalimat pertama belum masalahnya', 2);
    if (u.kejutan < 0) add(-1, 'tidak ada kalimat kejutan', 3); else { if (u.kejutan < N * BATAS.kejutan[0]) add(u.kejutan, `kejutannya terbuka terlalu awal (kalimat ${u.kejutan + 1} dari ${N}); sesudahnya tinggal penjelasan`, 2); if (u.sesudah < BATAS.sesudah) add(u.kejutan, 'cerita berhenti di kejutannya: tambah satu putaran lucu sesudahnya', 2); }
    if (u.usaha < BATAS.usaha) add(-1, `baru ${u.usaha} kalimat usaha (minimal ${BATAS.usaha}), masing-masing dijawab akibatnya dan makin konyol`, 2); else if (u.berbuah < BATAS.berbuah) add(-1, 'usahanya tidak ada akibatnya: sesudah orang berbuat, ceritakan apa yang jadi berbeda', 2);
    if (u.telat.length) add(u.telat[0], 'usahanya masih berjalan sesudah kejutannya terbuka: pindahkan ke depan atau jadikan akibat', 2); if (u.maju.length) add(u.maju[0], 'reaksinya datang sebelum kejutannya', 2);
    if (!u.petunjuk.some((i) => i <= N * BATAS.petunjukAkhir && (u.kejutan < 0 || u.kejutan - i >= BATAS.jarak))) add(-1, `belum ada petunjuk yang adil: satu hal kecil yang disebut sambil lalu minimal ${BATAS.jarak} kalimat sebelum kejutan`, 3);
    if (!punya(kal[N - 1], 'penutup') && !punya(kal[N - 2] || {}, 'penutup')) add(N - 1, 'akhirnya belum putaran lucu yang menagih sesuatu dari awal', 2);
  }
  if (!u.tagihTutup.length) add(N - 1, 'tiga kalimat terakhir tidak menagih apa pun dari paruh awal: pakai lagi benda, kelakuan, atau kata dari awal cerita dengan keadaan yang berbeda', 2);
  if (u.sebab < BATAS.sebab) add(-1, `baru ${Math.round(u.sebab * 100)} persen kalimat pencerita yang memberi sebab, akibat, atau kebalikan (minimal ${BATAS.sebab * 100}): ganti yang cuma urutan ("terus", "habis itu") dengan alasannya`, u.sebab < BATAS.sebabKeras ? 2 : 1 /* dua cerita suntingan yang enak pun cuma 32-35 persen, jadi baru menahan di bawah 30 */);
  if (u.waktu > BATAS.waktu) add(-1, `terlalu banyak sambungan urutan waktu (${Math.round(u.waktu * 100)} persen): ceritakan kenapa, bukan cuma habis itu apa`, 2);
  if (u.alasan < BATAS.alasan) add(-1, 'orangnya berbuat tanpa alasan: sebut alasan konyolnya (soalnya, biar, kasihan katanya)', 1);
  u.kebetulan.forEach((i) => add(i, `kejadiannya kebetulan ("${KEBETULAN.exec(kecil(kal[i].teks))[0]}"): jadikan akibat dari kelakuan orang`, 2));
  if (u.putus.length > BATAS.putus) u.putus.forEach((i) => add(i, 'tidak tersambung dengan kalimat sebelumnya: sebut akibat dari apa', 0.5));
  return M;
}
const nilaiAlur = (kal) => +Math.max(0, 10 - periksaAlur(kal).reduce((a, m) => a + m.berat, 0)).toFixed(1);

/** kerangka yang cacatnya sudah kelihatan sebelum ditulis */
function periksaKerangka(kr) {
  const M = [], sama = (a, b) => { const B = new Set(isi(b)); return isi(a).filter((w) => B.has(w)); };
  const s = sama(kr.petunjuk, kr.kejutan); if (s.length >= 3) M.push(`petunjuknya sudah jawabannya (${s.join(', ')}): petunjuk harus hal kecil yang tampak tidak ada hubungannya`);
  const K = (kr.langkah || []).filter((l) => KEBETULAN.test(kecil(`${l.apa} ${l.karena}`)) || /\b(secara kebetulan|alam|takdir|memang sedang musim)\b/.test(kecil(l.karena))); if (K.length) M.push(`langkah "${kt(K[0].apa).slice(0, 8).join(' ')}…" terjadi karena kebetulan: harus akibat kelakuan orang`);
  const kosong = (kr.langkah || []).slice(1).filter((l) => kt(l.karena).length < 3); if (kosong.length > 1) M.push(`${kosong.length} langkah tidak punya sebab`);
  return M;
}

// ------------------------------------------------------------------ versi rusak untuk kalibrasi
const CARA = { petunjuk: 'petunjuknya dihapus', urutan: 'urutan sebab dan akibatnya ditukar', bocor: 'kejutannya dibocorkan di awal', datar: 'kalimatnya dijadikan laporan', putus: 'berhenti di kejutannya' };
const TANPA_AWAL = /^(terus|habis itu|nah|padahal|soalnya|makanya|ternyata|akhirnya|tapi|jadi|untung|sampai|eh|sementara itu|karena|akibatnya|jadinya|anehnya),?\s+/i;
function rusak(kal, cara, info = {}) {
  const K = kal.map((k) => ({ siapa: k.siapa || '', teks: k.teks, peran: k.peran || '', ...(k.lihat ? { lihat: k.lihat } : {}) })), N = K.length, kj = K.findIndex((k) => punya(k, 'kejutan')), t = kj < 0 ? Math.round(N * 0.75) : kj;
  if (cara === 'petunjuk') { /* kalimat petunjuknya dibuang, begitu juga kalimat awal lain yang menyebut kata kejutannya */ const kunci = new Set(isi(K.filter((k) => punya(k, 'kejutan')).map((k) => k.teks).join(' '))), awal = new Set(isi(K.slice(0, 2).map((k) => k.teks).join(' '))); return K.filter((k, i) => i < 1 || i >= t || (!punya(k, 'petunjuk') && !(i > 1 && i > N * 0.2 && isi(k.teks).some((w) => kunci.has(w) && !awal.has(w))))); }
  if (cara === 'urutan') { /* dua kalimat pertama tetap; bagian tengahnya dibalik per tiga kalimat dan sebagian kejutannya maju */ const kep = K.slice(0, 2), ekor = K.slice(-1), tg = K.slice(2, -1), P = []; for (let i = 0; i < tg.length; i += 3) P.push(tg.slice(i, i + 3).reverse()); const g = P.length; return [...kep, ...P.map((_, i) => P[(i * 2 + 1) % (g % 2 ? g : g + 1)]).filter(Boolean).flat(), ...ekor].concat([]).filter((k, i, a) => a.indexOf(k) === i); }
  if (cara === 'bocor') { const j = K.filter((k) => punya(k, 'kejutan') && !k.siapa)[0] || K[t]; return [K[0], { ...j, siapa: '', teks: info.bocor || `Ternyata, ${j.teks.replace(TANPA_AWAL, '').toLowerCase()}`, peran: 'kejutan' }, ...K.slice(1)]; }
  if (cara === 'putus') return K.slice(0, t + 1);
  return K.map((k, i) => (k.siapa ? k : { ...k, teks: `${i % 2 ? 'Terus' : 'Habis itu'} ${k.teks.replace(TANPA_AWAL, '').replace(/[.,?!]+\s+/g, ' ').toLowerCase()}` })).filter((_, i) => i % 5 !== 3);
}
module.exports = { POLA, PERAN, BATAS, CARA, bakuPeran, punya, isi, ukurAlur, periksaAlur, periksaKerangka, nilaiAlur, rusak };
