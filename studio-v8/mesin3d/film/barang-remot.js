/**
 * Studio v8 — mesin3d/film/barang-remot.js (modul browser)
 * Untuk cerita stok yang disunting ulang (25 Des 2026): remot hilang. Memencet barang ke arah layar, menepuk-nepuk benda, mengobok-obok sofa, mengangkat tangan waktu digeledah; bantal sofa lepas dan isi selipannya.
 * Semuanya barang/gerak baru; tanpa dipakai, gambar cerita lain sama persis.
 */
import * as T from 'three';
import { kl, ha, cm, V, kain, kilap } from './bahan.js';

const mulus = (u, a, b) => ha((u - a) / Math.max(1e-4, b - a)), L3 = (a, b, u) => a.map((v, i) => cm(v, b[i], u));
const ikutBadan = (P, y, z, c) => [P + y * Math.cos(c) - z * Math.sin(c), y * Math.sin(c) + z * Math.cos(c)];

export const BARANG_REMOT = {
  /* bantal alas sofa biru yang dicopot; titik nol = tengah bawah */
  alas_sofa: (K) => { K.kotak(0.82, 0.15, 0.62, 0.06, '#6E8FAB', 0, 0.075, 0); K.kotak(0.7, 0.012, 0.5, 0.006, '#7D9DB8', 0, 0.148, 0); },
  /* bantal kecil berdiri: warna kuning / merah, sama seperti yang biasa di sofa */
  bantal_kuning: (K) => { K.kotak(0.32, 0.3, 0.11, 0.05, '#F2C14E', 0, 0.15, 0); },
  bantal_merah: (K) => { K.kotak(0.32, 0.3, 0.11, 0.05, '#E2574C', 0, 0.15, 0); },
  /* garis kapur bekas letak remot di meja, seperti di tempat kejadian perkara; berbaring, titik nol = tengahnya */
  garis_remot: (K) => { const w = 0.075, h = 0.185, c = '#FFFFFF'; for (const s of [-1, 1]) { for (const z of [-0.062, 0, 0.062]) K.kotak(0.0085, 0.003, 0.042, 0.001, c, s * w / 2, 0.002, z, { bayang: false }); K.kotak(0.045, 0.003, 0.0085, 0.001, c, 0, 0.002, s * h / 2, { bayang: false }); } },
  /* kunci motor bergantungan merah, berdiri; titik nol = gantungannya */
  kunci_motor: (K) => { K.kotak(0.04, 0.06, 0.012, 0.012, '#D8322E', 0, 0, 0); K.kotak(0.024, 0.012, 0.0135, 0.003, '#FFFFFF', 0, -0.006, 0, { bayang: false }); K.cincin(0.017, 0.0032, kilap('#D9DDE0', { halus: 80 }), 0, 0.042, 0); K.bola(1, '#26282E', 0, 0.082, 0, [0.03, 0.03, 0.0095]); K.kotak(0.0145, 0.09, 0.0065, 0.002, kilap('#F3C64B', { halus: 80 }), 0, 0.145, 0); [[0.012, 0.016], [0.032, 0.012], [0.05, 0.017]].forEach(([y, w]) => K.kotak(w, 0.0085, 0.006, 0.002, kilap('#F3C64B', { halus: 80 }), 0.008, 0.13 + y, 0)); },
  /* keranjang rotan terbuka berisi mainan; titik nol = alasnya, tinggi 0,3 */
  keranjang_mainan: (K) => { const m = kain('#D9A760', { tepi: 0.5, sisi: T.DoubleSide }); K.putar([[0, 0.004], [0.19, 0.004], [0.235, 0.27], [0.222, 0.27], [0.18, 0.016], [0, 0.016]], m, 0, 0, 0, { seg: 32 }); for (let i = 0; i < 5; i++) K.cincin(0.197 + i * 0.0092, 0.008, i % 2 ? '#C08A45' : '#E6BE82', 0, 0.03 + i * 0.054, 0, { bayang: false }).rotation.x = Math.PI / 2; K.cincin(0.232, 0.014, '#C08A45', 0, 0.272, 0).rotation.x = Math.PI / 2; K.tabung(0.2, 0.19, 0.01, '#8A5A2E', 0, 0.14, 0); K.bola(0.075, '#3E8FD0', -0.09, 0.2, 0.06); K.kotak(0.09, 0.09, 0.09, 0.012, '#E2574C', 0.08, 0.19, -0.05).rotation.set(0.4, 0.5, 0.2); K.kotak(0.08, 0.08, 0.08, 0.012, '#F2C14E', 0.07, 0.19, 0.09).rotation.set(0.2, 0.2, 0.6); K.bola(0.055, '#5FAF55', -0.06, 0.19, -0.1); },
  /* isi selipan sofa, berbaring; titik nol = alasnya */
  sisir_pink: (K) => { K.kotak(0.17, 0.012, 0.024, 0.005, '#D8458C', 0, 0.007, -0.02); for (let i = 0; i < 15; i++) K.kotak(0.0055, 0.008, 0.045, 0.002, '#E5649F', -0.077 + i * 0.011, 0.006, 0.012, { bayang: false }); },
  kaus_kaki: (K) => { const w = '#F4F0E6'; K.selang([[-0.07, 0.024, -0.055], [-0.02, 0.026, -0.03], [0.01, 0.026, 0.02], [0.05, 0.024, 0.06]], 0.026, w); K.bola(0.027, '#D8452F', 0.053, 0.024, 0.064); for (const [x, z] of [[-0.058, -0.049], [-0.043, -0.042]]) { const q = K.cincin(0.0245, 0.0045, '#D8452F', x, 0.025, z); q.rotation.y = 1.1; } },
  /* tahu goreng: cokelat tua, kelihatan di depan kerudung dan baju kuning (bakwan tidak) */
  tahu_goreng: (K) => { K.kotak(0.088, 0.048, 0.078, 0.014, kain('#8F4A1E', { tepi: 0.5 }), 0, 0.026, 0); K.kotak(0.066, 0.004, 0.056, 0.002, '#B5662C', 0, 0.0505, 0); [[-0.018, 0.012, '#E8842C'], [0.016, -0.01, '#6FA84A'], [0.012, 0.016, '#F3E3B8']].forEach(([x, z, c]) => K.bola(1, c, x, 0.053, z, [0.01, 0.004, 0.006])); },
  bakwan: (K) => { const m = kain('#D99A3C', { tepi: 0.6 }); K.bola(1, m, 0, 0.026, 0, [0.062, 0.026, 0.052]); [[-0.045, 0.02], [0.05, -0.012], [0.012, 0.045], [-0.02, -0.042], [0.036, 0.034]].forEach(([x, z], i) => K.bola(1, i % 2 ? '#C9832B' : '#E3AC4E', x, 0.022, z, [0.026, 0.015, 0.022])); [[0.01, 0.01, '#E8842C'], [-0.025, 0.012, '#6FA84A'], [0.022, -0.02, '#6FA84A'], [-0.008, -0.022, '#E8842C']].forEach(([x, z, c]) => K.bola(1, c, x, 0.05, z, [0.009, 0.004, 0.005])); }
};

const _m = new T.Matrix4();
/** arahkan sumbu y barang ke v, muka (+z) barang menghadap ke atas */
const arahkanY = (g, v, atas = V(0, 1, 0)) => { const y = v.clone().normalize(), z = atas.clone().addScaledVector(y, -atas.dot(y)).normalize(); g.quaternion.setFromRotationMatrix(_m.makeBasis(y.clone().cross(z), y, z)); };

export function gerakRemot({ taruh, uk, santai, GERAK }) {
  return {
    /** menodongkan barang (L.barang: 'remot', 'botol', ...; '' = tangan kosong) ke arah L.arah [x, y, z] sambil dipencet-pencet. L.mulai = detik mulai memencet, L.naik_ujung = ujungnya didongakkan (radian), L.lain = 'pinggang' */
    pencet(or, t, u, L, B) { const q = uk(or), k = q.k, n = L.barang === undefined ? 'remot' : L.barang, S = [-q.B, q.S - 0.03 * k, 0], g = B.keRuang(L.arah || [0, 0.9, 1.6]), d = V(g[0] - S[0], 0, g[2] - S[2]).normalize(), m = L.mulai ?? 0, s = u > m ? Math.max(0, Math.sin((u - m) * 15)) : 0, j = (0.33 + s * 0.035) * k, a = (L.ujung ?? 0.42) - s * 0.2, p = [S[0] + d.x * j + 0.05 * k, S[1] - 0.1 * k, S[2] + d.z * j], v = V(d.x * Math.cos(a), Math.sin(a), d.z * Math.cos(a));
      if (n) { const b = taruh(or, n, [p[0] + 0.012, p[1] + 0.03, p[2] + 0.02]); arahkanY(b, v); }
      const r = L.lain === 'pinggang' ? GERAK.pinggang(or, t) : { tk: santai(or, t) }; r.tk[0] = { p, jari: 'pegang', arah: [0.92, 0.12 + a * 0.2, 0.35], telapak: [-0.1, 1, 0.1 - a * 0.4], siku: [-0.7, -0.8, -0.1] }; return { ...r, badan: [0.09, 0.05, 0], kepala: [0.02, 0, 0] }; },
    /** menepuk-nepuk permukaan di L.sasaran [x, y, z] dengan telapak. L.tempo = kali per detik */
    tepuk_benda(or, t, u, L, B) { const q = uk(or), k = q.k, i = L.tangan === 'kiri' ? 1 : 0, s = i ? 1 : -1, g = B.keRuang(L.sasaran || [0, 1.24, 1.7]), f = Math.abs(Math.sin(u * Math.PI * (L.tempo ?? 2.2))), p = [g[0], g[1] + 0.035 + f * 0.13 * k, g[2] - f * 0.03]; { const b = [s * or.d.bahu[0], q.S], j = Math.hypot(p[0] - b[0], p[1] - b[1], p[2]), mx = (or.d.lengan[0] + or.d.lengan[1]) * 0.98; if (j > mx) { const e = mx / j; p[0] = b[0] + (p[0] - b[0]) * e; p[1] = b[1] + (p[1] - b[1]) * e; p[2] *= e; } } const r = GERAK.pinggang(or, t); r.tk[i] = { p, jari: 'buka', arah: [-s * 0.3, -0.05 + f * 0.35, 1], telapak: [0, -1, 0.05], siku: [s * 0.9, -0.1, -0.2] }; return { ...r, badan: [0.1 + (1 - f) * 0.05, s * -0.1, 0] }; },
    /** membungkuk lalu mengobok-obok di sekitar L.sasaran [x, y, z] dengan dua tangan. L.condong, L.turun, L.lebar */
    obok(or, t, u, L, B) { const q = uk(or), k = q.k, c = (L.condong ?? 0.7) + Math.sin(t * 6.4) * 0.03, tr = (L.turun ?? 0.08) * k, P = q.P - tr, g = B.keRuang(L.sasaran || [0, 0.4, 0.5]), lb = (L.lebar ?? 0.13) * k, mx = (or.d.lengan[0] + or.d.lengan[1]) * 0.985, [by, bz] = ikutBadan(P, or.d.bahu[1], 0, c); void u;
      return { turun: tr, badan: [c, Math.sin(t * 6.4) * 0.08, 0], kepala: [-c * 0.3, 0, 0], tk: [-1, 1].map((s, i) => { const a = t * 11 + i * Math.PI, p = [g[0] + s * lb + Math.cos(a) * 0.04, g[1] + 0.05 + Math.max(0, Math.sin(a)) * 0.09, g[2] + Math.sin(a) * 0.05], b = [s * or.d.bahu[0], by, bz], j = Math.hypot(p[0] - b[0], p[1] - b[1], p[2] - b[2]); if (j > mx) { const e = mx / j; p.forEach((v, n) => { p[n] = b[n] + (v - b[n]) * e; }); } return { p, jari: 'pegang', arah: [-s * 0.2, -0.8, 0.6], telapak: [-s * 0.3, -0.4, -0.8], siku: [s * 0.9, 0.1, -0.4] }; }), kaki: [-1, 1].map((s) => ({ p: [s * (or.rok ? 0.09 : 0.12) * k, 0, s * (or.rok ? 0.02 : 0.05) * k], ry: s * 0.25 })) }; },
    /** makanan kecil di tangan (L.barang) digigit lalu dikunyah berulang */
    gigit(or, t, u, L) { const q = uk(or), k = q.k, a = L.mulai ?? -1, f = ((u - a) % 1.5 + 1.5) % 1.5, w = u < a ? 0 : ha(f / 0.3) * (1 - ha((f - 0.55) / 0.3)), z = or.d.kepala.b + 0.1, p = L3([-0.13 * k, q.H - 0.36 * k, z + 0.03], [-0.045 * k, q.H - 0.25 * k, z], w), sk = or.d.skala || 1; taruh(or, L.barang || 'bakwan', [p[0] + 0.035, p[1] + 0.045, p[2] + 0.005], [1.15, 0, 0.1]).scale.setScalar(1.15 / sk); const tk = santai(or, t); tk[0] = { p, jari: 'pegang', arah: [0.55, 0.75, 0.2], telapak: [0.5, 0.2, -0.8], siku: [-0.9, -0.7, 0] }; return { tk, kunyah: w < 0.5 ? 0.7 : 0, kepala: [0.06 * w, 0, 0.03] }; },
    /** dua tangan di atas kepala. L.goyang = badan digoyang-goyang seperti sedang digeledah */
    angkat_tangan(or, t, u, L) { const q = uk(or), k = q.k, m = L.mulai ?? -1, e = mulus(u, m, m + 0.25), y = L.goyang ? Math.sin(t * 13) * L.goyang : 0; return { tk: [-1, 1].map((s) => ({ p: L3([s * (q.B + 0.06), q.P, 0.05], [s * (q.B + 0.13 * k), q.S + 0.33 * k + Math.sin(t * 8 + s) * 0.008, 0.06 * k], e), jari: 'buka', arah: [s * 0.12, 1, 0.05], telapak: [0, 0, 1], siku: [s, -0.1, 0.05] })), badan: [0, y * 0.5, y], kepala: [0, 0, -y * 0.6], geser: 0 }; }
  };
}
void kl;
