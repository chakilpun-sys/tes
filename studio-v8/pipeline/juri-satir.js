'use strict';
/**
 * Juri Satir cerita yang DIKALIBRASI. Penilai lama (uji 26 Des 2026) mengarang sebab-akibat untuk kalimat yang cuma berjejer, jadi sekarang:
 *   - juri membaca satu LEMBAR berisi lima cerita tanpa tahu mana yang mana: satu atau dua versi baru, satu karangan tangan (bernilai 9), satu karangan yang tiga kalimatnya diganti kejadian tidak nyambung,
 *     dan satu cerita datar (dua terakhir bernilai 4,5). Urutannya diacak.
 *   - yang diminta BACAAN per kalimat (kejadian ini disebabkan kalimat berapa, seberapa repot) dan nilai per aspek. Angkanya dihitung kode, relatif terhadap patokan di lembar yang sama.
 *   - juri yang tidak menemukan kalimat sisipan, atau menilai karangan tangan dan cerita datar hampir sama, TIDAK SAH: jawabannya dibuang, ceritanya ditahan.
 *   - KALIBRASI: 16 karangan tangan harus lolos, versi rusak dan cerita datar harus gagal. Hasilnya disimpan di gudang (contoh/kalibrasi-juri-satir.json) bersama sidik perintah dan patokannya.
 *     Yang boleh meluluskan hanya model yang ikut terkalibrasi, atau yang lebih atas dari itu di daftar server.
 * Patokan di gudang privat: contoh/karangan-satir/*.json (baik) dan contoh/patokan-satir.json { buruk: [{ id, ideId, kalimat }], kerangka: {...} }.
 */
const A = require('./alur-satir'), T = require('./topik-satir'), kecil = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(), rapi = (s, n = 160) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
const ASPEK = { lucu: 'puncaknya membalik niat di kalimat pertama dan tidak ketebak', jelas: 'sekali dengar langsung paham kamu sedang apa dan di mana', akibat: 'tiap kalimat terjadi gara-gara kalimat sebelumnya, dan makin repot', sambung: 'kalimat terakhir dan pertama terdengar sebagai satu kalimat yang wajar' }, HURUF = 'ABCDE';
/** nilai = batas lolos di skala patokan; jarak = selisih minimal karangan tangan dengan tiap patokan buruk; sisipan = bagian kalimat sisipan yang harus ketahuan; lepas = kalimat tanpa sebab yang masih boleh (atau satu lebih banyak dari karangan tangan di lembar itu); aspek dan beda = satu aspek kurang bila di bawah 5 DAN tertinggal lebih dari 2 dari karangan tangan di lembar itu (juri yang pelit tidak menggugurkan semuanya) */
const LULUS = { nilai: 7, aspek: 5, beda: 2, jarak: 1.2, sisipan: 0.6, lepas: 2, naik: 2 }, NILAI = { baik: 9, buruk: 4.5 }, RUSAK = ['tukar', 'bocor', 'hilang', 'tukar'] /* 'datar' tidak dipakai (31 Des 2026): cuma membuang satu dua kalimat, puncaknya utuh, jadi ceritanya masih lucu dan juri yang benar pun memberi nilai tinggi */, OPSI = { suhu: 0.2, maks: 16000, batasMs: 110000 } /* sama di kalibrasi dan di produksi */;

// ---------------------------------------------------------------- patokan
let simpan = null;
/** { baik: [{ id, ideId, tema, kalimat }], buruk: [{ id, ideId, kalimat }] } atau null bila gudang tidak terbaca */
function bahan(segar) {
  if (simpan && !segar) return simpan; const isi = require('./isi'), baca = (f) => { try { return isi.baca(f, null); } catch (e) { return null; } }, p = baca('contoh/patokan-satir.json');
  const baik = T.BANK().filter((x) => x.contoh && /^[a-z0-9-]+$/.test(x.contoh)).map((x) => { const n = baca(`contoh/karangan-satir/${x.contoh}.json`); return n && Array.isArray(n.kalimat) ? { id: x.contoh, ideId: x.id, tema: x.tema, kalimat: n.kalimat } : null; }).filter(Boolean), buruk = [].concat((p && p.buruk) || []).filter((x) => x && Array.isArray(x.kalimat) && x.kalimat.length > 6);
  return baik.length > 3 && buruk.length ? (simpan = { baik, buruk, kerangka: (p && p.kerangka) || {} }) : null;
}
const acak = (L, g) => { const s = L.slice(), o = []; let n = Math.abs(Math.floor(g)) * 7919 + 13; while (s.length) { n = (n * 1103515245 + 12345) % 2147483648; o.push(s.splice(Math.floor((n / 2147483648) * s.length), 1)[0]); } return o; };
/** lembar juri: cerita baru (peran 'baru') bersama tiga patokan yang idenya lain. giliran menentukan patokan dan urutannya */
function lembar(baru, giliran = 0, ide = {}) {
  const P = bahan(); if (!P) return null; const g = Math.abs(Math.floor(giliran)), sah = P.baik.filter((b) => b.ideId !== ide.id && b.id !== ide.contoh), jauh = sah.filter((b) => b.tema !== ide.tema), B = jauh.length > 3 ? jauh : sah, b = B[g % B.length], r = B.filter((x) => x !== b)[(g * 5 + 2) % (B.length - 1)], U = P.buruk.filter((x) => x.ideId !== ide.id && x.ideId !== b.ideId && x.ideId !== r.ideId), u = (U.length ? U : P.buruk)[g % (U.length || P.buruk.length)];
  return acak([...baru.map((v, i) => ({ id: 'baru-' + (i + 1), peran: 'baru', ke: i, kalimat: v.kalimat })), { id: b.id, peran: 'baik', kalimat: b.kalimat }, { id: r.id + '-sisip', peran: 'buruk', ...A.rusak(r.kalimat, 'sisip', g) }, { id: u.id, peran: 'buruk', kalimat: u.kalimat }], g);
}

// ---------------------------------------------------------------- perintah
const tulis = (c, i) => `CERITA ${HURUF[i]}\n${c.kalimat.map((k, j) => `${j + 1}. ${k.teks}`).join('\n')}\n(saat berulang terdengar: "${c.kalimat[c.kalimat.length - 1].teks} ${c.kalimat[0].teks}")`;
function mintaJuri(L) {
  return `Kamu juri lomba cerita lucu tiga puluh detik yang terkenal pelit nilai. Penonton mendengar SEKALI sambil lewat, dan videonya berulang terus.

${L.map(tulis).join('\n\n')}

Mutu cerita-cerita ini BERBEDA, dan sebagian sengaja dirusak: ada kalimat yang diganti kejadian yang tidak nyambung, puncak yang sudah dibocorkan, atau urutan yang diacak. Tugasmu menemukannya. Nilai yang sama untuk semuanya berarti kamu tidak membaca.

LANGKAH 1. BACA PER KALIMAT. Untuk tiap cerita isi:
- "sebab": satu angka untuk TIAP kalimat mulai kalimat 2 sampai kalimat sebelum terakhir, berurutan. Angkanya nomor kalimat lebih awal yang MENYEBABKAN kejadian itu, atau yang sedang dijawab atau dirinci kalimat itu. Tulis 0 kalau kejadiannya cuma kebetulan sesudahnya. UJINYA: buang kalimat itu; kalau cerita sesudahnya tetap sama lucunya dan tetap masuk akal, tulis 0. Kata "jadi", "karena", "terus", "pas" di awal kalimat BUKAN bukti. "Gelasnya pecah semua" lalu "Kopinya kamu tuang ke mangkuk" = ada sebabnya. "Gelasnya pecah semua" lalu "Jadi kamu menyapu teras" = 0.
- "repot": satu angka 0 sampai 5 untuk TIAP kalimat mulai kalimat 1 sampai kalimat sebelum terakhir: seberapa rugi, repot, atau malu kamu saat itu. Kejadian biasa = 0.
- "puncak": nomor kalimat yang membalik niat awal; 0 kalau tidak ada.
- "tertebak": nomor kalimat PERTAMA yang sudah memberi tahu puncaknya; kalau baru tahu di puncaknya, tulis nomor puncak itu.
- "kembali": benda atau kata dari awal cerita yang dipakai lagi di puncak atau sesudahnya; kosongkan kalau tidak ada.
LANGKAH 2. NILAI 1 sampai 10: ${Object.entries(ASPEK).map(([a, b]) => `"${a}" (${b})`).join(', ')}. UKURAN: 9 = orang mengirimnya ke temannya; 7 = enak diikuti dan ada lucunya; 5 = paham tetapi datar; 3 = bingung. Nilai harus cocok dengan langkah 1: tiga kalimat atau lebih bernilai 0 berarti "akibat" paling tinggi 4; puncak yang bocor atau biasa saja berarti "lucu" paling tinggi 4.
LANGKAH 3. Untuk TIAP cerita tunjuk dua kalimat paling lemah: nomornya, kutipan persis 3 sampai 6 kata dari kalimat itu, kenapa lemah, dan usul kalimat gantinya (pendek, bahasa ngobrol, disebabkan kalimat sebelumnya).
Jawab HANYA JSON: {${L.map((_, i) => (i ? `"${HURUF[i]}":{...}` : `"A":{"sebab":[1,2],"repot":[0,1],"puncak":0,"tertebak":0,"kembali":"","nilai":{${Object.keys(ASPEK).map((a) => `"${a}":0`).join(',')}},"lemah":[{"no":0,"kutip":"","kenapa":"","usul":""}]}`)).join(',')}}`;
}

// ---------------------------------------------------------------- membaca jawabannya
const deret = (v, n, maks) => { const a = (Array.isArray(v) ? v : []).map((x) => Number(x && typeof x === 'object' ? x.sebab ?? x.repot ?? x.no : x)); return a.length >= n - 1 && a.length <= n + 2 && a.every(Number.isFinite) ? a.slice(0, n).map((x) => Math.max(0, Math.min(maks, x))) : null; };
/** bacaan satu cerita -> { nilai 0-10, lepas: [nomor kalimat tanpa sebab], naik, gugur: [sebab yang tidak boleh lolos] }; null = isiannya tidak lengkap */
function bacaan(x, kal) {
  const n = kal.length, sb = deret(x && x.sebab, n - 2, n), rp = deret(x && x.repot, n - 1, 5); if (!sb || !rp) return null;
  const t = kal.findIndex((k) => k.diam), p = (t < 0 ? n - 2 : t) + 1, pj = Number(x.puncak) || 0, tb = Number(x.tertebak) || 0, lepas = sb.map((s, i) => (s < 1 || s >= i + 2 ? i + 2 : 0)).filter(Boolean), naik = rp.slice(1, Math.max(p, 2)).filter((v, i) => v > Math.max(...rp.slice(0, i + 1))).length; let rata = 0, r = 0; for (let i = 1; i < rp.length; i++) { r = rp[i] === rp[i - 1] ? r + 1 : 0; rata = Math.max(rata, r); }
  const gugur = [], bocor = pj && tb && tb < Math.min(p, pj) - 2 /* benda yang ditanam satu dua kalimat sebelumnya wajar */; let v = 10 - Math.max(0, lepas.length - 1) * 1.5; if (naik < LULUS.naik) v -= 2; if (rata > 3) v -= 1; if (!pj) v -= 2.5; else if (Math.abs(pj - p) > 1) v -= 1; if (bocor) v -= 3; if (!rapi(x.kembali)) v -= 0.7;
  if (bocor) gugur.push(`puncaknya sudah ketahuan di kalimat ${tb}`); if (!pj) gugur.push('tidak ada puncaknya'); return { nilai: +Math.max(0, v).toFixed(1), lepas, naik, repot: rp, puncak: pj, tertebak: tb, gugur };
}
const rata2 = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
const versiRusak = (id) => RUSAK.some((c) => String(id).endsWith('-' + c));
/** jawaban juri -> { sah, sebab, H: [{ id, peran, n, r, al, g, lemah }] } */
function bacaLembar(j, L) {
  const tidak = (sebab) => ({ sah: false, sebab, H: [] }), H = []; if (!j || typeof j !== 'object') return tidak('jawaban kosong');
  for (const [i, c] of L.entries()) { const x = j[HURUF[i]] || j['CERITA ' + HURUF[i]], n = {}; if (!x || typeof x !== 'object') return tidak(`cerita ${HURUF[i]} tidak dinilai`); for (const a of Object.keys(ASPEK)) { const v = Number((x.nilai || {})[a]); if (!(v >= 1 && v <= 10)) return tidak(`nilai ${a} cerita ${HURUF[i]} tidak ada`); n[a] = v; } const al = bacaan(x, c.kalimat); if (!al) return tidak(`bacaan cerita ${HURUF[i]} tidak lengkap`); const r = rata2(Object.values(n)); H.push({ id: c.id, ideId: c.ideId, peran: c.peran, ke: c.ke, sisipan: c.sisipan || [], kalimat: c.kalimat, n, r, al, g: (r + al.nilai) / 2, lemah: [].concat(x.lemah || []) }); }
  for (const h of H) if (h.sisipan.length > 1) { const kena = h.sisipan.filter((s) => h.al.lepas.includes(s)).length; if (kena / h.sisipan.length < LULUS.sisipan) return { sah: false, sebab: `juri tidak melihat kalimat yang tidak nyambung (${kena} dari ${h.sisipan.length})`, H }; }
  const baik = H.filter((h) => h.peran === 'baik'), buruk = H.filter((h) => h.peran === 'buruk' && !versiRusak(h.id)) /* sama dengan lembar produksi: sisipan dan cerita datar. Versi rusak lain hanya ada di kalibrasi dan dihitung di tabel kelulusannya */, angka = (h) => h.g.toFixed(1); if (Math.min(...baik.map((h) => h.g)) - Math.max(...buruk.map((h) => h.g)) < LULUS.jarak) return { sah: false, sebab: `juri tidak bisa membedakan karangan bagus (${baik.map(angka).join(', ')}) dari yang datar atau dirusak (${buruk.map(angka).join(', ')})`, H };
  return { sah: true, sebab: '', H };
}
/** nilai satu cerita di skala patokan lembarnya -> { nilai, aspek, gugur, kurang, lemah, lolos } */
function putuskan(H, h) {
  const lain = H.filter((x) => x !== h), G = (p) => rata2(lain.filter((x) => x.peran === p).map((x) => x.g)), baik = G('baik'), buruk = G('buruk'), nilai = +Math.max(1, Math.min(10, NILAI.buruk + ((h.g - buruk) / Math.max(1.5, baik - buruk)) * (NILAI.baik - NILAI.buruk))).toFixed(1), kurang = Object.keys(ASPEK).filter((a) => h.n[a] < LULUS.aspek && h.n[a] < rata2(lain.filter((x) => x.peran === 'baik').map((x) => x.n[a])) - LULUS.beda), lemah = [];
  for (const x of h.lemah) { const no = Number(x && x.no), k = h.kalimat[no - 1], q = kecil(x && x.kutip); if (k && q.split(' ').length > 1 && kecil(k.teks).includes(q) && rapi(x.kenapa) && !lemah.some((y) => y.no === no)) lemah.push({ no, m: `kalimat ${no}: ${rapi(x.kenapa)}${rapi(x.usul) ? ` (saran: ${rapi(x.usul, 120)})` : ''}` }); }
  const wajar = Math.max(LULUS.lepas, rata2(lain.filter((x) => x.peran === 'baik').map((x) => x.al.lepas.length)) + 1), gugur = h.al.gugur.concat(h.al.lepas.length > wajar ? [`${h.al.lepas.length} kalimat tidak ada sebabnya`] : []);
  return { nilai, aspek: { ...h.n }, bacaan: h.al, gugur, kurang, lemah, lolos: nilai >= LULUS.nilai && !kurang.length && !gugur.length };
}
/** jawaban juri untuk lembar berisi cerita baru -> { sah, sebab, baru: [putusan], mentah } */
function bacaJuri(j, L) { const { sah, sebab, H } = bacaLembar(j, L), mentah = Object.fromEntries(H.map((h) => [h.id, +h.g.toFixed(1)])); if (!sah) return { sah, sebab, baru: [], mentah }; return { sah, sebab, mentah, baru: H.filter((h) => h.peran === 'baru').sort((a, b) => a.ke - b.ke).map((h) => putuskan(H, h)) }; }

// ---------------------------------------------------------------- kalibrasi
/** lembar kalibrasi: dua karangan tangan, satu versi sisipan, satu versi rusak lain, satu cerita datar. Delapan lembar = 16 karangan masing-masing sekali dan 24 cerita buruk */
function daftarLembar(giliran = 0) {
  const P = bahan(); if (!P) return []; const n = P.baik.length, h = Math.ceil(n / 2), o = [];
  for (let i = 0; i < h; i++) { const b = [P.baik[i], P.baik[i + h]].filter(Boolean), ide = b.map((x) => x.ideId), sisa = P.baik.filter((x) => !b.includes(x)), r1 = sisa[(i * 3 + giliran) % sisa.length], r2 = sisa.filter((x) => x !== r1)[(i * 5 + 1 + giliran) % (sisa.length - 1)], c = RUSAK[(i + giliran) % RUSAK.length], U = P.buruk.filter((x) => ![...ide, r1.ideId, r2.ideId].includes(x.ideId)), u = (U.length ? U : P.buruk)[(i + giliran) % (U.length || P.buruk.length)]; o.push(acak([...b.map((x) => ({ id: x.id, ideId: x.ideId, peran: 'baik', kalimat: x.kalimat })), { id: r1.id + '-sisip', ideId: r1.ideId, peran: 'buruk', ...A.rusak(r1.kalimat, 'sisip', i + giliran) }, { id: `${r2.id}-${c}`, ideId: r2.ideId, peran: 'buruk', kalimat: A.rusak(r2.kalimat, c, i + giliran).kalimat }, { id: u.id, ideId: u.ideId, peran: 'buruk', kalimat: u.kalimat }], i + giliran * 11 + 1)); }
  return o;
}
/** sidik = perintah dan batasnya; patokan = sidik tiap karangan dan cerita buruk. Perintah atau batas berubah = kalibrasi diulang. Karangan baru boleh ditambah; lebih dari seperempat patokan lama hilang atau berubah = diulang juga */
const pendek = (x) => require('crypto').createHash('sha256').update(typeof x === 'string' ? x : JSON.stringify(x)).digest('hex').slice(0, 16);
const sidik = () => pendek([mintaJuri([{ kalimat: [{ teks: 'x' }] }]), LULUS, NILAI, A.LEWAT, String(bacaan), String(bacaLembar), String(putuskan)]);
const cap = () => { const P = bahan(); return P && { sidik: sidik(), patokan: Object.fromEntries([...P.baik, ...P.buruk].map((x) => [x.id, pendek(x.kalimat.map((k) => k.teks))])) }; };
function kalibrasiBerlaku() { let k = null; try { k = require('./isi').baca('contoh/kalibrasi-juri-satir.json', null); } catch (e) { k = null; } const c = k && k.lulus && k.sidik === sidik() && cap(), L = c && Object.entries(k.patokan || {}); return c && L.length > 4 && L.filter(([id, x]) => c.patokan[id] === x).length >= L.length * 0.75 ? k : null; }
/** model yang boleh meluluskan: yang ikut terkalibrasi (minimal tiga lembar, paling banyak satu yang tidak sah atau meluluskan cerita buruk), atau yang urutannya di atas salah satunya. urut = daftar model dari server, terbaik dulu */
const terbukti = (k) => Object.entries((k && k.model) || {}).filter(([, x]) => x.lembar >= 3 && x.salah <= 1).map(([m]) => m);
const bolehMenilai = (k, m, urut = []) => { const S = terbukti(k), i = urut.indexOf(m); return S.includes(m) || (i >= 0 && S.some((s) => urut.indexOf(s) > i)); };
/**
 * minta(prompt) -> { json, model }. Hasil: { lulus, sidik, tabel: [{ id, peran, nilai, lolos, cocok }], model: { nama: { lembar, salah } }, panggilan }.
 * Lulus: paling banyak dua dari 16 karangan tangan gagal (juri yang agak pelit cuma memboroskan, tidak merusak), tidak ada cerita datar atau versi sisipan yang lolos, dan paling banyak satu versi rusak lain yang lolos. Lembar yang jawabannya tidak sah diulang dengan pasangan lain, paling banyak lima kali seluruhnya.
 */
async function kalibrasi(minta, log = () => {}, { giliran = 0, cadang = 5 } = {}) {
  const D = daftarLembar(giliran), tabel = [], model = {}, buang = []; let n = 0; if (!D.length) throw new Error('patokan juri Satir cerita tidak terbaca dari gudang (contoh/patokan-satir.json)');
  for (let i = 0; i < D.length; i++) for (let c = 0; ; c++) {
    const L = c ? acak(D[i], giliran + i * 13 + c * 101) : D[i], r = await minta(mintaJuri(L)), h = bacaLembar(r && r.json, L), m = (r && r.model) || '-', catat = (model[m] = model[m] || { lembar: 0, salah: 0 }); n++; catat.lembar++;
    if (!h.sah) { catat.salah++; buang.push({ lembar: i + 1, sebab: h.sebab }); log(`lembar ${i + 1}: jawaban juri dibuang (${h.sebab})`); if (cadang-- > 0) continue; D[i].forEach((x) => tabel.push({ id: x.id, peran: x.peran, nilai: null, lolos: false, cocok: false, lembar: i + 1 })); break; }
    let salah = 0; for (const x of h.H) { const q = putuskan(h.H, x), b = { id: x.id, peran: x.peran, nilai: q.nilai, mentah: +x.g.toFixed(1), rasa: +x.r.toFixed(1), bacaan: x.al.nilai, lepas: x.al.lepas, gugur: q.gugur, kurang: q.kurang, lolos: q.lolos, kode: A.nilai(x.kalimat, T.BANK().find((y) => y.id === x.ideId)), lembar: i + 1, cocok: q.lolos === (x.peran === 'baik') }; if (q.lolos && x.peran === 'buruk') salah++; tabel.push(b); log(barisTabel(b)); } if (salah) catat.salah++; break;
  }
  const baik = tabel.filter((b) => b.peran === 'baik'), buruk = tabel.filter((b) => b.peran === 'buruk'), lain = (b) => versiRusak(b.id), lulus = baik.filter((b) => !b.cocok).length <= 2 && !buruk.some((b) => !b.cocok && !lain(b)) && buruk.filter((b) => !b.cocok && lain(b)).length <= 1;
  return { lulus, ...cap(), tanggal: new Date().toISOString().slice(0, 10), panggilan: n, model, tabel, buang };
}
const barisTabel = (b) => `${b.id.padEnd(18)} ${b.peran.padEnd(5)} nilai ${b.nilai == null ? '-' : b.nilai.toFixed(1).padStart(4)} (mentah ${b.mentah}, rasa ${b.rasa}, bacaan ${b.bacaan}, tanpa sebab ${b.lepas.length}, kode ${b.kode}) ${b.lolos ? 'LOLOS' : 'gagal'} ${b.cocok ? 'cocok' : 'TIDAK COCOK'}`;
module.exports = { ASPEK, OPSI, LULUS, NILAI, RUSAK, HURUF, bahan, lembar, mintaJuri, bacaan, bacaLembar, bacaJuri, putuskan, sidik, cap, kalibrasiBerlaku, terbukti, bolehMenilai, daftarLembar, kalibrasi, barisTabel, acak };
