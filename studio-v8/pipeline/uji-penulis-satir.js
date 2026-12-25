'use strict';
/**
 * Uji TEKS penulis otomatis Satir cerita dengan Gemini sungguhan: pemilih ide dan penulis yang sama dengan produksi, tanpa suara, render, Telegram, Worker, atau KV.
 * Dijalankan dari uji-naskah.js (workflow Produksi, mode = naskah) dengan setelan {"profil":"satir_cerita","ujiPenulisSatir":true}.
 * Tambahan yang boleh diisi: jumlah (1-3), topik (ketikan), ideId (dari stok/ide-satir-cerita.json), ideDipakai, ceritaTerakhir, jadwal, karangan (true = karangan siap pakai boleh dipakai, tanpa Gemini).
 * Memakai kunci Gemini akun Satir yang juga dipakai berita harian: satu cerita biasanya 3 permintaan, paling banyak 12 (5 per model).
 * Hasil di keluaran/uji-satir/<n>/ (dibawa simpan-periksa.js ke repo privat): hasil.json, naskah.json (bisa dipakai sebagai naskahFile), panggilan.json, permintaan.txt, catatan.txt.
 * Catatan Actions terbuka untuk umum: yang dicetak hanya angka dan lolos/tidak.
 */
const fs = require('fs'), path = require('path'), util = require('util'), P = require('./penulis-satir-cerita'), M = require('./mutu-satir'), { sebabUmum } = require('./uji-penulis-sorot'), AKAR = path.join(__dirname, '..');

async function satu(set, ke, ops) {
  const dir = path.join(ops.keluaran, String(ke)); fs.mkdirSync(dir, { recursive: true }); const t0 = Date.now(), catatan = [], panggilan = [], minta = [], http = {}, dtk = () => Math.round((Date.now() - t0) / 1000), simpan = (n, x) => fs.writeFileSync(path.join(dir, n), typeof x === 'string' ? x : JSON.stringify(x, null, 1)), catat = (...a) => catatan.push(`[${dtk()}s] ${util.format(...a)}`);
  // semua catatan modul lain dialihkan ke berkas; permintaan ke alamat selain Gemini ditolak
  const asli = { log: console.log, warn: console.warn, error: console.error, fetch: global.fetch }; console.log = console.warn = console.error = catat;
  global.fetch = async (u, o) => { const s = String((u && u.url) || u); if (!s.startsWith('https://generativelanguage.googleapis.com/')) throw new Error('uji teks: alamat selain Gemini ditolak'); const m = (s.match(/models\/([^:?/]+):/) || [])[1] || 'daftar model', hitung = (x) => { const k = `${decodeURIComponent(m)} ${x}`; http[k] = (http[k] || 0) + 1; }; let r; try { r = await asli.fetch(u, o); } catch (e) { hitung('tanpa jawaban'); throw e; } hitung('HTTP ' + r.status); return r; };
  const buat = async (p, o) => { const x = { ke: panggilan.length + 1, mulai: dtk(), huruf: p.length }, a = Date.now(), lama = () => Math.round((Date.now() - a) / 100) / 10; panggilan.push(x); minta.push(`===== PANGGILAN ${x.ke} =====\n${p}\n`); try { const r = await (ops.buat || require('./gemini').buatTeks)(p, o); Object.assign(x, { model: r.model, detik: lama(), terbaca: !!r.json, jawaban: r.json || r.teks }); return r; } catch (e) { Object.assign(x, { detik: lama(), galat: String(e.message || e) }); throw e; } };
  const h = { lolos: false, waktu: new Date().toISOString() }; let r = null;
  try {
    const kal = require('./kalender-musim'), tayang = kal.perkiraanTayang({ jamPosting: (set.jadwal || {}).jam, antre: (set.jadwal || {}).antre }); Object.assign(h, { tayang, musim: kal.aktif(tayang) });
    r = await P.siapkan({ topik: { judul: set.topik || '', ideId: set.ideId || '' }, setelan: { ...set, tulisUlang: !set.karangan }, tayang, buat, log: catat }); const z = M.semua(r.naskah, { penutupLalu: require('./topik-satir').penutupLalu(set) });
    Object.assign(h, { ide: r.ide, nilai: r.nilai, model: r.model, rinci: r.rinci, permintaan: r.permintaan, durasi: z.durasi, kata: z.kata, wajib: z.wajib, mutu: z.mutu, ringan: z.ringan, catatan: r.catatan, cerita: r.cerita, naskah: r.naskah.kalimat.map((k, i) => `${i + 1}. [${k.tempat}] ${k.teks}`) }); simpan('naskah.json', r.naskah);
    h.ditahan = r.catatan.some((c) => /^sisa:/.test(c)); h.lolos = !z.wajib.length && !z.mutu.length && !h.ditahan; if (!h.lolos) h.sebab = r.catatan.some((c) => /belum sempat dinilai/.test(c)) ? 'belum sempat dinilai' : r.catatan.some((c) => /dipilih kode/.test(c)) ? 'gambar dipilih kode' : 'mutu cerita masih lemah';
  } catch (e) { h.galat = String((e && e.message) || e); h.sebab = sebabUmum(e); catat(e && e.stack); }
  finally { Object.assign(console, { log: asli.log, warn: asli.warn, error: asli.error }); global.fetch = asli.fetch; }
  Object.assign(h, { panggilan: panggilan.length, permintaanHttp: http, detik: dtk() }); simpan('hasil.json', h); simpan('panggilan.json', panggilan); simpan('permintaan.txt', minta.join('\n')); simpan('catatan.txt', catatan.join('\n') + '\n');
  console.log(`[uji penulis] satir cerita ${ke}: ${h.lolos ? 'LOLOS' : 'TIDAK LOLOS (' + h.sebab + ')'}, ${h.panggilan} panggilan, ${h.detik} dtk${h.durasi ? `, ${h.kata} kata, perkiraan ${h.durasi} dtk, ${h.mutu.length + h.ringan.length} catatan${h.ditahan ? ', akan ditahan untuk ditonton' : ''}, model ${h.model || '-'}` : ''}`);
  console.log(`[uji penulis] permintaan ke Gemini: ${Object.entries(http).map(([k, n]) => `${n}x ${k}`).join(', ') || '-'}`); return { h, r };
}

/** set = isi SETELAN. ops (untuk penguji): { buat, keluaran, env }. Kembali true bila semuanya lolos. */
async function jalankan(set, ops = {}) {
  const env = ops.env || process.env; ops = { ...ops, keluaran: ops.keluaran || path.join(AKAR, 'keluaran', 'uji-satir') }; if (set.profil && set.profil !== 'satir_cerita') throw new Error('ujiPenulisSatir hanya untuk profil satir_cerita');
  if (!ops.buat || ops.env) { if (env.GITHUB_ACTIONS && !env.GUDANG_TOKEN) throw new Error('GUDANG_TOKEN belum ada: hasil uji akan terbuka untuk umum, dibatalkan'); if (!env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY belum diisi'); }
  let ok = true; set = { ...set, ideDipakai: [...(set.ideDipakai || [])], ceritaTerakhir: [...(set.ceritaTerakhir || [])] };
  for (let i = 1; i <= Math.max(1, Math.min(3, Number(set.jumlah) || 1)); i++) { const { h, r } = await satu(set, i, ops); ok = ok && h.lolos; if (r) { set.ideDipakai.push(r.ide.id); set.ceritaTerakhir.push({ ideId: r.ide.id, judul: r.naskah.judul, cerita: r.cerita }); } if (set.topik || set.ideId || /HTTP (401|403|429)|quota|jatah permintaan/.test(h.galat || '')) break; }
  return ok;
}
module.exports = { jalankan };
