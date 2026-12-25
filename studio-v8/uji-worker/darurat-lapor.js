// Laporan akhir ke Worker tidak boleh hilang, dan hasil posting dicatat begitu satu platform berhasil (tanpa jaringan). node uji-worker/darurat-lapor.js
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
if (process.argv[2] === 'anak') {
  const mode = process.argv[3], g = require('../pipeline/gudang'), d = fs.mkdtempSync(path.join(os.tmpdir(), 'dl-')); let lapor = 0;
  g.ambil = async (n) => { const f = path.join(d, n); fs.writeFileSync(f, /json$/.test(n) ? JSON.stringify({ judul: 'J', caption: 'C', tagar: ['a'], profil: 'satir' }) : 'video'); return f; };
  globalThis.fetch = async (u, o = {}) => { u = String(u);
    if (/klaim/.test(u)) return Response.json({ boleh: true });
    if (/api\/lapor/.test(u)) { const b = JSON.parse(o.body); console.log('LAPOR ' + JSON.stringify([b.ok, Object.keys(b.hasil || {}), b.tahap || ''])); lapor++; if (mode === 'worker500' && lapor <= 3) return new Response('x', { status: 500 }); if (mode === 'mati') throw new TypeError('fetch failed'); if (mode === 'kunci') return new Response('x', { status: 401 }); return Response.json({ ok: true }); }
    if (/token\/youtube/.test(u)) return Response.json({ token: 'x' }); if (/uploadType/.test(u)) return new Response('', { headers: { location: 'https://unggah' } }); if (/unggah$/.test(u)) return Response.json({ id: 'YTYTYTYTYT1' });
    if (/graph\.facebook/.test(u)) { if (mode === 'putus') process.exit(9); /* mesin dimatikan tepat sesudah YouTube */ return Response.json({ error: { message: 'x', code: 1 } }); }
    return Response.json({ ok: true }); };
  if (mode === 'progres') { const k = require('../pipeline/kirim'); (async () => { mati(); await k.lapor({ job: 'j', tahap: 'render' }); console.log('SELESAI'); })(); function mati() { globalThis.fetch = async (u, o) => { console.log('LAPOR ' + JSON.stringify([JSON.parse(o.body).tahap])); throw new TypeError('fetch failed'); }; } } else require('../pipeline/posting.js');
} else {
  let gagal = 0; const ok = (n, b, y) => { if (!b) gagal++; console.log(b ? '✅' : '❌', n, b ? '' : JSON.stringify(y)); };
  const jalan = (m) => { const r = spawnSync(process.execPath, [__filename, 'anak', m], { env: { ...process.env, VIDEO_ID: 'v1', PLATFORM: '{}', WORKER_URL: 'https://w', HOOK_SECRET: 'h', JEDA_LAPOR: '1', FB_PAGE_ID: '1', FB_PAGE_TOKEN: 't', TELEGRAM_BOT_TOKEN: 't', TELEGRAM_CHAT_ID: '9' }, encoding: 'utf8' }); return r.stdout.split('\n').filter((x) => x.startsWith('LAPOR ')).map((x) => JSON.parse(x.slice(6))); };
  const p = jalan('putus'); ok('mesin mati sesudah YouTube berhasil: Worker sudah tahu video ini tayang', p.length === 1 && p[0][0] === true && p[0][1].join() === 'youtube', p);
  const w = jalan('worker500'); ok('Worker galat 3 kali: laporan akhirnya sampai', w.length >= 5 && w.at(-1)[1].includes('facebook'), w); const m = jalan('mati'); ok('Worker mati total: berhenti sesudah 5 kali per laporan', m.length === 10, m.length); const k = jalan('kunci'); ok('kunci salah: tidak diulang', k.length === 2, k.length); const r = jalan('progres'); ok('laporan progres biasa tidak diulang', r.length === 1, r);
  console.log(gagal ? gagal + ' gagal' : 'semua lolos'); process.exit(gagal ? 1 : 0);
}
