/**
 * Studio v8 — mesin3d/film/barang-ponsel.js (modul browser)
 * Ponsel bermuka yang bisa dipegang dan ditempel ke telinga, serta benda untuk cerita telepon. Didaftarkan lewat barang-stok2.js.
 *   pencerita hp : "tetapan": { "hp": { "casing": "#92BFDF" } } = memakai casing; mukanya di layar bila berdiri, di punggungnya bila dibawa orang ("ikut") atau "balik": 1.
 *                  Tanpa casing gambarnya sama persis dengan ponsel lama
 *   dibawa orang : gerak telepon_muka | lihat_ponsel | sodor_ponsel (barang ponsel_muka), pasangannya { "siapa": "hp", "ikut": "bapak", "di": [x, z] }
 *   omelan       : balon runcing yang keluar dari ponsel; L.gambar = sayur | baju | marah | kusut | diam | hati, L.ekor = arah runcingnya (derajat, 0 = kanan, 90 = atas), L.besar, L.mulai, L.warna
 *   rumah_lain   : satu bidang dinding rumah orang, untuk memperlihatkan yang menelepon; kamera cukup menghadap ke sini
 *   nomor_salah  : kertas catatan nomor dengan satu angka dilingkari
 */
import * as T from 'three';
import { kl, ha, cm, V, acak, kain, kilap, tekstur, alat } from './bahan.js';

const mulus = (u, a, b) => ha((u - a) / Math.max(1e-4, b - a));
const HURUF = '"Archivo Black", Arial, sans-serif', B0 = { bayang: false, terima: false }, CASING = '#92BFDF';
/** ukuran ponsel pencerita terhadap ukuran berdirinya, saat dipegang orang dewasa */
export const SKALA_PONSEL = 0.72;

/** casing: cangkang di belakang dan sekeliling ponsel, lubang kamera di pojok atas. Ponselnya 0.17 x 0.33, alas di y = 0 */
export function casingPonsel(K, warna = CASING) {
  const m = kain(warna, { tepi: 0.25, nyala: 0.3 }), m2 = kain('#5B93BF', { nyala: 0.2 }); K.kotak(0.19, 0.35, 0.026, 0.0125, m, 0, 0.165, -0.0055); K.kotak(0.062, 0.062, 0.01, 0.005, m2, 0.05, 0.292, -0.0205); [[0.063, 0.305], [0.037, 0.305], [0.05, 0.279]].forEach(([x, y]) => { K.bola(0.0105, kilap('#1E2530', { halus: 120 }), x, y, -0.0255, [1, 1, 0.4], B0); K.bola(0.0035, '#BFE4FF', x - 0.003, y + 0.003, -0.0292, [1, 1, 0.5], B0); }); return m;
}
/** dipasang ke pencerita hp: menambah casing dan muka di punggung */
export const lengkapiPonsel = (lama) => (K, B) => {
  const r = lama(K, B), h = B.hidup; let cs = null, w = null;
  B.hidup = (t, p, muka) => {
    h(t, p, muka); if (!p.casing) { if (cs) { cs.visible = false; B.a.rotation.x = -0.16; B.kaki.visible = true; } return; }
    if (!cs || w !== p.casing) { if (cs) B.a.remove(cs); cs = new T.Group(); B.a.add(cs); w = p.casing; casingPonsel(alat(cs), w === 1 ? undefined : w); }
    cs.visible = true; const ikut = !!p.ikut, bl = p.balik ?? ikut; B.a.rotation.x = ikut ? 0 : -0.16; B.kaki.visible = !ikut; B.ly.color.set(p.mati ? '#1C2430' : '#BFE4FF'); if (B.mk) { B.mk.position.set(0, bl ? 0.178 : 0.18, bl ? -0.0195 : 0.015); B.mk.rotation.y = bl ? Math.PI : 0; B.mk.scale.setScalar(ikut ? 1.18 : 1); }
  }; return r;
};

const krayon = (q, c, tb, p) => { q.strokeStyle = c; q.lineWidth = tb; q.lineCap = q.lineJoin = 'round'; q.beginPath(); p.forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y)); q.stroke(); };
const GAMBAR = {
  sayur(q) { q.fillStyle = '#FFFFFF'; q.strokeStyle = '#2F5A8A'; q.lineWidth = 12; q.beginPath(); q.moveTo(112, 270); q.quadraticCurveTo(130, 410, 256, 410); q.quadraticCurveTo(382, 410, 400, 270); q.closePath(); q.fill(); q.stroke(); for (const [x, y, r, c] of [[150, 236, 40, '#4E9A3F'], [212, 196, 56, '#5FB04B'], [290, 188, 58, '#4E9A3F'], [356, 232, 42, '#5FB04B'], [252, 236, 44, '#7CC65E']]) { q.fillStyle = c; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } q.fillStyle = '#E8842C'; for (const [x, y] of [[186, 250], [318, 252], [256, 178]]) { q.beginPath(); q.arc(x, y, 17, 0, 7); q.fill(); } q.fillStyle = '#2F7FC4'; q.fillRect(118, 268, 276, 15); },
  baju(q) { q.fillStyle = '#F2B632'; q.strokeStyle = '#7C2D1A'; q.lineWidth = 12; q.lineJoin = 'round'; q.beginPath(); [[196, 130], [104, 178], [132, 254], [172, 236], [172, 400], [340, 400], [340, 236], [380, 254], [408, 178], [316, 130]].forEach(([x, y], i) => q[i ? 'lineTo' : 'moveTo'](x, y)); q.quadraticCurveTo(256, 178, 196, 130); q.closePath(); q.fill(); q.stroke(); q.fillStyle = '#B4502C'; q.fillRect(178, 250, 156, 18); },
  kusut(q) { GAMBAR.baju(q); for (const p of [[[196, 214], [224, 230], [206, 250], [236, 264]], [[316, 290], [286, 304], [310, 322], [282, 340]], [[196, 330], [222, 342], [206, 362], [232, 376]], [[300, 196], [282, 210], [304, 224]]]) krayon(q, '#8A5A12', 9, p); },
  marah(q) { krayon(q, '#D8322E', 26, [[118, 190], [180, 150], [150, 250], [226, 200], [196, 316], [276, 236], [250, 372], [330, 270], [316, 384], [392, 300]]); q.fillStyle = '#D8322E'; for (const [x, h] of [[300, 96], [364, 84]]) { q.beginPath(); q.moveTo(x - 19, 106); q.lineTo(x + 19, 106); q.lineTo(x + 9, 106 + h); q.lineTo(x - 9, 106 + h); q.fill(); q.beginPath(); q.arc(x, 106 + h + 26, 14, 0, 7); q.fill(); } },
  diam(q) { q.fillStyle = '#4B5D6B'; for (const x of [150, 256, 362]) { q.beginPath(); q.arc(x, 262, 30, 0, 7); q.fill(); } },
  hati(q) { q.fillStyle = '#E2577C'; q.beginPath(); q.moveTo(256, 400); q.bezierCurveTo(70, 270, 120, 120, 220, 150); q.quadraticCurveTo(248, 160, 256, 196); q.quadraticCurveTo(264, 160, 292, 150); q.bezierCurveTo(392, 120, 442, 270, 256, 400); q.fill(); }
};
/** balon: tajam (bergerigi) untuk omelan, bulat untuk yang tenang; runcingnya ke arah a (rad) */
function bentukBalon(tajam, a, r = 1) { const s = new T.Shape(), n = tajam ? 26 : 60, P = []; for (let i = 0; i < n; i++) { const w = i / n * Math.PI * 2, d = Math.abs(Math.atan2(Math.sin(w - a), Math.cos(w - a))), j = tajam ? (i % 2 ? 0.86 : 1.04 + acak(i) * 0.1) : 1; P.push([Math.cos(w) * j * r, Math.sin(w) * j * r * 0.92, d]); } const ek = 0.2; let ada = 0; for (const [x, y, d] of P) { if (d < ek) { if (!ada) { ada = 1; const A = [a - ek, a, a + ek].map((v, i) => [Math.cos(v) * (i === 1 ? 1.62 : 0.93) * r, Math.sin(v) * (i === 1 ? 1.62 : 0.93) * r * 0.92]); for (const p of A) s[s.curves.length || s.currentPoint.x || s.currentPoint.y ? 'lineTo' : 'moveTo'](...p); } continue; } s[s.curves.length || s.currentPoint.x || s.currentPoint.y ? 'lineTo' : 'moveTo'](x, y); } s.closePath(); return s; }

const fotoDinding = () => tekstur(384, 460, (q) => {
  q.fillStyle = '#BFE0EA'; q.fillRect(0, 0, 384, 460); q.fillStyle = '#9CCB7E'; q.fillRect(0, 350, 384, 110);
  const kepala = (x, y, r, kulit) => { q.fillStyle = kulit; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); q.fillStyle = '#FFFFFF'; for (const k of [-1, 1]) { q.beginPath(); q.ellipse(x + k * r * 0.36, y - r * 0.05, r * 0.2, r * 0.25, 0, 0, 7); q.fill(); } q.fillStyle = '#2B1A14'; for (const k of [-1, 1]) { q.beginPath(); q.arc(x + k * r * 0.34, y - r * 0.03, r * 0.1, 0, 7); q.fill(); } q.strokeStyle = '#7C2D1A'; q.lineWidth = 6; q.beginPath(); q.arc(x, y + r * 0.28, r * 0.34, 0.3, Math.PI - 0.3); q.stroke(); };
  q.fillStyle = '#E3B23C'; q.beginPath(); q.ellipse(124, 420, 86, 130, 0, 0, 7); q.fill(); q.fillStyle = '#2A1712'; q.beginPath(); q.arc(124, 236, 74, 0, 7); q.fill(); kepala(124, 252, 62, '#D9985F');
  q.fillStyle = '#F07A22'; q.beginPath(); q.ellipse(262, 420, 90, 150, 0, 0, 7); q.fill(); q.beginPath(); q.arc(262, 196, 86, 0, 7); q.fill(); kepala(262, 214, 66, '#B9773F'); q.fillStyle = '#F07A22'; q.beginPath(); q.arc(262, 190, 82, Math.PI * 1.06, Math.PI * 1.94); q.fill(); q.fillStyle = '#F4EFE2'; q.fillRect(188, 164, 148, 14);
});

/** kartu nama bertali di depan dada */
const kartuNama = (or, tulisan) => {
  const g = new T.Group(), K = alat(g), b = or.d.badan, S = or.d.bahu[1], dl = (y) => { let i = 1; while (i < b.length - 1 && b[i][1] < y) i++; const w = kl((y - b[i - 1][1]) / Math.max(1e-6, b[i][1] - b[i - 1][1])); return cm(b[i - 1][0], b[i][0], w) * 0.84; }; g.userData.induk = or.badan;
  const y = S - 0.17, z = dl(y) + 0.006, C = K.grup(0, y - 0.045, Math.max(z, dl(y - 0.09) + 0.006)), A = alat(C); A.kotak(0.125, 0.09, 0.006, 0.004, '#FFFFFF', 0, 0, 0.002); A.kotak(0.125, 0.02, 0.0068, 0.003, '#2F7FC4', 0, 0.036, 0.002); A.kotak(0.03, 0.012, 0.01, 0.003, '#8C9A9B', 0, 0.05, 0.002);
  const t = tekstur(400, 220, (q) => { q.fillStyle = '#FFFFFF'; q.fillRect(0, 0, 400, 220); q.textAlign = 'center'; q.fillStyle = '#22303F'; if (tulisan) { q.font = `900 118px ${HURUF}`; q.fillText(tulisan, 200, 152); } else { q.fillStyle = '#C6CED4'; for (const [Y, w] of [[60, 280], [110, 200], [160, 240]]) q.fillRect(200 - w / 2, Y - 10, w, 20); } }); A.bidang(0.112, 0.0616, kain('', { map: t, tepi: 0 }), 0, -0.0105, 0.0058, B0);
  [-1, 1].forEach((k) => { const P = []; for (let i = 0; i <= 6; i++) { const f = i / 6, Y = cm(C.position.y + 0.055, S + 0.02, f), x = k * cm(0.006, 0.075, f); P.push([x, Y, Math.sqrt(Math.max(0, (dl(Y) / 0.84) ** 2 - x * x)) * 0.84 + 0.004]); } K.selang(P, 0.0045, '#2F7FC4', { seg: 18, bayang: false }); }); return g;
};
export const HIAS_PONSEL = {
  /** kartu nama bertali di dada: "kartu_nama:DODI" = namanya terbaca, "kartu_balik" = sedang terbalik, hanya garis-garis */
  kartu_balik: (or) => kartuNama(or, ''), kartu_nama: (or, nama) => kartuNama(or, nama || ''),
  /** kerutan kain di depan badan: garis lipatan pendek yang sedikit timbul */
  baju_kusut(or) {
    const g = new T.Group(), K = alat(g), b = or.d.badan, dl = (y) => { let i = 1; while (i < b.length - 1 && b[i][1] < y) i++; const w = kl((y - b[i - 1][1]) / Math.max(1e-6, b[i][1] - b[i - 1][1])); return cm(b[i - 1][0], b[i][0], w); }, m = kain(new T.Color(or.d.lengan && typeof or.d.warnaBaju === 'string' ? or.d.warnaBaju : '#F07A22').multiplyScalar(0.42).getStyle(), { tepi: 0.3 }); g.userData.induk = or.badan;
    const T0 = (x, y) => { const R = dl(y), pr = or.d.perut ? or.d.perut[0] * Math.exp(-(((y - or.d.perut[1]) / (or.d.perut[2] || 0.12)) ** 2)) : 0; return [x, y, Math.sqrt(Math.max(0, R * R - x * x)) * 0.84 + pr * Math.max(0, 1 - (x / R) ** 2) + 0.0015]; }, y0 = b[0][1], H = or.d.bahu[1] - y0;
    for (const [x, y, p, a] of [[-0.09, 0.62, 0.075, 0.5], [-0.11, 0.5, 0.05, 0.25], [0.1, 0.5, 0.06, -0.5], [0.06, 0.24, 0.055, -0.2], [-0.095, 0.2, 0.07, 0.6], [0.1, 0.68, 0.05, -0.7], [-0.01, 0.13, 0.06, 0.1]]) { const P = []; for (let i = 0; i <= 4; i++) { const f = (i / 4 - 0.5) * 1.5, X = x + Math.cos(a) * p * f + Math.sin(i * 2.4) * 0.008, Y = y0 + H * y + Math.sin(a) * p * f + Math.cos(i * 2.4) * 0.009; P.push(T0(X, Y)); } K.selang(P, 0.0046, m, { seg: 14, bayang: false }); } return g;
  }
};

export const BARANG_PONSEL = {
  /** ponsel yang sama persis dengan pencerita hp bercasing, untuk dipegang */
  ponsel_muka: (K) => { K.kotak(0.17, 0.33, 0.024, 0.022, '#2B2F3A', 0, 0.165, 0); K.kotak(0.152, 0.3, 0.006, 0.014, new T.MeshBasicMaterial({ color: '#BFE4FF' }), 0, 0.165, 0.011, B0); casingPonsel(K); },
  /** kaos kuning bergaris milik Bapak, seukuran barang `baju` (untuk lipat_baju: "barang": "baju_bapak") */
  baju_bapak: (K) => { const m = kain('#E8B23A', { sisi: T.DoubleSide }); K.kotak(0.26, 0.32, 0.03, 0.014, m, 0, -0.17, 0); K.kotak(0.262, 0.018, 0.032, 0.006, '#B4502C', 0, -0.075, 0, { bayang: false }); K.kotak(0.262, 0.008, 0.032, 0.004, '#B4502C', 0, -0.095, 0, { bayang: false }); [-1, 1].forEach((k) => { const q = K.kotak(0.1, 0.1, 0.028, 0.012, m, k * 0.155, -0.055, 0); q.rotation.z = k * 0.45; }); },
  omelan: (K) => {
    const D = K.grup(0, 0, 0), cv = document.createElement('canvas'); cv.width = cv.height = 512; const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const gb = new T.Mesh(new T.PlaneGeometry(1.85, 1.85), new T.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); gb.position.z = 0.09; let kunci = '';
    const susun = (L) => { const g = L.gambar || 'marah', a = (L.ekor ?? 220) * Math.PI / 180, tj = L.tajam ?? !['diam', 'hati'].includes(g), k = [g, a, tj, L.warna].join('|'); if (k === kunci) return; kunci = k; [...D.children].forEach((q) => D.remove(q)); const w = L.warna || (tj ? '#E2574C' : '#5B93BF'), ex = (r, d, m, z) => { const q = new T.Mesh(new T.ExtrudeGeometry(bentukBalon(tj, a, r), { depth: d, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 6 }), m); q.position.z = z; D.add(q); return q; }; ex(1.1, 0.03, kain(w, { nyala: 0.25, tepi: 0.1 }), -0.02); ex(0.97, 0.02, new T.MeshBasicMaterial({ color: '#FFFDF6' }), 0.045); const q = cv.getContext('2d'); q.clearRect(0, 0, 512, 512); (GAMBAR[g] || GAMBAR.marah)(q); tx.needsUpdate = true; D.add(gb); };
    K.g.userData.hidup = (L = {}, u = 0) => { susun(L); const m = L.mulai ?? 0, e = kl((u - m) / 0.2), pop = e <= 0 ? 0 : ha(e) * (1 + 0.16 * Math.sin(e * Math.PI)), tj = L.tajam ?? !['diam', 'hati'].includes(L.gambar || 'marah'), s = (L.besar ?? 0.2) * pop; D.visible = pop > 0.01; D.scale.setScalar(Math.max(0.001, s * (tj ? 1 + 0.035 * Math.sin(u * 17) : 1 + 0.015 * Math.sin(u * 3)))); D.rotation.z = tj ? Math.sin(u * 23) * 0.022 : 0; }; K.g.userData.hidup({}); K.g.userData.lebaran = 1;
  },
  /** dinding rumah orang: 3.2 x 2.6 m, tebal 6 cm, alas di y = 0, menghadap +z. L.foto = 0 fotonya tidak ada; L.malam = 1 lebih redup hangat */
  rumah_lain: (K) => {
    const kt = tekstur(512, 512, (q) => { q.fillStyle = '#EBC9B4'; q.fillRect(0, 0, 512, 512); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = i * 64 + (j % 2) * 32 + 16, y = j * 64 + 32; q.fillStyle = '#DDAE97'; for (let k = 0; k < 5; k++) { q.beginPath(); q.arc(x + Math.cos(k * 1.257) * 8, y + Math.sin(k * 1.257) * 8, 6, 0, 7); q.fill(); } q.fillStyle = '#F6E3CF'; q.beginPath(); q.arc(x, y, 4.5, 0, 7); q.fill(); } }, { ulang: [3, 2.4] });
    K.kotak(3.2, 2.6, 0.06, 0.004, kain('', { map: kt, tepi: 0 }), 0, 1.3, -0.03); K.kotak(3.2, 0.72, 0.03, 0.004, '#8C5A6E', 0, 0.36, 0.01); K.kotak(3.2, 0.05, 0.05, 0.01, '#F4E7D6', 0, 0.74, 0.02);
    const F = K.grup(-0.5, 1.66, 0.012), A = alat(F); A.kotak(0.36, 0.43, 0.03, 0.01, '#7A4A2C', 0, 0, 0.012); A.bidang(0.3, 0.37, new T.MeshBasicMaterial({ map: fotoDinding() }), 0, 0, 0.0285, B0);
    const rk = K.grup(0.72, 1.5, 0.1), R = alat(rk); R.kotak(0.72, 0.035, 0.2, 0.01, '#A5673D', 0, 0, 0); [-1, 1].forEach((k) => R.kotak(0.03, 0.12, 0.14, 0.008, '#7E4526', k * 0.27, -0.07, -0.02)); [['#2F8F8A', -0.24, 0.16], ['#E8B23A', -0.06, 0.12], ['#B5476A', 0.1, 0.17]].forEach(([c, x, h]) => { R.tabung(0.052, 0.047, h, c, x, 0.018, 0); R.tabung(0.05, 0.05, 0.02, '#F4E7D6', x, 0.018 + h, 0); }); { const d = alat(R.grup(0.27, 0.018, 0)); d.putar([[0, 0], [0.045, 0], [0.06, 0.05], [0.05, 0.09], [0.043, 0.09], [0.04, 0.02], [0, 0.02]], '#C2603B', 0, 0, 0); for (let i = 0; i < 7; i++) { const a = i * 0.9; d.selang([[0, 0.06, 0], [Math.cos(a) * 0.05, 0.15 + (i % 3) * 0.02, Math.sin(a) * 0.05], [Math.cos(a) * 0.1, 0.13 + (i % 2) * 0.05, Math.sin(a) * 0.09]], 0.006, i % 2 ? '#5E9E45' : '#79B356', { seg: 8 }); } }
    /* gantungan baju */ const h = K.grup(0.72, 1.08, 0.02), H = alat(h); H.kotak(0.5, 0.05, 0.03, 0.01, '#A5673D', 0, 0, 0.01); [-0.17, 0, 0.17].forEach((x) => H.kapsul(0.011, 0.05, '#F4E7D6', x, -0.01, 0.045).rotation.x = 1.1);
    K.g.userData.hidup = (L) => { F.visible = !L || L.foto !== 0; }; K.g.userData.hidup({}); K.g.userData.lebaran = 1;
  },
  /** catatan nomor di kertas berpaku payung; titik nol di tengah, menghadap +z, 0.4 x 0.3. L.nomor = "4521", L.benar = "4527": angka yang beda dilingkari merah dan ditulis ulang di atasnya (L.mulai detik) */
  nomor_salah: (K) => {
    const cv = document.createElement('canvas'); cv.width = 640; cv.height = 480; const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; K.kotak(0.4, 0.3, 0.004, 0.001, '#FFF3C4', 0, 0, 0); K.bidang(0.396, 0.296, kain('', { map: tx, tepi: 0 }), 0, 0, 0.0028, B0); K.bola(0.014, kilap('#D8322E'), 0, 0.128, 0.012); let kunci = '';
    K.g.userData.hidup = (L = {}, u = 9) => { const a = L.nomor || '4521', b = L.benar || '4527', n = L.judul || 'NOMOR', w = kl((u - (L.mulai ?? 0)) / 0.45), k = [a, b, n, Math.round(w * 24)].join('|'); if (k === kunci) return; kunci = k; const q = cv.getContext('2d'); q.fillStyle = '#FFF3C4'; q.fillRect(0, 0, 640, 480); q.fillStyle = 'rgba(47,127,196,.28)'; for (let y = 150; y < 480; y += 74) q.fillRect(0, y, 640, 4); q.textAlign = 'center'; q.fillStyle = '#2B3A55'; q.font = `900 76px ${HURUF}`; q.fillText(n, 320, 134); q.font = `900 150px ${HURUF}`; [...a].forEach((c, i) => q.fillText(c, 118 + i * 134, 400)); const j = [...a].findIndex((c, i) => c !== b[i]); if (j >= 0 && w > 0) { const x = 118 + j * 134; q.strokeStyle = '#D8322E'; q.lineWidth = 15; q.lineCap = 'round'; q.beginPath(); q.ellipse(x, 348, 68, 92, -0.1, -1.9, -1.9 + w * 6.5); q.stroke(); if (w > 0.8) { q.fillStyle = '#D8322E'; q.font = `900 104px ${HURUF}`; q.fillText(b[j], x - 6, 236); } } tx.needsUpdate = true; }; K.g.userData.hidup({}); K.g.userData.lebaran = 1;
  }
};

export function gerakPonsel({ GERAK, taruh, uk, santai }) {
  /** tangan kiri selama tangan kanan memegang ponsel: L.kiriNya = pinggang | garuk | tunjuk (L.arahTunjuk) | stop | omel | dompet */
  const kiri = (or, t, u, L, B) => { const q = uk(or), n = L.kiriNya; if (n === 'pinggang') return GERAK.pinggang(or, t).tk[1]; if (n === 'tunjuk') return GERAK.tunjuk(or, t, u, { ...L, tangan: 'kiri' }, B).tk[1]; if (n === 'garuk') { const s = Math.sin(t * 13) * 0.018; return { p: [or.d.kepala.a * 0.9 + s, q.H + or.d.kepala.h * 0.82, 0.03], jari: 'pegang', arah: [-0.7, 0.45, -0.1], telapak: [-0.6, -0.7, 0], siku: [1, 0.2, 0.1] }; } if (n === 'stop') { const g = Math.sin(t * 7) * 0.012; return { p: [q.B + 0.05 + g, q.S - 0.02, 0.3 * q.k], jari: 'buka', arah: [0.1, 1, 0.1], telapak: [0, 0.1, 1], siku: [0.6, -0.8, 0] }; } if (n === 'dompet') { /* dompet terbuka yang kosong, diperlihatkan */ const x = q.B * 0.55, y = q.S - 0.2 * q.k + Math.sin(t * 6) * 0.004, z = 0.34 * q.k; taruh(or, 'dompet_bapak', [x, y, z], [-0.12, 0.1, 0]); return { p: [x + 0.17, y - 0.02, z - 0.03], jari: 'pegang', arah: [-0.7, 0.6, 0.3], telapak: [-0.6, 0, -0.6], siku: [0.8, -0.8, -0.1] }; } if (n === 'omel') { /* menunjuk-nunjuk seperti memarahi */ const a = Math.sin(t * 9) * 0.03; return { p: [q.B + 0.05, q.S + 0.02 * q.k + a, 0.34 * q.k], jari: 'tunjuk', arah: [0.05, 0.25 + a * 4, 1], telapak: [0, -1, 0], siku: [0.7, -0.6, 0] }; } return santai(or, t)[1]; };
  return {
    /** menelepon sambil memarahi, dengan ponsel biasa: tangan kiri menunjuk-nunjuk (atau L.kiriNya) */
    telepon_omel(or, t, u, L, B) { const r = GERAK.telepon(or, t, 9, L, B); r.tk[1] = kiri(or, t, u, { kiriNya: 'omel', ...L }, B); return { ...r, badan: [0.05 + Math.sin(t * 9) * 0.012, 0, 0] }; },
    /** memarahi tanpa ponsel dengan gaya yang sama: tangan kiri menunjuk-nunjuk, tangan kanan di pinggang */
    omel(or, t, u, L, B) { const r = GERAK.pinggang(or, t); r.tk[1] = kiri(or, t, u, { ...L, kiriNya: 'omel' }, B); return { ...r, badan: [0.05 + Math.sin(t * 9) * 0.012, 0, 0] }; },
    /** berdiri tegak seperti upacara: lengan lurus menempel di sisi badan, kaki rapat; L.mulai = detik mulai tegak (0 = sudah) */
    tegap(or, t, u, L) { const q = uk(or), e = L.mulai ? mulus(u, L.mulai, L.mulai + 0.16) : 1, a = santai(or, t), n = or.d.lengan[0] + or.d.lengan[1]; return { tk: [-1, 1].map((k, i) => ({ p: a[i].p.map((v, j) => cm(v, [k * (q.B + 0.075 * q.k), q.S - n * 0.97, 0.03][j], e)), jari: 'buka', arah: [0, -1, 0.02], telapak: [-k, 0, 0], siku: [k * 0.4, 0, -1] })), badan: [-0.03 * e, 0, 0], kepala: [-0.05 * e, 0, 0], kaki: [-1, 1].map((k) => ({ p: [k * cm(0.1, 0.07, e) * q.k, 0, 0], ry: k * 0.18 })) }; },
    /** ponsel bermuka menempel di telinga kanan, punggungnya (mukanya) ke luar. L.jauh = 0..1 dijauhkan dari telinga karena berisik (boleh [dari, ke, mulai, selesai]); L.siap = 1 sudah di telinga sejak awal (bawaan), 0 = diangkat dulu */
    telepon_muka(or, t, u, L, B) {
      const q = uk(or), k = or.d.kepala, s = SKALA_PONSEL * Math.min(1, q.k * 1.02), J = Array.isArray(L.jauh) ? cm(L.jauh[0], L.jauh[1], mulus(u, L.jauh[2] ?? 0, L.jauh[3] ?? 0.3)) : L.jauh || 0, e = L.siap === 0 ? mulus(u, 0, 0.3) : 1, g3 = J * Math.sin(t * 38) * 0.004, ry = cm(1.86, 1.95, J), rx = -0.3;
      const p = [-k.a * 1.0 - 0.03 - J * 0.13 + g3, q.H - 0.165 * s * 1.25 - 0.005 - (1 - e) * 0.3, 0.062 + J * 0.07 + (1 - e) * 0.16], g = taruh(or, 'ponsel_muka', p); g.quaternion.setFromEuler(new T.Euler(rx, 0, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0))); g.scale.setScalar(s); g.updateMatrix(); const h = V(0, 0.0, 0).applyMatrix4(g.matrix), tk = santai(or, t);
      tk[0] = { p: [h.x - 0.01, h.y - 0.045, h.z], jari: 'pegang', arah: [0.1, 1, 0.1], telapak: [0.9, 0, -0.3], siku: [-0.75, -0.9, 0.15] }; tk[1] = kiri(or, t, u, L, B); return { tk, kepala: [0.02, 0, 0.05 + J * 0.1] };
    },
    /** memegang ponsel di depan dada dan menatap layarnya; punggungnya (mukanya) terlihat dari depan. L.tinggi, L.samping (m) */
    lihat_ponsel(or, t, u, L, B) { const q = uk(or), s = SKALA_PONSEL * Math.min(1, q.k * 1.02), y = q.S - 0.12 * q.k + (L.angkat || 0), z = 0.31 * q.k, x = L.samping ?? -0.07, g = taruh(or, 'ponsel_muka', [x, y + Math.sin(t * 2.1) * 0.003, z], [0, 0, 0]); g.quaternion.setFromEuler(new T.Euler(0.42, 0, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(0, Math.PI + (L.serong ?? 0), 0))); g.scale.setScalar(s); const tk = santai(or, t); tk[0] = { p: [x - 0.01, y - 0.05, z - 0.01], jari: 'pegang', arah: [0.15, 1, 0.1], telapak: [0.1, 0, -1], siku: [-0.7, -0.8, -0.1] }; tk[1] = kiri(or, t, u, L, B); return { tk, kepala: [0.2, 0, 0] }; },
    /** menyodorkan ponsel ke depan: layarnya ke arah tokoh menghadap, mukanya di layar bila benda hp-nya "balik": 0. L.angkat, L.samping, L.mulai */
    sodor_ponsel(or, t, u, L, B) { const q = uk(or), s = SKALA_PONSEL * Math.min(1, q.k * 1.02), e = mulus(u, L.mulai ?? 0, (L.mulai ?? 0) + 0.3), y = q.S - 0.02 * q.k + (L.angkat || 0) - (1 - e) * 0.22, z = cm(0.24, 0.42, e) * q.k, x = L.samping ?? -0.16, g = taruh(or, 'ponsel_muka', [x, y, z], [-0.08, 0, 0]); g.scale.setScalar(s); const tk = santai(or, t); tk[0] = { p: [x - 0.01, y - 0.05, z - 0.01], jari: 'pegang', arah: [0.1, 1, 0.25], telapak: [0.1, 0, -1], siku: [-0.7, -0.8, -0.1] }; tk[1] = kiri(or, t, u, L, B); return { tk, badan: [0.04 * e, 0, 0], kepala: [0.04, 0, 0] }; }
  };
}
