'use strict';
/**
 * Uji banding naskah cerita (Tahap 3 Senter): 5 premis x 2 kondisi (penulis lama vs berstruktur) = 10 cerita.
 * Buta: tiap premis berisi Cerita A dan Cerita B, isinya diacak; pemilik menilai tanpa tahu mana yang lama/baru.
 * Kunci jawaban hanya ditulis di log Actions (base64) dan di keluaran/banding/kunci.json (artefak), tidak dikirim ke Telegram.
 * Env: GEMINI_API_KEY, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, SETELAN (JSON: {profil:'senter', banding:true, jumlah:5}).
 * Hemat kuota: hanya teks (tanpa suara dan render). Lama ±4 panggilan per cerita, berstruktur ±1-2 panggilan.
 */
const fs = require('fs');
const path = require('path');
const prof0 = require('./profil');
const { tulisCerita, tulisCeritaStruktur, periksaStruktur, periksaCerita } = require('./naskah');

async function kirimTele(teks) {
  const token = process.env.TELEGRAM_BOT_TOKEN, chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) { console.log('(telegram tidak diatur)'); return; }
  // Telegram kadang tidak terjangkau dari runner: coba tiga kali, jangan sampai menggagalkan uji
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: chat, text: teks.slice(0, 4000), disable_web_page_preview: true }), signal: AbortSignal.timeout(30000) });
      if (r.ok) return; console.warn('telegram gagal', r.status, (await r.text()).slice(0, 200));
    } catch (e) { console.warn('telegram tidak terjangkau (' + (i + 1) + '/3):', String(e.message).slice(0, 80)); }
    await new Promise((res) => setTimeout(res, 10000));
  }
}

const acak = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

async function jalankan(set) {
  const prof = prof0.ambil(set.profil || 'senter');
  const n = Math.max(1, Math.min(5, Number(set.jumlah) || 5));
  const kata = prof.targetKata || 215;
  const premis = acak(prof.ide || []).slice(0, n);
  const kunci = []; const log = (m) => console.log('  ' + m);
  await kirimTele(`🧪 Uji banding naskah ${prof.label || prof.nama}: ${n} premis x 2 cerita.\nTiap premis punya Cerita A dan B. Salah satunya cara lama, satunya cara baru, urutannya diacak.\nNilai tiap cerita 0-2 untuk: hook, koherensi, eskalasi, klimaks, twist. Format balasan contoh: 1A 2 1 2 2 1`);
  for (let p = 0; p < premis.length; p++) {
    const ide = premis[p];
    // urutan pemanggilan diacak per premis supaya kondisi kuota/model tidak selalu berpihak ke satu cara
    const urut = acak(['lama', 'struktur']); const hasil = {};
    for (const cara of urut) {
      console.log(`\n[premis ${p + 1}] ${cara}: ${ide}`);
      try {
        const t = cara === 'lama' ? await tulisCerita(prof, ide, kata, log) : await tulisCeritaStruktur(prof, ide, kata, log);
        const kalimat = t.cerita.kalimat; const jml = kalimat.join(' ').split(/\s+/).length;
        hasil[cara] = { judul: t.cerita.judul, kalimat, kata: jml, model: t.model, masalahKode: cara === 'lama' ? periksaCerita(t.cerita.judul, kalimat, kata) : t.sisaMasalah, periksaMandiri: t.periksaMandiri || null };
      } catch (e) { console.warn('gagal:', e.message); hasil[cara] = { gagal: String(e.message).slice(0, 200) }; }
    }
    const label = Math.random() < 0.5 ? { A: 'lama', B: 'struktur' } : { A: 'struktur', B: 'lama' };
    kunci.push({ premis: p + 1, ide, A: label.A, B: label.B, hasil });
    // kunci dicetak per premis (base64) supaya tidak hilang bila job terhenti oleh batas waktu
    console.log(`KUNCI_PREMIS_${p + 1}_B64=` + Buffer.from(JSON.stringify({ p: p + 1, A: label.A, B: label.B, mA: hasil[label.A].model, mB: hasil[label.B].model })).toString('base64'));
    for (const h of ['A', 'B']) {
      const c = hasil[label[h]];
      const isi = c.gagal ? '(cerita ini gagal dibuat: ' + c.gagal + ')' : `${c.judul}\n(${c.kata} kata)\n\n${c.kalimat.join(' ')}`;
      await kirimTele(`📖 Premis ${p + 1}, Cerita ${h}\nIde: ${ide}\n\n${isi}`);
    }
  }
  await kirimTele(`✅ Selesai: ${premis.length * 2} cerita. Balas di chat Claude dengan nilai tiap cerita (mis. 1A 2 1 2 2 1, 1B ...). Kunci lama/baru disimpan terpisah dan baru dibuka setelah nilai masuk.`);
  const dir = path.join(__dirname, '..', 'keluaran', 'banding'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'kunci.json'), JSON.stringify(kunci, null, 2));
  // ringkasan teknis (tanpa membuka label ke Telegram): masalah kode per cara
  for (const k of kunci) console.log(`premis ${k.premis}: lama ${k.hasil.lama && k.hasil.lama.masalahKode ? k.hasil.lama.masalahKode.length : '-'} masalah, struktur ${k.hasil.struktur && k.hasil.struktur.masalahKode ? k.hasil.struktur.masalahKode.length : '-'} masalah`);
  console.log('KUNCI_BANDING_B64=' + Buffer.from(JSON.stringify(kunci.map((k) => ({ p: k.premis, A: k.A, B: k.B, mA: k.hasil[k.A] && k.hasil[k.A].model, mB: k.hasil[k.B] && k.hasil[k.B].model, sa: k.hasil[k.A] && k.hasil[k.A].periksaMandiri, sb: k.hasil[k.B] && k.hasil[k.B].periksaMandiri })))).toString('base64'));
  if (!kunci.some((k) => !k.hasil.lama.gagal || !k.hasil.struktur.gagal)) process.exit(1);
}

module.exports = { jalankan };
if (require.main === module) { let set = {}; try { set = JSON.parse(process.env.SETELAN || '{}'); } catch (e) { /* abaikan */ } jalankan(set); }
