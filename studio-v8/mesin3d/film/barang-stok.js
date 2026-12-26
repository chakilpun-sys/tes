/**
 * Studio v8 — mesin3d/film/barang-stok.js (modul browser)
 * Untuk cerita stok yang disunting ulang (26 Des 2026): "Cuma Beli Garam" (pencerita garam, bungkus gula yang mirip, kecap, sabun, catatan berminyak) dan "Bilang Bentar, Kena Denda" (tambahan celengan).
 * Semuanya barang/gerak baru; tanpa dipakai, gambar cerita lain sama persis.
 */
import * as T from 'three';
import { kl, ha, cm, acak, kain, kilap, tekstur, alat } from './bahan.js';

const mulus = (u, a, b) => ha((u - a) / Math.max(1e-4, b - a)), HURUF = '"Archivo Black", Arial, sans-serif', B0 = { bayang: false, terima: false };
const nilai = (v, u = 0, bawaan = 0) => (Array.isArray(v) ? cm(v[0], v[1], mulus(u, v[2] ?? 0, v[3] ?? 0.4)) : v ?? bawaan);
const pas = (q, s, x, y, lebar, z, warna) => { do { q.font = `900 ${z}px ${HURUF}`; z -= 2; } while (q.measureText(s).width > lebar && z > 12); q.textAlign = 'center'; q.fillStyle = warna; q.fillText(s, x, y + z * 0.37); };
const gambarKain = (w, h, lukis, o = {}) => kain('', { map: tekstur(w, h, lukis), tepi: 0.1, ...o });

// ------------------------------------------------------------------ bungkus garam dan gula: bentuknya sengaja kembar, cuma warna dan tulisannya beda
const RASA = { garam: ['#2F7FC4', '#1F4A7A', 'GARAM'], gula: ['#E2557F', '#8E1F3F', 'GULA'] };
/** satu bungkus plastik 17 x 22 x 7,5 cm; alas di y = 0, menghadap +z */
function bungkus(g, rasa) {
  const A = alat(g), [c, c2, s] = RASA[rasa], m = kilap('#FBFCFA', { halus: 60 }); A.kotak(0.17, 0.2, 0.075, 0.03, m, 0, 0.1, 0); A.kotak(0.162, 0.03, 0.012, 0.004, kilap(c, { halus: 60 }), 0, 0.21, 0); for (let i = 0; i < 9; i++) A.kotak(0.004, 0.024, 0.014, 0.001, c2, -0.068 + i * 0.017, 0.21, 0, B0);
  for (const k of [1, -1]) { const p = A.bidang(0.148, 0.064, gambarKain(444, 192, (q, w, h) => { q.fillStyle = c; q.beginPath(); q.roundRect(0, 0, w, h, 34); q.fill(); q.fillStyle = '#FFFDF4'; q.beginPath(); q.roundRect(16, 26, w - 32, h - 52, 26); q.fill(); pas(q, s, w / 2, h / 2, w - 90, 112, c2); }, { tepi: 0 }), 0, 0.043, k * 0.0382); p.material.transparent = true; if (k < 0) p.rotation.y = Math.PI; }
  return A;
}
/** kantong kertas berisi gorengan */
function kantongGorengan(A, x, y, z) { A.kotak(0.15, 0.15, 0.085, 0.012, '#C99A62', x, y + 0.075, z); A.bidang(0.12, 0.05, gambarKain(360, 150, (q, w, h) => { q.fillStyle = '#C99A62'; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(120,70,20,.35)'; for (let i = 0; i < 7; i++) { q.beginPath(); q.ellipse(acak(i) * w, acak(i + 9) * h, 14 + acak(i + 4) * 26, 12 + acak(i + 5) * 16, 0, 0, 7); q.fill(); } }, { tepi: 0 }), x, y + 0.06, z + 0.0432, B0); for (let i = 0; i < 7; i++) { const q = A.bola(1, i % 2 ? '#D9963A' : '#C27A2C', x - 0.048 + (i % 4) * 0.032, y + 0.158 + (i > 3 ? 0.022 : 0), z + (i % 2 ? 0.014 : -0.014), [0.032, 0.02, 0.024], { seg: 14, seg2: 10 }); q.rotation.z = i * 0.9; } }

export const PENCERITA_STOK = {
  /** sebungkus garam di warung. L.rasa = 'gula' jadi tetangganya yang mirip; L.loncat = 1 melompat-lompat kecil kegirangan; L.harga = 1 kartu harga di sampingnya; L.ikat = 1 diikat jadi satu dengan sekantong gorengan */
  garam(K, B) {
    const a = K.grup(), A = alat(a), gr = A.grup(), gl = A.grup(); bungkus(gr, 'garam'); bungkus(gl, 'gula');
    const hg = K.grup(-0.155, 0, 0.03); { const H = alat(hg); H.kotak(0.03, 0.02, 0.03, 0.004, '#8A5130', 0, 0.01, 0); const p = H.kotak(0.1, 0.062, 0.006, 0.004, '#FFD84D', 0, 0.05, 0); p.rotation.x = -0.12; const l = H.bidang(0.094, 0.056, gambarKain(282, 168, (q, w, h) => { q.fillStyle = '#FFE27A'; q.fillRect(0, 0, w, h); pas(q, '2.000', w / 2, h / 2, w - 30, 100, '#B8323F'); }, { tepi: 0 }), 0, 0.0505, 0.0042, B0); l.rotation.x = -0.12; }
    const ik = A.grup(); { const I = alat(ik); kantongGorengan(I, 0.166, 0, 0.004); const t = '#D8322E'; for (const y of [0.088, 0.096]) { I.selang([[-0.09, y, 0.03], [-0.02, y, 0.046], [0.09, y - 0.004, 0.05], [0.2, y, 0.052], [0.245, y, 0.03]], 0.0036, t); } [-1, 1].forEach((k) => { const q = I.cincin(0.017, 0.0045, t, 0.088 + k * 0.018, 0.096, 0.056); q.rotation.z = k * 0.5; I.selang([[0.088, 0.09, 0.057], [0.088 + k * 0.014, 0.07, 0.06], [0.088 + k * 0.02, 0.052, 0.056]], 0.0036, t); }); }
    B.hidup = (t, p) => { const v = p.rasa === 'gula', l = p.loncat || 0, s = Math.abs(Math.sin(t * 8.5)); gr.visible = !v; gl.visible = v; hg.visible = !!p.harga; ik.visible = !!p.ikat; a.position.y = s * 0.035 * l; a.rotation.z = Math.sin(t * 8.5) * 0.05 * l; a.scale.set(1, 1 + (s - 0.5) * 0.05 * l, 1); };
    return { induk: a, di: [0, 0.133, 0], surf: (x) => 0.0386 - Math.max(0, Math.abs(x) - 0.055) * 0.35, tinggi: 0.15, m: { ex: 0.037, ey: 0.018, rm: 0.0265, my: -0.032, lm: 0.026, kulit: '#DCE6EC', alis: { warna: '#1F4A7A', tebal: 0.0044, panjang: 0.036 }, bibir: '#1F4A7A', fase: 1.6 } };
  }
};
export const TINGGI_STOK = { garam: 0.15 };

/** tambahan untuk celengan: L.getar = bergetar (di atas ponsel yang berbunyi), L.penuh = 1 koin dan kerupuk menyembul dari lubangnya, L.remah = 1 remah kerupuk di kepalanya. Tanpa pilihan ini sama persis dengan celengan lama */
export function lengkapiCelengan(K, B) {
  const p = K.grup(0, 0, 0), A = alat(p), e = kilap('#E8BE4A', { halus: 90 }), koin = (x, y, z, rz, ry) => { const g = A.grup(x, y, z), q = alat(g).tabung(0.026, 0.026, 0.006, e, 0, -0.003, 0, { seg: 26 }); q.rotation.x = Math.PI / 2; g.rotation.set(0, ry, rz); };
  koin(-0.05, 0.345, -0.05, 0.3, 0.2); koin(0.058, 0.33, -0.055, -0.4, -0.3); koin(0.0, 0.385, -0.06, 0.05, 0.1); koin(0.102, 0.255, -0.05, -0.8, -0.4); koin(-0.1, 0.262, -0.05, 0.7, 0.5); for (const [x, y, z, r] of [[0.045, 0.4, -0.085, -0.3], [-0.062, 0.375, -0.09, 0.4]]) { const g = A.grup(x, y, z), G = alat(g); g.rotation.z = r; g.scale.setScalar(0.72); G.bola(1, '#FFF3D6', 0, 0, 0, [0.075, 0.075, 0.013]); for (let i = 0; i < 11; i++) { const a = i * 0.571; G.bola(1, '#FBE3B4', Math.cos(a) * 0.062, Math.sin(a) * 0.062, 0, [0.021, 0.021, 0.013], { seg: 10, seg2: 8 }); } }
  const r = K.grup(0, 0, 0), R = alat(r); for (let i = 0; i < 12; i++) { const a = i * 2.4, j = 0.02 + acak(i) * 0.055; R.kotak(0.012 + acak(i + 3) * 0.012, 0.005, 0.01, 0.002, i % 2 ? '#FFF3D6' : '#FBE3B4', Math.cos(a) * j, 0.27 + Math.sqrt(Math.max(0, 0.0082 - (j * 1.02) ** 2)) * 1.05, 0.035 + Math.sin(a) * j, B0).rotation.set(acak(i), a, acak(i + 5)); }
  p.visible = false; r.visible = false; B.hidup = (t, L) => { p.visible = !!L.penuh; r.visible = !!L.remah; const g = nilai(L.getar, L._u, 0); K.g.position.x = g ? Math.sin(t * 68) * 0.0035 * g : 0; if (g) K.g.rotation.z = Math.sin(t * 59) * 0.03 * g; };
}

export const BARANG_STOK = {
  bungkus_garam: (K) => { bungkus(K.g, 'garam'); },
  bungkus_gula: (K) => { bungkus(K.g, 'gula'); },
  /* gorengan sekantong; dan garam yang sudah diikat dengannya */
  kantong_gorengan: (K) => { kantongGorengan(K, 0, 0, 0); },
  kecap: (K) => { K.putar([[0, 0], [0.036, 0], [0.038, 0.006], [0.038, 0.13], [0.016, 0.175], [0.014, 0.2], [0, 0.2]], kilap('#3A1F16', { halus: 90 }), 0, 0, 0, { seg: 24 }); K.tabung(0.017, 0.017, 0.024, '#D8322E', 0, 0.196, 0, { seg: 18 }); const m = gambarKain(256, 128, (q, w, h) => { q.fillStyle = '#F6C445'; q.fillRect(0, 0, w, h); q.fillStyle = '#D8322E'; q.fillRect(0, 0, w, 14); q.fillRect(0, h - 14, w, 14); pas(q, 'KECAP', w / 2, h / 2, w * 0.62, 60, '#7A1F16'); }); K.pasang(new T.CylinderGeometry(0.0386, 0.0386, 0.072, 28, 1, true, -1.25, 2.5), m, 0, 0.068, 0, B0); },
  sabun: (K) => { K.kotak(0.13, 0.082, 0.05, 0.008, '#5DB28A', 0, 0.041, 0); K.bidang(0.12, 0.072, gambarKain(360, 216, (q, w, h) => { q.fillStyle = '#5DB28A'; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 9; i++) { q.beginPath(); q.arc(acak(i) * w, acak(i + 5) * h, 12 + acak(i + 2) * 22, 0, 7); q.fill(); } q.fillStyle = '#FFFDF4'; q.beginPath(); q.roundRect(24, 62, w - 48, 92, 40); q.fill(); pas(q, 'SABUN', w / 2, 108, w - 100, 76, '#23684A'); }), 0, 0.041, 0.0256, B0); },
  /* sebungkus kerupuk */
  kerupuk_bungkus: (K) => { for (let i = 0; i < 6; i++) { const g = K.grup(-0.035 + (i % 2) * 0.07, 0.05 + Math.floor(i / 2) * 0.055, -0.01 + (i % 2) * 0.02), G = alat(g); g.scale.setScalar(0.62); G.bola(1, '#FFF3D6', 0, 0, 0, [0.075, 0.06, 0.016]); for (let j = 0; j < 9; j++) { const a = j * 0.698; G.bola(1, '#F6D69A', Math.cos(a) * 0.062, Math.sin(a) * 0.048, 0, [0.021, 0.019, 0.015], { seg: 8, seg2: 6 }); } } K.kotak(0.17, 0.2, 0.075, 0.03, kilap('#E8F4F6', { tembus: 0.28, halus: 110 }), 0, 0.1, 0, { bayang: false }); K.kotak(0.15, 0.03, 0.01, 0.004, '#F08A2C', 0, 0.21, 0); },
  /* catatan belanja: tulisannya cuma GARAM; L.noda 0..1 = kena tangan berminyak sampai tulisannya hilang */
  catatan_garam: (K) => { const cv = document.createElement('canvas'); cv.width = 420; cv.height = 300; const q = cv.getContext('2d'), tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; let ada = -1; const g = new T.PlaneGeometry(0.21, 0.15, 10, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.cos(p.getX(i) * 14) * 0.007); g.computeVertexNormals(); K.pasang(g, kain('', { map: tx, sisi: T.DoubleSide, tepi: 0.1 }), 0, 0.075, 0);
    K.g.userData.hidup = (L, u) => { const v = Math.round(nilai((L || {}).noda, u, 0) * 20) / 20; if (v === ada) return; ada = v; q.fillStyle = '#FFFDF0'; q.fillRect(0, 0, 420, 300); q.fillStyle = 'rgba(70,120,190,.28)'; for (let i = 0; i < 5; i++) q.fillRect(0, 50 + i * 54, 420, 3); q.globalAlpha = 1 - v; pas(q, 'GARAM', 210, 150, 350, 120, '#2B3A7A'); q.globalAlpha = 1; if (v) { q.globalAlpha = v * 0.22; q.fillStyle = '#2B3A7A'; for (let i = 0; i < 6; i++) { q.beginPath(); q.ellipse(80 + i * 52, 150 + Math.sin(i * 2) * 20, 50, 15, 0.3, 0, 7); q.fill(); } q.globalAlpha = 1; for (let i = 0; i < 11; i++) { if (i / 11 > v) break; const x = 40 + acak(i + 2) * 340, y = 34 + acak(i + 21) * 232, r = 26 + acak(i + 8) * 40; q.fillStyle = 'rgba(214,160,50,.42)'; q.beginPath(); q.ellipse(x, y, r, r * 0.8, i, 0, 7); q.fill(); q.fillStyle = 'rgba(190,130,30,.25)'; q.beginPath(); q.ellipse(x, y, r * 0.8, r * 0.62, i, 0, 7); q.fill(); } } tx.needsUpdate = true; }; K.g.userData.hidup({}, 0); K.g.userData.lebaran = 1; },
  catatan_minyak: (K) => { BARANG_STOK.catatan_garam(K); K.g.userData.hidup({ noda: 1 }, 0); delete K.g.userData.hidup; delete K.g.userData.lebaran; },
  /* panci terbuka berisi sayur bening: bayam, wortel, jagung */
  panci_sayur: (K) => { const m = kilap('#D8452F', { halus: 60 }); K.putar([[0, 0], [0.108, 0], [0.122, 0.018], [0.126, 0.128], [0.132, 0.134], [0.122, 0.136], [0.116, 0.128], [0.112, 0.02], [0, 0.016]], m, 0, 0, 0); [-1, 1].forEach((k) => { K.selang([[k * 0.122, 0.1, -0.03], [k * 0.158, 0.104, -0.022], [k * 0.158, 0.104, 0.022], [k * 0.122, 0.1, 0.03]], 0.009, '#7A2A1C'); }); K.tabung(0.115, 0.115, 0.01, kilap('#E9D9A0', { halus: 90 }), 0, 0.103, 0); for (let i = 0; i < 22; i++) { const a = i * 2.4, r = Math.sqrt(acak(i)) * 0.095, x = Math.cos(a) * r, z = Math.sin(a) * r, j = i % 4; if (j === 0) { const w = K.tabung(0.017, 0.017, 0.009, '#F08A2C', x, 0.109, z, { seg: 14 }); w.rotation.set(0.25, i, 0.2); } else if (j === 1) K.bola(0.015, '#F6D24A', x, 0.114, z, [1, 0.7, 1.3], { seg: 10, seg2: 8 }); else { const d = K.bola(1, i % 3 ? '#3F8F3A' : '#5DAE47', x, 0.114, z, [0.032, 0.005, 0.017], { seg: 12, seg2: 8 }); d.rotation.set(acak(i + 4) * 0.4, i, 0.1); } } },
  /* mangkuk penuh koin hasil denda; titik nol = alas, lebar 24 cm */
  mangkuk_koin: (K) => { K.putar([[0, 0], [0.055, 0], [0.06, 0.008], [0.112, 0.07], [0.106, 0.072], [0.05, 0.016], [0, 0.014]], kilap('#3E7FC2', { halus: 70 }), 0, 0, 0); const e = kilap('#E8BE4A', { halus: 90 }), e2 = kilap('#D9A53A', { halus: 90 }); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt((i % 23) / 23) * 0.088, g = K.grup(Math.cos(a) * r, 0.062 + (i > 22 ? 0.026 : 0) + (1 - r / 0.09) * 0.026, Math.sin(a) * r), q = alat(g).tabung(0.021, 0.021, 0.005, i % 3 ? e : e2, 0, 0, 0, { seg: 20 }); void q; g.rotation.set((acak(i) - 0.5) * 1.1, i, (acak(i + 40) - 0.5) * 1.1); } },
  /* butir gula/garam yang sedang dituang: jatuh dari titik nol sejauh L.jatuh (0.3 m); L.mulai, L.selesai */
  butir_tuang: (K) => { const m = K.pasang(new T.BufferGeometry(), '#FFFFFF', 0, 0, 0); K.g.remove(m); const n = 90, M = new T.InstancedMesh(new T.BoxGeometry(0.006, 0.006, 0.006), kain('#FFFFFF', { tepi: 0, nyala: 0.3 }), n), X = new T.Matrix4(); M.frustumCulled = false; K.g.add(M); K.g.userData.hidup = (L, u) => { const j = L.jatuh ?? 0.3, a = L.mulai ?? 0, b = L.selesai ?? 99; for (let i = 0; i < n; i++) { const f = (u * 2.1 + acak(i)) % 1, t0 = u - f / 2.1, ada = t0 > a && t0 < b, r = 0.006 + f * 0.022; X.makeRotationY(i).setPosition(Math.cos(i * 2.4) * r * acak(i + 9), ada ? -f * f * j : -50, Math.sin(i * 2.4) * r * acak(i + 5)); M.setMatrixAt(i, X); } M.instanceMatrix.needsUpdate = true; }; K.g.userData.hidup({}, 0); }
};
/** boleh dibawa/diangkat dua tangan: setengah lebarnya (m) */
export const LEBAR_STOK = { bungkus_garam: 0.088, bungkus_gula: 0.088, kantong_gorengan: 0.08, mangkuk_koin: 0.115 };

export function gerakStok(GERAK, bantu) {
  const { santai, taruh, uk } = bantu; void santai;
  return {
    /** mengelap dua tangan dengan selembar kertas di depan perut: L.barang (bawaan catatan_minyak) */
    lap_tangan(or, t, u, L) { const q = uk(or), s = or.d.lengan[2] / 0.05, f = Math.sin(t * 11) * 0.03, y = q.S - 0.2 * q.k, z = or.d.badan[3][0] * 0.84 + (or.d.perut ? or.d.perut[0] : 0) + 0.2 * q.k; taruh(or, L.barang || 'catatan_minyak', [f * 0.3, y - 0.05, z + 0.045], [0.12, Math.sin(t * 11) * 0.12, Math.sin(t * 5.5) * 0.12]); return { tk: [-1, 1].map((k) => ({ p: [k * 0.05 * s + f * 0.4, y - k * f, z - 0.005], jari: 'rapat', arah: [-k * 0.55, 0.5, 0.5], telapak: [-k * 0.4, 0, 0.9], siku: [k, -0.45, -0.25] })), badan: [0.05, 0, 0], kepala: [0.05, 0, 0.03] }; },
    /** mengangkat satu barang tinggi-tinggi di samping kepala seperti piala: L.barang, L.mulai */
    angkat_piala(or, t, u, L) { const q = uk(or), d = or.d, m = L.mulai ?? 0, e = mulus(u, m, m + 0.28), l = Math.abs(Math.sin(t * 7)) * 0.03 * q.k * e, r = GERAK.pinggang(or, t), a = r.tk[0].p, b = [-d.kepala.a - 0.12 * q.k, q.S + (d.lengan[0] + d.lengan[1]) * 0.72 + l, 0.1 * q.k], p = a.map((v, i) => cm(v, b[i], e)); r.tk[0] = { p, jari: 'buka', arah: [-0.75, 0.25, 0.6], telapak: [0, 1, 0.1], siku: [-1, -0.2, 0.1] }; taruh(or, L.barang || 'bungkus_gula', [p[0] - 0.035, p[1] + 0.03, p[2] + 0.03], [0, 0, Math.sin(t * 7) * 0.05]); return { ...r, y: l * 0.6, badan: [-0.04 * e, 0, 0], kepala: [-0.05 * e, 0, 0.04 * e] }; },
    /** menutup mata dengan dua telapak, menghitung (petak umpet): L.intip = detik mengintip dari sela jari */
    tutup_mata(or, t, u, L) { const q = uk(or), d = or.d, h = d.kepala, ey = d.muka.ey ?? 0.02, z = or.B.depan(0.05, ey) + 0.075, e = L.intip != null ? mulus(u, L.intip, L.intip + 0.25) : 0, g = Math.sin(t * 5) * 0.012; return { tk: [-1, 1].map((k) => ({ p: [k * (0.075 + (k < 0 ? e * 0.07 : 0)) * (h.a / 0.2), q.H + ey - 0.05 - (k < 0 ? e * 0.03 : 0), z], jari: 'rapat', arah: [-k * 0.45, 0.9, -0.05], telapak: [0, 0, -1], siku: [k * 0.9, -0.55, 0.1] })), badan: [0.05, 0, 0], kepala: [0.06, g, g] }; }
  };
}
void kl;
