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
  for (const f of ['inti.js', 'tokoh.js', 'latar.js', 'benda.js', 'adegan.js', 'hidup.js', 'bayang.js', 'senter.js']) require(path.join(AKAR, 'mesin', f));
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
  const t = Math.min((story.hook && story.hook.selesai) || 1.5, M.durasi(story) - 0.1);
  M.renderFrame(ctx, story, Math.floor(t * M.FPS), { buatKanvas, tanpaTakarir: true, tanpaHook: true, tanpaMerek: story.profil === 'senter' });
  if (story.profil === 'senter') { // sampul Senter: kertas dan tinta, bukan gaya berita Satir
    ctx.fillStyle = 'rgba(4,4,8,0.64)'; ctx.fillRect(0, 0, M.W, M.H);
    const teks = (story.judulSampul || (story.hook && story.hook.teks) || story.judul || '').toUpperCase();
    const fit = M.teks.pas(ctx, teks, 900, 640, 92, 48, 'mesin', 1.22);
    ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = M.teks.font(fit.u, 'mesin'); ctx.fillStyle = '#E6D8BC'; ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 16;
    fit.baris.forEach((b, i) => { ctx.save(); ctx.translate(540, 880 + (i - (fit.baris.length - 1) / 2) * fit.u * 1.22); ctx.rotate(i % 2 ? 0.008 : -0.008); ctx.fillText(b, 0, 0); ctx.restore(); });
    ctx.restore();
    M.gambarStempel(ctx, (story.labelKonten || 'HOROR PENDEK').toUpperCase(), (story.channel || 'Sorot Misteri').toUpperCase(), 540, 1330, { alpha: 0.92, skala: 1, tengah: true });
    fs.writeFileSync(keluar, c.toBuffer('image/jpeg', 90)); return;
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
