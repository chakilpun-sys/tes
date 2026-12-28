'use strict';
/**
 * Uji NASKAH saja (tanpa suara dan render): tulis N cerita dengan jalur bertahap lalu kirim isinya ke Telegram.
 * SETELAN {"profil":"senter","ujiPenulisSorot":"solo"|"series"} = penulis otomatis Sorot Misteri, hasilnya hanya ke repo privat (uji-penulis-sorot.js).
 * SETELAN {"profil":"satir_cerita","ujiPenulisSatir":true} = penulis otomatis Satir cerita, hasilnya hanya ke repo privat (uji-penulis-satir.js).
 * SETELAN {"profil":"satir","tulisan":"<nomor>","tahapTulisan":"tulis"|"nilai"} = ide atau naskah pemilik dari tab Buat (tulisan.js); isinya dari Worker, tidak pernah dicetak.
 * SETELAN {"profil":"3d","kalibrasiJuri":true} = kalibrasi juri cerita keluarga (uji-juri.js); tambah "jumlah":2 = kalau lulus langsung menulis dua naskah.
 * Env: GEMINI_API_KEY, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, SETELAN (JSON, {profil:'bayang'}), JUMLAH (bawaan 3).
 */
const prof0 = require('./profil');
const { tulisCerita, tulisCeritaStruktur } = require('./naskah');

async function kirimTele(teks) {
  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) { console.log('(telegram tidak diatur)'); return; }
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: chat, text: teks.slice(0, 4000), disable_web_page_preview: true }) });
  if (!r.ok) console.warn('telegram gagal', r.status, (await r.text()).slice(0, 200));
}

/** cerita Keluarga Karin: naskah lengkap (tanpa suara dan render video) dikirim ke Telegram. set.topik = ketikan atau id ide; set.tanpaMesin = tidak diperiksa mesin 3D */
async function ujiKeluarga(prof, set, n, kalibrasi) {
  const fs = require('fs'), path = require('path'), K = require('./naskah-keluarga'), dir = path.join(__dirname, '..', 'keluaran', 'uji-naskah'); if (require('./akun').pakaiKunciGemini(prof.nama)) console.log('kunci milik', prof.channel); fs.mkdirSync(dir, { recursive: true }); const dipakai = [].concat(set.ideDipakai || []); let ok = 0;
  for (let i = 0; i < (set.topik ? 1 : n); i++) { const jobId = `${process.env.JOB_ID || 'uji'}-${i}`, catat = []; try {
    const t = set.topik ? (typeof set.topik === 'string' ? { judul: set.topik, ideId: K.adaId(set.topik) ? set.topik : '' } : [].concat(set.topik)[0]) : await K.pilihTopik({ dipakai }), r = await K.buatNaskahKeluarga(prof, t, { ...set, ideDipakai: dipakai }, (m) => console.log('[naskah]', m), { catat: (m) => catat.push(m) /* catatan lengkap ke berkas privat; di layar kutipan kalimatnya ditutup */, ...(set.tanpaMesin ? { render: false, mata: false } : {}), ...(kalibrasi ? { kalibrasi } : {}), berkas: (nama, isi) => fs.writeFileSync(path.join(dir, `${i + 1}-${nama}`), isi) /* lembar gambar mata kedua */, jobId }), kal = r.naskah.kalimat; dipakai.push(r.topik.ideId); fs.writeFileSync(path.join(dir, `naskah-${i + 1}.json`), JSON.stringify(r, null, 1)); ok++;
    if (!process.env.GUDANG_TOKEN) console.log(kal.map((k, z) => `${z + 1}. ${k.siapa ? k.siapa + ': ' : ''}${k.teks}`).join('\n')); /* catatan Actions terbuka untuk umum */ const isi = `🧪 NASKAH KELUARGA: ${r.naskah.judul}\n(pencerita ${r.kerangka.pencerita}, ${kal.length} kalimat, ${r.panggilan} panggilan AI)\n\n${kal.map((k) => (k.siapa ? `${k.siapa.toUpperCase()}: ` : '') + k.teks).join('\n')}`; console.log(`naskah ${i + 1} jadi: ${kal.length} kalimat, ${r.panggilan} panggilan AI`); if (!set.diam) await kirimTele(isi);
  } catch (e) { catat.push('GAGAL: ' + e.message); console.warn('gagal:', K.tutupKutipan(e.message)); /* draf yang gagal ikut disimpan untuk dibaca */ try { fs.copyFileSync(path.join(__dirname, '..', '.cache', `keluarga-${jobId.replace(/[^\w-]/g, '_')}.json`), path.join(dir, `gagal-${i + 1}.json`)); } catch { /* belum ada */ } if (!set.diam) await kirimTele('❌ Naskah keluarga gagal: ' + e.message.slice(0, 300)); }
    finally { fs.writeFileSync(path.join(dir, `catatan-${i + 1}.txt`), catat.join('\n')); } }
  if (!ok) process.exit(1);
}

(async () => {
  let set = {}; try { set = JSON.parse(process.env.SETELAN || '{}'); } catch (e) { /* abaikan */ }
  if (set.tulisan) { if (!(await require('./tulisan').jalankan(set))) process.exitCode = 1; return; }
  if (Array.isArray(set.pratinjauSatir)) { // gambar ulang video Satir yang sudah tayang (suara asli dari gudang) dengan tampilan baru; hanya dikirim ke Telegram
    const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), kirim = require('./kirim'), R = require('./render'), SB = require('./storyboard'); const M = R.muatMesin(), h = kirim.ghHeader(); const repo = process.env.GITHUB_REPOSITORY; const rl = await (await fetch(`${kirim.GH}/repos/${repo}/releases/tags/gudang-video`, { headers: h })).json(); let aset = []; for (let q = 1; q < 6; q++) { const x = await (await fetch(`${kirim.GH}/repos/${repo}/releases/${rl.id}/assets?per_page=100&page=${q}`, { headers: h })).json(); aset = aset.concat(x); if (x.length < 100) break; }
    const dir = path.join(__dirname, '..', 'keluaran', 'pratinjau'); fs.mkdirSync(dir, { recursive: true });
    for (const n of set.pratinjauSatir) { const d = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'contoh', 'pratinjau', String(n).replace(/[^a-z]/g, '') + '.json'), 'utf8')); const as = aset.find((x) => x.name === d.id + '.mp4'); if (!as) throw new Error('video asli tidak ada: ' + d.id); const asli = path.join(dir, 'asli.mp4'), wav = path.join(dir, 'asli.wav'), out = path.join(dir, n + '.mp4'), jpg = path.join(dir, n + '.jpg');
      fs.writeFileSync(asli, Buffer.from(await (await fetch(as.url, { headers: { ...h, accept: 'application/octet-stream' } })).arrayBuffer())); execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', asli, '-vn', wav]); const story = SB.bangun(d.naskah, d.waktu, { id: d.id, profil: 'satir' }); const t0 = Date.now(); await R.renderVideo(M, story, out, wav); R.renderSampul(M, story, jpg); fs.unlinkSync(asli); let r = null; for (let q = 0; q < 3 && !r; q++) try { r = await kirim.kirimTelegram({ video: out, sampul: jpg, teks: `🎨 <b>Pratinjau Satir tampilan baru</b>\n${kirim.esc(d.naskah.judul)}\nNaskah dan suara sama dengan yang sudah tayang.` }); } catch (e) { console.warn('telegram', e.message); }
      console.log(`PRATINJAU ${n}: render ${((Date.now() - t0) / 1000).toFixed(0)} dtk, telegram ${r ? 'terkirim' : 'GAGAL'}`); }
    return;
  }
  if (set.ujiNaskahSatir) { // satu naskah Satir sungguhan (teks saja, tanpa suara/render): hasilnya disimpan di artefak untuk diperiksa
    const fs = require('fs'), path = require('path'); const r = await require('./naskah').buatNaskah({ judul: String(set.ujiNaskahSatir), cuplikan: set.cuplikan || [] }, {}, (m) => console.log('[uji]', m)); const dir = path.join(__dirname, '..', 'keluaran', 'uji-naskah'); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'naskah.json'), JSON.stringify(r, null, 1)); console.log('[uji] SELESAI', JSON.stringify(r.model), r.totalKata, 'kata'); return;
  }
  if (set.kirimUlang) { // kirim lagi video dari gudang ke Telegram (id tanpa .mp4)
    const kirim = require('./kirim'), fs = require('fs'); const id = String(set.kirimUlang).replace(/[^a-z0-9]/gi, ''); const cari = require('./gudang').ambil;
    const v = await cari(id + '.mp4', id + '.mp4'), g = await cari(id + '.jpg', id + '.jpg'), m = JSON.parse(fs.readFileSync(await cari(id + '.json', id + '.json'), 'utf8')); let r = null;
    for (let q = 0; q < 3 && !r; q++) { try { r = await kirim.kirimTelegram({ video: v, sampul: g, teks: `🧪 <b>Uji gaya (kirim ulang)</b>\n${kirim.esc(m.judul)}\n⏱ ${m.durasi} dtk`, tombol: [[{ text: '👎 Jelek (hapus)', callback_data: 'g:jelek:' + id }, { text: '✅ Terima gaya ini', callback_data: 'g:terima:' + id }]] }); } catch (e) { console.warn('telegram:', e.message); } }
    console.log(r ? 'KIRIM ULANG BERHASIL' : 'KIRIM ULANG GAGAL'); if (!r) process.exitCode = 1; return;
  }
  if (set.cekGudang) { console.log('[cek gudang]', JSON.stringify(await require('./gudang').periksa())); return; }
  if (set.pindahGudang) { await require('./gudang').pindah(String(set.pindahGudang)); return; } // 'salin' lalu 'hapus'
  if (set.ujiPenulisSorot) { try { if (!(await require('./uji-penulis-sorot').jalankan(set))) process.exitCode = 1; } catch (e) { console.log('[uji penulis] DIBATALKAN: ' + e.message); process.exitCode = 1; } return; } // penulis otomatis Sorot Misteri, teks saja
  if (set.ujiPenulisSatir) { try { if (!(await require('./uji-penulis-satir').jalankan(set))) process.exitCode = 1; } catch (e) { console.log('[uji penulis] DIBATALKAN: ' + e.message); process.exitCode = 1; } return; } // penulis otomatis Satir cerita, teks saja
  if (Array.isArray(set.ujiTokoh)) return require('./uji-tokoh')(set); // calon suara tokoh keluarga
  if (Array.isArray(set.ujiSuara)) return require('./uji-suara')(set); // bandingkan suara narator saja
  const prof = prof0.ambil(set.profil || 'bayang');
  const n = Math.max(1, Math.min(5, Number(set.jumlah || process.env.JUMLAH) || 3));
  if (prof.penulis === 'keluarga') { let kb = null; if (set.kalibrasiJuri) { try { kb = await require('./uji-juri').jalankan(set); } catch (e) { console.log('[juri] kalibrasi berhenti: ' + e.message); process.exitCode = 1; return; } if (!kb.lulus) { process.exitCode = 1; return; } if (!set.jumlah && !set.topik) return; } return ujiKeluarga(prof, set, n, kb); }
  const bank = prof.renderer === '3d' ? (set.topik ? [].concat(set.topik) : require('./ide-3d').map((x) => ({ judul: x.judul, ideId: x.id }))) : set.topik ? [].concat(set.topik) : (prof.ide || []).slice(); if (require('./akun').pakaiKunciGemini(prof.nama)) console.log('kunci milik', prof.channel);
  if (!set.topik) for (let i = bank.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bank[i], bank[j]] = [bank[j], bank[i]]; }
  const kata = prof.targetKata || 190;
  let ok = 0;
  for (const ide of bank.slice(0, n)) {
    try {
      if (prof.renderer === '3d') { // naskah 3D: topik dari setelan.topik (JSON {judul, ideId|benda}) atau bank
        const N = await require('./naskah-3d').buatNaskah3D(prof, ide, set, (m) => console.log(m)); const isi = `🧪 NASKAH 3D: ${N.naskah.judul}\n(${N.caraFakta}${N.sumber ? ': ' + N.sumber.join(', ') : ''} | ${N.naskah.kalimat.map((k) => k.teks).join(' ').split(/\s+/).length} kata)\n\n${N.naskah.kalimat.map((k) => `${k.teks}   [${k.adegan}/${k.arahan.emosi}${k.arahan.tamu.length ? ' + ' + k.arahan.tamu.map((q) => q.benda).join(',') : ''}${k.arahan.jadi ? ' -> ' + JSON.stringify(k.arahan.jadi) : ''}]`).join('\n')}\n\nCerita ulang penonton: ${N.dengar.ceritaUlang}\nYang bikin mikir: ${JSON.stringify(N.dengar.mikir)}\nCatatan: ${N.catatan.join('; ') || '-'}\nFAKTA: ${N.fakta}`;
        console.log('\n' + isi + '\n'); if (!set.diam) await kirimTele(isi); ok++; continue;
      }
      const t = await (prof.visual === 'senter' ? tulisCeritaStruktur : tulisCerita)(prof, ide, kata, (m) => console.log(m));
      const jml = t.cerita.kalimat.join(' ').split(/\s+/).length;
      const pesan = `📖 ${t.cerita.judul}\n(ide: ${ide} | ${jml} kata | model ${t.model})\n\n${t.cerita.kalimat.join(' ')}\n\n${t.sisaMasalah.length ? '⚠️ catatan: ' + t.sisaMasalah.join('; ') : '✅ lolos pemeriksa'}`;
      console.log('\n' + pesan.replace(t.cerita.kalimat.join(' '), t.cerita.kalimat.map((x, i) => `${i + 1}. ${x}`).join('\n')) + '\n'); if (!set.diam) await kirimTele(pesan); ok++;
    } catch (e) { console.warn('gagal untuk ide:', ide, '-', e.message); if (!set.diam) await kirimTele('❌ Gagal menulis cerita untuk ide: ' + (ide.judul || ide) + '\n' + e.message.slice(0, 200)); }
  }
  if (!ok) process.exit(1);
})();
