'use strict';
/**
 * Studio v8 — pipeline/tiktok.js: TikTok otomatis lewat Buffer (paket gratis: 3 kanal). Tidak memakai Claude.
 * Kunci: secret BUFFER_KEY (satu untuk semua). Akun mana yang otomatis: variable TIKTOK_NAMA<akhiran akun> = nama pengguna TikTok-nya, tanpa @.
 * Salah satu kosong = akun itu tetap diunggah tangan lewat bot, persis seperti sebelumnya. Nama harus cocok persis: tidak pernah menebak kanal.
 * Tiga hasil: tayang (ok) | pasti tidak jadi (galat biasa, videonya dikirim ke bot) | belum pasti (galat .ragu: videonya dikirim ke bot dengan pesan "lihat TikTok dulu"). Tidak pernah dikirim dua kali.
 */
const { ambilAkun, AKUN } = require('./akun');
const env = (k) => (process.env[k] || '').trim(), polos = (s) => String(s || '').trim().replace(/^@/, '').toLowerCase(), tidur = (ms) => new Promise((r) => setTimeout(r, ms));
const JEDA = () => Number(process.env.TIKTOK_JEDA || 15000), ALAMAT = 'https://api.buffer.com';
const namaTiktok = (profil) => { const a = ambilAkun(profil); return a && env('BUFFER_KEY') ? polos(env('TIKTOK_NAMA' + a.akhiran)) : ''; };
const ragu = (pesan) => Object.assign(new Error(pesan), { ragu: true });
/** Pesan galat tanpa tautan (tautan video bertanda tangan) dan tanpa kunci. */
const aman = (x) => { let t = typeof x === 'string' ? x : JSON.stringify(x || ''); if (env('BUFFER_KEY')) t = t.split(env('BUFFER_KEY')).join('[kunci]'); return t.replace(/https?:\/\/[^\s"\\]+/g, '[tautan]').slice(0, 240); };

async function tanya(query, variables) {
  const r = await fetch(ALAMAT, { method: 'POST', signal: AbortSignal.timeout(60000), headers: { 'content-type': 'application/json', authorization: 'Bearer ' + env('BUFFER_KEY') }, body: JSON.stringify({ query, variables }) });
  const j = await r.json().catch(() => null); if (r.status === 401 || r.status === 403) throw Object.assign(new Error('kunci Buffer ditolak. Ganti BUFFER_KEY, caranya di PERAWATAN.md bagian TikTok'), { tolak: true });
  if (!j) throw new Error('Buffer HTTP ' + r.status); if (j.errors && j.errors.length) throw Object.assign(new Error('Buffer: ' + aman(j.errors.map((e) => e.message).join('; '))), { tolak: r.status < 500 }); return j.data || {};
}
async function kanalTiktok() {
  const o = ((await tanya('query { account { organizations { id } } }')).account || {}).organizations || [], semua = [];
  for (const { id } of o) semua.push(...((await tanya('query K($i: ChannelsInput!) { channels(input: $i) { id name displayName service } }', { i: { organizationId: id } })).channels || []));
  return semua.filter((k) => polos(k.service) === 'tiktok');
}
async function cariKanal(nama) {
  const L = await kanalTiktok(), c = L.filter((k) => [k.name, k.displayName].some((n) => polos(n) === nama)); if (c.length === 1) return c[0];
  throw new Error(`TikTok @${nama} ${c.length ? 'ada lebih dari satu' : 'belum tersambung'} di Buffer (yang tersambung: ${L.map((k) => '@' + polos(k.name)).join(', ') || 'tidak ada'})`);
}
/** Batas TikTok 2.200 huruf; #shorts hanya untuk YouTube. */
const captionTiktok = (meta) => [...`${meta.caption || meta.judul}\n\n${(meta.tagar || []).filter((t) => !/^shorts$/i.test(t)).map((t) => '#' + t).join(' ')}`.trim()].slice(0, 2200).join('');

/** tautan: fungsi yang memberi alamat sementara videonya (±1 jam), diambil sendiri oleh Buffer. */
async function keTiktok(meta, tautan) {
  const nama = namaTiktok(meta.profil), k = await cariKanal(nama); if (meta.uji) return { ok: true, uji: true, pesan: `uji: kanal @${nama} ada di Buffer, tidak diterbitkan` };
  const url = await tautan(); if (!url) throw new Error('alamat video tidak didapat');
  let d; try {
    d = (await tanya('mutation B($i: CreatePostInput!) { createPost(input: $i) { __typename ... on PostActionSuccess { post { id } } ... on MutationError { message } } }', { i: { text: captionTiktok(meta), channelId: k.id, schedulingType: 'automatic', mode: 'shareNow', assets: [{ video: { url } }] } })).createPost || {};
  } catch (e) { if (e.tolak) throw e; throw ragu('jawaban Buffer tidak sampai (' + aman(e.message) + ')'); }
  const id = (d.post || {}).id; if (!id) { if (d.message) throw new Error('Buffer menolak: ' + aman(d.message)); throw ragu('jawaban Buffer tidak dikenal: ' + aman(d)); }
  console.log('[tiktok] diterima Buffer'); let galat = '';
  for (let q = 0; q < 24; q++) { // ±6 menit
    await tidur(JEDA()); let p; try { p = (await tanya('query P($i: PostInput!) { post(input: $i) { id status externalLink } }', { i: { id } })).post || {}; } catch (e) { galat = aman(e.message); if (e.tolak && q >= 2) break; continue; }
    if (polos(p.status) === 'sent') return { ok: true, url: p.externalLink || `https://www.tiktok.com/@${nama}`, id };
    if (polos(p.status) === 'error') throw new Error('TikTok menolak videonya lewat Buffer. Alasannya ada di aplikasi Buffer');
    galat = 'keadaan terakhir: ' + aman(p.status || '?');
  }
  throw ragu('sudah diterima Buffer, belum pasti tayang (' + galat + ')');
}

/** Untuk cek-akun: hanya membaca. */
async function cekTiktok() {
  const pakai = Object.values(AKUN).map((a) => [a, polos(env('TIKTOK_NAMA' + a.akhiran))]); if (!env('BUFFER_KEY')) { console.log('INFO  TikTok lewat Buffer: belum ada kunci, tetap diunggah tangan'); return true; }
  let L; try { L = await kanalTiktok(); } catch (e) { console.log('GAGAL TikTok lewat Buffer: ' + aman(e.message)); return false; }
  console.log(`OK    Buffer: kunci diterima, TikTok tersambung: ${L.map((k) => '@' + polos(k.name)).join(', ') || 'belum ada'}`); let baik = true;
  for (const [a, n] of pakai) { if (!n) { console.log(`INFO  ${a.nama} | TikTok: diunggah tangan`); continue; } const c = L.filter((k) => [k.name, k.displayName].some((x) => polos(x) === n)).length === 1; if (!c) baik = false; console.log(`${c ? 'OK   ' : 'GAGAL'} ${a.nama} | TikTok: @${n} ${c ? 'otomatis lewat Buffer' : 'tidak ditemukan di Buffer'}`); }
  const isi = pakai.map((x) => x[1]).filter(Boolean); if (new Set(isi).size !== isi.length) { baik = false; console.log('GAGAL dua akun memakai TikTok yang sama'); } return baik;
}
module.exports = { keTiktok, namaTiktok, captionTiktok, cekTiktok, aman };
