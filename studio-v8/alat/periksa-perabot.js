'use strict';
/** Periksa naskah film: orang/barang menembus perabot, dinding, lantai, atau orang lain; melayang; kamera di dalam benda; tokoh/muka tidak kelihatan; aturan kamera tokoh anak. Tanpa suara, tanpa kuota.
 * node alat/periksa-perabot.js naskah.json [--potongan 3,7] [--json hasil.json] [--gambar folder] [--betulkan naskah-baru.json]
 * --gambar   = satu JPG per temuan (lingkaran merah = tempat temuannya), untuk dilihat sendiri
 * --betulkan = terapkan sarannya, periksa ulang (paling banyak 3 putaran), tulis naskah barunya. Keluar dengan kode 1 bila masih ada yang gagal. */
const fs = require('fs'), path = require('path'), { buka } = require('../mesin3d/render3d'), P = require('../mesin3d/film/periksa-perabot');
const A = (n) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; };
const cetak = (r) => { for (const n of ['gagal', 'peringatan']) if (r[n].length) { console.log(`${n.toUpperCase()} (${r[n].length})`); r[n].forEach((x) => console.log(`  potongan ${x.potongan} (kalimat ${x.kalimat}, syuting ${x.syuting}) detik ${x.detik}: ${x.pesan}`)); } if (r.saran.length) { console.log(`SARAN (${r.saran.length})`); r.saran.forEach((x) => console.log(`  potongan ${x.potongan} ${x.siapa}: ${x.pesan}  ${JSON.stringify(x.ubah)}`)); } console.log(`${r.ukur.potongan} potongan, ${r.ukur.keadaan} keadaan, ${r.ukur.detik} dtk: ${r.gagal.length} gagal, ${r.peringatan.length} peringatan`); };
async function gambar(k, naskah, r, dir) {
  fs.mkdirSync(dir, { recursive: true }); const daftar = [...r.gagal.map((x) => ['GAGAL', x]), ...r.peringatan.map((x) => ['peringatan', x])]; if (!daftar.length) return; const p = await k.halaman(P.jadiStory(naskah), { skala: 0.4 });
  for (let i = 0; i < daftar.length; i++) { const [j, x] = daftar[i], d = await p.evaluate((x, j) => { const kv = M3.gambar(x.detik, { tanpaTeks: true }), o = document.createElement('canvas'); o.width = 540; o.height = 1040; const c = o.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 540, 1040); c.drawImage(kv, 0, 80, 540, 960); if (x.titik) { const D = M3.dalam(), v = new D.T.Vector3(...x.titik).project(D.cam); c.strokeStyle = '#f00'; c.lineWidth = 4; c.beginPath(); c.arc((v.x + 1) * 270, 80 + (1 - v.y) * 480, 34, 0, 7); c.stroke(); } c.fillStyle = j === 'GAGAL' ? '#b00' : '#444'; c.font = 'bold 17px sans-serif'; let b = '', y = 22; for (const w of `p${x.potongan} ${j}: ${x.pesan}`.split(' ')) { if (c.measureText(b + w).width > 520) { c.fillText(b, 8, y); y += 21; b = ''; } b += w + ' '; } c.fillText(b, 8, y); return o.toDataURL('image/jpeg', 0.85); }, x, j); fs.writeFileSync(path.join(dir, `${String(i + 1).padStart(2, '0')}-p${x.potongan}-${x.jenis}.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
  await p.close();
}
(async () => {
  if (!process.argv[2] || process.argv[2].startsWith('--')) { console.log('Pakai: node alat/periksa-perabot.js naskah.json [--potongan 3,7] [--json hasil.json] [--gambar folder] [--betulkan naskah-baru.json]'); return; }
  let naskah = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const pot = A('potongan') && A('potongan').split(',').map(Number), k = await buka(); let r;
  try { if (A('betulkan')) { const b = await P.betulkan(naskah, { k }); naskah = b.naskah; r = b.hasil; fs.writeFileSync(A('betulkan'), JSON.stringify(naskah, null, 1)); console.log(`dibetulkan ${b.putaran} putaran: ${b.awal.gagal.length} gagal menjadi ${r.gagal.length}`); } else r = await P.periksaPerabot(naskah, { k, potongan: pot }); cetak(r); if (A('json')) fs.writeFileSync(A('json'), JSON.stringify(r, null, 1)); if (A('gambar')) await gambar(k, naskah, r, A('gambar')); } finally { await k.tutup(); }
  process.exitCode = r.gagal.length ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(2); });
