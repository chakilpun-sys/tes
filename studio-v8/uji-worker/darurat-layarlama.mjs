// Tombol ditekan dari layar yang belum terbaru: yang sudah tayang/dihapus tidak boleh kembali ke antrean.
import { dunia, jam, maju, ok, selesai } from './tiruan.mjs';
jam('2027-01-20T19:00:00+07:00'); const d = dunia(); await d.masuk(); d.taruh('s1', 'antre'); d.taruh('s2', 'antre'); d.taruh('m1', 'menunggu'); d.taruh('g1', 'gagal_posting'); await d.cron();
for (const a of ['utamakan', 'setujui', 'post', 'ulang', 'hapus']) { const r = await d.aksi('s1', a); ok(`sedang diposting + ${a}: ditolak`, r.status === 400 && d.video('s1').status === 'memposting', r); }
await d.minta('/api/lapor', { jenis: 'posting', id: 's1', ok: true, hasil: { youtube: { ok: true, url: 'u' }, tiktok: { ok: false, manual: true } } });
for (const a of ['utamakan', 'setujui', 'post', 'ulang', 'hapus']) { const r = await d.aksi('s1', a); ok(`sudah tayang + ${a}: ditolak, berkas utuh`, r.status === 400 && /sudah tayang/.test(r.galat) && d.video('s1').status === 'terposting' && d.video('s1').aset, r); }
ok('tanda TikTok tetap bisa', (await d.aksi('s1', 'tiktok_selesai')).status === 200); maju(24 * 60); await d.cron(); ok('besoknya video lain yang tayang', d.picu('posting').map((x) => x.video_id).join() === 's1,s2', d.picu('posting'));
await d.aksi('m1', 'hapus'); const r = await d.aksi('m1', 'setujui'); ok('sudah dihapus + setujui: ditolak', r.status === 400 && d.video('m1').status === 'dihapus', r); ok('yang gagal posting tetap bisa dicoba lagi', (await d.aksi('g1', 'post')).status === 200 && d.video('g1').status === 'memposting');
selesai();
