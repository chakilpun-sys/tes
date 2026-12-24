/**
 * Studio v8 — mesin3d/film/panggung.js (modul browser)
 * Sutradara cerita keluarga "Pojok Bersuara". story.syuting = daftar potongan gambar; tiap potongan punya tempat, kamera, lakon, dan keadaan benda.
 * siapkan(story) sekali, gambar(t) per bingkai (kanvas 1080x1920). Semua murni fungsi waktu.
 */
import * as T from 'three';
import { kl, ha, cm, acak, V, kain, tekstur, alat } from './bahan.js';
import { Orang } from './orang.js';
import { Kucing } from './hewan.js';
import { GERAK, sembunyikan } from './gerak.js';
import { campur, EMOSI } from './muka.js';
import * as TEMPAT from './tempat.js';

const W = 1080, H = 1920; let ren, S, kv, cx, sk = 1, kecil, kx; const ruang = {}, cam = new T.PerspectiveCamera(30, W / H, 0.03, 40);
const suaraDi = (t) => { const f = S.amplopFps || 30, i = t * f, a = Math.floor(i), v = (k) => S.amplop[k] || 0; return kl((cm(v(a), v(a + 1), i - a) - 0.08) * 1.2); };

function ambilRuang(nama, malam) {
  const k = nama + (malam ? ':malam' : ''); if (ruang[k]) return ruang[k]; const sc = new T.Scene(), R = { sc, orang: {}, set: new T.Group() }; sc.add(R.set); const H0 = TEMPAT[nama]({ add: (o) => R.set.add(o) }, { malam }); R.h = H0; const c = H0.cahaya; sc.background = new T.Color(c.latar);
  sc.add((R.sek = new T.HemisphereLight(c.atas, c.bawah, c.kuatAtas))); const u = (R.utama = new T.DirectionalLight(c.utama, c.kuat)); u.position.set(...c.dari); u.castShadow = true; u.shadow.mapSize.set(2048, 2048); const q = u.shadow.camera, b = c.luas || 3.4; q.left = -b; q.right = b; q.top = b; q.bottom = -b; q.near = 0.5; q.far = 14; u.shadow.bias = -0.0006; u.shadow.normalBias = 0.025; u.shadow.radius = 4; sc.add(u, u.target); u.target.position.set(0, 0.5, 0); const tp = new T.DirectionalLight(c.tepi, c.kuatTepi ?? 0.55); tp.position.set(2.5, 2.2, -3.5); sc.add(tp);
  // tepung di depan kulkas
  if (H0.kulkas) { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320; R.tx = cv.getContext('2d'); R.tt = new T.CanvasTexture(cv); R.tt.colorSpace = T.SRGBColorSpace; R.tepung = new T.Mesh(new T.PlaneGeometry(1.55, 0.97), new T.MeshLambertMaterial({ map: R.tt, transparent: true, depthWrite: false })); R.tepung.rotation.x = -Math.PI / 2; R.tepung.position.set(1.2, 0.006, -0.42); R.tepung.receiveShadow = true; R.tepung.renderOrder = 2; R.set.add(R.tepung); R.nilaiTepung = ''; }
  // debu (tepung melayang)
  R.debu = []; const dt = tekstur(64, 64, (q2) => { const g = q2.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.5, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q2.fillStyle = g; q2.fillRect(0, 0, 64, 64); }); for (let i = 0; i < 26; i++) { const m = new T.Sprite(new T.SpriteMaterial({ map: dt, transparent: true, depthWrite: false, color: malam ? '#C9CDEB' : '#FFFFFF' })); m.visible = false; R.set.add(m); R.debu.push(m); }
  return (ruang[k] = R);
}
/** tebar 0..1 = sudah ditabur; sapu 0..1 = sudah disapu (kiri ke kanan) */
function lukisTepung(R, tebar, sapu) { const k = tebar.toFixed(2) + '|' + sapu.toFixed(2); if (R.nilaiTepung === k) return; R.nilaiTepung = k; const q = R.tx; q.clearRect(0, 0, 512, 320); R.tepung.visible = tebar > 0.01 && sapu < 0.995; if (!R.tepung.visible) return; for (let i = 0; i < 330; i++) { const a = acak(i) * 6.283, r = Math.sqrt(acak(i + 500)), x = 256 + Math.cos(a) * r * 226, y = 160 + Math.sin(a) * r * 134; if (acak(i + 900) > tebar * 1.05) continue; q.fillStyle = `rgba(252,250,244,${0.32 + acak(i + 77) * 0.4})`; q.beginPath(); q.arc(x, y, 9 + acak(i + 33) * 24 * (1.15 - r * 0.7), 0, 7); q.fill(); } if (sapu > 0) { q.globalCompositeOperation = 'destination-out'; const n = 9; for (let i = 0; i < n; i++) { const u = kl(sapu * n - i); if (u <= 0) continue; q.strokeStyle = 'rgba(0,0,0,.93)'; q.lineWidth = 82; q.lineCap = 'round'; const x = 26 + i * 57; q.beginPath(); q.moveTo(x, i % 2 ? 330 : -10); q.lineTo(x + 16, cm(i % 2 ? 330 : -10, i % 2 ? -10 : 330, u)); q.stroke(); } q.globalCompositeOperation = 'source-over'; } R.tt.needsUpdate = true; }

const kunciOrang = (L) => L.siapa + (L.rol ? ':rol' : '') + (L.kakiPutih ? ':putih' : '');
const TINGGI = { bapak: 1.36, ibu: 1.27, kakak: 1.24, karin: 0.91, adik: 0.76, kucing: 0.37 };
function titikNama(R, a, n, t) { if (Array.isArray(n)) return n; if (n === 'kamera') return cam.position.toArray(); if (n === 'kulkas') return [1.22, 1.66, -1.0]; if (n === 'kue') return [1.22, 0.76, -1.3]; const L = (a.lakon || []).find((x) => x.siapa === n); if (L) { const p = L._pos || [L.di[0], L.di[1]]; return [p[0], (L.y || 0) + TINGGI[n], p[1]]; } void R; void t; return [0, 1.2, 0]; }
const NILAI = (v, u, d) => (Array.isArray(v) ? cm(v[0], v[1], ha((u - (v[2] ?? 0)) / Math.max(0.01, (v[3] ?? d) - (v[2] ?? 0)))) : v ?? 0);

function lakonkan(R, a, t) {
  const u = t - a.mulai, d = a.selesai - a.mulai, amp = suaraDi(t); Object.values(R.orang).forEach((q) => { q.g.visible = false; });
  for (const L of a.lakon || []) {
    if (L.masuk != null && u < L.masuk) continue; const k = kunciOrang(L), dua = L.ubah != null && u >= L.ubah, emosi = dua ? L.emosi2 || L.emosi : L.emosi || 'netral', ue = dua ? (u - L.ubah) / 0.18 : 1, bk = L.bicara ? amp : 0;
    if (L.siapa === 'kucing') { let q = R.orang[k]; if (!q) { q = R.orang[k] = new Kucing(); R.sc.add(q.g); } q.g.visible = true; const ry = (L.hadap || 0) * Math.PI / 180, tg = L.lihat ? titikNama(R, a, L.lihat, t) : null; let kp = [0, 0, 0], lr = [0, 0]; if (tg) { const y = Math.atan2(tg[0] - L.di[0], tg[2] - L.di[1]) - ry, p = Math.atan2(tg[1] - (L.y || 0) - 0.37, Math.hypot(tg[0] - L.di[0], tg[2] - L.di[1])); kp = [-p * 0.6, kl(Math.atan2(Math.sin(y), Math.cos(y)), -0.9, 0.9) * 0.8, 0]; lr = [kl(Math.sin(y) * 0.4, -1, 1), p * 0.5]; } q.gambar(t, { x: L.di[0], y: L.y || 0, z: L.di[1], ry, emosi, emosiLama: L.emosi, u: ue, kepala: kp, lirik: lr, jilat: L.jilat && !dua, buka: bk }); continue; }
    let q = R.orang[k]; if (!q) { q = R.orang[k] = new Orang(L.siapa, { rol: L.rol, kakiPutih: L.kakiPutih }); R.sc.add(q.g); } q.g.visible = true; sembunyikan(q); const sq = q.d.skala || 1;
    const ry = (L.hadap || 0) * Math.PI / 180 + (L.putar ? (L.putar[0] * Math.PI / 180) * ha((u - L.putar[1]) / (L.putar[2] || 0.3)) : 0), pos0 = L.di || L.dari, inv = new T.Matrix4().makeRotationY(ry).multiply(new T.Matrix4().makeScale(sq, sq, sq)).setPosition(pos0[0], L.y || 0, pos0[1]).invert(), B = { keRuang: (p) => V(...(Array.isArray(p) ? p : titikNama(R, a, p, t))).applyMatrix4(inv).toArray() }; L._B = B;
    const g = GERAK[(dua && L.gerak2) || L.gerak || (L.jalan ? 'jalan' : 'diam')], ug = dua && L.gerak2 ? u - L.ubah : u, p = g(q, t, ug, L, B); p.x = p.x ?? pos0[0]; p.z = p.z ?? pos0[1]; p.y = (p.y || 0) + (L.y || 0); p.ry = ry; L._pos = [p.x, p.z]; p.emosi = emosi; p.emosiLama = L.emosi; p.u = ue; p.buka = bk;
    const kp = (p.kepala || [0, 0, 0]).slice(), bd = p.badan || [0, 0, 0]; let lr = L.lirik ? L.lirik.slice() : [Math.sin(t * 0.7 + q.fase) * 0.12, 0]; const sasaran = dua && L.lihat2 ? L.lihat2 : L.lihat;
    if (sasaran) { const tg = titikNama(R, a, sasaran, t), hy = p.y + (q.d.panggul + q.d.leher + q.d.kepala.h * 0.9) * sq, dx = tg[0] - p.x, dz = tg[2] - p.z, y0 = Math.atan2(dx, dz) - ry - bd[1], y = Math.atan2(Math.sin(y0), Math.cos(y0)), pt = Math.atan2(tg[1] - hy, Math.hypot(dx, dz)), ke = dua && L.lihat2 ? ha((u - L.ubah) / 0.22) : 1; const yk = kl(y, -1.25, 1.25); kp[1] += yk * 0.78 * ke; kp[0] += -pt * 0.72 * ke - bd[0] * 0.55; lr = [kl(yk * 0.55, -0.9, 0.9) * ke, kl(pt * 0.9, -0.8, 0.7) * ke]; }
    if (L.kepala) L.kepala.forEach((v, i) => { kp[i] += v; }); if (L.geleng) kp[1] += Math.sin(u * 11) * 0.22; if (L.angguk) kp[0] += Math.sin(u * 9) * 0.1; if (bk) { kp[0] += bk * -0.05; kp[2] += Math.sin(t * 5) * 0.02; } kp[1] += Math.sin(t * 0.9 + q.fase) * 0.018; kp[2] += Math.sin(t * 1.2 + q.fase * 2) * 0.014; p.kepala = kp; p.lirik = lr; if (L.kunyah) p.kunyah = 1; if (L.tidur) { p.tidur = 1; p.emosi = p.emosiLama = 'tidur'; } q.gambar(t, p);
  }
  // kulkas
  const Kk = R.h.kulkas; if (Kk) { const k = a.kulkas || {}, bu = NILAI(k.buka, u, d); Kk.kuat = R.h.malam ? 1.7 : 0.45; Kk.buka(bu); const kue = Array.isArray(k.kue) ? (u >= k.kue[2] ? k.kue[1] : k.kue[0]) : k.kue ?? 8; Kk.kue.ada(kue); if (k.hilang) { const [n0, n1, t0, sl] = k.hilang; let n = n0; for (let i = 0; i < n0 - n1; i++) { const w = (u - t0 - i * sl) / 0.22; if (w > 0) { const p = Kk.kue.p[n0 - 1 - i]; if (w < 1) { p.scale.setScalar(1 - ha(w)); p.position.y = 0.014 + ha(w) * 0.12; } else p.visible = false; n--; } } } Kk.dariDalam(cam.position.z < -1.7); Kk.kue.g.visible = !k.tanpaKue; Kk.botol.visible = !k.tanpaBotol; const dua = k.ubah != null && u >= k.ubah; const e = campur(k.muka || 'datar', dua ? k.muka2 : k.muka || 'datar', dua ? ha((u - k.ubah) / 0.2) : 1); const tg = k.lihat ? titikNama(R, a, k.lihat, t) : null; let lr = k.lirik ? k.lirik.slice() : [0, 0]; if (dua && k.lirik2) lr = lr.map((v, i) => cm(v, k.lirik2[i], ha((u - k.ubah) / 0.22))); if (tg) { const dx = tg[0] - 1.25, dz = Math.max(0.3, tg[2] + 1.0), dy = tg[1] - 1.68; lr = [kl(dx / Math.hypot(dx, dz), -1, 1), kl(dy / Math.hypot(dx, dz) * 0.8, -1, 0.8)]; } Kk.muka.gambar(e, t, { buka: k.bicara ? amp : 0, lirik: lr }); Kk.g.position.x = 1.22 + (k.getar ? Math.sin(t * 60) * 0.004 : 0); }
  if (R.h.depanG) R.h.depanG.visible = cam.position.z < 1.9; if (R.h.meja) R.h.meja.visible = !a.tanpaMeja; if (R.h.setJam && a.jam) R.h.setJam(a.jam[0], a.jam[1] + u / 60); if (R.h.tirai) R.h.tirai.forEach((q, i) => { q.rotation.x = Math.sin(t * 1.6 + i * 0.5) * 0.03; }); if (R.h.hidup) R.h.hidup(t, u, a);
  if (R.tepung) lukisTepung(R, NILAI(a.tepung, u, d), NILAI(a.sapu, u, d));
  // debu: {di:[x,y,z], ke:'jatuh'|'kepul', mulai, padat}
  const D = a.debu; R.debu.forEach((m, i) => { m.visible = false; if (!D) return; const pr = D.jenis === 'jatuh' ? 0.75 : 1.1, f = ((u - (D.mulai || 0)) / pr + acak(i)) % 1; if (u < (D.mulai || 0) + acak(i) * 0.4 || (D.sampai && u > D.sampai)) return; const o = D.ikut ? titikIkut(R, a, D) : D.di; m.visible = true; const a1 = acak(i + 9) * 6.28, r = acak(i + 21); if (D.jenis === 'jatuh') { m.position.set(o[0] + (acak(i + 3) - 0.5) * 0.16, o[1] * (1 - f * f), o[2] + (acak(i + 5) - 0.5) * 0.16); m.scale.setScalar(0.035 + r * 0.04); m.material.opacity = 0.85 * (1 - f * 0.4); } else { m.position.set(o[0] + Math.cos(a1) * f * (0.25 + r * 0.35), 0.04 + f * (0.12 + r * 0.3), o[2] + Math.sin(a1) * f * (0.2 + r * 0.25)); m.scale.setScalar((0.09 + r * 0.16) * (0.4 + f)); m.material.opacity = 0.42 * (1 - f); } });
}
function titikIkut(R, a, D) { const L = a.lakon.find((x) => x.siapa === D.ikut), q = R.orang[kunciOrang(L)]; if (!q) return [0, 0, 0]; const p = D.jenis === 'jatuh' ? q.tangan[0].h.getWorldPosition(new T.Vector3()) : (q.brg && q.brg.sapu ? V(0, -0.2, 0).applyMatrix4(q.brg.sapu.matrixWorld) : q.g.position); return [p.x, p.y, p.z]; }

function arahkan(a, t) {
  const u = t - a.mulai, d = a.selesai - a.mulai, k = a.kam, w = kl(u / d), e = k.rata ? w : cm(w, ha(w), 0.6), p = k.dari.map((v, i) => cm(v, (k.ke || k.dari)[i], e)), l = k.lihat.map((v, i) => cm(v, (k.lihat2 || k.lihat)[i], e)), g = (k.goyang ?? 1) * 0.0035, h = k.hentak != null && u >= k.hentak ? Math.exp(-(u - k.hentak) * 9) * Math.sin((u - k.hentak) * 46) * 0.018 : 0;
  cam.position.set(p[0] + Math.sin(t * 1.3) * g, p[1] + Math.sin(t * 1.7 + 1) * g + h, p[2]); cam.up.set(Math.sin((k.miring || 0) * Math.PI / 180), 1, 0); cam.lookAt(l[0] + Math.sin(t * 1.1 + 2) * g, l[1] + Math.cos(t * 0.9) * g + h, l[2]); cam.fov = cm(k.fov || 30, k.fov2 || k.fov || 30, e) * (k.sentak != null && u >= k.sentak ? 1 - 0.13 * ha((u - k.sentak) / 0.12) : 1); cam.updateProjectionMatrix();
}
/** salin hasil 3D ke kanvas. Penghalus tepi bawaan (MSAA) hampir menggandakan waktu render di server, jadi tepi dihaluskan dengan menumpuk gambar yang digeser setengah titik */
let halusBawaan = false; function salin() { cx.drawImage(ren.domElement, 0, 0, W, H); if (halusBawaan) return; cx.globalAlpha = 0.5; cx.drawImage(ren.domElement, 0.7, 0.35, W, H); cx.globalAlpha = 0.33; cx.drawImage(ren.domElement, 0.1, 0.8, W, H); cx.globalAlpha = 1; }
/** gambar satu bingkai 3D; blur > 0: latar kabur, tokoh tajam */
function jepret(R, a) {
  const w = W * sk, h = H * sk, b = a.kam.blur || 0; ren.setViewport(0, 0, w, h); ren.setScissorTest(false);
  if (!b) { ren.render(R.sc, cam); salin(); return; }
  const kw = Math.round(w / 3), kh = Math.round(h / 3), orang = Object.values(R.orang).filter((q) => q.g.visible), latar = R.sc.background, tajam = a.kam.tajam ? orang.filter((q, i) => a.kam.tajam.includes(Object.keys(R.orang).find((z) => R.orang[z] === q).split(':')[0]) && i >= 0) : orang;
  tajam.forEach((q) => { q.g.visible = false; }); ren.setViewport(0, 0, kw, kh); ren.render(R.sc, cam); kx.filter = `blur(${(b * kw / 360).toFixed(1)}px)`; kx.drawImage(ren.domElement, 0, h - kh, kw, kh, -8, -8, kecil.width + 16, kecil.height + 16); kx.filter = 'none'; cx.imageSmoothingQuality = 'high'; cx.drawImage(kecil, 0, 0, W, H);
  tajam.forEach((q) => { q.g.visible = true; }); const sisa = orang.filter((q) => !tajam.includes(q)); sisa.forEach((q) => { q.g.visible = false; }); R.set.visible = false; R.sc.background = null; ren.setViewport(0, 0, w, h); ren.render(R.sc, cam); cx.drawImage(ren.domElement, 0, 0, W, H); R.sc.background = latar; R.set.visible = true; sisa.forEach((q) => { q.g.visible = true; });
}
function poles(a, t) { // cahaya lembut + pinggir gelap
  const m = a.malam; kx.filter = 'blur(5px)'; kx.drawImage(kv, 0, 0, kecil.width, kecil.height); kx.filter = 'none'; cx.globalCompositeOperation = 'screen'; cx.globalAlpha = m ? 0.24 : 0.13; cx.drawImage(kecil, 0, 0, W, H); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; const g = cx.createRadialGradient(540, 860, 620, 540, 900, 1240); g.addColorStop(0, 'rgba(20,10,20,0)'); g.addColorStop(1, m ? 'rgba(8,6,24,.55)' : 'rgba(40,16,10,.3)'); cx.fillStyle = g; cx.fillRect(0, 0, W, H); void t;
}

// ------------------------------------------------------------------ tulisan
const potongan = [];
function susunSubtitle() { potongan.length = 0; S.kalimat.forEach((k) => { let q = []; const tutup = () => { if (q.length) potongan.push({ kata: q, siapa: k.siapa || '' }); q = []; }; (k.kata || []).forEach((w) => { const n = q.reduce((a, z) => a + z.w.length + 1, 0); if (q.length && (q.length >= 3 || n + w.w.length > 16)) tutup(); q.push(w); if (/[.,?!:;…]$/.test(w.w)) tutup(); }); tutup(); }); }
const CHIP = { ibu: ['IBU', '#3F8F4F'], bapak: ['BAPAK', '#D98A1E'], kakak: ['KAKAK', '#3F8E8F'], karin: ['KARIN', '#EE4C8B'], adik: ['ADIK', '#3E78C2'] };
function subtitle(t) {
  let i = -1; for (let k = 0; k < potongan.length; k++) if (potongan[k].kata[0].mulai - 0.05 <= t) i = k; if (i < 0) return; const P = potongan[i], p = P.kata, ak = p[p.length - 1].selesai, nx = potongan[i + 1] ? potongan[i + 1].kata[0].mulai : 1e9; if (t > ak + 0.32 && nx - t > 0.05) return;
  const kt = p.map((w) => w.w.replace(/[.,;:]$/, '').toUpperCase()); let z = 88; cx.textAlign = 'left'; cx.textBaseline = 'alphabetic'; do { cx.font = `${z}px "Archivo Black"`; z -= 3; } while (cx.measureText(kt.join(' ')).width > 900 && z > 44); const sp = cx.measureText(' ').width, lb = kt.map((w) => cx.measureText(w).width), tot = lb.reduce((a, b) => a + b, 0) + sp * (kt.length - 1), m = kl((t - p[0].mulai + 0.05) / 0.12), s = 0.88 + 0.12 * (1 - (1 - m) ** 3), c = CHIP[P.siapa]; cx.save(); cx.translate(540, 1392); cx.scale(s, s); let x = -tot / 2; cx.lineJoin = 'round';
  if (c) { cx.font = '34px "Archivo Black"'; const w = cx.measureText(c[0]).width + 40; cx.fillStyle = c[1]; cx.beginPath(); cx.roundRect(-w / 2, -146, w, 52, 26); cx.fill(); cx.fillStyle = '#FFFFFF'; cx.textAlign = 'center'; cx.fillText(c[0], 0, -108); cx.textAlign = 'left'; } cx.font = `${z + 3}px "Archivo Black"`;
  kt.forEach((w, j) => { const on = t >= p[j].mulai - 0.04 && (j === p.length - 1 || t < p[j + 1].mulai - 0.04); cx.strokeStyle = 'rgba(38,18,12,.92)'; cx.lineWidth = 20; cx.strokeText(w, x, 0); cx.fillStyle = on ? (c ? '#FFC2D2' : '#FFD45A') : '#FFFDF6'; cx.fillText(w, x, 0); x += lb[j] + sp; }); cx.restore();
}
/** judul: kertas tempel di pintu kulkas, ditahan magnet */
function kertas(t) { const h = S.hook; if (!h || !h.teks || t > h.sampai) return; const br = h.teks.toUpperCase().split('\n'); let z = 96; cx.textAlign = 'center'; cx.textBaseline = 'alphabetic'; do { cx.font = `${z}px "Archivo Black"`; z -= 2; } while (Math.max(...br.map((b) => cx.measureText(b).width)) > 780 && z > 50); z += 2; const w = Math.max(...br.map((b) => cx.measureText(b).width)) + 110, tg = br.length * z * 1.12 + 96, keluar = kl((t - h.sampai + 0.22) / 0.22); cx.save(); cx.translate(540, 186 - keluar * keluar * 620); cx.rotate(-0.028 + Math.sin(t * 2) * 0.004); cx.shadowColor = 'rgba(30,12,8,.45)'; cx.shadowBlur = 34; cx.shadowOffsetY = 16; cx.fillStyle = '#FFE27A'; cx.beginPath(); cx.moveTo(-w / 2, 0); cx.lineTo(w / 2, 0); cx.lineTo(w / 2, tg - 46); cx.lineTo(w / 2 - 46, tg); cx.lineTo(-w / 2, tg); cx.fill(); cx.shadowColor = 'transparent'; cx.fillStyle = '#E3BE4C'; cx.beginPath(); cx.moveTo(w / 2, tg - 46); cx.lineTo(w / 2 - 46, tg - 46); cx.lineTo(w / 2 - 46, tg); cx.fill(); cx.fillStyle = '#6B2216'; br.forEach((b, i) => cx.fillText(b, 0, 62 + z * (0.86 + i * 1.12))); const g = cx.createRadialGradient(-10, -10, 4, 0, 0, 40); g.addColorStop(0, '#FF8A75'); g.addColorStop(1, '#C5301F'); cx.fillStyle = g; cx.shadowColor = 'rgba(30,12,8,.5)'; cx.shadowBlur = 12; cx.shadowOffsetY = 6; cx.beginPath(); cx.arc(0, 12, 34, 0, 7); cx.fill(); cx.restore(); }
function merek(t) { cx.save(); cx.globalAlpha = 0.62 * kl((t - (S.hook ? S.hook.sampai : 0)) / 0.4); cx.font = '30px "Archivo Black"'; cx.textAlign = 'left'; cx.textBaseline = 'alphabetic'; cx.shadowColor = 'rgba(0,0,0,.5)'; cx.shadowBlur = 8; cx.fillStyle = '#FFFFFF'; cx.fillText('POJOK', 56, 128); const w = cx.measureText('POJOK ').width; cx.fillStyle = '#FFD45A'; cx.fillText('BERSUARA', 56 + w, 128); cx.restore(); }

export async function siapkan(story, o = {}) {
  S = story; for (const [n, f] of [['Poppins Bold', 'Poppins-Bold.ttf'], ['Archivo Black', 'ArchivoBlack-Regular.ttf']]) { const q = new FontFace(n, `url(/aset/font/${f})`); await q.load(); document.fonts.add(q); }
  sk = o.skala || 1; halusBawaan = !!o.halus; ren = new T.WebGLRenderer({ antialias: !!o.halus, alpha: true, preserveDrawingBuffer: true }); ren.setPixelRatio(1); ren.setSize(W * sk, H * sk, false); ren.setClearColor(0x000000, 0); ren.toneMapping = T.NeutralToneMapping; ren.toneMappingExposure = 1.0; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  kv = document.createElement('canvas'); kv.width = W; kv.height = H; cx = kv.getContext('2d'); kecil = document.createElement('canvas'); kecil.width = 270; kecil.height = 480; kx = kecil.getContext('2d'); susunSubtitle(); return S.syuting.length;
}
export function ganti(story) { S = story; susunSubtitle(); }
export function gambar(t, o = {}) {
  let i = S.syuting.findIndex((a) => t < a.selesai); if (i < 0) i = S.syuting.length - 1; const a = S.syuting[i], R = ambilRuang(a.tempat || 'dapur', !!a.malam); arahkan(a, t); lakonkan(R, a, t); jepret(R, a); poles(a, t); if (a.gelap) { const u = t - a.mulai, g = NILAI(a.gelap, u, a.selesai - a.mulai); cx.fillStyle = `rgba(10,6,14,${g})`; cx.fillRect(0, 0, W, H); }
  if (!o.tanpaTeks) { kertas(t); merek(t); subtitle(t); } return kv;
}
export const dalam = () => ({ ren, T, ruang });
export const NAMA = { gerak: Object.keys(GERAK), emosi: Object.keys(EMOSI) };
export { kain, alat };
