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
  const setelan = Object.assign({ suara: 'Puck', tempo: 1.08, suasana: 'auto', targetKata: 80, channel: 'Setengah Sadar', channelPendek: 'KSS' }, json(process.env.SETELAN, {}));
  const prof = require('./profil').ambil(setelan.profil);
  if (prof.nama !== 'satir' && (!topikMentah || !topik.judul || topik.judul === 'manual')) topik.judul = require('./profil').ideAcak(prof, Math.random() * 1e9);
  const id = 'v' + new Date(Date.now() + 7 * 3600e3).toISOString().slice(2, 16).replace(/[-:T]/g, '') + Math.random().toString(36).slice(2, 5);
  const dir = path.join(AKAR, 'keluaran', id); fs.mkdirSync(dir, { recursive: true });
  const log = (m) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0)}s] ${m}`);
  const T0 = Date.now();
  const tahap = async (nama, persen, pesan) => { log(`${nama} ${persen}% ${pesan || ''}`); await kirim.lapor({ job: jobId, id, tahap: nama, persen, pesan }); };

  try {
    // ---------------------------------------------------------- 1. naskah
    let hasil;
    if (UJI) {
      hasil = { naskah: json(fs.readFileSync(path.join(AKAR, 'contoh', prof.nama === 'benda' ? 'contoh-naskah-benda.json' : 'contoh-naskah.json'), 'utf8')), catatan: [], versiPrompt: 'uji', model: {}, fakta: '(uji lokal)', sensitif: false };
    } else {
      await tahap('naskah', 5, `Menulis 3 calon naskah (${prof.label}): ${topik.judul}`);
      const { buatNaskah } = require('./naskah');
      hasil = await buatNaskah(topik, setelan, (m) => kirim.lapor({ job: jobId, id, tahap: 'naskah', persen: 12, pesan: m }));
    }
    const naskah = hasil.naskah;
    console.log('---- NASKAH TERPILIH (' + (hasil.versiPrompt || '-') + ') ----\n' + naskah.kalimat.map((k, i) => `${i + 1}. [${k.adegan || '-'}] ${k.teks}`).join('\n') + '\n---- catatan: ' + (hasil.catatan || []).join('; '));
    fs.writeFileSync(path.join(dir, 'naskah.json'), JSON.stringify(hasil, null, 2));
    await tahap('suara', 30, `Naskah jadi (${naskah.kalimat.length} kalimat). ${prof.dialog ? 'Merekam dua suara (benda & kamu)' : 'Merekam suara narator ' + setelan.suara}`);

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
      if (prof.dialog) {
        // sketsa dua suara: benda (suara sesuai jenis benda) vs "kamu"
        const bendaUtama = String(naskah.benda || (((naskah.kalimat[0].arahan || {}).tokoh || [])[0] || {}).benda || 'galon').toLowerCase();
        const suaraB = (prof.suaraBenda || {})[bendaUtama] || 'Algieba', suaraM = setelan.suaraManusia || (prof.suaraKostum || {})[String(naskah.kostumManusia || '').toLowerCase()] || prof.suaraManusia || 'Zubenelgenubi';
        const baris = naskah.kalimat.map((k) => `${k.penutur === 'manusia' ? 'Kamu' : 'Benda'}: ${k.teks}`).join('\n');
        try { tts = await suara(baris, { penutur: [{ nama: 'Benda', suara: suaraB }, { nama: 'Kamu', suara: suaraM }] }); tts.duaSuara = true; console.log(`[suara] dua penutur: Benda=${suaraB}, Kamu=${suaraM}`); }
        catch (e) { console.warn('[suara] dua penutur gagal, pakai satu suara:', e.message); tts = await suara(teksKalimat.join('\n'), { suara: suaraB }); }
      }
      // tanpa kalimat petunjuk: model TTS kadang ikut membacakannya. Gaya diatur lewat isi naskah & pilihan suara.
      const gaya = setelan.gayaSuara || '';
      if (!tts) tts = await suara(teksKalimat.join('\n'), { suara: setelan.suara, gaya });
    }
    // pengaman: kalau suara jauh lebih panjang dari perkiraan (petunjuk ikut terbaca), rekam ulang tanpa petunjuk
    const kataTotal = teksKalimat.join(' ').split(/\s+/).length; const detikTts = tts.pcm.length / 2 / tts.rate;
    if (!UJI && detikTts > (kataTotal / 2.3) * 1.45 + 2) {
      console.warn(`[suara] ${detikTts.toFixed(1)} dtk untuk ${kataTotal} kata, terlalu panjang: rekam ulang tanpa petunjuk`);
      const { suara } = require('./gemini'); tts = await suara(teksKalimat.join('\n'), { suara: prof.dialog ? ((prof.suaraBenda || {})[String(naskah.benda || '').toLowerCase()] || 'Algieba') : setelan.suara });
    }
    const nar = audio.olahNarasi(tts.pcm, tts.rate, teksKalimat, { dir, tempo: UJI ? 1.0 : setelan.tempo });
    log(`narasi ${nar.waktu.durasi.toFixed(1)} dtk, ${nar.waktu.kata.length} kata`);

    // ---------------------------------------------------------- 3. storyboard
    const story = sb.bangun(naskah, nar.waktu, { id, channel: prof.channel || setelan.channel, channelPendek: setelan.channelPendek, profil: prof.nama, label: prof.label, gayaHook: prof.gayaHook, warnaLabel: prof.warnaLabel, dialog: !!prof.dialog, templatBoleh: prof.templat, waktu: prof.waktu, filter: prof.filter, chipHook: prof.chipHook, kostumManusia: naskah.kostumManusia, benih: Math.floor(Math.random() * 1e6) });
    fs.writeFileSync(path.join(dir, 'story.json'), JSON.stringify(story));
    await tahap('musik', 40, `Storyboard ${story.adegan.length} adegan, ${story.durasi.toFixed(1)} dtk. Menyusun musik & efek suara`);

    // ---------------------------------------------------------- 4. musik + campur
    const suasana = prof.suasana ? prof.suasana : setelan.suasana && setelan.suasana !== 'auto' ? setelan.suasana : (audio.GAYA[naskah.suasana] ? naskah.suasana : 'santai_ironis');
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
      id, job: jobId, profil: prof.nama, dibuat: new Date().toISOString(), topik, judul: naskah.judul, judulSampul: naskah.judulSampul, caption: naskah.caption, tagar: naskah.tagar,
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

    if (prof.nama !== 'satir') {
      // uji gaya: lapor dulu (supaya Worker kenal videonya), lalu kirim video + tombol penilaian
      await kirim.lapor({ job: jobId, id, tahap: 'selesai', persen: 100, pesan: 'Video uji gaya terkirim ke Telegram', video: meta });
      const tombol = [[{ text: '👎 Jelek (hapus)', callback_data: 'g:jelek:' + id }, { text: '🔁 Revisi', callback_data: 'g:revisi:' + id }], [{ text: '✅ Terima gaya ini', callback_data: 'g:terima:' + id }]];
      const teks = `🧪 <b>Uji gaya: ${kirim.esc(prof.label)}</b>\n${kirim.esc(meta.judul)}\n💡 ${kirim.esc(topik.judul)}\n⏱ ${meta.durasi} dtk\n\n👎 hapus • 🔁 buat ulang dengan naskah baru • ✅ terima`;
      const r = await kirim.kirimTelegram({ video: fileVideo, sampul: fileSampul, teks, tombol });
      if (!r) await kirim.pesanTelegram(teks + '\n(video gagal dikirim ke Telegram, tonton di studio)', tombol);
      log('SELESAI (uji gaya)');
      return;
    }
    await kirim.pesanTelegram(`✅ <b>Video siap disetujui</b>\n${kirim.esc(meta.judul)}\n⏱ ${meta.durasi} dtk • 🎵 ${kirim.esc(suasana.replace('_', ' '))}${meta.sensitif ? '\n⚠️ Topik sensitif: periksa dulu sebelum disetujui' : ''}\n\nBuka studio → Antrean untuk menonton & menyetujui.`);
    await kirim.lapor({ job: jobId, id, tahap: 'selesai', persen: 100, pesan: 'Video siap disetujui', video: meta });
    log('SELESAI');
  } catch (e) {
    console.error(e);
    const ramah = require('./gemini').pesanRamah(e);
    await kirim.lapor({ job: jobId, id, tahap: 'gagal', persen: 100, pesan: ramah.slice(0, 400) });
    await kirim.pesanTelegram(`❌ Produksi gagal\n${kirim.esc(ramah.slice(0, 600))}\n\nTopik: ${kirim.esc(topik.judul)}`);
    process.exit(1);
  }
}

main();
