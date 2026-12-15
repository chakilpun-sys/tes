/**
 * Studio v8 — Cloudflare Worker (pusat kendali, gratis)
 * Tugas: tampilan studio di HP, API, antrean (KV), bot Telegram, jadwal posting (cron tiap jam),
 * berita terkini + skor viral, login YouTube (OAuth), memicu GitHub Actions (produksi & posting).
 *
 * BINDING yang dibutuhkan:
 *   KV namespace  : KV
 * SECRETS (Settings > Variables and Secrets):
 *   STUDIO_PIN            PIN masuk studio di HP
 *   HOOK_SECRET           kunci rahasia bersama GitHub Actions (sama dengan secret HOOK_SECRET di GitHub)
 *   GH_TOKEN              token GitHub (fine-grained: repo tes, izin Actions: write, Contents: write)
 *   GH_REPO               contoh: chakilpun-sys/tes
 *   TELEGRAM_BOT_TOKEN    token bot
 *   TELEGRAM_CHAT_ID      id chat kamu (hanya chat ini yang dilayani bot)
 *   GOOGLE_CLIENT_ID      (opsional, untuk posting YouTube)
 *   GOOGLE_CLIENT_SECRET  (opsional)
 * CRON TRIGGER: "0 * * * *" (tiap jam; jam posting & produksi otomatis diatur dari Setelan studio)
 */

const VERSI = '8.0.3'; // dipasang otomatis lewat GitHub → Cloudflare Workers Builds
const WIB = 7 * 3600 * 1000;
const UA = 'studio-v8-worker';

const SETELAN_BAWAAN = {
  suara: 'Puck', tempo: 1.08, suasana: 'auto', targetKata: 80, volBgm: 0.3, bgm: 'auto',
  jamPosting: 19, postingAktif: true, platform: { youtube: true, facebook: true, tiktok: true },
  otomatis: false, jamOtomatis: 6, channel: 'Kabar Setengah Sadar', channelPendek: 'KSS', privasiYoutube: 'public'
};

// ====================================================================== util
const json = (data, status = 200, h = {}) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });
const teks = (s, status = 200, tipe = 'text/plain') => new Response(s, { status, headers: { 'content-type': tipe + '; charset=utf-8' } });
const sekarangWib = () => new Date(Date.now() + WIB);
const tanggalWib = () => sekarangWib().toISOString().slice(0, 10);
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function kvGet(env, k, b = null) { const v = await env.KV.get(k, 'json'); return v ?? b; }
async function kvPut(env, k, v, ttl) { await env.KV.put(k, JSON.stringify(v), ttl ? { expirationTtl: ttl } : undefined); }

async function hmac(kunci, pesan) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(kunci), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(pesan));
  return [...new Uint8Array(s)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function tokenSesi(env) { return hmac(env.HOOK_SECRET || 'x', 'sesi:' + (env.STUDIO_PIN || '')); }
async function sudahMasuk(req, env) {
  const c = req.headers.get('cookie') || ''; const m = c.match(/sesi=([a-f0-9]+)/);
  return !!(m && env.STUDIO_PIN && m[1] === (await tokenSesi(env)));
}
const kunciBenar = (req, env) => env.HOOK_SECRET && req.headers.get('x-kunci') === env.HOOK_SECRET;

async function setelan(env) { const s = await kvGet(env, 'setelan', {}); return { ...SETELAN_BAWAAN, ...s, platform: { ...SETELAN_BAWAAN.platform, ...(s.platform || {}) } }; }

// ====================================================================== GitHub
async function gh(env, jalur, opsi = {}) {
  return fetch('https://api.github.com' + jalur, { ...opsi, headers: { authorization: `Bearer ${env.GH_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': UA, 'x-github-api-version': '2022-11-28', ...(opsi.headers || {}) } });
}
async function picuWorkflow(env, file, inputs) {
  const r = await gh(env, `/repos/${env.GH_REPO}/actions/workflows/${file}/dispatches`, { method: 'POST', body: JSON.stringify({ ref: env.GH_BRANCH || 'main', inputs }) });
  if (r.status !== 204) throw new Error(`Gagal memicu ${file}: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
}
async function ambilFileRepo(env, jalur) {
  const r = await gh(env, `/repos/${env.GH_REPO}/contents/${jalur}?ref=${env.GH_BRANCH || 'main'}`, { headers: { accept: 'application/vnd.github.raw' } });
  if (!r.ok) throw new Error('file repo ' + jalur + ' HTTP ' + r.status);
  return r.text();
}
/** URL unduh sementara aset rilis (bertanda tangan), untuk pratinjau video di HP. */
async function urlAset(env, asetId) {
  const r = await gh(env, `/repos/${env.GH_REPO}/releases/assets/${asetId}`, { headers: { accept: 'application/octet-stream' }, redirect: 'manual' });
  return r.headers.get('location');
}
async function hapusAset(env, asetId) { try { await gh(env, `/repos/${env.GH_REPO}/releases/assets/${asetId}`, { method: 'DELETE' }); } catch (e) { /* abaikan */ } }

// ====================================================================== Telegram
async function tg(env, metode, body) {
  if (!env.TELEGRAM_BOT_TOKEN) return null;
  const r = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${metode}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
  return r.json().catch(() => null);
}
const kirimPesan = (env, text, tombol) => tg(env, 'sendMessage', { chat_id: env.TELEGRAM_CHAT_ID, text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: tombol ? { inline_keyboard: tombol } : undefined });

// ====================================================================== berita & skor viral
const KATA_URGENSI = ['anjlok', 'ambruk', 'melonjak', 'naik', 'kenaikan', 'turun', 'viral', 'heboh', 'ricuh', 'rusuh', 'demo', 'protes', 'korupsi', 'ditangkap', 'tersangka', 'darurat', 'krisis', 'mahal', 'langka', 'phk', 'pajak', 'tarif', 'utang', 'skandal', 'bocor', 'gempa', 'banjir', 'kebakaran', 'mogok', 'harga', 'subsidi', 'bbm', 'listrik', 'rupiah', 'bitcoin', 'kripto', 'saham', 'ihsg', 'dpr', 'menteri', 'presiden', 'kebijakan', 'aturan', 'larangan', 'blokir', 'judi', 'pinjol', 'gaji', 'umr', 'bansos'];
// iklan/spam judi & sejenisnya: dibuang total
const POLA_SAMPAH = /\b(slot gacor|gacor|maxwin|rtp live|togel|casino|kasino|bonus new member|daftar akun|link alternatif|scatter hitam|[a-z]*toto)\b/i;
// artikel tips/evergreen & hiburan rutin: bukan bahan satir berita
const POLA_TURUN = /^(cara|tips|begini|simak|ini dia|inilah|daftar|link|jadwal|resep|ramalan|zodiak|kunci jawaban|spesifikasi|harga hp|review|cek)\b|\b(cara (menghilangkan|mengatasi|membuat|daftar|cek)|link download|nonton|streaming|sinopsis|lirik|trailer|kode redeem|promo|diskon)\b/i;
const KATA_TURUN = ['championship', 'voli', 'volleyball', 'sepak bola', 'bulu tangkis', 'badminton', 'basket', 'juara', 'gasak', 'tekuk', 'bungkam', 'taklukkan', 'kalahkan', 'menang', 'imbang', 'final', 'semifinal', 'pemain', 'pelatih', 'transfer', 'stadion', 'laga', 'peresmian', 'meresmikan', 'upacara', 'seremoni', 'hut ke', 'liga', 'klasemen', 'jadwal', 'skor', 'pertandingan', 'vs', 'gol', 'babak', 'piala', 'motogp', 'f1', 'zodiak', 'ramalan', 'resep', 'link live', 'streaming', 'cuaca hari ini', 'kunci jawaban', 'promo', 'diskon'];
const KATA_SENSITIF = ['korban', 'tewas', 'meninggal', 'buli', 'bully', 'perundungan', 'pelecehan', 'kekerasan', 'anak', 'bunuh', 'rusuh', 'kerusuhan', 'bencana', 'gempa', 'banjir', 'longsor', 'penculikan', 'sara', 'agama', 'suku', 'pembunuhan'];
const STOP = new Set('yang dan di ke dari ini itu untuk dengan pada dalam akan tidak juga ada atau oleh karena jadi bisa sudah saat lebih soal usai jelang hingga para kata buat bagi baru masih'.split(' '));

function token(s) { return String(s).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)); }
function jaccard(a, b) { const A = new Set(a), B = new Set(b); let i = 0; for (const x of A) if (B.has(x)) i++; return i / Math.max(1, A.size + B.size - i); }
const ambilTag = (s, tag) => { const m = s.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`)); return m ? m[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : ''; };
const bersihHtml = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

const UA_BROWSER = 'Mozilla/5.0 (Linux; Android 13; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
async function bacaRss(url, namaSumber = '') {
  try {
    const r = await fetch(url, { headers: { 'user-agent': UA_BROWSER, accept: 'application/rss+xml, application/xml, text/xml, */*', 'accept-language': 'id-ID,id;q=0.9' }, cf: { cacheTtl: 600 } });
    if (!r.ok) return { item: [], status: r.status };
    const x = await r.text();
    const item = (x.match(/<item[\s>][\s\S]*?<\/item>/g) || []).map((it) => ({
      judul: bersihHtml(ambilTag(it, 'title')), link: bersihHtml(ambilTag(it, 'link')), waktu: Date.parse(ambilTag(it, 'pubDate') || ambilTag(it, 'dc:date')) || Date.now(),
      sumber: bersihHtml(ambilTag(it, 'source')) || namaSumber, trafik: ambilTag(it, 'ht:approx_traffic'),
      berita: (it.match(/<ht:news_item>[\s\S]*?<\/ht:news_item>/g) || []).map((n) => ({ judul: bersihHtml(ambilTag(n, 'ht:news_item_title')), link: bersihHtml(ambilTag(n, 'ht:news_item_url')), sumber: bersihHtml(ambilTag(n, 'ht:news_item_source')) }))
    }));
    return { item, status: r.status };
  } catch (e) { return { item: [], status: 'galat' }; }
}

// Sumber berita: Google News (sering menolak server Cloudflare) + RSS langsung media Indonesia sebagai cadangan.
const G = 'hl=id&gl=ID&ceid=ID:id';
const SUMBER_RSS = [
  ['Google News', `https://news.google.com/rss?${G}`], ['Google News Nasional', `https://news.google.com/rss/headlines/section/topic/NATION?${G}`],
  ['Google News Bisnis', `https://news.google.com/rss/headlines/section/topic/BUSINESS?${G}`], ['Google News Tekno', `https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?${G}`],
  ['Antara', 'https://www.antaranews.com/rss/terkini.xml'], ['Detik', 'https://news.detik.com/rss'], ['Detik Finance', 'https://finance.detik.com/rss'],
  ['CNN Indonesia', 'https://www.cnnindonesia.com/nasional/rss'], ['CNN Indonesia Ekonomi', 'https://www.cnnindonesia.com/ekonomi/rss'], ['CNN Indonesia Tekno', 'https://www.cnnindonesia.com/teknologi/rss'],
  ['CNBC Indonesia', 'https://www.cnbcindonesia.com/news/rss'], ['Tempo', 'https://rss.tempo.co/nasional'], ['Tempo Bisnis', 'https://rss.tempo.co/bisnis'],
  ['Republika', 'https://www.republika.co.id/rss'], ['Suara', 'https://www.suara.com/rss/news'], ['Okezone', 'https://sindikasi.okezone.com/index.php/rss/0/RSS2.0'],
  ['Tribunnews', 'https://www.tribunnews.com/rss'], ['Liputan6', 'https://feed.liputan6.com/rss/news'], ['Kumparan', 'https://lapi.kumparan.com/v2.0/rss/']
];

async function kumpulkanBerita(env, paksa = false) {
  const cache = await kvGet(env, 'berita');
  if (!paksa && cache && cache.daftar && cache.daftar.length && Date.now() - cache.waktu < 20 * 60 * 1000) return cache;
  const [trenR, ...hasilR] = await Promise.all([bacaRss('https://trends.google.com/trending/rss?geo=ID', 'Google Trends'), ...SUMBER_RSS.map(([n, u]) => bacaRss(u, n))]);
  const tren = trenR.item;
  const asal = {}; SUMBER_RSS.forEach(([n], i) => { asal[n] = hasilR[i].item.length || String(hasilR[i].status); });
  // nama media sesungguhnya: dari tag <source>, akhiran " - Media" di judul Google News, atau nama feed (tanpa rubrik)
  const mentah = hasilR.flatMap((h) => h.item);
  // berita yang ikut dalam Google Trends juga dihitung sebagai sumber
  for (const t of tren) for (const n of t.berita) if (n.judul) mentah.push({ judul: n.judul, link: n.link, sumber: n.sumber, waktu: Date.now() - 3600e3 });
  const semua0 = mentah.map((b) => { const p = b.judul.lastIndexOf(' - '); const akhiran = p > 20 ? b.judul.slice(p + 3).trim() : ''; const potong = !!akhiran && (b.sumber.startsWith('Google') || akhiran.toLowerCase() === b.sumber.toLowerCase() || akhiran.length <= 22); return { ...b, judul: potong ? b.judul.slice(0, p) : b.judul, sumber: (potong && b.sumber.startsWith('Google') ? akhiran : b.sumber).replace(/ (Ekonomi|Tekno|Bisnis|Finance|Nasional)$/, '') }; }).filter((b) => b.judul && Date.now() - b.waktu < 3 * 86400e3);
  const semua = semua0.filter((b) => !POLA_SAMPAH.test(b.judul));
  // kelompokkan berita yang membahas hal sama
  const kel = [];
  for (const b of semua) {
    const tk = token(b.judul); let k = kel.find((c) => jaccard(c.tk, tk) >= 0.34);
    if (!k) { k = { tk, item: [], sumber: new Set() }; kel.push(k); }
    if (!k.item.some((i) => i.judul === b.judul)) k.item.push(b);
    if (b.sumber) k.sumber.add(b.sumber);
  }
  const trenTk = tren.map((t) => ({ tk: token(t.judul + ' ' + t.berita.map((n) => n.judul).join(' ')), q: t.judul, trafik: parseInt(String(t.trafik).replace(/[^0-9]/g, ''), 10) || 1000 }));
  const dipakai = new Set(await kvGet(env, 'dipakai', []));
  const daftar = kel.map((k) => {
    const wakil = k.item.sort((a, b) => b.waktu - a.waktu)[0];
    const teksSemua = ' ' + k.item.map((i) => i.judul).join(' ').toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ';
    const ada = (w) => teksSemua.includes(' ' + w + ' ') || (w.length >= 5 && teksSemua.includes(' ' + w));
    let skorTren = 0, cocokTren = '';
    for (const t of trenTk) { const j = jaccard(k.tk, t.tk); const hit = t.tk.filter((w) => k.tk.includes(w)).length; if (hit >= 1 && (j > 0.08 || hit >= 2)) { const s = Math.min(40, 12 + Math.log10(t.trafik) * 6) * Math.min(1, hit / 2); if (s > skorTren) { skorTren = s; cocokTren = t.q; } } }
    const sumber = Math.min(30, k.sumber.size * 6 + k.item.length * 2);
    const jam = (Date.now() - Math.max(...k.item.map((i) => i.waktu))) / 3600e3;
    const segar = Math.max(0, 20 - jam * 1.2);
    const urg = Math.min(20, KATA_URGENSI.filter(ada).length * 5);
    const turun = (KATA_TURUN.some(ada) ? -25 : 0) + (POLA_TURUN.test(wakil.judul.trim()) ? -30 : 0);
    const skor = Math.max(0, Math.round(skorTren + sumber + segar + urg + turun));
    const kunci = token(wakil.judul).slice(0, 6).join('-');
    return { kunci, judul: wakil.judul, link: wakil.link, sumber: [...k.sumber].slice(0, 5), jumlahSumber: k.sumber.size || 1, cuplikan: k.item.slice(0, 4).map((i) => i.judul), jam: Math.round(jam * 10) / 10, tren: cocokTren, skor, rincian: { tren: Math.round(skorTren), sumber, segar: Math.round(segar), urgensi: urg, turun }, sensitif: KATA_SENSITIF.some(ada), dipakai: dipakai.has(kunci) };
  }).filter((b) => b.judul.length > 25).sort((a, b) => b.skor - a.skor).slice(0, 30);
  const hasil = { waktu: Date.now(), daftar, asal, tren: tren.slice(0, 15).map((t) => ({ q: t.judul, trafik: t.trafik })) };
  await kvPut(env, 'berita', hasil);
  return hasil;
}

// ====================================================================== produksi & antrean
async function mulaiProduksi(env, topik, asal = 'studio') {
  const s = await setelan(env);
  const job = 'j' + Date.now().toString(36);
  const t = { judul: String(topik.judul || '').slice(0, 300), ringkas: String(topik.ringkas || '').slice(0, 600), cuplikan: (topik.cuplikan || []).slice(0, 4), link: topik.link || '', kunci: topik.kunci || '' };
  if (!t.judul) throw new Error('Topik kosong');
  const setel = { suara: s.suara, tempo: s.tempo, suasana: s.suasana, targetKata: s.targetKata, volBgm: s.volBgm, bgm: s.bgm, channel: s.channel, channelPendek: s.channelPendek };
  await picuWorkflow(env, 'studio-v8-produksi.yml', { job_id: job, topik: JSON.stringify(t), setelan: JSON.stringify(setel) });
  await kvPut(env, 'job:' + job, { job, topik: t, asal, tahap: 'antri', persen: 1, pesan: 'Menunggu mesin GitHub menyala (±1 menit)', mulai: Date.now(), diubah: Date.now() }, 7 * 86400);
  const jobs = await kvGet(env, 'jobs', []); jobs.unshift(job); await kvPut(env, 'jobs', jobs.slice(0, 25));
  if (t.kunci) { const d = await kvGet(env, 'dipakai', []); if (!d.includes(t.kunci)) { d.unshift(t.kunci); await kvPut(env, 'dipakai', d.slice(0, 300)); } }
  return job;
}

// Indeks ringkas semua video (satu kunci KV) supaya hemat baca: [{id, status, dibuat, prioritas, terposting}]
const BATAS_INDEKS = 300;
const TTL_SELESAI = 120 * 86400; // catatan video terposting/dihapus disimpan 120 hari; yang menunggu/antre tidak kedaluwarsa
async function indeks(env) { return kvGet(env, 'videos', []).then((x) => x.map((e) => (typeof e === 'string' ? { id: e } : e))); }
/** Video lengkap. Menunggu & antre selalu dimuat semua; terposting hanya 40 terbaru. */
async function semuaVideo(env) {
  const idx = await indeks(env);
  const pilih = idx.filter((e) => e.status !== 'dihapus');
  const aktif = pilih.filter((e) => !['terposting', 'gagal_posting'].includes(e.status));
  const selesai = pilih.filter((e) => ['terposting', 'gagal_posting'].includes(e.status)).slice(0, 40);
  const v = await Promise.all([...aktif, ...selesai].map((e) => kvGet(env, 'video:' + e.id)));
  return v.filter(Boolean);
}
async function simpanVideo(env, v) {
  const selesai = ['terposting', 'dihapus', 'gagal_posting'].includes(v.status);
  await kvPut(env, 'video:' + v.id, v, selesai ? TTL_SELESAI : undefined);
  const idx = await indeks(env);
  const e = { id: v.id, status: v.status, dibuat: v.dibuat, prioritas: v.prioritas || 0, terposting: v.terposting || null };
  const i = idx.findIndex((x) => x.id === v.id);
  if (i >= 0) idx[i] = e; else idx.unshift(e);
  // kalau penuh, yang dibuang lebih dulu: dihapus, lalu terposting paling lama. Menunggu/antre tidak pernah dibuang.
  while (idx.length > BATAS_INDEKS) {
    let j = idx.map((x) => x.status).lastIndexOf('dihapus');
    if (j < 0) j = idx.map((x) => x.status === 'terposting' || x.status === 'gagal_posting').lastIndexOf(true);
    if (j < 0) break;
    idx.splice(j, 1);
  }
  await kvPut(env, 'videos', idx);
}
function urutAntrean(vs) {
  return vs.filter((v) => v.status === 'antre').sort((a, b) => (b.prioritas || 0) - (a.prioritas || 0) || Date.parse(a.dibuat) - Date.parse(b.dibuat));
}
const hitungStatus = (idx) => ['menunggu', 'antre', 'memposting', 'terposting'].reduce((o, k) => ({ ...o, [k]: idx.filter((v) => v.status === k).length }), {});

/** Bersih-bersih harian: file video di gudang dihapus 14 hari setelah terposting; data dihapus dibuang dari indeks setelah 7 hari. */
async function bersihGudang(env) {
  const idx = await indeks(env); const kini = Date.now(); let hapusFile = 0;
  for (const e of idx) {
    if (e.status !== 'terposting' || e.bersih || !e.terposting || kini - Date.parse(e.terposting) < 14 * 86400e3) continue;
    const v = await kvGet(env, 'video:' + e.id);
    if (v && v.aset) { await hapusAset(env, v.aset.mp4 && v.aset.mp4.id); await hapusAset(env, v.aset.jpg && v.aset.jpg.id); if (v.aset.json) await hapusAset(env, v.aset.json.id); v.asetDihapus = new Date().toISOString(); delete v.aset; await kvPut(env, 'video:' + v.id, v, TTL_SELESAI); hapusFile++; }
    e.bersih = true;
  }
  const sisa = idx.filter((e) => !(e.status === 'dihapus' && e.dibuat && kini - Date.parse(e.dibuat) > 7 * 86400e3));
  await kvPut(env, 'videos', sisa);
  return hapusFile;
}

async function aksiVideo(env, id, aksi, asal = 'studio') {
  const v = await kvGet(env, 'video:' + id); if (!v) throw new Error('Video tidak ditemukan: ' + id);
  if (aksi === 'setujui') { v.status = 'antre'; v.disetujui = new Date().toISOString(); }
  else if (aksi === 'utamakan') { v.status = 'antre'; v.prioritas = Date.now(); }
  else if (aksi === 'hapus') { v.status = 'dihapus'; if (v.aset) { await hapusAset(env, v.aset.mp4 && v.aset.mp4.id); await hapusAset(env, v.aset.jpg && v.aset.jpg.id); } }
  else if (aksi === 'ulang') { v.status = 'dihapus'; await simpanVideo(env, v); const job = await mulaiProduksi(env, v.topik || { judul: v.judul }, asal); return { v, job }; }
  else if (aksi === 'post') { await kvPut(env, 'lewatiCron:' + tanggalWib(), true, 2 * 86400); return { v: await posting(env, v, 'manual') }; }
  else throw new Error('Aksi tidak dikenal');
  await simpanVideo(env, v);
  return { v };
}

async function posting(env, v, cara) {
  const s = await setelan(env);
  v.status = 'memposting'; v.mulaiPosting = new Date().toISOString(); v.caraPosting = cara;
  await simpanVideo(env, v);
  await picuWorkflow(env, 'studio-v8-posting.yml', { video_id: v.id, platform: JSON.stringify(s.platform), privasi: s.privasiYoutube || 'public' });
  await kvPut(env, 'posting:' + tanggalWib(), { id: v.id, cara, waktu: Date.now() }, 3 * 86400);
  return v;
}

async function cronJam(env) {
  const s = await setelan(env); const jam = sekarangWib().getUTCHours(); const hari = tanggalWib();
  // bersih-bersih gudang tiap jam 03.00 WIB
  if (jam === 3 && !(await kvGet(env, 'bersih:' + hari))) { await kvPut(env, 'bersih:' + hari, true, 2 * 86400); await bersihGudang(env); }
  // posting harian
  if (s.postingAktif && jam === Number(s.jamPosting)) {
    const lewati = await kvGet(env, 'lewatiCron:' + hari);
    const sudah = await kvGet(env, 'posting:' + hari);
    if (!lewati && !sudah) {
      const antre = urutAntrean(await semuaVideo(env));
      if (antre.length) { await posting(env, antre[0], 'jadwal'); await kirimPesan(env, `⏰ Posting terjadwal ${s.jamPosting}.00 WIB dimulai:\n<b>${esc(antre[0].judul)}</b>`); }
      else await kirimPesan(env, `⏰ Jam posting ${s.jamPosting}.00, tapi antrean kosong. Setujui video dulu ya.`);
    }
  }
  // produksi otomatis harian
  if (s.otomatis && jam === Number(s.jamOtomatis)) {
    const tanda = 'otomatis:' + hari;
    if (!(await kvGet(env, tanda))) {
      await kvPut(env, tanda, true, 2 * 86400);
      const b = await kumpulkanBerita(env, true);
      const pilih = b.daftar.find((x) => !x.dipakai && x.skor > 0);
      if (pilih) { const job = await mulaiProduksi(env, pilih, 'otomatis'); await kirimPesan(env, `🤖 Produksi otomatis: <b>${esc(pilih.judul)}</b>\nskor 🔥${pilih.skor} • job <code>${job}</code>`); }
    }
  }
}

// ====================================================================== laporan dari GitHub Actions
async function terimaLapor(env, d) {
  if (d.jenis === 'posting') {
    const v = await kvGet(env, 'video:' + d.id); if (!v) return;
    v.hasilPosting = d.hasil; v.status = d.ok ? 'terposting' : 'gagal_posting'; v.terposting = new Date().toISOString();
    await simpanVideo(env, v);
    const h = d.hasil || {};
    const baris = Object.entries(h).map(([p, r]) => `${r && r.ok ? '✅' : r && r.lewati ? '⏭' : '❌'} ${p}${r && r.url ? ': ' + r.url : ''}${r && r.pesan ? ' — ' + esc(String(r.pesan).slice(0, 140)) : ''}`);
    await kirimPesan(env, `📤 <b>Hasil posting</b>\n${esc(v.judul)}\n\n${baris.join('\n')}`);
    return;
  }
  const j = (await kvGet(env, 'job:' + d.job)) || { job: d.job, mulai: Date.now() };
  Object.assign(j, { tahap: d.tahap, persen: d.persen, pesan: d.pesan, id: d.id || j.id, diubah: Date.now() });
  if (d.tahap === 'selesai' && d.video) {
    j.video = d.video.id;
    await simpanVideo(env, { ...d.video, status: 'menunggu' });
  }
  await kvPut(env, 'job:' + d.job, j, 7 * 86400);
}

// ====================================================================== YouTube OAuth (refresh token di KV)
const SCOPE_YT = 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly';
async function tokenYoutube(env) {
  const rt = await env.KV.get('yt_refresh'); if (!rt) throw new Error('YouTube belum dihubungkan (buka Setelan > Hubungkan YouTube)');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, refresh_token: rt, grant_type: 'refresh_token' }) });
  const j = await r.json(); if (!j.access_token) throw new Error('Gagal memperbarui token YouTube: ' + JSON.stringify(j).slice(0, 200));
  return j.access_token;
}

// ====================================================================== bot Telegram
function menuUtama() {
  return [[{ text: '📰 Berita teratas', callback_data: 'menu:berita' }, { text: '🎬 Produksi otomatis', callback_data: 'menu:auto' }], [{ text: '📋 Atur antrean', callback_data: 'menu:antrean' }, { text: '📊 Status', callback_data: 'menu:status' }]];
}
async function tanganiTelegram(env, u, asalUrl) {
  const pesan = u.message, cb = u.callback_query;
  const chat = String((pesan && pesan.chat.id) || (cb && cb.message && cb.message.chat.id) || '');
  if (chat !== String(env.TELEGRAM_CHAT_ID)) return;
  if (cb) await tg(env, 'answerCallbackQuery', { callback_query_id: cb.id });
  const data = cb ? cb.data : ((pesan && pesan.text) || '').trim();
  const [cmd, arg] = data.split(':');
  try {
    if (data === '/start' || data === '/menu' || cmd === 'menu' && arg === 'utama') return kirimPesan(env, `🎛 <b>Studio v8</b> siap.\nBuka studio: ${asalUrl}`, menuUtama());
    if (cmd === 'menu' && arg === 'berita') {
      const b = await kumpulkanBerita(env); const top = b.daftar.slice(0, 7);
      await kvPut(env, 'tgBerita', top.map((x) => x.kunci), 86400);
      const isi = top.map((x, i) => `${i + 1}. 🔥${x.skor} ${x.sensitif ? '⚠️ ' : ''}${x.dipakai ? '♻️ ' : ''}${esc(x.judul)} <i>(${x.jumlahSumber} sumber, ${x.jam} jam)</i>`).join('\n\n');
      return kirimPesan(env, `📰 <b>Berita teratas</b>\n\n${isi}\n\nPilih nomor untuk diproduksi:`, [top.slice(0, 4).map((_, i) => ({ text: `🎬 ${i + 1}`, callback_data: `buat:${i}` })), top.slice(4).map((_, i) => ({ text: `🎬 ${i + 5}`, callback_data: `buat:${i + 4}` }))]);
    }
    if (cmd === 'buat') {
      const kunci = (await kvGet(env, 'tgBerita', []))[Number(arg)]; const b = await kumpulkanBerita(env); const x = b.daftar.find((y) => y.kunci === kunci);
      if (!x) return kirimPesan(env, 'Berita sudah kedaluwarsa, buka menu berita lagi.');
      const job = await mulaiProduksi(env, x, 'telegram');
      return kirimPesan(env, `🎬 Produksi dimulai (±4-6 menit)\n<b>${esc(x.judul)}</b>\njob <code>${job}</code>\nVideo akan dikirim ke sini untuk disetujui.`);
    }
    if (cmd === 'menu' && arg === 'auto') {
      const b = await kumpulkanBerita(env, true); const x = b.daftar.find((y) => !y.dipakai);
      if (!x) return kirimPesan(env, 'Belum ada berita baru.');
      const job = await mulaiProduksi(env, x, 'telegram');
      return kirimPesan(env, `🤖 Saya pilih berita teratas yang belum dipakai:\n<b>${esc(x.judul)}</b> (🔥${x.skor})\njob <code>${job}</code>`);
    }
    if (cmd === 'menu' && arg === 'antrean') {
      const vs = await semuaVideo(env); const antre = urutAntrean(vs); const tunggu = vs.filter((v) => v.status === 'menunggu');
      if (!antre.length && !tunggu.length) return kirimPesan(env, '📋 Antrean kosong.', menuUtama());
      for (const v of tunggu.slice(0, 5)) await kirimPesan(env, `🕓 <b>Menunggu persetujuan</b>\n${esc(v.judul)}\n<code>${v.id}</code>`, [[{ text: '✅ Setujui', callback_data: `ok:${v.id}` }, { text: '🗑 Hapus', callback_data: `hapus:${v.id}` }]]);
      for (const [i, v] of antre.slice(0, 8).entries()) await kirimPesan(env, `#${i + 1} ${v.prioritas ? '⭐ ' : ''}<b>${esc(v.judul)}</b>\n⏱ ${v.durasi} dtk • <code>${v.id}</code>`, [[{ text: '📤 Post', callback_data: `post:${v.id}` }, { text: '⭐ Utamakan', callback_data: `utama:${v.id}` }, { text: '🗑 Hapus', callback_data: `hapus:${v.id}` }]]);
      return;
    }
    if (cmd === 'menu' && arg === 'status') {
      const h = hitungStatus(await indeks(env)); const s = await setelan(env); const yt = !!(await env.KV.get('yt_refresh'));
      const hit = (st) => h[st] || 0; const p = await kvGet(env, 'posting:' + tanggalWib());
      return kirimPesan(env, `📊 <b>Status Studio v8</b>\nMenunggu: ${hit('menunggu')} • Antre: ${hit('antre')} • Terposting: ${hit('terposting')}\nPosting harian: ${s.postingAktif ? s.jamPosting + '.00 WIB' : 'mati'}${p ? ' (hari ini sudah: ' + p.cara + ')' : ''}\nProduksi otomatis: ${s.otomatis ? s.jamOtomatis + '.00 WIB' : 'mati'}\nYouTube: ${yt ? 'terhubung ✅' : 'belum ❌'}`, menuUtama());
    }
    const peta = { ok: 'setujui', hapus: 'hapus', ulang: 'ulang', post: 'post', utama: 'utamakan' };
    if (peta[cmd] && arg) {
      const r = await aksiVideo(env, arg, peta[cmd], 'telegram');
      const label = { setujui: '✅ Disetujui, masuk antrean', hapus: '🗑 Dihapus', ulang: '🔁 Dibuat ulang (job ' + (r.job || '') + ')', post: '📤 Sedang diposting… jadwal 19.00 hari ini dilewati', utamakan: '⭐ Diutamakan (diposting berikutnya)' }[peta[cmd]];
      if (cb && cb.message) {
        const lama = cb.message.caption || cb.message.text || '';
        const metode = cb.message.caption != null ? 'editMessageCaption' : 'editMessageText';
        const isi = { chat_id: chat, message_id: cb.message.message_id, reply_markup: { inline_keyboard: [] } };
        isi[metode === 'editMessageCaption' ? 'caption' : 'text'] = (lama + '\n\n' + label).slice(0, 1000);
        await tg(env, metode, isi);
      } else await kirimPesan(env, label);
      return;
    }
    if (pesan && data && !data.startsWith('/')) {
      // teks bebas = topik manual
      const job = await mulaiProduksi(env, { judul: data }, 'telegram');
      return kirimPesan(env, `🎬 Topik manual diterima, produksi dimulai.\njob <code>${job}</code>`);
    }
    return kirimPesan(env, 'Menu:', menuUtama());
  } catch (e) { return kirimPesan(env, '❌ ' + esc(e.message)); }
}

// ====================================================================== halaman studio
const HALAMAN_CADANGAN = `<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><body style="font-family:sans-serif;background:#0d1224;color:#fff;padding:24px"><h2>Studio v8</h2><p>Tampilan belum bisa dimuat dari GitHub. Periksa secret GH_TOKEN dan GH_REPO di Worker.</p>`;
async function halamanStudio(env, ctx) {
  const cache = caches.default; const kunci = new Request('https://cache.studio/ui-' + VERSI);
  const ada = await cache.match(kunci); if (ada) return ada;
  let html;
  try { html = await ambilFileRepo(env, 'studio-v8/ui/index.html'); } catch (e) { return teks(HALAMAN_CADANGAN, 200, 'text/html'); }
  const res = new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=60' } });
  ctx.waitUntil(cache.put(kunci, res.clone()));
  return res;
}
const HALAMAN_MASUK = `<!doctype html><html lang=id><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Masuk • Studio v8</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0d1224;color:#eef;font-family:system-ui,sans-serif}form{background:#161d36;padding:28px;border-radius:20px;width:min(88vw,340px);box-shadow:0 10px 40px #0008}h1{margin:0 0 6px;font-size:22px}p{margin:0 0 18px;color:#9aa6c8;font-size:14px}input{width:100%;box-sizing:border-box;padding:14px;border-radius:12px;border:1px solid #2c3863;background:#0d1224;color:#fff;font-size:20px;letter-spacing:6px;text-align:center}button{margin-top:14px;width:100%;padding:14px;border:0;border-radius:12px;background:#ffc93c;color:#141414;font-weight:800;font-size:16px}.e{color:#ff6b6b;font-size:13px;min-height:18px;margin-top:8px}</style>
<form onsubmit="event.preventDefault();fetch('/api/masuk',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({pin:p.value})}).then(r=>r.ok?location.reload():r.json().then(j=>e.textContent=j.galat||'PIN salah'))"><h1>🎬 Studio v8</h1><p>Masukkan PIN studio</p><input id=p type=password inputmode=numeric autocomplete=current-password autofocus><button>Masuk</button><div class=e id=e></div></form>`;

// ====================================================================== router
async function api(req, env, ctx, url) {
  const p = url.pathname; const m = req.method;
  // --- tanpa login (dilindungi kunci rahasia) ---
  if (p === '/api/lapor' && m === 'POST') { if (!kunciBenar(req, env)) return json({ galat: 'kunci salah' }, 401); await terimaLapor(env, await req.json()); return json({ ok: true }); }
  if (p === '/api/token/youtube') { if (!kunciBenar(req, env)) return json({ galat: 'kunci salah' }, 401); try { return json({ token: await tokenYoutube(env) }); } catch (e) { return json({ galat: e.message }, 400); } }
  if (p === '/api/masuk' && m === 'POST') {
    const { pin } = await req.json().catch(() => ({}));
    if (!env.STUDIO_PIN) return json({ galat: 'STUDIO_PIN belum diisi di Worker' }, 500);
    if (String(pin) !== String(env.STUDIO_PIN)) return json({ galat: 'PIN salah' }, 401);
    return json({ ok: true }, 200, { 'set-cookie': `sesi=${await tokenSesi(env)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${60 * 86400}` });
  }
  if (!(await sudahMasuk(req, env))) return json({ galat: 'belum masuk' }, 401);
  // --- dengan login ---
  if (p === '/api/status') {
    const idx = await indeks(env); const s = await setelan(env);
    return json({ versi: VERSI, setelan: s, youtube: !!(await env.KV.get('yt_refresh')), telegram: !!env.TELEGRAM_BOT_TOKEN, github: !!env.GH_TOKEN, repo: env.GH_REPO, google: !!env.GOOGLE_CLIENT_ID, hitung: hitungStatus(idx), stok: { total: idx.length, batas: BATAS_INDEKS }, postingHariIni: await kvGet(env, 'posting:' + tanggalWib()), lewatiHariIni: !!(await kvGet(env, 'lewatiCron:' + tanggalWib())), jamWib: sekarangWib().toISOString().slice(11, 16) });
  }
  if (p === '/api/berita') return json(await kumpulkanBerita(env, url.searchParams.get('segar') === '1'));
  if (p === '/api/produksi' && m === 'POST') { const b = await req.json(); try { return json({ job: await mulaiProduksi(env, b.topik || {}, 'studio') }); } catch (e) { return json({ galat: e.message }, 400); } }
  if (p === '/api/jobs') { const ids = await kvGet(env, 'jobs', []); return json((await Promise.all(ids.slice(0, 12).map((id) => kvGet(env, 'job:' + id)))).filter(Boolean)); }
  if (p === '/api/runs') { const r = await gh(env, `/repos/${env.GH_REPO}/actions/runs?per_page=8`); const j = await r.json(); return json((j.workflow_runs || []).map((x) => ({ nama: x.name, status: x.status, hasil: x.conclusion, mulai: x.run_started_at, url: x.html_url }))); }
  if (p === '/api/antrean') { const vs = await semuaVideo(env); const urut = urutAntrean(vs).map((v) => v.id); return json({ video: vs.filter((v) => v.status !== 'dihapus'), urutan: urut }); }
  let mm = p.match(/^\/api\/video\/([\w-]+)\/(mp4|jpg)$/);
  if (mm) { const v = await kvGet(env, 'video:' + mm[1]); const a = v && v.aset && v.aset[mm[2]]; if (!a) return json({ galat: 'tidak ada' }, 404); const loc = await urlAset(env, a.id); return loc ? Response.redirect(loc, 302) : json({ galat: 'aset tidak bisa diambil' }, 502); }
  mm = p.match(/^\/api\/video\/([\w-]+)\/aksi$/);
  if (mm && m === 'POST') { const { aksi } = await req.json(); try { const r = await aksiVideo(env, mm[1], aksi, 'studio'); return json({ ok: true, video: r.v, job: r.job }); } catch (e) { return json({ galat: e.message }, 400); } }
  if (p === '/api/setelan' && m === 'POST') { const b = await req.json(); const s = { ...(await setelan(env)), ...b }; await kvPut(env, 'setelan', s); return json(s); }
  if (p === '/api/pasang-telegram' && m === 'POST') {
    const sec = (await hmac(env.HOOK_SECRET || 'x', 'tg')).slice(0, 32);
    const r1 = await tg(env, 'setWebhook', { url: `${url.origin}/tg/${sec}`, secret_token: sec, allowed_updates: ['message', 'callback_query'], drop_pending_updates: true });
    await tg(env, 'setMyCommands', { commands: [{ command: 'menu', description: 'Menu Studio v8' }] });
    return json({ ok: !!(r1 && r1.ok), hasil: r1 });
  }
  if (p === '/api/uji-telegram' && m === 'POST') { const r = await kirimPesan(env, '👋 Halo dari Studio v8. Bot terhubung.', menuUtama()); return json({ ok: !!(r && r.ok), hasil: r }); }
  if (p === '/api/putus-youtube' && m === 'POST') { await env.KV.delete('yt_refresh'); return json({ ok: true }); }
  return json({ galat: 'tidak ditemukan' }, 404);
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url); const p = url.pathname;
    try {
      if (p.startsWith('/tg/')) {
        const sec = (await hmac(env.HOOK_SECRET || 'x', 'tg')).slice(0, 32);
        if (p !== '/tg/' + sec || req.headers.get('x-telegram-bot-api-secret-token') !== sec) return teks('no', 403);
        const u = await req.json();
        ctx.waitUntil(tanganiTelegram(env, u, url.origin)); // balas Telegram secepatnya
        return teks('ok');
      }
      if (p.startsWith('/api/')) return await api(req, env, ctx, url);
      if (p === '/oauth/youtube') {
        if (!(await sudahMasuk(req, env))) return Response.redirect(url.origin + '/', 302);
        if (!env.GOOGLE_CLIENT_ID) return teks('GOOGLE_CLIENT_ID belum diisi di Worker', 500);
        const q = new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: url.origin + '/oauth/youtube/callback', response_type: 'code', scope: SCOPE_YT, access_type: 'offline', prompt: 'consent', state: (await tokenSesi(env)).slice(0, 16) });
        return Response.redirect('https://accounts.google.com/o/oauth2/v2/auth?' + q, 302);
      }
      if (p === '/oauth/youtube/callback') {
        if (url.searchParams.get('state') !== (await tokenSesi(env)).slice(0, 16)) return teks('state salah', 400);
        const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code: url.searchParams.get('code') || '', client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: url.origin + '/oauth/youtube/callback', grant_type: 'authorization_code' }) });
        const j = await r.json();
        if (!j.refresh_token) return teks('Gagal: ' + JSON.stringify(j), 400);
        await env.KV.put('yt_refresh', j.refresh_token);
        return teks('<meta name=viewport content="width=device-width"><body style="font-family:sans-serif;padding:30px;background:#0d1224;color:#fff"><h2>✅ YouTube terhubung</h2><p><a style="color:#ffc93c" href="/">Kembali ke studio</a></p>', 200, 'text/html');
      }
      if (p === '/' || p === '/index.html') return (await sudahMasuk(req, env)) ? halamanStudio(env, ctx) : teks(HALAMAN_MASUK, 200, 'text/html');
      if (p === '/keluar') return new Response('', { status: 302, headers: { location: '/', 'set-cookie': 'sesi=; Path=/; Max-Age=0' } });
      return teks('Studio v8', 404);
    } catch (e) {
      return json({ galat: e.message }, 500);
    }
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(cronJam(env).catch((e) => kirimPesan(env, '❌ Cron: ' + esc(e.message)))); }
};
