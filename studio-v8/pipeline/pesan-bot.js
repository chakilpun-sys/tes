'use strict';
/**
 * Studio v8 — pipeline/pesan-bot.js: pesan "video jadi" untuk bot pemilik. Fungsi murni: keadaan video -> teks + tombol.
 * status dari Worker: 'antre' (sudah diterima otomatis) -> Tahan; selain itu, atau Worker tidak menjawab -> Jelek / Revisi / Terima.
 */
const { esc } = require('./kirim');
function siap({ id, kanal, label, judul, topik, durasi, sensitif, bisaRevisi, status, alasan, stok }) {
  const antre = status === 'antre', b = [`${antre ? '🤖' : '🎬'} <b>${esc(kanal)}${label ? ': ' + esc(label) : ''}</b>`, esc(judul)];
  if (topik && !String(judul).startsWith(topik)) b.push('💡 ' + esc(topik));
  b.push(`⏱ ${durasi} dtk`); if (sensitif) b.push('⚠️ Topik sensitif: periksa dulu sebelum diterima');
  if (antre) b.push('', `Diterima otomatis, masuk Siap tayang${stok ? ` (stok ${stok})` : ''}. Tekan Tahan kalau tidak setuju.`);
  else b.push('', alasan ? 'Tidak diterima otomatis: ' + esc(String(alasan).slice(0, 220)) : 'Menunggu keputusanmu.', `✅ masuk Siap tayang • 👎 hapus • ${bisaRevisi ? '🔁 buat ulang dengan naskah baru' : '💬 perbaikan: tulis di chat Claude'}`);
  const jelek = { text: '👎 Jelek (hapus)', callback_data: 'g:jelek:' + id }, revisi = { text: '🔁 Revisi', callback_data: 'g:revisi:' + id };
  return { teks: b.join('\n'), tombol: antre ? [[{ text: '✋ Tahan', callback_data: 'o:tahan:' + id }]] : [bisaRevisi ? [jelek, revisi] : [jelek], [{ text: '✅ Terima', callback_data: 'g:terima:' + id }]] };
}
module.exports = { siap };
