'use strict';
/** Gambar DEKAT ke tangan, muka, atau kaki tokoh dari kamera adegannya sendiri (diperbesar sungguhan, bukan lembar kecil). Tanpa suara, tanpa kuota.
 * MODUL3D=/tmp/modul3d node alat/lembar-tangan.js naskah.json|story.json <folder> "3.4:karin:kanan" "18.2:burt:muka" "28.5:bapak:kaki:5" ...
 *   detik:siapa:apa[:kali]  apa = kanan | kiri (tangan) | muka | kaki | barang; kali = perbesaran (bawaan 4)
 *   "tangan" (bawaan bila tidak ada titik)  = semua tangan yang memegang barang di tengah tiap potongan
 * --lembar=nama.jpg menyatukan semuanya jadi satu lembar (tiap gambar 540 x 540); --satu juga menyimpan gambarnya satu per satu.
 * Lahir dari temuan pemilik 26 Des 2026: barang menembus tangan lolos karena yang dilihat hanya lembar kecil. */
const fs = require('fs'), path = require('path'), { buka } = require('../mesin3d/render3d'), F = require('../mesin3d/film/susun');
const arg = process.argv.slice(2).filter((x) => !x.startsWith('--')), op = (n) => { const x = process.argv.find((y) => y === '--' + n || y.startsWith('--' + n + '=')); return x && (x.split('=')[1] || true); };
/** naskah cerita -> story (waktu perkiraan); story.json hasil produksi dipakai apa adanya (waktunya sama dengan videonya) */
const bacaStory = (f) => { const n = JSON.parse(fs.readFileSync(f, 'utf8')); if (n.syuting && n.mesin === 'film') return n; const w = F.waktuKira(n.kalimat), s = F.susun(n, w, { id: 'tangan', diam: true }); s.amplop = w.amplop; s.amplopFps = 30; return s; };
/** dijalankan di halaman: satu gambar persegi di sekitar bagian tubuh tokoh, dari kamera adegan itu */
const potret = async (Q) => {
  const { T, cam, S, ruang, kunciOrang } = M3.dalam(), W = 1080, H = 1920, hasil = []; void ruang;
  for (const { t, siapa, apa, kali, nama } of Q) {
    cam.clearViewOffset(); M3.gambar(t, { hanyaPose: true }); const a = S.syuting.find((s) => t < s.selesai) || S.syuting[S.syuting.length - 1], R = M3.dalam().ruang[(a.tempat || 'dapur') + (a.malam ? ':malam' : '')], L = (a.lakon || []).find((x) => x.siapa === siapa), or = L && R.orang[kunciOrang(L)]; let p = new T.Vector3();
    if (!or) { hasil.push({ nama, galat: `${siapa} tidak ada di detik ${t}` }); continue; } or.g.updateMatrixWorld(true);
    if (apa === 'muka') p.set(0, -0.08, 0.1).applyMatrix4(or.kepala.matrixWorld); else if (apa === 'kaki') or.kaki.forEach((k) => p.addScaledVector(new T.Vector3().setFromMatrixPosition(k.f.matrixWorld), 0.5)); else if (apa === 'barang') { const g = Object.values(or.brg || {}).find((b) => b.visible); new T.Box3().setFromObject(g).getCenter(p); } else p.set(0, 0.07, 0.01).applyMatrix4(or.tangan[apa === 'kiri' ? 1 : 0].h.matrixWorld);
    cam.updateMatrixWorld(true); p.project(cam); const w = W / kali, h = H / kali; cam.setViewOffset(W, H, (p.x + 1) / 2 * W - w / 2, (1 - p.y) / 2 * H - h / 2, w, h); const kv = M3.gambar(t, { tanpaTeks: true }), c = document.createElement('canvas'); c.width = c.height = 540; c.getContext('2d').drawImage(kv, 0, 420, 1080, 1080, 0, 0, 540, 540); cam.clearViewOffset(); hasil.push({ nama, u: c.toDataURL('image/jpeg', 0.92) });
  }
  return hasil;
};
/** semua tangan yang memegang barang di tengah tiap potongan */
const cariTangan = () => { const { S, ruang, T, kunciOrang } = M3.dalam(), r = []; S.syuting.forEach((s, i) => { const t = (s.mulai + s.selesai) / 2; M3.gambar(t, { hanyaPose: true }); const R = M3.dalam().ruang[(s.tempat || 'dapur') + (s.malam ? ':malam' : '')]; void ruang; for (const L of s.lakon || []) { const or = R.orang[kunciOrang(L)]; if (!or || !or.tangan || !or.g.visible) continue; or.g.updateMatrixWorld(true); const B = Object.values(or.brg || {}).filter((b) => b.visible).map((b) => new T.Box3().setFromObject(b).expandByScalar(0.03)); or.tangan.forEach((q, j) => { const p = new T.Vector3(0, 0.07, 0.01).applyMatrix4(q.h.matrixWorld); if (B.some((b) => b.containsPoint(p))) r.push({ t, siapa: L.siapa, apa: j ? 'kiri' : 'kanan', nama: `${i + 1} ${L.siapa} ${j ? 'kiri' : 'kanan'} ${L.sambil || L.gerak || ''} ${L.barang || ''}` }); }); } }); return r; };
async function lembar(gb, keluar, p, kol = 5, sisi = 380) { const u = await p.evaluate(async (G, kol, W) => { const c = document.createElement('canvas'); c.width = W * Math.min(kol, G.length); c.height = W * Math.ceil(G.length / kol); const x = c.getContext('2d'); for (let i = 0; i < G.length; i++) { const m = new Image(); m.src = G[i].u; await m.decode(); const X = (i % kol) * W, Y = Math.floor(i / kol) * W; x.drawImage(m, X, Y, W, W); x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(X, Y, W, 20); x.fillStyle = '#ff0'; x.font = 'bold 14px sans-serif'; x.fillText(G[i].nama, X + 5, Y + 15); } return c.toDataURL('image/jpeg', 0.9); }, gb, kol, sisi); fs.writeFileSync(keluar, Buffer.from(u.split(',')[1], 'base64')); }
module.exports = { bacaStory, potret, lembar, cariTangan };
if (require.main === module) (async () => {
  const story = bacaStory(arg[0]), dir = arg[1]; fs.mkdirSync(dir, { recursive: true }); const k = await buka();
  try {
    const p = await k.halaman(story, { skala: 0.5 }); let Q = arg.slice(2).filter((x) => x !== 'tangan').map((x) => { const [t, siapa, apa = 'kanan', kali = 4] = x.split(':'); return { t: +t, siapa, apa, kali: +kali, nama: `${t} ${siapa} ${apa}` }; }); if (!Q.length) Q = (await p.evaluate(cariTangan)).map((q) => ({ ...q, kali: +(op('kali') || 4) }));
    const gb = []; for (const q of Q) { const [r] = await p.evaluate(potret, [q]); if (r.galat) console.log('GALAT', r.galat); else { gb.push(r); if (op('satu') || !op('lembar')) fs.writeFileSync(path.join(dir, r.nama.trim().replace(/[^\w.]+/g, '-') + '.jpg'), Buffer.from(r.u.split(',')[1], 'base64')); } }
    if (op('lembar')) for (let i = 0; i < gb.length; i += 20) await lembar(gb.slice(i, i + 20), path.join(dir, i ? op('lembar').replace(/(\.\w+)$/, `-${i / 20 + 1}$1`) : op('lembar')), p); console.log(gb.length, 'gambar dekat di', dir); (p.galat || []).slice(0, 4).forEach((g) => console.log('GALAT', g));
  } finally { await k.tutup(); }
})().catch((e) => { console.error(e); process.exit(1); });
