/**
 * Studio v8 — mesin3d/film/keadaan-stok2.js (modul browser)
 * Keadaan untuk cerita stok, didaftarkan di keadaan.js: `sore` (matahari rendah, langit jingga; di dalam rumah: cahaya hangat dan langit sore di jendela),
 * `jendela_luas` (kelas: halaman sekolah sungguhan di luar jendela, jadi orang bisa berdiri dan mengintip di sana; ambang jendelanya di x -2.62, tinggi 1.13).
 */

import { langitMusim } from './keadaan-lebaran.js';
import * as T from 'three';
import { tekstur, acak, kain, alat } from './bahan.js';

let kaca; /** langit sore di balik jendela rumah */ const kacaSore = () => kaca || (kaca = tekstur(256, 256, (q) => { const g = q.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#FFC98A'); g.addColorStop(0.6, '#FFE2AE'); g.addColorStop(1, '#FFD08C'); q.fillStyle = g; q.fillRect(0, 0, 256, 256); q.fillStyle = '#FFF1CF'; for (const [x, y, r] of [[52, 70, 22], [80, 62, 28], [108, 74, 20], [190, 112, 16], [212, 106, 20]]) { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } q.fillStyle = '#8FA24E'; q.beginPath(); q.ellipse(60, 262, 120, 56, 0, 0, 7); q.fill(); q.fillStyle = '#7C9145'; q.beginPath(); q.ellipse(206, 266, 110, 48, 0, 0, 7); q.fill(); }));

let sekolah; const halamanSekolah = () => sekolah || (sekolah = tekstur(1408, 640, (q) => { const g = q.createLinearGradient(0, 0, 0, 470); g.addColorStop(0, '#79C2E8'); g.addColorStop(1, '#DDF2F3'); q.fillStyle = g; q.fillRect(0, 0, 1408, 640); q.fillStyle = 'rgba(255,255,255,.92)'; for (const [x, y, r] of [[180, 120, 30], [214, 106, 40], [256, 120, 28], [700, 80, 26], [734, 68, 36], [772, 82, 24], [1130, 140, 28], [1168, 126, 40], [1210, 142, 26]]) { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } for (let i = 0; i < 26; i++) { const x = i * 58 - 10, r = 46 + acak(i) * 34; q.fillStyle = i % 3 ? '#6FAF5C' : '#86BF68'; q.beginPath(); q.arc(x, 455 - acak(i + 9) * 40, r, 0, 7); q.fill(); } q.fillStyle = '#F4EBD6'; q.fillRect(0, 440, 1408, 74); q.fillStyle = '#E2D3B2'; for (let x = 0; x < 1408; x += 88) q.fillRect(x, 440, 8, 74); q.fillStyle = '#C8563E'; q.fillRect(0, 430, 1408, 14); q.fillStyle = '#9CC876'; q.fillRect(0, 514, 1408, 126); }));

export function keadaanStok2({ ubah, ubahWarna, tepi }) {
  /** langit (kubah atau layar latar) dan awan di tempat itu, dicari sekali */
  const cari = (R) => { if (R.langitSore) return R.langitSore; const L = { langit: [], awan: new Set() }; R.set.traverse((q) => { if (!q.isMesh || q.userData.keadaan) return; const m = q.material, p = q.geometry.parameters || {}; if (m.isMeshBasicMaterial && m.map && ((q.geometry.type === 'SphereGeometry' && p.radius > 10) || (q.geometry.type === 'PlaneGeometry' && p.width > 20 && p.height > 8))) L.langit.push(m); else if (q.geometry.type === 'SphereGeometry' && m.emissiveIntensity > 0.2 && m.emissive.getHexString() === 'ffffff' && q.position.y > 3) L.awan.add(m); }); return (R.langitSore = L); };
  return {
    /** matahari sore: cahaya jingga dari samping dan rendah, bayangan panjang, langit kekuningan. kuat 0..1 (1); dari: 1 = matahari di kanan, -1 = kiri (bawaan) */
    sore: { hidup(A) { const { R, o, m } = A, g = o.kuat ?? 1, L = cari(R), k = o.dari ?? -1; if (m) return; L.langit.forEach((q) => ubahWarna(q, 'color', '#FFC58A', 0.85 * g)); if (g > 0.3) langitMusim(R).jendela.forEach((q) => ubah(q.material, 'map', kacaSore())); L.awan.forEach((q) => { ubahWarna(q, 'color', '#FFD2A6', g); ubahWarna(q, 'emissive', '#FF9E66', g); }); if (R.sc.background && R.sc.background.isColor) ubahWarna(R.sc, 'background', '#FFD9A8', g);
      ubahWarna(R.sek, 'color', '#FFDDBB', 0.75 * g); ubahWarna(R.sek, 'groundColor', '#B98662', 0.6 * g); ubah(R.sek, 'intensity', R.sek.intensity * (1 - 0.12 * g)); ubahWarna(R.utama, 'color', '#FF9F4E', 0.85 * g); ubah(R.utama, 'intensity', R.utama.intensity * (1 + 0.08 * g)); const p = R.utama.position; ubah(p, 'x', 4.6 * k * g + p.x * (1 - g)); ubah(p, 'y', p.y * (1 - 0.42 * g)); const e = tepi(R); if (e) ubahWarna(e, 'color', '#FFB27A', 0.8 * g); } },
    /** kelas: layar langit yang menempel di balik kaca diganti halaman sekolah yang jauh */
    jendela_luas: {
      buat(A) { if (A.m || A.a.tempat !== 'kelas') return {}; const K = alat(A.G), q = K.bidang(11, 5, new T.MeshBasicMaterial({ map: halamanSekolah(), fog: false }), -6.2, 2.1, 0.4, { bayang: false, terima: false }); q.rotation.y = Math.PI / 2; const r = K.bidang(3.6, 11, kain('#8FBF6A', { tepi: 0 }), -4.4, -0.02, 0.4, { bayang: false }); r.rotation.x = -Math.PI / 2;
        const d1 = kain('#5E9E45', { tepi: 0.5 }), d2 = kain('#79B457', { tepi: 0.5 }); for (let i = 0; i < 13; i++) K.bola(0.3 + acak(i) * 0.1, i % 2 ? d1 : d2, -4.7 - acak(i + 4) * 0.3, 0.5 + acak(i + 8) * 0.12, -2.6 + i * 0.5, [1, 0.95, 1.05], { bayang: false, seg: 18, seg2: 12 }); return {}; },
      hidup(A) { if (A.m || A.a.tempat !== 'kelas') return; langitMusim(A.R).jendela.forEach((q) => ubah(q, 'visible', false)); }
    }
  };
}

