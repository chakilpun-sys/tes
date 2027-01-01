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
  /* Bapak: percaya diri, lalu berkelit, lalu mengaku berjasa. Lucu, bukan galak */
  gengsi: 'an Indonesian father, offended but overconfident, chest puffed, waving off the problem, warm deep voice, natural casual Indonesian',
  ngeles: 'an Indonesian father, caught out but pretending it was planned, flat, quick and very serious, comic, natural casual Indonesian',
  jumawa: 'an Indonesian father, smug and satisfied, taking all the credit, slow and self-assured, comic, natural casual Indonesian',
  cemas: 'an Indonesian father, nervous and very careful, testing whether his wife is angry, soft deep voice, short pauses, natural casual Indonesian',
  ngaku: 'an Indonesian father, blurting out a confession he cannot hold any longer, fast, guilty, deep voice, comic, natural casual Indonesian',
  lega: 'an Indonesian father, hardly daring to believe he is safe, hesitant, then relieved, warm deep voice, natural casual Indonesian',
  /* Kakek: tidak sadar sedang bertanding; puas menepok, lalu bingung ditanya */
  puas: 'an old Indonesian grandfather, quietly triumphant over a tiny chore, short and satisfied, warm raspy voice, natural casual Indonesian',
  lugu: 'an old Indonesian grandfather, honestly puzzled by the question, complaining mildly, slow, warm raspy voice, comic, natural casual Indonesian',
  /* Nenek: menelepon sambil berseru, mencari cucunya, lalu mengenali suaranya. Hangat, bukan bahan ejekan */
  sahut: 'an old Indonesian grandmother on a bad phone line, cheerfully calling out louder to be heard, warm soft aged voice, comic, natural casual Indonesian',
  cari: 'an old Indonesian grandmother, smiling but puzzled, looking around for someone, warm soft aged voice, short pauses, natural casual Indonesian',
  haru: 'an old Indonesian grandmother, suddenly recognising a beloved voice, surprised then overjoyed, warm soft aged voice, natural casual Indonesian',
  igau: 'talking in her sleep, drowsy, slurred mumbling, mouth full, very slow',
  /* anak-anak: kecil, polos, sungguh-sungguh; bukan suara kartun */
  komando: 'a small girl about five, bossy and dead serious, giving orders like a police chief, high light child voice, natural Indonesian',
  selidik: 'a small girl about five, thinking hard like a detective, slow and very serious, high light child voice, natural Indonesian',
  kaget: 'a small girl about five, shocked by her own discovery, breathless and completely sincere, high light child voice, natural Indonesian',
  semangat: 'a small girl about five, excited and hurrying everyone along, high light child voice, natural Indonesian',
  panik: 'a little boy about four, panicking and denying too fast, tiny high voice, natural Indonesian',
  pahlawan: 'a little boy about four playing superhero, puffed up, loud, brave and completely serious, tiny high voice, natural Indonesian',
  polos: 'a little boy about four, innocently telling a secret he should keep, tiny high voice, natural Indonesian',
  keceplosan: 'a little boy about four, realising he said too much, tiny quiet voice, a pause, natural Indonesian'
};
Object.assign(NADA, require('./nada-keluarga').NADA); // nada tambahan untuk penulis otomatis; nada lama tidak tertimpa
/** suara tokoh yang berucap */
const TOKOH = { ibu: 'Kore', bapak: 'Algenib', kakak: 'Leda', karin: 'Leda', adik: 'Achernar', nenek: 'Gacrux', kakek: 'Charon' };
/** pemeriksa sebelum render: tidak boleh ada hening buatan yang memotong bunyi. Mengembalikan daftar detik yang terpotong */
function periksaPotong(y, sr) { const { db, ambang, h } = heningNyata(y, sr), n = db.length, salah = []; let a = -1; for (let i = 0; i <= n; i++) { if (i < n && db[i] < -85) { if (a < 0) a = i; } else if (a >= 0) { if ((i - a) * h / sr > 0.05 && a > 6 && i < n - 6) { let m1 = -99, m2 = -99; for (let j = 1; j <= 5; j++) { m1 = Math.max(m1, db[a - 1 - j]); m2 = Math.max(m2, db[i + j]); } if (m1 > ambang + 10 && m2 > ambang + 10) salah.push(Math.round(a * h / sr * 100) / 100); } a = -1; } } return salah; }
/** pilihan pemilik 24 Des 2026: suara anak dinaikkan (nada + warna suara) tanpa mengubah lamanya */
/** Bapak (1 Jan 2027): saat bicara biasa nadanya sama dengan pencerita (±117 Hz), jadi diturunkan; saat teriak sudah beda, cukup sedikit supaya tetap lucu */
const NAIK = { karin: 1.16, adik: 1.26, bapak: (hz) => (hz && hz > 165 ? 0.96 : 0.89) };
/** tinggi nada tengah (Hz) satu potongan suara; 0 = tidak terukur */
function nadaTengah(y, a, b, sr) { const d = Math.max(1, Math.round(sr / 8000)), f = sr / d, n = Math.round(f * 0.045), r = []; let puncak = 0; const e = [], awal = []; for (let i = a; i + n * d < b; i += Math.round(sr * 0.02)) { let t = 0; for (let j = 0; j < n; j++) t += y[i + j * d] ** 2; e.push(t); awal.push(i); puncak = Math.max(puncak, t); } awal.forEach((i, q) => { if (e[q] < puncak * 0.06) return; let m = 0, k = 0; for (let g = Math.floor(f / 400); g <= Math.ceil(f / 70); g++) { let t = 0, u = 0, w = 0; for (let j = 0; j + g < n; j++) { const p = y[i + j * d], o = y[i + (j + g) * d]; t += p * o; u += p * p; w += o * o; } const c = t / Math.sqrt(u * w + 1e-12); if (c > m + 0.03) { m = c; k = g; } } if (m > 0.6) r.push(f / k); }); r.sort((p, q) => p - q); return r.length > 3 ? r[r.length >> 1] : 0; }
function naikkan(y, sr, waktu, naskah, dir, naik = NAIK) {
  const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'); let n = 0;
  naskah.kalimat.forEach((k, i) => { const z = waktu.kalimat[i], f = typeof naik[k.siapa] === 'function' ? naik[k.siapa](nadaTengah(y, Math.floor(z.mulai * sr), Math.floor(z.selesai * sr), sr)) : naik[k.siapa]; if (!f) return; const a0 = i ? waktu.kalimat[i - 1].selesai : 0, b0 = i + 1 < waktu.kalimat.length ? waktu.kalimat[i + 1].mulai : y.length / sr, a = Math.max(0, Math.floor(Math.max(z.mulai - 0.12, (a0 + z.mulai) / 2) * sr)), b = Math.min(y.length, Math.floor(Math.min(z.selesai + 0.25, (z.selesai + b0) / 2) * sr)), m = path.join(dir, 'naik-a.raw'), h = path.join(dir, 'naik-b.raw');
    fs.writeFileSync(m, Buffer.from(y.slice(a, b).buffer)); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(sr), '-ac', '1', '-i', m, '-af', `asetrate=${Math.round(sr * f)},aresample=${sr},atempo=${(1 / f).toFixed(6)}`, '-f', 'f32le', '-ar', String(sr), '-ac', '1', h]);
    const q = fs.readFileSync(h), o = new Float32Array(q.buffer.slice(q.byteOffset, q.byteOffset + q.length - (q.length % 4))), L = b - a, fd = Math.min(Math.round(sr * 0.012), L >> 2); let e1 = 0, e2 = 0; for (let j = 0; j < L; j++) { e1 += y[a + j] ** 2; e2 += (o[j] || 0) ** 2; } const g = Math.min(1.6, Math.sqrt(e1 / (e2 || 1))); for (let j = 0; j < L; j++) { const w = Math.min(1, j / fd, (L - 1 - j) / fd); y[a + j] = y[a + j] * (1 - w) + (o[j] || 0) * g * w; } n++; fs.unlinkSync(m); fs.unlinkSync(h); });
  return n;
}
function susun(kalimat) { const a = []; kalimat.forEach((k) => { const s = k.siapa || '', n = NADA[k.nada] ? k.nada : s ? 'marah' : 'cerita', z = a[a.length - 1]; if (z && z.siapa === s && z.nada === n && !s) z.teks += '\n' + k.teks; else a.push({ siapa: s, nada: n, teks: k.teks }); }); return a; }
async function rekam(kalimat, o = {}) {
  const model = o.model || 'gemini-3.8-flash-tts', bagian = susun(kalimat), tokoh = [...new Set(bagian.map((b) => b.siapa).filter(Boolean))]; if (tokoh.length > 1) throw new Error('Paling banyak satu tokoh yang berucap (batas dua penutur): ' + tokoh.join(', '));
  const nar = o.suara || 'Sadachbia', dua = tokoh.length === 1, st = dua ? TOKOH[tokoh[0]] || 'Kore' : ''; const isi = bagian.map((b) => ({ type: 'text', text: b.teks, annotations: [{ type: 'speech_metadata', ...(dua ? { speaker: b.siapa ? 'Tokoh' : 'Pencerita' } : {}), style: NADA[b.nada] }] }));
  const body = { model, input: [{ type: 'user_input', content: isi }], response_format: { type: 'audio', mime_type: 'audio/l16', sample_rate: 24000 }, generation_config: { speech_config: dua ? { speakers: [{ speaker: 'Pencerita', voice: nar }, { speaker: 'Tokoh', voice: st }] } : [{ voice: nar }] } };
  return { pcm: await kirim(body), rate: 24000, model, bagian: bagian.length, tokoh: st };
}
/** satu permintaan suara ke server; mengembalikan PCM 24 kHz. Kuota habis (429) = coba kunci cadangan bila ada, galat lain langsung dilempar */
async function kirim(body) {
  let galat; for (const kunci of [process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEY_CADANGAN].filter((k, i, d) => k && d.indexOf(k) === i)) {
    const r = await fetch('https://generativelanguage.googleapis.com/v1beta/interactions', { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': kunci }, body: JSON.stringify(body), signal: AbortSignal.timeout(240000) }); const j = await r.json().catch(() => ({}));
    if (!r.ok) { galat = new Error(`tts rumah HTTP ${r.status}: ${String((j.error || {}).message || '').slice(0, 220)}`); if (r.status === 429) continue; throw galat; }
    const au = (j.steps || []).filter((s) => s.type === 'model_output').flatMap((s) => s.content || []).filter((c) => c.type === 'audio' && c.data); if (!au.length) throw new Error('tts rumah: tidak ada audio'); return Buffer.concat(au.map((c) => Buffer.from(c.data, 'base64')));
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
/** tenaga suara per 5 ms (dB) dan daftar hening nyata: [mulai, selesai] detik, minimal lama detik */
function heningNyata(y, sr, lama = 0.045) { const h = Math.round(sr * 0.005), n = Math.floor(y.length / h), db = new Float32Array(n); for (let i = 0; i < n; i++) { let e = 0; for (let j = i * h; j < (i + 1) * h; j++) e += y[j] * y[j]; db[i] = 10 * Math.log10(e / h + 1e-10); } const u = Array.from(db).sort((a, b) => a - b), ambang = u[Math.floor(n * 0.93)] - 28, r = []; let a = -1; for (let i = 0; i <= n; i++) { if (i < n && db[i] < ambang) { if (a < 0) a = i; } else if (a >= 0) { if ((i - a) * h / sr >= lama) r.push([a * h / sr, i * h / sr]); a = -1; } } return { r, db, ambang, h }; }
/**
 * Kunci batas kalimat (dan titik di tengah kalimat) ke hening yang benar-benar ada di rekaman.
 * 24 Des 2026: waktu kata dari pengenal suara bergeser sampai 0,3 dtk menjelang akhir, sehingga jeda jatuh di tengah kata ("dica..ri", "nye..ker").
 * Tiap batas dipasangkan dengan satu hening, berurutan, dengan biaya jarak dikurangi panjang hening; lalu kata di antaranya digeser mengikuti.
 * diamAsli (cerita keluarga): panjang hening di rekaman ASLI. Sesudah dirapatkan, hening akhir kalimat (0,69 jadi 0,16 dtk) nyaris sama dengan celah alami di dalam kata
 * (0,10 dtk sebelum "P" pada "HP"), jadi yang dibandingkan harus panjang aslinya (25 Des 2026: "H....P" di episode kipas).
 */
function kunciBatas(y, sr, waktu, diamAsli) {
  const { r } = heningNyata(y, sr), asli = diamAsli ? r.map(([a, b]) => diamAsli.reduce((m, d) => { const p = Math.min(b, d.b) - Math.max(a, d.a); /* serpihan di tepi hening besar tidak mewarisi panjang penuhnya */ return p > 0 ? Math.max(m, d.asli * Math.min(1, p / Math.max(0.01, d.b - d.a))) : m; }, b - a)) : null, W = waktu.kata.map((k) => ({ ...k })), B = []; W.forEach((k, q) => { if (q && (W[q - 1].kalimat !== k.kalimat || /[.?!]$/.test(W[q - 1].w))) B.push({ q, t: (W[q - 1].selesai + k.mulai) / 2, a: W[q - 1].selesai, b: k.mulai, kal: W[q - 1].kalimat !== k.kalimat }); });
  const biaya = (b, [s0, s1], L = s1 - s0) => { const luar = Math.max(0, s0 - b.b, b.a - s1), d = Math.abs((s0 + s1) / 2 - b.t); return luar > 0.7 || d > 0.95 ? 1e6 : d * 1.6 + luar * 2 - Math.min(0.5, L) * 4; }, KOSONG = 1.2, m = B.length, n = r.length, D = Array.from({ length: m + 1 }, () => new Float64Array(n + 1).fill(1e12)), J = Array.from({ length: m + 1 }, () => new Int8Array(n + 1)); D[0].fill(0);
  for (let i = 1; i <= m; i++) for (let j = 0; j <= n; j++) { let v = D[i - 1][j] + KOSONG, c = 1; if (j && D[i][j - 1] < v) { v = D[i][j - 1]; c = 2; } if (j) { const z = D[i - 1][j - 1] + biaya(B[i - 1], r[j - 1], asli ? asli[j - 1] : undefined); if (z < v) { v = z; c = 3; } } D[i][j] = v; J[i][j] = c; }
  for (let i = m, j = n; i > 0;) { const c = J[i][j]; if (c === 3) { B[i - 1].hening = r[j - 1]; if (asli) B[i - 1].asli = asli[j - 1]; i--; j--; } else if (c === 2) j--; else i--; }
  // geser kata: tiap ruas di antara dua batas dipetakan ke ruas bunyi yang sebenarnya
  let maks = 0; const tanda = [{ q: 0, lama1: W[0].mulai, baru1: W[0].mulai }, ...B.filter((b) => b.hening).map((b) => ({ q: b.q, lama0: b.a, baru0: b.hening[0], lama1: b.b, baru1: b.hening[1] })), { q: W.length, lama0: W[W.length - 1].selesai, baru0: null }]; tanda[tanda.length - 1].baru0 = Math.max(W[W.length - 1].selesai, tanda.length > 2 ? tanda[tanda.length - 2].baru1 + 0.1 : 0);
  for (let i = 0; i + 1 < tanda.length; i++) { const A = tanda[i], Z = tanda[i + 1], l0 = A.lama1, l1 = Z.lama0, b0 = A.baru1, b1 = Z.baru0, f = (t) => (l1 - l0 > 0.02 ? b0 + (t - l0) / (l1 - l0) * (b1 - b0) : t); for (let q = A.q; q < Z.q; q++) { const x = f(W[q].mulai), z = f(W[q].selesai); maks = Math.max(maks, Math.abs(x - W[q].mulai), Math.abs(z - W[q].selesai)); W[q].mulai = x; W[q].selesai = Math.max(x + 0.05, z); } }
  const kalimat = waktu.kalimat.map((z, i) => { const l = W.filter((x) => x.kalimat === i); return l.length ? { mulai: Math.max(0, l[0].mulai - 0.03), selesai: l[l.length - 1].selesai + 0.03 } : z; }); return { ...waktu, kata: W, kalimat, hening: Object.fromEntries(B.map((b) => [b.q, b.hening || null])), terkunci: B.filter((b) => b.hening).length, batas: B.length, geserKunci: maks, ...(asli ? { ragu: B.filter((b) => b.hening && b.asli < 0.2).map((b) => W[b.q - 1].w + ' | ' + W[b.q].w) } : {}) };
}
/**
 * Sisipkan jeda cerita di hening yang sebenarnya: sebelum tiap kalimat (celah dari naskah) dan sesudah titik di tengah kalimat.
 * Dikerjakan SESUDAH waktu kata pasti, supaya jeda tidak pernah jatuh di tengah kata. maks = batas durasi suara; bila lewat, semua jeda diperkecil.
 */
function susunJeda(y, sr, waktu, naskah, maks) {
  const kal = waktu.kalimat, kata = waktu.kata, titik = []; const mau = (q, c) => { const s = (waktu.hening || {})[q]; if (!s) return; /* tidak ada hening nyata: lebih baik tanpa jeda daripada kata terpotong */ const g = s[1] - s[0]; if (c > g + 0.02) titik.push({ a: s[0], b: s[1], e: c - g, p: Math.round((s[0] + s[1]) / 2 * sr) }); };
  kata.forEach((k, q) => { if (!q) return; const z = kata[q - 1]; if (z.kalimat !== k.kalimat) mau(q, Number(naskah.kalimat[k.kalimat].celah) || 0.3); else if (/[.?!]$/.test(z.w)) mau(q, Number(naskah.jedaTitik) || 0.42); });
  const dasar = y.length / sr, tambah = titik.reduce((a, t) => a + t.e, 0), sk = maks && dasar + tambah > maks ? Math.max(0.35, (maks - dasar) / tambah) : 1; titik.forEach((t) => { t.e *= sk; });
  const n = titik.reduce((a, t) => a + Math.round(t.e * sr), 0), o = new Float32Array(y.length + n), f = Math.round(sr * 0.006); let w = 0, r = 0; const salin = (b) => { o.set(y.subarray(r, b), w); w += b - r; r = b; }; for (const t of titik) { salin(t.p); for (let i = 1; i <= f && w - i >= 0; i++) o[w - i] *= i / f; w += Math.round(t.e * sr); const w0 = w; t.w0 = w0; } salin(y.length); titik.forEach((t) => { for (let i = 0; i < f; i++) o[t.w0 + i] *= i / f; });
  const geser = (s) => titik.reduce((a, t) => a + (s * sr >= t.p ? t.e : 0), s); const kata2 = kata.map((k) => ({ ...k, mulai: geser(k.mulai), selesai: 0 })); kata.forEach((k, i) => { kata2[i].selesai = kata2[i].mulai + (k.selesai - k.mulai); });
  const kalimat = kal.map((z, i) => { const l = kata2.filter((x) => x.kalimat === i); return l.length ? { mulai: Math.max(0, l[0].mulai - 0.03), selesai: l[l.length - 1].selesai + 0.04 } : z; }); return { y: o, waktu: { ...waktu, kata: kata2, kalimat, durasi: o.length / sr }, jeda: titik.length, skala: sk };
}
module.exports = { rekam, kirim, heningNyata, susun, rapatkan, kunciBatas, susunJeda, periksaPotong, naikkan, NADA, TOKOH, NAIK };
