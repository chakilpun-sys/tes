'use strict';
/**
 * Render ulang GAMBAR satu cerita keluarga yang sudah jadi. Suara, musik, efek, dan waktu tiap kata diambil utuh dari video lama:
 * tidak memakai jatah suara, dan yang sudah didengar pemilik tidak berubah. Videonya diganti di tempat yang sama (id, urutan, dan status tetap; berkas lama tetap di gudang).
 * Workflow Produksi, mode "gambar": SETELAN { "gambarUlang": { "id": "v26...", "naskahFile": "contoh/film-x.json", "arsipRun": 123 } }
 *   arsipRun = nomor produksi lama bila berkas pemeriksaannya masih arsip Actions; kosong = dicari di rilis "periksa" repo privat.
 * Lokal, tanpa mengirim apa pun: node pipeline/gambar-ulang.js --lokal naskah.json story-lama.json video-lama.mp4 keluar.mp4
 */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), kirim = require('./kirim'), gudang = require('./gudang');
const bersih = (t) => String(t).replace(/\s+/g, ' ').trim(), log = (...x) => console.log('[gambar ulang]', ...x);

/** waktu tiap kata dari storyboard lama, dalam bentuk yang dipakai penyusun film */
function waktuDari(lama, naskah) {
  const siapa = (k) => (naskah.khusus ? require('../mesin3d/film/penutur').penuturKalimat(naskah, k) : k.siapa || '');
  if (lama.kalimat.length !== naskah.kalimat.length || lama.kalimat.some((k, i) => bersih(k.teks) !== bersih(naskah.kalimat[i].teks) || (k.siapa || '') !== siapa(naskah.kalimat[i]))) throw new Error('kalimat naskah tidak sama dengan video lama, jadi suaranya tidak bisa dipakai');
  return { kalimat: lama.kalimat.map((k) => ({ teks: k.teks, mulai: k.mulai, selesai: k.selesai })), kata: lama.kalimat.flatMap((k, i) => k.kata.map((w) => ({ ...w, kalimat: i }))), durasi: lama.durasi - (naskah.ekor ?? 1.1), amplop: lama.amplop, amplopFps: lama.amplopFps };
}
function susun(naskah, lama) {
  const s = require('../mesin3d/film/susun').susun(naskah, waktuDari(lama, naskah), { id: lama.id, profil: '3d' }); if (s.masalah.length) throw new Error('naskah film: ' + s.masalah.join('; '));
  if (Math.abs(s.durasi - lama.durasi) > 0.04) throw new Error(`durasi berubah ${lama.durasi} -> ${s.durasi}`);
  const kunci = (x) => x.efekSuara.map((e) => `${e.t.toFixed(2)}:${e.jenis}`).sort().join(' '); if (kunci(s) !== kunci(lama)) log('catatan: efek suara menurut naskah sekarang tidak persis sama dengan yang ada di video lama; yang dipakai tetap suara lama'); return s;
}
/** gambar baru + trek suara lama yang disalin apa adanya. pendek (episode khusus) = { bingkai, lama: video pendek lama, keluar } */
async function render(story, videoLama, keluar, sampul, kabar, pendek) {
  const bisu = keluar.replace(/\.mp4$/, '-bisu.mp4'), bisuP = pendek && pendek.keluar.replace(/\.mp4$/, '-bisu.mp4'), r = await require('../mesin3d/render3d').renderVideo3D(story, bisu, null, kabar, sampul, ...(pendek ? [{ bingkai: pendek.bingkai, audio: null, keluar: bisuP }] : [])); log(`render ${r.frame} bingkai dalam ${r.detik.toFixed(0)} dtk`);
  for (const [b, l, k] of [[bisu, videoLama, keluar], ...(pendek ? [[bisuP, pendek.lama, pendek.keluar]] : [])]) { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', b, '-i', l, '-map', '0:v:0', '-map', '1:a:0', '-c', 'copy', '-movflags', '+faststart', k]); fs.unlinkSync(b); } return keluar;
}
/** versi pendek video lama ikut diganti gambarnya; tandanya di naskah harus masih sama, karena suaranya dipakai utuh */
async function siapkanPendek(meta, naskah, story, id, dir, baru, kerja) {
  if (!meta.pendek) return null; const p = require('./film-khusus').rentangPendek(naskah, story); if (!p || p.alasan || Math.abs(p.detik - meta.pendek.durasi) > 0.06) throw new Error('tanda "pendek" di naskah tidak sama dengan video lama, jadi suara versi pendeknya tidak bisa dipakai');
  return { bingkai: p.bingkai, lama: await gudang.ambil(`${id}.pendek.mp4`, path.join(kerja, 'lama-pendek.mp4')), keluar: path.join(dir, `${baru}.pendek.mp4`) };
}
const sidikSuara = (f) => execFileSync('ffmpeg', ['-loglevel', 'error', '-i', f, '-map', '0:a:0', '-c', 'copy', '-f', 'md5', '-']).toString().trim();
const cariBerkas = (d, cocok) => fs.readdirSync(d, { recursive: true }).map((f) => path.join(d, String(f))).find((f) => cocok(f));

async function storyLama({ id, arsipRun }, dir) {
  if (arsipRun) {
    const H = kirim.ghHeader(process.env.GITHUB_TOKEN), dasar = `${kirim.GH}/repos/${process.env.GITHUB_REPOSITORY}/actions`, d = await fetch(`${dasar}/runs/${Number(arsipRun)}/artifacts`, { headers: H }); if (!d.ok) throw new Error('daftar arsip HTTP ' + d.status);
    for (const a of (await d.json()).artifacts || []) { const z = await fetch(`${dasar}/artifacts/${a.id}/zip`, { headers: H }); if (!z.ok) throw new Error('unduh arsip HTTP ' + z.status); const f = path.join(dir, `arsip-${a.id}.zip`); fs.writeFileSync(f, Buffer.from(await z.arrayBuffer())); execFileSync('unzip', ['-qo', f, '-d', path.join(dir, 'arsip')]); }
  } else {
    const t = { repo: process.env.GUDANG_REPO, token: process.env.GUDANG_TOKEN, privat: true };
    for (const a of (await gudang.daftar(t, 'periksa')).reverse()) { if (!/\.tar\.gz$/.test(a.name)) continue; const f = path.join(dir, 'periksa.tar.gz'); await gudang.unduh(t, a, f); if (!execFileSync('tar', ['-tzf', f], { maxBuffer: 1 << 26 }).toString().includes(`${id}/story.json`)) continue; fs.mkdirSync(path.join(dir, 'arsip'), { recursive: true }); execFileSync('tar', ['-xzf', f, '-C', path.join(dir, 'arsip')]); break; }
  }
  const f = fs.existsSync(path.join(dir, 'arsip')) && cariBerkas(path.join(dir, 'arsip'), (x) => x.endsWith(`${id}${path.sep}story.json`)); if (!f) throw new Error('storyboard video lama tidak ketemu'); return JSON.parse(fs.readFileSync(f, 'utf8'));
}

async function jalankan(set) {
  const { id, naskahFile } = set; if (!/^v\w{8,20}$/.test(id || '') || !/^contoh\/[\w.-]+\.json$/.test(naskahFile || '')) throw new Error('setelan gambarUlang tidak lengkap');
  const baru = `${id}-g${Date.now().toString(36).slice(-4)}`, dir = path.join(__dirname, '..', 'keluaran', baru); fs.mkdirSync(dir, { recursive: true }); const kerja = fs.mkdtempSync(path.join(require('os').tmpdir(), 'gambar-'));
  const naskah = JSON.parse(fs.readFileSync(require('./isi').jalur(naskahFile), 'utf8')), lama = await storyLama(set, kerja), story = susun(naskah, lama); fs.writeFileSync(path.join(dir, 'story.json'), JSON.stringify(story));
  const vLama = await gudang.ambil(`${id}.mp4`, path.join(kerja, 'lama.mp4')), meta = JSON.parse(fs.readFileSync(await gudang.ambil(`${id}.json`, path.join(kerja, 'lama.json')), 'utf8'));
  const mp4 = path.join(dir, `${baru}.mp4`), jpg = path.join(dir, `${baru}.jpg`), json = path.join(dir, `${baru}.json`), pendek = await siapkanPendek(meta, naskah, story, id, dir, baru, kerja); await render(story, vLama, mp4, jpg, undefined, pendek);
  const { kecilkan, BATAS } = require('./muat'); kecilkan(mp4, story.durasi, log); if (pendek) kecilkan(pendek.keluar, meta.pendek.durasi, log);
  if (sidikSuara(mp4) !== sidikSuara(vLama) || (pendek && sidikSuara(pendek.keluar) !== sidikSuara(pendek.lama))) throw new Error('suara berubah'); log('suara sama persis dengan video lama');
  if (fs.statSync(mp4).size > BATAS * 1048576) throw new Error('video terlalu besar untuk bot'); fs.writeFileSync(json, JSON.stringify({ ...meta, gambarUlang: new Date().toISOString() }, null, 2));
  const aset = await gudang.simpan(baru, { mp4, jpg, json, ...(pendek ? { pendek: pendek.keluar } : {}) }, '3d'), r = await kirim.lapor({ jenis: 'rapikan', profil: '3d', ganti: [{ id, aset, durasi: Math.round(story.durasi * 10) / 10 }] });
  if (!r || r.ganti !== 1) throw new Error('studio tidak mengganti videonya (mungkin sudah tidak ada di daftar): ' + JSON.stringify(r)); log('diganti di daftar yang sama');
  const { teks, tombol } = require('./pesan-bot').siap({ id, kanal: 'Pojok Bersuara', label: 'gambar dibetulkan, suara tetap', judul: meta.judul, durasi: Math.round(story.durasi * 10) / 10, bisaRevisi: false }); const p = await kirim.kirimTelegram({ video: mp4, sampul: jpg, teks, tombol }); if (p && p.message_id) await kirim.lapor({ jenis: 'pesanbot', id, pesan: p.message_id, status: 'menunggu' }); else log('Telegram gagal; videonya tetap bisa ditonton di studio');
}
module.exports = { waktuDari, susun, render, siapkanPendek, sidikSuara };
if (require.main === module) (async () => {
  const L = process.argv.indexOf('--lokal'); if (L > 0) { const [n, s, v, k] = process.argv.slice(L + 1); const st = susun(JSON.parse(fs.readFileSync(n, 'utf8')), JSON.parse(fs.readFileSync(s, 'utf8'))); if (process.env.HANYA_SUSUN) { fs.writeFileSync(k, JSON.stringify(st)); return; } await render(st, v, k, k.replace(/mp4$/, 'jpg')); console.log(sidikSuara(k), sidikSuara(v)); return; }
  await jalankan((JSON.parse(process.env.SETELAN || '{}')).gambarUlang || {}); log('SELESAI');
})().catch((e) => { console.error('[gambar ulang] GAGAL: ' + e.message); process.exit(1); });
