/**
 * Studio v8 — mesin3d/pentas.js (modul browser)
 * Sutradara panggung: membaca story.json, menyusun adegan 3D, menggerakkan tokoh dan kamera, lalu menulis subtitle.
 * window.siapkan(story) sekali, lalu window.gambar(t) per bingkai (hasil di kanvas #kv, 1080x1920). Semua gerak murni fungsi waktu: hasil selalu sama.
 *
 * story.adegan[i] = { mulai, selesai, jenis, latar, malam, pelaku:{benda, emosi, pose, emosi2, pose2}, tamu:[{benda, jumlah, emosi, muncul}], angka, label, kiri, kanan, jadi, benih, tukar }
 */
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { TTFLoader } from 'three/addons/loaders/TTFLoader.js';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import { alat, BENDA } from './benda.js';
import { Tokoh } from './tokoh.js';
import { LATAR } from './latar.js';

const W = 1080, H = 1920, kl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ha = (u) => { u = kl(u); return u * u * (3 - 2 * u); }, cm = (a, b, u) => a + (b - a) * u;
const pegas = (u) => { u = kl(u); return u >= 1 ? 1 : 1 - Math.pow(2, -9 * u) * Math.cos(u * 11); };
const acak = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
let ren, env, font, S, kv, cx, daftar = [];

/** huruf 3D sungguhan, rata tengah; baris dipisah \n */
function huruf3d(teks, tinggi, warna, lebarMaks = 3.1) {
  const g = new T.Group(), isi = new T.MeshPhysicalMaterial({ color: warna, roughness: 0.3, clearcoat: 0.8 }), sisi = new T.MeshPhysicalMaterial({ color: new T.Color(warna).multiplyScalar(0.5), roughness: 0.5 }); const baris = String(teks).toUpperCase().split('\n'); let mx = 0;
  baris.forEach((b, i) => { const q = new TextGeometry(b, { font, size: tinggi, depth: tinggi * 0.28, curveSegments: 6, bevelEnabled: true, bevelSize: tinggi * 0.03, bevelThickness: tinggi * 0.04, bevelSegments: 3 }); q.computeBoundingBox(); const w = q.boundingBox.max.x - q.boundingBox.min.x; mx = Math.max(mx, w); const x0 = -w / 2 - q.boundingBox.min.x; q.translate(x0, -i * tinggi * 1.35, 0); const m = new T.Mesh(q, [isi, sisi]); m.castShadow = true; g.add(m); const o = new TextGeometry(b, { font, size: tinggi, depth: tinggi * 0.1, curveSegments: 5, bevelEnabled: true, bevelSize: tinggi * 0.1, bevelThickness: 0.01, bevelSegments: 2 }); o.translate(x0, -i * tinggi * 1.35, -tinggi * 0.14); const gelap = new T.Mesh(o, new T.MeshBasicMaterial({ color: '#2A1D35' })); gelap.position.x = 0; g.add(gelap); });
  const s = Math.min(1, lebarMaks / mx); g.children.forEach((m) => m.scale.setScalar(s)); g.userData = { lebar: mx * s, tinggi: tinggi * s * (1 + (baris.length - 1) * 1.35) }; return g;
}
function tekstur(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }
const KONDISI = { kotor: ['#6B4E2E', 0.55], gosong: ['#1F1713', 0.75], pucat: ['#FFFFFF', 0.55], basi: ['#7E9A4A', 0.5], beku: ['#BFE9FF', 0.6], bersih: ['#FFFFFF', 0.0], merah: ['#FF2D2D', 0.5], kuning: ['#E8C020', 0.5], berpelindung: null, luntur: null };
function beriKondisi(tok, nama, u = 1) { if (nama === 'bersih' && tok.noda) return beriKondisi(tok, 'kotor', 1 - u); // awalnya kotor, lalu noda hilang
  const k = KONDISI[nama]; if (!k) return; tok.isi.traverse((o) => { if (o.isMesh && o.material.color) { if (!o.userData.asli) { o.material = o.material.clone(); o.userData.asli = o.material.color.clone(); } o.material.color.copy(o.userData.asli).lerp(new T.Color(k[0]), k[1] * (nama === 'kotor' ? 0.35 : 1) * u); } }); if (nama === 'kotor' && tok.noda) { tok.noda.scale.setScalar(1); tok.noda.children.forEach((q, i) => { q.visible = u > i / 16; }); } }

const malam0 = (a) => !!a.malam || a.latar === 'angkasa';
function siapkanNoda(tok) { tok.noda = new T.Group(); tok.badan.add(tok.noda); const kk = tok.tinggiKaki, mt = new T.MeshPhysicalMaterial({ color: '#5A3D20', roughness: 0.55, clearcoat: 0.3 }), m = tok.ms || { x: 0, y: 1, s: 1, z: 0.5 }; tok.g.updateMatrixWorld(true); for (let i = 0; i < 90 && tok.noda.children.length < 14; i++) { const x = (acak(i) - 0.5) * 2.1, y = 0.12 + acak(i + 60) * (tok.r.tinggi - 0.2); if (Math.abs(x - m.x) < 0.46 * m.s && y > m.y - 0.4 * m.s && y < m.y + 0.45 * m.s) continue; tok.ray.set(new T.Vector3(x, y + kk, 6), new T.Vector3(0, 0, -1)); const h = tok.ray.intersectObject(tok.isi, true)[0]; if (!h) continue; const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (n.z < 0.35) continue; const q = new T.Mesh(new T.SphereGeometry(0.07 + acak(i + 7) * 0.1, 18, 12), mt); q.position.set(x, y, h.point.z); q.lookAt(q.position.clone().add(n)); q.scale.set(1, 0.75 + acak(i + 2) * 0.5, 0.2); tok.noda.add(q); } }
function bangunAdegan(a, i) {
  const sc = new T.Scene(), gl = new T.Group(); sc.add(gl); const K = alat(gl, { ringan: 1 }), d = (LATAR[a.latar] || LATAR.polos)(K, { malam: !!a.malam, warna: a.benih || 0 });
  sc.background = tekstur(8, 256, (q, w, h) => { const g = q.createLinearGradient(0, 0, 0, h); g.addColorStop(0, d.langit[0]); g.addColorStop(1, d.langit[1]); q.fillStyle = g; q.fillRect(0, 0, w, h); }); sc.environment = null; const sek = new T.HemisphereLight(malam0(a) ? '#A9B4EE' : '#FFFFFF', new T.Color(d.lantai).lerp(new T.Color('#FFFFFF'), 0.35), malam0(a) ? 1.35 : 1.95); sc.add(sek);
  const malam = !!a.malam || a.latar === 'angkasa', key = new T.DirectionalLight(malam ? '#B9C6FF' : '#FFF1DA', malam ? 1.5 : 2.5); key.position.set(-3.2, 7, 5.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 7; key.shadow.blurSamples = 16; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; const c = key.shadow.camera; c.left = -5; c.right = 5; c.top = 7; c.bottom = -3; c.far = 22; sc.add(key);
  const tepi = new T.DirectionalLight(a.latar === 'tubuh' ? '#FFC2C8' : malam ? '#8FA6FF' : '#CFE4FF', malam ? 1.3 : 1.0); tepi.position.set(4, 4, -3); sc.add(tepi); if (d.lampu) { const l = new T.PointLight(d.lampu[3], d.lampu[4], 9, 1.6); l.position.set(d.lampu[0], d.lampu[1], d.lampu[2]); sc.add(l); }
  const lt = new T.Mesh(new T.PlaneGeometry(40, 40), new T.MeshLambertMaterial({ color: d.lantai })); lt.rotation.x = -Math.PI / 2; lt.receiveShadow = true; sc.add(lt);
  if (d.petak) { const t = tekstur(256, 256, (q) => { q.fillStyle = d.lantai; q.fillRect(0, 0, 256, 256); q.fillStyle = d.petak; q.fillRect(0, 0, 128, 128); q.fillRect(128, 128, 128, 128); }); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(20, 20); t.anisotropy = 8; lt.material.map = t; lt.material.color.set('#FFFFFF'); }
  if (d.karpet) { const k = new T.Mesh(new T.CylinderGeometry(2.1, 2.1, 0.04, 64), new T.MeshLambertMaterial({ color: d.karpet })); k.scale.z = 0.72; k.position.y = 0.0; k.receiveShadow = true; sc.add(k); const r = new T.Mesh(new T.TorusGeometry(1.8, 0.03, 8, 72), new T.MeshStandardMaterial({ color: '#FFFFFF', roughness: 1 })); r.rotation.x = Math.PI / 2; r.scale.y = 0.72; r.position.y = 0.02; sc.add(r); }
  if (d.garis) for (let k = -4; k < 5; k++) { const q = K.kotak(0.9, 0.02, 0.16, 0.005, '#FFFFFF', k * 1.7, 0.01, 0.9); q.castShadow = false; }
  if (d.kawah) for (let k = 0; k < 9; k++) { const q = K.cincin(0.3 + acak(k) * 0.35, 0.07, '#7D74A6', -3 + acak(k + 9) * 6, 0, -2.4 + acak(k + 20) * 3.6); q.rotation.x = Math.PI / 2; if (Math.hypot(q.position.x, q.position.z) < 1.2) q.visible = false; }
  const A = { a, i, sc, latar: d, gl, aktor: [], hiasan: [], key, lt, sek, mulai: a.mulai, selesai: a.selesai, dur: a.selesai - a.mulai }; (JENIS[a.jenis] || JENIS.bicara)(A, a); return A;
}
/** aktor: {tok, x, z, ry, sk, muncul(dtk sejak adegan), cara, st(t,u)->state tambahan, posisi(t)->{x,y,z,ry,sk}} */
function pasang(A, benda, o) { const ada = BENDA[benda] ? benda : 'orang'; const tok = new Tokoh(ada, { rinci: o.sk && o.sk < 0.45 ? 0.5 : 1, fase: o.fase ?? A.aktor.length * 1.3 + A.i, tanpaKaki: o.tanpaKaki }); if (o.kondisi === 'kotor' || (o.utama && A.a.jenis === 'berubah' && !(A.a.jadi || {}).benda && ['kotor', 'bersih'].includes((A.a.jadi || {}).kondisi))) siapkanNoda(tok); const w = new T.Group(); w.add(tok.g); A.sc.add(w); const q = { tok, w, x: 0, y: 0, z: 0, ry: 0, sk: 1, muncul: -9, cara: 'pop', emosi: 'netral', pose: 'diam', ...o }; q.sk *= Math.min(1, 2.55 / tok.tinggi) * (o.setara ? 1 : 1); if (o.kondisi) beriKondisi(tok, o.kondisi); kilaukan(tok.g, malam0(A.a) ? 0.28 : 0.42); A.aktor.push(q); return q; }
function utama(A, o = {}) { const p = A.a.pelaku; return pasang(A, p.benda, { utama: true, emosi: p.emosi || 'netral', pose: p.pose || 'jelaskan', emosi2: p.emosi2, pose2: p.pose2, kondisi: p.kondisi, fase: 0.6, ...o }); }
const kamera = (A, ...s) => { A.syuting = s; };
const tampil = (A, i = 0, b = 0.5) => { const t = (A.a.tamu || [])[i]; return t && t.muncul != null ? t.muncul - A.mulai : b; };
/** pantulan lingkungan hanya untuk permukaan mengilap milik tokoh: bagian termahal saat render */
function kilaukan(g, k) { g.traverse((o) => { if (o.isMesh && o.material.isMeshPhysicalMaterial && (o.material.clearcoat >= 0.55 || o.material.metalness > 0.3)) { o.material.envMap = env; o.material.envMapIntensity = k; } }); }
/** benda hias (tanpa muka) */
function hias(A, benda, o) { const g = new T.Group(), K = alat(g, { rinci: 0.5 }); const r = BENDA[benda].buat(K); kilaukan(g, 0.42); g.scale.setScalar((o.sk || 0.4) * Math.min(1, 2.3 / r.tinggi)); A.sc.add(g); const q = { g, ...o }; A.hiasan.push(q); return q; }
function papan(A, teks, warna, o) { const h = huruf3d(teks, o.tinggi || 0.62, warna, o.lebar || 3.0); A.sc.add(h); A.hiasan.push({ g: h, teks: true, ...o }); return h; }
const WT = ['#FFD23F', '#FF5D73', '#FFFFFF', '#5BE0B3'];

/** adegan bergerak: latar hanya selebar panggung, jadi kecepatan dan titik mulai disesuaikan dengan lama adegan supaya tidak lari keluar latar */
const LINTAS = 3.6, laju = (A, v) => { const q = Math.min(v, LINTAS / Math.max(0.5, A.dur)); return [q, -q * A.dur / 2]; };

const JENIS = {
  bicara(A, a) {
    const t = (a.tamu || []).slice(0, 2), s = a.tukar ? -1 : 1; A.rapat = t.length > 0; A.cermin = t.length && s < 0; utama(A, { x: t.length ? -0.62 * s : 0, z: 0.1, ry: t.length ? 0.22 * s : (a.benih % 3 - 1) * 0.16, sk: t.length ? 0.86 : 1 });
    t.forEach((q, i) => pasang(A, q.benda, { x: (0.92 - i * 0.1) * s, z: -0.7 - i * 1.0, y: 0, ry: -0.42 * s, sk: 0.72, muncul: tampil(A, i), emosi: q.emosi || 'bingung', pose: q.pose || 'diam', kondisi: q.kondisi, lihat: -0.7 * s }));
    if (a.label) papan(A, a.label, WT[a.benih % 4], { x: 0, y: 3.3, z: -0.6, muncul: a.labelMuncul ?? 0.6, lebar: 2.9, tinggi: 0.44 });
    kamera(A, { dari: [0.5 * s, 1.9, 10.6], ke: [-0.1 * s, 1.75, 9.6], lihat: [0, 1.42, 0] }, { dari: [-1.5 * s, 1.5, 8.6], ke: [-1.1 * s, 1.5, 8.1], lihat: [t.length ? 0 : 0, 1.5, 0] });
  },
  dekat(A, a) { const u = utama(A, { ry: 0 }), y = (u.tok.tinggiKaki + u.tok.ms.y) * u.sk, j = 5.2 + u.tok.ms.s * u.sk * 2.1; kamera(A, { pas: 1, dari: [0.4, y + 0.12, j + 0.9], ke: [0.12, y + 0.04, j - 0.1], lihat: [u.tok.ms.x, y - 0.3, 0] }, { pas: 1, dari: [-1.0, y - 0.3, j + 0.5], ke: [-0.7, y - 0.25, j + 0.1], lihat: [0, y - 0.28, 0] }); if (a.label) papan(A, a.label, WT[a.benih % 4], { x: 0, y: y - 1.12, z: 1.15, muncul: a.labelMuncul ?? 0.5, lebar: 1.9, tinggi: 0.32 }); },
  keroyok(A, a) {
    utama(A, { sk: 0.95, z: -0.1 }); const q = (a.tamu || [{ benda: 'kuman' }])[0], n = kl(q.jumlah || 9, 4, 14);
    const U = A.aktor[0], atas = Math.min(3, Math.floor(n / 4)); for (let i = 0; i < atas; i++) { const yp = U.tok.permukaanAtas((i - (atas - 1) / 2) * 0.5); pasang(A, q.benda, { x: (i - (atas - 1) / 2) * 0.5 * U.sk, y: yp * U.sk, z: -0.1, sk: 0.25, muncul: tampil(A, 0, 0.35) + 0.5 + i * 0.22, cara: 'jatuh', emosi: 'jahil', pose: ['sorak', 'lambai', 'pinggang'][i], loncat: 0.12, fase: i * 1.1 + 0.4 }); }
    for (let i = 0; i < n - atas; i++) { const s = i % 2 ? 1 : -1, r = Math.floor(i / 2), x = s * (0.72 + (r % 3) * 0.42 + acak(i) * 0.12), z = 0.95 - (r % 4) * 0.62 + acak(i + 5) * 0.2, sk = 0.27 + acak(i + 9) * 0.1, m = tampil(A, 0, 0.35) + i * 0.09; pasang(A, q.benda, { x, z, sk, ry: -s * 0.45, muncul: m, cara: 'lari', dariX: s * 3.2, emosi: q.emosi || (i % 3 ? 'jahil' : 'senang'), pose: ['sorak', 'pinggang', 'tunjuk', 'jelaskan'][i % 4], loncat: 0.16 + acak(i + 3) * 0.2, fase: i * 0.7, lihat: -s * 0.8 }); }
    kamera(A, { dari: [0, 2.6, 10.9], ke: [0.3, 2.1, 9.6], lihat: [0, 1.25, 0] }, { dari: [1.6, 1.0, 7.6], ke: [1.0, 1.0, 7.2], lihat: [0, 1.0, 0] });
  },
  banding(A, a) {
    const l = a.kiri || { benda: a.pelaku.benda }, r = a.kanan || (a.tamu || [])[0] || { benda: 'orang' }, m = a.menang === 'kiri' ? 0 : a.menang === 'kanan' ? 1 : -1;
    A.rapat = 1; [l, r].forEach((q, i) => { const s = i ? 1 : -1, h0 = 0.35, h1 = m < 0 ? 0.75 : m === i ? 1.5 : 0.35; const K = alat(A.sc), b = K.kotak(1.42, 1, 1.3, 0.09, K.bahan(i ? '#FF6B6B' : '#3D8BFD', { kasar: 0.4, kilap: 0.6 }), s * 0.8, 0, -0.2); const saat = (a.kananMuncul != null ? a.kananMuncul - A.mulai : A.dur * 0.35); const tg = (t) => cm(h0, h1, pegas((t - saat) / 0.8)); A.hiasan.push({ g: b, bebas: (t) => { const h = tg(t); b.scale.y = h; b.position.y = h / 2; } });
      pasang(A, q.benda, { x: s * 0.8, z: -0.2, sk: 0.6, ry: -s * 0.18, muncul: i && q.benda !== a.pelaku.benda ? Math.max(0.15, saat - 0.35) : -9, ubahDi: saat, pose2: m === i ? 'sorak' : undefined, emosi2: m === i ? 'bangga' : m < 0 ? undefined : 'kaget', emosi: q.emosi || (q.benda === a.pelaku.benda ? a.pelaku.emosi || 'jahil' : 'netral'), pose: q.benda === a.pelaku.benda ? 'jelaskan' : 'pinggang', kondisi: q.kondisi, utama: q.benda === a.pelaku.benda, naik: tg }); if (q.label) papan(A, q.label, i ? '#FFB3B3' : '#BFE0FF', { x: s * 0.76, y: 0.28, z: 0.62, muncul: i ? saat : 0.2, lebar: 1.18, tinggi: 0.28 }); });
    kamera(A, { dari: [0, 2.3, 11.6], ke: [0, 2.1, 10.6], lihat: [0, 1.5, 0] });
  },
  angka(A, a) { utama(A, { sk: 0.88, x: 0.05, z: 0.7, pose: a.pelaku.pose || 'sorak' }); papan(A, a.angka || a.label || '?', WT[a.benih % 4], { x: 0, y: 3.15, z: -0.5, muncul: a.labelMuncul ?? 0.35, lebar: 3.15, tinggi: 0.95, getar: 1 }); kamera(A, { dari: [0.4, 1.4, 11.6], ke: [0, 1.6, 10.3], lihat: [0, 1.95, 0] }, { dari: [-1.2, 1.1, 10.4], ke: [-0.8, 1.2, 9.9], lihat: [0, 1.95, 0] }); (a.tamu || []).slice(0, 1).forEach((q) => { for (let i = 0; i < 4; i++) hias(A, q.benda, { x: (i % 2 ? 1 : -1) * (1.15 + acak(i) * 0.2), y: 2.2 + Math.floor(i / 2) * 1.35, z: -1.1, sk: 0.26, melayang: 1, muncul: 0.5 + i * 0.1 }); }); },
  berdua(A, a) {
    const q = (a.tamu || [{ benda: 'orang' }])[0], s = a.tukar ? -1 : 1; A.rapat = 1; A.cermin = s < 0; utama(A, { x: -0.78 * s, z: 0.25, ry: 0.55 * s, sk: 0.84, lihat: 0.5 * s }); pasang(A, q.benda, { x: 0.82 * s, z: -0.15, ry: -0.55 * s, sk: 0.92, muncul: tampil(A, 0, -9), cara: 'jalan', dariX: 3.4 * s, emosi: q.emosi || 'kaget', pose: q.pose || 'diam', kondisi: q.kondisi, lihat: -0.8 * s, balas: 1 });
    if (a.label) papan(A, a.label, WT[a.benih % 4], { x: 0, y: 3.45, z: -0.7, muncul: a.labelMuncul ?? 0.6, lebar: 2.9, tinggi: 0.42 }); kamera(A, { dari: [0, 1.8, 10.8], ke: [0, 1.7, 9.9], lihat: [0, 1.4, 0] }, { dari: [1.9 * s, 1.75, 9.3], ke: [1.5 * s, 1.7, 8.8], lihat: [-0.2 * s, 1.4, 0] });
  },
  jalan(A, a) { const s = a.tukar ? -1 : 1, [v, g0] = laju(A, 1.15); utama(A, { pose: a.pelaku.pose || 'diam', ry: 0.75 * s, sk: 0.92, jalan: 1, lihat: 0.4 * s, bebas: (t) => ({ x: ((a.tamu || []).length ? 0.1 : -1.0) * s + (g0 + t * v) * s, z: 0.3 }) }); (a.tamu || []).slice(0, 1).forEach((q) => { const n = kl(q.jumlah || 1, 1, 4); for (let i = 0; i < n; i++) pasang(A, q.benda, { ry: 0.8 * s, sk: n > 1 ? 0.36 : 0.62, jalan: 1, emosi: q.emosi || 'jahil', pose: 'sorak', bebas: (t) => ({ x: (-1.15 - i * 0.42 + g0 + t * v) * s, z: 0.25 - (i % 2) * 0.55 }) }); }); A.ikut = (t) => ((a.tamu || []).length ? -0.62 + t * v : -0.55 + t * v * 0.92) * s + g0 * s; kamera(A, { dari: [0.2, 1.5, 10.2], ke: [0, 1.6, 9.7], lihat: [0, 1.35, 0] }); },
  kejar(A, a) { if (a.pengejar === 'aku' && (a.tamu || []).length) return dikejar(A, a); const s = a.tukar ? -1 : 1, [v, g0] = laju(A, 2.1), q = (a.tamu || [{ benda: 'kuman', jumlah: 4 }])[0], n = kl(q.jumlah || 3, 1, 6); utama(A, { ry: 0.85 * s, sk: 0.85, jalan: 1.35, pose: 'sorak', emosi: a.pelaku.emosi || 'takut', lihat: -0.8 * s, bebas: (t) => ({ x: (0.45 + g0 + t * v) * s, z: 0.3 }) }); for (let i = 0; i < n; i++) pasang(A, q.benda, { ry: 0.85 * s, sk: n === 1 ? 0.85 : 0.42, jalan: 1.35, pose: 'tolak', emosi: q.emosi || 'marah', bebas: (t) => ({ x: ((n === 1 ? -1.25 : -1.0) - Math.floor(i / 2) * 0.5 + g0 + t * v) * s, z: 0.55 - (i % 2) * 0.7 }) }); A.ikut = (t) => (-0.35 + g0 + t * v) * s; kamera(A, { dari: [0.6 * s, 1.3, 10.3], ke: [0, 1.5, 9.6], lihat: [0, 1.25, 0] }); },
  jajaran(A, a) {
    const t = (a.tamu || []).slice(0, 4), n = Math.max(1, t.length); utama(A, { x: 0, z: 1.0, sk: 0.66, pose: a.pelaku.pose || 'jelaskan' }); const K = alat(A.sc); K.kotak(3.5, 0.95, 0.9, 0.08, K.bahan('#FFFFFF', { kasar: 0.5 }), 0, 0.98, -1.35); K.kotak(3.6, 0.1, 1.0, 0.04, K.bahan('#FFC93C'), 0, 1.5, -1.35);
    t.forEach((q, i) => pasang(A, q.benda, { x: n === 1 ? 0 : -1.25 + (2.5 / (n - 1)) * i, y: 1.55, z: -1.35, sk: n > 3 ? 0.46 : 0.56, muncul: tampil(A, i, 0.3 + i * 0.5), cara: 'jatuh', emosi: q.emosi || 'senang', pose: ['lambai', 'pinggang', 'sorak', 'diam'][i % 4], kondisi: q.kondisi })); if (a.label) papan(A, a.label, WT[a.benih % 4], { x: 0, y: 3.6, z: -1.2, muncul: a.labelMuncul ?? 0.3, lebar: 3.0, tinggi: 0.42 }); kamera(A, { dari: [0.5, 2.5, 11.2], ke: [0, 2.3, 10.4], lihat: [0, 1.72, 0] });
  },
  berubah(A, a) {
    const j = a.jadi || {}, saat = j.muncul != null ? j.muncul - A.mulai : A.dur * 0.5, u = utama(A, { pose: 'diam' }); if (j.benda && j.benda !== a.pelaku.benda) { u.hilang = saat; pasang(A, j.benda, { muncul: saat, emosi: j.emosi || 'kaget', pose: j.pose || 'sorak', kondisi: j.kondisi, utama: true, fase: 0.6 }); } else { u.emosi2 = j.emosi || a.pelaku.emosi2 || 'kaget'; u.pose2 = j.pose || 'lemas'; u.ubahDi = saat; u.kondisi2 = j.kondisi || 'kotor'; }
    if (!j.benda && ['berpelindung', 'luntur'].includes(j.kondisi)) { A.perisai = { q: u, saat, luntur: j.kondisi === 'luntur' }; u.emosi2 = j.emosi || a.pelaku.emosi2 || (A.perisai.luntur ? 'takut' : 'bangga'); u.pose2 = j.pose || (A.perisai.luntur ? 'takut' : 'pinggang'); } else A.asap = saat;
    if (a.label) papan(A, a.label, WT[a.benih % 4], { x: 0, y: 3.35, z: -0.7, muncul: saat + 0.15, lebar: 2.9, tinggi: 0.44 }); kamera(A, { dari: [0.3, 1.8, 11.0], ke: [0, 1.7, 9.9], lihat: [0, 1.75, 0] });
  },
  waktu(A, a) { utama(A, { sk: 0.85, x: 0, z: 0.6 }); const g = new T.Group(), K = alat(g); K.tabung(1.08, 1.08, 0.2, K.bahan('#FF5D73', { kasar: 0.3, kilap: 0.8 }), 0, 0, 0, 0.06).rotation.x = Math.PI / 2; K.tabung(0.93, 0.93, 0.04, '#FFFDF6', 0, 0, 0.19, 0.01).rotation.x = Math.PI / 2; for (let i = 0; i < 12; i++) { const q = K.kotak(0.06, i % 3 ? 0.1 : 0.2, 0.03, 0.01, '#2B2F3A', Math.sin(i * 0.5236) * 0.79, Math.cos(i * 0.5236) * 0.79, 0.24); q.rotation.z = -i * 0.5236; } const j = new T.Group(), m = new T.Group(); g.add(j, m); j.add(K.kotak(0.1, 0.52, 0.04, 0.03, '#2B2F3A', 0, 0.23, 0.27)); m.add(K.kotak(0.07, 0.76, 0.04, 0.03, '#E4572E', 0, 0.34, 0.3)); A.sc.add(g); A.hiasan.push({ g, bebas: (t) => { const u = ha(t / A.dur) * 6.283; m.rotation.z = -u * 6; j.rotation.z = -u * 0.5 - 0.6; g.position.set(0, a.label || a.angka ? 3.0 : 3.35, -1.4); g.scale.setScalar(0.92 * pegas((t + (A.i ? 0 : 9)) / 0.5)); } }); A.siang = 1; if (a.label || a.angka) papan(A, a.angka || a.label, '#FFD23F', { x: 0, y: 4.35, z: -1.0, muncul: a.labelMuncul ?? 0.4, lebar: 3.1, tinggi: 0.5 }); kamera(A, { dari: [0.5, 1.6, 11.5], ke: [0, 1.7, 10.8], lihat: [0, 1.95, 0] }); },
  hujan_benda(A, a) { utama(A, { sk: 0.92 }); const q = (a.tamu || [{ benda: 'uang' }])[0]; for (let i = 0; i < 17; i++) { const s = i % 2 ? 1 : -1; hias(A, q.benda, { x: s * (0.55 + acak(i) * 1.35), z: -1.3 + acak(i + 4) * 2.1, sk: 0.2 + acak(i + 8) * 0.12, jatuh: tampil(A, 0, 0.15) + i * 0.13, putar: acak(i + 2) * 6, muncul: -9 }); } if (a.label) papan(A, a.label, WT[a.benih % 4], { x: 0, y: 3.35, z: -0.7, muncul: a.labelMuncul ?? 0.6, lebar: 2.9, tinggi: 0.44 }); kamera(A, { dari: [0, 1.4, 10.6], ke: [0.2, 1.7, 9.7], lihat: [0, 1.45, 0] }); },
  raksasa(A, a) { utama(A, { sk: 1.75, z: -1.7, y: 0, pose: a.pelaku.pose || 'pinggang' }); const q = (a.tamu || [{ benda: 'orang' }])[0], n = kl(q.jumlah || 3, 1, 5); for (let i = 0; i < n; i++) pasang(A, q.benda, { x: n === 1 ? 0.75 : -1.05 + (2.1 / (n - 1)) * i, z: 1.6 + (i % 2) * 0.3, sk: 0.4, ry: Math.PI + (i - n / 2) * 0.2 + (i % 2 ? 0.9 : -0.9), emosi: q.emosi || 'takut', pose: 'takut', muncul: -9, fase: i }); if (a.label) papan(A, a.label, WT[a.benih % 4], { x: 0, y: 0.6, z: 2.3, muncul: a.labelMuncul ?? 0.6, lebar: 2.4, tinggi: 0.36 }); kamera(A, { dari: [0.8, 0.8, 11.0], ke: [0.2, 1.0, 10.4], lihat: [0, 2.05, 0] }); }
};
/** kebalikan kejar: tokoh utama yang mengejar tamunya */
function dikejar(A, a) { const s = a.tukar ? -1 : 1, [v, g0] = laju(A, 2.0), q = a.tamu[0], n = kl(q.jumlah || 1, 1, 4); utama(A, { ry: 0.8 * s, sk: 0.86, jalan: 1.3, pose: 'pegang', emosi: a.pelaku.emosi || 'jahil', lihat: 0.6 * s, bebas: (t) => ({ x: (-0.95 + g0 + t * v) * s, z: 0.35 }) }); for (let i = 0; i < n; i++) pasang(A, q.benda, { ry: 0.8 * s, sk: n === 1 ? 0.8 : 0.45, jalan: 1.4, pose: 'sorak', emosi: q.emosi || 'takut', lihat: -0.7 * s, bebas: (t) => ({ x: (0.95 + Math.floor(i / 2) * 0.6 + g0 + t * v) * s, z: 0.1 - (i % 2) * 0.6 }) }); A.ikut = (t) => (g0 + t * v) * s; kamera(A, { dari: [0.4 * s, 1.4, 10.6], ke: [0, 1.5, 9.9], lihat: [0, 1.3, 0] }); }
export const NAMA_JENIS = Object.keys(JENIS), NAMA_KONDISI = Object.keys(KONDISI);
/** untuk pengukuran: akses mesin gambar dan adegan aktif */
export const dalam = () => ({ ren, T, A: daftar.find(Boolean) });
/** ganti cerita tanpa memuat ulang mesin (dipakai penguji) */
export function ganti(story) { daftar.forEach((a) => a && buang(a)); S = story; daftar = S.adegan.map(() => null); susunSubtitle(); }
function buang(a) { a.sc.traverse((q) => { if (q.geometry) q.geometry.dispose(); if (q.material) [].concat(q.material).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); if (q.shadow && q.shadow.map) q.shadow.dispose(); }); a.sc.background.dispose(); }

/** perisai bening di sekeliling tokoh: muncul mengembang (berpelindung), atau pecah menjadi keping yang jatuh (luntur) */
function gambarPerisai(A, u) {
  const P = A.perisai, w = P.q.w, k = (u - P.saat) / 0.6;
  if (!P.g) {
    const t = P.q.tok; P.g = new T.Group(); A.sc.add(P.g); P.r = Math.max(t.r.tinggi * 0.62, 1.12); P.y = t.tinggiKaki + t.r.tinggi * 0.5;
    const bh = (o) => new T.MeshPhysicalMaterial({ color: '#BFF3FF', roughness: 0.05, clearcoat: 1, transparent: true, opacity: o, depthWrite: false, emissive: '#4FD8FF', emissiveIntensity: 0.18, envMap: env, envMapIntensity: 0.7 });
    P.bola = new T.Mesh(new T.SphereGeometry(P.r, 48, 32), bh(0.24)); P.cincin = new T.Mesh(new T.TorusGeometry(P.r * 0.995, 0.035, 12, 80), bh(0.8)); P.g.add(P.bola, P.cincin);
    P.keping = []; if (P.luntur) for (let i = 0; i < 26; i++) { const a = acak(i) * 6.283, b = Math.acos(acak(i + 40) * 1.7 - 0.85), q = new T.Mesh(new T.CircleGeometry(0.13 + acak(i + 9) * 0.13, 5), bh(0.6)); q.material.side = T.DoubleSide; q.userData = { x: Math.sin(b) * Math.cos(a), y: Math.cos(b), z: Math.sin(b) * Math.sin(a) }; P.g.add(q); P.keping.push(q); }
  }
  P.g.visible = w.visible; P.g.position.set(w.position.x, w.position.y + P.y * w.scale.x, w.position.z); const nafas = 1 + Math.sin(u * 3) * 0.012, s0 = w.scale.x;
  const ada = P.luntur ? k < 0 : k > 0, m = P.luntur ? 1 : pegas(kl(k)); P.bola.visible = P.cincin.visible = ada; P.g.scale.setScalar(s0 * nafas); P.bola.scale.setScalar(Math.max(0.01, m)); P.cincin.scale.setScalar(Math.max(0.01, m)); if (P.luntur && k > -0.5 && k < 0) P.g.position.x += Math.sin(u * 70) * 0.025;
  P.keping.forEach((q, i) => { const e = Math.max(0, k * 0.6), d = q.userData; q.visible = k >= 0 && e < 1.5; if (!q.visible) return; q.position.set(d.x * (P.r + e * 0.9), Math.max(-P.y + 0.04, d.y * P.r + e * 0.6 - e * e * 3.4), d.z * (P.r + e * 0.9)); q.rotation.set(i + e * 5, i * 2 + e * 4, i); q.material.opacity = 0.6 * kl((1.5 - e) / 0.5); });
}

function gerakkan(A, t) {
  const u = t - A.mulai, amp = suaraDi(t), pertama = A.i === 0;
  if (A.latar.gerak) A.latar.gerak(t);
  if (A.siang) { const f = (Math.cos(u / A.dur * Math.PI * 4) + 1) / 2; A.key.intensity = cm(1.2, 2.5, f); A.key.color.set('#8EA0FF').lerp(new T.Color('#FFF1DA'), f); A.sek.intensity = cm(1.25, 1.95, f); A.sek.color.set('#8E9BE0').lerp(new T.Color('#FFFFFF'), f); }
  for (const q of A.aktor) {
    let x = q.x, y = q.y, z = q.z, sk = q.sk, vis = true, ry = q.ry, lompat = 0, jalan = q.jalan || 0; const m = u - q.muncul;
    if (q.bebas) { const p = q.bebas(u); x = p.x; z = p.z; } if (q.naik) y = q.naik(u);
    if (q.muncul > -5 && !(pertama && q.muncul < 0.05)) { if (m < 0) vis = false; else if (q.cara === 'pop') sk *= Math.max(0.01, pegas(m / 0.55)); else if (q.cara === 'jatuh') { const k = kl(m / 0.32); y += (1 - k * k) * 3.2; if (k >= 1) lompat = Math.abs(Math.sin((m - 0.32) * 12)) * 0.25 * Math.exp(-(m - 0.32) * 6); } else { const k = ha(m / (q.cara === 'jalan' ? 0.75 : 0.6)); x = cm(q.dariX, q.x, k); jalan = k < 1 ? 1.2 : 0; if (k < 1) ry = q.dariX > 0 ? -1.1 : 1.1; } }
    if (q.hilang != null) { if (u > q.hilang) vis = false; else if (u > q.hilang - 0.25) sk *= 1 + Math.sin(u * 60) * 0.03; } if (q.loncat && m > 0.6) lompat += Math.max(0, Math.sin((t + q.tok.fase) * 5.5)) * q.loncat;
    q.w.visible = vis; if (!vis) continue; q.w.position.set(x, y, z); q.w.scale.setScalar(sk); q.w.rotation.y = ry;
    const ub = q.ubahDi ?? (q.emosi2 || q.pose2 ? A.dur * 0.52 : 1e9), dua = u >= ub, bicara = q.utama ? amp : q.balas ? 0 : 0; if (q.kondisi2) beriKondisi(q.tok, q.kondisi2, kl((u - ub) / 0.2));
    const st = { emosi: dua ? q.emosi2 || q.emosi : q.emosi, pose: dua ? q.pose2 || q.pose : q.pose, emosiLama: dua ? q.emosi : 'netral', poseLama: dua ? q.pose : 'diam', u: dua ? (u - ub) / 0.42 : pertama ? 1 : (Math.max(u, m > 5 ? u : m) + 0.08) / 0.42, buka: bicara, jalan, lompat, lirik: [q.lihat != null ? q.lihat + Math.sin(t * 0.9) * 0.1 : Math.sin(t * 0.8 + q.tok.fase) * 0.22 * (q.utama ? 0.5 : 1), q.lihat != null ? 0 : 0.04], angguk: q.utama ? Math.sin(t * 5.2) * 0.02 + amp * 0.045 : Math.sin(t * 2 + q.tok.fase) * 0.02, rapat: A.rapat ? 0.55 : 1, cermin: q.utama && A.cermin, putarBadan: q.utama ? Math.sin(t * 1.1) * 0.09 : 0, miring: q.utama ? Math.sin(t * 2.3) * 0.025 : 0 };
    if (dua && u - ub < 0.3) st.lompat = Math.sin((u - ub) / 0.3 * Math.PI) * 0.16; if (!pertama && q.utama && u < 0.26 && !q.jalan) st.pencet = -Math.sin(u / 0.26 * Math.PI) * 0.09; q.tok.gambar(t, st);
  }
  for (const h of A.hiasan) { const m = u - (h.muncul ?? -9); if (h.bebas) { h.bebas(u); continue; } if (h.jatuh != null) { const k = u - h.jatuh, y0 = 6; if (k < 0) { h.g.visible = false; continue; } h.g.visible = true; const y = y0 - 7 * k * k; const td = Math.sqrt(y0 / 7); h.g.position.set(h.x, y > 0 ? y : Math.abs(Math.sin((k - td) * 11)) * 0.4 * Math.exp(-(k - td) * 4.5), h.z); h.g.rotation.set(k < td ? k * 5 : 0, h.putar, k < td ? k * 4 : (h.x > 0 ? -1 : 1) * 0.25); continue; }
    if (m < 0 && !pertama) { h.g.visible = false; continue; } h.g.visible = true; const s = pertama ? 1 : Math.max(0.01, pegas(m / 0.6)); if (h.teks) { h.g.scale.setScalar(s); h.g.position.set(h.x, h.y + (h.g.userData.tinggi || 0) * 0 + Math.sin(t * 2) * 0.03, h.z); h.g.rotation.set(-0.05, Math.sin(t * 1.3) * 0.09, h.getar && m < 0.5 ? Math.sin(m * 50) * 0.05 * (1 - m * 2) : 0); } else { h.g.position.set(h.x, h.y + Math.sin(t * 1.7 + h.x * 3) * 0.12, h.z); h.g.rotation.set(0.1, t * 0.7 + h.x, 0.12); } }
  if (A.perisai) gambarPerisai(A, u);
  if (A.asap != null) { if (!A.kab) { A.kab = []; const mt = new T.MeshStandardMaterial({ color: '#FFFFFF', roughness: 1, transparent: true }); for (let i = 0; i < 16; i++) { const q = new T.Mesh(new T.SphereGeometry(0.42, 20, 14), mt); A.sc.add(q); A.kab.push(q); } } const k = (u - A.asap + 0.12) / 0.75; A.kab.forEach((q, i) => { q.visible = k > 0 && k < 1; if (!q.visible) return; const a = i * 2.4, r = 0.5 + k * 1.2 * (0.6 + acak(i) * 0.5); q.position.set(Math.cos(a) * r, 1.3 + Math.sin(a) * r * 0.95, 0.75); q.scale.setScalar((0.6 + acak(i + 3) * 0.7) * Math.sin(Math.min(1, k * 1.15) * Math.PI) + 0.01); q.material.opacity = 0.95 * (1 - k * k); }); }
}
/** kamera: dua sudut bila adegan panjang (potongan di tengah kalimat), dorongan halus, sentakan kecil di awal */
function arahkan(A, t, bd) {
  const u = t - A.mulai, pertama = A.i === 0, c = A.syuting, n = c.length > 1 && A.dur > 3.1 ? 2 : 1, bt = A.a.potong != null ? A.a.potong - A.mulai : A.dur * 0.54, k = n === 2 && u >= bt ? 1 : 0, s = c[k], w = k ? (u - bt) / (A.dur - bt) : u / (n === 2 ? bt : A.dur), e = ha(w) * 0.6 + w * 0.4, uk = k ? u - bt : u; A.cam = A.cam || new T.PerspectiveCamera(29, W / H, 0.1, 60); const sent = pertama && !k ? 0 : Math.exp(-uk * 11) * 0.09; const ix = A.ikut ? A.ikut(u) : 0;
  A.cam.position.set(cm(s.dari[0], s.ke[0], e) + ix + Math.sin(t * 0.9) * 0.03, cm(s.dari[1], s.ke[1], e) + Math.sin(t * 1.2 + 1) * 0.025, cm(s.dari[2], s.ke[2], e) * (s.pas ? 1 : 1.12) * bd[k].jauh * (1 - sent)); A.cam.lookAt(s.lihat[0] + ix, s.lihat[1] - (s.pas ? 0.1 : 0.38) - bd[k].turun, s.lihat[2]); return k;
}
/**
 * Pengukur bingkai: sebelum adegan digambar, tokoh dan tulisan diukur di layar pada beberapa saat. Kalau ada yang terpotong tepi, kamera mundur;
 * kalau kaki tertutup subtitle, gambar dinaikkan. Berlaku untuk benda apa pun, jadi susunan adegan tidak perlu disetel satu per satu.
 */
const TEPI = 0.955, KAKI = -0.5, ATAS = 0.93;
function ukurBingkai(A) {
  const n = A.syuting.length > 1 && A.dur > 3.1 ? 2 : 1, bt = A.a.potong != null ? A.a.potong - A.mulai : A.dur * 0.54, bd = A.syuting.map(() => ({ jauh: 1, turun: 0 })), v = new T.Vector3(), kt = new T.Box3();
  for (let k = 0; k < n; k++) {
    const dekat = A.syuting[k].pas, a = k ? bt : 0, b = n === 2 && !k ? bt : A.dur, isi = [];
    for (const f of [0.08, 0.5, 0.97]) { const t = A.mulai + a + (b - a) * f; gerakkan(A, t); A.sc.updateMatrixWorld(true); const titik = [], kaki = [];
      for (const q of dekat ? [] : A.aktor) { if (!q.w.visible || q.cara === 'lari' || (q.muncul > -5 && t - A.mulai - q.muncul < 0.8)) continue; kt.setFromObject(q.w, true); if (kt.isEmpty()) continue; const zt = (kt.min.z + kt.max.z) / 2; for (const x of [kt.min.x, kt.max.x]) for (const y of [kt.min.y, kt.max.y]) titik.push([x, y, zt]); if (q.utama) kaki.push([(kt.min.x + kt.max.x) / 2, kt.min.y, kt.max.z]); }
      for (const h of A.hiasan) if (h.teks && h.g.visible && t - A.mulai - (h.muncul ?? -9) > 0.6) { kt.setFromObject(h.g, true); for (const x of [kt.min.x, kt.max.x]) for (const y of [kt.min.y, kt.max.y]) titik.push([x, y, kt.max.z]); }
      isi.push([t, titik, kaki]); }
    const muat = () => { let x = 0, bawah = 9, atas = -9; for (const [t, titik, kaki] of isi) { arahkan(A, t, bd); A.cam.updateMatrixWorld(true); for (const p of titik) { v.set(...p).project(A.cam); x = Math.max(x, Math.abs(v.x)); atas = Math.max(atas, v.y); } for (const p of kaki) bawah = Math.min(bawah, v.set(...p).project(A.cam).y); } return { x, bawah, atas }; };
    for (let r = 0; r < 24; r++) { const m = muat(), naik = m.bawah < KAKI, luber = m.x > TEPI || (m.atas > ATAS && !naik) || (naik && m.atas > ATAS); if (luber && bd[k].jauh < 1.42) bd[k].jauh += 0.03; else if (naik && bd[k].turun < 1.1) bd[k].turun += 0.05; else break; }
  }
  return bd;
}
function gambarAdegan(A, t) { A.bidik = A.bidik || ukurBingkai(A); gerakkan(A, t); arahkan(A, t, A.bidik); ren.render(A.sc, A.cam); }
function suaraDi(t) { const f = S.amplopFps || 30, i = t * f, a = Math.floor(i), v = (k) => S.amplop[k] || 0; return kl((cm(v(a), v(a + 1), i - a) - 0.1) * 1.15); }

// ------------------------------------------------------------------ tulisan
const potongan = []; function susunSubtitle() { potongan.length = 0; S.kalimat.forEach((k) => { let q = []; const tutup = () => { if (q.length) potongan.push(q); q = []; }; (k.kata || []).forEach((w) => { const hr = q.reduce((n, z) => n + z.w.length + 1, 0); if (q.length && (q.length >= 4 || hr + w.w.length > 17)) tutup(); q.push(w); if (/[.,?!:;]$/.test(w.w)) tutup(); }); tutup(); }); for (let i = 1; i < potongan.length; i++) if (potongan[i].length === 1 && potongan[i][0].w.length < 5 && potongan[i - 1].length < 4 && !/[.?!]$/.test(potongan[i - 1].slice(-1)[0].w)) { potongan[i - 1].push(...potongan[i]); potongan.splice(i, 1); i--; } }
function teksGaris(s, x, y, w, isi, garis = '#1E1626') { cx.lineJoin = 'round'; cx.strokeStyle = garis; cx.lineWidth = w; cx.strokeText(s, x, y); cx.fillStyle = isi; cx.fillText(s, x, y); }
function subtitle(t) {
  let i = -1; for (let k = 0; k < potongan.length; k++) if (potongan[k][0].mulai - 0.06 <= t) i = k; if (i < 0) return; const p = potongan[i], ak = p[p.length - 1].selesai, lanjut = potongan[i + 1] ? potongan[i + 1][0].mulai : 1e9; if (t > ak + 0.45 && lanjut - t > 0.06 && t > ak + Math.min(0.9, lanjut - ak)) return;
  let u = 84; cx.textAlign = 'left'; cx.textBaseline = 'alphabetic'; const kt = p.map((w) => w.w.replace(/[.,;:]$/, '')); do { cx.font = `${u}px "Poppins Bold"`; u -= 3; } while (cx.measureText(kt.join(' ')).width > 880 && u > 46); const sp = cx.measureText(' ').width, lb = kt.map((w) => cx.measureText(w).width), tot = lb.reduce((a, b) => a + b, 0) + sp * (kt.length - 1), mk = kl((t - p[0].mulai + 0.06) / 0.14), sk = 0.86 + 0.14 * (1 - Math.pow(1 - mk, 3)) ; cx.save(); cx.translate(540, 1540); cx.scale(sk, sk); let x = -tot / 2;
  kt.forEach((w, j) => { const a = t >= p[j].mulai - 0.05 && (j === p.length - 1 || t < p[j + 1].mulai - 0.05); teksGaris(w, x, 0, 22, a ? '#FFD93B' : '#FFFFFF'); x += lb[j] + sp; }); cx.restore();
}
function pengait(t) {
  const h = S.hook; if (!h || !h.teks) return; const ak = h.sampai || 2.6; if (t > ak) return; const kl2 = t > ak - 0.25 ? (ak - t) / 0.25 : 1; const kata = h.teks.toUpperCase().split(' '); let u = 104, br; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  for (;; u -= 4) { cx.font = `${u}px "Archivo Black"`; br = ['']; for (const w of kata) { const c = (br[br.length - 1] + ' ' + w).trim(); if (cx.measureText(c).width > 900) br.push(w); else br[br.length - 1] = c; } if ((br.length <= 3 && Math.max(...br.map((b) => cx.measureText(b).width)) <= 920) || u < 60) break; }
  cx.save(); cx.globalAlpha = kl2; const tg = u * 1.2; br.forEach((b, i) => { const y = 245 + i * tg; const w = cx.measureText(b).width + 56; cx.save(); cx.translate(540, y); cx.rotate((i % 2 ? 1 : -1) * 0.012); cx.fillStyle = i % 2 ? '#FFD93B' : '#FFFFFF'; cx.shadowColor = 'rgba(30,22,38,.35)'; cx.shadowBlur = 22; cx.shadowOffsetY = 10; cx.beginPath(); cx.roundRect(-w / 2, -tg * 0.48, w, tg * 0.96, 22); cx.fill(); cx.shadowColor = 'transparent'; cx.fillStyle = '#1E1626'; cx.fillText(b, 0, u * 0.05); cx.restore(); }); cx.restore();
}
export async function siapkan(story, o = {}) {
  S = story; for (const [n, f] of [['Poppins Bold', 'Poppins-Bold.ttf'], ['Archivo Black', 'ArchivoBlack-Regular.ttf']]) { const q = new FontFace(n, `url(/aset/font/${f})`); await q.load(); document.fonts.add(q); }
  font = new Font(new TTFLoader().parse(await (await fetch('/aset/font/ArchivoBlack-Regular.ttf')).arrayBuffer()));
  ren = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); const sk = o.skala || 1; ren.setPixelRatio(1); ren.setSize(W * sk, H * sk, false); ren.toneMapping = T.NeutralToneMapping; ren.toneMappingExposure = 1.02; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; env = new T.PMREMGenerator(ren).fromScene(new RoomEnvironment(), 0.04).texture;
  kv = document.createElement('canvas'); kv.id = 'kv'; kv.width = W; kv.height = H; cx = kv.getContext('2d'); daftar = S.adegan.map(() => null); susunSubtitle(); return S.adegan.length;
}
export function gambar(t, o = {}) {
  let i = S.adegan.findIndex((a) => t < a.selesai); if (i < 0) i = S.adegan.length - 1; for (let k = 0; k < daftar.length; k++) if (k !== i && daftar[k]) { buang(daftar[k]); daftar[k] = null; }
  if (!daftar[i]) daftar[i] = bangunAdegan(S.adegan[i], i); gambarAdegan(daftar[i], t); cx.drawImage(ren.domElement, 0, 0, W, H); if (!o.tanpaTeks) { pengait(t); subtitle(t); } return kv;
}
