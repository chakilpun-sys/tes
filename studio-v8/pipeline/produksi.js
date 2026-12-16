#!/usr/bin/env node
/**
 * Studio v8 — pipeline/produksi.js
 * Satu video dari topik sampai siap disetujui:
 *   riset → 3 calon naskah → editor/sutradara → suara Gemini → selaraskan & pangkas jeda
 *   → storyboard → musik + SFX + campur → render 1080p → sampul → unggah gudang → Telegram + lapor Worker
 *
 * Masukan (env, diisi workflow): JOB_ID, TOPIK (JSON), SETELAN (JSON)
 * Uji lokal tanpa kunci apa pun:  node pipeline/produksi.js --uji
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const audio = require('./audio');
const sb = require('./storyboard');
const { muatMesin, renderVideo, renderSampul } = require('./render');
const kirim = require('./kirim');

const AKAR = path.join(__dirname, '..');
const UJI = process.argv.includes('--uji');
const json = (s, b) => { try { return s ? JSON.parse(s) : b; } catch (e) { return b; } };

async function main() {
  const jobId = process.env.JOB_ID || 'lokal-' + Date.now().toString(36);
  const topikMentah = (process.env.TOPIK || '').trim();
  const topik = json(topikMentah, null) || (topikMentah ? { judul: topikMentah } : { judul: 'Bitcoin anjlok, pejabat minta rakyat sabar', ringkas: 'Contoh uji' });
  const setelan = Object.assign({ suara: 'Puck', tempo: 1.08, suasana: 'auto', targetKata: 80, channel: 'Kabar Setengah Sadar', channelPendek: 'KSS' }, json(process.env.SETELAN, {}));
  const id = 'v' + new Date(Date.now() + 7 * 3600e3).toISOString().slice(2, 16).replace(/[-:T]/g, '') + Math.random().toString(36).slice(2, 5);
  const dir = path.join(AKAR, 'keluaran', id); fs.mkdirSync(dir, { recursive: true });
  const log = (m) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0)}s] ${m}`);
  const T0 = Date.now();
  const tahap = async (nama, persen, pesan) => { log(`${nama} ${persen}% ${pesan || ''}`); await kirim.lapor({ job: jobId, id, tahap: nama, persen, pesan }); };

  try {
    // ---------------------------------------------------------- 1. naskah
    let hasil;
    if (UJI) {
      hasil = { naskah: json(fs.readFileSync(path.join(AKAR, 'contoh', 'contoh-naskah.json'), 'utf8')), catatan: [], versiPrompt: 'uji', model: {}, fakta: '(uji lokal)', sensitif: false };
    } else {
      await tahap('naskah', 5, 'Riset fakta & menulis naskah');
      const { buatNaskah } = require('./naskah');
      hasil = await buatNaskah(topik, setelan, (m) => kirim.lapor({ job: jobId, id, tahap: 'naskah', persen: 12, pesan: m }));
    }
    const naskah = hasil.naskah;
    console.log('---- NASKAH TERPILIH (' + (hasil.versiPrompt || '-') + ') ----\n' + naskah.kalimat.map((k, i) => `${i + 1}. [${k.adegan || '-'}] ${k.teks}`).join('\n') + '\n---- catatan: ' + (hasil.catatan || []).join('; '));
    fs.writeFileSync(path.join(dir, 'naskah.json'), JSON.stringify(hasil, null, 2));
    await tahap('suara', 30, `Naskah jadi (${naskah.kalimat.length} kalimat). Merekam suara narator ${setelan.suara}`);

    // ---------------------------------------------------------- 2. suara
    const teksKalimat = naskah.kalimat.map((k) => k.teks);
    let tts;
    if (UJI) {
      const f = path.join(dir, 'espeak.wav');
      execFileSync('espeak-ng', ['-v', 'id', '-s', '165', '-g', '6', '-w', f, teksKalimat.join(' ')]);
      const w = audio.bacaWav(f); const pcm = Buffer.alloc(w.kanal[0].length * 2); w.kanal[0].forEach((v, i) => pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), i * 2));
      tts = { pcm, rate: w.sr };
    } else {
      const { suara } = require('./gemini');
      // tanpa kalimat petunjuk: model TTS kadang ikut membacakannya. Gaya diatur lewat isi naskah & pilihan suara.
      const gaya = setelan.gayaSuara || '';
      tts = await suara(teksKalimat.join('\n'), { suara: setelan.suara, gaya });
    }
    // pengaman: kalau suara jauh lebih panjang dari perkiraan (petunjuk ikut terbaca), rekam ulang tanpa petunjuk
    const kataTotal = teksKalimat.join(' ').split(/\s+/).length; const detikTts = tts.pcm.length / 2 / tts.rate;
    if (!UJI && detikTts > (kataTotal / 2.3) * 1.45 + 2) {
      console.warn(`[suara] ${detikTts.toFixed(1)} dtk untuk ${kataTotal} kata, terlalu panjang: rekam ulang tanpa petunjuk`);
      const { suara } = require('./gemini'); tts = await suara(teksKalimat.join('\n'), { suara: setelan.suara });
    }
    const nar = audio.olahNarasi(tts.pcm, tts.rate, teksKalimat, { dir, tempo: UJI ? 1.0 : setelan.tempo });
    log(`narasi ${nar.waktu.durasi.toFixed(1)} dtk, ${nar.waktu.kata.length} kata`);

    // ---------------------------------------------------------- 3. storyboard
    const story = sb.bangun(naskah, nar.waktu, { id, channel: setelan.channel, channelPendek: setelan.channelPendek, benih: Math.floor(Math.random() * 1e6) });
    fs.writeFileSync(path.join(dir, 'story.json'), JSON.stringify(story));
    await tahap('musik', 40, `Storyboard ${story.adegan.length} adegan, ${story.durasi.toFixed(1)} dtk. Menyusun musik & efek suara`);

    // ---------------------------------------------------------- 4. musik + campur
    const suasana = setelan.suasana && setelan.suasana !== 'auto' ? setelan.suasana : (audio.GAYA[naskah.suasana] ? naskah.suasana : 'santai_ironis');
    const bgmDir = path.join(AKAR, 'aset', 'bgm');
    const daftarMp3 = fs.existsSync(bgmDir) ? fs.readdirSync(bgmDir).filter((f) => /\.(mp3|m4a|ogg|wav)$/i.test(f)) : [];
    const cocok = daftarMp3.filter((f) => f.toLowerCase().includes(suasana.split('_')[0]));
    let bgm, sumberBgm;
    if (setelan.bgm !== 'sintetis' && (cocok.length || daftarMp3.length)) { const pilih = (cocok.length ? cocok : daftarMp3)[Math.floor(Math.random() * (cocok.length || daftarMp3.length))]; bgm = audio.musikDariFile(path.join(bgmDir, pilih), story.durasi, dir); sumberBgm = pilih; }
    else { bgm = audio.buatMusik(story.durasi, suasana, Math.floor(Math.random() * 1e5)); sumberBgm = 'sintetis:' + suasana; }
    const fileAudio = path.join(dir, 'audio.wav');
    audio.campur({ narasi: nar.y, bgm, sfx: story.efekSuara, durasi: story.durasi, keluar: fileAudio, dir, volBgm: setelan.volBgm ?? 0.3 });

    // ---------------------------------------------------------- 5. render
    await tahap('render', 50, 'Render video 1080p');
    const M = muatMesin();
    const fileVideo = path.join(dir, `${id}.mp4`);
    let terakhir = 0;
    const r = await renderVideo(M, story, fileVideo, fileAudio, (p) => { const pr = 50 + Math.round(p * 40); if (pr - terakhir >= 8) { terakhir = pr; kirim.lapor({ job: jobId, id, tahap: 'render', persen: pr, pesan: `Render ${Math.round(p * 100)}%` }); } });
    log(`render ${r.frame} frame dalam ${r.detik.toFixed(0)} dtk`);
    const fileSampul = path.join(dir, `${id}.jpg`);
    renderSampul(M, story, fileSampul);

    // ---------------------------------------------------------- 6. metadata
    const meta = {
      id, job: jobId, dibuat: new Date().toISOString(), topik, judul: naskah.judul, judulSampul: naskah.judulSampul, caption: naskah.caption, tagar: naskah.tagar,
      durasi: Math.round(story.durasi * 10) / 10, adegan: story.adegan.map((a) => a.templat), suasana, bgm: sumberBgm, suara: setelan.suara,
      versiNaskah: `${hasil.versiPrompt}|${(hasil.model && hasil.model.sutradara) || '-'}`, sensitif: !!hasil.sensitif, naskah: naskah.kalimat.map((k) => k.teks), catatan: hasil.catatan
    };
    fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify(meta, null, 2));
    const ukuranMb = fs.statSync(fileVideo).size / 1048576;

    if ((UJI && !process.argv.includes('--unggah')) || !process.env.GITHUB_TOKEN) { log(`SELESAI (lokal): ${fileVideo} (${ukuranMb.toFixed(1)} MB)`); return; }

    // ---------------------------------------------------------- 7. unggah & kabari
    await tahap('unggah', 93, `Mengunggah ke gudang (${ukuranMb.toFixed(1)} MB)`);
    const repo = process.env.GITHUB_REPOSITORY;
    const rilis = await kirim.rilisGudang(repo);
    const aMp4 = await kirim.unggahAset(repo, rilis, fileVideo, `${id}.mp4`, 'video/mp4');
    const aJpg = await kirim.unggahAset(repo, rilis, fileSampul, `${id}.jpg`, 'image/jpeg');
    const aJson = await kirim.unggahAset(repo, rilis, path.join(dir, `${id}.json`), `${id}.json`, 'application/json');
    meta.aset = { mp4: aMp4, jpg: aJpg, json: { id: aJson.id }, rilis: rilis.id };

    const teks = `🎬 <b>${kirim.esc(meta.judul)}</b>\n⏱ ${meta.durasi} dtk • 🎵 ${kirim.esc(suasana)}${meta.sensitif ? '\n⚠️ <b>Topik sensitif</b> — periksa dulu sebelum disetujui' : ''}\n\n${kirim.esc(meta.caption)}\n\n<code>${id}</code>`;
    const tg = await kirim.kirimTelegram({ video: fileVideo, sampul: fileSampul, teks, tombol: [[{ text: '✅ Setujui', callback_data: `ok:${id}` }, { text: '🔁 Buat ulang', callback_data: `ulang:${id}` }], [{ text: '🗑 Hapus', callback_data: `hapus:${id}` }]] });
    meta.telegram = tg ? { pesan: tg.message_id, fileId: tg.video && tg.video.file_id } : null;
    await kirim.lapor({ job: jobId, id, tahap: 'selesai', persen: 100, pesan: 'Video siap disetujui', video: meta });
    log('SELESAI');
  } catch (e) {
    console.error(e);
    await kirim.lapor({ job: jobId, id, tahap: 'gagal', persen: 100, pesan: String(e.message || e).slice(0, 400) });
    await kirim.pesanTelegram(`❌ Produksi gagal\n<code>${kirim.esc(String(e.message || e).slice(0, 600))}</code>\n\nTopik: ${kirim.esc(topik.judul)}`);
    process.exit(1);
  }
}

main();
