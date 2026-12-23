/**
 * Studio v8 — mesin3d/latar.js (modul browser)
 * Latar 3D. Tiap latar: (K, S) -> { langit:[atas,bawah], lantai, gerak?(t) }. K = alat bentuk dari benda.js, S = {malam, acak}.
 * Tokoh berdiri di sekitar z = 0; dinding belakang di z = -3,4. Lebar yang terlihat kamera di dinding ±5 satuan.
 */
import * as T from 'three';
const Z = -3.4;
const dinding = (K, w, y = 4, t = 8) => { const q = K.m(new T.PlaneGeometry(16, t), K.bahan(w, { kasar: 1, kilap: 0 }), 0, y, Z); q.castShadow = false; return q; };
const lis = (K, w, y = 0.16, h = 0.32) => K.kotak(16, h, 0.12, 0.03, w, 0, y, Z + 0.06);
const jendela = (K, x, y, S, w = 1.7, h = 1.9) => { K.kotak(w + 0.24, h + 0.24, 0.14, 0.05, '#FFFFFF', x, y, Z + 0.06); K.kotak(w, h, 0.04, 0.02, K.bahan(S.malam ? '#23346B' : '#A9E2FF', { nyala: S.malam ? 0.25 : 0.6 }), x, y, Z + 0.14); K.kotak(0.08, h, 0.06, 0.02, '#FFFFFF', x, y, Z + 0.18); K.kotak(w, 0.08, 0.06, 0.02, '#FFFFFF', x, y, Z + 0.18); if (S.malam) K.bola(0.2, K.bahan('#FFF3C4', { nyala: 0.9 }), x + w * 0.25, y + h * 0.25, Z + 0.17, 1, 1, 0.1); else { K.bola(0.24, K.bahan('#FFFFFF', { nyala: 0.5 }), x - w * 0.22, y + h * 0.2, Z + 0.17, 1.4, 0.7, 0.1); K.bola(0.3, '#7CC66B', x + w * 0.2, y - h * 0.42, Z + 0.165, 1.5, 0.7, 0.05); } };
const tanaman = (K, x, z, s = 1) => { K.putar([[0, 0], [0.26, 0.01], [0.36, 0.55], [0.3, 0.56]].map((a) => a.map((v) => v * s)), '#D9774A', x, 0, z); for (let i = 0; i < 7; i++) { const a = i * 0.9; const q = K.bola(0.3 * s, i % 2 ? '#4FA65B' : '#62BB6C', x + Math.sin(a) * 0.26 * s, (0.95 + (i % 3) * 0.24) * s, z + Math.cos(a) * 0.2 * s, 0.5, 1.25, 0.3); q.rotation.z = -Math.sin(a) * 0.6; } };
const pohon = (K, x, z, s = 1) => { K.tabung(0.14 * s, 0.2 * s, 1.1 * s, '#8A5A3C', x, 0, z); for (const [a, b, r] of [[0, 1.6, 0.72], [-0.45, 1.35, 0.48], [0.45, 1.35, 0.5], [0.05, 2.1, 0.5]]) K.bola(r * s, K.bahan(r > 0.6 ? '#57B85F' : '#67C76E', { kasar: 1, kilap: 0 }), x + a * s, b * s, z); };
const awan = (K, x, y, z, s) => { const b = K.bahan('#FFFFFF', { kasar: 1, kilap: 0, nyala: 0.12 }); const g = new T.Group(); K.g.add(g); for (const [a, c, r] of [[0, 0, 0.5], [-0.5, -0.1, 0.34], [0.52, -0.08, 0.38], [0.2, 0.22, 0.36]]) { const q = K.bola(r * s, b, a * s, c * s, 0, 1, 0.8, 0.6); q.castShadow = false; g.add(q); } g.position.set(x, y, z); return g; };

export const LATAR = {
  dapur(K, S) {
    dinding(K, '#FFE3B8'); for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) K.kotak(0.62, 0.42, 0.04, 0.03, K.bahan((i + j) % 2 ? '#FFFFFF' : '#FDF3E1', { kasar: 0.25, kilap: 0.7 }), -3.7 + i * 0.67, 1.75 + j * 0.47, Z + 0.03);
    K.kotak(9, 1.25, 0.8, 0.06, '#3FA7A0', 0, 0.62, Z + 0.45); K.kotak(9.2, 0.14, 0.95, 0.05, K.bahan('#FBF7EE', { kasar: 0.3, kilap: 0.6 }), 0, 1.32, Z + 0.48); for (let i = 0; i < 6; i++) { K.kotak(1.25, 0.95, 0.05, 0.05, '#4DB8B0', -3.5 + i * 1.4, 0.64, Z + 0.87); K.kapsul(0.03, 0.22, '#F7D774', -3.05 + i * 1.4, 0.8, Z + 0.93); }
    K.kotak(3.6, 1.05, 0.55, 0.06, '#4DB8B0', -1.9, 4.75, Z + 0.3); K.kotak(1.6, 0.9, 0.04, 0.04, '#5FC9C1', -2.7, 4.75, Z + 0.6); K.kotak(1.6, 0.9, 0.04, 0.04, '#5FC9C1', -1.02, 4.75, Z + 0.6); jendela(K, 1.75, 3.95, S, 1.6, 1.5);
    K.tabung(0.2, 0.2, 0.42, '#E4572E', -1.9, 1.4, Z + 0.45); K.tabung(0.17, 0.17, 0.34, '#FFC93C', -1.42, 1.4, Z + 0.5); K.putar([[0, 0], [0.3, 0.02], [0.36, 0.3], [0.3, 0.32]], '#3D6FE0', 1.65, 1.4, Z + 0.5); K.kapsul(0.03, 0.4, '#C98B4F', 1.6, 1.85, Z + 0.5).rotation.z = 0.3; K.kapsul(0.03, 0.4, '#E8E8EA', 1.75, 1.85, Z + 0.5).rotation.z = -0.25;
    return { langit: ['#FFE9C9', '#FFD49A'], lantai: '#E9B77F', petak: '#DFA86C' };
  },
  kamar_mandi(K, S) {
    dinding(K, '#BFE6F2'); for (let i = 0; i < 11; i++) for (let j = 0; j < 9; j++) K.kotak(0.66, 0.62, 0.04, 0.03, K.bahan((i * 3 + j * 5) % 7 === 0 ? '#8CCDE2' : '#E8F8FD', { kasar: 0.15, kilap: 1 }), -3.55 + i * 0.71, 0.4 + j * 0.67, Z + 0.03);
    K.kotak(1.9, 0.26, 0.9, 0.1, K.bahan('#FFFFFF', { kasar: 0.1, kilap: 1 }), -1.9, 1.62, Z + 0.55); K.tabung(0.2, 0.26, 1.5, K.bahan('#FFFFFF', { kasar: 0.1, kilap: 1 }), -1.9, 0, Z + 0.5); K.pipa([[-1.9, 1.75, Z + 0.25], [-1.9, 2.1, Z + 0.25], [-1.9, 2.12, Z + 0.6], [-1.9, 1.98, Z + 0.66]], 0.05, K.bahan('#AEB9C4', { logam: 0.9, kasar: 0.2 }));
    K.bola(0.95, K.bahan('#FFFFFF'), -1.9, 3.55, Z + 0.06, 0.92, 1.15, 0.06); K.bola(0.85, K.bahan('#CDEFFA', { kasar: 0.02, kilap: 1 }), -1.9, 3.55, Z + 0.1, 0.92, 1.17, 0.06); K.pipa([[1.9, 1.4, Z + 0.1], [1.9, 4.6, Z + 0.1], [1.9, 4.8, Z + 0.5]], 0.045, K.bahan('#AEB9C4', { logam: 0.9, kasar: 0.2 })); K.tabung(0.36, 0.16, 0.16, K.bahan('#AEB9C4', { logam: 0.9, kasar: 0.2 }), 1.9, 4.62, Z + 0.6);
    K.kotak(1.3, 0.08, 0.36, 0.03, '#FFFFFF', 1.35, 2.5, Z + 0.25); K.tabung(0.14, 0.14, 0.5, '#FF9FB6', 1.0, 2.54, Z + 0.26); K.tabung(0.13, 0.13, 0.4, '#7B5CFF', 1.4, 2.54, Z + 0.26); K.tabung(0.15, 0.15, 0.32, '#FFC93C', 1.75, 2.54, Z + 0.26);
    return { langit: ['#D3F1FA', '#A9DDEC'], lantai: '#8CC3D6', petak: '#A5D5E4' };
  },
  kamar(K, S) {
    dinding(K, S.malam ? '#6A6FB5' : '#C9C4F5'); lis(K, '#FFFFFF'); for (let i = 0; i < 9; i++) K.kotak(0.1, 8, 0.02, 0.005, S.malam ? '#747AC0' : '#D6D2FA', -4 + i, 4, Z + 0.01);
    K.kotak(3.3, 0.55, 1.5, 0.15, '#A86B42', -1.7, 0.42, Z + 0.95); K.kotak(3.3, 1.75, 0.2, 0.18, '#8F5733', -1.7, 1.0, Z + 0.18); K.kotak(3.1, 0.42, 1.45, 0.18, '#FFFFFF', -1.7, 0.86, Z + 0.98); K.kotak(3.15, 0.4, 0.95, 0.18, '#5E8BFF', -1.7, 0.96, Z + 1.28); K.kotak(1.1, 0.4, 0.5, 0.18, '#FFF1DC', -2.3, 1.2, Z + 0.55); K.kotak(1.1, 0.4, 0.5, 0.18, '#FFF1DC', -1.05, 1.2, Z + 0.55);
    jendela(K, 1.45, 3.4, S, 1.6, 1.9); K.kotak(0.9, 1.0, 0.7, 0.08, '#A86B42', 1.75, 0.5, Z + 0.5); K.tabung(0.05, 0.16, 0.45, '#FFFFFF', 1.75, 1.0, Z + 0.5); K.putar([[0.42, 0], [0.24, 0.45]], K.bahan('#FFD98A', { nyala: S.malam ? 1 : 0.25, dua: 1 }), 1.75, 1.42, Z + 0.5, false); K.kotak(1.0, 1.25, 0.05, 0.03, '#FFFFFF', -1.75, 3.55, Z + 0.05); K.kotak(0.86, 1.1, 0.05, 0.02, '#FF8E72', -1.75, 3.55, Z + 0.08); K.bola(0.26, '#FFD23F', -1.75, 3.7, Z + 0.12, 1, 1, 0.1);
    return { langit: S.malam ? ['#4B4F96', '#3A3D7A'] : ['#DAD6FB', '#BDB7F0'], lantai: S.malam ? '#77598A' : '#D9A778', karpet: '#FF9AA8', lampu: S.malam ? [1.75, 1.7, Z + 0.9, '#FFC46B', 9] : null };
  },
  ruang_tamu(K, S) {
    dinding(K, '#FFD0C2'); lis(K, '#FFFFFF'); K.kotak(3.8, 0.7, 1.2, 0.2, '#3E8EDE', 0.3, 0.55, Z + 0.8); K.kotak(3.8, 1.25, 0.45, 0.2, '#357FC9', 0.3, 1.15, Z + 0.35); for (const x of [-1.75, 2.35]) K.kotak(0.5, 1.0, 1.25, 0.2, '#357FC9', x, 0.72, Z + 0.8); K.kotak(0.7, 0.65, 0.3, 0.14, '#FFC93C', -0.85, 1.2, Z + 0.95).rotation.z = 0.25; K.kotak(0.7, 0.65, 0.3, 0.14, '#FF7A7A', 1.45, 1.2, Z + 0.95).rotation.z = -0.2;
    for (const [x, y, w, h, c] of [[-1.55, 3.5, 1.15, 1.4, '#6CC17A'], [0.05, 3.85, 1.35, 1.0, '#7B5CFF'], [1.65, 3.45, 1.1, 1.35, '#FFB703']]) { K.kotak(w, h, 0.07, 0.03, '#FFFFFF', x, y, Z + 0.05); K.kotak(w - 0.2, h - 0.2, 0.05, 0.02, c, x, y, Z + 0.08); K.bola(0.2, '#FFFFFF', x, y, Z + 0.12, 1, 1, 0.1); } tanaman(K, -2.45, Z + 0.9, 1.25);
    return { langit: ['#FFDCD0', '#F7B9A6'], lantai: '#D79A6B', karpet: '#7FC8C2' };
  },
  meja_belajar(K, S) {
    dinding(K, '#CDEBD2'); lis(K, '#FFFFFF'); K.kotak(4.2, 2.3, 0.12, 0.08, '#A86B42', 0, 3.6, Z + 0.06); K.kotak(3.95, 2.05, 0.05, 0.04, K.bahan('#2F6B55', { kasar: 1, kilap: 0 }), 0, 3.6, Z + 0.13); for (const [x, y, w] of [[-1.0, 4.2, 1.3], [-0.75, 3.85, 1.8], [-1.1, 3.5, 1.1], [0.95, 3.15, 1.4]]) K.kotak(w, 0.05, 0.02, 0.01, '#DFF3E6', x, y, Z + 0.17); K.cincin(0.42, 0.025, '#FFE08A', 1.0, 4.0, Z + 0.17); K.kotak(0.7, 0.03, 0.02, 0.01, '#FFE08A', 1.0, 4.0, Z + 0.17);
    K.kotak(8, 0.18, 1.1, 0.06, '#C98B4F', 0, 1.35, Z + 0.7); for (let i = 0; i < 6; i++) K.kotak(0.17, 0.75 + (i % 3) * 0.14, 0.55, 0.03, ['#E4572E', '#3D8BFD', '#FFC93C', '#7B5CFF', '#4FA65B', '#FF8FB1'][i], -2.1 + i * 0.2, 1.8 + (i % 3) * 0.07, Z + 0.6); K.tabung(0.2, 0.2, 0.4, '#3D6FE0', 1.6, 1.44, Z + 0.6); for (let i = 0; i < 3; i++) K.kapsul(0.03, 0.5, ['#FFC93C', '#E4572E', '#4FA65B'][i], 1.52 + i * 0.08, 1.95, Z + 0.6).rotation.z = (1 - i) * 0.16;
    return { langit: ['#DDF3E0', '#B5DEBC'], lantai: '#D9A778', karpet: '#FFD98A' };
  },
  taman(K, S) {
    for (const [x, y, z, a, b, c] of [[-4, -1.2, -8, 5, 3.2, '#8ED37E'], [4, -1.6, -9, 6, 3.8, '#7CC66B'], [0, -1.9, -6, 5, 2.6, '#9BDB86']]) { const q = K.bola(1, K.bahan(c, { kasar: 1, kilap: 0 }), x, y, z, a, b, 2); q.castShadow = false; } pohon(K, -2.3, -3.2, 1.35); pohon(K, 2.5, -4.2, 1.7); pohon(K, 1.2, -6, 1.2); for (let i = 0; i < 9; i++) { K.kotak(0.2, 0.85, 0.08, 0.06, '#FFFFFF', -3.2 + i * 0.8, 0.42, -2.75); } K.kotak(7.5, 0.1, 0.06, 0.03, '#FFFFFF', 0, 0.58, -2.8); K.kotak(7.5, 0.1, 0.06, 0.03, '#FFFFFF', 0, 0.28, -2.8);
    for (let i = 0; i < 14; i++) { const x = -2.6 + ((i * 37) % 100) / 19, z = -2.3 + ((i * 61) % 100) / 60; if (Math.abs(x) < 1.3 && z > -1.6) continue; K.kapsul(0.02, 0.2, '#4FA65B', x, 0.14, z); K.bola(0.09, ['#FF7AA2', '#FFD23F', '#FFFFFF'][i % 3], x, 0.3, z, 1, 0.7, 1); } const a = [awan(K, -1.7, 5.4, -7, 1.3), awan(K, 2, 6.1, -8, 1.6)]; if (S.malam) K.bola(0.55, K.bahan('#FFF3C4', { nyala: 0.9 }), 1.7, 5.9, -7.5); else K.bola(0.6, K.bahan('#FFD23F', { nyala: 0.9 }), 1.6, 5.2, -8.6);
    return { langit: S.malam ? ['#1E2A5E', '#4B5FA8'] : ['#6CC4F5', '#DDF4FF'], lantai: '#8ED37E', gerak: (t) => { a[0].position.x = -1.7 + Math.sin(t * 0.2) * 0.4; a[1].position.x = 2 - t * 0.05; } };
  },
  jalan(K, S) {
    const wr = ['#FF9F7A', '#7AC7E8', '#FFD27A', '#B79CF0', '#8FD6A4', '#F79BB4']; for (let i = 0; i < 6; i++) { const h = 3.2 + ((i * 7) % 5) * 0.55, x = -4.1 + i * 1.65; K.kotak(1.5, h, 1.2, 0.08, wr[i], x, h / 2, -4.4); K.kotak(1.6, 0.16, 1.3, 0.05, '#FFFFFF', x, h, -4.4); for (let a = 0; a < 2; a++) for (let b = 0; b < Math.floor(h - 1.3); b++) K.kotak(0.36, 0.5, 0.05, 0.04, K.bahan(S.malam ? '#FFE08A' : '#E8F8FD', { nyala: S.malam ? 0.8 : 0.15 }), x - 0.33 + a * 0.66, 1.75 + b * 0.85, -3.79); K.kotak(1.35, 0.14, 0.5, 0.05, i % 2 ? '#E4572E' : '#3FA7A0', x, 1.2, -3.6); K.kotak(0.5, 0.95, 0.05, 0.04, '#6B4329', x, 0.5, -3.78); }
    K.kotak(14, 0.12, 1.3, 0.04, '#D8DCE4', 0, 0.02, -3.0); K.tabung(0.06, 0.08, 3.4, '#4A5166', -2.1, 0, -2.5); K.pipa([[-2.1, 3.4, -2.5], [-2.05, 3.7, -2.4], [-1.6, 3.75, -2.2]], 0.05, '#4A5166'); K.bola(0.17, K.bahan('#FFE9A8', { nyala: S.malam ? 1.4 : 0.3 }), -1.55, 3.66, -2.18); const a = awan(K, 1.4, 6.0, -7, 1.2);
    return { langit: S.malam ? ['#1B2450', '#5663A8'] : ['#7CCBF7', '#FFF0D9'], lantai: '#7C8496', garis: 1, lampu: S.malam ? [-1.5, 3.4, -1.8, '#FFC46B', 9] : null, gerak: (t) => { a.position.x = 1.4 - t * 0.06; } };
  },
  toko(K, S) {
    dinding(K, '#D6E6FF'); const w = ['#E4572E', '#FFC93C', '#4FA65B', '#3D8BFD', '#FF8FB1', '#7B5CFF', '#F28A2E']; for (let b = 0; b < 4; b++) { K.kotak(8, 0.12, 0.8, 0.03, '#FFFFFF', 0, 0.5 + b * 1.15, Z + 0.45); for (let i = 0; i < 15; i++) { const h = 0.45 + ((i * 5 + b * 3) % 4) * 0.1, x = -3.3 + i * 0.47, c = w[(i + b * 2) % 7]; if ((i + b) % 3 === 0) K.tabung(0.16, 0.16, h, c, x, 0.56 + b * 1.15, Z + 0.5); else K.kotak(0.34, h, 0.34, 0.05, c, x, 0.57 + b * 1.15 + h / 2, Z + 0.5); } } K.kotak(8, 0.7, 0.2, 0.06, '#E4572E', 0, 5.3, Z + 0.6);
    return { langit: ['#E6F0FF', '#BCD4F7'], lantai: '#EAEFF7', petak: '#D9E2F0' };
  },
  tubuh(K, S) {
    const b = K.bahan('#F58A93', { kasar: 0.35, kilap: 0.8 }), d = K.bahan('#E8707C', { kasar: 0.35, kilap: 0.8 }); for (let i = 0; i < 46; i++) { const a = (i / 46) * 6.283 * 3, r = 3.3 + (i % 4) * 0.22, z = -1.6 - Math.floor(i / 15.4) * 1.9; const y = 2.2 + Math.cos(a) * r * 1.05; if (y < 0.35 && z > -2.5) continue; K.bola(0.92 + (i % 3) * 0.16, i % 2 ? b : d, Math.sin(a) * r * 0.86, y, z).castShadow = false; } const q = K.m(new T.PlaneGeometry(20, 14), '#A8364A', 0, 3, -8); q.castShadow = false;
    const sel = []; for (let i = 0; i < 13; i++) { const g = new T.Group(); K.g.add(g); const c = K.bola(0.2, K.bahan('#E63950', { kasar: 0.25, kilap: 1 }), 0, 0, 0, 1, 1, 0.42), e = K.bola(0.11, '#C2243C', 0, 0, 0.06, 1, 1, 0.3); g.add(c, e); sel.push(g); }
    return { langit: ['#D9566A', '#8E2A40'], lantai: '#EE7F8A', licin: 1, gerak: (t) => sel.forEach((g, i) => { const u = ((t * 0.09 + i / 13) % 1); g.position.set(-3.4 + u * 6.8, 2.1 + ((i * 7) % 10) * 0.33 + Math.sin(t * 0.9 + i) * 0.16, -1.9 - (i % 4) * 0.7); g.rotation.set(t * 0.7 + i, t * 0.5 + i * 2, 0); }) };
  },
  angkasa(K, S) {
    const s = K.bahan('#FFFFFF', { nyala: 1 }); for (let i = 0; i < 90; i++) K.bola(0.02 + (i % 4) * 0.013, s, -6 + ((i * 73) % 121) / 10, -1 + ((i * 47) % 113) / 11, -7 - (i % 3)).castShadow = false; K.bola(0.9, '#F2A65A', -2.2, 5.6, -7); const r = K.cincin(1.35, 0.1, '#FFE0B3', -2.2, 5.6, -7); r.rotation.x = 1.25; r.rotation.y = 0.3; K.bola(0.45, '#7FD0F5', 2.4, 4.4, -7);
    return { langit: ['#161338', '#4A2F86'], lantai: '#8F86B8', kawah: 1 };
  },
  polos(K, S) { const w = [['#FFE08A', '#FFC24D', '#FFD36B'], ['#B7E4FF', '#7CC7F5', '#98D6FA'], ['#FFC9D6', '#FF9DB5', '#FFB3C6'], ['#CFF3D2', '#92DBA0', '#AEE8B6'], ['#DCD0FF', '#B49CF5', '#C6B4FA']][(S.warna || 0) % 5]; const q = K.bola(2.3, K.bahan(w[0], { kasar: 1, kilap: 0, nyala: 0.15 }), 0, 2.2, -4.2, 1, 1, 0.05); q.castShadow = false; return { langit: [w[0], w[1]], lantai: w[2] }; }
};
export const NAMA_LATAR = Object.keys(LATAR);
