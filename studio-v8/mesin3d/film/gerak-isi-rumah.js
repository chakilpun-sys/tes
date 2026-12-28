/**
 * Studio v8 — mesin3d/film/gerak-isi-rumah.js (modul browser)
 * Gerak pekerjaan rumah yang terpakai sepanjang tahun: menganyam janur dan mengecat tembok.
 */
import { ha } from './bahan.js';

export function gerakIsiRumah({ GERAK, taruh, uk, santai }) {
  return {
    /** menganyam ketupat di depan perut, dua tangan bergantian menarik helai. Bersila atau duduk: "gerak": "bersila", "sambil": "anyam". L.jadi = 0..1 seberapa jadi (boleh [0, 1, mulai, selesai]); L.berhenti = detik tangannya diam menatap hasilnya */
    anyam(or, t, u, L) {
      const q = uk(or), s = (or.d.skala || 1) * q.k, dd = ['duduk', 'bersila'].includes(L.gerak), st = L.berhenti != null && u >= L.berhenti, w = st ? 0 : u * 3.1, tarik = [Math.max(0, Math.sin(w)), Math.max(0, Math.sin(w + Math.PI))], pr = or.d.perut ? or.d.perut[0] : 0, z = Math.max(0.27 * q.k, (or.d.badan[2][0]) * 0.84 + pr + 0.1), y = q.P + (dd ? 0.17 : 0.2) * q.k + (st ? 0.05 * q.k : 0), g = taruh(or, 'anyaman', [0, y, z + 0.02], [-0.5, 0, Math.sin(w) * 0.05]);
      const e = Array.isArray(L.jadi) ? L.jadi[0] + (L.jadi[1] - L.jadi[0]) * ha((u - (L.jadi[2] ?? 0)) / Math.max(0.01, (L.jadi[3] ?? 4) - (L.jadi[2] ?? 0))) : L.jadi ?? 0.6; g.userData.isi = { jadi: e, tarik }; void s;
      const tk = [-1, 1].map((k, i) => { const f = tarik[i]; return { p: [k * (0.132 + f * 0.07), y - 0.004 + f * 0.05, z - 0.035 + f * 0.012], jari: 'pegang', arah: [-k * (0.75 - f * 0.25), 0.18 + f * 0.25, 0.7], telapak: [-k * 0.35, -0.75, -0.45], siku: [k, -0.45, -0.25] }; });
      return { tk, badan: [0.12, 0, 0], kepala: [st ? 0.2 : 0.3 + Math.sin(w * 0.5) * 0.02, st ? 0 : Math.sin(w * 0.5) * 0.05, st ? 0.08 : 0] };
    },
    /** mengecat tembok naik turun, menghadap tembok. L.jarak = jauh titik berdiri dari tembok (m; bawaan 0.5, anak 0.4): ujung rol persis menyentuh tembok sejauh itu. L.barang = 'rol_cat' (bawaan) | 'kuas'; L.warna; L.laju; L.tinggi = [bawah, atas] dari bahu (m); tangan kiri L.kiri = 'kaleng_cat' boleh */
    cat(or, t, u, L) {
      const q = uk(or), n = L.barang || 'rol_cat', rol = n === 'rol_cat', jk = or.d.lengan[0] + or.d.lengan[1], [b, a] = L.tinggi || [-0.12 * q.k, 0.26 * q.k], w = u * (L.laju || 2.6), f = 0.5 - 0.5 * Math.cos(w), y = q.S + b + (a - b) * f, geser = rol ? 0 : Math.sin(w * 2) * 0.03, dy = y - q.S, sk = or.d.skala || 1, J = (L.jarak ?? (q.k < 0.75 ? 0.4 : 0.5)) / sk, x = -q.B + 0.05 * q.k + geser, mr = rol ? 0.62 : 0.95 + Math.sin(w) * 0.32, z = Math.min(J - (rol ? 0.06 + 0.168 * Math.sin(mr) : 0.036 + 0.104 * Math.sin(mr)) - 0.038, Math.sqrt(Math.max(0.01, (jk * 0.96) ** 2 - dy * dy - 0.0025))) /* ujung rol atau kuas persis menyentuh tembok */;
      const g = taruh(or, n, [x + 0.012, y + 0.02, z + 0.038], [mr, 0, 0]); g.userData.isi = { warna: L.warna, putar: rol ? 1 : 0, sudut: f * (a - b) / 0.027 }; const tk = santai(or, t); tk[0] = { p: [x, y, z], jari: 'pegang', arah: [0.35, 0.55, 0.75], telapak: [0.6, -0.3, -0.7], siku: [-0.9, -0.55, -0.1] };
      return { tk, badan: [0.05 + (1 - f) * 0.05, 0.05, 0], kepala: [-0.12 * (f - 0.45) * 2, 0.0, 0], kaki: [{ p: [-0.095 * q.k, 0, 0.03] }, { p: [0.105 * q.k, 0, -0.04], ry: 0.2 }] };
    }
  };
}
