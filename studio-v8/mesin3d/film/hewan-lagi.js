/** Studio v8 — mesin3d/film/hewan-lagi.js (modul browser): kucing berjalan dan berlari. { "siapa": "kucing", "dari": [x, z], "ke": [x, z], "jalan": [0, 2], "lari": 1 }. Tanpa "ke" ia duduk seperti biasa. */
import * as T from 'three';
import { V, kain, alat, ha, kl, cm } from './bahan.js';
/** badan memanjang dengan empat kaki; kepalanya dipinjam dari badan duduk supaya mukanya sama */
function bangun(q) {
  const g = new T.Group(); q.g.add(g); const K = alat(g), or = kain('#E08A35', { tepi: 1 }), pt = kain('#FBEBD3', { tepi: 0.8 }), gl = kain('#B9631C', { tepi: 0.6 }), bd = K.grup(0, 0.178, 0), B = alat(bd);
  const p = B.putar([[0, -0.17], [0.05, -0.16], [0.083, -0.11], [0.088, -0.03], [0.082, 0.06], [0.078, 0.11], [0.05, 0.155], [0, 0.17]], or, 0, 0, 0); p.rotation.x = Math.PI / 2; p.scale.x = 0.92; B.bola(0.066, pt, 0, -0.03, 0.02, [0.8, 0.85, 1.9]); B.bola(0.062, pt, 0, 0.012, 0.125, [0.8, 1, 0.75]); B.bola(0.058, or, 0, 0.055, 0.13, [1, 1, 0.9]);
  for (let i = 0; i < 4; i++) { const c = B.cincin(0.083 - Math.abs(i - 1.5) * 0.002, 0.011, gl, 0, 0.002, -0.105 + i * 0.052, { busur: Math.PI * 0.78 }); c.rotation.z = Math.PI * 0.11; c.scale.x = 0.93; }
  const kaki = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => { const a = K.grup(x * 0.046, 0.15, z * 0.098), A = alat(a); A.kapsul(0.0245, 0.075, or, 0, -0.045, 0); const b = K.grup(0, -0.082, 0, a), C = alat(b); C.kapsul(0.02, 0.035, or, 0, -0.016, 0); C.bola(0.0265, pt, 0, -0.049, 0.008, [0.95, 0.72, 1.25]); void A; void C; return { a, b, x, z }; });
  return { g, bd, kaki, ekor: K.pasang(new T.BufferGeometry(), or, 0, 0, 0), ujung: K.bola(0.0212, pt, 0, 0, 0, [1, 1.25, 1]) };
}
/** letak kucing pada detik u (dipakai panggung): { x, z, ry, jalan 0..1, jarak } */
export function letakKucing(L, u, d) { if (!L.ke) return null; const [a, b] = Array.isArray(L.jalan) ? L.jalan : [0, d], D = L.dari || L.di || [0, 0], w = kl((u - a) / Math.max(0.01, b - a)), dx = L.ke[0] - D[0], dz = L.ke[1] - D[1], pj = Math.hypot(dx, dz), arah = Math.atan2(dx, dz), sampai = kl((u - b) / 0.25); return { x: cm(D[0], L.ke[0], w), z: cm(D[1], L.ke[1], w), ry: L.hadap == null ? arah : arah + Math.atan2(Math.sin(L.hadap * Math.PI / 180 - arah), Math.cos(L.hadap * Math.PI / 180 - arah)) * ha(sampai), jalan: ha((u - a) / 0.2 + 0.2) * (1 - ha(sampai)), jarak: w * pj }; }
/** q = Kucing, p.langkah = { jalan, jarak, lari } (kosong = kembali duduk) */
export function gambarJalan(q, t, p) {
  const l = p.langkah; if (!l) { if (q._j && q._j.g.visible) { q._j.g.visible = false; q.badan.visible = true; q.badan.add(q.kepala); q.kepala.position.set(0, 0.37, 0.03); } return; }
  const J = q._j || (q._j = bangun(q)); if (!J.g.visible || q.kepala.parent !== J.bd) { J.g.visible = true; q.badan.visible = false; J.bd.add(q.kepala); }
  const a = l.jalan, f = l.jarak * (l.lari ? 15 : 24), ay = (l.lari ? 0.85 : 0.52) * a, nk = Math.abs(Math.sin(f)) * (l.lari ? 0.035 : 0.008) * a; q.kepala.position.set(0, 0.118 + Math.sin(f * 2) * 0.004 * a, 0.185); J.bd.position.y = 0.178 + nk; J.bd.rotation.x = l.lari ? Math.sin(f) * 0.12 * a : 0; J.bd.rotation.z = Math.sin(f) * 0.03 * a;
  for (const k of J.kaki) { const s = l.lari ? f + (k.z > 0 ? 0 : 2.2) + k.x * 0.25 : f + (k.x * k.z > 0 ? 0 : Math.PI), v = Math.sin(s), an = Math.max(0, Math.cos(s)); k.a.position.y = 0.15 + nk; k.a.rotation.x = -v * ay; k.b.rotation.x = an * 0.95 * a * (k.z > 0 ? 1 : 0.8); }
  const s = Math.sin(t * 3.2), c = new T.CatmullRomCurve3([V(0, 0.2 + nk, -0.15), V(0, 0.235 + nk, -0.23), V(s * 0.02, 0.32 + nk, -0.265), V(s * 0.045, 0.41 + nk, -0.245), V(s * 0.06, 0.465 + nk, -0.2 + s * 0.01)]); J.ekor.geometry.dispose(); J.ekor.geometry = new T.TubeGeometry(c, 22, 0.02, 12); J.ujung.position.copy(c.getPoint(1));
}
