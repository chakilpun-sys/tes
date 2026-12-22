'use strict';
/**
 * Uji NASKAH saja (tanpa suara dan render): tulis N cerita dengan jalur bertahap lalu kirim isinya ke Telegram.
 * Env: GEMINI_API_KEY, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, SETELAN (JSON, {profil:'bayang'}), JUMLAH (bawaan 3).
 */
const prof0 = require('./profil');
const { tulisCerita } = require('./naskah');

async function kirimTele(teks) {
  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) { console.log('(telegram tidak diatur)'); return; }
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: chat, text: teks.slice(0, 4000), disable_web_page_preview: true }) });
  if (!r.ok) console.warn('telegram gagal', r.status, (await r.text()).slice(0, 200));
}

(async () => {
  let set = {}; try { set = JSON.parse(process.env.SETELAN || '{}'); } catch (e) { /* abaikan */ }
  if (set.kirimUlang) { // kirim lagi video dari gudang ke Telegram (id tanpa .mp4)
    const kirim = require('./kirim'), fs = require('fs'); const id = String(set.kirimUlang).replace(/[^a-z0-9]/gi, ''); const h = kirim.ghHeader(); const a = (await (await fetch(`${kirim.GH}/repos/${process.env.GITHUB_REPOSITORY}/releases/tags/gudang-video`, { headers: h })).json()).assets || [];
    const cari = async (n, ke) => { const x = a.find((y) => y.name === n); if (!x) throw new Error('tidak ada ' + n); fs.writeFileSync(ke, Buffer.from(await (await fetch(x.url, { headers: { ...h, accept: 'application/octet-stream' } })).arrayBuffer())); return ke; };
    const v = await cari(id + '.mp4', id + '.mp4'), g = await cari(id + '.jpg', id + '.jpg'), m = JSON.parse(fs.readFileSync(await cari(id + '.json', id + '.json'), 'utf8')); let r = null;
    for (let q = 0; q < 3 && !r; q++) { try { r = await kirim.kirimTelegram({ video: v, sampul: g, teks: `🧪 <b>Uji gaya (kirim ulang)</b>\n${kirim.esc(m.judul)}\n⏱ ${m.durasi} dtk`, tombol: [[{ text: '👎 Jelek (hapus)', callback_data: 'g:jelek:' + id }, { text: '✅ Terima gaya ini', callback_data: 'g:terima:' + id }]] }); } catch (e) { console.warn('telegram:', e.message); } }
    console.log(r ? 'KIRIM ULANG BERHASIL' : 'KIRIM ULANG GAGAL'); if (!r) process.exitCode = 1; return;
  }
  if (Array.isArray(set.ujiSuara)) return require('./uji-suara')(set); // bandingkan suara narator saja
  const prof = prof0.ambil(set.profil || 'bayang');
  const n = Math.max(1, Math.min(5, Number(set.jumlah || process.env.JUMLAH) || 3));
  const bank = (prof.ide || []).slice();
  for (let i = bank.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bank[i], bank[j]] = [bank[j], bank[i]]; }
  const kata = prof.targetKata || 190;
  let ok = 0;
  for (const ide of bank.slice(0, n)) {
    try {
      const t = await tulisCerita(prof, ide, kata, (m) => console.log(m));
      const jml = t.cerita.kalimat.join(' ').split(/\s+/).length;
      const pesan = `📖 ${t.cerita.judul}\n(ide: ${ide} | ${jml} kata | model ${t.model})\n\n${t.cerita.kalimat.join(' ')}\n\n${t.sisaMasalah.length ? '⚠️ catatan: ' + t.sisaMasalah.join('; ') : '✅ lolos pemeriksa'}`;
      console.log('\n' + pesan + '\n'); await kirimTele(pesan); ok++;
    } catch (e) { console.warn('gagal untuk ide:', ide, '-', e.message); await kirimTele('❌ Gagal menulis cerita untuk ide: ' + ide + '\n' + e.message.slice(0, 200)); }
  }
  if (!ok) process.exit(1);
})();
