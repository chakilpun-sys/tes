/**
 * Studio v8 — mesin3d/film/genggam.js (modul browser)
 * Cara tangan memegang barang, satu sumber untuk semua gerak dan semua episode. Gerak hanya menaruh barang dan mengira-ngira letak tangannya; di sini tangannya dipaskan ke barang lalu jari dan jempolnya ditutup sampai MENYENTUH permukaan barang yang sebenarnya (tangan.js), tidak pernah menembus.
 * Lahir dari temuan pemilik 26 Des 2026 (Karin Nanam Permen): batang permen, piring, dan buku menembus tangan pemegangnya.
 * Enam cara menurut bentuk barang (tabel CARA di bawah; yang tidak tercantum ditebak dari bentuknya):
 *   gagang : batang atau tabung; jari melingkarinya, jempol ke arah ujung b
 *   lembar : kertas, uang, buku terbuka; jari di belakang, jempol di depan tepinya
 *   papan  : piring, nampan, buku tebal; telapak di bawah (atau di belakang), jempol di tepi
 *   jepit  : barang kecil di antara jempol dan telunjuk
 *   sisi   : barang besar dibawa dua tangan; telapak di kiri dan kanannya
 *   umum   : bentuk lain; telapak menempel, jari mengikuti lengkungnya
 * Hanya bergantung pada pose saat itu (tidak ingat bingkai sebelumnya), jadi potongan video boleh dirender terpisah.
 * Sumbu tangan: y = ke ujung jari, z = keluar dari telapak, x = ke samping; semua ukuran untuk s = 1 (tangan Bapak).
 */
import * as T from 'three';
import { V, kl, ha, cm } from './bahan.js';
import { titikDekat } from './tangan.js';

const B = (a, b, o = {}) => ({ jenis: 'gagang', a, b, ...o }), L = (n, d, o = {}) => ({ jenis: 'lembar', n, d: Array.isArray(d[0]) ? d : [d], ...o }), P = (n, o = {}) => ({ jenis: 'papan', n, ...o }), J = (o = {}) => ({ jenis: 'jepit', ...o }), U = (o = {}) => ({ jenis: 'umum', ...o }), S = { jenis: 'sisi' };
const X = [1, 0, 0], Xn = [-1, 0, 0], Y = [0, 1, 0], Yn = [0, -1, 0], Z = [0, 0, 1], Zn = [0, 0, -1], SISI = [X, Xn], TIGA = [X, Xn, Z];
/** cara memegang tiap barang, ruang barang. dua = cara lain bila dipegang dua tangan */
export const CARA = {
  // gagang tipis dan sedang
  sapu: B([0, 0.05, 0], [0, 1.07, 0]), pel: B([0, 0.05, 0], [0, 1.05, 0]), payung: B([0, -0.03, 0], [0, 0.42, 0]), payung_tutup: B([0, -0.09, 0], [0, 0.06, 0]), kaca: B([0, -0.062, 0], [0, 0.05, 0]), senter: B([0, -0.05, 0], [0, 0.08, 0]), permen: B([0, -0.024, 0], [0, 0.093, 0]), permen_kebun: B([0, -0.002, 0], [0, 0.118, 0]),
  gayung: B([0, 0.045, -0.045], [0, 0.045, 0.072]), pensil: B([0, 0.005, 0], [0, 0.13, 0]), sendok: B([0, -0.006, 0], [0, 0.102, 0]), kipas_sate: B([0, -0.07, 0], [0, 0.084, 0]), bendera: B([0, -0.055, 0], [0, 0.22, 0]), raket: B([0, -0.08, 0], [0, 0.09, 0]), obeng: B([0, 0.058, 0], [0, -0.05, 0]), sutil: B([0, 0.03, 0], [0, 0.235, 0]), kuas: B([0, -0.086, 0], [0, 0.02, 0]), rol_cat: B([0, -0.06, 0], [0, 0.058, 0]), centong: B([0, -0.072, 0], [0, 0.05, 0]), balon: B([0, 0.0, 0], [0, 0.3, 0]), kembang_api: B([0, 0.0, 0], [0, 0.1, 0]),
  // pegangan yang dijinjing: tangan di atas, jari mengait ke bawah
  belanja: B([-0.05, -0.014, 0], [0.05, -0.014, 0], { kait: 1 }), ember: B([-0.06, 0.357, 0], [0.06, 0.357, 0], { kait: 1, dua: S }), ember_air: B([-0.045, 0.359, 0], [0.045, 0.359, 0], { kait: 1, dua: S }), rantang: B([-0.05, 0, 0], [0.05, 0, 0], { kait: 1 }), tas_sekolah: B([-0.036, 0.4, -0.03], [0.036, 0.4, -0.03], { kait: 1, dua: S }), setrika: B([0, 0.121, -0.05], [0, 0.121, 0.04], { kait: 1 }), gembor: B([0, -0.004, -0.045], [0, -0.004, 0.045], { kait: 1 }), kolak_plastik: B([0, -0.03, 0], [0, 0.03, 0], { kait: 1 }), jas_hujan: B([0, -0.03, -0.02], [0, 0.05, -0.02], { kait: 1 }),
  // tabung: digenggam seperti gelas
  gelas: B([0, -0.035, 0], [0, 0.055, 0], { gemuk: 1 }), gelas_teh: B([0, 0.012, 0], [0, 0.09, 0], { gemuk: 1, telinga: X }), gelas_susu: B([0, 0.012, 0], [0, 0.08, 0], { gemuk: 1 }), gelas_sirup: B([0, 0.003, 0], [0, 0.095, 0], { gemuk: 1 }), cangkir: B([0, -0.033, 0], [0, 0.026, 0], { gemuk: 1, telinga: X }), botol: B([0, -0.09, 0], [0, 0.07, 0], { gemuk: 1 }), kecap: B([0, 0.01, 0], [0, 0.18, 0], { gemuk: 1 }), sirup: B([0, 0.01, 0], [0, 0.22, 0], { gemuk: 1 }), termos: B([0.108, 0.09, 0], [0.108, 0.178, 0], { y: Xn }), obat: B([0, 0.003, 0], [0, 0.08, 0], { gemuk: 1 }), bohlam: B([0, 0.03, 0], [0, 0.12, 0], { gemuk: 1 }), colokan: B([0, 0, -0.034], [0, 0, 0.018], { gemuk: 1 }), charger: B([0, 0, -0.02], [0, 0, 0.02], { gemuk: 1 }), brokoli: B([0, -0.02, 0], [0, 0.06, 0], { gemuk: 1 }), piala: B([0, 0.05, 0], [0, 0.09, 0], { gemuk: 1 }), kunci: B([0.012, 0.022, 0], [0.012, 0.058, 0], { gemuk: 1 }),
  remot: B([0, -0.03, 0], [0, 0.13, 0], { gemuk: 1, z: Z }), remot_plastik: B([0, -0.03, 0], [0, 0.13, 0], { gemuk: 1, z: Z }), garam: L(Z, SISI), sabun: B([-0.065, 0.041, 0], [0.065, 0.041, 0], { gemuk: 1, z: Z }), hp: L(Zn, Y),
  // lembaran
  kertas: L(Y, Z), buku_pr: L(Y, Z), rapor: L(Y, Z), amplop: L(Z, Y), uang: L(Z, Y), uang_tegak: L(Z, Y), uang_lama: L(Z, Y), amplop_lama: L(Z, Y), nomor_antre: L(Z, Y, { dua: L(Z, SISI) }), catatan_garam: L(Z, Y, { dua: L(Z, SISI) }), catatan_minyak: L(Z, Y, { dua: L(Z, SISI) }), catatan: L(Z, Y, { dua: L(Z, SISI) }), bon: L(Z, Y), foto_bayi: L(Z, SISI), gambar_anak: L(Z, Y, { dua: L(Z, SISI) }), foto_cetak: L(Z, Y), hp_layar: L(Z, Y), dompet_kosong: L(Z, Y), kacamata: L(Z, Y, { lat: [-0.045, -0.03] }), kunci_motor: L(Z, Y), koin: L(Y, [Z, Zn, X, Xn]), kancing: L(Y, [Z, Zn, X, Xn]), jarum: L(Z, Y), gunting: L(Z, Y), sisir: L(Z, Y), es: L(Z, Y), kerupuk: L(Z, Y), lap_daster: L(Y, [Z, X, Xn]), struk: L(Z, SISI, { lat: [-0.03, 0.02] }), struk_panjang: L(Z, SISI, { lat: [-0.06, -0.02] }), baju: L(Zn, Yn, { sisi: [0.06, 0.105] }), dingklik: L(Y, [Z, Zn], { m: 0.183 }), lakban: L(Z, Y, { m: -0.044 }),
  dompet: L(Z, SISI), kertas_ibu: L(Z, SISI), buku_ibu: L(Z, SISI), buku_dongeng: L(Z, SISI), koran: L(Z, SISI), buku_buka: L(Y, SISI), hp_mancing: L(Zn, SISI), anyaman: L(Z, SISI),
  // telapak di bawah; dua tangan: tepinya dijepit dari kiri dan kanan
  ...Object.fromEntries(['piring', 'piring_kue', 'piring_kosong', 'piring_nasi', 'piring_brokoli', 'piring_cuci', 'nastar_piring', 'gunung_brokoli', 'telur_dadar', 'tempe', 'kurma', 'tutup_kaleng'].map((n) => [n, P(Y, { dua: L(Y, Z, { bulat: 1 }) })])), ...Object.fromEntries(['mangkuk', 'mangkuk_koin', 'kolak', 'sayur', 'opor', 'es_buah', 'bakul_nasi', 'baskom_beras', 'lilin', 'ketupat', 'gorengan', 'bakwan', 'potong', 'kaleng_cat', 'mobilan', 'cabai', 'tepung', 'boneka'].map((n) => [n, P(Y, { dua: S })])),
  nampan: L(Y, TIGA), telur_rak: L(Y, TIGA, { tebal: 0.026 }), ketupat_tumpuk: P(Y, { dua: L(Y, TIGA) }), dompet_lipat: L(Y, TIGA), amplop_tumpuk: L(Y, TIGA), buku: P(Y, { d: [Z], dua: L(Y, TIGA) }), sandal_biru: L(Y, Z), sandal_pink: L(Y, Z), sandal_putus: L(Y, Z), '#tutup': U({ zmin: -0.3 }), dompet_tutup: U({ dua: S }), bayi: P(Y, { d: SISI }),
  // besar, dua tangan
  ...Object.fromEntries(['paket', 'kardus', 'kardus_oleh', 'kotak', 'galon', 'panci', 'toples', 'toples_nastar', 'kaleng', 'celengan', 'magicom', 'bola', 'sarung', 'selimut_lipat', 'wadah_es_krim', 'kantong_gorengan', 'bungkus_garam', 'bungkus_gula', 'teko'].map((n) => [n, U({ dua: S })])),
  // kecil
  telur: J(), nastar: J(), kok: J(), benang: J(), baterai: J(), baut: J(), busa: J({ r: 0.026 })
};
/** tangan mana memegang apa bila satu gerak memakai beberapa barang: [kanan, kiri]; '' = tidak memegang */
const PILIH = { suap: ['sendok', 'piring|mangkuk'], tulis: ['pensil', ''], catat: ['pensil', 'buku_ibu'], tameng: ['sendok', 'mangkuk'], mencukur: ['gunting', 'sisir'], tarik_struk: ['struk_panjang', 'dompet'], tabur: ['', 'tepung'], menjahit: ['jarum', 'kancing'], kembang_api: ['kembang_api', ''] };
/** barang yang memang bukan untuk digenggam */
const BUKAN = ['selimut', 'butiran', 'benang_ulur'];
let mati = false; export const matikanGenggam = (v) => { mati = v; };

const R1 = 0.0128, R2 = 0.012, RJ = 0.0145, L1 = 0.032, YP = 0.083, SEDIKIT = 0.0008;
const _v = V(0, 0, 0), _w = V(0, 0, 0), I = new T.Matrix4(), M = new T.Matrix4(), K0 = new T.Box3();
const tegak = (v, a) => v.addScaledVector(a, -v.dot(a));
/** kotak barang di ruangnya sendiri (sekali per barang) */
function kotak(g) { if (g.userData._kotak) return g.userData._kotak; const b = new T.Box3(), iv = g.matrixWorld.clone().invert(); g.traverseVisible((m) => { if (!m.isMesh || m.userData.lembut) return; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); K0.copy(m.geometry.boundingBox).applyMatrix4(M.multiplyMatrices(iv, m.matrixWorld)); b.union(K0); }); return (g.userData._kotak = b); }
/** cara memegang barang yang tidak tercantum: ditebak dari bentuk kotaknya */
function tebak(g) {
  if (g.userData._cara) return g.userData._cara; const b = kotak(g), u = b.getSize(V(0, 0, 0)), c = b.getCenter(V(0, 0, 0)), n = ['x', 'y', 'z'].sort((p, q) => u[p] - u[q]), sb = { x: X, y: Y, z: Z }, tk = (s, v) => { const r = c.toArray(); r['xyz'.indexOf(s)] = v; return r; }; let r = U();
  if (u[n[2]] < 0.075) r = J(); else if (u[n[1]] < 0.09 && u[n[2]] > 1.25 * u[n[1]]) r = B(tk(n[2], b.min[n[2]]), tk(n[2], b.max[n[2]]), { gemuk: 1 }); else if (u[n[0]] < 0.024 && u[n[1]] > 0.06) r = L(sb[n[0]], n[0] === 'y' ? Z : Y, { dua: L(sb[n[0]], SISI) }); else if (u.y < 0.13 && u.x < 0.45) r = P(Y); return (g.userData._cara = r);
}
export const caraUntuk = (nama, g) => CARA[nama] || tebak(g);

// ------------------------------------------------------------------ menutup jari (semua di ruang tangan)
/** sudut pertama saat satu ruas (pangkal di titik nol, panjang l0..l1, jari-jari r) yang berputar dari sudut a0 menyentuh titik; Q = [x, y, z, ...] terhadap pangkalnya */
function sentuh(Q, x0, l0, l1, r, a0, maks) {
  let m = maks; for (let i = 0; i < Q.length; i += 3) {
    const dx = Q[i] - x0; if (dx > r || dx < -r) continue; const e = Math.sqrt(r * r - dx * dx), y = Q[i + 1], z = Q[i + 2], p = Math.hypot(y, z); if (p < e || p > l1 + e) continue; let al = Math.atan2(z, y); if (al < a0 - 1.2) al += Math.PI * 2; if (al < a0) continue; const s = Math.sqrt(l1 * l1 + e * e); let t; if (p <= s) { if (p < l0) continue; t = al - Math.asin(Math.min(1, e / p)); } else { const c = (p * p + l1 * l1 - e * e) / (2 * p * l1); if (c >= 1) continue; t = al - Math.acos(c); }
    if (t < m) m = t;
  } return Math.max(a0, m);
}
const geserTitik = (Q, y, z) => { const r = new Float64Array(Q.length); for (let i = 0; i < Q.length; i += 3) { r[i] = Q[i]; r[i + 1] = Q[i + 1] - y; r[i + 2] = Q[i + 2] - z; } return r; };
/** satu jari: [sudut pangkal, sudut ruas ujung]. m1, m2 = sudut terbanyak; lk = lengkung awal */
function tutupJari(Q, x, s, m1, m2, lk) {
  const D = geserTitik(Q, YP * s, 0), h = SEDIKIT; let a = sentuh(D, x, 0.004 * s, 0.027 * s, R1 * s + h, 0, m1);
  /* ujung jari ikut menabrak: pangkalnya berhenti lebih awal */ const ujung = (t) => { const E = geserTitik(D, Math.cos(t) * L1 * s, Math.sin(t) * L1 * s); return sentuh(E, x, 0.001 * s, 0.023 * s, R2 * s + h, t - 0.02, 9) - t; };
  const kena = (t) => { let k = 9; const cy = Math.cos(t), sy = Math.sin(t), c2 = Math.cos(t + lk), s2 = Math.sin(t + lk), y0 = cy * L1 * s, z0 = sy * L1 * s, r = R2 * s + h; for (let i = 0; i < D.length; i += 3) { const dx = D[i] - x; if (dx > r || dx < -r) continue; const y = D[i + 1] - y0, z = D[i + 2] - z0, u = Math.max(0.001 * s, Math.min(0.023 * s, y * c2 + z * s2)), d = Math.hypot(dx, y - c2 * u, z - s2 * u) - r; if (d < k) k = d; } return k; };
  if (kena(a) < 0) { /* cari celah bebas yang pertama, lalu tutup sampai ujung celah itu */ const n = Math.max(1, Math.ceil(m1 / 0.06)); let lo = -1, hi = -1; for (let i = 0; i <= n; i++) { const t = m1 * i / n, b = kena(t) >= 0; if (b) lo = t; else if (lo >= 0) { hi = t; break; } } if (lo < 0) a = 0; else { if (hi > 0) for (let k = 0; k < 7; k++) { const t = (lo + hi) / 2; if (kena(t) < 0) hi = t; else lo = t; } a = lo; } }
  const b = Math.min(m2, ujung(a)); return [a, Math.max(-0.12, b)];
}
/** jarak dua ruas garis */
function jarakRuas(p1, q1, p2, q2) { const d1 = _v.copy(q1).sub(p1), d2 = _w.copy(q2).sub(p2), rx = p1.x - p2.x, ry = p1.y - p2.y, rz = p1.z - p2.z, a = d1.lengthSq(), e = d2.lengthSq(), f = d2.x * rx + d2.y * ry + d2.z * rz, c = d1.x * rx + d1.y * ry + d1.z * rz, b = d1.dot(d2), dn = a * e - b * b; let s = dn > 1e-12 ? kl((b * f - c * e) / dn) : 0, t = (b * s + f) / e; if (t < 0) { t = 0; s = kl(-c / a); } else if (t > 1) { t = 1; s = kl((b - c) / a); } return Math.hypot(rx + d1.x * s - d2.x * t, ry + d1.y * s - d2.y * t, rz + d1.z * s - d2.z * t); }
/** lintasan jempol: arah demi arah, dari terbuka sampai menutup; dihentikan sentuhan pertama dengan barang, jari, atau telapak */
const LINTAS = { gagang: [[0.93, 0.28, 0.12], [0.5, 0.45, 0.74], [-0.35, 0.5, 0.79], [-0.8, 0.5, 0.33]], lembar: [[0.98, 0.18, 0.08], [0.7, 0.7, 0.14], [0.2, 0.96, 0.2], [-0.3, 0.9, 0.3]], papan: [[0.97, 0.12, 0.16], [0.72, 0.3, 0.62], [0.2, 0.42, 0.88], [-0.5, 0.5, 0.7]], jepit: [[0.9, 0.3, 0.3], [0.35, 0.5, 0.79], [-0.2, 0.55, 0.81], [-0.6, 0.6, 0.53]] }; LINTAS.umum = LINTAS.sisi = LINTAS.papan;
function tutupJempol(Q, sg, s, ruas, jalan, r = RJ * s + SEDIKIT) {
  const A = V(sg * 0.044 * s, 0.028 * s, 0.006 * s), p = V(0, 0, 0), q = V(0, 0, 0), D = V(0, 0, 0), W = LINTAS[jalan].map((v) => V(v[0] * sg, v[1], v[2]).normalize()), arah = (c) => { const i = Math.min(W.length - 2, Math.floor(c)), w = c - i; return D.copy(W[i]).multiplyScalar(1 - w).addScaledVector(W[i + 1], w).normalize(); };
  const lega = (c) => { arah(c); p.copy(A).addScaledVector(D, 0.012 * s); q.copy(A).addScaledVector(D, 0.04 * s); const dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, l2 = dx * dx + dy * dy + dz * dz; let m = 9; for (let i = 0; i < Q.length; i += 3) { const x = Q[i] - p.x, y = Q[i + 1] - p.y, z = Q[i + 2] - p.z, u = kl((x * dx + y * dy + z * dz) / l2), d = Math.hypot(x - dx * u, y - dy * u, z - dz * u); if (d < m) m = d; } m -= r; for (const [a, b, r2] of ruas) m = Math.min(m, jarakRuas(p, q, a, b) - r - r2 * s + 0.0022 * s); /* telapak: hanya ujung jempolnya yang tidak boleh terbenam */ const f = Math.hypot(q.x / 0.0475 / s, (q.y - 0.042 * s) / 0.0525 / s, q.z / 0.031 / s); return Math.min(m, (f - 1) * 0.031 * s - r * 0.72); };
  const N = 21, maks = W.length - 1; let lo = 0, hi = -1, best = [-9, 0]; for (let i = 0; i <= N; i++) { const c = maks * i / N * 0.9999, l = lega(c); if (l > best[0]) best = [l, c]; if (l < 0 && best[0] >= 0) { hi = c; break; } if (l >= 0) lo = c; } if (best[0] < 0) { /* lintasan biasa tertutup barang: cari arah lain yang paling lega, boleh ke belakang telapak */ let b2 = [best[0], null]; for (const v of [[0.95, 0.1, -0.3], [0.75, 0.6, -0.28], [0.4, 0.88, -0.26], [0.98, -0.2, 0], [0.8, -0.5, 0.33], [0.55, -0.25, 0.8], [0.1, 0.1, 0.99], [0.75, 0.05, 0.66]]) { W[0].set(v[0] * sg, v[1], v[2]).normalize(); const l = lega(0); if (l > b2[0] + 0.0005) b2 = [l, W[0].clone()]; } if (b2[1]) return b2[1]; W[0].set(LINTAS[jalan][0][0] * sg, LINTAS[jalan][0][1], LINTAS[jalan][0][2]).normalize(); lo = best[1]; } else if (hi > 0) for (let k = 0; k < 7; k++) { const c = (lo + hi) / 2; if (lega(c) < 0) hi = c; else lo = c; }
  arah(lo); return D.clone();
}
/** arah jempol (ruang tangan) -> putaran grup jempol */
const putarJempol = (d) => [Math.atan2(d.z, d.y), 0, -Math.asin(kl(d.x, -1, 1))];

// ------------------------------------------------------------------ menempatkan tangan
const depanTelapak = (x, y, s) => { const a = 1 - (x / 0.0475 / s) ** 2 - ((y - 0.042 * s) / 0.0525 / s) ** 2; return a > 0 ? 0.031 * s * Math.sqrt(a) : -9; };
/** seberapa jauh tangan harus mundur (searah -z tangan) supaya telapak, pergelangan, dan jari yang terbuka tidak menembus titik-titik Q; negatif = masih ada celah */
function mundur(Q, s, sg, jari = 1, zmin = -0.07) {
  let m = -9; const r0 = 0.046 * s * 0.98;
  for (let i = 0; i < Q.length; i += 3) { const x = Q[i], y = Q[i + 1], z = Q[i + 2]; if (z < zmin * s || z > 0.2 * s) continue; let e = depanTelapak(x, y, s) - z; if (jari && y > YP * s && y < (YP + L1 + 0.036) * s) { const j = Math.round(x / (0.023 * s) + 1.5); if (j >= 0 && j < 4) { const dx = x - (j - 1.5) * 0.023 * s, h = R1 * R1 * s * s - dx * dx; if (h > 0) e = Math.max(e, Math.sqrt(h) - z); } }
    { /* pangkal jempol */ const h = (RJ * s) ** 2 - (x - sg * 0.044 * s) ** 2 - (y - 0.03 * s) ** 2; if (h > 0) e = Math.max(e, 0.006 * s + Math.sqrt(h) - z); }
    if (y < 0.05 * s) { /* bola pergelangan; lengan bawahnya urusan bebaskanSiku */ const h = r0 * r0 - x * x - y * y; if (h > 0) e = Math.max(e, Math.sqrt(h) - z); }
    if (e > m) m = e; }
  return m;
}
/** titik ruang tokoh -> ruang tangan (H, sumbu) */
const keTangan = (A, H, fx, fy, fz) => { const r = new Float64Array(A.length); for (let i = 0; i < A.length; i += 3) { const x = A[i] - H.x, y = A[i + 1] - H.y, z = A[i + 2] - H.z; r[i] = x * fx.x + y * fx.y + z * fx.z; r[i + 1] = x * fy.x + y * fy.y + z * fy.z; r[i + 2] = x * fz.x + y * fz.y + z * fz.z; } return r; };
/** jepitan lembar setebal th (s = 1): miringnya tangan terhadap lembar dan letak tepinya. m, y = bidang sisi jempol dan ujung jari */
const jepitan = (() => { const simpan = new Map(); return (th) => {
  const k = Math.round(th * 4000); if (simpan.has(k)) return simpan.get(k); const F = [0.0345, YP], A = [0.044, 0.028], mau = th < 0.02 ? 0.001 : -(th - 0.02) * 1.05; let psi = 1.25; for (let i = 0; i < 60; i++) { const v = 0.055 * Math.cos(psi) + 0.0095 * Math.sin(psi) - (R1 + RJ + th + 0.0012) - mau; psi += v * 6; if (psi < 0.35) { psi = 0.35; break; } }
  const c = Math.cos(psi), q = Math.sin(psi), n = [-q, c], d = [c, q], bk = [F[0] - n[0] * (R1 + 0.0006), F[1] - n[1] * (R1 + 0.0006)]; let te = 9; for (let t = 0.09; t > -0.09; t -= 0.001) { let ok = true; for (const e of [0, th * 0.5, th]) { const m = bk[0] - n[0] * e + d[0] * t, y = bk[1] - n[1] * e + d[1] * t; if (depanTelapak(m, y, 1) > 0 || Math.hypot(m - A[0], y - A[1]) < RJ + 0.0015) ok = false; } if (!ok) break; te = t; }
  const tengah = [bk[0] - n[0] * th / 2 + d[0] * te, bk[1] - n[1] * th / 2 + d[1] * te], h = { psi, tepi: tengah, dalam: (F[0] - tengah[0]) * d[0] + (F[1] - tengah[1]) * d[1] }; simpan.set(k, h); return h; }; })();

/** pasang genggaman satu tangan ke satu barang. A = titik barang (ruang tokoh); alam = tangan menurut geraknya */
/* ke = 1 tangan kiri, 0 kanan */ function pasang(or, g, C, alam, sg, s, ambil, ke) {
  const { H: H0, fy: y0, fz: z0, f } = alam, m = g.matrix, sk = m.getMaxScaleOnAxis(), dir = (v) => V(...v).transformDirection(m), tt = (v) => V(...v).applyMatrix4(m), G0 = H0.clone().addScaledVector(y0, 0.06 * s).addScaledVector(z0, 0.03 * s), jadi = (H, fy, fz) => ({ H, fy, fz, fx: fy.clone().cross(fz) });
  const geser = (r, jari, zmin, batas = 9) => { const Q = keTangan(ambil(), r.H, r.fx, r.fy, r.fz), e = mundur(Q, s, sg, jari, zmin); if (e > -1) r.H.addScaledVector(r.fz, -kl(e + SEDIKIT, -batas, batas)); return r; };
  if (C.jenis === 'gagang') {
    const a = tt(C.a), b = tt(C.b), ax = b.clone().sub(a), l = ax.length(); ax.normalize(); const hw = Math.min(l / 2, 0.047 * s), t = cm(hw, l - hw, kl((_v.copy(G0).sub(a).dot(ax) - hw) / Math.max(1e-6, l - 2 * hw))), c = a.clone().addScaledVector(ax, t), fx = ax.clone().multiplyScalar(sg);
    if (C.kait && Math.abs(ax.y) < 0.7) { /* dijinjing: tangan selalu dari atas, telapaknya menghadap badan (barang melintang) atau ke tengah */ const z = V(-0.8 * Math.sign(H0.x || 1), 0, -0.6 * Math.sign(H0.z + 0.02)); if (fx.clone().cross(V(0, -1, 0)).dot(z) < 0) fx.negate(); } else if (C.kait && fx.dot(V(0, 0, 0).crossVectors(y0, z0)) < 0) fx.negate();
    let fy; if (C.y) fy = tegak(dir(C.y), ax).normalize(); else if (C.z) { const z = tegak(dir(C.z), ax).normalize(); fy = z.clone().cross(fx); } else { fy = tegak(!C.kait ? f.clone().addScaledVector(y0, 0.3) : Math.abs(ax.y) < 0.7 ? V(0, -1, 0).addScaledVector(y0, 0.35) : y0.clone(), ax); const n = fy.length(), w = 1 - ha(kl((n - 0.1) / 0.3)); if (w > 0) { const q = tegak(z0.clone(), ax); if (q.lengthSq() > 1e-6) fy.addScaledVector(q.normalize().cross(fx), w * 0.6); } fy.normalize(); }
    const fz = fx.clone().cross(fy), r = jadi(c.clone().addScaledVector(fy, -(C.gemuk ? 0.074 : 0.0915) * s).addScaledVector(fz, -0.034 * s), fy, fz); return geser(r, 0, -0.03);
  }
  const b = kotak(g), pusat = b.getCenter(V(0, 0, 0)), bs = b.getSize(V(0, 0, 0));
  if (C.jenis === 'lembar') {
    /* pilih tepi yang paling dekat dengan tangan */ let P1 = null; const n = C.n, gl = G0.clone().applyMatrix4(I.copy(m).invert());
    if (C.bulat) { /* piring: dari arah tangannya sendiri ke tengah */ const d = pusat.clone().sub(gl); d.addScaledVector(V(...n), -d.dot(V(...n))); if (d.lengthSq() < 1e-6) d.set(...C.d[0]); d.normalize(); const R = Math.min(bs.x, bs.z) / 2, S0 = alam.S.clone().applyMatrix4(I.copy(m).invert()), u = pusat.clone().sub(S0), jauh = (v) => _w.copy(pusat).addScaledVector(v, -R - 0.06 * s / sk).distanceTo(S0) * sk > alam.jk * 0.95; u.addScaledVector(V(...n), -u.dot(V(...n))).normalize(); if (jauh(d)) { let lo = 0, hi = 1; for (let k = 0; k < 7; k++) { const q = (lo + hi) / 2; if (jauh(_v.copy(d).lerp(u, q).normalize())) lo = q; else hi = q; } d.lerp(u, hi).normalize(); } /* tepi yang tidak terjangkau: bergeser ke tepi yang lebih dekat bahu */ const e = pusat.clone().addScaledVector(d, -R); P1 = { e: e.toArray(), d: d.toArray() }; } else for (const d of C.d) { const ia = d.findIndex((v) => v), it = [0, 1, 2].find((i) => !d[i] && !n[i]), e = pusat.toArray(), im = n.findIndex((v) => v), lo = b.min.toArray()[it], hi = b.max.toArray()[it], mg = Math.min((hi - lo) / 2, 0.03 * s / sk), lt = C.lat || [lo + mg, hi - mg]; e[ia] = d[ia] > 0 ? b.min.toArray()[ia] : b.max.toArray()[ia]; { const x = gl.toArray()[it]; e[it] = C.sisi ? Math.sign(x || 1) * kl(Math.abs(x), ...C.sisi) : kl(x, lt[0], Math.max(lt[0], lt[1])); } if (C.m != null) e[im] = C.m * n[im]; const kurang = () => tt(e).addScaledVector(dir(d), -0.07 * s).distanceTo(alam.S) - 0.95 * alam.jk; if (!C.sisi && kurang() > 0) { /* tidak terjangkau: tangannya bergeser menyusuri tepi itu mendekati bahu */ const x0 = e[it], x1 = kl(_w.copy(alam.S).applyMatrix4(I.copy(m).invert()).toArray()[it], lt[0], Math.max(lt[0], lt[1])); let lo = 0, hi = 1; for (let k = 0; k < 7; k++) { const q = (lo + hi) / 2; e[it] = cm(x0, x1, q); if (kurang() > 0) lo = q; else hi = q; } e[it] = cm(x0, x1, hi); } const w = V(...e).distanceTo(gl) * sk - 0.04 * dir(d).dot(f) + 3 * Math.max(0, kurang()); /* tepi yang tidak terjangkau lengan dihindari */ if (!P1 || w < P1.w) P1 = { w, e, d, ia, it, im }; }
    const d = dir(P1.d), nn = dir(n), tg = nn.clone().cross(d), E = tt(P1.e), A = ambil(); /* tepi dan tebal yang sebenarnya di sekitar titik itu */ let e = 9, t0 = 9, t1 = -9; const L0 = []; for (let i = 0; i < A.length; i += 3) { _v.set(A[i] - E.x, A[i + 1] - E.y, A[i + 2] - E.z); if (Math.abs(_v.dot(tg)) > 0.02 * s) continue; const q = _v.dot(nn), p = _v.dot(d); if (C.m != null && Math.abs(q) > 0.03) continue; L0.push(p, q); if (p < e) e = p; } if (e > 1) return null; for (let i = 0; i < L0.length; i += 2) if (L0[i] < e + 0.034 * s) { t0 = Math.min(t0, L0[i + 1]); t1 = Math.max(t1, L0[i + 1]); }
    if (C.tebal) t1 = Math.min(t1, t0 + C.tebal * sk); { /* sisi jari ikut dilihat sampai sedalam ujung jarinya (piring yang perutnya turun) */ const dl = e + (jepitan(Math.min(0.056, (t1 - t0) / s)).dalam + 0.014) * s; for (let i = 0; i < L0.length; i += 2) if (L0[i] < dl) t0 = Math.min(t0, L0[i + 1]); } const { psi, tepi } = jepitan(Math.min(0.056, (t1 - t0) / s)), c = Math.cos(psi), q = Math.sin(psi), xa = d.clone().multiplyScalar(c).addScaledVector(nn, q), fy = d.clone().multiplyScalar(q).addScaledVector(nn, -c), fx = xa.clone().multiplyScalar(sg), fz = fx.clone().cross(fy);
    return jadi(E.addScaledVector(d, e).addScaledVector(nn, (t0 + t1) / 2).addScaledVector(xa, -tepi[0] * s).addScaledVector(fy, -tepi[1] * s).addScaledVector(fz, -0.012 * s), fy, fz);
  }
  if (C.jenis === 'papan') {
    const fz = dir(C.n), c = tt(pusat.toArray()); let d; if (C.d) { d = C.d.map(dir).sort((p, q) => _v.copy(c).sub(G0).dot(q) - _w.copy(c).sub(G0).dot(p))[0]; const y = tegak(y0.clone().add(f), fz); d.addScaledVector(y, 0.0); } else { d = tegak(c.clone().sub(G0), fz); const n = d.length(); d.multiplyScalar(1 / Math.max(0.03, n)).addScaledVector(tegak(f.clone().add(y0), fz), 0.3 + 0.7 * (1 - ha(kl(n / 0.05)))); } d.normalize(); const tg = fz.clone().cross(d), im = C.n.findIndex((v) => v), dasar = pusat.toArray(); dasar[im] = C.n[im] > 0 ? b.min.toArray()[im] : b.max.toArray()[im]; const D0 = tt(dasar), half = Math.hypot(bs.x, bs.y, bs.z) * sk / 2;
    const lat = kl(_v.copy(G0).sub(D0).dot(tg), -half * 0.6, half * 0.6) * (C.d ? 1 : 0), E = D0.clone().addScaledVector(tg, lat); let e = 9; const A = ambil(); for (let i = 0; i < A.length; i += 3) { _v.set(A[i] - E.x, A[i + 1] - E.y, A[i + 2] - E.z); if (Math.abs(_v.dot(tg)) > 0.05 * s || _v.dot(fz) > 0.04) continue; e = Math.min(e, _v.dot(d)); } if (e > 1) return null; const y = Math.max(e - 0.046 * s, -0.16);
    return geser(jadi(E.addScaledVector(d, y).addScaledVector(fz, -0.034 * s), d, fz), 1, -0.05);
  }
  if (C.jenis === 'sisi') {
    const kx = ke === 1 ? -1 : 1, K = b.clone().applyMatrix4(m), c = K.getCenter(V(0, 0, 0)), h = K.getSize(V(0, 0, 0)).multiplyScalar(0.5), fz = V(kx, 0, 0).addScaledVector(z0, 0.35).normalize(), fy = tegak(y0.clone().add(f), fz).normalize(), px = c.x - kx * (h.x + 0.04 * s), ty = Math.max(0, h.y - 0.05 * s), py = kl(G0.y, c.y - ty, c.y + ty);
    /* barang lebar: dipegang sedekat mungkin dengan badan supaya lengannya sampai */ const S = alam.S, z1 = S.z + Math.sqrt(Math.max(0, (alam.jk * 0.96) ** 2 - (px - S.x) ** 2 - (py - S.y) ** 2)), pz = kl(Math.min(G0.z, z1 + 0.05 * s), c.z - h.z * 0.75, c.z + h.z * 0.4), G1 = V(px, py, pz);
    return geser(jadi(G1.addScaledVector(fy, -0.06 * s).addScaledVector(fz, -0.034 * s), fy, fz), 1, -0.1);
  }
  if (C.jenis === 'jepit') { const r = C.r ?? Math.min(0.03, Math.max(0.006, (bs.x + bs.y + bs.z - Math.max(bs.x, bs.y, bs.z)) / 4)) * sk, c = tt(C.c || pusat.toArray()), fx = y0.clone().cross(z0); return jadi(c.clone().addScaledVector(fx, -sg * 0.028 * s).addScaledVector(y0, -(0.062 * s + 0.45 * r)).addScaledVector(z0, -(0.04 * s + 0.75 * r)), y0.clone(), z0.clone()); }
  return geser(jadi(H0.clone(), y0.clone(), z0.clone()), 1, C.zmin ?? -0.08, 0.12);
}

/** lengan bawah yang menembus barang: sikunya diputar mengelilingi garis bahu ke tangan sampai lengannya bebas (letak tangan tidak berubah). A = daftar titik barang di ruang tokoh */
function bebaskanSiku(or, i, c, awan, s) {
  const { S, E, H } = or.hitungLengan(i, c), ax = H.clone().sub(S).normalize(), c0 = S.clone().addScaledVector(ax, _v.copy(E).sub(S).dot(ax)), e1 = E.clone().sub(c0), rho = e1.length(); if (rho < 0.02) return; const luar = i ? 1 : -1, e2 = ax.clone().cross(e1), r = 0.046 * s + 0.003, En = V(0, 0, 0);
  const siku = (f) => En.copy(c0).addScaledVector(e1, Math.cos(f)).addScaledVector(e2, Math.sin(f)); /* arah putar: ke luar badan dan ke atas lebih disukai */ if (e2.x * luar + e2.y * 0.3 < 0) e2.negate();
  const kena = (f) => { siku(f); const dx = En.x - H.x, dy = En.y - H.y, dz = En.z - H.z, l2 = dx * dx + dy * dy + dz * dz, u0 = 0.05 * s / Math.sqrt(l2); let m = -9; for (const A of awan) for (let k = 0; k < A.length; k += 3) { const x = A[k] - H.x, y = A[k + 1] - H.y, z = A[k + 2] - H.z, u = Math.min(1, (x * dx + y * dy + z * dz) / l2); if (u < u0) continue; const d = r - Math.hypot(x - dx * u, y - dy * u, z - dz * u); if (d > m) m = d; } return m; };
  if (kena(0) <= 0) return; let best = [9, 0], jadi = null; for (const [ar, hrg] of [[1, 1], [-1, 1.35]]) for (let k = 1; k <= 18; k++) { const f = ar * k * 0.12, d = kena(f); if (d < best[0] - 0.004) best = [d, f]; if (d <= 0) { let a = f - ar * 0.12, b = f; for (let z = 0; z < 5; z++) { const q = (a + b) / 2; if (kena(q) <= 0) b = q; else a = q; } if (!jadi || Math.abs(b) * hrg < jadi[1]) jadi = [b, Math.abs(b) * hrg]; break; } }
  const f = jadi ? jadi[0] : best[1]; return { siku: siku(f).clone().sub(c0).normalize().toArray(), sisa: jadi ? 0 : best[0] };
}
const GAYA = { santai: 0.4, genggam: 1.45, pegang: 0.92, buka: 0.04 }, PAKSA = ['pegang', 'bawa', 'suguh', 'pamer', 'baca'], TUTUP = { gagang: [1.5, 1.55], lembar: [1.45, 1.4], papan: [0.5, 0.6], jepit: [1.35, 1.5], umum: [1.2, 1.2], sisi: [0.9, 0.9] };
/** hanya titik di sekitar jari dan jempol */
const saring = (Q, s) => { const r = new Float64Array(Q.length); let n = 0; for (let i = 0; i < Q.length; i += 3) if (Math.abs(Q[i]) < 0.105 * s && Q[i + 1] > -0.02 * s && Q[i + 1] < 0.16 * s && Q[i + 2] > -0.035 * s && Q[i + 2] < 0.085 * s) { r[n++] = Q[i]; r[n++] = Q[i + 1]; r[n++] = Q[i + 2]; } return r.subarray(0, n); };
/** dipanggil Orang.gambar sesudah badan berpose, sebelum lengan dipasang. Mengubah p.tk (letak, arah, sudut jari) dan, bila lengannya tidak sampai, letak barangnya. diam = barangnya tidak boleh dipindah */
export function genggam(or, p, diam = false) {
  if (mati || !or.brg) return; const brg = Object.entries(or.brg).filter(([n, g]) => g.visible && !BUKAN.includes(n)).flatMap(([n, g]) => { if (p.nmGerak !== 'buka_tutup') return [{ n, g }]; /* tangan kanan membuka tutupnya, tangan kiri memegang wadahnya */ if (g.userData._tutup === undefined) { g.userData._tutup = null; g.traverse((m) => { if (m.userData.tutupnya) g.userData._tutup = m; }); } const u = g.userData._tutup; return u ? [{ n: '#tutup', g: u }, { n, g, tanpa: u }] : [{ n, g }]; }); if (!brg.length) return; or.bawaan.updateWorldMatrix(true, false); const iw = or.g.matrixWorld.clone().invert(); for (const { g } of brg) { g.updateMatrix(); g.updateWorldMatrix(false, true); }
  const titik = (b, G, j) => { if (b.tanpa) b.tanpa.visible = false; const r = titikDekat(b.g, G, j, iw); if (b.tanpa) b.tanpa.visible = true; return r; }, pl = brg.some((b) => b.tanpa) ? ['#tutup', brg.filter((b) => b.tanpa).map((b) => b.n).join('|')] : PILIH[p.nmGerak], tugas = [0, 1].map((i) => {
    const c = p.tk[i]; if (!c || c.jari === 'tunjuk') return null; const q = or.tangan[i], s = q.s * (c.besar || 1), A = or.hitungLengan(i, c), G = A.H.clone().addScaledVector(A.fy, 0.072 * s).addScaledVector(A.fz, 0.028 * s), awan = new Map(brg.map((b) => [b, titik(b, G, 0.14 + 0.22 * s)])); let m = [9, null];
    for (const b of brg) { if (pl && !pl[i].split('|').includes(b.n)) continue; const w = awan.get(b); let d = 9; for (let k = 0; k < w.length; k += 3) d = Math.min(d, (w[k] - G.x) ** 2 + (w[k + 1] - G.y) ** 2 + (w[k + 2] - G.z) ** 2); d = Math.sqrt(d); if (d < m[0]) m = [d, b]; }
    return m[1] ? { i, c, q, s, d: m[0] / s, b: m[1], awan, G, sg: Math.sign(q.ib.position.x) || 1, f: A.H.clone().sub(A.E).normalize(), H: A.H, S: A.S, jk: or.d.lengan[0] + or.d.lengan[1], fy: A.fy, fz: A.fz } : null;
  }).map((x, i, S) => { if (!x) return null; const y = S[1 - i], paksa = (pl || PAKSA.includes(p.nmGerak)) && x.d < 0.24 && !(y && y.b === x.b && y.d < x.d - 0.05); x.w = paksa ? 1 : 1 - ha(kl((x.d - 0.11) / 0.06)); return x.w > 0.001 ? x : null; }).filter(Boolean); [0, 1].forEach((i) => { /* tangan yang tidak memegang: lengannya jangan menembus barang di tangan sebelah */ const c = p.tk[i]; if (!c || tugas.some((x) => x.i === i)) return; const s = or.tangan[i].s, A = or.hitungLengan(i, c), m = A.E.clone().lerp(A.H, 0.6), sk = bebaskanSiku(or, i, c, brg.map((b) => titik(b, m, 0.2 * s)), s); if (sk) p.tk[i] = { ...c, siku: sk.siku, arah: c.arah || A.fy.toArray() }; }); if (!tugas.length) return; const dua = tugas.length === 2 && tugas[0].b === tugas[1].b;
  /** letak tangan yang diinginkan; r.beda = kurangnya jangkauan lengan */
  const cari = (x) => {
    const { i, c, s, w, b, sg } = x, A = x.awan.get(b), C0 = (dua || p.nmGerak === 'suap') && caraUntuk(b.n, b.g).dua || caraUntuk(b.n, b.g), C = p.nmGerak !== 'letakkan' ? C0 : C0.jenis === 'lembar' && C0.d[0][1] === 1 ? { ...C0, d: [Yn] } : C0.jenis === 'papan' || C0.jenis === 'umum' ? S : C0; /* ditaruh: lengannya datang dari atas, jadi dijepit di tepi atasnya atau dipegang dari samping, tidak pernah dari bawah */ x.C = C; const ambil = () => A; let r = pasang(or, b.g, C, x, sg, s, ambil, i), H = x.H, fy = x.fy, fz = x.fz; if (r) {
      if (C.jenis !== 'jepit') { /* arah lengan berubah sesudah tangannya pindah: sekali lagi dengan arah yang baru */ const La = or.hitungLengan(i, { ...c, p: r.H.toArray(), arah: r.fy.toArray(), telapak: r.fz.toArray() }); r = pasang(or, b.g, C, { ...x, f: La.H.clone().sub(La.E).normalize() }, sg, s, ambil, i) || r; }
      H = r.H; fy = r.fy; fz = r.fz; if (w < 1) { H = x.H.clone().lerp(H, w); fy = x.fy.clone().lerp(fy, w).normalize(); fz = tegak(x.fz.clone().lerp(fz, w), fy).normalize(); } }
    const c2 = { ...c, p: H.toArray(), arah: fy.toArray(), telapak: fz.toArray() }, L2 = or.hitungLengan(i, c2); return { H, fy, fz, c2, L2, beda: L2.H.clone().sub(H) };
  };
  const pindah = (b, v) => { b.g.position.add(v); b.g.updateMatrix(); b.g.updateWorldMatrix(false, true); for (const x of tugas) { const A = x.awan.get(b); for (let k = 0; k < A.length; k += 3) { A[k] += v.x; A[k + 1] += v.y; A[k + 2] += v.z; } } };
  for (const x of tugas) { /* gelas bertelinga: diputar pada porosnya supaya telinganya tidak menusuk jari */ const C = caraUntuk(x.b.n, x.b.g); if (!C.telinga || dua) continue; const r = cari(x), g = x.b.g, ax = V(0, 1, 0).applyQuaternion(g.quaternion), a = tegak(V(...C.telinga).applyQuaternion(g.quaternion), ax), d = tegak(r.fz.clone().multiplyScalar(0.85).addScaledVector(r.fy, -0.55), ax), f = Math.atan2(_v.copy(a).cross(d).dot(ax), a.dot(d)); g.rotateY(f * x.w); g.updateMatrix(); g.updateWorldMatrix(false, true); for (const y of tugas) y.awan.set(x.b, titik(x.b, y.G, 0.14 + 0.22 * y.s)); }
  let hasil = tugas.map(cari); const kurang = () => hasil.some((r) => r.beda.lengthSq() > 1e-7); if (kurang()) { /* lengan tidak sampai: barangnya yang mendekat */
    if (dua) { const U = tugas[0].S.clone().add(tugas[1].S).sub(hasil[0].H).sub(hasil[1].H).normalize(); let g = 0; tugas.forEach((x, j) => { const a = x.S.clone().sub(hasil[j].H), R = x.jk * 0.99, n = a.dot(U), q = n * n - a.lengthSq() + R * R; if (a.length() > R) g = Math.max(g, q > 0 ? n - Math.sqrt(q) : n); }); if (!diam) pindah(tugas[0].b, U.multiplyScalar(kl(g, 0, 0.14))); /* sesudah didorong keluar badan (diam) barangnya tidak boleh kembali lagi */ hasil = tugas.map(cari); hasil.forEach((r) => { r.H = r.L2.H; }); }
    else tugas.forEach((x, j) => { if (hasil[j].beda.lengthSq() > 1e-7) { pindah(x.b, hasil[j].beda); hasil[j].H = hasil[j].L2.H; } });
  }
  tugas.forEach((x, j) => {
    const { q, s, w, sg, i, c } = x, { H, fy, fz, c2, L2 } = hasil[j], fx = fy.clone().cross(fz), jn = x.C.jenis; let Q = [...x.awan.values()].map((A) => keTangan(A, H, fx, fy, fz)); { const n = Q.reduce((a, b) => a + b.length, 0), r = new Float64Array(n); let k = 0; for (const a of Q) { r.set(a, k); k += a.length; } Q = r; }
    if (w < 1 || jn !== 'lembar') { const e = mundur(Q, s, sg, 0, -0.03); if (e > 0 && e < 0.09) { H.addScaledVector(fz, -e); Q = geserTitik(Q, 0, -e); } }
    let ruang = 0.045; for (let z = 0; z < 3; z++) { const sk = bebaskanSiku(or, i, { ...c2, p: H.toArray() }, [...x.awan.values()], s); if (!sk) break; c2.siku = sk.siku; if (sk.sisa <= 0.001 || jn === 'lembar' || ruang <= 0) break; /* masih menempel di lengan bawah: telapaknya merenggang sedikit */ const e = Math.min(ruang, sk.sisa * 1.15); ruang -= e; H.addScaledVector(fz, -e); Q = geserTitik(Q, 0, -e); } Q = saring(Q, s);
    const gy = GAYA[c.jari] ?? 0.4, m1 = cm(gy, TUTUP[jn][0], w), m2 = cm(gy * 0.95, TUTUP[jn][1], w), sudut = [0, 1, 2, 3].map((z) => tutupJari(Q, (z - 1.5) * 0.023 * s, s, m1, m2, 0.1));
    const ruas = sudut.flatMap(([a, b], z) => { const x0 = (z - 1.5) * 0.023 * s, u = V(x0, YP * s, 0), v = V(x0, (YP + Math.cos(a) * L1 * 0.85) * s, Math.sin(a) * L1 * 0.85 * s), o = V(x0, (YP + Math.cos(a) * 0.032) * s, Math.sin(a) * 0.032 * s), e = V(x0, o.y + Math.cos(a + b) * 0.023 * s, o.z + Math.sin(a + b) * 0.023 * s); return [[u, v, R1], [o, e, R2]]; }), jm = tutupJempol(Q, sg, s, ruas, jn);
    p.tk[i] = { ...c2, p: H.toArray(), sudut, jempol: putarJempol(jm), uj: Math.max(0.095 * s, ...ruas.map((k) => k[1].y + 0.012 * s)), barang: x.b.g };
  });
}
/** sesudah tahan() menggeser tangan dan barangnya: bila lengan tidak sampai, barangnya ikut mendekat supaya tetap pas di genggaman; barang yang dipegang dua tangan digenggam ulang di tempatnya yang baru */
export function susulkan(or, p) {
  const G = new Map(); p.tk.forEach((c, i) => { if (!c || !c.barang) return; const d = or.hitungLengan(i, c).H.sub(V(...c.p)), k = G.get(c.barang) || { n: 0, kurang: 0 }; k.n++; if (d.lengthSq() > 1e-7) { k.kurang++; k.d = d; k.c = c; } G.set(c.barang, k); });
  for (const [g, k] of G) if (k.kurang) { if (k.n > 1) return genggam(or, p, true); k.c.p = k.c.p.map((v, z) => v + k.d.getComponent(z)); g.position.add(k.d); }
}
