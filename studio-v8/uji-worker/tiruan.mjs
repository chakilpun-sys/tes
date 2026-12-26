// Dunia tiruan untuk uji keadaan darurat (darurat-*.mjs): waktu bisa dimajukan, GitHub/Telegram/YouTube/KV bisa dibuat rusak, operasi dihitung.
// Tanpa jaringan dan tanpa kuota. Menguji Worker versi lain: WORKER=/jalur/worker.js node darurat-posting.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const D = path.dirname(fileURLToPath(import.meta.url)), T = fs.mkdtempSync(path.join(os.tmpdir(), 'tiruan-')), termuat = new Map(); process.on('exit', () => fs.rmSync(T, { recursive: true, force: true })); export const BARU = process.env.BARU || path.join(D, '../worker/worker.js');
/** Worker dari berkas mana pun, dimuat sekali. */
export const muat = async (f) => { if (!termuat.has(f)) { const g = path.join(T, `worker${termuat.size}.mjs`); fs.writeFileSync(g, fs.readFileSync(f, 'utf8')); termuat.set(f, (await import(pathToFileURL(g))).default); } return termuat.get(f); };
const W0 = await muat(process.env.WORKER || BARU);
let KINI = Date.parse('2027-01-20T00:00:00+07:00'); const D0 = Date; globalThis.Date = class extends D0 { constructor(...a) { a.length ? super(...a) : super(KINI); } static now() { return KINI; } };
export const jam = (t) => { KINI = D0.parse(t.length === 5 ? new D0(KINI + 7 * 3600e3).toISOString().slice(0, 11) + t + ':00+07:00' : t); }, maju = (menit) => { KINI += menit * 60e3; };
globalThis.caches = { default: { match: async () => null, put: async () => {} } };
/** rusak: { github: status HTTP, telegram: true, yt: { <refresh token>: true }, kvTulis: jumlah penulisan berikutnya yang ditolak, kvHabis: true, runs: () => daftar run produksi di GitHub (diisi mesin.mjs), daftar: isi stok/bertanggal.json di repo privat (objek), teks mentah, atau status HTTP, rss: (alamat) => isi berita, masa: true = masa berlaku KV ikut dihitung, tunggu: true = setTimeout tidak dipercepat (bila satu proses dengan Chrome) } */
export function dunia(rusak = {}) {
  let W = W0; const kv = new Map(), log = [], n = { baca: 0, tulis: 0, luar: 0 }, habis = new Map(); /* masa berlaku KV, dihitung hanya bila rusak.masa */
  const KV = {
    get: async (k, t) => { n.baca++; if (habis.has(k) && habis.get(k) <= Date.now()) { kv.delete(k); habis.delete(k); } const v = kv.get(k); return v == null ? null : t === 'json' ? JSON.parse(v) : v; },
    put: async (k, v, o) => { n.tulis++; if (rusak.kvHabis) throw new Error('KV put() limit exceeded for the day.'); if (rusak.kvTulis > 0) { rusak.kvTulis--; throw new Error('KV PUT failed: 429 Too Many Requests'); } kv.set(k, String(v)); if (rusak.masa && o && o.expirationTtl) habis.set(k, Date.now() + o.expirationTtl * 1e3); else habis.delete(k); },
    delete: async (k) => { n.tulis++; kv.delete(k); }
  };
  const env = { KV, HOOK_SECRET: 'h', STUDIO_PIN: '123456', GH_TOKEN: 'g', GH_REPO: 'a/b', TELEGRAM_BOT_TOKEN: 't', TELEGRAM_CHAT_ID: '9', GOOGLE_CLIENT_ID: 'c', GOOGLE_CLIENT_SECRET: 's' };
  const f = async (u, o = {}) => {
    n.luar++; u = String(u.url || u); log.push([u, typeof o.body === 'string' ? o.body : String(o.body || '')]);
    if (/api\.github\.com/.test(u)) { const h = rusak.kadaluwarsa ? { 'github-authentication-token-expiration': rusak.kadaluwarsa } : {}; if (rusak.github) return new Response('{"message":"Bad credentials"}', { status: rusak.github }); if (rusak.daftar !== undefined && /contents\/stok\/bertanggal\.json/.test(u)) return typeof rusak.daftar === 'number' ? new Response('{"message":"x"}', { status: rusak.daftar }) : new Response(typeof rusak.daftar === 'string' ? rusak.daftar : JSON.stringify(rusak.daftar)); if (o.method === 'DELETE') return new Response(null, { status: 204 }); if (rusak.runs && /studio-v8-produksi\.yml\/runs/.test(u)) return Response.json({ workflow_runs: rusak.runs() }); return /dispatches/.test(u) ? new Response(null, { status: 204 }) : Response.json({ id: 1 }, { headers: h }); }
    if (/telegram/.test(u)) { if (rusak.telegram) throw new TypeError('fetch failed'); return Response.json({ ok: true, result: {} }); }
    if (/oauth2\.googleapis/.test(u)) { const b = String(o.body), r = (b.match(/refresh_token=(\w+)/) || [])[1]; if (r && rusak.yt && rusak.yt[r]) return Response.json({ error: 'invalid_grant', error_description: 'Token has been expired or revoked.' }, { status: 400 }); return Response.json(r ? { access_token: 'AT-' + r } : { refresh_token: rusak.akunBaru || 'RTbaru', access_token: 'AT-' + (rusak.akunBaru || 'RTbaru') }); }
    if (/youtube\/v3\/channels/.test(u)) { const t = o.headers.authorization.slice(10); return Response.json({ items: [{ id: 'UC-' + t, snippet: { title: 'Kanal ' + t } }] }); }
    return new Response(rusak.rss ? rusak.rss(u) : '<rss></rss>');
  };
  const jalan = async (fn) => { globalThis.fetch = f; const t0 = globalThis.setTimeout; if (!rusak.tunggu) globalThis.setTimeout = (g, ms, ...a) => t0(g, 0, ...a); try { const tunggu = [], r = await fn({ waitUntil: (p) => tunggu.push(p) }); await Promise.all(tunggu); return r; } finally { globalThis.setTimeout = t0; } };
  let sesi = ''; const d = {
    kv, log, n, env, rusak, /** ganti Worker di tengah jalan, isi KV tetap (gladi pemasangan) */ pasang: async (berkas) => { W = await muat(berkas); }, cron: () => jalan((c) => W.scheduled({}, env, c)),
    minta: (p, body, h = {}) => jalan((c) => W.fetch(new Request('https://s.dev' + p, { redirect: 'manual', method: body === undefined ? 'GET' : 'POST', body: body === undefined ? undefined : JSON.stringify(body), headers: { 'content-type': 'application/json', cookie: sesi, 'x-kunci': 'h', ...h } }), env, c)),
    masuk: async () => { const r = await d.minta('/api/masuk', { pin: '123456' }); sesi = (r.headers.get('set-cookie') || '').split(';')[0]; },
    aksi: async (id, aksi) => { const r = await d.minta(`/api/video/${id}/aksi`, { aksi }); return { status: r.status, ...(await r.json()) }; },
    json: (k) => { const v = kv.get(k); return v == null ? null : JSON.parse(v); }, video: (id) => d.json('video:' + id), indeks: () => (d.json('videos') || []),
    /** taruh video langsung di gudang catatan */
    taruh: (id, status, x = {}) => { const v = { id, status, judul: 'Video ' + id, durasi: 30, dibuat: new Date().toISOString(), sumber: 'keseharian', catatan: [], mutu: { jumlahKalimat: 8, simpang: 0.1, sinkron: { ok: true } }, aset: { mp4: { id: 1 } }, ...x }; kv.set('video:' + id, JSON.stringify(v)); kv.set('videos', JSON.stringify([...d.indeks(), { id, status, dibuat: v.dibuat, prioritas: 0, terposting: v.terposting || null, tiktok: null, ...(x.profil ? { profil: x.profil } : {}) }])); return v; },
    pesan: () => log.filter((x) => /sendMessage/.test(x[0])).map((x) => JSON.parse(x[1]).text), picu: (apa) => log.filter((x) => x[0].includes(`studio-v8-${apa}.yml/dispatches`)).map((x) => JSON.parse(x[1]).inputs)
  };
  kv.set('botSatuArah2', '1'); kv.set('yt_refresh', 'RTsatir'); for (const p of ['senter', '3d']) { kv.set('yt_refresh:' + p, 'RT' + p); kv.set('setelanAkun:' + p, JSON.stringify({ v: 2, aktif: true })); }
  return d;
}
let gagal = 0, jumlah = 0; export const ok = (nama, b, x = '') => { jumlah++; if (!b) gagal++; console.log(b ? '✅' : '❌', nama, b ? '' : typeof x === 'string' ? x : JSON.stringify(x)); };
export const selesai = () => { console.log(`${jumlah} uji, ${gagal} gagal`); process.exit(gagal ? 1 : 0); };
