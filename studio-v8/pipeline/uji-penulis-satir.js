'use strict';
/**
 * Uji TEKS penulis otomatis Satir cerita dengan Gemini sungguhan: pemilih ide dan penulis yang sama dengan produksi, tanpa suara, render, Telegram, Worker, atau KV.
 * Dijalankan dari uji-naskah.js (workflow Produksi, mode = naskah) dengan setelan {"profil":"satir_cerita","ujiPenulisSatir":true}.
 * Tambahan yang boleh diisi: jumlah (1-3), topik (ketikan), ideId (dari stok/ide-satir-cerita.json), ideDipakai, ceritaTerakhir, jadwal, karangan (true = karangan siap pakai boleh dipakai, tanpa Gemini).
 * Memakai kunci Gemini akun Satir yang juga dipakai berita harian: satu cerita biasanya 4 panggilan, paling banyak 6 (14 permintaan ke server, 6 per model).
 * "kalibrasiJuri": true = kalibrasi juri dulu (8 panggilan, paling banyak 13). Lulus dan "jumlah" diisi = langsung menulis dengan juri itu di pekerjaan yang sama. Tanpa kalibrasi yang berlaku, penulis menolak menulis.
 *   Hasilnya kalibrasi-juri-satir.json: kalau lulus, salin ke gudang sebagai contoh/kalibrasi-juri-satir.json. Semua jawaban juri ada di kalibrasi-jawaban.json:
 *   node pipeline/uji-penulis-satir.js --jawaban kalibrasi-jawaban.json   hitung ulang kelulusan sesudah batasnya diubah (0 panggilan); lulus = kalibrasi-juri-satir.json ditulis di folder yang sama. STUDIO_PRIVAT=<folder gudang>
 * Pekerjaan yang diulang dengan nomor yang sama melanjutkan dari .cache: jawaban kalibrasi yang sudah ada dan cerita yang tertunda tidak diminta lagi.
 * Hasil di keluaran/uji-satir/<n>/ (dibawa simpan-periksa.js ke repo privat): hasil.json, naskah.json (bisa dipakai sebagai naskahFile), panggilan.json, permintaan.txt, catatan.txt.
 * Catatan Actions terbuka untuk umum: yang dicetak hanya angka dan lolos/tidak.
 */
const fs = require('fs'), path = require('path'), util = require('util'), P = require('./penulis-satir-cerita'), JR = require('./juri-satir'), M = require('./mutu-satir'), { sebabUmum } = require('./uji-penulis-sorot'), AKAR = path.join(__dirname, '..');
const baca = (f, b) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return b; } }, tulis = (f, x) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof x === 'string' ? x : JSON.stringify(x, null, 1)); };
const sebab = (e) => (e.ditunda ? `ditunda waktu ${e.tahap.replace(/ \(.*/, '')}, bisa dilanjutkan` : e.ditolak ? `ditolak juri, nilai ${e.putusan ? e.putusan.nilai : '-'} dari 10` : /belum dikalibrasi|dikalibrasi ulang/.test(e.message) ? 'juri harus dikalibrasi' : sebabUmum(e));

/** Kalibrasi juri. Kembali hasil JR.kalibrasi; yang dicetak hanya jumlahnya, tabelnya di berkas. */
async function kalibrasi(set, ops) {
  const fC = path.join(ops.cache, 'kalibrasi-satir.json'), C = baca(fC, {}), id = (p) => require('crypto').createHash('sha256').update(p).digest('hex').slice(0, 20), catatan = [], tenggat = Date.now() + 40 * 60e3, asli = { log: console.log, warn: console.warn }; let baru = 0, akhir;
  const minta = async (p) => { const k = id(p); if (!C[k]) { let r; for (let c = 0; !r; c++) try { r = await (ops.buat || require('./gemini').buatTeks)(p, { json: true, pro: false, ...JR.OPSI, tenggat, dulu: akhir }); } catch (e) { if (/JSON|tidak terbaca|jawaban kosong/i.test(e.message || '')) r = { json: null }; else if (c < 3 && !e.waktuHabis && /HTTP 50[0-9]|high demand|tidak menjawab/i.test(e.message || '') && Date.now() + 240e3 < tenggat) await new Promise((z) => setTimeout(z, ops.tunggu || 60000)); else throw e; } akhir = r.model || akhir; baru++; C[k] = { model: r.model || '-', json: r.json || null }; tulis(fC, C); } return C[k]; };
  let h; console.log = console.warn = (...a) => catatan.push(util.format(...a)); try { h = await JR.kalibrasi(minta, (m) => catatan.push(m), { giliran: Number(set.giliran) || 0 }); } finally { Object.assign(console, asli); tulis(path.join(ops.keluaran, 'kalibrasi-jawaban.json'), C); tulis(path.join(ops.keluaran, 'kalibrasi-catatan.txt'), catatan.join('\n') + '\n'); }
  tulis(path.join(ops.keluaran, 'kalibrasi-juri-satir.json'), h); const n = (f) => h.tabel.filter(f).length;
  console.log(`[juri satir] KALIBRASI ${h.lulus ? 'LULUS' : 'TIDAK LULUS'}: karangan tangan lolos ${n((b) => b.peran === 'baik' && b.lolos)} dari ${n((b) => b.peran === 'baik')}, cerita buruk yang ikut lolos ${n((b) => b.peran === 'buruk' && b.lolos)} dari ${n((b) => b.peran === 'buruk')}, jawaban dibuang ${h.buang.length}, ${baru} panggilan baru (${Object.entries(h.model).map(([m, x]) => `${m}: ${x.lembar} lembar, ${x.salah} salah`).join('; ')})`); return h;
}

async function satu(set, ke, ops) {
  const dir = path.join(ops.keluaran, String(ke)); fs.mkdirSync(dir, { recursive: true }); const t0 = Date.now(), catatan = [], panggilan = [], minta = [], http = {}, dtk = () => Math.round((Date.now() - t0) / 1000), simpan = (n, x) => fs.writeFileSync(path.join(dir, n), typeof x === 'string' ? x : JSON.stringify(x, null, 1)), catat = (...a) => catatan.push(`[${dtk()}s] ${util.format(...a)}`);
  // semua catatan modul lain dialihkan ke berkas; permintaan ke alamat selain Gemini ditolak
  const asli = { log: console.log, warn: console.warn, error: console.error, fetch: global.fetch }; console.log = console.warn = console.error = catat;
  global.fetch = async (u, o) => { const s = String((u && u.url) || u); if (!s.startsWith('https://generativelanguage.googleapis.com/')) throw new Error('uji teks: alamat selain Gemini ditolak'); const m = (s.match(/models\/([^:?/]+):/) || [])[1] || 'daftar model', hitung = (x) => { const k = `${decodeURIComponent(m)} ${x}`; http[k] = (http[k] || 0) + 1; }; let r; try { r = await asli.fetch(u, o); } catch (e) { hitung('tanpa jawaban'); throw e; } hitung('HTTP ' + r.status); return r; };
  const buat = async (p, o) => { const x = { ke: panggilan.length + 1, mulai: dtk(), huruf: p.length }, a = Date.now(), lama = () => Math.round((Date.now() - a) / 100) / 10; panggilan.push(x); minta.push(`===== PANGGILAN ${x.ke} =====\n${p}\n`); try { const r = await (ops.buat || require('./gemini').buatTeks)(p, o); Object.assign(x, { model: r.model, detik: lama(), terbaca: !!r.json, jawaban: r.json || r.teks }); return r; } catch (e) { Object.assign(x, { detik: lama(), galat: String(e.message || e) }); throw e; } };
  const h = { lolos: false, waktu: new Date().toISOString() }; let r = null;
  try {
    const kal = require('./kalender-musim'), tayang = kal.perkiraanTayang({ jamPosting: (set.jadwal || {}).jam, antre: (set.jadwal || {}).antre }); Object.assign(h, { tayang, musim: kal.aktif(tayang) });
    r = await P.siapkan({ topik: { judul: set.topik || '', ideId: set.ideId || '' }, setelan: { ...set, tulisUlang: !set.karangan }, tayang, buat, log: catat, kalibrasi: ops.kalibrasi, simpanan: ops.simpanan }); const z = M.semua(r.naskah, { penutupLalu: require('./topik-satir').penutupLalu(set) });
    Object.assign(h, { ide: r.ide, nilai: r.nilai, juri: r.juri, model: r.model, rinci: r.rinci, permintaan: r.permintaan, durasi: z.durasi, kata: z.kata, wajib: z.wajib, mutu: z.mutu, ringan: z.ringan, catatan: r.catatan, cerita: r.cerita, naskah: r.naskah.kalimat.map((k, i) => `${i + 1}. [${k.tempat}] ${k.teks}`) }); simpan('naskah.json', r.naskah);
    h.ditahan = r.catatan.some((c) => /^sisa:/.test(c)); h.lolos = !z.wajib.length && !z.mutu.length && !h.ditahan; if (!h.lolos) h.sebab = r.catatan.some((c) => /dipilih kode/.test(c)) ? 'gambar dipilih kode' : 'mutu cerita masih lemah';
  } catch (e) { h.galat = String((e && e.message) || e); h.sebab = sebab(e); Object.assign(h, { ditunda: !!e.ditunda, ditolak: !!e.ditolak, ...(e.putusan ? { putusan: e.putusan } : {}) }); if (e.bahan) simpan('bahan.json', e.bahan); catat(e && e.stack); }
  finally { Object.assign(console, { log: asli.log, warn: asli.warn, error: asli.error }); global.fetch = asli.fetch; }
  Object.assign(h, { panggilan: panggilan.length, permintaanHttp: http, detik: dtk() }); simpan('hasil.json', h); simpan('panggilan.json', panggilan); simpan('permintaan.txt', minta.join('\n')); simpan('catatan.txt', catatan.join('\n') + '\n');
  console.log(`[uji penulis] satir cerita ${ke}: ${h.lolos ? 'LOLOS' : 'TIDAK LOLOS (' + h.sebab + ')'}, ${h.panggilan} panggilan, ${h.detik} dtk${h.durasi ? `, ${h.kata} kata, perkiraan ${h.durasi} dtk, ${h.mutu.length + h.ringan.length} catatan${h.ditahan ? ', akan ditahan untuk ditonton' : ''}, model ${h.model || '-'}` : ''}`);
  console.log(`[uji penulis] permintaan ke Gemini: ${Object.entries(http).map(([k, n]) => `${n}x ${k}`).join(', ') || '-'}`); return { h, r };
}

/** set = isi SETELAN. ops (untuk penguji): { buat, keluaran, env }. Kembali true bila semuanya lolos. */
async function jalankan(set, ops = {}) {
  const env = ops.env || process.env; ops = { ...ops, keluaran: ops.keluaran || path.join(AKAR, 'keluaran', 'uji-satir'), cache: ops.cache || path.join(AKAR, '.cache') }; if (set.profil && set.profil !== 'satir_cerita') throw new Error('ujiPenulisSatir hanya untuk profil satir_cerita');
  if (!ops.buat || ops.env) { if (env.GITHUB_ACTIONS && !env.GUDANG_TOKEN) throw new Error('GUDANG_TOKEN belum ada: hasil uji akan terbuka untuk umum, dibatalkan'); if (!env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY belum diisi'); }
  if (set.kalibrasiJuri) { ops.kalibrasi = await kalibrasi(set, ops); if (!ops.kalibrasi.lulus) return false; if (!set.jumlah) return true; }
  const fT = path.join(ops.cache, 'satir-tunda.json'); ops.simpanan = ops.simpanan || { baca: async () => baca(fT, null), simpan: async (x) => tulis(fT, x) };
  let ok = true; set = { ...set, ideDipakai: [...(set.ideDipakai || [])], ceritaTerakhir: [...(set.ceritaTerakhir || [])] };
  for (let i = 1; i <= Math.max(1, Math.min(3, Number(set.jumlah) || 1)); i++) { const { h, r } = await satu(set, i, ops); ok = ok && h.lolos; if (r) { set.ideDipakai.push(r.ide.id); set.ceritaTerakhir.push({ ideId: r.ide.id, judul: r.naskah.judul, cerita: r.cerita }); } if (h.ditunda || set.topik || set.ideId || /HTTP (401|403|429)|quota|jatah permintaan/.test(h.galat || '')) break; }
  return ok;
}
module.exports = { jalankan, kalibrasi };
if (require.main === module) { /* hitung ulang dari jawaban yang tersimpan, tanpa Gemini */
  const f = process.argv[2] === '--jawaban' && process.argv[3]; if (!f) { console.log('pakai: node pipeline/uji-penulis-satir.js --jawaban kalibrasi-jawaban.json'); process.exitCode = 1; }
  else { const d = fs.mkdtempSync(path.join(require('os').tmpdir(), 'juri-satir-')); fs.copyFileSync(f, path.join(d, 'kalibrasi-satir.json')); kalibrasi({ giliran: process.argv[4] }, { cache: d, keluaran: d, buat: async () => { throw new Error('jawaban untuk salah satu lembar belum ada: perintahnya sudah berubah, kalibrasinya harus diulang dengan Gemini'); } }).then((h) => { console.log(h.tabel.map((b) => (b.mentah == null ? `${b.id} tidak terbaca` : JR.barisTabel(b))).join('\n')); if (!h.lulus) { process.exitCode = 1; return; } const z = path.join(path.dirname(path.resolve(f)), 'kalibrasi-juri-satir.json'); fs.copyFileSync(path.join(d, 'kalibrasi-juri-satir.json'), z); console.log('lulus dengan batas yang sekarang, ditulis ke ' + z); }).catch((e) => { console.log(e.message); process.exitCode = 1; }).finally(() => fs.rmSync(d, { recursive: true, force: true })); }
}
