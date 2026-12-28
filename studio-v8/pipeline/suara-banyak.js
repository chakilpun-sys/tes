'use strict';
/**
 * Studio v8 — pipeline/suara-banyak.js: suara episode KHUSUS ("khusus": true), boleh banyak tokoh dan banyak benda yang berucap. Episode biasa tidak lewat sini.
 * Mesin suara menerima paling banyak dua penutur per permintaan dan jatahnya ±10 permintaan sehari. Maka penutur dibagi BERPASANGAN (satu pasangan = satu rombongan = satu permintaan):
 *   - paling sedikit permintaannya: 5 penutur = 3, 8 penutur = 4. Dibagi per rentang kalimat, satu penutur akan terpecah ke beberapa permintaan (nadanya berubah-ubah) dan permintaannya lebih banyak;
 *   - semua ucapan satu penutur direkam sekali jalan, jadi suara dan nadanya sinambung dari awal sampai akhir cerita;
 *   - yang paling sering bersahutan dipasangkan, supaya tanya jawabnya terdengar bersambung;
 *   - rombongan rusak direkam ulang sendiri, yang lain tidak tersentuh.
 * Tiap rombongan diperiksa dan dikunci waktunya sendiri, disamakan kerasnya, lalu dirangkai menurut urutan kalimat dengan sambungan yang selalu jatuh di hening.
 * Rekaman yang sudah lolos disimpan menurut ISI permintaannya, jadi percobaan berikutnya hanya merekam yang belum ada. Kuota habis atau server ramai tidak diulang-ulang.
 */
const fs = require('fs'), path = require('path'), S = require('./suara-rumah'), { NADA_TOKOH, NADA_PENCERITA } = require('./nada-keluarga'), P = require('../mesin3d/film/penutur');
/** paling banyak 4 rekaman untuk satu episode (8 pengisi suara), ditambah 2 rekam ulang bila ada yang rusak: masih di bawah jatah sehari */
const MAKS_ROMBONGAN = 4, MAKS_ULANG = 2, MODEL = 'gemini-3.8-flash-tts', RATE = 24000;
const UMUM = { ...Object.fromEntries(NADA_PENCERITA.map((n) => [n, S.NADA[n]])), biasa: 'relaxed and matter-of-fact, natural everyday Indonesian', cerita: 'natural conversational Indonesian, lively pitch' };
/** nada buatan tangan di suara-rumah.js yang ditulis untuk satu tokoh tertentu */
const NADA_LAMA = { bapak: ['cemas', 'ngaku', 'lega'], kakek: ['puas', 'lugu'], nenek: ['sahut', 'cari', 'haru'], adik: ['pahlawan'] };

/** nada yang boleh ditulis untuk penutur ini ('' = pencerita utama) */
const pilihanNada = (s) => (!s ? NADA_PENCERITA : NADA_TOKOH[s] ? [...NADA_TOKOH[s], ...(NADA_LAMA[s] || [])] : Object.keys(UMUM));
const arahan = (s, nada) => { if (!s || NADA_TOKOH[s]) return S.NADA[nada]; const w = s === 'kakak' ? P.WATAK_KAKAK : (P.ORANG[s] || P.BENDA[s]).watak; return `${w}, ${UMUM[nada]}`; };
/** suara penutur: { suara, naik } */
const suaraUntuk = (s, narator) => (!s ? { suara: narator, naik: 1 } : S.TOKOH[s] ? { suara: S.TOKOH[s], naik: S.NAIK[s] || 1 } : P.ORANG[s] || P.BENDA[s] ? { suara: (P.ORANG[s] || P.BENDA[s]).suara, naik: (P.ORANG[s] || P.BENDA[s]).naik || 1 } : null);

/** Temuan pada pembagian suara, dengan bahasa yang bisa dibaca pemilik. Dipakai pemeriksa naskah dan produksi SEBELUM jatah suara dipakai. */
function periksaSuara(naskah, narator = 'Sadachbia') {
  const salah = [], K = naskah.kalimat, nama = (s) => (s ? P.namaPenutur(s) : `${P.namaPenutur(P.bendaUtama(naskah))} (pencerita)`), siapa = K.map((k) => P.penuturKalimat(naskah, k)), semua = [...new Set(siapa)];
  if (!naskah.khusus) { const lain = semua.filter(Boolean); if (lain.length > 1) salah.push(`Episode biasa paling banyak satu tokoh yang berucap, di sini ada ${lain.length}: ${lain.map(nama).join(', ')}. Kalau memang mau ramai, jadikan episode khusus: tulis "khusus": true di naskahnya.`); return salah; }
  const asing = semua.filter((s) => !suaraUntuk(s, narator)); if (asing.length) return [`${asing.join(', ')} belum punya suara. Yang bisa berucap: ${[...Object.keys(P.KELUARGA), ...Object.keys(P.ORANG), ...Object.keys(P.BENDA)].join(', ')}.`];
  if (semua.length > MAKS_ROMBONGAN * 2) salah.push(`Pengisi suaranya ${semua.length} (${semua.map(nama).join(', ')}), paling banyak ${MAKS_ROMBONGAN * 2}. Satu rekaman hanya memuat dua suara dan jatah rekaman sehari terbatas. Kurangi ${semua.length - MAKS_ROMBONGAN * 2}.`);
  const pakai = new Map(); for (const s of semua) { const v = suaraUntuk(s, narator), q = v.suara + '|' + v.naik; if (pakai.has(q)) salah.push(`${nama(pakai.get(q))} dan ${nama(s)} memakai suara yang sama, penonton tidak bisa membedakannya. Ganti salah satunya.`); else pakai.set(q, s); }
  K.forEach((k, i) => { const s = siapa[i], boleh = pilihanNada(s); if (!k.teks || !/[\p{L}\p{N}]/u.test(k.teks)) salah.push(`Kalimat ${i + 1} kosong.`); if (s && !k.nada) salah.push(`Kalimat ${i + 1} (${nama(s)}) belum diberi nada. Pilihannya: ${boleh.join(', ')}.`); else if (k.nada && !boleh.includes(k.nada)) salah.push(`Kalimat ${i + 1}: nada "${k.nada}" bukan untuk ${nama(s)}. Pilihannya: ${boleh.join(', ')}.`); });
  return salah;
}

/** Pasangkan penutur: semua susunan dicoba (paling banyak 105). Nilai = berapa kali keduanya bersahutan; suara yang sama tidak boleh satu permintaan; panjangnya diusahakan rata. */
function pasangkan(siapa, narator, kata) {
  const semua = [...new Set(siapa)], sahut = (a, b) => siapa.reduce((n, s, i) => n + (i && ((s === a && siapa[i - 1] === b) || (s === b && siapa[i - 1] === a)) ? 1 : 0), 0), sama = (a, b) => suaraUntuk(a, narator).suara === suaraUntuk(b, narator).suara, total = Object.values(kata).reduce((a, b) => a + b, 0) || 1; let terbaik = null;
  const coba = (sisa, sudah) => { if (!sisa.length) { const beban = sudah.map((g) => g.reduce((n, s) => n + kata[s], 0)), nilai = sudah.reduce((n, g) => n + (g[1] === undefined ? 0 : sahut(g[0], g[1]) - (sama(g[0], g[1]) ? 1000 : 0)), 0) - (Math.max(...beban) - Math.min(...beban)) / total; if (!terbaik || nilai > terbaik.nilai + 1e-9) terbaik = { nilai, pasang: sudah.map((g) => g.slice()) }; return; }
    const [a, ...lain] = sisa; lain.forEach((b, i) => coba(lain.filter((_, j) => j !== i), [...sudah, [a, b]])); if (sisa.length % 2) coba(lain, [...sudah, [a]]); };
  coba(semua, []); return terbaik.pasang;
}
/** naskah -> daftar rombongan { no, penutur:['', 'ibu'], indeks:[kalimat...], bagian:[{ siapa, nada, teks }], badan (isi permintaan), sidik } */
function rencana(naskah, narator = 'Sadachbia') {
  const salah = periksaSuara(naskah, narator); if (salah.length) throw new Error('Naskah belum bisa direkam. ' + salah.join(' '));
  const siapa = naskah.kalimat.map((k) => P.penuturKalimat(naskah, k)), kata = {}; siapa.forEach((s, i) => { kata[s] = (kata[s] || 0) + naskah.kalimat[i].teks.split(/\s+/).length; });
  return pasangkan(siapa, narator, kata).map((penutur) => {
    const indeks = siapa.map((s, i) => (penutur.includes(s) ? i : -1)).filter((i) => i >= 0), bagian = [];
    indeks.forEach((i) => { const s = siapa[i], n = naskah.kalimat[i].nada || 'cerita', z = bagian[bagian.length - 1]; if (z && !s && !z.siapa && z.nada === n && z.akhir === i - 1) { z.teks += '\n' + naskah.kalimat[i].teks; z.akhir = i; } else bagian.push({ siapa: s, nada: n, teks: naskah.kalimat[i].teks, akhir: i }); });
    const dua = penutur.length === 2, sebut = (s) => (s === penutur[0] ? 'Pencerita' : 'Tokoh'), isi = bagian.map((b) => ({ type: 'text', text: b.teks, annotations: [{ type: 'speech_metadata', ...(dua ? { speaker: sebut(b.siapa) } : {}), style: arahan(b.siapa, b.nada) }] })); // nama penutur sengaja sama dengan episode biasa: yang sudah terbukti diterima
    const badan = { model: MODEL, input: [{ type: 'user_input', content: isi }], response_format: { type: 'audio', mime_type: 'audio/l16', sample_rate: RATE }, generation_config: { speech_config: dua ? { speakers: penutur.map((s) => ({ speaker: sebut(s), voice: suaraUntuk(s, narator).suara })) } : [{ voice: suaraUntuk(penutur[0], narator).suara }] } };
    return { penutur, indeks, bagian: bagian.map(({ akhir, ...b }) => b), badan, nama: penutur.map((s) => (s ? P.namaPenutur(s) : 'pencerita')).join(' & '), sidik: require('crypto').createHash('sha1').update(JSON.stringify(badan)).digest('hex').slice(0, 16) };
  }).sort((a, b) => a.indeks[0] - b.indeks[0]).map((r, i) => ({ no: i + 1, ...r }));
}

/** Apakah rekaman satu rombongan utuh? Mengembalikan alasan rusak, '' = baik. `asr` = kata yang didengar pengenal suara: [[mulai, selesai, kata]] */
function periksaRombongan(kata, asr, detik) {
  const C = require('./cocok-asr'), A = kata.map((k) => C.norm(k.w)), B = asr.map((k) => C.norm(k[2])).filter(Boolean), pas = C.cocokkan(A, asr.map((k) => C.norm(k[2]))), total = A.filter(Boolean).length, per = new Map(); kata.forEach((k, i) => { if (!A[i]) return; const x = per.get(k.kalimat) || [0, 0]; x[1]++; per.set(k.kalimat, x); }); pas.forEach(([i]) => { per.get(kata[i].kalimat)[0]++; });
  if (pas.length / total < 0.7) return `hanya ${pas.length} dari ${total} kata yang terdengar`; const hilang = [...per].find(([, [ada, n]]) => n >= 3 && ada / n < 0.34); if (hilang) return `ucapan ke-${hilang[0] + 1} di rekaman itu tidak terbaca`;
  if (B.length > total * 1.35 + 4) return `ada ${B.length - total} kata tambahan yang tidak ada di naskah`; if (detik > total / 1.1 + 8) return `terlalu lambat (${detik.toFixed(0)} detik untuk ${total} kata)`; if (detik < total / 5.5) return `terlalu cepat (${detik.toFixed(0)} detik untuk ${total} kata)`; return '';
}

/** keras suara (dB) bagian yang bersuara saja, tiap potongan 50 ms yang tidak lebih pelan dari 20 dB di bawah bagian terkeras */
function keras(y, sr, rentang = [[0, y.length / sr]]) { const h = Math.round(sr * 0.05), e = []; for (const [a, b] of rentang) for (let i = Math.max(0, Math.floor(a * sr)); i + h <= Math.min(y.length, b * sr); i += h) { let s = 0; for (let j = i; j < i + h; j++) s += y[j] * y[j]; e.push(s / h); } if (!e.length) return null; const u = e.slice().sort((a, b) => a - b), batas = u[Math.floor((u.length - 1) * 0.95)] / 100, k = e.filter((v) => v >= batas); return 10 * Math.log10(k.reduce((a, b) => a + b, 0) / k.length + 1e-12); }
/** titik paling sepi di antara dua detik: dipakai hanya bila tidak ada hening nyata di batas yang harus dipotong */
function titikSepi(y, sr, a, b) { if (b - a < 0.06) { const m = (a + b) / 2; a = m - 0.05; b = m + 0.05; } const h = Math.round(sr * 0.005); let p = (a + b) / 2, k = Infinity; for (let i = Math.max(0, Math.floor(a * sr)); i + h <= Math.min(y.length, b * sr); i += h) { let s = 0; for (let j = i; j < i + h; j++) s += y[j] * y[j]; if (s < k) { k = s; p = (i + h / 2) / sr; } } return p; }

/**
 * Rangkai rombongan menurut urutan kalimat. hasil[i] = { indeks, penutur per kalimat (siapa), y, waktu:{ kata, kalimat, hening } } dengan nomor kalimat setempat.
 * Kalimat berurutan dari rombongan yang sama disalin utuh (jeda aslinya terbawa); pindah rombongan dipotong di tengah hening dan disambung dengan hening pendek. Celah cerita disisipkan sesudahnya oleh susunJeda, sama dengan episode biasa.
 * Mengembalikan { y, waktu, catatan, keras } ; waktu.hening ikut dipetakan supaya susunJeda tahu tempat menyisipkan jeda.
 */
function rakit(hasil, jumlah, sr) {
  const TEPI = 0.12, letak = new Map(), catatan = []; hasil.forEach((r, i) => r.indeks.forEach((g, l) => letak.set(g, [i, l]))); const awalKata = hasil.map((r) => { const a = []; r.waktu.kata.forEach((k, q) => { if (a[k.kalimat] === undefined) a[k.kalimat] = q; }); return a; });
  // batas[l] = hening [a, b] sebelum kalimat l di rombongan itu
  const batas = hasil.map((r, i) => r.indeks.map((g, l) => { const K = r.waktu.kata, q = awalKata[i][l]; if (!l) return [0, K[q].mulai]; const h = (r.waktu.hening || {})[q]; if (h) return h; const p = titikSepi(r.y, sr, K[q - 1].selesai, K[q].mulai); return [p, p, true]; }));
  // keras suara: tiap rombongan disamakan, lalu beda antara dua penutur di dalamnya diperkecil (yang marah tetap sedikit lebih keras, yang berbisik tetap sedikit lebih pelan)
  const L = hasil.map((r) => { const per = {}; r.siapa.forEach((s, l) => { (per[s] = per[s] || []).push([r.waktu.kalimat[l].mulai, r.waktu.kalimat[l].selesai]); }); const d = Object.fromEntries(Object.entries(per).map(([s, z]) => [s, keras(r.y, sr, z)]).filter(([, v]) => v !== null)), v = Object.values(d); return { d, rata: v.reduce((a, b) => a + b, 0) / (v.length || 1) }; });
  const sasaran = L.reduce((a, x) => a + x.rata, 0) / L.length, gain = hasil.map((r, i) => r.siapa.map((s) => { const l = L[i].d[s] ?? L[i].rata, g = Math.max(-12, Math.min(12, sasaran - L[i].rata - 0.6 * (l - L[i].rata))); return Math.pow(10, g / 20); }));
  const olah = hasil.map((r, i) => { const y = new Float32Array(r.y.length), G = gain[i], tk = batas[i].map(([a, b], l) => (l ? Math.round((a + b) / 2 * sr) : 0)), f = Math.round(sr * 0.01); let l = 0; for (let j = 0; j < y.length; j++) { while (l + 1 < tk.length && j >= tk[l + 1]) l++; const w = l && j - tk[l] < f ? (j - tk[l]) / f : 1; y[j] = r.y[j] * (G[l] * w + (l ? G[l - 1] : 0) * (1 - w)); } return y; });
  // ruas = deretan kalimat yang bersebelahan di naskah DAN di rombongannya
  const ruas = []; for (let g = 0; g < jumlah; g++) { const [i, l] = letak.get(g), z = ruas[ruas.length - 1]; if (z && z.i === i && z.l1 === l - 1) z.l1 = l; else ruas.push({ i, l0: l, l1: l, g }); }
  const potong = ruas.map((z, n) => { const r = hasil[z.i], K = r.waktu.kata, A = batas[z.i][z.l0], akhirKata = K[(awalKata[z.i][z.l1 + 1] ?? K.length) - 1].selesai, E = z.l1 + 1 < r.indeks.length ? batas[z.i][z.l1 + 1] : [akhirKata, r.y.length / sr], a = n ? Math.max((A[0] + A[1]) / 2, A[1] - TEPI) : Math.max(0, A[1] - 0.25), b = n + 1 < ruas.length ? Math.min((E[0] + E[1]) / 2, E[0] + TEPI) : Math.min(r.y.length / sr, E[0] + 0.35); for (const [q, w] of [[A, z.l0], [E, z.l1 + 1]]) if (q[2]) catatan.push(`rombongan ${r.no || z.i + 1}: tidak ada hening sebelum ucapan ke-${w + 1}`); return { ...z, a, b: Math.max(b, a + 0.05), depan: Math.max(0, A[1] - a), buntut: Math.max(0, b - E[0]) }; });
  const bagian = [], kata = [], hening = {}; let n = 0; const taruh = (x) => { bagian.push([n, x]); n += x.length; };
  potong.forEach((z, m) => {
    const r = hasil[z.i], s0 = Math.round(z.a * sr), s1 = Math.round(z.b * sr), x = olah[z.i].slice(s0, s1), f0 = Math.min(x.length >> 1, Math.round(sr * 0.006)), f1 = Math.min(x.length >> 1, Math.round(sr * 0.03)); if (m) for (let j = 0; j < f0; j++) x[j] *= j / f0; if (m + 1 < potong.length) for (let j = 0; j < f1; j++) x[x.length - 1 - j] *= j / f1;
    let sambung = n / sr, tipis = 0; if (m) { const ada = potong[m - 1].buntut + z.depan; if (ada < 0.1) { tipis = 0.1 - ada; taruh(new Float32Array(Math.round(tipis * sr))); } }
    const t0 = n / sr - s0 / sr, q0 = kata.length, a = awalKata[z.i][z.l0], b = awalKata[z.i][z.l1 + 1] ?? r.waktu.kata.length;
    if (m) { const kiri = potong[m - 1].buntut, kanan = z.depan, p = sambung + tipis / 2, e = tipis / 2 + Math.min(kiri, kanan); hening[q0] = [p - e, p + e]; }
    for (let q = a; q < b; q++) { const k = r.waktu.kata[q]; if (q > a && (r.waktu.hening || {})[q]) hening[kata.length] = r.waktu.hening[q].map((v) => v + t0); kata.push({ ...k, kalimat: r.indeks[k.kalimat], mulai: k.mulai + t0, selesai: k.selesai + t0 }); } taruh(x);
  });
  const y = new Float32Array(n); bagian.forEach(([p, x]) => y.set(x, p)); let puncak = 0; for (let j = 0; j < n; j++) puncak = Math.max(puncak, Math.abs(y[j])); if (puncak > 0.97) for (let j = 0; j < n; j++) y[j] *= 0.97 / puncak;
  const kalimat = Array.from({ length: jumlah }, (_, g) => { const l = kata.filter((k) => k.kalimat === g); return { mulai: Math.max(0, l[0].mulai - 0.03), selesai: l[l.length - 1].selesai + 0.03 }; });
  return { y, waktu: { kata, kalimat, hening, durasi: n / sr, amplopFps: 30 }, catatan, ruas: ruas.length, gain: gain.map((G, i) => hasil[i].siapa.map((s, l) => [s, 20 * Math.log10(G[l])])) };
}

/**
 * Rekam (atau ambil dari simpanan), periksa, dan rangkai semua rombongan.
 * o: { naskah, narator, dir (folder kerja), simpanan (folder rekaman), log, asr(file) -> [[mulai, selesai, kata]] | null, kirim(badan) -> pcm (bawaan: server Gemini) }
 * asr tidak diberikan = tanpa pemeriksaan pendengaran (mode uji mesin).
 */
async function rekamSemua(o) {
  const audio = require('./audio'), { naskah, narator, dir, simpanan, log = () => {}, kirim = S.kirim } = o, R = rencana(naskah, narator), sr = audio.SR, fail = (r) => path.join(simpanan, `suara-${r.sidik}.pcm`); fs.mkdirSync(simpanan, { recursive: true }); for (const f of fs.readdirSync(simpanan)) { const g = path.join(simpanan, f); if (/^suara-.*\.(pcm|tmp)$/.test(f) && Date.now() - fs.statSync(g).mtimeMs > 21 * 86400e3) fs.rmSync(g, { force: true }); }
  let minta = 0, ulang = 0, cocok = 0, total = 0, naik = 0; const catatan = [], ada = R.filter((r) => fs.existsSync(fail(r))).length, hasil = []; log(`suara khusus: ${new Set(R.flatMap((r) => r.penutur)).size} pengisi suara dalam ${R.length} rekaman (${R.map((r) => r.nama).join('; ')})${ada ? `, ${ada} sudah tersimpan` : ''}`);
  const sudah = () => R.filter((r) => fs.existsSync(fail(r))).length, sisa = () => { const n = sudah(); return n ? `${n} dari ${R.length} rekaman sudah jadi dan disimpan, jadi percobaan berikutnya hanya merekam sisanya.` : ''; };
  const ambil = async (r) => { if (fs.existsSync(fail(r))) return { pcm: fs.readFileSync(fail(r)), lama: true }; let pcm; minta++; try { pcm = await kirim(r.badan); } catch (e) { e.message = `rekaman ${r.no} (${r.nama}): ${e.message}`; e.tambahan = sisa(); throw e; } fs.writeFileSync(fail(r) + '.tmp', pcm); fs.renameSync(fail(r) + '.tmp', fail(r)); return { pcm }; };
  for (const r of R) for (let coba = 0; ; coba++) {
    const { pcm } = await ambil(r), dk = path.join(dir, `suara-${r.no}`); fs.mkdirSync(dk, { recursive: true });
    const nar = pcm.length < RATE ? null : audio.olahNarasi(pcm, RATE, r.indeks.map((i) => naskah.kalimat[i].teks), { dir: dk, tempo: naskah.tempo || 1.0 }); let rusak = nar ? '' : 'rekamannya kosong';
    if (nar && o.asr) { let dengar; try { dengar = o.asr(nar.file, path.join(dk, 'asr.json')); } catch (e) { const g = new Error('Pemeriksa suara tidak jalan, jadi rekaman tidak bisa dipastikan utuh: ' + String(e.message || e).split('\n')[0].slice(0, 120) + '. ' + sisa()); throw g; }
      rusak = periksaRombongan(nar.waktu.kata, dengar, nar.waktu.durasi); if (!rusak) { const t = require('./cocok-asr').terapkanAsr(nar.waktu, dengar); nar.waktu.kata = t.kata; nar.waktu.kalimat = t.kalimat; cocok += t.cocok; total += t.total; } }
    if (rusak) { fs.rmSync(fail(r), { force: true }); if (coba || ulang >= MAKS_ULANG) throw new Error(`Rekaman ${r.no} (${r.nama}) rusak dua kali: ${rusak}. ${sisa()}`); ulang++; log(`rekaman ${r.no} (${r.nama}) rusak: ${rusak}. Hanya rekaman ini yang diulang`); continue; }
    const siapa = r.indeks.map((i) => P.penuturKalimat(naskah, naskah.kalimat[i])), w = S.kunciBatas(nar.y, sr, S.rapatkan(nar.y, sr, nar.waktu), nar.diamAsli); naik += S.naikkan(nar.y, sr, w, { kalimat: siapa.map((x) => ({ siapa: x })) }, dk, Object.fromEntries(r.penutur.map((x) => [x, suaraUntuk(x, narator).naik]).filter(([, f]) => f !== 1))); if (w.ragu && w.ragu.length) catatan.push(`rekaman ${r.no}: jeda di hening pendek (${w.ragu.length} tempat)`);
    log(`rekaman ${r.no}/${R.length} (${r.nama}): ${nar.waktu.durasi.toFixed(1)} dtk, batas terkunci ke hening ${w.terkunci}/${w.batas}`); hasil.push({ no: r.no, indeks: r.indeks, siapa, y: nar.y, waktu: w }); break;
  }
  const j = rakit(hasil, naskah.kalimat.length, sr); return { y: j.y, waktu: { ...j.waktu, amplop: audio.amplopDari(j.y) }, sinkron: o.asr ? { ok: true, diperiksa: true, maks: 0, cocok: `${cocok}/${total}`, alasan: '' } : undefined, catatan: [...catatan, ...j.catatan], minta, rombongan: R.length, naik, ruas: j.ruas, gain: j.gain };
}
/** suara robot untuk mode uji mesin (tanpa kuota): satu letupan nada per kata, tingginya khas tiap penutur */
async function suaraUji(badan) {
  const sc = badan.generation_config.speech_config, o = []; for (const b of badan.input[0].content) { const v = Array.isArray(sc) ? sc[0].voice : sc.speakers.find((x) => x.speaker === b.annotations[0].speaker).voice, f = 110 + ([...v].reduce((a, c) => a + c.charCodeAt(0), 0) % 12) * 14; for (const w of b.text.split(/\s+/)) { const n = Math.round(RATE * (0.1 + 0.05 * w.length)); for (let i = 0; i < n; i++) { const t = i / RATE; o.push(0.28 * Math.max(0, Math.sin(t * Math.PI * 7)) ** 0.5 * (Math.sin(t * 2 * Math.PI * f) + 0.4 * Math.sin(t * 6 * Math.PI * f)) * Math.min(1, i / 200, (n - i) / 200)); } for (let i = Math.round(RATE * (/[.?!]$/.test(w) ? 0.5 : /,$/.test(w) ? 0.2 : 0.05)); i > 0; i--) o.push(0); } }
  const p = Buffer.alloc(o.length * 2); let b = 7; o.forEach((v, i) => { b = (b * 1103515245 + 12345) % 2147483648; p.writeInt16LE(Math.round(v * 32767 + (b / 2147483648 - 0.5) * 16), i * 2); }); return p; // desis pelan: hening nol dianggap kata yang terpotong oleh pemeriksa jeda
}
module.exports = { suaraUji, rencana, periksaSuara, pasangkan, periksaRombongan, rakit, rekamSemua, keras, pilihanNada, suaraUntuk, MAKS_ROMBONGAN, MAKS_ULANG };
