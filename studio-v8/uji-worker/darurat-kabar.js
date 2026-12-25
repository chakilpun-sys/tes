// Kabar hasil posting harus sampai ke pemilik walau video gagal dikirim ke bot, dan galat kunci berisi langkah (tanpa jaringan). node uji-worker/darurat-kabar.js
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
if (process.argv[2] === 'anak') {
  const mode = process.argv[3], g = require('../pipeline/gudang'), d = fs.mkdtempSync(path.join(os.tmpdir(), 'dk-'));
  g.ambil = async (n) => { const f = path.join(d, n); fs.writeFileSync(f, /json$/.test(n) ? JSON.stringify({ judul: 'Judul uji', caption: 'C', tagar: ['a'], profil: 'satir' }) : 'video'); return f; };
  globalThis.fetch = async (u, o = {}) => { u = String(u);
    if (/klaim/.test(u)) return Response.json({ boleh: true }); if (/api\/lapor/.test(u)) return Response.json({ ok: true });
    if (/token\/youtube/.test(u)) return mode === 'kunci' ? Response.json({ galat: 'Gagal memperbarui token YouTube: {"error":"invalid_grant"}' }) : Response.json({ token: 'x' });
    if (/uploadType/.test(u)) return new Response('', { headers: { location: 'https://unggah' } }); if (/unggah$/.test(u)) { if (mode === 'putus') throw new TypeError('fetch failed'); return Response.json({ id: 'YTYTYTYTYT1' }); }
    if (/graph\.facebook/.test(u)) return Response.json(mode === 'kunci' ? { error: { message: 'Error validating access token', type: 'OAuthException', code: 190 } } : { success: true, video_id: '5', upload_url: 'https://fb' }); if (u === 'https://fb') return Response.json({ success: true });
    if (/sendVideo/.test(u)) { console.log('BOT ' + JSON.stringify(['video', o.body.get('caption')])); if (mode === 'besar') return Response.json({ ok: false, error_code: 413, description: 'Request Entity Too Large' }); if (mode === 'botputus') throw new TypeError('fetch failed'); return Response.json({ ok: true, result: {} }); }
    if (/sendMessage/.test(u)) console.log('BOT ' + JSON.stringify(['teks', JSON.parse(o.body).text])); return Response.json({ ok: true, result: {} }); };
  require('../pipeline/posting.js');
} else {
  let gagal = 0; const ok = (n, b, y) => { if (!b) gagal++; console.log(b ? '✅' : '❌', n, b ? '' : JSON.stringify(y)); };
  const jalan = (m) => spawnSync(process.execPath, [__filename, 'anak', m], { env: { ...process.env, VIDEO_ID: 'v1', PLATFORM: '{}', WORKER_URL: 'https://w', HOOK_SECRET: 'h', JEDA_LAPOR: '1', FB_PAGE_ID: '1', FB_PAGE_TOKEN: 't', TELEGRAM_BOT_TOKEN: 't', TELEGRAM_CHAT_ID: '9' }, encoding: 'utf8' }).stdout.split('\n').filter((x) => x.startsWith('BOT ')).map((x) => JSON.parse(x.slice(4)));
  const a = jalan('biasa'); ok('biasa: tetap satu pesan video', a.length === 1 && a[0][0] === 'video' && /youtube\.com/.test(a[0][1]) && a[0][1].startsWith('📤 <b>Tayang di Setengah Sadar:</b>'), a);
  for (const m of ['besar', 'botputus']) { const b = jalan(m).filter((x) => x[0] === 'teks'); ok(`${m}: hasil posting tetap sampai sebagai teks, tautannya ada`, b.length === 2 && /youtube\.com/.test(b[0][1]) && /facebook\.com/.test(b[0][1]) && /studio/.test(b[1][1]), b); }
  const k = jalan('kunci')[0][1]; ok('kunci YouTube dan Facebook mati: pesan berisi langkah, bukan kode galat', /Setelan → YouTube → Ulangi/.test(k) && /FB_PAGE_TOKEN/.test(k) && /PERAWATAN/.test(k) && !/invalid_grant|OAuthException/.test(k), k);
  ok('dua-duanya gagal: judulnya "Gagal tayang", bukan "Tayang"', k.startsWith('❌ <b>Gagal tayang di Setengah Sadar:</b>'), k);
  const p = jalan('putus')[0][1]; ok('hanya YouTube yang gagal: tetap "Tayang", karena Facebook tayang', p.startsWith('📤 <b>Tayang di Setengah Sadar:</b>') && /❌ YouTube/.test(p) && /✅ Facebook/.test(p), p); ok('putus saat mengunggah: diingatkan memeriksa kanal dulu', /periksa kanalnya dulu/.test(p), p);
  console.log(gagal ? gagal + ' gagal' : 'semua lolos'); process.exit(gagal ? 1 : 0);
}
