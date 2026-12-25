// Hak mengunggah: hanya satu mesin per posting, termasuk bila orang menekan "Re-run jobs" di GitHub.
import { createRequire } from 'node:module'; import { dunia, jam, ok, selesai } from './tiruan.mjs';
const kirim = createRequire(import.meta.url)('../pipeline/kirim.js'); process.env.WORKER_URL = 'https://s.dev'; process.env.HOOK_SECRET = 'h';
jam('2027-01-20T19:00:00+07:00'); const d = dunia(); await d.masuk(); d.taruh('s1', 'antre'); await d.cron();
const klaim = async (run, ke) => { process.env.GITHUB_RUN_ID = run; process.env.GITHUB_RUN_ATTEMPT = ke; let b; globalThis.fetch = async (u, o) => { b = JSON.parse(o.body); return Response.json({}); }; await kirim.klaimPosting('s1'); return (await (await d.minta('/api/posting/klaim', b)).json()).boleh; };
ok('mesin pertama boleh', await klaim('77', '1')); ok('mesin yang sama bertanya lagi: tetap boleh', await klaim('77', '1')); ok('Re-run dari GitHub ditolak', !(await klaim('77', '2'))); ok('mesin lain ditolak', !(await klaim('88', '1')));
await d.minta('/api/lapor', { jenis: 'posting', id: 's1', ok: false, hasil: { umum: { pesan: 'x' } } }); await d.aksi('s1', 'post'); ok('sesudah Coba lagi di studio, mesin baru boleh', await klaim('99', '1'));
selesai();
