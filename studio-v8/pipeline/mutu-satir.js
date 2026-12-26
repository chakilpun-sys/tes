'use strict';
/**
 * Studio v8 — pipeline/mutu-satir.js: pemeriksa SATIR CERITA yang bisa dihitung kode (tanpa Gemini).
 *   perkiraan(naskah)        -> detik, dari laju suara Satir yang diukur (lihat LAJU)
 *   waktuKira(naskah)        -> { kata, kalimat, durasi } untuk menyusun film tanpa suara
 *   gerak(film, jejak)       -> [masalah] gambar yang diam: letak dan pose sama lebih dari dua kalimat, kalimat tanpa kejadian, ukuran gambar tidak berganti
 *   masukAkal(naskah, film, jejak) -> { mutu, ringan } barang terbawa atau dobel tanpa sebab, tidur sambil berdiri, barang disebut tetapi tidak kelihatan
 *   pukulan(naskah, film, ukur) -> [masalah] benda yang jadi pukulan akhir (kalimat diam) terpotong, tertutup tulisan, terlalu kecil, atau mukanya malah tertawa
 *   penutup(teks)            -> jenis kalimat menggantung ("besok", "ulang", "yaudah", ...)
 *   angkaUcap(teks)          -> jumlah uang yang disebut kalimat, untuk dicocokkan dengan angka di layar
 *   tulisan(naskah, ops)     -> { wajib, mutu } kalimat, durasi, penutup, larangan isi
 *   semua(naskah, ops)       -> { wajib, mutu, ringan, durasi, film } gabungan dengan pemeriksa naskah dan gambar
 * wajib = tidak boleh jadi video; mutu = diperbaiki dulu, kalau tetap ada videonya ditahan untuk ditonton; ringan = catatan.
 */
const bulat = (v) => Math.round(v * 1000) / 1000, kata = (s) => String(s || '').trim().split(/\s+/).filter(Boolean), kecil = (s) => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}\s,-]/gu, '').replace(/\s+/g, ' ').trim();
const suku = (w) => Math.max(1, (String(w).toLowerCase().match(/[aeiou]+/g) || []).length);

/**
 * Laju suara Satir (tempo setelan 0,93), dicocokkan ke 35 kalimat dari empat rekaman asli (Sabun biasa dan loop, keseharian kulkas, berita 06.00):
 * lama kalimat = tetap + suku x perSuku + koma x koma. Durasi video hasil hitungan meleset -1%, -1%, -5% untuk tiga cerita dan +7% untuk berita (berita dibaca lebih cepat).
 * celah = selisih jeda yang diminta naskah dengan jeda nyata di antara dua kalimat; ekor = sisa sesudah kalimat terakhir di video berulang.
 */
const LAJU = { tetap: 0.1, suku: 0.163, koma: 0.437, celah: -0.07, bawaan: 0.52, ekor: 0.3 };
const SASARAN = { detik: [30, 35], batas: [27, 38], kalimat: [9, 11], tengah: 32.5, kata: [56, 70] };
function waktuKira(naskah) {
  const o = { kata: [], kalimat: [], durasi: 0 }; let t = 0;
  naskah.kalimat.forEach((k, i) => { if (i) t += (k.celah || LAJU.bawaan) + LAJU.celah; const a = t, ws = kata(k.teks); ws.forEach((w, j) => { const d = suku(w) * LAJU.suku; o.kata.push({ w, kalimat: i, mulai: bulat(t), selesai: bulat(t + d) }); t += d + (/,$/.test(w) && j < ws.length - 1 ? LAJU.koma : 0); }); t += LAJU.tetap; o.kalimat.push({ mulai: bulat(a), selesai: bulat(t) }); });
  o.durasi = bulat(t); return o;
}
const perkiraan = (naskah) => Math.round((waktuKira(naskah).durasi + (naskah.loop === false ? 0.75 : LAJU.ekor)) * 10) / 10;

// ---------------------------------------------------------------- penutup menggantung
/** jenis penutup: yang isinya jelas dulu, lalu kata pertamanya. Dua penutup sejenis terasa sama walau katanya lain. */
const JENIS = [
  ['ulang', /dari awal|(?:^| )(ulang|mengulang|diulang)|(seperti|kayak) (tadi|biasa)|balik lagi/], ['jangka panjang', /(minggu|bulan|tahun|lebaran|kondangan|musim) (depan|berikut|besok|kemudian)|seminggu|sebulan|setahun/],
  ['besok', /besok|lusa|paginya|siangnya|sorenya|malamnya|malam ini|nanti malam|hari berikutnya/], ['ya udah', /^(ya|yah|yo) ?(udah|sudah)(?![a-z])/], ['siapa tahu', /siapa tahu/], ['sebab', /soalnya|gara-gara|^karena/], ['biar', /^biar|^supaya/], ['pokoknya', /pokoknya|yang penting/], ['untung', /untung|mumpung|daripada/],
  ['katanya', /katanya|kata orang/], ['akhirnya', /^akhirnya|ujung-ujungnya/], ['padahal', /^padahal|^tapi/], ['jadi', /^jadi|^makanya/], ['terus', /^terus|^habis itu|^sesudah itu|(?:^| )terus$/], ['begitu', /^begitu|^pas|^tiap|^setiap|^kalau/],
];
const penutup = (teks) => { const s = kecil(teks).replace(/,/g, '').trim(); return (JENIS.find(([, r]) => r.test(s)) || ['lain'])[0]; };
/** lalu = kalimat penutup atau jenisnya dari cerita sebelumnya, urutan lama ke baru; yang dibandingkan lima terakhir */
const jenisLalu = (lalu) => (lalu || []).filter(Boolean).slice(-5).map((x) => (x === 'lain' || JENIS.some(([n]) => n === x) ? x : penutup(x)));
function periksaPenutup(teks, lalu = []) {
  const m = [], t = String(teks || '').trim(), w = kata(t), j = penutup(t);
  if (!w.length) return ['kalimat terakhir kosong']; if (/[.!?…]$/.test(t)) m.push(`kalimat terakhir "${t}" harus menggantung (tanpa titik) supaya disambung kalimat pertama`); if (w.length > 7) m.push(`kalimat terakhir "${t}" terlalu panjang (${w.length} kata), paling banyak 7`);
  if (/(?:^| )(yang|di|ke|dari|untuk|dengan|dan|atau)$/i.test(t.replace(/,$/, ''))) m.push(`kalimat terakhir berhenti di "${w[w.length - 1]}", tidak bisa disambung kalimat pertama`);
  if (j !== 'lain' && jenisLalu(lalu).includes(j)) m.push(`penutup "${t}" sejenis (${j}) dengan salah satu dari lima cerita terakhir: pakai sambungan jenis lain`);
  const awal = kecil(w.slice(0, 2).join(' ')).replace(/,/g, ''); if (j === 'lain' && (lalu || []).filter(Boolean).slice(-5).some((x) => kecil(kata(x).slice(0, 2).join(' ')).replace(/,/g, '') === awal)) m.push(`penutup "${t}" diawali kata yang sama dengan salah satu dari lima cerita terakhir`);
  return m;
}

// ---------------------------------------------------------------- angka yang diucapkan
const SATUAN = { nol: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10, sebelas: 11, seratus: 100, setengah: 0.5 };
/** jumlah uang yang disebut kalimat: "seratus lima puluh ribu" -> [150000]; tanpa ribu atau juta = bukan uang */
function angkaUcap(teks) {
  const o = []; let ratus = 0, kini = 0, ada = false; const habis = () => { ratus = kini = 0; ada = false; };
  for (const w of kecil(teks).replace(/,/g, ' , ').split(/\s+/)) {
    if (SATUAN[w] != null) { if (w === 'seratus') ratus = 100; else kini += SATUAN[w]; ada = true; } else if (w === 'belas' && ada) kini += 10; else if (w === 'puluh' && ada) kini *= 10; else if (w === 'ratus' && ada) { ratus = kini * 100; kini = 0; }
    else if (/^ribu(nya|an)?$/.test(w) && ada) { o.push((ratus + kini) * 1e3); habis(); } else if (/^juta(nya|an)?$/.test(w) && ada) { o.push((ratus + kini) * 1e6); habis(); } else if (w === 'seribu') { o.push(1e3); habis(); } else if (w === 'sejuta') { o.push(1e6); habis(); } else habis();
  }
  return o;
}
/** angka uang di layar harus sama (selisih paling banyak 15%) dengan yang diucapkan di kalimat itu */
function angkaBeda(k) { const u = angkaUcap(k.teks), dekat = (v) => u.some((x) => Math.abs(v - x) <= x * 0.15), e = k.kejadian || [], a = e.filter((x) => x.apa === 'angka' && x.satuan === 'rp').map((x) => x.ke), h = e.filter((x) => x.apa === 'hp' && x.layar === 'belanja').map((x) => x.harga); return u.length && ((a.length && !a.some(dekat)) || (h.length && !h.some(dekat))) ? [...a, ...h].pop() : 0; }

// ---------------------------------------------------------------- tulisan
const SAMBUNG = /^(jadi|terus|tapi|karena|soalnya|padahal|biar|supaya|pas|begitu|sampai|sampe|habis|sesudah|setelah|akhirnya|eh|tahu-tahu|tiba-tiba|baru|sementara|lalu|dan|untung|sayangnya|ternyata|malah|kalau|waktu|sambil|makanya|ujung-ujungnya|di (sana|dalam|jalan|rumah|kasir|kamar|dapur|kantor|toko)|besok(nya)?|paginya|siangnya|sorenya|malamnya|malam|pagi|siang|sore|lusa|hari|minggu|bulan|tahun|lama-lama|nggak lama|pulangnya|\S+ (menit|jam|hari|minggu|bulan|detik) (kemudian|berikutnya|lagi)|setengah jam|seharian|semalaman|dari)(?![a-z])/i;
const KAKU = /(?<![a-z])(tersebut|merupakan|adalah|ialah|yakni|namun|sehingga|hendak|telah|para|sang|ketika|kemudian melakukan|melakukan|terdapat|berada|sangatlah|pun)(?![a-z])/i;
const larangan = (teks) => { const a = String(teks).match(require('./ide-keseharian').LARANG); return a ? a[0] : require('./topik-sorot').larangan(teks); };
/** ops: { penutupLalu:[...] } */
function tulisan(naskah, ops = {}) {
  const ks = naskah.kalimat || [], wajib = [], mutu = [], T = ks.map((k) => String(k.teks || '')), semua = [...T, naskah.judul, naskah.judulSampul, naskah.caption, (naskah.hook || {}).teks, ...ks.flatMap((k) => [k.nama, ...[...(k.awal || []), ...(k.kejadian || [])].flatMap((e) => [e.teks, e.teks2, e.label, e.judul])])].filter(Boolean).join(' . ');
  const l = larangan(semua); if (l) wajib.push(`memakai kata "${l}" yang dilarang (agama, SARA, politik, bentuk tubuh, korban, tempat nyata, atau merek)`);
  if (/\d/.test(T.join(' '))) mutu.push('angka di kalimat ditulis huruf supaya dibaca benar'); if (/[!"“”();:<>{}—–]/.test(T.join(' '))) mutu.push('kalimat hanya memakai titik dan koma');
  const d = perkiraan(naskah), n = kata(T.join(' ')).length, kurang = Math.max(1, Math.round(Math.abs(d - SASARAN.tengah) / 0.42)); if (d < SASARAN.detik[0] || d > SASARAN.detik[1]) (d < SASARAN.batas[0] || d > SASARAN.batas[1] ? wajib : mutu).push(`perkiraan suara ${String(d).replace('.', ',')} detik (${n} kata), sasarannya ${SASARAN.detik.join(' sampai ')} detik: ${d < SASARAN.tengah ? 'tambah' : 'kurangi'} sekitar ${kurang} kata`);
  if (ks.length < SASARAN.kalimat[0] - 1 || ks.length > SASARAN.kalimat[1] + 1) mutu.push(`${ks.length} kalimat, sasarannya ${SASARAN.kalimat.join(' sampai ')}`);
  T.forEach((t, i) => {
    const w = kata(t).length, x = t.match(KAKU); if (w > 13) mutu.push(`kalimat ${i + 1} terlalu panjang (${w} kata), paling banyak 13`); if (x) mutu.push(`kalimat ${i + 1} memakai "${x[0]}" yang kaku: pakai bahasa ngobrol`); if (i && i < T.length - 1 && w < 3) mutu.push(`kalimat ${i + 1} terlalu pendek untuk punya kejadian sendiri`);
    if (i && i < T.length - 1 && (ks[i].tempat !== ks[i - 1].tempat || (ks[i].waktu && ks[i].waktu !== ks[i - 1].waktu && ks[i].celah > 0.6)) && !SAMBUNG.test(t)) mutu.push(`kalimat ${i + 1} pindah tempat atau waktu tanpa kata sambung: awali dengan misalnya jadi, terus, sampai rumah, besoknya`);
  });
  if (kata(T[0]).length > 11) mutu.push(`kalimat pertama ${kata(T[0]).length} kata, paling banyak 11`); if (!/(?<![a-z])kamu(?![a-z])/i.test(T.slice(0, 2).join(' '))) mutu.push('dua kalimat pertama harus langsung tentang "kamu"'); if (/(?<![a-z])(aku|saya|gue|gua|anda|lo|lu)(?![a-z])/i.test(T.join(' '))) mutu.push('orangnya selalu "kamu", bukan aku, saya, atau anda');
  ks.forEach((k, i) => { const v = angkaBeda(k); if (v) mutu.push(`kalimat ${i + 1}: angka di layar (Rp${v.toLocaleString('id-ID')}) tidak sama dengan yang diucapkan`); });
  if (naskah.loop !== false) mutu.push(...periksaPenutup(T[T.length - 1], ops.penutupLalu)); const J = String(naskah.judul || '').replace(/\s*\|.*$/, ''); if (kata(J).length < 2 || kata(J).length > 6) mutu.push(`judul "${J}" harus dua sampai enam kata`); if ((naskah.hook || {}).sorot && !kecil(naskah.hook.teks).includes(kecil(naskah.hook.sorot))) mutu.push('kata yang disorot tidak ada di judul');
  const diam = ks.filter((k) => k.diam).length; if (diam !== 1) mutu.push(diam ? 'puncak (diam) hanya boleh satu kalimat' : 'belum ada puncak: tandai satu kalimat dengan diam'); return { wajib, mutu, durasi: d, kata: n };
}

// ---------------------------------------------------------------- gerak: yang dilihat penonton harus terus berubah
const HIASAN = ['gaya', 'tanda', 'sorot'], BEDA_UKURAN = 0.12, LAMA_SAMA = 6.4, MAYOR = 0.6;
/** waktu gambar berubah: pindah gambar, atau ukuran gambarnya berubah paling sedikit 12% */
function perubahan(film) {
  const T = require('./render').muatMesin().ADEGAN.cerita_umum, o = [0]; for (const [ke, ad] of film.adegan.entries()) { if (ke) o.push(ad.mulai); let kecil = 9, besar = 0; for (let t = ad.mulai + 0.05; t < ad.selesai; t += 0.1) { const s = T.fokus({ t, ad }, ad.data).s; kecil = Math.min(kecil, s); besar = Math.max(besar, s); if (s / kecil >= 1 + BEDA_UKURAN || besar / s >= 1 + BEDA_UKURAN) { o.push(t); kecil = besar = s; } } } return o.map(bulat);
}
function gerak(film, jejak) {
  const m = [], n = film.kalimat.length, mayor = Array.from({ length: n }, (_, i) => { const J = jejak.filter((j) => j.kal === i), h = {}; J.forEach((j) => { const k = [film.adegan[j.adegan].data.tempat, film.adegan[j.adegan].data.nama || '', Math.round(j.x / 90), j.sikap].join('|'); h[k] = (h[k] || 0) + 1; }); const [k, v] = Object.entries(h).sort((a, b) => b[1] - a[1])[0] || ['', 0]; return J.length && v / J.length >= MAYOR ? k : 'gerak' + i; });
  for (let i = 2; i < n; i++) if (mayor[i] === mayor[i - 1] && mayor[i] === mayor[i - 2] && !(i > 2 && mayor[i - 3] === mayor[i])) { let z = i; while (mayor[z + 1] === mayor[i]) z++; m.push(`kalimat ${i - 1} sampai ${z + 1}: kamu berdiri di letak dan pose yang sama (${mayor[i].split('|').slice(3).filter(Boolean).join(', ').replace(/_/g, ' ')}): beri jalan, duduk, memegang barang, atau pindah tempat`); }
  film.kalimat.forEach((k, i) => { const ke = film.adegan.findIndex((a) => a.kalimat.includes(i)), a = film.adegan[ke], potong = ke > 0 && a.kalimat[0] === i; if (potong || (!i && a.data.awal.length) || a.data.ulang) return; if (!a.data.ev.some((e) => !HIASAN.includes(e.apa) && (e.ts ? e.ts[0] : e.t) >= k.mulai - 0.15 && (e.ts ? e.ts[0] : e.t) <= k.selesai + 0.1)) m.push(`kalimat ${i + 1} ("${k.teks}") tidak punya kejadian yang kelihatan, cuma muka: beri barang muncul atau diambil, orang datang, layar HP, papan, atau jalan`); });
  const P = [...perubahan(film), film.durasi], kalDi = (t) => Math.max(0, film.kalimat.findIndex((k) => t < k.selesai + 0.2)) + 1; for (let i = 1; i < P.length; i++) if (P[i] - P[i - 1] > LAMA_SAMA) m.push(`detik ${Math.round(P[i - 1])} sampai ${Math.round(P[i])} (kalimat ${kalDi(P[i - 1] + 0.3)} sampai ${kalDi(P[i] - 0.3)}) ukuran gambar dan tempatnya tidak berganti: pindah tempat atau buang kejadian yang memaksa gambar lebar`);
  return m;
}
// ---------------------------------------------------------------- masuk akal: gambar tidak boleh membantah kalimatnya
const DIBAWA = new Set(['hp', 'kunci', 'dompet', 'amplop', 'payung', 'payung_buka', 'kresek', 'paket', 'kertas', 'kotak_sepatu', 'uang']), TOKO = ['minimarket', 'kasir', 'toko', 'minimarket_depan'], BAJU = ['kaos', 'kaos_kuning', 'kaos_hitam', 'kemeja', 'jaket', 'celana'];
/** barang yang dianggap sama waktu mencari "disebut tetapi tidak kelihatan" */
const SEPADAN = { mi: ['mangkuk_mi'], mangkuk_mi: ['mi'], telur: ['nasi_telur'], nasi: ['nasi_piring', 'nasi_telur'], nasi_piring: ['nasi', 'nasi_telur', 'piring'], payung: ['payung_buka'], gelas: ['kopi', 'es_teh', 'es_buah'], uang: ['dompet', 'amplop', 'celengan'], jam_weker: ['hp', 'jam'], kotak_sepatu: ['sepatu'], sepatu: ['kotak_sepatu'], soto: ['mangkuk_mi'], kardus: ['paket'], paket: ['kardus'], ...Object.fromEntries(BAJU.map((b) => [b, BAJU])) };
const MAKANAN = new Set(['nasi_piring', 'sambal', 'es_teh', 'telur', 'gorengan', 'sate', 'rendang', 'nasi', 'kerupuk', 'nasi_telur', 'soto', 'mangkuk_mi', 'es_buah', 'kolak', 'martabak', 'apel', 'kopi']), BAWAH = ['lantai', 'jalan', 'halaman'];
function masukAkal(naskah, film, jejak) {
  const mutu = [], ringan = [], { barangDi } = require('./gambar-satir'), TU = require('./render').muatMesin().TEMPAT_UMUM, pegang = (L) => L.reduce((a, e) => (e.apa === 'pegang' ? e.benda : e.apa === 'lepas' ? '' : a), ''), nama = (b) => String(b).replace(/_/g, ' ');
  film.adegan.forEach((ad, gi) => {
    const d = ad.data, lalu = film.adegan[gi - 1]; if (d.ulang) return; const ks = ad.kalimat, no = ks[0] + 1, tulis = ks.flatMap((i) => [...(naskah.kalimat[i].awal || []), ...(naskah.kalimat[i].kejadian || []).filter((e) => e.saat === 'awal')]), sebut = new Set(ks.flatMap((i) => barangDi(naskah.kalimat[i].teks).flatMap((x) => [x.benda, ...(SEPADAN[x.benda] || [])])));
    if (lalu && lalu.data.tempat !== d.tempat) { const b = pegang([...lalu.data.awal, ...lalu.data.ev]); if (b && pegang(d.awal) === b && !tulis.some((e) => e.apa === 'pegang') && !d.ev.some((e) => e.apa === 'lepas') && !DIBAWA.has(b) && !sebut.has(b) && !(['keranjang', 'piring'].includes(b) && TOKO.includes(d.tempat))) mutu.push(`kalimat ${no}: ${nama(b)} masih dipegang sampai ke ${nama(d.tempat)} padahal tidak disebut: lepas dulu`); }
    const ada = d.awal.filter((e) => e.apa === 'muncul').map((e) => ({ ...e })); for (const e of tulis) if (e.apa === 'muncul') { const j = ada.map((x) => x.benda === e.benda && x.di === e.di).lastIndexOf(true); if (j >= 0) ada.splice(j, 1); }
    for (const i of ks) for (const e of [...(naskah.kalimat[i].awal || []), ...(naskah.kalimat[i].kejadian || [])]) if (['muncul', 'numpuk', 'lepas'].includes(e.apa) && BAWAH.includes(e.di || e.ke)) { const b = [e.benda].flat().find((x) => MAKANAN.has(x)); if (b && !/jatuh|tumpah|kucing|lantai|piknik|lesehan/.test(kecil(naskah.kalimat[i].teks))) mutu.push(`kalimat ${i + 1}: makanan (${nama(b)}) ditaruh di ${e.di || e.ke}: pindahkan ke meja`); }
    for (const e of tulis) { if (e.apa === 'hilang') { for (let j = ada.length - 1; j >= 0; j--) if (ada[j].di === e.di && (!e.benda || ada[j].benda === e.benda)) ada.splice(j, 1); } const x = e.apa === 'muncul' && ada.find((y) => y.benda === e.benda); if (x) mutu.push(`kalimat ${no}: ada dua ${nama(e.benda)}, satu di ${x.di} dari gambar sebelumnya`); }
    const isi = new Set([...(d.isi || []), ...[...d.awal, ...d.ev].flatMap((e) => [e.benda, e.bawa, e.apa === 'hp' ? 'hp' : '', e.apa === 'jam' ? 'jam' : '', e.apa === 'angka' ? 'uang' : '']).flat().filter(Boolean)]);
    const ucap = kecil([...d.awal, ...d.ev].map((e) => e.teks || '').join(' ')); for (const i of ks) {
      const teks = kecil(naskah.kalimat[i].teks), J = jejak.filter((j) => j.kal === i), akhir = J.slice(Math.floor(J.length * 0.7)), tidur = d.ev.some((e) => e.apa === 'tanda' && e.jenis === 'zzz' && !e.di && e.t >= film.kalimat[i].mulai - 0.1 && e.t < film.kalimat[i].selesai + 0.1) || /(^| )(ketiduran|tertidur)( |$)/.test(teks);
      if (tidur && akhir.length && akhir.every((j) => /\|berdiri\|/.test(j.sikap))) mutu.push(`kalimat ${i + 1}: kamu tidur sambil berdiri: beri sikap ${TU[d.tempat].rebah ? 'tidur' : 'duduk'}`);
      for (const b of barangDi(naskah.kalimat[i].teks)) if (![b.benda, ...(SEPADAN[b.benda] || [])].some((x) => isi.has(x)) && !ucap.includes(b.saat) && !(b.benda === 'kursi' && (TU[d.tempat].duduk || d.tempat === 'lemari')) && !(b.benda === 'bantal' && TU[d.tempat].rebah) && !(b.benda === 'laptop' && d.tempat === 'meja') && !new RegExp(`(nggak|tanpa|bukan|belum) ([a-z]+ )?${b.saat}`).test(teks)) ringan.push(`kalimat ${i + 1}: ${b.benda} disebut ("${b.saat}") tetapi tidak kelihatan`);
    }
  });
  return { mutu, ringan };
}
// ---------------------------------------------------------------- pukulan akhir: di situ lucunya, jadi bendanya harus kelihatan jelas
const TAWA = ['senang', 'semangat', 'santai', 'ide', 'tunjuk', 'dadah', 'bicara'], LAMA_JELAS = 0.6;
/** ukur = hasil periksaGambar().puncak; batas ukurannya (M.KATA_CERITA.PUNCAK) dari contoh yang bagus: lima kabel di laci dan dompet yang tidak ada di meja kasir */
function pukulan(naskah, film, ukur) {
  const i = naskah.kalimat.findIndex((k) => k.diam), P = require('./render').muatMesin().KATA_CERITA.PUNCAK, m = []; if (i < 0) return m; const di = `kalimat ${i + 1} (pukulan akhir)`, U = ukur.filter((u) => u.kal === i), kunci = (u) => u.apa + '|' + u.nama, daftar = [...new Set(U.map(kunci))], k = daftar.filter((x) => !/^orang/.test(x)).pop() || daftar.pop();
  if (!k) return [`${di}: yang kelihatan cuma muka, padahal di situ lucunya: beri benda, layar HP, atau orang yang bicara`]; const L = U.filter((u) => kunci(u) === k), langkah = L.length > 1 ? (L[L.length - 1].t - L[0].t) / (L.length - 1) : 0.2, sisi = (u) => Math.sqrt((u.l[2] - u.l[0]) * (u.l[3] - u.l[1])), nama = `${k.split('|')[1].replace(/_/g, ' ') || k.split('|')[0]}`;
  const syarat = [['terpotong tepi layar', (u) => u.utuh >= 0.95], ['tertutup tulisan kalimat', (u) => u.tulisan <= 0.06], ['terlalu kecil', (u) => sisi(u) >= P.semua * 0.98 && u.satu >= P.satu * 0.98]], cukup = Math.min(LAMA_JELAS, langkah * L.length * 0.6), lama = (s) => L.filter(s).length * langkah + 1e-6;
  if (lama((u) => syarat.every(([, s]) => s(u))) < cukup) m.push(`${di}: ${nama} ${syarat.filter(([, s]) => lama(s) < cukup).map(([n]) => n).join(' dan ') || 'tidak sempat kelihatan utuh'}: pindahkan letaknya, perbanyak, atau geser kamu ke sisi lain`);
  const g = film.adegan.find((a) => a.kalimat.includes(i)).data, muka = (t) => [...g.awal, ...g.ev.filter((e) => e.t <= t)].reduce((a, e) => (e.apa === 'gaya' ? e.jadi : a), 'senang'), kini = muka(film.kalimat[i].selesai); if (TAWA.includes(kini)) m.push(`${di}: kamu malah tertawa (${kini.replace(/_/g, ' ')}): pakai malu, tepuk_jidat, bengong, lelah, atau sedih`);
  return m;
}
/** Semua pemeriksa kode untuk satu naskah lengkap (dengan kejadian). */
function semua(naskah, ops = {}) {
  const CS = require('./cerita-satir'), P = require('./cerita-potong'), rusak = P.masalah(naskah), t = tulisan(naskah, ops); if (rusak.length) return { ...t, wajib: [...t.wajib, ...rusak], ringan: [], film: null };
  const film = CS.susun(naskah, waktuKira(naskah), { id: 'periksa' }), g = require('./cerita-gambar').periksaGambar(film), a = masukAkal(naskah, film, g.jejak); return { ...t, wajib: [...t.wajib, ...g.wajib], mutu: [...t.mutu, ...gerak(film, g.jejak), ...a.mutu, ...pukulan(naskah, film, g.puncak)], ringan: [...a.ringan, ...g.ringan], film };
}
module.exports = { LAJU, SASARAN, suku, waktuKira, perkiraan, penutup, periksaPenutup, angkaUcap, tulisan, perubahan, gerak, masukAkal, pukulan, SEPADAN, semua, larangan, SAMBUNG };
