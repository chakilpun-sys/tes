/**
 * Studio v8 — mesin3d/tokoh.js (modul browser)
 * Menghidupkan benda: muka (mata, kelopak, alis, mulut mengikuti suara), tangan lentur, kaki bersepatu.
 * Letak muka dicari dengan menembakkan sinar ke permukaan benda, jadi muka selalu menempel di bentuk apa pun.
 */
import * as T from 'three';
import { BENDA, alat } from './benda.js';

const kl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ha = (u) => { u = kl(u); return u * u * (3 - 2 * u); }, cm = (a, b, u) => a + (b - a) * u;
export const EMOSI = {
  netral: { senyum: 0.35, alis: 0, miring: 0, kelopak: 0.12, bola: 1 }, senang: { senyum: 1, alis: 0.05, miring: 0, kelopak: 0.05, bola: 1.05, pipi: 1 },
  sedih: { senyum: -0.8, alis: 0.02, miring: 0.42, kelopak: 0.32, bola: 1, air: 1 }, marah: { senyum: -0.6, alis: -0.05, miring: -0.5, kelopak: 0.28, bola: 0.92 },
  kaget: { senyum: 0, alis: 0.13, miring: 0.05, kelopak: -0.1, bola: 1.22, pupil: 0.62, buka: 0.5 }, bingung: { senyum: -0.15, alis: 0.05, miring: 0, kelopak: 0.15, bola: 1, beda: 0.12 },
  takut: { senyum: -0.45, alis: 0.1, miring: 0.35, kelopak: -0.05, bola: 1.12, pupil: 0.6, getar: 1 }, jahil: { senyum: 0.85, alis: 0, miring: -0.22, kelopak: 0.42, bola: 1, beda: 0.1 },
  bangga: { senyum: 0.8, alis: 0.05, miring: 0, kelopak: 0.45, bola: 1, pipi: 0.6 }, capek: { senyum: -0.35, alis: -0.02, miring: 0.18, kelopak: 0.58, bola: 1 }, jijik: { senyum: -0.7, alis: -0.02, miring: -0.2, kelopak: 0.4, bola: 1, beda: 0.08 }
};
/** Pose tangan: [kanan-layar, kiri-layar], tiap tangan [keluar, atas, depan] dari bahu; siku otomatis. */
export const POSE = {
  diam: [[0.28, -0.52, 0.14], [0.28, -0.52, 0.14]], lambai: [[0.62, 0.72, 0.2], [0.28, -0.52, 0.14]], tunjuk: [[0.86, 0.28, 0.42], [0.22, -0.42, 0.2]], pinggang: [[0.1, -0.3, 0.34], [0.1, -0.3, 0.34]],
  sorak: [[0.55, 0.82, 0.15], [0.55, 0.82, 0.15]], pikir: [['dagu'], [0.12, -0.34, 0.4]], angkat_bahu: [[0.72, 0.08, 0.3], [0.72, 0.08, 0.3]], lemas: [[0.12, -0.62, 0.05], [0.12, -0.62, 0.05]],
  jelaskan: [[0.6, 0.02, 0.6], [0.5, -0.2, 0.5]], tolak: [[0.35, 0.18, 0.85], [0.35, 0.18, 0.85]], takut: [['pipi'], ['pipi']], pegang: [[0.0, -0.1, 0.86], [0.0, -0.1, 0.86]], usap: [['dahi'], [0.28, -0.5, 0.14]]
};

export class Tokoh {
  constructor(jenis, o = {}) {
    const def = BENDA[jenis]; if (!def) throw new Error('Benda 3D tidak dikenal: ' + jenis);
    this.jenis = jenis; this.g = new T.Group(); this.badan = new T.Group(); this.g.add(this.badan); this.isi = new T.Group(); this.badan.add(this.isi);
    this.tinggiKaki = o.tanpaKaki ? 0 : (def.kakiTinggi || 0.46); this.badan.position.y = this.tinggiKaki;
    this.rn = o.rinci || 1; const r = def.buat(alat(this.isi, { rinci: this.rn })); this.r = r; this.tinggi = r.tinggi + this.tinggiKaki; this.isi.updateMatrixWorld(true);
    this.ray = new T.Raycaster(); this.fase = o.fase || 0;
    this.warna = def.warna;
    this.kulit = new T.MeshPhysicalMaterial({ color: def.warnaTangan || new T.Color(def.warna).lerp(new T.Color('#2B2430'), 0.55), roughness: 0.6, clearcoat: 0.2 });
    this.sarung = new T.MeshPhysicalMaterial({ color: def.warnaTelapak || '#FFFFFF', roughness: 0.5, clearcoat: 0.3 });
    if (o.muka !== false) this.buatMuka(r.muka, def);
    if (!o.tanpaTangan) this.buatTangan(r.lengan);
    if (!o.tanpaKaki) this.buatKaki(r.kaki, def);
  }
  permukaan(x, y, cadangan) {
    this.ray.set(new T.Vector3(x, y, 6), new T.Vector3(0, 0, -1)); const h = this.ray.intersectObject(this.isi, true).filter((q) => q.object.isMesh);
    if (!h.length) return { z: cadangan, n: new T.Vector3(0, 0, 1) };
    const z = h[0].point.z; return { z: Math.max(cadangan - 0.35, z), n: h[0].face ? h[0].face.normal.clone().transformDirection(h[0].object.matrixWorld) : new T.Vector3(0, 0, 1) };
  }
  /** tinggi puncak benda (dari lantai, belum diskala) di titik x */
  permukaanAtas(x) { this.ray.set(new T.Vector3(x, 8, 0), new T.Vector3(0, -1, 0)); const h = this.ray.intersectObject(this.isi, true); return (h.length ? h[0].point.y : this.r.tinggi) + 0; }
  buatMuka(m, def) {
    const s = m.s, f = (this.muka = new T.Group()); this.badan.add(f); this.ms = m; const put = new T.MeshPhysicalMaterial({ color: '#FFFFFF', roughness: 0.12, clearcoat: 1 }), hit = new T.MeshPhysicalMaterial({ color: '#1B1720', roughness: 0.08, clearcoat: 1 }), kil = new T.MeshBasicMaterial({ color: '#FFFFFF' });
    const kel = new T.MeshPhysicalMaterial({ color: new T.Color(def.warnaKelopak || def.warna).lerp(new T.Color('#1B1720'), 0.16), roughness: 0.55 }), al = new T.MeshStandardMaterial({ color: '#2B1F1C', roughness: 0.8 });
    this.mata = [-1, 1].map((k) => {
      const x = m.x + k * 0.235 * s, y = m.y + 0.13 * s, p = this.permukaan(x, y, m.z), g = new T.Group(); g.position.set(x, y, p.z - 0.02 * s); g.rotation.y = kl(Math.atan2(p.n.x, p.n.z), -0.5, 0.5) * 0.7; f.add(g);
      const b = new T.Mesh(new T.SphereGeometry(0.205 * s, 36 * this.rn, 28 * this.rn), put); b.scale.set(1, 1.14, 0.55); g.add(b);
      const pu = new T.Group(); g.add(pu); const pm = new T.Mesh(new T.SphereGeometry(0.112 * s, 28, 20), hit); pm.scale.set(1, 1.1, 0.4); pu.add(pm);
      const k1 = new T.Mesh(new T.SphereGeometry(0.036 * s, 12, 10), kil); k1.position.set(0.036 * s, 0.05 * s, 0.044 * s); pu.add(k1); const k2 = new T.Mesh(new T.SphereGeometry(0.017 * s, 10, 8), kil); k2.position.set(-0.035 * s, -0.045 * s, 0.044 * s); pu.add(k2);
      const kg = new T.SphereGeometry(0.218 * s, 36 * this.rn, 20 * this.rn, 0, Math.PI * 2, 0, Math.PI / 2), ka = new T.Mesh(kg, kel), kb = new T.Mesh(kg, kel); const ga = new T.Group(), gb = new T.Group(); ga.scale.set(1, 1.14, 0.58); gb.scale.set(1, 1.14, 0.58); ga.add(ka); gb.add(kb); g.add(ga, gb);
      const pa = this.permukaan(x, y + 0.34 * s, m.z), av = new T.Mesh(new T.CapsuleGeometry(0.032 * s, 0.21 * s, 6, 14), al); av.rotation.z = Math.PI / 2; const ag = new T.Group(); ag.add(av); ag.position.set(x, y + 0.33 * s, Math.max(pa.z, p.z - 0.04) + 0.05 * s); f.add(ag);
      return { g, b, pu, ka, kb, ag, k, y0: ag.position.y, s };
    });
    [...f.children].forEach((q) => q.traverse((w) => { w.castShadow = false; }));
    const my = m.y - 0.25 * s, n = 24; this.mul = { n, w: 0.2 * s, s, my, mx: m.x, z: [] };
    for (let i = 0; i <= n; i++) this.mul.z.push([0, 1, 2].map((j) => this.permukaan(m.x + ((i / n) * 2 - 1) * 0.26 * s, my + (0.1 - j * 0.15) * s, m.z).z));
    const buat = (mat, o) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array((n + 1) * 6), 3)); const id = []; for (let i = 0; i < n; i++) { const a = i * 2; id.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(id); const q = new T.Mesh(g, mat); q.frustumCulled = false; q.renderOrder = o; f.add(q); return q; };
    const mb = (c) => new T.MeshBasicMaterial({ color: c, side: T.DoubleSide });
    this.dalam = buat(mb('#5A1420'), 1); this.lidah = buat(mb('#F2707F'), 2); this.gigi = buat(mb('#FFFFFF'), 3); this.garis = new T.Mesh(new T.BufferGeometry(), new T.MeshStandardMaterial({ color: '#33161A', roughness: 0.7 })); this.garis.frustumCulled = false; f.add(this.garis);
    this.pipi = [-1, 1].map((k) => { const x = m.x + k * 0.47 * s, y = m.y - 0.12 * s, p = this.permukaan(x, y, m.z), q = new T.Mesh(new T.CircleGeometry(0.095 * s, 28), new T.MeshBasicMaterial({ color: '#FF6F7D', transparent: true, opacity: 0.0, depthWrite: false })); q.position.set(x, y, p.z + 0.012); q.lookAt(q.position.clone().add(p.n)); q.scale.y = 0.72; f.add(q); q.userData.ada = p.n.z > 0.35; return q; });
    this.air = new T.Mesh(new T.SphereGeometry(0.055 * s, 18, 14), new T.MeshPhysicalMaterial({ color: '#8AD4FF', roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.9 })); this.air.scale.set(0.8, 1.2, 0.6); f.add(this.air);
  }
  /** e = emosi (sudah dicampur), buka = 0..1 bukaan mulut dari suara */
  gambarMuka(e, buka, t, lirik) {
    const kd = ((t * 1.0 + this.fase * 1.7) % 3.4), ked = kd < 0.16 ? Math.sin(kd / 0.16 * Math.PI) : 0;
    this.mata.forEach((m) => {
      m.b.scale.set(e.bola, 1.14 * e.bola, 0.55); const lx = kl(lirik[0], -1, 1), ly = kl(lirik[1], -1, 1); m.pu.position.set((lx * 0.075 - m.k * 0.018) * m.s, ly * 0.07 * m.s, (0.1 - Math.abs(lx) * 0.012) * m.s * e.bola); m.pu.rotation.y = lx * 0.35; const ps = (e.pupil || 1); m.pu.scale.set(ps, ps, 1);
      const tu = kl(cm(e.kelopak + (e.beda || 0) * m.k, 1.02, ked), -0.1, 1.02); m.ka.visible = tu > 0.02; m.ka.rotation.x = cm(-1.35, 0.62, tu) ; m.ka.scale.setScalar(e.bola); m.kb.visible = ked > 0.3 || e.senyum > 0.9; m.kb.rotation.x = Math.PI + cm(1.3, 0.75, Math.max(ked, e.senyum > 0.9 ? 0.35 : 0)); m.kb.scale.setScalar(e.bola);
      m.ag.position.y = Math.min(m.y0 + 0.02 * m.s, this.r.tinggi - 0.06 * m.s) + (e.alis + (e.beda || 0) * m.k * 0.9) * m.s + (e.bola - 1) * 0.2 * m.s + buka * 0.012; m.ag.rotation.z = -m.k * e.miring;
    });
    const M = this.mul, n = M.n, bk = kl(Math.max(buka, e.buka || 0)), w = M.w * (1 + e.senyum * 0.22 - bk * 0.2) , sy = e.senyum * 0.085 * M.s, tg = bk * 0.21 * M.s;
    const zp = (u, y) => { const i = kl((u * w / (0.26 * M.s) + 1) / 2) * n, a = Math.floor(i), b = Math.min(n, a + 1), v = kl((M.my + 0.1 * M.s - y) / (0.15 * M.s), 0, 1.999), j = Math.floor(v), q = (k) => cm(M.z[k][j], M.z[k][j + 1], v - j); return cm(q(a), q(b), i - a) + 0.014; };
    const at = (u) => M.my + (u * u - 0.45) * sy + (1 - u * u) * tg * 0.18, bw = (u) => M.my + (u * u - 0.45) * sy - Math.pow(1 - u * u, 0.62) * tg;
    const isi = (q, f1, f2, dz, ku = 1) => { const p = q.geometry.attributes.position; for (let i = 0; i <= n; i++) { const u = ((i / n) * 2 - 1) * ku; const y1 = f1(u), y2 = f2(u); p.setXYZ(i * 2, M.mx + u * w, y1, zp(u, y1) + dz); p.setXYZ(i * 2 + 1, M.mx + u * w, y2, zp(u, y2) + dz); } p.needsUpdate = true; };
    const bukaan = tg > 0.012; this.dalam.visible = bukaan; this.lidah.visible = tg > 0.06 * M.s; this.gigi.visible = tg > 0.05 * M.s;
    if (bukaan) { isi(this.dalam, at, bw, 0); isi(this.lidah, (u) => Math.max(bw(u), Math.min(at(u), bw(u) + (1 - (u / 0.7) ** 2) * tg * 0.42)), bw, 0.004, 0.7); isi(this.gigi, at, (u) => Math.max(bw(u), at(u) - 0.045 * M.s * Math.pow(1 - u * u, 0.4)), 0.006, 0.86); }
    const c = []; if (bukaan) { for (let i = 0; i <= 14; i++) { const u = i / 7 - 1; c.push(new T.Vector3(M.mx + u * w, at(u), zp(u, at(u)))); } for (let i = 13; i > 0; i--) { const u = i / 7 - 1; c.push(new T.Vector3(M.mx + u * w, bw(u), zp(u, bw(u)))); } } else for (let i = 0; i <= 14; i++) { const u = i / 7 - 1; c.push(new T.Vector3(M.mx + u * w, at(u), zp(u, at(u)))); }
    this.garis.geometry.dispose(); this.garis.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(c, bukaan), Math.round(44 * this.rn), (bukaan ? 0.014 : 0.024) * M.s, 8, bukaan);
    this.pipi.forEach((p) => { p.material.opacity = p.userData.ada ? 0.16 + 0.34 * (e.pipi || 0) : 0; });
    const a = this.air; a.visible = (e.air || 0) > 0.5; if (a.visible) { const u = (t * 0.55 + this.fase) % 1, m = this.mata[1]; a.position.set(m.g.position.x + 0.1 * M.s, m.g.position.y - (0.16 + u * 0.42) * M.s, 0); a.position.z = this.permukaanCepat(a.position.x, a.position.y) + 0.03; a.scale.setScalar(u < 0.15 ? u / 0.15 : 1 - Math.max(0, u - 0.8) * 4); }
  }
  permukaanCepat(x, y) { const k = Math.round(x * 20) + '|' + Math.round(y * 20); this.pc = this.pc || {}; if (this.pc[k] == null) { const s = this.badan.matrixWorld.clone(); this.pc[k] = this.zMuka(x, y); } return this.pc[k]; }
  zMuka(x, y) { const M = this.mul, i = kl(((x - M.mx) / (0.26 * M.s) + 1) / 2) * M.n; return M.z[Math.round(i)][0]; }
  buatTangan(l) {
    this.tangan = [1, -1].map((k) => {
      const lg = new T.Mesh(new T.BufferGeometry(), this.kulit); lg.castShadow = true; lg.frustumCulled = false; this.badan.add(lg); const h = new T.Group(); this.badan.add(h);
      const b = (r, x, y, z, sx, sy, sz) => { const q = new T.Mesh(new T.SphereGeometry(r, 22 * this.rn, 16 * this.rn), this.sarung); q.position.set(x, y, z); q.scale.set(sx, sy, sz); q.castShadow = true; h.add(q); return q; };
      b(0.135, 0, 0.05, 0, 1, 1, 0.72); const jr = []; for (const [i, x] of [[0, -0.085], [1, 0], [2, 0.085]]) { const j = new T.Mesh(new T.CapsuleGeometry(0.046, 0.1, 6, 12), this.sarung); j.position.set(x, 0.2 + (i === 1 ? 0.02 : 0), 0); j.rotation.z = -x * 2.6; j.castShadow = true; h.add(j); jr.push(j); }
      const j = new T.Mesh(new T.CapsuleGeometry(0.046, 0.08, 6, 12), this.sarung); j.position.set(-k * 0.14, 0.08, 0.02); j.rotation.z = k * 0.95; h.add(j); const mc = new T.Mesh(new T.TorusGeometry(0.075, 0.03, 10, 22), this.sarung); mc.rotation.x = Math.PI / 2; mc.position.y = -0.07; h.add(mc);
      return { lg, h, jr, k, bahu: new T.Vector3(k * l.x + (l.geser || 0), l.y, l.z || 0) };
    });
  }
  /** a,b = target tangan [keluar,atas,depan]; tj = jari menunjuk 0..1 */
  gambarTangan(pos, t, gerak, tj, cr = 0) {
    this.tangan.forEach((q, i) => {
      const p = pos[i], b = q.bahu, ay = Math.sin(t * 2.1 + i + this.fase) * 0.025, hx = b.x + q.k * p[0] + (gerak[i] ? gerak[i][0] : 0) * q.k, hy = b.y + p[1] + ay + (gerak[i] ? gerak[i][1] : 0), hz = b.z + p[2];
      const H = new T.Vector3(hx, hy, hz), tengah = b.clone().lerp(H, 0.5), jr = b.distanceTo(H), len = Math.sqrt(Math.max(0.01, 0.92 * 0.92 - jr * jr)) * 0.42; tengah.x += q.k * len * 0.9; tengah.y -= len * 0.55; tengah.z += len * 0.1;
      const c = new T.QuadraticBezierCurve3(b, tengah, H); q.lg.geometry.dispose(); q.lg.geometry = new T.TubeGeometry(c, 18 * this.rn, 0.062, 12 * this.rn); const a = c.getTangent(1); q.h.position.copy(H); q.h.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), a); const st = tj && i === cr ? tj : 0; q.jr[0].scale.y = q.k > 0 ? 1 + st * 0.7 : 1 - st * 0.6; q.jr[2].scale.y = 1 - st * 0.65; q.jr[1].scale.y = 1 - st * (q.k > 0 ? 0.6 : -0.7);
    });
  }
  /** titik tangan bernama (dagu, pipi, dahi) dihitung dari letak muka supaya tidak menutupi mata atau mulut */
  titik(p, i) {
    if (typeof p[0] !== 'string') return p; const m = this.ms || { x: 0, y: 1, z: 0.5, s: 1 }, b = this.tangan[i].bahu, k = this.tangan[i].k, s = m.s, c = { dagu: [m.x + k * 0.24 * s, m.y - 0.56 * s], pipi: [m.x + k * 0.42 * s, m.y - 0.42 * s], dahi: [m.x + k * 0.5 * s, m.y + 0.42 * s] }[p[0]];
    return [(c[0] - b.x) * k, c[1] - b.y, m.z + 0.2 - b.z];
  }
  buatKaki(k, def) {
    const sp = new T.MeshPhysicalMaterial({ color: def.warnaSepatu || new T.Color(def.warna).lerp(new T.Color('#241C2B'), 0.72), roughness: 0.45, clearcoat: 0.5 }), sol = new T.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.7 }); this.jk = Math.max(0.17, k.x); const bawah = (x) => { this.ray.set(new T.Vector3(x, this.tinggiKaki - 3, 0), new T.Vector3(0, 1, 0)); const h = this.ray.intersectObject(this.isi, true); return h.length ? h[0].point.y : null; }; this.g.updateMatrixWorld(true); let jb = this.jk, yb = [bawah(jb), bawah(-jb)]; for (let i = 0; i < 12 && yb.some((v) => v == null || v > this.tinggiKaki + 0.4); i++) { jb *= 0.86; yb = [bawah(jb), bawah(-jb)]; } this.jb = jb; this.yb = yb.map((v) => Math.min(this.tinggiKaki + 0.9, v == null ? this.tinggiKaki + 0.3 : v) + 0.1);
    this.kaki = [1, -1].map((s) => { const lg = new T.Mesh(new T.BufferGeometry(), this.kulit); lg.castShadow = true; lg.frustumCulled = false; this.g.add(lg); const g = new T.Group(); this.g.add(g); const q = new T.Mesh(new T.SphereGeometry(0.17, 26, 18), sp); q.scale.set(0.95, 0.72, 1.45); q.position.set(0, 0.11, 0.08); q.castShadow = true; g.add(q); const o = new T.Mesh(new T.CylinderGeometry(0.165, 0.17, 0.05, 28), sol); o.scale.set(0.98, 1, 1.45); o.position.set(0, 0.025, 0.08); g.add(o); return { lg, g, s }; });
  }
  gambarKaki(t, jalan, badanY, goyangX) {
    this.kaki.forEach((q, i) => { const f = t * 9 + (i ? Math.PI : 0), dz = jalan ? Math.sin(f) * 0.3 * jalan : 0, dy = jalan ? Math.max(0, Math.cos(f)) * 0.2 * jalan : 0; q.g.position.set(q.s * this.jk * 1.02, dy + Math.max(0, badanY), dz); q.g.rotation.set(jalan ? -Math.cos(f) * 0.3 * jalan : 0, q.s * 0.2, 0); const a = new T.Vector3(q.s * this.jb * 0.96 + goyangX, this.yb[i] + badanY, 0), b = new T.Vector3(q.s * this.jk * 1.02, dy + 0.14 + Math.max(0, badanY), dz); const c = new T.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).add(new T.Vector3(q.s * 0.03, 0, 0.05)), b); q.lg.geometry.dispose(); q.lg.geometry = new T.TubeGeometry(c, 8, 0.066, 12); });
  }
  /** Satu panggilan per bingkai. st: {emosi, emosiLama, u(peralihan), pose, poseLama, buka, lirik, jalan, lompat, gerak, tunjuk} */
  gambar(t, st) {
    const u = ha(st.u ?? 1), A = EMOSI[st.emosiLama] || EMOSI[st.emosi] || EMOSI.netral, B = EMOSI[st.emosi] || EMOSI.netral, e = {}; for (const k of ['senyum', 'alis', 'miring', 'kelopak', 'bola', 'pipi', 'air', 'beda', 'buka', 'getar']) e[k] = cm(A[k] || 0, B[k] || 0, u); e.pupil = cm(A.pupil || 1, B.pupil || 1, u);
    const buka = st.buka || 0, nafas = Math.sin(t * 2.3 + this.fase) * 0.012, lompat = st.lompat || 0, pencet = 1 + nafas + buka * 0.022 + (st.pencet || 0); this.isi.parent.scale.set(1 / Math.sqrt(pencet), pencet, 1 / Math.sqrt(pencet));
    this.badan.position.y = this.tinggiKaki + lompat + (st.jalan ? Math.abs(Math.sin(t * 9)) * 0.07 : 0); this.badan.rotation.z = (st.miring || 0) + Math.sin(t * 1.5 + this.fase) * 0.018 + (st.jalan ? Math.sin(t * 9) * 0.05 : 0) + (e.getar ? Math.sin(t * 46) * 0.012 * e.getar : 0); this.badan.rotation.x = st.angguk || 0; this.badan.rotation.y = st.putarBadan || 0;
    if (this.r.putar) this.r.putar.rotation.z = -t * 9;
    if (this.muka) this.gambarMuka(e, buka, t, st.lirik || [0, 0]);
    if (this.tangan) { const pa = POSE[st.poseLama] || POSE[st.pose] || POSE.diam, pb = POSE[st.pose] || POSE.diam, up = kl((st.u ?? 1) * 1.15), ub = 1 - Math.pow(1 - up, 3) + Math.sin(up * Math.PI) * 0.1; const cr = st.cermin ? 1 : 0; const ps = [0, 1].map((i) => { const A2 = this.titik(pa[i ^ cr], i), B2 = this.titik(pb[i ^ cr], i); return [0, 1, 2].map((j) => cm(A2[j], B2[j], ub) * (j === 0 && st.rapat ? (st.rapat < 1 && st.pose === 'tunjuk' ? 0.3 : st.rapat) : 1) - (j === 1 && st.rapat && st.rapat < 1 && st.pose === 'tunjuk' && (i ^ cr) === 0 ? 0.42 * ub : 0)); }); const g = []; if (st.pose === 'lambai') g[0] = [Math.sin(t * 11) * 0.16, 0]; if (st.pose === 'jelaskan') { g[0] = [Math.sin(t * 4.1) * 0.08, Math.sin(t * 5.3) * 0.09]; g[1] = [Math.sin(t * 3.7 + 1) * 0.06, Math.sin(t * 4.7 + 2) * 0.07]; } if (st.pose === 'sorak') { g[0] = [0, Math.sin(t * 12) * 0.08]; g[1] = [0, Math.sin(t * 12 + 0.6) * 0.08]; } if (st.pose === 'tolak') { g[0] = [Math.sin(t * 13) * 0.07, 0]; g[1] = [-Math.sin(t * 13) * 0.07, 0]; } if (st.pose === 'usap') g[0] = [Math.sin(t * 8) * 0.12, 0]; if (cr) g.reverse(); if (cr && g.length === 1) g[1] = g[0], g[0] = undefined; this.gambarTangan(ps, t, g, st.pose === 'tunjuk' ? up : 0, cr); }
    if (this.kaki) this.gambarKaki(t, st.jalan || 0, lompat, 0);
  }
}
