// Versi Graph Facebook (tanpa jaringan): bawaan, lewat env, hanya untuk uji, isian salah bentuk. node uji-worker/graph.js
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
if (process.argv[2] === 'anak') {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'gr-')); require('../pipeline/gudang').ambil = async (n) => { const f = path.join(d, n); fs.writeFileSync(f, /json$/.test(n) ? JSON.stringify({ judul: 'Judul', caption: 'c', tagar: [], profil: 'satir', durasi: 30 }) : 'video'); return f; };
  globalThis.fetch = async (u) => { u = String(u); if (/facebook/.test(u)) console.log('FB ' + u.replace(/access_token=[^&]*/, '')); return Response.json(/upload_phase=finish|unggah/.test(u) ? { success: true } : /video_reels/.test(u) ? { video_id: '77', upload_url: 'https://rupload.facebook.com/unggah' } : /\/me\?/.test(u) ? { id: '1', name: 'H' } : { boleh: true, ok: true }); };
  require('../pipeline/posting.js');
} else {
  let gagal = 0; const ok = (n, b, y) => { if (!b) gagal++; console.log(b ? '✅' : '❌', n, b ? '' : JSON.stringify(y)); };
  const jalan = (id, x = {}) => { let t; try { t = execFileSync(process.execPath, [__filename, 'anak'], { env: { PATH: process.env.PATH, VIDEO_ID: id, PLATFORM: '{"youtube":false,"instagram":false,"tiktok":false}', FB_PAGE_ID: '1', FB_PAGE_TOKEN: 't', WORKER_URL: 'https://w', HOOK_SECRET: 'h', ...x }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { t = String(e.stdout); } return t.split('\n').filter((l) => l.startsWith('FB ')).map((l) => l.slice(3)); };
  const versi = (l) => [...new Set(l.filter((u) => /graph\./.test(u)).map((u) => u.split('/')[3]))].join(), U = { FB_GRAPH_VERSI_UJI: 'v26.0' };
  const a = jalan('v1abc'); ok('bawaan v25.0, langkah dan alamat sama seperti dulu', a.length === 3 && a[0] === 'https://graph.facebook.com/v25.0/1/video_reels' && /^https:\/\/graph\.facebook\.com\/v25\.0\/1\/video_reels\?upload_phase=finish&video_id=77&video_state=PUBLISHED/.test(a[2]), a);
  ok('variabel kosong = bawaan', versi(jalan('v1abc', { FB_GRAPH_VERSI: '', FB_GRAPH_VERSI_UJI: '' })) === 'v25.0'); ok('FB_GRAPH_VERSI berlaku untuk posting', versi(jalan('v1abc', { FB_GRAPH_VERSI: ' v26.0 ' })) === 'v26.0'); ok('isian salah bentuk diabaikan', ['25', 'v25', 'v25.0/x', 'terbaru'].every((v) => versi(jalan('v1abc', { FB_GRAPH_VERSI: v })) === 'v25.0'));
  ok('versi uji tidak menyentuh posting harian', versi(jalan('v1abc', U)) === 'v25.0'); const u = jalan('uji-video-v1abc', U); ok('uji-video memakai versi uji dan tetap draf', versi(u) === 'v26.0' && /video_state=DRAFT/.test(u.at(-1)), u); const c = jalan('cek-akun', U); ok('cek-akun memakai versi uji, hanya membaca', versi(c) === 'v26.0' && !c.some((x) => /video_reels/.test(x)), c);
  const isi = fs.readdirSync(path.join(__dirname, '../pipeline')).filter((f) => /\.js$/.test(f) && f !== 'akun.js' && /graph\.facebook\.com/.test(fs.readFileSync(path.join(__dirname, '../pipeline', f), 'utf8'))); ok('versinya hanya ditulis di akun.js', !isi.length, isi);
  console.log(gagal ? gagal + ' gagal' : 'semua lolos'); process.exit(gagal ? 1 : 0);
}
