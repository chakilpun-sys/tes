/**
 * Studio v8 — pipeline/gemini.js
 * Pemanggil Gemini API (gratis) dengan cadangan model otomatis, coba ulang, dan pembacaan JSON yang tahan banting.
 * Kunci: env GEMINI_API_KEY. Model bisa dipaksa lewat env GEMINI_MODEL_TEKS / GEMINI_MODEL_TTS.
 */
'use strict';

const DASAR = 'https://generativelanguage.googleapis.com/v1beta';
const KUNCI = () => { const k = process.env.GEMINI_API_KEY; if (!k) throw new Error('GEMINI_API_KEY belum diisi di GitHub Secrets'); return k; };

// urutan pilihan bila daftar model tidak bisa dibaca
const CADANGAN_TEKS = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-3-flash', 'gemini-2.5-flash', 'gemini-flash-latest'];
const CADANGAN_TTS = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts', 'gemini-2.5-flash-preview-tts'];

const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
let _daftar = null;

async function daftarModel() {
  if (_daftar) return _daftar;
  try {
    const r = await fetch(`${DASAR}/models?pageSize=200&key=${encodeURIComponent(KUNCI())}`);
    const j = await r.json();
    _daftar = (j.models || []).map((m) => ({ nama: m.name.replace(/^models\//, ''), metode: m.supportedGenerationMethods || [] }));
  } catch (e) { _daftar = []; }
  return _daftar;
}

/** Urutkan model: flash dulu (kuota gratis lebih longgar), versi terbaru dulu, hindari pro/preview eksperimen yang mahal. */
function skorModel(n) {
  const v = parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1] || '0');
  let s = v * 10;
  if (/flash/.test(n)) s += 50; if (/lite/.test(n)) s -= 8; if (/pro/.test(n)) s -= 60;
  if (/exp|thinking|image|live|embedding|aqa|vision/.test(n)) s -= 200;
  if (/preview/.test(n)) s -= 3;
  return s;
}

const HABIS = new Set();
async function modelTeks(utamakanPro = false) {
  if (process.env.GEMINI_MODEL_TEKS) return [process.env.GEMINI_MODEL_TEKS];
  const d = await daftarModel();
  const ada = d.filter((m) => m.metode.includes('generateContent') && /^gemini/.test(m.nama) && !/tts|audio|image|live/.test(m.nama)).map((m) => m.nama);
  if (utamakanPro) {
    // naskah cerita: model pro (lebih pintar) dulu, flash sebagai cadangan bila pro penuh/kuota habis
    const nilai = (n) => parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/) || [])[1] || '0');
    const pro = ada.filter((n) => /pro/.test(n) && !/exp|thinking|vision/.test(n)).sort((x, y) => nilai(y) - nilai(x) || (/preview/.test(x) ? 1 : 0) - (/preview/.test(y) ? 1 : 0)).slice(0, 2);
    const flash = ada.filter((n) => !pro.includes(n)).sort((x, y) => skorModel(y) - skorModel(x)).slice(0, 3);
    if (pro.length) return [...pro, ...flash];
  }
  const urut = ada.sort((a, b) => skorModel(b) - skorModel(a)).slice(0, 4);
  return urut.length ? urut : CADANGAN_TEKS;
}
async function modelTts() {
  if (process.env.GEMINI_MODEL_TTS) return [process.env.GEMINI_MODEL_TTS];
  const d = await daftarModel();
  const ada = d.filter((m) => /tts/.test(m.nama)).map((m) => m.nama);
  const urut = ada.sort((a, b) => skorModel(b) - skorModel(a));
  return urut.length ? urut : CADANGAN_TTS;
}

async function panggilDenganKunci(kunci, model, body, label, maksCoba = 2, batasMs = 90000, titik) {
  let galat;
  for (let coba = 0; coba < maksCoba; coba++) {
    const henti = new AbortController(); const jam = setTimeout(() => henti.abort(), batasMs);
    try {
      const r = await fetch(titik === 'interactions' ? `${DASAR}/interactions` : `${DASAR}/models/${encodeURIComponent(model)}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': kunci }, body: JSON.stringify(body), signal: henti.signal });
      const teks = await r.text(); let j; try { j = JSON.parse(teks); } catch (e) { j = {}; }
      if (r.ok) return j;
      const pesan = (j.error && j.error.message) || teks.slice(0, 300);
      galat = new Error(`${label} ${model} HTTP ${r.status}: ${pesan.split('. For more')[0]}`); galat.status = r.status;
      if (r.status === 404 || r.status === 400 || r.status === 403 || r.status === 503 || r.status === 500) break; // tidak ada / ditolak / server ramai: langsung ganti model
      if (r.status === 429) {
        // kuota: tunggu sesuai saran server bila singkat, kalau lama langsung ganti model
        const tunda = Number(((teks.match(/"retryDelay":\s*"(\d+)/) || [])[1]) || 0);
        if (!tunda || tunda > 40 || coba + 1 >= maksCoba) break;
        await tidur(tunda * 1000 + 500);
      } else await tidur(3000 * (coba + 1));
    } catch (e) {
      galat = e.name === 'AbortError' ? Object.assign(new Error(`${label} ${model}: tidak menjawab dalam ${batasMs / 1000} dtk (server ramai)`), { status: 504 }) : e;
      if (e.name === 'AbortError') break;
      await tidur(3000);
    } finally { clearTimeout(jam); }
  }
  throw galat;
}

// Kunci cadangan (secret GEMINI_API_KEY_CADANGAN, akun lain): HANYA dipakai bila kunci utama kena kuota (429) untuk model itu.
const UTAMA_HABIS = new Set(); let CADANGAN_HABIS = false;
// Pencarian Google (tools) punya jatah sendiri dan selalu 429 di paket gratis: jangan sampai menandai kunci utama/cadangan habis.
async function panggil(model, body, label, maksCoba = 2, batasMs = 90000, titik) {
  if (body && body.tools) return panggilDenganKunci(KUNCI(), model, body, label, maksCoba, batasMs, titik);
  const cad = process.env.GEMINI_API_KEY_CADANGAN;
  const adaCad = !!cad && cad !== process.env.GEMINI_API_KEY && !CADANGAN_HABIS;
  if (!(adaCad && UTAMA_HABIS.has(model))) {
    try { return await panggilDenganKunci(KUNCI(), model, body, label, maksCoba, batasMs, titik); }
    catch (e) {
      if (!(adaCad && e.status === 429)) throw e;
      UTAMA_HABIS.add(model);
      console.warn(`[gemini] kunci utama kena kuota (429) di ${model}, mencoba kunci cadangan`);
    }
  }
  try { return await panggilDenganKunci(cad, model, body, label, maksCoba, batasMs, titik); }
  catch (e) { if (e.status === 429) CADANGAN_HABIS = true; throw e; }
}

/** Ubah galat Gemini menjadi pesan yang mudah dipahami. */
function pesanRamah(e) {
  const m = String((e && e.message) || e), lanjut = e && e.tambahan ? ' ' + e.tambahan : ''; // tambahan: keterangan dari pemanggil (episode khusus: berapa rekaman yang sudah tersimpan)
  if (/429|quota|RESOURCE_EXHAUSTED/i.test(m)) return 'Kuota gratis Gemini habis untuk hari ini (direset sekitar jam 15.00 WIB). Coba lagi nanti.' + lanjut;
  if (/503|504|500|high demand|tidak menjawab|overloaded/i.test(m)) return 'Server Gemini sedang ramai dan tidak menjawab. Coba lagi beberapa saat lagi.' + lanjut;
  if (/API_KEY|API key|401|403/i.test(m)) return 'Kunci Gemini ditolak. Periksa secret GEMINI_API_KEY di GitHub.';
  return m;
}

const SIBUK = new Map(), waktuHabis = () => Object.assign(new Error('waktu untuk Gemini habis, server terlalu lambat atau ramai'), { waktuHabis: true });
/** Buat teks/JSON. opsi: { sistem, json:true, skema, suhu, cari:true (Google Search), gambar:[{ data: base64, jenis }] (gambar yang ikut dilihat model) } */
/** Server Google kadang penuh (503) di semua model sekaligus: tunggu lalu coba satu putaran lagi (maks 2 putaran tambahan).
 *  opsi.anggaran = { sisa, perModel, pakai: {} }: jatah PERMINTAAN ke server untuk satu video (dihitung per model, dipakai bersama semua panggilannya). Habis = galat, bukan menunggu. Tanpa anggaran perilakunya seperti biasa.
 *  opsi.hanya = (model, urutan, daftar) => boleh: pekerjaan yang tidak boleh dikerjakan sembarang model (juri yang sudah dikalibrasi). Model lain tidak dicoba, dan server yang ramai hanya ditunggu satu putaran. Tanpa hanya perilakunya seperti biasa.
 *  opsi.dulu = model yang terakhir menjawab untuk pekerjaan ini: dicoba lebih dulu bila semua model sedang ditandai ramai, supaya tidak menunggu model yang tadi diam. Hanya bersama tenggat.
 *  opsi.tenggat (Date.now() + ms): batas waktu keseluruhan. Model yang baru saja penuh atau tidak menjawab dilewati 10 menit, dan tidak ada tunggu yang melewati tenggat. Tanpa tenggat perilakunya seperti biasa. */
async function buatTeks(prompt, opsi = {}) {
  for (let putaran = 0; ; putaran++) {
    try { return await buatTeks1(prompt, opsi); }
    catch (e) {
      const ramai = /HTTP (503|500|504|429)|high demand|overloaded|UNAVAILABLE|tidak menjawab|server ramai/i.test(e.message || '');
      if (!ramai || opsi.cari || putaran >= (opsi.hanya ? 1 : 2)) throw e;
      const tunggu = 40 + putaran * 40; if (opsi.tenggat && Date.now() + (tunggu + 30) * 1000 > opsi.tenggat) throw e; console.warn(`[gemini] semua model sibuk, tunggu ${tunggu} dtk lalu coba lagi (putaran ${putaran + 2})`);
      await new Promise((r) => setTimeout(r, tunggu * 1000));
    }
  }
}
async function buatTeks1(prompt, opsi = {}) {
  let models = await modelTeks(!!opsi.pro); let galat;
  if (opsi.hanya) { models = models.filter((m, i, urut) => opsi.hanya(m, i, urut)); if (!models.length) throw Object.assign(new Error('model yang boleh mengerjakan ini tidak ada di daftar server'), { tanpaModel: true }); }
  // pencarian Google (grounding) kuotanya kecil: coba satu model saja, sekali; kalau gagal pemanggil memakai cadangan
  if (opsi.cari) models = models.slice(0, 1);
  // model yang kuotanya sudah habis (429) dilewati selama proses ini berjalan, supaya tidak menunggu sia-sia
  const sisa = models.filter((m) => !HABIS.has(m)); if (sisa.length) models = sisa;
  if (opsi.tenggat) { const luang = models.filter((m) => !(SIBUK.get(m) > Date.now())); if (luang.length) models = luang; else if (opsi.dulu && models.includes(opsi.dulu)) models = [opsi.dulu, ...models.filter((m) => m !== opsi.dulu)]; }
  const J = opsi.anggaran, sisaModel = (m) => !J || (J.pakai[m] || 0) < J.perModel; if (J) models = models.filter(sisaModel);
  for (const m of models) {
    if (J) { if (J.sisa <= 0) break; J.sisa--; J.pakai[m] = (J.pakai[m] || 0) + 1; }
    const batas = Math.min(opsi.batasMs || 150000, opsi.tenggat ? Math.floor((opsi.tenggat - Date.now()) / 1000) * 1000 : Infinity); if (batas < 8000) throw galat && galat.status !== 429 ? galat : waktuHabis();
    const body = { contents: [{ role: 'user', parts: [{ text: prompt }, ...(opsi.gambar || []).map((g) => ({ inlineData: { mimeType: g.jenis || 'image/jpeg', data: g.data } }))] }], generationConfig: { temperature: opsi.suhu ?? 0.9, maxOutputTokens: opsi.maks || 8192 } };
    if (opsi.sistem) body.systemInstruction = { parts: [{ text: opsi.sistem }] };
    if (opsi.json) { body.generationConfig.responseMimeType = 'application/json'; if (opsi.skema) body.generationConfig.responseSchema = opsi.skema; }
    if (opsi.cari) body.tools = [{ google_search: {} }];
    try {
      const j = await panggil(m, body, 'teks', opsi.cari || J || (opsi.tenggat && m !== models[models.length - 1]) ? 1 : 2, batas);
      const c = j.candidates && j.candidates[0];
      const teks = ((c && c.content && c.content.parts) || []).map((p) => p.text || '').join('').trim();
      if (!teks) throw new Error(`teks ${m}: jawaban kosong (${(c && c.finishReason) || 'tanpa alasan'})`);
      return { teks, model: m, json: opsi.json ? bacaJson(teks) : undefined };
    } catch (e) { galat = e; console.warn('[gemini]', e.message); if (/HTTP 429|exceeded your current quota/i.test(e.message || '') && /pro/.test(m)) HABIS.add(m); if (opsi.tenggat && /HTTP (429|500|503|504)|tidak menjawab/.test(e.message || '')) SIBUK.set(m, Date.now() + 600000); }
  }
  if (J && (J.sisa <= 0 || !models.some(sisaModel))) throw Object.assign(new Error('jatah permintaan untuk satu cerita habis' + (galat ? ` (terakhir: ${String(galat.message).slice(0, 80).replace(/HTTP (\d+)/, 'kode $1')})` : '')), { jatahHabis: true });
  throw galat || new Error('Semua model teks gagal');
}

/** Baca JSON dari jawaban model (buang pagar ```json, potong ke kurung terluar). */
function bacaJson(s) {
  s = String(s).replace(/^```(?:json)?/i, '').replace(/```\s*$/, '').trim();
  try { return JSON.parse(s); } catch (e) { /* lanjut */ }
  const a = Math.min(...['{', '['].map((c) => { const i = s.indexOf(c); return i < 0 ? Infinity : i; }));
  const b = Math.max(s.lastIndexOf('}'), s.lastIndexOf(']'));
  if (a < Infinity && b > a) { const t = s.slice(a, b + 1); try { return JSON.parse(t); } catch (e) { try { return JSON.parse(perbaikiJson(t)); } catch (e2) { const sel = selamatkanJson(perbaikiJson(s.slice(a))); if (sel) return sel; throw e2; } } }
  throw new Error('JSON dari model tidak terbaca');
}

/** Jawaban terpotong (token habis): potong ke objek lengkap terakhir lalu tutup kurung yang masih terbuka. */
function selamatkanJson(t) {
  for (let akhir = t.lastIndexOf('}'); akhir > 0; akhir = t.lastIndexOf('}', akhir - 1)) {
    const potong = t.slice(0, akhir + 1); const tumpuk = []; let dalam = false;
    for (let i = 0; i < potong.length; i++) { const c = potong[i]; if (dalam) { if (c === '\\') i++; else if (c === '"') dalam = false; continue; } if (c === '"') dalam = true; else if (c === '{' || c === '[') tumpuk.push(c === '{' ? '}' : ']'); else if (c === '}' || c === ']') tumpuk.pop(); }
    if (dalam) continue;
    try { return JSON.parse(potong + tumpuk.reverse().join('')); } catch (e) { /* coba lebih pendek */ }
  }
  return null;
}

/** Perbaiki kesalahan JSON khas model: tanda kutip di dalam teks yang tidak di-escape, koma berlebih, baris baru mentah. */
function perbaikiJson(t) {
  let o = '', dalam = false;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (dalam) {
      if (c === '\\') { o += c + (t[i + 1] || ''); i++; continue; }
      if (c === '\n') { o += '\\n'; continue; }
      if (c === '"') {
        const sisa = t.slice(i + 1).match(/^\s*(.)/); const ber = sisa ? sisa[1] : '';
        if (ber === ',' || ber === ':' || ber === '}' || ber === ']' || ber === '') { dalam = false; o += c; } else o += '\\"';
        continue;
      }
      o += c;
    } else { if (c === '"') dalam = true; o += c; }
  }
  return o.replace(/,\s*([}\]])/g, '$1');
}

/** TTS: kembalikan { pcm: Buffer s16le mono, rate } */
async function suara(teks, opsi = {}) {
  const models = await modelTts(); let galat;
  const prompt = (opsi.gaya ? opsi.gaya.trim() + '\n\n' : '') + teks;
  for (const m of models) {
    // tag suara <whispers> dst. hanya dipahami model 3.8; model lain bisa membacanya, jadi dibuang
    const promptM = /3\.8/.test(m) ? prompt : prompt.replace(/<[a-z -]+>\s*/g, '');
    // dua penutur (sketsa): teks berbaris "Nama: kalimat", tiap nama punya suara sendiri
    const speechConfig = opsi.penutur && opsi.penutur.length === 2
      ? { multiSpeakerVoiceConfig: { speakerVoiceConfigs: opsi.penutur.map((p) => ({ speaker: p.nama, voiceConfig: { prebuiltVoiceConfig: { voiceName: p.suara } } })) } }
      : { voiceConfig: { prebuiltVoiceConfig: { voiceName: opsi.suara || 'Puck' } } };
    const body = { contents: [{ role: 'user', parts: [{ text: promptM }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig } };
    // model TTS baru meminta penutur per bagian teks (speech_metadata.speaker): satu bagian per baris
    const bodyPerBaris = opsi.penutur ? { ...body, contents: [{ role: 'user', parts: promptM.split('\n').filter(Boolean).map((b) => { const m2 = b.match(/^([^:]{1,20}):\s*(.*)$/); return m2 ? { text: m2[2], speechMetadata: { speaker: m2[1] } } : { text: b }; }) }] } : null;
    // jalur baru (Interactions API, dokumen Google 3.8): arahan gaya terpisah dari teks (speech_metadata.style) + tag bersudut di teks
    if (opsi.gayaMeta && /3\.8/.test(m) && !opsi.penutur) {
      try {
        const bi = { model: m, input: [{ type: 'user_input', content: [{ type: 'text', text: promptM, annotations: [{ type: 'speech_metadata', style: opsi.gayaMeta }] }] }], response_format: { type: 'audio', mime_type: 'audio/l16', sample_rate: 24000 }, generation_config: { speech_config: [{ voice: opsi.suara || 'Puck' }] } };
        const ji = await panggil(m, bi, 'tts-interactions', 2, 150000, 'interactions');
        const au = ((ji.steps || []).filter((s) => s.type === 'model_output').flatMap((s) => s.content || []).filter((c) => c.type === 'audio' && c.data)).pop();
        if (!au) throw new Error('tidak ada audio di jawaban interactions');
        console.log('[suara] jalur interactions (arahan gaya + tag) dipakai');
        return { pcm: Buffer.from(au.data, 'base64'), rate: 24000, model: m };
      } catch (e) { console.warn('[gemini] jalur interactions gagal, pakai jalur lama: ' + String(e.message || e).slice(0, 200)); }
    }
    try {
      let j;
      try { j = await panggil(m, body, 'tts', 2, 150000); }
      catch (e) { if (!(bodyPerBaris && /speech_metadata|speaker/i.test(e.message || ''))) throw e; console.warn('[gemini] tts ' + m + ': coba format penutur per baris'); j = await panggil(m, bodyPerBaris, 'tts', 1, 150000); }
      const parts = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
      const p = parts.find((x) => x.inlineData && x.inlineData.data);
      if (!p) throw new Error(`tts ${m}: tidak ada audio`);
      const rate = Number(((p.inlineData.mimeType || '').match(/rate=(\d+)/) || [])[1] || 24000);
      return { pcm: Buffer.from(p.inlineData.data, 'base64'), rate, model: m };
    } catch (e) { galat = e; console.warn('[gemini]', e.message); }
  }
  throw galat || new Error('Semua model TTS gagal');
}

module.exports = { pesanRamah, buatTeks, suara, bacaJson, perbaikiJson, daftarModel, modelTeks, modelTts };
