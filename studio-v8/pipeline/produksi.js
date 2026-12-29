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

/**
 * Irama narator Satir (pilihan pemilik 24 Des 2026, contoh ke-3): tiap kalimat diberi napas dan ada jeda sebelum kalimat terakhir.
 * Sebelumnya jeda antar kalimat dipotong jadi 0,16 dtk dan suara dipercepat 8%; penonton merasa "eh, apa tadi".
 * Jeda asli rekaman dibiarkan (dibatasi 0,8 dtk); tambahannya disisipkan di hening yang benar-benar ada, sesudah waktu kata dari pengenal suara (cara cerita keluarga), supaya tidak memotong kata.
 */
const IRAMA_SATIR = { jedaKalimat: 0.8, jedaDalam: 0.8 };
const celahSatir = (n, loop) => ({ jedaTitik: 0.45, kalimat: [...Array.from({ length: n }, (_, i) => ({ celah: i === n - 1 ? (loop ? 0.7 : 0.85) : 0.52 })), ...(loop ? [{ celah: 0.3 }] : [])] });

/** Tempat, kejanggalan, dan akhir cerita Sorot Misteri (untuk pemilih topik berikutnya). */
const ceritaLabel = (hasil, topik) => { const T = require('./topik-sorot'), l = hasil.cerita || T.labelId(topik.ideId); return l ? T.ringkas(l) : null; };

async function main() {
  const jobId = process.env.JOB_ID || 'lokal-' + Date.now().toString(36);
  const topikMentah = (process.env.TOPIK || '').trim();
  const topik = json(topikMentah, null) || (topikMentah ? { judul: topikMentah } : { judul: 'Bitcoin anjlok, pejabat minta rakyat sabar', ringkas: 'Contoh uji' });
  const setelan = Object.assign({ suara: 'Puck', tempo: 0.93, suasana: 'auto', targetKata: 65, channel: 'Setengah Sadar', channelPendek: 'KSS' }, json(process.env.SETELAN, {}));
  const prof = require('./profil').ambil(setelan.profil);
  if (require('./akun').pakaiKunciGemini(prof.nama)) console.log('[akun] memakai kunci Gemini milik ' + prof.channel);
  // episode seri bertanggal (Worker mengirim id dan tanggalnya saja): isi dan judulnya tidak boleh muncul di catatan Actions, yang terbuka untuk umum
  const seriTgl = !UJI && prof.penulis === 'keluarga' && !!setelan.seriTanggal && !!topik.ideId && !topik.judul; if (seriTgl) topik.judul = `episode seri ${topik.ideId}`;
  // ide atau naskah pemilik (tab Buat): dari Worker hanya nomornya, isinya diambil sendiri dan tidak pernah muncul di catatan Actions (tulisan.js)
  const TL = !UJI && setelan.tulisan ? require('./tulisan') : null; let tulisan = null; if (TL) { topik.judul = 'tulisan pemilik'; TL.bungkam(() => TL.rahasiaDari(tulisan)); }
  const cariIde = !UJI && (['senter', '3d'].includes(prof.nama) || (prof.ceritaSatir && !setelan.naskahFile)) && (!topikMentah || !topik.judul || topik.judul === 'manual'); if (cariIde) topik.judul = ''; // ide dipilih di dalam tahap naskah: yang belum dipakai, atau ide baru
  if (!cariIde && prof.nama !== 'satir' && (!topikMentah || !topik.judul || topik.judul === 'manual')) topik.judul = require('./profil').ideAcak(prof, Math.random() * 1e9);
  const kal = require('./kalender-musim'), tayang = kal.perkiraanTayang({ jamPosting: (setelan.jadwal || {}).jam, antre: (setelan.jadwal || {}).antre }); // topik musiman dipilih menurut hari TAYANG, bukan hari dibuat
  // MODE KESEHARIAN (satir "berita kebiasaan"): tanpa berita; ide dari bank (yang belum dipakai) atau ketikan pemilik
  if (prof.nama === 'satir' && (setelan.sumber === 'keseharian' || topik.keseharian)) {
    const kh = require('./ide-keseharian');
    topik.keseharian = true;
    if (!topik.judul || topik.judul === 'manual') { const ide = await kh.pilihIdeSegar({ dipakai: setelan.ideDipakai || [], tayang, log: console.log, benih: parseInt(require('crypto').createHash('sha1').update(jobId).digest('hex').slice(0, 8), 16) / 2 ** 32 /* job yang diulang mendapat ide yang sama */ }); topik.judul = ide.ide; topik.ideId = ide.id; if (ide.musim) topik.musim = kal.meta(ide.musim, tayang); }
    topik.ringkas = topik.ringkas || 'Kebiasaan sehari-hari';
  }
  const id = 'v' + new Date(Date.now() + 7 * 3600e3).toISOString().slice(2, 16).replace(/[-:T]/g, '') + Math.random().toString(36).slice(2, 5);
  const dir = path.join(AKAR, 'keluaran', id); fs.mkdirSync(dir, { recursive: true });
  const log = (m) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0)}s] ${m}`);
  const T0 = Date.now(); const contoh = prof.nama === 'satir' && setelan.contoh === true; if (contoh) kirim.lapor = async () => {}; // contoh Satir untuk dinilai pemilik: tidak masuk antrean dan tidak pernah terposting
  const tahap = async (nama, persen, pesan) => { log(`${nama} ${persen}% ${pesan || ''}`); await kirim.lapor({ job: jobId, id, tahap: nama, persen, pesan }); };

  try {
    // ---------------------------------------------------------- 1. naskah
    let hasil;
    // Senter: bagian series yang sedang berjalan, lalu stok cerita siap pakai; habis = penulis otomatis (giliran-sorot.js)
    const STK = require('./stok-senter'); let stok = null;
    if (cariIde && prof.nama === 'senter' && !setelan.naskahFile && !topik.seriId) { const b = STK.berikutnya(setelan.ideDipakai || []); if (b) { stok = b.cerita; setelan.naskahFile = `contoh/naskah-manual-${stok.berkas}.txt`; topik.judul = stok.judul.split(' | ')[0]; topik.ideId = stok.id; log(`stok cerita: ${stok.id}, sisa ${b.sisa}`); if (b.sisa === STK.BATAS_INGAT || b.sisa === 3 || b.sisa === 0) await kirim.pesanTelegram(`📚 <b>Sorot Misteri</b>: stok cerita tinggal <b>${b.sisa}</b>. Buka chat Claude dan bilang "tambah stok".`).catch(() => {}); } }
    else if (prof.nama === 'senter' && !setelan.naskahFile && !UJI && STK.STOK.some((x) => x.id === topik.ideId)) { stok = STK.STOK.find((x) => x.id === topik.ideId); setelan.naskahFile = `contoh/naskah-manual-${stok.berkas}.txt`; } // tombol Revisi pada cerita stok: naskah yang sama, suara baru
    else if (prof.nama === 'senter' && setelan.naskahFile) { stok = STK.cari(setelan.naskahFile) || null; if (stok && !topik.ideId) topik.ideId = stok.id; }
    // Keluarga Karin: episode tulisan tangan yang belum tayang dulu, sesudah habis penulis otomatis
    if (cariIde && prof.penulis === 'keluarga' && !setelan.naskahFile && setelan.stok !== false) {
      const SK = require('./stok-keluarga'), b = SK.berikutnya(setelan.ideDipakai || [], tayang ? kal.aktif(tayang) : []);
      if (b) { setelan.naskahFile = b.cerita.naskahFile; topik.ideId = b.cerita.id; topik.judul = JSON.parse(fs.readFileSync(require('./isi').jalur(b.cerita.naskahFile), 'utf8')).judul.split(' | ')[0]; log(`stok episode: ${b.cerita.id}, sisa ${b.sisa}`);
        if (SK.BATAS_INGAT.includes(b.sisa)) await kirim.pesanTelegram(`📚 <b>Keluarga Karin</b>: stok episode tulisan tangan tinggal <b>${b.sisa}</b>. ${b.sisa ? 'Sesudah habis,' : 'Mulai besok'} ceritanya ditulis mesin. Yang belum rapi tetap jadi video, tapi menunggu kamu menekan Terima.`).catch(() => {}); }
    }
    if (UJI) {
      hasil = { naskah: json(fs.readFileSync(prof.renderer === '3d' && require('./film-khusus').bernama(setelan.naskahFile) ? require('./isi').jalur(setelan.naskahFile) /* uji mesin episode khusus */ : path.join(AKAR, 'contoh', prof.ceritaSatir ? 'contoh-naskah-satir-cerita.json' : prof.renderer === '3d' ? 'contoh-naskah-3d.json' : prof.nama === 'senter' ? 'contoh-naskah-senter.json' : prof.nama === 'bayang' ? 'contoh-naskah-bayang.json' : prof.nama === 'benda' ? 'contoh-naskah-benda.json' : 'contoh-naskah.json'), 'utf8')), catatan: [], versiPrompt: 'uji', model: {}, fakta: '(uji lokal)', sensitif: false };
    } else if (TL) {
      await tahap('naskah', 5, 'Memakai naskah yang kamu setujui'); tulisan = await TL.ambil(setelan.tulisan); if (tulisan.job !== jobId) throw new Error('Naskah ini sudah dibatalkan atau dibuat lewat pekerjaan lain.');
      hasil = await TL.siapkan(tulisan, setelan, { jobId }); const b = tulisan.berita; Object.assign(topik, { judul: b ? b.judul : hasil.naskah.judul.replace(/ \| .*$/, ''), ...(b ? { ringkas: b.ringkas, link: b.link } : {}) });
    } else {
      const fCache = path.join(AKAR, '.cache', `naskah-${String(jobId).replace(/[^\w-]/g, '_')}.json`);
      let dariCache = null; try { dariCache = JSON.parse(fs.readFileSync(fCache, 'utf8')); } catch (e) { /* belum ada */ }
      if (prof.ceritaSatir && !setelan.naskahFile) { // penulis otomatis Satir cerita: karangan tangan yang belum tayang dulu, sesudah habis ditulis mesin
        await tahap('naskah', 5, 'Menyiapkan naskah satir cerita'); if (dariCache && dariCache.naskah && dariCache.naskah.ceritaSatir) { log('naskah dipakai ulang dari simpanan job ini'); hasil = dariCache; } else {
          if (!require('./isi').baca('stok/ide-satir-cerita.json', null)) throw new Error('Bank ide Satir cerita tidak terbaca dari repo privat, jadi tidak ditulis: cerita yang sudah tayang bisa terulang.');
          const x = await require('./penulis-satir-cerita').siapkan({ topik, setelan, tayang, benih: parseInt(require('crypto').createHash('sha1').update(jobId).digest('hex').slice(0, 8), 16) / 2 ** 32, log }), m = x.ide.musim;
          hasil = { naskah: x.naskah, catatan: x.catatan, versiPrompt: 'satir-cerita' + (x.model === 'karangan' ? '-tangan' : ''), model: { sutradara: x.model }, sensitif: false, nilai: x.nilai, cerita: x.cerita, sisaKarangan: x.sisaKarangan, topik: { judul: x.ide.judul, ideId: x.ide.id, ...(m ? { musim: kal.meta(m, tayang) } : {}) } };
          try { fs.mkdirSync(path.dirname(fCache), { recursive: true }); fs.writeFileSync(fCache, JSON.stringify(hasil)); } catch (e) { /* abaikan */ }
        }
        Object.assign(topik, { ...hasil.topik, judul: topik.judul || hasil.topik.judul });
      } else if (prof.ceritaSatir) {
        await tahap('naskah', 5, 'Memakai naskah satir cerita yang sudah jadi'); const n = JSON.parse(fs.readFileSync(require('./isi').jalur(setelan.naskahFile || prof.naskahBawaan), 'utf8')); require('./cerita-satir').periksa(n); hasil = { naskah: n, catatan: [], versiPrompt: 'satir-cerita', model: {}, sensitif: false };
      } else if (setelan.naskahFile && prof.renderer === '3d') {
        const fNas = require('./isi').jalur(setelan.naskahFile); if (!fNas.startsWith(AKAR + path.sep)) throw new Error('naskahFile harus berada di dalam folder studio-v8');
        await tahap('naskah', 5, 'Memakai naskah 3D yang sudah jadi'); hasil = { naskah: JSON.parse(fs.readFileSync(fNas, 'utf8')), catatan: [], versiPrompt: 'manual', model: {}, sensitif: false }; if (hasil.naskah.ideId && !topik.ideId) topik.ideId = hasil.naskah.ideId; // cerita stok ikut tercatat terpakai, supaya penulis otomatis tidak membuatnya lagi
      } else if (setelan.naskahFile && prof.pendongeng) {
        // naskah manual dari pemilik (berkas teks di repo), tanpa Gemini teks
        const fNas = require('./isi').jalur(setelan.naskahFile);
        if (!fNas.startsWith(AKAR + path.sep)) throw new Error('naskahFile harus berada di dalam folder studio-v8');
        await tahap('naskah', 5, 'Memakai naskah manual dari pemilik');
        const fRuang = fNas.replace(/\.txt$/, '.adegan.json'); hasil = require('./naskah-manual').dariTeks(fs.readFileSync(fNas, 'utf8'), prof, fRuang !== fNas && fs.existsSync(fRuang) ? JSON.parse(fs.readFileSync(fRuang, 'utf8')) : undefined, stok && stok.seri); if (stok) Object.assign(hasil.naskah, { judul: stok.judul, caption: stok.caption, tagar: stok.tagar });
      } else if (prof.nama === 'senter') { // penulis otomatis Sorot Misteri: solo, series baru, atau bagian series yang naskahnya sudah tersimpan
        await tahap('naskah', 5, topik.seriId ? `Melanjutkan series, bagian ${topik.seriKe}` : `Menulis naskah (${prof.label})${topik.judul ? ': ' + topik.judul : ''}`); const GS = require('./giliran-sorot');
        const x = await GS.siapkan({ topik, setelan, tayang, benih: parseInt(require('crypto').createHash('sha1').update(jobId).digest('hex').slice(0, 8), 16) / 2 ** 32, jobId, fCache, log }); hasil = GS.jadikanHasil(x, prof); topik.judul = topik.judul || x.judul; topik.ideId = topik.ideId || x.ideId; if (x.cerita) topik.cerita = x.cerita;
      } else if (dariCache && dariCache.naskah && Array.isArray(dariCache.naskah.kalimat) && dariCache.naskah.kalimat.length) {
        log('naskah dipakai ulang dari simpanan job ini (hemat kuota Gemini)'); hasil = dariCache; if (!topik.judul && hasil.topik) Object.assign(topik, hasil.topik);
        if (prof.visual === 'senter') { require('./kejadian').lengkapiAksi(hasil.naskah.kalimat); require('./sutradara-senter').sutradarai(hasil.naskah.kalimat); } // simpanan lama ikut arahan gambar terbaru
      } else {
        if (cariIde) { Object.assign(topik, prof.penulis === 'keluarga' ? await require('./naskah-keluarga').siapkanIde(prof, setelan, log) : await require('./pilih-ide').pilihIde(prof, setelan.ideDipakai || [], log)); }
        else if (['senter', '3d'].includes(prof.nama) && !topik.ideId) topik.ideId = require('./pilih-ide').idDari(prof, topik.judul); // topik ketikan pemilik ikut dicatat supaya tidak terulang
        await tahap('naskah', 5, `Menulis naskah (${prof.label}): ${topik.judul}`);
        if (seriTgl) { const x = require('./seri-tanggal').ide(topik.ideId); if (!x) throw new Error(`Episode seri ${topik.ideId} belum bisa dibuat: daftar atau idenya tidak terbaca di repo privat.`); if (setelan.ulang) setelan.ulangDari = x.judul; }
        const { buatNaskah } = require('./naskah');
        hasil = await (prof.penulis === 'keluarga' ? require('./naskah-keluarga').buatNaskahKeluarga.bind(null, prof) : prof.renderer === '3d' ? require('./naskah-3d').buatNaskah3D.bind(null, prof) : buatNaskah)(topik, prof.penulis === 'keluarga' ? { ...setelan, longgar: setelan.longgar !== false } : setelan, (m) => kirim.lapor({ job: jobId, id, tahap: 'naskah', persen: 12, pesan: m }));
        if (prof.penulis === 'keluarga') topik.ideId = hasil.topik.ideId;
        if (prof.nama !== 'satir') hasil.topik = { judul: topik.judul, ideId: topik.ideId };
        try { fs.mkdirSync(path.dirname(fCache), { recursive: true }); fs.writeFileSync(fCache, JSON.stringify(hasil)); } catch (e) { /* abaikan */ }
      }
    }
    const naskah = hasil.naskah; if (seriTgl) topik.judul = naskah.judul; if (UJI && prof.nama === 'satir' && prof.loop && setelan.loop !== false) require('./putar').rapikan(naskah);
    if (seriTgl || TL || (prof.nama !== 'satir' && process.env.GUDANG_TOKEN)) log(`naskah terpilih (${hasil.versiPrompt || '-'}): ${naskah.kalimat.length} kalimat; isinya tidak dicetak karena catatan ini terbuka untuk umum`); /* lihat berkas pemeriksaan di repo privat */
    else console.log('---- NASKAH TERPILIH (' + (hasil.versiPrompt || '-') + ') ----\n' + naskah.kalimat.map((k, i) => `${i + 1}. [${k.adegan || '-'}] ${k.teks}`).join('\n') + '\n---- catatan: ' + (hasil.catatan || []).join('; '));
    fs.writeFileSync(path.join(dir, 'naskah.json'), JSON.stringify(hasil, null, 2));
    await tahap('suara', 30, `Naskah jadi (${naskah.kalimat.length} kalimat). ${prof.pendongeng ? 'Merekam suara pendongeng ' + prof.suaraNarator : prof.dialog ? 'Merekam dua suara (benda & kamu)' : 'Merekam suara narator ' + setelan.suara}`);

    // cerita keluarga: aturan naskahnya diperiksa sebelum jatah suara dan waktu mesin dipakai (episode biasa yang benar tidak menghasilkan temuan apa pun)
    const khusus = !!(naskah.film && naskah.khusus), FK = naskah.film ? require('./film-khusus') : null;
    if (FK) { const p = FK.periksaNaskah(naskah, { narator: setelan.suaraNarator || prof.suaraNarator, berkas: khusus && process.env.GITHUB_ACTIONS && !FK.bernama(process.env.SETELAN) ? setelan.naskahFile || 'tanpa nama' : khusus && setelan.naskahFile }); if (p.gagal.length) throw new Error('Naskahnya belum bisa diproduksi, jatah suara tidak dipakai. ' + p.gagal.slice(0, 4).join(' ')); if (khusus && p.peringatan.length) log(`periksa naskah khusus: ${p.peringatan.length} catatan${seriTgl ? '' : '\n  ' + p.peringatan.join('\n  ')}`); }

    // ---------------------------------------------------------- 2. suara
    if (prof.renderer === '3d') { const k3 = await require('../mesin3d/render3d').buka(); await k3.tutup(); log('mesin 3D siap'); } // cek dulu sebelum memakai jatah suara
    const teksKalimat = naskah.kalimat.map((k) => k.teks);
    const loop = prof.nama === 'satir' && !!naskah.loop, teksBaca = loop ? [...teksKalimat, teksKalimat[0]] : teksKalimat; // loop: kalimat 1 dibaca sekali lagi sesudah kalimat sambung, lalu dipotong (pipeline/putar.js)
    let tts, teksSuara, banyak = null;
    if (khusus) { // banyak pengisi suara: beberapa rekaman, masing-masing diperiksa lalu dirangkai (suara-banyak.js). Simpanannya menurut isi, jadi berlaku juga untuk job lain
      const SB = require('./suara-banyak'), narator = setelan.suara = setelan.suaraNarator || prof.suaraNarator;
      banyak = await SB.rekamSemua({ naskah, narator, dir, log, simpanan: path.join(AKAR, '.cache', 'khusus'), ...(UJI ? { kirim: SB.suaraUji, simpanan: path.join(dir, 'rekaman') } : { asr: (f, k) => { execFileSync('python3', [path.join(__dirname, 'asr.py'), f, k], { stdio: ['ignore', 'ignore', 'pipe'], timeout: 300000 }); return JSON.parse(fs.readFileSync(k, 'utf8')); } }) });
      if (banyak.catatan.length) log(`suara khusus: PERLU DIDENGAR, ${banyak.catatan.join('; ')}`);
    } else if (UJI) {
      const f = path.join(dir, 'espeak.wav');
      let adaEspeak = true; try { execFileSync('espeak-ng', ['--version'], { stdio: 'ignore' }); } catch (e) { adaEspeak = false; }
      if (!adaEspeak) {
        // pengganti saat espeak-ng tidak terpasang (hanya uji lokal): letupan bersuara mirip ucapan, jeda antarkalimat
        const sr = 24000, bagian = [];
        teksBaca.forEach((t, i) => {
          const dur = t.split(/\s+/).length * 0.42, n = Math.round(dur * sr), buf = new Float32Array(n);
          for (let j = 0; j < n; j++) { const tt = j / sr; const suku = Math.max(0, Math.sin(tt * Math.PI * 2 * 3.4)) ** 0.6; buf[j] = 0.28 * suku * (Math.sin(tt * 2 * Math.PI * (140 + 25 * Math.sin(tt * 1.3))) + 0.4 * Math.sin(tt * 2 * Math.PI * 420)) * Math.min(1, tt * 20, (dur - tt) * 20); }
          bagian.push(buf, new Float32Array(Math.round(sr * (/[.?!]$/.test(t.trim()) ? 0.7 : 0.35))));
        });
        const tot = bagian.reduce((x, b) => x + b.length, 0), pcm = Buffer.alloc(tot * 2); let o = 0;
        bagian.forEach((b) => b.forEach((v) => { pcm.writeInt16LE(Math.round(v * 32767), o); o += 2; }));
        tts = { pcm, rate: sr };
      } else {
      execFileSync('espeak-ng', ['-v', 'id', '-s', prof.pendongeng ? '120' : '165', '-g', prof.pendongeng ? '18' : '6', '-w', f, teksBaca.join(prof.pendongeng ? ' ... ' : ' ')]);
      const w = audio.bacaWav(f); const pcm = Buffer.alloc(w.kanal[0].length * 2); w.kanal[0].forEach((v, i) => pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), i * 2));
      tts = { pcm, rate: w.sr };
      }
    } else {
      const { suara } = require('./gemini');
      if (naskah.film) { // cerita keluarga: pencerita + satu tokoh yang berucap, dalam satu permintaan
        const nar3 = setelan.suaraNarator || prof.suaraNarator, SR3 = require('./suara-rumah'); setelan.suara = nar3;
        // rekaman disimpan: kalau render gagal atau kehabisan waktu, job yang sama diulang tanpa memakai jatah suara lagi
        const fRek = path.join(AKAR, '.cache', `suara-${String(jobId).replace(/[^\w-]/g, '_')}`), sidik = require('crypto').createHash('sha1').update(nar3 + JSON.stringify(SR3.susun(naskah.kalimat))).digest('hex').slice(0, 12);
        try { if (fs.existsSync(fRek + '-' + sidik + '.pcm')) { tts = { pcm: fs.readFileSync(fRek + '-' + sidik + '.pcm'), rate: 24000, bagian: 0, tokoh: '(rekaman tersimpan)' }; } else { tts = await SR3.rekam(naskah.kalimat, { suara: nar3 }); fs.mkdirSync(path.dirname(fRek), { recursive: true }); fs.writeFileSync(fRek + '-' + sidik + '.pcm', tts.pcm); } console.log(`[suara] cerita keluarga: ${tts.bagian} bagian, pencerita ${nar3}, tokoh ${tts.tokoh || '-'}`); }
        catch (e) { if (/HTTP 429/.test(e.message)) throw e; console.warn('[suara] ' + e.message + ' -> cara dua penutur biasa'); const tk = (naskah.kalimat.find((k) => k.siapa) || {}).siapa; tts = await suara(naskah.kalimat.map((k) => (tk ? (k.siapa ? 'Tokoh: ' : 'Pencerita: ') : '') + k.teks).join('\n'), tk ? { penutur: [{ nama: 'Pencerita', suara: nar3 }, { nama: 'Tokoh', suara: SR3.TOKOH[tk] || 'Kore' }] } : { suara: nar3 }); }
      } else if (prof.renderer === '3d') { // satu suara: benda bercerita dengan arahan gaya kartun
        const nar3 = setelan.suaraNarator || prof.suaraNarator; tts = await suara(teksKalimat.join('\n'), { suara: nar3, gayaMeta: prof.gayaSuara }); setelan.suara = nar3;
      } else if (prof.pendongeng) {
        // pendongeng: SATU suara dengan metode lama (satu teks utuh) supaya selaras. Arahan gaya pendek di depan teks.
        const narator = setelan.suaraNarator || prof.suaraNarator;
        teksSuara = require('./nada').teksBernada(naskah.kalimat);
        if (teksSuara.jumlahTag || teksSuara.jumlahTekan) console.log(`[suara] arahan narator: ${teksSuara.jumlahTag} tag, ${teksSuara.jumlahTekan} kata ditekan`);
        if (prof.arahanBabak && !setelan.gayaSuara) { try { tts = await require('./suara-senter').rekam(naskah.kalimat, { suara: narator }); console.log(`[suara] arahan per babak dipakai (${tts.bagian} bagian${tts.tokoh ? ', suara tokoh ' + tts.tokoh : ''})`); } catch (e) { console.warn('[suara] ' + e.message + ' -> cara lama'); } }
        if (!tts) tts = await suara(teksSuara.baris.join('\n'), { suara: narator, gayaMeta: require('./nada').GAYA_META, gaya: setelan.gayaSuara === undefined ? prof.gayaSuara : setelan.gayaSuara });
        console.log(`[suara] pendongeng ${narator}, model ${tts.model || '-'}`);
        // pengaman: kalau terlalu cepat (<1,4 kata/dtk tidak mungkin) atau terlalu lambat, arahan kemungkinan ikut terbaca: rekam ulang tanpa arahan
        const kt = teksKalimat.join(' ').split(/\s+/).length, dt = tts.pcm.length / 2 / tts.rate;
        if (dt > (tts.bagian ? kt / 1.05 + 6 : kt / 1.35 + 3)) { /* rekaman per babak memang berjeda panjang (24 Des: 72,7 dtk untuk 91 kata sempat dibuang, suara tokoh ikut hilang) */ console.warn(`[suara] ${dt.toFixed(1)} dtk untuk ${kt} kata: terlalu panjang, rekam ulang tanpa arahan gaya`); tts = await suara(teksKalimat.join('\n'), { suara: narator }); }
      } else if (prof.dialog) {
        // sketsa dua suara: benda (suara sesuai jenis benda) vs "kamu"
        const bendaUtama = String(naskah.benda || (((naskah.kalimat[0].arahan || {}).tokoh || [])[0] || {}).benda || 'galon').toLowerCase();
        const suaraB = (prof.suaraBenda || {})[bendaUtama] || 'Algieba', suaraM = setelan.suaraManusia || (prof.suaraKostum || {})[String(naskah.kostumManusia || '').toLowerCase()] || prof.suaraManusia || 'Zubenelgenubi';
        const baris = naskah.kalimat.map((k) => `${k.penutur === 'manusia' ? 'Kamu' : 'Benda'}: ${k.teks}`).join('\n');
        try { tts = await suara(baris, { penutur: [{ nama: 'Benda', suara: suaraB }, { nama: 'Kamu', suara: suaraM }] }); tts.duaSuara = true; console.log(`[suara] dua penutur: Benda=${suaraB}, Kamu=${suaraM}`); }
        catch (e) { console.warn('[suara] dua penutur gagal, pakai satu suara:', e.message); tts = await suara(teksKalimat.join('\n'), { suara: suaraB }); }
      }
      // tanpa kalimat petunjuk: model TTS kadang ikut membacakannya. Gaya diatur lewat isi naskah & pilihan suara.
      const gaya = setelan.gayaSuara || '';
      if (prof.ceritaSatir && naskah.rekaman) { const w = audio.bacaWav(require('./isi').jalur(naskah.rekaman)), pcm = Buffer.alloc(w.kanal[0].length * 2); w.kanal[0].forEach((v, i) => pcm.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), i * 2)); tts = { pcm, rate: w.sr }; log('suara: memakai rekaman yang sudah ada (tanpa jatah suara)'); }
      if (!tts) tts = await suara(teksBaca.join('\n'), { suara: setelan.suara, gaya });
    }
    // pengaman: kalau suara jauh lebih panjang dari perkiraan (petunjuk ikut terbaca), rekam ulang tanpa petunjuk
    const kataTotal = teksBaca.join(' ').split(/\s+/).length; const detikTts = tts ? tts.pcm.length / 2 / tts.rate : 0;
    if (!UJI && !prof.pendongeng && !naskah.film && detikTts > (kataTotal / 2.3) * 1.45 + 2) {
      console.warn(`[suara] ${detikTts.toFixed(1)} dtk untuk ${kataTotal} kata, terlalu panjang: rekam ulang tanpa petunjuk`);
      const { suara } = require('./gemini'); tts = await suara(teksBaca.join('\n'), { suara: prof.renderer === '3d' ? prof.suaraNarator : prof.dialog ? ((prof.suaraBenda || {})[String(naskah.benda || '').toLowerCase()] || 'Algieba') : setelan.suara });
    }
    const opsiNar = prof.pendongeng ? { dir, redamKalimat: teksSuara && teksSuara.redam, tempo: UJI ? 1.0 : prof.tempo, jedaKalimat: prof.jedaKalimat, jedaDalam: prof.jedaDalam, jedaTambahan: naskah.kalimat.map((k) => ({ panjang: 0.7, sangat_panjang: 1.3 })[k.jeda] || 0), ...(prof.visual === 'senter' ? { celahMinimal: ((a, b) => a.map((v, i) => Math.max(v, b[i])))(require('./kejadian').celahKejadian(naskah.kalimat), require('./suara-senter').rencanaCelah(naskah.kalimat)) } : {}) } : { dir, tempo: UJI ? 1.0 : setelan.tempo, ...(prof.nama === 'satir' || prof.ceritaSatir ? IRAMA_SATIR : {}) };
    if (naskah.film) opsiNar.tempo = UJI ? 1.0 : (naskah.tempo || 1.0); // jeda cerita disisipkan nanti, sesudah waktu kata pasti
    let nar = banyak || audio.olahNarasi(tts.pcm, tts.rate, teksBaca, opsiNar);
    // cerita keluarga: rekaman yang lambat dipercepat tipis (paling banyak 10%) supaya masih ada ruang jeda dan videonya tidak lewat batas 90 detik Facebook. Tanpa ini naskahnya harus dipotong tangan.
    const maksFilm = naskah.khusus ? naskah.durasiMaks || 88 : Math.min(88.5, naskah.durasiMaks || 88);
    if (naskah.film && !banyak && !UJI) { const muat = maksFilm - (naskah.ekor || 1.1) - 5, d = nar.waktu.durasi; if (d > muat) { const t = +(opsiNar.tempo * Math.min(1.1, d / muat)).toFixed(3); log(`narasi ${d.toFixed(1)} dtk sebelum diberi jeda, terlalu panjang: tempo ${opsiNar.tempo} -> ${t}`); opsiNar.tempo = t; nar = audio.olahNarasi(tts.pcm, tts.rate, teksBaca, opsiNar); } }
    if (prof.visual === 'senter' && !UJI) { const tp = require('./suara-senter').tempoTenang(nar.waktu, opsiNar.tempo); if (tp !== opsiNar.tempo) { log(`laju narator disesuaikan: tempo ${opsiNar.tempo} -> ${tp.toFixed(2)}`); opsiNar.tempo = tp; nar = audio.olahNarasi(tts.pcm, tts.rate, teksKalimat, opsiNar); } }
    // batas durasi profil (Senter 80 dtk): pendekkan jeda dulu, lalu percepat tipis (maks 8%) supaya tidak melewati batas Reels
    const ekor = prof.visual === 'senter' ? 3.6 : 1.8; // Senter ruangan ditutup lebih lama (24 Des: narasi 86,9 dtk jadi video 90,3 dtk, lewat batas Facebook)
    if (prof.durasiMaks && !naskah.film) for (let c = 0; c < 3 && nar.waktu.durasi + ekor > prof.durasiMaks; c++) {
      const lebih = (nar.waktu.durasi + ekor) / prof.durasiMaks; if (c === 0) opsiNar.jedaKalimat = Math.max(0.55, opsiNar.jedaKalimat - 0.2); else opsiNar.tempo = Math.min((prof.tempo || 1) * 1.08, opsiNar.tempo * lebih);
      log(`narasi ${nar.waktu.durasi.toFixed(1)} dtk melewati batas ${prof.durasiMaks}: ${c === 0 ? 'jeda dipendekkan' : 'tempo ' + opsiNar.tempo.toFixed(2)}`); nar = audio.olahNarasi(tts.pcm, tts.rate, teksKalimat, opsiNar);
    }
    log(`narasi ${nar.waktu.durasi.toFixed(1)} dtk, ${nar.waktu.kata.length} kata`);
    // pemeriksa singkron: pengenal suara (Whisper) sebagai pembanding independen untuk waktu kata. Gagal/beda jauh = autopilot menahan video.
    let sinkron = banyak ? banyak.sinkron : undefined;
    if (!UJI && !banyak) {
      try {
        const keluarAsr = path.join(dir, 'asr.json');
        execFileSync('python3', [path.join(__dirname, 'asr.py'), nar.file, keluarAsr], { stdio: ['ignore', 'ignore', 'pipe'], timeout: 300000 });
        const h = require('./cocok-asr.js').bandingkan(nar.waktu.kata, JSON.parse(fs.readFileSync(keluarAsr, 'utf8')));
        // cerita (pendongeng): ucapan lambat & bervariasi -> waktu kata Whisper jadi sumber utama; penyelaras lama = cadangan
        if (prof.pendongeng || prof.renderer === '3d' || prof.nama === 'satir' || prof.ceritaSatir) {
          const t = require('./cocok-asr.js').terapkanAsr(nar.waktu, JSON.parse(fs.readFileSync(keluarAsr, 'utf8')));
          if (t) { nar.waktu.kata = t.kata; nar.waktu.kalimat = t.kalimat; nar.pasti = true; log(`waktu kata: dari pengenal suara (${t.cocok}/${t.total} kata cocok; selebihnya diinterpolasi)`); h.maks = 0; h.ok = true; h.alasan = ''; }
          else log('waktu kata: pengenal suara kurang cocok, pakai penyelaras lama');
        }
        sinkron = { ok: h.ok, diperiksa: h.diperiksa, maks: h.maks, cocok: `${h.cocok}/${h.total}`, alasan: h.alasan };
        log(`pemeriksa singkron: ${h.ok ? 'lolos' : 'TAHAN'} (geser maks ${h.maks} dtk, ${h.cocok}/${h.total} kata cocok)${h.alasan ? ' - ' + h.alasan : ''}`);
      } catch (e) { sinkron = { ok: false, diperiksa: false, alasan: 'pemeriksa tidak jalan: ' + String(e.message || e).split('\n')[0].slice(0, 100) }; log('pemeriksa singkron gagal jalan: ' + sinkron.alasan); }
    }
    if ((prof.nama === 'satir' || prof.ceritaSatir) && nar.pasti) {
      const SR3 = require('./suara-rumah'), w = SR3.kunciBatas(nar.y, audio.SR, SR3.rapatkan(nar.y, audio.SR, nar.waktu)), j = SR3.susunJeda(nar.y, audio.SR, w, prof.ceritaSatir ? require('./cerita-satir').celah(naskah) : celahSatir(naskah.kalimat.length, loop), 45);
      nar = { ...nar, y: j.y, waktu: { ...j.waktu, amplop: audio.amplopDari(j.y), amplopFps: nar.waktu.amplopFps || 30 } }; audio.tulisWav(path.join(dir, 'narasi.wav'), [j.y]); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(dir, 'narasi.wav'), '-b:a', '96k', path.join(dir, 'narasi-diagnosis.mp3')]);
      const ptg = SR3.periksaPotong(j.y, audio.SR); log(`irama satir: ${j.jeda} jeda ditambah, batas terkunci ke hening ${w.terkunci}/${w.batas}, narasi jadi ${nar.waktu.durasi.toFixed(1)} dtk; ${ptg.length ? 'PERLU DIDENGAR di detik ' + ptg.join(', ') : 'tidak ada kata yang terpotong'}`);
    }
    if (loop) {
      const z = require('./putar').potongUlangan(nar, audio.SR, naskah.kalimat.length); nar = z.nar; audio.tulisWav(path.join(dir, 'narasi.wav'), [nar.y]);
      log(`video berulang: ${prof.ceritaSatir || TL ? 'kalimat terakhir' : `"${teksKalimat[teksKalimat.length - 1]}"`} lalu kembali ke awal, jeda ${z.jeda.toFixed(2)} dtk, narasi ${nar.waktu.durasi.toFixed(1)} dtk${z.hening ? '' : '; PERLU DIDENGAR: tidak ada hening di sambungan'}`); if (!z.hening) hasil.catatan = [...(hasil.catatan || []), 'sambungan loop tanpa hening'];
    }
    if (naskah.film) { // cerita keluarga: waktu kata dirapatkan ke bunyi asli, lalu jeda disisipkan di hening. Batas Reels 90 dtk.
      const SR3 = require('./suara-rumah'), w = banyak ? nar.waktu /* sudah dikunci per rekaman */ : SR3.kunciBatas(nar.y, audio.SR, SR3.rapatkan(nar.y, audio.SR, nar.waktu), nar.diamAsli), nk = banyak ? banyak.naik : SR3.naikkan(nar.y, audio.SR, w, naskah, dir), j = SR3.susunJeda(nar.y, audio.SR, w, naskah, maksFilm - (naskah.ekor || 1.1)); nar = { ...nar, y: j.y, waktu: { ...j.waktu, amplop: audio.amplopDari(j.y), amplopFps: nar.waktu.amplopFps || 30 } };
      audio.tulisWav(path.join(dir, 'narasi.wav'), [j.y]); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', path.join(dir, 'narasi.wav'), '-b:a', '96k', path.join(dir, 'narasi-diagnosis.mp3')]);
      if (nk) log(`suara anak: ${nk} ucapan dinaikkan`); log(`jeda cerita: ${j.jeda} titik (skala ${j.skala.toFixed(2)}), ${banyak ? `${banyak.ruas} ruas dari ${banyak.rombongan} rekaman` : `batas terkunci ke hening ${w.terkunci}/${w.batas}, geser terjauh ${w.geserKunci.toFixed(2)} dtk`}, narasi jadi ${nar.waktu.durasi.toFixed(1)} dtk`);
      const ptg = SR3.periksaPotong(j.y, audio.SR); if (w.ragu && w.ragu.length) log(`pemeriksa jeda: PERLU DIDENGAR, jeda jatuh di hening yang di rekaman aslinya pendek: ${seriTgl ? w.ragu.length + ' tempat' : w.ragu.join('; ')}`); log(ptg.length ? `pemeriksa jeda: PERLU DIDENGAR di detik ${ptg.join(', ')}` : 'pemeriksa jeda: tidak ada kata yang terpotong');
    }
    // batas keras durasi: Shorts maks 3 menit (180 dtk); video akhir = narasi + ±1,8 dtk
    if (nar.waktu.durasi + 1.8 > 170) throw new Error(`Video terlalu panjang: ${(nar.waktu.durasi + 1.8).toFixed(0)} dtk (batas 170 dtk). Produksi dibatalkan, buat ulang dengan naskah baru.`);

    // ---------------------------------------------------------- 3. storyboard
    const story = naskah.film ? require('../mesin3d/film/susun').susun(naskah, nar.waktu, { id, profil: prof.nama }) : prof.ceritaSatir ? require('./cerita-satir').susun(naskah, nar.waktu, { id, profil: prof.nama, channel: prof.channel, label: prof.label }) : prof.renderer === '3d' ? require('../mesin3d/bangun').bangun(naskah, nar.waktu, { id, profil: prof.nama, benih: Math.floor(Math.random() * 1000) }) : sb.bangun(naskah, nar.waktu, { id, channel: prof.channel || setelan.channel, channelPendek: setelan.channelPendek, profil: prof.nama, label: prof.label, pendongeng: !!prof.pendongeng, visual: prof.visual, gayaHook: prof.gayaHook, warnaLabel: prof.warnaLabel, dialog: !!prof.dialog, templatBoleh: prof.templat, waktu: prof.waktu, filter: prof.filter, chipHook: prof.chipHook, kostumManusia: naskah.kostumManusia, benih: Math.floor(Math.random() * 1e6) });
    fs.writeFileSync(path.join(dir, 'story.json'), JSON.stringify(story));
    await tahap('musik', 40, `Storyboard ${story.adegan.length} adegan, ${story.durasi.toFixed(1)} dtk. Menyusun musik & efek suara`);

    // ---------------------------------------------------------- 4. musik + campur
    const suasana = prof.pendongeng ? 'seram' : prof.suasana ? prof.suasana : setelan.suasana && setelan.suasana !== 'auto' ? setelan.suasana : (audio.GAYA[naskah.suasana] ? naskah.suasana : 'santai_ironis');
    const bgmDir = path.join(AKAR, 'aset', 'bgm');
    const daftarMp3 = fs.existsSync(bgmDir) ? fs.readdirSync(bgmDir).filter((f) => /\.(mp3|m4a|ogg|wav)$/i.test(f)) : [];
    const cocok = daftarMp3.filter((f) => f.toLowerCase().includes(suasana.split('_')[0]));
    let bgm, sumberBgm;
    if (prof.musikSenter) { bgm = require('./suasana-senter').buat(story, Math.floor(Math.random() * 1e5)); require('./suasana-senter').ruangkan(nar.y, story.kalimat.filter((k) => k.tokoh), dir); sumberBgm = 'gubahan sendiri (suasana-senter)'; setelan.volBgm = 0.8; }
    else if (naskah.film) { bgm = require('./suasana-rumah').buat(story, Math.floor(Math.random() * 1e5)); sumberBgm = 'gubahan sendiri (suasana-rumah)'; setelan.volBgm = 0.2; }
    else if (prof.tanpaBgm) { bgm = null; sumberBgm = 'tanpa musik (hanya efek suara)'; }
    else if (setelan.bgm !== 'sintetis' && (cocok.length || daftarMp3.length)) { const pilih = (cocok.length ? cocok : daftarMp3)[Math.floor(Math.random() * (cocok.length || daftarMp3.length))]; bgm = audio.musikDariFile(path.join(bgmDir, pilih), story.durasi, dir); sumberBgm = pilih; }
    else { const bnh = Math.floor(Math.random() * 1e5); bgm = loop ? require('./putar').musik((d, bpm) => audio.buatMusik(d, suasana, bnh, bpm), story.durasi, audio.SR, (audio.GAYA[suasana] || audio.GAYA.santai_ironis).bpm).kanal : story.loop ? require('./cerita-satir').musikLoop((d) => audio.buatMusik(d, suasana, bnh), story, audio.SR) : audio.buatMusik(story.durasi, suasana, bnh); sumberBgm = 'sintetis:' + suasana; }
    if (prof.ceritaSatir) bgm = require('./cerita-satir').hentikanMusik(bgm, story.diam, audio.SR);
    const fileAudio = path.join(dir, 'audio.wav');
    audio.campur({ narasi: nar.y, bgm, sfx: story.efekSuara, durasi: story.durasi, keluar: fileAudio, dir, volBgm: setelan.volBgm ?? 0.3, volSfx: prof.volSfx });
    // versi pendek untuk Facebook: bingkai yang sama, suara dipotong di hening, musik dan efek disusun untuk lamanya sendiri
    let pendek = khusus ? FK.rentangPendek(naskah, story) : null;
    if (pendek && pendek.alasan) { log('versi pendek TIDAK dibuat: ' + pendek.alasan + '. Facebook akan dilewati'); hasil.catatan = [...(hasil.catatan || []), 'tanpa versi Facebook: ' + pendek.alasan]; pendek = null; }
    if (pendek) {
      const sp = FK.storyPendek(story, pendek.bingkai); Object.assign(pendek, { audio: path.join(dir, 'audio-pendek.wav'), keluar: path.join(dir, `${id}.pendek.mp4`) });
      audio.campur({ narasi: FK.suaraPendek(nar.y, audio.SR, pendek.bingkai), bgm: require('./suasana-rumah').buat(sp, Math.floor(Math.random() * 1e5)), sfx: sp.efekSuara, durasi: sp.durasi, keluar: pendek.audio, dir, volBgm: setelan.volBgm ?? 0.3, volSfx: prof.volSfx }); log(`versi pendek untuk Facebook: ${pendek.detik.toFixed(1)} dtk, ${pendek.bingkai.length} bagian`);
    }

    // ---------------------------------------------------------- 5. render
    await tahap('render', 50, 'Render video 1080p');
    const M = prof.renderer === '3d' ? null : muatMesin();
    const fileVideo = path.join(dir, `${id}.mp4`);
    let terakhir = 0;
    const fileSampul = path.join(dir, `${id}.jpg`);
    const r = await (prof.renderer === '3d' ? (m, s, v, a, l) => require('../mesin3d/render3d').renderVideo3D(s, v, a, l, fileSampul, ...(pendek ? [pendek] : [])) : renderVideo)(M, story, fileVideo, fileAudio, (p) => { const pr = 50 + Math.round(p * 40); if (pr - terakhir >= 8) { terakhir = pr; kirim.lapor({ job: jobId, id, tahap: 'render', persen: pr, pesan: `Render ${Math.round(p * 100)}%` }); } });
    log(`render ${r.frame} frame dalam ${r.detik.toFixed(0)} dtk`);
    if (M) renderSampul(M, story, fileSampul); // gaya 3D: sampul = bingkai pertama video

    // ---------------------------------------------------------- 6. metadata
    // mutu jadwal suara: laju bicara tiap kalimat (huruf/dtk); dipakai Worker untuk keputusan terima otomatis
    const lajuKal = story.kalimat.map((k) => ({ h: String(k.teks).replace(/[^\p{L}\p{N}]/gu, '').length, d: Math.max(0.2, k.selesai - k.mulai) })).filter((k) => k.h >= 15).map((k) => k.h / k.d).sort((a, b) => a - b);
    const tengah = lajuKal.length ? lajuKal[Math.floor(lajuKal.length / 2)] : 0;
    const mutu = { laju: lajuKal.map((v) => Math.round(v * 10) / 10), simpang: tengah ? Math.round(Math.max(...lajuKal.map((v) => Math.abs(Math.log(v / tengah)))) * 100) / 100 : 0, jumlahKalimat: story.kalimat.length, sinkron };
    // ringkasan visual untuk variasi antar video (dipakai Worker menyusun riwayat 5 video terakhir)
    const visual = { templat: story.adegan.filter((a) => !a.ulang).map((a) => a.templat), latar: [...new Set(story.adegan.map((a) => (a.data || {}).latar).filter(Boolean))], kostum: [...new Set(story.adegan.flatMap((a) => ((a.data || {}).tokoh || []).map((t) => t.kostum)).filter(Boolean))] };
    const meta = {
      visual, mutu, id, job: jobId, profil: prof.nama, sumber: prof.renderer === '3d' ? 'pengetahuan' : topik.keseharian ? 'keseharian' : 'berita', ideId: topik.ideId || '', dibuat: new Date().toISOString(), topik, judul: naskah.judul, judulSampul: naskah.judulSampul, caption: naskah.caption, tagar: naskah.tagar, ...(hasil.seri || (stok && stok.seri) ? { seri: hasil.seri || stok.seri } : {}), ...(prof.nama === 'senter' && ceritaLabel(hasil, topik) ? { cerita: ceritaLabel(hasil, topik) } : {}), ...(prof.ceritaSatir && hasil.cerita ? { cerita: hasil.cerita } : {}), ...(topik.musim || naskah.musim ? { musim: topik.musim || (typeof naskah.musim === 'string' ? kal.meta(naskah.musim, tayang) : naskah.musim) } : {}), ...(naskah.film ? { film: true, ...(setelan.naskahFile ? { naskahFile: setelan.naskahFile } : {}) } : {}), ...(khusus ? { khusus: true, ...(pendek ? { pendek: { durasi: Math.round(pendek.detik * 10) / 10 } } : {}) } : {}),
      ...(seriTgl ? { seriTanggal: true } : {}), ...kal.tanggalTayang(topik, naskah, stok), // hanya tayang pada tanggal itu; aturannya di Worker
      durasi: Math.round(story.durasi * 10) / 10, adegan: story.adegan.filter((a) => !a.ulang).map((a) => a.templat), suasana, bgm: sumberBgm, suara: setelan.suara,
      versiNaskah: `${hasil.versiPrompt}|${(hasil.model && hasil.model.sutradara) || '-'}`, sensitif: !!hasil.sensitif, naskah: naskah.kalimat.map((k) => k.teks), catatan: hasil.catatan,
      ...(TL && prof.nama === 'satir' && !topik.keseharian && !tulisan.berita ? {} /* tidak ada beritanya, jadi angkanya tidak bisa dicocokkan */ : require('./kartu-nilai').kartu({ prof, hasil, topik, stok }, log)) // hanya keterangan untuk pemilik, tidak ikut menentukan lolos atau ditahan
    };
    fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify(meta, null, 2));
    const kecilkan = (f, detik) => { // Telegram menolak di atas 50 MB; film sampai ±150 detik tetap 2200k, yang lebih panjang diturunkan supaya muat
      let mb = fs.statSync(f).size / 1048576; if (mb <= 47) return mb; log(`video ${mb.toFixed(1)} MB melebihi batas bot Telegram, dikompres ulang`);
      const kecil = f.replace(/\.mp4$/, '-kecil.mp4');
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', f, '-c:v', 'libx264', '-preset', 'medium', '-b:v', Math.min(2200, Math.floor(46 * 8388.608 / detik) - 200) + 'k', '-maxrate', '2800k', '-bufsize', '5600k', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', kecil]);
      fs.renameSync(kecil, f); mb = fs.statSync(f).size / 1048576; log(`setelah kompres: ${mb.toFixed(1)} MB`); return mb;
    };
    const ukuranMb = kecilkan(fileVideo, story.durasi); if (pendek) kecilkan(pendek.keluar, pendek.detik);

    if ((UJI && !process.argv.includes('--unggah')) || !process.env.GITHUB_TOKEN) { log(`SELESAI (lokal): ${fileVideo} (${ukuranMb.toFixed(1)} MB)`); return; }

    // ---------------------------------------------------------- 7. unggah & kabari
    if (contoh) {
      const teks = `🧪 <b>Contoh Satir harian versi berulang</b>\n${kirim.esc(meta.judul)}\n⏱ ${meta.durasi} dtk\n\nHanya contoh: tidak masuk antrean dan tidak akan diposting. Penilaian: tulis di chat Claude.`;
      const r = await kirim.kirimTelegram({ video: fileVideo, sampul: fileSampul, teks, tombol: [] }); log(r ? 'SELESAI (contoh, terkirim ke Telegram)' : 'SELESAI (contoh), Telegram GAGAL'); return;
    }
    await tahap('unggah', 93, `Mengunggah ke gudang (${ukuranMb.toFixed(1)} MB)`);
    meta.aset = await require('./gudang').simpan(id, { mp4: fileVideo, jpg: fileSampul, json: path.join(dir, `${id}.json`), ...(pendek ? { pendek: pendek.keluar } : {}) }, prof.nama);

    // lapor dulu (Worker mengenal videonya dan memutuskan diterima otomatis atau tidak), lalu SATU pesan bot: videonya + tombol yang cocok dengan keadaannya
    {
      const hasilLapor = (await kirim.lapor({ job: jobId, id, tahap: 'selesai', persen: 100, pesan: 'Video terkirim ke Telegram', video: meta, bot: true })) || {};
      const satir = prof.nama === 'satir', bisaRevisi = !!TL || !prof.ceritaSatir && (!naskah.film || prof.penulis === 'keluarga'); /* tombol Revisi Satir cerita masih disembunyikan: penulis barunya belum dipakai untuk mengulang */
      const { teks, tombol } = require('./pesan-bot').siap({ id, kanal: satir ? setelan.channel : prof.channel, label: satir ? '' : prof.label, judul: meta.judul, topik: satir ? '' : topik.judul, durasi: meta.durasi, sensitif: meta.sensitif, bisaRevisi, ...hasilLapor });
      let r = null; for (let q = 0; q < 3 && !r; q++) { if (q) await new Promise((s) => setTimeout(s, 15000 * q)); try { r = await kirim.kirimTelegram({ video: fileVideo, sampul: fileSampul, teks, tombol }); } catch (e) { console.warn(`[telegram] kirim video gagal (percobaan ${q + 1}):`, e.message); } } // video sudah aman di gudang: jangan gagalkan job
      if (!r) await kirim.pesanTelegram(teks + '\n(video gagal dikirim ke Telegram, tonton di studio)', tombol).catch(() => {});
      if (pendek) await kirim.kirimTelegram({ video: pendek.keluar, sampul: fileSampul, teks: `✂️ <b>Versi pendek untuk Facebook</b> (${Math.round(pendek.detik)} dtk)\n${kirim.esc(meta.judul)}\nIkut tayang bersama video panjangnya. Cukup tekan tombol di pesan video panjang.`, tombol: [] }).catch((e) => log('versi pendek tidak terkirim ke Telegram: ' + e.message)); // videonya sudah aman di gudang
      else if (khusus && meta.durasi > 90) await kirim.pesanTelegram(`ℹ️ ${kirim.esc(meta.judul)}: ${Math.round(meta.durasi)} detik tanpa versi pendek, jadi tidak tayang di Facebook (batasnya 90 detik).`).catch(() => {});
      if (hasil.sisaKarangan === 3) await kirim.pesanTelegram('📚 <b>Satir cerita</b>: karangan tangan tinggal <b>3</b>. Sesudah habis, naskahnya ditulis mesin. Kalau mau ditambah, bilang "tambah karangan satir" di chat Claude.').catch(() => {}); // sekali saja: sisanya berkurang satu tiap video jadi
    }
    log('SELESAI');
  } catch (e) {
    if (seriTgl || TL || prof.ceritaSatir) console.error('produksi gagal; rinciannya hanya di studio dan bot\n' + String(e.stack || '').split('\n').filter((x) => /^\s+at /.test(x)).slice(0, 6).join('\n')); /* pesannya bisa memuat kalimat cerita */ else console.error(e);
    const ramah = require('./gemini').pesanRamah(e);
    await kirim.lapor({ job: jobId, id, tahap: 'gagal', persen: 100, pesan: ramah.slice(0, 400) });
    await kirim.pesanTelegram(`❌ <b>${kirim.esc(prof.nama === 'satir' ? setelan.channel : prof.channel)}</b>: produksi gagal\n${kirim.esc(ramah.slice(0, 600))}\n\nTopik: ${kirim.esc(topik.judul)}`);
    process.exit(1);
  }
}

main();
