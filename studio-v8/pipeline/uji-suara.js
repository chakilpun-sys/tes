'use strict';
/** Bandingkan suara narator tanpa membuat video. Workflow Produksi, mode=naskah, setelan {"profil":"senter","ujiSuara":["Charon","Algenib"],"naskahFile":"contoh/..."}. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'); const AKAR = path.join(__dirname, '..');
module.exports = async function (setelan) {
  const prof = require('./profil').ambil(setelan.profil || 'senter'); require('./akun').pakaiKunciGemini(prof.nama);
  const n = require('./naskah-manual').dariTeks(fs.readFileSync(require('./isi').jalur(setelan.naskahFile), 'utf8'), prof).naskah; const dir = path.join(AKAR, 'keluaran', 'uji-suara'); fs.mkdirSync(dir, { recursive: true });
  let baik = 0; for (const [i, v] of setelan.ujiSuara.entries()) {
    try {
      const t = await require('./suara-senter').rekam(n.kalimat, { suara: v }); const raw = path.join(dir, 'a.raw'), mp3 = path.join(dir, `Suara ${i + 1} ${v}.mp3`); fs.writeFileSync(raw, t.pcm);
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 's16le', '-ar', String(t.rate), '-ac', '1', '-i', raw, '-af', 'loudnorm=I=-16:TP=-1.5', '-b:a', '96k', mp3]);
      console.log(`[uji-suara] ${v}: ${(t.pcm.length / 2 / t.rate).toFixed(1)} dtk, ${t.bagian} bagian arahan, ${t.potong} potong audio`);
      fs.copyFileSync(mp3, path.join(dir, `Suara ${i + 1} ${v}.mp4`)); // ikut tersimpan sebagai artefak
      const fd = new FormData(); fd.append('chat_id', process.env.TELEGRAM_CHAT_ID || ''); fd.append('title', `Suara ${i + 1} (${v})`); fd.append('performer', 'Uji narator Senter'); fd.append('audio', new Blob([fs.readFileSync(mp3)], { type: 'audio/mpeg' }), path.basename(mp3));
      const r = await (await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendAudio`, { method: 'POST', body: fd })).json(); console.log(`[uji-suara] telegram ${r.ok ? 'terkirim' : 'GAGAL ' + r.description}`); baik++;
    } catch (e) { console.log(`[uji-suara] ${v} GAGAL: ${e.message}`); }
  }
  if (!baik) process.exitCode = 1;
};
