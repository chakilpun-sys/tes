'use strict';
/**
 * Uji TEKS penulis otomatis Sorot Misteri dengan Gemini sungguhan: pemilih topik dan penulis yang sama dengan produksi, tanpa suara, render, Telegram, Worker, atau KV.
 * Dijalankan dari uji-naskah.js (workflow Produksi, mode = naskah) dengan setelan {"profil":"senter","ujiPenulisSorot":"solo"|"series"}.
 * Tambahan yang boleh diisi: jumlah (1-3), ideId (dari stok/ide-sorot.json), ideDipakai, ceritaTerakhir, jadwal (sama dengan yang dikirim Worker).
 * Hasil di keluaran/uji-sorot/<jenis>-<n>/ (dibawa simpan-periksa.js ke repo privat): hasil.json, panggilan.json (jawaban mentah), catatan.txt, permintaan.txt, dan naskah-manual-*.txt + .adegan.json berbentuk stok.
 * Catatan Actions terbuka untuk umum: yang dicetak hanya angka dan lolos/tidak. Judul, ide, isi, dan pesan galat hanya ada di berkas.
 */
const fs = require('fs'), path = require('path'), util = require('util');
const T = require('./topik-sorot'), P = require('./penulis-sorot'), G = require('./gambar-sorot'), JAM = require('./jam-cerita');
const AKAR = path.join(__dirname, '..');

/** Sebab gagal yang aman dicetak: tanpa kutipan naskah. */
const sebabUmum = (e) => { const m = String((e && e.message) || e), h = m.match(/HTTP (\d{3})/); return h ? 'Gemini HTTP ' + h[1] : /waktu (menulis|untuk Gemini) habis/.test(m) ? 'waktu habis, Gemini lambat' : /jatah/.test(m) ? 'jatah panggilan habis' : /belum memenuhi syarat/.test(m) ? 'naskah belum memenuhi syarat' : /ide/i.test(m) && /Tidak ada/.test(m) ? 'tidak ada ide yang cocok' : /rusak|terbaca|terbentuk|lengkap/.test(m) ? 'jawaban rusak' : /tidak menjawab|fetch|abort/i.test(m) ? 'Gemini tidak menjawab' : 'galat lain'; };

async function satu(jenis, set, ke, ops) {
  const dir = path.join(ops.keluaran, `${jenis}-${ke}`); fs.mkdirSync(dir, { recursive: true }); const t0 = Date.now(), catatan = [], panggilan = [], minta = [], http = {}, dtk = () => Math.round((Date.now() - t0) / 1000);
  const catat = (...a) => catatan.push(`[${dtk()}s] ${util.format(...a)}`), simpan = (n, x) => fs.writeFileSync(path.join(dir, n), typeof x === 'string' ? x : JSON.stringify(x, null, 1));
  // semua catatan modul lain (termasuk potongan jawaban di pesan galat JSON) dialihkan ke berkas; permintaan ke alamat selain Gemini ditolak
  const asli = { log: console.log, warn: console.warn, error: console.error, fetch: global.fetch }; console.log = console.warn = console.error = catat;
  global.fetch = async (u, o) => { const s = String((u && u.url) || u); if (!s.startsWith('https://generativelanguage.googleapis.com/')) throw new Error('uji teks: alamat selain Gemini ditolak'); const m = (s.match(/models\/([^:?/]+):/) || [])[1] || 'daftar model', hitung = (x) => { const k = `${decodeURIComponent(m)} ${x}`; http[k] = (http[k] || 0) + 1; }; let r; try { r = await asli.fetch(u, o); } catch (e) { hitung('tanpa jawaban'); throw e; } hitung('HTTP ' + r.status); return r; };
  const buat = async (p, o) => { const x = { ke: panggilan.length + 1, mulai: dtk(), huruf: p.length }, a = Date.now(); panggilan.push(x); minta.push(`===== PANGGILAN ${x.ke} =====\n${p}\n`); try { const r = await (ops.buat || require('./gemini').buatTeks)(p, o); Object.assign(x, { model: r.model, detik: Math.round((Date.now() - a) / 100) / 10, terbaca: !!r.json, jawaban: r.json || r.teks }); return r; } catch (e) { Object.assign(x, { detik: Math.round((Date.now() - a) / 100) / 10, galat: String(e.message || e) }); throw e; } };
  const h = { jenis, lolos: false, waktu: new Date().toISOString() }; let ide = null;
  try {
    const kal = require('./kalender-musim'), tayang = kal.perkiraanTayang({ jamPosting: (set.jadwal || {}).jam, antre: (set.jadwal || {}).antre }); Object.assign(h, { tayang, musim: kal.aktif(tayang) });
    ide = set.ideId ? T.BANK().find((x) => x.id === set.ideId && x.jenis === jenis) : await T.pilih({ jenis, setelan: set, tayang, log: catat, buat }); if (!ide) throw new Error('Tidak ada ide dengan id itu'); h.ide = ide; h.panggilanTopik = panggilan.length;
    const r = await (jenis === 'series' ? P.tulisSeries : P.tulisSolo)({ ide, tayang, buat, log: catat }); Object.assign(h, { nama: r.nama, rancangan: r.rancangan, nilai: r.nilai, model: r.model, panggilanPenulis: r.panggilan, rinci: r.rinci });
    const N = r.bagian.map((b) => ({ judul: b.judul, caption: b.caption, kalimat: b.teks.trim().split(/\n\s*\n/).slice(1) })), cek = jenis === 'series' ? P.periksaSeri(N, ide.tokoh) : [P.periksa(N[0], { tokoh: ide.tokoh })];
    h.bagian = r.bagian.map((b, i) => { const nm = `naskah-manual-${jenis}-${ke}${r.bagian.length > 1 ? '-' + (i + 1) : ''}`; simpan(nm + '.txt', b.teks); simpan(nm + '.adegan.json', b.adegan); require('./giliran-sorot').jadikanHasil({ ...b, cerita: null, ...(r.bagian.length > 1 ? { seri: { nama: r.nama, ke: i + 1, dari: r.bagian.length } } : {}) }, require('./profil').ambil('senter')); /* bentuknya diterima jalur produksi */
      return { judul: b.judulVideo, caption: b.caption, kalimat: N[i].kalimat.length, kata: N[i].kalimat.map(G.polos).join(' ').split(/\s+/).length, perkiraanDetik: Math.round(P.perkiraanDetik(N[i].kalimat)), wajib: cek[i].wajib, mutu: cek[i].mutu, ringan: cek[i].ringan, jam: JAM.periksa(b.adegan, N[i].kalimat), catatan: b.catatan, naskah: N[i].kalimat }; });
    h.sisaMasalah = h.bagian.reduce((a, b) => a + b.wajib.length + b.mutu.length + b.ringan.length + b.jam.length, 0); h.ditahan = h.bagian.some((b) => b.catatan.some((c) => /^sisa:/.test(c))); h.lolos = h.bagian.every((b) => !b.wajib.length && !b.mutu.length && !b.jam.length && !b.catatan.some((c) => /^sisa: (penilai|naskah)/.test(c))); if (!h.lolos) { const c = h.bagian.map((b) => b.catatan.find((x) => /belum sempat dinilai/.test(x))).find(Boolean), lemah = h.bagian.some((b) => b.wajib.length || b.mutu.length || b.jam.length); h.sebab = c && !lemah ? c.replace(/^sisa: naskah /, '') : 'mutu cerita masih lemah'; }
  } catch (e) { h.galat = String((e && e.message) || e); h.sebab = sebabUmum(e); catat(e && e.stack); }
  finally { Object.assign(console, { log: asli.log, warn: asli.warn, error: asli.error }); global.fetch = asli.fetch; }
  Object.assign(h, { panggilan: panggilan.length, permintaanHttp: http, detik: dtk() }); simpan('hasil.json', h); simpan('panggilan.json', panggilan); simpan('permintaan.txt', minta.join('\n')); simpan('catatan.txt', catatan.join('\n') + '\n');
  console.log(`[uji penulis] ${jenis} ${ke}: ${h.lolos ? 'LOLOS' : 'TIDAK LOLOS (' + (h.sebab || 'lihat berkas') + ')'}, ${h.panggilan} panggilan (topik ${h.panggilanTopik || 0}, penulis ${h.panggilanPenulis || h.panggilan - (h.panggilanTopik || 0)}), ${h.detik} dtk${h.bagian ? `, sisa masalah ${h.sisaMasalah}${h.ditahan ? ', akan ditahan untuk ditonton' : ''}, perkiraan ${h.bagian.map((b) => b.perkiraanDetik).join('/')} dtk, model ${h.model || '-'}` : ''}`);
  console.log(`[uji penulis] permintaan ke Gemini: ${Object.entries(http).map(([k, n]) => `${n}x ${k}`).join(', ') || '-'}`);
  return { h, ide };
}

/** set = isi SETELAN. ops (untuk penguji): { buat, keluaran, env }. Kembali true bila semuanya lolos. */
async function jalankan(set, ops = {}) {
  const env = ops.env || process.env, jenis = set.ujiPenulisSorot === 'series' ? 'series' : 'solo'; ops = { ...ops, keluaran: ops.keluaran || path.join(AKAR, 'keluaran', 'uji-sorot') };
  if (!['solo', 'series'].includes(set.ujiPenulisSorot)) throw new Error('ujiPenulisSorot harus "solo" atau "series"'); if (set.profil && set.profil !== 'senter') throw new Error('ujiPenulisSorot hanya untuk profil senter');
  // tanpa repo privat, isi keluaran menjadi Artifacts yang bisa diunduh siapa saja; tanpa kunci sendiri, jatah akun lain yang terpakai. Dua-duanya berhenti sebelum memanggil Gemini.
  if (!ops.buat || ops.env) { if (env.GITHUB_ACTIONS && !env.GUDANG_TOKEN) throw new Error('GUDANG_TOKEN belum ada: hasil uji akan terbuka untuk umum, dibatalkan'); if (!require('./akun').pakaiKunciGemini('senter', env)) throw new Error('GEMINI_API_KEY_SENTER belum diisi: uji ini tidak memakai jatah akun lain'); console.log('[uji penulis] memakai kunci Gemini Sorot Misteri, tanpa cadangan'); }
  let ok = true; set = { ...set, ideDipakai: [...(set.ideDipakai || [])], ceritaTerakhir: [...(set.ceritaTerakhir || [])] };
  for (let i = 1; i <= Math.max(1, Math.min(3, Number(set.jumlah) || 1)); i++) { const { h, ide } = await satu(jenis, set, i, ops); ok = ok && h.lolos; if (ide) { set.ideDipakai.push(ide.id); if (ide.tempat) set.ceritaTerakhir.push({ ideId: ide.id, judul: '', cerita: T.ringkas(ide) }); } if (/HTTP (401|403|429)/.test(h.galat || '')) break; }
  return ok;
}
module.exports = { jalankan, sebabUmum };
