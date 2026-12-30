'use strict';
// Uji pengecil video: yang kebesaran jadi muat, suaranya sama persis, yang sudah kecil tidak disentuh.
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert'), { execFileSync } = require('child_process'); process.env.PRESET = process.env.PRESET || 'ultrafast';
const { kecilkan, laju, BATAS } = require('./muat'), d = fs.mkdtempSync(path.join(os.tmpdir(), 'muat-')), sidik = (f) => execFileSync('ffmpeg', ['-loglevel', 'error', '-i', f, '-map', '0:a:0', '-c', 'copy', '-f', 'md5', '-']).toString().trim();
try {
  for (const s of [60, 88.5, 120, 150, 170]) assert((laju(s) + 192) * s / 8.388608 / 1000 < BATAS, 'laju ' + s);
  const f = path.join(d, 'a.mp4'); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'lavfi', '-i', 'testsrc2=size=720x1280:rate=30:duration=60,noise=alls=25:allf=t', '-f', 'lavfi', '-i', 'sine=frequency=220:duration=60', '-c:v', 'libx264', '-preset', 'ultrafast', '-b:v', '8M', '-minrate', '8M', '-maxrate', '8M', '-bufsize', '16M', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', f]);
  const awal = fs.statSync(f).size / 1048576, s = sidik(f), catatan = [], mb = kecilkan(f, 60, (x) => catatan.push(x));
  assert(awal > BATAS, 'bahan uji kurang besar ' + awal); assert(mb <= BATAS, 'masih kebesaran ' + mb); assert.strictEqual(sidik(f), s, 'suara berubah'); assert.strictEqual(catatan.length, 2); assert.deepStrictEqual(fs.readdirSync(d), ['a.mp4']);
  const m = fs.statSync(f).mtimeMs; kecilkan(f, 60); assert.strictEqual(fs.statSync(f).mtimeMs, m, 'yang kecil ikut diolah');
  console.log(`uji-muat: LOLOS (${awal.toFixed(1)} MB -> ${mb.toFixed(1)} MB, suara sama persis)`);
} finally { fs.rmSync(d, { recursive: true, force: true }); }
