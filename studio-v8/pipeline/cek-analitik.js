'use strict';
/** Studio v8 — angka retensi YouTube (hanya membaca). Workflow Posting, video_id = cek-analitik. Tidak mencetak token. */
module.exports = async function () {
  const { AKUN } = require('./akun'); const w = (process.env.WORKER_URL || '').replace(/\/$/, '');
  for (const [p, a] of Object.entries(AKUN)) {
    const t = await (await fetch(w + '/api/token/youtube' + (a.akhiran ? '?profil=' + p : ''), { headers: { 'x-kunci': process.env.HOOK_SECRET || '' } })).json(); if (!t.token) { console.log('ANALITIK', a.nama, 'token gagal'); continue; } const H = { authorization: 'Bearer ' + t.token };
    const s = await (await fetch('https://oauth2.googleapis.com/tokeninfo?access_token=' + encodeURIComponent(t.token))).json(); console.log('ANALITIK', a.nama, 'izin:', String(s.scope || s.error_description).replace(/https:\/\/www.googleapis.com\/auth\//g, ''));
    const hari = new Date().toISOString().slice(0, 10);
    const q = async (o) => (await fetch('https://youtubeanalytics.googleapis.com/v2/reports?' + new URLSearchParams({ ids: 'channel==MINE', startDate: '2026-12-01', endDate: hari, ...o }), { headers: H })).json();
    const r = await q({ metrics: 'views,engagedViews,averageViewDuration,averageViewPercentage,likes,shares,subscribersGained', dimensions: 'video', sort: '-views', maxResults: '25' });
    if (r.error) { console.log('ANALITIK', a.nama, 'ditolak:', r.error.code, String(r.error.message).slice(0, 300)); continue; } console.log('ANALITIK kolom', (r.columnHeaders || []).map((x) => x.name).join(' | ')); (r.rows || []).forEach((x) => console.log('ANALITIK', x.join(' | ')));
    const v = await q({ metrics: 'views,engagedViews', dimensions: 'insightTrafficSourceType', sort: '-views' }); (v.rows || []).forEach((x) => console.log('ANALITIK sumber', x.join(' | ')));
    for (const id of (r.rows || []).slice(0, 12).map((x) => x[0])) { const k = await q({ metrics: 'audienceWatchRatio', dimensions: 'elapsedVideoTimeRatio', filters: 'video==' + id }); if (k.rows && k.rows.length) console.log('ANALITIK kurva', id, k.rows.filter((_, i) => i % 5 === 0).map((x) => Math.round(x[1] * 100)).join(' ')); }
  }
};
