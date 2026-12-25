'use strict';
/**
 * Cerita otomatis Sorot Misteri untuk produksi.js: bagian series yang sudah tersimpan, series baru, atau cerita solo.
 * Giliran diputuskan Worker (setelan.giliran, topik.seriId/seriKe). Naskah series disimpan di KV Worker lewat /api/seri-sorot (berkunci HOOK_SECRET), karena:
 * tidak terbuka untuk umum (repo dan catatan Actions terbuka), satu tempat dengan yang memutuskan giliran, dan bertahan antar hari tanpa commit ke repo mana pun.
 * Naskah yang sudah jadi juga disimpan di .cache job, jadi job yang diulang tidak menulis ulang.
 */
const fs = require('fs'), path = require('path'), T = require('./topik-sorot'), P = require('./penulis-sorot');
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
async function panggilWorker(cara, isi, kueri = '') {
  const url = process.env.WORKER_URL; if (!url) throw new Error('WORKER_URL belum diisi');
  const r = await fetch(url.replace(/\/$/, '') + '/api/seri-sorot' + kueri, { method: cara, headers: { 'content-type': 'application/json', 'x-kunci': process.env.HOOK_SECRET || '' }, ...(isi ? { body: JSON.stringify(isi) } : {}), signal: AbortSignal.timeout(30000) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`Worker HTTP ${r.status}: ${j.galat || ''}`); return j;
}
/** Tiga kali percobaan; penyimpanan yang gagal menggagalkan job, supaya series tidak pernah tayang tanpa lanjutannya. */
async function ulangi(f, log, jeda = 4000) { let g; for (let i = 0; i < 3; i++) { try { return await f(); } catch (e) { g = e; log('simpanan series: ' + e.message); if (i < 2) await tidur(jeda * (i + 1)); } } throw Object.assign(new Error('Simpanan naskah series di Worker tidak bisa dihubungi. Produksi dihentikan supaya series tidak terputus.'), { sebab: g }); /* tanpa angka kode: pesanRamah mengira 500 dan 429 dari Gemini */ }

/**
 * ops: { topik, setelan, tayang, benih, jobId, fCache, log, buat?, worker?, jeda? }
 * Kembali: { teks, adegan, judul, judulVideo, caption, tagar, catatan, ideId, cerita, musim, seri?, model }
 */
async function siapkan(ops) {
  const { topik, setelan, tayang, benih, jobId, fCache, log = () => {}, buat, worker = panggilWorker, jeda } = ops;
  if (fCache) { try { const c = JSON.parse(fs.readFileSync(fCache, 'utf8')); if (c.sorot) { log('naskah dipakai ulang dari simpanan job ini (hemat kuota Gemini)'); return c.sorot; } } catch (e) { /* belum ada */ } }
  const simpan = (x) => { if (fCache) try { fs.mkdirSync(path.dirname(fCache), { recursive: true }); fs.writeFileSync(fCache, JSON.stringify({ sorot: x })); } catch (e) { /* abaikan */ } return x; };
  if (topik.seriId) {
    const ke = Number(topik.seriKe) || 1, d = await ulangi(() => worker('GET', null, '?id=' + encodeURIComponent(topik.seriId)), log, jeda), b = d.bagian && d.bagian[ke - 1]; if (!b) throw new Error(`Naskah series bagian ${ke} tidak ada di simpanan`);
    log(`melanjutkan series: bagian ${ke} dari ${d.bagian.length}, naskah dari simpanan (tanpa Gemini teks)`); return simpan({ ...b, ideId: d.ideId, cerita: d.cerita, musim: d.musim, seri: { nama: d.nama, ke, dari: d.bagian.length, id: d.id } });
  }
  const diketik = !!topik.judul, bank = diketik && topik.ideId ? T.labelId(topik.ideId) : null; let jenis = !diketik && setelan.giliran === 'series' ? 'series' : 'solo';
  const ideBaru = (j) => T.pilih({ jenis: j, setelan, tayang, benih, log, buat }), meta = (ide) => ({ ideId: ide.id, cerita: ide.tempat ? T.ringkas(ide) : null, musim: ide.musim || null });
  let sisaWaktu;
  if (jenis === 'series') {
    let r = null; const t0 = Date.now(); try { r = await P.tulisSeries({ ide: await ideBaru('series'), tayang, buat, log }); } catch (e) { if (/HTTP (401|403|429)|kuota|quota|API key/i.test(e.message)) throw e; log('series batal: ' + e.message + ' -> menulis cerita solo'); jenis = 'solo'; sisaWaktu = Math.max(4 * 60e3, P.WAKTU.series + 3 * 60e3 - (Date.now() - t0)); /* series yang lama lalu gagal tidak boleh menahan antrean dua kali lipat */ }
    if (r) {
      const id = 's' + String(jobId).replace(/[^\w-]/g, '').slice(-40) + '-' + Math.random().toString(36).slice(2, 6), m = meta(r.ide); log(`series baru: tiga naskah jadi dengan ${r.panggilan} panggilan`);
      await ulangi(() => worker('POST', { id, job: jobId, nama: r.nama, ...m, bagian: r.bagian.map((b) => ({ ...b, model: r.model, nilai: r.nilai || null })) }), log, jeda); topik.seriId = id; topik.seriKe = 1;
      return simpan({ ...r.bagian[0], ...m, model: r.model, nilai: r.nilai || null, seri: { nama: r.nama, ke: 1, dari: r.bagian.length, id } });
    }
  }
  const ide = diketik ? (bank && bank.inti ? { ...bank } : T.dariJudul(topik.judul, topik.cerita)) : await ideBaru('solo'); if (!T.TOKOH.includes(ide.tokoh)) ide.tokoh = tokohDari(ide.inti);
  const r = await P.tulisSolo({ ide, tayang, buat, log, batasWaktu: sisaWaktu }); log(`cerita solo jadi dengan ${r.panggilan} panggilan`); return simpan({ ...r.bagian[0], ...meta(ide), model: r.model, nilai: r.nilai || null });
}
/** Topik ketikan pemilik: orang yang berucap ditebak dari kalimatnya, bawaannya ibu. */
function tokohDari(t) { const o = require('./gambar-sorot').siapaDi(t).find((x) => x !== 'aku'); return o || 'ibu'; }
/** Hasil siapkan() -> bentuk yang dikenal produksi.js (sama dengan jalur cerita stok). */
function jadikanHasil(x, prof) {
  const hasil = require('./naskah-manual').dariTeks(x.teks, prof, x.adegan, x.seri); Object.assign(hasil.naskah, { judul: x.judulVideo, caption: x.caption, tagar: x.tagar }); if (x.musim) hasil.naskah.musim = x.musim;
  return { ...hasil, catatan: (x.catatan || []).concat('naskah otomatis Sorot Misteri'), fakta: 'Cerita rekaan', versiPrompt: 'sorot-otomatis', model: { penulis: x.model || '-', sutradara: 'kartu gambar' }, seri: x.seri, cerita: x.cerita, nilai: x.nilai || null };
}
module.exports = { siapkan, jadikanHasil, tokohDari };
