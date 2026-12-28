/**
 * Studio v8 — mesin3d/film/barang-raket.js (modul browser)
 * Untuk episode "Kalah Sama Kakek" (25 Des 2026): kok bulu tangkis yang bercerita, papan skor yang angkanya bisa berubah, nyamuk, ayunan raket, dan hiasan kepala.
 * Semuanya barang/pencerita/gerak baru; tanpa dipakai, gambar cerita lain sama persis.
 */
import * as T from 'three';
import { ha, kl, cm, acak, V, kain, alat } from './bahan.js';
import { HIAS_TELINGA } from './barang-telinga.js';
import { HIAS_STOK2 } from './barang-stok2.js';

const mulus = (u, a, b) => ha((u - a) / Math.max(1e-4, b - a)), L3 = (a, b, u) => a.map((v, i) => cm(v, b[i], u)), daftar = (v) => (v == null ? [] : [].concat(v));
const tulis = (q, s, x, y, f, c) => { q.font = f; q.fillStyle = c; q.textAlign = 'center'; q.fillText(s, x, y); };

// ------------------------------------------------------------------ pencerita: kok
/** jalur terbang: [[detik, [x, y, z], lambung menuju titik ini], ...] ruang dunia; di luar waktunya diam di ujung. detik boleh 'penuh' = akhir potongan */
export function titikTerbang(jalur, u) { let i = 0; while (i < jalur.length - 1 && u >= jalur[i + 1][0]) i++; const [t0, a] = jalur[i], n = jalur[i + 1]; if (!n || u <= t0) return a.slice(); const w = kl((u - t0) / Math.max(1e-4, n[0] - t0)), p = L3(a, n[1], w); p[1] += Math.sin(w * Math.PI) * (n[2] || 0); return p; }
export const PENCERITA_RAKET = {
  /** kok: kepala gabus di atas, bulu di bawah seperti rok. terbang = jalur (lihat titikTerbang); rebah = derajat rebah ke belakang; putar = putaran per detik saat terbang */
  kok(K, B) {
    const g = (B.a = K.grup(0, 0, 0)), A = alat(g), putih = kain('#FFFDF6', { sisi: T.DoubleSide, tepi: 0.6 }), s = new T.Shape(); s.moveTo(-0.008, 0); s.lineTo(0.008, 0); s.bezierCurveTo(0.012, 0.03, 0.026, 0.05, 0.027, 0.085); s.quadraticCurveTo(0.024, 0.118, 0, 0.12); s.quadraticCurveTo(-0.024, 0.118, -0.027, 0.085); s.bezierCurveTo(-0.026, 0.05, -0.012, 0.03, -0.008, 0);
    const daun = new T.ShapeGeometry(s, 8), n = 16; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, h = A.grup(Math.sin(a) * 0.06, 0.124, Math.cos(a) * 0.06); h.rotation.set(0, a + 0.12, 0); const q = alat(h).pasang(daun, putih, 0, 0, 0); q.rotation.x = Math.PI - 0.46; A.selang([[Math.sin(a) * 0.061, 0.122, Math.cos(a) * 0.061], [Math.sin(a) * 0.113, 0.02, Math.cos(a) * 0.113]], 0.0022, '#E4DCC8', { seg: 4, bayang: false }); }
    for (const [y, r] of [[0.092, 0.0765], [0.066, 0.089]]) A.cincin(r, 0.0028, '#D8452F', 0, y, 0, { bayang: false }).rotation.x = Math.PI / 2;
    const gb = kain('#F3DEB4', { tepi: 0.6, nyala: 0.16 }); A.putar([[0, 0], [0.074, 0], [0.08, 0.02], [0.081, 0.062], [0.076, 0.088], [0.062, 0.114], [0.036, 0.134], [0, 0.141]].reverse(), gb, 0, 0.122, 0, { seg: 40 }); A.putar([[0.076, -0.004], [0.081, -0.002], [0.0835, 0.012], [0.08, 0.016]], '#2F7FC4', 0, 0.122, 0, { seg: 40 });
    B.hidup = (t, p) => { const u = p._u || 0; g.position.set(0, 0, 0); g.rotation.set(-(p.rebah || 0) * Math.PI / 180, 0, (p.miring || 0) * Math.PI / 180); if (p.terbang) { const [x, y, z] = titikTerbang(p.terbang.map((q) => (q[0] === 'penuh' ? [p._d || 1, ...q.slice(1)] : q)), u), c = Math.cos(p.ry || 0), s2 = Math.sin(p.ry || 0), dx = x - p.x, dz = z - p.z; g.position.set(dx * c - dz * s2, y - p.y, dx * s2 + dz * c); g.rotation.z += Math.sin(t * 17) * 0.06; if (p.putar) g.rotation.z += u * p.putar * Math.PI * 2; } };
    return { induk: g, di: [0, 0.186, 0], surf: (x, y) => { const v = y + 0.064, r = v < 0.062 ? 0.081 : v < 0.114 ? cm(0.081, 0.062, (v - 0.062) / 0.052) : 0.05; return Math.sqrt(Math.max(0.0008, r * r - x * x)); }, tinggi: 0.2, m: { ex: 0.032, ey: 0.018, rm: 0.025, my: -0.033, lm: 0.03, kulit: '#D9BE8C', alis: { warna: '#8A5A36', tebal: 0.0045, panjang: 0.036 }, bibir: '#8A4A3A', fase: 0.8, putarMata: 0.3 } };
  }
};

// ------------------------------------------------------------------ barang
export const BARANG_RAKET = {
  /* papan skor berkaki. L.kiri / L.kanan = [nama, angka]; angka boleh [dari, ke, detik ganti] */
  papan_skor: (K) => {
    [-1, 1].forEach((k) => { const q = K.kapsul(0.018, 1.0, '#8A5130', k * 0.3, 0.52, -0.02); q.rotation.z = k * 0.06; }); K.kotak(0.86, 0.54, 0.035, 0.02, '#8A5130', 0, 1.02, 0); const c = document.createElement('canvas'); c.width = 640; c.height = 400; const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; let isi = '';
    K.bidang(0.8, 0.48, new T.MeshBasicMaterial({ map: tx, color: '#E9E2D6' }), 0, 1.02, 0.0185, { bayang: false, terima: false });
    const angka = (v, u) => (Array.isArray(v) ? (u >= v[2] ? v[1] : v[0]) : v); K.g.userData.hidup = (L, u) => { const a = L.kiri || ['KAKEK', 0], b = L.kanan || ['BAPAK', 0], n = [a[0], angka(a[1], u), b[0], angka(b[1], u)], kunci = n.join('|'); if (kunci === isi) return; isi = kunci; const q = c.getContext('2d'); q.fillStyle = '#2F5D50'; q.fillRect(0, 0, 640, 400); q.fillStyle = '#F6E3BE'; q.fillRect(316, 24, 8, 352); [[n[0], n[1], 160], [n[2], n[3], 480]].forEach(([w, x, px]) => { tulis(q, w, px, 82, '900 62px "Archivo Black"', '#FFF3D6'); q.fillStyle = '#FFFDF4'; q.beginPath(); q.roundRect(px - 126, 112, 252, 256, 18); q.fill(); q.fillStyle = 'rgba(0,0,0,.12)'; q.fillRect(px - 126, 238, 252, 4); const z = String(x); q.font = '900 218px "Archivo Black"'; const uk = Math.min(218, Math.floor((218 * 216) / Math.max(1, q.measureText(z).width))); tulis(q, z, px, 244 + uk * 0.358, `900 ${uk}px "Archivo Black"`, '#D8322E'); /* dua angka diperkecil supaya tidak keluar dari kotaknya */ }); tx.needsUpdate = true; };
  },
  /* nyamuk beterbangan di sekitar titiknya. L.jumlah (3), L.jari (0.3), L.besar (1) */
  nyamuk: (K) => {
    const N = Array.from({ length: 8 }, (_, i) => { const g = K.grup(), A = alat(g), B0 = { bayang: false }; A.bola(0.0075, '#2B2430', 0, 0, 0.012, null, { ...B0, seg: 8, seg2: 6 }); const pr = A.kapsul(0.0045, 0.024, '#3A3040', 0, -0.004, -0.01, { ...B0, seg: 6 }); pr.rotation.x = 1.2; A.kapsul(0.0012, 0.016, '#2B2430', 0, -0.008, 0.024, { ...B0, seg: 4 }).rotation.x = 2.1; [-1, 1].forEach((k) => { for (let j = 0; j < 3; j++) A.selang([[k * 0.004, 0, 0.004 - j * 0.008], [k * 0.018, 0.008, 0.004 - j * 0.012], [k * 0.026, -0.02, 0.002 - j * 0.016]], 0.0009, '#2B2430', { ...B0, seg: 5 }); }); const sy = [-1, 1].map((k) => { const q = A.pasang(new T.CircleGeometry(0.014, 12), new T.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.55, side: T.DoubleSide, depthWrite: false }), k * 0.014, 0.008, -0.004, { bayang: false, terima: false }); q.scale.set(1, 0.5, 1); return q; }); return { g, sy, i }; });
    K.g.userData.hidup = (L, u) => { const n = L.jumlah ?? 3, r = L.jari ?? 0.3; N.forEach(({ g, sy, i }) => { g.visible = i < n; const a = u * (1.5 + acak(i) * 1.3) + acak(i + 5) * 6.28, b = u * (2.3 + acak(i + 3)) + i * 2.1; g.position.set(Math.cos(a) * r * (0.55 + 0.45 * Math.sin(b)), Math.sin(b * 1.3) * r * 0.55 + Math.sin(u * 23 + i) * 0.006, Math.sin(a) * r * (0.55 + 0.45 * Math.cos(b * 0.8))); g.rotation.y = -a; g.scale.setScalar(L.besar ?? 1); sy.forEach((q, k) => { q.rotation.set(-1.2, 0, (k ? 1 : -1) * (0.5 + 0.6 * Math.sin(u * 90 + i))); }); }); };
  }
};

// ------------------------------------------------------------------ gerak
const satuan = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }, silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], titikDua = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export function gerakRaket({ GERAK, taruh, uk }) {
  /** genggam raket: p = pergelangan (ruang tokoh), x = arah gagang ke kepala raket, m = arah muka raket */
  const genggam = (or, p, x, m) => { x = satuan(x); m = satuan(m.map((v, i) => v - x[i] * titikDua(m, x))); const jr = satuan([0.55, 0, 0.85].map((v, i, a) => v - x[i] * titikDua(a, x))), tl = silang(x, jr).map((v) => -v), s = or.d.lengan[2] / 0.05, g = taruh(or, 'raket', p.map((v, i) => v + (jr[i] * 0.052 + tl[i] * 0.03) * s - x[i] * 0.02)), k = silang(x, m); g.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(...k), V(...x), V(...m))); return { p, jari: 'genggam', arah: jr, telapak: tl, siku: [-1, -0.7, -0.2] }; };
  return {
    /**
     * memegang raket di tangan kanan dan mengayunkannya. L.pukul = detik kena (angka atau daftar); L.atas = 1 pukulan dari atas kepala (smes), L.kecil = 1 ayunan pergelangan saja (seperti menepok lalat);
     * bawah: L.jalan (berjalan/berlari dengan L.lari), L.loncat = [detik, tinggi], atau dipakai duduk lewat { gerak: 'duduk', sambil: 'raket' }
     */
    raket(or, t, u, L, B) {
      const q = uk(or), k = q.k, w = L.jalan ? GERAK[L.lari ? 'lari' : 'jalan'](or, t, u, L, B) : {}, duduk = /duduk|bersila/.test(L.gerak || ''), g = Math.sin(t * 2.2 + or.fase) * 0.012, lb = or.d.kepala.a, kc = L.kecil ? 1 : 0;
      const siap = { p: kc ? [-q.B - 0.13 * k, q.S - 0.17 * k + g, 0.2 * k] : [-q.B - 0.1 * k, q.S - 0.2 * k + g, 0.27 * k], x: kc ? [-0.18, 1, 0.1] : [-0.1, 1, 0.42], m: [0, -0.3, 1] };
      const belakang = L.atas ? { p: [-lb - 0.15, q.H - 0.03 * k, -0.02], x: [-0.12, 0.35, -1], m: [0, 1, 0.2] } : kc ? { p: [-q.B - 0.15 * k, q.S - 0.1 * k, 0.1 * k], x: [-0.25, 1, -0.55], m: [0, 0.4, 1] } : { p: [-q.B - 0.16 * k, q.S - 0.02 * k, 0.02], x: [-0.6, 0.8, -0.5], m: [0.4, 0.3, 1] };
      const kena = L.atas ? { p: [-lb - 0.12, q.H + 0.1 * k, 0.24 * k], x: [0.02, 0.9, 0.62], m: [0, -0.5, 1] } : kc ? { p: [-q.B - 0.08 * k, q.S - 0.08 * k, 0.3 * k], x: [0, 0.75, 0.75], m: [0, -0.75, 0.75] } : { p: [-q.B - 0.02 * k, q.S - 0.02 * k, 0.36 * k], x: [0.05, 0.75, 0.62], m: [0, -0.5, 1] };
      let a = siap, c = siap, e = 0, f = 0; for (const h of daftar(L.pukul)) { const s = u - h; if (s > -0.34 && s <= -0.09) { c = belakang; e = mulus(s, -0.34, -0.12); } else if (s > -0.09 && s <= 0) { a = belakang; c = kena; e = kl((s + 0.09) / 0.09); f = e; } else if (s > 0 && s < 0.5) { a = kena; c = siap; e = mulus(s, 0.1, 0.5); f = 1 - e; } }
      const tk = [genggam(or, L3(a.p, c.p, e), L3(a.x, c.x, e), L3(a.m, c.m, e)), duduk ? { p: [0.13 * k, q.P + 0.13 * k, or.d.kaki[0] * 0.72], jari: 'santai', arah: [-0.15, -0.15, 1], telapak: [0, -1, 0], siku: [0.7, -0.5, -0.5] } : L.jalan ? w.tk[1] : { p: [q.B + 0.12 * k, q.S - 0.22 * k - g, 0.2 * k], jari: 'santai', arah: [-0.1, 0.4, 1], telapak: [-0.5, -1, 0], siku: [1, -0.5, -0.3] }];
      let y = 0; if (L.loncat) { const s = (u - L.loncat[0]) / 0.72; if (s > 0 && s < 1) y = Math.sin(s * Math.PI) * L.loncat[1]; } const tekuk = L.jalan ? 0 : 0.035 * k;
      return { ...w, tk, ...(L.jalan ? {} : { y, turun: y > 0.01 ? 0 : tekuk, kaki: y > 0.02 ? [{ p: [-0.09 * k, 0, 0.05 * k], angkat: 0.5 }, { p: [0.09 * k, 0.05 * k, -0.17 * k], angkat: 0.9 }] : [-1, 1].map((s) => ({ p: [s * 0.15 * k, 0, s * 0.03], ry: s * 0.3 })) }), badan: [(w.badan || [0])[0] + (kc ? 0.04 : 0.09) * f + (duduk || L.jalan ? 0 : 0.06), (w.badan || [0, 0])[1] + (kc ? 0.03 : 0.12) * f, 0], kepala: w.kepala || [0, 0, 0] };
    },
    /** mengangkat satu benda kecil dengan ujung jari kanan ke depan mata untuk dilihat dekat-dekat. L.mulai; L.samping = sejauh apa dari tengah muka (0.62; 1.15 = di sebelah muka); L.barang boleh kosong bila bendanya pencerita yang ditaruh sendiri */
    cermati(or, t, u, L) { const q = uk(or), k = q.k, m = L.mulai ?? 0, e = mulus(u, m, m + 0.35), d = or.d.kepala, p = L3([-q.B * 0.7, q.S - 0.25 * k, 0.28 * k], [-(L.samping ?? 0.62) * d.a, q.H - 0.2 * k, d.b + 0.2 * k], e); if (L.barang) taruh(or, L.barang, [p[0] + 0.02, p[1] + 0.09, p[2] + 0.03]); return { tk: [{ p, jari: 'pegang', arah: [0.35, 0.8, 0.35], telapak: [0.5, 0.1, -0.85], siku: [-0.8, -0.8, 0.1] }, { p: [q.B * 0.75, q.P + 0.13 * k, 0.24 * k], jari: 'santai', arah: [-0.3, -0.1, 1], telapak: [0, -1, 0], siku: [1, -0.5, -0.3] }], badan: [0.03 * e, 0, 0], kepala: [0.03 * e, 0, 0] }; },
    /** menepok nyamuk di lengan kiri. L.pukul = detik kena; di antaranya tangan kanan menggaruk lengan itu. Bisa sambil duduk */
    tepok_nyamuk(or, t, u, L) {
      const q = uk(or), k = q.k, kiri = [0.03 * k, q.S - 0.2 * k, 0.32 * k], di = [kiri[0] + 0.12 * k, kiri[1] + 0.075 * k, kiri[2] - 0.045 * k], jauh = [-q.B * 0.4, q.S + 0.03 * k, 0.4 * k]; let e = 0; for (const h of daftar(L.pukul)) { const s = u - h; if (s > -0.45 && s <= -0.08) e = Math.max(e, mulus(s, -0.45, -0.15)); else if (s > -0.08 && s <= 0) e = Math.max(e, 1 - (s + 0.08) / 0.08); }
      const g = e < 0.02 && !L.diam ? Math.sin(t * 19) * 0.018 * k : 0, p = L3([di[0] + g, di[1], di[2]], jauh, e); return { tk: [{ p, jari: e > 0.3 ? 'buka' : 'pegang', arah: [0.92, -0.05, 0.25], telapak: [0, -1, 0.05], siku: [-1, -0.25, -0.1] }, { p: kiri, jari: 'santai', arah: [-1, 0.05, 0.12], telapak: [0, -1, 0], siku: [1, -0.55, -0.1] }], badan: [0.05, 0, 0], kepala: [0.12, 0.06, 0] };
    }
  };
}

// ------------------------------------------------------------------ hiasan kepala
const HIAS = {
  ...HIAS_TELINGA, ...HIAS_STOK2,
  /* ikat kepala atlet: melingkar di dahi, simpulnya di belakang */
  ikat_kepala(or) { const g = new T.Group(), K = alat(g), n = 60, y = [0.085, 0.142], pita = (tb, y0, y1, w) => { const p = [], id = []; for (let i = 0; i <= n; i++) for (let j = 0; j <= 4; j++) { const v = or.B.titik(i / n * Math.PI * 2, cm(y0, y1, j / 4), tb); p.push(v.x, v.y, v.z); } for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = i * 5 + j, b = a + 5; id.push(a, b, a + 1, b, b + 1, a + 1); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.Float32BufferAttribute(p, 3)); q.setIndex(id); q.computeVertexNormals(); K.pasang(q, kain(w, { sisi: T.DoubleSide, tepi: 0.4 })); }; pita(0.03, ...y, '#D8322E'); pita(0.0325, 0.107, 0.12, '#FFFDF6'); const b = or.B.titik(Math.PI, 0.11, 0.035); K.bola(0.026, '#D8322E', b.x, b.y, b.z); [-1, 1].forEach((k) => { const q = K.kotak(0.032, 0.12, 0.006, 0.003, '#D8322E', b.x + k * 0.03, b.y - 0.07, b.z - 0.02); q.rotation.set(0.25, 0, k * 0.35); }); return g; },
  /* bentol bekas gigitan nyamuk di muka */
  bentol(or) { const g = new T.Group(), K = alat(g), m = kain('#E0503F', { tepi: 0.5 }); [[0.62, 0.02], [-0.55, 0.06], [-0.8, -0.05], [0.12, 0.13], [0.95, 0.07], [-0.2, 0.09], [0.45, -0.11], [-1.15, 0.03]].forEach(([th, y], i) => { const r = 0.0135 + (i % 3) * 0.003, p = or.B.titik(th, y, 0.001); const q = K.bola(r, m, p.x, p.y, p.z, null, { bayang: false, seg: 14, seg2: 10 }); q.scale.z = 0.75; }); return g; }
};
/** lakon: { hias: ['ikat_kepala', 'bentol'] }. semua = R.orang, pose = daftar { or, nama } yang sedang digambar */
export function hiasi(semua, pose, lakon) {
  Object.values(semua).forEach((q) => { if (q.hias) Object.values(q.hias).forEach((g) => { g.visible = false; }); });
  for (const L of lakon || []) { if (!L.hias) continue; const o = pose.find((q) => q.nama === L.siapa); if (!o) continue; const or = o.or; or.hias = or.hias || {}; for (const n of daftar(L.hias)) { if (!or.hias[n]) { { const [nm, ket] = n.split(':'); or.hias[n] = HIAS[nm](or, ket); } (or.hias[n].userData.induk || or.kepala).add(or.hias[n]); } or.hias[n].visible = true; } }
}
export const NAMA_HIAS = Object.keys(HIAS);
