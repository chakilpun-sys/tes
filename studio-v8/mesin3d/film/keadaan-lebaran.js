/**
 * Studio v8 — mesin3d/film/keadaan-lebaran.js (modul browser)
 * Dua keadaan untuk keadaan.js: `puasa` (malam sahur, menjelang buka) dan `lebaran` (janur, ketupat gantung, meja tamu, kembang api).
 * Tanpa adegan ibadah dan tanpa tempat ibadah. Cahaya dan bahan hanya diubah lewat ubah()/ubahWarna() supaya pulih sendiri; potongan yang tidak memakainya tidak berubah.
 */
import * as T from 'three';
import { acak, cm, kl, ha, kain, tekstur, alat, V } from './bahan.js';

const B0 = { bayang: false, terima: false };
/** hidangan di tikar, dari tengah tikar: [barang, x, z, hadap]; jaraknya sama dengan tikar arisan, jadi tempat duduknya juga sama */
const DI_TIKAR = {
  sahur: [['bakul_nasi', 0.0, 0.14], ['telur_dadar', -0.3, 0.12, 20], ['tempe', 0.3, 0.12, 40], ['sayur', -0.14, 0.4], ['teko', 0.16, 0.42, 200], ['gelas_teh', -0.36, 0.4], ['gelas_teh', 0.4, 0.38, 60], ['gelas_teh', -0.22, -0.08, 150], ['gelas_teh', 0.24, -0.08, 30]],
  buka: [['es_buah', 0.0, 0.12], ['kurma', -0.27, 0.06], ['tempe', 0.28, 0.08, 20], ['kolak', -0.42, 0.28], ['kolak', -0.14, 0.4, 40], ['kolak', 0.14, 0.41, 90], ['kolak', 0.42, 0.28, 10], ['gelas_teh', -0.2, -0.13, 150], ['gelas_teh', 0.22, -0.13, 30], ['gelas_teh', -0.32, 0.46], ['gelas_teh', 0.34, 0.46, 60]],
  lebaran: [['ketupat_tumpuk', 0.0, 0.1], ['toples_nastar', -0.32, 0.06], ['toples', 0.32, 0.06], ['opor', -0.2, 0.42], ['nastar_piring', 0.14, 0.44], ['gelas_sirup', -0.42, 0.3], ['gelas_sirup', 0.42, 0.28], ['gelas_sirup', 0.36, 0.42], ['sirup', -0.02, 0.4, 15]]
};
/** meja yang sudah ada di tempat itu: [x, z, tinggi]; letak hidangan di sela barang yang memang sudah di atasnya */
const MEJA = {
  dapur: { di: [-0.95, 0.45, 0.761], sahur: [['bakul_nasi', -0.03, -0.17], ['tempe', -0.3, -0.18, 20], ['telur_dadar', -0.08, 0.13, 20], ['sayur', 0.15, 0.14], ['gelas_teh', 0.36, 0.06], ['gelas_teh', 0.42, 0.24, 60], ['gelas_teh', -0.42, 0.26, 150]], buka: [['es_buah', -0.04, -0.15], ['kurma', -0.32, -0.16], ['kolak', -0.1, 0.16], ['kolak', 0.09, 0.2, 40], ['tempe', 0.3, 0.14, 20], ['kolak', -0.38, 0.28, 90], ['gelas_teh', 0.46, 0.02], ['gelas_teh', 0.44, 0.27, 60]], lebaran: [['ketupat_tumpuk', -0.2, -0.145], ['opor', 0.06, 0.19], ['nastar_piring', 0.32, 0.12], ['gelas_sirup', 0.47, 0.02], ['gelas_sirup', 0.45, 0.28], ['toples_nastar', -0.42, 0.24]] },
  ruangtamu: { di: [-0.5, 0.1, 0.383], lebaran: [['toples_nastar', 0.02, -0.13], ['toples', 0.1, 0.13], ['nastar_piring', -0.24, 0.05, 0, 0.016], ['sirup', -0.42, -0.14, 15], ['gelas_sirup', -0.42, 0.17], ['gelas_sirup', 0.3, 0.14], ['gelas_sirup', 0.41, 0.0]] }
};
/** kaca jendela rumah yang ikut menyala di malam hari: [x, y, z, lebar, tinggi] */
const KACA = { jalan: [[0.2, 1.35, -2.93, 0.9, 0.86], [-2.3, 1.35, -2.93, 0.9, 0.86]] };

/** langit satu tempat: kubah atau latar, awan, dan langit di balik jendela (dicari sekali) */
export function langitMusim(R) {
  if (R.langitMs) return R.langitMs; const L = { latar: new Set(), awan: new Set(), jendela: [] }, p = V(0, 0, 0); R.set.updateMatrixWorld(true);
  const jalan = (q) => { if (q.userData.keadaan) return; const m = q.material; if (q.isMesh && m && !Array.isArray(m)) { const g = q.geometry.parameters || {}, im = m.map && m.map.image; if (m.isMeshBasicMaterial && im && (g.radius === 15 || g.width >= 20)) L.latar.add(m); else if (m.isMeshBasicMaterial && im && g.width && im.width === 256 && im.height === 256 && !m.transparent) L.jendela.push(q); else if (m.emissive && m.emissiveIntensity > 0 && m.color.r > 0.95 && m.color.b > 0.95) { q.getWorldPosition(p); if (Math.abs(p.z) > 7) L.awan.add(m); } } q.children.forEach(jalan); };
  jalan(R.set); return (R.langitMs = L);
}
const warnai = (q, w, h, S) => { const g = q.createLinearGradient(0, 0, 0, h); S.forEach(([a, c]) => g.addColorStop(a, c)); q.fillStyle = g; q.fillRect(0, 0, w, h); };
let gbSenja; const senja = () => (gbSenja = gbSenja || {
  kubah: tekstur(64, 512, (q) => warnai(q, 64, 512, [[0, '#5B5FA8'], [0.24, '#B874A6'], [0.38, '#F2946E'], [0.5, '#FFD08A'], [1, '#FFD08A']])), /* kubah: garis langit di tengah gambar */
  latar: tekstur(64, 512, (q) => warnai(q, 64, 512, [[0, '#5B5FA8'], [0.35, '#B874A6'], [0.6, '#F2946E'], [0.85, '#FFD08A'], [1, '#FFE0AC']])),
  jendela: tekstur(256, 256, (q) => { warnai(q, 256, 256, [[0, '#7E68AE'], [0.4, '#E98672'], [0.85, '#FFD391']]); const g = q.createRadialGradient(176, 176, 6, 176, 176, 90); g.addColorStop(0, 'rgba(255,246,214,1)'); g.addColorStop(0.24, 'rgba(255,236,176,.95)'); g.addColorStop(0.3, 'rgba(255,214,140,.45)'); g.addColorStop(1, 'rgba(255,190,110,0)'); q.fillStyle = g; q.fillRect(0, 0, 256, 256); q.fillStyle = 'rgba(255,190,160,.75)'; for (const [x, y, w] of [[66, 74, 46], [92, 84, 60], [196, 52, 40]]) { q.beginPath(); q.ellipse(x, y, w, 7, 0, 0, 7); q.fill(); } q.fillStyle = '#6E6A4C'; q.beginPath(); q.arc(40, 262, 60, 0, 7); q.arc(150, 270, 74, 0, 7); q.arc(236, 262, 50, 0, 7); q.fill(); })
});

/** rumah tetangga di balik jendela: lampunya menyala satu per satu */
function rumahTetangga(A, j) {
  const g = new T.Group(); g.applyMatrix4(j.matrixWorld); A.G.add(g); const K = alat(g), { width: w, height: h } = j.geometry.parameters, dd = new T.MeshBasicMaterial({ color: '#1A2146', fog: false }), at = new T.MeshBasicMaterial({ color: '#0F1430', fog: false }), lampu = [], y0 = -h / 2, s = w / 2.2;
  [[-0.78, 0.62, 0.5], [0.02, 0.72, 0.42], [0.84, 0.6, 0.54]].forEach(([x, lb, tg], i) => { const X = x * s, W = lb * s, H = tg * s, z = 0.012 + (i % 2) * 0.006; K.bidang(W, H + 0.3 * h, dd, X, y0 + (H + 0.3 * h) / 2, z, B0); const p = new T.Shape(), Y = y0 + H + 0.3 * h; p.moveTo(X - W * 0.6, Y - 0.01); p.lineTo(X, Y + W * 0.34); p.lineTo(X + W * 0.6, Y - 0.01); K.pasang(new T.ShapeGeometry(p), at, 0, 0, z + 0.002, B0); for (const k of [-1, 1]) { const m = new T.MeshBasicMaterial({ color: '#FFD98A', fog: false }), q = K.bidang(W * 0.24, H * 0.42, m, X + k * W * 0.23, Y - H * 0.42, z + 0.004, B0); K.bidang(W * 0.02, H * 0.42, at, X + k * W * 0.23, Y - H * 0.42, z + 0.006, B0); K.bidang(W * 0.24, W * 0.02, at, X + k * W * 0.23, Y - H * 0.38, z + 0.006, B0); lampu.push({ m, q, i: lampu.length }); } });
  return lampu;
}
/** ketupat dan janur di tali dari dinding ke dinding */
function taliKetupat(A, taruh, [x0, y0, z0, x1, y1, z1], fase = 0) {
  const p = Math.hypot(x1 - x0, z1 - z0), n = Math.max(4, Math.round(p / 0.62)), g = A.K.grup(0, 0, 0), K = alat(g), P = (f) => [cm(x0, x1, f), cm(y0, y1, f) - Math.sin(f * Math.PI) * 0.12, cm(z0, z1, f)], gt = []; K.selang([0, 0.2, 0.4, 0.6, 0.8, 1].map(P), 0.005, '#E9D9A6', B0);
  for (let i = 0; i < n; i++) { const [x, y, z] = P((i + 0.5) / n), q = taruh({ ...A, G: g }, 'ketupat', x, z, y); q.userData.hidup({ gantung: 1, matang: i % 3 === 1 }, 0, 1); gt.push(q); }
  for (let i = 1; i < n; i++) { const [x, y, z] = P(i / n), b = K.grup(x, y, z), B = alat(b); for (let j = 0; j < 5; j++) { const d = 0.17 + acak(i * 9 + j) * 0.12, q = B.pasang(new T.PlaneGeometry(0.02, d, 1, 6), kain(j % 2 ? '#F6E08A' : '#C9DA74', { sisi: T.DoubleSide, tepi: 0.5 }), (j - 2) * 0.02, -d / 2, 0, { terima: false }), v = q.geometry.attributes.position; for (let k = 0; k < v.count; k++) { const f = (d / 2 - v.getY(k)) / d; v.setX(k, v.getX(k) * (1 - f * 0.75) + (j - 2) * 0.02 * f * f * 2.4); v.setZ(k, f * f * 0.03); } q.geometry.computeVertexNormals(); q.rotation.y = (j - 2) * 0.2; } b.userData.fase = i; gt.push(b); }
  if (fase) g.traverse((q) => { q.castShadow = false; }); /* tali yang di depan tidak membuat belang di rambut dan muka */ return gt.map((q, i) => ({ q, f: i * 1.3 + fase }));
}
const WARNA_API = ['#FFD84D', '#FF6F8E', '#6FD6FF', '#8CF08A', '#FF9A4A', '#D79BFF'], N_API = 72, P_API = 2.7;
/** satu titik kembang api: naik, mekar, lalu jatuh meredup. Murni dari waktu */
export function kembangApi(G, x, y, z, R, i) { const q = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }), N_API + 6), a = []; q.frustumCulled = false; for (let j = 0; j < N_API + 6; j++) q.setColorAt(j, new T.Color('#FFFFFF')); for (let j = 0; j < N_API; j++) { const c = 1 - 2 * (j + 0.5) / N_API, s = Math.sqrt(1 - c * c), h = j * 2.39996; a.push(V(Math.cos(h) * s, c, Math.sin(h) * s * 0.5).multiplyScalar(j % 4 ? 0.86 + acak(j) * 0.2 : 0.5)); } G.add(q); return { q, a, x, y, z, R, i }; }
const MT = new T.Matrix4(), KT = new T.Quaternion(), KS = V(0, 0, 0), KP = V(0, 0, 0), KV = V(0, 0, 0), ATAS = V(0, 1, 0), WN = new T.Color();
export function gerakApi(b, t) {
  const w = t + b.i * 0.93 + 0.4, n = Math.floor(w / P_API), s = w - n * P_API, dx = (acak(n * 7 + b.i) - 0.5) * b.R * 0.9, dy = (acak(n * 5 + b.i + 40) - 0.5) * b.R * 0.5, naik = 0.62, u = s - naik, X = b.x + dx, Y = b.y + dy, c1 = WARNA_API[(n * 2 + b.i) % 6], c2 = WARNA_API[(n * 2 + b.i + 3) % 6], tb = b.R * 0.03; let terang = 0;
  for (let j = 0; j < N_API + 6; j++) {
    if (j >= N_API) { /* ekor yang naik */ const f = kl(s / naik) - (j - N_API) * 0.035, ada = u < 0 && f > 0; KP.set(X + Math.sin(f * 9) * 0.02 * b.R, Y - b.R * 2.2 * (1 - ha(f) * 0.999), b.z); KS.setScalar(ada ? tb * (1.5 - (j - N_API) * 0.2) : 1e-5); MT.compose(KP, KT.identity(), KS); b.q.setMatrixAt(j, MT); b.q.setColorAt(j, WN.set('#FFE7A8')); continue; }
    const d = b.a[j]; if (u < 0 || u > 1.75) { MT.makeScale(1e-5, 1e-5, 1e-5); b.q.setMatrixAt(j, MT); continue; }
    const r = b.R * (1 - Math.exp(-3.4 * u)), v = Math.exp(-3.4 * u), jt = 0.2 * b.R * u * u, rd = kl(1.25 - u / 1.4) * (u > 0.8 ? 0.65 + 0.35 * Math.sin(t * 40 + j * 5) : 1); KP.set(X + d.x * r, Y + d.y * r - jt, b.z + d.z * r); KV.set(d.x * v * 3.4, d.y * v * 3.4 - 0.4 * u, d.z * v * 3.4).normalize(); KT.setFromUnitVectors(ATAS, KV); const l = b.R * (0.05 + 0.34 * v * kl(u / 0.12)); KS.set(tb * cm(1, 0.55, kl(u / 1.4)), l, tb); MT.compose(KP, KT, KS); b.q.setMatrixAt(j, MT); b.q.setColorAt(j, WN.set(j % 3 ? c1 : c2).multiplyScalar(rd)); if (!j) terang = kl(1 - u / 0.5);
  }
  b.q.instanceMatrix.needsUpdate = true; b.q.instanceColor.needsUpdate = true; return terang;
}

export function keadaanLebaran({ ubah, ubahWarna, alas, taruh, lampuNyala, tepi, KEADAAN }) {
  const arisan = KEADAAN.arisan, pakaiMeja = (a, o, jenis) => (o.di || o.tikar || (a.lakon || []).some((L) => L.tikar) ? null : (MEJA[a.tempat || 'dapur'] || {})[jenis] && !a.tanpaMeja ? MEJA[a.tempat || 'dapur'] : null);
  /** sebelum(): yang duduk ditulis {siapa, "tikar": 1..4}; tikar digelar bila tempat itu tidak punya meja untuk hidangannya */
  function duduk(a, o, T0, R, jenis) {
    if (o.sajian === 0 || pakaiMeja(a, o, jenis)) return a; const lk = a.lakon || []; /* tikar hanya digelar kalau ada yang duduk di situ, diminta, atau tidak ada orang; kalau tidak, yang berdiri menginjak hidangan */
    if (o.di || o.tikar || !lk.length || lk.some((L) => L.tikar)) return arisan.sebelum(a, o, T0, R); return { ...a, keadaan: a.keadaan.map((k) => ((k.nama || k) === o.nama ? { ...o, sajian: 0 } : k)) };
  }
  function sajikan(A, jenis) {
    if (A.o.sajian === 0) return; const M = pakaiMeja(A.a, A.o, jenis); if (M) { const [x, z, y] = M.di; M[jenis].forEach(([n, dx, dz, h = 0, dy = 0]) => taruh(A, n, x + dx, z + dz, y + dy, h)); return; }
    const k = arisan.tikar(A.o, A.T); if (!k) return; const [x, z, s] = k, y = alas(A.R, x, z, 0.4), e = 0.45 + 0.55 * s; taruh(A, 'tikar', x, z, y + 0.001).scale.set(s, 1, s); DI_TIKAR[jenis].forEach(([n, dx, dz, h = 0]) => taruh(A, n, x + dx * e, z + dz * e, y + 0.013, h));
  }
  /** malam di luar rumah: cahaya lampu teras dan tetangga, supaya muka tidak kebiruan */
  const terangLuar = (R) => { ubahWarna(R.sek, 'color', '#E6D6E2', 0.7); ubah(R.sek, 'intensity', R.sek.intensity * 1.12); ubahWarna(R.utama, 'color', '#FFD9A4', 0.8); ubah(R.utama, 'intensity', R.utama.intensity * 1.12); };
  const saat = (a, o) => o.saat || (a.malam ? 'sahur' : 'buka');
  return {
    /** saat: "sahur" (bawaan bila malam: lampu rumah menyala, rumah tetangga di balik jendela menyala satu per satu) | "buka" (bawaan bila siang: langit dan cahaya senja). sajian: 0 = tanpa hidangan; di: [x, z] = tikar di titik itu; tikar: 1 = digelar walaupun ada meja; menyala: 1 = tetangga sudah bangun semua */
    puasa: {
      sebelum(a, o, T0, R) { return duduk(a, o, T0, R, saat(a, o)); },
      buat(A) { const j = saat(A.a, A.o), h = { lampu: [], kaca: [] }; sajikan(A, j); if (A.m && j === 'sahur') { langitMusim(A.R).jendela.forEach((q) => h.lampu.push(...rumahTetangga(A, q))); (KACA[A.a.tempat] || []).forEach(([x, y, z, w, tg], i) => { const m = new T.MeshBasicMaterial({ color: '#FFDC96', transparent: true, opacity: 0, fog: false }); A.K.bidang(w, tg, m, x, y, z, B0); h.kaca.push({ m, i }); }); } return h; },
      hidup(A) {
        const { R, u, o, h, m } = A; if (m) { lampuNyala(R, A.T); if (langitMusim(R).latar.size) terangLuar(R); const f = (i) => (o.menyala ? 1 : kl((u - 0.35 - i * 0.42) / 0.08)), urut = [3, 0, 4, 1, 5, 2]; h.lampu.forEach((l) => { const v = f(urut[l.i % 6]); l.m.color.set('#2E3866').lerp(WN.set('#FFD98A'), v); }); h.kaca.forEach((l) => { l.m.opacity = 0.92 * f(1 + l.i * 2); }); return; }
        const g = o.senja ?? 1, L = langitMusim(R), S = senja(), luar = L.latar.size > 0; if (g <= 0) return; L.latar.forEach((q) => { ubah(q, 'map', q.side === T.BackSide ? S.kubah : S.latar); }); L.jendela.forEach((q) => ubah(q.material, 'map', S.jendela)); L.awan.forEach((q) => { ubahWarna(q, 'color', '#FFB79A', g); ubahWarna(q, 'emissive', '#D9705E', g); });
        ubahWarna(R.sek, 'color', '#FFD9BE', 0.75 * g); ubahWarna(R.sek, 'groundColor', '#A97F86', 0.6 * g); ubah(R.sek, 'intensity', R.sek.intensity * cm(1, 0.8, g)); ubahWarna(R.utama, 'color', '#FF9850', 0.8 * g); ubah(R.utama, 'intensity', R.utama.intensity * cm(1, luar ? 1.02 : 0.95, g)); ubah(R.utama.position, 'y', cm(R.utama.position.y, R.utama.position.y * 0.68, g)); ubahWarna(tepi(R), 'color', '#FFA08A', 0.8 * g); ubah(tepi(R), 'intensity', tepi(R).intensity * cm(1, 1.5, g)); if (luar) ubahWarna(R.sc, 'background', '#F2A070', g);
      }
    },

    /** baju rapi sekeluarga seperti kondangan (baju: 0 = tidak), ketupat dan janur di tali, meja tamu; di luar janur di jalan masuk; malam: lampu menyala dan kembang api di langit atau di balik jendela (kembang: 0 = tidak). sajian: 0, di, tikar seperti puasa. Kerudung dan peci tetap ditulis sendiri lewat "pakai" */
    lebaran: {
      sebelum(a, o, T0, R) { if (o.baju !== 0) a = KEADAAN.kondangan.sebelum(a); return duduk(a, o, T0, R, 'lebaran'); },
      buat(A) {
        const { R, T: T0, o } = A, h = { gantung: [], janur: null, api: [] }, L = langitMusim(R), luar = L.latar.size > 0; sajikan(A, 'lebaran'); if (o.hias !== 0) { (T0.tali || []).slice(0, luar ? 1 : 2).forEach((q, i) => h.gantung.push(...taliKetupat(A, taruh, q, i * 2))); if (luar && T0.janur) (h.janur = KEADAAN.kondangan.buat({ ...A, o: { hias: 1 } })).forEach((g) => g.traverse((q) => { q.castShadow = false; })); /* bayangan daunnya jatuh belang di muka */ }
        if (A.m && o.kembang !== 0) { if (luar) [[-2.1, 5.0, -7.6, 1.15], [1.5, 5.7, -7.9, 1.4], [0.1, 4.1, -7.4, 0.8], [-1.6, 5.2, 8.0, 1.3], [1.9, 5.6, 8.2, 1.2]].forEach((q, i) => h.api.push(kembangApi(A.G, ...q, i))); else L.jendela.forEach((j, i) => { const g = new T.Group(); g.applyMatrix4(j.matrixWorld); A.G.add(g); const { width: w, height: tg } = j.geometry.parameters; h.api.push(kembangApi(g, -w * 0.15, tg * 0.1, 0.05, tg * 0.17, i * 2), kembangApi(g, w * 0.15, tg * 0.02, 0.05, tg * 0.13, i * 2 + 1)); }); } return h;
      },
      hidup(A) { const { R, t, h } = A; if (A.m) { lampuNyala(R, A.T); if (langitMusim(R).latar.size) terangLuar(R); } h.gantung.forEach(({ q, f }) => { q.rotation.z = Math.sin(t * 1.6 + f) * 0.045; q.rotation.x = Math.sin(t * 1.2 + f) * 0.03; }); const km = A.a.kam || {}, zk = [km.dari, km.ke].filter(Array.isArray).map((q) => q[2]); (h.janur || []).forEach((g, i) => { /* yang persis di depan kamera menutupi orangnya */ g.visible = !zk.some((z) => Math.abs(z - g.position.z) < 2); g.rotation.z = Math.sin(t * 1.3 + i) * 0.012; }); let n = 0; h.api.forEach((b) => { n = Math.max(n, gerakApi(b, t)); }); if (n > 0 && h.api.length > 3) { ubah(R.sek, 'intensity', R.sek.intensity + 0.3 * n); ubahWarna(R.sek, 'color', '#FFE2B8', 0.4 * n); } }
    }
  };
}
