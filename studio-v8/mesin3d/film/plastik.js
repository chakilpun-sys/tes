/**
 * Studio v8 — mesin3d/film/plastik.js (modul browser)
 * Plastik bening yang tidak pernah dibuka: jok motor, remot, dan kantong di sandal yang sedang dipakai. Hanya memakai bahan.js supaya boleh diimpor orang.js dan pencerita.js.
 */
import * as T from 'three';
import { acak, kilap, alat } from './bahan.js';

const BT = { bayang: false, terima: false };
const bening = (o = 0.3) => kilap('#EAF6FF', { tembus: o, halus: 160, pantul: '#FFFFFF' }), kilat = (o = 0.5) => new T.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: o, depthWrite: false });
/** garis kerutan plastik: pita tipis putih di permukaan */
const kerut = (K, L, r = 0.0016, o = 0.55) => { const m = kilat(o); L.forEach((p) => K.selang(p, r, m, { ...BT, seg: 8 })); };

/** jok motor bebek (letak dan ukuran jok sama dengan pencerita motor); bungkusnya sedikit menggelembung dan berkerut */
export function jokPlastik(K0) {
  const g = K0.grup(0, 0.665, -0.32), K = alat(g); K.kotak(0.246, 0.106, 0.745, 0.05, bening(0.34), 0, 0, 0, BT); const y = 0.0545, L = [];
  for (let i = 0; i < 9; i++) { const z = -0.32 + i * 0.08, a = (acak(i) - 0.5) * 0.06; L.push([[-0.1, y - 0.004, z + a], [-0.03, y, z - a * 0.4], [0.04, y, z + a * 0.5], [0.1, y - 0.004, z - a]]); } for (const k of [-1, 1]) for (let i = 0; i < 6; i++) { const z = -0.29 + i * 0.115, a = (acak(i + 20) - 0.5) * 0.05; L.push([[k * 0.1245, 0.03, z], [k * 0.1255, 0, z + a], [k * 0.124, -0.035, z + a * 0.3]]); }
  kerut(K, L); for (const [x, z, l] of [[-0.05, 0.1, 0.24], [0.055, -0.16, 0.16]]) { const q = K.bidang(0.016, l, kilat(0.6), x, y + 0.001, z, BT); q.rotation.x = -Math.PI / 2; } for (const k of [-1, 1]) K.kotak(0.03, 0.05, 0.004, 0.001, bening(0.5), k * 0.06, -0.06, -0.372, BT).rotation.set(0.3, 0, k * 0.4); return g;
}
/** remot dalam plastik pas badan, ujungnya terlipat; titik nol sama dengan barang remot */
export function remotPlastik(K0) {
  const g = K0.grup(0, 0.05, 0), K = alat(g); K.kotak(0.062, 0.178, 0.031, 0.011, bening(0.36), 0, 0, 0, BT); for (const k of [-1, 1]) { const q = K.kotak(0.06, 0.02, 0.003, 0.001, bening(0.55), 0, k * 0.096, 0, BT); q.rotation.x = k * 0.2; for (let i = 0; i < 5; i++) K.selang([[(i - 2) * 0.012, k * 0.088, 0.003], [(i - 2) * 0.011, k * 0.105, 0.003]], 0.0009, kilat(0.6), { ...BT, seg: 4 }); }
  kerut(K, [[[-0.028, 0.06, 0.0162], [-0.012, 0.045, 0.0164], [0.006, 0.05, 0.0162]], [[0.027, -0.02, 0.0162], [0.008, -0.034, 0.0164], [-0.014, -0.03, 0.0162]], [[-0.027, -0.058, 0.0162], [0.0, -0.066, 0.0164], [0.026, -0.056, 0.0162]]], 0.0011); const q = K.bidang(0.007, 0.12, kilat(0.65), 0.021, 0.01, 0.0166, BT); q.rotation.z = 0.05; return g;
}
/** kantong plastik yang membungkus telapak dan sandalnya, diikat karet di atas mata kaki; f = grup telapak kaki, s = ukuran kaki, k = sisi, b = grup betis (mulut kantong mengikuti betis, bukan telapak), kaki = [paha, betis, jari-jari] */
export function kantongKaki(f, s, k, b, [, k2, kr]) {
  const g = new T.Group(); g.scale.setScalar(s); f.add(g); const K = alat(g), m = bening(0.42), n = 26, nv = 9, P = [], id = []; m.side = T.DoubleSide;
  /* badan kantong: dari mata kaki melebar membungkus sampai bawah sandal */ for (let j = 0; j <= nv; j++) for (let i = 0; i <= n; i++) { const v = j / nv, a = i / n * Math.PI * 2, kt = 1 + Math.sin(a * 7 + j * 1.7) * 0.03 + (acak(i % n + j * 31) - 0.5) * 0.04, e = Math.pow(v, 0.55), l = 0.063 + e * 0.022, pj = 0.066 + e * 0.058; P.push(-k * 0.003 + Math.cos(a) * l * kt, 0.092 - Math.pow(v, 0.85) * 0.13, 0.0 + Math.pow(v, 0.7) * 0.05 + Math.sin(a) * pj * kt); if (i < n && j < nv) { const q = j * (n + 1) + i; id.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); } }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setIndex(id); G.computeVertexNormals(); K.pasang(G, m, 0, 0, 0, BT);
  kerut(K, [0.3, 1.1, 2.0, 2.9, 4.0, 5.2].map((a) => [[Math.cos(a) * 0.066, 0.082, 0.002 + Math.sin(a) * 0.07], [Math.cos(a + 0.1) * 0.079, 0.05, 0.018 + Math.sin(a + 0.1) * 0.098], [Math.cos(a + 0.05) * 0.086, 0.012, 0.036 + Math.sin(a + 0.05) * 0.118]]), 0.0014, 0.6);
  /* leher kantong di betis: diikat karet, ujungnya mekar */ const B = alat(b), r = kr * 0.88, y = k2 - 0.028 * s, m2 = bening(0.5); m2.side = T.DoubleSide; const lh = B.putar([[r * 1.42, y - 0.085 * s], [r * 1.3, y - 0.066 * s], [r * 1.07, y - 0.04 * s], [r * 1.12, y - 0.02 * s], [r * 1.2, y + 0.012 * s]], m2, 0, 0, 0, { ...BT, seg: 24 }), v = lh.geometry.attributes.position; for (let i = 0; i < v.count; i++) { const a = Math.atan2(v.getZ(i), v.getX(i)), q = 1 + Math.sin(a * 9) * 0.05 * Math.min(1, Math.abs(v.getY(i) - y + 0.04 * s) / (0.03 * s)); v.setX(i, v.getX(i) * q); v.setZ(i, v.getZ(i) * q); } lh.geometry.computeVertexNormals(); B.cincin(r * 1.09, 0.0042 * s, '#D8452F', 0, y - 0.04 * s, 0, BT).rotation.x = Math.PI / 2; return g;
}
