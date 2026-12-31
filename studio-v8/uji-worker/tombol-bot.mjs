// Tombol di pesan bot: langsung berubah saat ditekan, kembali bila gagal, dan ikut berubah bila keputusannya diambil di studio atau videonya tayang. Tanpa jaringan.
import { dunia, jam, ok, selesai } from './tiruan.mjs';
jam('2027-01-20T10:00:00+07:00'); const d = dunia(); await d.masuk();
await d.minta('/api/lapor', { job: 'j0', tahap: 'selesai', persen: 100 }); const alamat = JSON.parse(d.log.find((x) => /setWebhook/.test(x[0]))[1]), jalur = new URL(alamat.url).pathname;
const NILAI = (id) => [[{ text: '👎 Jelek (hapus)', callback_data: 'g:jelek:' + id }, { text: '🔁 Revisi', callback_data: 'g:revisi:' + id }], [{ text: '✅ Terima', callback_data: 'g:terima:' + id }]];
const layar = new Map(), pesanBot = (id, no) => { const p = { chat: { id: 9 }, message_id: no, caption: 'Video ' + id, video: {}, reply_markup: { inline_keyboard: NILAI(id) } }; layar.set(no, p); return p; };
/** jalankan sesuatu, lalu terapkan semua perubahan pesan seperti Telegram; kembalikan urutan tombol yang sempat terlihat di pesan itu */
const amati = async (no, f) => { const n = d.log.length; await f(); const lihat = []; for (const [u, b] of d.log.slice(n)) { const m = u.split('/').pop(), x = b ? JSON.parse(b) : {}; if (!/^editMessage/.test(m) || !layar.has(x.message_id)) continue; const p = layar.get(x.message_id); if (x.caption != null) p.caption = x.caption; p.reply_markup = x.reply_markup; if (x.message_id === no) lihat.push(tb(p)); } return lihat; };
const tb = (p) => p.reply_markup.inline_keyboard.flat().map((x) => x.text).join(), ketuk = (data, p, chat = 9) => amati(p.message_id, () => d.minta(jalur, { callback_query: { id: 'q', data, message: { ...p, chat: { id: chat } } } }, { 'x-telegram-bot-api-secret-token': alamat.secret_token }));
const lapor = (id, pesan, status) => d.minta('/api/lapor', { jenis: 'pesanbot', id, pesan, status }), jawaban = () => JSON.parse(d.log.filter((x) => /answerCallbackQuery/.test(x[0])).pop()[1]).text;

d.taruh('a', 'menunggu'); let p = pesanBot('a', 1), l = await ketuk('g:terima:a', p); ok('Terima: langsung ⏳, lalu status dan Tahan', l[0] === '⏳ Sedang diproses' && tb(p) === '✋ Tahan' && /✅ Diterima/.test(p.caption) && d.video('a').status === 'antre', l);
l = await ketuk('o:tahan:a', p); ok('Tahan: ⏳, lalu bisa dinilai lagi', l[0] === '⏳ Sedang diproses' && tb(p) === '👎 Jelek (hapus),✅ Terima' && d.video('a').status === 'menunggu', l);
l = await ketuk('g:jelek:a', p); ok('Jelek: ⏳, lalu pilihan alasan', l[0] === '⏳ Sedang diproses' && /Lewati/.test(tb(p)) && d.video('a').status === 'dihapus', l);
p = pesanBot('hilang', 2); l = await ketuk('g:terima:hilang', p); ok('gagal: tombol aslinya kembali utuh dan alasannya dikatakan', l.length === 2 && tb(p) === '👎 Jelek (hapus),🔁 Revisi,✅ Terima' && /^Gagal/.test(jawaban()), [l, jawaban()]);
d.taruh('c', 'menunggu'); p = pesanBot('c', 3); l = await ketuk('g:terima:c', p, 8); ok('orang lain menekan: tidak ada yang berubah', !l.length && d.video('c').status === 'menunggu');

// keputusan dari studio
ok('nomor pesan tersimpan di kunci sendiri, catatan video tidak disentuh', await (async () => { const v0 = d.kv.get('video:c'); await lapor('c', 3, 'menunggu'); return d.json('pesanBot:c') === 3 && d.kv.get('video:c') === v0; })());
l = await amati(3, () => d.aksi('c', 'setujui')); ok('Terima di studio: pesan bot ikut berubah', tb(p) === '✅ Diterima lewat studio,✋ Tahan' && l.length === 1, l);
l = await ketuk('x:diam:c', p); ok('tombol keterangan ditekan: tidak berakibat apa pun', !l.length && d.video('c').status === 'antre' && /keterangan/.test(jawaban()));
await amati(3, () => d.aksi('c', 'tahan')); ok('Tahan di studio: bisa dinilai lagi dari bot', tb(p) === '👎 Jelek (hapus),✅ Terima'); await ketuk('g:terima:c', p); ok('sesudah itu Terima di bot tetap jalan', d.video('c').status === 'antre');
await amati(3, () => d.minta('/api/lapor', { jenis: 'posting', id: 'c', ok: true, hasil: { youtube: { ok: true } } })); ok('sesudah tayang: tombol Tahan hilang, statusnya tertulis', tb(p) === '🚀 Sudah tayang' && d.video('c').status === 'terposting', tb(p));
d.taruh('e', 'menunggu'); p = pesanBot('e', 5); await lapor('e', 5, 'menunggu'); await amati(5, () => d.aksi('e', 'hapus')); ok('dihapus di studio', tb(p) === '🗑 Sudah dihapus lewat studio');
// keadaan berubah saat video masih dikirim; pesan baru menggantikan pesan lama
d.taruh('f', 'antre'); p = pesanBot('f', 6); await amati(6, () => lapor('f', 6, 'menunggu')); ok('sudah diterima sebelum pesannya sampai: tombolnya disesuaikan', tb(p) === '✅ Diterima,✋ Tahan', tb(p));
const q = pesanBot('f', 7); q.reply_markup.inline_keyboard = [[{ text: '✋ Tahan', callback_data: 'o:tahan:f' }]]; l = await amati(7, () => lapor('f', 7, 'antre')); ok('pesan versi baru: yang lama diberi tanda, yang baru utuh', tb(p) === '↪️ Sudah ada versi yang lebih baru' && !l.length && tb(q) === '✋ Tahan');
// prosesnya terputus: ⏳ bisa ditekan
q.reply_markup.inline_keyboard = [[{ text: '⏳ Sedang diproses', callback_data: 'x:tunggu:f' }]]; await ketuk('x:tunggu:f', q); ok('⏳ yang tertinggal bisa ditekan: keadaan terbaru muncul', tb(q) === '✅ Diterima,✋ Tahan', tb(q));
// laporan ngawur dan Telegram putus
const r1 = await (await lapor('tidakada', 9, 'menunggu')).json(), r2 = await (await lapor('f', 'x', 'antre')).json(); ok('laporan ngawur ditolak', !!r1.galat && !!r2.galat && !d.kv.has('pesanBot:tidakada'), [r1, r2]);
ok('tanpa kunci mesin ditolak', (await d.minta('/api/lapor', { jenis: 'pesanbot', id: 'f', pesan: 1 }, { 'x-kunci': 'salah', cookie: '' })).status === 401 && d.json('pesanBot:f') === 7);
d.taruh('g', 'menunggu'); await lapor('g', 8, 'menunggu'); d.rusak.telegram = 'putus'; const h = await d.aksi('g', 'setujui'); ok('Telegram putus: keputusan di studio tetap berhasil', h.status === 200 && d.video('g').status === 'antre', h); selesai();
