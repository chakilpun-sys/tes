/**
 * Studio v8 — mesin3d/film/barang-telinga.js (modul browser)
 * Untuk episode "Adik Nggak Kenal Neneknya Sendiri" (25 Des 2026): anting yang bercerita (di layar ponsel atau di telinga), telinga rinci, bayi bedongan, gambar anak, bingkai foto, dan gerak pasangannya.
 * Semuanya barang/pencerita/gerak baru; tanpa dipakai, gambar cerita lain sama persis.
 */
import * as T from 'three';
import { ha, cm, V, kain, kilap, tekstur, alat } from './bahan.js';

const mulus = (u, a, b) => ha((u - a) / Math.max(1e-4, b - a)), L3 = (a, b, u) => a.map((v, i) => cm(v, b[i], u));
/** angka tetap atau [dari, ke, mulai, selesai] */
const nilai = (v, u = 0) => (Array.isArray(v) ? cm(v[0], v[1], mulus(u, v[2] ?? 0, v[3] ?? 0.4)) : v ?? 0);
const KULIT = '#D09B72', EMAS = '#EDB93F', TK = 0.59; /* telinga di kepala orang = 0,59 x telinga di layar */

/** telinga kanan dilihat dari samping, tinggi 0,17, menghadap +z, muka orangnya di sisi +x. o.nyala = terang seperti di layar */
function telinga(induk, kulit, nyala) {
  const g = new T.Group(); induk.add(g); const A = alat(g), w = (f) => { const c = new T.Color(kulit); if (f < 1) c.multiplyScalar(f); else c.lerp(new T.Color('#FFFFFF'), f - 1); return kain(c.getStyle(), { tepi: 0.5, nyala }); }, B0 = { bayang: !nyala };
  A.bola(1, w(0.97), -0.004, 0.012, 0, [0.055, 0.07, 0.017], B0); A.bola(1, w(1.04), -0.002, -0.056, 0.001, [0.028, 0.03, 0.017], B0);
  A.bola(1, w(0.7), 0.004, 0.002, 0.0085, [0.031, 0.043, 0.0115], B0); A.bola(1, w(0.5), 0.013, -0.008, 0.013, [0.013, 0.018, 0.0085], B0);
  A.selang([[0.028, 0.012, 0.012], [0.042, 0.034, 0.013], [0.036, 0.066, 0.012], [0.008, 0.083, 0.012], [-0.03, 0.073, 0.012], [-0.054, 0.04, 0.012], [-0.055, 0.0, 0.012], [-0.041, -0.036, 0.012], [-0.022, -0.058, 0.01]], 0.0105, w(1.06), { seg: 48, ...B0 }); A.bola(0.0105, w(1.06), 0.028, 0.012, 0.012, null, B0); A.bola(0.0105, w(1.06), -0.022, -0.058, 0.01, null, B0);
  A.selang([[0.006, 0.05, 0.013], [-0.022, 0.034, 0.016], [-0.03, 0.002, 0.016], [-0.018, -0.028, 0.015], [0.006, -0.038, 0.014]], 0.0078, w(1.0), { seg: 30, ...B0 }); A.bola(0.0078, w(1.0), 0.006, 0.05, 0.013, null, B0); A.bola(0.0078, w(1.0), 0.006, -0.038, 0.014, null, B0); A.bola(1, w(1.04), 0.033, -0.006, 0.013, [0.011, 0.017, 0.009], B0);
  return g;
}

// ------------------------------------------------------------------ pencerita: anting
/** yang tampak di belakang telinga: pipi, rambut putih, garis senyum */
const latarLayar = () => tekstur(512, 1000, (q, w, h) => {
  const g = q.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#C98F66'); g.addColorStop(0.6, '#DDA97E'); g.addColorStop(1, '#E6B58C'); q.fillStyle = g; q.fillRect(0, 0, w, h); q.fillStyle = 'rgba(226,110,90,.28)'; q.beginPath(); q.ellipse(505, 700, 95, 80, 0, 0, 7); q.fill();
  q.strokeStyle = 'rgba(140,84,52,.5)'; q.lineWidth = 6; q.lineCap = 'round'; for (const [y, d] of [[300, -26], [335, 0], [370, 26]]) { q.beginPath(); q.moveTo(505, y); q.quadraticCurveTo(470, y + d * 0.3, 445, y + d); q.stroke(); }
  q.fillStyle = '#CFCAC4'; q.beginPath(); q.moveTo(0, 0); q.lineTo(w, 0); q.lineTo(w, 95); q.quadraticCurveTo(430, 150, 400, 235); q.quadraticCurveTo(380, 300, 352, 330); q.quadraticCurveTo(300, 150, 190, 190); q.quadraticCurveTo(70, 250, 70, 440); q.quadraticCurveTo(75, 600, 40, 700); q.lineTo(0, 740); q.closePath(); q.fill();
  q.lineWidth = 5; for (let i = 0; i < 15; i++) { q.strokeStyle = i % 3 ? 'rgba(255,255,255,.55)' : 'rgba(150,143,136,.6)'; q.beginPath(); q.moveTo(w - i * 14, 10 + i * 7); q.quadraticCurveTo(230 - i * 9, 20 + i * 10, 16 + i * 4, 330 + i * 24); q.stroke(); }
});
/** tulisan dan tombol di atas gambar, tanpa rupa aplikasi mana pun */
const tombolLayar = () => tekstur(512, 1000, (q, w) => {
  q.textAlign = 'center'; q.lineJoin = 'round'; q.font = '900 62px "Archivo Black", Arial, sans-serif'; q.lineWidth = 14; q.strokeStyle = 'rgba(40,24,18,.75)'; q.strokeText('NENEK', w / 2, 88); q.fillStyle = '#FFFFFF'; q.fillText('NENEK', w / 2, 88);
  q.fillStyle = '#E2453C'; q.beginPath(); q.arc(w / 2, 905, 58, 0, 7); q.fill(); q.strokeStyle = '#FFFFFF'; q.lineWidth = 17; q.lineCap = 'round'; q.beginPath(); q.arc(w / 2, 938, 38, Math.PI * 1.2, Math.PI * 1.8); q.stroke(); for (const k of [-1, 1]) { q.lineWidth = 21; q.beginPath(); q.moveTo(w / 2 + k * 31, 911); q.lineTo(w / 2 + k * 34, 919); q.stroke(); }
  /* kotak kecil: Adik */ q.save(); q.beginPath(); q.roundRect(352, 776, 136, 190, 22); q.fillStyle = '#F4E3C4'; q.fill(); q.lineWidth = 9; q.strokeStyle = '#FFFFFF'; q.stroke(); q.clip(); q.fillStyle = '#F2EDE2'; q.fillRect(368, 912, 104, 60); q.fillStyle = '#D9534A'; for (const y of [924, 944]) q.fillRect(368, y, 104, 9); q.fillStyle = '#2A1B16'; q.beginPath(); q.moveTo(366, 862); for (let i = 0; i <= 8; i++) q.lineTo(366 + i * 13.5, i % 2 ? 800 : 822); q.lineTo(474, 862); q.fill(); q.fillStyle = '#D59D72'; q.beginPath(); q.ellipse(420, 872, 50, 48, 0, 0, 7); q.fill(); q.fillStyle = '#2A1B16'; for (const x of [402, 438]) { q.beginPath(); q.arc(x, 866, 7, 0, 7); q.fill(); } q.fillStyle = '#8A2F2A'; q.beginPath(); q.arc(420, 882, 17, 0, Math.PI); q.fill(); q.restore();
});
export const PENCERITA_TELINGA = {
  /**
   * anting Nenek. L.layar = 1: tampil di layar ponsel yang bersandar (tinggi 0,33), menggantung di telinga Nenek; L.tekan = 0..1 atau [dari, ke, mulai, selesai] telinganya makin nempel, antingnya gepeng.
   * L.pakai = 'nenek': menempel di telinga kanan Nenek yang sedang digambar (di = tempat Nenek). Tanpa keduanya: anting tergeletak.
   */
  anting(K, B) {
    const hp = K.grup(0, 0, 0), H = alat(hp), TB = { bayang: false, terima: false }; H.kotak(0.18, 0.34, 0.02, 0.024, '#2B2F3A', 0, 0.17, -0.008); const dalam = H.grup(0, 0.17, 0), D = alat(dalam); D.bidang(0.16, 0.312, new T.MeshBasicMaterial({ map: latarLayar() }), 0, 0, 0.0045, TB); const depan = D.bidang(0.16, 0.312, new T.MeshBasicMaterial({ map: tombolLayar(), transparent: true, depthWrite: false }), 0, 0, 0.034, TB); depan.renderOrder = 5;
    for (const [w, h, x, y] of [[0.18, 0.016, 0, 0.162], [0.18, 0.016, 0, -0.162], [0.012, 0.34, 0.085, 0], [0.012, 0.34, -0.085, 0]]) D.kotak(w, h, 0.036, 0.007, '#2B2F3A', x, y, 0.018); const pg = H.kotak(0.06, 0.18, 0.012, 0.005, '#E2574C', 0, 0.1, -0.05); pg.rotation.x = -0.35; const gagang = D.selang([[0.079, 0.052, 0.012], [0.03, 0.056, 0.016], [-0.006, 0.058, 0.02]], 0.0042, kain('#6B3A22', { tepi: 0.4, nyala: 0.2 }), TB); /* gagang kacamata */
    const kuping = D.grup(-0.004, 0.022, 0.009); telinga(kuping, KULIT, 0.34); hp.rotation.x = -0.1;
    const g = K.grup(0, 0, 0), A = alat(g), mas = kain(EMAS, { tepi: 0.8, nyala: 0.2 }); A.bola(0.03, mas, 0, 0, 0, null, { seg: 36, seg2: 26 }); A.cincin(0.0075, 0.0022, kilap('#F6D36B', { halus: 90 }), 0, 0.0345, 0, { seg: 20 }); A.putar([[0, 0], [0.012, 0], [0.013, 0.004], [0.006, 0.007], [0, 0.007]], kilap('#F6D36B', { halus: 90 }), 0, 0.0255, 0, { seg: 24 });
    B.hidup = (t, p) => { const u = p._u || 0, lay = !!p.layar, e = lay ? nilai(p.tekan, u) : 0, luar = g.parent.parent, ay = Math.sin(t * 2.1) * 0.05; luar.rotation.x = luar.rotation.z = 0; hp.visible = lay; gagang.position.set(0.034 * e, 0.012 * e, -0.012 * e); kuping.scale.set(1 + 0.22 * e, 1 + 0.16 * e, 1 - 0.55 * e); kuping.position.y = 0.022 + 0.004 * Math.sin(t * 1.3) * (1 - e); if (lay) { if (g.parent !== dalam) dalam.add(g); g.scale.set(1 + 0.24 * e, 1 - 0.16 * e, 1 - 0.5 * e); g.position.set(-0.004 + Math.sin(t * 2.1) * 0.0012, -0.078 - 0.012 * e, 0.026); g.rotation.set(0.04, 0, ay * (1 - e)); } else { if (g.parent !== K.g) K.g.add(g); const s = p.pakai ? 0.72 : 1; g.scale.setScalar(s); g.position.set(0, p.pakai ? 0 : 0.03, 0); g.rotation.set(0, 0, p.pakai ? ay * 0.6 : 0); } };
    return { induk: g, di: [0, 0, 0], surf: (x, y) => Math.sqrt(Math.max(0.0001, 0.0302 ** 2 - x * x - y * y)), tinggi: 0.09, m: { ex: 0.0118, ey: 0.0062, rm: 0.0092, my: -0.0125, lm: 0.0112, kulit: '#D9A233', alis: { warna: '#8A5A12', tebal: 0.0017, panjang: 0.0135 }, bibir: '#8A4A12', fase: 2.2, putarMata: 0.3 } };
  }
};
/** menggantungkan anting di telinga kanan orang yang memakainya; dipanggil sesudah semua tokoh berpose */
export function pasangAnting(semua, pose, lakon) {
  for (const L of lakon || []) { if (L.siapa !== 'anting' || !L.pakai) continue; const o = pose.find((q) => q.nama === L.pakai), b = Object.values(semua).find((q) => q.nama === 'anting' && q.g.visible); if (!o || !b) continue; const or = o.or, kp = or.kepala; kp.updateWorldMatrix(true, false); const q = new T.Quaternion(); kp.getWorldQuaternion(q); const p = kp.localToWorld(V(-(or.d.kepala.a + 0.024), -0.08, 0.004)), ind = b.g.parent; if (ind) ind.worldToLocal(p); b.g.position.copy(p); b.g.quaternion.copy(q.multiply(new T.Quaternion().setFromEuler(new T.Euler(0, -Math.PI / 2 + 0.12, 0))));  }
}
/** hias 'telinga': telinga rinci di kedua sisi, sama bentuknya dengan yang di layar */
export const HIAS_TELINGA = { telinga(or) { const g = new T.Group(); [-1, 1].forEach((k) => { const q = new T.Group(); g.add(q); q.position.set(k * (or.d.kepala.a + 0.013), -0.01, -0.004); q.rotation.y = k * (Math.PI / 2 - 0.12); q.scale.set(-k * TK * 1.04, TK * 1.04, TK * 1.15); telinga(q, or.d.kulit, 0); }); return g; } };

// ------------------------------------------------------------------ barang
const tinta = '#4A342A';
/** gambar buatan Adik: keluarga kecil-kecil, dan satu telinga besar berkaki */
const gambarAnak = () => tekstur(720, 960, (q, w, h) => {
  q.fillStyle = '#FFFBF0'; q.fillRect(0, 0, w, h); q.lineCap = q.lineJoin = 'round'; const g = (c, t, ...p) => { q.strokeStyle = c; q.lineWidth = t; q.beginPath(); q.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) q.lineTo(p[i], p[i + 1]); q.stroke(); }, tl = (s, x, y, f, c, r = 0) => { q.save(); q.translate(x, y); q.rotate(r); q.font = `900 ${f}px "Archivo Black", Arial, sans-serif`; q.textAlign = 'center'; q.fillStyle = c; q.fillText(s, 0, 0); q.restore(); };
  q.fillStyle = '#F6C94B'; q.beginPath(); q.arc(70, 66, 44, 0, 7); q.fill(); for (let i = 0; i < 9; i++) { const a = i * 0.7; g('#F6C94B', 9, 70 + Math.cos(a) * 58, 66 + Math.sin(a) * 58, 70 + Math.cos(a) * 82, 66 + Math.sin(a) * 82); } tl('KELUARGAKU', 415, 92, 66, '#E2574C', -0.03); for (let i = 0; i < 24; i++) g('#7DB356', 9, 10 + i * 30, 880, 22 + i * 30, 846 + (i % 3) * 8);
  /* orang lidi */ const o = (x, t, c, r, rambut) => { const y = 860 - t; g(tinta, 9, x, y + r, x, 860 - t * 0.33); g(tinta, 9, x - r * 0.8, 860, x, 860 - t * 0.33, x + r * 0.8, 860); g(tinta, 9, x - r * 1.15, y + r * 2.6, x, y + r * 1.6, x + r * 1.15, y + r * 2.6); q.fillStyle = c; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); q.lineWidth = 7; q.strokeStyle = tinta; q.stroke(); q.fillStyle = tinta; for (const k of [-1, 1]) { q.beginPath(); q.arc(x + k * r * 0.36, y - r * 0.1, 5, 0, 7); q.fill(); } q.beginPath(); q.arc(x, y + r * 0.2, r * 0.42, 0.2, Math.PI - 0.2); q.lineWidth = 6; q.stroke(); rambut(x, y, r); };
  o(62, 300, '#F3CDA4', 40, (x, y) => { g(tinta, 10, x - 18, y + 9, x + 18, y + 9); }); o(158, 270, '#F3CDA4', 38, (x, y, r) => { q.fillStyle = tinta; q.beginPath(); q.arc(x, y - r * 0.9, 17, 0, 7); q.fill(); }); o(244, 200, '#F3CDA4', 33, (x, y, r) => { for (const k of [-1, 1]) g(tinta, 11, x + k * r, y - 6, x + k * (r + 20), y + 26); }); o(318, 150, '#F3CDA4', 29, (x, y, r) => { for (let i = -2; i <= 2; i++) g(tinta, 7, x + i * 9, y - r + 3, x + i * 12, y - r - 15); });
  /* Nenek = telinga berkaki */ const cx = 528, cy = 420; q.lineWidth = 16; g(tinta, 15, cx - 48, 690, cx - 56, 850, cx - 88, 852); g(tinta, 15, cx + 34, 690, cx + 44, 850, cx + 80, 852); g(tinta, 15, cx - 150, 470, cx - 205, 560); g(tinta, 15, cx + 128, 470, cx + 168, 380);
  q.fillStyle = '#EBB183'; q.strokeStyle = tinta; q.lineWidth = 15; q.beginPath(); q.moveTo(cx + 70, cy + 40); q.bezierCurveTo(cx + 175, cy - 40, cx + 160, cy - 270, cx - 5, cy - 262); q.bezierCurveTo(cx - 180, cy - 255, cx - 205, cy - 20, cx - 130, cy + 130); q.bezierCurveTo(cx - 95, cy + 210, cx - 70, cy + 285, cx + 5, cy + 280); q.bezierCurveTo(cx + 95, cy + 272, cx + 60, cy + 150, cx + 70, cy + 40); q.closePath(); q.fill(); q.stroke();
  q.lineWidth = 14; q.strokeStyle = '#B06B44'; q.beginPath(); q.moveTo(cx + 95, cy - 70); q.bezierCurveTo(cx + 85, cy - 205, cx - 110, cy - 215, cx - 118, cy - 45); q.bezierCurveTo(cx - 120, cy + 60, cx - 60, cy + 90, cx - 45, cy + 150); q.stroke(); q.beginPath(); q.moveTo(cx + 25, cy - 105); q.bezierCurveTo(cx - 70, cy - 130, cx - 75, cy + 10, cx - 5, cy + 45); q.bezierCurveTo(cx + 50, cy + 60, cx + 55, cy - 10, cx + 10, cy - 20); q.stroke();
  q.fillStyle = '#F6B73C'; q.strokeStyle = tinta; q.lineWidth = 10; q.beginPath(); q.arc(cx + 8, cy + 322, 38, 0, 7); q.fill(); q.stroke(); tl('NENEK', 528, 928, 62, '#7A4A32', 0.02); tl('BAPAK', 60, 926, 27, tinta); tl('IBU', 158, 926, 27, tinta); tl('KARIN', 244, 926, 27, tinta); tl('AKU', 320, 926, 27, tinta);
});
export const BARANG_TELINGA = {
  /* kertas gambar Adik, tegak, titik nol di tengah. Punggungnya putih polos */
  gambar_nenek: (K) => { const w = 0.3, h = 0.4; K.bidang(w, h, kain('', { map: gambarAnak(), tepi: 0.1, nyala: 0 }), 0, 0, 0.0014, { bayang: true }); K.bidang(w, h, kain('#F4EEDF', { tepi: 0.2 }), 0, 0, -0.0014).rotation.y = Math.PI; },
  /* bayi dibedong, rebah melintang di dekapan; kepalanya di sisi kiri orang yang menggendong */
  bayi: (K) => { const g = K.grup(0, 0, 0), A = alat(g); g.rotation.z = 0.28; const bd = kain('', { map: tekstur(256, 256, (q) => { q.fillStyle = '#BFE0EA'; q.fillRect(0, 0, 256, 256); q.fillStyle = '#FFFFFF'; for (let i = 0; i < 24; i++) { q.beginPath(); q.arc((i % 6) * 43 + (Math.floor(i / 6) % 2) * 21 + 10, Math.floor(i / 6) * 64 + 30, 9, 0, 7); q.fill(); } }), tepi: 0.7 }); A.bola(1, bd, -0.05, 0, 0, [0.17, 0.085, 0.085]); A.bola(1, bd, 0.105, 0.012, -0.012, [0.085, 0.088, 0.08]); const ku = '#DDA87E'; A.bola(0.07, ku, 0.115, 0.02, 0.022, [1, 0.96, 0.92]); const ri = '#241813'; for (let i = -2; i <= 2; i++) { const r = A.kapsul(0.0055, 0.026, ri, 0.115 + 0.012, 0.02 + 0.066 - Math.abs(i) * 0.004, 0.036 + i * 0.012); r.rotation.set(i * 0.25, 0, -0.35 + i * 0.1); } A.bola(1, ri, 0.121, 0.062, 0.018, [0.046, 0.03, 0.046]);
    for (const k of [-1, 1]) A.selang([[0.115 + k * 0.026 - 0.011, 0.02, 0.0825], [0.115 + k * 0.026, 0.0155, 0.084], [0.115 + k * 0.026 + 0.011, 0.02, 0.0825]], 0.0024, ri, { seg: 10 }); A.bola(0.0085, '#CF9468', 0.115, 0.008, 0.088); A.selang([[0.104, -0.012, 0.084], [0.115, -0.018, 0.084], [0.126, -0.012, 0.084]], 0.0024, '#A8443C', { seg: 10 }); for (const k of [-1, 1]) A.bola(0.012, '#E88D78', 0.115 + k * 0.043, 0.0, 0.068, [1, 0.8, 0.5]); },
  /* bingkai foto berlubang, dipasang di depan kamera: yang di belakangnya jadi isi foto. L.lebar, L.tinggi = lubangnya; titik nol di tengah */
  bingkai_foto: (K) => { let kunci = ''; const g = K.grup(); K.g.userData.hidup = (L) => { const w = L.lebar ?? 0.4, h = L.tinggi ?? 0.5, k = w + '|' + h; if (k === kunci) return; kunci = k; g.clear(); const kotakLubang = (W, H2, w2, h2, tb, m, z) => { const s = new T.Shape(); s.moveTo(-W / 2, -H2 / 2); s.lineTo(W / 2, -H2 / 2); s.lineTo(W / 2, H2 / 2); s.lineTo(-W / 2, H2 / 2); s.closePath(); const q = new T.Path(); q.moveTo(-w2 / 2, -h2 / 2); q.lineTo(-w2 / 2, h2 / 2); q.lineTo(w2 / 2, h2 / 2); q.lineTo(w2 / 2, -h2 / 2); q.closePath(); s.holes.push(q); const e = new T.Mesh(new T.ExtrudeGeometry(s, { depth: tb, bevelEnabled: true, bevelSize: tb * 0.18, bevelThickness: tb * 0.18, bevelSegments: 2 }), m); e.position.z = z; e.castShadow = false; e.receiveShadow = false; g.add(e); }; const r = Math.min(w, h); kotakLubang(w * 5, h * 5, w * 1.02, h * 1.02, r * 0.01, new T.MeshBasicMaterial({ color: '#D9B98C' }), -r * 0.03); kotakLubang(w * 1.2, h + w * 0.2, w * 1.07, h + w * 0.07, r * 0.045, kain('#8A5130', { tepi: 0.5, nyala: 0.25 }), 0); kotakLubang(w * 1.09, h + w * 0.09, w, h, r * 0.012, new T.MeshBasicMaterial({ color: '#FFF8E8' }), 0); }; K.g.userData.hidup({}); }
};

// ------------------------------------------------------------------ gerak
export function gerakTelinga({ taruh, uk }) {
  return {
    /** membuka kedua tangan lebar-lebar, siap memeluk. L.mulai */
    rentang(or, t, u, L) { const q = uk(or), k = q.k, m = L.mulai ?? 0, e = mulus(u, m, m + 0.4), g = Math.sin(t * 3.1) * 0.014; return { tk: [-1, 1].map((s) => ({ p: L3([s * (q.B + 0.05 * k), q.P + 0.03 * k, 0.06 * k], [s * (q.B + 0.25 * k), q.S - 0.02 * k + g, 0.24 * k], e), jari: 'buka', arah: [s * 0.55, 0.35, 0.75], telapak: [-s * 0.55, 0.35, 0.75], siku: [s * 0.8, -0.8, -0.2] })), badan: [0.05 * e, 0, Math.sin(t * 1.6) * 0.02], kepala: [0.03, 0, 0.05 * e] }; },
    /** memegang kertas gambar dengan dua tangan di depan dada, gambarnya menghadap ke depan. L.barang (gambar_nenek), L.mulai, L.naik = tambahan tinggi, L.balik = 1 gambarnya menghadap dirinya */
    pamer(or, t, u, L) { const q = uk(or), k = q.k, m = L.mulai ?? -1, e = mulus(u, m, m + 0.35), s = or.d.skala || 1, y = q.S - 0.12 * k + (L.naik || 0) / s - (1 - e) * 0.12 * k + Math.sin(t * 1.9) * 0.003, z = 0.36 * k + 0.02, sk = L.ukuran ?? 0.8, g = taruh(or, L.barang || 'gambar_nenek', [0, y, z], [L.balik ? 0.12 : -0.1, L.balik ? Math.PI : 0, 0]); g.scale.setScalar(sk); return { tk: [-1, 1].map((a) => ({ p: [a * (0.15 * sk + 0.012), y - 0.09 * sk, z - 0.045], jari: 'pegang', arah: [-a * 0.35, 0.85, 0.4], telapak: [-a * 0.7, 0.1, 0.7], siku: [a * 0.9, -0.7, -0.2] })), badan: [-0.02, 0, 0] }; },
    /** menyodorkan barang kecil ke depan dengan tangan kanan (menyuapi, memberi). L.barang, L.mulai */
    sodor(or, t, u, L) { const q = uk(or), k = q.k, m = L.mulai ?? 0, e = mulus(u, m, m + 0.4), p = L3([-q.B * 0.8, q.P + 0.1 * k, 0.2 * k], [-0.06 * k, q.S + (L.naik || 0), 0.44 * k], e), g = Math.sin(t * 6) * 0.006 * e; if (L.barang) taruh(or, L.barang, [p[0] + 0.012, p[1] + 0.05 + g, p[2] + 0.05], [0.1, 0.2, 0]); return { tk: [{ p: [p[0], p[1] + g, p[2]], jari: 'pegang', arah: [0.15, 0.55, 0.8], telapak: [0.6, -0.2, 0.3], siku: [-0.8, -0.8, 0] }, { p: [q.B + 0.05 * k, q.P + 0.05 * k, 0.07 * k], jari: 'santai', arah: [0, -1, 0.2], telapak: [-1, 0, 0] }], badan: [0.07 * e, 0, 0], kepala: [0.05, 0, 0.07 * e] }; },
    /** kedua telapak mendorong ke depan berulang: "jauhin dikit" */
    jauhkan(or, t, u, L) { const q = uk(or), k = q.k, f = 0.5 - 0.5 * Math.cos((u + (L.tunda || 0)) * 6.4), e = mulus(u, 0, 0.25); return { tk: [-1, 1].map((s) => ({ p: L3([s * (q.B + 0.05 * k), q.P + 0.05 * k, 0.07 * k], [s * 0.135 * k, q.S - 0.09 * k, cm(0.24, 0.4, f) * k], e), jari: 'buka', arah: [0, 1, 0.12], telapak: [0, 0.05, 1], siku: [s * 0.9, -0.7, -0.1] })), badan: [0.05 * f * e, 0, 0], kepala: [0.04 * f, 0, 0] }; }
  };
}
