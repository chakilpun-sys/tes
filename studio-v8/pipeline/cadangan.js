'use strict';
/**
 * Cadangan isi studio (setelan, antrean, catatan ide, naskah tersimpan) dari Cloudflare KV ke repo privat, seminggu sekali.
 * Tanpa token, izin YouTube, PIN, atau kunci apa pun: Worker hanya memberi kelompok yang terdaftar di sana (CADANG di worker.js).
 * Dijalankan di ujung posting harian. Gagal = hanya dicatat, posting tidak terganggu, dicoba lagi pada posting berikutnya.
 * Tiga berkas bergantian (studio-0..2.json, rilis "catatan"), jadi cadangan yang rusak tidak menimpa yang masih baik.
 * Memulihkan: GitHub > Actions > Posting video > Run workflow, video_id = pulihkan-cadangan. Hanya mengisi yang HILANG, tidak menimpa apa pun.
 */
const gudang = require('./gudang'), HARI = 86400e3, UMUR = 6.5 * HARI, NAMA = [0, 1, 2].map((n) => `studio-${n}.json`);
const giliran = (t = Date.now()) => NAMA[Math.floor(t / (7 * HARI)) % 3];
async function tanya(kueri, isi) {
  const r = await fetch(process.env.WORKER_URL.replace(/\/$/, '') + '/api/cadangan' + kueri, { method: isi ? 'POST' : 'GET', headers: { 'content-type': 'application/json', 'x-kunci': process.env.HOOK_SECRET || '' }, ...(isi ? { body: JSON.stringify(isi) } : {}), signal: AbortSignal.timeout(30000) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`Worker HTTP ${r.status} ${j.galat || ''}`); return j;
}
async function kumpulkan() {
  const isi = {}; const { kelompok } = await tanya(''); if (!Array.isArray(kelompok) || !kelompok.length) throw new Error('daftar kelompok kosong');
  for (const k of kelompok) { let kursor = ''; for (let q = 0; q < 40; q++) { const j = await tanya(`?awalan=${encodeURIComponent(k)}${kursor ? '&kursor=' + encodeURIComponent(kursor) : ''}`); Object.assign(isi, j.isi); kursor = j.kursor; if (!kursor) break; } if (kursor) throw new Error(`kelompok ${k} terlalu besar`); }
  if (!isi.setelan || !isi.videos) throw new Error('isinya tidak lengkap, cadangan lama dibiarkan'); return isi;
}
/** true = baru dibuat; false = minggu ini sudah ada, atau gudang privat belum dipasang */
async function mingguan(paksa = false) {
  const L = (await gudang.daftarCatatan()).filter((a) => NAMA.includes(a.name)); if (!paksa && L.some((a) => Date.now() - Date.parse(a.created_at) < UMUR)) return false;
  const isi = await kumpulkan(), ada = await gudang.simpanCatatan(giliran(), { waktu: new Date().toISOString(), isi }); if (ada) console.log(`[cadangan] tersimpan: ${Object.keys(isi).length} catatan`); return ada;
}
async function pulihkan() {
  const L = (await gudang.daftarCatatan()).filter((a) => NAMA.includes(a.name)).sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)); if (!L.length) throw new Error('belum ada cadangan');
  const c = await gudang.bacaCatatan(L[0].name), K = Object.entries(c.isi || {}), h = { waktu: c.waktu, diisi: 0, sudahAda: 0 };
  for (let i = 0; i < K.length; i += 40) { const j = await tanya('', { isi: Object.fromEntries(K.slice(i, i + 40)) }); h.diisi += j.diisi; h.sudahAda += j.sudahAda; } return h;
}
module.exports = { mingguan, pulihkan, kumpulkan, giliran, NAMA };
