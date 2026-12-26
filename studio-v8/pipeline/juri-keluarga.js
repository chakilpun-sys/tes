'use strict';
/**
 * Juri cerita keluarga yang DIKALIBRASI. Penyunting yang menilai karyanya sendiri memberi 10/10 pada naskah yang belum layak (uji 25 Des 2026), jadi penilaian dipisah:
 *   - juri membaca EMPAT naskah tanpa diberi tahu mana yang mana: naskah baru, satu episode bagus (lima episode yang disukai pemilik, bernilai 9), satu naskah buruk (n1/n2, bernilai 4,5), dan satu episode bagus lain yang sengaja dirusak (alur-keluarga.js rusak()). Urutannya diacak.
 *   - dua macam jawaban: NILAI 1-10 per aspek, dan BACAAN ALUR yang bisa dihitung kode (di kalimat mana kejutannya, mulai kalimat mana sudah tertebak, mana petunjuknya, kalimat mana yang tanpa sebab, penutupnya menagih kalimat mana).
 *   - nilai naskah baru dibaca relatif terhadap patokannya. Juri yang tidak bisa membedakan bagus dari buruk atau dari yang dirusak (misalnya 10 untuk semuanya) TIDAK SAH: jawabannya dibuang.
 *   - juri wajib menunjuk kalimat terlemah naskah baru dengan nomor DAN kutipannya. Tanpa minimal tiga penunjukan yang benar, penilaiannya tidak sah.
 * KALIBRASI (kalibrasi()): lima episode bagus harus lolos, n1, n2, dan versi rusaknya harus gagal. Hasilnya disimpan di gudang (contoh/kalibrasi-juri.json) bersama sidik perintah dan patokannya; tanpa itu naskahKeluarga tidak mau memakai juri.
 * Patokan ada di gudang privat: contoh/patokan-juri.json { baik: [{ id, berkas, peran, bedah, bocor }], buruk: [{ id, pencerita, kalimat, peran, sebab }] }.
 */
const A = require('./alur-keluarga'), kecil = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(), rapi = (s, n = 300) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);
const ASPEK = { jelas: 'sekali dengar langsung paham siapa berbuat apa, kapan, dan kenapa', sebab: 'tiap kejadian akibat dari yang sebelumnya; tidak ada yang tiba-tiba, urutannya tidak terbalik', suara: 'penceritanya punya sikap, kebiasaan, dan keluhan sendiri; bukan laporan "dia ke sana, terus dia begini"', lucu: 'lucunya dari kelakuan dan alasan orangnya, disampaikan datar; bukan dijelaskan', kejutan: 'akhirnya tidak tertebak tetapi masuk akal, petunjuknya sudah ada di awal, tidak bocor duluan', tokoh: 'tiap orang yang muncul punya alasan sendiri dan mengubah jalannya cerita; tidak ada yang cuma lewat', akhir: 'ceritanya selesai, terasa hangat, dan putaran terakhirnya menagih sesuatu dari awal dengan lucu', tampak: 'tiap kalimat bisa dibayangkan gambarnya: ada orang yang berbuat sesuatu atau benda yang kelihatan' };
/** nilai = batas lolos di skala patokan; jarak = selisih minimal bagus-buruk; jarakRusak = selisih minimal bagus-dirusak; alur = batas nilai bacaan alur */
const LULUS = { nilai: 7.5, aspek: 5.5, jarak: 1.5, jarakRusak: 0.7, tunjuk: 3, alur: 7 }, NILAI = { baik: 9, buruk: 4.5 }, PERAN_JURI = ['baru', 'baik', 'buruk', 'rusak'], HURUF = 'ABCD', CARA = ['petunjuk', 'urutan', 'bocor'];

// ------------------------------------------------------------------ patokan
let simpan = null;
/** { baik: [{ id, pencerita, kalimat, bedah, bocor }], buruk: [...] } atau null bila gudang tidak terbaca */
function bahan(segar) {
  if (simpan && !segar) return simpan; const isi = require('./isi'); let p = null; try { p = isi.baca('contoh/patokan-juri.json', null); } catch { p = null; } if (!p) return null;
  const pasang = (kal, peran) => kal.map((k, i) => ({ siapa: k.siapa || '', teks: k.teks, peran: (peran || [])[i] || '' })), baik = [].concat(p.baik || []).map((b) => { let n = null; try { n = isi.baca(b.berkas, null); } catch { n = null; } return n && Array.isArray(n.kalimat) && n.kalimat.length === (b.peran || []).length ? { ...b, judul: n.judul || '', pencerita: n.pencerita || 'benda di rumah', kalimat: pasang(n.kalimat, b.peran) } : null; }).filter(Boolean), buruk = [].concat(p.buruk || []).filter((x) => x && Array.isArray(x.kalimat)).map((b) => ({ ...b, kalimat: pasang(b.kalimat, b.peran) }));
  return baik.length > 1 && buruk.length ? (simpan = { baik, buruk }) : null;
}
const rusakkan = (b, cara) => ({ id: `${b.id}-${cara}`, asal: b.id, cara, pencerita: b.pencerita, kalimat: A.rusak(b.kalimat, cara, b) });
/** tiga pendamping naskah baru. bukan = id episode atau ide yang tidak boleh jadi pendamping */
function patokan(giliran = 0, bukan = '') { const P = bahan(); if (!P) return null; const B = P.baik.filter((b) => b.id !== bukan), g = Math.abs(Math.floor(giliran)), b = B[g % B.length], r = B.filter((x) => x !== b)[Math.floor(g / 3) % (B.length - 1)]; const U = P.buruk.filter((x) => x.id !== bukan && (!bukan || x.ide !== bukan)); /* ide yang sama jangan jadi pembanding: juri mengira dua versi satu cerita */ return { baik: b, buruk: (U.length ? U : P.buruk)[g % (U.length || P.buruk.length)], rusak: rusakkan(r, CARA[g % CARA.length]) }; }
/** urutan naskah di kertas juri: 24 kemungkinan, dipilih giliran */
function urutan(g) { const s = PERAN_JURI.slice(), o = []; let n = (Math.abs(Math.floor(g)) * 7 + 3) % 24; for (let i = 4; i > 0; i--) { o.push(s.splice(n % i, 1)[0]); n = Math.floor(n / i); } return o; }

// ------------------------------------------------------------------ perintah
const tulis = (n) => `(pencerita: ${n.pencerita || 'benda di rumah'})\n${n.kalimat.map((k, i) => `${i + 1}. ${k.siapa ? `[${k.siapa}] ` : ''}${k.teks}`).join('\n')}`;
function mintaJuri(baru, pt, urut) {
  const N = { baru, ...pt }, bentuk = `{"alur":{"kejutan":0,"tertebak":0,"petunjuk":[{"no":0,"kutip":""}],"yatim":[],"usaha":[],"tutup":{"no":0,"dari":0},"tempelan":[]},"nilai":{${Object.keys(ASPEK).map((a) => `"${a}":0`).join(',')}},"lemah":[{"no":0,"kutip":"","kenapa":"","usul":""}]}`;
  return `Kamu juri lomba naskah komedi keluarga yang terkenal pelit nilai. Kamu mewakili penonton dewasa yang mendengar SEKALI sambil rebahan, dan gampang pindah video.

${urut.map((u, i) => `NASKAH ${HURUF[i]} ${tulis(N[u])}`).join('\n\n')}

LANGKAH 1. BACA ALURNYA. Untuk tiap naskah, baca dari kalimat 1 seperti penonton yang belum tahu akhirnya, lalu isi "alur" dengan NOMOR kalimat:
- "kejutan": kalimat tempat jawabannya terbuka.
- "tertebak": kalimat PERTAMA yang sudah memberi tahu jawabannya. Kalau kamu baru tahu waktu kejutannya, tulis nomor kejutan itu. Kalau jawabannya sudah disebut di awal, tulis nomor awal itu.
- "petunjuk": kalimat sebelum kejutan yang waktu didengar terasa biasa, lalu sesudah kejutan kamu bilang "oh iya, pantas". Kutip 2-5 katanya. Kosongkan [] kalau tidak ada; jangan dipaksakan.
- "yatim": semua kalimat yang terjadi tanpa sebab, merujuk hal yang belum diceritakan, atau urutannya terbalik (akibat datang sebelum sebabnya).
- "usaha": kalimat tempat orang berbuat sesuatu untuk masalahnya.
- "tutup": kalimat penutup yang menagih sesuatu dari awal cerita ("no") dan kalimat awal yang ditagih ("dari"). Isi 0 kalau penutupnya tidak menagih apa pun.
- "tempelan": nama orang yang kalau dibuang ceritanya tetap sama.
LANGKAH 2. NILAI 1-10 untuk: ${Object.entries(ASPEK).map(([a, b]) => `${a} (${b})`).join('; ')}.
UKURAN: 9 = mau ditonton ulang dan dikirim ke keluarga; 7 = enak diikuti, ada satu dua yang lucu; 5 = paham ceritanya tetapi datar, atau ada bagian yang hilang; 3 = bingung. Keempat naskah ini mutunya BERBEDA, dan sebagian sengaja dirusak: petunjuknya dibuang, urutannya ditukar, atau jawabannya dibocorkan di awal. Nilai yang sama untuk semuanya berarti kamu tidak membaca. Nilai harus cocok dengan langkah 1: jawaban yang bocor di awal berarti kejutan paling tinggi 4; banyak kalimat yatim berarti jelas dan sebab paling tinggi 5; tanpa petunjuk berarti kejutan paling tinggi 6.
LANGKAH 3. Untuk TIAP naskah tunjuk empat kalimat yang paling lemah: nomornya, kutipan persis 3-6 kata dari kalimat itu, kenapa lemah, dan usul gantinya (pendek, bahasa rumah).
Jawab JSON: {"A":${bentuk},"B":{...},"C":{...},"D":{...}}`;
}

// ------------------------------------------------------------------ membaca jawabannya
const rata = (n) => Object.keys(ASPEK).reduce((a, k) => a + n[k], 0) / Object.keys(ASPEK).length, daftarNo = (v, N) => [...new Set([].concat(v || []).map((x) => Number(x && typeof x === 'object' ? x.no : x)).filter((x) => x >= 1 && x <= N))];
const memuat = (k, kutip) => { const q = kecil(kutip); return !!k && q.split(' ').length >= 2 && kecil(k.teks).includes(q); };
/** bacaan alur juri -> { nilai 0-10, gugur: [sebab yang tidak boleh lolos], catatan: [{ no, m }] } */
function nilaiBacaan(al, kal) {
  const N = kal.length, a = al || {}, kj = Number(a.kejutan) || 0, tb = Number(a.tertebak) || 0, yt = daftarNo(a.yatim, N).filter((x) => x > 1), us = daftarNo(a.usaha, N), pt = [].concat(a.petunjuk || []).filter((x) => { const n = Number(x && x.no); return n >= 1 && n <= N && (!kj || kj - n >= 3) && memuat(kal[n - 1], x.kutip); }), tt = a.tutup || {}, tutup = Number(tt.no) >= N * 0.6 && Number(tt.dari) >= 1 && Number(tt.no) - Number(tt.dari) >= 5, gugur = [], catatan = []; let v = 10;
  if (!kj) { v -= 3; gugur.push('kejutannya tidak ketemu'); } else { if (kj < N * 0.45) { v -= 2; gugur.push(`jawabannya terbuka di kalimat ${kj}`); } if (tb && tb < kj - Math.max(3, N * 0.2)) { v -= 3; gugur.push(`akhirnya sudah ketahuan di kalimat ${tb}`); catatan.push({ no: tb - 1, m: 'kata juri: dari kalimat ini jawabannya sudah ketahuan; samarkan', jenis: 'juri' }); } }
  if (!pt.length) { v -= 2.5; gugur.push('tidak ada petunjuk yang adil'); }
  if (yt.length > 1) { v -= Math.min(4, (yt.length - 1) * 0.8); yt.forEach((x) => catatan.push({ no: x - 1, m: 'kata juri: kalimat ini datang tanpa sebab atau urutannya terbalik; sambungkan dengan kalimat sebelumnya', jenis: 'juri' })); } if (yt.length >= Math.max(5, N * 0.2)) gugur.push(`${yt.length} kalimat tanpa sebab`);
  if (us.length < 3) v -= 1; if (!tutup) { v -= 1.5; } if ([].concat(a.tempelan || []).filter(Boolean).length > 1) v -= 1;
  return { nilai: +Math.max(0, v).toFixed(1), gugur, catatan, kejutan: kj, tertebak: tb, petunjuk: pt.length, yatim: yt.length, tutup };
}
/** jawaban juri -> { sah, sebab, nilai (skala patokan), aspek, alur, mentah, lemah: [{ no, m }], gugur, lolos } */
function bacaJuri(j, baru, urut, pt) {
  const tidak = (sebab, x) => ({ sah: false, sebab, lolos: false, lemah: [], kurang: [], gugur: [], ...x }); if (!j || typeof j !== 'object') return tidak('jawaban kosong'); const H = {}, N = { baru, ...pt };
  for (let i = 0; i < 4; i++) { const h = HURUF[i], x = j[h] || j['NASKAH ' + h] || {}, n = {}; for (const a of Object.keys(ASPEK)) { const v = Number((x.nilai || {})[a]); if (!(v >= 1 && v <= 10)) return tidak(`nilai ${a} naskah ${h} tidak ada`); n[a] = v; } if (!x.alur || typeof x.alur !== 'object') return tidak(`bacaan alur naskah ${h} tidak ada`); const al = nilaiBacaan(x.alur, N[urut[i]].kalimat), r = rata(n); H[urut[i]] = { n, r, al, g: (r + al.nilai) / 2, lemah: [].concat(x.lemah || []) }; }
  const { baru: b, baik, buruk, rusak } = H, mentah = Object.fromEntries(PERAN_JURI.map((p) => [p, +H[p].g.toFixed(1)])), rinci = Object.fromEntries(PERAN_JURI.map((p) => [p, { nilai: +H[p].r.toFixed(1), alur: H[p].al.nilai, gugur: H[p].al.gugur }]));
  if (baik.r - buruk.r < 1 || baik.g - buruk.g < LULUS.jarak) return tidak(`juri tidak bisa membedakan episode bagus (${mentah.baik}) dari naskah buruk (${mentah.buruk})`, { mentah, rinci });
  if (baik.g - rusak.g < LULUS.jarakRusak) return tidak(`juri tidak melihat naskah yang sengaja dirusak (bagus ${mentah.baik}, dirusak ${mentah.rusak})`, { mentah, rinci });
  const lemah = []; for (const x of b.lemah) { const no = Number(x && x.no) - 1, k = baru.kalimat[no]; if (!memuat(k, x && x.kutip) || !rapi(x.kenapa)) continue; if (!lemah.some((y) => y.no === no)) lemah.push({ no, m: `kata juri: ${rapi(x.kenapa, 160)}${rapi(x.usul) ? `. Usul: "${rapi(x.usul, 120)}"` : ''}`, jenis: 'juri' }); }
  if (lemah.length < LULUS.tunjuk) return tidak(`juri tidak menunjuk kalimatnya (${lemah.length} penunjukan yang benar, seharusnya ${LULUS.tunjuk})`, { mentah, rinci }); b.al.catatan.forEach((c) => { if (!lemah.some((y) => y.no === c.no)) lemah.push(c); });
  /* skala patokan: nilai baru dibaca di antara naskah buruk (4,5) dan episode bagus (9) */
  const skala = (h) => NILAI.buruk + ((b[h] - buruk[h]) / Math.max(1, baik[h] - buruk[h])) * (NILAI.baik - NILAI.buruk), nilai = +Math.max(1, Math.min(10, (skala('g') + skala('r')) / 2)).toFixed(1) /* alur yang rapi saja tidak cukup: nilai rasanya dihitung sekali lagi sendiri */, aspek = { ...b.n }, kurang = Object.keys(ASPEK).filter((a) => b.n[a] < LULUS.aspek), gugur = b.al.gugur.concat(b.al.nilai < LULUS.alur && !b.al.gugur.length ? [`alurnya bernilai ${b.al.nilai}`] : []);
  return { sah: true, sebab: '', nilai, aspek, alur: b.al, mentah, rinci, lemah, kurang, gugur, lolos: nilai >= LULUS.nilai && !kurang.length && !gugur.length };
}

// ------------------------------------------------------------------ kalibrasi
/** sidik perintah, batas, dan patokan: berubah satu saja, kalibrasinya harus diulang */
function sidik() { const P = bahan(); if (!P) return ''; const s = JSON.stringify([mintaJuri({ pencerita: 'x', kalimat: [{ teks: 'x' }] }, patokan(0), PERAN_JURI), LULUS, NILAI, P.baik.map((b) => [b.id, b.kalimat]), P.buruk.map((b) => [b.id, b.kalimat])]); return require('crypto').createHash('sha256').update(s).digest('hex').slice(0, 16); }
/** hasil kalibrasi yang masih berlaku, atau null */
function kalibrasiBerlaku() { let k = null; try { k = require('./isi').baca('contoh/kalibrasi-juri.json', null); } catch { k = null; } return k && k.lulus && k.sidik === sidik() ? k : null; }
/** yang diuji: tiap episode bagus sekali, n1 dan n2 sekali, lalu tiga cara merusak masing-masing sekali (episode asalnya bergiliran). Sepuluh panggilan */
function daftarUji() { const P = bahan(); if (!P) return []; return [...P.baik.map((b) => ({ ...b, harus: 'lolos' })), ...P.buruk.map((b) => ({ ...b, harus: 'gagal' })), ...CARA.map((c, i) => ({ ...rusakkan(P.baik[(i * 2) % P.baik.length], c), harus: 'gagal' }))]; }
/**
 * minta(prompt) -> jawaban JSON juri. Hasil: { lulus, sidik, tabel: [{ id, harus, nilai, alurKode, lolos, gugur, cocok }], pendamping, panggilan }.
 * Jawaban yang tidak sah diulang dengan pendamping lain, paling banyak dua kali per naskah.
 */
async function kalibrasi(minta, log = () => {}, { giliran = 0, maks = 16 } = {}) {
  const D = daftarUji(), tabel = [], pendamping = []; let panggilan = 0; if (!D.length) throw new Error('patokan juri tidak terbaca dari gudang (contoh/patokan-juri.json)');
  for (let i = 0; i < D.length; i++) { const d = D[i]; let h = null; for (let c = 0; c < 3 && !(h && h.sah) && panggilan < maks; c++) { const g = giliran + i * 5 + c * 11, pt = patokan(g, d.asal || d.id), u = urutan(g); panggilan++; h = bacaJuri(await minta(mintaJuri(d, pt, u)), d, u, pt); if (h.rinci) pendamping.push({ untuk: d.id, baik: pt.baik.id, buruk: pt.buruk.id, rusak: pt.rusak.id, mentah: h.mentah, rinci: h.rinci, sah: h.sah }); if (!h.sah) log(`${d.id}: jawaban juri dibuang (${h.sebab})`); }
    const b = { id: d.id, harus: d.harus, alurKode: A.nilaiAlur(d.kalimat), sah: !!(h && h.sah), nilai: h && h.sah ? h.nilai : null, bacaan: h && h.sah ? h.alur.nilai : null, gugur: (h && h.gugur) || [], lolos: !!(h && h.lolos), sebab: h && h.sah ? '' : (h && h.sebab) || 'kehabisan jatah panggilan' }; b.cocok = b.sah && b.lolos === (d.harus === 'lolos'); tabel.push(b); log(barisTabel(b)); }
  return { lulus: tabel.every((b) => b.cocok), sidik: sidik(), tanggal: new Date().toISOString().slice(0, 10), panggilan, tabel, pendamping };
}
const barisTabel = (b) => `${b.id.padEnd(20)} harus ${b.harus.padEnd(6)} juri ${b.nilai == null ? '-' : b.nilai.toFixed(1)} (bacaan alur ${b.bacaan == null ? '-' : b.bacaan.toFixed(1)}, hitungan kode ${b.alurKode.toFixed(1)}) ${b.lolos ? 'LOLOS' : 'gagal'} ${b.cocok ? 'cocok' : 'TIDAK COCOK'}${b.gugur.length ? ` | ${b.gugur.join('; ')}` : ''}${b.sebab ? ` | ${b.sebab}` : ''}`;
module.exports = { ASPEK, LULUS, NILAI, CARA, PERAN_JURI, HURUF, bahan, patokan, urutan, rusakkan, mintaJuri, bacaJuri, nilaiBacaan, sidik, kalibrasiBerlaku, daftarUji, kalibrasi, barisTabel };
