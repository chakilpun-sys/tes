#!/usr/bin/env node
/**
 * Studio v8 — pipeline/render.js
 * Render storyboard (JSON) menjadi MP4 1080x1920 30fps memakai mesin/ + ffmpeg.
 *   node pipeline/render.js --story s.json --keluar v.mp4 [--audio campur.wav] [--still 1.2,4.5 --still-dir dir] [--sampul sampul.jpg]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');

const AKAR = path.join(__dirname, '..');

function muatMesin() {
  const fontDir = path.join(AKAR, 'aset', 'font');
  for (const [f, a] of [['ArchivoBlack-Regular.ttf', 'Archivo Black'], ['Anton-Regular.ttf', 'Anton'], ['Poppins-Bold.ttf', 'Poppins'], ['Poppins-Medium.ttf', 'Poppins'], ['SpecialElite-Regular.ttf', 'Special Elite']]) {
    const p = path.join(fontDir, f); if (fs.existsSync(p)) GlobalFonts.registerFromPath(p, a);
  }
  for (const f of ['inti.js', 'tokoh.js', 'latar.js', 'benda.js', 'adegan.js', 'hidup.js', 'bayang.js', 'senter.js', 'senter-ruang.js', 'satir-benda.js', 'satir.js', 'cerita.js', 'cerita-barang.js', 'cerita-tempat.js', 'cerita-umum.js']) require(path.join(AKAR, 'mesin', f));
  return globalThis.MESIN;
}

function argumen(argv) {
  const a = {}; for (let i = 2; i < argv.length; i++) { const k = argv[i]; if (k.startsWith('--')) { const v = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; a[k.slice(2)] = v; } }
  return a;
}

const buatKanvas = (w, h) => createCanvas(w, h);

/** Gambar sampul: adegan pertama + teks hook besar. */
function renderSampul(M, story, keluar) {
  const c = createCanvas(M.W, M.H); const ctx = c.getContext('2d');
  const a0 = story.adegan && story.adegan[0]; // Senter: saat sorot berada di tengah kedua gambar
  const t = Math.min(story.profil === 'senter' && a0 ? (a0.mulai + a0.selesai) / 2 : (story.hook && story.hook.selesai) || 1.5, M.durasi(story) - 0.1);
  M.renderFrame(ctx, story, Math.floor(t * M.FPS), { buatKanvas, tanpaTakarir: true, tanpaHook: true, tanpaMerek: story.profil === 'senter' });
  if (story.profil === 'senter') { // sampul Senter: gambar tetap terang, tulisan pembuka besar di atas, cap di bawah
    const teks = ((story.hook && story.hook.teks) || story.judulSampul || story.judul || '').toUpperCase();
    const fit = M.teks.pas(ctx, teks, 960, 470, 124, 62, 'mesin', 1.14); const lh = fit.u * 1.14, n = fit.baris.length, yt = 470;
    const g = ctx.createLinearGradient(0, 0, 0, yt + n * lh / 2 + 150); g.addColorStop(0, 'rgba(4,3,2,.92)'); g.addColorStop(0.72, 'rgba(4,3,2,.86)'); g.addColorStop(1, 'rgba(4,3,2,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, M.W, yt + n * lh / 2 + 150);
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = M.teks.font(fit.u, 'mesin'); ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(4,3,2,.9)'; ctx.fillStyle = '#F3E6C8';
    fit.baris.forEach((b, i) => { ctx.save(); ctx.translate(540, yt + (i - (n - 1) / 2) * lh); ctx.rotate(i % 2 ? 0.008 : -0.008); ctx.strokeText(b, 0, 0); ctx.fillText(b, 0, 0); ctx.restore(); });
    ctx.restore();
    M.gambarStempel(ctx, (story.channel || 'Sorot Misteri').toUpperCase(), 'SENTER', 56, 1530, { alpha: 0.95, skala: 0.75 });
    fs.writeFileSync(keluar, c.toBuffer('image/jpeg', 90)); return;
  }
  if (['satir', 'satir_cerita'].includes(story.profil || 'satir')) { // sampul Satir = bingkai pertama yang rapi, judul sampul menggantikan hook; tokoh tidak tertutup
    const s2 = JSON.parse(JSON.stringify({ ...story, _siap: undefined, _utama: undefined })); const js = story.judulSampul || (story.hook && story.hook.teks) || story.judul || ''; const a1 = s2.adegan[0];
    if (['headline', 'teks'].includes(a1.templat)) { if (a1.templat === 'headline') a1.data.judul = js; else a1.data.teksLayar = js; delete a1.data.stempel; } else { s2.hook = { ...(s2.hook || {}), teks: js, sorot: js.trim().split(/\s+/).pop(), selesai: 2, tampil: true, gaya: 'kartu', label: story.labelKonten || 'KABAR SATIR' }; delete a1.data.teksLayar; }
    M.renderFrame(ctx, s2, 1, { buatKanvas, tanpaTakarir: true }); fs.writeFileSync(keluar, c.toBuffer('image/jpeg', 90)); return;
  }
  // gelapkan & tulis judul sampul
  ctx.fillStyle = 'rgba(10,12,24,0.45)'; ctx.fillRect(0, 0, M.W, M.H);
  const teks = (story.judulSampul || (story.hook && story.hook.teks) || story.judul || '').toUpperCase();
  const fit = M.teks.pas(ctx, teks, 940, 760, 150, 70, 'tebal', 1.05);
  ctx.save(); ctx.translate(540, 900); ctx.rotate(-0.04);
  ctx.font = M.teks.font(fit.u, 'tebal'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  fit.baris.forEach((b, i) => {
    const y = (i - (fit.baris.length - 1) / 2) * fit.u * 1.05;
    ctx.lineJoin = 'round'; ctx.lineWidth = fit.u * 0.22; ctx.strokeStyle = '#141414'; ctx.strokeText(b, 8, y + 12); ctx.strokeText(b, 0, y);
    ctx.fillStyle = i % 2 ? '#FFC93C' : '#FFFFFF'; ctx.fillText(b, 0, y);
  });
  ctx.restore();
  M.teks.pil(ctx, story.labelKonten || 'KABAR SATIR', 540, 1420, { ukuran: 48, latar: '#FF4D4D', warna: '#fff', jenis: 'tebal', pad: 40 });
  fs.writeFileSync(keluar, c.toBuffer('image/jpeg', 90));
}

async function renderVideo(M, story, keluar, audio, onProgres) {
  const W = M.W, H = M.H, FPS = M.FPS;
  const total = Math.ceil(M.durasi(story) * FPS);
  const argsFf = ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', String(FPS), '-i', 'pipe:0'];
  if (audio) argsFf.push('-i', audio);
  const en = story.encode || {};
  argsFf.push('-c:v', 'libx264', '-preset', process.env.PRESET || 'medium', '-crf', String(en.crf || process.env.CRF || '20'), '-maxrate', en.maxrate || '8M', '-bufsize', en.bufsize || '16M', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart');
  if (audio) argsFf.push('-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest');
  argsFf.push(keluar);
  const ff = spawn('ffmpeg', argsFf, { stdio: ['pipe', 'inherit', 'inherit'] });
  const selesai = new Promise((res, rej) => { ff.on('close', (k) => (k === 0 ? res() : rej(new Error('ffmpeg keluar ' + k)))); ff.on('error', rej); });
  const c = createCanvas(W, H); const ctx = c.getContext('2d');
  const t0 = Date.now();
  for (let f = 0; f < total; f++) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    M.renderFrame(ctx, story, f, { buatKanvas });
    // data() = piksel RGBA mentah tanpa salinan; tunggu sampai tertulis sebelum frame berikut digambar
    const buf = c.data();
    await new Promise((res, rej) => ff.stdin.write(buf, (e) => (e ? rej(e) : res())));
    if (onProgres && f % 30 === 0) onProgres(f / total, (Date.now() - t0) / 1000);
  }
  ff.stdin.end();
  await selesai;
  return { frame: total, detik: (Date.now() - t0) / 1000 };
}

async function utama() {
  const a = argumen(process.argv);
  const M = muatMesin();
  const story = JSON.parse(fs.readFileSync(a.story, 'utf8'));
  M.siapkan(story);
  if (a.still) {
    const dir = a['still-dir'] || '.'; fs.mkdirSync(dir, { recursive: true });
    const c = createCanvas(M.W, M.H); const ctx = c.getContext('2d');
    for (const s of String(a.still).split(',')) {
      const f = Math.round(parseFloat(s) * M.FPS); ctx.setTransform(1, 0, 0, 1, 0, 0);
      M.renderFrame(ctx, story, f, { buatKanvas });
      const out = path.join(dir, `still-${s}.jpg`);
      fs.writeFileSync(out, c.toBuffer('image/jpeg', 85)); console.log(out);
    }
    return;
  }
  if (a.sampul) { renderSampul(M, story, a.sampul); console.log('sampul:', a.sampul); }
  if (a.keluar) {
    const h = await renderVideo(M, story, a.keluar, a.audio, (p, d) => process.stdout.write(`\rrender ${(p * 100).toFixed(0)}%  ${d.toFixed(0)} dtk`));
    console.log(`\nselesai: ${h.frame} frame dalam ${h.detik.toFixed(1)} dtk -> ${a.keluar}`);
  }
}

module.exports = { muatMesin, renderVideo, renderSampul, buatKanvas };
if (require.main === module) utama().catch((e) => { console.error(e); process.exit(1); });
