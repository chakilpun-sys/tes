'use strict';
/**
 * Studio v8 — pipeline/putar.js: video yang berulang mulus (TikTok, Shorts, dan Reels memutar ulang sendiri).
 * Permintaan pemilik 24 Des 2026: akhir video menyambung ke awal. Dipakai Satir harian bila naskah.loop = true:
 *   naskah : pertanyaan untuk komentar tetap ada, lalu kalimat terakhir menggantung ("Soalnya,") dan disambung kalimat pertama saat video diputar lagi.
 *   suara  : kalimat pertama dibaca sekali lagi sesudah kalimat sambung supaya nadanya memang nada menyambung, lalu bagian itu dipotong.
 *   gambar : selama kalimat sambung, adegan pertama kembali (mesin/inti.js, adegan.ulang) sehingga bingkai terakhir = sebelum bingkai pertama.
 *   musik  : tempo digeser sedikit supaya panjang video pas kelipatan birama, lalu ujungnya disambung ke awal.
 */
const kataDari = (t) => String(t || '').trim().split(/\s+/).filter(Boolean);
const CADANGAN = 'Soalnya,', TANYA = 'Di sekitarmu, siapa yang paling begini?';

const ATURAN = `DUA kalimat penutup, urutannya tetap:
   a. Kalimat SEBELUM terakhir = PERTANYAAN ke penonton, maksimal 10 kata, diakhiri tanda tanya. Pertanyaan yang gampang dan gatal dijawab di komentar (pilihan, pengalaman, atau siapa temanmu yang begini), bukan pertanyaan umum seperti "gimana menurutmu?".
   b. Kalimat TERAKHIR = KALIMAT SAMBUNG: 1-4 kata yang BELUM SELESAI dan diakhiri koma. Video diputar berulang otomatis, jadi sesudahnya penonton langsung mendengar kalimat 1 lagi. Pertanyaan + kalimat sambung + kalimat 1 HARUS terdengar wajar kalau dibaca berurutan: kalimat 1 menjadi alasan atau lanjutan dari pertanyaan itu.
   BENAR: "Di kantormu, siapa yang paling senang dengar kabar ini?" lalu "Soalnya," lalu "Iran libur gara-gara listrik."
   BENAR: "Kamu pernah pulang tanpa sabunnya?" lalu "Terus besoknya," lalu "kamu masuk minimarket, niatnya cuma beli sabun."
   SALAH: berakhir di pertanyaan tanpa kalimat sambung. SALAH: kalimat sambung yang sudah selesai ("Jadi begitu.") atau yang mengulang isi kalimat 1.
   Pilih kata sambung yang paling cocok dengan naskah ini, jangan selalu memakai contoh di atas.`;

/** Kalimat sambung yang sah: pendek, menggantung, bukan pertanyaan. */
function sah(t) { const n = kataDari(t).length; return n >= 1 && n <= 5 && !/[.?!]/.test(String(t)); }
/** Penulis kadang hanya menulis penutupnya di "sambungan" (24 Des 2026): ambil pertanyaan dan kalimat sambungnya dari sana. */
function dariSambungan(naskah) {
  const rapi = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim(), m = /^\s*([^?]{6,110}\?)\s*(.+)$/.exec(String(naskah.sambungan || '')); if (!m) return null;
  const awal = rapi(naskah.kalimat[0].teks), w = kataDari(m[2]); for (let i = 1; i <= 5 && i < w.length; i++) if (awal.startsWith(rapi(w.slice(i, i + 3).join(' '))) && sah(w.slice(0, i).join(' '))) return { tanya: m[1].trim(), sambung: w.slice(0, i).join(' ').replace(/[,;:-]+$/, '') + ',' };
  return null;
}
/** Pastikan naskah berakhir dengan pertanyaan (pancingan komentar, permintaan pemilik) lalu kalimat sambung. */
function rapikan(naskah) {
  const k = naskah.kalimat, z = k[k.length - 1], bersih = String(z.teks).trim().replace(/(\.{2,}|…|[,;:-])+$/, '').trim(), catatan = [], dr = dariSambungan(naskah); naskah.loop = true;
  if (sah(bersih)) z.teks = bersih + ','; else { k.push({ teks: dr ? dr.sambung : CADANGAN, tekan: [], adegan: z.adegan, arahan: {} }); catatan.push(dr ? 'kalimat sambung diambil dari rancangan editor' : 'kalimat sambung ditambahkan otomatis'); }
  const q = k[k.length - 2]; if (!/\?\s*$/.test(q.teks)) { k.splice(k.length - 1, 0, { teks: dr ? dr.tanya : TANYA, tekan: [], adegan: 'teks', arahan: { teksLayar: dr ? 'Jawab di komentar' : 'Siapa orangnya?' } }); catatan.push(dr ? 'pertanyaan diambil dari rancangan editor' : 'PERIKSA: penulis lupa pertanyaan, dipakai pertanyaan cadangan'); }
  return catatan;
}

/** Buang ulangan kalimat pertama di ujung rekaman. nar.waktu memuat n+1 kalimat; hasilnya n kalimat. */
function potongUlangan(nar, sr, n) {
  const W = nar.waktu, a = W.kata.filter((k) => k.kalimat === n - 1).pop(), b = W.kata.find((k) => k.kalimat === n); if (!a || !b) throw new Error('kalimat sambung tidak ditemukan di rekaman');
  const y = nar.y, h = Math.round(sr * 0.005), tenaga = (t) => { let e = 0; const i0 = Math.max(0, Math.round(t * sr) - h); for (let i = i0; i < i0 + 2 * h && i < y.length; i++) e += y[i] * y[i]; return 10 * Math.log10(e / (2 * h) + 1e-10); };
  // titik paling sepi di sekitar batas; di hening panjang diambil 0,28 dtk sesudah kata terakhir
  let t = b.mulai, min = Infinity; for (let u = Math.max(a.mulai + 0.08, a.selesai - 0.1); u <= Math.max(b.mulai + 0.05, a.selesai + 0.05); u += 0.005) { const e = tenaga(u); if (e < min - 0.5) { min = e; t = u; } }
  const u0 = Array.from({ length: 200 }, (_, i) => tenaga(i / 200 * y.length / sr)).sort((p, q) => p - q), keras = u0[186], hening = min < keras - 26;
  if (hening) { const batas = keras - 28; let awal = t, akhir = t; while (awal > a.mulai && tenaga(awal - 0.005) < batas) awal -= 0.005; while (akhir < b.selesai && tenaga(akhir + 0.005) < batas) akhir += 0.005; t = Math.min(awal + 0.28, akhir - 0.01); }
  const m = Math.round(t * sr), o = y.slice(0, m), f = Math.round(sr * (hening ? 0.006 : 0.02)); for (let i = 1; i <= f && m - i >= 0; i++) o[m - i] *= i / f;
  const kata = W.kata.filter((k) => k.kalimat < n).map((k) => ({ ...k, selesai: Math.min(k.selesai, t) })), kalimat = W.kalimat.slice(0, n).map((k) => ({ ...k, selesai: Math.min(k.selesai, t) })), fps = W.amplopFps || 30;
  return { nar: { ...nar, y: o, waktu: { ...W, kata, kalimat, durasi: m / sr, amplop: (W.amplop || []).slice(0, Math.ceil(m / sr * fps)) } }, hening, jeda: Math.max(0, t - a.selesai) };
}

/** Musik berulang: buat(detik, bpm) = penghasil musik; bpm = tempo asli. Ujung hasil bersambung ke awalnya, tepat di ketukan. */
function musik(buat, durasi, sr, bpm) {
  const n = Math.round(durasi * sr), b0 = 240 / bpm; let N = Math.max(4, Math.round(durasi / b0 / 4) * 4); if (Math.abs(N * b0 / durasi - 1) > 0.09) N = Math.max(2, Math.round(durasi / b0 / 2) * 2); // akor 4 birama; bila terlalu jauh dari tempo asli, 2 birama
  const birama = durasi / N, tempo = 240 / birama, p = Math.round(4 * birama * sr), f = Math.round(0.04 * sr), m = buat(durasi + 4 * birama + 2.5, tempo);
  return { kanal: m.map((k) => { const o = k.slice(p, p + n); for (let i = 0; i < f; i++) { const w = (i + 1) / f; o[n - f + i] = (1 - w) * o[n - f + i] + w * k[p - f + i]; } return o; }), birama: N, tempo };
}
module.exports = { ATURAN, CADANGAN, sah, rapikan, potongUlangan, musik };
