/**
 * Studio v8 — mesin3d/film/barang-cerita.js (modul browser)
 * Barang dan gerak untuk episode "Ibu Diam" (25 Des 2026): papan catatan, kertas dua muka, lap dari daster, mencatat, menunjukkan kertas, memegang pipi, mengelap, unjuk tangan.
 * Aturannya sama dengan gerak.js: fungsi murni waktu -> pose. Ruang tokoh: +z depan, tk[0] = tangan kanan (x negatif).
 */
import * as T from 'three';
import { kl, ha, cm, acak, V, kain, kilap, tekstur } from './bahan.js';

const nilai = (v, u, d, b = 0) => (Array.isArray(v) ? cm(v[0], v[1], ha((u - (v[2] ?? 0)) / Math.max(0.01, (v[3] ?? d) - (v[2] ?? 0)))) : v ?? b);
const tulis = (q, s, x, y, f, c, rata = 'center') => { q.font = f; q.fillStyle = c; q.textAlign = rata; q.fillText(s, x, y); };
const kertas = (q, W, H) => { q.fillStyle = '#FFFDF2'; q.fillRect(0, 0, W, H); q.strokeStyle = 'rgba(70,120,190,.22)'; q.lineWidth = 3; for (let y = 150; y < H - 20; y += 62) { q.beginPath(); q.moveTo(0, y); q.lineTo(W, y); q.stroke(); } q.strokeStyle = 'rgba(216,50,46,.35)'; q.beginPath(); q.moveTo(70, 0); q.lineTo(70, H); q.stroke(); };
/** muka depan kertas: jawaban Ibu, dengan gambar mulut yang sakit */
const sariawan = (q, W, H) => { kertas(q, W, H); tulis(q, 'IBU', 380, 240, '900 150px "Archivo Black"', '#2B3A67'); q.save(); q.translate(380, 400); q.rotate(-0.03); q.font = '900 118px "Archivo Black"'; const l = q.measureText('SARIAWAN').width, z = Math.min(1, 610 / l); q.scale(z, z); tulis(q, 'SARIAWAN', 0, 0, '900 118px "Archivo Black"', '#D8322E'); q.restore(); q.strokeStyle = '#2B3A67'; q.lineWidth = 13; q.lineCap = 'round'; q.beginPath(); q.arc(380, 680, 178, 0, 7); q.stroke(); for (const k of [-1, 1]) { q.beginPath(); q.moveTo(380 + k * 98, 610); q.lineTo(380 + k * 46, 640); q.lineTo(380 + k * 98, 668); q.stroke(); } q.beginPath(); q.arc(380, 812, 74, Math.PI * 1.12, Math.PI * 1.88); q.stroke(); q.strokeStyle = '#D8322E'; q.lineWidth = 11; for (let i = 0; i < 5; i++) { const a = -0.6 + i * 0.52, x = 470, y = 762; q.beginPath(); q.moveTo(x + Math.cos(a) * 34, y + Math.sin(a) * 34); q.lineTo(x + Math.cos(a) * 66, y + Math.sin(a) * 66); q.stroke(); } q.fillStyle = '#D8322E'; q.beginPath(); q.arc(464, 760, 17, 0, 7); q.fill(); };
/** muka belakang: daftar pengakuan serumah */
const DAFTAR = [['1. BAPAK', 'daster jadi lap motor'], ['2. KARIN', 'sandal jadi kapal'], ['3. ADIK', 'makan siang buat kucing'], ['4. JAM', 'telat lima menit']];
const daftar = (q, W, H) => { kertas(q, W, H); q.save(); q.translate(380, 118); q.rotate(-0.015); tulis(q, 'CATATAN IBU', 0, 0, '900 72px "Archivo Black"', '#D8322E'); q.fillStyle = '#D8322E'; q.fillRect(-250, 20, 500, 8); q.restore(); DAFTAR.forEach(([a, b], i) => { const y = 262 + i * 196; tulis(q, a, 96, y, '900 74px "Archivo Black"', '#2B3A67', 'left'); tulis(q, b, 98, y + 66, '45px "Poppins Bold"', '#4A3A34', 'left'); }); };
const muka = (f) => kain('', { map: tekstur(720, 1000, f), tepi: 0.1, nyala: 0.05, warnaNyala: '#FFFFFF' });
/** kain daster Ibu: hijau berbunga, sama dengan yang dipakainya */
const bungaDaster = (q) => { q.fillStyle = '#3F8F4F'; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 13; i++) { const x = (i % 4) * 70 + (Math.floor(i / 4) % 2) * 34 + 22, y = Math.floor(i / 4) * 66 + 30, c = ['#FFE3C7', '#F9C846', '#FFFFFF'][i % 3]; q.fillStyle = c; for (let k = 0; k < 5; k++) { q.beginPath(); q.arc(x + Math.cos(k * 1.257) * 13, y + Math.sin(k * 1.257) * 13, 10, 0, 7); q.fill(); } q.fillStyle = '#1F5A33'; q.beginPath(); q.arc(x, y, 7, 0, 7); q.fill(); } };

export const BARANG_CERITA = {
  /* papan catatan yang sedang ditulisi: kertas ke +z, titik nol = tengah kertas; punggungnya papan cokelat (isinya tidak kelihatan dari depan) */
  buku_ibu: (K) => { K.kotak(0.25, 0.32, 0.014, 0.008, '#B8573C', 0, 0, -0.01); K.bidang(0.226, 0.29, kain('', { map: tekstur(360, 460, (q) => { q.fillStyle = '#FFFDF2'; q.fillRect(0, 0, 360, 460); q.fillStyle = 'rgba(43,58,103,.55)'; for (let i = 0; i < 6; i++) q.fillRect(34, 60 + i * 44, 130 + acak(i) * 150, 9); }), tepi: 0.1 }), 0, -0.008, -0.0022); K.kotak(0.09, 0.03, 0.016, 0.006, kilap('#C9D2D2'), 0, 0.15, 0.002); const b = K.bidang(0.15, 0.062, kain('', { map: tekstur(300, 124, (q) => { q.fillStyle = '#FFE27A'; q.fillRect(0, 0, 300, 124); tulis(q, 'BELANJA', 150, 82, '900 52px "Archivo Black"', '#6B2216'); }), tepi: 0 }), 0, 0.02, -0.0178); b.rotation.y = Math.PI; },
  /* selembar kertas dua muka, tegak menghadap +z, titik nol = tengah. L.balik 0 = "IBU SARIAWAN" .. 1 = daftar (boleh [0, 1, mulai, selesai]) */
  kertas_ibu: (K) => { const g = K.grup(), w = 0.274, h = 0.38; K.bidang(w, h, muka(sariawan), 0, 0, 0.0012, { di: g, bayang: true }); K.bidang(w, h, muka(daftar), 0, 0, -0.0012, { di: g }).rotation.y = Math.PI; K.g.userData.hidup = (L, u, d) => { g.rotation.y = nilai(L.balik, u, d) * Math.PI; /* selagi dibalik kedua tangannya melepas sedikit ke samping, kertasnya berputar, lalu ditangkap lagi */ const r = Math.max(...[-0.13, -0.06, 0, 0.06, 0.13].map((e) => Math.abs(Math.sin(nilai(L.balik, u + e, d) * Math.PI)))); K.g.userData.dibalik = r > 0.002 ? [w / 2 + 0.045 * ha(kl(r * 2.5)), h / 2, 0.0012] : null; }; },
  /* lap dari daster bekas: terhampar lemas, titik nol = tengah atas */
  lap_daster: (K) => { const g = new T.PlaneGeometry(0.32, 0.27, 18, 15); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setXYZ(i, x * (1 - r * 0.5) + Math.sin(z * 21) * 0.008, -Math.pow(Math.max(0, r - 0.05), 1.5) * 0.9 + Math.sin(x * 34 + z * 12) * 0.009 * Math.min(1, r * 9), z * (1 - r * 0.4) + Math.sin(x * 19) * 0.01); } g.computeVertexNormals(); K.pasang(g, kain('', { map: tekstur(256, 256, bungaDaster), sisi: T.DoubleSide, tepi: 0.4 })); }
};

const mulus = (u, a, b) => ha((u - a) / Math.max(1e-4, b - a)), L3 = (a, b, u) => a.map((v, i) => cm(v, b[i], u)), Y = V(0, 1, 0);
export function gerakCerita({ GERAK, taruh, uk, santai }) {
  return {
    /** menulis di papan catatan yang dipegang tangan kiri (berdiri, atau duduk dengan sambil: 'catat'). L.henti = berhenti menulis dan mengangkat muka (untuk melirik orang) */
    catat(or, t, u, L) {
      const q = uk(or), a = 0.8, n = V(0, Math.sin(a), -Math.cos(a)), at = V(0, Math.cos(a), Math.sin(a)), c = V(0.03, q.S - 0.23 * q.k, 0.335 * q.k), g = taruh(or, 'buku_ibu', c.toArray()); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(-1, 0, 0), at, n)); g.scale.setScalar(Math.min(1, 0.4 + q.k * 0.6));
      const s = L.henti ? 0.1 : Math.sin(t * 12.5) * 0.35 + Math.sin(t * 1.9) * 0.65, d = V(-0.32, 0.72, -0.5).normalize(), tip = c.clone().addScaledVector(n, 0.012).addScaledVector(at, 0.035 - (L.henti ? 0 : ((t * 0.35) % 1) * 0.06)).add(V(s * 0.055, L.henti ? 0.03 : 0, 0)), w = tip.clone().addScaledVector(d, 0.05).add(V(-0.05, -0.016, -0.035)), pn = taruh(or, 'pensil', tip.clone().addScaledVector(d, 0.027).toArray()); pn.quaternion.setFromUnitVectors(Y, d);
      return { tk: [{ p: w.toArray(), jari: 'pegang', arah: [0.45, -0.1, 0.9], telapak: [0.35, -0.9, 0.1], siku: [-1, -0.5, -0.2] }, { p: [c.x + 0.115 * q.k, c.y - 0.055, c.z - 0.045], jari: 'santai', arah: [-0.5, 0.25, 0.85], telapak: [-0.2, 0.9, -0.3], siku: [0.9, -0.6, -0.2] }], badan: [0.05, 0, 0], kepala: [L.henti ? 0.02 : 0.34, 0, 0] };
    },
    /** mengangkat kertas dua muka dengan dua tangan, muka kertas ke depan. L.mulai, L.balik = [0, 1, mulai, selesai] membaliknya */
    tunjukkan(or, t, u, L) { const q = uk(or), m = L.mulai ?? 0, e = mulus(u, m, m + 0.4), y = cm(q.S - 0.36 * q.k, q.S - 0.17 * q.k, e) + Math.sin(t * 1.7) * 0.003, z = 0.345 * q.k, g = taruh(or, 'kertas_ibu', [0, y - (1 - e) * 0.05, z], [cm(-1.35, -0.1, e), 0, 0]); /* sebelum diangkat kertasnya rebah, tulisannya belum terbaca */ g.userData.hidup(L, u, 99); return { tk: [-1, 1].map((k) => ({ p: [k * 0.115, y - cm(0.09, 0.215, e), z - cm(0.16, 0.055, e)], jari: 'pegang', arah: [-k * 0.55, 0.75, 0.35], telapak: [-k * 0.5, 0.2, 0.85], siku: [k * 0.9, -0.7, -0.2] })), badan: [-0.02, 0, 0] }; },
    /** telapak kanan menempel di pipi (sakit gigi, sariawan) */
    pegang_pipi(or, t, u, L) { const q = uk(or), d = or.d.kepala, e = mulus(u, L.mulai ?? 0, (L.mulai ?? 0) + 0.3), tk = santai(or, t), g = Math.sin(t * 2.2) * 0.004; tk[0] = { p: L3(tk[0].p, [-d.a * 0.62, q.H - d.h * 0.84 + g, d.b * 0.8 + 0.05], e), jari: 'santai', arah: [-0.3, 0.95, -0.1], telapak: [0.55, 0.1, -0.8], siku: [-0.75, -0.8, 0.25] }; tk[1] = { p: L3(tk[1].p, [-0.1 * q.k, q.S - 0.2 * q.k, 0.25 * q.k], e), jari: 'santai', arah: [-1, 0.1, 0], telapak: [0, 1, 0], siku: [0.8, -0.7, 0.1] }; return { tk, kepala: [0.03, 0, -0.1 * e] }; },
    /** mengelap permukaan mendatar: L.sasaran = tengah bidang yang dilap (dunia; bawaan di depan dadanya), L.jauh = lebar ayunan (m). Memakai raih, jadi tangan selalu sampai */
    lap(or, t, u, L, B) { const j = L.jauh ?? 0.07, q = uk(or), s = L.sasaran || [-0.1 * q.k, q.S - 0.16 * q.k, or.d.badan[3][0] * 0.84 + (or.d.perut ? or.d.perut[0] : 0) + 0.24 * q.k]; return GERAK.raih(or, t, u, { mulai: -1, lama: 0.1, condong: L.sasaran ? 0.28 : 0.12, barang: 'lap_daster', arahBarang: [0, 0, 0.001], ...L, sasaran: [s[0] + Math.sin(t * 7) * j, s[1], s[2] + Math.cos(t * 7) * j * 0.6] }, L.sasaran ? B : { ...B, keRuang: (p) => p }); },
    /** mengacungkan tangan seperti di kelas (mengaku) */
    unjuk(or, t, u, L) { const q = uk(or), d = or.d.kepala, m = L.mulai ?? 0, e = mulus(u, m, m + 0.22), tk = santai(or, t), g = Math.sin(t * 8) * 0.012 * e; tk[0] = { p: L3(tk[0].p, [-d.a - 0.13 * q.k + g, q.S + (or.d.lengan[0] + or.d.lengan[1]) * 0.78, 0.04], e), jari: 'buka', arah: [-0.05, 1, 0.05], telapak: [0, 0, 1], siku: [-1, -0.2, 0] }; return { tk, badan: [0, 0, 0.03 * e], kepala: [-0.04 * e, 0, 0.04 * e] }; }
  };
}
void kl;
