/**
 * Studio v8 — mesin3d/film/padat.js (modul browser)
 * Bentuk padat semua benda di sebuah tempat, dibaca LANGSUNG dari geometri adegannya. Tempat, kendaraan, atau barang baru ikut terbaca sendiri; tidak ada daftar tangan.
 * Tiap mesh jadi "jarak bertanda": positif di luar, negatif di dalam (meter). Dinding, lantai, dan plafon berupa bidang tipis satu sisi; di belakangnya dianggap padat setebal TEBAL.
 * Yang sengaja dilewati: bayangan, cahaya, uap, langit, hujan, dan tempelan kecil (poster, tulisan) karena tidak bisa ditabrak.
 */
import * as T from 'three';

const TEBAL = 0.35, V3 = T.Vector3, _v = new V3(), _w = new V3(), _g = new V3();
const mx = Math.max, mn = Math.min, hy = Math.hypot;

/** jarak bertanda ke poligon 2D tertutup [[x, y], ...] */
function poli(P) {
  const n = P.length; return (x, y) => { let d = Infinity, dalam = false; for (let i = 0, j = n - 1; i < n; j = i++) { const ax = P[j][0], ay = P[j][1], ex = P[i][0] - ax, ey = P[i][1] - ay, wx = x - ax, wy = y - ay, l = ex * ex + ey * ey, u = l ? mx(0, mn(1, (wx * ex + wy * ey) / l)) : 0, dx = wx - ex * u, dy = wy - ey * u; d = mn(d, dx * dx + dy * dy); if (ay > y !== P[i][1] > y && x < (ex * (y - ay)) / ey + ax) dalam = !dalam; } return dalam ? -Math.sqrt(d) : Math.sqrt(d); };
}
/** badan putar (tabung, mangkuk, kerucut): poligon [jari, tinggi]; mangkuk dan ember tetap berongga */
const putar = (P, luar = 0) => { const f = poli(P); return (p) => f(hy(p.x, p.z), p.y) - luar; };

/** jarak bertanda ke jaring segitiga apa pun (cadangan untuk bentuk yang tidak dikenal). Dalam/luar = bilangan lilitan, jadi jaring yang tidak rapat pun masuk akal */
function jaring(geo) {
  const a = geo.attributes.position, ix = geo.index, n = (ix ? ix.count : a.count) / 3, Q = []; for (let i = 0; i < n; i++) { const [A, B, C] = [0, 1, 2].map((k) => new V3().fromBufferAttribute(a, ix ? ix.getX(i * 3 + k) : i * 3 + k)), c = A.clone().add(B).add(C).divideScalar(3); Q.push({ A, B, C, c, r: Math.sqrt(mx(c.distanceToSquared(A), c.distanceToSquared(B), c.distanceToSquared(C))) }); }
  /* segitiga dikelompokkan per 16 yang berdekatan: kelompok yang jauh dilewati sekaligus */ if (!geo.boundingBox) geo.computeBoundingBox(); const uk = geo.boundingBox.getSize(new V3()), su = ['x', 'y', 'z'].sort((x, y) => uk[y] - uk[x]), ptk = mx(0.05, uk[su[0]] / 14), tebal = mn(uk.x, uk.y, uk.z) / 2 + 1e-4; Q.sort((x, y) => Math.floor(x.c[su[0]] / ptk) - Math.floor(y.c[su[0]] / ptk) || x.c[su[1]] - y.c[su[1]]); const G = []; for (let i = 0; i < Q.length; i += 16) { const q = Q.slice(i, i + 16), c = q.reduce((v, x) => v.add(x.c), new V3()).divideScalar(q.length); G.push({ q, c, r: mx(...q.map((x) => c.distanceTo(x.c) + x.r)), d: 0 }); }
  const tg = new T.Triangle(), o = new V3(), A = new V3(), B = new V3(), C = new V3(), kotak = new Map(), K = 0.04, pc = new V3();
  const lilit = (p) => { let w = 0; for (const q of Q) { A.subVectors(q.A, p); B.subVectors(q.B, p); C.subVectors(q.C, p); const la = A.length(), lb = B.length(), lc = C.length(); w += Math.atan2(A.x * (B.y * C.z - B.z * C.y) + A.y * (B.z * C.x - B.x * C.z) + A.z * (B.x * C.y - B.y * C.x), la * lb * lc + A.dot(B) * lc + B.dot(C) * la + C.dot(A) * lb); } return Math.abs(w) > Math.PI; };
  const pas = (p) => { let d = Infinity, dk = null, m = Infinity; for (const g of G) { g.d = p.distanceTo(g.c) - g.r; if (g.d < m) { m = g.d; dk = g; } } const satu = (g) => { for (const q of g.q) if (p.distanceTo(q.c) - q.r < d) { tg.a = q.A; tg.b = q.B; tg.c = q.C; tg.closestPointToPoint(p, o); d = mn(d, o.distanceTo(p)); } }; if (dk) satu(dk); for (const g of G) if (g !== dk && g.d < d) satu(g); /* titik di dalam benda tidak mungkin lebih jauh dari permukaan daripada separuh tebalnya */ return d < tebal && lilit(p) ? -d : d; };
  /* nilai di tengah petak 4 cm diingat: jarak tidak mungkin berubah lebih cepat daripada titiknya bergeser, jadi titik yang pasti jauh tidak perlu dihitung teliti */
  return (p, batas = Infinity) => { if (batas < Infinity) { const x = Math.round(p.x / K), y = Math.round(p.y / K), z = Math.round(p.z / K), k = x * 4194304 + y * 2048 + z; let v = kotak.get(k); pc.set(x * K, y * K, z * K); if (v === undefined) kotak.set(k, (v = pas(pc))); v -= pc.distanceTo(p); if (v > batas) return v; } return pas(p); };
}
/** bentuk tepat menurut jenis geometri; null = tidak dikenal */
function tepat(geo) {
  const q = geo.parameters || {}, b = geo.boundingBox, h = b.getSize(new V3()).multiplyScalar(0.5), c = b.getCenter(new V3());
  switch (geo.type) {
    case 'BoxGeometry': { /* kotak bersudut bulat: jari sudut dibaca dari titik di muka datarnya */ const a = geo.attributes.position; let m = 0; for (let i = 0; i < a.count; i++) if (Math.abs(a.getX(i) - c.x) > h.x - 1e-5) m = mx(m, Math.abs(a.getY(i) - c.y)); const r = mx(0, mn(h.y - m, h.x, h.y, h.z)), x = h.x - r, y = h.y - r, z = h.z - r; return (p) => { const u = Math.abs(p.x - c.x) - x, v = Math.abs(p.y - c.y) - y, w = Math.abs(p.z - c.z) - z; return hy(mx(u, 0), mx(v, 0), mx(w, 0)) + mn(mx(u, v, w), 0) - r; }; }
    case 'SphereGeometry': if (q.phiLength < 6.28 || q.thetaLength < 3.14) return null; return (p) => p.length() - q.radius;
    case 'CapsuleGeometry': { const l = q.length / 2; return (p) => hy(p.x, p.y - mx(-l, mn(l, p.y)), p.z) - q.radius; }
    case 'LatheGeometry': return q.phiLength < 6.28 || q.points.length < 3 ? null : putar(q.points.map((p) => [p.x, p.y]));
    case 'CylinderGeometry': case 'ConeGeometry': { if (q.openEnded || q.thetaLength < 6.28) return null; const t = q.height / 2; return putar([[0, -t], [q.radiusBottom ?? q.radius, -t], [q.radiusTop ?? 0, t], [0, t]]); }
    case 'TorusGeometry': if (q.arc < 6.28) return null; return (p) => hy(hy(p.x, p.y) - q.radius, p.z) - q.tube;
    case 'TubeGeometry': { if (!q.path || q.closed) return null; const P = q.path.getPoints(mx(8, q.tubularSegments)), s = P.slice(1).map((v, i) => [P[i], v.clone().sub(P[i]), v.distanceToSquared(P[i]) || 1e-9]); return (p) => { let d = Infinity; for (const [a, e, l] of s) { const x = p.x - a.x, y = p.y - a.y, z = p.z - a.z, u = mx(0, mn(1, (x * e.x + y * e.y + z * e.z) / l)); d = mn(d, hy(x - e.x * u, y - e.y * u, z - e.z * u)); } return d - q.radius; }; }
    case 'ExtrudeGeometry': { const s = Array.isArray(q.shapes) ? q.shapes[0] : q.shapes, o = q.options || {}; if (!s || (s.holes || []).length || o.extrudePath || (Array.isArray(q.shapes) && q.shapes.length > 1)) return null; const f = poli(s.getPoints(o.curveSegments || 12).map((p) => [p.x, p.y])), bl = o.bevelEnabled === false ? 0 : o.bevelSize ?? 0.1, bt = o.bevelEnabled === false ? 0 : o.bevelThickness ?? 0.2, z0 = -bt, z1 = (o.depth ?? 1) + bt; return (p) => { const u = f(p.x, p.y) - bl, v = mx(z0 - p.z, p.z - z1); return mn(mx(u, v), 0) + hy(mx(u, 0), mx(v, 0)); }; }
    default: return null;
  }
}
/** jarak bertanda satu geometri (disimpan di geometrinya). Rumus tepat dicocokkan dulu dengan titik-titik aslinya; kalau meleset (geometri diubah sesudah dibuat) dipakai jaring segitiga */
export function bentuk(geo) {
  if (geo._padat) return geo._padat; geo.computeBoundingBox(); const a = geo.attributes.position; let f = tepat(geo), cara = geo.type;
  if (f) { const s = geo.boundingBox.getSize(new V3()), batas = mx(0.004, mn(s.x, s.y, s.z) * 0.05), l = mx(1, Math.floor(a.count / 60)); for (let i = 0; i < a.count; i += l) if (Math.abs(f(_v.fromBufferAttribute(a, i))) > batas) { f = null; break; } }
  if (!f) { f = jaring(geo); cara = 'jaring'; } return (geo._padat = { f, cara });
}

const bidang = (geo) => ['PlaneGeometry', 'CircleGeometry', 'ShapeGeometry', 'RingGeometry'].includes(geo.type);
/** bahan yang tidak bisa ditabrak: bayangan, cahaya senter, uap, tepung, awan tempel, langit */
const hantu = (m) => !m || m.side === T.BackSide || (m.transparent && !m.depthWrite && !m.isMeshPhongMaterial);
const tampak = (o, akar) => { for (let q = o; q; q = q.parent) { if (!q.visible) return false; if (q === akar) return true; } return true; };

const HUE = [[0, 'merah'], [18, 'oranye'], [40, 'kuning'], [70, 'hijau'], [165, 'biru muda'], [195, 'biru'], [255, 'ungu'], [290, 'merah muda'], [340, 'merah'], [361, 'merah']];
const warna = (m) => { if (!m || !m.color) return ''; if (m.map) return 'bercorak'; const h = m.color.getHSL({}, T.SRGBColorSpace); if (h.s < 0.14 || h.l > 0.92 || h.l < 0.1) return h.l > 0.72 ? 'putih' : h.l < 0.28 ? 'hitam' : 'abu-abu'; const d = h.h * 360; if (d >= 12 && d < 48 && h.l < 0.62 && h.s < 0.62) return 'cokelat'; return HUE.reduce((a, [b, n]) => (d >= b ? n : a), ''); };

/** satu benda padat di ruang dunia */
export class Padat {
  constructor(m, akar) {
    this.m = m; this.akar = akar; const g = m.geometry, b = bentuk(g), bb = g.boundingBox, mt = Array.isArray(m.material) ? m.material[0] : m.material; this.f = b.f; this.cara = b.cara; this.lokal = bb.clone(); this.datar = bidang(g); this.duaSisi = mt.side === T.DoubleSide;
    if (this.datar) { /* bidang satu sisi: padat di belakangnya; dua sisi: selembar tipis */ if (this.duaSisi) { this.lokal.min.z -= 0.002; this.lokal.max.z += 0.002; } else this.lokal.min.z -= TEBAL; const c = this.lokal.getCenter(new V3()), h = this.lokal.getSize(new V3()).multiplyScalar(0.5); this.f = (p) => { const u = Math.abs(p.x - c.x) - h.x, v = Math.abs(p.y - c.y) - h.y, w = Math.abs(p.z - c.z) - h.z; return hy(mx(u, 0), mx(v, 0), mx(w, 0)) + mn(mx(u, v, w), 0); }; }
    const s = this.lokal.getSize(new V3()); this.lembut = this.duaSisi && mn(s.x, s.y, s.z) < 0.05; /* kain: gorden, taplak, jemuran */ this.mat = new T.Matrix4().makeScale(0, 0, 0); this.inv = new T.Matrix4(); this.nm = new T.Matrix3(); this.kotak = new T.Box3(); this.perbarui(); this.warna = warna(mt);
  }
  perbarui() { const w = this.m.matrixWorld; if (this.mat.equals(w)) return false; this.mat.copy(w); this.inv.copy(w).invert(); this.nm.getNormalMatrix(w); this.kotak.copy(this.lokal).applyMatrix4(w); const e = w.elements, sx = hy(e[0], e[1], e[2]), sy = hy(e[4], e[5], e[6]), sz = hy(e[8], e[9], e[10]); this.sk = mn(sx, sy, sz); this.rata = mx(sx, sy, sz) / (this.sk || 1e-9) < 1.02; this.kecil = this.lokal.getSize(_w).multiply(_g.set(sx, sy, sz)); this.kecil = mn(this.kecil.x, this.kecil.y, this.kecil.z); return true; }
  /** salinan yang tetap di letaknya sekarang, walau bendanya nanti bergerak (pintu kulkas, motor) */
  beku() { const q = Object.create(this); q.mat = this.mat.clone(); q.inv = this.inv.clone(); q.nm = this.nm.clone(); q.kotak = this.kotak.clone(); return q; }
  /** jarak bertanda sebuah titik dunia (meter) */
  jarak(p, batas = Infinity) { /* batas: kalau pasti lebih jauh dari ini, boleh dijawab kira-kira (lebih cepat) */
    const q = _w.copy(p).applyMatrix4(this.inv); if (this.rata) return this.f(q, batas / this.sk) * this.sk;
    /* skala tidak seragam (bola gepeng): dibagi laju perubahannya di ruang dunia */ const d = this.f(q), e = 1e-3, x = q.x, y = q.y, z = q.z; _g.set(this.f(q.set(x + e, y, z)) - this.f(q.set(x - e, y, z)), this.f(q.set(x, y + e, z)) - this.f(q.set(x, y - e, z)), this.f(q.set(x, y, z + e)) - this.f(q.set(x, y, z - e))).divideScalar(2 * e); const l = _g.applyMatrix3(this.nm).length(); return l < 1e-6 ? d * this.sk : mx(d / l, -this.kecil / 2);
  }
  /** arah keluar terdekat (satuan) dari sebuah titik */
  arah(p, o = new V3()) { const e = 0.002, q = _v.copy(p), f = (x, y, z) => this.jarak(q.set(p.x + x, p.y + y, p.z + z)); o.set(f(e, 0, 0) - f(-e, 0, 0), f(0, e, 0) - f(0, -e, 0), f(0, 0, e) - f(0, 0, -e)); return o.lengthSq() < 1e-12 ? o.set(0, 1, 0) : o.normalize(); }
  get ada() { return tampak(this.m, this.akar); }
}

/** semua benda padat di bawah `akar`, kecuali cabang di `lewati` (Set berisi Object3D: orang, hewan) */
export function kumpulkan(akar, lewati = new Set(), semua = false) {
  const r = []; const jalan = (o) => { if (lewati.has(o)) return; if (o.isMesh && !o.isInstancedMesh && o.geometry && o.geometry.attributes.position && o.geometry.attributes.position.count > 2) { const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!hantu(m)) { const p = new Padat(o, akar), s = p.kotak.getSize(_v), besar = [s.x, s.y, s.z].sort((a, b) => b - a); if (semua || !(p.datar && besar[0] * besar[1] < 0.3) /* poster, tulisan */) if (besar[0] < 24 || p.datar || besar[2] < 2) r.push(p); } } for (const a of o.children) jalan(a); };
  jalan(akar); /* bidang yang cuma pelapis papan di belakangnya (dinding dalam kulkas, punggung lemari) diwakili papannya */ const t = new V3(), isi = r.filter((p) => !p.datar);
  return r.filter((p) => { if (!p.datar || p.duaSisi) return true; const b = p.lokal, k = [[0.5, 0.5], [0.2, 0.2], [0.8, 0.2], [0.2, 0.8], [0.8, 0.8]].filter(([u, v]) => { t.set(b.min.x + (b.max.x - b.min.x) * u, b.min.y + (b.max.y - b.min.y) * v, b.max.z - 0.03 / (p.sk || 1)).applyMatrix4(p.mat); return isi.some((q) => q.kotak.containsPoint(t) && q.jarak(t) < 0); }).length; return k < 3; });
}

/** penanda nama: diambil dari nama yang dipakai tempat itu sendiri (H.sofa, H.benda.tv, ...), userData.nama, atau digambarkan dengan warna, ukuran, dan letaknya */
export function penamaan(H, akar) {
  const peta = new Map(), beri = (o, n) => { if (o && o.isObject3D && !peta.has(o)) peta.set(o, n); else if (o && o.g && o.g.isObject3D && !peta.has(o.g)) peta.set(o.g, n); }; for (const [k, v] of Object.entries(H.benda || {})) beri(v.obj, k); for (const [k, v] of Object.entries(H)) { if (['depanG', 'benda', 'cahaya', 'titik'].includes(k)) continue; if (Array.isArray(v)) v.forEach((q) => beri(q, k)); else if (v && typeof v === 'object') beri(v, k); }
  const c = new V3(), s = new V3(); return (p) => {
    for (let q = p.m; q && q !== akar; q = q.parent) { const n = (q.userData && q.userData.nama) || peta.get(q); if (n) return n.replace(/_/g, ' '); } p.kotak.getCenter(c); p.kotak.getSize(s); const cmt = (v) => Math.round(v * 100);
    if (p.datar) { const n = _g.set(0, 0, 1).applyMatrix3(p.nm).normalize(); return n.y > 0.7 ? 'lantai' : n.y < -0.7 ? 'plafon' : p.lembut ? 'kain tipis' : 'dinding ' + (Math.abs(n.x) > Math.abs(n.z) ? (n.x > 0 ? 'kiri' : 'kanan') : n.z > 0 ? 'belakang' : 'depan'); }
    if (s.x * s.z > 2.5 && s.y < 0.3 && p.kotak.max.y < 0.12) return 'lantai'; if (s.x * s.z > 2.5 && p.kotak.min.y > 2) return 'atap'; if (s.y > 1.4 && mx(s.x, s.z) > 2.5) return 'tembok';
    let dk = ''; let jr = 0.55; for (const [n, t] of Object.entries(H.titik || {})) { const d = p.kotak.distanceToPoint(_g.set(...t)); if (d < jr) { jr = d; dk = n; } } return `${p.cara === 'SphereGeometry' ? 'bulatan' : p.cara === 'CapsuleGeometry' || p.cara === 'TubeGeometry' ? 'batang' : p.cara === 'LatheGeometry' ? 'tabung/pot' : 'benda'} ${p.warna} ${cmt(s.x)}x${cmt(s.y)}x${cmt(s.z)} cm di [${c.x.toFixed(2)}, ${c.z.toFixed(2)}] tinggi ${cmt(p.kotak.min.y)}-${cmt(p.kotak.max.y)} cm${dk ? ' dekat ' + dk.replace(/_/g, ' ') : ''}`;
  };
}

/** wakil bulatan sebuah mesh (hewan, barang lepas, barang yang dipegang): [{ c: titik dunia, r }] mengikuti sisi terpanjangnya */
export function bulatan(m, maks = 7) {
  const g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); if (!g._bulat) { const b = g.boundingBox, s = b.getSize(new V3()), c = b.getCenter(new V3()), u = ['x', 'y', 'z'].sort((a, d) => s[d] - s[a]), r = s[u[2]] / 2, o = []; const na = mx(1, mn(maks, Math.ceil(s[u[0]] / mx(0.02, r * 2.2)))), nb = mx(1, mn(4, Math.ceil(s[u[1]] / mx(0.03, r * 2.4)))); for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { const v = c.clone(); if (na > 1) v[u[0]] += (i / (na - 1) - 0.5) * (s[u[0]] - 2 * r); if (nb > 1) v[u[1]] += (j / (nb - 1) - 0.5) * (s[u[1]] - 2 * r); if (g.type === 'SphereGeometry' || g.type === 'LatheGeometry' || g.type === 'CylinderGeometry' || g.type === 'TorusGeometry') { /* bundar: buang sudut kotaknya */ const n = hy((v[u[0]] - c[u[0]]) / (s[u[0]] / 2), (v[u[1]] - c[u[1]]) / (s[u[1]] / 2)); if (n > 0.8 && na > 1 && nb > 1) continue; } o.push(v); } g._bulat = { o, r }; }
  const e = m.matrixWorld.elements, k = mn(hy(e[0], e[1], e[2]), hy(e[4], e[5], e[6]), hy(e[8], e[9], e[10])); return g._bulat.o.map((v) => ({ c: v.clone().applyMatrix4(m.matrixWorld), r: g._bulat.r * k }));
}
