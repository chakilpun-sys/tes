'use strict';
/**
 * Studio v8 — pipeline/suasana-senter.js: musik latar Senter, disintesis sendiri (gratis, tanpa sampel, gubahan sendiri).
 * Kenapa: tanpa musik, jeda antarkalimat terasa kosong; dan "jangkrik" lama cuma tiga nada tit-tit elektronik yang jalan terus.
 * Isi: bantalan nada rendah yang ikut cahaya adegan (hangat, dingin, merah), denting logam jarang di jeda, desir napas, jangkrik malam yang tidak beraturan.
 * Menjelang "hening" musik mengembang lalu putus mendadak: itulah yang membuat penonton menahan napas.
 */
const SR = 48000, TAU = Math.PI * 2;
const acak = (b) => { let s = (b * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
// nada dasar D (146,8 Hz ke atas) supaya tidak menutupi narator lelaki (85-130 Hz); [frekuensi, kuat]
const AKOR = {
  hangat: [[[73.4, 0.3], [146.8, 0.8], [220, 0.55], [293.7, 0.4], [440, 0.12]], [[73.4, 0.3], [146.8, 0.8], [196, 0.5], [293.7, 0.4], [392, 0.14]]],
  dingin: [[[73.4, 0.35], [146.8, 0.8], [233.1, 0.55], [293.7, 0.3], [466.2, 0.12]], [[69.3, 0.35], [138.6, 0.8], [207.7, 0.45], [293.7, 0.3], [415.3, 0.12]]],
  merah: [[[73.4, 0.4], [146.8, 0.8], [155.6, 0.65], [311.1, 0.45], [440, 0.2], [466.2, 0.18]]]
};
const DENTING = { hangat: [440, 293.7, 392], dingin: [466.2, 311.1, 293.7, 415.3], merah: [311.1, 622.3] };

/** Gema ruangan (4 sisir + 2 penyebar per sisi). */
function gema(L, R, campur, lama) {
  [[L, [1557, 1617, 1491, 1422, 1277], [225, 556]], [R, [1580, 1640, 1514, 1445, 1300], [248, 579]]].forEach(([x, sisir, sebar]) => {
    const n = x.length, w = new Float32Array(n);
    sisir.forEach((d0) => { const d = Math.round(d0 * 1.9), g = Math.pow(0.001, d / SR / lama), b = new Float32Array(d); let p = 0, lp = 0; for (let i = 0; i < n; i++) { const y = b[p]; lp = y * 0.62 + lp * 0.38; b[p] = x[i] + lp * g; w[i] += y * 0.2; if (++p === d) p = 0; } });
    sebar.forEach((d) => { const b = new Float32Array(d); let p = 0; for (let i = 0; i < n; i++) { const y = b[p], v = w[i] + y * 0.5; b[p] = v; w[i] = y - v * 0.5; if (++p === d) p = 0; } });
    for (let i = 0; i < n; i++) x[i] = x[i] * (1 - campur * 0.4) + w[i] * campur;
  });
}

/** story: hasil storyboard Senter. Hasil: [kiri, kanan] sepanjang video. */
function buat(story, benih = 7) {
  const n = Math.ceil(story.durasi * SR), L = new Float32Array(n), R = new Float32Array(n), r = acak(benih); const ad = story.adegan, hening = (story.efekSuara || []).filter((e) => e.jenis === 'hening');
  // babak musik: adegan berurutan dengan cahaya sama digabung, dipecah tiap ±10 dtk supaya akornya bergerak
  const babak = []; ad.forEach((a) => { const c = (a.data || {}).cahaya || 'dingin', z = babak[babak.length - 1]; if (z && z.c === c && a.selesai - z.a < 11) z.b = a.selesai; else babak.push({ c, a: a.mulai, b: a.selesai }); });
  const hitung = {};
  babak.forEach((z) => {
    const pilihan = AKOR[z.c] || AKOR.dingin, akor = pilihan[(hitung[z.c] = (hitung[z.c] ?? -1) + 1) % pilihan.length]; const a = Math.max(0, z.a - 1.2), b = Math.min(story.durasi, z.b + 1.6), naik = z.c === 'merah' ? 0.5 : 2.4;
    akor.forEach(([f, k], q) => {
      for (let v = 0; v < 3; v++) { // tiga pemain sedikit sumbang: terdengar seperti gesekan, bukan nada tes
        const ff = f * Math.pow(2, ((v - 1) * 5 + (r() - 0.5) * 3) / 1200), pan = 0.5 + (v - 1) * 0.32, ph = r() * TAU, lf = 0.07 + r() * 0.12, lp = r() * TAU, gt = z.c === 'merah' ? 5.5 + r() : 0; let fz = ph;
        for (let i = Math.floor(a * SR), i1 = Math.min(n, Math.floor(b * SR)); i < i1; i++) {
          const t = i / SR, e = Math.min(1, (t - a) / naik, (b - t) / 2.2); if (e <= 0) { fz += TAU * ff / SR; continue; }
          fz += TAU * ff * (1 + 0.0016 * Math.sin(TAU * lf * 9 * t + lp)) / SR; const lunak = 0.62 + 0.38 * Math.sin(TAU * lf * t + lp), terang = 0.35 + 0.4 * lunak;
          let s = Math.sin(fz) + Math.sin(2 * fz) * 0.42 * terang + Math.sin(3 * fz) * 0.3 * terang + Math.sin(4 * fz) * 0.15 * terang + Math.sin(5 * fz) * 0.1 * terang; if (gt) s *= 0.72 + 0.28 * Math.sin(TAU * gt * t);
          s *= e * e * k * lunak * 0.06; L[i] += s * (1 - pan); R[i] += s * pan;
        }
      }
    });
  });
  // desir napas: derau sempit yang naik-turun pelan
  { let x1 = 0, x2 = 0; const w = TAU * 310 / SR, q = 0.985, a1 = 2 * q * Math.cos(w), a2 = -q * q; for (let i = 0; i < n; i++) { const t = i / SR, y = (r() * 2 - 1) * 0.02 + a1 * x1 + a2 * x2; x2 = x1; x1 = y; const g = Math.pow(0.5 + 0.5 * Math.sin(TAU * 0.13 * t + 1), 2) * 0.022; L[i] += y * g * (0.6 + 0.4 * Math.sin(t * 0.5)); R[i] += y * g * (0.6 - 0.4 * Math.sin(t * 0.5)); } }
  // denting logam: jarang, jatuh di jeda antarkalimat
  let lalu = -9, ke = 0; const kal = story.kalimat || [];
  kal.forEach((k, i) => {
    if (!i) return; const g = k.mulai - kal[i - 1].selesai, t0 = kal[i - 1].selesai + 0.12; if (g < 0.8 || t0 - lalu < 6.5 || hening.some((h) => t0 > h.t0 - 1.5 && t0 < h.t1 + 0.2)) return; lalu = t0;
    const c = (ad.find((a) => t0 >= a.mulai && t0 < a.selesai) || { data: {} }).data.cahaya || 'dingin', d = DENTING[c] || DENTING.dingin, f = d[ke++ % d.length], pan = 0.3 + r() * 0.4;
    const bagian = [[1, 1, 2.6], [2.02, 0.42, 1.8], [2.74, 0.3, 1.2], [3.93, 0.16, 0.7], [5.31, 0.09, 0.4]]; for (let j = 0, i0 = Math.floor(t0 * SR); j < 5.5 * SR && i0 + j < n; j++) { const t = j / SR; let s = 0; for (const [m, a, l] of bagian) s += Math.sin(TAU * f * m * t) * a * Math.exp(-t / l); s *= 0.075 * Math.min(1, t / 0.012); L[i0 + j] += s * (1 - pan); R[i0 + j] += s * pan; }
  });
  // jangkrik malam: dua ekor, kerikan 3-4 ketuk, jarak dan nadanya tidak pernah persis; hanya di babak awal yang masih terasa biasa
  const akhirJ = Math.min((ad.find((a) => (a.data || {}).cahaya === 'merah') || { mulai: story.durasi }).mulai - 1, ...hening.map((h) => h.t0)); // jangkrik diam begitu ada yang datang
  [[4350, 0.24, 0.62], [4920, 0.78, 0.83]].forEach(([f0, pan, jarak]) => { for (let t = 0.3 + r(); t < akhirJ; t += jarak * (0.8 + r() * 0.5) + (r() < 0.12 ? 1.5 + r() * 2 : 0)) { const f = f0 * (1 + (r() - 0.5) * 0.02), kuat = (0.006 + r() * 0.006), m = 3 + (r() < 0.4 ? 1 : 0); for (let p = 0; p < m; p++) { const i0 = Math.floor((t + p * 0.034) * SR); for (let j = 0; j < 0.024 * SR && i0 + j < n; j++) { const u = j / (0.024 * SR), s = Math.sin(TAU * f * (j / SR) * (1 - 0.012 * u)) * Math.pow(Math.sin(Math.PI * u), 1.5) * kuat; L[i0 + j] += s * (1 - pan); R[i0 + j] += s * pan; } } } });
  gema(L, R, 0.55, 2.6);
  // mengembang menjelang hening, putus, lalu kembali; awal dan akhir video halus
  const kembang = hening.map((h) => [h.t0, h.t1]);
  for (let i = 0; i < n; i++) { const t = i / SR; let g = Math.min(1, 0.35 + t / 2.5, (story.durasi - t) / 1.2); for (const [a, b] of kembang) { if (t > a - 3.5 && t < a) g *= 1 + 0.7 * Math.pow((t - a + 3.5) / 3.5, 2); else if (t >= a && t < b) g *= Math.max(0.03, 1 - (t - a) / 0.12); else if (t >= b && t < b + 0.8) g *= 0.03 + 0.97 * (t - b) / 0.8; } L[i] *= g; R[i] *= g; }
  // klakson motor dari luar pagar: dua nada berdekatan, agak teredam jarak, dengan pantulan tembok
  ad.forEach((x) => ((x.data || {}).aksi || []).forEach((e) => { if (e.jenis !== 'klakson') return; for (let q = 0; q < (e.n || 1); q++) for (const [tunda, kuat, pan] of [[0, 1, 0.5], [0.09, 0.32, 0.25], [0.17, 0.2, 0.75], [0.31, 0.1, 0.4]]) { const i0 = Math.floor((e.t + q * 0.42 + tunda) * SR); let lp = 0; for (let j = 0; j < 0.3 * SR && i0 + j < n; j++) { const t = j / SR, a = Math.min(1, t / 0.012, (0.3 - t) / 0.05), g2 = 1 - 0.03 * Math.exp(-t * 30); let v = 0; for (const f0 of [415, 432]) for (const [m, k] of [[1, 1], [2, 0.7], [3, 0.6], [4, 0.35], [5, 0.3], [7, 0.15]]) v += k * Math.sin(TAU * f0 * g2 * m * t); lp += (v - lp) * 0.32; const s = lp * a * kuat * 0.085; L[i0 + j] += s * (1 - pan) * 1.4; R[i0 + j] += s * pan * 1.4; } } }));
  return [L, R];
}
const ANAK = /^(adik|anak|cucu|bocah)/i;
/** Ucapan tokoh: suara anak dinaikkan (nada dan ukuran mulut bersama-sama, panjangnya tetap), lalu diberi gema kamar. Mengubah narasi di tempat. */
function ruangkan(y, kalimat, dir = '.') {
  const { tulisWav, bacaWav } = require('./audio'), { execFileSync } = require('child_process'), path = require('path');
  kalimat.forEach((k) => {
    const a = Math.max(0, Math.floor((k.mulai - 0.12) * SR)), c = Math.min(y.length, Math.floor((k.selesai + 0.12) * SR)), b = Math.min(y.length, c + Math.floor(0.9 * SR)), n = b - a; if (c - a < 100) return;
    let x = y.slice(a, c);
    if (ANAK.test(k.tokoh || '')) try { const f1 = path.join(dir, 'tokoh-a.wav'), f2 = path.join(dir, 'tokoh-b.wav'), q = 1.22; tulisWav(f1, [x, x]); execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', f1, '-af', `asetrate=${Math.round(SR * q)},aresample=${SR},atempo=${(1 / q).toFixed(5)}`, '-ar', String(SR), f2]); const h = bacaWav(f2).kanal[0]; const v = new Float32Array(c - a); v.set(h.subarray(0, Math.min(h.length, v.length))); x = v; } catch (e) { console.warn('[suara] suara anak dilewati: ' + String(e.message).slice(0, 80)); }
    const L = new Float32Array(n), R = new Float32Array(n), f = Math.floor(0.03 * SR), hp = 1 - Math.exp(-TAU * 160 / SR); let lp = 0; for (let i = 0; i < x.length; i++) { lp += (x[i] - lp) * hp; L[i] = R[i] = (x[i] - lp) * Math.min(1, i / f, (x.length - i) / f); }
    gema(L, R, 0.3, 0.9); for (let i = 0; i < n; i++) { const v = (L[i] + R[i]) * 0.58; if (i < c - a) y[a + i] = v; else y[a + i] += v; }
  });
}
module.exports = { buat, ruangkan };
