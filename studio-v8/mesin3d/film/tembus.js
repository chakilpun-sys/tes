/**
 * Studio v8 — mesin3d/film/tembus.js (modul browser)
 * Tangan dan barang tidak boleh menembus badan atau kepala siapa pun (temuan pemilik 24 Des 2026: gagang sapu menembus perut Bapak, tangan yang menunjuk tembus ke belakang kepala Adik).
 * tahan()  = saat menggambar: tangan dan barang didorong keluar dari badan sendiri; tangan yang akan masuk ke badan/kepala ORANG LAIN ditekuk sampai berhenti di depannya.
 * periksa() = untuk penguji: daftar semua tembusan yang tersisa (diri sendiri, orang lain, barang yang dipegang, badan lawan badan).
 */
import * as T from 'three';
import { V, cm } from './bahan.js';
import { TEBAL_KAIN, dalamKain, ukuranPeci, rambutMenyembul } from './kerudung.js';
import { barangKeTangan, tanganBeradu, mukaTertutup, sandalDipakai, asalAliran } from './tangan.js';

/** dalam (meter) sebuah titik di ruang badan; negatif = di luar */
function dalamBadan(or, p) { const a = dalamBaju(or, p); return or.d.kerudung && !p.lengan ? Math.max(a, dalamKain(or.d, p)) : a; /* lengan bawah boleh: kainnya yang menyingkir */ }
function dalamBaju(or, p) {
  const d = or.d, b = d.badan, turun = (or._p && or._p.turun) || 0, bawah = turun > 0.1 ? Math.max(b[0][1], -0.02) : b[0][1], atas = b[b.length - 1][1]; if (p.y < bawah || p.y > atas) return -1;
  if (p.x * p.x + p.z * p.z > 0.49) return -1; let i = 1; while (i < b.length - 1 && b[i][1] < p.y) i++; const w = (p.y - b[i - 1][1]) / Math.max(1e-6, b[i][1] - b[i - 1][1]), r = cm(b[i - 1][0], b[i][0], Math.min(1, Math.max(0, w)));
  { /* lebih dari 10 cm di luar: tidak perlu dihitung */ const z = p.z / (r * 0.84 + (p.z > 0 && d.perut ? d.perut[0] * 2 : 0)); if ((Math.sqrt(p.x * p.x / (r * r) + z * z) - 1) * r * 0.84 > 0.1) return -1; } const tonjol = p.z > 0 && d.perut ? d.perut[0] * Math.exp(-(((p.y - d.perut[1]) / d.perut[2]) ** 2)) * (r / 0.24) ** 1.3 : 0, rz = r * 0.84 + tonjol, f = Math.sqrt((p.x / r) ** 2 + (p.z / rz) ** 2); return (1 - f) * Math.min(r, rz);
}
/** kerudung dan peci keluarga (dandan.js): kain di pundak, kain di kepala selain muka, dan tabung peci. Hanya berlaku bila sedang dipakai */
function dalamTutup(or, p) { const d = or.d, k = d.kepala; if (d.kerudung) { const a = Math.abs(Math.atan2(p.x, p.z)); return a > 0.72 || p.y > 0.13 ? dalamTengkorak(or, p) + TEBAL_KAIN : -1; } if (d.peciBaru) { const U = ukuranPeci(k), y = p.y - U.dasar, r = k.a * U.jari; if (y < 0 || y > U.tinggi) return -1; return Math.min(r - Math.pow(Math.pow(Math.abs(p.x), 2.25) + Math.pow(Math.abs(p.z * k.a / k.b), 2.25), 1 / 2.25), U.tinggi - y); } return -1; }
function dalamKepala(or, p) { return Math.max(dalamMuka(or, p), dalamTutup(or, p)); }
function dalamMuka(or, p) { const [hr, hy, hs] = or.d.hidung; if (p.z < 0 || Math.abs(p.x) > (hr * hs[2] + 0.1) * hs[0]) return dalamTengkorak(or, p); /* jauh dari hidung */ const hd = hr * hs[2] - Math.hypot(p.x / hs[0], (p.y - hy) / hs[1], p.z - or.B.depan(0, hy) - hr * 0.35); return Math.max(hd, dalamTengkorak(or, p)); }
function dalamTengkorak(or, p) { const k = or.d.kepala, y = Math.abs(p.y / k.h); if (y >= 1) return -1; const mk = Math.min(k.a, k.b), dk = 1 + 0.1 / mk; if (Math.abs(p.x) > k.a * dk || Math.abs(p.z) > k.b * dk) return -1; /* lebih dari 10 cm di luar: tidak perlu dihitung */ const P = 2.25, xz = Math.pow(Math.pow(Math.abs(p.x / k.a), P) + Math.pow(Math.abs(p.z / k.b), P), 1 / P), f = Math.pow(Math.pow(xz, 2.5) + Math.pow(y, 2.5), 0.4); return (1 - f) * mk; }

const siap = (or) => { or.g.updateMatrixWorld(true); or._ib = or.badan.matrixWorld.clone().invert(); or._ik = or.kepala.matrixWorld.clone().invert(); };
const LB = V(0, 0, 0), LK = V(0, 0, 0), lokal = (w, m) => { LB.copy(w).applyMatrix4(m); LB.lengan = w.lengan; return LB; };
/** dalam titik dunia terhadap satu orang -> [meter, bagian] */
function dalam(or, w) { const s = or.d.skala || 1, a = dalamBadan(or, lokal(w, or._ib)) * s, b = dalamKepala(or, LK.copy(w).applyMatrix4(or._ik)) * s; return a > b ? [a, 'badan'] : [b, 'kepala']; }

/** titik sepanjang lengan bawah sampai ujung jari, ruang dunia */
function titikLengan(or, i, c) {
  const L = or.hitungLengan(i, c), s = or.d.lengan[2] / 0.05, uj = c.uj ?? (c.jari === 'genggam' ? 0.085 : c.jari === 'pegang' ? 0.11 : 0.15) * s, r = [];
  for (let k = 3; k <= 10; k++) { const v = L.E.clone().lerp(L.H, k / 10); v.lengan = k < 10; r.push(v); } for (let k = 1; k <= 4; k++) r.push(L.H.clone().addScaledVector(L.fy, uj * k / 4)); return r.map((v) => v.applyMatrix4(or.g.matrixWorld));
}
/** motor yang sedang diduduki orang ini (pencerita, motor teras, atau motor_parkir di `letak`) */
const motorDekat = (or, motor) => motor.map((g) => { g.updateMatrixWorld(true); return [g.position.distanceTo(or.g.position), g]; }).filter((x) => x[0] < 0.7).sort((a, b) => a[0] - b[0]).map((x) => x[1])[0];
/** bulatan rambut kuncir yang panjang (Karin, teman), ruang dunia */
const bolaKuncir = (or) => (or.ekor2 || []).flatMap((e) => e.children.filter((m) => m.isMesh && m.geometry.type === 'SphereGeometry' && m.geometry.parameters.radius > 0.034).map((m) => ({ c: m.getWorldPosition(V(0, 0, 0)), r: m.geometry.parameters.radius * 0.95 * (or.d.skala || 1) })));
const pegangBarang = (or) => Object.entries(or.brg || {}).filter(([n, g]) => g.visible && n !== 'selimut');
const MULUT = ['botol', 'potong', 'sendok', 'permen', 'es', 'gelas', 'kopi']; // memang menyentuh mulut
MULUT.push('nastar', 'nastar_belah', 'gelas_teh', 'gelas_susu');
/** titik-titik permukaan (dan sumbu batang) barang yang dipegang, ruang dunia */
function titikBarang(g) {
  g.updateWorldMatrix(true, true); const w = []; g.traverseVisible((m) => { if (!m.isMesh || m.isInstancedMesh) return; const G = m.geometry, a = G.attributes.position; if (!G._titik) { const r = [], l = Math.max(1, Math.floor(a.count / 120)); for (let k = 0; k < a.count; k += l) r.push(new T.Vector3().fromBufferAttribute(a, k)); if (G.type === 'CapsuleGeometry') { G.computeBoundingBox(); const b = G.boundingBox; for (let k = 0; k <= 30; k++) r.push(V(0, cm(b.min.y, b.max.y, k / 30), 0)); } G._titik = r; } G._titik.forEach((v) => w.push(v.clone().applyMatrix4(m.matrixWorld))); }); return w;
}
/** arah keluar terdekat dari badan/kepala sendiri untuk satu titik, ruang dunia */
function keluar(or, w, bagian) { const m = bagian === 'kepala' ? or.kepala.matrixWorld : or.badan.matrixWorld, l = w.clone().applyMatrix4(bagian === 'kepala' ? or._ik : or._ib); if (bagian === 'badan') { l.y = 0; l.z *= 1.3; } if (l.lengthSq() < 1e-8) l.set(0, 0, 1); return l.transformDirection(m); }
const LW = V(0, 0, 0);
/** tangan dan barang didorong keluar dari badan dan kepala pemiliknya sendiri; barang bergeser bersama tangan yang memegangnya */
function tahanSendiri(o) {
  const or = o.or, p = or._p; if (!p.tk) return false; const sk = or.d.skala || 1, qi = or.g.getWorldQuaternion(new T.Quaternion()).invert(), brg = pegangBarang(or), grup = []; let ubah = false;
  const titikB = brg.map(([, g]) => titikBarang(g)), sisa = new Set(p.tk.map((c, i) => (c ? i : -1)).filter((i) => i >= 0));
  if (brg.length) { const tg = [...sisa].filter((i) => { if (p.tk[i].barang) return true; const L = or.hitungLengan(i, p.tk[i]), h = L.H.clone().addScaledVector(L.fy, 0.06).applyMatrix4(or.g.matrixWorld); return titikB.some((w) => w.some((v) => v.distanceTo(h) < 0.1)); }); tg.forEach((i) => sisa.delete(i)); if ((p.nmTampung || ['suap', 'gandeng'].includes(p.nmGerak)) && tg.length === 2) { /* menaruh atau menyuap dari piring di tangan sebelah: masing-masing tangan mengurus barangnya sendiri */ const kiri = brg.filter(([, g]) => g === p.tk[1].barang); grup.push({ tg: [0], brg: brg.filter((b) => !kiri.includes(b)) }, { tg: [1], brg: kiri }); } else grup.push({ tg, brg }); } sisa.forEach((i) => grup.push({ tg: [i], brg: [] }));
  for (const G of grup) {
    const geser = V(0, 0, 0); // ruang tokoh
    for (let k = 0; k < 14; k++) {
      let m = [0.0015, null, '']; const gd = geser.clone().applyQuaternion(qi.clone().invert()).multiplyScalar(sk), lihat = (w, izin) => { const d = dalam(or, w); if (d[0] - izin > m[0]) m = [d[0] - izin, w.clone(), d[1]]; };
      G.tg.forEach((i) => { const c = p.tk[i]; titikLengan(or, i, { ...c, p: [c.p[0] + geser.x, c.p[1] + geser.y, c.p[2] + geser.z] }).forEach((w) => lihat(w, 0.005)); }); G.brg.forEach((b) => titikB[brg.indexOf(b)].forEach((w) => lihat(LW.copy(w).add(gd), MULUT.includes(b[0]) ? 0.028 : 0.003)));
      if (!m[1]) { /* sudah di luar badan, tetapi lengannya harus tetap sampai ke barangnya: mendekat, lalu diperiksa lagi (yang dipegang dua tangan: beberapa langkah saja, langkah terakhirnya selalu keluar dari badan; sisanya digenggam ulang oleh susulkan) */ let d = null; const dua = p.tk[0] && p.tk[1] && p.tk[0].barang === p.tk[1].barang; for (const i of G.tg) { const c = p.tk[i]; if (!c.barang || (dua && k > 10) || c.tetap === 1) continue; const w = V(c.p[0] + geser.x, c.p[1] + geser.y, c.p[2] + geser.z), e = or.hitungLengan(i, { ...c, p: w.toArray() }).H.sub(w); if (e.lengthSq() > (d ? d.lengthSq() : 4e-6)) d = e; } if (!d) break; geser.add(d); continue; }
      geser.add(keluar(or, m[1], m[2]).applyQuaternion(qi).multiplyScalar((m[0] * 1.15) / sk)); if (geser.length() > 0.3) break;
    }
    if (geser.lengthSq() < 1e-8) continue; ubah = true; G.tg.forEach((i) => { const c = p.tk[i]; p.tk[i] = { ...c, p: [c.p[0] + geser.x, c.p[1] + geser.y, c.p[2] + geser.z] }; }); G.brg.forEach(([, g]) => g.position.add(geser));
  }
  return ubah;
}
/** tangan kiri dan kanan yang saling masuk (memegang barang kecil berdua, mendekap): direnggangkan ke samping. Yang memegang barang sendirian tetap di tempatnya, yang satunya yang minggir */
function renggangkan(or) {
  const p = or._p, tk = p.tk; if (!tk || !tk[0] || !tk[1] || !(tk[0].barang || tk[1].barang)) return false; const d = tanganBeradu(or), sk = or.d.skala || 1, e = Math.min(1, 2 * Math.max(tk[0].erat || 0, tk[1].erat || 0)); if (d.mm * e < 0.005) return false;
  const c = [0, 1].map((i) => { const L = or.hitungLengan(i, tk[i]); return L.H.addScaledVector(L.fy, 0.06); }), v = c[1].sub(c[0]); v.z *= 0.3; v.x += 0.04; v.normalize().multiplyScalar((d.mm * e * 1.15 + 0.001) / sk); const sama = tk[0].barang === tk[1].barang, b = sama ? [-0.5, 0.5] : tk[1].barang && !tk[0].barang ? [-1, 0] : [0, 1];
  b.forEach((f, i) => { if (!f) return; const q = tk[i]; tk[i] = { ...q, p: [q.p[0] + v.x * f, q.p[1] + v.y * f, q.p[2] + v.z * f], erat: q.erat ? Math.min(q.erat, 0.99) : q.erat }; if (!sama && q.barang) q.barang.position.addScaledVector(v, f); }); return true;
}
/** daging jari boleh tertekan sedikit; lebih dari ini kelihatan sebagai barang yang menembus tangan */
const SENTUH_TANGAN = 0.0045, LEPAS = 0.012, TAK_PADAT = ['butiran'];
const SENTUH = ['peluk', 'salim', 'ulur'];

/** dipanggil panggung.js sesudah semua tokoh berpose */
export function tahan(orang, t) {
  const ada = orang.filter((o) => o.or.g.visible && o.or.hitungLengan); ada.forEach((o) => { siap(o.or); if (tahanSendiri(o)) { o.or.gambar(t, o.or._p); siap(o.or); } for (let k = 0; k < 4 && renggangkan(o.or); k++) { o.or.gambar(t, o.or._p); siap(o.or); } }); if (ada.length < 2) return;
  for (const o of ada) {
    const or = o.or, p = or._p; if (SENTUH.includes(o.gerak) || !p.tk) continue; const lain = ada.filter((x) => x !== o && x.or.g.position.distanceTo(or.g.position) < 1.6); if (!lain.length) continue; let ubah = false; const bawa = pegangBarang(or).length;
    p.tk.forEach((c, i) => {
      if (!c || (bawa && c.jari !== 'tunjuk')) return; const jarak = c.jari === 'tunjuk' ? 0.045 : 0.02, kena = (q) => titikLengan(or, i, q).some((w) => lain.some((x) => dalam(x.or, w)[0] > -jarak)); if (!kena(c)) return;
      const L0 = or.hitungLengan(i, c), arah = c.jari === 'tunjuk' ? L0.H.clone().sub(L0.S).normalize().toArray() : c.arah, coba = (s) => ({ ...c, arah, p: L0.S.clone().lerp(L0.H, s).toArray() }); let a = 1, s = 0.96; while (s > 0.3 && kena(coba(s))) { a = s; s -= 0.04; } for (let k = 0; k < 5; k++) { const m = (a + s) / 2; if (kena(coba(m))) a = m; else s = m; } p.tk[i] = coba(s); ubah = true;
    });
    if (ubah) { or.gambar(t, p); siap(or); }
  }
}

const LG = V(0, 0, 0);
/** dalam titik dunia di paha/betis yang digambar (termasuk celana atau rok yang membalutnya) -> [meter, bagian]; diukur dari meshnya sendiri, bukan dari kapsul pengatur gerak */
function dalamKaki(or, w) {
  const d = or.d, [k1, k2, kr] = d.kaki, s = d.skala || 1, pj = d.bentukCelana === 'panjang'; let m = [-1, '']; or.kaki.forEach((q, i) => { for (const [g, l, r, n] of [[q.a, k1, d.celana && !pj ? kr * 1.5 : kr + (or.rok ? 0.006 : 0), 'paha'], [q.b, k2 - 0.05, pj ? kr * 1.1 : kr * 0.88, 'betis']]) { LG.copy(w).applyMatrix4(g._inv); if (LG.y < 0 || LG.y > l) continue; if (n === 'paha' && d.celana && !pj && LG.y > k1 * 0.83) continue; const v = (r - Math.hypot(LG.x, LG.z)) * s; if (v > m[0]) m = [v, `${n} ${i ? 'kiri' : 'kanan'}`]; } }); return m;
}
const siapKaki = (or) => or.kaki.forEach((q) => [q.a, q.b, q.f].forEach((g) => { g._inv = (g._inv || new T.Matrix4()).copy(g.matrixWorld).invert(); }));

/** semua tembusan pada keadaan sekarang: [{ siapa, apa, ke, bagian, mm }]. letak = barang lepas di tempat itu (untuk asal air) */
export function periksa(orang, letak = [], motor = []) {
  const ada = orang.filter((o) => o.or.g.visible && o.or.hitungLengan), hasil = []; ada.forEach((o) => siap(o.or)); const catat = (o, apa, ke, titik, batas) => { let m = [-1, '']; for (const w of titik) { const d = dalam(ke.or, w); if (d[0] > m[0]) m = d; } if (m[0] > batas) hasil.push({ siapa: o.nama, gerak: o.gerak, apa, ke: ke.nama, bagian: m[1], mm: Math.round(m[0] * 1000) }); };
  for (const o of ada) { const { or } = o; if (!or.d.kerudung && !or.d.peciBaru) continue; const r = rambutMenyembul(or), l = or.kainBahu ? or.kainBahu.tembus(or._lengan || []) * (or.d.skala || 1) : 0; if (r > 0.001) hasil.push({ siapa: o.nama, gerak: o.gerak, apa: 'rambut', ke: o.nama, bagian: or.d.kerudung ? 'kerudung' : 'peci', mm: Math.round(r * 1000) }); if (l > 0.006) hasil.push({ siapa: o.nama, gerak: o.gerak, apa: 'lengan', ke: o.nama, bagian: 'kain kerudung', di: or.kainBahu.di, mm: Math.round(l * 1000) }); }
  for (const o of ada) {
    const or = o.or; (or._p.tk || []).forEach((c, i) => { if (!c) return; const w = titikLengan(or, i, c); for (const x of ada) catat(o, i ? 'tangan kiri' : 'tangan kanan', x, w, x === o ? 0.012 : SENTUH.includes(o.gerak) ? 0.05 : 0.004); });
    for (const [n, g] of pegangBarang(or)) { const w = titikBarang(g); for (const x of ada) catat(o, n, x, w, x === o && MULUT.includes(n) ? 0.034 : 0.01); }
    /* tangan lawan kuncir, dan tangan penunggang lawan gagang setang (1 Jan 2027: jari Karin masuk kuncirnya saat berbisik; tangan Bapak melayang di atas setang; keduanya lolos karena tidak pernah diukur) */
    if (/setir/.test(or._p.nmGerak || '')) { const mt = motorDekat(or, motor); if (mt) (or._p.tk || []).forEach((c, i) => { if (!c || (or._p.nmGerak === 'setir_makan' && !i)) return; const H = or.hitungLengan(i, c), w = H.H.clone().addScaledVector(H.fy, 0.05 * (or.d.lengan[2] / 0.05)).applyMatrix4(or.g.matrixWorld), m = Math.min(...[-1, 1].map((k) => w.distanceTo(V(k * 0.33, 1.033, 0.225).applyMatrix4(mt.matrixWorld)))); if (m > 0.075) hasil.push({ siapa: o.nama, gerak: o.gerak, apa: i ? 'tangan kiri' : 'tangan kanan', ke: 'gagang setang', bagian: 'lepas dari', tangan: 1, mm: Math.min(999, Math.round(m * 1000)) }); }); }
    const kc = bolaKuncir(or); if (kc.length) (or._p.tk || []).forEach((c, i) => { if (!c) return; let m = 0; for (const w of titikLengan(or, i, c)) for (const q of kc) m = Math.max(m, q.r - w.distanceTo(q.c)); if (m > 0.012) hasil.push({ siapa: o.nama, gerak: o.gerak, apa: i ? 'tangan kiri' : 'tangan kanan', ke: 'sendiri', bagian: 'kuncir', mm: Math.round(m * 1000) }); });
    for (const x of ada) if (x !== o) { const w = []; for (let k = 0; k < 14; k++) { const a = k * 0.4488; for (const y of [-0.6, 0, 0.5]) w.push(or.B.titik(a, y * or.d.kepala.h).applyMatrix4(or.kepala.matrixWorld)); for (const [r, y] of or.d.badan.slice(1, -2)) if (y > -0.05) w.push(V(Math.sin(a) * r, y, Math.cos(a) * r * 0.84).applyMatrix4(or.badan.matrixWorld)); } catat(o, 'badan', x, w, 0.02); }
  }
  /* tangan dan barang lawan paha/betis siapa pun, dan kaki lawan kaki orang lain (30 Des 2026: titik buta yang sama jenisnya dengan kaki lawan sarung) */
  ada.forEach((o) => siapKaki(o.or)); const catatKaki = (o, apa, x, titik, batas) => { let m = [-1, '']; for (const w of titik) { const d = dalamKaki(x.or, w); if (d[0] > m[0]) m = d; } if (m[0] > batas) hasil.push({ siapa: o.nama, gerak: o.gerak, apa, ke: x === o ? 'sendiri' : x.nama, bagian: m[1], mm: Math.round(m[0] * 1000), kaki: 1 }); };
  for (const o of ada) { const or = o.or, dekat = ada.filter((x) => x.or.kaki && x.or.g.position.distanceTo(or.g.position) < 1.6); (or._p.tk || []).forEach((c, i) => { if (!c) return; const w = titikLengan(or, i, c); for (const x of dekat) catatKaki(o, i ? 'tangan kiri' : 'tangan kanan', x, w, 0.012); }); for (const [n, g] of pegangBarang(or)) { const w = titikBarang(g); for (const x of dekat) catatKaki(o, n, x, w, 0.012); }
    if (or.kaki) { const w = or.kaki.flatMap((q) => [...[0.2, 0.5, 0.8].map((k) => V(0, or.d.kaki[0] * k, 0).applyMatrix4(q.a.matrixWorld)), ...[0.2, 0.5, 0.8].map((k) => V(0, or.d.kaki[1] * k, 0).applyMatrix4(q.b.matrixWorld)), V(0, 0.03, 0.05).applyMatrix4(q.f.matrixWorld), V(0, 0.03, 0.14).applyMatrix4(q.f.matrixWorld)]); for (const x of dekat) if (x !== o) catatKaki(o, 'kaki', x, w, 0.004); } }
  /* kaki lawan rok, daster, sarung sendiri (30 Des 2026: telapak kaki Bapak menembus sarung saat duduk ngopi; dulu hanya diuji di ruang uji, tanpa telapak) */
  for (const o of ada) if (o.or.rok) { const [mm, di] = o.or.ukurKaki(); if (mm > 3 && !(o.gerak === 'rebah' && di.startsWith('paha')) /* berbaring: pahanya menekan kain di sisi kasur, tidak kelihatan */) hasil.push({ siapa: o.nama, gerak: o.gerak, apa: di.split(' ').slice(0, 2).join(' '), ke: 'sendiri', bagian: 'kain rok/sarung', mm: Math.round(mm) }); }
  /* barang yang dipegang lawan tangan pemegangnya sendiri: menyentuh boleh, masuk ke daging tidak */
  for (const o of ada) if (o.or._p && o.or._p.tk && o.or._p.tk.every((c) => c) && o.or._p.tk.some((c) => c.barang && c.erat > 0.5)) { /* sedang memegang: tangan kiri dan kanannya tidak boleh saling masuk */ const d = tanganBeradu(o.or); if (d.mm > 0.008) hasil.push({ siapa: o.nama, gerak: o.gerak, apa: 'tangan kanan', ke: 'tangan kiri sendiri', bagian: d.bagian, tangan: 1, mm: Math.round(d.mm * 1000) }); }
  for (const o of ada) for (const [n, g] of pegangBarang(o.or)) if (!TAK_PADAT.includes(n)) o.or.tangan.forEach((_, i) => { const d = barangKeTangan(o.or, i, g); if (d.mm > SENTUH_TANGAN) hasil.push({ siapa: o.nama, gerak: o.gerak, apa: n, ke: `tangan ${i ? 'kiri' : 'kanan'} sendiri`, bagian: d.bagian, tangan: 1, mm: Math.round(d.mm * 1000) });
    /* barang yang digenggam harus tersentuh, tidak melayang di dekat tangan */ const c = o.or._p.tk[i]; if (c && c.erat === 1 && c.barang === g && d.mm < -LEPAS) hasil.push({ siapa: o.nama, gerak: o.gerak, apa: n, ke: `tangan ${i ? 'kiri' : 'kanan'} sendiri`, bagian: 'tidak tersentuh,', tangan: 1, mm: Math.min(999, Math.round(-d.mm * 1000)) }); });
  /* barang yang keluar bersama tokohnya tetapi tidak disentuh tangan mana pun: melayang (28 Des 2026: kaca pembesar Karin 13 cm dari tangannya, lolos karena tidak tercatat dipegang) */
  for (const o of ada) if (o.or._p && o.or._p.tk && o.gerak !== 'letakkan') for (const [n, g] of pegangBarang(o.or)) if (!TAK_PADAT.includes(n) && !g.userData.dibalik /* sedang dilepas untuk dibalik, lalu ditangkap lagi */) { const d = Math.max(...o.or.tangan.map((_, i) => barangKeTangan(o.or, i, g).mm)); if (d < -0.02) hasil.push({ siapa: o.nama, gerak: o.gerak, apa: n, ke: 'tangan sendiri', bagian: 'melayang,', tangan: 1, mm: Math.min(999, Math.round(-d * 1000)) }); }
  for (const o of ada) { const [d, b] = mukaTertutup(o.or); if (d > 0.004) hasil.push({ siapa: o.nama, gerak: o.gerak, apa: 'kain kerudung', ke: 'sendiri', bagian: b, mm: Math.round(d * 1000) }); for (const x of sandalDipakai(o.or)) hasil.push({ siapa: o.nama, gerak: o.gerak, apa: x.apa, ke: x.sisi, bagian: x.bagian, mm: Math.round(x.dalam * 1000) }); }
  /* air dan butiran keluar dari lubang wadahnya, bukan dari udara */ const wadah = ada.flatMap((o) => Object.values(o.or.brg || {}).filter((g) => g.visible)); for (const [n, g] of [...letak.map((g) => [g.name, g]), ...ada.flatMap((o) => pegangBarang(o.or))]) { const d = asalAliran(g, wadah); if (d != null && d > 0.012) hasil.push({ siapa: n || 'air', gerak: '', apa: 'keluar jauh', ke: 'lubang wadahnya', bagian: 'dari', mm: Math.min(999, Math.round(d * 1000)) }); }
  return hasil;
}
