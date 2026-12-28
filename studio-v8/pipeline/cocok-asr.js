'use strict';
/**
 * Pemeriksa singkron: bandingkan waktu kata hasil penyelaras dengan waktu kata dari pengenal suara (Whisper).
 * Murni fungsi (tanpa ffmpeg/python), dipakai produksi.js (menahan video yang meleset) dan uji-selaras/jalankan.js.
 *
 * kataSelaras: [{ w, kalimat, mulai }]   kataAsr: [[mulai, selesai, kata]]
 * Hasil: { ok, diperiksa, cocok, total, geser: [per kalimat, detik], maks, alasan }
 */
const BATAS_GESER = 0.5;   // satu kalimat bergeser > 0,5 dtk dari ucapan sebenarnya: tahan (kasus benar maks ±0,33)
const BATAS_KATA = 0.9;    // satu kata menyimpang > 0,9 dtk dari kalimatnya sendiri: tahan (kasus benar maks 0,65)
const MIN_COCOK = 0.5;     // kurang dari separuh kata cocok: pemeriksa tidak yakin, anggap belum terperiksa

const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9]/g, '');
const median = (l) => { const s = [...l].sort((a, b) => a - b); const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };

function cocokkan(a, b) { // LCS kata: pasangan indeks [i, j]
  const n = a.length, m = b.length; const t = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i][j] = a[i] && a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const p = []; let i = 0, j = 0;
  while (i < n && j < m) { if (a[i] && a[i] === b[j]) { p.push([i, j]); i++; j++; } else if (t[i + 1][j] >= t[i][j + 1]) i++; else j++; }
  return p;
}

function bandingkan(kataSelaras, kataAsr) {
  const A = kataSelaras.map((k) => norm(k.w)), B = kataAsr.map((k) => norm(k[2]));
  const pas = cocokkan(A, B); const total = A.filter(Boolean).length;
  const hasil = { ok: true, diperiksa: true, cocok: pas.length, total, geser: [], maks: 0, alasan: '' };
  if (!total || pas.length / total < MIN_COCOK) return { ...hasil, ok: false, diperiksa: false, alasan: `pengenal suara hanya mencocokkan ${pas.length}/${total} kata` };
  const per = new Map();
  for (const [i, j] of pas) { const k = kataSelaras[i].kalimat; if (!per.has(k)) per.set(k, []); per.get(k).push(kataSelaras[i].mulai - kataAsr[j][0]); }
  const alasan = []; let maks = 0;
  for (const [k, l] of [...per.entries()].sort((x, y) => x[0] - y[0])) {
    if (l.length < 3) continue;
    const g = median(l); hasil.geser.push([k, Math.round(g * 100) / 100]); maks = Math.max(maks, Math.abs(g));
    if (Math.abs(g) > BATAS_GESER) alasan.push(`kalimat ${k + 1} bergeser ${g.toFixed(2)} dtk`);
    const dk = Math.max(...l.map((x) => Math.abs(x - g)));
    if (dk > BATAS_KATA) alasan.push(`kalimat ${k + 1}: ada kata menyimpang ${dk.toFixed(2)} dtk`);
  }
  hasil.maks = Math.round(maks * 100) / 100;
  if (alasan.length) { hasil.ok = false; hasil.alasan = alasan.join('; '); }
  return hasil;
}

/**
 * Pakai waktu kata Whisper sebagai sumber waktu utama (untuk ucapan lambat/bervariasi yang membuat penyelaras tempo-seragam meleset).
 * Kata yang cocok memakai waktu Whisper; kata tak cocok diinterpolasi di antara tetangga cocok. Kalimat = kata pertama..terakhir.
 * Mengembalikan null (pakai penyelaras lama) bila yang cocok < 70%.
 */
function terapkanAsr(waktu, kataAsr) {
  const kata = waktu.kata, A = kata.map((k) => norm(k.w)), B = kataAsr.map((k) => norm(k[2]));
  const pas = cocokkan(A, B); const total = A.filter(Boolean).length;
  if (!total || pas.length / total < 0.7) return null;
  const m = new Array(kata.length).fill(null);
  for (const [i, j] of pas) m[i] = { a: kataAsr[j][0], b: Math.max(kataAsr[j][1], kataAsr[j][0] + 0.05) };
  const hasil = kata.map((k) => ({ ...k }));
  let i = 0;
  while (i < kata.length) {
    if (m[i]) { hasil[i].mulai = m[i].a; hasil[i].selesai = m[i].b; i++; continue; }
    let j = i; while (j < kata.length && !m[j]) j++;
    const t0 = i > 0 ? hasil[i - 1].selesai : 0;
    const t1 = j < kata.length ? m[j].a : Math.max(t0 + 0.2 * (j - i), kata[kata.length - 1].selesai);
    // durasi wajar per kata (bukan melar sampai kata cocok berikutnya, yang bisa melewati jeda antarkalimat)
    const nd = []; for (let q = i; q < j; q++) nd.push(0.12 + 0.07 * String(kata[q].w).length);
    let tot = nd.reduce((x, y) => x + y, 0); const ruang = Math.max(0.1, t1 - t0); const sk = tot > ruang ? ruang / tot : 1; tot *= sk;
    const samaKal = i > 0 && kata[i - 1].kalimat === kata[i].kalimat;
    let c = samaKal || j >= kata.length ? t0 : t1 - tot;
    for (let q = i; q < j; q++) { const d = nd[q - i] * sk; hasil[q].mulai = c; hasil[q].selesai = c + d; c += d; }
    i = j;
  }
  for (let q = 1; q < hasil.length; q++) { if (hasil[q].mulai < hasil[q - 1].mulai) hasil[q].mulai = hasil[q - 1].mulai; if (hasil[q].selesai < hasil[q].mulai + 0.03) hasil[q].selesai = hasil[q].mulai + 0.03; }
  const nk = waktu.kalimat.length, kal = [];
  for (let k = 0; k < nk; k++) {
    const l = hasil.filter((x) => x.kalimat === k);
    if (!l.length) { kal.push({ ...waktu.kalimat[k] }); continue; }
    kal.push({ mulai: Math.max(0, l[0].mulai - 0.05), selesai: l[l.length - 1].selesai + 0.1 });
  }
  for (let k = 1; k < nk; k++) if (kal[k].mulai < kal[k - 1].selesai) { const t = (kal[k].mulai + kal[k - 1].selesai) / 2; kal[k - 1].selesai = t; kal[k].mulai = t; }
  return { kata: hasil, kalimat: kal, cocok: pas.length, total };
}
module.exports = { terapkanAsr, bandingkan, cocokkan, norm, BATAS_GESER, BATAS_KATA, MIN_COCOK };
