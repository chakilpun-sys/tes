/**
 * Studio v8 — mesin3d/film/kaki.js (modul browser)
 * Punggung kaki yang melandai sampai ke jari, dan tali sandal jepit yang melintang DI ATASnya lalu masuk di antara jempol dan jari sebelahnya.
 * Lahir dari temuan pemilik 26 Des 2026: tali sandal terkubur di dalam kaki dan jari tampak terpotong tepi punggung kaki.
 * Semua ukuran untuk s = 1 (kaki Bapak). Sumbu m = sisi jempol (+) ke sisi kelingking (-), z = ke ujung jari, y = ke atas.
 */
import * as T from 'three';
import { V, cm, ha, kl } from './bahan.js';

/** garis luar telapak, sama dengan solnya di orang.js */
export const GARIS_KAKI = [[0.036, -0.045], [0.043, 0.0], [0.047, 0.05], [0.056, 0.105], [0.046, 0.142], [0.0, 0.152], [-0.044, 0.142], [-0.053, 0.108], [-0.04, 0.05], [-0.035, 0.0], [-0.034, -0.045], [0, -0.068]];
/** jari ke-i dari jempol: jari-jari, letak m, letak z */
export const JARI_KAKI = [0, 1, 2, 3, 4].map((i) => ({ r: i ? 0.0165 - i * 0.0009 : 0.023, m: 0.038 - i * 0.0205, z: 0.163 - [0, -0.002, 0.004, 0.014, 0.028][i], y: 0.022 }));
const C = [0, 0.045], DASAR = 0.026, NU = 60, NV = 18;
/** jari-jari garis luar menurut arah (dari titik C), sudah termasuk bulatan tepinya */
const KUTUB = (() => { const L = new T.CatmullRomCurve3(GARIS_KAKI.map(([x, z]) => V(x * 0.9, z * 0.9, 0)), true).getPoints(240).map((p) => [Math.atan2(p.x - C[0], p.y - C[1]), Math.hypot(p.x - C[0], p.y - C[1]) + 0.011]).sort((a, b) => a[0] - b[0]); return Array.from({ length: 121 }, (_, i) => { const a = -Math.PI + i / 120 * Math.PI * 2; let j = L.findIndex((q) => q[0] >= a); if (j <= 0) j = j < 0 ? L.length - 1 : 1; const [p, q] = [L[j - 1], L[j]]; return cm(p[1], q[1], kl((a - p[0]) / Math.max(1e-6, q[0] - p[0]))); }); })();
const tepi = (a) => { const f = (((a + Math.PI) / (Math.PI * 2)) % 1 + 1) % 1 * 120, i = Math.min(119, Math.floor(f)); return cm(KUTUB[i], KUTUB[i + 1], f - i); };
/** tinggi puncak punggung kaki di (m, z): datar di tengah, turun sampai setinggi pangkal jari */
function puncak(m, z) {
  let a = 0; while (a < 3 && m < JARI_KAKI[a + 1].m) a++; const p = JARI_KAKI[a], q = JARI_KAKI[a + 1], w = kl((p.m - m) / (p.m - q.m)), blk = cm(p.z - p.r * 1.2, q.z - q.r * 1.2, w), at = cm(p.y + p.r * 0.95, q.y + q.r * 0.95, w) - 0.0015;
  return cm(0.051, at, ha(kl((z - (blk - 0.085)) / 0.078))) + 0.021 * Math.max(0, 1 - ((z - 0.03) / 0.082) ** 2) * Math.max(0, 1 - (m / 0.05) ** 2);
}
const kubah = (h, u) => DASAR + (h - DASAR) * Math.pow(Math.max(0, 1 - Math.pow(u, 4.5)), 1 / 4.5);
/** tinggi permukaan kaki di (m, z): punggung kaki dan mata kaki */
function tinggi(m, z) { const u = Math.hypot(m - C[0], z - C[1]) / tepi(Math.atan2(m - C[0], z - C[1])), a = 1 - (m / 0.0475) ** 2 - ((z + 0.012) / 0.055) ** 2; return Math.max(u < 1 ? kubah(puncak(m, z), u) : 0.01, a > 0 ? 0.055 + 0.045 * Math.sqrt(a) : 0); }
/** untuk pemeriksa: seberapa dalam titik (ruang telapak kaki, s = 1, m = sisi jempol) di dalam kaki yang digambar; negatif = di luar. Sengaja memakai bentuk aslinya, bukan kapsul yang dipakai rok.js mendorong kain */
export function dalamTelapak(m, y, z) {
  if (y < 0.012 || y > 0.105) return -1; /* di bawah 12 mm = kain terinjak telapak, tidak kelihatan */ let d = -1;
  if (z > 0.11) for (const j of JARI_KAKI) d = Math.max(d, j.r - Math.hypot(m - j.m, (y - j.y) / 0.95, (z - j.z) / 1.2));
  const r = Math.hypot(m - C[0], z - C[1]), t = tepi(Math.atan2(m - C[0], z - C[1])); if (r <= t) d = Math.max(d, Math.min(tinggi(m, z) - y, t - r)); return Math.min(d, y - 0.012);
}
/** kulit punggung kaki; k = -1 kaki kanan, 1 kaki kiri */
export function punggungKaki(s, k) {
  const p = [], id = []; for (let i = 0; i < NU; i++) for (let j = 0; j <= NV; j++) { const a = i / NU * Math.PI * 2, u = 1 - Math.pow(j / NV, 1.55), r = tepi(a) * u, m = C[0] + Math.sin(a) * r, z = C[1] + Math.cos(a) * r; p.push(-k * m * s, (j ? kubah(puncak(m, z), u) : DASAR - 0.008) * s, z * s); }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = ((i + 1) % NU) * (NV + 1) + j; if (k < 0) id.push(a, b, a + 1, b, b + 1, a + 1); else id.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); return g;
}
/** dua tali dan jepitannya; K = alat grup telapak kaki, u = besar sandal terhadap kakinya, z0 = letak sandal di kaki (s = 1) */
export function taliDipakai(K, s, k, warna, u, z0, o = {}) {
  const r = 0.0086, zA = z0 - 0.034 * 0.86 * u, MJ = 0.0215, ZJ = 0.137, naik = 0.0058, lt = (m, z, t = naik) => [m, tinggi(m, z) + t, z];
  for (const x of [1, -1]) {
    const P = [...(u < 0.95 ? [[x * 0.0525 * u, 0.004, zA]] : []), [x * Math.max(0.0525 * u, u < 0.95 ? 0.0515 : 0), 0.012, zA], /* sandal kekecilan: talinya keluar dari bawah kaki lalu memeluk sisinya */ [x * Math.max(x > 0 ? 0.0565 : 0.0525, 0.0525 * u * 0.96), 0.032, Math.max(0.022, zA + 0.012)]], a = [x > 0 ? 0.045 : -0.0405, Math.max(0.032, zA + 0.026)]; /* naik di sisi kaki, lalu menyilang ke jepitan */
    for (let i = 0; i <= 6; i++) { const w = i / 6, z = cm(a[1], ZJ, Math.pow(w, 0.92)), m = cm(a[0], MJ, ha(w) * 0.4 + w * 0.6); P.push(lt(m, z)); }
    P.push([MJ, 0.037, ZJ + 0.013], [MJ, 0.02, ZJ + 0.017]); K.selang(P.map(([m, y, z]) => [-k * m * s, y * s, z * s]), r * s, warna, { seg: 40, ...o });
  }
  K.bola(1, warna, -k * MJ * s, (tinggi(MJ, ZJ) + naik + 0.001) * s, (ZJ + 0.001) * s, [0.0105 * s, 0.0092 * s, 0.0115 * s], { seg: 14, seg2: 10, ...o });
}
