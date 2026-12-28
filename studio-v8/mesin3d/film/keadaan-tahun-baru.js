/**
 * Studio v8 — mesin3d/film/keadaan-tahun-baru.js (modul browser)
 * Dua keadaan untuk keadaan.js: `tahun_baru` (tali bendera kertas warna-warni, lampu rumah menyala, kembang api di balik jendela atau di langit) dan `kasur_basah` (selimut tersingkap ke kaki ranjang, noda basah di seprai).
 * Cahaya, bahan, dan letak hanya diubah lewat ubah()/ubahWarna(), jadi potongan yang tidak memakainya tidak berubah.
 */
import * as T from 'three';
import { acak, cm, kain, alat, V } from './bahan.js';
import { kembangApi, gerakApi, langitMusim } from './keadaan-lebaran.js';

const B0 = { bayang: false, terima: false }, WARNA = ['#D8452F', '#F6B73C', '#3E9E6E', '#2F7FC4', '#EE6C9A', '#8E5FB0'];
/** bendera kertas segitiga berderet di tali melengkung, enam warna bergantian */
function taliWarna(A, [x0, y0, z0, x1, y1, z1], fase) {
  const n = Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.25), g = A.K.grup(0, 0, 0), K = alat(g), P = (f) => [cm(x0, x1, f), cm(y0, y1, f) - Math.sin(f * Math.PI) * 0.16, cm(z0, z1, f)]; K.selang([0, 0.2, 0.4, 0.6, 0.8, 1].map(P), 0.005, '#FFFDF6', B0);
  WARNA.forEach((w, k) => { const v = []; for (let i = k; i < n; i += WARNA.length) { const a = P((i + 0.12) / n), b = P((i + 0.88) / n), c = P((i + 0.5) / n); v.push(...a, c[0], c[1] - 0.2, c[2] + 0.012, ...b); } if (!v.length) return; const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(v, 3)); bg.computeVertexNormals(); K.pasang(bg, kain(w, { sisi: T.DoubleSide, tepi: 0.3 }), 0, 0, 0, { bayang: false }); });
  return { g, fase };
}
/** noda basah: bercak gelap bertepi tak rata, tembus pandang (kain basah = warnanya sendiri yang menggelap) */
const bercak = (r, ragam, benih) => { const s = new T.Shape(), n = 40; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, q = r * (1 + ragam * (Math.sin(a * 3 + benih) * 0.5 + Math.sin(a * 5 + benih * 2) * 0.3 + Math.sin(a * 2 + benih * 3) * 0.4)); s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q * 1.28, Math.sin(a) * q); } return new T.ShapeGeometry(s, 4); };

export function keadaanTahunBaru({ ubah, ubahWarna, lampuNyala }) {
  return {
    /** malam: lampu rumah menyala dan kembang api (kembang: 0 = tidak). hias: 0 = tanpa tali bendera. Tidak ada tulisan tahun dan tidak ada lambang apa pun */
    tahun_baru: {
      buat(A) {
        const { R, T: T0, o } = A, h = { tali: [], api: [] }, L = langitMusim(R); if (o.hias !== 0) h.tali = (T0.tali || []).map((q, i) => taliWarna(A, q, i));
        if (A.m && o.kembang !== 0) { if (L.latar.size) [[-2.1, 5.0, -7.6, 1.15], [1.5, 5.7, -7.9, 1.4], [0.1, 4.1, -7.4, 0.8]].forEach((q, i) => h.api.push(kembangApi(A.G, ...q, i))); else L.jendela.forEach((j, i) => { const g = new T.Group(); g.applyMatrix4(j.matrixWorld); A.G.add(g); const { width: w, height: t } = j.geometry.parameters; [[-0.2, 0.1, 0.36], [0.2, 0.2, 0.31], [0.0, 0.0, 0.25]].forEach(([x, y, r], k) => h.api.push(kembangApi(g, w * x, t * y, 0.05, t * r, i * 3 + k))); }); }
        return h;
      },
      hidup(A) {
        const { R, t, h } = A; if (A.m) lampuNyala(R, A.T); h.tali.forEach(({ g, fase }) => { g.position.z = Math.sin(t * 1.7 + fase * 2) * 0.012; g.position.y = Math.sin(t * 2.3 + fase) * 0.006; });
        let n = 0; h.api.forEach((b) => { n = Math.max(n, gerakApi(b, t)); }); if (n > 0) { ubah(R.sek, 'intensity', R.sek.intensity + 0.28 * n); ubahWarna(R.sek, 'color', '#FFD9C0', 0.35 * n); }
      }
    },

    /** hanya kamar yang punya titik `basah`. di: [x, z] tengah noda, besar: jari-jarinya (0.2), tetes: 1 = pinggirnya masih menitik ke lantai */
    kasur_basah: {
      buat(A) {
        const p = A.o.di || A.T.basah; if (!p) return null; const K = A.K, r = A.o.besar || 0.2, y = 0.4215, g = K.grup(p[0], y, p[1]), G = alat(g);
        [[1, 0.2, 0.17], [0.93, 0.2, 0.2], [0.62, 0.3, 0.12]].forEach(([s, v, op], i) => { const q = G.pasang(bercak(r * s, v * 0.5, 1.3), new T.MeshBasicMaterial({ color: i ? '#5E7F92' : '#46606F', transparent: true, opacity: op, depthWrite: false }), 0, i * 0.0008, 0, B0); q.rotation.x = -Math.PI / 2; q.renderOrder = 2 + i; q.userData.nama = 'noda basah'; });
        for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4, d = r * (1.42 + acak(i) * 0.3), q = G.pasang(new T.CircleGeometry(0.008 + acak(i + 3) * 0.013, 16), new T.MeshBasicMaterial({ color: '#46606F', transparent: true, opacity: 0.3, depthWrite: false }), Math.cos(a) * d * 1.2, 0.001, Math.sin(a) * d, B0); q.rotation.x = -Math.PI / 2; q.renderOrder = 2; }
        return { p: V(p[0], y, p[1]) };
      },
      hidup(A) {
        const G = (A.R.h.ranjang || [])[0], s = G && G.userData.selimut; if (!s || !A.h) return; const k = 0.3, L = s.geometry.boundingBox || (s.geometry.computeBoundingBox(), s.geometry.boundingBox), pj = L.max.z - L.min.z;
        ubah(s.position, 'z', s.position.z + pj * (1 - k) / 2); ubah(s.scale, 'z', k); ubah(s.scale, 'y', 1.75); ubah(s.position, 'y', s.position.y + 0.012); const lp = G.children[G.children.indexOf(s) + 1]; if (lp) ubah(lp, 'visible', false);
      }
    }
  };
}

