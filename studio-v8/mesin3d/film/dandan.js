/**
 * Studio v8 — mesin3d/film/dandan.js (modul browser)
 * Dandanan yang dipasang dari naskah, terpisah dari baju. Semuanya MATI kecuali diminta, jadi rupa tokoh yang sudah dikenal penonton tidak berubah.
 * L.pakai = ["helm", ["peci", "#1E1E24"], ...]  -> dipakai sepanjang potongan; untuk satu cerita penuh: story.tetapan.ibu = { "pakai": ["kerudung"] }.
 *   helm | peci | kerudung | tudung (topi jas hujan) | rapi (baru dicukur, licin mengilap) | kusut (bangun tidur) | sendok (sendok kayu terselip di sanggul Ibu) | kain_cukur (hanya untuk yang duduk dicukur)
 * L.tempel = { nasi: 1|2, gembung: 1, permen: 1, remah: 1, susu: 1, bedak: 1 } -> menempel di muka, boleh berbeda tiap potongan.
 */
import * as T from 'three';
import { acak, cm, ha, kl, V, kain, kilap, alat } from './bahan.js';

export const DANDANAN = ['helm', 'peci', 'kerudung', 'tudung', 'rapi', 'kusut', 'sendok', 'kain_cukur'], TEMPELAN = ['nasi', 'gembung', 'permen', 'remah', 'susu', 'bedak'];
const urai = (p) => Object.fromEntries((p || []).map((x) => (Array.isArray(x) ? [x[0], x[1] || 1] : [x, 1])));
const PANJANG = ['ibu', 'kakak', 'nenek', 'warung', 'karin'], RAMBUT = { bapak: '#2B1C15', ibu: '#2E1A14', kakek: '#D9D4CC', nenek: '#CFCAC4' };
/** perubahan ciri tokoh karena dandanannya; rambut aslinya dilepas bila akan menembus penutup kepala */
export function dandani(d, siapa, pakai) {
  const p = urai(pakai), w = (k, c) => (typeof p[k] === 'string' ? p[k] : c), r = { dandan: p }, rb = d.rambutWarna || RAMBUT[siapa] || '#241510';
  if (p.helm) { r.helm = w('helm', '#D8452F'); if (PANJANG.includes(siapa)) { r.tanpaRambut = 1; r.gaya = siapa === 'karin' ? 'kuncir_rendah' : 'panjang'; r.rambutWarna = rb; } }
  if (p.peci) { r.peci = null; r.peciBaru = w('peci', '#1E1E24'); r.tanpaRambut = 1; r.gaya = null; r.rambutWarna = rb; }
  if (p.kerudung) { r.tanpaRambut = 1; r.gaya = null; r.anting = 0; r.kerudung = w('kerudung', '#F1E6D2'); r.peci = r.helm = r.peciBaru = null; }
  if (p.tudung) { r.tanpaRambut = 1; r.gaya = 'poni'; r.rambutWarna = rb; r.tudung = w('tudung', d.warnaLengan || '#FFD23F'); }
  if (p.rapi || (p.kusut && siapa !== 'karin')) { r.tanpaRambut = 1; r.rambutWarna = rb; r.gaya = (p.rapi ? 'rapi' : 'kusut') + (siapa === 'bapak' ? '_bapak' : ''); }
  return r;
}

/** o = { rambut, kulitan, sudut } dari orang.js */
export function pasangDandan(or, siapa, B, H, K, { rambut, kulitan, sudut }) {
  const d = or.d, hk = B.k, p = d.dandan || {}, ht = kain(d.rambutWarna || '#241510', { tepi: 0.9 }), R = (f, t, m = ht, a, g) => H.pasang(rambut(B, f, t, a, g), m), G = d.gaya;
  const garis = (a1, y1, y2, y3) => (th) => { const a = sudut(th); return a < a1 ? cm(y1, y1 - 0.03, a / a1) : a < 1.5 ? cm(y1 - 0.03, y2, ha((a - a1) / (1.5 - a1))) : cm(y2, y3, ha((a - 1.5) / 1.4)); };
  if (G === 'panjang') R(garis(0.95, 0.13, -0.06, -0.17), 0.02);
  if (G === 'kuncir_rendah') { R(garis(0.95, 0.12, -0.06, -0.15), 0.02); or.ekor2 = [-1, 1].map((k) => { const e = H.grup(k * 0.19, -0.13, -0.09); H.bola(0.03, '#FFD84D', k * 0.01, 0, 0, null, { di: e }); for (const [r, x, y] of [[0.045, 0.025, -0.045], [0.045, 0.035, -0.115], [0.03, 0.036, -0.175]]) H.bola(r, ht, k * x, y, 0, [1, 1.2, 0.95], { di: e }); return e; }); }
  if (G === 'poni') { R(garis(0.95, 0.09, -0.02, -0.1), 0.008); for (const x of [-0.09, -0.045, 0, 0.045, 0.09]) { const c = H.bola(0.034, ht, x, 0.098 - x * x, B.depan(x, 0.1) - 0.012, [0.9, 1.1, 0.5]); c.rotation.z = x * 3; } }
  if (G === 'cepak') R(garis(1.05, 0.115, 0.02, -0.12), 0.013);
  if (G === 'belah') { R(garis(0.95, 0.125, 0.0, -0.13), 0.024); H.selang([[0.07, 0.15, B.depan(0.07, 0.15) + 0.004], [0.0, 0.18, B.depan(0, 0.18) + 0.018], [-0.08, 0.155, B.depan(-0.08, 0.155) + 0.012], [-0.15, 0.09, B.depan(-0.15, 0.09) + 0.004]], 0.022, ht); }
  if (G === 'ikal') { R(garis(1.0, 0.13, 0.0, -0.13), 0.016); for (let i = 0; i < 40; i++) { const th = acak(i) * 6.283, a = sudut(th), y = cm(a < 1.1 ? 0.15 : -0.07, 0.215, acak(i + 60)), q = B.titik(th, y, 0.018); H.bola(0.034 + acak(i + 9) * 0.01, ht, q.x, q.y + 0.01, q.z, null, { seg: 12, seg2: 8 }); } }
  if (G === 'kusut') { R(garis(0.95, 0.125, 0.0, -0.13), 0.022, ht, 0.998, 0.1); duri(24, 0.03, 0.085, 0.07); }
  if (G === 'rapi') { const m = kilap(d.rambutWarna || '#241510', { halus: 130, pantul: '#FFFFFF' }); R(garis(0.95, 0.13, 0.0, -0.12), 0.019, m); for (let i = 0; i < 7; i++) { const x = -0.12 + i * 0.036, q = []; for (let j = 0; j <= 6; j++) { const z = cm(hk.b * 0.8, -hk.b * 0.86, j / 6), l = Math.max(0, 1 - Math.pow(Math.abs(x) / hk.a, 2.4) - Math.pow(Math.abs(z) / hk.b, 2.4)); q.push([x, hk.h * Math.pow(l, 1 / 2.4) + 0.012, z]); } H.selang(q, 0.0105, m, { seg: 26 }); } }
  /* Bapak: rambutnya memang cuma di samping dan enam helai di atas. Rapi = helainya sejajar dan mengilap; kusut = berdiri ke mana-mana */
  if (G === 'rapi_bapak' || G === 'kusut_bapak') { const rp = G === 'rapi_bapak', m = rp ? kilap('#1E120D', { halus: 150, pantul: '#FFFFFF' }) : ht; H.pasang(kulitan(B, (u, v) => { const th = Math.PI + (u - 0.5) * 2 * 1.78, uj = Math.abs(u - 0.5) * 2, tp = cm(rp ? 0.05 : 0.08, rp ? -0.02 : 0.0, uj ** 3), y = cm(cm(rp ? -0.1 : -0.14, rp ? -0.045 : -0.05, uj * uj), tp, v), tb = (rp ? 0.015 : 0.026) * Math.pow(Math.sin(Math.PI * kl(v * 0.94 + 0.03)), 0.5) * Math.pow(Math.sin(Math.PI * kl(u * 0.98 + 0.01)), 0.35) * (rp ? 1 : 1 + 0.22 * Math.sin(u * 60 + v * 9)); return B.titik(th, y, tb); }, 56, 16), m);
    if (rp) { for (let i = 0; i < 9; i++) { const z = 0.125 - i * 0.03, q = []; for (let j = 0; j <= 8; j++) { const x = cm(-hk.a * 0.93, hk.a * 0.93, j / 8), l = Math.max(0, 1 - Math.pow(Math.abs(x) / hk.a, 2.4) - Math.pow(Math.abs(z) / hk.b, 2.4)); q.push([x, Math.max(0.055, hk.h * Math.pow(l, 1 / 2.4)) + 0.004, z]); } H.selang(q, 0.0115, m, { seg: 30 }); } }
    else { for (let i = 0; i < 9; i++) { const x = -0.13 + i * 0.031, z = 0.07 - acak(i) * 0.15, l = Math.max(0, 1 - Math.pow(Math.abs(x) / hk.a, 2.4) - Math.pow(Math.abs(z) / hk.b, 2.4)), y = hk.h * Math.pow(l, 1 / 2.4), s = (acak(i + 5) - 0.5) * 0.16; H.selang([[x, y - 0.006, z], [x + s * 0.3, y + 0.05, z + 0.01], [x + s, y + 0.095 + acak(i + 8) * 0.03, z + (acak(i + 3) - 0.5) * 0.08]], 0.0075, ht); } for (const k of [-1, 1]) for (let i = 0; i < 5; i++) { const th = k * (1.45 + i * 0.32), a = B.titik(th, 0.03 - (i % 2) * 0.05, 0.015), n = B.titik(th, 0.05, 0.11).sub(a); const c = H.pasang(new T.ConeGeometry(0.02, 0.07, 8), ht, a.x, a.y, a.z); c.quaternion.setFromUnitVectors(V(0, 1, 0), n.normalize()); c.translateY(0.018); } } }
  function duri(n, r, l, y0) { for (let i = 0; i < n; i++) { const th = acak(i) * 6.28, y = (sudut(th) < 1.1 ? 0.13 : y0) + acak(i + 20) * 0.08, a = B.titik(th, y, 0.012), n2 = B.titik(th + (acak(i + 40) - 0.5) * 0.5, y, 0.1).sub(a); n2.y += 0.06; const c = H.pasang(new T.ConeGeometry(r, l, 9), ht, a.x, a.y, a.z); c.quaternion.setFromUnitVectors(V(0, 1, 0), n2.normalize()); c.translateY(l * 0.26); } }
  /* Karin bangun tidur: kuncirnya berdiri */
  if (p.kusut && siapa === 'karin' && or.ekor2) or.ekor2.forEach((e, i) => { const g = H.grup(e.position.x, e.position.y + 0.02, e.position.z); g.rotation.z = (i ? 1 : -1) * (i ? 2.35 : 1.9); e.position.set(0, 0, 0); g.add(e); });
  // ---------------- kerudung keluarga: sama dengan milik Bu RT, disesuaikan dengan lebar bahunya
  if (d.kerudung || d.tudung) {
    const c = d.kerudung || d.tudung, m = kain(c, { tepi: 0.8 }), m2 = kain(new T.Color(c).multiplyScalar(0.86).getStyle(), { tepi: 0.5 }), s = d.bahu[0] / 0.155, sl = [];
    if (d.kerudung) { R((th) => { const a = sudut(th); return a < 0.72 ? cm(0.142, 0.118, ha(a / 0.72)) : a < 1.12 ? cm(0.118, -hk.h * 0.86, ha((a - 0.72) / 0.4)) : -hk.h * 0.96; }, 0.028, m); K.putar([[0.268, -0.17], [0.272, -0.15], [0.25, -0.02], [0.215, 0.08], [0.17, 0.16], [0.15, 0.2], [0.12, 0.215]].map(([r, y]) => [r * s, y * s]), m, 0, d.leher - 0.16 * s, 0, { di: or.badan, seg: 48 }).scale.set(0.98, 1, 0.92 + (d.perut ? 0.06 : 0)); }
    else { R((th) => { const a = sudut(th); return a < 0.8 ? cm(0.15, 0.135, ha(a / 0.8)) : a < 1.25 ? cm(0.135, -hk.h * 0.8, ha((a - 0.8) / 0.45)) : -hk.h * 0.93; }, 0.034, m); H.bola(0.028, m, 0, hk.h + 0.032, -0.03, [1, 0.8, 1]); }
    for (let i = 0; i <= 12; i++) { const th = cm(-1.02, 1.02, i / 12), y = -hk.h * (0.62 + 0.36 * Math.cos((i / 12 - 0.5) * Math.PI)), q = B.titik(th, y, 0.012); sl.push([q.x, q.y, q.z]); } H.selang(sl, d.kerudung ? 0.03 : 0.02, m2, { seg: 30 }); H.bola(0.013, d.kerudung ? kilap('#FFF3CF', { halus: 90 }) : m2, 0, -hk.h * 1.08, B.depan(0, -hk.h * 0.9) + 0.045);
  }
  if (d.peciBaru) { R((th) => { const a = sudut(th); return a < 1.15 ? 0.17 : cm(0.17, -0.07, ha((a - 1.15) / 0.5)); }, 0.013); H.putar([[hk.a * 1.0, 0], [hk.a * 1.012, 0.012], [hk.a * 0.95, 0.15], [hk.a * 0.9, 0.165], [0, 0.17]], kain(d.peciBaru, { tepi: 0.7 }), 0, 0.105, -0.004, { seg: 48 }).scale.z = hk.b / hk.a * 1.01; }
  if (p.sendok) { const g = H.grup(0.03, 0.2, -0.17); g.rotation.set(0.15, 0, -0.95); H.kapsul(0.0095, 0.3, '#B9784A', 0, 0.02, 0, { di: g }); H.bola(0.037, '#C98A55', 0, 0.2, 0, [0.85, 1.2, 0.35], { di: g }); H.bola(0.027, '#9A5F36', 0, 0.2, 0.008, [0.85, 1.2, 0.25], { di: g }); }
  if (p.kain_cukur) kainCukur(or, K, typeof p.kain_cukur === 'string' ? p.kain_cukur : '#F4F6FA');
}
/** kain cukur: dari leher menutup lengan, lalu melandai di atas paha yang duduk. Tangan ditaruh di pangkuan (gerak "dicukur") */
function kainCukur(or, K, warna) {
  const d = or.d, k = d.panggul / 0.62, L = d.leher, b = d.bahu[0], nu = 72, nv = 26, p = [], id = [], S = [[0.075, L - 0.02], [b * 0.75, L - 0.055], [b + 0.075, d.bahu[1] - 0.03], [b + 0.15, d.bahu[1] - 0.15], [b + 0.17, 0.14 * k], [b + 0.175, -0.08 * k]], D = [[0.075, L - 0.02], [0.15 * k, L - 0.075], [0.27 * k, d.bahu[1] - 0.12], [0.36 * k, 0.21 * k], [0.47 * k, 0.12 * k], [0.52 * k, -0.02 * k], [0.52 * k, -0.24 * k]], T0 = [[0.075, L - 0.02], [0.14 * k, L - 0.06], [0.2 * k, d.bahu[1] - 0.06], [0.235 * k, d.bahu[1] - 0.2], [0.25 * k, 0.1 * k], [0.26 * k, -0.05 * k]];
  const di = (P, v) => { const f = v * (P.length - 1), i = Math.min(P.length - 2, Math.floor(f)), w = f - i, a = P[Math.max(0, i - 1)], q = P[i], r = P[i + 1], z = P[Math.min(P.length - 1, i + 2)], h = (n) => 0.5 * (2 * q[n] + (r[n] - a[n]) * w + (2 * a[n] - 5 * q[n] + 4 * r[n] - z[n]) * w * w + (3 * q[n] - a[n] - 3 * r[n] + z[n]) * w * w * w); return [h(0), h(1)]; };
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const a = i / nu * Math.PI * 2, v = j / nv, c = Math.cos(a), s = Math.sin(a), w = Math.pow(Math.abs(c), 1.6), [r1, y1] = di(S, v), [r2, y2] = di(c > 0 ? D : T0, v), l = 1 + Math.sin(a * 13) * 0.022 * v * v, y = cm(y1, y2, w); p.push(s * cm(r1, r2 * 0.92, w * 0.35) * l, y + Math.sin(a * 13) * 0.004 * v, c * cm(r1 * 0.7, r2, w) * l); }
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, e = a + nv + 1; id.push(a, a + 1, e, e, a + 1, e + 1); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(id); g.computeVertexNormals(); K.pasang(g, kain(warna, { sisi: T.DoubleSide, tepi: 0.5 }), 0, 0, 0, { di: or.badan }); const lr = K.cincin(0.078, 0.013, '#7FB4E0', 0, L - 0.02, 0, { di: or.badan }); lr.rotation.x = Math.PI / 2;
}

/** tempelan muka per bingkai. n = L.tempel, emosi dipakai untuk menggoyang butir nasi */
export function tempelkan(or, n, t, emosi) {
  const T0 = or._tempel || (n ? (or._tempel = {}) : null); if (!T0) return; for (const k in T0) T0[k].visible = false; if (!n) return; const B = or.B, H = alat(or.kepala), d = or.d, m = d.muka, my = m.my, lm = m.lm; let bk = null;
  const ada = (k, f) => { if (!T0[k]) { const g = (T0[k] = new T.Group()); or.kepala.add(g); f(g); } T0[k].visible = true; return T0[k]; }, di = (g, th, y, tb = 0) => { const q = B.titik(th, y, tb), n0 = B.titik(th, y, tb + 0.05).sub(q); g.position.copy(q); g.quaternion.setFromUnitVectors(V(0, 0, 1), n0.normalize()); };
  void bk; const nasi = kain('#FFFDF2', { tepi: 0.5 }), goy = ['marah', 'murka'].includes(emosi) ? Math.sin(t * 21) : Math.sin(t * 3) * 0.1;
  for (let i = 0; i < Math.min(3, n.nasi === true ? 1 : n.nasi || 0); i++) { const g = ada('nasi' + i, (q) => { const e = H.grup(0, 0, 0, q); H.bola(1, nasi, 0, 0, 0.004, [0.0085, 0.0155, 0.0075], { di: e, seg: 14, seg2: 10 }); q.userData.e = e; }); di(g, [0.62, -0.7, 0.4][i], my + [0.02, 0.012, -0.045][i], 0.001); g.userData.e.rotation.z = [0.9, -0.6, 0.2][i] + goy * 0.3; g.userData.e.position.y = Math.abs(goy) * 0.003; }
  if (n.gembung) { const k = n.gembung < 0 ? -1 : 1, g = ada('gembung' + k, (q) => { H.bola(1, or.ku, 0, 0, -0.018, [0.084, 0.07, 0.047], { di: q }); }); di(g, k * 0.66, my + 0.016, 0); const s = 1 + Math.sin(t * 5.2) * 0.05; g.scale.set(s, s, s); }
  if (n.permen) { const g = ada('permen', (q) => { H.kapsul(0.0052, 0.1, '#FFFDF6', 0, 0, 0.055, { di: q }).rotation.x = Math.PI / 2; }), x = -lm * 0.35; g.position.set(x, my, B.depan(x, my) - 0.004); g.rotation.set(0.1 + Math.sin(t * 4.2) * 0.08, -0.75, 0); }
  if (n.remah) { const g = ada('remah', (q) => { for (let i = 0; i < 9; i++) { const k = i % 2 ? 1 : -1, th = k * (0.28 + acak(i) * 0.5), y = my + 0.03 - acak(i + 7) * 0.075, a = B.titik(th, y, 0.002); H.bola(1, i % 3 ? '#E8A93A' : '#C98630', a.x, a.y, a.z, [0.0055 + acak(i + 3) * 0.004, 0.005, 0.004], { di: q, seg: 8, seg2: 6 }); } }); g.position.set(0, 0, 0); }
  if (n.susu) ada('susu', (q) => { const w = kain('#FFFFFF', { tepi: 0.4 }), P = []; for (let i = 0; i <= 10; i++) { const x = cm(-lm * 1.05, lm * 1.05, i / 10), y = my + 0.029 + Math.sin(i / 10 * Math.PI) * 0.006 - Math.exp(-((i - 5) ** 2) / 2) * 0.006; P.push([x, y, B.depan(x, y) + 0.001]); } H.selang(P, 0.0098, w, { di: q, seg: 24 }); });
  if (n.bedak) ada('bedak', (q) => { const w = kain('#FFFFFF', { tembus: 0.72, tepi: 0 }); for (const [th, y, a, b] of [[1.0, my + 0.01, 0.04, 0.03], [-1.05, my - 0.01, 0.045, 0.028], [2.3, -0.17, 0.06, 0.035], [-2.2, -0.16, 0.055, 0.035]]) { const e = H.grup(0, 0, 0, q); H.bola(1, w, 0, 0, 0, [a, b, 0.006], { di: e, bayang: false }); const z = B.titik(th, y, 0.001), n0 = B.titik(th, y, 0.05).sub(z); e.position.copy(z); e.quaternion.setFromUnitVectors(V(0, 0, 1), n0.normalize()); } });
}
