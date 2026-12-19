'use strict';
/**
 * Uji tetap penyelaras suara. Jalankan dari folder studio-v8:  node uji-selaras/jalankan.js [file-audio.js]
 * Wajib lolos sebelum mengubah pipeline/audio.js digabung ke main. Perlu ffmpeg. Tanpa python/internet.
 * Kunci jawaban: kunci-jawaban.json (waktu kata dari Whisper pada 10 rekaman nyata di rekaman/).
 */
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const A = require(path.resolve(process.argv[2] || path.join(__dirname, '..', 'pipeline', 'audio.js')));
const { bandingkan } = require('../pipeline/cocok-asr.js');
const kunci = JSON.parse(fs.readFileSync(path.join(__dirname, 'kunci-jawaban.json'), 'utf8'));
const tmp = path.join(os.tmpdir(), 'uji-selaras-' + process.pid + '.wav');
// Gangguan [gain dB, derau]. WAJIB = dasar lulus/gagal; BERAT = hanya informasi (derau ±0,004 sebanding lantai noise rekaman nyata)
const WAJIB = [[0, 0], [2, 0], [-2, 0], [0, 0.0008], [0, 0.0016], [1, 0.0008]];
const BERAT = [[-6, 0.004], [0, 0.004], [6, 0.004]];
const rng = (seed) => { let s = seed; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
let gagal = 0, percobaan = 0, kalimatTotal = 0, kalimatMeleset = 0, beratGagal = 0, beratTotal = 0; const baris = [];
for (const [nama, k] of Object.entries(kunci)) {
  cp.execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', path.join(__dirname, 'rekaman', nama + '.mp3'), '-ac', '1', '-ar', '48000', tmp]);
  const x0 = A.bacaWav(tmp).kanal[0];
  [...WAJIB.map((g) => [g, true]), ...BERAT.map((g) => [g, false])].forEach(([[db, derau], wajib], gi) => {
    const g = Math.pow(10, db / 20), r = rng(7 + gi), x = new Float32Array(x0.length);
    for (let i = 0; i < x.length; i++) x[i] = x0[i] * g + (r() - 0.5) * 2 * derau;
    const sel = A.selaraskan(x, k.teks);
    const h = bandingkan(sel.kata.map((w) => ({ w: w.w, kalimat: w.kalimat, mulai: w.mulai })), k.asr);
    if (wajib) {
      percobaan++; kalimatTotal += h.geser.length; kalimatMeleset += h.geser.filter(([, v]) => Math.abs(v) > 0.3).length;
      if (!h.ok) { gagal++; baris.push(`GAGAL ${nama} gain=${db}dB derau=${derau}: ${h.alasan}`); }
      else if (!db && !derau) baris.push(`ok    ${nama} geser maks ${h.maks} dtk (${h.cocok}/${h.total} kata dicocokkan)`);
    } else { beratTotal++; if (!h.ok) beratGagal++; }
  });
}
try { fs.unlinkSync(tmp); } catch (e) {}
console.log(baris.join('\n'));
const persen = kalimatTotal ? (100 * kalimatMeleset / kalimatTotal) : 0;
console.log(`\nUJI WAJIB: kalimat bergeser >0,3 dtk: ${kalimatMeleset}/${kalimatTotal} (${persen.toFixed(1)}%); percobaan gagal: ${gagal}/${percobaan}`);
console.log(`UJI BERAT (informasi, derau setara lantai noise nyata): percobaan gagal ${beratGagal}/${beratTotal}`);
// lolos: tanpa percobaan wajib gagal, dan kalimat >0,3 dtk tidak lebih dari 3% (hasil v8.13.3: ±1,3%)
if (gagal > 0 || persen > 3) { console.log('TIDAK LOLOS'); process.exit(1); }
console.log('LOLOS');
