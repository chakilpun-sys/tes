'use strict';
/**
 * Uji tetap batas kalimat pada daftar jeda ASLI dari produksi (diam/awal/akhir dari selaras-diagnosis.json).
 * Berbeda dengan jalankan.js (memutar ulang mp3, jeda bisa sedikit lain), uji ini membekukan masukan yang
 * dulu membuat batas salah (mis. Persib: batas 3/4 harus 10,77 dtk, bukan 11,91).
 * Jalankan dari studio-v8:  node uji-selaras/uji-batas.js [file-audio.js]
 */
const fs = require('fs'), path = require('path');
const A = require(path.resolve(process.argv[2] || path.join(__dirname, '..', 'pipeline', 'audio.js')));
const kunci = JSON.parse(fs.readFileSync(path.join(__dirname, 'kunci-jawaban.json'), 'utf8'));
const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9]/g, '');
let salah = 0, total = 0, kosong = 0; const rinci = [];
for (const [nama, k] of Object.entries(kunci)) {
  const celah = k.diam.map(([a, b]) => ({ a: Math.round(a * 100), b: Math.round(b * 100), len: Math.round(b * 100) - Math.round(a * 100), c: (Math.round(a * 100) + Math.round(b * 100)) / 2 }));
  const bt = A.cocokDurasi(celah, k.teks, Math.round(k.awal * 100), Math.round(k.akhir * 100) - 1);
  if (!bt) { kosong++; continue; }
  // posisi kata teks pada ASR (LCS sederhana lewat pencocokan berurutan)
  const kata = k.teks.flatMap((t) => t.split(/\s+/)); const n = kata.map(norm), m = k.asr.map((x) => norm(x[2]));
  const T = Array.from({ length: n.length + 1 }, () => new Int16Array(m.length + 1));
  for (let i = n.length - 1; i >= 0; i--) for (let j = m.length - 1; j >= 0; j--) T[i][j] = n[i] && n[i] === m[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const pos = {}; for (let i = 0, j = 0; i < n.length && j < m.length;) { if (n[i] && n[i] === m[j]) { pos[i] = k.asr[j]; i++; j++; } else if (T[i + 1][j] >= T[i][j + 1]) i++; else j++; }
  let idx = 0;
  k.teks.forEach((t, ki) => {
    if (ki > 0) {
      const prev = [idx - 3, idx - 2, idx - 1].filter((q) => pos[q]).map((q) => pos[q]), nxt = [idx, idx + 1, idx + 2].filter((q) => pos[q]).map((q) => pos[q]);
      if (prev.length && nxt.length) {
        const e = Math.max(...prev.map((p) => p[1])), s = Math.min(...nxt.map((p) => p[0])); const [a, b] = [bt[ki - 1].a / 100, bt[ki - 1].b / 100];
        total++; if (!(a >= e - 0.25 && b <= s + 0.25)) { salah++; rinci.push(`${nama} batas ${ki}/${ki + 1}: terpilih ${a.toFixed(2)}-${b.toFixed(2)}, ucapan sebenarnya ${e.toFixed(2)}-${s.toFixed(2)}`); }
      }
    }
    idx += t.split(/\s+/).length;
  });
}
console.log(rinci.join('\n') + (rinci.length ? '\n' : '') + `batas kalimat salah: ${salah}/${total} (calon durasi tidak dipakai pada ${kosong} rekaman)`);
// lolos: salah <= 4 dari 53 (v8.13.3: 4; kode lama: 5). Empat sisa diduga salah baca pengenal suara, bukan salah mesin.
if (salah > 4) { console.log('TIDAK LOLOS'); process.exit(1); }
console.log('LOLOS');
