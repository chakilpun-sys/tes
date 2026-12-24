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
  igau: 'talking in her sleep, drowsy, slurred mumbling, mouth full, very slow',
  /* anak-anak: kecil, polos, sungguh-sungguh; bukan suara kartun */
  komando: 'a small girl about five, bossy and dead serious, giving orders like a police chief, high light child voice, natural Indonesian',
  selidik: 'a small girl about five, thinking hard like a detective, slow and very serious, high light child voice, natural Indonesian',
  kaget: 'a small girl about five, shocked by her own discovery, breathless and completely sincere, high light child voice, natural Indonesian',
  semangat: 'a small girl about five, excited and hurrying everyone along, high light child voice, natural Indonesian',
  panik: 'a little boy about four, panicking and denying too fast, tiny high voice, natural Indonesian',
  polos: 'a little boy about four, innocently telling a secret he should keep, tiny high voice, natural Indonesian',
  keceplosan: 'a little boy about four, realising he said too much, tiny quiet voice, a pause, natural Indonesian'
};
/** suara tokoh yang berucap */
const TOKOH = { ibu: 'Kore', bapak: 'Algenib', kakak: 'Leda', karin: 'Leda', adik: 'Achernar', nenek: 'Gacrux', kakek: 'Charon' };
/** pilihan pemilik 24 Des 2026: suara anak dinaikkan (nada + warna suara) tanpa mengubah lamanya */
const NAIK = { karin: 1.16, adik: 1.26 };
function naikkan(y, sr, waktu, naskah, dir) {
  const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'); let n = 0;
  naskah.kalimat.forEach((k, i) => { const f = NAIK[k.siapa]; if (!f) return; const z = waktu.kalimat[i], a0 = i ? waktu.kalimat[i - 1].selesai : 0, b0 = i + 1 < waktu.kalimat.length ? waktu.kalimat[i + 1].mulai : y.length / sr, a = Math.max(0, Math.floor(Math.max(z.mulai - 0.12, (a0 + z.mulai) / 2) * sr)), b = Math.min(y.length, Math.floor(Math.min(z.selesai + 0.25, (z.selesai + b0) / 2) * sr)), m = path.join(dir, 'naik-a.raw'), h = path.join(dir, 'naik-b.raw');
    fs.writeFileSync(m, Buffer.from(y.slice(a, b).buffer)); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(sr), '-ac', '1', '-i', m, '-af', `asetrate=${Math.round(sr * f)},aresample=${sr},atempo=${(1 / f).toFixed(6)}`, '-f', 'f32le', '-ar', String(sr), '-ac', '1', h]);
    const q = fs.readFileSync(h), o = new Float32Array(q.buffer.slice(q.byteOffset, q.byteOffset + q.length - (q.length % 4))), L = b - a, fd = Math.min(Math.round(sr * 0.012), L >> 2); let e1 = 0, e2 = 0; for (let j = 0; j < L; j++) { e1 += y[a + j] ** 2; e2 += (o[j] || 0) ** 2; } const g = Math.min(1.6, Math.sqrt(e1 / (e2 || 1))); for (let j = 0; j < L; j++) { const w = Math.min(1, j / fd, (L - 1 - j) / fd); y[a + j] = y[a + j] * (1 - w) + (o[j] || 0) * g * w; } n++; fs.unlinkSync(m); fs.unlinkSync(h); });
  return n;
}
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
/**
 * Pengenal suara sering memasukkan hening ke dalam kata berikutnya, jadi kata pertama sesudah jeda tercatat terlalu awal.
 * Di sini awal dan akhir tiap kata digeser ke bunyi yang sebenarnya, lalu batas kalimat dihitung ulang.
 */
function rapatkan(y, sr, waktu) {
  const h = Math.round(sr * 0.01), n = Math.floor(y.length / h), db = new Float32Array(n); for (let i = 0; i < n; i++) { let e = 0; for (let j = i * h; j < (i + 1) * h; j++) e += y[j] * y[j]; db[i] = 10 * Math.log10(e / h + 1e-9); }
  const u = Array.from(db).sort((a, b) => a - b), ambang = u[Math.floor(n * 0.93)] - 27, bunyi = (i) => db[i] > ambang && (db[i + 1] ?? -99) > ambang - 4, kata = waktu.kata.map((k) => ({ ...k })); let geser = 0;
  kata.forEach((k, q) => { const a = Math.floor(k.mulai * 100), b = Math.min(n - 1, Math.ceil(k.selesai * 100)); let i = a; while (i < b && !bunyi(i)) i++; if (i < b - 3 && i > a + 4) { geser = Math.max(geser, (i - a) / 100); k.mulai = i / 100 - 0.02; } let j = b; while (j > i + 3 && !bunyi(j)) j--; if (j < b - 4) k.selesai = Math.max(k.mulai + 0.08, j / 100 + 0.04); if (q && k.mulai < kata[q - 1].mulai) k.mulai = kata[q - 1].mulai; });
  const kalimat = waktu.kalimat.map((z, i) => { const l = kata.filter((x) => x.kalimat === i); return l.length ? { mulai: Math.max(0, l[0].mulai - 0.03), selesai: l[l.length - 1].selesai + 0.04 } : z; }); return { ...waktu, kata, kalimat, geserMaks: geser };
}
/**
 * Sisipkan jeda cerita di hening yang sebenarnya: sebelum tiap kalimat (celah dari naskah) dan sesudah titik di tengah kalimat.
 * Dikerjakan SESUDAH waktu kata pasti, supaya jeda tidak pernah jatuh di tengah kata. maks = batas durasi suara; bila lewat, semua jeda diperkecil.
 */
function susunJeda(y, sr, waktu, naskah, maks) {
  const kal = waktu.kalimat, kata = waktu.kata, titik = []; const mau = (a, b, c) => { const g = Math.max(0, b - a); if (c > g + 0.02) titik.push({ a, b, e: c - g }); };
  kata.forEach((k, q) => { if (!q) return; const z = kata[q - 1]; if (z.kalimat !== k.kalimat) mau(z.selesai, k.mulai, Number(naskah.kalimat[k.kalimat].celah) || 0.3); else if (/[.?!]$/.test(z.w)) mau(z.selesai, k.mulai, Number(naskah.jedaTitik) || 0.42); });
  const dasar = y.length / sr, tambah = titik.reduce((a, t) => a + t.e, 0), sk = maks && dasar + tambah > maks ? Math.max(0.35, (maks - dasar) / tambah) : 1;
  const h = Math.round(sr * 0.005); titik.forEach((t) => { t.e *= sk; const i0 = Math.max(0, Math.floor((t.a - 0.03) * sr / h)), i1 = Math.ceil((t.b + 0.01) * sr / h); let m = i0, em = Infinity; for (let i = i0; i <= i1; i++) { let e = 0; for (let j = i * h; j < Math.min(y.length, (i + 2) * h); j++) e += y[j] * y[j]; if (e < em) { em = e; m = i + 1; } } t.p = m * h; });
  const n = titik.reduce((a, t) => a + Math.round(t.e * sr), 0), o = new Float32Array(y.length + n), f = Math.round(sr * 0.006); let w = 0, r = 0; const salin = (b) => { o.set(y.subarray(r, b), w); w += b - r; r = b; }; for (const t of titik) { salin(t.p); for (let i = 1; i <= f && w - i >= 0; i++) o[w - i] *= i / f; w += Math.round(t.e * sr); const w0 = w; t.w0 = w0; } salin(y.length); titik.forEach((t) => { for (let i = 0; i < f; i++) o[t.w0 + i] *= i / f; });
  const geser = (s) => titik.reduce((a, t) => a + (s * sr >= t.p - 0.03 * sr && s >= t.b - 0.02 ? t.e : 0), s); const kata2 = kata.map((k) => ({ ...k, mulai: geser(k.mulai), selesai: 0 })); kata.forEach((k, i) => { kata2[i].selesai = kata2[i].mulai + (k.selesai - k.mulai); });
  const kalimat = kal.map((z, i) => { const l = kata2.filter((x) => x.kalimat === i); return l.length ? { mulai: Math.max(0, l[0].mulai - 0.03), selesai: l[l.length - 1].selesai + 0.04 } : z; }); return { y: o, waktu: { ...waktu, kata: kata2, kalimat, durasi: o.length / sr }, jeda: titik.length, skala: sk };
}
module.exports = { rekam, susun, rapatkan, susunJeda, naikkan, NADA, TOKOH, NAIK };
