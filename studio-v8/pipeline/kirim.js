/**
 * Studio v8 — pipeline/kirim.js
 * Lapor ke Worker (progres & hasil), unggah ke GitHub Release (gudang video), kirim pratinjau ke Telegram.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const env = (k) => process.env[k] || '';

/**
 * Lapor progres ke Worker Cloudflare (tidak boleh menggagalkan produksi). Kembali jawaban Worker, atau null.
 * Hasil akhir (posting, selesai, gagal) dicoba sampai 5 kali (±3 menit): laporan "selesai" yang hilang = video yang tidak pernah masuk antrean.
 */
async function lapor(data) {
  const url = env('WORKER_URL'); if (!url) return null; const penting = data.jenis === 'posting' || ['selesai', 'gagal'].includes(data.tahap);
  for (let q = 0; ; q++) {
    let r = null; try {
      r = await fetch(url.replace(/\/$/, '') + '/api/lapor', { method: 'POST', headers: { 'content-type': 'application/json', 'x-kunci': env('HOOK_SECRET') }, body: JSON.stringify(data) }); if (r.ok) return await r.json().catch(() => null);
      console.warn('[lapor] Worker menjawab HTTP', r.status);
    } catch (e) { console.warn('[lapor]', e.message); }
    if (!penting || q >= 4 || (r && r.status === 401)) return null;
    await new Promise((s) => setTimeout(s, Number(env('JEDA_LAPOR') || 5000) * 3 ** q));
  }
}

/**
 * Klaim posting: { boleh: true } = boleh mengunggah. Worker tidak terhubung dicoba sampai 5 kali (±3 menit).
 * Tetap tidak terhubung = { boleh: true, tanpaKlaim: true }: jadwal tidak berhenti, tetapi posting.js bertanya dulu ke catatan GitHub (sudahAdaRun).
 */
async function klaimPosting(id) {
  const url = env('WORKER_URL'); if (!url) return { boleh: true };
  for (let q = 0; ; q++) {
    let r = null; try {
      r = await fetch(url.replace(/\/$/, '') + '/api/posting/klaim', { method: 'POST', headers: { 'content-type': 'application/json', 'x-kunci': env('HOOK_SECRET') }, body: JSON.stringify({ id, run: env('GITHUB_RUN_ID') + (Number(env('GITHUB_RUN_ATTEMPT')) > 1 ? '-' + env('GITHUB_RUN_ATTEMPT') : '') /* tombol Re-run di GitHub memakai nomor yang sama: dianggap mesin lain, supaya tidak mengunggah dua kali */ }) });
      if (r.ok) return await r.json(); console.warn('[klaim] Worker menjawab HTTP', r.status);
    } catch (e) { console.warn('[klaim]', e.message); }
    if (q >= 4 || (r && r.status === 401)) return { boleh: true, tanpaKlaim: true };
    await new Promise((s) => setTimeout(s, Number(env('JEDA_LAPOR') || 5000) * 3 ** q));
  }
}

/** Pernahkah mesin lain dijalankan untuk video ini? Catatan GitHub, tidak bergantung pada Worker (judul run = "Posting <id>"). null = GitHub tidak bisa ditanya. */
async function sudahAdaRun(id) {
  if (Number(env('GITHUB_RUN_ATTEMPT')) > 1) return true;
  try {
    const r = await fetch(`${GH}/repos/${env('GITHUB_REPOSITORY')}/actions/workflows/studio-v8-posting.yml/runs?per_page=100`, { headers: ghHeader() }); if (!r.ok) throw new Error('HTTP ' + r.status);
    return (await r.json()).workflow_runs.some((x) => String(x.id) !== env('GITHUB_RUN_ID') && x.display_title === 'Posting ' + id && x.conclusion !== 'cancelled');
  } catch (e) { console.warn('[klaim] catatan GitHub:', e.message); return null; }
}

const GH = 'https://api.github.com';
const ghHeader = (token) => ({ authorization: `Bearer ${token || env('GITHUB_TOKEN')}`, accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' });

async function rilisGudang(repo, tag = 'gudang-video', token) {
  let r = await fetch(`${GH}/repos/${repo}/releases/tags/${tag}`, { headers: ghHeader(token) });
  if (r.status === 404) {
    r = await fetch(`${GH}/repos/${repo}/releases`, { method: 'POST', headers: ghHeader(token), body: JSON.stringify({ tag_name: tag, name: tag === 'gudang-video' ? 'Gudang video Studio v8' : 'Studio v8: ' + tag, body: 'Dibuat otomatis oleh Studio v8. Berisi video, sampul, dan metadata. Jangan dihapus manual.', prerelease: true }) });
  }
  if (!r.ok) throw new Error('Gagal menyiapkan rilis gudang: HTTP ' + r.status + ' ' + (await r.text()).slice(0, 200));
  return r.json();
}

async function unggahAset(repo, rilis, file, nama, tipe, token) {
  const data = fs.readFileSync(file);
  const url = `https://uploads.github.com/repos/${repo}/releases/${rilis.id}/assets?name=${encodeURIComponent(nama)}`;
  const r = await fetch(url, { method: 'POST', headers: { ...ghHeader(token), 'content-type': tipe, 'content-length': String(data.length) }, body: data });
  if (!r.ok) throw new Error(`Gagal unggah ${nama}: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
  const j = await r.json();
  return { id: j.id, url: j.browser_download_url, api: j.url, ukuran: j.size };
}

/** Kirim video ke Telegram dengan tombol persetujuan. */
async function kirimTelegram({ video, sampul, teks, tombol }) {
  const token = env('TELEGRAM_BOT_TOKEN'), chat = env('TELEGRAM_CHAT_ID'); if (!token || !chat) return null;
  const fd = new FormData();
  fd.append('chat_id', chat); fd.append('caption', teks.slice(0, 1000)); fd.append('parse_mode', 'HTML'); fd.append('supports_streaming', 'true');
  fd.append('video', new Blob([fs.readFileSync(video)], { type: 'video/mp4' }), path.basename(video));
  if (sampul && fs.existsSync(sampul)) fd.append('thumbnail', new Blob([fs.readFileSync(sampul)], { type: 'image/jpeg' }), 'sampul.jpg');
  if (tombol) fd.append('reply_markup', JSON.stringify({ inline_keyboard: tombol }));
  const r = await fetch(`https://api.telegram.org/bot${token}/sendVideo`, { method: 'POST', body: fd });
  const j = await r.json().catch(() => ({}));
  if (!j.ok) console.warn('[telegram]', JSON.stringify(j).slice(0, 300));
  return j.result || null;
}

async function pesanTelegram(teks, tombol) {
  const token = env('TELEGRAM_BOT_TOKEN'), chat = env('TELEGRAM_CHAT_ID'); if (!token || !chat) return null;
  const body = { chat_id: chat, text: teks.slice(0, 4000), parse_mode: 'HTML', disable_web_page_preview: true };
  if (tombol) body.reply_markup = { inline_keyboard: tombol };
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return (await r.json().catch(() => ({}))).result || null;
}

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

module.exports = { klaimPosting, sudahAdaRun, lapor, rilisGudang, unggahAset, kirimTelegram, pesanTelegram, esc, ghHeader, GH };
