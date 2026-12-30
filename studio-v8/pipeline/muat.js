'use strict';
/**
 * Telegram menolak video di atas 50 MB. Video yang kebesaran (adegan hujan, banyak gerak) dikecilkan DI TEMPAT; suaranya disalin utuh, tidak diolah ulang.
 * Dipakai produksi harian dan gambar ulang. Lajunya setinggi yang masih muat, paling tinggi 3600k.
 * Uji: node pipeline/uji-muat.js
 */
const fs = require('fs'), { execFileSync } = require('child_process');
const MB = 1048576, BATAS = 47, SASARAN = 44;
const ukur = (f) => fs.statSync(f).size / MB, laju = (detik) => Math.max(600, Math.min(3600, Math.floor(SASARAN * 8388.608 / detik) - 200));
function kecilkan(f, detik, log = () => {}, batas = BATAS) {
  let mb = ukur(f); if (mb <= batas) return mb; log(`video ${mb.toFixed(1)} MB melebihi batas bot Telegram, dikompres ulang`);
  const kecil = f.replace(/\.mp4$/, '-kecil.mp4'), k = laju(detik);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', f, '-c:v', 'libx264', '-preset', process.env.PRESET || 'medium', '-b:v', k + 'k', '-maxrate', Math.round(k * 1.25) + 'k', '-bufsize', Math.round(k * 2.5) + 'k', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', kecil]);
  fs.renameSync(kecil, f); mb = ukur(f); log(`setelah kompres: ${mb.toFixed(1)} MB`); return mb;
}
module.exports = { kecilkan, laju, BATAS };
