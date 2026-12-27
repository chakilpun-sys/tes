/**
 * Studio v8 — mesin3d/film/tangan.js (modul browser)
 * Bentuk tangan dan permukaan barang yang sebenarnya (dibaca dari mesh-nya, bukan kotak perkiraan). Dipakai tembus.js (memeriksa) dan genggam.js (menutup jari sampai menyentuh barang).
 * Lahir dari temuan pemilik 26 Des 2026: batang permen, piring, dan buku menembus tangan pemegangnya, padahal pemeriksa hanya melihat badan dan kepala.
 */
import * as T from 'three';
import { cm } from './bahan.js';
import { garisDagu } from './kerudung.js';

const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), P = new T.Vector3(), N3 = new T.Matrix3();
/** jarak antar titik permukaan (meter) dan besar petak penyaring */
const RAPAT = 0.0035, PETAK = 0.05;
const kelompok = new WeakMap();
/** titik rapat di permukaan satu mesh, ruang mesh, dikelompokkan per petak: [{ c: pusat, r: jari-jari, p: Float32Array }]. sk = perbesaran ke dunia [x, y, z] */
function permukaan(m, sk) {
  const G = m.geometry, a = G.attributes.position, kunci = sk.map((v) => v.toFixed(2)).join() + ':' + a.version; let S = kelompok.get(G); if (!S) kelompok.set(G, (S = new Map())); if (S.has(kunci)) return S.get(kunci); if (S.size > 6) S.clear();
  const ix = G.index ? G.index.array : null, n = ix ? ix.length : a.count, H = new Map(), masuk = (x, y, z) => { const k = Math.floor(x * sk[0] / PETAK) + '|' + Math.floor(y * sk[1] / PETAK) + '|' + Math.floor(z * sk[2] / PETAK); let q = H.get(k); if (!q) H.set(k, (q = [])); q.push(x, y, z); };
  for (let i = 0; i < n; i += 3) {
    const [p, q, r] = [0, 1, 2].map((j) => new T.Vector3().fromBufferAttribute(a, ix ? ix[i + j] : i + j)), pj = (u, v) => Math.hypot((u.x - v.x) * sk[0], (u.y - v.y) * sk[1], (u.z - v.z) * sk[2]), l = Math.max(pj(p, q), pj(q, r), pj(r, p)), b = Math.max(1, Math.min(160, Math.ceil(l / RAPAT)));
    for (let u = 0; u <= b; u++) for (let v = 0; v <= b - u; v++) { const s = u / b, t = v / b, w = 1 - s - t; masuk(p.x * w + q.x * s + r.x * t, p.y * w + q.y * s + r.y * t, p.z * w + q.z * s + r.z * t); }
  }
  const h = [...H.values()].map((v) => { const c = [0, 0, 0]; /* titik kembar di sudut segitiga dibuang */ const s = new Set(), z = []; for (let i = 0; i < v.length; i += 3) { const k = Math.round(v[i] * sk[0] * 700) + '|' + Math.round(v[i + 1] * sk[1] * 700) + '|' + Math.round(v[i + 2] * sk[2] * 700); if (s.has(k)) continue; s.add(k); z.push(v[i], v[i + 1], v[i + 2]); } for (let i = 0; i < z.length; i++) c[i % 3] += z[i] / (z.length / 3); let r = 0; for (let i = 0; i < z.length; i += 3) r = Math.max(r, Math.hypot((z[i] - c[0]) * sk[0], (z[i + 1] - c[1]) * sk[1], (z[i + 2] - c[2]) * sk[2])); return { c: new T.Vector3(...c), r, p: Float32Array.from(z) }; });
  S.set(kunci, h); return h;
}
/** mesh barang yang padat dan sedang tampak (gambar tempel tipis, bayangan, air, uap dilewati) */
function meshBarang(g) { const r = []; g.traverseVisible((m) => { if (!m.isMesh || m.isInstancedMesh || m.userData.lembut || !m.geometry.attributes.position) return; /* percikan dan butiran kecil bukan benda padat */ const w = m.material; if (w && !Array.isArray(w) && w.transparent && w.opacity < 0.5) return; r.push(m); }); return r; }
let simpanan = new Float64Array(60000); const MT = new T.Matrix4();
/** semua titik permukaan barang di sekitar bola (pusat c, jari-jari j) sebagai Float64Array [x, y, z, ...]. Ruangnya dunia, atau ruang lain bila iw (matriks dunia -> ruang itu) diberikan */
export function titikDekat(g, c, j, iw) {
  let n = 0; const j2 = j * j; for (const m of meshBarang(g)) {
    const w = m.matrixWorld.elements, sk = [Math.hypot(w[0], w[1], w[2]), Math.hypot(w[4], w[5], w[6]), Math.hypot(w[8], w[9], w[10])]; if (!(sk[0] * sk[1] * sk[2] > 1e-12)) continue; const e = (iw ? MT.multiplyMatrices(iw, m.matrixWorld) : MT.copy(m.matrixWorld)).elements, f = Math.hypot(e[0], e[1], e[2]) / sk[0]; if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); A.copy(m.geometry.boundingSphere.center).applyMatrix4(MT); if (A.distanceTo(c) > m.geometry.boundingSphere.radius * Math.max(...sk) * f + j) continue;
    for (const h of permukaan(m, sk)) { A.copy(h.c).applyMatrix4(MT); if (A.distanceTo(c) > h.r * f + j) continue; const p = h.p; if (n + p.length > simpanan.length) { const b = new Float64Array((n + p.length) * 2); b.set(simpanan); simpanan = b; } for (let i = 0; i < p.length; i += 3) { const a = p[i], b = p[i + 1], d = p[i + 2], x = e[0] * a + e[4] * b + e[8] * d + e[12], y = e[1] * a + e[5] * b + e[9] * d + e[13], z = e[2] * a + e[6] * b + e[10] * d + e[14]; if ((x - c.x) ** 2 + (y - c.y) ** 2 + (z - c.z) ** 2 < j2) { simpanan[n++] = x; simpanan[n++] = y; simpanan[n++] = z; } } } }
  return simpanan.slice(0, n);
}
/** bagian tangan ke-i di ruang dunia: kapsul { nama, a, b, r } dan bola pipih telapak { nama, inv, R } */
export function bagianTangan(or, i, lengan = true) {
  const q = or.tangan[i], r = [], kap = (nama, m, tambah = 0) => { const g = m.geometry.parameters, e = m.matrixWorld, s = e.getMaxScaleOnAxis(), l = (g.length ?? g.height) / 2; r.push({ nama, a: new T.Vector3(0, -l, 0).applyMatrix4(e), b: new T.Vector3(0, l, 0).applyMatrix4(e), r: (g.radius + tambah) * s }); };
  q.jr.forEach((ruas, j) => ruas.forEach((u) => kap('jari ' + ['telunjuk', 'tengah', 'manis', 'kelingking'][q.k < 0 ? j : 3 - j], u.children.find((m) => m.isMesh)))); q.ib.traverse((m) => { if (m.isMesh) kap('jempol', m); });
  const tl = q.h.children.find((m) => m.isMesh && m.geometry.type === 'SphereGeometry'); r.push({ nama: 'telapak', inv: tl.matrixWorld.clone().invert(), R: tl.geometry.parameters.radius }); if (lengan) { const m = q.b.children.find((x) => x.isMesh && x.geometry.type === 'CapsuleGeometry'); if (m) kap('lengan', m); } return r;
}
/** dalamnya titik dunia di dalam satu bagian tangan (meter; negatif = di luar) */
export function dalamBagian(b, p) {
  if (b.inv) { A.copy(p).applyMatrix4(b.inv); const l = A.length(); if (l > b.R * 1.6) return -1; if (l < 1e-6) return b.R; const f = l / b.R; N3.setFromMatrix4(b.inv); /* turunan f ke ruang dunia */ const e = N3.elements, x = A.x / l / b.R, y = A.y / l / b.R, z = A.z / l / b.R, g = Math.hypot(e[0] * x + e[1] * y + e[2] * z, e[3] * x + e[4] * y + e[5] * z, e[6] * x + e[7] * y + e[8] * z); return (1 - f) / g; }
  B.copy(b.b).sub(b.a); C.copy(p).sub(b.a); const u = Math.min(1, Math.max(0, C.dot(B) / Math.max(1e-12, B.lengthSq()))); return b.r - Math.hypot(C.x - B.x * u, C.y - B.y * u, C.z - B.z * u);
}
/** seberapa dalam barang g masuk ke tangan ke-i pemegangnya: { mm: meter, bagian } */
export function barangKeTangan(or, i, g) {
  const q = or.tangan[i], s = q.s * (or.d.skala || 1), pusat = new T.Vector3(0, 0.05 * q.s, 0).applyMatrix4(q.h.matrixWorld), sk = new T.Vector3().setFromMatrixPosition(q.b.matrixWorld), jauh = Math.max(0.16 * s, pusat.distanceTo(sk) * 0.72), T0 = titikDekat(g, pusat, jauh); let m = -1, nama = '', di = null; if (!T0.length) return { mm: -1, bagian: '' };
  const X = bagianTangan(or, i); for (let k = 0; k < T0.length; k += 3) { P.set(T0[k], T0[k + 1], T0[k + 2]); for (const b of X) { const d = dalamBagian(b, P); if (d > m) { m = d; nama = b.nama; di = P.toArray(); } } } return { mm: m, bagian: nama, di };
}
/** seberapa dalam jari dan telapak kiri masuk ke jari dan telapak kanan orang yang sama: { mm: meter, bagian } */
export function tanganBeradu(or) {
  const K = bagianTangan(or, 0, false), Q = bagianTangan(or, 1, false); if (K[0].a.distanceTo(Q[0].a) > 0.4) return { mm: -1, bagian: '' }; let m = -1, nama = ''; for (const [X, Y] of [[K, Q], [Q, K]]) for (const x of X) if (!x.inv) for (let u = 0; u <= 4; u++) { P.copy(x.a).lerp(x.b, u / 4); for (const y of Y) { const d = dalamBagian(y, P) + x.r; if (d > m) { m = d; nama = X === K ? y.nama : x.nama; } } } return { mm: m, bagian: nama };
}

// ------------------------------------------------------------------ kain kerudung, sandal yang dipakai, dan asal air
const R0 = new T.Raycaster(), D = new T.Vector3();
const warnaKain = (or) => [or.d.hijab, or.d.kerudung, or.d.tudung].filter(Boolean).flatMap((w) => [1, 0.86].map((f) => new T.Color(w).multiplyScalar(f).getHexString()));
/** muka yang tertutup atau tenggelam di balik kain kerudungnya sendiri: [seberapa jauh kainnya di depan kulit (meter), bagian] */
export function mukaTertutup(or) {
  const w = warnaKain(or); if (!w.length) return [0, '']; const mesh = []; or.badan.traverse((m) => { if (m.isMesh && m.material.color && !m.material.map && w.includes(m.material.color.getHexString())) { mesh.push(m); } });
  const h = or.d.kepala.h, bawah = (th) => garisDagu(th, h) * 0.86; let dl = 0, nm = '';
  for (const th of [0, 0.22, -0.22, 0.45, -0.45, 0.68, -0.68]) for (let k = 0; k < 7; k++) { const y0 = bawah(th), y = cm(y0, 0.02, k / 6); A.copy(or.B.titik(th, y, 0.001)).applyMatrix4(or.kepala.matrixWorld); B.copy(or.B.titik(th, y, 0.1)).applyMatrix4(or.kepala.matrixWorld); /* dilihat dari luar ke arah kulit */ D.copy(A).sub(B); const j = D.length(); R0.set(B, D.normalize()); R0.far = j; const x = R0.intersectObjects(mesh, false)[0]; if (x && j - x.distance > dl) { dl = j - x.distance; nm = k < 3 ? 'dagu' : k < 5 ? 'mulut' : 'pipi'; } }
  return [dl, nm];
}
/** sandal yang dipakai: bagian tali yang terkubur di dalam kaki dan jari yang kepotong punggung kaki; dihitung sekali per tokoh (menempel di kaki) */
export function sandalDipakai(or) {
  if (or._alas) return or._alas; const r = []; (or._alas = r); if (!or.o.alas) return r;
  or.kaki.forEach((q, i) => {
    const sd = q.f.children.find((g) => g.userData.tali) || q.f.children.find((g) => g.userData.alas); if (!sd) return; q.f.updateWorldMatrix(true, true); const kulit = q.f.children.filter((m) => m.isMesh), tali = []; sd.traverse((m) => { if (m.isMesh && m.geometry.type === 'TubeGeometry') tali.push(m); }); const naik = new T.Vector3(0, 1, 0).transformDirection(q.f.matrixWorld); const m0 = new T.Vector3(), X0 = new T.Vector3(); let n = 0, k = 0, dl = 0;
    for (const m of tali) { const a = m.geometry.attributes.position; for (let j = 0; j < a.count; j += 3) { A.fromBufferAttribute(a, j).applyMatrix4(m.matrixWorld); n++; B.copy(A).addScaledVector(naik, 0.2); R0.set(B, D.copy(naik).negate()); R0.far = 0.2; let x = R0.intersectObjects(kulit, false)[0], e = x ? 0.2 - x.distance : 0; if (e > 0.003) { /* tertutup dari atas; terkubur hanya bila dari sampingnya juga tertutup */ C.set(m0.x < q.f.worldToLocal(X0.copy(A)).x ? 1 : -1, 0, 0).transformDirection(q.f.matrixWorld); R0.set(B.copy(A).addScaledVector(C, 0.2), D.copy(C).negate()); x = R0.intersectObjects(kulit, false)[0]; e = Math.min(e, x ? 0.2 - x.distance : 0); if (e > 0.003) { k++; dl = Math.max(dl, e); } } } }
    if (!n || k / n > 0.3) r.push({ sisi: i ? 'kiri' : 'kanan', apa: 'tali sandal', bagian: `terkubur ${Math.round(k / Math.max(1, n) * 100)}%`, dalam: dl });
    /* jari: permukaan punggung kaki tepat di belakang jari tidak boleh lebih tinggi dari jarinya */ const jari = kulit.filter((m) => m.geometry.type === 'SphereGeometry' && m.position.z > 0.11 * (or.d.kaki[2] / 0.066) && m.position.y > 0.018 * (or.d.kaki[2] / 0.066)).slice(0, 5), lain = kulit.filter((m) => !jari.includes(m)); let undak = 0; for (const m of jari) { const R1 = m.geometry.parameters.radius, z = m.position.z - R1 * m.scale.z * 0.95; A.set(m.position.x, 0.2, z).applyMatrix4(q.f.matrixWorld); R0.set(A, D.copy(naik).negate()); R0.far = 0.3; const x = R0.intersectObjects(lain, false)[0]; if (!x) continue; B.set(m.position.x, m.position.y + R1 * m.scale.y, z).applyMatrix4(q.f.matrixWorld); undak = Math.max(undak, x.point.sub(B).dot(naik)); } if (undak > 0.004) r.push({ sisi: i ? 'kiri' : 'kanan', apa: 'jari kaki', bagian: 'kepotong punggung kaki', dalam: undak });
  }); return r;
}
/** air atau butiran harus keluar dari lubang wadahnya. barang bertanda userData.sumber = [x, y, z] (asal alirannya); wadah bertanda userData.corong = [x, y, z, jari-jari lubang]. -> jarak yang berlebih (meter) atau null bila tidak ada aliran */
export function asalAliran(aliran, wadah) {
  const s = aliran.userData.sumber; if (!s || !aliran.visible) return null; A.set(s[0], s[1], s[2]); aliran.updateWorldMatrix(true, false); A.applyMatrix4(aliran.matrixWorld); let m = 9; for (const g of wadah) { const c = g.userData.corong; if (!c) continue; g.updateWorldMatrix(true, false); B.set(c[0], c[1], c[2]).applyMatrix4(g.matrixWorld); m = Math.min(m, Math.max(0, A.distanceTo(B) - (c[3] || 0))); } return m;
}
