/**
 * Studio v8 — mesin3d/film/barang-pahlawan.js (modul browser)
 * Untuk episode "Pahlawan Beres" (25 Des 2026): barang dan gerak pahlawan kecil, ranjang yang ditinggikan, mati lampu sederhana, dan kilat petir.
 * Semua pilihan di sini opsional: tanpa pilihan itu gambarnya sama persis dengan sebelum berkas ini ada.
 */
import * as T from 'three';
import { kl, ha, cm, V, kain, tekstur, alat } from './bahan.js';

let pendar0; const pendar = () => pendar0 || (pendar0 = tekstur(128, 128, (q) => { const g = q.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,214,130,.85)'); g.addColorStop(0.45, 'rgba(255,190,90,.36)'); g.addColorStop(1, 'rgba(255,170,60,0)'); q.fillStyle = g; q.fillRect(0, 0, 128, 128); }));
const lembar = (K, w, d, warna, naik) => { const g = new T.PlaneGeometry(w, d, 14, 14); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, naik(p.getX(i) / w * 2, p.getZ(i) / d * 2)); g.computeVertexNormals(); return K.pasang(g, warna); };

export const BARANG_PAHLAWAN = {
  /* cahaya hangat dari kolong: lampu titik + tumpahan cahaya di lantai (ke +z). L.kuat; L.tinggi = tinggi lampunya; L.tumpah = 0 tanpa bercak cahaya di lantai (cahaya pantulan untuk muka) */
  pendar_kolong: (K) => { const p = new T.PointLight('#FFD58E', 2.4, 2.6, 1.2); p.position.set(0, 0.17, 0); K.g.add(p); const m = new T.MeshBasicMaterial({ map: pendar(), transparent: true, depthWrite: false, blending: T.AdditiveBlending }), q = K.pasang(new T.PlaneGeometry(1.9, 1.5), m, 0, 0.012, 0.42, { bayang: false, terima: false }); q.rotation.x = -Math.PI / 2; q.renderOrder = 3; K.g.userData.hidup = (L) => { p.intensity = 2.4 * (L.kuat ?? 1); p.position.y = L.tinggi ?? 0.17; m.opacity = Math.min(1, 0.8 * (L.kuat ?? 1)) * (L.tumpah ?? 1); q.visible = m.opacity > 0; }; },
  /* selimut kecil kotak-kotak untuk barang yang "ditidurkan"; titik nol = tengah, di lantai, panjang ke z */
  selimut_mini: (K) => { const m = kain('', { map: tekstur(256, 256, (q) => { q.fillStyle = '#F9B4CB'; q.fillRect(0, 0, 256, 256); q.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++) { q.fillRect(i * 64, 0, 26, 256); q.fillRect(0, i * 64, 256, 26); } }), sisi: T.DoubleSide, tepi: 0.3 }); lembar(K, 0.2, 0.2, m, (x, z) => 0.075 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(x), 2.6))) + 0.004 + Math.sin(z * 5) * 0.002); },
  /* ujung jubah merah yang tertinggal di luar kolong; tepinya bergelombang di lantai */
  ujung_jubah: (K) => { lembar(K, 0.3, 0.3, kain('#E2574C', { sisi: T.DoubleSide, tepi: 0.3 }), (x, z) => 0.012 + 0.012 * (1 + Math.sin(x * 7 + z * 2)) * (0.6 + 0.4 * z)); }
};

const mulus = (u, a, b) => ha((u - a) / Math.max(1e-4, b - a)), L3 = (a, b, u) => a.map((v, i) => cm(v, b[i], u));
export function gerakPahlawan({ GERAK, taruh, uk, santai }) {
  return {
    /** gaya pahlawan: satu kepalan ke atas, satu di pinggang. L.mulai */
    gaya_pahlawan(or, t, u, L) { const q = uk(or), d = or.d, m = L.mulai ?? 0, e = mulus(u, m, m + 0.26), g = Math.sin(t * 2.4) * 0.006, r = GERAK.pinggang(or, t); r.tk[0] = { p: L3(r.tk[0].p, [-d.kepala.a - 0.1 * q.k, q.S + (d.lengan[0] + d.lengan[1]) * 0.8 + g, 0.07], e), jari: 'genggam', arah: [0, 1, 0.1], telapak: [0.3, 0, 1], siku: [-1, -0.2, 0.1] }; return { ...r, badan: [-0.05 * e, 0.06 * e, 0], kepala: [-0.05 * e, 0, 0.04 * e] }; },
    /** tengkurap di lantai: kepala tegak menghadap ke depan (+z), dua tangan terjulur di depan dagu, badan dan kaki rebah di belakang. Titik tokoh = pinggul; muka ada ±0,65 m (dewasa) atau ±0,45 m (anak) di depannya */
    tengkurap(or, t, u, L) { const q = uk(or), d = or.d, [k1, k2] = d.kaki, hip = 0.2 * q.k, l = d.leher + d.kepala.h * 0.9, c = Math.acos((d.kepala.h * 1.24 - hip) / l), z = l * Math.sin(c), n = Math.sin(t * 1.9 + or.fase) * 0.012; void u; void L; return { turun: q.P - hip, badan: [c, 0, 0], kepala: [-c + 0.02 + n, 0, 0], kaki: [-1, 1].map((k) => ({ p: [k * 0.1 * q.k, 0.07 * q.k, -(k1 + k2) * 0.99], angkat: 1.35, ry: k * 0.2, lutut: [k, 0, 0] })), tk: [-1, 1].map((k) => ({ p: [k * d.kepala.a * 0.42, 0.03, z + d.kepala.b * 0.72], jari: 'santai', arah: [-k * 0.12, 0, 1], telapak: [0, -1, 0], siku: [k, 0.2, -0.3] })) }; },
    /** mendekap satu barang di dada dengan dua tangan; boleh L.jalan dan L.lari. L.barang */
    dekap(or, t, u, L, B) { const q = uk(or), n = L.barang || 'boneka', w = L.jalan ? GERAK[L.lari ? 'lari' : 'jalan'](or, t, u, L, B) : {}, c = DEKAP[n] || {}, y = q.S - 0.13 * q.k + (c.y || 0), z = q.z + 0.13 * q.k + (c.z || 0); taruh(or, n, [c.x || 0, y, z], c.r || [0, 0, 0]); void santai; return { ...w, tk: [-1, 1].map((k) => ({ p: [k * 0.075 * q.k, y - 0.045 * q.k, z - 0.005], jari: 'santai', arah: [-k * 0.85, 0.25, 0.3], telapak: [0, 0.35, -1], siku: [k * 1.2, -0.5, -0.2] })), kepala: [0.08, 0, 0] }; }
  };
}
/** letak barang di dekapan (geser dan putar) */
const DEKAP = { remot: { r: [0.1, 0, 0.35] }, kunci: { y: 0.03, z: 0.02 }, senter: { r: [1.3, 0, 0.12], y: 0, z: -0.02 }, boneka: { y: -0.1, z: 0.02 }, sandal_biru: { r: [Math.PI / 2 - 0.2, 0, 0.2], z: 0.0 }, sendok: { r: [0, 0, 0.3] } };

// ------------------------------------------------------------------ tempat
/** kaki ranjang disambung ke bawah: naskah "tetapan": { "ranjangTinggi": 0.16 } = semua ranjang naik sekian meter sepanjang cerita */
export function tinggikanRanjang(R, v = 0) {
  if (!R.h.ranjang || (R.ranjangNaik || 0) === v) return; R.ranjangNaik = v;
  R.h.ranjang.forEach((G) => { let s = G.userData.sambungan; if (!s) { const kotak = new T.Box3().setFromBufferAttribute(G.children[0].geometry.attributes.position), w = kotak.max.x - kotak.min.x - 0.08, p = kotak.max.z - kotak.min.z - 0.06; s = G.userData.sambungan = new T.Group(); const K = alat(s); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => K.pasang(new T.BoxGeometry(0.07, 1, 0.07), G.children[0].material, a * w / 2, -0.5, b * p / 2)); G.add(s); } G.position.y = v; s.visible = v > 0; s.scale.y = Math.max(0.001, v); });
}

const pulih = []; const ubah = (o, k, v) => { pulih.push([o, k, o[k], v]); o[k] = v; };
/** nilai yang sudah diatur ulang oleh bagian lain (mis. hujan) dibiarkan */
function pulihkan() { while (pulih.length) { const [o, k, v, s] = pulih.pop(); if (o[k] === s) o[k] = v; } }
const tepi = (R) => R.tepiL || (R.tepiL = R.sc.children.find((q) => q.isDirectionalLight && q !== R.utama));
function lampuTempat(R) { if (R.lampuCerita) return R.lampuCerita; const L = { titik: [], bola: [], nyala: new Set() }, benda = Object.values(R.h.benda || {}).map((b) => b.obj.g), p = V(0, 0, 0); R.set.updateMatrixWorld(true); const jalan = (q) => { if (benda.includes(q)) return; if (q.isPointLight) L.titik.push(q); const m = q.material; if (q.isMesh && m && !Array.isArray(m)) { if (m.isMeshBasicMaterial && !m.map && !m.transparent) { q.getWorldPosition(p); if (p.length() < 7 && m.color.r + m.color.g + m.color.b > 0.25) L.bola.push(m); } else if (m.emissiveIntensity > 0 && m.emissive && m.emissive.r + m.emissive.g > 0.1 && m.emissive.getHexString() !== 'ffffff') L.nyala.add(m); } q.children.forEach(jalan); }; jalan(R.set); return (R.lampuCerita = L); }
const PADAM = new T.Color('#5A5248');
/** listrik padam, bentuk paling sederhana: "keadaan": [{ "nama": "mati_lampu", "lilin": 0 }] (nama dan bentuknya sama dengan keadaan.js di cabang tempat; di sana lengkap dengan lilin dan "mulai") */
function matiLampu(R, a) { const m = !!a.malam, L = lampuTempat(R), z = (q, k, f) => ubah(q, k, q[k] * f); z(R.sek, 'intensity', m ? 0.4 : 0.74); z(R.utama, 'intensity', m ? 0.36 : 0.8); z(tepi(R), 'intensity', m ? 0.5 : 1); L.titik.forEach((q) => z(q, 'intensity', 0)); L.nyala.forEach((q) => z(q, 'emissiveIntensity', 0)); L.bola.forEach((q) => ubah(q, 'color', PADAM)); }
/** kilat petir: "kam": { "kilat": [detik, ...] }; dua kedipan dalam ±0,35 detik. x = pengali bila sesudah ini cahayanya masih akan diredupkan keadaan.js */
function kilat(R, a, u, x) { let f = 0; for (const k of [].concat(a.kam.kilat)) { const s = u - k; if (s >= 0 && s < 0.42) f = Math.max(f, s < 0.07 ? 1 : s < 0.13 ? 0.15 : s < 0.2 ? 0.9 : kl(1 - (s - 0.2) / 0.22)); } if (f <= 0) return; ubah(R.sek, 'intensity', R.sek.intensity + 2.1 * f * x); ubah(R.utama, 'intensity', R.utama.intensity + 1.5 * f * x); }
/** keadaan.js (cabang tempat) sudah terpasang? Kalau ya, mati_lampu yang lengkap dikerjakan di sana dan yang sederhana ini diam */
const lengkap = () => !!(globalThis.M3 && globalThis.M3.NAMA && globalThis.M3.NAMA.keadaan);
/** dipanggil tiap bingkai sesudah tokoh diatur */
export function aturPahlawan(R, a, t, S) {
  pulihkan(); tinggikanRanjang(R, (S.tetapan || {}).ranjangTinggi || 0);
  const padam = (a.keadaan || []).some((k) => (k.nama || k) === 'mati_lampu'); if (padam && !lengkap()) matiLampu(R, a);
  if (a.kam && a.kam.kilat != null) kilat(R, a, t - a.mulai, padam && lengkap() ? 2.5 : 1);
}
