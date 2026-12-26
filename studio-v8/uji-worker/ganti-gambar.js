'use strict';
// Video yang gambarnya diganti di tempat yang sama (workflow Produksi mode "gambar", laporan rapikan/ganti): yang ditonton di studio harus sama dengan yang diunggah. posting.js sungguhan, Worker sungguhan di memori,
// GitHub/YouTube/Facebook/Telegram tiruan. Dulu posting mengambil berkas menurut nama <id>.mp4, jadi yang tayang gambar LAMA.   node uji-worker/ganti-gambar.js   [LAMA=<folder studio-v8 lama>]
const fs = require('fs'), path = require('path'), cp = require('child_process'), http = require('http'), AKAR = path.join(__dirname, '..');
if (process.env.GG_ANAK) {
  const asli = globalThis.fetch, W = process.env.WORKER_URL, A = JSON.parse(process.env.GG_ANAK), j = (x) => Response.json(x), cek = (b) => Buffer.from(b).toString().slice(0, 40);
  globalThis.fetch = async (u, o = {}) => { u = String(u.url || u); if (u.startsWith(W)) return asli(u, o); let m;
    if ((m = u.match(/repos\/([^/]+\/[^/]+)\/releases\/tags\//))) return j({ id: m[1] === 'uji/studio-gudang' ? 1 : 2 }); if ((m = u.match(/repos\/([^/]+\/[^/]+)\/releases\/\d+\/assets/))) return j(A.filter((x) => x.repo === m[1]).map((x) => ({ id: x.id, name: x.name, url: 'https://api.github.com/unduh/' + x.id })));
    if ((m = u.match(/unduh\/(\d+)$/))) { const x = A.find((y) => y.id === Number(m[1])); return new Response(/json$/.test(x.name) ? JSON.stringify({ judul: 'Judul ' + x.isi, caption: 'C', tagar: ['a'], profil: x.profil, durasi: 30, id: x.name.split('.')[0] }) : x.isi); }
    if (/uploadType/.test(u)) { console.log('JUDUL-YT ' + JSON.parse(o.body).snippet.title); return new Response('', { headers: { location: 'https://unggah/yt' } }); } if (/unggah\/yt$/.test(u)) { console.log('YT ' + cek(o.body)); return j({ id: 'YTYTYTYTYT1' }); } if (/unggah\/fb$/.test(u)) { console.log('FB ' + cek(o.body)); return j({ success: true }); }
    if (/sendVideo/.test(u)) { console.log('BOT ' + cek(await o.body.get('video').arrayBuffer())); return j({ ok: true, result: {} }); } if (/graph\.facebook/.test(u)) return j({ id: 'F1', video_id: 'F1', upload_url: 'https://unggah/fb', success: true, status: { video_status: 'ready' } }); return j({ ok: true, result: {} }); };
  return;
}
(async () => {
  const { dunia, jam, ok, selesai, BARU } = await import('./tiruan.mjs'), asli = globalThis.fetch, P = 'uji/studio-gudang', U = 'uji/tes', PL = process.env.LAMA;
  const berkas = (id, isi, n, repo, profil) => ['mp4', 'jpg', 'json'].map((x, i) => ({ id: n + i, name: `${id}.${x}`, isi, repo, profil })), aset = (n, repo) => ({ mp4: { id: n, repo }, jpg: { id: n + 1, repo }, json: { id: n + 2, repo } });
  const coba = async ({ profil, repo, ganti, hilang, worker = BARU, akar = AKAR }) => {
    jam('2027-01-20T10:00:00+07:00'); const d = dunia(); if (worker !== BARU) await d.pasang(worker); await d.masuk(); d.kv.set('setelan', JSON.stringify({ postingAktif: true, jamPosting: 19 })); d.kv.set('setelanAkun:3d', JSON.stringify({ v: 3, tt: true, aktif: true, jamPosting: 20, platform: { youtube: true, facebook: true, tiktok: true } })); d.kv.set('yt_refresh:3d', 'RT3d');
    d.taruh('v26x1', 'antre', { profil, durasi: 30, aset: aset(11, repo) }); let A = [...berkas('v26x1', 'LAMA', 11, repo, profil), ...berkas('v26x1-gab1', 'BARU', 21, repo, profil)]; if (hilang) A = A.filter((x) => x.id < 21);
    let b = {}; if (ganti) b = await (await d.minta('/api/lapor', { jenis: 'rapikan', profil, ganti: [{ id: 'v26x1', aset: aset(21, repo), durasi: 30 }] })).json(); jam(profil === 'satir' ? '19:00' : '20:00'); await d.cron(); const inp = d.picu('posting')[0] || {};
    const srv = http.createServer((q, r) => { let t = ''; q.on('data', (c) => { t += c; }); q.on('end', async () => { const x = await d.minta(q.url, q.method === 'POST' ? JSON.parse(t || '{}') : undefined, { 'x-kunci': q.headers['x-kunci'] || '' }); r.statusCode = x.status; r.end(Buffer.from(await x.arrayBuffer())); }); }); await new Promise((z) => srv.listen(0, z)); globalThis.fetch = asli;
    const env = { ...process.env, WORKER_URL: 'http://localhost:' + srv.address().port, HOOK_SECRET: 'h', VIDEO_ID: inp.video_id, PLATFORM: inp.platform, PRIVASI: 'public', GITHUB_RUN_ID: '7', GITHUB_RUN_ATTEMPT: '1', GITHUB_TOKEN: 't', GITHUB_REPOSITORY: U, GUDANG_TOKEN: 't', GUDANG_REPO: P, FB_PAGE_ID: '1', FB_PAGE_TOKEN: 't', FB_PAGE_ID_3D: '3', FB_PAGE_TOKEN_3D: 't', TELEGRAM_BOT_TOKEN: 't', TELEGRAM_CHAT_ID: '9', JEDA_LAPOR: '1', JEDA_FB: '1', GG_ANAK: JSON.stringify(A) };
    const log = await new Promise((ya) => { const p = cp.spawn(process.execPath, ['-r', __filename, 'pipeline/posting.js'], { cwd: akar, env, stdio: ['ignore', 'pipe', 'pipe'] }); let l = ''; for (const s of [p.stdout, p.stderr]) s.on('data', (x) => { l += x; }); const m = setTimeout(() => p.kill(), 100000); p.on('close', () => { clearTimeout(m); ya(l); }); }); srv.close(); return { log, v: d.video('v26x1'), b };
  };
  const isi = (r, x) => r.v.status === 'terposting' && ['YT ', 'FB ', 'BOT ', 'JUDUL-YT Judul '].every((k) => r.log.includes(k + x)) && !r.log.includes((x === 'BARU' ? 'YT LAMA' : 'YT BARU'));
  let r = await coba({ profil: '3d', repo: P, ganti: true }); ok('Karin, gambar sudah diganti: YouTube, Facebook, dan bot menerima gambar BARU, sama dengan yang ditonton di studio', r.b.ganti === 1 && isi(r, 'BARU'), r.log.slice(-600));
  r = await coba({ profil: '3d', repo: P }); ok('Karin, tidak pernah diganti: seperti dulu', isi(r, 'LAMA'), r.log.slice(-600));
  r = await coba({ profil: 'satir', repo: U }); ok('Satir di gudang lama: seperti dulu', isi(r, 'LAMA'), r.log.slice(-600));
  r = await coba({ profil: '3d', repo: P, ganti: true, hilang: true }); ok('berkas penggantinya hilang dari gudang: tetap tayang memakai berkas menurut nama', isi(r, 'LAMA'), r.log.slice(-600));
  if (PL) for (const [n, o] of [['Worker lama, pipeline baru', { worker: path.join(PL, 'worker/worker.js') }], ['Worker baru, pipeline lama', { akar: PL }]]) { r = await coba({ profil: '3d', repo: P, ganti: true, ...o }); ok(`${n}: tetap tayang (gambarnya masih yang lama, seperti di 8.22.1)`, r.b.ganti === 1 && isi(r, 'LAMA'), r.log.slice(-600)); r = await coba({ profil: 'satir', repo: U, ...o }); ok(`${n}: Satir seperti dulu`, isi(r, 'LAMA'), r.log.slice(-600)); }
  selesai();
})();
