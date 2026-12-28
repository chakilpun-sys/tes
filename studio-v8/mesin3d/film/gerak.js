/**
 * Studio v8 — mesin3d/film/gerak.js (modul browser)
 * Perbuatan tokoh. Tiap gerak = fungsi murni waktu -> pose badan + barang yang dipegang. Ruang tokoh: +z depan, tangan [0] = kanan (x negatif).
 */
import * as T from 'three';
import { kl, ha, cm, V, kain, kilap, alat, tekstur } from './bahan.js';
import { BARANG_LAGI, gerakLagi } from './gerak-lagi.js';
import { BARANG_TEMPAT } from './barang-lagi.js';
import { BARANG_KIPAS, gerakKipas } from './barang-kipas.js';
import { BARANG_CERITA, gerakCerita } from './barang-cerita.js';
import { BARANG_LEBARAN } from './barang-lebaran.js';
import { BARANG_HIDANG } from './barang-hidang.js';
import { BARANG_ISI_RUMAH } from './barang-isi-rumah.js';
import { gerakIsiRumah } from './gerak-isi-rumah.js';
import { gerakLebaran } from './gerak-lebaran.js';
import { BARANG_PAHLAWAN, gerakPahlawan } from './barang-pahlawan.js';
import { BARANG_RAKET, gerakRaket } from './barang-raket.js';
import { BARANG_TELINGA, gerakTelinga } from './barang-telinga.js';
import { BARANG_KEJADIAN, gerakKejadian } from './kejadian.js';
import { BARANG_KEBUN, gerakKebun } from './barang-kebun.js';
import { BARANG_REMOT, gerakRemot } from './barang-remot.js';
import { BARANG_STOK, gerakStok } from './barang-stok.js';
import { BARANG_STOK2, gerakStok2 } from './barang-stok2.js';

const mulus = (u, a, b) => ha((u - a) / Math.max(1e-4, b - a));
const L3 = (a, b, u) => a.map((v, i) => cm(v, b[i], u));
/** barang di tangan, dibuat sekali per tokoh */
const BARANG = {
  sapu: (K) => { K.kapsul(0.012, 1.02, '#C9964F', 0, 0.55, 0); K.putar([[0.02, 0], [0.05, -0.05], [0.115, -0.27], [0.1, -0.275], [0, -0.22]], '#D9A441', 0, 0.06, 0, { seg: 18 }).scale.z = 0.45; K.cincin(0.036, 0.012, '#B8573C', 0, 0.03, 0).rotation.x = Math.PI / 2; },
  hp: (K) => { K.kotak(0.075, 0.145, 0.011, 0.01, '#2B2F3A', 0, 0.05, 0); K.bidang(0.064, 0.128, new T.MeshBasicMaterial({ color: '#BFE4FF' }), 0, 0.05, -0.0062).rotation.y = Math.PI; K.bola(0.011, '#E2574C', 0.02, 0.1, 0.007, [1, 1, 0.4]); },
  botol: (K) => { K.putar([[0, 0], [0.036, 0.004], [0.038, 0.15], [0.034, 0.18], [0.015, 0.22], [0.015, 0.256], [0, 0.256]], kilap('#BFE6F5', { tembus: 0.85 }), 0, -0.1, 0, { seg: 20 }); },
  tepung: (K) => { const m = kain('', { map: tekstur(256, 256, (q) => { q.fillStyle = '#F7F1E2'; q.fillRect(0, 0, 256, 256); q.fillStyle = '#3E6FA8'; q.fillRect(0, 70, 256, 90); q.fillStyle = '#FFFDF4'; q.font = '900 46px "Archivo Black"'; q.textAlign = 'center'; q.fillText('TEPUNG', 128, 132); }), tepi: 0.2 }); K.kotak(0.15, 0.2, 0.09, 0.02, m, 0, 0.0, 0); K.kotak(0.13, 0.02, 0.07, 0.008, '#FFFFFF', 0, 0.1, 0); },
  potong: (K) => { const s = new T.Shape(); s.moveTo(0, 0); s.lineTo(0.125, -0.045); s.lineTo(0.125, 0.045); s.lineTo(0, 0); const e = (d, c, y) => { const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.rotateX(-Math.PI / 2); K.pasang(g, c, -0.07, y, 0); }; e(0.034, '#8A4B2B', -0.03); e(0.01, '#F6E3BE', 0.004); e(0.032, '#8A4B2B', 0.014); e(0.012, '#6B3A22', 0.046); K.bola(0.014, '#D8322E', 0.03, 0.07, 0); },
  kotak: (K) => { const m = kain('#F7F1E2'); K.kotak(0.36, 0.17, 0.36, 0.012, m, 0, 0, 0); K.kotak(0.37, 0.05, 0.37, 0.012, '#E9A0A8', 0, 0.075, 0); K.kotak(0.375, 0.02, 0.05, 0.006, '#B8323F', 0, 0.095, 0); K.kotak(0.05, 0.02, 0.375, 0.006, '#B8323F', 0, 0.095, 0); [-1, 1].forEach((k) => { const q = K.cincin(0.036, 0.011, '#B8323F', k * 0.036, 0.125, 0); q.rotation.y = 0.5 * k; }); },
  dompet: (K) => { [-1, 1].forEach((k) => { const q = K.grup(k * 0.052, 0, 0); q.rotation.y = -k * 0.35; K.kotak(0.108, 0.08, 0.01, 0.006, '#6B3A22', 0, 0, 0, { di: q }); K.kotak(0.094, 0.066, 0.006, 0.004, '#C08A5A', 0, 0, 0.005, { di: q }); K.kotak(0.09, 0.03, 0.006, 0.003, '#8A5231', 0, -0.016, 0.009, { di: q }); }); }
};
Object.assign(BARANG, BARANG_LAGI, BARANG_KIPAS, BARANG_CERITA, BARANG_PAHLAWAN, BARANG_RAKET, BARANG_TELINGA, BARANG_KEBUN, BARANG_REMOT, BARANG_STOK);
Object.assign(BARANG, BARANG_KEJADIAN);
Object.assign(BARANG, BARANG_TEMPAT);
Object.assign(BARANG, BARANG_LEBARAN, BARANG_HIDANG, BARANG_ISI_RUMAH, BARANG_STOK2);
/** barang lepas (tidak dipegang) untuk ditaruh di tempat */
/** awalan 'rebah_' = berbaring datar, 'taruh_' = tegak; keduanya dasarnya pas menempel di y 0 (tidak tenggelam, tidak melayang) */
export const buatBarang = (nama) => { const g = new T.Group(), m = /^(rebah|taruh)_(.+)$/.exec(nama); if (!m) { BARANG[nama](alat(g)); return g; } const d = new T.Group(); BARANG[m[2]](alat(d)); if (m[1] === 'rebah') d.rotation.x = -Math.PI / 2; d.updateMatrixWorld(true); d.position.y = -new T.Box3().setFromObject(d, true).min.y; g.add(d); Object.assign(g.userData, d.userData); /* barang yang bisa berubah (isi, buka, getar) tetap hidup */ return g; };
export const NAMA_BARANG = Object.keys(BARANG);
export function barang(or, nama) { or.brg = or.brg || {}; if (!or.brg[nama]) { const g = new T.Group(); if (BARANG[nama]) BARANG[nama](alat(g)); else { const d = buatBarang(nama); g.add(d); Object.assign(g.userData, d.userData); } g.userData.skala0 = g.scale.clone(); or.bawaan.add(g); or.brg[nama] = g; } return or.brg[nama]; }
export const sembunyikan = (or) => Object.values(or.brg || {}).forEach((g) => { g.visible = false; });
const taruh = (or, nama, p, r = [0, 0, 0]) => { const g = barang(or, nama); g.visible = true; g.position.set(...p); g.rotation.set(...r); g.scale.copy(g.userData.skala0); /* gerak sebelumnya bisa meninggalkannya mengecil (baju dilipat) */ return g; };

/** ukuran tokoh: S = tinggi bahu, H = pusat kepala, B = lebar bahu, P = panggul */
/** telapak miring `a` radian bertumpu di ujung jari (a > 0) atau di tumit (a < 0), bukan menembus lantai: setinggi apa mata kaki harus naik (ruang tokoh); i = 0 kanan, 1 kiri */
export const naikTumpu = (or, i, a) => { const s = or.d.kaki[2] / 0.066, al = or.o.alas && or.o.alas[i], [depan, tumit, tb] = al ? [0.188, 0.09, 0.08] : [0.163, 0.072, a > 0 ? 0.033 : 0.05]; return Math.max(0, (a > 0 ? depan : tumit) * Math.sin(Math.abs(a)) - tb * (1 - Math.cos(a))) * s; };
const uk = (or) => { const d = or.d; return { S: d.panggul + d.bahu[1], H: d.panggul + d.leher + d.kepala.h * 0.9, B: d.bahu[0], P: d.panggul, k: d.panggul / 0.62, h: d.kepala.h, z: (d.badan[3] || d.badan[2])[0] }; };
const santai = (or, t) => { const q = uk(or), a = Math.sin(t * 1.7 + or.fase) * 0.006; return [{ p: [-q.B - 0.06, q.P - 0.03 + a, 0.05] }, { p: [q.B + 0.06, q.P - 0.03 - a, 0.05] }]; };

export const GERAK = {
  diam: (or, t) => ({ tk: santai(or, t) }),
  /** jalan: L.dari -> L.ke dalam selang L.jalan (detik awal, akhir); jinjit = mengendap */
  jalan(or, t, u, L) {
    const q = uk(or), a = L.dari || L.di, b = L.ke || L.di, [t0, t1] = L.jalan || [0, 99], w = kl((u - t0) / Math.max(0.01, t1 - t0)), e = L.rata ? w : cm(w, ha(w), 0.5), x = cm(a[0], b[0], e), z = cm(a[1], b[1], e), jr = Math.hypot(b[0] - a[0], b[1] - a[1]) * e, st = (L.langkah || 0.62) * q.k, f = jr / (st * (or.d.skala || 1)) * Math.PI * 2, gr = w > 0 && w < 1 ? Math.min(1, Math.min(w, 1 - w) * 8) : 0, jj = L.jinjit ? 1 : 0, [k1, k2, kr] = or.d.kaki, tegak = jj ? 0 : Math.max(0, Math.min(0.018 * q.k, k1 + k2 - q.P + 0.034 + 0.83 * kr)); /* tegak: pinggul naik sedikit supaya lutut belakang tidak terlalu menekuk, sejauh kaki sampai ke lantai */ const kk = [-1, 1].map((k, i) => { const p = f + i * Math.PI, angkat = (jj ? 0.42 : 0) + -Math.sin(p) * 0.3 * gr; return { p: [k * 0.085 * q.k * (jj ? 0.7 : 1), Math.max(0, Math.cos(p)) * (jj ? 0.15 : 0.085) * gr * q.k + naikTumpu(or, i, angkat), Math.sin(p) * st * 0.3 * gr], angkat }; });
    const s = Math.sin(f) * gr, tk = jj ? [{ p: [-q.B - 0.03, q.S - 0.06 + Math.cos(f) * 0.02, 0.24], jari: 'santai', arah: [0.1, 0.35, 1], telapak: [0, -1, 0.2] }, { p: [q.B + 0.03, q.S - 0.06 - Math.cos(f) * 0.02, 0.24], jari: 'santai', arah: [-0.1, 0.35, 1], telapak: [0, -1, 0.2] }] : [{ p: [-q.B - 0.07, q.P + 0.0 + Math.abs(s) * 0.03, 0.05 - s * 0.2 * q.k] }, { p: [q.B + 0.07, q.P + 0.0 + Math.abs(s) * 0.03, 0.05 + s * 0.2 * q.k] }];
    return { x, z, tk, kaki: kk, turun: (jj ? 0.055 : 0.012) * q.k * (0.4 + gr * 0.6) - (Math.abs(Math.cos(f)) * 0.018 + tegak) * gr, badan: [jj ? 0.24 : 0.04 * gr, s * 0.1, Math.cos(f) * 0.03 * gr], kepala: [jj ? -0.16 : 0, 0, 0], jalan: gr };
  },
  /** tunjuk: L.arahTunjuk = titik dunia */
  tunjuk(or, t, u, L, B) { const q = uk(or), m = L.mulai ?? 0.12, e = ha((u - m) / 0.22), lb = 1 + Math.sin(kl((u - m) / 0.4) * Math.PI) * 0.06, i = L.tangan === 'kiri' ? 1 : 0, k = i ? 1 : -1, tg = B.keRuang(L.arahTunjuk || [0, 1, 1]), S = [k * q.B, q.S, 0], v = V(tg[0] - S[0], tg[1] - S[1], tg[2] - S[2]).normalize().multiplyScalar((or.d.lengan[0] + or.d.lengan[1]) * 0.97 * lb), tk = santai(or, t), r = tk[i].p, atas = [k * (q.B + 0.12), q.S + 0.12, 0.16], p1 = [S[0] + v.x, S[1] + v.y, S[2] + v.z], p = e < 0.5 ? L3(r, atas, e * 2) : L3(atas, p1, e * 2 - 1); tk[i] = { p, jari: e > 0.35 ? 'tunjuk' : 'santai', telapak: [0, -1, 0], siku: [k * 0.4, -0.6, -0.4] }; if (L.lain === 'pinggang') tk[1 - i] = GERAK.pinggang(or, t).tk[1 - i]; return { tk, badan: [0.02, k * -0.12 * e, 0] }; },
  pinggang(or, t) { const q = uk(or), w = q.z * 0.96 + 0.02; return { tk: [-1, 1].map((k) => ({ p: [k * w, q.P + 0.12 * q.k, 0.07], jari: 'genggam', siku: [k, 0, -0.35], arah: [-k * 0.7, -0.35, 0.5], telapak: [0, -0.3, -1] })), kaki: [-1, 1].map((k) => ({ p: [k * 0.115 * q.k, 0, 0], ry: k * 0.3 })) }; },
  lipat(or, t) { const q = uk(or), y = q.S - 0.17 * q.k, z = or.d.badan[4][0] * 0.84 + 0.05 * q.k; return { tk: [{ p: [0.09 * q.k, y + 0.02, z + 0.03], jari: 'santai', siku: [-0.8, -0.6, 0.3], arah: [1, 0.1, -0.1], telapak: [0, 0, -1] }, { p: [-0.09 * q.k, y - 0.03, z], jari: 'santai', siku: [0.8, -0.6, 0.3], arah: [-1, 0.15, -0.1], telapak: [0, 0, -1] }] }; },
  hp(or, t, u, L) { const q = uk(or), y = q.S - 0.1 * q.k, z = 0.27 * q.k; taruh(or, 'hp', [-0.045, y + 0.055, z + 0.02], [-0.5, 0, 0]); const ib = Math.sin(t * 7) * 0.004; return { tk: [{ p: [-0.075, y, z], jari: 'pegang', arah: [0.25, 0.9, 0.2], telapak: [0.5, 0, -0.8], siku: [-0.5, -0.8, -0.1] }, L.arahTunjuk ? GERAK.tunjuk(or, t, u, { ...L, tangan: 'kiri' }, L._B).tk[1] : { p: [0.045 + ib, y - 0.03 + ib, z], jari: 'pegang', arah: [-0.5, 0.8, 0.1], telapak: [-0.4, 0, -0.8], siku: [0.5, -0.8, -0.1] }], kepala: [0.32, 0, 0] }; },
  teriak(or, t, u) { const q = uk(or), g = Math.sin(t * 34) * 0.004; return { tk: [-1, 1].map((k) => ({ p: [k * (q.B + 0.15) + g, q.P + 0.1 * q.k, 0.0], jari: 'genggam', siku: [k, 0.1, -0.5] })), badan: [0.17, 0, 0], kepala: [-0.12, 0, g * 3], kaki: [-1, 1].map((k) => ({ p: [k * 0.13 * q.k, 0, k * 0.03], ry: k * 0.3 })) }; },
  /** sidang: satu tangan menunjuk ke bawah menyuruh */
  suruh(or, t, u) { const q = uk(or), a = Math.sin(kl(u / 0.35) * Math.PI) * 0.12 + Math.sin(t * 9) * 0.012; const r = GERAK.pinggang(or, t); r.tk[0] = { p: [-q.B - 0.06, q.S - 0.02 + a, 0.32 * q.k], jari: 'tunjuk', siku: [-0.7, -0.5, 0], arah: [0.05, -0.35, 1], telapak: [0, -1, 0] }; return { ...r, badan: [0.1, 0.06, 0] }; },
  tabur(or, t, u) { const q = uk(or), s = Math.sin(t * 5.2), p = [Math.min(-0.13, q.B * 0.72 - 0.33) + s * 0.17, q.P + 0.23 * q.k, 0.34 * q.k]; const kc = or.d.lengan[0] + or.d.lengan[1] < 0.36 ? 0.05 : 0; /* lengan anak pendek: mangkuknya lebih tinggi dan lebih maju */ taruh(or, 'tepung', [q.B * 0.72, q.P + 0.2 * q.k + kc, 0.24 * q.k + kc], [0.15, -0.35, 0]); return { tk: [{ p, jari: Math.sin(t * 21) > 0 ? 'santai' : 'pegang', arah: [0, -0.55, 1], telapak: [0, -1, 0.2] }, { p: [q.B * 0.72 + 0.07, q.P + 0.12 * q.k + kc, 0.23 * q.k + kc], jari: 'pegang', arah: [-0.7, 0.3, 0.6], telapak: [-0.4, 0.8, 0] }], badan: [0.26, s * 0.1, 0], kepala: [0.12, 0, 0], titik: p }; },
  /** gagang berdiri di depan badan (dulu condong ke belakang sampai menembus perut); panjang sapu dan titik pegangnya mengikuti tinggi tokoh */
  sapu(or, t, u) { const q = uk(or), s = Math.sin(t * 4.6), sk = Math.min(1.05, q.k) * 0.86, g = taruh(or, 'sapu', [s * 0.17 * sk, 0.27 * sk, 0.68 * sk], [-0.2, 0, s * 0.2]); g.scale.setScalar(sk); g.updateMatrix(); const a = V(0, 0.86, 0).applyMatrix4(g.matrix), b = V(0, 0.56, 0).applyMatrix4(g.matrix); void u; return { tk: [{ p: [a.x - 0.02, a.y, a.z - 0.01], jari: 'genggam', arah: [0.9, 0.1, 0.4], telapak: [0, -0.3, -1], siku: [-0.9, -0.5, 0] }, { p: [b.x + 0.02, b.y, b.z - 0.01], jari: 'genggam', arah: [-0.9, 0.1, 0.4], telapak: [0, -0.3, -1], siku: [0.9, -0.4, 0] }], badan: [0.17, s * 0.14, -s * 0.03], kepala: [0.12, 0, 0], kaki: [-1, 1].map((k) => ({ p: [k * 0.13, 0, k * 0.05], ry: k * 0.25 })), ayun: s }; },
  minum(or, t, u, L) { const q = uk(or), e = mulus(u, L.mulai ?? 0.15, (L.mulai ?? 0.15) + 0.45), my = q.H - 0.1 * q.k; const p = L3([-0.12, q.S - 0.12, 0.3], [-0.055, my + 0.05, 0.37 * q.k], e); taruh(or, 'botol', [p[0] + 0.035, p[1] + 0.012, p[2] + 0.005], [cm(0.1, -2.05, e), 0, 0.1]); return { tk: [{ p, jari: 'pegang', arah: [0.75, 0.3, 0.2], telapak: [0.3, 0, -1], siku: [-0.8, -0.4, 0.1] }, santai(or, t)[1]], kepala: [-0.42 * e, 0, 0], badan: [-0.07 * e, 0, 0], teguk: e }; },
  /** angkat kaki: telapak ke arah kamera */
  angkat_kaki(or, t, u, L) { const q = uk(or), i = L.tangan === 'kiri' ? 1 : 0, k = i ? 1 : -1, e = mulus(u, L.mulai ?? 0, (L.mulai ?? 0) + 0.3), g = Math.sin(t * 6.3 + or.fase) * 0.03 * e, kk = [-1, 1].map((s) => ({ p: [s * 0.075 * q.k, 0, 0] })); kk[i] = { p: [k * 0.11 * q.k, 0.3 * q.k * e, 0.27 * q.k * e], angkat: -1.42 * e, ry: 0 }; return { kaki: kk, geser: -k * 0.05 * q.k * e, tk: [-1, 1].map((s) => ({ p: [s * (q.B + 0.27 * q.k * e + 0.05), cm(q.P, q.S - 0.02, e) + g * s * 2, 0.05], jari: 'buka', telapak: [0, -1, 0.2] })), badan: [-0.05 * e, 0, g * 1.4 + k * 0.05 * e], kepala: [0, 0, -g] }; },
  /** intip kulkas: badan condong, satu tangan memegang pintu */
  intip(or, t, u, L) { const q = uk(or), c = L.condong ?? 0.5; const tk = santai(or, t); tk[1] = { p: [q.B + 0.2, q.S - 0.1 * q.k, 0.34 * q.k], jari: 'pegang', siku: [0.8, -0.5, -0.2] }; tk[0] = { p: [-q.B + 0.02, q.P + 0.06, 0.16], jari: 'santai' }; return { tk, badan: [c, 0, 0], kepala: [-c * 0.75, 0, 0], turun: 0.02 }; },
  /** ambil: tangan masuk ke kulkas mengambil kue */
  ambil(or, t, u, L) { const q = uk(or), e = mulus(u, L.mulai ?? 0.2, (L.mulai ?? 0.2) + 0.6), r = GERAK.intip(or, t, u, L); r.tk[0] = { p: L3([-0.1, q.P + 0.12, 0.25], [-0.03, q.S - 0.24 * q.k, 0.52 * q.k], e), jari: e > 0.9 ? 'pegang' : 'buka', arah: [0.1, 0.1, 1], telapak: [0, -1, 0.1] }; return r; },
  /** makan: potongan ke mulut lalu mengunyah. fase per L.kunyah (detik mulai mengunyah) */
  makan(or, t, u, L) { const q = uk(or), a = L.mulai ?? 0, e = mulus(u, a, a + 0.35), kh = u > a + 0.45 ? 1 : 0, n = kl((u - a - 0.35) / 0.2), naik = kh ? Math.max(0, Math.sin((u - a) * 1.6 - 0.6)) : 1, c = L.condong || 0, d = or.d, l = d.leher + d.kepala.h * 0.9, m = [-0.02, q.P + l * Math.cos(c) - 0.215 * q.k, l * Math.sin(c) + d.kepala.b + 0.045], turun = [-0.13, m[1] - 0.17 * q.k, m[2] + 0.03], w = e * (kh ? naik : 1), p = L3(turun, m, w);
    const g = taruh(or, 'potong', [p[0] + 0.02, p[1] + 0.035, p[2] + 0.045], [0.25, 1.75, 0.05]); g.scale.setScalar(L.sisa ?? 1); return { tk: [{ p: [p[0] - 0.045, p[1] - 0.045, p[2] + 0.02], jari: 'pegang', arah: [0.55, 0.75, 0.15], telapak: [0.6, 0, -0.8], siku: [-0.8, -0.6, 0.1] }, L.lemas ? { p: [q.B + 0.05, q.P - 0.03, 0.1] } : santai(or, t)[1]], kunyah: kh * n * (1 - 0.7 * naik), badan: [c, 0, 0], kepala: [-c * 0.7, 0, 0] }; },
  kotak(or, t, u, L) { const q = uk(or), y = q.P + 0.18 * q.k, w = L.jalan ? GERAK.jalan(or, t, u, L) : {}; taruh(or, 'kotak', [0, y + 0.08, 0.41], [0, 0, 0]); return { ...w, tk: [-1, 1].map((k) => ({ p: [k * 0.17, y + 0.005, 0.36], jari: 'santai', arah: [-k * 0.4, 0, 1], telapak: [0, 1, 0], siku: [k, -0.4, -0.4] })), badan: [-0.05, 0, (w.badan || [0, 0, 0])[2]] }; },
  dompet(or, t, u) { const q = uk(or), y = q.S - 0.13 * q.k, z = q.k < 0.8 ? 0.25 : 0.3 /* lengan anak lebih pendek */, g = Math.sin(t * 15) * 0.012 * (u > 0.5 ? 1 : 0); taruh(or, 'dompet', [0, y + 0.1 + g, z + 0.07], [-0.55, 0, 0]).scale.setScalar(1.7); return { tk: [-1, 1].map((k) => ({ p: [k * 0.2, y + 0.02 + g, z + 0.03], jari: 'pegang', arah: [-k * 0.35, 0.9, 0.15], telapak: [-k * 0.9, 0, -0.3], siku: [k * 0.6, -0.8, -0.1] })), kepala: [0.36, 0, 0] }; },
  garuk(or, t) { const q = uk(or), s = Math.sin(t * 13) * 0.018; const tk = santai(or, t); if (or.d.peciBaru) { /* berpeci: yang digaruk belakang telinga, di bawah tepi peci */ const k = or.d.kepala; tk[0] = { p: [-k.a * 1.12, q.H + k.h * (0.02 + s * 1.5), -k.b * 0.42], jari: 'pegang', arah: [0.75, 0.62, 0.05], telapak: [0.7, -0.6, 0.2], siku: [-1, -0.1, 0.15] }; return { tk, kepala: [0.05, 0, 0.12] }; } tk[0] = { p: [-or.d.kepala.a * 0.98 + s, q.H + or.d.kepala.h * 0.8, 0.04], jari: 'pegang', arah: [0.7, 0.45, -0.1], telapak: [0.6, -0.7, 0], siku: [-1, 0.2, 0.1] }; return { tk, kepala: [0.05, 0, 0.12] }; },
  angkat_bahu(or, t, u) { const q = uk(or), e = mulus(u, 0.05, 0.3); return { tk: [-1, 1].map((k) => ({ p: [k * cm(q.B + 0.07, q.B + 0.2 * q.k, e), cm(q.P, q.S - 0.13 * q.k, e), cm(0.05, 0.2 * q.k, e)], jari: 'buka', arah: [k * 0.8, 0.1, 0.7], telapak: [0, 1, 0.1], siku: [k * 0.5, -1, -0.2] })), kepala: [0, 0, 0.13 * e], badan: [0, 0, 0] }; },
  kaget(or, t, u, L) { const q = uk(or), m = L.mulai ?? 0, e = mulus(u, m, m + 0.14), j = Math.sin(kl((u - m) / 0.3) * Math.PI); return { y: j * 0.09 * q.k, tk: [-1, 1].map((k) => ({ p: [k * cm(q.B + 0.06, q.B + 0.13 * q.k, e), cm(q.P, q.S + 0.02, e), cm(0.05, 0.24 * q.k, e)], jari: 'buka', arah: [k * 0.2, 1, 0.1], telapak: [0, 0, 1] })), badan: [-0.13 * e, 0, 0], kepala: [0.04, 0, 0] }; },
  pegang_kepala(or, t) { const q = uk(or), g = Math.sin(t * 20) * 0.003; return { tk: [-1, 1].map((k) => ({ p: [k * 0.235 * q.k + g, q.H + 0.02, 0.07], jari: 'buka', arah: [-k * 0.15, 1, -0.1], telapak: [-k, 0, 0], siku: [k, 0.1, 0.2] })), kepala: [0.03, 0, g * 8] }; },
  tidur_jalan(or, t, u, L) { const q = uk(or), w = GERAK.jalan(or, t, u, L), a = Math.sin(t * 2.1) * 0.02; return { ...w, tk: [-1, 1].map((k) => ({ p: [k * q.B * 0.75, q.S - 0.02 + a * k, 0.36 * q.k], jari: 'santai', arah: [0, -0.25, 1], telapak: [0, -1, 0] })), kepala: [0.1, 0, 0.12 + a], tidur: 1 }; }
};
Object.assign(GERAK, gerakLagi({ GERAK, taruh, uk, santai, naikTumpu }), gerakKipas({ GERAK, taruh, uk, santai }), gerakCerita({ GERAK, taruh, uk, santai }), gerakPahlawan({ GERAK, taruh, uk, santai }), gerakRaket({ GERAK, taruh, uk }), gerakTelinga({ taruh, uk }), gerakKebun({ taruh, uk, santai }), gerakRemot({ GERAK, taruh, uk, santai }), gerakStok({ GERAK, taruh, uk, santai }));
Object.assign(GERAK, gerakKejadian({ GERAK, taruh, uk, santai }));
Object.assign(GERAK, gerakLebaran({ GERAK, taruh, uk, santai }), gerakIsiRumah({ GERAK, taruh, uk, santai }), gerakStok2({ GERAK, taruh, uk, santai }));
