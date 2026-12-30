/**
 * Studio v8 — mesin3d/film/rok.js (modul browser): rok, daster, dan sarung yang tidak pernah ditembus kaki.
 * 24 Des 2026: pemilik melihat lutut Karin menembus baju tiap jongkok. Sebabnya kain dulu dilipat dengan satu bentuk tetap, tanpa tahu letak kaki.
 * Sekarang tiap gambar: (1) kain mengikuti arah paha yang sebenarnya, kiri dan kanan sendiri-sendiri, melewati lutut lalu jatuh; (2) bagian yang masih
 * di dalam kaki didorong keluar; (3) dorongan diratakan ke sekitarnya supaya seperti kain ditekan lutut; (4) tidak masuk ke lantai.
 * Tidak menyimpan keadaan dari gambar sebelumnya, jadi hasilnya sama walau video digambar terpotong-potong.
 */
import * as T from 'three';
import { kl, ha, cm } from './bahan.js';
import { dalamTelapak } from './kaki.js';
const V = (x, y, z) => new T.Vector3(x, y, z), BAWAH = V(0, -1, 0), PINGGANG = 0.02;

/** profil badan dirapatkan di bagian rok (butuh cukup titik supaya bisa melengkung), bentuknya tetap */
export function profilRapat(titik) {
  const c = new T.CatmullRomCurve3(titik.map((p) => V(p[0], p[1], 0)), false, 'centripetal'), o = [], n = titik.length - 1;
  for (let i = 0; i < n; i++) { const y0 = titik[i][1], y1 = titik[i + 1][1], k = y0 < 0.1 ? Math.max(1, Math.ceil((y1 - y0) / 0.02)) : 1; for (let j = 0; j < k; j++) { const q = c.getPoint((i + j / k) / n); o.push([Math.max(0.0001, q.x), q.y]); } }
  o.push(titik[n].slice(0, 2)); return o;
}
/** jarak titik ke kapsul a-b berjari r (negatif = di dalam) */
function jarak(x, y, z, k) { const px = x - k.a.x, py = y - k.a.y, pz = z - k.a.z, u = kl((px * k.d.x + py * k.d.y + pz * k.d.z) / k.l2, 0, 1); return Math.hypot(px - k.d.x * u, py - k.d.y * u, pz - k.d.z * u) - k.r; }
const kapsul = (a, b, r) => { const d = b.clone().sub(a); return { a, d, l2: d.lengthSq() || 1e-9, r }; };

/** tepi kain yang terlipat berhenti sekian di atas mata kaki (kaki Bapak = skala 1) */
const TEPI_ATAS = 0.062;
/** telapak kaki sebagai dua kapsul memanjang (sisi jempol dan sisi kelingking) di ruang badan; ukurannya ikut GARIS_KAKI di kaki.js */
function kapsulTelapak(telapak, inv, s) { return telapak.flatMap((f) => { f.updateMatrix(); const m = inv.clone().multiply(f.matrix); return [-1, 1].map((x) => kapsul(V(x * 0.02 * s, 0.03 * s, -0.03 * s).applyMatrix4(m), V(x * 0.027 * s, 0.026 * s, 0.158 * s).applyMatrix4(m), 0.027 * s + 0.011)); }); }

export class Rok {
  /** baju = mesh hasil putaran; baris = jumlah titik profil; ruas = jumlah ruas melingkar; kaki = [paha, betis, jari-jari] */
  constructor(baju, baris, ruas, kaki, alas) {
    this.baju = baju; this.nb = baris; this.nr = ruas; this.kaki = kaki; this.alas = alas; const p = baju.geometry.attributes.position; this.A = p.array.slice(); this.y0 = this.A[1]; this.F = new Float32Array(this.A.length); this.N = new Float32Array(this.A.length); this.D = new Float32Array(this.A.length); this.E = new Float32Array(this.A.length);
    let m = 0; while (m < baris && this.A[m * 3 + 1] < PINGGANG) m++; this.baw = m; /* baris 0..m-1 = rok */ this.ringAlas = Math.min(2, m - 1);
    if (alas) { const g = new T.BufferGeometry(), idx = []; g.setAttribute('position', new T.BufferAttribute(new Float32Array((ruas + 1) * 3), 3)); for (let i = 0; i < ruas; i++) idx.push(ruas, i, (i + 1) % ruas); g.setIndex(idx); alas.geometry.dispose(); alas.geometry = g; alas.position.set(0, 0, 0); alas.rotation.set(0, 0, 0); alas.scale.set(1, 1, 1); alas.frustumCulled = false; }
    this.alasGeser = 0;
  }
  /** sendi = [{ S, E, H }, { S, E, H }] (kanan, kiri) dan M = letak badan, semuanya di ruang tokoh */
  atur(sendi, M, lentur = 0, telapak = null) {
    const A = lentur > 0.01 ? this.lenturkan(lentur) : this.A, { F, N, D, E, nb, nr, baw } = this, [k1, , kr] = this.kaki, inv = M.clone().invert(), sd = sendi.map((q) => ({ S: q.S.clone().applyMatrix4(inv), E: q.E.clone().applyMatrix4(inv), H: q.H.clone().applyMatrix4(inv) })); this.kapTelapak = telapak ? kapsulTelapak(telapak, inv, kr / 0.066) : [];
    F.set(A);
    // (1) ikut paha: tiap lajur kain berjalan dari pinggang dengan panjang tetap: searah paha sampai lewat lutut, lalu jatuh
    const arah = sd.map((q) => { const d = q.E.clone().sub(q.S).normalize(), th = Math.acos(kl(-d.y, -1, 1)); return { d, e: d.z > -0.1 ? ha((th - 0.3) / 0.55) : 0 }; }), maju = Math.min(...sd.map((q) => (q.H.z - q.S.z) / k1)), dua = Math.min(arah[0].e, arah[1].e) * ha((maju - 0.5) / 0.35) /* kain belakang ikut terlipat hanya bila kaki terjulur (duduk); jongkok: jatuh di belakang tumit */, julur = sd.map((q, i) => arah[i].e * ha(((q.H.z - q.S.z) / k1 - 0.3) / 0.3)) /* kaki yang melangkah atau terangkat ke depan */, berat = Math.max(arah[0].e, arah[1].e), jatuh = BAWAH.clone().transformDirection(inv), P = V(0, 0, 0), L = V(0, 0, 0);
    /* setinggi apa tepi kain boleh jatuh di tiap kaki: di atas mata kaki, dan di atas ujung jari bila telapaknya mendongak */ const tepiKaki = sd.map((q, i) => Math.min(q.H.dot(jatuh) - TEPI_ATAS * kr / 0.066, ...this.kapTelapak.slice(i * 2, i * 2 + 2).map((k) => k.a.clone().add(k.d).dot(jatuh) - 0.055 * kr / 0.066)));
    if (Math.max(arah[0].e, arah[1].e) > 0.001) for (let i = 0; i < nr; i++) {
      const o = i * nb * 3, w = o + baw * 3, r0 = Math.hypot(A[w], A[w + 2]) || 1, kiri = ha((A[w] / r0 / 0.55 + 1) / 2), depan = ha((A[w + 2] / r0 / 0.5 + 1) / 2), e = arah.map((q) => q.e * cm(dua, 1, depan)), f = cm(e[0], e[1], kiri);
      const d = arah[0].d.clone().lerp(arah[1].d, kiri).normalize(), lutut = sd[0].E.clone().lerp(sd[1].E, kiri); P.set(A[w], A[w + 1], A[w + 2]); const sk = Math.max(0, lutut.sub(P).dot(d)) + kr + 0.018, mulai = cm(0.1, 0.012, depan) * k1 / 0.19; let s = 0, pendek = 1, lipat = 0;
      /* tepi kain berhenti di atas mata kaki (30 Des 2026: pemilik melihat kaki Bapak menembus sarung saat duduk; kainnya dulu jatuh sampai bawah telapak): lintasan pertama mengukur, yang kedua memendekkan bagian yang jatuh sesudah lutut */
      const batasTepi = cm(tepiKaki[0], tepiKaki[1], kiri), P0 = P.clone();
      for (let lintas = 0; lintas < 2; lintas++) { s = 0; P.copy(P0); lipat = P.dot(jatuh);
        for (let j = baw - 1; j >= 0; j--) { const q = o + j * 3; L.set(A[q] - A[q + 3], A[q + 1] - A[q + 4], A[q + 2] - A[q + 5]); const n = L.length() * (1 + 0.14 * f) * (s > sk ? pendek : 1); L.normalize(); if (depan < 1) L.lerp(jatuh, berat * (1 - depan) * 0.45).normalize(); const t = s + n / 2, u = f * ha((t - mulai) / 0.03 + 0.5); L.lerp(d, u).normalize(); L.lerp(jatuh, f * ha((t - sk) / 0.045 + 0.5)).normalize(); P.addScaledVector(L, n); s += n; if (s <= sk) lipat = P.dot(jatuh); F[q] = P.x; F[q + 1] = P.y; F[q + 2] = P.z; }
        const ujung = P.dot(jatuh), muat = (batasTepi - lipat) / Math.max(1e-6, ujung - lipat); if (lintas || ujung <= batasTepi) break; pendek = cm(1, Math.max(0.08, muat), Math.max(f * dua, depan * cm(julur[0], julur[1], kiri)) * ha((muat - 0.05) / 0.3)); /* hanya duduk dengan kaki terjulur; jongkok dan bersila: kainnya memang menutup kaki */ }
    }
    for (let j = 0; j < nb; j++) for (let c = 0; c < 3; c++) F[(nr * nb + j) * 3 + c] = F[j * 3 + c];
    // (2) dorong keluar kaki, (3) ratakan, dorong lagi
    const cap = []; sd.forEach((q) => { cap.push(kapsul(q.S, q.E, kr * 1.0 + 0.011), kapsul(q.E, q.H, kr * 0.9 + 0.011)); }); cap.push(...this.kapTelapak); this.cap = cap; this.normal(F, N); D.fill(0); const F0 = this.F0 || (this.F0 = new Float32Array(F.length)); F0.set(F); let ada = false;
    const dorong = () => { for (let i = 0; i < nr; i++) for (let j = 0; j <= baw; j++) { const q = (i * nb + j) * 3; let x = F0[q] + D[q], y = F0[q + 1] + D[q + 1], z = F0[q + 2] + D[q + 2]; for (let m = 0; m < 14; m++) { let v = 1; for (const k of cap) v = Math.min(v, jarak(x, y, z, k)); if (v >= -1e-4) break; const g = Math.max(0.0015, -v); x += N[q] * g; y += N[q + 1] * g; z += N[q + 2] * g; ada = true; } D[q] = x - F0[q]; D[q + 1] = y - F0[q + 1]; D[q + 2] = z - F0[q + 2]; } };
    dorong(); if (ada) { for (let u = 0; u < 5; u++) { E.set(D); for (let i = 0; i < nr; i++) for (let j = 0; j <= baw; j++) { const q = (i * nb + j) * 3, l = (((i + nr - 1) % nr) * nb + j) * 3, r = (((i + 1) % nr) * nb + j) * 3, a = (i * nb + Math.min(baw, j + 1)) * 3, b = (i * nb + Math.max(0, j - 1)) * 3, kd = j === baw ? 0.5 : 1; for (let c = 0; c < 3; c++) D[q + c] = (E[q + c] * 2 + E[l + c] + E[r + c] + E[a + c] + E[b + c]) / 6 * kd; } dorong(); }
      // petak yang tengahnya masih terpotong lutut (kain tertarik panjang): keempat sudutnya digeser
      for (let u = 0; u < 6; u++) { let sisa = false; for (let i = 0; i < nr; i++) for (let j = 0; j < baw; j++) { const w = [(i * nb + j) * 3, (i * nb + j + 1) * 3, (((i + 1) % nr) * nb + j) * 3, (((i + 1) % nr) * nb + j + 1) * 3], c = [0, 1, 2].map((k) => w.reduce((a, q) => a + F0[q + k] + D[q + k], 0) / 4); let v = 1; for (const k of cap) v = Math.min(v, jarak(c[0], c[1], c[2], k)); if (v > -0.007) continue; sisa = true; for (const q of w) for (let k = 0; k < 3; k++) D[q + k] -= N[q + k] * (v + 0.004); } if (!sisa) break; } }
    // (3b) kain yang naik melewati pinggang (jongkok, lutut tinggi) tetap di luar badan: dulu kausnya nongol sebagai bercak putih di sarung
    if (Math.max(arah[0].e, arah[1].e) > 0.001) for (let i = 0; i < nr; i++) for (let j = 0; j < baw; j++) { const q = (i * nb + j) * 3, x = F0[q] + D[q], y = F0[q + 1] + D[q + 1], z = F0[q + 2] + D[q + 2]; if (y < PINGGANG - 0.03 || y > A[(nb - 3) * 3 + 1]) continue; const r = Math.hypot(x, z), rb = this.jariBadan(A, Math.atan2(x, z), Math.max(y, A[baw * 3 + 1])) + 0.009 * Math.min(1, (baw - j) / 2); if (r < rb && r > 1e-4) { D[q] += x * (rb / r - 1); D[q + 2] += z * (rb / r - 1); } }
    // (4) lantai
    const m = M.elements, mi = inv.elements; for (let i = 0; i < nr; i++) for (let j = 0; j <= baw; j++) { const q = (i * nb + j) * 3; F[q] = F0[q] + D[q]; F[q + 1] = F0[q + 1] + D[q + 1]; F[q + 2] = F0[q + 2] + D[q + 2]; const y = m[1] * F[q] + m[5] * F[q + 1] + m[9] * F[q + 2] + m[13], batas = 0.008 + j * 0.0012; if (y < batas) { const g = batas - y; F[q] += mi[4] * g; F[q + 1] += mi[5] * g; F[q + 2] += mi[6] * g; } }
    for (let j = 0; j < nb; j++) for (let c = 0; c < 3; c++) F[(nr * nb + j) * 3 + c] = F[j * 3 + c]; // sambungan belakang
    const g = this.baju.geometry; g.attributes.position.array.set(F); g.attributes.position.needsUpdate = true; this.normal(F, g.attributes.normal.array); g.attributes.normal.needsUpdate = true; g.boundingSphere = null; if (this.alas) this.aturAlas();
  }
  /** duduk sambil menunduk dalam: pinggulnya tetap di kursi, yang condong punggungnya (sudut c, radian). Dipakai gerak minta maaf dan salaman; tanpa itu bentuknya persis seperti biasa */
  lenturkan(c) { const A = this.A, B = this.B || (this.B = new Float32Array(A.length)); for (let q = 0; q < A.length; q += 3) { const y = A[q + 1], z = A[q + 2], g = c * (1 - ha((y + 0.02) / 0.28)); B[q] = A[q]; B[q + 1] = y * Math.cos(g) + z * Math.sin(g); B[q + 2] = z * Math.cos(g) - y * Math.sin(g); } return B; }
  /** jari-jari badan (di atas pinggang) ke arah sudut a pada tinggi y */
  jariBadan(A, a, y) { const { nb, nr, baw } = this; if (this.sudutA !== A) { this.sudutA = A; this.sdt = Array.from({ length: nr }, (_, i) => { const q = (i * nb + baw) * 3; return Math.atan2(A[q], A[q + 2]); }); } let c = 0, m = 9; for (let i = 0; i < nr; i++) { const d = Math.abs(Math.atan2(Math.sin(this.sdt[i] - a), Math.cos(this.sdt[i] - a))); if (d < m) { m = d; c = i; } } let j = baw; while (j < nb - 2 && A[(c * nb + j + 1) * 3 + 1] < y) j++; const p = (c * nb + j) * 3, q = p + 3, w = kl((y - A[p + 1]) / Math.max(1e-6, A[q + 1] - A[p + 1])); return cm(Math.hypot(A[p], A[p + 2]), Math.hypot(A[q], A[q + 2]), w); }
  /** arah luar tiap titik kain, dihitung melingkar supaya tidak ada garis sambungan */
  normal(P, N) {
    const { nb, nr } = this; for (let i = 0; i <= nr; i++) { const ii = i % nr, l = (ii + nr - 1) % nr, r = (ii + 1) % nr; for (let j = 0; j < nb; j++) { const a = (ii * nb + Math.min(nb - 1, j + 1)) * 3, b = (ii * nb + Math.max(0, j - 1)) * 3, p = (r * nb + j) * 3, q = (l * nb + j) * 3, ux = P[a] - P[b], uy = P[a + 1] - P[b + 1], uz = P[a + 2] - P[b + 2], vx = P[p] - P[q], vy = P[p + 1] - P[q + 1], vz = P[p + 2] - P[q + 2]; let x = vy * uz - vz * uy, y = vz * ux - vx * uz, z = vx * uy - vy * ux; const s = this.tanda || 1, t = s / (Math.hypot(x, y, z) || 1), o = (i * nb + j) * 3; N[o] = x * t; N[o + 1] = y * t; N[o + 2] = z * t; } }
    if (!this.tanda) { const j = baris2(this); this.tanda = N[j] * P[j] + N[j + 2] * P[j + 2] < 0 ? -1 : 1; if (this.tanda < 0) for (let i = 0; i < N.length; i++) N[i] = -N[i]; }
  }
  /** penutup bawah rok: selalu ada, mengikuti tepi kain */
  aturAlas() { const { F, nb, nr } = this, g = this.alas.geometry, p = g.attributes.position.array, j = this.ringAlas; let x = 0, y = 0, z = 0; for (let i = 0; i < nr; i++) { const q = (i * nb + j) * 3; x += F[q] / nr; y += F[q + 1] / nr; z += F[q + 2] / nr; } for (let i = 0; i < nr; i++) { const q = (i * nb + j) * 3; p[i * 3] = cm(F[q], x, 0.035); p[i * 3 + 1] = cm(F[q + 1], y, 0.035); p[i * 3 + 2] = cm(F[q + 2], z, 0.035); } p[nr * 3] = x; p[nr * 3 + 1] = y; p[nr * 3 + 2] = z; g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.boundingSphere = null; }
  /** untuk penguji: kemelaran kain terbesar (1 = panjang asli); dua baris teratas tidak dihitung karena itu lipatan pinggang yang memang tertarik lutut */
  melar() { const P = this.baju.geometry.attributes.position.array, { A, nb, nr, baw } = this; let t = 1; const pj = (Q, a, b) => Math.hypot(Q[a] - Q[b], Q[a + 1] - Q[b + 1], Q[a + 2] - Q[b + 2]); for (let i = 0; i < nr; i++) for (let j = 0; j < baw - 2; j++) { const a = (i * nb + j) * 3; const v = pj(P, a, a + 3) / Math.max(0.008, pj(A, a, a + 3)); if (v > t) { t = v; this.letakMelar = `lajur ${i} baris ${j}/${baw} ${[0, 1, 2].map((c) => P[a + c].toFixed(2))}`; } } return t; }
  /** untuk penguji: kain yang masuk ke telapak kaki yang digambar (meter, 0 = tidak ada). kaki = [{ k, f }], M = letak badan */
  tembusTelapak(kaki, M) {
    const P = this.baju.geometry.attributes.position.array, { nb, nr, baw } = this, s = this.kaki[2] / 0.066, q = V(0, 0, 0); let t = 0; for (const { k, f } of kaki) { f.updateMatrix(); const m = f.matrix.clone().invert().multiply(M);
      for (let i = 0; i < nr; i++) for (let j = 0; j < baw; j++) { const a = (i * nb + j) * 3, c = (((i + 1) % nr) * nb + j) * 3; q.set((P[a] + P[c + 3]) / 2, (P[a + 1] + P[c + 4]) / 2, (P[a + 2] + P[c + 5]) / 2).applyMatrix4(m); if (Math.hypot(q.x, q.y - 0.05 * s, q.z - 0.05 * s) > 0.2 * s) continue; for (let u = 0; u < 1; u += 0.25) for (let v = 0; v < 1; v += 0.25) { const w = (n) => (P[a + n] * (1 - u) + P[a + 3 + n] * u) * (1 - v) + (P[c + n] * (1 - u) + P[c + 3 + n] * u) * v; q.set(w(0), w(1), w(2)).applyMatrix4(m); const d = dalamTelapak(-k * q.x / s, q.y / s, q.z / s) * s; if (d > t) { t = d; this.letakTelapak = `${k < 0 ? 'kanan' : 'kiri'} m ${(-k * q.x / s).toFixed(3)} y ${(q.y / s).toFixed(3)} z ${(q.z / s).toFixed(3)} baris ${j}/${baw}`; } } } }
    return t;
  }
  /** untuk penguji: titik terdalam kain di dalam kaki (meter, 0 = tidak ada), dihitung juga di tengah tiap petak kain */
  tembus() {
    if (!this.cap) return 0; const P = this.baju.geometry.attributes.position.array, { nb, nr, baw } = this, kosong = 0.011; let t = 0; this.letakTembus = ''; const cek = (x, y, z) => { this.cap.slice(0, 4).forEach((k, n) => { /* telapak: tembusTelapak() */ const v = jarak(x, y, z, k) + kosong; if (v < t) { t = v; this.letakTembus = ['paha kanan', 'betis kanan', 'paha kiri', 'betis kiri', 'telapak kanan', 'telapak kanan', 'telapak kiri', 'telapak kiri'][n] + ` ${[x, y, z].map((q) => q.toFixed(2))}`; } }); };
    for (let i = 0; i < nr; i++) for (let j = 0; j < baw; j++) { const a = (i * nb + j) * 3, b = a + 3, c = (((i + 1) % nr) * nb + j) * 3, d = c + 3; cek(P[a], P[a + 1], P[a + 2]); cek((P[a] + P[b] + P[c] + P[d]) / 4, (P[a + 1] + P[b + 1] + P[c + 1] + P[d + 1]) / 4, (P[a + 2] + P[b + 2] + P[c + 2] + P[d + 2]) / 4); } return -t;
  }
}
const baris2 = (r) => (Math.floor(r.nr / 4) * r.nb + Math.max(0, r.baw - 1)) * 3;
