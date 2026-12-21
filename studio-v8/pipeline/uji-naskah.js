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
  if (set.banding) return require('./uji-banding-naskah').jalankan(set); // Tahap 3: uji buta lama vs berstruktur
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
