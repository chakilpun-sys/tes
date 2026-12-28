'use strict';
/**
 * Studio v8 — pipeline/instagram.js: unggah Reels ke Instagram (akun Bisnis yang terhubung ke halaman Facebook).
 * Kuncinya IG_TOKEN<akhiran akun>; bila kosong memakai FB_PAGE_TOKEN<akhiran> (sejak 28 Des 2026 izin Instagram sudah ikut di sana). Tanpa keduanya Instagram tidak disebut di mana pun.
 * Izin yang perlu: instagram_basic, instagram_content_publish, pages_show_list, pages_read_engagement (cara membuatnya: PERAWATAN.md).
 * Urutan resmi Meta: wadah (video_url, atau upload_type=resumable lalu kirim berkas) -> tunggu FINISHED -> media_publish.
 * Uji (meta.uji): berhenti sebelum media_publish. Wadah yang tidak diterbitkan tidak terlihat siapa pun dan hangus sendiri dalam 24 jam.
 */
const fs = require('fs');
const { ambilAkun, graphFb } = require('./akun');
const env = (k) => (process.env[k] || '').trim();
const tokenIg = (profil) => { const a = ambilAkun(profil); return a ? env('IG_TOKEN' + a.akhiran) || env('FB_PAGE_TOKEN' + a.akhiran) : ''; };
const JEDA = Number(process.env.IG_JEDA || 10000), BATAS = 6 * 60000;
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
const aman = (j) => JSON.stringify((j && j.error) || j || {}).replace(/EAA\w+/g, '[token]').slice(0, 300);
async function minta(u, o = {}) { const r = await fetch(u, { signal: AbortSignal.timeout(120000), ...o }); return r.json().catch(() => ({ error: { message: 'jawaban bukan JSON, HTTP ' + r.status } })); }

/** Batas Instagram: 2.200 huruf dan 30 tagar. */
function captionIg(teks) { let n = 0; const t = String(teks).replace(/\s*#shorts\b/gi, '').replace(/#[\p{L}\p{N}_]+/gu, (x) => (++n > 30 ? '' : x)).trim(); return [...t].slice(0, 2200).join(''); }

/** Akun Instagram milik halaman pemegang token. IG_ID<akhiran> hanya perlu diisi bila Meta tidak mau menyebutkannya lewat token halaman. */
async function akunIg(G, tok, akhiran) {
  const h = { authorization: 'Bearer ' + tok }, j = await minta(`${G}/me?fields=id,name,instagram_business_account{id,username}`, { headers: h }), ig = j.instagram_business_account || {};
  const id = ig.id || env('IG_ID' + akhiran); if (!id) throw new Error('IG akun: ' + (j.error ? aman(j) : `halaman "${j.name}" belum terhubung ke Instagram, atau tokennya tanpa izin instagram_basic`));
  return { id, nama: ig.username || '', halaman: j.id || '', namaHalaman: j.name || '' };
}

async function status(G, id, h) {
  let j = await minta(`${G}/${id}?fields=status_code,status`, { headers: h }).catch((e) => ({ error: { message: e.message } }));
  if (j.error) { const k = await minta(`${G}/?ids=${id}&fields=status_code,status`, { headers: h }).catch(() => ({})); if (k[id]) j = k[id]; } // Meta kadang menolak cara biasa untuk token halaman (galat 100/33)
  return j;
}

async function tunggu(G, id, h, batas) {
  const mulai = Date.now(); for (;;) { const s = await status(G, id, h); if (s.status_code === 'FINISHED') return; if (['ERROR', 'EXPIRED'].includes(s.status_code)) throw new Error('IG olah: ' + aman(s)); if (Date.now() - mulai > batas) throw new Error('IG olah: belum selesai, tidak diterbitkan. ' + aman(s)); await tidur(JEDA); }
}

/** tautan: fungsi yang memberi alamat sementara videonya. Dua jalan: Instagram mengambil sendiri lewat tautan itu, lalu (cadangan) berkasnya dikirim langsung.
 *  Unggah langsung sering ditolak Meta sejak Desember 2026 (ProcessingFailedError), terutama video panjang; kadang berkasnya tetap masuk walau jawabannya galat, jadi keadaannya dilihat dulu. */
async function keInstagram(file, meta, teks, tautan) {
  const a = ambilAkun(meta.profil), tok = tokenIg(meta.profil), G = graphFb({ uji: meta.uji }), h = { authorization: 'Bearer ' + tok }, ig = await akunIg(G, tok, a.akhiran);
  const hal = env('FB_PAGE_ID' + a.akhiran); if (hal && ig.halaman && hal !== ig.halaman) throw new Error(`IG_TOKEN${a.akhiran} milik halaman "${ig.namaHalaman}", bukan ${a.nama}. Tidak diunggah supaya tidak nyasar`);
  const wadah = async (isi) => { const b = await minta(`${G}/${ig.id}/media`, { method: 'POST', headers: { ...h, 'content-type': 'application/json' }, body: JSON.stringify({ media_type: 'REELS', caption: captionIg(teks), share_to_feed: true, ...isi }) }); if (!b.id) throw new Error('IG wadah: ' + aman(b)); return b; };
  const cara = [
    ['tautan', async () => { const u = tautan ? await tautan() : ''; if (!u) throw new Error('IG tautan: alamat video tidak didapat'); const b = await wadah({ video_url: u }); await tunggu(G, b.id, h, BATAS); return b; }],
    ['langsung', async () => {
      const b = await wadah({ upload_type: 'resumable' }), data = fs.readFileSync(file), k = await minta(b.uri || `https://rupload.facebook.com/ig-api-upload/${G.split('/').pop()}/${b.id}`, { method: 'POST', headers: { authorization: 'OAuth ' + tok, offset: '0', file_size: String(data.length) }, body: data });
      try { await tunggu(G, b.id, h, k.success ? BATAS / 2 : JEDA * 3); } catch (e) { throw k.success ? e : new Error('IG unggah: ' + aman(k)); } return b;
    }]
  ];
  let buat, galat = []; for (const [nama, f] of cara) { try { buat = await f(); console.log('[instagram] cara ' + nama + ' berhasil'); break; } catch (e) { const p = String(e.message).replace(/https?:\/\/[^\s"\\]+/g, '[tautan]'); galat.push(p); console.log(`[instagram] cara ${nama} gagal: ${p}`); if (/"code":190\b/.test(p)) break; } }
  if (!buat) throw new Error(galat.join(' | '));
  if (meta.uji) return { ok: true, uji: true, url: `https://www.instagram.com/${ig.nama}`, id: buat.id, pesan: 'uji: diterima Instagram, tidak diterbitkan' };
  const terbit = await minta(`${G}/${ig.id}/media_publish`, { method: 'POST', headers: { ...h, 'content-type': 'application/json' }, body: JSON.stringify({ creation_id: buat.id }) }).catch((e) => ({ error: { message: e.message } }));
  if (!terbit.id) { // jawabannya bisa hilang di jalan padahal sudah terbit
    await tidur(JEDA); if ((await status(G, buat.id, h)).status_code === 'PUBLISHED') return { ok: true, url: `https://www.instagram.com/${ig.nama}`, id: buat.id }; throw new Error('IG terbit: ' + aman(terbit));
  }
  const p = await minta(`${G}/${terbit.id}?fields=permalink`, { headers: h }).catch(() => ({}));
  return { ok: true, url: p.permalink || `https://www.instagram.com/${ig.nama}`, id: terbit.id };
}

/** Untuk cek-akun: hanya membaca. */
async function cekIg(G, akun, catat) {
  const tok = env('IG_TOKEN' + akun.akhiran) || env('FB_PAGE_TOKEN' + akun.akhiran); if (!tok) { console.log(`INFO  ${akun.nama} | Instagram: belum ada kunci, tidak dipakai`); return ''; }
  const h = { authorization: 'Bearer ' + tok }; let ig; try { ig = await akunIg(G, tok, akun.akhiran); } catch (e) { catat(false, 'Instagram: ' + e.message); return ''; }
  const hal = env('FB_PAGE_ID' + akun.akhiran); catat(!hal || !ig.halaman || hal === ig.halaman, `Instagram: @${ig.nama || ig.id} lewat halaman "${ig.namaHalaman}"`);
  const d = (await minta(`${G}/debug_token?input_token=${encodeURIComponent(tok)}`, { headers: h }).catch(() => ({}))).data;
  if (d && d.type) { catat(d.expires_at === 0, 'Instagram: berlaku ' + (d.expires_at ? 'sampai ' + new Date(d.expires_at * 1000).toISOString() : 'tanpa batas waktu')); for (const z of ['instagram_basic', 'instagram_content_publish']) catat((d.scopes || []).includes(z), 'Instagram: izin ' + z); } else console.log(`INFO  ${akun.nama} | Instagram: masa berlaku tidak bisa dibaca`);
  const b = await minta(`${G}/${ig.id}/content_publishing_limit?fields=config,quota_usage`, { headers: h }).catch((e) => ({ error: { message: e.message } })), q = (b.data || [])[0]; catat(!!q, 'Instagram: ' + (q ? `boleh mengunggah, terpakai ${q.quota_usage} dari ${(q.config || {}).quota_total} per hari` : aman(b)));
  return ig.id;
}
module.exports = { keInstagram, tokenIg, captionIg, cekIg };
