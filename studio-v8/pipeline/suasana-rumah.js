'use strict';
/**
 * Studio v8 — pipeline/suasana-rumah.js: musik gubahan sendiri untuk cerita keluarga Pojok Bersuara.
 * Petikan senar mengendap di malam hari, petikan riang di siang hari, sendu di jalan; ikut potongan gambar. Potongan bertanda "hening" = musik berhenti (jeda lucu).
 */
const { SR } = require('./audio');
const acak = (n) => { let s = (n * 9301 + 49297) % 233280; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
/** petikan senar (Karplus-Strong) */
const kotak = new Map(); function petik(m, dur, redup, terang, r) { const k = [m, dur, redup, terang].join(); if (kotak.has(k)) return kotak.get(k); const n = Math.floor(dur * SR), p = SR / hz(m), N = Math.max(2, Math.floor(p)), fr = p - N, b = new Float32Array(N + 1), o = new Float32Array(n); let lp = 0; for (let i = 0; i <= N; i++) { lp += terang * ((r() * 2 - 1) - lp); b[i] = lp; } let j = 0, z = 0; for (let i = 0; i < n; i++) { const a = b[j], c = b[(j + 1) % (N + 1)], v = a * (1 - fr) + c * fr; z += 0.55 * (v - z); b[j] = (v * 0.5 + z * 0.5) * redup; o[i] = v * Math.min(1, i / 40) * Math.min(1, (n - i) / 900); j = (j + 1) % (N + 1); } let pk = 0; for (const v of o) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < n; i++) o[i] /= pk || 1; kotak.set(k, o); return o; }
const _ = null, LAGU = {
  malam: { bas: [[45, _, _, 40, 45, _, 40, _], [41, _, _, 48, 41, _, 40, _], [38, _, _, 45, 38, _, 39, _], [40, _, _, 47, 40, _, 44, _]], nada: [[69, _, 72, _, 71, _, _, _], [69, _, 64, _, 65, 64, _, _], [62, _, 65, _, 64, _, 63, _], [64, _, _, _, 68, _, 71, _]], jentik: 1, akor: null },
  siang: { bas: [[48, _, 43, _, 48, _, 43, _], [45, _, 40, _, 45, _, 47, _], [41, _, 48, _, 41, _, 42, _], [43, _, 38, _, 43, _, 47, _]], nada: [[67, 64, 60, 64, 67, _, 69, _], [67, _, 64, _, 62, _, _, _], [65, 69, 72, 69, 67, _, 64, _], [62, _, 67, _, 71, _, _, _]], jentik: 0.6, akor: [[60, 64, 67], [60, 64, 69], [60, 65, 69], [59, 62, 67]] },
  jalan: { bas: [[45, _, _, _, 40, _, _, _], [41, _, _, _, 48, _, _, _], [38, _, _, _, 45, _, _, _], [40, _, _, _, 40, _, _, _]], nada: [[72, _, _, 71, 69, _, _, _], [69, _, _, 67, 65, _, _, _], [65, _, _, 64, 62, _, _, _], [64, _, _, _, _, _, _, _]], jentik: 0, akor: null }
};
function buat(story, benih = 1) {
  const r = acak(benih + 7), n = Math.ceil((story.durasi + 1) * SR), L = new Float32Array(n), R = new Float32Array(n), t8 = 60 / 106 / 2, isi = (o, t, g, pan) => { const i0 = Math.floor(t * SR), a = g * (1 - Math.max(0, pan)), b = g * (1 + Math.min(0, pan)); for (let i = 0; i < o.length && i0 + i < n; i++) if (i0 + i >= 0) { L[i0 + i] += o[i] * a; R[i0 + i] += o[i] * b; } };
  const suasana = (t) => { const s = story.syuting.find((x) => t < x.selesai) || story.syuting[story.syuting.length - 1]; return s.musik || (s.tempat === 'jalan' ? 'jalan' : s.malam ? 'malam' : 'siang'); };
  const jentikan = new Float32Array(Math.floor(0.09 * SR)); { let a = 0, b = 0; for (let i = 0; i < jentikan.length; i++) { const x = r() * 2 - 1, f = 0.28; b += f * (x - a - 0.5 * b); a += f * b; jentikan[i] = b * Math.exp(-i / SR * 85) * 1.3; } }
  let lalu = '', bar = 0, k = 0; for (let t = 0; t < story.durasi - 0.6; t += t8, k++) { const nm = suasana(t + 0.02), g = LAGU[nm]; if (nm !== lalu) { lalu = nm; k = 0; bar = 0; } if (k && k % 8 === 0) bar++; const i = k % 8, B = bar % 4, ay = i % 2 ? 0.018 : 0, v = 0.86 + r() * 0.2; const b = g.bas[B][i], m = g.nada[B][i]; if (b) isi(petik(b, 0.75, 0.993, 0.22, r), t + ay, 0.34 * v, 0); if (m && !(bar % 8 > 5 && nm === 'malam' && i > 3)) isi(petik(m, nm === 'jalan' ? 1.1 : 0.42, nm === 'jalan' ? 0.996 : 0.972, 0.5, r), t + ay, 0.25 * v, 0.22); if (g.akor && i % 2 === 1) g.akor[B].forEach((c, z) => isi(petik(c + 12, 0.26, 0.955, 0.62, r), t + ay + z * 0.008, 0.055 * v, -0.35)); if (g.jentik && (i === 2 || i === 6)) isi(jentikan, t, 0.2 * g.jentik * v, 0.3); }
  // ruang kecil: gema pendek
  for (const [d, g] of [[0.031, 0.2], [0.053, 0.14], [0.089, 0.09]]) { const j = Math.floor(d * SR); for (let i = n - 1; i >= j; i--) { const a = L[i - j], b = R[i - j]; L[i] += b * g; R[i] += a * g; } }
  // jeda lucu dan ekor
  const g = new Float32Array(n).fill(1), f = 0.07 * SR; story.syuting.filter((s) => s.hening != null && s.hening !== false).forEach((s) => { const a = (s.mulai + (typeof s.hening === 'number' ? s.hening : 0)) * SR, b = s.selesai * SR; for (let i = Math.max(0, Math.floor(a - f)); i < Math.min(n, b); i++) g[i] = Math.min(g[i], Math.max(0, 1 - (i - a + f) / f)); }); const ak = (story.durasi - 0.9) * SR; for (let i = 0; i < n; i++) { const e = g[i] * Math.max(0, Math.min(1, 1 - (i - ak) / (0.8 * SR))); L[i] *= e; R[i] *= e; } return [L, R];
}
module.exports = { buat };
