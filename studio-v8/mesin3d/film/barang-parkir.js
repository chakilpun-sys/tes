/**
 * Studio v8 — mesin3d/film/barang-parkir.js (modul browser)
 * Benda, hiasan, dan gerak parkiran pasar. Didaftarkan lewat barang-stok2.js.
 *   motor_parkir : motor bebek biasa tanpa muka untuk `letak`; L.warna, L.kardus = 1 joknya ditutup kardus, L.belok = setang (rad), L.no = angka di pelat. Dengan dari/ke/gerak rodanya berputar.
 *                  Penunggangnya: gerak "setir" dengan dari/ke/jalan yang sama, "rata": 1, dan hadap yang sama
 *   hias koran_topi / koran_muka : koran dibentangkan di atas kepala; koran_muka turun sampai menutup mata dan hidung
 *   hias saku_uang / saku_penuh  : saku celana Bapak yang menyembulkan uang
 */
import * as T from 'three';
import { kl, ha, cm, V, acak, kain, kilap, tekstur, alat } from './bahan.js';

const mulus = (u, a, b) => ha((u - a) / Math.max(1e-4, b - a)), L3 = (a, b, u) => a.map((v, i) => cm(v, b[i], u));
const HURUF = '"Archivo Black", Arial, sans-serif', B0 = { bayang: false, terima: false };

let texUang; const uangDua = () => texUang || (texUang = tekstur(480, 240, (q) => { q.fillStyle = '#AEB7BA'; q.fillRect(0, 0, 480, 240); q.fillStyle = 'rgba(255,255,255,.28)'; for (const x of [66, 414]) { q.beginPath(); q.arc(x, 126, 40, 0, 7); q.fill(); } q.strokeStyle = '#EEF3F3'; q.lineWidth = 9; q.strokeRect(16, 16, 448, 208); q.textAlign = 'center'; q.fillStyle = '#3E4A50'; q.font = `900 78px ${HURUF}`; q.fillText('2 RIBU', 240, 150); q.strokeStyle = 'rgba(50,60,66,.35)'; q.lineWidth = 4; q.beginPath(); q.moveTo(240, 0); q.lineTo(238, 240); q.stroke(); }));
/** gambar yang sama untuk muka belakang kertas, dibalik supaya tulisannya tidak terbaca terbalik */
const balik = (t) => { if (t.userData.balik) return t.userData.balik; const q = t.clone(); q.wrapS = T.RepeatWrapping; q.repeat.x = -1; q.needsUpdate = true; return (t.userData.balik = q); }, duaMuka = (A, geo, t, tepi, belakang = balik(t)) => { const g = A.grup(0, 0, 0), K = alat(g); K.pasang(geo, kain('', { map: t, tepi }), 0, 0, 0); K.pasang(geo, kain('', { map: belakang, tepi, sisi: T.BackSide }), 0, 0, 0); return g; };
const lembar = (A, w = 0.16, h = 0.08) => { const g = new T.PlaneGeometry(w, h, 14, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / w + 0.5) * Math.PI) * 0.006 + p.getY(i) * p.getY(i) * 0.5); g.computeVertexNormals(); return duaMuka(A, g, uangDua(), 0.3); };

/** motor bebek biasa: ukurannya sama dengan pencerita motor, jadi penunggangnya juga sama */
function motorParkir(K) {
  const G2 = '#3A3D44', B = [], bd = (m) => { B.push(m); return m; }, kr = '#C9D2D2', bs = '#8C9A9B';
  const roda = [0.56, -0.56].map((z) => { const g = K.grup(0, 0.25, z), A = alat(g); A.cincin(0.205, 0.048, '#2B2B2E', 0, 0, 0).rotation.y = Math.PI / 2; A.cincin(0.15, 0.012, kr, 0, 0, 0).rotation.y = Math.PI / 2; for (let i = 0; i < 4; i++) A.kapsul(0.006, 0.28, kr, 0, 0, 0, { seg: 6 }).rotation.x = i * Math.PI / 4; A.bola(0.04, bs, 0, 0, 0, [1.3, 1, 1], { seg: 12, seg2: 8 }); return g; });
  [-1, 1].forEach((k) => { K.kapsul(0.02, 0.36, bs, k * 0.075, 0.43, 0.5).rotation.x = -0.34; }); bd(K.bola(0.13, '#2F7FC4', 0, 0.48, 0.53, [0.75, 0.55, 1.5])); bd(K.bola(1, '#2F7FC4', 0, 0.72, 0.33, [0.2, 0.33, 0.13])); [-1, 1].forEach((k) => { K.bola(1, '#F1EADB', k * 0.19, 0.52, 0.3, [0.05, 0.28, 0.16]).rotation.x = -0.2; });
  K.kotak(0.17, 0.16, 0.6, 0.06, G2, 0, 0.36, 0.0); K.kotak(0.3, 0.05, 0.3, 0.02, G2, 0, 0.27, 0.06); [-1, 1].forEach((k) => K.kapsul(0.016, 0.1, '#2B2B2E', k * 0.19, 0.27, 0.05).rotation.set(0, 0, Math.PI / 2)); bd(K.bola(1, '#2F7FC4', 0, 0.53, -0.36, [0.15, 0.13, 0.42])); K.kotak(0.23, 0.09, 0.72, 0.045, '#33363C', 0, 0.665, -0.32); K.kotak(0.09, 0.05, 0.1, 0.02, '#D8322E', 0, 0.56, -0.8); K.kapsul(0.035, 0.42, kr, 0.14, 0.25, -0.45).rotation.x = Math.PI / 2 - 0.1;
  const S = K.grup(0, 0.98, 0.33), A = alat(S); bd(A.bola(1, '#2F7FC4', 0, 0, 0.03, [0.155, 0.125, 0.13])); A.bola(0.085, kilap('#FFF6DC', { halus: 90 }), 0, -0.012, 0.09, [1, 0.85, 0.72], { bayang: false }); [-1, 1].forEach((k) => { A.selang([[k * 0.1, 0.03, 0], [k * 0.22, 0.06, -0.03], [k * 0.36, 0.05, -0.13]], 0.014, bs, { seg: 12 }); A.kapsul(0.022, 0.08, '#2B2B2E', k * 0.33, 0.053, -0.105).rotation.set(0, k * 0.7, Math.PI / 2); A.selang([[k * 0.2, 0.05, -0.02], [k * 0.24, 0.2, -0.02]], 0.006, bs, { seg: 6 }); A.bola(0.05, kilap('#BFE6F5'), k * 0.25, 0.23, -0.02, [1.2, 0.85, 0.3]); A.bola(0.028, '#F6B73C', k * 0.165, -0.02, 0.09, null, { seg: 14, seg2: 10 }); });
  const st = K.kapsul(0.011, 0.26, bs, -0.15, 0.13, -0.02); st.rotation.set(0.25, 0, -0.42);
  const kd = K.grup(0, 0.716, -0.33), D = alat(kd); D.kotak(0.36, 0.012, 0.6, 0.004, '#C99A62', 0, 0, 0); [-1, 1].forEach((k) => { const q = D.kotak(0.012, 0.13, 0.58, 0.004, '#B98850', k * 0.186, -0.058, 0); q.rotation.z = k * 0.12; }); D.kotak(0.06, 0.004, 0.6, 0.001, '#E3C79A', 0, 0.007, 0, B0);
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 116; const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; let no0 = null; K.bidang(0.2, 0.09, kain('', { map: tx, tepi: 0 }), 0, 0.465, 0.76); const pb = K.bidang(0.17, 0.077, kain('', { map: tx, tepi: 0 }), 0, 0.47, -0.853); pb.rotation.y = Math.PI;
  const tulis = (no) => { if (no === no0) return; no0 = no; const q = cv.getContext('2d'); q.fillStyle = '#1E1E22'; q.fillRect(0, 0, 256, 116); q.strokeStyle = '#FFFFFF'; q.lineWidth = 5; q.strokeRect(6, 6, 244, 104); q.textAlign = 'center'; q.fillStyle = '#FFFFFF'; q.font = `900 54px ${HURUF}`; q.fillText('WARGA ' + no, 128, 78, 226); tx.needsUpdate = true; };
  K.g.userData.hidup = (L, u = 0) => { const w = kain((L && L.warna) || '#2F7FC4'); B.forEach((m) => { m.material = w; }); kd.visible = !!(L && L.kardus); S.rotation.y = (L && L.belok) || 0; st.visible = !(L && L.ke); tulis((L && L.no) || 1); let jr = 0; if (L && L.ke) { const [a, b] = L.gerak || [0, 0.8]; jr = Math.hypot(L.ke[0] - L.dari[0], L.ke[1] - L.dari[1]) * kl((u - a) / Math.max(0.01, b - a)) * (L.mundur ? -1 : 1); } roda.forEach((q) => { q.rotation.x = jr / 0.25; }); };
  K.g.userData.hidup({});
}

/** koran terbentang mengikuti garis samping [z, y]; lebar 0,46 m */
const texKoran = () => tekstur(460, 760, (q) => { q.fillStyle = '#F3EFE4'; q.fillRect(0, 0, 460, 760); q.textAlign = 'center'; q.fillStyle = '#2B2320'; for (const y of [0, 380]) { q.font = `900 62px ${HURUF}`; q.fillText('KABAR RT', 230, y + 372 - 30); q.fillRect(24, y + 268, 412, 5); q.fillStyle = 'rgba(50,45,40,.45)'; for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) if (k !== 1 || i > 5) q.fillRect(28 + k * 140, y + 30 + i * 25, 122, 9); q.fillStyle = 'rgba(70,64,58,.62)'; q.fillRect(168, y + 28, 122, 134); q.fillStyle = '#2B2320'; } q.strokeStyle = 'rgba(60,50,40,.28)'; q.lineWidth = 3; q.beginPath(); q.moveTo(230, 0); q.lineTo(230, 760); q.stroke(); });
let koranT; function koranKepala(or, garis, lipat) {
  const g = new T.Group(), K = alat(g), s = or.d.kepala.b / 0.215, C = new T.CatmullRomCurve3(garis.map(([z, y]) => V(0, y * s, z * s))), n = 40, G = new T.PlaneGeometry(0.46 * s, 1, 16, n), P = G.attributes.position, uv = G.attributes.uv;
  for (let i = 0; i < P.count; i++) { const f = 0.5 - P.getY(i), c = C.getPointAt(kl(f)), x = P.getX(i) / (0.23 * s), kr = 1 - Math.abs(f - 0.5) * 2; P.setXYZ(i, P.getX(i) * (1 - 0.03 * x * x * kr), c.y - (0.055 * kr + 0.004) * x * x * s, c.z - lipat * x * x * s * (f < 0.5 ? 1 : -1) * (1 - kr)); uv.setY(i, f); }
  G.computeVertexNormals(); koranT = koranT || texKoran(); duaMuka(K, G, balik(koranT), 0.35, koranT); return g;
}

/** saku tempel di celana pendek, paha kanan depan (menempel di tungkai, jadi ikut bergerak). n = banyaknya lembar yang menyembul */
function saku(or, n) {
  const g = new T.Group(), w = new T.Group(), kr = or.d.kaki[2]; g.add(w); g.userData.induk = or.kaki[0].a; /* tungkai: +y lokal ke bawah. Sakunya digambar tegak lalu dibalik, jadi +x di sini = kanan gambar bila dilihat dari depan */ w.rotation.set(Math.PI, 0, 0); const P = new T.Group(); w.add(P); P.rotation.y = -SERONG; P.position.y = -TURUN_SAKU; const K = alat(P), c = '#566B4C', tb = n > 2 ? 0.046 : 0.024, z = kr * 1.5;
  K.kotak(0.1, 0.1, tb, 0.011, c, 0, -0.05, z + tb / 2 - 0.004); K.kotak(0.106, 0.013, tb + 0.005, 0.005, '#42543A', 0, -0.003, z + tb / 2 - 0.003); for (let i = 0; i < n; i++) { const f = n > 1 ? i / (n - 1) : 0.6, q = K.grup(n > 2 ? (acak(i + 2) - 0.5) * 0.05 : 0.026, (n > 2 ? 0.012 : 0.036) + acak(i + 7) * 0.02, z + 0.004 + (tb - 0.01) * f), m = lembar(alat(q), 0.12, 0.06); m.rotation.z = Math.PI / 2 + (acak(i + 11) - 0.5) * (n > 2 ? 0.9 : -0.7); q.rotation.x = (n > 2 ? 0.22 : 0.36) + f * 0.3; } return g;
}
/** arah saku dari depan ke kanan badan (rad) dan jauhnya dari pangkal paha */
const SERONG = 0.6, TURUN_SAKU = 0.066;
export const HIAS_PARKIR = {
  koran_topi: (or) => koranKepala(or, [[0.4, 0.165], [0.3, 0.2], [0.17, 0.275], [0, 0.304], [-0.17, 0.262], [-0.268, 0.12], [-0.288, -0.03]], 0.02),
  koran_muka: (or) => koranKepala(or, [[0.292, -0.062], [0.288, 0.03], [0.268, 0.15], [0.17, 0.27], [0, 0.304], [-0.17, 0.262], [-0.268, 0.12], [-0.288, -0.03]], 0.03),
  saku_uang: (or) => saku(or, 1), saku_penuh: (or) => saku(or, 9)
};

export const BARANG_PARKIR = {
  motor_parkir: (K) => motorParkir(K),
  /** selembar uang dua ribu; titik nol di tepi bawahnya */
  uang_dua: (K) => { const g = K.grup(0, 0.045, 0); lembar(alat(g)); g.rotation.y = 0.05; },
  /** tumpukan belanjaan setinggi muka orang dewasa: dus, kotak, telur, kantong kertas berisi sayur. Alas di y = 0, tinggi 0.86 */
  belanja_tinggi: (K) => {
    K.kotak(0.35, 0.22, 0.28, 0.012, '#C99A62', 0, 0.11, 0); K.kotak(0.06, 0.002, 0.282, 0.001, '#E3C79A', 0, 0.2205, 0, B0); K.kotak(0.06, 0.1, 0.002, 0.001, '#E3C79A', 0, 0.17, 0.1405, B0); const a = K.grup(0.01, 0.221, 0), A = alat(a); a.rotation.y = 0.14; A.kotak(0.3, 0.15, 0.23, 0.016, '#2F8F8A', 0, 0.075, 0); A.kotak(0.304, 0.03, 0.234, 0.01, '#F6B73C', 0, 0.11, 0); const t = K.grup(-0.005, 0.372, 0), R = alat(t); t.rotation.y = -0.1; R.kotak(0.29, 0.03, 0.23, 0.012, '#B8AE9F', 0, 0.015, 0); for (let i = 0; i < 20; i++) R.bola(0.0235, i % 3 ? '#D9A06E' : '#E6B78A', -0.112 + (i % 5) * 0.056, 0.042, -0.084 + Math.floor(i / 5) * 0.056, [1, 1.2, 1], { seg: 14, seg2: 10 }); R.kotak(0.29, 0.012, 0.23, 0.005, '#C9A06A', 0, 0.075, 0);
    const k = K.grup(-0.055, 0.453, 0.0), Q = alat(k); k.rotation.y = 0.2; Q.kotak(0.17, 0.23, 0.13, 0.01, '#D8B27C', 0, 0.115, 0); Q.kotak(0.172, 0.012, 0.132, 0.004, '#C09A63', 0, 0.226, 0); for (let i = 0; i < 6; i++) { const q = Q.kapsul(0.0085, 0.2, i % 2 ? '#79B356' : '#5E9E45', -0.05 + i * 0.02, 0.29, -0.02 + (i % 3) * 0.02, { seg: 8 }); q.rotation.set((i % 3 - 1) * 0.12, 0, (i - 2.5) * -0.1); } [[0.045, 0.255, 0.02, '#D8322E'], [-0.03, 0.25, 0.035, '#E8842C']].forEach(([x, y, z, c]) => Q.bola(0.033, c, x, y, z)); const l = Q.kapsul(0.026, 0.14, '#F6E7B8', 0.062, 0.29, -0.035); l.rotation.z = -0.25;
    const b = K.grup(0.095, 0.453, 0.01), C = alat(b); C.bola(0.078, '#A9CF78', 0, 0.076, 0, [1, 0.96, 1]); for (let i = 0; i < 5; i++) { const q = C.bola(1, i % 2 ? '#8FBF4A' : '#9CC75E', Math.cos(i * 1.257) * 0.03, 0.07, Math.sin(i * 1.257) * 0.03, [0.062, 0.072, 0.062], { seg: 16, seg2: 12 }); q.rotation.y = i; } C.bola(0.05, '#B5476A', 0.0, 0.186, 0.004, [1, 0.92, 1]); C.bola(0.034, '#D8322E', 0.036, 0.19, 0.055);
  },
  /** bakul bambu berisi sayur sisa jualan; alas di y = 0 */
  bakul_sayur: (K) => { const m = kain('', { map: tekstur(256, 128, (q) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 8; j++) { q.fillStyle = (i + j) % 2 ? '#D9AA66' : '#C48F4B'; q.fillRect(i * 16, j * 16, 16, 16); } }, { ulang: [3, 1] }), tepi: 0.4 }); K.putar([[0, 0], [0.115, 0], [0.158, 0.13], [0.168, 0.138], [0.158, 0.146], [0.145, 0.136], [0.1, 0.02], [0, 0.02]], m, 0, 0, 0); K.bola(1, '#8A5A36', 0, 0.12, 0, [0.146, 0.02, 0.146]); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.03 + (i % 3) * 0.035, q = K.bola(1, ['#5E9E45', '#79B356', '#8FBF4A'][i % 3], Math.cos(a) * r, 0.165 + (i % 2) * 0.02, Math.sin(a) * r, [0.055, 0.03, 0.036], { seg: 16, seg2: 10 }); q.rotation.set(0, a, 0.5); } [[0.06, 0.05], [-0.07, 0.04], [0.0, -0.07]].forEach(([x, z], i) => K.kapsul(0.018, 0.09, i % 2 ? '#6B3F86' : '#E8842C', x, 0.175, z).rotation.set(1.2, i, 0.4)); },
  /** kursi plastik tukang parkir yang ditinggal: rompi oranye di sandarannya, kertas di dudukannya. L.tulisan (LIBUR) */
  kursi_parkir: (K) => {
    const c = '#2F7FC4'; K.kotak(0.4, 0.035, 0.38, 0.016, c, 0, 0.42, 0); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => { const q = K.kapsul(0.018, 0.38, c, a * 0.18, 0.205, b * 0.165); q.rotation.set(-b * 0.06, 0, a * 0.06); }); [-1, 1].forEach((k) => K.kapsul(0.017, 0.42, c, k * 0.175, 0.64, -0.185).rotation.x = -0.08); K.kotak(0.38, 0.16, 0.024, 0.011, c, 0, 0.79, -0.205);
    const o = kain('#F07A1E', { tepi: 0.6 }), p = kain('#F3F0C9', { nyala: 0.2, tepi: 0 }), R = K.grup(0, 0.9, -0.205), A = alat(R); [-1, 1].forEach((k) => { const d = A.kotak(0.17, 0.36, 0.022, 0.01, o, k * 0.092, -0.165, 0.032); d.rotation.x = -0.05; A.kotak(0.172, 0.028, 0.024, 0.004, p, k * 0.092, -0.21, 0.0355, B0).rotation.x = -0.05; A.kotak(0.03, 0.352, 0.024, 0.004, p, k * 0.11, -0.165, 0.034, B0).rotation.x = -0.05; }); A.kotak(0.37, 0.36, 0.02, 0.009, o, 0, -0.165, -0.03); A.kotak(0.37, 0.03, 0.082, 0.014, o, 0, 0.014, 0);
    const cv = document.createElement('canvas'); cv.width = 420; cv.height = 280; const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; let s0 = null; const kt = K.grup(0, 0.438, 0.05), Q = alat(kt); kt.rotation.x = -0.32; Q.kotak(0.32, 0.215, 0.008, 0.002, '#C99A62', 0, 0.108, 0); Q.bidang(0.314, 0.209, kain('', { map: tx, tepi: 0 }), 0, 0.108, 0.0048);
    K.g.userData.hidup = (L) => { const s = (L && L.tulisan) || 'LIBUR'; if (s === s0) return; s0 = s; const q = cv.getContext('2d'); q.fillStyle = '#E3C79A'; q.fillRect(0, 0, 420, 280); q.fillStyle = '#B4502C'; q.textAlign = 'center'; q.font = `900 44px ${HURUF}`; q.fillText('TUKANG PARKIR', 210, 92, 380); q.fillStyle = '#2B2320'; q.font = `900 108px ${HURUF}`; q.fillText(s, 210, 212, 380); tx.needsUpdate = true; }; K.g.userData.hidup({});
  }
};
export const LEBAR_PARKIR = { belanja_tinggi: 0.177, bakul_sayur: 0.155 };

export function gerakParkir({ GERAK, taruh, uk, santai }) {
  return {
    /** memandu motor keluar: tangan kanan mengayun "terus, terus", tangan kiri terentang. L.gaya = "stop" telapaknya menahan; L.jalan boleh */
    aba_aba(or, t, u, L, B) { const q = uk(or), h = or.d.kepala, w = L.jalan ? GERAK.jalan(or, t, u, L, B) : {}, s = Math.sin(t * 8.5), st = L.gaya === 'stop', y = q.S + 0.17 * q.k; return { ...w, tk: [st ? { p: [-h.a - 0.1 * q.k, y - 0.02, 0.2 * q.k + Math.sin(t * 3) * 0.004], jari: 'buka', arah: [0, 1, 0.12], telapak: [0, 0, 1], siku: [-0.9, -0.6, -0.2] } : { p: [-h.a - 0.1 * q.k, y + s * 0.02, 0.12 * q.k + s * 0.05], jari: 'rapat', arah: [0.08, 0.95, 0.1 + s * 0.55], telapak: [0.15, -0.1, -1], siku: [-0.9, -0.6, 0.1] }, { p: [q.B + 0.36 * q.k, q.S - 0.02 + (st ? 0 : s * 0.018), 0.1 * q.k], jari: 'buka', arah: [1, 0.06 + (st ? 0 : s * 0.12), 0.18], telapak: [0, 0.1, 1], siku: [0.4, -0.8, -0.4] }], badan: [0.03, st ? 0 : s * 0.03, st ? 0 : s * 0.02], kepala: [0, 0, st ? 0 : s * 0.03] }; },
    /** menyodorkan selembar uang (L.barang, bawaan uang_dua) dengan muka uangnya menghadap ke samping, jadi terbaca dari kamera di samping. L.sisi = -1 menghadap kanan orangnya */
    beri_uang(or, t, u, L) { const q = uk(or), k = q.k, m = L.mulai ?? 0, e = mulus(u, m, m + 0.4), p = L3([-q.B * 0.8, q.P + 0.1 * k, 0.2 * k], [-0.05 * k, q.S - 0.03 * k + (L.angkat || 0), 0.43 * k], e), g = Math.sin(t * 6) * 0.005 * e, sd = L.sisi ?? 1; taruh(or, L.barang || 'uang_dua', [p[0] + 0.02, p[1] - 0.03 + g, p[2] + 0.135], [0, sd * Math.PI / 2, 0]); return { tk: [{ p: [p[0], p[1] + g, p[2]], jari: 'pegang', arah: [0.12, 0.05, 1], telapak: [1, 0, 0], siku: [-0.8, -0.8, 0] }, santai(or, t)[1]], badan: [0.07 * e, 0, 0], kepala: [0.04, 0, 0.05 * e] }; },
    /** sama dengan `setir`, tetapi telapaknya di atas gagang setang dan jarinya melingkari gagang itu, tidak masuk ke dalamnya */
    setir_rapi(or, t, u, L, B) { const r = GERAK.setir(or, t, u, L, B), sk = or.d.skala || 1, j = or.d.lengan[2] / 0.05, a = V(0.62, -0.16, 0.77).normalize(), [maju, naik] = [0.047, 0.034]; return { ...r, tk: [-1, 1].map((k) => ({ p: [k * (0.33 - a.x * maju * j) / sk, (1.033 - a.y * maju * j + naik * j) / sk, (0.225 - a.z * maju * j) / sk], jari: 'genggam', arah: [k * a.x, a.y, a.z], telapak: [0, -1, -0.16], siku: [k * 0.9, -0.5, -0.2] })) }; },
    /** duduk di motor yang berhenti sambil makan: tangan kanan menyuap, tangan kiri tetap di setang. L.barang (bakwan) */
    setir_makan(or, t, u, L, B) { const r = GERAK.setir_rapi(or, t, u, L, B), n = L.barang || 'bakwan', c = GERAK.cemil(or, t, u, { ...L, barang: n }), a = 0.02, d = [0, -(r.turun || 0), r.mundur || 0], g = or.brg[n]; c.tk[0].p = c.tk[0].p.map((v, i) => v + d[i]); if (g) { g.position.y += d[1]; g.position.z += d[2]; g.updateMatrix(); } return { ...r, badan: [a, 0, 0], tk: [c.tk[0], r.tk[1]], kepala: c.kepala }; },
    /** menepuk saku celana kanan dari luar (pasangannya hias saku_uang/saku_penuh). L.mulai, L.kali = berapa tepukan (2), sesudahnya telapaknya menempel */
    tepuk_saku(or, t, u, L) { const q = uk(or), k = q.k, m = L.mulai ?? 0.05, e = mulus(u, m, m + 0.3), n = L.kali ?? 2, w = (u - m - 0.3) / 0.26, r = w > 0 && w < n ? Math.sin((w % 1) * Math.PI) : 0, sn = Math.sin(SERONG), cs = Math.cos(SERONG), tk = santai(or, t), j = 0.178 * k + r * 0.03 * k + (1 - e) * 0.05 * k; tk[0] = { p: L3(tk[0].p, [-(0.118 * k + j * sn), q.P + (0.018 + r * 0.008) * k, j * cs - 0.012 * k], e), jari: 'rapat', arah: [0.12 * e, -1, 0.06], telapak: [cm(1, sn, e), 0, -cs * e], siku: [-0.9, -0.2, -0.6] }; return { tk, badan: [0.02, -0.05 * e, -0.03 * e], kepala: [0.04 * e, 0, 0] }; }
  };
}
