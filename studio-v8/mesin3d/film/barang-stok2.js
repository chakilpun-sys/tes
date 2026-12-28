/**
 * Studio v8 — mesin3d/film/barang-stok2.js (modul browser)
 * Benda dan gerak untuk cerita stok berikutnya (28 Des 2026). Semuanya baru; tanpa dipakai, gambar cerita lain sama persis.
 *   jam dinding : L.putarJam = [[jam, menit], [jam, menit], mulai, selesai] pada lakon jam -> jarumnya benar-benar berputar (maju atau mundur)
 *   putar_jarum : telunjuk menempel di jarum menit dan ikut berputar bersamanya
 */
import { kl, ha, cm } from './bahan.js';

const mulus = (u, a, b) => ha((u - a) / Math.max(1e-4, b - a));

/** jam yang sedang diputar -> [jam, menit] pada detik u di potongan. Putaran panjang jalannya rata, yang pendek melambat di ujungnya */
export function waktuPutar(p, u = 0) { const a = p[0][0] * 60 + p[0][1], b = p[1][0] * 60 + p[1][1], m = p[2] ?? 0.2, s = p[3] ?? m + 1, w = kl((u - m) / Math.max(0.01, s - m)), v = a + (b - a) * (Math.abs(b - a) > 60 ? cm(w, ha(w), 0.35) : ha(w)); return [Math.floor(v / 60), v - Math.floor(v / 60) * 60]; }
const JAM = [0.55, 1.98, -1.88]; // letak bawaan jam dinding ruang tamu

export const BARANG_STOK2 = {
  /** dingklik kayu yang lebih tinggi, untuk anak yang mau menjangkau; alas di y = 0, atasnya 0.34 */
  dingklik_tinggi: (K) => { K.kotak(0.36, 0.035, 0.25, 0.014, '#C98A52', 0, 0.3225, 0); [-1, 1].forEach((k) => K.kotak(0.035, 0.308, 0.21, 0.01, '#A5673D', k * 0.1, 0.154, 0)); K.kotak(0.18, 0.045, 0.025, 0.008, '#A5673D', 0, 0.15, 0); [-1, 1].forEach((k) => K.kotak(0.3, 0.004, 0.012, 0.002, '#E4B07C', 0, 0.3395, k * 0.085, { bayang: false })); }
};

export function gerakStok2({ GERAK, taruh, uk, santai }) {
  void taruh;
  return {
    /** memutar jarum jam dinding: telunjuk menempel di jarum menit. Jamnya diambil dari lakon jam di potongan yang sama (jam/putarJam, di, y); L.jari = jarak telunjuk dari poros (0.1 m), L.arah = arah telunjuk di dunia, L.miring = badan miring ke arah jam (rad), untuk anak yang lengannya pendek. Pilihan lain sama dengan `raih` */
    putar_jarum(or, t, u, L, B) {
      const J = B.semua().find((x) => x.siapa === 'jam') || {}, w = J.putarJam ? waktuPutar(J.putarJam, u) : J.jam || [12, 0], a = w[1] / 60 * Math.PI * 2, r = L.jari ?? 0.1, x = (J.di || JAM)[0], z = J.di ? J.di[1] : JAM[2], y = (J.y ?? JAM[1]) - 0.03, dari = L.di || [x + 0.5, z + 0.5], k = Math.sign(dari[0] - x) || 1;
      const S = [x + Math.sin(a) * r, y + Math.cos(a) * r, z + 0.108], r0 = GERAK.raih(or, t, u, { condong: 0.06, mulai: 0, lama: 0.25, ...L, sasaran: S, arahBarang: L.arah || [-k * 0.62, 0.18, -0.76] }, B);
      if (L.miring) { /* badan ikut miring ke jamnya, jadi lengan pendek pun sampai: tangan ditaruh lagi tanpa dipotong panjang lengan tegak */ const s = or.d.lengan[2] / 0.05, g = r0.tk[0], T = B.keRuang(S); g.p = T.map((v, i) => v - g.arah[i] * 0.12 * s); r0.badan = [r0.badan[0], r0.badan[1], L.miring]; r0.kepala = [r0.kepala[0], 0, -L.miring * 0.6]; }
      return r0;
    },
    /** tangan pegal: tangan kanan dikibas-kibaskan lemas di depan dada, tangan kiri menekan pinggang */
    kibas_tangan(or, t, u, L) { const q = uk(or), e = mulus(u, L.mulai ?? 0, (L.mulai ?? 0) + 0.25), f = Math.sin(t * 17), a = santai(or, t)[0].p, b = [-q.B - 0.09 * q.k, q.S - 0.02 * q.k + f * 0.012, 0.27 * q.k], r = GERAK.pinggang(or, t); r.tk[0] = { p: a.map((v, i) => cm(v, b[i], e)), jari: 'santai', arah: [0.18 + f * 0.25, -0.35 + f * 0.6, 0.9], telapak: [0, -1, -0.3], siku: [-0.8, -0.8, -0.1] }; return { ...r, kepala: [0.03, 0, 0.06 + f * 0.015] }; }
  };
}
