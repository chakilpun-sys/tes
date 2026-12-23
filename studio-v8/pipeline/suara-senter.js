'use strict';
/**
 * Studio v8 — pipeline/suara-senter.js: arahan narator PER BABAK untuk Senter, satu rekaman (satu panggilan TTS).
 * Dasar: dokumen Gemini TTS, tiap bagian teks boleh membawa speech_metadata.style sendiri; arahan pendek; kata penting HURUF BESAR.
 * Hanya model 3.8 lewat Interactions API. Gagal = pemanggil memakai cara lama (gemini.js suara()).
 */
// Pemilik 23 Des: "belum dapet feelnya, apa kecepetan atau gaada jeda". Terukur: arahan "urgent, heart racing" membuat kalimat paling seram dibaca paling cepat (3,3 kata/dtk).
// Jadi takutnya DITAHAN, bukan dikejar: makin dekat puncak, makin pelan dan makin sepi.
const GAYA = {
  hook: 'low and close, unhurried, telling a friend something strange that really happened',
  setup: 'calm, slow, natural, a little tired',
  eskalasi: 'slow and careful, listening between phrases, unease creeping in',
  ucapan: 'slow, quoting the other person softly, natural',
  klimaks: 'very slow, voice low, holding the breath, fear kept inside, long pauses between phrases',
  twist: 'hushed, very slow, frozen in place, long pauses',
  akhir: 'almost a whisper, extremely slow, a long pause before the last words'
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
function tekankan(kalimat) { let akhir = -2; const b = babak(kalimat); return kalimat.map((k, i) => { if (['klimaks', 'twist', 'akhir'].includes(b[i])) return k.teks; /* huruf besar = suara meninggi; di puncak harus tetap pelan */ if ((i - akhir < 2 && !/(?<![a-z])bukan(?![a-z])/i.test(k.teks)) || !TEKAN.test(k.teks)) return k.teks; akhir = i; return k.teks.replace(TEKAN, (m) => m.toUpperCase()); }); }

function susun(kalimat) {
  const b = babak(kalimat), t = tekankan(kalimat); const a = [];
  t.forEach((teks, i) => { const z = a[a.length - 1], tk = kalimat[i].tokoh || ''; if (z && z.babak === b[i] && z.tokoh === tk && !tk) z.teks += '\n' + teks; else a.push({ babak: b[i], teks, tokoh: tk }); });
  const z = a[a.length - 1]; if (z && !z.tokoh) z.teks = z.teks.replace(/, /g, '... '); // kalimat terakhir: berhenti dulu sebelum ucapan penutup
  return a;
}
/** Celah hening (detik) sebelum tiap kalimat: jeda normal, lebih lama saat babak berganti, sesudah kalimat pendek yang kena, dan paling lama sebelum kalimat terakhir. */
function rencanaCelah(kalimat) {
  const b = babak(kalimat), n = kalimat.length, kt = (i) => kalimat[i].teks.split(/\s+/).length;
  return kalimat.map((k, i) => { if (!i) return 0; let c = { hook: 0.65, setup: 0.6, eskalasi: 0.7, ucapan: 0.7, klimaks: 0.9, twist: 1.05, akhir: 1.8 }[b[i]] || 0.8; if (b[i] !== b[i - 1] && i < n - 1) c += 0.2; if (kt(i - 1) <= 4 && i > 2) c += 0.2; return c; });
}
/** Tempo pengaman (nada tidak berubah): narator yang ngebut diperlambat paling banyak 12%, yang terlalu lamban dipercepat paling banyak 12%. Video yang disetujui pemilik: 2,0-2,2 kata/dtk. */
const LAJU = 2.1, LAMBAT = 1.9;
const tempoTenang = (waktu, tempo) => { const s = waktu.kalimat.reduce((a, k) => a + Math.max(0, k.selesai - k.mulai), 0), v = waktu.kata.length / (s || 1); return v > LAJU * 1.04 ? Math.max(0.86, (tempo || 1) * Math.max(0.88, LAJU / v)) : v < LAMBAT * 0.97 ? (tempo || 1) * Math.min(1.12, LAMBAT / v) : tempo; };
/** Suara untuk ucapan tokoh menurut sebutannya. */
const TOKOH = [
  [/^(adik|anak|cucu|bocah)/i, 'Leda', 'a small child whispering in the dark, innocent and quiet'],
  [/^(ibu|nenek|bibi|bude|tante|mama|emak)/i, 'Gacrux', 'an old mother calling softly from another room, warm, tired'],
  [/^(kakak|mbak|istri|teman|sepupu|dia|suara)/i, 'Sulafat', 'a young woman speaking softly and close'],
  [/./, 'Charon', 'a middle-aged man speaking low and calm']
];
function suaraTokoh(nama, narator) { const x = TOKOH.find(([re]) => re.test(nama)); return { suara: x[1] === narator ? 'Iapetus' : x[1], gaya: x[2] }; }
async function rekam(kalimat, opsi = {}) {
  const model = opsi.model || 'gemini-3.8-flash-tts'; const bagian = susun(kalimat);
  // ucapan tokoh dibaca suara lain dalam permintaan yang sama (dua penutur, dokumen TTS Interactions API); tanpa ucapan tetap satu suara
  const pakaiDua = bagian.some((x) => x.tokoh), nar = opsi.suara || 'Charon', td = pakaiDua ? suaraTokoh(bagian.find((x) => x.tokoh).tokoh, nar) : null;
  const isi = bagian.map((x) => ({ type: 'text', text: x.teks, annotations: [{ type: 'speech_metadata', ...(td ? { speaker: x.tokoh ? 'Tokoh' : 'Narator' } : {}), style: x.tokoh ? td.gaya + (['klimaks', 'twist', 'akhir'].includes(x.babak) ? ', slower and strangely calm, slightly wrong' : '') : GAYA[x.babak] }] }));
  const body = { model, input: [{ type: 'user_input', content: isi }], response_format: { type: 'audio', mime_type: 'audio/l16', sample_rate: 24000 }, generation_config: { speech_config: td ? { speakers: [{ speaker: 'Narator', voice: nar }, { speaker: 'Tokoh', voice: td.suara }] } : [{ voice: nar }] } };
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY }, body: JSON.stringify(body), signal: AbortSignal.timeout(180000) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`tts per babak HTTP ${r.status}: ${String((j.error || {}).message || '').slice(0, 220)}`);
  const au = (j.steps || []).filter((s) => s.type === 'model_output').flatMap((s) => s.content || []).filter((c) => c.type === 'audio' && c.data);
  if (!au.length) throw new Error('tts per babak: tidak ada audio');
  return { pcm: Buffer.concat(au.map((c) => Buffer.from(c.data, 'base64'))), rate: 24000, model, bagian: bagian.length, potong: au.length, tokoh: td ? td.suara : '' };
}
module.exports = { rekam, susun, babak, GAYA, rencanaCelah, tempoTenang, suaraTokoh };
