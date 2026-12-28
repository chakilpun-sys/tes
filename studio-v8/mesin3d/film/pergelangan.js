/**
 * Studio v8 — mesin3d/film/pergelangan.js (modul browser)
 * Banyak gerak mulai dari lengan yang tergantung di sisi badan lalu mengangkat tangan (lambai, angka, kaget, pegang_pipi). Arah jarinya dari awal sudah ke ATAS, jadi selama lengannya masih tergantung tangannya terlipat balik dan jarinya masuk ke lengan bajunya sendiri. Di sini tangan yang masih dekat letak tergantung diluruskan mengikuti lengan bawahnya; makin terangkat, makin menurut arah yang diminta geraknya.
 * Hanya menyentuh tangan kosong yang pergelangannya tertekuk lebih dari ±92 derajat dan masih dekat sisi badan; pose lain tidak berubah.
 */
import * as T from 'three';
import { V, kl, cm } from './bahan.js';

const _q = new T.Quaternion(), _e = new T.Euler();
/** or = orang, p = pose yang baru dihitung, sebelum digambar */
export function luruskanTangan(or, p) {
  if (!p.tk || !or.hitungLengan || Object.values(or.brg || {}).some((b) => b.visible)) return;
  const d = or.d, q = { B: d.bahu[0], P: d.panggul, k: d.panggul / 0.62 }, bd = p.badan || [0, 0, 0]; or.badan.matrix.makeRotationFromEuler(_e.set(bd[0], bd[1], bd[2], 'YXZ')).setPosition(p.geser || 0, d.panggul - (p.turun || 0), p.mundur || 0); // badan pose ini, bukan sisa bingkai sebelumnya
  p.tk.forEach((c, i) => {
    if (!c || !c.arah || c.barang || c.p[2] < -0.02) return; const k = i ? 1 : -1, r = Math.hypot(c.p[0] - k * (q.B + 0.06), c.p[1] - q.P + 0.03, c.p[2] - 0.05) / (0.34 * q.k); if (r >= 1) return;
    const A = or.hitungLengan(i, c), b = A.H.clone().sub(A.E).normalize(), a = A.fy.angleTo(b), w = kl((a - 1.6) / 0.35); if (!w) return;
    const s = cm(a, cm(0.35, 1.7, r), w), sisi = A.fy.clone().addScaledVector(b, -A.fy.dot(b)).add(V(0, 0, 0.35)); sisi.addScaledVector(b, -sisi.dot(b)).normalize(); const fy = b.clone().multiplyScalar(Math.cos(s)).addScaledVector(sisi, Math.sin(s)); _q.setFromUnitVectors(A.fy, fy);
    c.arah = fy.toArray(); c.telapak = A.fz.clone().applyQuaternion(_q).toArray(); if (r < 0.4 && (!c.jari || c.jari !== 'genggam')) c.jari = 'santai';
  });
}
