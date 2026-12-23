'use strict';
/**
 * Studio v8 — pipeline/suara-rumah.js: suara cerita keluarga Pojok Bersuara. SATU permintaan TTS berisi paling banyak dua penutur:
 * pencerita (benda) dan satu tokoh yang berucap. Arahan pendek per kalimat dari "nada" di naskah.
 */
const NADA = {
  cerita: 'dry and deadpan, like a gossiping old housemate, natural conversational Indonesian, lively pitch',
  usil: 'amused, holding back a laugh, natural and quick',
  heran: 'puzzled, eyebrows raised, a small pause before the last word',
  datar: 'completely flat and unimpressed, slow, comic pause',
  bisik: 'lowering the voice, sharing a secret, close and slow',
  tegang: 'mock-suspense, slow and quiet, like a detective story',
  pasrah: 'resigned sigh, a little sad and funny',
  marah: 'an angry Indonesian mother shouting across the kitchen, sharp and loud, comic',
  igau: 'talking in her sleep, drowsy, slurred mumbling, mouth full, very slow'
};
/** suara tokoh yang berucap */
const TOKOH = { ibu: 'Kore', bapak: 'Algenib', kakak: 'Leda', adik: 'Puck', nenek: 'Gacrux', kakek: 'Charon' };
function susun(kalimat) { const a = []; kalimat.forEach((k) => { const s = k.siapa || '', n = NADA[k.nada] ? k.nada : s ? 'marah' : 'cerita', z = a[a.length - 1]; if (z && z.siapa === s && z.nada === n && !s) z.teks += '\n' + k.teks; else a.push({ siapa: s, nada: n, teks: k.teks }); }); return a; }
async function rekam(kalimat, o = {}) {
  const model = o.model || 'gemini-3.8-flash-tts', bagian = susun(kalimat), tokoh = [...new Set(bagian.map((b) => b.siapa).filter(Boolean))]; if (tokoh.length > 1) throw new Error('Paling banyak satu tokoh yang berucap (batas dua penutur): ' + tokoh.join(', '));
  const nar = o.suara || 'Sadachbia', dua = tokoh.length === 1, st = dua ? TOKOH[tokoh[0]] || 'Kore' : ''; const isi = bagian.map((b) => ({ type: 'text', text: b.teks, annotations: [{ type: 'speech_metadata', ...(dua ? { speaker: b.siapa ? 'Tokoh' : 'Pencerita' } : {}), style: NADA[b.nada] }] }));
  const body = { model, input: [{ type: 'user_input', content: isi }], response_format: { type: 'audio', mime_type: 'audio/l16', sample_rate: 24000 }, generation_config: { speech_config: dua ? { speakers: [{ speaker: 'Pencerita', voice: nar }, { speaker: 'Tokoh', voice: st }] } : [{ voice: nar }] } };
  let galat; for (const kunci of [process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEY_CADANGAN].filter((k, i, d) => k && d.indexOf(k) === i)) {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': kunci }, body: JSON.stringify(body), signal: AbortSignal.timeout(240000) }); const j = await r.json().catch(() => ({}));
    if (!r.ok) { galat = new Error(`tts rumah HTTP ${r.status}: ${String((j.error || {}).message || '').slice(0, 220)}`); if (r.status === 429) continue; throw galat; }
    const au = (j.steps || []).filter((s) => s.type === 'model_output').flatMap((s) => s.content || []).filter((c) => c.type === 'audio' && c.data); if (!au.length) throw new Error('tts rumah: tidak ada audio'); return { pcm: Buffer.concat(au.map((c) => Buffer.from(c.data, 'base64'))), rate: 24000, model, bagian: bagian.length, tokoh: st };
  } throw galat || new Error('tts rumah: kunci Gemini tidak ada');
}
module.exports = { rekam, susun, NADA, TOKOH };
