// Posting ke Instagram dengan Meta tiruan (tanpa jaringan). node uji-worker/instagram.js
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
if (process.argv[2] === 'anak') {
  const M = process.argv[3], d = fs.mkdtempSync(path.join(os.tmpdir(), 'ig-')); let cek = 0, terbit = 0;
  require('../pipeline/gudang').ambil = async (n) => { const f = path.join(d, n); fs.writeFileSync(f, /json$/.test(n) ? JSON.stringify({ judul: 'Judul', caption: 'Isi caption', tagar: Array.from({ length: 34 }, (_, i) => 'tag' + i), profil: '3d', durasi: 80 }) : 'isi-video'); return f; };
  const galat = (code, message, x = {}) => Response.json({ error: { code, message, ...x } }, { status: 400 });
  globalThis.fetch = async (u, o = {}) => {
    u = String(u); const H = o.headers || {}, b = typeof o.body === 'string' && o.body[0] === '{' ? JSON.parse(o.body) : null, catat = (x) => console.log('IG ' + JSON.stringify(x));
    if (/api\/lapor/.test(u)) { if (b.jenis === 'posting') console.log('LAPOR ' + JSON.stringify(b)); return Response.json({ boleh: true, ok: true }); }
    if (/api\.telegram/.test(u)) { console.log('TG ' + JSON.stringify(b ? b.text : o.body.get('caption'))); return Response.json({ ok: true }); }
    if (/video_reels/.test(u) || /rupload\.facebook\.com\/fb/.test(u)) return Response.json(/finish|\/fb/.test(u) ? { success: true } : { video_id: '77', upload_url: 'https://rupload.facebook.com/fb' });
    if (/\/me\?/.test(u)) return M === 'mati' ? galat(190, 'Error validating access token EAAabc123') : Response.json({ id: M === 'nyasar' ? '99' : '1', name: 'Pojok Bersuara', ...(M === 'tanpaig' ? {} : { instagram_business_account: { id: '555', username: 'pojok.bersuara' } }) });
    if (/debug_token/.test(u)) return Response.json({ data: { type: 'PAGE', expires_at: 0, scopes: ['instagram_basic', 'instagram_content_publish', 'pages_manage_posts'] } });
    if (/content_publishing_limit/.test(u)) return Response.json({ data: [{ quota_usage: 2, config: { quota_total: 100 } }] });
    if (/\/555\/media$/.test(u)) { catat({ langkah: 'wadah', versi: u.split('/')[3], b }); return Response.json({ id: 'W1', uri: 'https://rupload.facebook.com/ig-api-upload/v21.0/W1' }); }
    if (/ig-api-upload/.test(u)) { catat({ langkah: 'unggah', auth: H.authorization, offset: H.offset, besar: H.file_size, panjang: o.body.length }); return Response.json(M === 'tolak' ? { debug_info: { message: 'rusak' } } : { success: true }); }
    if (/\/W1\?|ids=W1/.test(u)) { cek++; if (M === 'galat33' && !/ids=/.test(u)) return galat(100, 'Unsupported get request', { error_subcode: 33 }); const s = { status_code: terbit ? 'PUBLISHED' : M === 'olahgagal' ? 'ERROR' : cek < 3 && M !== 'galat33' ? 'IN_PROGRESS' : 'FINISHED' }; return Response.json(/ids=/.test(u) ? { W1: s } : s); }
    if (/media_publish/.test(u)) { terbit++; catat({ langkah: 'terbit', b }); if (M === 'putus') throw new Error('socket hang up'); if (M === 'penuh') { terbit = 0; return galat(9, 'limit'); } return Response.json({ id: 'M9' }); }
    if (/\/M9\?/.test(u)) return Response.json({ permalink: 'https://www.instagram.com/reel/ABC/' });
    return Response.json({ ok: true, boleh: true, id: '1' });
  };
  require('../pipeline/posting.js');
} else {
  let gagal = 0; const ok = (n, b, y) => { if (!b) gagal++; console.log(b ? '✅' : '❌', n, b ? '' : JSON.stringify(y).slice(0, 900)); };
  const jalan = (mode, id = 'v1abc', x = {}) => { let t; try { t = execFileSync(process.execPath, [__filename, 'anak', mode], { env: { PATH: process.env.PATH, VIDEO_ID: id, PLATFORM: '{"youtube":false}', FB_PAGE_ID_3D: '1', FB_PAGE_TOKEN_3D: 'fb', IG_TOKEN_3D: 'igtok', IG_JEDA: '1', TELEGRAM_BOT_TOKEN: 't', TELEGRAM_CHAT_ID: '9', WORKER_URL: 'https://w', HOOK_SECRET: 'h', ...x }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); } catch (e) { t = String(e.stdout); }
    const L = t.split('\n'), amb = (a) => L.filter((l) => l.startsWith(a)).map((l) => JSON.parse(l.slice(a.length))); return { t, ig: amb('IG '), lapor: amb('LAPOR '), tg: amb('TG ') }; };
  const langkah = (r) => r.ig.map((x) => x.langkah).join('>'), akhir = (r) => (r.lapor.at(-1) || {}).hasil || {};
  const a = jalan('biasa'), w = a.ig[0] || {}; ok('urutan wadah, unggah, terbit', langkah(a) === 'wadah>unggah>terbit', a.t);
  ok('isian wadah: REELS, resumable, caption tanpa #shorts, tagar paling banyak 30', w.b.media_type === 'REELS' && w.b.upload_type === 'resumable' && /^Isi caption/.test(w.b.caption) && !/#shorts/i.test(w.b.caption) && w.b.caption.match(/#/g).length === 30, w);
  ok('unggah memakai token Instagram dan ukuran berkas asli', a.ig[1].auth === 'OAuth igtok' && a.ig[1].offset === '0' && a.ig[1].besar === '9' && a.ig[1].panjang === 9, a.ig[1]);
  ok('laporan dan pesan bot memuat tautannya', akhir(a).instagram.url === 'https://www.instagram.com/reel/ABC/' && akhir(a).facebook.ok && a.tg.some((x) => /✅ Instagram https:\/\/www\.instagram\.com\/reel\/ABC/.test(x)), [akhir(a), a.tg]);
  const n = jalan('biasa', 'v1abc', { IG_TOKEN_3D: '' }); ok('kunci belum dipasang: Instagram tidak disebut, yang lain jalan', !n.ig.length && !('instagram' in akhir(n)) && akhir(n).facebook.ok && !n.tg.some((x) => /Instagram/.test(x)), n.t);
  const m = jalan('biasa', 'v1abc', { PLATFORM: '{"youtube":false,"instagram":false}' }); ok('dimatikan di setelan', !m.ig.length && akhir(m).instagram.lewati, akhir(m));
  const u = jalan('biasa', 'uji-video-v1abc'); ok('uji: diunggah tetapi tidak diterbitkan', langkah(u) === 'wadah>unggah' && u.tg.some((x) => /UJI/.test(x)), u.t);
  for (const [md, re, k] of [['mati', /kunci Instagram Pojok Bersuara mati/, 0], ['nyasar', /supaya tidak nyasar/, 0], ['tanpaig', /belum terhubung ke Instagram/, 0], ['tolak', /IG unggah/, 2], ['olahgagal', /IG olah/, 2], ['penuh', /IG terbit/, 3]]) { const r = jalan(md), h = akhir(r); ok(`${md}: Instagram gagal dengan alasan, Facebook tetap tayang`, !h.instagram.ok && re.test(h.instagram.pesan) && h.facebook.ok && r.lapor.at(-1).ok && r.ig.length === k && !/EAAabc/.test(r.t), r.t); }
  const p = jalan('putus'); ok('jawaban terbit hilang di jalan: dicek dulu, tidak diterbitkan dua kali', akhir(p).instagram.ok && langkah(p) === 'wadah>unggah>terbit', p.t); const g = jalan('galat33'); ok('galat 100/33 saat membaca keadaan: dibaca dengan cara lain', akhir(g).instagram.ok, g.t);
  const i = jalan('tanpaig', 'v1abc', { IG_ID_3D: '555' }); ok('nomor akun bisa diisi tangan', akhir(i).instagram.ok, i.t);
  const s = jalan('biasa', 'susul-instagram-v1abc'); ok('susulan: hanya Instagram, catatan antrean tidak disentuh', langkah(s) === 'wadah>unggah>terbit' && !s.lapor.length && s.tg.length === 1 && !/Facebook/.test(s.tg[0]), s.t);
  const c = jalan('biasa', 'cek-akun'); ok('cek-akun membaca Instagram tanpa mengunggah', !c.ig.length && /OK +Pojok Bersuara \| Instagram: @pojok\.bersuara/.test(c.t) && /terpakai 2 dari 100/.test(c.t) && /INFO +Setengah Sadar \| Instagram: IG_TOKEN belum diisi/.test(c.t), c.t);
  console.log(gagal ? gagal + ' gagal' : 'semua lolos'); process.exit(gagal ? 1 : 0);
}
