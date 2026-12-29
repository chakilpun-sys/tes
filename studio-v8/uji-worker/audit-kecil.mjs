// Empat perbaikan kecil dari audit 30 Des 2026 (tanpa jaringan). node uji-worker/audit-kecil.mjs
import fs from 'fs'; import { createRequire } from 'module'; const butuh = createRequire(import.meta.url), baca = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
let n = 0, gagal = 0; const ok = (t, b) => { n++; if (!b) { gagal++; console.log('❌', t); } };
const ui = baca('../ui/index.html'), A = ui.match(/const esc = .*\n.*const alamat = .*;/)[0], { alamat } = new Function(A + '; return { alamat }')();
ok('tautan berita biasa tetap jalan', alamat('https://a.id/x?a=1&b=2') === 'https://a.id/x?a=1&amp;b=2' && alamat('http://a.id') === 'http://a.id'); for (const u of ['javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,x', '', null]) ok('tautan aneh dimatikan: ' + u, alamat(u) === '#');
ok('tidak ada tautan luar yang lolos tanpa disaring', !/href="\$\{esc\(/.test(ui));
const P = butuh('../pipeline/profil.js'); ok('tanpa gaya = Satir', P.ambil().nama === P.ambil('satir').nama && P.ambil('').nama === P.ambil('satir').nama); for (const x of ['satir', 'satir_cerita', 'senter', '3d']) ok('gaya ' + x, !!P.ambil(x).nama);
let e = ''; try { P.ambil('sartir'); } catch (x) { e = x.message; } ok('gaya salah ketik berhenti, tidak jadi video Satir', /tidak dikenal/.test(e));
const w = baca('../worker/worker.js'), R = new RegExp(w.match(/!\/(\^\[\\w-\]\{1,80\}\$)\/\.test\(String\(d\.video\.id/)[1]); ok('id video asli diterima', ['v2612261219m88', 'v2612290500-3d'].every((x) => R.test(x))); ok('id karangan ditolak', !["v1','post');x('", 'a b', '<b>'].some((x) => R.test(x)));
ok('pita pasar tanpa persen karangan', !/toFixed\(1\)\.replace\('\.', ','\)\}%/.test(baca('../mesin/latar.js')));
console.log(`audit-kecil: ${n} uji, ${gagal} gagal`); process.exit(gagal ? 1 : 0);
