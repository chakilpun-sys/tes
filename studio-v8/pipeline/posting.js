#!/usr/bin/env node
/**
 * Studio v8 — pipeline/posting.js  (dijalankan workflow studio-v8-posting.yml)
 * Ambil video dari gudang (GitHub Release) → unggah ke YouTube (Shorts), Facebook (Reels), dan Instagram (Reels)
 * → kirim salinan ke Telegram untuk TikTok manual → lapor hasil ke Worker.
 * env: VIDEO_ID, PLATFORM (JSON), PRIVASI, GITHUB_TOKEN, GITHUB_REPOSITORY, WORKER_URL, HOOK_SECRET,
 *      FB_PAGE_ID, FB_PAGE_TOKEN, IG_TOKEN, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID
 */
'use strict';
const fs = require('fs');
const path = require('path');
const kirim = require('./kirim');
const { ambilAkun, wadahDari, graphFb } = require('./akun');
const gudang = require('./gudang');
const { keInstagram, tokenIg } = require('./instagram');
const { keTiktok, namaTiktok, aman: amanTiktok } = require('./tiktok');

const env = (k) => process.env[k] || '';
const id = env('VIDEO_ID');
const platform = (() => { try { return JSON.parse(env('PLATFORM') || '{}'); } catch (e) { return {}; } })();

function deskripsi(meta) {
  const tag = (meta.tagar || []).map((t) => '#' + t).join(' ');
  // profil cerita (senter/bayang) = fiksi; selain itu (satir, profil lama tanpa nama) tetap kalimat satir yang lama
  const fiksi = meta.profil === 'senter' || meta.profil === 'bayang';
  const catatan = meta.film ? 'ℹ️ Cerita dan tokoh dalam video adalah rekaan.' : meta.profil === '3d' ? 'ℹ️ Tokoh dalam video adalah rekaan, faktanya dirangkum dari sumber umum. Untuk keluhan kesehatan, tanyakan ke tenaga kesehatan.' : fiksi ? '⚠️ Cerita fiksi. Tokoh dan kejadian dalam video adalah rekaan.' : meta.profil === 'satir_cerita' ? '⚠️ Cerita satir. Tokoh dan kejadian dalam video adalah rekaan.' : '⚠️ Konten ini SATIR/parodi. Tokoh dan kutipan dalam video adalah rekaan; fakta berita merujuk pada pemberitaan media.';
  return `${meta.caption || meta.judul}\n\n${catatan}\n\n${tag} #shorts`;
}

/**
 * Mengirim isi video ke sesi unggah YouTube. Sambungan putus atau YouTube galat (5xx) = tanya dulu ke sesi yang SAMA:
 * sudah lengkap = selesai, baru sebagian = sisanya diteruskan. Tidak pernah membuka sesi kedua, jadi tidak mungkin dobel.
 */
async function unggahYoutube(lokasi, data) {
  const N = data.length, kirimDari = (n) => fetch(lokasi, { method: 'PUT', redirect: 'manual', headers: { 'content-type': 'video/mp4', 'content-length': String(N - n), ...(n ? { 'content-range': `bytes ${n}-${N - 1}/${N}` } : {}) }, body: n ? data.subarray(n) : data });
  const tanya = () => fetch(lokasi, { method: 'PUT', redirect: 'manual', headers: { 'content-length': '0', 'content-range': `bytes */${N}` } });
  let r = null, sebab = ''; try { r = await kirimDari(0); } catch (e) { sebab = e.message; }
  for (let q = 0; q < 5 && (!r || r.status >= 500 || r.status === 308); q++) {
    if (r) sebab = 'HTTP ' + r.status; await new Promise((s) => setTimeout(s, Number(env('JEDA_LAPOR') || 5000) * 2 ** q));
    try { r = await tanya(); if (r.status === 308) { const m = /bytes=0-(\d+)/.exec(r.headers.get('range') || ''), n = m ? Number(m[1]) + 1 : 0; console.log(`[youtube] sambungan putus, diteruskan dari ${Math.round(n / N * 100)}%`); r = await kirimDari(n); } } catch (e) { sebab = e.message; r = null; }
  }
  if (!r || r.status >= 500 || r.status === 308 || (sebab && !r.ok)) throw new Error('sambungan putus saat mengunggah; periksa kanalnya dulu sebelum mencoba lagi, videonya mungkin sudah masuk (' + sebab + ')');
  return r.json();
}

async function keYoutube(file, meta) {
  const w = env('WORKER_URL').replace(/\/$/, '');
  const t = await (await fetch(w + '/api/token/youtube' + (ambilAkun(meta.profil).akhiran ? '?profil=' + wadahDari(meta.profil) : ''), { headers: { 'x-kunci': env('HOOK_SECRET') } })).json();
  if (!t.token) throw new Error(t.galat || 'token YouTube tidak didapat');
  const judul = (meta.judul || (ambilAkun(meta.profil) || { nama: 'Setengah Sadar' }).nama).replace(/[<>]/g, '').slice(0, 95);
  const body = { snippet: { title: judul, description: deskripsi(meta).slice(0, 4900), tags: (meta.tagar || []).slice(0, 15), categoryId: meta.profil === '3d' ? '23' : meta.profil === 'senter' || meta.profil === 'bayang' ? '24' : '23', defaultLanguage: 'id', defaultAudioLanguage: 'id' }, status: { privacyStatus: env('PRIVASI') || 'public', selfDeclaredMadeForKids: false } };
  const data = fs.readFileSync(file);
  const r1 = await fetch('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', { method: 'POST', headers: { authorization: 'Bearer ' + t.token, 'content-type': 'application/json; charset=UTF-8', 'x-upload-content-type': 'video/mp4', 'x-upload-content-length': String(data.length) }, body: JSON.stringify(body) });
  if (!r1.ok) throw new Error('YouTube mulai unggah HTTP ' + r1.status + ' ' + (await r1.text()).slice(0, 300));
  const lokasi = r1.headers.get('location');
  const j = await unggahYoutube(lokasi, data);
  if (!j.id) throw new Error('YouTube unggah gagal: ' + JSON.stringify(j).slice(0, 300));
  return { ok: true, url: 'https://youtube.com/shorts/' + j.id, id: j.id };
}

async function keFacebook(file, meta) {
  const ak = ambilAkun(meta.profil).akhiran; const page = env('FB_PAGE_ID' + ak), tok = env('FB_PAGE_TOKEN' + ak);
  if (!page || !tok) return { ok: false, lewati: true, pesan: `FB_PAGE_ID${ak} / FB_PAGE_TOKEN${ak} belum diisi` };
  const G = graphFb({ uji: meta.uji }); if (meta.uji) console.log('[uji] Facebook ' + G.split('/').pop());
  const r1 = await (await fetch(`${G}/${page}/video_reels`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ upload_phase: 'start', access_token: tok }) })).json();
  if (!r1.video_id) throw new Error('FB start: ' + JSON.stringify(r1).slice(0, 300));
  const data = fs.readFileSync(file);
  const r2 = await (await fetch(r1.upload_url, { method: 'POST', headers: { authorization: 'OAuth ' + tok, offset: '0', file_size: String(data.length) }, body: data })).json();
  if (!r2.success) throw new Error('FB unggah: ' + JSON.stringify(r2).slice(0, 300));
  const q = new URLSearchParams({ upload_phase: 'finish', video_id: r1.video_id, video_state: meta.uji ? 'DRAFT' : 'PUBLISHED', description: deskripsi(meta).slice(0, 2000), access_token: tok });
  const r3 = await (await fetch(`${G}/${page}/video_reels?${q}`, { method: 'POST' })).json();
  if (!r3.success) throw new Error('FB selesai: ' + JSON.stringify(r3).slice(0, 300));
  return { ok: true, url: `https://www.facebook.com/reel/${r1.video_id}`, id: r1.video_id };
}

/** Galat kunci diterjemahkan jadi langkah yang bisa dikerjakan dari HP. */
function ramah(nama, pesan, ak) {
  if (nama === 'youtube' && /invalid_grant|belum dihubungkan/.test(pesan)) return `izin YouTube ${ak.nama} putus. Buka studio → Setelan → YouTube → Ulangi`;
  if (nama === 'facebook' && /"code":190\b/.test(pesan)) return `kunci Facebook ${ak.nama} mati. Ganti FB_PAGE_TOKEN${ak.akhiran}, caranya di PERAWATAN.md bagian Kunci`;
  if (nama === 'instagram' && /"code":190\b/.test(pesan)) return `kunci Instagram ${ak.nama} mati. Ganti IG_TOKEN${ak.akhiran}, caranya di PERAWATAN.md bagian Instagram`;
  return pesan;
}

const esc = (t) => String(t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Satu pesan Telegram per posting: video siap dibagikan + hasil YouTube/FB + caption TikTok (ketuk untuk salin). */
async function kabariTelegram(file, meta, hasil, kirimVideo) {
  const token = env('TELEGRAM_BOT_TOKEN'), chat = env('TELEGRAM_CHAT_ID'); if (!token) return { ok: false, lewati: true, pesan: 'Telegram belum diisi' };
  const ikon = (h) => (!h ? '' : h.ok ? '✅' : h.lewati ? '⏭' : '❌');
  const NAMA = { youtube: 'YouTube', facebook: 'Facebook', instagram: 'Instagram', tiktok: 'TikTok' }, baris = Object.keys(NAMA).filter((p) => hasil[p] && (p !== 'tiktok' || hasil[p].otomatis)).map((p) => `${ikon(hasil[p])} ${NAMA[p]}${hasil[p].url ? ' ' + esc(hasil[p].url) : ''}${!hasil[p].ok && hasil[p].pesan ? ' (' + esc(String(hasil[p].pesan).slice(0, 160)) + ')' : ''}`);
  const ak = ambilAkun(meta.profil), dicoba = Object.keys(NAMA).filter((p) => hasil[p] && !hasil[p].lewati), gagalSemua = dicoba.length > 0 && !dicoba.some((p) => hasil[p].ok); // tidak ada yang tayang: jangan ditulis "Tayang"
  const kepala = `${meta.uji ? `🧪 <b>UJI ${ak.nama} (YouTube Pribadi, tidak tayang untuk umum):</b>` : gagalSemua ? `❌ <b>Gagal tayang di ${ak.nama}:</b>` : `📤 <b>Tayang di ${ak.nama}:</b>`} ${esc(meta.judul)}\n${baris.join('\n')}`;
  if (!kirimVideo) {
    const j = await (await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: chat, text: kepala, parse_mode: 'HTML', disable_web_page_preview: true }) })).json();
    return { ok: !!j.ok };
  }
  // caption TikTok dalam format kode: di Telegram cukup diketuk untuk menyalin
  const tag = (meta.tagar || []).map((t) => '#' + t).join(' ');
  let capTiktok = `${meta.caption || meta.judul}\n\n${tag}`;
  const sisa = 1000 - kepala.length - 100;
  if (capTiktok.length > sisa) capTiktok = capTiktok.slice(0, Math.max(100, sisa));
  // tombol salin Telegram maksimal 256 huruf; caption yang lebih panjang tetap disalin dengan mengetuk teksnya
  const tanda = [{ text: '☑️ Sudah diunggah ke TikTok', callback_data: 't:tiktok:' + meta.id }], salin = capTiktok.length <= 256 ? [[{ text: '📋 Salin caption', copy_text: { text: capTiktok } }]] : [];
  let j = {};
  for (const tombol of [...(salin.length ? [[...salin, tanda]] : []), [tanda], null]) { // tombol ditolak Telegram: videonya tetap harus terkirim
    const fd = new FormData(); fd.append('chat_id', chat); fd.append('parse_mode', 'HTML'); fd.append('supports_streaming', 'true');
    fd.append('caption', `${kepala}\n\n${(hasil.tiktok || {}).ragu ? `⚠️ <b>Lihat TikTok ${ak.nama} dulu.</b> Kalau videonya BELUM ada, baru unggah ini.` : `📱 <b>TikTok: unggah ke akun ${ak.nama}</b>`}\nCaption (ketuk untuk salin):\n<code>${esc(capTiktok)}</code>`);
    if (tombol) fd.append('reply_markup', JSON.stringify({ inline_keyboard: tombol }));
    fd.append('video', new Blob([fs.readFileSync(file)], { type: 'video/mp4' }), `${meta.id}.mp4`);
    j = await (await fetch(`https://api.telegram.org/bot${token}/sendVideo`, { method: 'POST', body: fd })).json();
    if (j.ok || j.error_code !== 400 || !/button|markup|keyboard|copy/i.test(j.description || '')) break;
    console.log('[telegram] tombol ditolak:', j.description);
  }
  // TikTok diunggah manual: statusnya "menunggu" sampai pemilik menandai lewat tombol bot (atau di studio)
  return j.ok ? { ok: false, manual: true, pesan: 'menunggu unggah manual (file di Telegram)' } : { ok: false, pesan: 'gagal kirim ke Telegram: ' + JSON.stringify(j).slice(0, 160) };
}

(async () => {
  if (id === 'cek-akun') { process.exitCode = (await require('./cek-akun').cekAkun()) ? 0 : 1; return; } // hanya memeriksa sambungan, tidak memposting
  if (/^rapikan-[\w-]+$/.test(id)) { // merapikan antrean menurut rencana di stok/<id>.json; tidak memposting apa pun
    const r = await fetch(process.env.WORKER_URL.replace(/\/$/, '') + '/api/lapor', { method: 'POST', headers: { 'content-type': 'application/json', 'x-kunci': process.env.HOOK_SECRET || '' }, body: JSON.stringify({ ...JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'stok', id + '.json'), 'utf8')), jenis: 'rapikan' }) });
    const j = await r.json().catch(() => ({})); console.log('rapikan:', r.status, JSON.stringify(j)); process.exitCode = r.ok && j.sisa ? 0 : 1; return;
  }
  if (id === 'pulihkan-cadangan') { const h = await require('./cadangan').pulihkan(); console.log('pulihkan-cadangan:', JSON.stringify(h)); await kirim.pesanTelegram(`♻️ <b>Cadangan dipulihkan</b> (dari ${h.waktu.slice(0, 10)})\n${h.diisi} catatan diisi kembali, ${h.sudahAda} dibiarkan karena masih ada.\nVideo yang tadinya Siap tayang kembali ke Menunggu supaya tidak tayang dua kali: periksa lalu tekan Terima. YouTube perlu disambungkan lagi di Setelan.`).catch(() => {}); return; } // hanya mengisi yang hilang
  if (id === 'cadangan') { console.log('cadangan:', await require('./cadangan').mingguan(true)); return; }
  if (/^hapus-basi-[\w-]+$/.test(id)) { await gudang.hapusBasi(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'stok', id + '.json'), 'utf8')).ids); return; } // hanya atas izin pemilik
  if (id === 'pindah-salin') { await gudang.pindah('salin'); return; } // menyalin video lama ke gudang privat; tidak menghapus dan tidak memposting
  if (/^kirim-tiktok-v\w+$/.test(id)) { // mengirim ulang pesan TikTok sebuah video ke bot; tidak memposting ke mana pun
    const asli = id.slice(13), d = path.join(__dirname, '..', 'keluaran', 'posting'); fs.mkdirSync(d, { recursive: true });
    const f = await gudang.ambil(`${asli}.mp4`, path.join(d, `${asli}.mp4`)), m = JSON.parse(fs.readFileSync(await gudang.ambil(`${asli}.json`, path.join(d, `${asli}.json`)), 'utf8'));
    const h = await kabariTelegram(f, { ...m, id: asli }, {}, true); console.log('kirim-tiktok:', JSON.stringify(h)); process.exitCode = h.manual ? 0 : 1; return;
  }
  if (/^susul-instagram-v\w+$/.test(id)) { // menyusulkan satu video yang sudah tayang ke Instagram saja; YouTube, Facebook, dan TikTok tidak disentuh
    const asli = id.slice(16), d = path.join(__dirname, '..', 'keluaran', 'posting'); fs.mkdirSync(d, { recursive: true });
    const f = await gudang.ambil(`${asli}.mp4`, path.join(d, `${asli}.mp4`)), m = { ...JSON.parse(fs.readFileSync(await gudang.ambil(`${asli}.json`, path.join(d, `${asli}.json`)), 'utf8')), id: asli }; if (!tokenIg(m.profil)) throw new Error('kunci Instagram akun ini belum diisi');
    const h = await keInstagram(f, m, deskripsi(m), () => gudang.tautan(`${asli}.mp4`)).catch((e) => ({ ok: false, pesan: ramah('instagram', e.message, ambilAkun(m.profil)) })); console.log('susul-instagram:', JSON.stringify(h)); await kabariTelegram(f, m, { instagram: h }, false).catch(() => {}); process.exitCode = h.ok ? 0 : 1; return;
  }
  if (/^susul-tiktok-v\w+$/.test(id)) { // satu video ke TikTok saja lewat Buffer; YouTube, Facebook, dan Instagram tidak disentuh
    const asli = id.slice(13), d = path.join(__dirname, '..', 'keluaran', 'posting'); fs.mkdirSync(d, { recursive: true });
    const m = { ...JSON.parse(fs.readFileSync(await gudang.ambil(`${asli}.json`, path.join(d, `${asli}.json`)), 'utf8')), id: asli }; if (!namaTiktok(m.profil)) throw new Error('BUFFER_KEY atau TIKTOK_NAMA akun ini belum diisi');
    const h = await keTiktok(m, () => gudang.tautan(`${asli}.mp4`)).catch((e) => ({ ok: false, pesan: amanTiktok(e.message) })); console.log('susul-tiktok:', JSON.stringify(h)); await kabariTelegram('', m, { tiktok: { otomatis: true, ...h } }, false).catch(() => {}); process.exitCode = h.ok ? 0 : 1; return;
  }
  if (id === 'cek-analitik') { await require('./cek-analitik')(); return; } // hanya membaca
  const dir = path.join(__dirname, '..', 'keluaran', 'posting'); fs.mkdirSync(dir, { recursive: true });
  const hasil = {};
  const klaim = await kirim.klaimPosting(id);
  if (!klaim.boleh) { console.log(`[klaim] ${id} tidak diunggah oleh run ini: ${klaim.alasan || ''}`); if (Number(env('GITHUB_RUN_ATTEMPT')) > 1) await kirim.pesanTelegram('ℹ️ Posting yang diulang dari GitHub tidak dijalankan, supaya tidak dobel. Pakai studio → Antrean → Terposting → ↻ Coba lagi.').catch(() => {}); return; }
  if (klaim.tanpaKlaim) { // Worker tidak bisa dihubungi: catatan GitHub yang menentukan
    const pernah = await kirim.sudahAdaRun(id); console.log('[klaim] tanpa Worker, mesin lain untuk video ini:', pernah);
    if (pernah) { await kirim.pesanTelegram(`⚠️ Satu video tidak diunggah: studio sedang tidak bisa dihubungi dan video ini pernah diposting sebelumnya. Buka YouTube dan Facebook dulu. Kalau BELUM ada: studio → Antrean → Terposting → ↻ Coba lagi.\n${id}`).catch(() => {}); process.exitCode = 1; return; }
    klaim.aset = await gudang.terbaru(id).catch((e) => { console.warn('[klaim] versi terbaru:', e.message); return null; }) || undefined;
  }
  try {
    let file, meta;
    if (id === 'uji-panjang') {
      // video uji 100 dtk dibuat di sini (tanpa gudang, tanpa kuota Gemini): mengetes unggah >90 dtk
      file = path.join(dir, 'uji-panjang.mp4');
      require('child_process').execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc2=size=720x1280:rate=30:duration=100', '-f', 'lavfi', '-i', 'sine=frequency=220:duration=100', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '32', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '64k', '-af', 'volume=0.1', '-movflags', '+faststart', file]);
      meta = { id, judul: 'UJI durasi panjang (hapus saja)', caption: 'Video uji teknis, abaikan.', tagar: ['uji'], durasi: 100, uji: true };
    } else if (/^uji-video-v\w+$/.test(id)) {
      // uji jalur posting sebuah akun dengan video sungguhan: YouTube selalu Pribadi, catatan antrean tidak disentuh (id-nya tidak dikenal Worker)
      const asli = id.slice(10); file = await gudang.ambil(`${asli}.mp4`, path.join(dir, `${asli}.mp4`));
      meta = { ...JSON.parse(fs.readFileSync(await gudang.ambil(`${asli}.json`, path.join(dir, `${asli}.json`)), 'utf8')), uji: true }; meta.judul = '[UJI] ' + meta.judul;
    } else {
      file = await gudang.ambil(`${id}.mp4`, path.join(dir, `${id}.mp4`), (klaim.aset || {}).mp4);
      meta = JSON.parse(fs.readFileSync(await gudang.ambil(`${id}.json`, path.join(dir, `${id}.json`), (klaim.aset || {}).json), 'utf8'));
    }
    if (!ambilAkun(meta.profil)) throw new Error(`Gaya "${meta.profil}" belum punya akun tujuan, video tidak diunggah`);
    // mode uji (meta.uji): YouTube Pribadi, Facebook Draf, TikTok tidak dikirim (hanya ringkasan hasil ke Telegram)
    if (meta.uji) { process.env.PRIVASI = 'private'; console.log('[uji] YouTube=Pribadi, Facebook=Draf, Instagram=tidak diterbitkan, TikTok tidak dikirim'); }
    const tugas = [['youtube', keYoutube], ['facebook', keFacebook], ...(tokenIg(meta.profil) ? [['instagram', (f, m) => keInstagram(f, m, deskripsi(m), () => gudang.tautan(`${id.replace(/^uji-video-/, '')}.mp4`, (klaim.aset || {}).mp4))]] : [])]; // tanpa kunci: Instagram tidak disebut sama sekali
    // episode khusus yang panjang membawa versi pendek (<id>.pendek.mp4) khusus untuk Facebook. Berkasnya tidak ada = Facebook dilewati dengan alasannya (atau memakai video utamanya bila itu pun muat), yang lain tetap jalan
    const filePendek = async () => { const n = `${id.replace(/^uji-video-/, '')}.pendek.mp4`; try { return await gudang.ambil(n, path.join(dir, n), (klaim.aset || {}).pendek); } catch (e) { if (!/tidak ada di gudang/.test(e.message)) throw e; return null; } };
    for (const [nama, fn] of tugas) {
      if (platform[nama] === false) { hasil[nama] = { ok: false, lewati: true, pesan: 'dimatikan di setelan' }; continue; }
      try { const f = nama === 'facebook' && meta.pendek ? (await filePendek()) || (Number(meta.durasi) <= 90 ? file : null) : file; hasil[nama] = f ? await fn(f, meta) : { ok: false, lewati: true, pesan: `dilewati: versi pendek untuk Facebook tidak ditemukan di gudang, dan video ${meta.durasi} dtk melewati batas 90 dtk` }; } catch (e) {
        // Facebook Reels lewat API mungkin menolak video >90 dtk: dicoba sekali, bila ditolak dicatat "dilewati" (tidak menggagalkan platform lain)
        hasil[nama] = (nama === 'facebook' && Number((meta.pendek || meta).durasi) > 90) ? { ok: false, lewati: true, pesan: `dilewati: video ${meta.durasi} dtk >90 dtk, ditolak Facebook (${String(e.message).slice(0, 120)})` } : { ok: false, pesan: ramah(nama, e.message, ambilAkun(meta.profil)) };
      }
      console.log(nama, JSON.stringify(hasil[nama])); if (hasil[nama].ok) await kirim.lapor({ jenis: 'posting', id, ok: true, hasil }); // dicatat saat itu juga: kalau mesin mati sebelum selesai, video ini tidak akan diunggah dua kali
    }
    const tiktokAktif = platform.tiktok !== false && !meta.uji;
    if (tiktokAktif && namaTiktok(meta.profil)) hasil.tiktok = { otomatis: true, ...(await keTiktok(meta, () => gudang.tautan(`${id}.mp4`, (klaim.aset || {}).mp4)).catch((e) => ({ ok: false, pesan: amanTiktok(e.message), ...(e.ragu ? { ragu: true } : {}) }))) };
    if (hasil.tiktok) console.log('tiktok', JSON.stringify({ ok: !!hasil.tiktok.ok, ragu: !!hasil.tiktok.ragu, url: hasil.tiktok.url || '', pesan: amanTiktok(hasil.tiktok.pesan || '') }));
    if ((hasil.tiktok || {}).ok) await kabariTelegram(file, meta, hasil, false).catch(() => {}); // sudah tayang sendiri: tidak perlu videonya
    else hasil.tiktok = await kabariTelegram(file, meta, hasil, tiktokAktif).catch((e) => ({ ok: false, pesan: e.message }));
    if (tiktokAktif && !hasil.tiktok.ok && !hasil.tiktok.manual && !hasil.tiktok.lewati) { await kabariTelegram(file, meta, hasil, false).catch(() => {}); await kirim.pesanTelegram('⚠️ Video untuk TikTok gagal dikirim ke bot. Tonton di studio → Antrean → Terposting.').catch(() => {}); } // hasil posting tetap harus sampai ke pemilik
    if (!tiktokAktif) hasil.tiktok = { ok: false, lewati: true, pesan: meta.uji ? 'uji: tidak dikirim' : 'dimatikan di setelan' };
    const ok = Object.values(hasil).some((h) => h.ok && h.url);
    await kirim.lapor({ jenis: 'posting', id, ok, hasil });
    if (!meta.uji) await require('./cadangan').mingguan().catch((e) => console.warn('[cadangan] gagal, dicoba lagi pada posting berikutnya:', e.message)); // seminggu sekali
    if (!ok) process.exitCode = 1;
  } catch (e) {
    console.error(e);
    await kirim.lapor({ jenis: 'posting', id, ok: Object.values(hasil).some((h) => h.ok && h.url), hasil: { ...hasil, umum: { ok: false, pesan: e.message } } });
    process.exit(1);
  }
})();
