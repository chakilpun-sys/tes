'use strict';
/**
 * Studio v8 — pipeline/suara-senter.js: arahan narator PER BABAK untuk Senter, satu rekaman (satu panggilan TTS).
 * Dasar: dokumen Gemini TTS, tiap bagian teks boleh membawa speech_metadata.style sendiri; arahan pendek; kata penting HURUF BESAR.
 * Hanya model 3.8 lewat Interactions API. Gagal = pemanggil memakai cara lama (gemini.js suara()).
 */
const GAYA = {
  hook: 'leaning in, intrigued, sharing a strange secret with a friend',
  setup: 'casual and conversational, warm, relaxed',
  eskalasi: 'curious, then uneasy, suspicion growing',
  ucapan: 'acting out the dialogue, natural and emotional, voice changing with the character',
  klimaks: 'tense and urgent, breath held, heart racing',
  twist: 'hushed, slow, dawning dread',
  akhir: 'very quiet, very slow, chilling'
};
const UCAP = /(?<![a-z])(bilang|berkata|jawab|menjawab|berbisik|bertanya|berpesan|berteriak|memanggil)(?![a-z])/i;
/** Babak tiap kalimat: dari fase penulis; naskah tanpa fase memakai letaknya. */
function babak(kalimat) {
  const n = kalimat.length;
  return kalimat.map((k, i) => {
    if (i === n - 1) return 'akhir';
    const f = k.fase ? (k.fase === 'aftershock' ? 'akhir' : k.fase) : i < 2 ? 'hook' : i / n < 0.22 ? 'setup' : i / n < 0.5 ? 'eskalasi' : i / n < 0.78 ? 'klimaks' : 'twist';
    return f !== 'hook' && f !== 'twist' && UCAP.test(k.teks.split(',')[0]) && k.teks.includes(',') ? 'ucapan' : f;
  });
}
/** Kata yang ditekan: kata pembalik makna, paling banyak satu per kalimat dan tidak di kalimat berurutan. */
const TEKAN = /(?<![A-Za-z])(bukan|jangan|sendiri|padahal|sudah pergi|aneh|siapa|dikunci|hilang|kosong)(?![A-Za-z])/i;
function tekankan(kalimat) { let akhir = -2; return kalimat.map((k, i) => { if ((i - akhir < 2 && !/(?<![a-z])bukan(?![a-z])/i.test(k.teks)) || !TEKAN.test(k.teks)) return k.teks; akhir = i; return k.teks.replace(TEKAN, (m) => m.toUpperCase()); }); }

function susun(kalimat) {
  const b = babak(kalimat), t = tekankan(kalimat); const a = [];
  t.forEach((teks, i) => { const z = a[a.length - 1]; if (z && z.babak === b[i]) z.teks += '\n' + teks; else a.push({ babak: b[i], teks }); });
  return a;
}
async function rekam(kalimat, opsi = {}) {
  const model = opsi.model || 'gemini-3.8-flash-tts'; const bagian = susun(kalimat);
  const body = { model, input: [{ type: 'user_input', content: bagian.map((x) => ({ type: 'text', text: x.teks, annotations: [{ type: 'speech_metadata', style: GAYA[x.babak] }] })) }], response_format: { type: 'audio', mime_type: 'audio/l16', sample_rate: 24000 }, generation_config: { speech_config: [{ voice: opsi.suara || 'Charon' }] } };
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY }, body: JSON.stringify(body), signal: AbortSignal.timeout(180000) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`tts per babak HTTP ${r.status}: ${String((j.error || {}).message || '').slice(0, 220)}`);
  const au = (j.steps || []).filter((s) => s.type === 'model_output').flatMap((s) => s.content || []).filter((c) => c.type === 'audio' && c.data);
  if (!au.length) throw new Error('tts per babak: tidak ada audio');
  return { pcm: Buffer.concat(au.map((c) => Buffer.from(c.data, 'base64'))), rate: 24000, model, bagian: bagian.length, potong: au.length };
}
module.exports = { rekam, susun, babak, GAYA };
