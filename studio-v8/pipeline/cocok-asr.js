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
module.exports = { bandingkan, BATAS_GESER, BATAS_KATA, MIN_COCOK };
