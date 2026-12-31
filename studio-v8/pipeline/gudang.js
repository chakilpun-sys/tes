'use strict';
/**
 * Studio v8 — pipeline/gudang.js: tempat menyimpan video (24 Des 2026, permintaan pemilik: video dan naskah stok di repo privat, mesin tetap publik).
 * GUDANG_TOKEN terisi  -> rilis "gudang-video" di repo privat GUDANG_REPO.
 * GUDANG_TOKEN kosong  -> hanya Satir berita yang boleh ke rilis di repo ini (cara lama); gaya cerita berhenti sebelum memakai kuota (wajibPrivat).
 * Aset dari repo privat membawa "repo", supaya Worker tahu harus mengambilnya dari mana.
 */
const fs = require('fs'), path = require('path');
const kirim = require('./kirim');
const env = (k) => process.env[k] || '';
const TAG = 'gudang-video';
const publik = () => ({ repo: env('GITHUB_REPOSITORY'), token: env('GITHUB_TOKEN'), privat: false });
const privat = () => (env('GUDANG_TOKEN') && /^[\w.-]+\/[\w.-]+$/.test(env('GUDANG_REPO')) ? { repo: env('GUDANG_REPO'), token: env('GUDANG_TOKEN'), privat: true } : null);
const kepala = (t) => kirim.ghHeader(t.token);

/** semua aset di sebuah rilis; [] bila rilisnya belum ada */
async function daftar(t, tag = TAG) {
  const r = await fetch(`${kirim.GH}/repos/${t.repo}/releases/tags/${tag}`, { headers: kepala(t) });
  if (r.status === 404) return [];
  if (!r.ok) throw new Error(`gudang ${t.privat ? 'privat' : 'publik'} HTTP ${r.status}`);
  const id = (await r.json()).id, semua = [];
  for (let q = 1; q < 12; q++) { const x = await fetch(`${kirim.GH}/repos/${t.repo}/releases/${id}/assets?per_page=100&page=${q}`, { headers: kepala(t) }); if (!x.ok) throw new Error('daftar gudang HTTP ' + x.status); const l = await x.json(); semua.push(...l); if (l.length < 100) break; }
  return semua;
}
async function unduh(t, aset, ke) {
  const d = await fetch(aset.url, { headers: { ...kepala(t), accept: 'application/octet-stream' } });
  if (!d.ok) throw new Error('Gagal unduh ' + aset.name + ' HTTP ' + d.status);
  fs.writeFileSync(ke, Buffer.from(await d.arrayBuffer())); return ke;
}
async function buang(t, id) { const r = await fetch(`${kirim.GH}/repos/${t.repo}/releases/assets/${id}`, { method: 'DELETE', headers: kepala(t) }); return r.status === 204; }
async function unggah(t, rilis, file, nama, tipe) { const a = await kirim.unggahAset(t.repo, rilis, file, nama, tipe, t.token); return t.privat ? { ...a, repo: t.repo } : a; }

async function simpanKe(t, id, f) {
  const rilis = await kirim.rilisGudang(t.repo, TAG, t.token);
  const mp4 = await unggah(t, rilis, f.mp4, `${id}.mp4`, 'video/mp4'), jpg = await unggah(t, rilis, f.jpg, `${id}.jpg`, 'image/jpeg'), json = await unggah(t, rilis, f.json, `${id}.json`, 'application/json');
  const pendek = f.pendek ? await unggah(t, rilis, f.pendek, `${id}.pendek.mp4`, 'video/mp4') : null; // versi Facebook episode khusus
  return { mp4, jpg, json: t.privat ? { id: json.id, repo: t.repo } : { id: json.id }, ...(pendek ? { pendek } : {}), rilis: rilis.id };
}
async function buangSisa(p, id) { for (const a of await daftar(p).catch(() => [])) if (a.name.startsWith(id + '.')) await buang(p, a.id).catch(() => {}); }
async function simpanSekali(p, id, f) {
  const aset = await simpanKe(p, id, f), habis = await fetch(`${kirim.GH}/repos/${p.repo}/releases/tags/${TAG}`, { headers: kepala(p) }).then((r) => r.headers.get('github-authentication-token-expiration')).catch(() => null);
  return habis ? { ...aset, tokenHabis: habis } : aset; // ikut ke Worker bersama videonya: pemilik diingatkan sebelum GUDANG_TOKEN habis
}
/**
 * Simpan video + sampul + keterangan. Satir tetap jalan walau gudang privat bermasalah (isinya memang tayang untuk umum hari itu juga);
 * gaya lain digagalkan dengan pesan jelas, supaya cerita yang belum tayang tidak bocor ke tempat umum.
 */
const wajibPrivat = (profil) => { if (profil && profil !== 'satir' && !privat()) throw new Error('Gudang privat belum tersambung, video tidak dibuat supaya ceritanya tidak terbuka untuk umum. Isi GUDANG_TOKEN di GitHub.'); };
async function simpan(id, f, profil) {
  wajibPrivat(profil); const p = privat(); if (!p) return simpanKe(publik(), id, f);
  /* jaringan putus sebentar saat mengunggah: 29 Des 2026 dua render 45 menit terbuang karenanya. Dicoba lagi dua kali, sisa setengah jadi dibuang dulu */
  for (const jeda of [10, 40]) { try { return await simpanSekali(p, id, f); } catch (e) { if (/HTTP 4(0[134]|22)/.test(e.message)) break; console.warn('[gudang] unggah gagal, dicoba lagi:', e.message); await buangSisa(p, id); await new Promise((ok) => setTimeout(ok, Number(process.env.GUDANG_JEDA ?? jeda) * 1000)); } }
  try {
    return await simpanSekali(p, id, f);
  } catch (e) {
    console.warn('[gudang] repo privat gagal:', e.message);
    await buangSisa(p, id); // sisa setengah jadi
    if (profil && profil !== 'satir') throw new Error('Gudang privat tidak bisa dipakai: ' + e.message + '. Periksa GUDANG_TOKEN.');
    await kirim.pesanTelegram('⚠️ <b>Gudang privat tidak bisa dipakai</b>\nVideo Satir ini disimpan di gudang lama supaya tetap bisa tayang. Periksa <b>GUDANG_TOKEN</b> di GitHub (mungkin kedaluwarsa).').catch(() => {});
    return simpanKe(publik(), id, f);
  }
}
/** Ambil satu berkas menurut nama: gudang privat dulu, lalu gudang lama. nomor (id aset dari studio) didahulukan: video yang gambarnya diganti memakai berkas bernama lain, dan <id>.mp4 masih versi lamanya. */
async function ambil(nama, ke, nomor) {
  let galat; for (const cocok of [nomor && ((x) => x.id === nomor), (x) => x.name === nama].filter(Boolean)) for (const t of [privat(), publik()].filter(Boolean)) {
    try { const a = (await daftar(t)).find(cocok); if (a) return await unduh(t, a, ke); } catch (e) { galat = e; console.warn('[gudang]', e.message); }
  } throw galat || new Error('Aset tidak ada di gudang: ' + nama);
}
/** Nomor berkas versi TERAKHIR sebuah video (<id>.mp4, atau <id>-xxxxx.mp4 bila gambarnya pernah diganti). Hanya dipakai saat Worker tidak bisa ditanya. */
async function terbaru(id) {
  for (const t of [privat(), publik()].filter(Boolean)) {
    const L = (await daftar(t)).filter((a) => a.name === `${id}.mp4` || (a.name.startsWith(id + '-') && /-[a-z0-9]{3,8}\.mp4$/.test(a.name))).sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)); if (!L.length) continue;
    const pokok = L[0].name.slice(0, -4), D = await daftar(t), n = (x) => (D.find((a) => a.name === pokok + x) || {}).id; return { mp4: L[0].id, json: n('.json'), pendek: n('.pendek.mp4') };
  } return null;
}
/** Tautan sementara (±1 jam, bertanda tangan GitHub) ke satu berkas gudang, untuk layanan yang mengambil videonya sendiri (Instagram). RAHASIA: jangan dicetak ke catatan Actions. */
async function tautan(nama, nomor) {
  for (const cocok of [nomor && ((x) => x.id === nomor), (x) => x.name === nama].filter(Boolean)) for (const t of [privat(), publik()].filter(Boolean)) {
    const a = (await daftar(t).catch(() => [])).find(cocok); if (!a) continue;
    const r = await fetch(a.url, { headers: { ...kepala(t), accept: 'application/octet-stream' }, redirect: 'manual' }), u = r.headers.get('location'); if (u) return u;
  } return '';
}
/** Berkas pemeriksaan (naskah, waktu kata, narasi) ke repo privat; yang lebih tua dari 14 hari dibuang. */
async function simpanPeriksa(file, nama) {
  const p = privat(); if (!p) return false; const TP = 'periksa';
  const rilis = await kirim.rilisGudang(p.repo, TP, p.token); await unggah(p, rilis, file, nama, 'application/gzip');
  for (const a of await daftar(p, TP)) if (Date.now() - Date.parse(a.created_at) > 14 * 86400e3) await buang(p, a.id);
  return true;
}
/** Catatan kecil antarhari (satu berkas JSON di rilis "catatan" repo privat), misalnya bahan cerita yang tertunda. Tanpa repo privat atau berkasnya belum ada = null. */
async function bacaCatatan(nama) { const p = privat(); if (!p) return null; const a = (await daftar(p, 'catatan')).find((x) => x.name === nama); if (!a) return null; const f = path.join(require('os').tmpdir(), 'catatan-' + nama); await unduh(p, a, f); return JSON.parse(fs.readFileSync(f, 'utf8')); }
async function simpanCatatan(nama, isi) {
  const p = privat(); if (!p) return false; const f = path.join(require('os').tmpdir(), 'catatan-' + nama), rilis = await kirim.rilisGudang(p.repo, 'catatan', p.token); fs.writeFileSync(f, JSON.stringify(isi));
  for (const a of await daftar(p, 'catatan')) if (a.name === nama) await buang(p, a.id); await unggah(p, rilis, f, nama, 'application/json'); return true;
}
/** Daftar berkas di rilis catatan (nama dan waktu dibuat); tanpa repo privat = kosong. */
const daftarCatatan = async () => (privat() ? daftar(privat(), 'catatan') : []);
/** Periksa sambungan gudang privat: tulis-baca-hapus dari GitHub Actions, dan bisa-tidaknya Worker (token GH_TOKEN) membacanya. */
async function periksa() {
  const p = privat(); if (!p) return { privat: false, pesan: 'GUDANG_TOKEN belum diisi; video masih disimpan di gudang lama' }; const h = { privat: true, repo: p.repo, tulis: false, worker: false };
  const rilis = await kirim.rilisGudang(p.repo, TAG, p.token), f = path.join(require('os').tmpdir(), 'cek.txt'), nama = `cek-${Date.now()}.txt`; fs.writeFileSync(f, 'cek'); const a = await unggah(p, rilis, f, nama, 'text/plain'); await ambil(nama, f); h.tulis = await buang(p, a.id);
  h.worker = await workerBisa(p); return h;
}
async function workerBisa(p) { const r = await fetch(env('WORKER_URL').replace(/\/$/, '') + '/api/lapor', { method: 'POST', headers: { 'content-type': 'application/json', 'x-kunci': env('HOOK_SECRET') }, body: JSON.stringify({ jenis: 'rapikan', profil: 'senter', cekGudang: p.repo }) }); return r.ok && (await r.json().catch(() => ({}))).gudang === true; }
/**
 * Pindahkan video yang sudah telanjur di gudang publik (selain Satir) ke repo privat. Dua langkah terpisah:
 * "salin" = menyalin + memberi tahu Worker alamat barunya; "hapus" = menghapus yang publik, HANYA bila salinan privatnya sama persis.
 */
async function pindah(langkah) {
  const p = privat(), u = publik(); if (!p) throw new Error('GUDANG_TOKEN belum diisi'); const os = require('os'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pindah-'));
  if (langkah === 'hapus' && !(await workerBisa(p))) throw new Error('Worker belum bisa membaca repo privat (akses GH_TOKEN belum ditambah), jadi yang lama belum dihapus');
  const dari = await daftar(u); let ada = await daftar(p); const nama = (l) => new Map(l.map((a) => [a.name, a])); const mU = nama(dari); let mP = nama(ada);
  const sama = (a, b) => a && b && a.size === b.size && (!a.digest || !b.digest || a.digest === b.digest); const hasil = { video: 0, disalin: 0, dihapus: 0, dilewati: [] }, ganti = {};
  const rilis = langkah === 'salin' ? await kirim.rilisGudang(p.repo, TAG, p.token) : null; const tipe = { mp4: 'video/mp4', jpg: 'image/jpeg', json: 'application/json' };
  for (const j of dari.filter((a) => a.name.endsWith('.json'))) {
    const id = j.name.slice(0, -5); let meta; try { meta = JSON.parse(fs.readFileSync(await unduh(u, j, path.join(dir, j.name)), 'utf8')); } catch (e) { hasil.dilewati.push(id + ': ' + e.message); continue; }
    if (!meta.profil || meta.profil === 'satir') continue; hasil.video++; const tiga = ['mp4', 'jpg', 'json'].filter((x) => mU.has(`${id}.${x}`));
    if (langkah === 'salin') {
      for (const x of tiga) { const n = `${id}.${x}`; if (sama(mU.get(n), mP.get(n))) continue; if (mP.has(n)) await buang(p, mP.get(n).id); const f = await unduh(u, mU.get(n), path.join(dir, n)); await unggah(p, rilis, f, n, tipe[x]); fs.unlinkSync(f); hasil.disalin++; }
    } else if (langkah === 'hapus') {
      if (!tiga.every((x) => sama(mU.get(`${id}.${x}`), mP.get(`${id}.${x}`)))) { hasil.dilewati.push(id + ': salinan privat belum sama'); continue; }
      for (const x of tiga) if (await buang(u, mU.get(`${id}.${x}`).id)) hasil.dihapus++;
    } else throw new Error('langkah harus salin atau hapus');
    (ganti[meta.profil] = ganti[meta.profil] || []).push(id);
  }
  if (langkah === 'salin') {
    mP = nama(await daftar(p)); const url = env('WORKER_URL').replace(/\/$/, '');
    for (const [profil, ids] of Object.entries(ganti)) {
      const isi = ids.filter((id) => mP.has(id + '.mp4')).map((id) => { const a = {}; for (const x of ['mp4', 'jpg', 'json']) { const z = mP.get(`${id}.${x}`); if (z) a[x] = { id: z.id, repo: p.repo, ukuran: z.size }; } return { id, aset: a }; });
      let ganti2 = 0; const jeda = Number(env('JEDA_KV') || 1600); // Cloudflare KV: satu catatan hanya boleh ditulis sekali per detik (24 Des: 11 video sekaligus = 429)
      for (const satu of isi) { let j = null; for (let q = 0; q < 5 && !j; q++) { if (q) await new Promise((s) => setTimeout(s, jeda * 2 * q)); const r = await fetch(url + '/api/lapor', { method: 'POST', headers: { 'content-type': 'application/json', 'x-kunci': env('HOOK_SECRET') }, body: JSON.stringify({ jenis: 'rapikan', profil, ganti: [satu] }) }); if (r.ok) j = await r.json().catch(() => ({})); else console.warn('[pindah] Worker', satu.id, r.status, (await r.text()).slice(0, 160)); }
        if (!j) throw new Error('Worker menolak alamat baru untuk ' + satu.id); if (j.galat) break; /* gaya uji lama tanpa akun */ if (j.ganti) { ganti2 += j.ganti; await new Promise((s) => setTimeout(s, jeda)); } }
      console.log('[pindah] alamat baru', profil + ':', ganti2, 'dari', isi.length, 'video ada di antrean');
    }
  }
  console.log('[pindah]', langkah, JSON.stringify(hasil)); return hasil;
}
/** Hapus permanen video basi di gudang privat menurut daftar id. Batal seluruhnya bila ada satu saja yang masih di antrean. */
async function hapusBasi(ids) {
  const p = privat(); if (!p) throw new Error('GUDANG_TOKEN belum diisi'); if (!Array.isArray(ids) || !ids.length || ids.some((x) => !/^v\w{9,16}$/.test(x))) throw new Error('daftar id tidak sah');
  const masih = []; for (const profil of ['senter', '3d']) { const r = await fetch(env('WORKER_URL').replace(/\/$/, '') + '/api/lapor', { method: 'POST', headers: { 'content-type': 'application/json', 'x-kunci': env('HOOK_SECRET') }, body: JSON.stringify({ jenis: 'rapikan', profil }) }); const j = r.ok ? await r.json().catch(() => ({})) : {}; if (!Array.isArray(j.sisa)) throw new Error('isi antrean tidak bisa dibaca, tidak ada yang dihapus'); masih.push(...j.sisa); }
  const bentrok = ids.filter((x) => masih.includes(x)); if (bentrok.length) throw new Error('masih di antrean, tidak ada yang dihapus: ' + bentrok.join(', '));
  let n = 0; for (const a of await daftar(p)) if (ids.includes(a.name.split('.')[0]) && (await buang(p, a.id))) n++; const h = { video: ids.length, berkas: n, sisa: (await daftar(p)).length }; console.log('[hapus basi]', JSON.stringify(h)); return h;
}
module.exports = { wajibPrivat, terbaru, tautan, TAG, hapusBasi, periksa, privat, publik, daftar, unduh, simpan, ambil, simpanPeriksa, bacaCatatan, simpanCatatan, daftarCatatan, pindah };
