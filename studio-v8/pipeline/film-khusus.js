'use strict';
/**
 * Studio v8 — pipeline/film-khusus.js: aturan episode KHUSUS cerita keluarga ("khusus": true di naskahnya) dan versi pendeknya untuk Facebook.
 *   khusus     : boleh sampai 8 pengisi suara (pipeline/suara-banyak.js) dan sampai 150 detik lewat "durasiMaks". Bawaannya tetap 88 detik, sama dengan episode biasa.
 *   pendek     : "pendek": true pada kalimat yang ikut versi Facebook (paling lama 88 detik; Facebook menolak di atas 90). Gambarnya ikut kalimatnya.
 *                Satu produksi menghasilkan dua video: bingkainya sama (tidak dirender dua kali), suaranya dipotong di hening, musik dan efeknya disusun ulang supaya tidak meloncat.
 *   nama berkas: harus memuat "film-khusus" (contoh/film-khusus-....json); dari nama itu workflow tahu mesin perlu waktu lebih lama dan rekaman suaranya perlu disimpan.
 * Hitungan waktu mesin: film 80 detik memakan ±50 menit render, jadi 150 detik ±94 menit, ditambah persiapan, suara, pemeriksaan, dan penyatuan ±15 menit = ±110 menit. Batas job biasa 90 menit tidak cukup, batas untuk film-khusus 180 menit.
 */
const S = require('./suara-banyak'), P = require('../mesin3d/film/penutur'), F = require('../mesin3d/film/susun');
const MAKS = 150, MAKS_BIASA = 90, BAWAAN = 88, MAKS_PENDEK = 88, FPS = 30, LAJU = 0.95; // LAJU: rekaman sungguhan 0,95 x perkiraan (periksa-keluarga.js)
const bernama = (f) => /film-khusus/.test(String(f || '')), dtk = (v) => Math.round(v) + ' detik', benda = (s) => !!P.BENDA[s];
/** perkiraan lama video dari naskahnya saja */
const kira = (kalimat, ekor) => (F.waktuKira(kalimat).durasi + ekor) * LAJU;

/** Pemeriksa naskah: { gagal: [pesan], peringatan: [pesan] }. gagal = tidak bisa diproduksi. Episode biasa yang benar tidak menghasilkan apa pun. berkas = nama berkasnya bila diketahui */
function periksaNaskah(n, { narator, berkas } = {}) {
  const gagal = S.periksaSuara(n, narator), peringatan = [], K = n.kalimat, ekor = n.ekor ?? 1.1, tanda = K.filter((k) => k.pendek).length, maks = n.durasiMaks || BAWAAN; if (n.durasiMaks !== undefined && !(Number(n.durasiMaks) > 0)) gagal.push('"durasiMaks" harus berupa angka detik.');
  if (!n.khusus) { if (maks > MAKS_BIASA) gagal.push(`Episode biasa paling lama ${MAKS_BIASA} detik, di sini "durasiMaks" ${maks}. Untuk yang lebih panjang tulis "khusus": true.`); if (tanda) gagal.push('Tanda "pendek" hanya untuk episode khusus: episode biasa sudah muat di Facebook.'); return { gagal, peringatan }; }
  if (maks > MAKS) gagal.push(`Episode khusus paling lama ${MAKS} detik, di sini "durasiMaks" ${maks}. YouTube Shorts berhenti di 180 detik dan mesin gambarnya butuh waktu.`);
  if (berkas && !bernama(berkas)) gagal.push(`Nama berkas episode khusus harus diawali "film-khusus", misalnya film-khusus-lebaran.json (sekarang: ${String(berkas).split('/').pop()}). Dari nama itu mesin tahu perlu waktu lebih lama.`);
  const lama = kira(K, ekor); if (lama > maks * 1.08) gagal.push(`Ceritanya kira-kira ${dtk(lama)}, batasnya ${maks}. Kurangi kira-kira ${Math.ceil((lama - maks) / lama * K.reduce((a, k) => a + k.teks.split(/\s+/).length, 0))} kata${maks < MAKS ? `, atau naikkan "durasiMaks" (paling banyak ${MAKS})` : ''}.`); else if (lama > maks) peringatan.push(`Ceritanya kira-kira ${dtk(lama)}, sedikit di atas batas ${maks}: jeda antarkalimat akan dirapatkan.`);
  // yang berucap sebaiknya kelihatan
  let S0 = []; K.forEach((k, i) => { if (k.syuting && k.syuting.length) S0 = k.syuting; const s = P.penuturKalimat(n, k); if (!s) return; const tampak = S0.some((a) => (a.lakon || []).some((L) => L.siapa === s) || (a.foto && !benda(s)) || (benda(s) && require('./bidikan-keluarga').rumahPencerita(s).includes(a.tempat || 'dapur'))); if (!tampak) peringatan.push(`Kalimat ${i + 1}: ${P.namaPenutur(s)} berucap tetapi tidak ada di gambarnya. Penonton tidak melihat siapa yang bicara.`); });
  // versi pendek
  if (!tanda) { if (lama > 89) peringatan.push(`Tidak ada kalimat bertanda "pendek": true, jadi video ${dtk(lama)} ini tidak akan tayang di Facebook (batasnya 90 detik).`); return { gagal, peringatan }; }
  const Q = K.filter((k) => k.pendek), lp = kira(Q, K[K.length - 1].pendek ? ekor : 0.4); if (!K[0].pendek) gagal.push('Kalimat 1 harus ikut versi pendek: judulnya ditempel di sana.'); if (lp > MAKS_PENDEK * 1.05) gagal.push(`Versi pendek untuk Facebook kira-kira ${dtk(lp)}, paling lama ${MAKS_PENDEK}. Hapus tanda "pendek" dari beberapa kalimat.`); else if (lp > MAKS_PENDEK * 0.97) peringatan.push(`Versi pendek kira-kira ${dtk(lp)}, terlalu dekat dengan batas ${MAKS_PENDEK}. Kalau hasil rekamannya lewat, Facebook dilewati.`); if (tanda < 4) peringatan.push(`Versi pendek hanya ${tanda} kalimat. Pastikan ceritanya tetap utuh.`); if (!K[K.length - 1].pendek) peringatan.push('Kalimat terakhir tidak ikut versi pendek. Pastikan versi pendek tetap punya penutup.');
  K.forEach((k, i) => { if (k.pendek && i && !K[i - 1].pendek && !(k.syuting && k.syuting.length)) peringatan.push(`Kalimat ${i + 1} ikut versi pendek tetapi memakai gambar kalimat sebelumnya yang tidak ikut. Beri gambar sendiri supaya sambungannya rapi.`); });
  return { gagal, peringatan };
}

/**
 * Bagian video yang ikut versi pendek: { bingkai: [[dari, sampai)], detik } atau { alasan } bila tidak bisa, null bila naskahnya tanpa tanda.
 * Dipotong di awal potongan gambar kalimat itu, dan selalu di antara dua ucapan. Kalau rekaman sungguhan membuatnya lewat batas, sisa hening di ujung tiap bagian dipangkas dulu.
 */
function rentangPendek(naskah, story) {
  if (!naskah.khusus || !naskah.kalimat.some((k) => k.pendek)) return null; const K = story.kalimat, n = K.length, ikut = naskah.kalimat.map((k) => !!k.pendek), f = (t) => Math.max(0, Math.ceil(t * FPS - 1e-6)), akhir = Math.ceil(story.durasi * FPS);
  const awal = K.map((k, i) => { if (!i) return 0; const s = story.syuting.find((x) => x._k === i), t = s ? s.mulai : k.mulai - 0.14; return Math.min(k.mulai - 0.02, Math.max(K[i - 1].selesai, t)); }), hitung = (buntut, ekor) => { const R = []; for (let i = 0; i < n; i++) { if (!ikut[i]) continue; const a = f(awal[i]), putus = i + 1 < n && !ikut[i + 1]; let b = i + 1 < n ? f(awal[i + 1]) : akhir; if (putus && buntut !== undefined) b = Math.min(b, f(K[i].selesai + buntut)); if (i + 1 === n && ekor !== undefined) b = Math.min(b, f(K[i].selesai + ekor)); const z = R[R.length - 1]; if (z && z[1] === a) z[1] = b; else R.push([a, b]); } return { bingkai: R, detik: R.reduce((s, [a, b]) => s + b - a, 0) / FPS }; };
  let r; for (const [b, e] of [[], [0.5, 2.5], [0.3, 1.2]]) { r = hitung(b, e); if (r.detik <= MAKS_PENDEK) return r; } return { alasan: `versi pendeknya ${r.detik.toFixed(0)} detik, lebih dari ${MAKS_PENDEK}` };
}
/** cerita dalam garis waktu versi pendek: cukup untuk musik dan efek suara (gambarnya tidak dirender ulang) */
function storyPendek(story, bingkai) {
  let n = 0; const R = bingkai.map(([a, b]) => { const r = { a: a / FPS, b: b / FPS, k: n / FPS }; n += b - a; return r; }), iris = (m, s) => R.map((r) => [Math.max(m, r.a), Math.min(s, r.b), r]).filter(([x, y]) => y - x > 0.01);
  const syuting = story.syuting.flatMap((s) => iris(s.mulai, s.selesai).map(([x, y, r]) => ({ ...s, mulai: x - r.a + r.k, selesai: y - r.a + r.k, ...(typeof s.hening === 'number' ? { hening: Math.max(0, s.hening - (x - s.mulai)) } : {}) })));
  const efekSuara = story.efekSuara.flatMap((e) => { if (e.bed && e.dur) return iris(e.t, e.t + e.dur).filter(([x, y]) => y - x > 0.8).map(([x, y, r]) => ({ ...e, t: x - r.a + r.k, dur: y - x })); const r = R.find((q) => e.t >= q.a - 0.06 && e.t < q.b - 0.03); return r ? [{ ...e, t: Math.max(0, e.t - r.a + r.k) }] : []; }).sort((x, y) => x.t - y.t);
  return { ...story, durasi: n / FPS, syuting, efekSuara, kalimat: story.kalimat.flatMap((k) => { const r = R.find((q) => k.mulai >= q.a - 0.05 && k.selesai <= q.b + 0.05); return r ? [{ ...k, mulai: k.mulai - r.a + r.k, selesai: k.selesai - r.a + r.k }] : []; }) };
}
/** narasi versi pendek: potongannya selalu di hening, tepinya dihaluskan 8 ms */
function suaraPendek(y, sr, bingkai) {
  const X = bingkai.map(([a, b]) => { const o = new Float32Array(Math.round((b - a) / FPS * sr)); o.set(y.subarray(Math.min(y.length, Math.round(a / FPS * sr)), Math.min(y.length, Math.round(a / FPS * sr) + o.length))); const f = Math.round(sr * 0.008); for (let i = 0; i < f; i++) { o[i] *= i / f; o[o.length - 1 - i] *= i / f; } return o; }), z = new Float32Array(X.reduce((s, x) => s + x.length, 0)); let p = 0; for (const x of X) { z.set(x, p); p += x.length; } return z;
}
module.exports = { periksaNaskah, rentangPendek, storyPendek, suaraPendek, bernama, kira, MAKS, MAKS_BIASA, MAKS_PENDEK, FPS };
