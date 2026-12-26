/**
 * Studio v8 — mesin3d/film/kerudung.js (modul browser)
 * Kain kerudung yang jatuh di pundak dan ukuran peci. Dipakai dandan.js (membuat), orang.js (tiap bingkai), dan tembus.js (tangan tidak boleh masuk ke dalamnya).
 * Kainnya dihitung tiap bingkai: jatuh dari leher, tertahan di atas pundak dan lengan, lalu turun sampai dada. Hanya bergantung pada pose, tidak pada bingkai sebelumnya.
 */
import * as T from 'three';
import { V, cm, ha, kl, kain, kilap } from './bahan.js';

/** bentuk tanpa lengan, ukuran Ibu: [jari-jari, tinggi dari leher], dari leher ke tepi bawah. RATA = tipis ke depan */
const JATUH = [[0.074, 0.105], [0.09, 0.062], [0.128, 0.04], [0.152, 0.015], [0.186, -0.03], [0.21, -0.08], [0.222, -0.13], [0.228, -0.18], [0.23, -0.225]], RATA = 0.77, NU = 60, NV = 15, BELAH = 0.62;
export const TEBAL_KAIN = 0.028;
/** peci mengikuti besar kepalanya: anak lebih pendek */
export const ukuranPeci = (k) => ({ dasar: 0.42 * k.h, tinggi: 0.68 * k.h, jari: 1.02 });
const jatuh = (f) => { const x = Math.min(JATUH.length - 1.0001, f * (JATUH.length - 1)), i = Math.floor(x), w = x - i; return [cm(JATUH[i][0], JATUH[i + 1][0], w), cm(JATUH[i][1], JATUH[i + 1][1], w)]; };
/** dalamnya sebuah titik (ruang badan) di balik kain tanpa lengan; negatif = di luar */
export function dalamKain(d, p) { const s = d.bahu[0] / 0.155, y = (p.y - d.leher) / s; if (y > JATUH[0][1] || y < JATUH[JATUH.length - 1][1]) return -1; let i = 1; while (i < JATUH.length - 1 && JATUH[i][1] > y) i++; const r = cm(JATUH[i - 1][0], JATUH[i][0], (y - JATUH[i - 1][1]) / (JATUH[i][1] - JATUH[i - 1][1])) * s; return (1 - Math.hypot(p.x / r, p.z / (r * RATA))) * r * RATA; }

const q = V(0, 0, 0), G = V(0, 0, 0), I = new T.Matrix4();
export class KainBahu {
  constructor(or, warna, tepi) {
    this.or = or; const n = (NU + 1) * (NV + 1), id = [], uv = []; this.p = new Float32Array(n * 3); for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) uv.push(i / NU, j / NV); for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; id.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = (this.g = new T.BufferGeometry()); g.setAttribute('position', new T.BufferAttribute(this.p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(id); this.m = new T.Mesh(g, kain(warna, { sisi: T.DoubleSide, tepi: 0.8 })); this.m.castShadow = this.m.receiveShadow = true; this.m.frustumCulled = false; or.badan.add(this.m);
    /* keliman: garis tipis di tepi bawah */ this.k = new T.Mesh(new T.BufferGeometry(), kain(tepi, { sisi: T.DoubleSide, tepi: 0.5 })); this.kp = new Float32Array((NU + 1) * 6); const ki = []; for (let i = 0; i < NU; i++) { const a = i * 2; ki.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } this.k.geometry.setAttribute('position', new T.BufferAttribute(this.kp, 3)); this.k.geometry.setIndex(ki); this.k.frustumCulled = false; or.badan.add(this.k); this.bros = new T.Mesh(new T.SphereGeometry(0.0125, 16, 12), kilap('#FFF3CF', { halus: 90 })); or.badan.add(this.bros);
  }
  /** lengan = [{ S, E, H }] ruang tokoh; dipanggil Orang.gambar sesudah lengan diatur */
  atur(lengan) {
    const { or, p } = this, d = or.d, s = d.bahu[0] / 0.155, lr = d.lengan[2], kap = []; I.copy(or.badan.matrix).invert(); for (const L of lengan) { const [S, E, H] = [L.S, L.E, L.H].map((v) => v.clone().applyMatrix4(I)); kap.push([S, E, lr * 1.5 + 0.009], [E, H, lr * 1.3 + 0.009]); }
    const badan = (y) => { const b = d.badan; let i = 1; while (i < b.length - 1 && b[i][1] < y) i++; return cm(b[i - 1][0], b[i][0], Math.min(1, Math.max(0, (y - b[i - 1][1]) / Math.max(1e-6, b[i][1] - b[i - 1][1])))) + 0.012; };
    /* siku dan lengan bawah selalu di DEPAN kain: jari-jari kain di belakangnya dibatasi, melandai di sekitarnya */ const muka = []; for (const [k, n0] of [[0, 0.75], [1, 0], [2, 0.75], [3, 0]]) { const K = kap[k]; if (!K) continue; for (let f = n0; f <= 1.001; f += 0.125) { const x = cm(K[0].x, K[1].x, f), z = cm(K[0].z, K[1].z, f); muka.push([Math.hypot(x, z), Math.atan2(x, z), cm(K[0].y, K[1].y, f), K[2]]); } }
    const batasi = (v) => { let h = Math.hypot(v.x, v.z); if (h < 1e-5) return; const th = Math.atan2(v.x, v.z), h0 = h; for (const [rc, tc, yc, rk] of muka) { if (rc > h0 + rk) continue; let a = Math.abs(th - tc); if (a > Math.PI) a = Math.PI * 2 - a; if (a > 1.3) continue; const e = Math.hypot(v.y - yc, a * Math.max(rc, 0.1)), m = e < rk ? rc - Math.sqrt(rk * rk - e * e) : rc + (e - rk) * 1.3; if (m < h) h = m; } h = Math.max(0.03, h); if (h < h0) { v.x *= h / h0; v.z *= h / h0; } };
    const luar = (v, tubuh = 1) => { if (tubuh) batasi(v); /* keluar dari badan, lalu dari lengan */ if (tubuh && v.y < d.leher - 0.02) { const r = badan(v.y), f = Math.hypot(v.x / r, v.z / (r * 0.84)); if (f < 1 && f > 1e-4) { v.x /= f; v.z /= f; } } for (const [A, B, r] of kap) { G.copy(B).sub(A); const u = Math.min(1, Math.max(0, ((v.x - A.x) * G.x + (v.y - A.y) * G.y + (v.z - A.z) * G.z) / G.lengthSq())), x = v.x - A.x - G.x * u, y = v.y - A.y - G.y * u, z = v.z - A.z - G.z * u, h = Math.hypot(x, y, z) || 1e-6; if (h < r) { const e = r / h; v.x += x * (e - 1); v.y += y * (e - 1); v.z += z * (e - 1); } } return v; };
    const W = NV + 1, a = V(0, 0, 0), b = V(0, 0, 0), g = V(0, 0, 0), /* belahan samping: kain menutup pundak saja, lalu jatuh ke dada dan ke punggung, jadi lengan bebas bergerak */ batas = Float32Array.from({ length: NU }, (_, i) => cm(BELAH, 1, ha(kl((Math.abs(Math.cos(i / NU * Math.PI * 2)) - 0.22) / 0.5)))), ulang = () => { for (let j = 0; j <= NV; j++) for (let c = 0; c < 3; c++) p[(NU * W + j) * 3 + c] = p[j * 3 + c]; };
    const hitung = () => {
      for (let i = 0; i < NU; i++) {
        const th = i / NU * Math.PI * 2, sn = Math.sin(th), cs = Math.cos(th), titik = (j, o) => { const f = j / NV * batas[i], [r, y] = jatuh(f), l = 1 + Math.sin(th * 9 + 0.6) * 0.022 * f * f; return o.set(sn * r * s * l, d.leher + y * s, cs * r * s * RATA * l); };
        titik(0, q); luar(q, 0); this.tulis(i * W, q); for (let j = 1; j <= NV; j++) { titik(j - 1, a); titik(j, b); g.copy(b).sub(a); const l = g.length(); b.copy(q).add(g); luar(b); g.copy(b).sub(q); const h = g.length() || 1e-6; b.copy(q).addScaledVector(g, Math.min(1.25, l / h)); luar(b); q.copy(b); this.tulis(i * W + j, q); }
      }
      ulang();
      /* diratakan ke samping dan ke bawah supaya tetap tampak sebagai selembar kain, lalu dikeluarkan lagi dari lengan */ for (let u = 0; u < 4; u++) { const o = p.slice(); for (let i = 0; i < NU; i++) for (let j = 1; j <= NV; j++) { const k = (i * W + j) * 3, l = (((i + NU - 1) % NU) * W + j) * 3, r = (((i + 1) % NU) * W + j) * 3, x = k - 3, y = j < NV ? k + 3 : k; for (let c = 0; c < 3; c++) p[k + c] = o[k + c] * 0.34 + (o[l + c] + o[r + c]) * 0.22 + (o[x + c] + o[y + c]) * 0.11; q.set(p[k], p[k + 1], p[k + 2]); luar(q); this.tulis(i * W + j, q); } ulang(); }
    };
    hitung(); /* lengan yang diangkat keluar lewat belahan samping: tepi kain di sekitarnya naik sampai di atas lengan, tidak ditembus */
    for (let n = 0; n < 6; n++) { const L = this.potong(kap); if (!L.length) break; for (const [ci, f, r] of L) { const [rj] = jatuh(f * batas[Math.round(ci) % NU]), w = r / (rj * s) / (Math.PI * 2) * NU, atas = Math.max(0.12, f * batas[Math.round(ci) % NU] - (r / s) / 0.34); for (let i = 0; i < NU; i++) { const e = Math.abs(((i - ci + NU * 1.5) % NU) - NU / 2), k = kl((e - w * 0.9) / (w * 1.3)); batas[i] = Math.min(batas[i], cm(atas, 1, ha(k))); } } hitung(); }
    this.g.attributes.position.needsUpdate = true; this.g.computeVertexNormals(); const n = this.g.attributes.normal; for (let j = 0; j <= NV; j++) { const k = NU * W + j; g.set(n.getX(j) + n.getX(k), n.getY(j) + n.getY(k), n.getZ(j) + n.getZ(k)).normalize(); n.setXYZ(j, g.x, g.y, g.z); n.setXYZ(k, g.x, g.y, g.z); }
    for (let i = 0; i <= NU; i++) { const k = i * W + NV, m = k - 1, o = i * 6; for (let c = 0; c < 3; c++) { const e = n.array[k * 3 + c] * 0.0022, t = p[k * 3 + c], v = t - p[m * 3 + c]; this.kp[o + c] = t + e - v * 0.45; this.kp[o + 3 + c] = t + e + v * 0.12; } } this.k.geometry.attributes.position.needsUpdate = true; this.k.geometry.computeVertexNormals(); /* bros menempel di kain, di bawah dagu */ this.bros.position.set(p[24] + n.array[24] * 0.004, p[25] + n.array[25] * 0.004, p[26] + n.array[26] * 0.004);
  }
  /** tempat sumbu lengan memotong kain: [kolom, bagian panjang 0..1, jari-jari lengan] */
  potong(kap) { const { p } = this, W = NV + 1, L = [], e1 = V(0, 0, 0), e2 = V(0, 0, 0), h = V(0, 0, 0), x = V(0, 0, 0), y = V(0, 0, 0), A = V(0, 0, 0); const ambil = (o, k) => o.set(p[k * 3], p[k * 3 + 1], p[k * 3 + 2]); for (const [P, Q, r] of kap) { G.copy(Q).sub(P); for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) for (const [a, b, c, u0] of [[i * W + j, i * W + j + 1, (i + 1) * W + j, 0], [(i + 1) * W + j + 1, (i + 1) * W + j, i * W + j + 1, 1]]) { ambil(A, a); ambil(e1, b).sub(A); ambil(e2, c).sub(A); h.crossVectors(G, e2); const D = e1.dot(h); if (Math.abs(D) < 1e-12) continue; x.copy(P).sub(A); const v = x.dot(h) / D; if (v < 0 || v > 1) continue; y.crossVectors(x, e1); const w = G.dot(y) / D; if (w < 0 || v + w > 1) continue; const t = e2.dot(y) / D; if (t < 0 || t > 1) continue; L.push([u0 ? i + 1 - w : i + w, (u0 ? j + 1 - v : j + v) / NV, r]); } } return L; }
  tulis(k, v) { this.p[k * 3] = v.x; this.p[k * 3 + 1] = v.y; this.p[k * 3 + 2] = v.z; }
  /** untuk penguji: seberapa dalam (meter) lengan menembus kain, diukur di tengah tiap segitiga */
  tembus(lengan) { const { p } = this, ix = this.g.index.array, or = this.or; I.copy(or.badan.matrix).invert(); let m = 0; const lr = or.d.lengan[2]; for (const L of lengan) for (const [A0, B0] of [[L.S, L.E], [L.E, L.H]]) { const A = A0.clone().applyMatrix4(I), B = B0.clone().applyMatrix4(I); G.copy(B).sub(A); for (let i = 0; i < ix.length; i += 3) { const v = [0, 1, 2].map((c) => (p[ix[i] * 3 + c] + p[ix[i + 1] * 3 + c] + p[ix[i + 2] * 3 + c]) / 3), u = Math.min(1, Math.max(0, ((v[0] - A.x) * G.x + (v[1] - A.y) * G.y + (v[2] - A.z) * G.z) / G.lengthSq())); m = Math.max(m, lr * 1.3 - Math.hypot(v[0] - A.x - G.x * u, v[1] - A.y - G.y * u, v[2] - A.z - G.z * u)); } } return m; }
}

/** untuk penguji: rambut paling jauh yang menyembul dari kerudung atau peci (meter); dihitung sekali per tokoh, karena keduanya menempel di kepala */
export function rambutMenyembul(or) {
  if (or._sembul != null) return or._sembul; const d = or.d, k = d.kepala, U = ukuranPeci(k); let m = 0; or.kepala.traverse((o) => { if (!o.isMesh || o.material !== or.bahanRambut) return; const a = o.geometry.attributes.position; o.updateMatrix(); for (let i = 0; i < a.count; i++) { q.fromBufferAttribute(a, i).applyMatrix4(o.matrix); if (d.kerudung) { /* di bawah kerudung tidak boleh ada rambut sama sekali */ m = Math.max(m, 0.05); continue; } const y = (q.y - U.dasar) / U.tinggi; if (y < 0.04) continue; const r = k.a * cm(U.jari, 0.945, Math.max(0, (y - 0.08) / 0.86)), x = Math.pow(Math.pow(Math.abs(q.x), 2.25) + Math.pow(Math.abs(q.z * k.a / k.b), 2.25), 1 / 2.25); m = Math.max(m, x - r, y > 1 ? (y - 1) * U.tinggi : 0); } }); return (or._sembul = m);
}
