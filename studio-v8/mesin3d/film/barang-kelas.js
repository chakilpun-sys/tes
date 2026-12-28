/**
 * Studio v8 — mesin3d/film/barang-kelas.js (modul browser)
 * Benda, gerak, dan baju untuk cerita di sekolah. Didaftarkan lewat barang-stok2.js; tanpa dipakai, gambar cerita lain sama persis.
 *   pencerita tas : L.buka = 0..1 tutupnya terbuka, L.buku = 0..1 sebuah buku menyembul dari dalamnya (keduanya boleh [dari, ke, mulai, selesai])
 *                   dibawa orang: "kiri": "tas_muka" atau gerak "pegang" + barang "tas_muka", pasangannya { "siapa": "tas", "ikut": "nenek", "di": [x, z] }
 *   papan_bintang : papan tempel berisi nama dan bintang. L.baris = [["KARIN", 2], ...], L.mulai/L.jeda = bintang baris terakhir muncul satu per satu
 *   buku_nenek    : buku tugas bersampul nama (L.nama bawaan NENEK); buku_nenek_buka = terbuka, L.balik = [detik, ...] halamannya dibalik
 *   sekolah_dulu  : sekolah berdinding bambu dengan satu jendela, untuk halaman kampung. Jendelanya di z = 0; luar ruangan di +z, papan tulis di dalam (-z)
 *   ngintip       : berdiri di luar jendela, kedua tangan di ambangnya. L.ambang = [x atau z ambang, tinggi], L.muncul = [[detik, 0..1], ...] kepalanya muncul dan turun
 *   digandeng     : satu tangan diulurkan ke titik L.temu (ruang tokoh, meter); harus ditulis SEBELUM pasangannya di lakon
 *   gandeng       : memegang tangan orang yang `digandeng` ("kepada": "nenek"); L.tangan, L.condong. Letak tangannya dibaca dari tangan orang itu, jadi selalu pas
 *   umpet_buku    : buku terbuka diangkat menutupi muka sampai bawah mata; L.angkat = tambahan tinggi
 *   baju teman    : "sekolah" | "2" | "3" | "4" = teman sekelas berseragam (pakai "no" yang berbeda); karin "kampung" = anak kampung zaman dulu
 */
import * as T from 'three';
import { kl, ha, cm, V, acak, kain, kilap, tekstur, alat } from './bahan.js';
import { KOSTUM } from './tamu.js';

const mulus = (u, a, b) => ha((u - a) / Math.max(1e-4, b - a)), L3 = (a, b, u) => a.map((v, i) => cm(v, b[i], u));
const HURUF = '"Archivo Black", Arial, sans-serif', B0 = { bayang: false, terima: false };
const NILAI = (v, u = 0, d = 1) => (Array.isArray(v) ? cm(v[0], v[1], ha((u - (v[2] ?? 0)) / Math.max(0.01, (v[3] ?? d) - (v[2] ?? 0)))) : v ?? 0);
const huruf = (q, s, x, y, z, w, rata = 'center') => { q.font = `900 ${z}px ${HURUF}`; q.textAlign = rata; q.fillStyle = w; q.fillText(s, x, y); };
const contreng = (q, x, y, s, w = '#D8322E') => { q.strokeStyle = w; q.lineWidth = s * 0.2; q.lineCap = q.lineJoin = 'round'; q.beginPath(); q.moveTo(x - s * 0.5, y); q.lineTo(x - s * 0.12, y + s * 0.42); q.lineTo(x + s * 0.62, y - s * 0.55); q.stroke(); };
const garisTulisan = (q, x, y, w, n, warna = '#3A4A86') => { q.strokeStyle = warna; q.lineWidth = 7; q.lineCap = 'round'; q.beginPath(); for (let i = 0; i <= n; i++) { const a = x + w * i / n, b = y + Math.sin(i * 2.1) * 6 - (i % 4 === 1 ? 9 : 0); q[i && i % 7 ? 'lineTo' : 'moveTo'](a, b); } q.stroke(); };

// ------------------------------------------------------------------ tas
/** bentuk yang sama persis dengan pencerita tas, tanpa muka */
function bentukTas(K) { const U = '#7A5BB5', U2 = '#5F439A'; K.kotak(0.3, 0.36, 0.17, 0.075, U, 0, 0.19, 0); K.kotak(0.25, 0.2, 0.08, 0.05, '#9678D0', 0, 0.13, 0.095); K.kotak(0.31, 0.1, 0.18, 0.045, U2, 0, 0.33, 0.004); K.selang([[-0.05, 0.375, -0.03], [-0.04, 0.43, -0.03], [0.04, 0.43, -0.03], [0.05, 0.375, -0.03]], 0.0125, U2); [-1, 1].forEach((k) => { K.selang([[k * 0.08, 0.35, -0.085], [k * 0.12, 0.3, -0.13], [k * 0.12, 0.12, -0.13], [k * 0.1, 0.05, -0.085]], 0.018, U2); K.kotak(0.03, 0.05, 0.02, 0.006, '#FFD84D', k * 0.085, 0.285, 0.098); }); K.bola(0.022, '#FF5C9A', 0.13, 0.24, 0.1); K.bola(0.03, '#FF5C9A', 0.135, 0.2, 0.105, [1, 1, 0.5]); }

const SAMPUL = '#2E8B7A';
const gambarSampul = (nama) => tekstur(340, 440, (q) => { q.fillStyle = SAMPUL; q.fillRect(0, 0, 340, 440); q.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 9; i++) q.fillRect(0, i * 52 + 14, 340, 14); q.fillStyle = '#1F6B5D'; q.fillRect(0, 0, 30, 440); q.fillStyle = '#FFFDF4'; q.beginPath(); q.roundRect(52, 44, 264, 150, 16); q.fill(); q.strokeStyle = '#D8322E'; q.lineWidth = 6; q.strokeRect(62, 54, 244, 130); huruf(q, 'NAMA:', 184, 98, 32, '#7A8A86'); let z = 74; do { q.font = `900 ${z}px ${HURUF}`; z -= 3; } while (q.measureText(nama).width > 226); huruf(q, nama, 184, 168, z, '#1F3A5A'); huruf(q, 'BUKU', 184, 282, 54, '#FFF3D6'); huruf(q, 'TUGAS', 184, 338, 54, '#FFF3D6'); q.fillStyle = '#FFD84D'; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 13 : 30; q[k ? 'lineTo' : 'moveTo'](184 + Math.cos(a) * r, 390 + Math.sin(a) * r); if (!k) { q.beginPath(); q.moveTo(184, 360); } } q.closePath(); q.fill(); });
/** buku tertutup, rebah di y = 0, sampul menghadap ke atas */
function bukuTugas(K, nama = 'NENEK') { K.kotak(0.17, 0.02, 0.22, 0.004, SAMPUL, 0, 0.01, 0); K.kotak(0.158, 0.014, 0.212, 0.002, '#FFFDF4', 0.005, 0.0105, 0); K.kotak(0.17, 0.004, 0.22, 0.002, SAMPUL, 0, 0.0205, 0); const p = K.bidang(0.166, 0.216, kain('', { map: gambarSampul(nama), tepi: 0.1 }), 0, 0.0228, 0); p.rotation.x = -Math.PI / 2; }

/** dipasang ke pencerita tas: tutup yang bisa terbuka dan buku yang menyembul */
export const lengkapiTas = (lama) => (K, B) => {
  const r = lama(K, B), h0 = B.hidup, tutup = K.g.children.slice(2, 4); let G = null;
  const pasang = () => { const P = V(0, 0.338, -0.084), eng = K.grup(P.x, P.y, P.z), mulut = K.grup(0, 0.318, 0), A = alat(mulut), buku = K.grup(0, 0, -0.012); tutup.forEach((m) => { eng.add(m); m.position.sub(P); });
    A.putar([[0.118, 0.0], [0.134, 0.0], [0.141, 0.052], [0.137, 0.06], [0.129, 0.056], [0.121, 0.02]], '#5F439A', 0, 0, 0, { seg: 44 }); A.tabung(0.128, 0.128, 0.004, '#2A1C48', 0, 0.022, 0); mulut.scale.z = 0.56; const b = alat(buku).grup(0, 0, 0); bukuTugas(alat(b)); b.rotation.x = Math.PI / 2 - 0.04; b.position.y = 0.11; return { eng, mulut, buku }; };
  B.hidup = (t, p, muka) => { if (h0) h0(t, p, muka); if (p.buka == null && p.buku == null) { if (G) { G.eng.rotation.x = 0; G.mulut.visible = G.buku.visible = false; } return; } G = G || pasang(); const a = NILAI(p.buka, p._u, p._d), b = NILAI(p.buku, p._u, p._d); G.eng.rotation.x = -2.05 * a; G.mulut.visible = a > 0.04; G.buku.visible = a > 0.04 && b > 0; G.buku.position.y = cm(0.14, 0.285, b); G.buku.rotation.z = Math.sin(t * 2.4) * 0.02 * b; };
  return r;
};

// ------------------------------------------------------------------ baju
const polos = (c, f) => () => kain('', { map: tekstur(1024, 512, (q) => { q.fillStyle = c; q.fillRect(0, 0, 1024, 512); f(q); }) });
const kemeja = polos('#FFFDF6', (q) => { q.fillStyle = 'rgba(0,0,0,.12)'; q.fillRect(510, 0, 4, 512); q.fillStyle = '#C9CED6'; for (let i = 0; i < 6; i++) { q.beginPath(); q.arc(526, 60 + i * 74, 8, 0, 7); q.fill(); } q.strokeStyle = 'rgba(60,70,90,.35)'; q.lineWidth = 5; q.strokeRect(596, 150, 92, 92); q.fillStyle = '#D8322E'; q.fillRect(610, 168, 64, 30); q.fillStyle = '#FFFFFF'; q.fillRect(610, 198, 64, 26); });
const MERAH = '#C42E2A', putra = { baju: kemeja, warnaLengan: '#FFFDF6', celana: MERAH, bentukCelana: 'pendek', perut: null };
const polaRok = polos('#FFFDF6', (q) => { q.fillStyle = '#D8322E'; q.fillRect(0, 262, 1024, 250); for (const x of [452, 552]) q.fillRect(x, 0, 24, 270); q.fillStyle = '#A8201E'; for (let i = 0; i < 26; i++) q.fillRect(i * 40, 300, 5, 212); q.fillStyle = '#FFD84D'; q.fillRect(0, 258, 1024, 12); });
const muka = (o = {}) => ({ ex: 0.074, ey: -0.005, rm: 0.053, my: -0.118, lm: 0.05, alis: { warna: '#22130E', tebal: 0.009, panjang: 0.072 }, pipi: [0.14, -0.065, 0.04], ...o });
KOSTUM.teman = { ...(KOSTUM.teman || {}), sekolah: putra,
  2: { ...putra, badan: [[0.205, -0.14], [0.196, -0.11], [0.168, -0.02], [0.15, 0.07], [0.142, 0.16], [0.12, 0.24], [0.084, 0.29], [0.05, 0.315]], baju: polaRok, celana: null, dalamRok: '#7A1614', kacamata: null, tanpaRambut: 1, gaya: 'kuncir_rendah', rambutWarna: '#2A1712', kulit: '#DFAA80', telapak: '#EDBE98', anting: 1, muka: muka({ bibir: '#B84A55', alis: { warna: '#3A2218', tebal: 0.0065, panjang: 0.064, naik: -0.06 } }), fase: 1.4 },
  3: { ...putra, kacamata: null, tanpaRambut: 1, gaya: 'cepak', rambutWarna: '#1E120D', kulit: '#B27A50', telapak: '#D2A078', muka: muka(), fase: 6.1 },
  4: { ...putra, kacamata: null, tanpaRambut: 1, gaya: 'ikal', rambutWarna: '#2B1A12', kulit: '#C98F66', telapak: '#DDAA82', perut: [0.045, 0.05, 0.1], muka: muka({ lm: 0.056 }), fase: 3.0 } };
/** motif kain yang sama dengan baju Nenek */
const batikNenek = () => kain('', { map: tekstur(1024, 512, (q) => { q.fillStyle = '#7A4A32'; q.fillRect(0, 0, 1024, 512); for (let j = 0; j < 7; j++) for (let i = 0; i < 14; i++) { const x = i * 73 + (j % 2) * 36 + 20, y = j * 73 + 40; q.strokeStyle = '#D9A85A'; q.lineWidth = 6; q.beginPath(); q.arc(x, y, 22, 0, 7); q.stroke(); q.fillStyle = '#F1DDB4'; for (let k = 0; k < 4; k++) { q.beginPath(); q.ellipse(x + Math.cos(k * 1.571) * 11, y + Math.sin(k * 1.571) * 11, 8, 5, k * 1.571, 0, 7); q.fill(); } } }) });
/** rambut hitam disanggul kecil dengan tusuk emas, seperti sanggul Nenek */
const sanggulKecil = (or) => { const B = or.B, H = alat(or.kepala), m = kain('#241510', { tepi: 0.9 }), sd = (th) => { let a = th % (Math.PI * 2); if (a > Math.PI) a -= Math.PI * 2; return Math.abs(a); }, grs = (th) => { const a = sd(th); return a < 0.95 ? cm(0.13, 0.075, ha(a / 0.95)) : a < 1.5 ? cm(0.075, -0.03, ha((a - 0.95) / 0.55)) : cm(-0.03, -0.14, ha((a - 1.5) / 1.4)); };
  H.pasang(or.kulitan(B, (u, v) => { const th = Math.PI + u * Math.PI * 2, y0 = grs(th), s = Math.sin(v * Math.PI / 2), y = cm(y0, B.k.h * 0.998, s), tb = 0.02 * Math.pow(Math.min(1, v * 7), 0.5) * (1 + 0.05 * Math.sin(th * 9 + v * 4)), p = B.titik(th, y, tb); p.y += 0.018 * v * v; if (v >= 1) { p.x *= 0.02; p.z *= 0.02; p.y += 0.004; } return p; }, 64, 18, true), m);
  H.bola(0.075, m, 0, 0.09, -0.222, [1.1, 0.95, 0.78]); const t = H.kapsul(0.0065, 0.17, '#D9A441', 0, 0.108, -0.235); t.rotation.z = 1.1; H.bola(0.014, kilap('#F3C64B'), 0.086, 0.152, -0.235); };
KOSTUM.karin.kampung = { baju: batikNenek, warnaLengan: '#7A4A32', dalamRok: '#3A2016', kulit: '#D09B72', telapak: '#E3B48C', anting: 1, tanpaRambut: 1, tambahan: sanggulKecil, fase: 5.9 };

// ------------------------------------------------------------------ handuk di bahu
/** titik di permukaan badan (sudut a dari depan, tinggi y ruang badan), t = jarak dari kain baju */
const diBadan = (d, a, y, t) => { const P = d.badan; let r = P[P.length - 1][0]; if (y < P[P.length - 1][1]) for (let i = 1; i < P.length; i++) if (y <= P[i][1]) { const w = (y - P[i - 1][1]) / (P[i][1] - P[i - 1][1]); r = cm(P[i - 1][0], P[i][0], w); break; } return V(Math.sin(a) * (r + t), y, Math.cos(a) * (r * 0.84 + t)); };
export const HIAS_KELAS = {
  /** handuk melingkar di tengkuk, dua ujungnya menjuntai di dada: hias: ["handuk"] */
  handuk(or) {
    const d = or.d, g = new T.Group(), yb = d.bahu[1], y0 = yb * 0.3, tex = tekstur(256, 512, (q) => { q.fillStyle = '#7CC8BE'; q.fillRect(0, 0, 256, 512); q.fillStyle = '#FFFDF4'; for (const y of [26, 60, 452, 486]) q.fillRect(0, y - 9, 256, 18); q.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 700; i++) q.fillRect(acak(i) * 256, acak(i + 900) * 512, 5, 5); }), n = 60, m = 10, p = [], uv = [], id = [];
    for (let i = 0; i <= n; i++) { const s = i / n * 2 - 1, k = Math.sign(s) || 1, w = Math.abs(s) /* 0 tengkuk .. 1 ujung */; for (let j = 0; j <= m; j++) { const l = (j / m - 0.5) * 2, f = kl(w / 0.42), c = kl((w - 0.42) / 0.58), a = w < 0.42 ? cm(Math.PI, 0.62, ha(f)) : cm(0.62, 0.5, c), y = w < 0.42 ? cm(yb + 0.035, yb - 0.005, f) : cm(yb - 0.005, y0, c), ag = a + (w < 0.42 ? l * cm(0, 0.26, f) : l * cm(0.26, 0.23, c)), yg = y + (w < 0.42 ? l * cm(0.042, 0.0, f) : 0), q = diBadan(d, k * ag, yg, 0.016 + 0.004 * Math.sin(l * 5 + w * 6) + 0.012 * Math.sin(kl(w / 0.7) * Math.PI)); p.push(q.x, q.y, q.z); uv.push(j / m, i / n); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; id.push(a, b, a + 1, b, b + 1, a + 1); } const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(p, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); G.setIndex(id); G.computeVertexNormals(); alat(g).pasang(G, kain('', { map: tex, sisi: T.DoubleSide, tepi: 0.8 }), 0, 0, 0); g.userData.induk = or.badan; return g;
  }
};

// ------------------------------------------------------------------ benda
const bintang3 = () => { const s = new T.Shape(); for (let k = 0; k < 10; k++) { const a = Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 0.46 : 1; s[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const g = new T.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 2 }); g.scale(0.046, 0.046, 0.046); return g; };
const HALAMAN = [
  ['BACA', (q) => { for (let i = 0; i < 6; i++) garisTulisan(q, 30, 122 + i * 44, i === 5 ? 120 : 214, 30); contreng(q, 236, 356, 52); }],
  ['HITUNG', (q) => { ['7 + 5 = 12', '9 - 4 = 5', '3 + 8 = 11', '6 + 6 = 12'].forEach((s, i) => { huruf(q, s, 28, 136 + i * 58, 36, '#3A4A86', 'left'); contreng(q, 246, 122 + i * 58, 34); }); }],
  ['MENULIS', (q) => { for (let i = 0; i < 4; i++) { q.fillStyle = 'rgba(80,90,130,.35)'; q.fillRect(26, 150 + i * 60, 224, 4); huruf(q, ['NENEK', 'PERGI', 'KE', 'SEKOLAH'][i], 34, 146 + i * 60, 38, '#3A4A86', 'left'); } contreng(q, 236, 300, 52); }],
  ['GAMBAR', (q) => { q.lineWidth = 9; q.lineJoin = 'round'; q.strokeStyle = '#C2603B'; q.strokeRect(76, 200, 124, 104); q.beginPath(); q.moveTo(56, 204); q.lineTo(138, 128); q.lineTo(220, 204); q.stroke(); q.strokeStyle = '#F2A33A'; q.beginPath(); q.arc(230, 116, 24, 0, 7); q.stroke(); q.strokeStyle = '#4E9A3F'; q.beginPath(); q.moveTo(26, 306); q.lineTo(252, 306); q.stroke(); contreng(q, 226, 356, 46); }],
  ['EJAAN', (q) => { ['BU-KU', 'MA-LU', 'RO-TI', 'SA-PI'].forEach((s, i) => { huruf(q, s, 28, 138 + i * 58, 38, '#3A4A86', 'left'); contreng(q, 236, 124 + i * 58, 34); }); }],
  ['NILAI', (q) => { huruf(q, '100', 138, 244, 104, '#D8322E'); q.strokeStyle = '#D8322E'; q.lineWidth = 9; q.lineCap = 'round'; q.beginPath(); q.moveTo(44, 276); q.quadraticCurveTo(140, 300, 236, 272); q.stroke(); for (const x of [78, 138, 198]) { q.fillStyle = '#F6B73C'; q.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 11 : 25; q[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, 340 + Math.sin(a) * r); } q.fill(); } }]
];
let simpanHal = []; const halaman = (i) => (simpanHal[i] = simpanHal[i] || tekstur(276, 396, (q) => { q.fillStyle = '#FFFDF4'; q.fillRect(0, 0, 276, 396); q.fillStyle = 'rgba(90,120,170,.2)'; for (let k = 0; k < 13; k++) q.fillRect(0, 92 + k * 24, 276, 2); huruf(q, HALAMAN[i][0], 138, 58, 34, '#1F6B5D'); q.fillStyle = '#1F6B5D'; q.fillRect(70, 70, 136, 5); HALAMAN[i][1](q); }));

export const BARANG_KELAS = {
  tas_muka: (K) => bentukTas(K),
  /** gagang tak kelihatan yang mengikuti tangan orang yang digandeng; hanya untuk memaskan jari */
  tangan_teman: (K) => { const m = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); const q = K.pasang(new T.CylinderGeometry(1, 1, 1, 22, 6), m, 0, 0, 0, B0); q.scale.set(0.044, 0.09, 0.034); q.position.y = 0.02; },
  papan_bintang: (K) => {
    let kunci = '', B = []; const G = K.grup(), bt = bintang3(), mb = kilap('#FFC93C', { halus: 60, pantul: '#7A5A10' });
    K.g.userData.hidup = (L = {}, u = 0) => {
      const R = L.baris || [['KARIN', 2], ['DODO', 1], ['SITI', 2], ['NENEK', 5]], k = JSON.stringify([R, L.judul]); if (k !== kunci) { kunci = k; G.clear(); B = []; const A = alat(G), n = R.length, w = 1.3, h = 0.3 + n * 0.17; A.kotak(w + 0.08, h + 0.08, 0.035, 0.015, '#A5673D', 0, 0, 0); A.bidang(w, h, kain('', { map: tekstur(1040, Math.round(1040 * h / w), (q, W, H) => { q.fillStyle = '#F7E3B8'; q.fillRect(0, 0, W, H); q.fillStyle = '#2F7FC4'; q.fillRect(0, 0, W, 190); huruf(q, L.judul || 'BINTANG KELAS', W / 2, 130, 92, '#FFFFFF'); R.forEach(([s], i) => { const y = 240 + i * 136; q.fillStyle = i % 2 ? '#FFF6DF' : '#FFFDF4'; q.fillRect(20, y - 20, W - 40, 118); huruf(q, s, 46, y + 66, 68, '#6B2216', 'left'); }); }), tepi: 0 }), 0, 0, 0.0185);
        R.forEach(([, m], i) => { for (let j = 0; j < m; j++) { const q = A.pasang(bt, mb, -0.13 + j * 0.128, h / 2 - (289 + i * 136 - 20) / 1040 * w, 0.024); q.rotation.z = (acak(i * 7 + j) - 0.5) * 0.4; B.push({ q, akhir: i === n - 1, j }); } }); }
      B.forEach(({ q, akhir, j }) => { const t = akhir && L.mulai != null ? kl((u - L.mulai - j * (L.jeda ?? 0.2)) / 0.22) : 1; q.visible = t > 0; const s = t >= 1 ? 1 : 1 + 0.9 * (1 - t); q.scale.setScalar(s); });
    }; K.g.userData.hidup({}); K.g.userData.lebaran = 1;
  },
  buku_nenek: (K) => bukuTugas(K),
  /** terbuka, rebah di y = 0, dibaca dari +z. L.balik = [detik, ...] lembar berikutnya dibalik pada detik itu */
  buku_nenek_buka: (K) => {
    [-1, 1].forEach((k) => { const g = K.grup(); g.rotation.z = k * 0.06; const A = alat(g); A.kotak(0.172, 0.006, 0.224, 0.002, SAMPUL, k * 0.087, 0.003, 0); A.kotak(0.16, 0.012, 0.212, 0.003, '#FFFDF4', k * 0.081, 0.011, 0); });
    const muka2 = (k) => { const g = K.grup(); g.rotation.z = k * 0.06; const q = alat(g).bidang(0.158, 0.21, kain('', { map: halaman(0), tepi: 0 }), k * 0.081, 0.0176, 0); q.rotation.x = -Math.PI / 2; return q; }, kr = muka2(-1), kn = muka2(1);
    const ls = Array.from({ length: 2 }, () => { const g = K.grup(0, 0.0195, 0), geo = new T.PlaneGeometry(0.158, 0.21, 12, 1); geo.rotateX(-Math.PI / 2); geo.translate(0.081, 0, 0); const a = K.pasang(geo, kain('', { map: halaman(0), tepi: 0 }), 0, 0, 0, { di: g }), gb = geo.clone(), uv = gb.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); const b = K.pasang(gb, kain('', { map: halaman(1), tepi: 0, sisi: T.BackSide }), 0, 0, 0, { di: g }); return { g, a, b }; });
    K.g.userData.hidup = (L = {}, u = 0) => { const D = L.balik || [], sls = (i) => kl((u - D[i]) / 0.4); let n = 0; while (n < D.length && sls(n) >= 1) n++; kr.material.map = halaman((n * 2) % 6); kn.material.map = halaman((n * 2 + (n < D.length && u > D[n] ? 3 : 1)) % 6); ls.forEach((x) => { x.g.visible = false; }); if (n < D.length && u > D[n]) { const x = ls[0], e = ha(sls(n)); x.g.visible = true; x.a.material.map = halaman((n * 2 + 1) % 6); x.b.material.map = halaman((n * 2 + 2) % 6); x.g.rotation.z = e * Math.PI; } }; K.g.userData.hidup({}); K.g.userData.lebaran = 1;
  },
  /** sekolah kampung: dinding anyaman bambu 3.6 m, jendela tanpa daun kaca selebar 1.1 (x -0.55..0.55) setinggi 0.8..1.5, atap rumbia; di dalam: papan tulis, lampu, dua murid membelakangi jendela */
  sekolah_dulu: (K) => {
    const any = (u, v) => tekstur(256, 256, (q) => { q.fillStyle = '#D9B877'; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const g = (i + j) % 2; q.fillStyle = g ? '#C9A35E' : '#E3C68C'; q.fillRect(i * 32 + 1, j * 32 + 1, 30, 30); q.fillStyle = 'rgba(90,55,20,.22)'; for (let k = 1; k < 3; k++) g ? q.fillRect(i * 32 + k * 10, j * 32 + 1, 2, 30) : q.fillRect(i * 32 + 1, j * 32 + k * 10, 30, 2); } }, { ulang: [u, v] });
    const dd = (w, h, x, y, z, ry = 0) => { const q = K.bidang(w, h, kain('', { map: any(w * 1.9, h * 1.9), sisi: T.DoubleSide, tepi: 0 }), x, y, z); q.rotation.y = ry; return q; }, ky = '#7A4E2C', ky2 = '#5F3B20';
    dd(1.25, 2.3, -1.175, 1.15, 0); dd(1.25, 2.3, 1.175, 1.15, 0); dd(1.1, 0.8, 0, 0.4, 0); dd(1.1, 0.8, 0, 1.9, 0); dd(3.6, 2.5, 0, 1.25, -2.6); [-1, 1].forEach((k) => dd(2.6, 2.4, k * 1.8, 1.2, -1.3, Math.PI / 2));
    for (const x of [-1.8, -0.6, 0.6, 1.8]) K.kotak(0.09, 2.3, 0.09, 0.012, ky, x, 1.15, 0); for (const y of [0.05, 2.27]) K.kotak(3.7, 0.09, 0.1, 0.012, ky2, 0, y, 0); K.kotak(1.24, 0.06, 0.15, 0.014, ky, 0, 0.8, 0.0); K.kotak(1.24, 0.06, 0.12, 0.014, ky, 0, 1.5, 0.0);
    const at = K.grup(0, 2.3, 0.02), A = alat(at), rb = kain('', { map: tekstur(256, 256, (q) => { q.fillStyle = '#9C7A45'; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { q.fillStyle = ['#B08F58', '#7F5F32', '#C2A268'][i % 3]; q.fillRect(acak(i) * 256, acak(i + 1000) * 256, 2, 22 + acak(i + 50) * 30); } for (let j = 0; j < 5; j++) { q.fillStyle = 'rgba(50,30,10,.35)'; q.fillRect(0, j * 52, 256, 5); } }, { ulang: [4, 2] }), tepi: 0.4 }); const s = A.kotak(4.2, 0.09, 1.0, 0.03, rb, 0, -0.02, 0.3); s.rotation.x = 0.42; for (let i = 0; i < 40; i++) { const q = A.kapsul(0.012, 0.1 + acak(i) * 0.06, i % 2 ? '#B08F58' : '#8E6C3A', -2.05 + i * 0.105, -0.27, 0.77, { seg: 5, bayang: false }); q.rotation.z = (acak(i + 7) - 0.5) * 0.3; } const s2 = A.kotak(4.2, 0.09, 2.9, 0.03, rb, 0, 0.5, -1.5); s2.rotation.x = -0.12;
    const lt = K.bidang(3.6, 2.6, '#A98358', 0, 0.006, -1.3); lt.rotation.x = -Math.PI / 2;
    // papan tulis di dalam
    K.kotak(1.72, 0.96, 0.04, 0.012, ky, 0, 1.42, -2.56); K.bidang(1.6, 0.84, new T.MeshBasicMaterial({ map: tekstur(960, 504, (q) => { q.fillStyle = '#2C3B36'; q.fillRect(0, 0, 960, 504); q.globalAlpha = 0.93; huruf(q, 'A  B  C  D', 480, 200, 150, '#F6F2E6'); huruf(q, '1 + 2 = 3', 480, 400, 130, '#FFE27A'); }) }), 0, 1.42, -2.535, B0); [-1, 1].forEach((k) => K.kotak(0.06, 1.0, 0.06, 0.01, ky2, k * 0.75, 0.5, -2.54));
    // bangku panjang dan dua murid dari belakang
    for (const z of [-1.55]) { K.kotak(1.9, 0.05, 0.3, 0.012, ky, 0, 0.58, z - 0.1); K.kotak(1.9, 0.05, 0.24, 0.012, ky2, 0, 0.33, z + 0.3); [-0.85, 0.85].forEach((x) => { K.kotak(0.05, 0.56, 0.24, 0.01, ky2, x, 0.28, z - 0.1); K.kotak(0.05, 0.31, 0.2, 0.01, ky2, x, 0.155, z + 0.3); }); }
    [[-0.42, '#F4EFE0'], [0.42, '#EADFC6']].forEach(([x, c], i) => { const g = K.grup(x, 0.36, -1.27), M = alat(g); M.putar([[0.135, 0], [0.14, 0.06], [0.125, 0.2], [0.085, 0.27], [0.045, 0.3], [0, 0.3]], c, 0, 0, 0, { seg: 26 }); M.bola(1, '#C28A60', 0, 0.46, -0.01, [0.17, 0.18, 0.165]); M.bola(1, kain('#1E120D', { tepi: 0.8 }), 0, 0.485, 0.012, [0.18, 0.178, 0.175]); if (i) [-1, 1].forEach((k) => { M.bola(0.04, kain('#1E120D', { tepi: 0.8 }), k * 0.17, 0.4, 0.03, [1, 1.7, 1]); M.bola(0.018, '#D8452F', k * 0.165, 0.45, 0.03); }); });
    const lp = new T.PointLight('#FFE6B8', 1.6, 4, 1.4); lp.position.set(0, 2.0, -1.2); K.g.add(lp);
  }
};
export const PEGANG_KELAS = { tas_muka: { p: [-0.13, -0.33, 0.08], b: [0, -0.47, 0.03], bawah: 1 }, buku_nenek: { p: [0.02, -0.06, 0.32], b: [0.02, 0.13, 0.045], r: [1.35, 0, 0] } };

// ------------------------------------------------------------------ gerak
const GANDENG = new Map(), _m = new T.Matrix4(), _s = V(0, 0, 0), _q = new T.Quaternion(), _p = V(0, 0, 0);
export function gerakKelas({ GERAK, taruh, uk, santai }) {
  return {
    ngintip(or, t, u, L, B) {
      const q = uk(or), sk = or.d.skala || 1, s = or.d.lengan[2] / 0.05, [am, ty] = L.ambang || [-2.62, 1.135], K = L.muncul || [[0, 1]]; let v = K[0][1]; for (let i = 1; i < K.length; i++) { const [t0, a] = K[i - 1], [t1, b] = K[i]; if (u >= t0) v = u >= t1 ? b : cm(a, b, ha((u - t0) / Math.max(0.01, t1 - t0))); }
      const o = L.di, h = (L.hadap || 0) * Math.PI / 180, jauh = L.sumbu === 'z' ? (am - o[1]) / Math.cos(h) : (am - o[0]) / Math.sin(h) /* jarak dari tokoh ke ambang, searah hadapnya */, turun = (1 - v) * (L.dalam ?? 0.42), lb = L.lebar ?? 0.23, y0 = L.y || 0;
      return { y: -turun, badan: [L.condong ?? 0.05, 0, 0], kepala: [0.02, 0, 0], tk: [-1, 1].map((k) => ({ p: [k * lb / sk, (ty - y0 + turun) / sk + 0.022 * s, jauh / sk - 0.055 * s], jari: 'santai', arah: [-k * 0.12, -0.02, 1], telapak: [0, -1, 0.05], siku: [k * 0.9, -0.9, -0.2] })) };
    },
    digandeng(or, t, u, L, B) {
      const q = uk(or), sk = or.d.skala || 1, w = L.jalan ? GERAK.jalan(or, t, u, L, B) : { tk: santai(or, t) }, i = L.tangan === 'kanan' ? 0 : 1, k = i ? 1 : -1, tk = w.tk.slice(), g = Math.sin(t * 5.2) * 0.008, m = L.mulai ?? -1, e = mulus(u, m, m + 0.35), p1 = (L.temu || [k * 0.27, 0.56, 0.04]).map((v) => v / sk); p1[1] += g; GANDENG.set(L.siapa, { or, i });
      tk[i] = { p: L3(tk[i].p, p1, e), jari: 'santai', arah: L.arahTangan || [k * 0.35, -0.9, 0.12], telapak: L.telapak || [0, 0, -1], siku: L.siku || [k * 0.4, -0.3, -0.9] };
      return { ...w, tk, badan: [(w.badan || [0])[0] + (L.condong ?? 0), L.toleh ?? (w.badan || [0, 0])[1], 0] };
    },
    gandeng(or, t, u, L, B) {
      const q = uk(or), sk = or.d.skala || 1, w = L.jalan ? GERAK.jalan(or, t, u, L, B) : { tk: santai(or, t) }, i = L.tangan === 'kanan' ? 0 : 1, k = i ? 1 : -1, tk = w.tk.slice(), X = GANDENG.get(L.kepada || 'nenek'), r = { ...w, tk, badan: [(w.badan || [0])[0] + (L.condong ?? 0), L.toleh ?? (w.badan || [0, 0])[1], L.miringBadan ?? 0] }; if (!X) return r;
      const h = X.or.tangan[X.i].h; h.updateWorldMatrix(true, false); h.matrixWorld.decompose(_p, _q, _s); const p0 = L.di || L.dari; _p.x -= (w.x ?? p0[0]) - p0[0]; _p.z -= (w.z ?? p0[1]) - p0[1]; _p.y -= w.y || 0; /* keRuang menghitung dari tempat berangkat; yang sedang berjalan sudah bergeser */ const O = V(...B.keRuang(_p.toArray())), ax = V(...B.keRuang(V(0, 1, 0).applyQuaternion(_q).add(_p).toArray())).sub(O).normalize(), az = V(...B.keRuang(V(0, 0, 1).applyQuaternion(_q).add(_p).toArray())).sub(O).normalize(), bx = ax.clone().cross(az), g = taruh(or, 'tangan_teman', O.toArray()), s2 = X.or.d.lengan[2] / 0.05 * (_s.x / sk); g.quaternion.setFromRotationMatrix(_m.makeBasis(bx, ax, az)); g.scale.setScalar(s2); g.updateMatrix();
      const c = V(0, (L.geser ?? 0.02), 0).applyMatrix4(g.matrix), S = V(k * q.B, q.S, 0), f = c.clone().sub(S).normalize(), s1 = or.d.lengan[2] / 0.05, fx = ax.clone().multiplyScalar(L.balik ? 1 : -1).multiplyScalar(-k) /* jempol ke arah siku orang yang digandeng */, fy = f.clone().addScaledVector(fx, -f.dot(fx)).normalize(), fz = fx.clone().cross(fy);
      tk[i] = { p: c.clone().addScaledVector(fy, -0.08 * s1).addScaledVector(fz, -0.034 * s1).toArray(), jari: 'genggam', arah: fy.toArray(), telapak: fz.toArray(), siku: L.siku || [k * 0.7, -0.6, -0.2], kuat: 1, tetap: 1 }; return r;
    },
    umpet_buku(or, t, u, L) { const q = uk(or), k = q.k, sk0 = Math.min(1, q.k * 1.1), m = L.mulai ?? -1, e = mulus(u, m, m + 0.3), y = cm(q.S - 0.1 * k, q.H - 0.13 * k + (L.angkat || 0), e), z = or.d.kepala.b + 0.13 * k; taruh(or, 'buku_buka', [0, y, z], [cm(0.75, 1.42, e), 0, 0]).scale.setScalar(sk0); return { tk: [-1, 1].map((a) => ({ p: [a * 0.16 * sk0, y - 0.06, z - 0.02], jari: 'pegang', arah: [-a * 0.2, 0.9, 0.2], telapak: [-a * 0.8, 0, 0.4], siku: [a, -0.7, 0] })), badan: [0.04, 0, 0], kepala: [0.05, 0, 0] }; }
  };
}
