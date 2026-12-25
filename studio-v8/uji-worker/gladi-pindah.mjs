// Gladi pemasangan 1: isi KV sungguhan dari Worker yang sedang terpasang, lalu Worker baru dipasang di atasnya dan berjalan 7 hari. Dibanding dengan dunia yang sama tanpa pemasangan.
// node uji-worker/gladi-pindah.mjs (±40 detik; perlu lama.mjs, lihat BACA.md)
import { jalankan, BARU, beda } from './gladi.mjs'; import { ok, selesai } from './tiruan.mjs';
const P = '2026-12-26T09:20', dari = '2026-12-26', ke = '2027-01-01', malam7 = (h, p) => h.malam(p, dari, ke), dobel = (h) => { const x = h.tayang.map((t) => t.id); return x.filter((a, i) => x.indexOf(a) !== i); };
const polos = await jalankan({ sampai: '2027-01-02T23:55' }), foto = {}; const baru = await jalankan({ pasang: [[P, BARU]], sampai: '2027-01-02T23:55', tiap: (t, h) => { if (t === P) { foto.kv = [...h.d.kv]; foto.idx = h.d.indeks(); foto.jobs = h.d.json('jobs').length; foto.setelan = Object.fromEntries(['senter', '3d'].map((p) => [p, h.d.kv.get('setelanAkun:' + p)])); } } });

ok('isi KV sebelum dipasang memang berbentuk lama', foto.idx.length > 30 && foto.idx.every((e) => !('episode' in e) && !('tayang' in e)) && !foto.kv.some(([k]) => /^(seriSorot|jelek|geser|kejar)/.test(k)) && foto.jobs >= 10 && !/"v":3/.test(foto.setelan.senter + foto.setelan['3d']), [foto.idx.length, foto.jobs, foto.setelan]);
ok('bagian 1 Piring Bapak sudah tayang, bagian 2 dan 3 masih antre saat dipasang', ['terposting', 'antre', 'antre'].join() === ['sorot12', 'sorot13', 'sorot14'].map((id) => foto.idx.find((e) => e.id === id).status).join(), foto.idx.filter((e) => /sorot1[2-4]/.test(e.id)));
ok('Satir tayang 7 malam jam 19.00', malam7(baru, 'satir').length === 7 && malam7(baru, 'satir').every((x) => / 19\.00 /.test(x)), malam7(baru, 'satir')); ok('Sorot tayang 7 malam jam 21.00', malam7(baru, 'senter').length === 7 && malam7(baru, 'senter').every((x) => / 21\.00 /.test(x)), malam7(baru, 'senter'));
for (const p of ['satir', 'senter']) ok(`urutan ${p} sama persis dengan tanpa pemasangan`, !beda(polos.malam(p), baru.malam(p)).length, beda(polos.malam(p), baru.malam(p)));
ok('Piring Bapak 2 dan 3 tayang berurutan sesudah dipasang', /26 21\.00 sorot13,12-27 21\.00 sorot14/.test(malam7(baru, 'senter').join()), malam7(baru, 'senter'));
ok('produksi sama persis, tanpa tambahan', !beda(polos.buat(), baru.buat()).length, beda(polos.buat(), baru.buat())); ok('Sorot dan Karin tidak membuat atau menayangkan apa pun sendiri', !baru.buat('senter').length && !baru.buat('3d').length && !baru.malam('3d').length, [baru.buat('senter'), baru.malam('3d')]);
ok('tidak ada tayang dobel, tidak ada mesin posting yang ditolak', !dobel(baru).length && !baru.klaimDitolak, dobel(baru)); ok('tidak ada galat', !baru.galat.length && !baru.d.pesan().some((x) => /^❌|Cron:/.test(x)), [baru.galat, baru.d.pesan().filter((x) => /^❌|Cron:/.test(x))]);
{ const p = (h) => h.d.pesan().map((x) => x.replace(/\s+/g, ' ')), b = beda(p(polos), p(baru)); ok('kabar bot sama persis', !b.length, b.slice(0, 3)); }
for (const id of ['kuno1', 'kuno2', 'kuno3', 'karin1', 'karin2', 'karin3', 'karin4']) ok(`catatan lama ${id} tidak berubah`, JSON.stringify(polos.d.video(id)) === JSON.stringify(baru.d.video(id)), [polos.d.video(id), baru.d.video(id)]);

// layar sesudah dipasang: semua akun terbaca, autopilot yang mati tetap mati, dan menyimpan setelan apa adanya tidak menyalakan apa pun
const s = await (await baru.d.minta('/api/status')).json(), a = await (await baru.d.minta('/api/antrean')).json(), k = Object.fromEntries((Array.isArray(s.akun) ? s.akun : Object.entries(s.akun).map(([id, x]) => ({ id, ...x }))).map((x) => [x.id, x.setelan || x]));
ok('layar: Sorot aktif tanpa autopilot, Karin mati seluruhnya', k.senter.aktif && !k.senter.autopilot && !k['3d'].aktif && !k['3d'].autopilot, k); ok('layar: antrean memuat catatan paling lama', JSON.stringify(a).includes('kuno1'), JSON.stringify(a).slice(0, 200));

// setiap saat pemasangan dalam sehari, tiap 5 menit di sekitar kejadian penting: hasil tujuh malam tetap sama
const saat = []; for (const j of [3, 4, 5, 6, 8, 9, 10, 19, 20, 21, 22]) for (const m of [0, 5, 10, 15, 20, 30]) saat.push(`2026-12-20T${String(j).padStart(2, '0')}:${String(m).padStart(2, '0')}`); const buruk = [];
const acuan = await jalankan({ sampai: '2026-12-24T23:55' }); for (const t of saat) { const h = await jalankan({ pasang: [[t, BARU]], sampai: '2026-12-24T23:55' }); const b = [...['satir', 'senter', '3d'].flatMap((p) => beda(acuan.malam(p), h.malam(p))), ...beda(acuan.buat(), h.buat()), ...dobel(h), ...h.galat]; if (b.length || h.klaimDitolak) buruk.push([t, b.slice(0, 2)]); }
ok(`${saat.length} saat pemasangan (produksi dan posting sedang berjalan termasuk): malam dan produksi tidak berubah`, !buruk.length, buruk.slice(0, 6));
selesai();
