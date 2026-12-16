/**
 * Studio v8 — pipeline/contoh.js
 * Membuat contoh untuk tombol "▶ Dengar" di Setelan:
 *  - musik: cuplikan 24 dtk tiap suasana (sintetis, tanpa kuota)
 *  - suara: 1 kalimat contoh per suara narator (1 kuota TTS per suara, sekali saja)
 * Hasil disimpan di studio-v8/contoh/dengar/ (mp3 + indeks.json), lalu di-commit oleh workflow.
 * Berhenti dengan rapi saat kuota habis; jalankan lagi besok untuk melanjutkan.
 *
 * env: GEMINI_API_KEY (diisi dari secret GEMINI_API_KEY_CONTOH), JENIS (semua|musik|suara), MAKS (jumlah suara per jalan)
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const audio = require('./audio');
const gemini = require('./gemini');

const DIR = path.join(__dirname, '..', 'contoh', 'dengar');
const TMP = path.join(__dirname, '..', 'keluaran', 'contoh');
const FILE_INDEKS = path.join(DIR, 'indeks.json');
// urutan sama dengan pilihan di Setelan
const SUARA = ['Puck', 'Charon', 'Kore', 'Fenrir', 'Aoede', 'Zephyr', 'Leda', 'Orus', 'Enceladus', 'Iapetus', 'Umbriel', 'Algieba', 'Despina', 'Erinome', 'Algenib', 'Rasalgethi', 'Laomedeia', 'Achernar', 'Alnilam', 'Schedar', 'Gacrux', 'Pulcherrima', 'Achird', 'Zubenelgenubi', 'Vindemiatrix', 'Sadachbia', 'Sadaltager', 'Sulafat', 'Callirrhoe', 'Autonoe'];
const KALIMAT = 'Kabar terbaru hari ini! Harga cabai naik lagi, katanya sih karena cuaca. Tapi anehnya, harga gorengan di warung tetap sama… cuma ukurannya yang makin mengecil. Pertanyaannya: siapa yang sebenarnya sedang diet? Kita, atau tahu isinya? Sampai jumpa di kabar setengah sadar berikutnya.';
const ENV_HZ = 25; // resolusi amplop untuk merunduknya musik di HP

const ff = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
const sidik = (f) => require('crypto').createHash('sha1').update(fs.readFileSync(f)).digest('hex').slice(0, 10);
const puncak = (arrs) => { let p = 0; for (const a of arrs) for (let i = 0; i < a.length; i++) { const v = Math.abs(a[i]); if (v > p) p = v; } return p || 1; };

/** Simpan Float32 kanal → mp3, dinormalisasi ke puncak 0.95. Kembali skala agar HP bisa mengembalikan level aslinya. */
function keMp3(kanal, nama, kbps) {
  const p = puncak(kanal); const k = 0.95 / p;
  const sk = kanal.map((a) => { const b = new Float32Array(a.length); for (let i = 0; i < a.length; i++) b[i] = a[i] * k; return b; });
  const wav = path.join(TMP, nama + '.wav'); audio.tulisWav(wav, sk);
  const out = path.join(DIR, nama + '.mp3');
  ff(['-i', wav, '-codec:a', 'libmp3lame', '-b:a', kbps + 'k', out]);
  return { file: nama + '.mp3', skala: +(p / 0.95).toFixed(4), v: sidik(out) };
}

function amplop(x) {
  // puncak per 40 ms dengan pelepasan 300 ms, kira-kira sama dengan merunduknya musik di campur()
  const hop = Math.round(audio.SR / ENV_HZ); const out = []; let e = 0; const aR = Math.exp(-1 / (0.3 * ENV_HZ));
  for (let i = 0; i + hop <= x.length; i += hop) { let m = 0; for (let j = 0; j < hop; j++) m = Math.max(m, Math.abs(x[i + j])); e = m > e ? m : aR * e + (1 - aR) * m; out.push(+e.toFixed(2)); }
  return out;
}

function buatContohMusik(indeks) {
  indeks.musik = indeks.musik || {};
  for (const nama of Object.keys(audio.GAYA)) {
    if (indeks.musik[nama] && fs.existsSync(path.join(DIR, indeks.musik[nama].file))) continue;
    const dur = 24; const [L, R] = audio.buatMusik(dur, nama, 7);
    const n = Math.floor(dur * audio.SR); const fade = Math.floor(1.5 * audio.SR);
    const l = L.slice(0, n), r = R.slice(0, n);
    for (let i = 0; i < fade; i++) { const g = i / fade; l[n - 1 - i] *= g; r[n - 1 - i] *= g; } // HP memudarkan sendiri di akhir narasi
    indeks.musik[nama] = { ...keMp3([l, r], 'musik-' + nama, 112), durasi: dur };
    console.log('🎵 musik', nama);
  }
}

async function buatContohSuara(indeks, maks) {
  indeks.suara = indeks.suara || {};
  let baru = 0, alasan = '';
  for (const nama of SUARA) {
    if (baru >= maks) { alasan = 'batas per jalan'; break; }
    if (indeks.suara[nama] && fs.existsSync(path.join(DIR, indeks.suara[nama].file))) continue;
    let tts;
    try { tts = await gemini.suara(KALIMAT, { suara: nama }); }
    catch (e) {
      alasan = gemini.pesanRamah(e); console.warn('⛔', nama, e.message);
      if (/429|kuota|quota|RESOURCE_EXHAUSTED/i.test(e.message + alasan)) break; // kuota habis: lanjut besok
      continue;
    }
    // olahan sama dengan produksi (EQ + kompresor), tempo asli 1.0 — kecepatan diatur di HP
    const mentah = path.join(TMP, 'tts-' + nama + '.wav'), bersih = path.join(TMP, 'bersih-' + nama + '.wav');
    audio.pcmKeWav(tts.pcm, tts.rate, mentah);
    ff(['-i', mentah, '-af', `aresample=${audio.SR},highpass=f=70,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3500:t=q:w=1.2:g=3,acompressor=threshold=-20dB:ratio=3:attack=5:release=90:makeup=2,silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse`, '-ac', '1', '-ar', String(audio.SR), bersih]);
    const x = audio.bacaWav(bersih).kanal[0];
    const info = keMp3([x], 'suara-' + nama, 64);
    // amplop dihitung pada level asli (sebelum dinormalisasi)
    indeks.suara[nama] = { ...info, durasi: +(x.length / audio.SR).toFixed(2), model: tts.model, env: amplop(x), envHz: ENV_HZ, dibuat: new Date().toISOString() };
    baru++; console.log('🎙️ suara', nama, indeks.suara[nama].durasi + ' dtk', tts.model);
    fs.writeFileSync(FILE_INDEKS, JSON.stringify(indeks)); // simpan tiap suara, kalau mesin berhenti di tengah tidak hilang
  }
  return { baru, alasan };
}

(async () => {
  fs.mkdirSync(DIR, { recursive: true }); fs.mkdirSync(TMP, { recursive: true });
  const indeks = fs.existsSync(FILE_INDEKS) ? JSON.parse(fs.readFileSync(FILE_INDEKS, 'utf8')) : {};
  indeks.kalimat = KALIMAT; indeks.urutan = SUARA;
  const jenis = process.env.JENIS || 'semua'; const maks = Math.max(1, Number(process.env.MAKS) || 10);
  if (jenis !== 'suara') buatContohMusik(indeks);
  let hasil = { baru: 0, alasan: '' };
  if (jenis !== 'musik') {
    if (!process.env.GEMINI_API_KEY) hasil.alasan = 'secret GEMINI_API_KEY_CONTOH belum diisi';
    else hasil = await buatContohSuara(indeks, maks);
  }
  indeks.diubah = new Date().toISOString();
  fs.writeFileSync(FILE_INDEKS, JSON.stringify(indeks));
  const ada = SUARA.filter((s) => indeks.suara && indeks.suara[s]).length;
  const ringkas = `🎙️ Contoh suara: +${hasil.baru} baru, total ${ada}/${SUARA.length}` + (ada < SUARA.length && hasil.alasan ? `\nBerhenti: ${hasil.alasan}${/kuota/i.test(hasil.alasan) ? ' Lanjutkan besok dari Setelan.' : ''}` : '') + `\n🎵 Contoh musik: ${Object.keys(indeks.musik || {}).length} suasana`;
  console.log(ringkas);
  fs.writeFileSync(path.join(TMP, 'ringkas.txt'), ringkas);
  try { if (process.env.TELEGRAM_BOT_TOKEN) await require('./kirim').pesanTelegram(ringkas); } catch (e) { console.warn('telegram', e.message); }
})().catch((e) => { console.error(e); process.exit(1); });
