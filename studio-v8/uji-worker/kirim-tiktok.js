// Pesan TikTok ke bot (tanpa jaringan): tombol ikut, caption panjang tanpa tombol salin, tombol ditolak = video tetap terkirim. node uji-worker/kirim-tiktok.js
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), os = require('os');
if (process.argv[2] === 'anak') {
  const g = require('../pipeline/gudang'), mode = process.argv[3], d = fs.mkdtempSync(path.join(os.tmpdir(), 'kt-')); g.ambil = async (n) => { const f = path.join(d, n); fs.writeFileSync(f, /json$/.test(n) ? JSON.stringify({ judul: 'Judul <uji>', caption: (mode === 'panjang' ? 'kata '.repeat(80) : 'Caption pendek'), tagar: ['satir'], profil: mode === 'senter' ? 'senter' : 'satir' }) : 'video'); return f; };
  globalThis.fetch = async (u, o) => { const t = o.body.get('reply_markup'), tb = t ? JSON.parse(t).inline_keyboard : null; console.log('KIRIM ' + JSON.stringify([String(u).split('/').pop(), tb, o.body.get('caption').length, o.body.get('caption')])); return Response.json(mode === 'tolak' && tb ? { ok: false, error_code: 400, description: 'Bad Request: BUTTON_TYPE_INVALID' } : { ok: true }); };
  require('../pipeline/posting.js');
} else {
  let gagal = 0; const ok = (n, b, y) => { if (!b) gagal++; console.log(b ? '✅' : '❌', n, b ? '' : JSON.stringify(y)); };
  const jalan = (m) => execFileSync(process.execPath, [__filename, 'anak', m], { env: { ...process.env, VIDEO_ID: 'kirim-tiktok-v1abc', TELEGRAM_BOT_TOKEN: 't', TELEGRAM_CHAT_ID: '9' }, encoding: 'utf8' }).split('\n').filter((x) => x.startsWith('KIRIM ')).map((x) => JSON.parse(x.slice(6)));
  const a = jalan('biasa'), b = jalan('panjang'), c = jalan('tolak'), s = jalan('senter');
  ok('biasa: satu pesan, tombol salin dan tombol tandai', a.length === 1 && a[0][0] === 'sendVideo' && a[0][1][0][0].copy_text.text === 'Caption pendek\n\n#satir' && a[0][1][1][0].callback_data === 't:tiktok:v1abc', a);
  ok('caption panjang: hanya tombol tandai, muat batas Telegram', b.length === 1 && b[0][1].length === 1 && b[0][2] <= 1024, b);
  ok('tombol ditolak Telegram: video tetap terkirim', c.length === 3 && c[2][1] === null, c); ok('pesannya menyebut akun yang benar', /unggah ke akun Setengah Sadar/.test(a[0][3]) && /unggah ke akun Sorot Misteri/.test(s[0][3]), s); console.log(gagal ? gagal + ' gagal' : 'semua lolos'); process.exit(gagal ? 1 : 0);
}
