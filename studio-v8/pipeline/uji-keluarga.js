'use strict';
/**
 * Uji penulis keluarga TANPA jaringan: Gemini tiruan menjawab dari cerita jadi, lalu jawabannya dirusak satu per satu.
 *   node pipeline/uji-keluarga.js [--mesin] [--cerita id,id]     --mesin = gambar diperiksa mesin 3D sungguhan (perlu MODUL3D dan CHROME)
 * Cerita tiruan TIDAK disimpan di repo ini (repo publik): dibaca dari env BAHAN_KELUARGA, lalu privat/contoh/bahan-keluarga/.
 */
const fs = require('fs'), path = require('path'), os = require('os');
const N = require('./naskah-keluarga'), P = require('./periksa-keluarga'), K = require('./ide-keluarga'), { bacaJson } = require('./gemini'), { PROFIL } = require('./profil');
const arg = process.argv.slice(2), mesin = arg.includes('--mesin'), hanya = arg.includes('--cerita') ? arg[arg.indexOf('--cerita') + 1].split(',') : null;
const DIR = [process.env.BAHAN_KELUARGA, path.join(__dirname, '..', 'privat', 'contoh', 'bahan-keluarga')].find((d) => d && fs.existsSync(d));
if (!DIR) { console.log('cerita tiruan tidak ada: isi BAHAN_KELUARGA=folder atau privat/contoh/bahan-keluarga. Uji dilewati.'); process.exit(process.env.WAJIB ? 1 : 0); }
const CERITA = fs.readdirSync(DIR).filter((f) => f.endsWith('.json') && (!hanya || hanya.includes(f.slice(0, -5)))).map((f) => JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')));
let lulus = 0, gagal = 0; const cek = (nama, ok, ket = '') => { if (ok) lulus++; else gagal++; console.log(`${ok ? 'lulus' : 'GAGAL'}  ${nama}${ket ? '  (' + ket + ')' : ''}`); }, salin = (x) => JSON.parse(JSON.stringify(x));

const TAHAP = [[/Buat KERANGKA/, 'kerangka'], [/tulis DUA draf/, 'draf'], [/^Kamu penyunting/, 'sunting'], [/^Betulkan HANYA kalimat/, 'perbaikan'], [/^Kamu sutradara/, 'gambar'], [/^Betulkan pilihan gambar/, 'perbaikanGambar']];
/** Gemini tiruan. rusak = { tahap: [fungsi(jawaban, ke) atau teks mentah, ...] } dipakai berurutan, sesudah habis jawabannya bagus */
function tiruan(b, rusak = {}) {
  const isi = { // jawaban bagus tiap tahap
    kerangka: () => ({ tokoh: b.ide.tokoh, pencerita: b.pencerita, ucap: b.ucap, lain: b.ide.lain, tempat: [...new Set(b.kalimat.map((k) => k.tempat))], masalah: b.ide.masalah, kenapaPenting: 'semua orang jadi repot', petunjuk: 'sudah kelihatan di awal', bukti: ['satu', 'dua'], langkah: b.kalimat.filter((_, i) => i % 4 === 0).map((k) => ({ apa: k.teks, karena: 'kejadian sebelumnya', tempat: k.tempat })), kejutan: b.ide.kejutan, penutup: 'balik ke awal' }),
    draf: () => ({ draf: [{ kalimat: salin(b.kalimat) }, { kalimat: salin(b.kalimat).slice(0, 20) }] }),
    sunting: () => ({ kalimat: salin(b.kalimat), judul: b.judul, judulSampul: b.judulSampul, caption: b.caption, tagar: b.tagar, nilai: { sebabAkibat: 8, lucu: 8, aman: true }, ragu: '' }),
    gambar: () => ({ gambar: b.gambar.map((p, i) => ({ no: i + 1, p: salin(p) })) }),
    perbaikan: () => ({ ganti: b.kalimat.map((k, i) => ({ no: i + 1, ...k })) }), perbaikanGambar: () => ({ gambar: b.gambar.map((p, i) => ({ no: i + 1, p: salin(p) })) })
  }, jejak = [], sisa = {}; for (const k in rusak) sisa[k] = rusak[k].slice();
  const buat = async (prompt) => { const t = (TAHAP.find(([r]) => r.test(prompt)) || [])[1]; if (!t) throw new Error('perintah tidak dikenal: ' + prompt.slice(0, 60)); jejak.push(t); buat.prompt[t] = prompt; let j = JSON.stringify(isi[t]()); const r = (sisa[t] || []).shift(); if (r instanceof Error) throw r; if (typeof r === 'function') { const x = r(JSON.parse(j), j); j = typeof x === 'string' ? x : JSON.stringify(x); } else if (typeof r === 'string') j = r; return { teks: j, model: 'tiruan', json: bacaJson(j) }; };
  buat.jejak = jejak; buat.prompt = {}; return buat;
}
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'uji-keluarga-')); let nomor = 0;
async function jalan(b, rusak, opsi = {}) {
  const buat = opsi.buat || tiruan(b, rusak), log = []; const alat = { buat, render: opsi.render !== undefined ? opsi.render : false, cache: tmp, jobId: opsi.jobId || 'j' + ++nomor };
  try { const h = await N.buatNaskahKeluarga(PROFIL['3d'], { ideId: b.id, judul: b.judul }, { ideDipakai: opsi.dipakai || [] }, (m) => log.push(m), alat); return { h, buat, log }; } catch (e) { return { e, buat, log }; }
}
const sah = (h, b) => { const kal = h.naskah.kalimat, u = new Set(kal.map((k) => k.siapa).filter(Boolean)); return h.naskah.film === true && kal.length >= 23 && u.size === 1 && [...u][0] === b.ucap && kal.every((k) => k.syuting && k.syuting.length) && !P.periksaTeks(kal.map((k, i) => ({ ...b.kalimat[i], ...k })), { pencerita: b.pencerita, ucap: b.ucap }).filter((m) => /terlalu|dilarang|berucap/.test(m.m)).length; };

(async () => {
  console.log(`${CERITA.length} cerita tiruan dari ${DIR}\n`); if (!hanya) cek('minimal enam cerita tiruan', CERITA.length >= 6, String(CERITA.length));
  for (const b of CERITA) { const { h, e, buat } = await jalan(b, {}, { render: mesin ? undefined : false }); cek(`${b.id}: lancar, 4 panggilan, naskah sah`, !!h && h.panggilan === 4 && buat.jejak.join() === 'kerangka,draf,sunting,gambar' && sah(h, b), e ? e.message : `${h.naskah.kalimat.length} kalimat, ${h.naskah.kalimat.reduce((a, k) => a + k.syuting.length, 0)} gambar`); }
  if (mesin) { console.log(`\n${lulus} lulus, ${gagal} gagal`); fs.rmSync(tmp, { recursive: true, force: true }); process.exit(gagal ? 1 : 0); }
  const b = CERITA[0], c = CERITA[1] || b; let r;

  console.log('\n-- jawaban rusak');
  r = await jalan(b, { kerangka: ['maaf, saya tidak bisa membuatnya'] }); cek('kerangka bukan JSON: diminta sekali lagi', !!r.h && r.h.panggilan === 5, r.e ? r.e.message : '');
  r = await jalan(b, { sunting: [(j, t) => t.slice(0, 900)] }); cek('naskah terpotong di tengah: diminta sekali lagi', !!r.h && r.h.panggilan === 5, r.e ? r.e.message : '');
  r = await jalan(b, { draf: ['{"draf":[', '{"draf":['] }); cek('draf rusak dua kali: batal dengan pesan jelas', !!r.e && /dibatalkan.*rusak dua kali/.test(r.e.message) && r.buat.jejak.length === 3, (r.e || {}).message);
  r = await jalan(b, { gambar: [(j) => { j.gambar.length = 5; return j; }] }); cek('sutradara hanya mengisi 5 kalimat: diminta lagi', !!r.h && r.h.panggilan === 5, r.e ? r.e.message : '');
  r = await jalan(b, { gambar: [(j) => { j.gambar[3].p = [{ bidikan: 'drone_terbang', a: { siapa: 'superman', gerak: 'terbang', emosi: 'sinis' } }]; j.gambar[7].p[0].bidikan = 'BERDUA '; return j; }] }); cek('bidikan, tokoh, gerak karangan: dibetulkan tanpa meloloskan yang asing', !!r.h && !/drone|superman|terbang/.test(JSON.stringify(r.h.naskah)), r.e ? r.e.message : `${r.h.panggilan} panggilan`);
  r = await jalan(b, { gambar: [(j) => { j.gambar.forEach((g) => { g.p = [{ bidikan: 'dekat', a: { siapa: b.ucap, emosi: 'senang' } }]; }); return j; }] }); cek('semua gambar sama: tidak ada bidikan kembar berturut-turut', !r.h || r.h.naskah.kalimat.flatMap((k) => k.syuting).every((s, i, L) => !i || JSON.stringify(s.kam) !== JSON.stringify(L[i - 1].kam)), r.e ? r.e.message : `${r.h.panggilan} panggilan`);

  console.log('\n-- isi yang salah');
  const panjang = 'Terus Ibu berjalan ke dapur sambil memikirkan semua hal yang pernah terjadi di rumah itu sejak pagi sampai malam';
  r = await jalan(b, { sunting: [(j) => { j.kalimat[4].teks = panjang; return j; }] }); cek('kalimat terlalu panjang: diperbaiki terarah', !!r.h && r.buat.jejak.includes('perbaikan') && r.h.panggilan === 5 && !JSON.stringify(r.h.naskah).includes('memikirkan semua hal'), r.e ? r.e.message : '');
  cek('  perintah perbaikan menyebut nomor kalimatnya', /kalimat 5:/.test((r.buat.prompt.perbaikan || '').split('YANG SALAH')[1] || ''));
  const lain = b.ucap === 'bapak' ? 'ibu' : 'bapak';
  r = await jalan(b, { sunting: [(j) => { j.kalimat[6].siapa = lain; j.kalimat[6].teks = 'Bukan aku!'; return j; }] }); cek('dua tokoh berucap: ditangkap dan dibetulkan', !!r.h && r.buat.jejak.includes('perbaikan') && new Set(r.h.naskah.kalimat.map((k) => k.siapa).filter(Boolean)).size === 1, r.e ? r.e.message : '');
  for (const [nama, teks] of [['merek', 'Terus Ibu buka tokopedia.'], ['kekerasan', 'Terus Adik dicubit Ibu.'], ['agama', 'Terus Bapak ke masjid.'], ['ejekan', 'Dasar bodoh, kata Ibu.']]) { r = await jalan(b, { sunting: [(j) => { j.kalimat[5] = { ...j.kalimat[5], siapa: '', teks }; return j; }] }); cek(`isi terlarang (${nama}): tidak lolos`, !!r.h && !JSON.stringify(r.h.naskah.kalimat.map((k) => k.teks)).includes(teks.slice(6, -1)) && r.buat.jejak.includes('perbaikan'), r.e ? r.e.message : ''); }
  const bandel = () => ({ ganti: [] }), rusakTeks = (j) => { j.kalimat[4].teks = panjang; return j; };
  r = await jalan(b, { sunting: [rusakTeks], perbaikan: [bandel, bandel] }); cek('tetap cacat sesudah dua perbaikan: batal, tidak diloloskan', !!r.e && /dibatalkan karena masih cacat/.test(r.e.message) && r.buat.jejak.length === 5, (r.e || {}).message);
  r = await jalan(b, { sunting: [(j) => { j.nilai.aman = false; j.ragu = 'ada ejekan'; return j; }] }); cek('penyunting menilai tidak aman: batal', !!r.e && /tidak aman/.test(r.e.message), (r.e || {}).message);
  r = await jalan(b, { kerangka: ['x'], sunting: ['{', rusakTeks], perbaikan: [bandel, bandel, bandel], gambar: ['{'] }); cek('paling banyak tujuh panggilan', r.buat.jejak.length <= 7, `${r.buat.jejak.length} panggilan: ${(r.e || {}).message || 'jadi'}`);

  console.log('\n-- kuota dan melanjutkan');
  const e429 = new Error('teks: HTTP 429 You exceeded your current quota'); r = await jalan(c, { sunting: [e429] }, { jobId: 'putus' }); cek('kuota habis: berhenti sekali, pesan jelas', !!r.e && /[Kk]uota/.test(r.e.message) && r.buat.jejak.join() === 'kerangka,draf,sunting', (r.e || {}).message);
  r = await jalan(c, {}, { jobId: 'putus' }); cek('dicoba lagi: melanjutkan dari penyunting (2 panggilan)', !!r.h && r.buat.jejak.join() === 'sunting,gambar', r.e ? r.e.message : r.buat.jejak.join());
  r = await jalan(b, {}, { jobId: 'putus' }); cek('ide lain dengan nomor pekerjaan sama: mulai dari awal', !!r.h && r.h.panggilan === 4, r.e ? r.e.message : '');

  console.log('\n-- pemeriksa mesin (tiruan)');
  let kali = 0; r = await jalan(b, {}, { render: async () => (kali++ < 2 ? [{ no: 6, j: 0, siapa: 'ibu', m: 'tangan menembus kepala', jenis: 'tembus' }] : []) }); cek('gambar tembus: gerak dilepas lalu bidikan diganti, tanpa panggilan AI', !!r.h && r.h.panggilan === 4 && kali === 3, r.e ? r.e.message : '');
  r = await jalan(b, {}, { render: async () => [{ no: 6, j: 0, siapa: 'ibu', m: 'tangan menembus kepala', jenis: 'tembus' }] }); cek('gambar tidak bisa bersih: batal', !!r.e && /gambar masih bermasalah/.test(r.e.message), (r.e || {}).message);

  console.log('\n-- ide');
  const bank = K.periksaBank(); cek('bank ide sah', bank.length === 0, bank.slice(0, 2).join('; ') || `${K.IDE.length} ide`);
  { const pakai = []; let kembar = 0, tk = 0; for (let i = 0; i < 24; i++) { const t = await N.pilihTopik({ dipakai: pakai, tayang: new Date(Date.UTC(2027, 0, 12 + i * 2)).toISOString(), log: () => {} }), l = pakai.slice(-4).map(K.baca); if (pakai.includes(t.ideId)) kembar++; if (pakai.length && K.baca(pakai[pakai.length - 1]).tokoh === t.tokoh && K.baca(pakai[pakai.length - 1]).pencerita === t.pencerita) kembar++; if (t.tokoh === 'karin') tk++; void l; pakai.push(t.ideId); } cek('24 episode berturut-turut: tidak ada ide kembar, Karin ±2 dari 6', kembar === 0 && tk >= 5 && tk <= 12, `Karin ${tk} dari 24`); cek('dua ide yang sudah dibuat tangan tidak ditawarkan', !pakai.includes('ibu-diam') && !pakai.includes('pahlawan-beres')); }
  { const d = N.bacaIde({ judul: 'Bapak salah kirim pesan di grup RT', ringkas: '' }, []); cek('ide ketikan pemilik terbaca', d.masalah.includes('grup RT') && (!d.tokoh || d.tokoh === 'bapak'), JSON.stringify({ tokoh: d.tokoh, pencerita: d.pencerita })); r = await jalan({ ...b, id: undefined, judul: 'Ide pemilik yang diketik sendiri' }, {}); cek('ide ketikan jadi naskah', !!r.h, r.e ? r.e.message : ''); cek('  perintah kerangka memuat ketikan pemilik', (r.buat.prompt.kerangka || '').includes('Ide pemilik yang diketik sendiri')); }
  console.log(`\n${lulus} lulus, ${gagal} gagal`); fs.rmSync(tmp, { recursive: true, force: true }); process.exit(gagal ? 1 : 0);
})();
