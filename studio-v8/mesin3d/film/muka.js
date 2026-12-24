/**
 * Studio v8 — mesin3d/film/muka.js (modul browser)
 * Muka yang bisa menempel di permukaan apa pun (kepala orang, pintu kulkas, dst.). surf(x, y) = z permukaan.
 */
import * as T from 'three';
import { kl, cm, kain, kilap, rata, V } from './bahan.js';

export const EMOSI = {
  netral: { senyum: 0.12, alis: 0, miring: 0, kelopak: 0.2 }, senang: { senyum: 0.95, alis: 0.12, miring: 0.26, kelopak: 0.12, pipi: 1, bawah: 0.35 }, tertawa: { senyum: 1, alis: 0.2, miring: 0, kelopak: 0.62, pipi: 1, bawah: 0.6, buka: 0.75 },
  marah: { senyum: -0.75, alis: -0.22, miring: -0.55, kelopak: 0.16, bola: 1.04 }, murka: { senyum: -0.5, alis: -0.26, miring: -0.62, kelopak: -0.05, bola: 1.14, pupil: 0.72, buka: 0.55, gigi: 1 }, kaget: { senyum: -0.05, alis: 0.42, miring: 0.12, kelopak: -0.15, bola: 1.26, pupil: 0.6, buka: 0.5, bulat: 0.6 },
  curiga: { senyum: -0.25, alis: -0.1, miring: -0.18, kelopak: 0.5, beda: 0.22, bawah: 0.4 }, datar: { senyum: -0.02, alis: -0.02, miring: 0, kelopak: 0.46 }, malas: { senyum: -0.12, alis: 0.03, miring: 0.05, kelopak: 0.58 }, takut: { senyum: -0.55, alis: 0.3, miring: 0.45, kelopak: -0.02, bola: 1.12, pupil: 0.66, keringat: 1 },
  panik: { senyum: -0.4, alis: 0.36, miring: 0.38, kelopak: -0.1, bola: 1.2, pupil: 0.58, buka: 0.32, keringat: 1 }, sedih: { senyum: -0.85, alis: 0.16, miring: 0.52, kelopak: 0.34 }, licik: { senyum: 0.8, alis: -0.08, miring: -0.3, kelopak: 0.42, bawah: 0.4 }, bingung: { senyum: -0.2, alis: 0.12, miring: 0.05, kelopak: 0.16, beda: 0.32 },
  nyengir: { senyum: 1, alis: 0.16, miring: 0.34, kelopak: 0.12, pipi: 1, bawah: 0.18, buka: 0.55 },
  nangis: { senyum: -1, alis: 0.3, miring: 0.75, kelopak: 0.6, bawah: 0.5, buka: 0.62, pipi: 0.7, air: 1 }, malu: { senyum: 0.35, alis: 0.2, miring: 0.45, kelopak: 0.36, pipi: 1, bawah: 0.25 }, ngantuk: { senyum: -0.05, alis: 0.14, miring: 0.2, kelopak: 0.74 }, mikir: { senyum: -0.15, alis: 0.05, miring: -0.12, kelopak: 0.26, beda: 0.16 }, lega: { senyum: 0.6, alis: 0.18, miring: 0.3, kelopak: 0.78, pipi: 0.4 }, menguap: { senyum: -0.1, alis: 0.3, miring: 0.3, kelopak: 0.92, buka: 0.95, bulat: 0.5 },
  pasrah: { senyum: -0.42, alis: 0.14, miring: 0.42, kelopak: 0.5, bawah: 0.2 },
  tidur: { senyum: 0.25, alis: 0.1, miring: 0.1, kelopak: 1 }, jijik: { senyum: -0.6, alis: -0.05, miring: -0.12, kelopak: 0.45, beda: 0.12, bawah: 0.4 }, bangga: { senyum: 0.7, alis: 0.22, miring: 0.05, kelopak: 0.5, pipi: 0.6 }, gerah: { senyum: -0.45, alis: 0.16, miring: 0.4, kelopak: 0.6, buka: 0.22, pipi: 1, keringat: 1 }
};
/** tutup bola menghadap +z, disimpan per ukuran: pupil mengecil tetap memeluk bola mata */
const simpanTutup = new Map(); function tutup(r, a) { const k = r.toFixed(5) + '|' + a.toFixed(4); if (!simpanTutup.has(k)) { const q = new T.SphereGeometry(r, 26, 6, 0, Math.PI * 2, 0, a); q.rotateX(Math.PI / 2); simpanTutup.set(k, q); } return simpanTutup.get(k); }
const KUNCI = ['senyum', 'alis', 'miring', 'kelopak', 'pipi', 'bawah', 'buka', 'beda', 'gigi', 'bulat', 'keringat', 'air'];
export function campur(a, b, u) { const A = EMOSI[a] || EMOSI.netral, B = EMOSI[b] || EMOSI.netral, e = {}; KUNCI.forEach((k) => { e[k] = cm(A[k] || 0, B[k] || 0, u); }); e.bola = cm(A.bola || 1, B.bola || 1, u); e.pupil = cm(A.pupil || 1, B.pupil || 1, u); return e; }

export class Muka {
  /** o: {ex, ey, rm, my, lm (lebar mulut), kulit, alis:{warna,tebal,panjang}, bibir, pipi:[x,y,r], kumis, fase} */
  constructor(g, surf, o) {
    this.g = new T.Group(); g.add(this.g); this.o = o; this.surf = surf; this.fase = o.fase || 0; const f = this.g, rm = o.rm; const kel = kain(o.kelopak || o.kulit, { sendiri: 1, tepi: 0.2 }), garis = rata(o.garisMata || '#2A1712');
    const put = kilap('#FBF7F0', { halus: 60, pantul: '#333333' }), hit = rata('#17100E'), kil = rata('#FFFFFF'), iris = rata(o.iris || '#3A2016');
    const ball = new T.SphereGeometry(rm, 30, 22), cap = new T.SphereGeometry(rm * 1.075, 30, 14, 0, Math.PI * 2, 0, Math.PI / 2);
    this.mata = [-1, 1].map((k) => {
      const x = k * o.ex, z = surf(x, o.ey), g2 = new T.Group(); g2.position.set(x, o.ey, z - rm * 0.2); g2.rotation.y = k * (o.putarMata ?? 0.22); g2.rotation.x = o.dongak || 0; f.add(g2); const b = new T.Mesh(ball, put); g2.add(b);
      // iris dan pupil = tutup bola yang memeluk bola mata, jadi tidak pernah menembus kelopak
      const pu = new T.Group(); b.add(pu);  const ir = new T.Mesh(tutup(rm * 1.006, 0.56), iris), pm = new T.Mesh(tutup(rm * 1.011, 0.4), hit), k1 = new T.Mesh(tutup(rm * 1.016, 0.15), kil); pu.add(ir, pm); const kg = new T.Group(); kg.add(k1); kg.rotation.set(-0.24, 0.2, 0); pu.add(kg);
      const mk = (bw) => { const q = new T.Group(); const c = new T.Mesh(cap, kel); q.add(c); const gr = new T.Mesh(new T.TorusGeometry(rm * 1.085, rm * (bw ? 0.03 : 0.06), 6, 26, Math.PI), garis); gr.rotation.x = Math.PI / 2; q.add(gr); const luar = new T.Group(); luar.add(q); g2.add(luar); q.userData.luar = luar; return q; };
      const ka = mk(0), kb = mk(1); const bk = new T.Group(); f.add(bk);
      const al = o.alis || {}, pj = al.panjang || rm * 1.7, tb = al.tebal || rm * 0.22, c = new T.CatmullRomCurve3([V(-pj / 2, -tb * 0.5, 0), V(-pj * 0.1, tb * 0.55, tb * 0.3), V(pj / 2, -tb * 0.9, -tb * 0.4)].map((p) => V(p.x * -k, p.y, p.z))); const am = new T.Mesh(new T.TubeGeometry(c, 14, tb, 8, false), kain(al.warna || '#2A1712', { tepi: 0.1 })); const u1 = new T.Mesh(new T.SphereGeometry(tb, 10, 8), am.material); u1.position.copy(c.getPoint(0)); const u2 = u1.clone(); u2.position.copy(c.getPoint(1)); bk.add(am, u1, u2);
      return { g: g2, b, pu, ka, kb, al: bk, k };
    });
    const n = (this.n = 20), strip = (c, o2) => { const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(new Float32Array((n + 1) * 6), 3)); const id = []; for (let i = 0; i < n; i++) { const a = i * 2; id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } q.setIndex(id); const m = new T.Mesh(q, rata(c)); m.frustumCulled = false; m.renderOrder = o2; f.add(m); return m; };
    this.dalam = strip('#4A1016', 1); this.lidah = strip('#D9626B', 2); this.gigi = strip('#FFFDF5', 3); this.gigiB = strip('#FFFDF5', 3); this.bibir = new T.Mesh(new T.BufferGeometry(), kain(o.bibir || '#7A2F2A', { tepi: 0.1 })); this.bibir.frustumCulled = false; f.add(this.bibir);
    if (o.pipi) this.pipi = [-1, 1].map((k) => { const [x, y, r] = o.pipi, q = new T.Mesh(new T.CircleGeometry(r, 24), new T.MeshBasicMaterial({ color: '#E8534A', transparent: true, opacity: 0.2, depthWrite: false })); const e = 0.004, nx = (surf(k * x - e, y) - surf(k * x + e, y)) / (2 * e); q.position.set(k * x, y, surf(k * x, y) + 0.004); q.lookAt(q.position.clone().add(V(nx, 0, 1).normalize())); q.scale.y = 0.75; f.add(q); return q; });
    this.air = new T.Mesh(new T.SphereGeometry(rm * 0.28, 14, 12), kilap('#9CDCFF', { tembus: 0.9 })); this.air.scale.set(0.75, 1.25, 0.6); f.add(this.air);
    if (o.kumis) { const m = kain(o.kumis.warna, { tepi: 0.15 }); this.kumis = new T.Group(); f.add(this.kumis); [-1, 1].forEach((k) => { const l = o.kumis.lebar, y = o.kumis.y, p = [0.02, 0.45, 0.8, 1].map((u) => V(k * l * u, y - u * u * l * 0.34, surf(k * l * u, y) + o.kumis.tebal * 0.5)); const c = new T.CatmullRomCurve3(p); for (let i = 0; i <= 8; i++) { const q = new T.Mesh(new T.SphereGeometry(o.kumis.tebal * (1.05 - Math.pow(i / 8, 2) * 0.6), 12, 10), m); q.position.copy(c.getPoint(i / 8)); q.scale.y = 0.9; this.kumis.add(q); } }); }
  }
  /** e = emosi campuran, buka = 0..1, lirik = [x,y] -1..1, kunyah = 0..1 */
  gambar(e, t, st = {}) {
    const o = this.o, rm = o.rm, f = this.fase, sl = 3.1 + (f % 1) * 1.3, kd = (t + f * 1.7) % sl, ked = st.tanpaKedip ? 0 : kd < 0.15 ? Math.sin(kd / 0.15 * Math.PI) : 0, lx = kl((st.lirik || [0, 0])[0], -1, 1), ly = kl((st.lirik || [0, 0])[1], -1, 1), buka0 = st.buka || 0, surf = this.surf;
    for (const m of this.mata) {
      const bl = e.bola; m.b.scale.set(bl, bl * 1.08, bl * 0.62); const ax = lx * 0.62 - m.k * 0.09, ay = ly * 0.5; m.pu.rotation.set(-ay, ax, 0, 'YXZ'); const pp = Math.round(e.pupil * 50) / 50; m.pu.children[0].geometry = tutup(rm * 1.006, 0.56 * pp); m.pu.children[1].geometry = tutup(rm * 1.012, 0.4 * pp);
      const tu = kl(cm(e.kelopak + (e.beda || 0) * m.k, 1, ked), -0.2, 1); m.ka.rotation.x = tu < 0.6 ? cm(-1.0, 0.02, tu / 0.6) : cm(0.02, 1.02, (tu - 0.6) / 0.4); m.ka.userData.luar.scale.set(bl, bl * 1.08, bl * 0.64); const lw = Math.max(e.bawah || 0, tu > 0.85 ? 0.62 : 0); m.kb.rotation.x = cm(-1.35, -0.62, kl(lw)); m.kb.userData.luar.scale.set(bl, -bl * 1.08, bl * 0.64); m.kb.visible = lw > 0.04;
      const ax2 = m.k * o.ex, ay2 = o.ey + rm * (1.5 + (o.alis && o.alis.naik || 0)) + (e.alis + (e.beda || 0) * m.k * 1.2) * rm * 1.5 + (bl - 1) * rm; m.al.position.set(ax2, ay2, surf(ax2, ay2) + rm * 0.12); m.al.rotation.z = -m.k * e.miring; m.al.rotation.y = m.k * 0.3;
    }
    // mulut
    const ky = st.kunyah ? st.kunyah * (0.5 + 0.5 * Math.sin(t * 13)) : 0, bk = kl(Math.max(buka0, e.buka || 0)), n = this.n, w = o.lm * (1 + e.senyum * 0.2 - bk * 0.18 - (e.bulat || 0) * 0.3 + (st.kunyah ? Math.sin(t * 13) * 0.08 : 0)), sy = e.senyum * o.lm * 0.42, tg = bk * o.lm * 1.02 * (o.bukaMaks || 1), mx = st.kunyah ? Math.sin(t * 6.5) * o.lm * 0.14 * st.kunyah : 0, my = o.my - ky * o.lm * 0.1, zp = (x, y) => surf(x, y) + 0.004;
    const at = (u) => my + (u * u - 0.45) * sy + (1 - u * u) * tg * 0.22, bw = (u) => my + (u * u - 0.45) * sy - Math.pow(Math.max(0, 1 - u * u), 0.6) * tg * 0.85, bukaan = tg > o.lm * 0.06;
    const isi = (q, f1, f2, dz, ku) => { const p = q.geometry.attributes.position; for (let i = 0; i <= n; i++) { const u = ((i / n) * 2 - 1) * ku, x = mx + u * w, y1 = f1(u), y2 = f2(u); p.setXYZ(i * 2, x, y1, zp(x, y1) + dz); p.setXYZ(i * 2 + 1, x, y2, zp(x, y2) + dz); } p.needsUpdate = true; };
    this.dalam.visible = bukaan; this.lidah.visible = bukaan && tg > o.lm * 0.3; this.gigi.visible = bukaan && tg > o.lm * 0.22; this.gigiB.visible = bukaan && (e.gigi || 0) > 0.5 && tg > o.lm * 0.3; const tb = o.lm * 0.2;
    if (bukaan) { isi(this.dalam, at, bw, 0, 1); isi(this.lidah, (u) => Math.max(bw(u), Math.min(at(u), bw(u) + (1 - (u / 0.72) ** 2) * tg * 0.36)), bw, 0.0016, 0.72); isi(this.gigi, at, (u) => (o.ompong === 'depan' && Math.abs(u) < 0.27 ? at(u) : Math.max(bw(u), at(u) - tb * (o.ompong === 'depan' ? 1.6 : 1) * Math.pow(Math.max(0, 1 - (u / 0.9) ** 4), 0.5))), 0.003, 0.88); if (this.gigiB.visible) isi(this.gigiB, (u) => Math.min(at(u), bw(u) + tb * 0.8 * Math.pow(Math.max(0, 1 - (u / 0.8) ** 4), 0.5)), bw, 0.003, 0.78); if (o.ompong && o.ompong !== 'depan') this.gigi.geometry.setDrawRange(0, 60); }
    const c = []; const T1 = 12; if (bukaan) { for (let i = 0; i <= T1; i++) { const u = i / T1 * 2 - 1, x = mx + u * w; c.push(V(x, at(u), zp(x, at(u)))); } for (let i = T1 - 1; i > 0; i--) { const u = i / T1 * 2 - 1, x = mx + u * w; c.push(V(x, bw(u), zp(x, bw(u)))); } } else for (let i = 0; i <= T1; i++) { const u = i / T1 * 2 - 1, x = mx + u * w; c.push(V(x, at(u), zp(x, at(u)))); }
    this.bibir.geometry.dispose(); this.bibir.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(c, bukaan), 40, o.lm * (o.tebalBibir || 0.075), 7, bukaan);
    if (this.kumis) { this.kumis.position.y = bk * o.lm * 0.12 + ky * 0.004; this.kumis.rotation.z = st.kunyah ? Math.sin(t * 6.5) * 0.05 : 0; }
    if (this.pipi) this.pipi.forEach((p) => { p.material.opacity = 0.14 + 0.26 * (e.pipi || 0); });
    if ((e.air || 0) > 0.4 && !this.tetes) this.tetes = [0, 1, 2, 3].map((i) => { const q = new T.Mesh(new T.SphereGeometry(rm * 0.2, 12, 10), kilap('#9CDCFF', { tembus: 0.9 })); this.g.add(q); q.userData.i = i; return q; });
    if (this.tetes) this.tetes.forEach((q, i) => { q.visible = (e.air || 0) > 0.4; if (!q.visible) return; const k = i % 2 ? 1 : -1, u = (t * 1.1 + i * 0.27) % 1, x = k * (o.ex + rm * (0.35 + u * 0.35)), y = o.ey - rm * 0.95 - u * rm * 2.4; q.position.set(x, y, surf(x, y) + rm * 0.12); q.scale.set(0.8, 1.35, 0.6).multiplyScalar(u < 0.2 ? u * 5 : 1 - Math.max(0, u - 0.8) * 4); });
    const a = this.air; a.visible = (e.keringat || 0) > 0.5; if (a.visible) { const u = (t * 0.6 + f) % 1, x = o.ex * 1.75, y = o.ey + rm * 2.2 - u * rm * 2.6; a.position.set(x, y, surf(x, y) + rm * 0.16); a.scale.setScalar((u < 0.15 ? u / 0.15 : 1 - Math.max(0, u - 0.8) * 4)); a.scale.y *= 1.3; }
  }
}
