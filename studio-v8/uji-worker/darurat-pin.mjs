// Menebak PIN dari banyak alamat: harus tertahan tanpa menghabiskan jatah tulis KV (1.000/hari) yang juga dipakai posting.
import { dunia, jam, maju, ok, selesai } from './tiruan.mjs';
jam('2027-01-20T10:00:00+07:00'); const d = dunia(); await d.masuk(); const pin = (p, ip) => d.minta('/api/masuk', { pin: p }, { 'cf-connecting-ip': ip });
const t0 = d.n.tulis; const r = await Promise.all(Array.from({ length: 300 }, (_, i) => pin(String(200000 + i), `10.0.${i >> 8}.${i & 255}`).then((x) => x.status))); ok('300 tebakan serentak dari 300 alamat: paling banyak 12 diperiksa', r.filter((x) => x === 401).length <= 12 && r.filter((x) => x === 429).length >= 288, r.filter((x) => x === 401).length); ok('jatah tulis KV nyaris utuh', d.n.tulis - t0 <= 12, d.n.tulis - t0);
ok('HP yang sudah masuk tetap bisa', (await d.minta('/api/status')).status === 200); ok('PIN benar ikut ditahan sebentar, pesannya jelas', (await pin('123456', '1.1.1.1')).status === 429);
maju(16); ok('16 menit kemudian PIN benar diterima', (await pin('123456', '1.1.1.1')).status === 200); for (let i = 0; i < 40; i++) await pin('123456', '1.1.1.1'); ok('PIN benar tidak menghabiskan percobaan', (await pin('123456', '1.1.1.1')).status === 200);
maju(16); for (let i = 0; i < 5; i++) await pin('9', '2.2.2.2'); ok('batas lama tetap: 5 kali salah dari satu alamat dikunci', (await pin('123456', '2.2.2.2')).status === 429 && (await pin('123456', '3.3.3.3')).status === 200);
selesai();
