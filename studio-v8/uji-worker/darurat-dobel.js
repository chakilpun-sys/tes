// Tidak boleh tayang dobel: sambungan YouTube putus di tengah unggahan, dan Worker mati saat klaim (tanpa jaringan). node uji-worker/darurat-dobel.js
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
const ISI = 'x'.repeat(1000);
if (process.argv[2] === 'anak') {
  const mode = process.argv[3], g = require('../pipeline/gudang'), d = fs.mkdtempSync(path.join(os.tmpdir(), 'dd-')); let put = 0, klaim = 0; const catat = (...a) => console.log('CATAT ' + JSON.stringify(a));
  g.ambil = async (n, ke, nomor) => { catat('ambil', n, nomor || 0); const f = path.join(d, n); fs.writeFileSync(f, /json$/.test(n) ? JSON.stringify({ judul: 'J', caption: 'C', tagar: ['a'], profil: 'satir' }) : ISI); return f; };
  const aset = (id, name, created_at) => ({ id, name, created_at, url: 'https://aset/' + id });
  globalThis.fetch = async (u, o = {}) => { u = String(u); const h = o.headers || {};
    if (/klaim/.test(u)) { klaim++; if (/^mati/.test(mode)) throw new TypeError('fetch failed'); if (mode === 'sekejap' && klaim < 3) return new Response('x', { status: 503 }); return Response.json({ boleh: true, aset: { mp4: 7, json: 8 } }); }
    if (/workflows\/studio-v8-posting/.test(u)) { if (mode === 'mati-github') return new Response('x', { status: 500 }); return Response.json({ workflow_runs: [{ id: 55, display_title: 'Posting v1' }, { id: 54, display_title: 'Posting v9' }, { id: 52, display_title: 'Posting v1', conclusion: 'cancelled' }, ...(mode === 'mati-pernah' ? [{ id: 53, display_title: 'Posting v1', conclusion: 'success' }] : [])] }); }
    if (/releases\/tags/.test(u)) return Response.json({ id: 1 }); if (/releases\/1\/assets/.test(u)) return Response.json([aset(1, 'v1.mp4', '2026-12-25T00:00:00Z'), aset(2, 'v1.json', '2026-12-25T00:00:00Z'), aset(3, 'v1-g8r1p.mp4', '2026-12-29T00:00:00Z'), aset(4, 'v1-g8r1p.json', '2026-12-29T00:00:00Z'), aset(5, 'v12-aaaaa.mp4', '2026-12-30T00:00:00Z')]);
    if (/api\/lapor/.test(u)) { const b = JSON.parse(o.body); catat('lapor', b.ok, (b.hasil.youtube || {}).id || (b.hasil.youtube || {}).pesan || ''); return Response.json({ ok: true }); }
    if (/token\/youtube/.test(u)) return Response.json({ token: 'x' }); if (/uploadType/.test(u)) { catat('sesi'); return new Response('', { headers: { location: 'https://unggah' } }); }
    if (/unggah$/.test(u)) { put++; const cr = h['content-range'] || '', n = o.body ? o.body.length : 0; catat('put', cr, n); const jadi = () => Response.json({ id: 'YTYTYTYTYT1' }), kurang = (x) => new Response(null, { status: 308, headers: x ? { range: 'bytes=0-' + x } : {} });
      if (/^(mati|sekejap|biasa)/.test(mode)) return jadi(); if (put === 1) { if (mode === 'galat500') return new Response('x', { status: 503 }); throw new TypeError('fetch failed'); }
      if (mode === 'sudah-masuk' || mode === 'galat500') return jadi(); if (mode === 'separuh') return n ? jadi() : kurang(399); if (mode === 'kosong') return n ? jadi() : kurang(0); if (mode === 'hangus') return new Response('{"error":{}}', { status: 404 }); throw new TypeError('fetch failed'); }
    if (/sendMessage/.test(u) && /tidak diunggah/.test(o.body)) catat('kabar'); return Response.json({ ok: true, result: {} }); };
  require('../pipeline/posting.js');
} else {
  let gagal = 0; const ok = (n, b, y) => { if (!b) gagal++; console.log(b ? '✅' : '❌', n, b ? '' : JSON.stringify(y)); };
  const jalan = (m, tambah = {}) => { const r = spawnSync(process.execPath, [__filename, 'anak', m], { env: { ...process.env, VIDEO_ID: 'v1', PLATFORM: '{"facebook":false,"tiktok":false}', WORKER_URL: 'https://w', HOOK_SECRET: 'h', JEDA_LAPOR: '1', GITHUB_RUN_ID: '55', GITHUB_RUN_ATTEMPT: '1', GITHUB_REPOSITORY: 'a/b', GITHUB_TOKEN: 't', GUDANG_TOKEN: '', TELEGRAM_BOT_TOKEN: 't', TELEGRAM_CHAT_ID: '9', ...tambah }, encoding: 'utf8' }); const L = r.stdout.split('\n').filter((x) => x.startsWith('CATAT ')).map((x) => JSON.parse(x.slice(6))); return { L, kode: r.status, n: (k) => L.filter((x) => x[0] === k), akhir: L.filter((x) => x[0] === 'lapor').at(-1), err: r.stderr.slice(-400) }; };
  let h = jalan('biasa'); ok('biasa: satu sesi, satu kiriman', h.n('sesi').length === 1 && h.n('put').length === 1 && h.akhir[1], h);
  for (const [m, n] of [['sudah-masuk', 'sambungan putus padahal videonya sudah masuk: ketahuan, tidak dikirim lagi'], ['galat500', 'YouTube galat sesaat: ketahuan sudah masuk']]) { h = jalan(m); ok(n, h.n('sesi').length === 1 && h.n('put').filter((x) => x[2]).length === 1 && h.akhir[2] === 'YTYTYTYTYT1', h); }
  h = jalan('separuh'); ok('baru separuh masuk: sisanya saja yang dikirim, di sesi yang sama', h.n('sesi').length === 1 && h.n('put').some((x) => x[1] === 'bytes 400-999/1000' && x[2] === 600) && h.akhir[1], h);
  h = jalan('kosong'); ok('belum ada yang masuk: dikirim dari awal di sesi yang sama', h.n('sesi').length === 1 && h.akhir[1], h);
  for (const m of ['terus', 'hangus']) { h = jalan(m); ok(`tetap tidak pasti (${m}): tidak diulang, pemilik diminta memeriksa kanal`, h.n('sesi').length === 1 && !h.akhir[1] && /periksa kanalnya/.test(h.akhir[2]), h); }
  h = jalan('sekejap'); ok('Worker galat sebentar saat klaim: ditunggu, berkas yang benar dipakai', h.n('put').length === 1 && h.n('ambil')[0][2] === 7, h);
  h = jalan('mati'); ok('Worker mati, belum pernah diposting: jadwal tetap jalan dengan versi video terakhir', h.n('put').length === 1 && h.n('ambil')[0][2] === 3 && h.n('ambil')[1][2] === 4, h);
  h = jalan('mati-pernah'); ok('Worker mati, sudah pernah ada mesin untuk video ini: tidak diunggah, dikabarkan', !h.n('sesi').length && h.n('kabar').length === 1 && h.kode === 1, h);
  h = jalan('mati', { GITHUB_RUN_ATTEMPT: '2' }); ok('Worker mati, Re-run dari GitHub: tidak diunggah', !h.n('sesi').length, h);
  h = jalan('mati-github'); ok('Worker dan catatan GitHub sama-sama mati: jadwal tetap jalan', h.n('put').length === 1, h);
  console.log(gagal ? gagal + ' gagal' : 'semua lolos'); process.exit(gagal ? 1 : 0);
}
