// Izin yang putus atau hampir habis dikabarkan pagi hari, sebelum jam tayang. Diam bila sehat.
import { dunia, jam, maju, ok, selesai } from './tiruan.mjs';
const siap = async (rusak, hari = 1) => { jam('2027-01-20T00:00:00+07:00'); const d = dunia(rusak); await d.masuk(); for (let i = 0; i < 24 * hari; i++) { await d.cron(); maju(60); } return d.pesan().filter((x) => /Perlu dibetulkan/.test(x)); };
let k = await siap({}); ok('semua sehat: tidak ada pesan', !k.length, k);
k = await siap({ yt: { RT3d: true } }); ok('izin YouTube satu akun putus: satu pesan, menyebut akunnya dan caranya', k.length === 1 && /Pojok Bersuara/.test(k[0]) && /Ulangi/.test(k[0]) && !/Satir|Sorot/.test(k[0]), k);
k = await siap({ github: 401 }); ok('GH_TOKEN mati: dikabarkan dengan cara', k.length === 1 && /GH_TOKEN/.test(k[0]) && /PERAWATAN\.md/.test(k[0]), k);
k = await siap({ github: 503 }); ok('GitHub hanya sedang gangguan: tidak disebut kunci mati', !k.length, k);
k = await siap({ kadaluwarsa: '2027-02-05 00:00:00 UTC' }, 20); ok('mau habis: dikabarkan 14, 7, 3, 2, 1 hari sebelumnya', k.length === 5 && [14, 7, 3, 2, 1].every((n, i) => k[i].includes(`${n} hari lagi`)), k);
{ jam('2027-01-20T09:00:00+07:00'); const d = dunia({ yt: { RT3d: true } }); await d.masuk(); d.kv.set('setelanAkun:3d', JSON.stringify({ v: 2, aktif: false })); await d.cron(); ok('akun yang dimatikan tidak diributkan', !d.pesan().length, d.pesan()); }
{ jam('2027-01-20T10:00:00+07:00'); const d = dunia(); await d.masuk(); const L = (t) => d.minta('/api/lapor', { job: 'j1', tahap: 'selesai', persen: 100, video: { id: 'n1', judul: 'N', durasi: 30, dibuat: new Date().toISOString(), aset: { mp4: { id: 1 }, ...(t ? { tokenHabis: t } : {}) } } }); await L('2027-01-28 00:00:00 UTC'); jam('2027-01-21T09:00:00+07:00'); await d.cron(); const q = d.pesan().filter((x) => /GUDANG_TOKEN/.test(x)); ok('GUDANG_TOKEN mau habis: dikabarkan dari tanggal yang dibawa video terakhir', q.length === 1 && /7 hari lagi/.test(q[0]) && !/GH_TOKEN/.test(q[0]), d.pesan()); }
selesai();
