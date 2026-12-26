/**
 * Studio v8 — mesin3d/film/keadaan-isi-rumah.js (modul browser)
 * Dua keadaan rumah untuk keadaan.js: `belang` (perabot digeser, warna tembok lamanya ketahuan) dan `buat_tamu` (pintu ruang tamu ditali rafia dengan kertas BUAT TAMU).
 */
import * as T from 'three';
import { tekstur } from './bahan.js';

const B0 = { bayang: false, terima: false };
/** bekas perabot di tembok: [bentuk, x, y, lebar, tinggi]; tembok belakang z -1.9, tembok depan z 2.1 (di balik TV) */
const BEKAS = { ruangtamu: { geser: [0.95, 0], belakang: [['sofa', -0.55, 0.45, 1.96, 0.88], ['jam', 0.16, 1.98, 0.36, 0.36], ['foto', 1.24, 2.02, 0.64, 0.5]], depan: [['foto', -0.72, 1.02, 0.86, 0.56]] } };
/** pintu yang ditali: [x, y, z, hadap, lebar] */
const PINTU = { ruangtamu: [-2.262, 1.02, -0.05, 90, 1.0] };
const lukis = { sofa(q, w, h) { q.beginPath(); q.roundRect(w * 0.06, 6, w * 0.88, h - 6, 40); q.fill(); q.beginPath(); q.roundRect(4, h * 0.36, w * 0.13, h * 0.64, 30); q.fill(); q.beginPath(); q.roundRect(w * 0.87 - 4, h * 0.36, w * 0.13, h * 0.64, 30); q.fill(); }, jam(q, w, h) { q.beginPath(); q.arc(w / 2, h / 2, w * 0.47, 0, 7); q.fill(); }, foto(q, w, h) { q.fillRect(6, 6, w - 12, h - 12); } };
const bekas = (jenis, w, h) => { const W = 512, H = Math.round(512 * h / w), m = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, map: tekstur(W, H, (q) => { q.filter = 'blur(2px)'; q.fillStyle = 'rgba(38,96,66,.42)'; lukis[jenis](q, W, H); q.globalCompositeOperation = 'source-atop'; q.filter = 'none'; q.fillStyle = 'rgba(20,60,40,.10)'; for (let i = 0; i < 12; i++) q.fillRect(i * W / 12, 0, W / 30, H); }) }); return m; };

export function keadaanIsiRumah({ ubah, taruh }) {
  return {
    /** perabot baru digeser: sofa pindah ke kanan (geser: [x, z] meter; 0 = sofanya tetap; sofa: 0 = sofanya sedang di luar), di tembok tertinggal warna lama berbentuk sofa, jam, dan foto; di balik TV juga. Tempat duduk sofa ikut bergeser sejauh `geser` */
    belang: {
      buat(A) { const D = BEKAS[A.a.tempat]; if (!D) return null; const r = (L, z, ry) => L.forEach(([j, x, y, w, h]) => { const q = A.K.bidang(w, h, bekas(j, w, h), x, y, z, B0); q.rotation.y = ry; q.renderOrder = 1; q.userData.nama = 'bekas ' + j; return q; }); r(D.belakang, -1.868, 0); const n = A.G.children.length; r(D.depan, 2.068, Math.PI); return { depan: A.G.children.slice(n), D }; },
      hidup(A) { const { h, R, o } = A; if (!h) return; h.depan.forEach((q) => { q.visible = !R.h.depanG || R.h.depanG.visible; }); const g = o.geser === 0 ? null : Array.isArray(o.geser) ? o.geser : h.D.geser; const S = R.h.sofa; if (!S || (!g && o.sofa !== 0)) return; /* bayangan lembut di lantai ikut pindah */ h.tapak = h.tapak || R.set.children.filter((q) => q.isMesh && q.material.isMeshBasicMaterial && q.material.map && q.material.transparent && Math.abs(q.position.x - S.position.x) < 0.02 && Math.abs(q.position.z - S.position.z) < 0.2 && q.geometry.parameters.width > 2); if (o.sofa === 0) [S, ...h.tapak].forEach((q) => ubah(q, 'visible', false)); else [S, ...h.tapak].forEach((q) => { ubah(q.position, 'x', q.position.x + g[0]); ubah(q.position, 'z', q.position.z + g[1]); }); }
    },
    /** tali rafia dua lapis dan kertas peringatan di pintu ke dapur; tulisan (BUAT TAMU), di: [x, y, z, hadap, lebar] untuk pintu lain. Yang dilarang masuk berdiri di balik tali: [-2.66, -0.05] hadap 90 */
    buat_tamu: {
      buat(A) { const p = A.o.di || PINTU[A.a.tempat]; if (!p) return null; const [x, y, z, hd = 0, lebar = 1] = p, q = taruh(A, 'tali_tamu', x, z, y, hd); return { q, isi: { lebar, tulisan: A.o.tulisan } }; },
      hidup(A) { const { h, t } = A; if (h) h.q.userData.hidup(h.isi, t, 1); }
    }
  };
}
