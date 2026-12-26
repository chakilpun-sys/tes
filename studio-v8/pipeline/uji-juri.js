'use strict';
/**
 * Kalibrasi juri cerita Keluarga Karin: lima episode yang disukai pemilik harus LOLOS; dua naskah otomatis pertama (n1, n2) dan tiga naskah yang sengaja dirusak harus GAGAL.
 *   node pipeline/uji-juri.js                 tabel hitungan kode saja (tanpa Gemini)
 *   node pipeline/uji-juri.js --jawaban kalibrasi-jawaban.json   hitung ulang kelulusan dari jawaban yang tersimpan (0 panggilan)
 *   setelan {"profil":"3d","kalibrasiJuri":true} di workflow Produksi mode = naskah: dengan Gemini akun 3d, 10 panggilan (paling banyak 16).
 *   Tambah "jumlah": 2 = kalau lulus, langsung menulis dua naskah uji di pekerjaan yang sama.
 * Hasil: keluaran/uji-naskah/kalibrasi-juri.json (dibawa simpan-periksa.js ke repo privat). Kalau lulus, salin ke gudang sebagai contoh/kalibrasi-juri.json: tanpa itu produksi Karin menolak menulis.
 * Catatan Actions terbuka untuk umum: yang dicetak hanya nama patokan dan angkanya.
 */
const fs = require('fs'), path = require('path'), JR = require('./juri-keluarga'), A = require('./alur-keluarga');

/** hitungan kode untuk semua patokan dan kelima cara merusak */
function tabelKode() { const P = JR.bahan(); if (!P) return []; return [...P.baik.map((b) => ({ id: b.id, macam: 'bagus', k: b.kalimat })), ...P.buruk.map((b) => ({ id: b.id, macam: 'buruk', k: b.kalimat })), ...P.baik.flatMap((b) => Object.keys(A.CARA).map((c) => ({ id: `${b.id}-${c}`, macam: 'rusak', k: JR.rusakkan(b, c).kalimat })))].map(({ id, macam, k }) => { const u = A.ukurAlur(k), M = A.periksaAlur(k); return { id, macam, nilai: A.nilaiAlur(k), menahan: M.filter((m) => m.berat >= 2).length, usaha: u.usaha, berbuah: +u.berbuah.toFixed(2), petunjuk: u.petunjuk.length, kejutan: u.kejutan < 0 ? 0 : +((u.kejutan + 1) / u.N).toFixed(2), sebab: +u.sebab.toFixed(2), waktu: +u.waktu.toFixed(2), putus: u.putus.length, kalimat: u.N }; }); }
const cetak = (T) => T.map((b) => `${b.id.padEnd(20)} ${b.macam} alur ${b.nilai.toFixed(1).padStart(4)}  usaha ${b.usaha} berbuah ${b.berbuah.toFixed(2)}  petunjuk ${b.petunjuk}  kejutan di ${Math.round(b.kejutan * 100)}%  sebab ${Math.round(b.sebab * 100)}%  urutan waktu ${Math.round(b.waktu * 100)}%  terputus ${b.putus}`).join('\n');

/** buat = pemanggil AI (bawaan: gemini.js). Kembali hasil kalibrasi */
async function jalankan(set = {}, { buat, keluaran, cache, tunggu = 40000, log = console.log } = {}) {
  const dir = keluaran || path.join(__dirname, '..', 'keluaran', 'uji-naskah'); fs.mkdirSync(dir, { recursive: true }); if (!buat) { if (process.env.GITHUB_ACTIONS && !process.env.GUDANG_TOKEN) throw new Error('GUDANG_TOKEN belum ada: patokannya privat, kalibrasi dibatalkan'); if (require('./akun').pakaiKunciGemini('3d')) log('kunci milik akun 3d'); buat = require('./gemini').buatTeks; }
  /* jawaban disimpan di .cache per pekerjaan: pekerjaan yang diulang (kuota habis, server ramai) melanjutkan, tidak mengulang dari awal */
  const fC = path.join(cache || path.join(__dirname, '..', '.cache'), 'kalibrasi-juri.json'), sidik = (p) => require('crypto').createHash('sha256').update(p).digest('hex').slice(0, 20); let C = {}; try { C = JSON.parse(fs.readFileSync(fC, 'utf8')); } catch { C = {}; }
  const model = {}, tenggat = Date.now() + 45 * 60000, RAMAI = /HTTP 50[0-9]|high demand|overloaded|UNAVAILABLE|tidak menjawab|server ramai/i;
  const minta = async (p) => { const id = sidik(p); if (C[id]) return C[id].json; for (let c = 0; ; c++) try { const r = await buat(p, { json: true, maks: 16384, suhu: 0.2, tenggat }), x = { model: r.model || 'tiruan', json: r.json }; model[x.model] = (model[x.model] || 0) + 1; C[id] = x; try { fs.mkdirSync(path.dirname(fC), { recursive: true }); fs.writeFileSync(fC, JSON.stringify(C)); } catch { /* tidak apa */ } return r.json; }
    catch (e) { if (!e.waktuHabis && RAMAI.test(e.message || '') && c < 4 && Date.now() + 120000 < tenggat) { log(`[juri] server AI ramai, ditunggu (${c + 1})`); await new Promise((r) => setTimeout(r, tunggu * (c + 1))); continue; } if (e.waktuHabis || /HTTP \d|quota|RESOURCE_EXHAUSTED|high demand|overloaded|UNAVAILABLE|tidak menjawab|API.?key|fetch/i.test(e.message || '')) throw e; return null; } };
  let h; try { h = await JR.kalibrasi(minta, (m) => log('[juri] ' + m), { giliran: Number(set.giliran) || 0 }); } finally { fs.writeFileSync(path.join(dir, 'kalibrasi-jawaban.json'), JSON.stringify(C, null, 1)); }
  h.model = model; h.kode = tabelKode(); fs.writeFileSync(path.join(dir, 'kalibrasi-juri.json'), JSON.stringify(h, null, 1)); log(`[juri] KALIBRASI ${h.lulus ? 'LULUS' : 'TIDAK LULUS'}: ${h.tabel.filter((b) => b.cocok).length} dari ${h.tabel.length} cocok, ${h.panggilan} panggilan. ${h.lulus ? 'Simpan kalibrasi-juri.json di gudang (contoh/kalibrasi-juri.json).' : 'Juri ini belum boleh dipakai.'}`); return h;
}
module.exports = { jalankan, tabelKode, cetak };
if (require.main === module && process.argv[2] === '--jawaban') { /* hitung ulang dari jawaban yang tersimpan, tanpa Gemini: untuk menimbang batas baru */ const os = require('os'), d = fs.mkdtempSync(path.join(os.tmpdir(), 'juri-')); fs.copyFileSync(process.argv[3], path.join(d, 'kalibrasi-juri.json')); jalankan({}, { cache: d, keluaran: d, buat: async () => { throw new Error('HTTP 429 jawaban untuk perintah ini belum ada'); } }).catch((e) => { console.log(e.message); process.exitCode = 1; }).finally(() => fs.rmSync(d, { recursive: true, force: true })); }
else if (require.main === module) { const T = tabelKode(); console.log(T.length ? cetak(T) : 'patokan tidak terbaca (contoh/patokan-juri.json di gudang privat)'); }
