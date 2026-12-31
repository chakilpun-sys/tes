'use strict';
/**
 * Studio v8 — mesin3d/render3d.js: story.json -> MP4 1080x1920 30 fps memakai Chrome tanpa layar (WebGL perangkat lunak, gratis).
 * Modul three dan puppeteer-core TIDAK ditaruh di package.json bersama: dipasang sekali ke folder sementara saat gaya 3D dipakai, jadi gaya lain tidak tersentuh.
 * Pakai sendiri: node mesin3d/render3d.js --story s.json --keluar v.mp4 [--audio a.wav] [--sampul s.jpg]
 */
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os'), { spawn, execFileSync } = require('child_process');
const AKAR = path.join(__dirname, '..'), MODUL = process.env.MODUL3D || path.join(os.tmpdir(), 'modul3d');
const TIGA = '0.170.0', PUP = '23.11.1';
function siapkanModul() {
  if (!fs.existsSync(path.join(MODUL, 'node_modules/three/build/three.module.js')) || !fs.existsSync(path.join(MODUL, 'node_modules/puppeteer-core'))) { fs.mkdirSync(MODUL, { recursive: true }); fs.writeFileSync(path.join(MODUL, 'package.json'), '{"private":true}'); 
    // jaringan putus sebentar tidak boleh membuang naskah dan rekaman suara yang sudah jadi: dicoba tiga kali
    for (let n = 1; ; n++) { try { execFileSync('npm', ['install', '--no-audit', '--no-fund', '--silent', '--ignore-scripts', `three@${TIGA}`, `puppeteer-core@${PUP}`], { cwd: MODUL, stdio: 'inherit' }); break; } catch (e) { if (n > 2) throw new Error('Modul 3D gagal diunduh dari npm sesudah tiga kali dicoba (jaringan atau npm sedang bermasalah)'); console.warn(`[3d] unduh modul gagal, dicoba lagi (${n})`); Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Number(process.env.MODUL_JEDA ?? 15) * 1000 * n); } }
  }
  return path.join(MODUL, 'node_modules');
}
const cariChrome = () => [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser'].find((f) => f && fs.existsSync(f));
const JENIS = { '.js': 'text/javascript', '.ttf': 'font/ttf', '.json': 'application/json', '.html': 'text/html' };
function peladen(mod) {
  const izin = [['/three/', path.join(mod, 'three') + path.sep], ['/m/', __dirname + path.sep], ['/aset/', path.join(AKAR, 'aset') + path.sep]];
  return new Promise((ok) => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/"}}</script><body style="margin:0"></body>'); } const z = izin.find(([a]) => u.startsWith(a)); const f = z && path.normalize(z[1] + u.slice(z[0].length)); if (!f || !f.startsWith(z[1]) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', JENIS[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); }).listen(0, '127.0.0.1', () => ok(s)); });
}
async function buka() {
  const mod = siapkanModul(), pp = require(path.join(mod, 'puppeteer-core')), chrome = cariChrome(); if (!chrome) throw new Error('Chrome tidak ditemukan untuk render 3D');
  const s = await peladen(mod), b = await pp.launch({ executablePath: chrome, headless: true, protocolTimeout: 600000, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] });
  const halaman = async (story, opsi = {}) => { const p = await b.newPage(); const galat = []; p.on('pageerror', (e) => galat.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/GL Driver|favicon|404/.test(m.text())) console.warn('[3d]', m.text().slice(0, 200)); }); await p.goto('http://127.0.0.1:' + s.address().port + '/'); await p.evaluate(async (d, o) => { window.M3 = await import(d.mesin === 'film' ? '/m/film/panggung.js' : '/m/pentas.js'); window.__s = d; await M3.siapkan(d, o); }, story, opsi); p.galat = galat; return p; };
  return { b, halaman, alamat: 'http://127.0.0.1:' + s.address().port + '/', tutup: async () => { await b.close().catch(() => {}); s.close(); } };
}
/** render penuh. Beberapa halaman bekerja bergantian per potongan supaya semua inti prosesor terpakai.
 *  pendek (episode khusus) = { bingkai: [[dari, sampai), ...], audio, keluar }: video kedua dari bingkai yang sama, tanpa merender lagi. */
async function renderVideo3D(story, keluar, audio, onProgres, sampul, pendek) {
  const FPS = 30, total = Math.ceil(story.durasi * FPS), t0 = Date.now(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bingkai3d-')), k = await buka();
  try {
    // tangan/barang menembus badan: dicatat; bila parah (3 cm ke atas) berhenti di sini, sebelum render panjang dimulai. TEMBUS_BOLEH=1 untuk melewati.
    // orang/barang menembus perabot, melayang, kamera di dalam benda, aturan kamera tokoh anak: lihat film/periksa-perabot.js (PERABOT_BOLEH=1 untuk melewati, kecuali aturan kamera anak)
    if (story.mesin === 'film') { const p = await k.halaman(story, { skala: 0.1 }), r = await p.evaluate(() => M3.periksaCerita(0.1)), { jagaPerabot } = require('./film/periksa-perabot'); console.log(r.length ? `[tembus] ${r.length} temuan:\n  ${r.join('\n  ')}` : '[tembus] bersih: tidak ada tangan, barang, atau badan yang saling menembus'); let jaga = null; try { await jagaPerabot(p); } catch (e) { jaga = e; } await p.close(); const parah = r.filter((x) => parseInt(x, 10) >= 30); if (parah.length && !process.env.TEMBUS_BOLEH) throw new Error('Ada yang menembus badan, render dihentikan: ' + parah[0]); if (jaga) throw jaga; }
    // potongan = satu adegan (supaya tiap halaman cukup membangun adegannya sendiri)
    const tugas = story.adegan.map((a, i) => [i ? Math.ceil(a.mulai * FPS - 1e-6) : 0, i + 1 < story.adegan.length ? Math.ceil(story.adegan[i + 1].mulai * FPS - 1e-6) : total]).filter(([a, b]) => b > a); let jadi = 0; const n = Math.min(tugas.length, Math.max(1, Math.min(3, Math.floor(os.cpus().length / 2))));
    const kerja = async () => { let p = await k.halaman(story); while (tugas.length) { const [a, b] = tugas.shift(); for (let f = a; f < b; f += 5) { const u = await p.evaluate((f0, f1, fps) => { const o = []; for (let i = f0; i < f1; i++) o.push(M3.gambar(i / fps).toDataURL('image/jpeg', 0.93)); return o; }, f, Math.min(b, f + 5), FPS); u.forEach((d, j) => fs.writeFileSync(path.join(dir, 'b' + String(f + j).padStart(5, '0') + '.jpg'), Buffer.from(d.slice(23), 'base64'))); jadi += u.length; if (onProgres) onProgres(jadi / total); } if (p.galat.length) throw new Error('Galat 3D: ' + p.galat[0]); } await p.close(); };
    await Promise.all(Array.from({ length: n }, kerja));
    if (sampul) fs.copyFileSync(path.join(dir, 'b' + String(Math.min(total - 1, Math.round((story.sampulT || 0) * FPS))).padStart(5, '0') + '.jpg'), sampul);
    const satukan = async (pola, audio, keluar) => { const arg = ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(dir, pola)]; if (audio) arg.push('-i', audio); arg.push('-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', process.env.PRESET || 'medium', '-crf', '20', '-maxrate', '8M', '-bufsize', '16M', '-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart'); if (audio) arg.push('-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-shortest'); arg.push(keluar);
    await new Promise((ok, no) => { const ff = spawn('ffmpeg', arg, { stdio: ['ignore', 'inherit', 'inherit'] }); ff.on('close', (c) => (c === 0 ? ok() : no(new Error('ffmpeg keluar ' + c)))); ff.on('error', no); }); };
    await satukan('b%05d.jpg', audio, keluar);
    if (pendek) { let n = 0; for (const [a, b] of pendek.bingkai) for (let f = a; f < b; f++) fs.linkSync(path.join(dir, 'b' + String(f).padStart(5, '0') + '.jpg'), path.join(dir, 'p' + String(n++).padStart(5, '0') + '.jpg')); await satukan('p%05d.jpg', pendek.audio, pendek.keluar); }
    return { frame: total, detik: (Date.now() - t0) / 1000 };
  } finally { await k.tutup(); fs.rmSync(dir, { recursive: true, force: true }); }
}
module.exports = { renderVideo3D, buka };
if (require.main === module) { const A = (n) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : undefined; }; renderVideo3D(JSON.parse(fs.readFileSync(A('story'), 'utf8')), A('keluar'), A('audio'), null, A('sampul')).then((r) => console.log(`render ${r.frame} bingkai dalam ${r.detik.toFixed(0)} dtk`)).catch((e) => { console.error(e); process.exit(1); }); }
