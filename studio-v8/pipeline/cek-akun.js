'use strict';
/**
 * Studio v8 — pipeline/cek-akun.js: periksa sambungan tiap akun TANPA memposting (hanya membaca). Tidak pernah mencetak token.
 * Jalankan: workflow "Studio V8 - Posting" dengan video_id = cek-akun.
 */
const { AKUN, graphFb } = require('./akun'), { cekIg } = require('./instagram');
const env = (k) => process.env[k] || '';
const aman = (e) => { const x = (e && e.error) || e || {}; return `${x.code || ''} ${String(x.message || JSON.stringify(x)).replace(/EAA\w+/g, '[token]').slice(0, 160)}`; };
async function cekAkun() {
  const G = graphFb({ uji: true }); console.log('INFO  Facebook Graph ' + G.split('/').pop()); const w = env('WORKER_URL').replace(/\/$/, ''); let baik = true; const hal = {}, igs = [];
  for (const [p, a] of Object.entries(AKUN)) {
    const catat = (ok, t) => { if (!ok) baik = false; console.log(`${ok ? 'OK   ' : 'GAGAL'} ${a.nama} | ${t}`); };
    const page = env('FB_PAGE_ID' + a.akhiran).trim(), mentah = env('FB_PAGE_TOKEN' + a.akhiran), tok = mentah.trim();
    if (!page || !tok) catat(false, 'Facebook: secret belum diisi'); else {
      if (tok !== mentah || /["'\s]/.test(tok)) catat(false, 'Facebook: token memuat spasi/tanda kutip/baris baru');
      const h = { authorization: 'Bearer ' + tok };
      const me = await (await fetch(`${G}/me?fields=id,name`, { headers: h })).json().catch((e) => ({ error: e }));
      if (me.error) catat(false, 'Facebook: ' + aman(me)); else { catat(me.id === page, `Facebook: token milik "${me.name}" (${me.id === page ? 'cocok dengan ID halaman' : 'TIDAK cocok dengan ID halaman'})`); hal[p] = me.id; }
      const d = ((await (await fetch(`${G}/debug_token?input_token=${encodeURIComponent(tok)}`, { headers: h })).json().catch(() => ({}))) || {}).data;
      if (d && d.type) { catat(d.type === 'PAGE', 'Facebook: jenis token ' + d.type); catat(d.expires_at === 0, 'Facebook: berlaku ' + (d.expires_at ? 'sampai ' + new Date(d.expires_at * 1000).toISOString() : 'tanpa batas waktu')); catat((d.scopes || []).includes('pages_manage_posts'), 'Facebook: izin ' + (d.scopes || []).join(', ')); } else console.log('INFO  ' + a.nama + ' | Facebook: masa berlaku tidak bisa dibaca');
    }
    const ig = await cekIg(G, a, catat); if (ig) igs.push(ig);
    const t = await (await fetch(w + '/api/token/youtube' + (a.akhiran ? '?profil=' + p : ''), { headers: { 'x-kunci': env('HOOK_SECRET') } })).json().catch((e) => ({ galat: e.message }));
    if (!t.token) catat(false, 'YouTube: ' + String(t.galat).slice(0, 160)); else { const c = await (await fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true', { headers: { authorization: 'Bearer ' + t.token } })).json(); const k = (c.items || [])[0]; catat(!!k, 'YouTube: ' + (k ? `kanal "${k.snippet.title}"` : aman(c))); 
      // angka tayangan 15 video terakhir (hanya membaca)
      if (k) try { const H = { authorization: 'Bearer ' + t.token }; const pl = await (await fetch(`https://www.googleapis.com/youtube/v3/playlistItems?part=contentDetails&maxResults=15&playlistId=UU${k.id.slice(2)}`, { headers: H })).json(); const v = (pl.items || []).map((x) => x.contentDetails.videoId); if (v.length) { const d = await (await fetch(`https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,status,contentDetails,processingDetails&id=${v.join(',')}`, { headers: H })).json(); (d.items || []).forEach((x) => console.log(`YT    ${a.nama} | ${x.snippet.publishedAt.slice(0, 16)} | ${x.status.privacyStatus} | ${x.statistics.viewCount || 0} tayang | ${x.statistics.likeCount || 0} suka | ${x.statistics.commentCount || 0} komentar | ${x.snippet.title.slice(0, 70)}`));
        // sudah publik lebih dari sehari tetapi hampir tidak ditonton: tulis apa kata YouTube tentang video itu
        for (const x of d.items || []) if (x.status.privacyStatus === 'public' && Number(x.statistics.viewCount || 0) < 10 && Date.now() - Date.parse(x.snippet.publishedAt) > 864e5) console.log(`CEK   ${a.nama} | ${x.id} macet di ${x.statistics.viewCount || 0} tayang | status ${JSON.stringify(x.status)} | isi ${JSON.stringify(x.contentDetails)} | olah ${JSON.stringify(x.processingDetails || {})}`);
        if (!d.items) console.log('INFO  ' + aman(d)); } else console.log(`INFO  ${a.nama} | belum ada video atau ${aman(pl)}`); } catch (e) { console.log('INFO  angka YouTube: ' + e.message); } }
  }
  const ids = Object.values(hal); if (new Set(ids).size !== ids.length) { baik = false; console.log('GAGAL dua akun memakai halaman Facebook yang sama'); }
  if (new Set(igs).size !== igs.length) { baik = false; console.log('GAGAL dua akun memakai Instagram yang sama'); }
  if (!(await require('./tiktok').cekTiktok())) baik = false;
  console.log(baik ? 'SEMUA SAMBUNGAN BAIK' : 'ADA YANG PERLU DIPERBAIKI'); return baik;
}
module.exports = { cekAkun };
