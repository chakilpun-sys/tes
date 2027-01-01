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

const VERSI = '8.29.0'; // dipasang otomatis lewat GitHub → Cloudflare Workers Builds
const WIB = 7 * 3600 * 1000;
const UA = 'studio-v8-worker';

const SETELAN_BAWAAN = {
  suara: 'Puck', tempo: 0.93, suasana: 'auto', targetKata: 65, volBgm: 0.3, bgm: 'auto',
  jamPosting: 19, postingAktif: true, platform: { youtube: true, facebook: true, instagram: true, tiktok: true },
  otomatis: false, jamOtomatis: 6, porsiKeseharian: 50, autopilot: false, targetStok: 5, channel: 'Setengah Sadar', channelPendek: 'KSS', privasiYoutube: 'public'
};

// ====================================================================== akun per gaya
// Satir = akun utama: memakai setelan, kunci KV, dan token lama tanpa akhiran (jangan diubah). Gaya lain punya setelan, jadwal, stok, dan token sendiri.
// bawaan = jam tiap akun dibedakan supaya produksi tidak berebut mesin GitHub (hanya satu produksi berjalan sekaligus); jamProduksi dini hari, karena sore server Gemini gratis sering penuh (503). jamLama = bawaan sebelum 23 Des 2026
const AKUN = {
  senter: { nama: 'Sorot Misteri', ikon: '🔦', bawaan: { jamPosting: 21, jamProduksi: 4, porsiSeries: 50, kejar: true }, jamLama: 16, jamSusulan: 16, jamMalam: 22, durasi: [45, 90] },
  '3d': { nama: 'Pojok Bersuara', ikon: '🧽', bawaan: { jamPosting: 20, jamProduksi: 5, kejar: true, seriTanggal: false }, jamLama: 17, jamSusulan: 17, jamMalam: 23, durasi: [25, 90], durasiFilm: [60, 90] }
};
const AKUN_BAWAAN = { aktif: false, autopilot: false, kejar: false, targetStok: 3, jamPosting: 21, platform: { youtube: true, facebook: true, instagram: true, tiktok: true }, privasiYoutube: 'public' }; // tiktok: video + caption dikirim ke bot, pemilik yang mengunggah
// Produk (jenis video) yang menumpang di akun lain. Yang tidak tertulis di sini memakai akun bernama sama. Daftar lengkapnya produk/daftar.js; uji-worker/wadah.mjs memastikan keduanya sepakat.
// durasi = batas pemeriksa mutu. otomatis: true = boleh diterima sendiri saat autopilot akunnya menyala; false = selalu menunggu pemilik menekan Terima.
const PRODUK = { satir_cerita: { wadah: 'satir', nama: 'Satir cerita', durasi: [20, 90], otomatis: false } };
const wadahNama = (p) => (PRODUK[p] ? PRODUK[p].wadah : p || 'satir');
const profilDari = (v) => (v && v.profil) || 'satir', wadahDari = (v) => wadahNama(profilDari(v)); // profil = apa yang dibuat (naskah, ide, mutu); wadah = akun tempat tayang (jam, antrean, stok, token)
const labelAkun = (p) => { p = wadahNama(p); return AKUN[p] ? `${AKUN[p].ikon} <b>${AKUN[p].nama}</b>\n` : p !== 'satir' ? '🧪 <b>Uji gaya</b>\n' : '😵 <b>Setengah Sadar</b>\n'; }; // satu bot untuk semua akun: tiap pesan menyebut akunnya
const kunciHari = (nama, profil) => nama + ':' + (profil === 'satir' ? '' : profil + ':') + tanggalWib();
const kunciYt = (profil) => (profil === 'satir' ? 'yt_refresh' : 'yt_refresh:' + profil);
// aktif = posting harian; autopilot = membuat dan menerima video sendiri. Berdiri sendiri-sendiri: akun yang dilepas tetap menabung stok.
async function setelanAkun(env, profil) { const s = await kvGet(env, 'setelanAkun:' + profil, {}); if ((s.v || 0) < 3 && !s.aktif) s.autopilot = false; /* sebelum v: 3 autopilot tidak bekerja selama akunnya mati: jangan tiba-tiba membuat video */ if (!s.v && s.jamProduksi === (AKUN[profil] || {}).jamLama) delete s.jamProduksi; if (!s.tt && s.platform) delete s.platform.tiktok; /* sebelum 8.22.1 sakelarnya tidak ada di layar: nilai mati yang tersimpan bukan pilihan pemilik */ // simpanan lama yang masih memakai jam bawaan lama ikut jam baru; pilihan pemilik sesudahnya (v: 2) dihormati
  return { ...AKUN_BAWAAN, ...((AKUN[profil] || {}).bawaan || {}), ...s, platform: { ...AKUN_BAWAAN.platform, ...(s.platform || {}) } }; }
/** Video hanya boleh masuk antrean/diposting bila gayanya punya akun sendiri yang sudah diaktifkan. */
async function wajibPunyaAkun(env, v, antreSaja) { // antreSaja: menunggu di Siap tayang boleh walau akunnya mati; yang memposting tetap hanya akun aktif
  const p = wadahDari(v); if (p === 'satir') return;
  if (!AKUN[p]) throw new Error(`Gaya "${p}" belum punya akun, jadi tidak bisa diantrekan`);
  if (!antreSaja && !(await setelanAkun(env, p)).aktif) throw new Error(`Posting harian ${AKUN[p].nama} masih mati, akunnya belum diaktifkan (Setelan > ${AKUN[p].nama})`);
}

// ====================================================================== util
const json = (data, status = 200, h = {}) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...h } });
const teks = (s, status = 200, tipe = 'text/plain') => new Response(s, { status, headers: { 'content-type': tipe + '; charset=utf-8' } });
const sekarangWib = () => new Date(Date.now() + WIB);
const tanggalWib = () => sekarangWib().toISOString().slice(0, 10);
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

async function kvGet(env, k, b = null) { const v = await env.KV.get(k, 'json'); return v ?? b; }
/** Menulis KV. Satu kunci hanya boleh ditulis sekali per detik (lebih dari itu ditolak 429), jadi dicoba lagi sampai 3 kali; jatah harian yang habis tidak diulang. */
async function kvPut(env, k, v, ttl, metadata) { /* metadata: isi kecil yang ikut terbaca saat mendaftar kunci, tanpa membaca satu-satu */
  for (let q = 0; ; q++) try { return await env.KV.put(k, JSON.stringify(v), ttl || metadata ? { ...(ttl ? { expirationTtl: ttl } : {}), ...(metadata ? { metadata } : {}) } : undefined); }
  catch (e) { if (q >= 2 || /for the day/i.test(e.message)) throw e; await new Promise((r) => setTimeout(r, 1100 * (q + 1))); }
}

async function hmac(kunci, pesan) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(kunci), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const s = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(pesan));
  return [...new Uint8Array(s)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
async function tokenSesi(env) { return hmac(env.HOOK_SECRET || 'x', 'sesi:' + (env.STUDIO_PIN || '')); } // dipakai juga sebagai state OAuth (tetap)
const MASA_SESI = 60 * 86400; // detik
let cobaPin = { n: 0, sampai: 0 }; // semua percobaan masuk di mesin Worker ini, tanpa KV: tebakan beruntun atau serentak dari banyak alamat tidak menghabiskan jatah tulis KV yang juga dipakai posting
// sesi: "<kedaluwarsa>.<tanda tangan>"; kedaluwarsa ikut ditandatangani, jadi cookie yang dicuri mati sendiri setelah masa habis
async function buatSesi(env) { const exp = Math.floor(Date.now() / 1000) + MASA_SESI; return exp + '.' + (await hmac(env.HOOK_SECRET || 'x', 'sesi2:' + exp + ':' + (env.STUDIO_PIN || ''))); }
async function sudahMasuk(req, env) {
  const c = req.headers.get('cookie') || ''; const m = c.match(/sesi=(\d+)\.([a-f0-9]+)/);
  if (!m || !env.STUDIO_PIN || Number(m[1]) < Date.now() / 1000) return false;
  return sama(m[2], await hmac(env.HOOK_SECRET || 'x', 'sesi2:' + m[1] + ':' + env.STUDIO_PIN));
}
function sama(a, b) { a = String(a); b = String(b); let d = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0); return d === 0; }
const kunciBenar = (req, env) => env.HOOK_SECRET && req.headers.get('x-kunci') === env.HOOK_SECRET;

// ---------------------------------------------------------------------- Satir tayang 1, 2, atau 3 kali sehari
// setelan.kaliPosting kosong atau 1 = persis seperti dulu: satu jam (jamPosting) dan kunci KV lama. 2 atau 3 = jam utama (jamPosting, isiJam) ditambah jamTambahan [{ jam, isi }].
// Tiap jam punya tab sendiri di Siap tayang. Video masuk tab menurut jenisnya, atau menurut pilihan pemilik (Pindah jam). Tab kosong = jam itu dilewati, tidak mengambil dari tab lain.
const ISI_JAM = { berita: 'Berita', keseharian: 'Receh dan cerita', campur: 'Campur' };
const kaliPosting = (s) => Math.min(3, Math.max(1, Math.round(Number(s.kaliPosting)) || 1));
/** Video tambahan sehari di atas jumlah tayang, hanya selama stok di bawah target (autopilot). Bawaan 1 = seperti semula. Sehari paling banyak 5 produksi: jatah suara gratis ±10, satu video bisa dua kali rekam. */
const tambahStok = (s) => Math.min(3, Math.max(1, Math.round(Number(s.tambahStok)) || 1)), PRODUKSI_SEHARI = 5;
/** Jam tayang Satir menurut setelan, urut jam: [{ id: '1' (utama) | '2' | '3', jam, isi }]. */
function jamSatir(s) {
  const n = kaliPosting(s), isi = (x) => (ISI_JAM[x] ? x : 'campur'), u = { id: '1', jam: Number(s.jamPosting), isi: isi(s.isiJam) }; if (n < 2) return [u];
  return [u, ...(s.jamTambahan || []).slice(0, n - 1).map((x, i) => ({ id: String(i + 2), jam: Number(x.jam), isi: isi(x.isi) }))].filter((x) => Number.isInteger(x.jam)).sort((a, b) => a.jam - b.jam);
}
const akhiranJam = (x) => (!x || x.id === '1' ? '' : ':j' + x.id), jam00 = (j) => String(j).padStart(2, '0') + '.00'; // kunci hari jam utama tetap yang lama
const jenisJam = (v) => (profilDari(v) === 'satir' && v.sumber !== 'keseharian' ? 'berita' : 'keseharian'), cocokJam = (v, x) => x.isi === 'campur' || x.isi === jenisJam(v);
/** Jam milik satu video. Pilihan pemilik dihormati; pembagian otomatis berlaku selama isi jamnya masih cocok; selain itu menurut jenisnya. */
function jamVideo(v, J) {
  const p = J.find((x) => x.id === v.jamTayang); if (p && (v.jamPilihan || cocokJam(v, p))) return p;
  return J.find((x) => x.isi === jenisJam(v)) || J.find((x) => x.isi === 'campur') || J.find((x) => x.id === '1');
}
const diJam = (vs, J, x) => (J.length < 2 ? vs : vs.filter((v) => jamVideo(v, J).id === x.id));
/** Lebih dari satu jam menerima jenis ini: dibagi ke tab yang paling sedikit isinya, lalu dicatat di videonya supaya tidak berpindah-pindah sendiri. Kembali true bila catatannya berubah. */
function bagiJam(v, J, vs) {
  const p = J.find((x) => x.id === v.jamTayang); if (J.length < 2 || (p && (v.jamPilihan || cocokJam(v, p)))) return false;
  const isi = (x) => vs.filter((w) => w.id !== v.id && w.status === 'antre' && wadahDari(w) === 'satir' && jamVideo(w, J).id === x.id).length, c = J.filter((x) => cocokJam(v, x)).map((x) => ({ x, n: isi(x) })).sort((a, b) => a.n - b.n || (b.x.isi !== 'campur') - (a.x.isi !== 'campur') || a.x.jam - b.x.jam)[0];
  v.jamTayang = (c ? c.x : J.find((x) => x.id === '1')).id; delete v.jamPilihan; return true;
}
/** Isian jam dari layar Setelan. '' = sah. */
function salahJam(s) {
  const J = jamSatir(s); if (kaliPosting(s) < 2) return ''; if (J.length < kaliPosting(s) || J.some((x) => x.jam < 0 || x.jam > 23)) return 'Isi semua jam tayangnya dulu.';
  return new Set(J.map((x) => x.jam)).size < J.length ? 'Dua jam tayang tidak boleh sama.' : '';
}
/**
 * Dipanggil sesudah setelan jam diganti. Video yang antre dibagi lagi, dan jumlah tayang HARI INI tidak melebihi pilihan baru: yang berlebih dilewati hari ini saja (nilai 'ganti', dicabut lagi bila pilihannya dikembalikan).
 * Kembali jam yang dilewati hari ini.
 */
async function gantiJam(env, s) {
  const J = jamSatir(s), jam = sekarangWib().getUTCHours(), hari = kunciHari('posting', 'satir'), sudah = []; for (const id of ['1', '2', '3']) if (await kvGet(env, hari + akhiranJam({ id }))) sudah.push(id);
  const belum = J.filter((x) => !sudah.includes(x.id) && x.jam >= jam).sort((a, b) => (b.id === '1') - (a.id === '1') || a.jam - b.jam), boleh = Math.max(0, J.length - sudah.length), lewat = belum.slice(boleh);
  for (const x of belum) { const k = kunciHari('lewatiCron', 'satir') + akhiranJam(x), ada = await kvGet(env, k); if (lewat.includes(x)) { if (!ada) await kvPut(env, k, 'ganti', 2 * 86400); } else if (ada === 'ganti') await env.KV.delete(k); }
  if (J.length > 1) { const vs = await semuaVideo(env, 'satir'); for (const v of urutAntrean(vs)) if (bagiJam(v, J, vs)) await kvPut(env, 'video:' + v.id, v); }
  return lewat.map((x) => x.jam);
}
/** Pemilik memindah satu video ke jam lain. */
async function pindahJam(env, id, ke) {
  const v = await kvGet(env, 'video:' + id); if (!v) throw new Error('Video tidak ditemukan: ' + id); if (wadahDari(v) !== 'satir' || !BELUM_TAYANG.includes(v.status)) throw new Error('Jam hanya bisa dipindah sebelum videonya tayang. Daftar di layarmu belum terbaru.');
  const J = jamSatir(await setelan(env)), x = J.find((y) => y.id === String(ke)); if (J.length < 2 || !x) throw new Error('Jam itu sudah tidak ada di Setelan. Daftar di layarmu belum terbaru.');
  v.jamTayang = x.id; v.jamPilihan = true; await simpanVideo(env, v); return x;
}
async function setelan(env) { const s = await kvGet(env, 'setelan', {}); if (!s.kata2 && s.targetKata === 80) s.targetKata = 65; /* bawaan lama -> 22-25 dtk (retensi 23 Des); pilihan yang disimpan sesudahnya dihormati */ if (!s.tempo2 && s.tempo === 1.08) s.tempo = 0.93; /* narator terlalu ngebut (pemilik, 24 Des) */ return { ...SETELAN_BAWAAN, ...s, platform: { ...SETELAN_BAWAAN.platform, ...(s.platform || {}) } }; }

// ====================================================================== GitHub
async function gh(env, jalur, opsi = {}) {
  return fetch('https://api.github.com' + jalur, { ...opsi, headers: { authorization: `Bearer ${env.GH_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': UA, 'x-github-api-version': '2022-11-28', ...(opsi.headers || {}) } });
}
async function picuWorkflow(env, file, inputs) {
  const r = await gh(env, `/repos/${env.GH_REPO}/actions/workflows/${file}/dispatches`, { method: 'POST', body: JSON.stringify({ ref: env.GH_BRANCH || 'main', inputs }) });
  if (!r.ok) throw new Error([401, 403, 404].includes(r.status) ? `GitHub menolak kunci studio (HTTP ${r.status}): GH_TOKEN di Cloudflare kedaluwarsa atau izinnya kurang. Cara memperbarui: https://github.com/${env.GH_REPO}/blob/main/studio-v8/PERAWATAN.md` : `Gagal memicu ${file}: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
}
async function ambilFileRepo(env, jalur) {
  const r = await gh(env, `/repos/${env.GH_REPO}/contents/${jalur}?ref=${env.GH_BRANCH || 'main'}`, { headers: { accept: 'application/vnd.github.raw' } });
  if (!r.ok) throw new Error('file repo ' + jalur + ' HTTP ' + r.status);
  return r.text();
}
/** URL unduh sementara aset rilis (bertanda tangan), untuk pratinjau video di HP. */
/** Repo tempat aset disimpan: aset dari gudang privat membawa "repo" (hanya diterima bila pemiliknya sama), selain itu repo mesin. */
const repoAset = (env, a) => (a && a.repo && /^[\w.-]+\/[\w.-]+$/.test(a.repo) && a.repo.split('/')[0] === String(env.GH_REPO).split('/')[0] ? a.repo : env.GH_REPO);
async function urlAset(env, a) {
  const r = await gh(env, `/repos/${repoAset(env, a)}/releases/assets/${a.id}`, { headers: { accept: 'application/octet-stream' }, redirect: 'manual' });
  return r.headers.get('location');
}
async function hapusAset(env, a) { if (!a || !a.id) return true; try { return [204, 404].includes((await gh(env, `/repos/${repoAset(env, a)}/releases/assets/${a.id}`, { method: 'DELETE' })).status); } catch (e) { return false; } }
/** true bila semua berkasnya sudah tidak ada */
async function hapusBerkas(env, aset) { let ok = true; for (const k of ['mp4', 'jpg', 'json', 'pendek']) ok = (await hapusAset(env, (aset || {})[k])) && ok; return ok; }

// ====================================================================== Telegram
async function tg(env, metode, body) {
  if (!env.TELEGRAM_BOT_TOKEN) return null;
  // Telegram yang putus tidak boleh menghentikan posting dan produksi. Diulang sekali hanya bila Telegram sendiri menolak (429/5xx), supaya pesannya tidak dobel.
  const kirim = () => fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/${metode}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch((e) => { console.warn('[telegram]', metode, e.name); return null; });
  let r = await kirim(); if (r && (r.status === 429 || r.status >= 500)) { await new Promise((s) => setTimeout(s, 3000)); r = await kirim(); }
  return r ? r.json().catch(() => null) : null;
}
const kirimPesan = (env, text, tombol) => tg(env, 'sendMessage', { chat_id: env.TELEGRAM_CHAT_ID, text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: tombol ? { inline_keyboard: tombol } : undefined });

// Tombol di pesan video mengikuti keadaan videonya, juga bila keputusannya diambil di studio. Nomor pesannya dilaporkan produksi (jenis 'pesanbot') dan disimpan di kunci sendiri,
// supaya tidak pernah menimpa catatan video. Pesan yang tidak dikenal atau Telegram yang putus tidak menghentikan apa pun.
const TOMBOL = { tahan: (id) => [{ text: '✋ Tahan', callback_data: 'o:tahan:' + id }], nilai: (id) => [{ text: '👎 Jelek (hapus)', callback_data: 'g:jelek:' + id }, { text: '✅ Terima', callback_data: 'g:terima:' + id }], kata: (text, id) => [{ text, callback_data: 'x:diam:' + id }] };
const papanVideo = (v, lewat = '') => ({ antre: [TOMBOL.kata('✅ Diterima' + lewat, v.id), TOMBOL.tahan(v.id)], memposting: [TOMBOL.kata('📤 Sedang diposting', v.id)], terposting: [TOMBOL.kata('🚀 Sudah tayang', v.id)], gagal_posting: [TOMBOL.kata('❌ Postingnya gagal, lihat di studio', v.id)], dihapus: [TOMBOL.kata('🗑 Sudah dihapus' + lewat, v.id)] }[v.status] || [TOMBOL.nilai(v.id)]);
const gantiPapan = (env, chat, pesan, papan) => tg(env, 'editMessageReplyMarkup', { chat_id: chat, message_id: pesan, reply_markup: { inline_keyboard: papan } });
async function segarkanBot(env, v, lewat) { try { const m = await kvGet(env, 'pesanBot:' + v.id); if (m) await gantiPapan(env, env.TELEGRAM_CHAT_ID, m, papanVideo(v, lewat)); } catch (e) { console.warn('[bot] tombol tidak ikut berubah:', e.message); } }
async function catatPesanBot(env, d) {
  const id = String(d.id || ''), no = Number(d.pesan), v = /^[\w-]{1,80}$/.test(id) && no > 0 ? await kvGet(env, 'video:' + id) : null; if (!v) return { galat: 'video tidak dikenal' };
  const lama = await kvGet(env, 'pesanBot:' + id); await kvPut(env, 'pesanBot:' + id, no, 60 * 86400);
  if (lama && lama !== no) await gantiPapan(env, env.TELEGRAM_CHAT_ID, lama, [TOMBOL.kata('↪️ Sudah ada versi yang lebih baru', id)]);
  if (v.status !== d.status) await gantiPapan(env, env.TELEGRAM_CHAT_ID, no, papanVideo(v)); // keadaannya berubah saat videonya masih dikirim
  return { ok: true };
}

// ====================================================================== berita & skor viral
const KATA_URGENSI = ['anjlok', 'ambruk', 'melonjak', 'naik', 'kenaikan', 'turun', 'viral', 'heboh', 'ricuh', 'rusuh', 'demo', 'protes', 'korupsi', 'ditangkap', 'tersangka', 'darurat', 'krisis', 'mahal', 'langka', 'phk', 'pajak', 'tarif', 'utang', 'skandal', 'bocor', 'gempa', 'banjir', 'kebakaran', 'mogok', 'harga', 'subsidi', 'bbm', 'listrik', 'rupiah', 'bitcoin', 'kripto', 'saham', 'ihsg', 'dpr', 'menteri', 'presiden', 'kebijakan', 'aturan', 'larangan', 'blokir', 'judi', 'pinjol', 'gaji', 'umr', 'bansos'];
// iklan/spam judi & sejenisnya: dibuang total
const POLA_SAMPAH = /\b(slot gacor|gacor|maxwin|rtp live|togel|casino|kasino|bonus new member|daftar akun|link alternatif|scatter hitam|[a-z]*toto)\b/i;
// artikel tips/evergreen & hiburan rutin: bukan bahan satir berita
const POLA_TURUN = /^(cara|tips|begini|simak|ini dia|inilah|daftar|link|jadwal|resep|ramalan|zodiak|kunci jawaban|spesifikasi|harga hp|review|cek)\b|\b(cara (menghilangkan|mengatasi|membuat|daftar|cek)|link download|nonton|streaming|sinopsis|lirik|trailer|kode redeem|promo|diskon)\b/i;
const KATA_TURUN = ['championship', 'voli', 'volleyball', 'sepak bola', 'bulu tangkis', 'badminton', 'basket', 'juara', 'gasak', 'tekuk', 'bungkam', 'taklukkan', 'kalahkan', 'menang', 'imbang', 'final', 'semifinal', 'pemain', 'pelatih', 'transfer', 'stadion', 'laga', 'peresmian', 'meresmikan', 'upacara', 'seremoni', 'hut ke', 'liga', 'klasemen', 'jadwal', 'skor', 'pertandingan', 'vs', 'gol', 'babak', 'piala', 'motogp', 'f1', 'cup', 'clash', 'intercontinental', 'fifa', 'uefa', 'afc', 'premier league', 'serie a', 'la liga', 'timnas', 'striker', 'kiper', 'derbi', 'derby', 'tandang', 'kandang', 'olimpiade', 'sea games', 'zodiak', 'ramalan', 'resep', 'link live', 'streaming', 'cuaca hari ini', 'kunci jawaban', 'promo', 'diskon'];
const KATA_SENSITIF = ['korban', 'tewas', 'meninggal', 'buli', 'bully', 'perundungan', 'pelecehan', 'kekerasan', 'anak', 'bunuh', 'rusuh', 'kerusuhan', 'bencana', 'gempa', 'banjir', 'longsor', 'penculikan', 'sara', 'agama', 'suku', 'pembunuhan'];
const polaKata = (l) => new RegExp(` (?:${l.map((w) => (w.length >= 5 ? w : w + ' ')).join('|')})`), POLA_URGENSI = polaKata(KATA_URGENSI), POLA_KATA_TURUN = polaKata(KATA_TURUN), POLA_SENSITIF = polaKata(KATA_SENSITIF); // satu kali baca untuk seluruh daftar: kata pendek harus utuh, yang 5 huruf ke atas boleh berimbuhan
const STOP = new Set('yang dan di ke dari ini itu untuk dengan pada dalam akan tidak juga ada atau oleh karena jadi bisa sudah saat lebih soal usai jelang hingga para kata buat bagi baru masih'.split(' '));

function token(s) { return String(s).toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w)); }
function jaccard(a, b) { const A = new Set(a), B = new Set(b); let i = 0; for (const x of A) if (B.has(x)) i++; return i / Math.max(1, A.size + B.size - i); }
const POLA_TAG = {}, ambilTag = (s, tag) => { const m = s.match(POLA_TAG[tag] ||= new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`)); return m ? m[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : ''; };
const ENTITAS = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ', hellip: '…', ndash: '–', mdash: '—', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”' };
const bersihHtml = (s) => (!/[<&]/.test(s) ? s : s.replace(/<[^>]+>/g, ' ').replace(/&amp;(?=#?\w+;)/g, '&')
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d))
  .replace(/&([a-z]+);/gi, (m, n) => ENTITAS[n.toLowerCase()] ?? m)).replace(/\s+/g, ' ').trim();
// judul berbahasa Inggris (media luar) tidak cocok untuk kabar satir lokal
const KATA_EN = new Set('the and of is are to for with on in at ahead says said more after how why what new his her their a an as by from will was be has have just into over vs.'.split(' '));
const KATA_ID = new Set('yang dan di ke dari ini itu untuk dengan pada dalam akan tidak juga ada atau oleh karena jadi bisa sudah soal usai jelang hingga para bagi baru masih'.split(' '));
const judulInggris = (j) => { const w = j.toLowerCase().split(/[^a-z.]+/); const en = w.filter((x) => KATA_EN.has(x)).length; const id = w.filter((x) => KATA_ID.has(x)).length; return en >= 2 && en > id; };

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
    // (artikel contoh dari Google Trends tidak lagi tampil sendiri; hanya dipakai menaikkan nilai berita yang topiknya sama)
  const semua0 = mentah.map((b) => { const p = b.judul.lastIndexOf(' - '); const akhiran = p > 20 ? b.judul.slice(p + 3).trim() : ''; const potong = !!akhiran && (b.sumber.startsWith('Google') || akhiran.toLowerCase() === b.sumber.toLowerCase() || akhiran.length <= 22); return { ...b, judul: potong ? b.judul.slice(0, p) : b.judul, sumber: (potong && b.sumber.startsWith('Google') ? akhiran : b.sumber).replace(/ (Ekonomi|Tekno|Bisnis|Finance|Nasional)$/, '') }; }).filter((b) => b.judul && Date.now() - b.waktu < 3 * 86400e3 && !judulInggris(b.judul));
  const semua = semua0.filter((b) => !POLA_SAMPAH.test(b.judul));
  // kelompokkan berita yang membahas hal sama
  const kel = [], punya = new Map(), hit = new Uint16Array(semua.length); // kata -> nomor kelompok: hanya kelompok yang berbagi kata yang dihitung (kemiripan 0,34), hasilnya sama dengan membandingkan semuanya tetapi jauh lebih hemat CPU
  for (const b of semua) {
    const tk = token(b.judul), A = new Set(tk), kena = []; for (const w of A) for (const i of punya.get(w) || []) if (!hit[i]++) kena.push(i);
    let j = -1; for (const i of kena) { if ((j < 0 || i < j) && hit[i] / (A.size + kel[i].K.size - hit[i]) >= 0.34) j = i; hit[i] = 0; } let k = kel[j];
    if (!k) { k = { tk, K: A, item: [], sumber: new Set() }; for (const w of A) if (punya.has(w)) punya.get(w).push(kel.length); else punya.set(w, [kel.length]); kel.push(k); }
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
    for (const t of trenTk) { const hit = t.tk.filter((w) => k.K.has(w)).length; if (!hit) continue; const j = jaccard(k.tk, t.tk); if (j > 0.08 || hit >= 2) { const s = Math.min(40, 12 + Math.log10(t.trafik) * 6) * Math.min(1, hit / 2); if (s > skorTren) { skorTren = s; cocokTren = t.q; } } }
    const sumber = Math.min(30, k.sumber.size * 6 + k.item.length * 2);
    const jam = (Date.now() - Math.max(...k.item.map((i) => i.waktu))) / 3600e3;
    const segar = Math.max(0, 20 - jam * 1.2);
    const urg = POLA_URGENSI.test(teksSemua) ? Math.min(20, KATA_URGENSI.filter(ada).length * 5) : 0;
    const turun = (POLA_KATA_TURUN.test(teksSemua) ? -25 : 0) + (POLA_TURUN.test(wakil.judul.trim()) ? -30 : 0);
    const skor = Math.max(0, Math.round(skorTren + sumber + segar + urg + turun));
    const kunci = token(wakil.judul).slice(0, 6).join('-');
    return { kunci, judul: wakil.judul, link: wakil.link, sumber: [...k.sumber].slice(0, 5), jumlahSumber: k.sumber.size || 1, cuplikan: k.item.slice(0, 4).map((i) => i.judul), jam: Math.round(jam * 10) / 10, tren: cocokTren, skor, rincian: { tren: Math.round(skorTren), sumber, segar: Math.round(segar), urgensi: urg, turun }, sensitif: POLA_SENSITIF.test(teksSemua), dipakai: dipakai.has(kunci) };
  }).filter((b) => b.judul.length > 25).sort((a, b) => b.skor - a.skor).slice(0, 30);
  const hasil = { waktu: Date.now(), daftar, asal, tren: tren.slice(0, 15).map((t) => ({ q: t.judul, trafik: t.trafik })) };
  await kvPut(env, 'berita', hasil);
  return hasil;
}

// ====================================================================== produksi & antrean
/** Ringkasan visual 5 video satir terakhir (templat, latar, kostum, hook) untuk aturan variasi di sutradara. */
async function riwayatVisual(env) {
  const vs = (await semuaVideo(env, 'satir')).filter((v) => (!v.profil || v.profil === 'satir') && (v.visual || v.adegan) && v.status !== 'dihapus').sort((a, b) => Date.parse(b.dibuat) - Date.parse(a.dibuat)).slice(0, 5);
  if (vs.length < 2) return null;
  const vis = (v) => v.visual || { templat: v.adegan || [] };
  const hit = (arr) => arr.reduce((o, k) => ({ ...o, [k]: (o[k] || 0) + 1 }), {});
  return { video: vs.length, templat: hit(vs.flatMap((v) => vis(v).templat || [])), latar: hit(vs.flatMap((v) => vis(v).latar || [])), kostum: hit(vs.flatMap((v) => vis(v).kostum || [])), hook: vs.slice(0, 1).map((v) => (vis(v).templat || [])[0]).filter(Boolean) };
}
/** Bahan perkiraan hari tayang untuk pemilih topik musiman: jam posting dan jumlah video yang mengantre di depannya. */
async function jadwalTayang(env, produk) { const profil = wadahNama(produk), s = profil === 'satir' ? await setelan(env) : await setelanAkun(env, profil), n = (await indeks(env)).filter((e) => e.status === 'antre' && wadahNama(e.profil) === profil).length; return { jam: Number(s.jamPosting), antre: profil === 'satir' ? Math.floor(n / kaliPosting(s)) : n }; }
async function mulaiProduksi(env, topik, asal = 'studio', profil = 'satir', sumber = 'berita', lain = {}) { // lain = { ganti: id video yang digantikan, ideId, setelan } (revisi cerita keluarga)
  // Satu berjalan + dua menunggu (workflow produksi memakai queue: max). Cukup untuk jam 06.00: film Pojok Bersuara yang belum selesai + dua video Satir. Lebih dari itu antreannya terlalu lama, jadi ditolak dengan pesan jelas.
  if ((await jumlahJobJalan(env)) >= 3) throw new Error('Masih ada 3 produksi berjalan atau menunggu. Tunggu salah satunya selesai (10-35 menit), lalu coba lagi.');
  const s = await setelan(env);
  const job = 'j' + Date.now().toString(36);
  const t = { judul: String(topik.judul || '').slice(0, 300), ringkas: String(topik.ringkas || '').slice(0, 600), cuplikan: (topik.cuplikan || []).slice(0, 4), link: topik.link || '', kunci: topik.kunci || '' }; for (const k of KUNCI_TANGGAL) if (topik[k]) t[k] = topik[k]; // Revisi: tanggal pilihan pemilik ikut ke penggantinya
  profil = profil || 'satir'; if (lain.ideId) t.ideId = String(lain.ideId).slice(0, 120);
  const keseharian = sumber === 'keseharian' && profil === 'satir';
  if (!t.judul && profil === 'satir' && !keseharian) throw new Error('Topik kosong');
  if (keseharian) { t.keseharian = true; if (t.judul) for (const k of ['ideId', 'musim']) if (topik[k]) t[k] = topik[k]; } // judul kosong = pipeline memilih ide dari bank; tombol ulang membawa ide dan musim video lamanya
  const seriTgl = 'seriTanggal' in ((AKUN[profil] || {}).bawaan || {}) && (await setelanAkun(env, profil)).seriTanggal === true; // pipeline menahan ide bank yang bentrok dan mengenali episode seri dari repo privat
  const gs = profil === 'senter' ? await giliranSorot(env, topik, t) : null; // Sorot Misteri: solo, series baru, atau bagian series berikutnya
  const rv = profil === 'satir' ? await riwayatVisual(env).catch(() => null) : null;
  const setel = { profil, ...(rv ? { riwayatVisual: rv } : {}), ...(keseharian ? { sumber: 'keseharian', ideDipakai: await kvGet(env, 'khDipakai', []), jadwal: await jadwalTayang(env, profil) } : {}), ...(AKUN[profil] || PRODUK[profil] ? { ideDipakai: await kvGet(env, 'ideDipakai:' + profil, []), jadwal: await jadwalTayang(env, profil), ...(gs ? gs.kirim : {}), ...(PRODUK[profil] ? { ceritaTerakhir: ceritaProduk(await semuaVideo(env), profil) } : {}) } : {}), suara: s.suara, tempo: s.tempo, suasana: s.suasana, targetKata: s.targetKata, volBgm: s.volBgm, bgm: s.bgm, channel: s.channel, channelPendek: s.channelPendek, ...(seriTgl ? { seriTanggal: true } : {}), ...(lain.setelan || {}) };
  // simpan job + indeks DULU, baru picu workflow (laporan pertama dari Actions tidak boleh tertimpa status awal)
  await kvPut(env, 'job:' + job, { job, topik: t, asal, profil, ...(lain.ganti ? { ganti: lain.ganti } : {}), ...(lain.manual ? { manual: lain.manual } : {}), ...(/film-khusus/.test((lain.setelan || {}).naskahFile) ? { batas: 180 } : profil === '3d' ? { batas: 140 } : {}), tahap: 'antri', persen: 1, pesan: 'Menunggu mesin GitHub menyala (±1 menit)', mulai: Date.now(), diubah: Date.now() }, 7 * 86400);
  const jobs = await kvGet(env, 'jobs', []); jobs.unshift(job); await kvPut(env, 'jobs', jobs.slice(0, 25));
  try { await picuWorkflow(env, 'studio-v8-produksi.yml', { job_id: job, topik: JSON.stringify(t), setelan: JSON.stringify(profil === 'satir' && s.hook ? { ...setel, hook: s.hook } : setel) }); } /* hook: bobot jenis pembuka dari belajar mingguan */
  catch (e) { await kvPut(env, 'job:' + job, { job, topik: t, asal, profil, tahap: 'gagal', persen: 0, pesan: 'Gagal memicu mesin: ' + String(e.message).slice(0, 200), mulai: Date.now(), diubah: Date.now() }, 7 * 86400); throw e; }
  if (gs && t.seriId) await tandaiBagian(env, t.seriId, t.seriKe, { status: 'dibuat', job });
  if (t.kunci) { const d = await kvGet(env, 'dipakai', []); if (!d.includes(t.kunci)) { d.unshift(t.kunci); await kvPut(env, 'dipakai', d.slice(0, 300)); } }
  return job;
}

// Indeks ringkas semua video (satu kunci KV) supaya hemat baca: [{id, status, dibuat, prioritas, terposting}]
const BATAS_INDEKS = 300;
const TTL_SELESAI = 120 * 86400; // catatan video terposting/dihapus disimpan 120 hari; yang menunggu/antre tidak kedaluwarsa
async function indeks(env) { return kvGet(env, 'videos', []).then((x) => x.map((e) => (typeof e === 'string' ? { id: e } : e))); }
/** Video lengkap. Menunggu & antre selalu dimuat semua; terposting hanya 40 terbaru per akun. hanya = satu akun saja, supaya kejadian yang mengurus satu akun tidak membaca milik semua akun. */
async function semuaVideo(env, hanya) {
  const idx = await indeks(env);
  const pilih = idx.filter((e) => e.status !== 'dihapus' && (!hanya || wadahNama(e.profil) === hanya));
  const aktif = pilih.filter((e) => !['terposting', 'gagal_posting'].includes(e.status));
  const per = {}, selesai = pilih.filter((e) => ['terposting', 'gagal_posting'].includes(e.status)).filter((e) => { const p = wadahNama(e.profil); per[p] = (per[p] || 0) + 1; return per[p] <= 40; }); // per akun, supaya akun yang rajin tidak menggusur akun lain
  const v = (await Promise.all([...aktif, ...selesai].map((e) => kvGet(env, 'video:' + e.id)))).filter(Boolean); if (v.some((x) => x.tayangIkut)) await bacaGeser(env);
  return v;
}
/** Ringkasan satu video untuk daftar 'videos'. */
function ringkasVideo(v) {
  const tkt = v.hasilPosting && v.hasilPosting.tiktok; const e = { id: v.id, status: v.status, dibuat: v.dibuat, prioritas: v.prioritas || 0, terposting: v.terposting || null, tiktok: tkt && tkt.manual ? (tkt.ok ? 'selesai' : 'menunggu') : null };
  if (profilDari(v) !== 'satir') e.profil = v.profil;
  if (punyaMusim(v)) e.musim = v.musim.selesai; if (bertanggal(v)) e.tayang = v.tayangTanggal || 'manual'; if (v.seriTanggal && v.ideId) e.episode = v.ideId; return e;
}
async function simpanVideo(env, v) {
  const selesai = ['terposting', 'dihapus', 'gagal_posting'].includes(v.status);
  await kvPut(env, 'video:' + v.id, v, selesai ? TTL_SELESAI : undefined);
  const idx = await indeks(env), e = ringkasVideo(v);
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
// ---------------------------------------------------------------------- tanggal tayang
// tayangTanggal (WIB, 'YYYY-MM-DD'; dari naskah atau diisi pemilik) = hanya tayang pada hari itu, didahulukan dari yang lain, dan bukan stok untuk hari lain. tayangManual = hanya lewat tombol Post.
// tayangIkut: 'lebaran' = ikut bergeser bila pemerintah menetapkan hari Lebaran lain (KV 'geserLebaran': -1 atau 1). Tanggal di catatan videonya tidak diubah, jadi geserannya bisa dibatalkan.
const KUNCI_TANGGAL = ['tayangTanggal', 'tayangManual', 'tayangIkut'], BELUM_TAYANG = ['antre', 'menunggu', 'uji_gaya', 'gaya_diterima'];
let GESER = 0; // dibaca ulang dari KV oleh semuaVideo dan aksiVideo setiap ada video yang ikut Lebaran
const bacaGeser = async (env) => { GESER = Number(await kvGet(env, 'geserLebaran', 0)) || 0; };
const tanggalSah = (t) => /^\d{4}-\d\d-\d\d$/.test(t || '') && Number.isFinite(Date.parse(t)) && new Date(Date.parse(t)).toISOString().slice(0, 10) === t;
const tambahHari = (t, n) => new Date(Date.parse(t) + n * 86400e3).toISOString().slice(0, 10);
const tglTayang = (v) => (!tanggalSah(v.tayangTanggal) ? '' : v.tayangIkut === 'lebaran' && GESER ? tambahHari(v.tayangTanggal, GESER) : v.tayangTanggal);
const bertanggal = (v) => !!(v.tayangManual || v.tayangTanggal); // tanggal yang tidak terbaca tetap dianggap bertanggal: menunggu pemilik, bukan tayang sembarang hari
const hariIniTayang = (v) => !v.tayangManual && tglTayang(v) === tanggalWib();
/** Yang ditekan manual diberi kelonggaran 3 hari, karena hari Lebaran baru pasti malam sebelumnya. */
const lewatTanggal = (v) => { const t = tglTayang(v); return !!t && tambahHari(t, v.tayangManual ? 3 : 0) < tanggalWib(); };
const namaTanggal = (t) => { const d = new Date(Date.parse(t)); return `${['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'][d.getUTCDay()]} ${d.getUTCDate()} ${['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][d.getUTCMonth()]}`; };
/** Kenapa video bertanggal tidak boleh diterima otomatis ('' = boleh). */
const alasanTanggal = (v) => (v.tayangTanggal && !tanggalSah(v.tayangTanggal) ? `tanggal tayang tidak terbaca (${String(v.tayangTanggal).slice(0, 20)})` : lewatTanggal(v) ? `tanggal tayangnya (${namaTanggal(tglTayang(v))}) sudah lewat` : '');
/** Sekali sehari mulai jam 07.00: yang tanggalnya lewat kembali ke Menunggu dan dikabari sekali; yang waktunya hari ini diingatkan bila masih butuh pemilik. */
async function jagaTanggal(env) {
  const hari = tanggalWib(), tanda = 'jagaTanggal:' + hari; if (sekarangWib().getUTCHours() < 7 || !(await indeks(env)).some((e) => e.tayang && BELUM_TAYANG.includes(e.status)) || (await kvGet(env, tanda))) return;
  await kvPut(env, tanda, true, 2 * 86400); const vs = (await semuaVideo(env)).filter((v) => bertanggal(v) && BELUM_TAYANG.includes(v.status)), lewat = {};
  for (const v of vs) {
    const t = tglTayang(v), p = wadahDari(v), judul = `<b>${esc(v.judul)}</b>`;
    if (lewatTanggal(v)) { if (v.tanggalLewat === t && v.status !== 'antre') continue; if (v.status === 'antre') { v.status = 'menunggu'; delete v.disetujui; delete v.prioritas; } v.tanggalLewat = t; await simpanVideo(env, v); (lewat[p] = lewat[p] || []).push(`${namaTanggal(t)}: ${judul}`); continue; }
    if (t !== hari) continue;
    const s = p === 'satir' ? await setelan(env) : await setelanAkun(env, p), hidup = p === 'satir' ? s.postingAktif : s.aktif, jamnya = p === 'satir' ? jamVideo(v, jamSatir(s)).jam : s.jamPosting, belum = v.status !== 'antre', terima = belum ? [[{ text: '✅ Terima', callback_data: 'g:terima:' + v.id }]] : undefined;
    if (v.tayangManual) await kirimPesan(env, labelAkun(p) + `📆 <b>Hari ini waktunya, dan video ini menunggu kamu</b>\n${judul}\n${belum ? 'Terima dulu, lalu buka' : 'Buka'} studio → Siap tayang → 📤 Post. Tidak akan tayang sendiri.${v.tayangIkut === 'lebaran' ? '\nKalau Lebarannya bergeser, ubah juga di Siap tayang.' : ''}`, terima);
    else if (belum || !hidup) await kirimPesan(env, labelAkun(p) + `📆 <b>Dijadwalkan tayang hari ini jam ${jamnya}.00, tapi ${belum ? 'belum kamu terima' : 'akunnya belum aktif'}</b>\n${judul}\nLewat hari ini, videonya tidak akan tayang sendiri.`, terima);
  }
  for (const [p, l] of Object.entries(lewat)) await kirimPesan(env, labelAkun(p) + `📆 <b>Tidak jadi tayang, tanggalnya sudah lewat</b>\n${l.join('\n')}\n${l.length > 1 ? 'Semuanya' : 'Videonya'} ada di Menunggu dan tidak akan tayang sendiri. Di studio tekan 📆 untuk memilih tanggal baru atau menjadikannya video biasa.`);
}
/** Post manual atas video lain tidak boleh menghilangkan video yang tanggalnya hari ini. */
async function masihAdaTanggal(env, profil, sudah, J, x) {
  if ((sudah && sudah.cara === 'jadwal') || !(await indeks(env)).some((e) => e.tayang && e.status === 'antre' && wadahNama(e.profil) === profil)) return false;
  const siap = siapPosting(await semuaVideo(env, profil), profil), v = (J ? diJam(siap, J, x) : siap)[0]; return !!v && hariIniTayang(v);
}
/** Pemilik mengisi, mengganti, atau menghapus tanggal dari studio. */
async function aturTanggal(env, id, b) {
  const v = await kvGet(env, 'video:' + id); if (!v) throw new Error('Video tidak ditemukan: ' + id); if (!BELUM_TAYANG.includes(v.status)) throw new Error('Tanggal hanya bisa diatur sebelum videonya tayang. Daftar di layarmu belum terbaru.');
  const vs = await semuaVideo(env), t = String(b.tanggal || ''), hari = tanggalWib(), p = wadahDari(v); delete v.tanggalLewat;
  if (!t && !b.manual) { for (const k of KUNCI_TANGGAL) delete v[k]; await simpanVideo(env, v); return v; }
  if (t) {
    if (!tanggalSah(t)) throw new Error('Tanggalnya tidak terbaca.'); if (t < hari) throw new Error('Tanggal itu sudah lewat.'); if (t > tambahHari(hari, 400)) throw new Error('Tanggal itu terlalu jauh.');
    const s = p === 'satir' ? await setelan(env) : await setelanAkun(env, p), J = p === 'satir' ? jamSatir(s) : [{ id: '1', jam: s.jamPosting }], x = jamVideo(v, J); if (!b.manual && t === hari && sekarangWib().getUTCHours() >= Number(x.jam)) throw new Error(`Jam tayang hari ini (${x.jam}.00) sudah lewat. Pilih besok, atau tekan Post.`);
    const lain = !b.manual && vs.find((w) => w.id !== id && wadahDari(w) === p && (J.length < 2 || jamVideo(w, J).id === x.id) && BELUM_TAYANG.includes(w.status) && !w.tayangManual && tglTayang(w) === t); if (lain) throw new Error(`${namaTanggal(t)} sudah dipakai: ${lain.judul}`);
  }
  if (b.ikut === true && t) v.tayangIkut = 'lebaran'; else if (b.ikut === false || !t) delete v.tayangIkut; if (v.tayangIkut) await bacaGeser(env);
  if (t) v.tayangTanggal = v.tayangIkut === 'lebaran' ? tambahHari(t, -GESER) : t; else delete v.tayangTanggal; // yang ikut Lebaran disimpan sebelum digeser, supaya hasilnya tepat tanggal yang dipilih
  if (b.manual) v.tayangManual = true; else delete v.tayangManual;
  await simpanVideo(env, v); return v;
}
/** Bahan layar studio: { id: { t, teks, manual, lewat, hariIni, bentrok, ikut } }, hanya bila ada video bertanggal. */
function daftarTanggal(vs, J = []) {
  const l = vs.filter((v) => bertanggal(v) && BELUM_TAYANG.includes(v.status)), n = {}, tempat = (v) => wadahDari(v) + (J.length > 1 && wadahDari(v) === 'satir' ? jamVideo(v, J).id + ' ' : ''); for (const v of l) if (!v.tayangManual && tglTayang(v)) { const k = tempat(v) + tglTayang(v); n[k] = (n[k] || 0) + 1; }
  return Object.fromEntries(l.map((v) => { const t = tglTayang(v); return [v.id, { t, teks: t ? namaTanggal(t) : v.tayangTanggal ? 'tanggal tidak terbaca' : '', manual: !!v.tayangManual, lewat: lewatTanggal(v), hariIni: t === tanggalWib(), bentrok: n[tempat(v) + t] > 1 && !v.tayangManual, ikut: v.tayangIkut || '' }]; }));
}

// Musim: pipeline menempel tanda { kunci, mulai, selesai } di data video (pipeline/kalender-musim.js); di sini cukup membandingkan tanggal WIB. musimBebas = pemilik tetap menyetujuinya walau musimnya lewat
const NAMA_MUSIM = { hujan: 'musim hujan', ramadan: 'Ramadan', lebaran: 'mudik dan Lebaran', agustus: 'tujuh belasan', sekolah: 'tahun ajaran baru', akhirtahun: 'akhir tahun', tahunbaru: 'tahun baru' };
const hariLagi = (tgl) => Math.round((Date.parse(String(tgl).slice(0, 10)) - Date.parse(tanggalWib())) / 86400e3);
const punyaMusim = (v) => !!(v.musim && v.musim.selesai && !v.musimBebas && !bertanggal(v)); // tanggal tayang lebih tepat daripada musimnya
const satuSeri = (a, b) => !!(a.seri && b.seri) && (a.seri.id || b.seri.id ? a.seri.id === b.seri.id : a.seri.nama === b.seri.nama); // series otomatis dikenali dari nomornya: dua series bisa kebetulan bernama sama, dan dulu bagian 2 yang baru tayang sebelum bagian 1
const lewatMusim = (v, vs = []) => punyaMusim(v) && hariLagi(v.musim.selesai) < 0 && !(v.seri && v.seri.ke > 1 && vs.some((w) => satuSeri(v, w) && w.seri.ke < v.seri.ke && w.status === 'terposting')); // series yang sudah mulai tayang tidak diputus di tengah
const belumMusim = (v) => punyaMusim(v) && hariLagi(v.musim.mulai) > 3;
/** Musimnya sudah lewat = keluar dari antrean ke Menunggu, dikabari sekali. Dibaca dari indeks saja, jadi murah dijalankan tiap jam. */
async function tahanMusim(env) {
  if (!(await indeks(env)).some((e) => e.status === 'antre' && e.musim && hariLagi(e.musim) < 0)) return;
  const vs = await semuaVideo(env);
  for (const v of vs.filter((x) => x.status === 'antre' && lewatMusim(x, vs))) {
    v.status = 'menunggu'; delete v.disetujui; delete v.prioritas; v.ditahanMusim = tanggalWib(); await simpanVideo(env, v);
    await kirimPesan(env, labelAkun(profilDari(v)) + `🗓️ Tidak diposting karena waktunya sudah lewat (${NAMA_MUSIM[v.musim.kunci] || 'musiman'}):\n<b>${esc(v.judul)}</b>\nVideonya dipindah ke Menunggu. Setujui lagi kalau tetap mau ditayangkan.`);
  }
}
/** Antrean yang benar-benar boleh diposting sekarang (yang musimnya masih lebih dari 3 hari lagi, dan series otomatis yang bagiannya belum lengkap, menunggu dulu). */
const siapPosting = (vs, profil = 'satir') => urutAntrean(vs, profil).filter((v) => (!bertanggal(v) || hariIniTayang(v)) && !belumMusim(v) && !tertahanSeri(v, vs));
/** berita Satir lebih dari 2 hari: orang sudah lupa, keseharian didahulukan */
const beritaBasi = (v, kini = Date.now()) => kini - Date.parse(v.dibuat) > 2 * 86400e3;
function urutAntrean(vs, profil = 'satir') {
  const tgl = vs.filter((v) => v.status === 'antre' && wadahDari(v) === profil && bertanggal(v)).sort((a, b) => (tglTayang(a) || '9').localeCompare(tglTayang(b) || '9') || Date.parse(a.dibuat) - Date.parse(b.dibuat));
  if (tgl.length) return [...tgl.filter(hariIniTayang), ...urutAntrean(vs.filter((v) => !tgl.includes(v)), profil), ...tgl.filter((v) => !hariIniTayang(v))]; // tanggal hari ini paling depan; hari lain di bawah, tidak ikut antre
  // urutan: yang diutamakan, yang musimnya habis dalam 2 minggu, lalu BERITA yang masih segar (terbaru dulu: dibuat pagi, tayang malam itu juga), yang musimnya masih lama berjalan, keseharian/stok biasa (paling lama menunggu dulu), berita yang sudah lewat 2 hari, yang musimnya belum mulai
  const jenis = (v) => (punyaMusim(v) ? (hariLagi(v.musim.mulai) > 0 ? 2 : hariLagi(v.musim.selesai) <= 14 ? -1 : 0.5) : v.sumber === 'keseharian' || profilDari(v) !== 'satir' ? 1 : beritaBasi(v) ? 1.5 : 0); // hanya berita Satir yang cepat basi
  const berita = (v) => [0, 1.5].includes(jenis(v)); // sesama berita: yang terbaru dulu
  const urut = vs.filter((v) => v.status === 'antre' && wadahDari(v) === profil && !lewatMusim(v, vs)).sort((a, b) => (b.prioritas || 0) - (a.prioritas || 0) || jenis(a) - jenis(b) || (berita(a) ? -1 : 1) * (Date.parse(a.dibuat) - Date.parse(b.dibuat)));
  if (!urut.some((v) => v.seri)) return urut;
  // series: bagian berikutnya tepat sesudah bagian sebelumnya; bagian yang pendahulunya belum tayang dan tidak ada di antrean ditahan dulu
  const sama = (v, w) => satuSeri(v, w) && w.seri.ke === v.seri.ke - 1; const hasil = [], sisa = [];
  const depan = urut.filter((v) => v.seri && v.seri.ke > 1 && vs.some((w) => sama(v, w) && w.status === 'terposting')); hasil.push(...depan);
  for (const v of urut) { if (depan.includes(v)) continue; if (v.seri && v.seri.ke > 1) sisa.push(v); else hasil.push(v); }
  sisa.sort((a, b) => a.seri.ke - b.seri.ke).forEach((v) => { const i = hasil.findIndex((w) => sama(v, w)); if (i >= 0) hasil.splice(i + 1, 0, v); });
  return hasil;
}

/**
 * Berita atau keseharian untuk produksi otomatis berikutnya.
 * - tidak ada berita layak → keseharian
 * - porsi (30/50/70%) dijaga dari 6 video terakhir; berita panas (skor tinggi) didahulukan
 * - paling banyak 2 berita berturut-turut, sesudah itu keseharian walau beritanya panas
 * - bila tidak ada keseharian dalam 3 hari terakhir (dan sudah ada riwayat) → paksa keseharian
 * riwayat: video terbaru dulu, tiap item { sumber, dibuat }.
 */
function pilihSumber({ porsi = 50, riwayat = [], adaBerita = true, beritaPanas = false, kini = Date.now() }) {
  if (!adaBerita) return 'keseharian';
  const terakhir = riwayat.slice(0, 6);
  const adaKh3Hari = riwayat.some((v) => v.sumber === 'keseharian' && kini - Date.parse(v.dibuat) < 3 * 86400e3);
  if (riwayat.length && !adaKh3Hari) return 'keseharian';
  if (terakhir.length >= 2 && terakhir.slice(0, 2).every((v) => v.sumber !== 'keseharian')) return 'keseharian';
  if (beritaPanas) return 'berita';
  const rasio = terakhir.length ? terakhir.filter((v) => v.sumber === 'keseharian').length / terakhir.length : 0;
  return rasio < porsi / 100 ? 'keseharian' : 'berita';
}
const hitungStatus = (idx) => ({ ...['menunggu', 'antre', 'memposting', 'terposting'].reduce((o, k) => ({ ...o, [k]: idx.filter((v) => v.status === k).length }), {}), tiktokMenunggu: idx.filter((v) => v.status === 'terposting' && v.tiktok === 'menunggu').length, hidup: idx.filter((v) => v.status !== 'dihapus').length });

/** Bersih-bersih harian: file video di gudang dihapus 14 hari setelah terposting; data dihapus dibuang dari indeks setelah 7 hari. */
async function bersihGudang(env) {
  const idx = await indeks(env); const kini = Date.now(); let hapusFile = 0;
  for (const e of idx) {
    if (e.status !== 'terposting' || e.bersih || !e.terposting || kini - Date.parse(e.terposting) < 14 * 86400e3) continue;
    if (hapusFile >= 12) break; // Cloudflare gratis: 50 permintaan keluar sekali jalan; sisanya malam berikutnya
    const v = await kvGet(env, 'video:' + e.id);
    if (v && v.aset) { hapusFile++; if (!(await hapusBerkas(env, v.aset))) continue; /* GitHub menolak: dicoba lagi besok, jangan dicatat terhapus */ v.asetDihapus = new Date().toISOString(); delete v.aset; await kvPut(env, 'video:' + v.id, v, TTL_SELESAI); }
    e.bersih = true;
  }
  // yang belum tayang disamakan lagi dengan catatannya: versi lama (sesudah mundur, lalu maju lagi) menulis daftar tanpa tanggal, musim, dan nomor episode; tanpa nomornya, episode seri dibuat dua kali
  await Promise.all(idx.map(async (e, i) => { if (!BELUM_TAYANG.includes(e.status)) return; const v = await kvGet(env, 'video:' + e.id); if (v && v.status === e.status) idx[i] = ringkasVideo(v); }));
  const sisa = idx.filter((e) => !(e.status === 'dihapus' && e.dibuat && kini - Date.parse(e.dibuat) > 7 * 86400e3));
  await kvPut(env, 'videos', sisa);
  return hapusFile;
}

/**
 * Revisi cerita keluarga (mesin film). Naskah otomatis: ditulis ulang dari ide yang sama. Naskah jadi dari berkas: suara dan gambarnya dibuat ulang.
 * Video lama TIDAK disentuh; baru dihapus oleh terimaLapor sesudah penggantinya benar-benar jadi.
 */
async function ulangFilm(env, v, asal) {
  if (['terposting', 'memposting', 'dihapus'].includes(v.status)) throw new Error('Video ini sudah tidak bisa direvisi.');
  const j = v.revisi && (await kvGet(env, 'job:' + v.revisi)); if (j && await jobHidup(env, j)) throw new Error('Versi baru video ini sedang dibuat. Tunggu selesai dulu.');
  const berkas = /^contoh\/[\w.-]+\.json$/.test(v.naskahFile || '') ? v.naskahFile : '', tp = v.topik || {};
  const st = !!v.seriTanggal; // episode seri: hanya id-nya yang dikirim, judul dan isinya tidak lewat catatan Actions yang terbuka
  const job = await mulaiProduksi(env, { judul: st ? '' : tp.judul || v.judul, ringkas: st ? '' : tp.ringkas || '', ...Object.fromEntries(KUNCI_TANGGAL.map((k) => [k, v[k]])) }, asal, '3d', 'berita', { ...(v.manual ? { manual: v.manual } : {}), ganti: v.id, ideId: v.ideId || tp.ideId, setelan: st ? { seriTanggal: true, ...(berkas ? { naskahFile: berkas } : { ulang: true }) } : berkas ? { naskahFile: berkas } : { ulangDari: String(v.judul || '').slice(0, 120) } });
  v.revisi = job; await kvPut(env, 'video:' + v.id, v); return { v, job };
}
/** Revisi video dari tulisan pemilik: naskah yang sama persis, suara dan gambarnya dibuat ulang. Video lama menunggu penggantinya jadi. */
async function ulangTulisan(env, v, asal) {
  const j = v.revisi && (await kvGet(env, 'job:' + v.revisi)); if (j && await jobHidup(env, j)) throw new Error('Versi baru video ini sedang dibuat. Tunggu selesai dulu.');
  const t = await bacaTulisan(env, v.tulisan); if (!t) throw new Error('Naskahnya sudah tidak tersimpan, jadi tidak bisa dibuat ulang.'); if (t.status === 'dibuat') throw new Error('Videonya sedang dibuat dari naskah ini. Tunggu selesai dulu.');
  const job = await jalankanTulisan(env, t, 'buat', asal, { ganti: v.id, tanggal: Object.fromEntries(KUNCI_TANGGAL.filter((k) => v[k]).map((k) => [k, v[k]])) /* tanggal di videonya yang berlaku, bukan yang di naskah */ }); v.revisi = job; await kvPut(env, 'video:' + v.id, v); return { v, job };
}
/** pengganti sudah jadi: video lama yang belum tayang dihapus */
async function gantiVideoLama(env, id, baru) {
  const v = await kvGet(env, 'video:' + id); if (!v || v.id === baru || ['terposting', 'memposting', 'gagal_posting', 'dihapus'].includes(v.status)) return;
  v.status = 'dihapus'; v.digantiOleh = baru; await hapusBerkas(env, v.aset); await simpanVideo(env, v);
}

async function aksiVideo(env, id, aksi, asal = 'studio') {
  const v = await kvGet(env, 'video:' + id); if (!v) throw new Error('Video tidak ditemukan: ' + id);
  if (['setujui', 'utamakan', 'post', 'ulang', 'hapus'].includes(aksi) && ['memposting', 'terposting', ...(aksi === 'hapus' ? [] : ['dihapus'])].includes(v.status)) throw new Error({ memposting: 'Video ini sedang diposting.', terposting: 'Video ini sudah tayang.', dihapus: 'Video ini sudah dihapus.' }[v.status] + ' Daftar di layarmu belum terbaru.'); // layar lama: menyetujui yang sudah tayang = besok tayang lagi (dobel)
  if (aksi === 'hapus' && v.status === 'dihapus') { await hapusBerkas(env, v.aset); return { v, sudah: true }; } // ditekan dua kali: berkas yang tadi gagal terhapus dicoba lagi, selain itu tidak ada akibat apa pun
  if (v.tayangIkut) await bacaGeser(env); if (['setujui', 'utamakan'].includes(aksi) && alasanTanggal(v)) throw new Error(`Belum bisa diterima: ${alasanTanggal(v)}. Di studio tekan 📆 untuk memilih tanggal baru atau menjadikannya video biasa.`); // tidak pernah tayang diam-diam di hari lain
  if (['setujui', 'utamakan', 'post'].includes(aksi)) { await wajibPunyaAkun(env, v, aksi !== 'post'); if (asal !== 'otomatis' && lewatMusim(v)) v.musimBebas = true; } // pemilik tahu musimnya lewat dan tetap mau
  if (aksi === 'ulang' && v.tulisan) return ulangTulisan(env, v, asal);
  if (aksi === 'ulang' && v.profil === '3d' && v.film) return ulangFilm(env, v, asal);
  if (aksi === 'ulang' && ['3d', 'satir_cerita'].includes(v.profil)) throw new Error('Revisi otomatis untuk cerita ini belum siap. Tulis perbaikannya di chat Claude.'); // penulis lamanya akan membuat video yang sama sekali lain
  if (['setujui', 'utamakan'].includes(aksi) && wadahDari(v) === 'satir') { const J = jamSatir(await setelan(env)); if (J.length > 1) bagiJam(v, J, await semuaVideo(env, 'satir')); }
  if (aksi === 'setujui') { v.status = 'antre'; v.disetujui = new Date().toISOString(); }
  else if (aksi === 'utamakan') { v.status = 'antre'; v.prioritas = Date.now(); }
  else if (aksi === 'tahan') { if (v.status !== 'antre') throw new Error('Video ini sudah tidak ada di Siap tayang.'); v.status = 'menunggu'; delete v.disetujui; delete v.prioritas; } // kembali ke Menunggu, berkas tetap
  else if (aksi === 'hapus') { v.status = 'dihapus'; v.dihapusPada = new Date().toISOString(); v.dihapusLewat = asal === 'telegram' ? 'bot' : 'studio'; await hapusBerkas(env, v.aset); }
  else if (aksi === 'ulang') { const job = await mulaiProduksi(env, { ...(v.topik || { judul: v.judul }), ...Object.fromEntries(KUNCI_TANGGAL.map((k) => [k, v[k]])) }, asal, v.profil || 'satir', v.sumber === 'keseharian' ? 'keseharian' : 'berita', v.manual ? { manual: v.manual } : {}); /* produksi baru dipastikan jalan DULU, baru video lama dihapus */ v.status = 'dihapus'; await hapusBerkas(env, v.aset); await simpanVideo(env, v); return { v, job }; }
  else if (aksi === 'tiktok_selesai') { v.hasilPosting = v.hasilPosting || {}; v.hasilPosting.tiktok = { ok: true, manual: true, pesan: 'diunggah manual', waktu: new Date().toISOString() }; }
  else if (aksi === 'tiktok_batal') { v.hasilPosting = v.hasilPosting || {}; v.hasilPosting.tiktok = { ok: false, manual: true, pesan: 'menunggu unggah manual' }; }
  else if (aksi === 'post') { if (seriOtomatis(v) && tertahanSeri(v, await semuaVideo(env).then((x) => x.map((w) => (w.id === v.id ? { ...w, status: 'antre' } : w))))) throw new Error('Bagian lain dari series ini belum jadi atau belum kamu terima. Series tayang sesudah semua bagiannya siap.'); const x = wadahDari(v) === 'satir' ? jamVideo(v, jamSatir(await setelan(env))) : null, lw = kunciHari('lewatiCron', wadahDari(v)) + akhiranJam(x); await kvPut(env, lw, true, 2 * 86400); try { return { v: await posting(env, v, 'manual', x) }; } catch (e) { await env.KV.delete(lw); throw e; } } // gagal: jadwal malam ini tetap jalan
  else throw new Error('Aksi tidak dikenal');
  await simpanVideo(env, v); if (seriOtomatis(v) && ['setujui', 'utamakan', 'hapus'].includes(aksi)) await seriBerubah(env, v, aksi);
  return { v };
}

async function posting(env, v, cara, x) { // x = jam tayangnya (jamSatir), hanya bila Satir tayang lebih dari sekali
  // cegah posting ganda (tombol ditekan dua kali / cron + tombol): baca status terbaru; sedang diposting (<20 menit) atau sudah terposting = tolak
  const baru = await kvGet(env, 'video:' + v.id);
  if (baru && baru.status === 'terposting') throw new Error('Video ini sudah terposting.');
  if (baru && baru.status === 'memposting' && baru.mulaiPosting && Date.now() - Date.parse(baru.mulaiPosting) < 20 * 60000) throw new Error('Video ini sedang diposting. Tunggu selesai (maks 20 menit).');
  const profil = wadahDari(v); await wajibPunyaAkun(env, v);
  if (profil !== 'satir' && !(await env.KV.get(kunciYt(profil)))) throw new Error(`YouTube ${AKUN[profil].nama} belum dihubungkan (Setelan > ${AKUN[profil].nama})`);
  const s = profil === 'satir' ? await setelan(env) : await setelanAkun(env, profil);
  const asal = v.status === 'memposting' ? 'gagal_posting' : v.status; v.status = 'memposting'; v.mulaiPosting = new Date().toISOString(); v.caraPosting = cara; v.klaimWorkflow = null; if (akhiranJam(x)) v.jamDipakai = x.id; else delete v.jamDipakai;
  await simpanVideo(env, v);
  try { await picuWorkflow(env, 'studio-v8-posting.yml', { video_id: v.id, platform: JSON.stringify(s.platform), privasi: s.privasiYoutube || 'public' }); }
  catch (e) { v.status = asal; delete v.mulaiPosting; await simpanVideo(env, v); if (cara === 'jadwal') await kvPut(env, kunciHari('ulangPosting', profil) + akhiranJam(x), true, 86400); throw e; } // tidak ada yang berjalan: video kembali ke tempatnya, jadwal mencoba lagi tiap jam (waktunyaPosting)
  await kvPut(env, kunciHari('posting', profil) + akhiranJam(x), { id: v.id, cara, waktu: Date.now() }, 3 * 86400);
  return v;
}

/** Jam tayang, atau sampai 3 jam sesudahnya bila GitHub tadi menolak pemicunya. */
const waktunyaPosting = async (env, s, profil, jam, x) => { const j = Number(x ? x.jam : s.jamPosting); return jam === j || (jam > j && jam <= j + 3 && !!(await kvGet(env, kunciHari('ulangPosting', profil) + akhiranJam(x)))); };
/** Kabar batal hanya pada percobaan pertama dan terakhir, supaya tidak membanjiri. */
const kabarBatal = (s, jam, e) => { const j = Number(s.jamPosting), akhir = jam >= Math.min(23, j + 3); return jam !== j && !akhir ? null : (akhir ? 'Hari ini tidak jadi tayang. ' : /GitHub|memicu/.test(e.message) ? 'Dicoba lagi otomatis tiap jam, paling banyak 3 kali. ' : '') + 'Videonya tetap di antrean.'; };

// ====================================================================== autopilot
/** Pemeriksaan otomatis sebelum video boleh diterima sendiri. Kembali { ok, alasan }. */
function lolosMutu(v) {
  const a = [];
  if (v.profil && v.profil !== 'satir') a.push('bukan gaya satir');
  if (v.sensitif) a.push('topik sensitif');
  if (!(v.durasi >= 15 && v.durasi <= 60)) a.push('durasi ' + v.durasi + ' dtk di luar 15-60');
  if (!v.mutu) a.push('tanpa data jadwal suara');
  else {
    if (v.mutu.jumlahKalimat < 5) a.push('kalimat terlalu sedikit');
    if (v.mutu.simpang > 0.41) a.push('jadwal suara tidak rata (simpang ' + v.mutu.simpang + ')');
    if (v.mutu.sinkron && !v.mutu.sinkron.ok) a.push((v.mutu.sinkron.diperiksa ? 'suara tidak singkron: ' : 'singkron belum terperiksa: ') + String(v.mutu.sinkron.alasan || '').slice(0, 140));
  }
  if ((v.catatan || []).some((c) => /bahasa masih berat|gagal/i.test(String(c)))) a.push('catatan naskah: ' + (v.catatan || []).filter((c) => /bahasa masih berat|gagal/i.test(String(c))).join('; ').slice(0, 120));
  return { ok: a.length === 0, alasan: a.join('; ') };
}
// Produksi yang lama diam belum tentu mati: yang antre di GitHub tidak pernah melapor (satu film Pojok Bersuara memakan ±35 menit di depannya), dan laporan mesin bisa tidak sampai.
// Sampai 40 menit dianggap hidup tanpa bertanya. Sesudah itu GitHub yang menentukan. GitHub tidak bisa ditanya: yang antre ditunggu 150 menit, yang sudah berjalan 90 menit (batas mesinnya; episode khusus 180, batas). Lewat 6 jam tidak pernah ditunggu.
const DIAM_WAJAR = 40, DIAM_MATI = 360, tamat = (j) => ['selesai', 'gagal'].includes(j.tahap), diamJob = (j) => (Date.now() - (j.diubah || j.mulai || 0)) / 60e3; // menit
let RUNS = {}; // daftar run terakhir dari GitHub, hanya untuk satu panggilan Worker (env yang sama) dan paling lama semenit
/** 'hidup' = berjalan atau antre di GitHub, 'mati' = sudah berakhir, '' = tidak diketahui. Dikenali dari judul run (run-name di studio-v8-produksi.yml). */
async function tanyaRun(env, id) {
  if (RUNS.env !== env || Math.abs(Date.now() - RUNS.waktu) > 60e3) { const b = await gh(env, `/repos/${env.GH_REPO}/actions/workflows/studio-v8-produksi.yml/runs?event=workflow_dispatch&per_page=50`).then((r) => (r.ok ? r.json() : {})).catch(() => ({})); RUNS = { env, waktu: Date.now(), daftar: b.workflow_runs || [] }; }
  const x = RUNS.daftar.find((r) => r.display_title === 'Produksi ' + id); return !x ? '' : x.status !== 'completed' || Date.now() - Date.parse(x.updated_at) < 5 * 60e3 ? 'hidup' : 'mati'; // baru saja berakhir: laporan terakhirnya mungkin sedang dicatat
}
async function jobHidup(env, j) {
  if (!j || tamat(j)) return false; const m = diamJob(j); if (m < DIAM_WAJAR) return true; if (m >= DIAM_MATI) return false;
  const k = await tanyaRun(env, j.job); return k ? k === 'hidup' : m < (j.tahap === 'antri' ? 150 : j.batas || 90);
}
/** Jumlah produksi semua akun yang masih jalan atau menunggu giliran. */
async function jumlahJobJalan(env) {
  const js = await Promise.all((await kvGet(env, 'jobs', [])).slice(0, 8).map((id) => kvGet(env, 'job:' + id))); let n = 0;
  for (const j of js) if (await jobHidup(env, j)) n++; return n;
}
/** Job produksi SATU akun (semua produknya) atau satu produk yang masih jalan atau antre (jobHidup), dan apakah job terbarunya gagal. Akun lain tidak ikut dihitung: kuncinya berbeda. */
async function keadaanJob(env, profil = 'satir') {
  const ids = (await kvGet(env, 'jobs', [])).slice(0, 8); let jalan = 0, gagalTerbaru = false, pesanGagal = '', pertama = true; const episode = [];
  for (let i = 0; i < ids.length; i++) {
    const j = await kvGet(env, 'job:' + ids[i]); if (!j || ![j.profil || 'satir', wadahNama(j.profil)].includes(profil)) continue;
    if (await jobHidup(env, j)) { jalan++; if ((j.topik || {}).ideId) episode.push(j.topik.ideId); }
    if (pertama && j.tahap === 'gagal') { gagalTerbaru = true; pesanGagal = j.pesan || ''; }
    pertama = false;
  }
  return { jalan, gagalTerbaru, pesanGagal, episode };
}
const hitungStok = (vs, profil = 'satir') => siapPosting(vs, profil).filter((v) => !bertanggal(v)).length; // hanya yang benar-benar bisa tayang sekarang: bukan bagian series yang tertahan, bukan yang musimnya belum mulai, bukan yang punya tanggal sendiri
/** Bagian series yang tidak akan tayang sendiri, dengan caranya: tulisan tangan yang pendahulunya hilang, atau series otomatis yang salah satu bagiannya gagal diposting. Yang bagiannya memang belum lengkap diurus bagianGagal/seriBerubah. */
const kabarTertahan = (vs, profil) => {
  const u = urutAntrean(vs, profil), milik = vs.filter((v) => v.seri && wadahDari(v) === profil), n = milik.filter((v) => v.status === 'antre' && !seriOtomatis(v) && !lewatMusim(v, vs) && !u.includes(v)).length;
  const g = milik.find((w) => seriOtomatis(w) && w.status === 'gagal_posting' && milik.some((v) => v.status === 'antre' && v.seri.id === w.seri.id));
  return (n ? `\n🧩 ${n} bagian series tertahan karena bagian sebelumnya belum tayang. Di studio: tekan Post pada bagian itu, atau hapus.` : '') + (g ? `\n🧩 Series <b>${esc(g.seri.nama)}</b> tertahan karena bagian ${g.seri.ke} gagal diposting. Di studio: Antrean → Terposting → ↻ Coba lagi pada bagian itu.` : '');
};

/** Pemeriksa mutu semua produk selain Satir harian. Longgar pada irama suara (cerita memang naik turun), ketat pada durasi, waktu subtitle, dan sisa masalah naskah. */
function lolosMutuAkun(v) {
  const p = profilDari(v), a = [], [d0, d1] = (v.film && (AKUN[p] || {}).durasiFilm) || (PRODUK[p] || AKUN[p] || {}).durasi || [15, 90], m = v.mutu;
  if (v.sensitif) a.push('topik sensitif');
  if (!(v.durasi >= d0 && v.durasi <= d1)) a.push(`durasi ${v.durasi} dtk di luar ${d0}-${d1}`);
  if (!m) a.push('tanpa data mutu'); else { if (m.jumlahKalimat < 6) a.push('kalimat terlalu sedikit'); if (!m.sinkron || !m.sinkron.ok) a.push('waktu subtitle meragukan: ' + String((m.sinkron || {}).alasan || 'belum terperiksa').slice(0, 140)); }
  const sisa = (v.catatan || []).map(String).filter((c) => /^sisa:|gagal|belum lolos|melenceng|bocor|pembaca/i.test(c)); if (sisa.length) a.push('naskah: ' + sisa.join('; ').slice(0, 160));
  return { ok: a.length === 0, alasan: a.join('; ') };
}
const targetAkun = (s) => Math.min(30, Math.max(1, Number(s.targetStok) || 3));
/** Produksi harian akun selain Satir: satu video per hari, berhenti sendiri bila stok sudah mencapai target. */
async function produksiAkun(env, profil, jam) {
  const s = await setelanAkun(env, profil); if (!s.autopilot) return; if (jam === (Number(s.jamProduksi) + 4) % 24) return kejarStok(env, profil, s); if (jam !== Number(s.jamProduksi)) { const a = AKUN[profil] || {}; return jam === a.jamSusulan ? kejarStok(env, profil, s, 'susulan') : jam === a.jamMalam ? kejarStok(env, profil, s, 'malam') : undefined; }
  const tanda = kunciHari('otomatis', profil); if (await kvGet(env, tanda)) return; await kvPut(env, tanda, true, 2 * 86400);
  const a = AKUN[profil], vs = await semuaVideo(env, profil), stok = hitungStok(vs, profil), kj = await keadaanJob(env, profil), target = targetAkun(s);
  if (s.seriTanggal && (await pagiSeri(env, profil, s, vs, kj))) return;
  const sr = profil === 'senter' ? (await kvGet(env, 'seriSorot', [])).find((x) => x.status === 'jalan') : null; // series yang sudah mulai dibuat diselesaikan dulu walau stok cukup
  if (!sr && stok + kj.jalan >= target) { await kirimPesan(env, `🤖 ${a.ikon} <b>${a.nama}</b>: stok ${stok}/${target}, cukup. Hari ini tidak membuat video.`); return; }
  const { kurang, T } = profil === 'senter' && !sr && !s.kejar ? await stokSeries(env, waktunyaSeries(vs, s)) : {}, tunggu = kurang ? ` Series ${T ? `<b>${esc(T.nama)}</b>` : 'berikutnya'} menunggu ada ${kurang} video di Siap tayang.` : ''; // tanpa Kejar stok, stok yang tipis tidak naik sendiri: pemilik perlu tahu
  await mulaiProduksi(env, { judul: '' }, 'autopilot', profil); await kirimPesan(env, `🤖 ${a.ikon} <b>${a.nama}</b> ${sr ? `melanjutkan series <b>${esc(sr.nama)}</b>` : 'membuat video baru'}. Stok ${stok}/${target}.${s.aktif ? '' : ' Posting hariannya mati, jadi videonya ditabung dulu.'}${tunggu}`);
}
/**
 * "Kejar stok" (disetujui pemilik 25 Des 2026): satu video tambahan, empat jam sesudah jam produksi, bila stoknya masih di bawah target. Membuat satu dan menayangkan satu sehari berarti
 * satu kegagalan tidak pernah terkejar. susulan = sekali lagi pada sore hari (jamSusulan, sesudah kuota gratis Gemini pulih pukul 15.00), hanya bila video terakhir akun itu hari ini gagal: server ramai atau kuota habis di pagi hari tidak membuat harinya kosong. 'malam' = sekali lagi sesudah posting (jamMalam), bila yang sore pun gagal karena server ramai (29 Des 2026: pagi dan sore dua-duanya kena 503); gagal karena kuota tidak diulang malam itu, kuotanya baru pulih besok sore. Paling banyak sekali sehari, hanya bila mesin sedang kosong, dan tidak sesudah gagal karena kuota. Episode seri yang tertinggal (tayang paling lama dua hari lagi) didahulukan.
 */
async function kejarStok(env, profil, s, susulan = '') {
  const tanda = kunciHari(susulan || 'kejar', profil), a = AKUN[profil], target = targetAkun(s); if (!s.kejar || (await kvGet(env, tanda)) || (!susulan && (await jumlahJobJalan(env)))) return;
  const vs = await semuaVideo(env, profil), stok = hitungStok(vs, profil), kj = await keadaanJob(env, profil); if (susulan ? !kj.gagalTerbaru || kj.jalan || !(await kvGet(env, kunciHari('otomatis', profil))) || (susulan === 'malam' && /kuota|habis/i.test(kj.pesanGagal)) : kj.gagalTerbaru && /kuota|habis/i.test(kj.pesanGagal)) return;
  const D = s.seriTanggal ? await bacaSeri(env, profil) : null, e = D && (await seriJatuhTempo(env, profil, s, D, vs, kj, JARAK_SERI - 1))[0]; if (!e && stok >= target) return;
  await kvPut(env, tanda, true, 2 * 86400); if (e && (e.tgl !== tanggalWib() || siapPosting(vs, profil).length)) return buatSeri(env, profil, D, e, 'mengejar seri: '); // episode untuk malam ini yang belum jadi juga sudah gagal berkali-kali: kesempatan terakhir dipakai video biasa supaya malamnya tidak kosong
  await mulaiProduksi(env, { judul: '' }, 'autopilot', profil); await kirimPesan(env, `🤖 ${a.ikon} <b>${a.nama}</b> ${susulan ? 'mencoba lagi, karena yang tadi gagal' : 'mengejar stok: satu video tambahan hari ini'}. Stok ${stok}/${target}.`);
}

// ---------------------------------------------------------------------- seri bertanggal (hitung mundur Lebaran); sakelar per akun, bawaan mati
// Daftarnya stok/bertanggal.json di repo privat, dibaca sekali sehari pada jam produksi, hanya bila sakelarnya menyala. Worker cuma memegang id, hari, dan nama berkas; isi ceritanya diambil pipeline
// (pipeline/seri-tanggal.js) supaya tidak lewat di Actions yang terbuka. Kegagalan tidak dicatat: episode yang jatuh tempo dan belum punya video terpilih lagi pada kesempatan berikutnya.
const JARAK_SERI = 3, kunciSeri = (profil) => 'seriTanggal:' + profil, repoGudang = (env) => env.GUDANG_REPO || String(env.GH_REPO).split('/')[0] + '/studio-gudang';
function susunSeri(j, profil) {
  const d = ((j || {}).akun || {})[profil]; if (!d || !tanggalSah(d.acuan) || !Array.isArray(d.episode)) throw new Error('isinya tidak lengkap'); const id = new Set(), hari = new Set();
  const episode = d.episode.filter((e) => e && /^[\w-]{3,40}$/.test(e.id || '') && Number.isInteger(e.hari) && Math.abs(e.hari) <= 90 && (!e.naskah || /^contoh\/[\w.-]+\.json$/.test(e.naskah)) && !id.has(e.id) && !hari.has(e.hari) && id.add(e.id) && hari.add(e.hari)).sort((a, b) => a.hari - b.hari);
  return { acuan: d.acuan, ikut: d.ikut === 'lebaran' ? 'lebaran' : '', abai: d.episode.length - episode.length, episode: episode.map((e) => ({ id: e.id, hari: e.hari, ...(e.naskah ? { naskah: e.naskah } : {}), ...(e.manual ? { manual: true } : {}), ...(e.butuhNaskah && !e.naskah ? { tunggu: true } : {}) })) };
}
/** Daftar satu akun. segar = baca ulang dari GitHub; bila gagal dipakai salinan terakhir di KV, dan pemilik dikabari sekali sampai terbaca lagi. */
async function bacaSeri(env, profil, segar) {
  const lama = await kvGet(env, kunciSeri(profil)); if (!segar) return lama; const hari = tanggalWib(); let D, galat = '';
  try { const r = await gh(env, `/repos/${repoGudang(env)}/contents/stok/bertanggal.json`, { headers: { accept: 'application/vnd.github.raw' } }); if (!r.ok) throw new Error('HTTP ' + r.status); D = { ...susunSeri(await r.json().catch(() => null), profil), dibaca: hari }; }
  catch (e) { galat = String(e.message).slice(0, 80); D = { ...(lama || { episode: [] }), galat }; }
  D.sejak = (lama || {}).sejak || hari; await kvPut(env, kunciSeri(profil), D); const a = AKUN[profil];
  if (galat && !(lama || {}).galat) await kirimPesan(env, `⚠️ ${a.ikon} <b>${a.nama}</b>: daftar seri bertanggal tidak terbaca (${esc(galat)}). ${D.episode.length ? `Dipakai salinan ${namaTanggal(D.dibaca)}, seri tetap jalan.` : 'Selama itu yang dibuat video biasa.'} Kalau serinya memang sudah selesai, matikan “Seri bertanggal” di Setelan.`);
  return D;
}
/** Semua episode dengan tanggal tayangnya: asli = sebelum digeser (yang disimpan di video), tgl = yang berlaku; ada = pernah punya video. Yang dihapus pemilik ikut dihitung ada, jadi tidak dibuat lagi. */
async function jadwalSeri(env, D) {
  if (D.ikut) await bacaGeser(env); const g = D.ikut === 'lebaran' ? GESER : 0, ada = new Set((await indeks(env)).map((e) => e.episode).filter(Boolean));
  return D.episode.map((e, i) => ({ ...e, no: i + 1, asli: tambahHari(D.acuan, e.hari), tgl: tambahHari(D.acuan, e.hari + g), ada: ada.has(e.id) }));
}
/** Yang harus dibuat sekarang, paling dekat dulu. Kosong juga bila malam ini belum ada video sama sekali dan episodenya untuk hari lain: malam ini didahulukan. */
async function seriJatuhTempo(env, profil, s, D, vs, kj, jarak) {
  const hari = tanggalWib(), dari = sekarangWib().getUTCHours() + 2 <= Number(s.jamPosting) ? hari : tambahHari(hari, 1); // hari ini masih sempat dibuat?
  const L = (await jadwalSeri(env, D)).filter((e) => !e.ada && !e.tunggu && !kj.episode.includes(e.id) && e.tgl >= dari && e.tgl <= tambahHari(hari, jarak)); return L.length && s.aktif && dari === hari && L[0].tgl > hari && !siapPosting(vs, profil).length ? [] : L;
}
async function buatSeri(env, profil, D, e, awal = '') {
  const a = AKUN[profil]; await mulaiProduksi(env, { judul: '', tayangTanggal: e.asli, ...(D.ikut ? { tayangIkut: D.ikut } : {}), ...(e.manual ? { tayangManual: true } : {}) }, 'autopilot', profil, 'berita', { ideId: e.id, ...(e.naskah ? { setelan: { naskahFile: e.naskah } } : {}) });
  await kirimPesan(env, `🤖 ${a.ikon} <b>${a.nama}</b> ${awal}membuat episode seri nomor ${e.no}, ${e.manual ? 'untuk' : 'tayang'} ${e.tgl === tanggalWib() ? 'malam ini' : namaTanggal(e.tgl)}.`);
}
/** true = pagi ini sudah dipakai membuat episode seri. */
async function pagiSeri(env, profil, s, vs, kj) {
  const D = await bacaSeri(env, profil, true); if (!D.episode.length) return false; const a = AKUN[profil], hari = tanggalWib(), J = await jadwalSeri(env, D);
  const gagal = J.find((e) => !e.ada && !e.tunggu && e.tgl === tambahHari(hari, -1) && e.tgl > D.sejak), tunggu = J.find((e) => !e.ada && e.tunggu && e.tgl === tambahHari(hari, JARAK_SERI));
  if (gagal) await kirimPesan(env, `⚠️ ${a.ikon} <b>${a.nama}</b>: episode seri nomor ${gagal.no} (${namaTanggal(gagal.tgl)}) tidak sempat jadi dan dilewati. Episode berikutnya tetap jalan.`);
  if (tunggu) await kirimPesan(env, `📆 ${a.ikon} <b>${a.nama}</b>: episode seri nomor ${tunggu.no} untuk ${namaTanggal(tunggu.tgl)} menunggu naskahnya, jadi tidak dibuat sendiri.`);
  const [e] = await seriJatuhTempo(env, profil, s, D, vs, kj, JARAK_SERI); if (!e) return false; await buatSeri(env, profil, D, e); return true;
}
/** Satu baris untuk layar Setelan. */
async function ringkasSeri(env, profil) {
  const D = await bacaSeri(env, profil); if (!D) return 'Daftarnya dibaca pada jam membuat video berikutnya.'; const J = await jadwalSeri(env, D), hari = tanggalWib(), b = J.find((e) => e.tgl >= hari), n = J.filter((e) => e.tunggu && !e.ada && e.tgl >= hari).length;
  if (!J.length && !D.galat && !D.abai) return 'Belum ada episode bertanggal. Video biasa tetap jalan.';
  return `${D.galat ? `⚠️ Daftar tidak terbaca (${D.galat})${D.dibaca ? `, memakai salinan ${namaTanggal(D.dibaca)}` : ''}. ` : ''}${J.length ? `${J.length} episode. ${b ? `Berikutnya nomor ${b.no}, ${namaTanggal(b.tgl)}${b.ada ? ' (videonya sudah ada)' : ''}.` : 'Semuanya sudah lewat, sakelar ini boleh dimatikan.'}` : ''}${n ? ` ${n} menunggu naskah.` : ''}${D.abai ? ` ⚠️ ${D.abai} baris salah tulis dan dilewati.` : ''}`.trim();
}

// ---------------------------------------------------------------------- Sorot Misteri: giliran solo dan series (alur disetujui pemilik 25 Des 2026)
// Tiga naskah series ditulis dan diperiksa sekaligus oleh pipeline (penulis-sorot.js), disimpan di KV 'seriSorot:<id>', lalu diproduksi satu per hari.
// KV 'seriSorot' = daftar keadaan (terbaru dulu): { id, nama, dari, status: jalan|ditahan|lengkap|batal, bagian: [{ status: siap|dibuat|jadi|gagal, job, coba, video }] }
const seriOtomatis = (v) => !!(v && v.seri && v.seri.id);
/** Bagian series otomatis baru boleh tayang sesudah SEMUA bagiannya jadi dan diterima. Series stok tulisan tangan tidak terkena. */
const tertahanSeri = (v, vs) => seriOtomatis(v) && ![...Array(v.seri.dari).keys()].every((i) => vs.some((w) => seriOtomatis(w) && w.seri.id === v.seri.id && w.seri.ke === i + 1 && ['antre', 'memposting', 'terposting'].includes(w.status)));
/** Jumlah cerita solo di antara dua series menurut porsi hari tayang: 25% = 9, 50% = 3, 75% = 1, 100% = 0. */
const jarakSeries = (porsi) => { const p = Number(porsi); return !(p > 0) ? Infinity : p >= 100 ? 0 : Math.round(3 * (100 - p) / p); };
/** Cerita terakhir (lama ke baru); satu series dihitung satu cerita. */
function ceritaSorot(vs) { const h = []; vs.filter((v) => profilDari(v) === 'senter').sort((a, b) => Date.parse(a.dibuat) - Date.parse(b.dibuat)).forEach((v) => { const k = v.seri ? 'seri:' + (v.seri.id || v.seri.nama) : v.id, i = h.findIndex((x) => x.k === k); if (i >= 0) h.splice(i, 1); h.push({ k, ideId: v.ideId || '', judul: v.seri ? v.seri.nama : v.tulisan ? '' /* masukan Actions terbuka untuk umum */ : String(v.judul || '').split(' | ')[0], ...(v.cerita ? { cerita: v.cerita } : {}), ...(v.seri ? { seri: v.seri.nama } : {}) }); }); return h.map(({ k, ...x }) => x); }
/** Sudah waktunya series baru? perlu = jumlah video lain untuk hari-hari selama tiga bagiannya dibuat. */
function waktunyaSeries(vs, s) { const c = ceritaSorot(vs); let solo = 0; for (let i = c.length - 1; i >= 0 && !c[i].seri; i--) solo++; const stok = hitungStok(vs, 'senter'), perlu = Math.min(2, Math.max(0, (Number(s.targetStok) || 3) - 1)); return { waktunya: solo >= jarakSeries(s.porsiSeries), stok, perlu, cerita: c }; }
async function ubahSeri(env, id, f) { const L = await kvGet(env, 'seriSorot', []), S = L.find((x) => x.id === id); if (!S) return null; const lama = JSON.stringify(S); f(S); if (JSON.stringify(S) !== lama) await kvPut(env, 'seriSorot', L).catch(() => new Promise((r) => setTimeout(r, 1500)).then(() => kvPut(env, 'seriSorot', L))); return S; } // KV menerima satu tulisan per detik untuk kunci yang sama: hanya ditulis bila berubah, dan diulang sekali
const tandaiBagian = (env, id, ke, isi) => ubahSeri(env, id, (S) => { Object.assign(S.bagian[ke - 1] || {}, isi); if (isi.status === 'dibuat' && S.status !== 'batal') S.status = 'jalan'; }); // Revisi: bagian yang dibuat ulang membuka lagi seriesnya
/** Satu bagian gagal dibuat: dicoba sekali lagi dengan naskah yang sama; gagal lagi = series ditahan dan solo yang mengisi. */
async function bagianGagal(env, S0, i) {
  const S = await ubahSeri(env, S0.id, (x) => { const b = x.bagian[i]; b.status = 'gagal'; b.coba = (b.coba || 0) + 1; if (b.coba >= 2) { x.status = 'ditahan'; x.ditahanSejak = Date.now(); } });
  if (S && S.status === 'ditahan') await kirimPesan(env, `⏸️ 🔦 <b>Sorot Misteri</b>: series <b>${esc(S.nama)}</b> ditahan, bagian ${i + 1} gagal dibuat ${S.bagian[i].coba} kali. Cerita solo yang mengisi dulu.${S.bagian[i].coba < 4 ? ' Beberapa hari lagi dicoba ulang dengan naskah yang sama.' : ''}`); return S;
}
/** Naskah series yang tertahan karena mesin gagal (T) dicoba lagi sesudah 3 hari, sebelum menulis yang baru. butuh = video lain di Siap tayang supaya tidak ada hari kosong selama bagian yang tersisa dibuat. */
async function stokSeries(env, w) {
  if (!w.waktunya) return { siap: false, kurang: 0 }; const T = (await kvGet(env, 'seriSorot', [])).find((x) => x.status === 'ditahan' && Date.now() - (x.ditahanSejak || Infinity) > 3 * 86400e3 && x.bagian.some((b) => b.status === 'gagal') && x.bagian.every((b) => (b.coba || 0) < 4));
  const butuh = T ? Math.min(w.perlu, T.bagian.filter((b) => b.status !== 'jadi').length - 1) : w.perlu; return { T, siap: w.stok >= butuh, kurang: w.stok >= butuh ? 0 : butuh };
}
/** Series yang belum selesai: { nama, dari, jadi, lanjut (bagian berikutnya), status }. */
const seriBelum = (L) => { const S = L.filter((x) => ['jalan', 'ditahan'].includes(x.status) && x.bagian.some((b) => b.status !== 'jadi')).sort((a, b) => (b.status === 'jalan') - (a.status === 'jalan'))[0]; return S ? { id: S.id, nama: S.nama, dari: S.dari, jadi: S.bagian.filter((b) => b.status === 'jadi').length, lanjut: S.bagian.findIndex((b) => b.status !== 'jadi') + 1, status: S.status } : null; };
/** Solo, series baru, atau lanjutan yang DIPILIH pemilik di tab Buat (tanpa pilihan: giliranSorot yang menentukan). */
async function pilihanBentuk(env, bentuk, t, kirim) {
  if (bentuk === 'solo') return { kirim }; if ((await keadaanJob(env, 'senter')).jalan) throw new Error('Masih ada video Sorot Misteri yang sedang dibuat. Tunggu selesai dulu, supaya bagian series tidak tertukar.');
  const S = seriBelum(await kvGet(env, 'seriSorot', [])); if (bentuk === 'series') { if (S && S.status === 'jalan') throw new Error(`Series "${S.nama}" belum selesai (baru ${S.jadi} dari ${S.dari}). Tekan Lanjutkan series dulu.`); return { kirim: { ...kirim, giliran: 'series' } }; }
  if (!S) throw new Error('Tidak ada series yang perlu dilanjutkan.'); t.seriId = S.id; t.seriKe = S.lanjut; return { kirim: { ...kirim, giliran: 'lanjutan' } };
}
/** Dipanggil mulaiProduksi. Mengisi t.seriId/t.seriKe bila yang dibuat adalah bagian series, dan mengembalikan bahan pemilih topik untuk pipeline. */
async function giliranSorot(env, topik, t) {
  for (const k of ['ideId', 'seriId', 'seriKe', 'cerita']) if (topik[k]) t[k] = topik[k]; // Revisi: cerita stok dan bagian series dikenali dari sini
  const s = await setelanAkun(env, 'senter'), vs = await semuaVideo(env, 'senter'), w = waktunyaSeries(vs, s), kirim = { ceritaTerakhir: w.cerita.slice(-10), giliran: 'solo' };
  if (topik.bentuk && !t.judul && !t.seriId) return pilihanBentuk(env, topik.bentuk, t, kirim);
  if (t.judul || (await keadaanJob(env, 'senter')).jalan) return { kirim }; // topik ketikan pemilik, atau produksi lain masih berjalan: jangan memulai series kedua
  for (const S0 of (await kvGet(env, 'seriSorot', [])).filter((x) => x.status === 'jalan').reverse()) {
    let S = S0; const macet = S.bagian.findIndex((b) => b.status === 'dibuat'); if (macet >= 0) S = (await bagianGagal(env, S, macet)) || S; // tercatat sedang dibuat, padahal tidak ada produksi yang berjalan
    const i = S.status === 'jalan' ? S.bagian.findIndex((b) => b.status !== 'jadi') : -1; if (i >= 0) { t.seriId = S.id; t.seriKe = i + 1; return { kirim: { ...kirim, giliran: 'lanjutan' } }; }
  }
  const { T, siap } = await stokSeries(env, w);
  if (siap) {
    if (T) { t.seriId = T.id; t.seriKe = T.bagian.findIndex((b) => b.status !== 'jadi') + 1; return { kirim: { ...kirim, giliran: 'lanjutan' } }; }
    kirim.giliran = 'series';
  }
  return { kirim };
}
/** Tiga naskah series dari pipeline. Tanpa kedaluwarsa pendek: bagian 2 dan 3 dibuat di hari berikutnya dari sini, tidak ditulis ulang. */
async function simpanSeri(env, d) {
  if (!/^[\w-]{4,60}$/.test(String(d.id)) || !d.nama || !Array.isArray(d.bagian) || d.bagian.length < 2 || !d.bagian.every((b) => b && b.teks && Array.isArray(b.adegan))) return { galat: 'naskah series tidak lengkap' };
  await kvPut(env, 'seriSorot:' + d.id, { id: d.id, nama: d.nama, ideId: d.ideId || '', cerita: d.cerita || null, musim: d.musim || null, bagian: d.bagian, dibuat: new Date().toISOString() }, 180 * 86400);
  const L = (await kvGet(env, 'seriSorot', [])).filter((x) => x.id !== d.id); L.unshift({ id: d.id, nama: d.nama, dari: d.bagian.length, status: 'jalan', bagian: d.bagian.map((_, i) => (i ? { status: 'siap' } : { status: 'dibuat', job: d.job || '' })) }); await kvPut(env, 'seriSorot', L.slice(0, 12));
  if (d.ideId) { const k = 'ideDipakai:senter', di = await kvGet(env, k, []); if (!di.includes(d.ideId)) await kvPut(env, k, [...di, d.ideId].slice(-400)); } return { ok: true };
}
/** Satu bagian selesai dibuat. alasan = kenapa tidak diterima otomatis ('' = diterima, atau autopilot mati). */
async function bagianJadi(env, v, alasan) {
  const S = await ubahSeri(env, v.seri.id, (x) => { Object.assign(x.bagian[v.seri.ke - 1] || {}, { status: 'jadi', video: v.id }); if (alasan) x.status = 'ditahan'; else if (x.bagian.every((b) => b.status === 'jadi')) x.status = 'lengkap'; });
  if (S && alasan) await kirimPesan(env, `⏸️ 🔦 <b>Sorot Misteri</b>: series <b>${esc(S.nama)}</b> ditahan karena bagian ${v.seri.ke} perlu kamu tonton dulu. Terima = series dilanjutkan. Sementara itu cerita solo yang mengisi.`);
}
/** Pemilik menerima atau menghapus satu bagian. */
async function seriBerubah(env, v, aksi) {
  if (v.terposting) return;
  const S = await ubahSeri(env, v.seri.id, (x) => { if (aksi === 'hapus') x.status = 'batal'; else if (x.status === 'ditahan') x.status = x.bagian.every((b) => b.status === 'jadi') ? 'lengkap' : 'jalan'; }); if (aksi !== 'hapus' || !S) return;
  const lain = (await semuaVideo(env, wadahDari(v))).filter((w) => seriOtomatis(w) && w.seri.id === S.id && w.id !== v.id && w.status === 'antre'); for (const w of lain) { w.status = 'menunggu'; delete w.disetujui; delete w.prioritas; await simpanVideo(env, w); }
  await kirimPesan(env, `🔦 <b>Sorot Misteri</b>: bagian ${v.seri.ke} dihapus, jadi series <b>${esc(S.nama)}</b> tidak dilanjutkan.${lain.length ? ` ${lain.length} bagian lainnya dipindah ke Menunggu.` : ''}`);
}

/** Posting harian akun selain Satir: jam, antrean, dan tanda harinya sendiri. Tidak ada cadangan otomatis. */
async function cronAkun(env, profil, jam) {
  const s = await setelanAkun(env, profil); if (!s.aktif || !(await waktunyaPosting(env, s, profil, jam))) return;
  const sudah = await kvGet(env, kunciHari('posting', profil)); if ((sudah || await kvGet(env, kunciHari('lewatiCron', profil))) && !(await masihAdaTanggal(env, profil, sudah))) return;
  const a = AKUN[profil]; const vs = await semuaVideo(env, profil), antre = siapPosting(vs, profil);
  if (!antre.length) { await kirimPesan(env, `⏰ ${a.ikon} <b>${a.nama}</b>: jam ${s.jamPosting}.00, tapi antreannya kosong.${kabarTertahan(vs, profil)}`); return; }
  try { await posting(env, antre[0], 'jadwal'); await kirimPesan(env, `📤 ${a.ikon} <b>${a.nama}</b> memposting: <b>${esc(antre[0].judul)}</b>\nStok tersisa ${antre.length - 1} video.`); }
  catch (e) { const k = kabarBatal(s, jam, e); if (k) await kirimPesan(env, `⚠️ ${a.ikon} <b>${a.nama}</b> batal posting: ${esc(e.message)}\n${k}`); }
}

/**
 * Penjaga tiap jam: yang macet tanpa kabar dibereskan dan dikabarkan SEKALI (statusnya langsung diganti, jadi jam berikutnya diam).
 * Posting: batas mesinnya 20 menit; lewat 60 menit berarti dibatalkan atau mati. Produksi: menurut GitHub (tanyaRun); kalau tidak bisa ditanya, lewat 150 menit.
 */
async function penjaga(env) {
  const idx = await indeks(env), lewat = (t, menit) => Date.now() - (Number(t) || Date.parse(t) || 0) > menit * 60e3;
  for (const e of idx.filter((x) => x.status === 'memposting')) {
    const v = await kvGet(env, 'video:' + e.id); if (!v) continue;
    if (v.status !== 'memposting') { await simpanVideo(env, v); continue; } // daftar tertinggal dari catatan videonya
    if (!lewat(v.mulaiPosting, 60)) continue;
    v.status = 'gagal_posting'; v.hasilPosting = { umum: { ok: false, pesan: 'mesin posting berhenti tanpa laporan' } }; await simpanVideo(env, v);
    await kirimPesan(env, labelAkun(profilDari(v)) + `⚠️ <b>Posting berhenti tanpa kabar</b>\n${esc(v.judul)}\nBuka YouTube dan Facebook dulu. Kalau videonya BELUM ada: studio → Antrean → Terposting → ↻ Coba lagi. Kalau sudah ada: biarkan, jangan ditekan (nanti dobel).`);
  }
  const ada = new Set(idx.map((e) => e.id));
  for (const id of (await kvGet(env, 'jobs', [])).slice(0, 12)) {
    const j = await kvGet(env, 'job:' + id); if (!j) continue;
    if (j.tahap === 'selesai') { const v = j.video && !ada.has(j.video) && lewat(j.diubah, 5) && (await kvGet(env, 'video:' + j.video)); if (v && v.status !== 'dihapus') await simpanVideo(env, v); continue; } // hilang dari daftar karena dua penulisan KV berdekatan
    if (j.tahap === 'gagal' || !lewat(j.diubah || j.mulai, DIAM_WAJAR)) continue;
    if (!lewat(j.diubah || j.mulai, DIAM_MATI)) { const k = await tanyaRun(env, id); if (k === 'hidup' || (!k && !lewat(j.diubah || j.mulai, 150))) continue; } // masih antre atau berjalan di GitHub: bukan mati
    await kvPut(env, 'job:' + id, { ...j, tahap: 'gagal', pesan: 'Mesin GitHub berhenti tanpa laporan', diubah: Date.now() }, 7 * 86400); if (j.tulisan) await tulisanGagal(env, j, 'mesin GitHub berhenti tanpa laporan');
    await kirimPesan(env, labelAkun(j.profil) + `⚠️ <b>Pembuatan video berhenti tanpa kabar</b>${(j.topik || {}).judul ? '\n' + esc(j.topik.judul) : ''}\nTerakhir di tahap: ${esc(j.tahap)}. Tidak perlu apa-apa; jadwal berikutnya tetap jalan. Kalau berulang, lihat studio → Antrean → Proses → Mesin GitHub.`);
  }
}

/** Pagi hari, jauh sebelum jam tayang: izin yang sudah putus atau hampir habis dikabarkan dengan cara membetulkannya. Diam bila semuanya sehat. */
async function periksaKunci(env, s) {
  const kabar = [];
  for (const p of ['satir', ...Object.keys(AKUN)]) {
    const sa = p === 'satir' ? s : await setelanAkun(env, p); if (!(p === 'satir' ? sa.postingAktif : sa.aktif) || (sa.platform || {}).youtube === false) continue;
    await tokenYoutube(env, p).catch((e) => { if (/invalid_grant|belum dihubungkan/.test(e.message)) kabar.push(`▶️ Izin YouTube <b>${p === 'satir' ? 'Satir' : AKUN[p].nama}</b> putus. Buka studio → Setelan → YouTube → Ulangi, sebelum jam ${p === 'satir' ? jamSatir(sa)[0].jam : sa.jamPosting}.00.`); });
  }
  const r = await gh(env, `/repos/${env.GH_REPO}`).catch(() => null), cara = `\nCara: https://github.com/${env.GH_REPO}/blob/main/studio-v8/PERAWATAN.md`;
  if (r && [401, 403].includes(r.status)) kabar.push('🔑 Kunci <b>GH_TOKEN</b> ditolak GitHub: studio tidak bisa membuat atau memposting video.' + cara);
  for (const [nama, t, akibat] of [['GH_TOKEN', r && r.headers.get('github-authentication-token-expiration'), 'studio berhenti total'], ['GUDANG_TOKEN', await kvGet(env, 'gudangHabis'), 'video baru tidak bisa disimpan']]) { const n = Math.ceil((Date.parse(t || '') - Date.now()) / 86400e3); if ([14, 7, 3, 2, 1].includes(n)) kabar.push(`🔑 Kunci <b>${nama}</b> habis ${n} hari lagi. Sesudah itu ${akibat}.${cara}`); }
  if (sekarangWib().getUTCDay() === 1) { const vs = await semuaVideo(env); for (const p of ['satir', ...Object.keys(AKUN)]) { const t = kabarTertahan(vs, p); if (t) kabar.push((labelAkun(p) + t.trim())); } } // Senin saja: selama video lain masih ada, bagian yang tertahan tidak pernah muncul di kabar "antrean kosong"
  if (kabar.length) await kirimPesan(env, '⚠️ <b>Perlu dibetulkan hari ini</b>\n' + kabar.join('\n\n'));
}

async function cronJam(env) {
  await rapikanBot(env).catch(() => {}); await penjaga(env).catch((e) => console.warn('[penjaga]', e.message)); await penjagaTulisan(env).catch((e) => console.warn('[tulisan]', e.message)); await tahanMusim(env).catch(() => {}); await jagaTanggal(env).catch((e) => console.warn('[tanggal]', e.message));
  const s = await setelan(env); const jam = sekarangWib().getUTCHours(); const hari = tanggalWib();
  // bersih-bersih gudang tiap jam 03.00 WIB
  if (jam === 3 && !(await kvGet(env, 'bersih:' + hari))) { await kvPut(env, 'bersih:' + hari, true, 2 * 86400); await ingatKanalSatir(env).catch(() => {}); await bersihGudang(env); }
  if (jam === 9) await periksaKunci(env, s).catch((e) => console.warn('[kunci]', e.message));
  // posting harian
  const J = jamSatir(s); for (const x of J) if (s.postingAktif && (await waktunyaPosting(env, s, 'satir', jam, x))) try { // galat posting Satir tidak menghentikan akun lain dan produksi
    const lewati = await kvGet(env, 'lewatiCron:' + hari + akhiranJam(x));
    const sudah = await kvGet(env, 'posting:' + hari + akhiranJam(x));
    if ((!lewati && !sudah) || (await masihAdaTanggal(env, 'satir', sudah, J, x))) {
      const antre = diJam(siapPosting(await semuaVideo(env, 'satir')), J, x);
      if (J.length > 1) { // beberapa jam sehari: tab kosong = jam ini dilewati, tanpa cadangan dan tanpa mengambil dari jam lain
        if (antre.length) { await posting(env, antre[0], 'jadwal', x); if (s.autopilot) await kirimPesan(env, labelAkun('satir') + `📤 Memposting (jam ${jam00(x.jam)}): <b>${esc(antre[0].judul)}</b>\nSisa untuk jam ini: ${antre.length - 1} video.`); }
        else await kirimPesan(env, labelAkun('satir') + `⏰ Jam ${jam00(x.jam)} (${ISI_JAM[x.isi]}) dilewati: belum ada video untuk jam ini.${kabarTertahan(await semuaVideo(env, 'satir'), 'satir')}`);
        continue;
      }
      if (antre.length) { await posting(env, antre[0], 'jadwal'); if (s.autopilot) await kirimPesan(env, labelAkun('satir') + `📤 Memposting: <b>${esc(antre[0].judul)}</b>\nStok tersisa ${antre.length - 1} video (target ${s.targetStok}).`); }
      else {
        // cadangan autopilot: video keseharian yang masih menunggu dan lolos pemeriksaan
        const cad = s.autopilot ? (await semuaVideo(env, 'satir')).filter((v) => v.status === 'menunggu' && !v.manual && (!v.profil || v.profil === 'satir') && v.sumber === 'keseharian' && lolosMutu(v).ok && !lewatMusim(v) && !belumMusim(v) && !bertanggal(v)).sort((a, b) => Date.parse(a.dibuat) - Date.parse(b.dibuat))[0] : null;
        if (cad) { await kirimPesan(env, labelAkun('satir') + `🛟 Antrean kosong, memakai cadangan: <b>${esc(cad.judul)}</b>`); await posting(env, cad, 'jadwal'); }
        else await kirimPesan(env, labelAkun('satir') + `⏰ Jam posting ${s.jamPosting}.00, tapi antrean kosong${s.autopilot ? ' dan tidak ada cadangan yang lolos' : '. Setujui video dulu ya'}.${kabarTertahan(await semuaVideo(env, 'satir'), 'satir')}`);
      }
    }
  } catch (e) { const k = kabarBatal({ jamPosting: x.jam }, jam, e); if (k) await kirimPesan(env, labelAkun('satir') + `⚠️ Batal posting: ${esc(e.message)}\n${k}`); }
  for (const p of Object.keys(AKUN)) await cronAkun(env, p, jam).catch((e) => kirimPesan(env, `❌ ${AKUN[p].nama}: ${esc(e.message)}`)); // galat satu akun tidak menghentikan Satir
  for (const p of Object.keys(AKUN)) await produksiAkun(env, p, jam).catch((e) => kirimPesan(env, `❌ Produksi ${AKUN[p].nama}: ${esc(e.message)}`));
  // produksi otomatis harian
  if (J.length > 1 || (s.autopilot && tambahStok(s) > 1)) { if (s.otomatis || s.autopilot) await pagiBanyak(env, s, J, jam).catch((e) => kirimPesan(env, labelAkun('satir') + '❌ Produksi pagi: ' + esc(e.message))); }
  else if ((s.otomatis || s.autopilot) && jam === Number(s.jamOtomatis)) {
    const tanda = 'otomatis:' + hari;
    if (!(await kvGet(env, tanda))) {
      await kvPut(env, tanda, true, 2 * 86400);
      const b = await kumpulkanBerita(env, true);
      const pilih = b.daftar.find((x) => !x.dipakai && x.skor > 0);
      const riwayat = (await semuaVideo(env, 'satir')).filter((v) => v.status !== 'dihapus' && v.profil !== 'benda' && (!v.profil || v.profil === 'satir' || (s.satirCerita === true && v.profil === 'satir_cerita'))).map((v) => (v.profil === 'satir_cerita' ? { ...v, sumber: 'keseharian' } : v) /* isinya keseharian: porsi berita tidak berkurang */).sort((a, c) => Date.parse(c.dibuat) - Date.parse(a.dibuat));
      const sumber = pilihSumber({ porsi: Number(s.porsiKeseharian) || 50, riwayat, adaBerita: !!pilih, beritaPanas: !!pilih && pilih.skor >= 60 });
      let cerita = s.satirCerita === true && await pagiCerita(env, pilih, sumber);
      if (cerita && cerita.job) { /* Satir cerita menggantikan produksi pagi ini */ }
      else if (sumber === 'keseharian') { await mulaiProduksi(env, { judul: '' }, 'otomatis', 'satir', 'keseharian'); await kirimPesan(env, labelAkun('satir') + '🤖 Produksi otomatis pagi dimulai\n🏠 Receh (ide dari bank)'); }
      else if (pilih) { await mulaiProduksi(env, pilih, 'otomatis'); await kirimPesan(env, labelAkun('satir') + `🤖 Produksi otomatis pagi dimulai\n<b>${esc(pilih.judul)}</b> (🔥${pilih.skor})`); }
      // autopilot: isi stok dengan keseharian (maks 1 tambahan per hari, total 2 produksi/hari)
      if (s.autopilot) {
        const kj = await keadaanJob(env); if (cerita && cerita.job) kj.jalan--; /* menunggu Terima, jadi belum tentu jadi stok */ const stok = hitungStok(await semuaVideo(env, 'satir')); const target = Math.min(30, Math.max(1, Number(s.targetStok) || 5));
        if (kj.gagalTerbaru && /kuota|habis/i.test(kj.pesanGagal)) await kirimPesan(env, labelAkun('satir') + `🛑 Autopilot: kuota Gemini habis, tidak menambah produksi hari ini. Stok ${stok}/${target}.`);
        else if (stok + kj.jalan < target) { await mulaiProduksi(env, { judul: '' }, 'autopilot', 'satir', 'keseharian'); await kirimPesan(env, labelAkun('satir') + `🤖 Autopilot mengisi stok: 🏠 Receh. Stok ${stok}/${target}, sedang dibuat ${kj.jalan + 1}.`); }
        else await kirimPesan(env, labelAkun('satir') + `🤖 Autopilot: stok ${stok}/${target}, cukup. Tidak ada tambahan.`);
      }
      if (cerita && cerita.tambahan) cerita = await tambahCerita(env, cerita);
      await kvPut(env, tanda, cerita || 2, 2 * 86400); // 2 = tuntas; true = berhenti di tengah (susulanSatir); objek = catatan Satir cerita
    }
  } else if (s.otomatis || s.autopilot) { await susulanSatir(env, s, jam); if (s.satirCerita === true) await susulanCerita(env, s, jam).catch((e) => console.warn('[satir cerita]', e.message)); }
}

// ---------------------------------------------------------------------- Satir cerita di jadwal pagi (setelan.satirCerita; bawaan mati = bagian ini tidak dijalankan)
const HARI_CERITA = [3, 6]; // Rabu dan Sabtu (0 = Minggu)
/** Cerita terakhir satu produk (lama ke baru), supaya tema dan penutup berikutnya berbeda. */
const ceritaProduk = (vs, profil) => vs.filter((v) => v.profil === profil && v.cerita).sort((a, b) => Date.parse(a.dibuat) - Date.parse(b.dibuat)).slice(-10).map((v) => ({ ideId: v.ideId || '', judul: v.tulisan ? '' : v.judul, cerita: v.cerita }));
/**
 * Apakah pagi ini giliran Satir cerita. Hasil: null (seperti biasa), { tunda: true } (mundur sehari: berita panas didahulukan), atau { boleh: true }. coba: 1 = giliran susulan dari cerita kemarin yang tertunda karena AI-nya sibuk.
 * Dua cerita masih menunggu Terima = pagi ini Satir biasa.
 */
async function giliranCerita(env, berita) {
  const kemarin = await kvGet(env, 'otomatis:' + new Date(Date.now() + WIB - 86400e3).toISOString().slice(0, 10)); if (!HARI_CERITA.includes(sekarangWib().getUTCDay()) && !(kemarin && kemarin.tunda)) return null; const coba = kemarin && kemarin.tunda && kemarin.coba ? { coba: 1 } : {};
  if (berita && berita.skor >= 60) return { tunda: true, ...coba };
  if ((await semuaVideo(env, 'satir')).filter((v) => v.profil === 'satir_cerita' && ['uji_gaya', 'menunggu'].includes(v.status)).length >= 2) { await kirimPesan(env, labelAkun('satir') + '🎭 Dua Satir cerita masih menunggu kamu tekan Terima, jadi pagi ini dibuat Satir biasa.'); return null; }
  return { boleh: true, ...coba };
}
/** Cerita selalu menunggu Terima, jadi jam tayang tidak boleh bergantung padanya: ia menggantikan Satir biasa hanya selama video yang siap tayang di jam itu masih sebanyak ini. Kurang dari itu Satir biasa tetap dibuat dan ceritanya tambahan, dimulai paling akhir. */
const STOK_CERITA = 2, stokJam = (vs, J, x) => diJam(siapPosting(vs), J, x).filter((v) => !bertanggal(v)).length, mulaiCerita = (env) => mulaiProduksi(env, { judul: '' }, 'otomatis', 'satir_cerita');
/** Sekali tayang. Hasil seperti giliranCerita, atau { job, sumber, berita } = yang digantikan, dipakai susulanCerita bila gagal, atau { tambahan: true } = dimulai sesudah produksi biasa (tambahCerita). */
async function pagiCerita(env, berita, sumber) {
  const c = await giliranCerita(env, berita); if (!c || !c.boleh) return c; const { boleh, ...coba } = c;
  if (hitungStok(await semuaVideo(env, 'satir')) < STOK_CERITA) return { tambahan: true, ...coba };
  let job; try { job = await mulaiCerita(env); } catch { return { tunda: true, ...coba }; } // mesin penuh atau GitHub menolak: pagi ini seperti biasa, ceritanya besok
  await kirimPesan(env, labelAkun('satir') + '🤖 Produksi otomatis pagi dimulai\n🎭 Satir cerita, menggantikan Satir biasa pagi ini. Sesudah jadi, kamu yang menekan Terima.');
  return { job, sumber, ...(berita ? { berita } : {}), ...coba };
}
async function tambahCerita(env, { tambahan, ...coba }) {
  try { const job = await mulaiCerita(env); await kirimPesan(env, labelAkun('satir') + '🎭 Ditambah satu Satir cerita. Satir biasa tetap dibuat karena stoknya tinggal sedikit. Sesudah jadi, kamu yang menekan Terima.'); return { job, tambahan, ...coba }; } catch { return { tunda: true, ...coba }; }
}
/** Satir cerita pagi ini gagal dibuat: Satir biasa yang digantikannya dibuat hari itu juga, dengan berita yang sama. Kuota habis = ditunggu sampai jatahnya terisi lagi jam 15.00. Pesan yang diawali "Ditunda" (AI-nya sibuk, bahannya disimpan): ceritanya dilanjutkan besok pagi, sekali saja. */
async function susulanCerita(env, s, jam) {
  const tanda = 'otomatis:' + tanggalWib(); if (jam <= Number(s.jamOtomatis) || jam > Math.max(Number(s.jamOtomatis) + 3, 17)) return;
  const t = await kvGet(env, tanda), j = t && t.job && (await kvGet(env, 'job:' + t.job)); if (!j || j.tahap !== 'gagal' || (/kuota|habis/i.test(j.pesan || '') && jam < 15)) return;
  const lanjut = /^Ditunda/.test(j.pesan || '') && !t.coba, sesudah = lanjut ? { tunda: true, coba: 1 } : 2;
  if (t.tambahan) { await kvPut(env, tanda, sesudah, 2 * 86400); await kirimPesan(env, labelAkun('satir') + (lanjut ? '🎭 Satir cerita tambahan ditunda karena AI-nya sibuk, dilanjutkan besok pagi.' : '🎭 Satir cerita tambahan gagal dibuat. Satir biasa hari ini tidak terganggu.')); return; } // tidak menggantikan apa-apa
  const b = t.sumber === 'berita' && t.berita && !(await kvGet(env, 'dipakai', [])).includes(t.berita.kunci) ? t.berita : null;
  await mulaiProduksi(env, b || { judul: '' }, 'otomatis', 'satir', b ? 'berita' : 'keseharian'); await kvPut(env, tanda, sesudah, 2 * 86400);
  await kirimPesan(env, labelAkun('satir') + `🤖 Satir cerita pagi ini ${lanjut ? 'ditunda karena AI-nya sibuk dan dilanjutkan besok pagi. Hari ini' : 'gagal dibuat,'} diganti Satir biasa\n${b ? `<b>${esc(b.judul)}</b> (🔥${b.skor})` : '🏠 Receh (ide dari bank)'}`);
}

/**
 * Produksi pagi bila Satir tayang 2 atau 3 kali: satu video untuk tiap jam, menurut isinya, ditambah pengisi stok (autopilot) selama stok di bawah target, paling banyak sejumlah setelan.tambahStok. Dipakai juga untuk satu kali tayang bila tambahannya lebih dari satu. Isinya keseharian: berita cepat basi, tidak ditabung.
 * Rencananya disimpan di otomatis:<hari> = { rencana: [{ jam, sumber, berita?, cerita?, job? }] } dan dijalankan paling banyak dua tiap jam, karena mesin hanya menampung tiga produksi. Yang belum sempat disusul sampai 6 jam sesudahnya.
 * Hari Satir cerita (setelan.satirCerita): ceritanya (cerita: true) menempati satu keseharian, atau ditambahkan paling akhir (tambahan) bila stok jam itu tinggal sedikit. Gagal = tempatnya dibuat keseharian biasa hari itu juga (ganti), kalau kuotanya habis sesudah jatahnya terisi lagi jam 15.00; karena itu hari itu disusul sampai jam 17.00 (sampai).
 */
async function pagiBanyak(env, s, J, jam) {
  const j = Number(s.jamOtomatis), tanda = 'otomatis:' + tanggalWib(), sore = Math.max(j + 6, 17); if (jam < j || jam > (s.satirCerita === true ? sore : j + 6)) return; let t = await kvGet(env, tanda); if (t ? !t.rencana || t.tuntas || jam > (t.sampai || j + 6) : jam !== j) return;
  if (J.length < 2) J = J.map((x) => ({ ...x, isi: 'campur' })); // sekali tayang: isinya menurut porsi, sisa pilihan isi dari saat 2 kali tidak dipakai
  const catat = () => kvPut(env, tanda, t, 2 * 86400);
  if (!t) {
    const b = await kumpulkanBerita(env, true), calon = b.daftar.filter((x) => !x.dipakai && x.skor > 0), vs = await semuaVideo(env, 'satir'), rencana = [], tanpa = [];
    const riwayat = vs.filter((v) => ['satir', 'satir_cerita'].includes(profilDari(v))).map((v) => ({ sumber: jenisJam(v), dibuat: v.dibuat })).sort((a, c) => Date.parse(c.dibuat) - Date.parse(a.dibuat));
    for (const x of J) {
      const ada = calon[0], sumber = x.isi === 'campur' ? pilihSumber({ porsi: Number(s.porsiKeseharian) || 50, riwayat, adaBerita: !!ada, beritaPanas: !!ada && ada.skor >= 60 }) : x.isi; if (sumber === 'berita' && !ada) { tanpa.push(x); continue; }
      rencana.push({ jam: x.jam, sumber, ...(sumber === 'berita' ? { berita: calon.shift() } : {}) }); riwayat.unshift({ sumber, dibuat: new Date().toISOString() });
    }
    t = { rencana }; await catat();
    const c = s.satirCerita === true && J.some((x) => x.isi !== 'berita') ? await giliranCerita(env) : null, coba = c && c.coba ? { coba: 1 } : {}, i = c ? rencana.findIndex((x) => x.sumber === 'keseharian') : -1, ganti = i >= 0 && stokJam(vs, J, J.find((x) => x.jam === rencana[i].jam)) >= STOK_CERITA;
    if (ganti) Object.assign(rencana[i], { cerita: true, ...coba });
    if (s.autopilot && J.some((x) => x.isi !== 'berita')) { const R = J.filter((x) => x.isi !== 'berita'), pisah = R.length < J.length /* jam berita punya tab sendiri: isinya tidak dihitung sebagai stok, karena jam Receh tidak bisa memakainya */, stok = pisah ? R.reduce((a, x) => a + stokJam(vs, J, x), 0) : hitungStok(vs), target = Math.min(30, Math.max(1, Number(s.targetStok) || 5)), jadi = rencana.filter((x) => !x.cerita && !(pisah && x.sumber === 'berita')).length, n = Math.min(tambahStok(s), target - stok - jadi, PRODUKSI_SEHARI - rencana.length - (ganti ? 1 : 0) /* tempat untuk pengganti ceritanya */); for (let i = 0; i < n; i++) rencana.push({ sumber: 'keseharian', stok: `${stok}/${target}` }); if (n > 0) await catat(); }
    if (c) { if (!ganti && i >= 0 && rencana.length < PRODUKSI_SEHARI) rencana.push({ jam: rencana[i].jam, sumber: 'keseharian', cerita: true, tambahan: true, ...coba }); else if (!ganti) Object.assign(t, { tunda: true, ...coba }); /* semua tempat terisi berita atau penuh: mundur sehari */ t.sampai = sore; await catat(); }
    if (tanpa.length) await kirimPesan(env, labelAkun('satir') + `📰 Belum ada berita yang cocok pagi ini untuk jam ${tanpa.map((x) => jam00(x.jam)).join(' dan ')}. Yang sudah ada di tab-nya tetap tayang; kalau kosong, jam itu dilewati.`);
  }
  for (const x of t.rencana.filter((y) => y.cerita === true)) { // Satir cerita yang gagal diganti keseharian biasa
    if (!x.job) { if (s.satirCerita !== true) delete x.cerita; continue; } const k = await kvGet(env, 'job:' + x.job); if (k && k.tahap === 'selesai') { x.cerita = 'jadi'; continue; } if (!k || k.tahap !== 'gagal') continue;
    const lanjut = /^Ditunda/.test(k.pesan || '') && !x.coba, kuota = /kuota|habis/i.test(k.pesan || '') && jam < 15; if (lanjut) Object.assign(t, { tunda: true, coba: 1 });
    if (x.tambahan) t.rencana = t.rencana.filter((y) => y !== x); else { delete x.cerita; delete x.job; x.ganti = true; if (kuota) t.tunggu = true; } await catat();
    await kirimPesan(env, labelAkun('satir') + `🎭 Satir cerita hari ini ${lanjut ? 'ditunda karena AI-nya sibuk, dilanjutkan besok pagi.' : 'gagal dibuat.'}${x.tambahan ? ' Satir biasa tidak terganggu.' : ' Diganti Satir biasa' + (kuota ? ' sesudah kuota Gemini terisi lagi jam 15.00.' : '.')}`);
  }
  // Kuota habis = tidak menambah produksi lagi hari ini; hanya pengganti Satir cerita yang ditunggu sampai jatahnya terisi lagi
  const kj = await keadaanJob(env), habis = t.tunggu || (jam > j && kj.gagalTerbaru && /kuota|habis/i.test(kj.pesanGagal) && t.rencana.some((x) => !x.job));
  if (habis && t.rencana.some((x) => x.ganti && !x.job)) { if (jam < 15) return; delete t.tunggu; }
  else if (habis) { t.tuntas = true; await catat(); await kirimPesan(env, labelAkun('satir') + '🛑 Kuota Gemini habis, sisa produksi hari ini tidak dibuat.'); return; }
  const mulai = []; for (const x of t.rencana.filter((y) => !y.job)) {
    if (mulai.length >= 2) break;
    try { x.job = x.cerita ? await mulaiCerita(env) : await mulaiProduksi(env, x.berita || { judul: '' }, x.stok ? 'autopilot' : 'otomatis', 'satir', x.sumber); mulai.push(x); await catat(); }
    catch (e) { if (jam >= (t.sampai || j + 6) && !/Masih ada 3/.test(e.message)) await kirimPesan(env, labelAkun('satir') + `❌ Satu video hari ini tidak jadi dibuat: ${esc(e.message)}`); break; } // mesin penuh atau GitHub menolak: jam berikutnya
  }
  if (mulai.length) await kirimPesan(env, labelAkun('satir') + '🤖 Produksi otomatis\n' + mulai.map((x) => (x.cerita ? '🎭 Satir cerita, kamu yang menekan Terima' + (x.tambahan ? ' (tambahan)' : '') : x.berita ? `📰 <b>${esc(x.berita.judul)}</b> (🔥${x.berita.skor})` : '🏠 Receh (ide dari bank)') + (x.stok ? `, pengisi stok (${x.stok})` : `, untuk jam ${jam00(x.jam)}`)).join('\n') + (t.rencana.some((x) => !x.job) ? '\nSisanya menyusul jam berikutnya.' : ''));
  if (t.rencana.every((x) => x.job && x.cerita !== true)) { t.tuntas = true; await catat(); }
}

/** Produksi pagi yang berhenti di tengah (GitHub menolak, dua mesin masih sibuk, atau Worker kehabisan waktu) disusul sampai 3 jam sesudahnya, satu video. */
async function susulanSatir(env, s, jam) {
  const j = Number(s.jamOtomatis), hari = tanggalWib(), tanda = 'otomatis:' + hari; if (jam <= j || jam > j + 3 || (await kvGet(env, tanda)) !== true) return;
  const jobs = (await Promise.all((await kvGet(env, 'jobs', [])).slice(0, 12).map((id) => kvGet(env, 'job:' + id)))).filter((x) => x && wadahNama(x.profil) === 'satir' && ['otomatis', 'autopilot'].includes(x.asal) && new Date(x.mulai + WIB).toISOString().slice(0, 10) === hari && !(x.tahap === 'gagal' && /^Gagal memicu/.test(x.pesan)));
  try {
    if (!jobs.length || (s.autopilot && jobs.length < 2 && hitungStok(await semuaVideo(env, 'satir')) + (await keadaanJob(env)).jalan < (Number(s.targetStok) || 5))) { await mulaiProduksi(env, { judul: '' }, 'otomatis', 'satir', 'keseharian'); await kirimPesan(env, labelAkun('satir') + '🤖 Produksi pagi tadi terhenti, disusul sekarang\n🏠 Receh (ide dari bank)'); }
    await kvPut(env, tanda, 2, 2 * 86400);
  } catch (e) { if (jam === j + 3) await kirimPesan(env, labelAkun('satir') + `❌ Video hari ini tidak jadi dibuat: ${esc(e.message)}\nBesok dicoba lagi seperti biasa.`); }
}

// ====================================================================== tulisan pemilik: ide dan naskah sendiri (tab Buat → Tulis sendiri)
// Ide: mesin menulis -> pemilik membaca (Buat video / Ubah / Batal) -> render -> Menunggu -> Terima. Naskah sendiri: diperiksa dulu; kata-katanya tidak pernah diubah tanpa ditekan pemilik.
// Isinya hanya di KV (tulis:<id>) dan diambil pipeline lewat /api/tulisan-mesin. Masukan dan catatan GitHub Actions terbuka untuk umum, jadi ke sana hanya nomornya.
/* naskah:murni (tanpa KV dan jaringan; diuji naskah-tempel.mjs) */
/** ide = penulis otomatisnya sudah lolos uji; gambar = video bisa dibuat dari naskah. Yang false tampil "belum siap"; naskahnya disimpan sebagai tabungan. */
const PENULIS = { satir: { ide: true, gambar: true }, satir_cerita: { ide: false, gambar: true }, senter: { ide: true, gambar: true }, '3d': { ide: false, gambar: true } };
/** Ukuran naskah tiap jenis. keras = di luar ini videonya tidak bisa dibuat; pas = sasaran, di luar itu hanya diingatkan. laju = kata per detik, jeda = detik antar kalimat. */
const UKURAN = {
  satir: { nama: 'Setengah Sadar', keras: [5, 16], kalimat: [6, 11], detik: [22, 45], maks: 16, laju: 2.6, jeda: 0.6 },
  satir_cerita: { nama: 'Satir cerita', keras: [6, 14], kalimat: [8, 12], detik: [25, 40], maks: 14, laju: 2.6, jeda: 0.63 },
  senter: { nama: 'Sorot Misteri', keras: [8, 30], kalimat: [15, 24], detik: [55, 90], maks: 15, laju: 2.15, jeda: 1 },
  '3d': { nama: 'Pojok Bersuara', keras: [6, 40], kalimat: [18, 28], detik: [60, 90], maks: 14, laju: 2.3, jeda: 0.5 }
};
/** Tempat yang ada gambarnya: nama di pipeline -> sebutan yang dikenali. Satir berita tidak memakai daftar (gambarnya kartu dan latar bebas). Cocok dengan pipeline: diperiksa naskah-tempel.mjs. */
const TEMPAT_NASKAH = {
  satir_cerita: { kamar: 'kamar, kamar tidur', lemari: 'depan lemari, lemari baju', meja: 'meja kerja, depan laptop', ruang_tamu: 'ruang tamu, ruang tengah, ruang tv', dapur: 'dapur', meja_makan: 'meja makan, ruang makan', warung: 'warung, warung makan, warteg', teras: 'teras, teras rumah, depan rumah', jalan: 'jalan, pinggir jalan, jalan depan rumah, trotoar', toko: 'toko', kondangan: 'kondangan, nikahan', antrean: 'antrean, antrian', kamar_mandi: 'kamar mandi, wc, toilet', minimarket: 'minimarket', kasir: 'kasir, meja kasir', minimarket_depan: 'depan minimarket, parkiran minimarket' },
  senter: { kamar: 'kamar, kamar tidur', ruang_makan: 'ruang makan, meja makan, ruang tengah, rumah', dapur: 'dapur', lorong: 'lorong, lorong rumah', lorong_gelap: 'lorong gelap', lorong_kos: 'lorong kos, kos, kosan', kamar_mandi: 'kamar mandi, wc, toilet', tangga: 'tangga', kantor: 'kantor', mobil: 'mobil, dalam mobil, di dalam mobil', halaman: 'halaman, teras, teras rumah, depan rumah, pagar' },
  '3d': { dapur: 'dapur', ruangtamu: 'ruang tamu, ruang tengah', kamar: 'kamar, kamar karin, kamar adik, kamar karin dan adik', kamarbapak: 'kamar bapak, kamar ibu, kamar bapak dan ibu', teras: 'teras, teras rumah, depan rumah', halaman: 'halaman, halaman jemuran, jemuran', jalan: 'jalan, jalan depan rumah, gang', warung: 'warung', kelas: 'kelas, kelas tk, sekolah', kamarmandi: 'kamar mandi, wc, toilet', ronda: 'pos ronda, ronda', nenek: 'rumah nenek', pasar: 'pasar' }
};
/** Yang boleh berucap dengan titik dua (punya suara sendiri). Satir hanya punya satu suara. */
const PENGUCAP = { senter: 'adik anak ibu bapak ayah nenek kakek kakak istri teman'.split(' '), '3d': 'ibu bapak kakak karin adik nenek kakek'.split(' ') };
/** Benda yang punya wajah dan boleh menjadi pencerita film keluarga. Cocok dengan pipeline: diperiksa naskah-tempel.mjs. */
const BENDA_KARIN = { kulkas: 'kulkas', tv: 'tivi', jam: 'jam', kipas: 'kipas angin', sandal: 'sandal', motor: 'motor', celengan: 'celengan', tas: 'tas sekolah', lemari: 'lemari', magicom: 'penanak nasi', sapu: 'sapu', bantal: 'bantal', hp: 'ponsel' };
const ORANG_UCAP = new Set('bapak ibu ayah mama papa emak nenek kakek kakak adik anak istri suami teman tetangga karin kurir penjual pembeli kasir satpam dosen guru bos rt'.split(' '));
const WAKTU_NASKAH = { pagi: 'pagi', subuh: 'pagi', siang: 'siang', sore: 'sore', magrib: 'sore', maghrib: 'sore', petang: 'sore', malam: 'malam', 'tengah malam': 'malam' };
/** Berhenti: isi yang tidak dibuat di kanal mana pun. Sempit dengan sengaja; penilai mesin lapis kedua. */
const TIDAK_AMAN = /(?<![a-z])(bunuh diri|gantung diri|menyayat|mutilasi|memutilasi|dimutilasi|memenggal|dipenggal|perkosa|memperkosa|diperkosa|pemerkosa\w*|cabul|mencabuli|dicabuli|pencabulan|bugil|telanjang|porno\w*|bersetubuh|mesum|sange|kafir|aseng)(?![a-z])/i;
const IBADAH = /(?<![a-z])(sh?[ao]lat|sembahyang|azan|adzan|mengaji|ngaji|pengajian|ayat|al-?quran|alkitab|masjid|musala|mushola|gereja|wihara|vihara|kiai|kyai|ustaz\w*|ustad\w*|pendeta|pastor|biksu|tuhan|allah|tahlilan|puasa|berdoa|mendoakan|didoakan|doa|doanya)(?![a-z])/i;
const MAKHLUK = /(?<![a-z])(pocong|kuntilanak|genderuwo|tuyul|sundel bolong|setan|iblis|jin|hantu|arwah|kafan|dukun|santet|jimat|tumbal|kesurupan|sesajen|mayat|jenazah|(ber)?darah)(?![a-z])/i;
const MEREK_NASKAH = /(?<![a-z])(whatsapp|wa|gojek|grab|shopee|tokopedia|lazada|instagram|tiktok|facebook|youtube|google|indomaret|alfamart|indomie|honda|yamaha|toyota|avanza|suzuki|samsung|iphone|aqua|netflix|pertamina|telkomsel)(?![a-z])/i;
const PEJABAT = /(?<![a-z])(presiden|wapres|menteri|gubernur|bupati|wali ?kota|partai \p{L}+|polri|polisi|tentara|tni)(?![a-z])/iu;
const KASAR = /(?<![a-z])(bodoh|goblok|tolol|bego|dungu|idiot|anjing|bangsat|kampret|brengsek|gembrot|banci|bencong|autis|kampungan|udik)(?![a-z])/i;
const KATA_SAMBUNG = /^(padahal|tapi|terus|jadi|makanya|soalnya|akibatnya|gara-gara|habis itu|ternyata|rupanya|pas|begitu|lalu|akhirnya|waktu|sampai|dan|karena|malamnya|paginya|sorenya|siangnya|besok\w*|sejak|sekarang|kalau|tiap|dulu|malah|nah|eh|anehnya|untungnya|sayangnya|lama-lama)(?!\p{L})|[,.] (padahal|tapi|jadi|makanya|soalnya|terus|karena|sampai|malah|gara-gara)(?!\p{L})/iu;
const kataNaskah = (s) => String(s || '').trim().split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
const kapital = (s) => { const i = s.search(/[\p{L}\p{N}]/u); return i < 0 ? s : s.slice(0, i) + s.charAt(i).toUpperCase() + s.slice(i + 1); };

/** Tanda baca dan spasi dirapikan; kata-katanya tidak disentuh. */
function rapiTanda(s) {
  return String(s ?? '').normalize('NFC').replace(/[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFE00-\uFE0F\uFEFF]/g, '').replace(/[\u{1F3FB}-\u{1F3FF}]|\p{Extended_Pictographic}/gu, ' ').replace(/[“”„‟«»″＂]/g, '"').replace(/[‘’‚‛′´`]/g, "'").replace(/：/g, ':').replace(/，/g, ',').replace(/[。．]/g, '.').replace(/？/g, '?').replace(/！/g, '!')
    .replace(/\*+|~~|(?<![\p{L}\p{N}])_+|_+(?![\p{L}\p{N}])/gu, '').replace(/…/g, '...').replace(/\s+/g, ' ').replace(/(?<=[\p{L}\p{N}"'?!.,]) ?[–—] ?(?=[\p{L}\p{N}"'])/gu, (m, i, t) => (/\d/.test(t[i - 1]) && /\d/.test(t[i + m.length]) ? '-' : ', '))
    .replace(/ +([.,!?;:])/g, '$1').replace(/([!?])\1+/g, '$1').replace(/,[,\s]*(?=[,.!?])/g, '').replace(/\.{4,}/g, '...').replace(/(?<!\.)\.\.(?!\.)/g, '.').replace(/([!?])\.+|\.+([!?])/g, '$1$2').replace(/\.,/g, '.')
    .replace(/([,;])(?=\p{L})/gu, '$1 ').replace(/([.!?])(?=\p{Lu}\p{Ll})/gu, '$1 ').trim();
}
/** Satu kalimat: tanda baca rapi, huruf awal besar, dan titik di ujung bila lupa. Koma di ujung dibiarkan (kalimat yang sengaja menggantung). */
function rapiKalimat(s) { let t = rapiTanda(s); const q = t.match(/^"([^"]*)"$/) || t.match(/^'([^']*)'$/); if (q) t = q[1].trim(); if ((t.match(/"/g) || []).length === 1) t = t.replace('"', ''); t = kapital(t.replace(/^[.,;:!?\s]+(?=[\p{L}\p{N}"'])/u, '')); return t && !/[.,!?;:]["')]?$/.test(t) ? t + '.' : t; }
const KEPALA = /^(judul|title|pencerita|narator|yang bercerita|bicara|yang bicara|yang berucap)\s*[:=]\s*(.*)$/i;
const potongKalimat = (t) => t.split(/(?<=[.!?]["')]?)\s+(?=["'(]?\p{Lu})/u).map((x) => x.trim()).filter(Boolean);
/**
 * Membaca tempelan dari HP. Dua bentuk: kepala JUDUL/PENCERITA/BICARA, "---", lalu "kalimat | tempat | waktu | yang terlihat"; atau polos, satu kalimat per baris.
 * Kembali { judul, pencerita, bicara, kalimat: [{ teks, siapa?, tempat?, waktu?, gambar? }] }. Urutan dan isi kata selalu sama dengan yang ditempel.
 */
function bacaNaskah(teks, profil = 'satir') {
  const n = { judul: '', pencerita: '', bicara: '', kalimat: [] }, L = [];
  for (let b of String(teks ?? '').split(/\r\n?|[\n\u000B\u000C\u0085\u2028\u2029]/)) {
    b = b.replace(/[｜¦│┃❘∣]/g, '|').replace(/[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFE00-\uFE0F\uFEFF]/g, '').replace(/\s+/g, ' ').trim(); if (!b || /^`{3}/.test(b) || /^[-–—_=*~.#\s]{2,}$|^[–—_=]$/.test(b) || (/\|/.test(b) && /^[-–—:=|\s]+$/.test(b))) continue;
    b = b.replace(/^(#{1,6}|>)\s+/, '').replace(/^\(?\d{1,2}[.)]\s*(?=["'“”‘’(*_]*\p{L})/u, '').replace(/^\(?(\d{1,2})[.)]\s+(?=\d)/, (m, d) => (Number(d) === L.length + 1 ? '' : m)).replace(/^[-–—•●▪◦·*+]\s+(?=\S)/, ''); if (b && !/^\|?\s*kalimat\s*\|\s*tempat\s*\|/i.test(b)) L.push(b);
  }
  const kolom = L.filter((b) => b.includes('|')).length, pipa = kolom > 0 && kolom * 2 >= L.filter((b) => !KEPALA.test(b.replace(/[*_]/g, ''))).length; let tunda = '';
  const kepala = { judul: 'judul', title: 'judul', pencerita: 'pencerita', narator: 'pencerita', 'yang bercerita': 'pencerita' };
  L.forEach((b, i) => {
    const h = !n.kalimat.length && !tunda && rapiTanda(b).match(KEPALA); if (h) { const k = kepala[h[1].toLowerCase()] || 'bicara', v = h[2].trim().replace(/^"(.*)"$/, '$1'); n[k] = k === 'judul' ? v.slice(0, 120) : v.toLowerCase().replace(/[.!?]+$/, '').slice(0, 60); return; }
    let P = b.split('|').map((x) => x.trim()); const z = n.kalimat[n.kalimat.length - 1];
    if (b.startsWith('|')) { if (z && !tunda && !b.endsWith('|') && !(z.gambar || '') && P.length - 1 <= 3 && P.length - 1 + (z._n || 1) <= 4) { P.slice(1).forEach((x) => isiKolom(z, x)); return; } P = P.slice(1); } if (P.length > 1 && !P[P.length - 1] && b.endsWith('|')) P.pop();
    // tempelan yang barisnya terpotong: hanya di bentuk berkolom, karena di bentuk polos tiap baris memang satu kalimat
    if (pipa && P.length < 2) { const terus = L[i + 1], kecil = /^\p{Ll}/u.test(P[0]); if (z && !tunda && kecil && z._n === 4 && !/[.!?]$/.test(P[0]) && (!terus || !/^\p{Ll}/u.test(terus))) { z.gambar = rapiTanda(z.gambar + ' ' + P[0]); return; } if (terus && !KEPALA.test(terus) && !/[.!?]["”']?$/.test(P[0]) && /^[\p{Ll}\d,|]/u.test(terus)) { tunda = (tunda + ' ' + P[0]).trim(); return; } }
    if (tunda) { P[0] = (tunda + ' ' + P[0]).trim(); tunda = ''; } if (!/[\p{L}\p{N}]/u.test(P[0])) return;
    const k = { teks: P[0], _n: 1 }; P.slice(1, 4).forEach((x) => isiKolom(k, x)); if (P.length > 4) k.gambar = rapiTanda([k.gambar, ...P.slice(4)].filter(Boolean).join(', ')); n.kalimat.push(k);
  });
  if (tunda) n.kalimat.push({ teks: tunda, _n: 1 });
  // bentuk polos: baris yang berisi banyak kalimat dipecah per kalimat
  if (!pipa) n.kalimat = n.kalimat.flatMap((k) => { const t = potongKalimat(rapiTanda(k.teks)); return t.length > 1 && (n.kalimat.length < 4 || t.length > 3 || kataNaskah(k.teks).length > 20) && !/^\p{L}[\p{L} ]{1,18}:/u.test(k.teks) ? t.map((x) => ({ ...k, teks: x })) : [k]; });
  if (profil === '3d' && !n.pencerita && !pipa && n.kalimat.length > 4 && kataNaskah(n.kalimat[0].teks).length <= 2 && !/[.!?,:]$/.test(n.kalimat[0].teks.trim())) n.pencerita = n.kalimat.shift().teks.trim().toLowerCase(); // baris pertama = pencerita
  const kenal = new Set([...(PENGUCAP[profil] || []), ...ORANG_UCAP, ...n.bicara.split(/\s*[,&/]\s*|\s+dan\s+/).filter(Boolean)]);
  n.kalimat = n.kalimat.map((k) => {
    const o = {}, t = rapiTanda(k.teks), u = t.match(/^(\p{L}[\p{L} ']{0,18}?)\s*:\s*(.*[\p{L}\p{N}].*)$/u), s = u && u[1].toLowerCase(); if (s && ['pencerita', 'narator'].includes(s)) o.teks = rapiKalimat(u[2]); else if (s && kenal.has(s)) { o.siapa = s; o.teks = rapiKalimat(u[2]); } else o.teks = rapiKalimat(t);
    const w = rapiTanda(k.waktu || '').toLowerCase().replace(/\.$/, ''), tp = rapiTanda(k.tempat || '').replace(/\.$/, ''); if (tp) o.tempat = tp.slice(0, 60); if (w) o.waktu = WAKTU_NASKAH[w] || w.slice(0, 30); if (k.gambar) o.gambar = rapiTanda(k.gambar).replace(/\.$/, '').slice(0, 160); return o;
  }).filter((k) => /[\p{L}\p{N}]/u.test(k.teks));
  return n;
}
function isiKolom(k, x) { const nama = ['teks', 'tempat', 'waktu', 'gambar'][k._n]; if (nama) { k[nama] = x; k._n++; } else k.gambar = [k.gambar, x].filter(Boolean).join(', '); }
const labelUcap = (k) => (k.siapa ? kapital(k.siapa) + ': ' : '') + k.teks;
/** Bentuk rapi yang tampil di kotak ketik. bacaNaskah(tulisNaskah(n)) = n. */
function tulisNaskah(n) {
  const kol = n.kalimat.some((k) => k.tempat || k.waktu || k.gambar), kepala = [n.judul && 'JUDUL: ' + n.judul, n.pencerita && 'PENCERITA: ' + n.pencerita, n.bicara && 'BICARA: ' + n.bicara].filter(Boolean);
  return [...kepala, ...(kepala.length ? ['---'] : []), ...n.kalimat.map((k) => (kol ? [labelUcap(k), k.tempat || '', k.waktu || '', k.gambar || ''].join(' | ').replace(/(\s*\|\s*)+$/, ' | ').replace(/\s+$/, '') : labelUcap(k)))].join('\n');
}
/** Nama tempat di pipeline; '' = tidak ada gambarnya; null = jenis ini tidak memakai daftar tempat, atau kolomnya kosong. */
function kenaliTempat(t, profil) { const D = TEMPAT_NASKAH[profil]; if (!t || !D) return null; const s = String(t).toLowerCase().replace(/[^a-z ]/g, ' ').replace(/^\s*(di|ke)\s+/, '').replace(/\s+/g, ' ').trim(); for (const [id, a] of Object.entries(D)) if (id.replace(/_/g, ' ') === s || a.split(', ').includes(s)) return id; const c = Object.entries(D).flatMap(([id, a]) => a.split(', ').map((x) => [id, x])).filter(([, x]) => s.startsWith(x + ' ')).sort((a, b) => b[1].length - a[1].length)[0]; return c ? c[0] : ''; }
/** Kalimat panjang dipecah di kata sambung terdekat dari tengah; kata-katanya tetap. */
function pecahDua(t) {
  const w = t.split(' '), c = []; w.forEach((x, i) => { if (i > 2 && i < w.length - 2) { const koma = /,$/.test(w[i - 1]), s = /^(tapi|terus|jadi|soalnya|padahal|karena|makanya|lalu|sampai|sementara|akhirnya|malah)$/i.test(x), titik = /[.!?]$/.test(w[i - 1]); if (koma || s || titik) c.push([Math.abs(i - w.length / 2) - (s ? 2 : 0) - (titik ? 3 : 0), i]); } }); if (!c.length) return '';
  const i = c.sort((a, b) => a[0] - b[0])[0][1]; return rapiKalimat(w.slice(0, i).join(' ').replace(/,$/, '')) + '\n' + rapiKalimat(w.slice(i).join(' '));
}
/** Isi yang menghentikan pembuatan, untuk ide dan naskah. '' = aman. ibadahHenti: horor tidak memakai unsur ibadah (keputusan pemilik). */
const tidakAman = (t, profil) => (String(t).match(TIDAK_AMAN) || (profil === 'senter' ? String(t).match(IBADAH) : null) || [''])[0];
/**
 * Pemeriksaan kode, langsung di layar. masalah: [{ n (nomor kalimat dari 0, -1 = seluruh naskah), henti, kata, saran? }]; saran: { jadi?, tempat?, kata } hanya dipakai bila ditekan pemilik.
 * henti = isi tidak aman atau gambarnya tidak bisa dibuat. Selain itu peringatan, boleh diteruskan.
 */
function periksaNaskah(n, profil) {
  const U = UKURAN[profil] || UKURAN.satir, K = n.kalimat, m = [], add = (i, kata, x = {}) => m.push({ n: i, henti: false, kata, ...x }), hidup = (PENULIS[profil] || {}).gambar, D = TEMPAT_NASKAH[profil];
  const bagian = profil === 'senter' ? K.flatMap((k) => potongKalimat(k.teks)) : K.map((k) => k.teks), jml = bagian.length, kt = K.reduce((a, k) => a + kataNaskah(k.teks).length, 0), detik = Math.round(kt / U.laju + jml * U.jeda);
  if (!K.length) add(-1, 'Belum ada kalimatnya.', { henti: true });
  else if (jml < U.keras[0]) add(-1, `Baru ${jml} kalimat. ${U.nama} perlu paling sedikit ${U.keras[0]} supaya bisa jadi video.`, { henti: hidup });
  else if (jml > U.keras[1]) add(-1, `${jml} kalimat terlalu banyak untuk satu video ${U.nama} (paling banyak ${U.keras[1]}).`, { henti: hidup });
  else if (detik < U.detik[0]) add(-1, `Kira-kira ${detik} detik, agak pendek. Yang pas ${U.detik[0]} sampai ${U.detik[1]} detik.`); else if (profil === '3d' && detik > 105) add(-1, `Kira-kira ${detik} detik, terlalu panjang. Facebook hanya menerima 90 detik, jadi kurangi ${Math.ceil((detik - 90) / 4)} kalimat.`, { henti: true }); else if (detik > U.detik[1]) add(-1, `Kira-kira ${detik} detik, agak panjang. Yang pas ${U.detik[0]} sampai ${U.detik[1]} detik.`);
  const cek = (i, t) => { const a = tidakAman(t, profil); if (a) return add(i, `"${a}" tidak bisa ditayangkan${IBADAH.test(a) ? ' di cerita seram (tidak memakai unsur ibadah)' : ''}. Ganti atau hapus kalimatnya.`, { henti: true });
    for (const [re, k] of [[IBADAH, 'menyangkut ibadah: jangan dijadikan bahan lucu'], [profil === 'senter' ? MAKHLUK : /(?!)/, 'biasanya tidak dipakai di Sorot Misteri (seramnya dari kejadian), dan tidak ada gambarnya'], [MEREK_NASKAH, 'nama merek: lebih aman pakai sebutan umum'], [PEJABAT, 'jabatan atau lembaga sungguhan: pastikan tidak menuduh siapa pun'], [KASAR, 'kata kasar: bisa menyinggung penonton']]) { const x = t.match(re); if (x) add(i, `"${x[0]}" ${k}.`); } };
  if (n.judul) cek(-1, n.judul);
  K.forEach((k, i) => {
    cek(i, k.teks); const j = Math.max(...(profil === 'senter' ? potongKalimat(k.teks) : [k.teks]).map((x) => kataNaskah(x).length)); if (j > U.maks) { const b = pecahDua(k.teks); add(i, `${j} kata, susah diikuti sekali dengar.`, b ? { saran: { jadi: b, kata: 'Pecah jadi dua' } } : {}); }
    if (D && k.tempat && kenaliTempat(k.tempat, profil) === '') add(i, `Tempat "${k.tempat}" belum ada gambarnya.`, { henti: hidup, saran: { tempat: '', kata: 'Biar mesin yang pilih tempatnya' } });
    if (k.siapa) { if (!PENGUCAP[profil]) add(i, `Di sini hanya ada satu suara, jadi "${kapital(k.siapa)}:" tidak dibacakan dan ucapannya dibaca narator.`, { saran: { jadi: `Kata ${kapital(k.siapa)}, ${/^(aku|saya|kamu|dia|kok|lho|loh|udah|sudah|ini|itu|jangan|biar|nggak|tidak|kalau|mana|siapa|apa|kenapa|ya|oh|wah|eh|lah)(?!\p{L})/iu.test(k.teks) ? k.teks.charAt(0).toLowerCase() + k.teks.slice(1) : k.teks}`, kata: 'Jadikan cerita biasa' } }); else if (!PENGUCAP[profil].includes(k.siapa)) add(i, `"${kapital(k.siapa)}" belum punya suara. Yang ada: ${PENGUCAP[profil].join(', ')}.`, { saran: { jadi: `Kata ${kapital(k.siapa)}, ${k.teks}`, kata: 'Jadikan cerita biasa' } }); }
    else { const u = k.teks.match(/^(\p{L}[\p{L} ']{0,18}):\s/u); if (u) add(i, `"${u[1]}:" tidak dikenal sebagai orang yang bicara, jadi ikut dibacakan.`); }
    if (/[<>{}[\]\\^=@#]|https?:/.test(k.teks)) add(i, 'Ada tanda yang tidak enak dibacakan. Hapus kalau tidak perlu.');
  });
  const suara = new Set(K.map((k) => k.siapa).filter(Boolean)); if (PENGUCAP[profil] && suara.size > 1) add(-1, `Yang bicara ada ${suara.size} orang (${[...suara].join(', ')}). Satu video baru bisa memakai satu suara tokoh selain pencerita.${profil === '3d' ? ' Pilih satu yang berucap, yang lain dijadikan cerita, misalnya: Bapak bilang sudah malam.' : ''}`, profil === '3d' ? { henti: true } : {});
  if (profil === '3d' && n.pencerita && !Object.entries(BENDA_KARIN).flat().some((x) => new RegExp(`(^| )${x}( |$)`).test(String(n.pencerita).toLowerCase()))) add(-1, `"${kapital(n.pencerita)}" belum punya wajah, jadi belum bisa bercerita. Ganti dengan: ${Object.values(BENDA_KARIN).join(', ')}.`, { henti: true });
  if (jml >= 6) { const s = bagian.slice(1).filter((t) => KATA_SAMBUNG.test(t)).length; if (s < Math.floor(jml / 5)) add(-1, 'Kalimatnya masih berdiri sendiri-sendiri. Sambungkan sebab dan akibatnya, misalnya dengan "jadi", "soalnya", "tapi", atau "akhirnya".'); }
  if (profil === 'satir' && K.length && !K.slice(-2).some((k) => /\?/.test(k.teks))) add(-1, 'Belum ada pertanyaan di akhir. Penonton lebih sering berkomentar kalau ditanya.');
  if (!n.judul && K.length) add(-1, 'Judulnya belum ada. Nanti dipakai awal kalimat pertama.');
  return { masalah: m, henti: m.some((x) => x.henti), hitung: { kalimat: jml, kata: kt, detik } };
}
/** Saran yang ditekan pemilik: satu-satunya jalan mesin mengganti kata-katanya. */
function pakaiSaran(n, i, s) { const k = n.kalimat[i]; if (!k || !s) return n; if (s.tempat !== undefined) { delete k.tempat; if (s.tempat) k.tempat = String(s.tempat).slice(0, 60); } if (s.jadi) { const t = String(s.jadi).split('\n').map(rapiKalimat).filter(Boolean).slice(0, 3), { siapa, ...sisa } = k, tetap = siapa && !/^Kata /.test(t[0]) ? { siapa } : {}; if (t.length) n.kalimat.splice(i, 1, ...t.map((x) => ({ ...sisa, ...tetap, teks: x }))); } return n; }
const judulTulisan = (t) => t.judul || (t.kalimat && t.kalimat[0] ? kataNaskah(t.kalimat[0].teks).slice(0, 7).join(' ').replace(/[.,!?;:]+$/, '') : '') || String(t.ide || (t.berita || {}).judul || 'Tanpa judul').slice(0, 80);
/* akhir naskah:murni */

// Keadaan: ditulis (mesin menulis ide) · dinilai (mesin membaca naskah pemilik) · siap (menunggu pemilik) · gagal (penulisnya gagal) · ditolak (isi tidak aman) · dibuat (video dibuat) · jadi · tabungan (pembuat gambarnya belum siap)
// KV 'tulisan' = daftar ringkas (terbaru dulu, paling banyak BATAS_TULISAN); isinya di 'tulis:<id>', bahan dari mesin di dalamnya (bahan).
const BATAS_TULISAN = 60, MENUNGGU_MESIN = ['ditulis', 'dinilai'], BISA_DIUBAH = ['siap', 'gagal', 'ditolak', 'tabungan'], JENIS_KARIN = ['biasa', 'spesial', 'khusus'];
const bacaTulisan = async (env, id) => (/^t[\w-]{4,40}$/.test(String(id)) ? bukaTabungan(await kvGet(env, 'tulis:' + id)) : null);
/** Naskah yang dulu hanya disimpan karena pembuat gambarnya belum ada: siap dibuat begitu pembuatnya siap. */
const bukaTabungan = (t) => (t && t.status === 'tabungan' && (PENULIS[t.profil] || {}).gambar ? { ...t, status: 'siap' } : t);
const galat = (kata, x = {}) => Object.assign(new Error(kata), x);
async function simpanTulisan(env, t) {
  const L = (await kvGet(env, 'tulisan', [])).filter((x) => x.id !== t.id), lama = L.length >= BATAS_TULISAN ? L.map((x) => x.status).lastIndexOf('jadi') : -1; if (lama >= 0) L.splice(lama, 1); if (L.length >= BATAS_TULISAN) throw galat(`Sudah ada ${BATAS_TULISAN} tulisan. Hapus yang tidak dipakai dulu.`);
  t.diubah = Date.now(); await kvPut(env, 'tulis:' + t.id, t, t.status === 'jadi' ? 90 * 86400 : undefined);
  L.unshift({ id: t.id, profil: t.profil, asal: t.asal, status: t.status, judul: judulTulisan(t).slice(0, 90), kalimat: t.kalimat.length, ...(t.sumber ? { sumber: t.sumber } : {}), ...(t.jenis ? { jenis: t.jenis } : {}), ...(t.tanggal ? { tanggal: t.tanggal } : {}), ...(t.pesan ? { pesan: String(t.pesan).slice(0, 160) } : {}), ...(t.video ? { video: t.video } : {}), dibuat: t.dibuat, diubah: t.diubah }); await kvPut(env, 'tulisan', L); return t;
}
async function buangTulisan(env, t) {
  await env.KV.delete('tulis:' + t.id); await kvPut(env, 'tulisan', (await kvGet(env, 'tulisan', [])).filter((x) => x.id !== t.id));
  const k = (t.berita || {}).kunci; if (k && !t.video) { const d = await kvGet(env, 'dipakai', []); if (d.includes(k)) await kvPut(env, 'dipakai', d.filter((x) => x !== k)); } // beritanya boleh dipilih lagi
}
const labelTulisan = (t) => labelAkun(t.profil) + (t.asal === 'naskah' ? '✍️ ' : '💡 ');
/** Menjalankan mesin untuk satu tulisan. tahap: tulis | nilai (teks saja: antrean GitHub sendiri, tidak menunggu video) | buat (video). Ke GitHub hanya nomornya. */
async function jalankanTulisan(env, t, tahap, asal = 'studio', lain = {}) {
  if (tahap === 'buat') { if ((await jumlahJobJalan(env)) >= 3) throw galat('Masih ada 3 video yang sedang dibuat atau menunggu. Tunggu salah satunya selesai (10-35 menit), lalu coba lagi.'); }
  else if ((await kvGet(env, 'tulisan', [])).filter((x) => x.id !== t.id && MENUNGGU_MESIN.includes(x.status) && Date.now() - x.diubah < 20 * 60e3).length >= 2) throw galat('Mesin masih mengerjakan dua tulisan. Tunggu sebentar (±3 menit), lalu coba lagi.');
  const s = await setelan(env), job = 'j' + Date.now().toString(36), khas = t.profil === 'satir' && t.sumber === 'keseharian', lama = t.status, teksSaja = tahap !== 'buat', manual = t.asal === 'naskah' ? 'naskah' : 'ide';
  const setel = { profil: t.profil, tulisan: t.id, tahapTulisan: tahap, ...(khas ? { sumber: 'keseharian' } : {}), ...(teksSaja && t.profil !== 'satir' ? { ideDipakai: await kvGet(env, 'ideDipakai:' + t.profil, []) } : {}), ...(t.profil !== 'satir' || khas ? { jadwal: await jadwalTayang(env, wadahNama(t.profil)) } : {}), suara: s.suara, tempo: s.tempo, suasana: s.suasana, targetKata: s.targetKata, volBgm: s.volBgm, bgm: s.bgm, channel: s.channel, channelPendek: s.channelPendek };
  const j = { job, topik: { judul: judulTulisan(t).slice(0, 300), ...(khas ? { keseharian: true } : {}) }, asal, profil: t.profil, tulisan: t.id, manual, ...(teksSaja ? { teksSaja: true } : lain.tanggal || t.tanggal ? { tanggal: lain.tanggal || { tayangTanggal: t.tanggal } } : {}), ...(lain.ganti ? { ganti: lain.ganti } : {}), tahap: 'antri', persen: 1, pesan: 'Menunggu mesin GitHub menyala (±1 menit)', mulai: Date.now(), diubah: Date.now() };
  await kvPut(env, 'job:' + job, j, 7 * 86400); if (!teksSaja) { const jobs = await kvGet(env, 'jobs', []); jobs.unshift(job); await kvPut(env, 'jobs', jobs.slice(0, 25)); } // yang teks saja tidak masuk daftar produksi: tidak menghabiskan tempat video
  Object.assign(t, { status: { tulis: 'ditulis', nilai: 'dinilai', buat: 'dibuat' }[tahap], job }); delete t.pesan; await simpanTulisan(env, t);
  try { await picuWorkflow(env, 'studio-v8-produksi.yml', { job_id: job, topik: JSON.stringify({ judul: '' }), setelan: JSON.stringify(setel), ...(teksSaja ? { mode: 'naskah' } : {}) }); }
  catch (e) { await kvPut(env, 'job:' + job, { ...j, tahap: 'gagal', persen: 0, pesan: 'Gagal memicu mesin: ' + String(e.message).slice(0, 200), diubah: Date.now() }, 7 * 86400); t.status = tahap === 'tulis' ? 'gagal' : tahap === 'nilai' ? 'siap' : lama; t.pesan = (tahap === 'nilai' ? 'Belum sempat dibaca mesin: ' : '') + String(e.message).slice(0, 200); await simpanTulisan(env, t); throw e; }
  const k = (t.berita || {}).kunci; if (k) { const d = await kvGet(env, 'dipakai', []); if (!d.includes(k)) { d.unshift(k); await kvPut(env, 'dipakai', d.slice(0, 300)); } }
  return job;
}
/** Tulisan baru atau perubahan dari studio. b: { id?, asal: ide|naskah, profil, sumber?, ide?, berita?, teks?, judul?, jenis?, tanggal? } */
async function terimaTulisan(env, b) {
  const lama = b.id ? await bacaTulisan(env, b.id) : null; if (b.id && !lama) throw galat('Tulisan itu sudah dihapus. Daftar di layarmu belum terbaru.'); if (lama && !BISA_DIUBAH.includes(lama.status)) throw galat(MENUNGGU_MESIN.includes(lama.status) ? 'Mesin sedang mengerjakannya. Tunggu selesai dulu (±3 menit).' : 'Videonya sudah dibuat dari tulisan ini. Kalau mau lain, tulis yang baru.');
  const profil = lama ? lama.profil : b.profil, P = PENULIS[profil]; if (!P) throw galat('Jenis video tidak dikenal.'); if (b.tanggal && !/^\d{4}-\d{2}-\d{2}$/.test(b.tanggal)) throw galat('Tanggalnya belum benar.'); if (b.tanggal && b.tanggal < tanggalWib()) throw galat('Tanggal itu sudah lewat.');
  const jenis = profil === '3d' ? (JENIS_KARIN.includes(b.jenis) ? b.jenis : (lama || {}).jenis || 'biasa') : ''; if (jenis === 'spesial' && !(b.tanggal || (lama || {}).tanggal)) throw galat('Episode spesial terikat tanggal. Pilih tanggalnya dulu.');
  const t = lama || { id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), profil, asal: b.asal === 'ide' ? 'ide' : 'naskah', ...(profil === 'satir' ? { sumber: b.sumber === 'berita' ? 'berita' : 'keseharian' } : {}), judul: '', pencerita: '', bicara: '', kalimat: [], dibuat: Date.now() }; if (jenis) t.jenis = jenis; if (b.tanggal !== undefined && profil === '3d') { if (b.tanggal) t.tanggal = b.tanggal; else delete t.tanggal; }
  if (!lama && t.asal === 'ide') {
    if (!P.ide) throw galat('Penulis untuk jenis ini belum siap. Yang sudah bisa: tulis naskahnya sendiri.');
    if (b.berita && b.berita.judul) { const x = b.berita; t.sumber = 'berita'; t.berita = { judul: String(x.judul).slice(0, 300), ringkas: String(x.ringkas || '').slice(0, 600), cuplikan: (Array.isArray(x.cuplikan) ? x.cuplikan : []).slice(0, 4).map((y) => String(y).slice(0, 400)), link: /^https?:/.test(x.link || '') ? String(x.link).slice(0, 400) : '', kunci: String(x.kunci || '').slice(0, 200) }; }
    else { t.ide = rapiTanda(String(b.ide || '').slice(0, 1200)).slice(0, 600); if (kataNaskah(t.ide).length < 3) throw galat('Tulis idenya sedikit lebih panjang, paling tidak tiga kata.'); const a = tidakAman(t.ide, profil); if (a) throw galat(`"${a}" tidak bisa ditayangkan. Ganti idenya.`); }
    await jalankanTulisan(env, t, 'tulis'); return { t };
  }
  if (String(b.teks || '').length > 12000) throw galat('Naskahnya terlalu panjang untuk satu video.'); const n = bacaNaskah(b.teks, profil); if (b.judul && !n.judul) n.judul = rapiTanda(b.judul).slice(0, 120); if (b.pencerita && !n.pencerita) n.pencerita = rapiTanda(b.pencerita).toLowerCase().slice(0, 60);
  const p = periksaNaskah(n, profil); if (p.henti) throw galat(p.masalah.find((x) => x.henti).kata, { periksa: p });
  const sama = lama && tulisNaskah(lama) === tulisNaskah(n); Object.assign(t, n); if (!sama) { delete t.nilai; delete t.saran; delete t.aman; } delete t.pesan;
  if (!P.gambar) { t.status = 'tabungan'; return { t: await simpanTulisan(env, t) }; }
  if (lama) { t.status = 'siap'; return { t: await simpanTulisan(env, t) }; } // yang diubah tidak otomatis dibaca ulang mesin (hemat jatah); isinya tetap diperiksa sebelum direkam
  try { await jalankanTulisan(env, t, 'nilai'); } catch (e) { if (!t.diubah) { /* ditolak sebelum sempat disimpan */ t.status = 'siap'; t.pesan = 'Belum sempat dibaca mesin: ' + e.message; await simpanTulisan(env, t); } } return { t };
}
async function aksiTulisan(env, id, aksi, b = {}, asal = 'studio') {
  const t = await bacaTulisan(env, id); if (!t) { if (aksi === 'batal') return { hapus: true }; throw galat('Tulisan itu sudah dihapus. Daftar di layarmu belum terbaru.'); }
  if (aksi === 'batal') { if (t.status === 'dibuat') throw galat('Videonya sedang dibuat. Tunggu selesai, lalu hapus videonya di Antrean.'); await buangTulisan(env, t); return { hapus: true }; }
  if (aksi === 'buat') {
    if (t.status === 'dibuat' || t.status === 'jadi') throw galat(t.status === 'jadi' ? 'Videonya sudah jadi. Lihat di Antrean.' : 'Videonya sudah sedang dibuat.'); if (t.status === 'tabungan' || !(PENULIS[t.profil] || {}).gambar) throw galat('Pembuat gambarnya belum siap, jadi naskahnya disimpan dulu.'); if (t.status !== 'siap') throw galat(MENUNGGU_MESIN.includes(t.status) ? 'Mesin masih mengerjakannya. Tunggu sebentar.' : 'Naskahnya belum bisa dibuat. Tekan Ubah dulu.');
    const p = periksaNaskah(t, t.profil); if (p.henti) throw galat(p.masalah.find((x) => x.henti).kata, { periksa: p }); return { t, job: await jalankanTulisan(env, t, 'buat', asal) };
  }
  if (aksi === 'tulis') { if (t.asal !== 'ide' || t.status !== 'gagal') throw galat('Yang ini tidak perlu ditulis ulang.'); return { t, job: await jalankanTulisan(env, t, 'tulis', asal) }; }
  if (aksi === 'nilai') { if (t.status !== 'siap') throw galat('Belum bisa dibaca ulang sekarang.'); return { t, job: await jalankanTulisan(env, t, 'nilai', asal) }; }
  if (aksi === 'saran') { // satu saran ditekan: baru di sini kata-katanya berganti
    if (!BISA_DIUBAH.includes(t.status)) throw galat('Belum bisa diubah sekarang.'); const s = b.saran || (t.saran || [])[Number(b.ke)]; if (!s || !Number.isInteger(s.n) || !t.kalimat[s.n] || (s.asli && s.asli !== t.kalimat[s.n].teks)) throw galat('Saran itu sudah tidak cocok dengan naskahnya.'); if (s.jadi && tidakAman(s.jadi, t.profil)) throw galat('Saran itu tidak bisa dipakai.');
    const jml = t.kalimat.length; pakaiSaran(t, s.n, s); const geser = t.kalimat.length - jml; t.saran = (t.saran || []).filter((x) => x.n !== s.n).map((x) => (x.n > s.n ? { ...x, n: x.n + geser } : x)); return { t: await simpanTulisan(env, t) };
  }
  throw galat('Aksi tidak dikenal');
}
/** Untuk layar: tanpa bahan mesin, dengan bentuk ketik dan pemeriksaan terbaru. */
const lihatTulisan = (t) => { const { bahan, ...x } = t; return { tulisan: { ...x, judulTampil: judulTulisan(t) }, teks: tulisNaskah(t), ...(t.kalimat.length ? periksaNaskah(t, t.profil) : { masalah: [], henti: false, hitung: null }), siap: PENULIS[t.profil] }; };
/** Mesin gagal mengerjakan satu tulisan: tulisannya selamat, sebabnya ditulis. */
async function tulisanGagal(env, j, pesan) {
  const t = await bacaTulisan(env, j.tulisan); if (!t || t.job !== j.job || !['ditulis', 'dinilai', 'dibuat'].includes(t.status)) return; const teksnya = String(pesan || 'mesin berhenti tanpa kabar').slice(0, 300), tulis = t.status === 'ditulis', nilai = t.status === 'dinilai';
  t.status = tulis ? 'gagal' : 'siap'; t.pesan = (tulis ? 'Belum jadi ditulis: ' : nilai ? 'Belum sempat dibaca mesin: ' : 'Videonya gagal dibuat: ') + teksnya; await simpanTulisan(env, t);
  if (j.teksSaja) await kirimPesan(env, labelTulisan(t) + (tulis ? '<b>Idemu belum jadi ditulis</b>' : '<b>Naskahmu belum sempat dibaca mesin</b>') + `\n${esc(judulTulisan(t))}\n${esc(teksnya)}\n${tulis ? 'Idenya tersimpan. Buka studio → Buat → Naskah kamu → Coba lagi.' : 'Naskahnya tersimpan dan tetap bisa dibuat: studio → Buat → Naskah kamu.'}`);
}
const saranMesin = (t, L, K = t.kalimat) => (Array.isArray(L) ? L : []).filter((x) => x && Number.isInteger(x.n) && K[x.n] && x.kata).slice(0, 8).map((x) => ({ n: x.n, kata: String(x.kata).slice(0, 200), asli: K[x.n].teks, ...(x.jadi && String(x.jadi).trim() !== K[x.n].teks ? { jadi: String(x.jadi).slice(0, 300) } : {}) }));
/** Hasil tahap tulis atau nilai dari pipeline. d: { id, job, tahap, naskah?: { judul, kalimat }, bahan?, nilai?, saran?, catatan?, aman?, alasan? } */
async function terimaMesin(env, d, asal) {
  const t = await bacaTulisan(env, d.id), j = await kvGet(env, 'job:' + d.job); if (!t || !j || t.job !== d.job) return { abai: true }; // dibatalkan pemilik, atau laporan pekerjaan lama
  const selesai = () => kvPut(env, 'job:' + d.job, { ...j, tahap: 'selesai', persen: 100, pesan: 'Naskah siap dibaca', diubah: Date.now() }, 7 * 86400);
  if (d.tahap === 'tulis' && t.status === 'ditulis') {
    const K = ((d.naskah || {}).kalimat || []).map((k) => ({ teks: String(k.teks || '').slice(0, 400), ...(k.siapa ? { siapa: String(k.siapa).slice(0, 20) } : {}), ...(k.tempat ? { tempat: String(k.tempat).slice(0, 60) } : {}), ...(k.waktu ? { waktu: String(k.waktu).slice(0, 30) } : {}) })).filter((k) => k.teks).slice(0, 40); if (!K.length) return { galat: 'naskah kosong' };
    Object.assign(t, { status: 'siap', judul: String(d.naskah.judul || '').slice(0, 120), kalimat: K, bahan: d.bahan || null, catatan: (d.catatan || []).slice(0, 12).map((x) => String(x).slice(0, 240)), aman: true, saran: saranMesin(t, d.saran, K) }); if (d.nilai) t.nilai = d.nilai; delete t.pesan;
  } else if (d.tahap === 'nilai' && ['dinilai', 'dibuat'].includes(t.status)) {
    if (d.aman === false) Object.assign(t, { status: 'ditolak', aman: false, pesan: 'Tidak bisa ditayangkan: ' + String(d.alasan || 'isinya tidak aman').slice(0, 240) });
    else { t.aman = true; if (d.nilai) t.nilai = d.nilai; if (t.status === 'dinilai') { t.status = 'siap'; delete t.pesan; t.saran = saranMesin(t, d.saran); } }
  } else return { abai: true };
  await simpanTulisan(env, t); if (j.teksSaja) { await selesai(); await kabarNaskah(env, t, asal); } return { status: t.status };
}
const kataNilai = (n) => (n == null ? '' : n >= 7 ? 'bagus' : n >= 5 ? 'cukup' : 'masih lemah');
/** Naskah siap dibaca di bot. Isinya terlipat sampai diketuk (dulu spoiler: di HP jadi kotak bintik-bintik); sesudah tombolnya ditekan isinya hilang dari pesan. */
async function kabarNaskah(env, t, asal) {
  const p = periksaNaskah(t, t.profil), isi = t.kalimat.map(labelUcap).join('\n'), studio = asal && /^https:/.test(asal) ? [{ text: '✏️ Ubah di studio', url: asal + '/#naskah-' + t.id }] : [];
  if (t.status === 'ditolak') return kirimPesan(env, labelTulisan(t) + `<b>Naskahmu tidak bisa dibuat</b>\n${esc(judulTulisan(t))}\n${esc(t.pesan)}\nUbah dulu di studio → Buat → Naskah kamu.`, studio.length ? [studio] : undefined);
  const rata = nilaiRata(t.nilai), catat = [`${p.hitung.kalimat} kalimat, kira-kira ${p.hitung.detik} detik`, ...(rata == null ? [] : [`penilaian mesin: ${kataNilai(rata)} (${rata}/10)`]), ...((t.saran || []).length ? [`${t.saran.length} saran, lihat di studio`] : [])].join(' • ');
  return kirimPesan(env, labelTulisan(t) + `<b>Naskah siap dibaca</b>\n${esc(judulTulisan(t))}\n${esc(catat)}\n<blockquote expandable>${esc(isi.slice(0, 3000))}</blockquote>\nVideonya baru dibuat kalau kamu tekan Buat video.`, [[{ text: '🎬 Buat video', callback_data: 'n:naskahbuat:' + t.id }, { text: '✖️ Batal', callback_data: 'n:naskahtanya:' + t.id }], ...(studio.length ? [studio] : [])]);
}
const nilaiRata = (n) => { const a = n && typeof n === 'object' ? Object.values(n).map(Number).filter(Number.isFinite) : []; return a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10 : null; };
/** Tulisan yang mesinnya mati tanpa kabar (dipanggil penjaga tiap jam). */
async function penjagaTulisan(env) { for (const x of (await kvGet(env, 'tulisan', [])).filter((y) => MENUNGGU_MESIN.includes(y.status) && Date.now() - y.diubah > 30 * 60e3)) { const t = await bacaTulisan(env, x.id); if (t && MENUNGGU_MESIN.includes(t.status)) await tulisanGagal(env, { tulisan: t.id, job: t.job, teksSaja: true }, 'mesin berhenti tanpa kabar'); } }

// ====================================================================== laporan dari GitHub Actions
/** Ide dan naskah pemilik tidak pernah diterima sendiri, walau autopilot menyala (keputusan pemilik, 27 Des 2026). */
const KATA_MANUAL = 'ini dari tulisanmu sendiri, jadi menunggu kamu tekan Terima';
/** Bahan pesan bot yang dikirim mesin produksi (pipeline/pesan-bot.js). */
const balasBot = async (env, v, alasan) => ({ status: v.status, alasan, stok: hitungStok(await semuaVideo(env, wadahDari(v)), wadahDari(v)), ...(bertanggal(v) ? { tayang: { teks: tglTayang(v) ? namaTanggal(tglTayang(v)) : '', manual: !!v.tayangManual } } : {}) });
async function terimaLapor(env, d) {
  if (d.jenis === 'posting') {
    const v = await kvGet(env, 'video:' + d.id); if (!v) return;
    const tk = v.hasilPosting && v.hasilPosting.tiktok; if (tk && tk.ok && tk.manual && d.hasil && d.hasil.tiktok && d.hasil.tiktok.manual) d.hasil.tiktok = tk; // sudah ditandai lewat bot sebelum laporan ini sampai
    v.hasilPosting = d.hasil; v.status = d.ok ? 'terposting' : 'gagal_posting'; v.terposting = new Date().toISOString();
    await simpanVideo(env, v); const up = kunciHari('ulangPosting', wadahDari(v)) + akhiranJam(v.jamDipakai && { id: v.jamDipakai }); if (await kvGet(env, up)) await env.KV.delete(up); // pemicunya ternyata sampai: jangan diulang
    await segarkanBot(env, v); const h = d.hasil || {};
    if (h.umum) await kirimPesan(env, labelAkun(profilDari(v)) + `${d.ok ? '⚠️ <b>Tayang sebagian</b>, jangan diposting ulang' : '❌ <b>Posting gagal</b>'}\n${esc(v.judul)}\n${esc(String(h.umum.pesan || '').slice(0, 300))}`);
    return;
  }
  if (d.jenis === 'pesanbot') return catatPesanBot(env, d);
  if (d.jenis === 'rapikan') { // perapi antrean akun selain Satir; berkas videonya TIDAK dihapus dari gudang
    if (!AKUN[d.profil]) return { galat: 'akun tidak dikenal' }; let keluar = 0, ganti = 0; const boleh = async (id) => { const v = await kvGet(env, 'video:' + id); return v && v.profil === d.profil && ['uji_gaya', 'gaya_diterima', 'menunggu', 'antre'].includes(v.status) ? v : null; };
    // indeks ditulis SEKALI di akhir: KV hanya menerima satu tulisan per detik untuk kunci yang sama, dan mengganti isi video tidak boleh memasukkannya lagi ke antrean (24 Des 2026: 16 video uji lama muncul kembali)
    if (d.keluarkan === 'selain') { const tetap = new Set(d.tetap || []), idx = await indeks(env); let ubah = false; for (const e of idx) { if (e.profil !== d.profil || tetap.has(e.id) || ['dihapus', 'terposting', 'gagal_posting', 'memposting'].includes(e.status)) continue; const v = await kvGet(env, 'video:' + e.id); if (v && v.status === 'dihapus') { e.status = 'dihapus'; ubah = true; continue; } if (!v || !(await boleh(e.id)) || !(Date.parse(v.dibuat) < Date.parse(d.sebelum))) continue; v.status = 'dihapus'; v.diarsip = new Date().toISOString(); await kvPut(env, 'video:' + v.id, v, TTL_SELESAI); e.status = 'dihapus'; ubah = true; keluar++; } if (ubah) await kvPut(env, 'videos', idx); }
    for (const g of d.ganti || []) { const v = await boleh(g.id); if (v) { for (const k of ['aset', 'durasi', 'judul', 'caption', 'tagar', 'seri', 'ideId']) if (g[k] !== undefined) v[k] = g[k]; await kvPut(env, 'video:' + v.id, v); ganti++; } }
    if ((d.ideDipakai || []).length) { const k = 'ideDipakai:' + d.profil, di = await kvGet(env, k, []); await kvPut(env, k, [...new Set([...di, ...d.ideDipakai])].slice(-400)); }
    let gudang; if (d.cekGudang) { const rp = repoAset(env, { repo: String(d.cekGudang) }); gudang = rp === d.cekGudang && (await gh(env, `/repos/${rp}/releases/tags/gudang-video`)).status === 200; } // token Worker bisa membaca gudang privat?
    return { keluar, ganti, ...(d.cekGudang ? { gudang } : {}), sisa: (await indeks(env)).filter((e) => e.profil === d.profil && !['dihapus', 'terposting', 'gagal_posting'].includes(e.status)).map((e) => e.id) };
  }
  const j = (await kvGet(env, 'job:' + d.job)) || { job: d.job, mulai: Date.now() };
  Object.assign(j, { tahap: d.tahap, persen: d.persen, pesan: d.pesan, id: d.id || j.id, diubah: Date.now() });
  if (d.tahap === 'selesai' && d.video && !/^[\w-]{1,80}$/.test(String(d.video.id || ''))) return { galat: 'id video tidak dikenal' };
  if (d.tahap === 'selesai' && d.video) {
    if (j.tulisan) d.video.tulisan = j.tulisan; if (j.manual) d.video.manual = j.manual; for (const [k, x] of Object.entries(j.tanggal || {})) if (!d.video[k]) d.video[k] = x; /* ide atau naskah pemilik: ditandai dari catatan job di sini, bukan dari laporan mesin */
    if (d.video.tayangIkut) await bacaGeser(env); const tb = j.manual ? KATA_MANUAL : alasanTanggal(d.video);
    j.video = d.video.id; const th = (d.video.aset || {}).tokenHabis; if (th && th !== (await kvGet(env, 'gudangHabis'))) await kvPut(env, 'gudangHabis', th);
    const ada = await kvGet(env, 'video:' + d.video.id); // laporan yang sama dikirim ulang karena balasannya hilang: tombol yang sudah ditekan tidak dibatalkan
    if (ada && !['menunggu', 'uji_gaya'].includes(ada.status)) { await simpanVideo(env, ada); if (seriOtomatis(ada)) await bagianJadi(env, ada, ''); if (j.ganti && ada.status !== 'dihapus') await gantiVideoLama(env, j.ganti, ada.id); await kvPut(env, 'job:' + d.job, j, 7 * 86400); return balasBot(env, ada, ''); }
    await simpanVideo(env, { ...d.video, status: d.video.profil && d.video.profil !== 'satir' ? 'uji_gaya' : 'menunggu' }); let alasan = '';
    const st = await setelan(env); const kabar = d.bot ? async () => {} : (...x) => kirimPesan(env, ...x); // d.bot: produksi sendiri yang mengirim videonya ke bot
    if (st.autopilot && (!d.video.profil || d.video.profil === 'satir')) {
      const cek = tb ? { ok: false, alasan: tb } : lolosMutu(d.video);
      if (cek.ok) { await aksiVideo(env, d.video.id, 'setujui', 'otomatis'); await kabar(labelAkun('satir') + `🤖 <b>Diterima otomatis</b>\n${esc(d.video.judul)}\n⏱ ${d.video.durasi} dtk • ${d.video.sumber === 'keseharian' ? '🏠 Receh' : '📰 berita'}\nMasuk antrean. Tekan Tahan kalau tidak setuju.`, [[{ text: '✋ Tahan', callback_data: 'o:tahan:' + d.video.id }]]); }
      else alasan = cek.alasan, await kabar(labelAkun('satir') + `⚠️ <b>Tidak diterima otomatis</b>\n${esc(d.video.judul)}\nAlasan: ${esc(cek.alasan)}\nPeriksa di studio → Menunggu.`);
    }
    const pr = PRODUK[d.video.profil], w = wadahNama(d.video.profil), ak = AKUN[w] || (pr && w === 'satir' ? { nama: st.channel, ikon: '😵' } : null);
    if (ak) {
      if (d.video.ideId) { const k = 'ideDipakai:' + d.video.profil, di = await kvGet(env, k, []); if (!di.includes(d.video.ideId)) { di.push(d.video.ideId); await kvPut(env, k, di.slice(-400)); } }
      const sa = w === 'satir' ? st : await setelanAkun(env, w);
      if (sa.autopilot && !(pr && !pr.otomatis)) {
        const cek = tb ? { ok: false, alasan: tb } : lolosMutuAkun(d.video);
        if (cek.ok) { await aksiVideo(env, d.video.id, 'setujui', 'otomatis'); await kabar(`🤖 ${ak.ikon} <b>${ak.nama}: diterima otomatis</b>\n${esc(d.video.judul)}\n⏱ ${d.video.durasi} dtk\nMasuk antrean. Tekan Tahan kalau tidak setuju.`, [[{ text: '✋ Tahan', callback_data: 'o:tahan:' + d.video.id }]]); }
        else alasan = cek.alasan, await kabar(`⚠️ ${ak.ikon} <b>${ak.nama}: tidak diterima otomatis</b>\n${esc(d.video.judul)}\nAlasan: ${esc(cek.alasan)}\nTonton videonya, lalu tekan Terima kalau menurutmu layak.`);
      }
      if (seriOtomatis(d.video)) await bagianJadi(env, d.video, alasan);
    } else if (d.video.ideId) { const kh = (await kvGet(env, 'khDipakai', [])).filter((x) => x !== d.video.ideId); kh.push(d.video.ideId); await kvPut(env, 'khDipakai', kh.slice(-200)); } // urutan = urutan pemakaian; yang dipakai ulang pindah ke ujung
    if (j.ganti) await gantiVideoLama(env, j.ganti, d.video.id);
    if (j.tulisan) { const t = await bacaTulisan(env, j.tulisan); if (t && t.job === d.job) { Object.assign(t, { status: 'jadi', video: d.video.id }); delete t.pesan; await simpanTulisan(env, t); } }
    if (d.bot) { await kvPut(env, 'job:' + d.job, j, 7 * 86400); const v = await kvGet(env, 'video:' + d.video.id); return balasBot(env, v, alasan); }
  }
  if (d.tahap === 'gagal' && j.tulisan) await tulisanGagal(env, j, d.pesan);
  else if (d.tahap === 'gagal' && j.profil === 'senter') { const S = (await kvGet(env, 'seriSorot', [])).find((x) => x.bagian.some((b) => b.status === 'dibuat' && b.job === d.job)); if (S) await bagianGagal(env, S, S.bagian.findIndex((b) => b.job === d.job && b.status === 'dibuat')); }
  await kvPut(env, 'job:' + d.job, j, 7 * 86400);
}

// ====================================================================== YouTube OAuth (refresh token di KV)
const SCOPE_YT = 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/yt-analytics.readonly'; // analytics = baca retensi saja, posting tetap jalan tanpa izin ini
async function tokenYoutube(env, profil = 'satir') {
  const rt = await env.KV.get(kunciYt(profil)); if (!rt && profil !== 'satir') throw new Error('YouTube ' + ((AKUN[profil] || {}).nama || profil) + ' belum dihubungkan'); if (!rt) throw new Error('YouTube belum dihubungkan (buka Setelan > Hubungkan YouTube)');
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, refresh_token: rt, grant_type: 'refresh_token' }) });
  const j = await r.json(); if (!j.access_token) throw new Error('Gagal memperbarui token YouTube: ' + JSON.stringify(j).slice(0, 200));
  return j.access_token;
}

const idYt = (v) => { const y = (v.hasilPosting || {}).youtube || {}; if (!y.ok) return ''; const m = String(y.id || '').match(/^[\w-]{11}$/) || String(y.url || '').match(/(?:shorts\/|v=|youtu\.be\/)([\w-]{11})/); return m ? m[1] || m[0] : ''; };
/** Angka penonton YouTube per video satu akun (hanya membaca). Diambil saat bagian Terposting dibuka, disimpan 3 jam; bila gagal, angka lama tetap dipakai dan dicoba lagi setelah 10 menit. */
async function angkaPenonton(env, profil, daftar) { // daftar = semuaVideo yang sudah dibaca (hemat baca)
  const kunci = 'angka:' + profil, lama = await kvGet(env, kunci, { video: {} }), kini = Date.now();
  const vs = (daftar || (await semuaVideo(env, profil))).filter((v) => wadahDari(v) === profil && v.status === 'terposting').map((v) => ({ id: v.id, yt: idYt(v) })).filter((x) => x.yt);
  const adaBaru = vs.some((x) => !(x.id in lama.video)), umur = kini - (lama.dicoba || 0);
  if (!vs.length || (umur < 10 * 60e3) || (umur < 3 * 3600e3 && !lama.galat && !adaBaru)) return lama;
  const hasil = { diambil: kini, dicoba: kini, video: {} };
  try {
    const H = { headers: { authorization: 'Bearer ' + (await tokenYoutube(env, profil)) } };
    const st = {}; for (let i = 0; i < vs.length; i += 50) { const r = await fetch('https://www.googleapis.com/youtube/v3/videos?part=statistics&maxResults=50&id=' + vs.slice(i, i + 50).map((x) => x.yt).join(','), H), j = await r.json(); if (!r.ok) throw new Error('YouTube ' + r.status + ': ' + String((j.error || {}).message || '').slice(0, 120)); (j.items || []).forEach((x) => { st[x.id] = x.statistics || {}; }); }
    const an = {}; // retensi terpisah: bila izinnya tidak ada atau belum dihitung, tayangan tetap tampil
    try {
      const q = new URLSearchParams({ ids: 'channel==MINE', startDate: '2026-12-01', endDate: tanggalWib(), metrics: 'views,engagedViews,averageViewDuration,averageViewPercentage', dimensions: 'video', filters: 'video==' + vs.map((x) => x.yt).join(','), maxResults: '200', sort: '-views' });
      const r = await fetch('https://youtubeanalytics.googleapis.com/v2/reports?' + q, H), j = await r.json(); if (!r.ok) { if (r.status === 401 || r.status === 403) hasil.tanpaIzin = true; else hasil.retensiGagal = true; }
      const kol = (j.columnHeaders || []).map((x) => x.name); (j.rows || []).forEach((b) => { const o = Object.fromEntries(kol.map((n, i) => [n, b[i]])); if (o.views > 0) an[o.video] = { lanjut: Math.min(100, Math.round((o.engagedViews / o.views) * 100)), detik: Math.round(o.averageViewDuration), persen: Math.round(o.averageViewPercentage), dari: o.views }; });
    } catch (e) { hasil.retensiGagal = true; }
    const n = (x) => (x == null ? null : Number(x)); // null = YouTube menyembunyikan angkanya
    for (const x of vs) { const s = st[x.yt]; const dulu = lama.video[x.id] || {}; hasil.video[x.id] = s ? { tayang: n(s.viewCount), suka: n(s.likeCount), komentar: n(s.commentCount), retensi: an[x.yt] || (hasil.retensiGagal || hasil.tanpaIzin ? dulu.retensi : null) || null } : { hilang: true }; }
    await kvPut(env, kunci, hasil); return hasil;
  } catch (e) { const g = { ...lama, dicoba: kini, galat: String(e.message).slice(0, 200) }; await kvPut(env, kunci, g); return g; }
}

/** Kanal milik token ini: { id, judul } atau null. */
async function kanalYoutube(token) {
  const r = await fetch('https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true', { headers: { authorization: 'Bearer ' + token } });
  const j = await r.json().catch(() => ({})); const c = (j.items || [])[0]; return c ? { id: c.id, judul: (c.snippet || {}).title || '' } : null;
}

/** Kanal Satir diingat (akun lain sudah diingat sejak disambungkan), supaya tetap dikenali saat izinnya putus. */
async function ingatKanalSatir(env) { if (!(await env.KV.get('yt_refresh')) || (await env.KV.get('yt_kanal:satir'))) return; const k = await kanalYoutube(await tokenYoutube(env)); if (k) await kvPut(env, 'yt_kanal:satir', k); }
/** Nama akun lain yang sudah memakai kanal ini, atau ''. */
async function pemakaiKanal(env, id, kecuali) { for (const p of ['satir', ...Object.keys(AKUN)]) if (p !== kecuali && ((await kvGet(env, 'yt_kanal:' + p)) || {}).id === id) return p === 'satir' ? 'Satir' : AKUN[p].nama; return ''; }

// ====================================================================== alasan Jelek (sekali tekan, boleh dilewati)
// Ditanyakan SESUDAH videonya dihapus, jadi tidak menahan atau membatalkan apa pun. Satu kunci kecil per video tanpa batas waktu: tetap ada sesudah catatan videonya hilang, dan menekan dua kali hanya menimpa isian yang sama.
const ALASAN = { cerita: '📖 Cerita', gambar: '🖼 Gambar', suara: '🔊 Suara' }, TANYA_ALASAN = 'Apa yang paling kurang? Boleh dilewati.';
const kunciAlasan = (v) => `jelek:${profilDari(v)}:${v.id}`, tombolAlasan = (id) => [Object.entries(ALASAN).map(([k, t]) => ({ text: t, callback_data: `j:${k}:${id}` })), [{ text: 'Lewati', callback_data: 'j:lewati:' + id }]];
async function catatAlasan(env, id, alasan) {
  if (!Object.keys(ALASAN).includes(alasan)) throw new Error('Alasan tidak dikenal'); const v = await kvGet(env, 'video:' + id); if (!v) throw new Error('Catatan video ini sudah tidak ada');
  const x = { ide: String(v.ideId || (v.topik || {}).ideId || (v.topik || {}).kunci || '').slice(0, 80), judul: String(v.judul || '').slice(0, 120), alasan, tgl: tanggalWib() }; const { s, h } = ciriVideo(v); if (s) x.s = s; if (h) x.h = h; /* jenis cerita dan pembuka, dipakai belajar mingguan */ await kvPut(env, kunciAlasan(v), x, 0, x); return x;
}

// ====================================================================== belajar mingguan (per akun, bawaan MATI)
// Tiap Senin, untuk akun yang sakelarnya dinyalakan: angka penonton dicatat permanen, lalu paling banyak SATU hal diubah. Percobaan yang turun dikembalikan sendiri. Bukti kurang = tidak ada yang diubah.
// Yang boleh diubah hanya isi TUAS. Tokoh, gaya gambar, suara, batas isi aman, dan jumlah posting tidak disentuh.
/* belajar:murni (tanpa KV, jam, dan jaringan; bagian ini juga dijalankan uji-worker/belajar-simulasi.mjs) */
const HARI = 86400e3, TUAS = { satir: ['hook', 'panjang', 'porsi', 'jam'], senter: ['series', 'jam'], '3d': ['jam'] };
const KUNCI_TUAS = { hook: 'hook', panjang: 'targetKata', porsi: 'porsiKeseharian', series: 'porsiSeries', jam: 'jamPosting' }, OPSI_TUAS = { panjang: [55, 60, 65, 70, 75], porsi: [30, 50, 70], series: [25, 50, 75] }; // semuanya ada di pilihan layar Setelan
/**
 * Batas bukti. Video 1 sehari dan angkanya sangat naik turun, jadi batasnya sengaja tinggi; dipilih dari simulasi supaya setengah tahun tanpa beda nyata jarang menghasilkan perubahan.
 *  umur      7 hari: tayangan Shorts dan angka YouTube Analytics (terlambat 2-3 hari) baru lengkap sesudah itu
 *  tonton    100 tayangan: di bawah itu "persen lanjut menonton" bisa meleset ±10 karena kebetulan
 *  kelompok  10 video di tiap sisi: kurang dari itu satu video aneh mengubah kesimpulan
 *  z         seberapa jauh beda harus melampaui naik turun biasa (3,1 = kira-kira 1 dari 1.000 kalau cuma kebetulan; harus setinggi itu karena diuji berulang tiap minggu)
 *  beda      beda terkecil yang layak dikejar (8%)
 * Jam tayang diuji selang-seling empat minggu (coba, biasa, biasa, coba), jadi kanal yang sedang tumbuh atau turun tidak ikut terhitung sebagai pengaruh jam.
 *  jamZ      2: dengan 1,65 minggu yang kebetulan ramai membuat jam salah dipindah 11% dari kanal tiruan dalam setengah tahun; dengan 2 menjadi 7%
 *  jamCek    8 video per jam, bukan 10: kalau dua hari tiap minggu diisi Satir cerita, dua minggu hanya berisi 10 video biasa dan percobaannya hampir selalu batal
 */
const BUKTI = { umur: 7, jendela: 90, tonton: 100, kelompok: 10, z: 3.1, beda: 0.08, cek: 6, maksCoba: 42, rehatTurun: 56, rehatPakai: 28, jamTunggu: 56, jamDasar: 14, jamCek: 8, jamZ: 2, jamBeda: 0.25, jamRehat: 112, jamAwal: 17, jamAkhir: 22, meledak: 4 };
const POLA_JAM = [1, 0, 0, 1]; // 1 = minggu mencoba, 0 = minggu pembanding
const tengahDari = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : 0; };
/** Jenis pembuka dari kalimat pertama naskah Satir. Nama yang sama dipakai pipeline/hook.js. */
const jenisHook = (t) => { t = String(t || ''); return !t ? '' : /\?\s*$/.test(t) ? 'tanya' : /(?<![a-z])(kalian|(?!(tamu|jamu|ilmu|semu|jemu|[a-z]*temu)(?![a-z]))[a-z]{2,}mu)(?![a-z])/i.test(t) ? 'kamu' : /\d|(?<![a-z])(dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|puluh|belas|ratus|ribu|juta|miliar|triliun|persen|seribu|seratus|sepuluh)(?![a-z])/i.test(t) ? 'angka' : 'nyata'; };
/** Catatan permanen -> video yang sudah boleh dihitung. Video berita yang tayangannya jauh di atas biasanya dipisah: itu karena beritanya. */
function siapHitung(catat, kini) {
  const L = Object.entries(catat).filter(([, x]) => x.n && !x.p && kini - x.t >= BUKTI.umur * HARI && kini - x.t <= BUKTI.jendela * HARI).map(([id, x]) => { const [tayang, , , lanjut, detik, persen] = x.n, ada = lanjut != null && detik != null; return { id, ...x, tayang, lanjut: ada ? lanjut : null, tonton: ada ? Math.sqrt(detik * persen) : null, betah: ada ? (lanjut / 100) * Math.sqrt(detik * persen) : null }; }).sort((a, b) => a.t - b.t);
  const biasa = tengahDari(L.map((x) => x.tayang)), meledak = L.length >= 8 ? L.filter((x) => x.s === 'berita' && x.tayang > BUKTI.meledak * biasa) : [];
  return { semua: L, meledak, biasa, hitung: L.filter((x) => !meledak.includes(x)), nonton: L.filter((x) => !meledak.includes(x) && x.lanjut != null && (x.n[6] ?? x.tayang) >= BUKTI.tonton) };
}
/** Dua kelompok video dibandingkan urutannya (Mann-Whitney), bukan rata-ratanya: satu video ramai tidak bisa memenangkan kelompoknya. beda = selisih nilai tengah, 0.1 = 10% lebih tinggi. */
function bandingkan(A, B, ukur) {
  const a = A.map((x) => x[ukur]), b = B.map((x) => x[ukur]), n = a.length, m = b.length; if (!n || !m) return { n, m, z: 0, beda: 0 };
  let u = 0; for (const x of a) for (const y of b) u += x > y ? 1 : x === y ? 0.5 : 0; const ta = tengahDari(a), tb = tengahDari(b);
  return { n, m, z: (u - (n * m) / 2) / Math.sqrt((n * m * (n + m + 1)) / 12), beda: tb ? ta / tb - 1 : 0, ta, tb };
}
/** Berita dan keseharian memang beda angkanya; saat membandingkan pembuka atau panjang, tiap video dilihat terhadap nilai tengah jenisnya sendiri. */
const samakan = (L, ukur) => { const umum = tengahDari(L.map((x) => x[ukur])), per = {}; for (const s of new Set(L.map((x) => x.s))) { const a = L.filter((x) => x.s === s); per[s] = a.length >= 5 ? tengahDari(a.map((x) => x[ukur])) : umum; } return L.map((x) => ({ ...x, [ukur]: per[x.s] ? (x[ukur] / per[x.s]) * umum : x[ukur] })); };
/** Kelompok dan ukuran tiap tuas. Hasil: [{ tuas, ke, A, B, ukur, arah }], A = yang diduga lebih baik. */
function kemungkinan(p, set, H) {
  const L = H.nonton, naik = (t, d) => { const o = OPSI_TUAS[t], k = Number(set[KUNCI_TUAS[t]]); return d > 0 ? o.find((x) => x > k) : [...o].reverse().find((x) => x < k); }, hasil = [];
  const dua = (tuas, A, B, ukur, besar, kecil) => { for (const [x, y, d] of [[A, B, besar], [B, A, kecil]]) hasil.push({ tuas, ke: naik(tuas, d), arah: d, A: x, B: y, ukur }); };
  if (TUAS[p].includes('hook')) { const S = samakan(L.filter((x) => x.h), 'lanjut'); for (const h of ['kamu', 'angka', 'nyata']) /* 'tanya' tidak didorong: kalimat sambung sebelum pertanyaan terdengar janggal saat video berulang */ hasil.push({ tuas: 'hook', ke: (set.hook || {}).jenis === h ? undefined : { jenis: h, bobot: 50 }, arah: h, A: S.filter((x) => x.h === h), B: S.filter((x) => x.h !== h), ukur: 'lanjut' }); }
  if (TUAS[p].includes('panjang')) { const S = samakan(L.filter((x) => x.w), 'tonton'), w = tengahDari(S.map((x) => x.w)); dua('panjang', S.filter((x) => x.w > w), S.filter((x) => x.w <= w), 'tonton', 1, -1); }
  if (TUAS[p].includes('porsi')) dua('porsi', L.filter((x) => x.s === 'keseharian'), L.filter((x) => x.s === 'berita'), 'betah', 1, -1);
  if (TUAS[p].includes('series') && set.porsiSeries > 0 && set.porsiSeries < 100) dua('series', L.filter((x) => x.s === 'series'), L.filter((x) => x.s === 'solo'), 'betah', 1, -1);
  return hasil;
}
/** Rem: alasan Jelek dan kartu nilai tidak pernah mendorong perubahan, hanya bisa menahannya. Yang laku tetapi lebih sering ditolak pemilik atau lebih sering bermasalah tidak diperbanyak. */
function direm(k, jelek) {
  if (!['hook', 'porsi', 'series'].includes(k.tuas)) return false;
  const f = k.tuas === 'hook' ? 'h' : 's', isi = new Set(k.A.map((x) => x[f])), ditolak = (sama) => jelek.filter((x) => x[f] && isi.has(x[f]) === sama).length, dA = ditolak(true), dB = ditolak(false), kurang = (L) => { const a = L.filter((x) => x.k); return a.length >= 5 ? a.reduce((s, x) => s + Object.values(x.k).filter((y) => y === 0).length, 0) / a.length : 0; };
  return (dA >= 3 && dA / (dA + k.A.length) > dB / (dB + k.B.length || 1) + 0.15) || kurang(k.A) > kurang(k.B) + 0.5;
}
/** Hasil percobaan: null = belum cukup video. Pembuka dan porsi diuji ulang pada video BARU saja, supaya kebetulan yang memicunya tidak dihitung dua kali. */
function nilaiCoba(c, H, kini) {
  const baru = (x) => x.d >= c.mulai, dekat = (x) => c.mulai - x.t <= 60 * HARI, L = c.tuas === 'jam' ? H.hitung : H.nonton; let A, B, ukur;
  if (c.tuas === 'jam') { const m = L.filter((x) => x.t >= c.mulai && x.t < c.mulai + POLA_JAM.length * 7 * HARI); A = m.filter((x) => x.j === c.ke); B = m.filter((x) => x.j === c.dari); ukur = 'tayang'; }
  else if (c.tuas === 'panjang') { ukur = 'tonton'; const S = samakan(L, ukur); A = S.filter(baru); B = S.filter((x) => !baru(x) && dekat(x)); }
  else if (c.tuas === 'hook') { ukur = 'lanjut'; const S = samakan(L.filter((x) => x.h), ukur); A = S.filter((x) => baru(x) && x.h === c.ke.jenis); B = S.filter((x) => x.h !== c.ke.jenis && dekat(x)); }
  else { ukur = 'betah'; A = L.filter((x) => baru(x) && x.s === c.unggul); B = L.filter((x) => x.s !== c.unggul && dekat(x)); }
  const perlu = c.tuas === 'jam' ? BUKTI.jamCek : BUKTI.cek, r = { ...bandingkan(A, B, ukur), perlu }; if (c.tuas === 'jam' ? kini - c.mulai < (POLA_JAM.length + 1) * 7 * HARI : r.n < perlu && kini - c.mulai < BUKTI.maksCoba * HARI) return { ...r, putusan: null };
  if (c.tuas === 'jam' ? Math.min(r.n, r.m) < perlu : r.n < 4 || r.m < 4) return { ...r, putusan: 'sepi' };
  if (c.tuas === 'jam') return { ...r, putusan: r.z >= BUKTI.jamZ && r.beda >= BUKTI.jamBeda ? 'pakai' : r.beda < 0 ? 'turun' : 'samar' }; // jam dicoba tanpa dugaan, jadi baru dipakai kalau naiknya jelas
  return { ...r, putusan: r.beda >= 0 ? 'pakai' : 'turun' };
}
/**
 * Satu Senin untuk satu akun. masuk = { p, st, catat, jelek, set (setelan akun itu), jamLain: [jam akun lain], kini, hari: 'YYYY-MM-DD' }
 * keluar = { st, ubah: { kunci setelan: nilai } | null, hasil: { jenis, ... } untuk kalimat pesannya }
 */
function pikirBelajar({ p, st, catat, jelek = [], set, jamLain = [], kini, hari }) {
  st = JSON.parse(JSON.stringify(st)); st.minggu = hari; st.sejak = st.sejak || kini; st.riwayat = st.riwayat || []; st.rehat = st.rehat || {}; const H = siapHitung(catat, kini), kunciRehat = (t, a) => t + ':' + a, sama = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  const jamKini = Number(set.jamPosting); if (!st.jam || st.jam.kini !== jamKini) st.jam = { pemilik: jamKini, kini: jamKini }; // jam yang diganti pemilik jadi patokan baru
  const tutup = (hasil, r = {}) => { const c = st.coba; st.riwayat = [...st.riwayat, { tgl: hari, tuas: c.tuas, dari: c.dari ?? null, ke: c.ke, hasil, n: r.n || 0, beda: Math.round((r.beda || 0) * 100) }].slice(-60); st.rehat[kunciRehat(c.tuas, c.tuas === 'jam' ? '' : c.arah)] = kini + (c.tuas === 'jam' ? BUKTI.jamRehat : hasil === 'pakai' ? BUKTI.rehatPakai : BUKTI.rehatTurun) * HARI; delete st.coba; };
  const info = { diperiksa: H.semua.length, meledak: H.meledak };
  if (st.coba) {
    const c = st.coba, k = KUNCI_TUAS[c.tuas]; if (!sama(set[k], c.tuas === 'jam' ? c.kini : c.ke)) { tutup('dihentikan'); return { st, ubah: null, hasil: { jenis: 'dihentikan', c, ...info } }; } // pemilik mengubahnya sendiri: pilihannya yang berlaku
    const bentrok = c.tuas === 'jam' && jamLain.includes(c.ke), r = bentrok ? { n: 0, m: 0, putusan: 'bentrok' } : nilaiCoba(c, H, kini); let geser = null; if (!r.putusan && c.tuas === 'jam') { const j = POLA_JAM[Math.floor((kini - c.mulai) / (7 * HARI) + 0.01)] ? c.ke : c.dari; if (j !== c.kini) { c.kini = st.jam.kini = j; geser = { jamPosting: j }; } }
    if (!r.putusan) return { st, ubah: geser, hasil: { jenis: 'jalan', c, r, ...info } };
    tutup(r.putusan, r); if (c.tuas === 'jam') st.jam.kini = r.putusan === 'pakai' ? c.ke : c.dari; if (r.putusan === 'pakai') return { st, ubah: c.tuas === 'jam' ? { jamPosting: c.ke } : null, hasil: { jenis: 'pakai', c, r, ...info } };
    return { st, ubah: { [k]: c.dari ?? null }, hasil: { jenis: 'kembali', c, r, ...info } };
  }
  if (st.jam.kini !== st.jam.pemilik && jamLain.includes(jamKini) && !jamLain.includes(st.jam.pemilik)) { const c = { tuas: 'jam', dari: st.jam.pemilik, ke: jamKini }; st.jam.kini = st.jam.pemilik; return { st, ubah: { jamPosting: st.jam.pemilik }, hasil: { jenis: 'kembali', c, r: { putusan: 'bentrok' }, ...info } }; } // jam yang dulu menang sekarang dipakai akun lain
  const rehat = (t, a) => (st.rehat[kunciRehat(t, a)] || 0) > kini, semua = kemungkinan(p, set, H), teruji = (k) => k.A.length >= BUKTI.kelompok && k.B.length >= BUKTI.kelompok;
  const layak = semua.filter((k) => k.ke !== undefined && teruji(k) && !rehat(k.tuas, k.arah)).map((k) => ({ ...k, r: bandingkan(k.A, k.B, k.ukur) })).filter((k) => k.r.z >= BUKTI.z && k.r.beda >= BUKTI.beda).sort((a, b) => b.r.z - a.r.z), pilih = layak.find((k) => !direm(k, jelek));
  const mulai = (tuas, ke, arah, lain) => { st.coba = { tuas, dari: set[KUNCI_TUAS[tuas]] ?? null, ke, arah, mulai: kini, ...lain }; return { st, ubah: { [KUNCI_TUAS[tuas]]: ke } }; };
  if (pilih) return { ...mulai(pilih.tuas, pilih.ke, pilih.arah, ['porsi', 'series'].includes(pilih.tuas) ? { unggul: pilih.A[0].s } : {}), hasil: { jenis: 'mulai', c: st.coba, r: pilih.r, ...info } };
  // Jam tayang paling akhir: hanya kalau tuas lain sudah sempat dinilai dan tidak ada yang menonjol, paling jauh satu jam dari pilihan pemilik, dan tidak dipakai akun lain
  const lainTuntas = TUAS[p].filter((t) => t !== 'jam' && (t !== 'series' || semua.some((k) => k.tuas === t))).every((t) => semua.some((k) => k.tuas === t && teruji(k))) && kini - st.sejak >= BUKTI.jamTunggu * HARI, dasar = H.hitung.filter((x) => x.j === jamKini && kini - x.t <= 35 * HARI);
  const jamBebas = [jamKini - 1, jamKini + 1].filter((j) => Math.abs(j - st.jam.pemilik) <= 1 && j >= BUKTI.jamAwal && j <= BUKTI.jamAkhir && !jamLain.includes(j));
  if (!layak.length && lainTuntas && dasar.length >= BUKTI.jamDasar && H.biasa >= BUKTI.tonton && jamBebas.length && !rehat('jam', '')) { const j = jamBebas[0], x = mulai('jam', j, j, { kini: j }); st.jam.kini = j; return { ...x, hasil: { jenis: 'mulai', c: st.coba, r: { n: dasar.length }, ...info } }; }
  return { st, ubah: null, hasil: { jenis: TUAS[p].length === 1 && !jamBebas.length ? 'mentok' : semua.some(teruji) || (TUAS[p].length === 1 && dasar.length >= BUKTI.jamDasar) ? (layak.length ? 'direm' : 'belum') : 'kurang', c: layak[0], ...info } };
}
/** Kalimat pendek untuk pesan bot dan layar Setelan. */
function kataBelajar({ jenis, c, r = {}, diperiksa = 0, meledak = [], izin }, kini, jelek = []) {
  const HOOK = { kamu: 'pembuka yang menyapa “kamu”', angka: 'pembuka yang menyebut angka', nyata: 'pembuka berupa pernyataan' }, jam00 = (j) => String(j).padStart(2, '0') + '.00', per = (x) => Math.round(Math.abs(x || 0) * 100) + '%';
  const nama = !c ? '' : c.tuas === 'hook' ? HOOK[(c.ke || {}).jenis || c.arah] : c.tuas === 'panjang' ? `naskah ${c.ke} kata` : c.tuas === 'porsi' ? `Receh ${c.ke}%` : c.tuas === 'series' ? `series ${c.ke}%` : `jam tayang ${jam00(c.ke)}`, asal = !c ? '' : c.tuas === 'hook' ? 'seperti semula' : c.tuas === 'panjang' ? `ke ${c.dari} kata` : c.tuas === 'jam' ? `ke jam ${jam00(c.dari)}` : `ke ${c.dari}%`, lawan = `${r.n} lawan ${r.m} video`;
  const MULAI = { hook: () => `Video dengan ${nama} lebih jarang digeser: ${Math.round(r.ta)}% orang lanjut menonton, yang lain ${Math.round(r.tb)}% (${lawan}). Mulai sekarang dibuat lebih sering.`, panjang: () => `Video yang lebih ${c.ke < c.dari ? 'pendek' : 'panjang'} lebih betah ditonton, bedanya ±${per(r.beda)} (${lawan}). Naskah berikutnya dicoba ${c.ke} kata, tadinya ${c.dari}.`,
    porsi: () => `Video ${c.unggul} lebih betah ditonton, bedanya ±${per(r.beda)} (${lawan}). Porsi Receh dicoba ${c.ke}%, tadinya ${c.dari}%.`, series: () => `Cerita ${c.unggul} lebih betah ditonton, bedanya ±${per(r.beda)} (${lawan}). Porsi series dicoba ${c.ke}%, tadinya ${c.dari}%.`, jam: () => `Hal lain belum menunjukkan beda, jadi jam tayang yang dicoba: ${jam00(c.ke)} bergantian dengan ${jam00(c.dari)} tiap minggu. Hasilnya ±5 minggu lagi.` };
  const isi = { mulai: () => MULAI[c.tuas]() + ' Kalau turun, dikembalikan sendiri.', jalan: () => (c.tuas === 'jam' ? `Percobaan jam tayang masih jalan, minggu ini jam ${jam00(c.kini)}. Belum disimpulkan.` : `Percobaan ${nama} masih jalan: ${r.n} dari ${r.perlu} video barunya cukup umur. Belum disimpulkan, dan tidak ada yang diubah lagi.`), pakai: () => `Percobaan ${nama} diteruskan: ${r.beda >= 0.03 ? 'angkanya naik ±' + per(r.beda) : 'angkanya tidak turun'} (${r.n} video baru).`,
    kembali: () => `Percobaan ${nama} ${r.putusan === 'turun' ? 'turun ±' + per(r.beda) : r.putusan === 'samar' ? 'tidak jelas lebih baik' : r.putusan === 'bentrok' ? 'sekarang dipakai akun lain' : 'terlalu sedikit videonya untuk dinilai'}, jadi sudah dikembalikan ${asal}.`, dihentikan: () => `Setelannya diganti di tengah jalan, jadi percobaan ${nama} dihentikan. Yang berlaku setelan sekarang.`, direm: () => `Ada yang lebih betah ditonton (${nama}), tetapi lebih sering kamu tolak atau bermasalah di kartu nilai. Jadi tidak diperbanyak.`,
    mentok: () => 'Angkanya sudah dicatat. Di akun ini yang bisa dicoba baru jam tayang, dan jam di sebelahnya dipakai akun lain atau di luar 17.00-22.00. Jadi tidak ada yang diubah.',
    belum: () => `${diperiksa} video diperiksa. Belum cukup bukti ada yang lebih baik, jadi tidak ada yang diubah.`, kurang: () => `Baru ${diperiksa} video yang cukup umur, belum cukup untuk dibandingkan. Tidak ada yang diubah.`, gagal: () => 'Angka YouTube belum bisa dibaca, jadi minggu ini tidak ada yang diubah.' + (izin ? ' Izinnya belum ada: Setelan → Sambungan → YouTube → Ulangi, lalu centang semua.' : '') }[jenis]();
  const ramai = meledak.filter((x) => kini - x.t < (BUKTI.umur + 7) * HARI)[0], J = jelek.filter((x) => kini - Date.parse(x.tgl) < 28 * HARI), hit = {}; J.forEach((x) => { hit[x.alasan] = (hit[x.alasan] || 0) + 1; }); const [ak, an] = Object.entries(hit).sort((a, b) => b[1] - a[1])[0] || [], baru = J.some((x) => kini - Date.parse(x.tgl) < 7 * HARI);
  return [isi, ramai ? `“${ramai.judul}” ramai karena beritanya, jadi dihitung terpisah.` : '', baru && J.length >= 3 ? `Alasan Jelek terbanyak bulan ini: ${ak} (${an} dari ${J.length}).` : ''].filter(Boolean);
}
/* akhir belajar:murni */

const JAM_BELAJAR = 10, kunciBelajar = (p) => 'belajar:' + p, kunciCatat = (p) => 'catat:' + p, setelanDari = (env, p) => (p === 'satir' ? setelan(env) : setelanAkun(env, p));
/** Angka tiap video disimpan permanen, satu kunci per akun, ±250 huruf per video: n = saat umurnya 7-13 hari (umur yang sama untuk semua, dipakai belajar), akhir = bacaan terakhir. p = produk lain di akun yang sama: dicatat, tidak ikut dibandingkan. */
function catatAngka(catat, vs, angka, p, kini) {
  for (const v of vs) {
    const a = (angka.video || {})[v.id]; if (!a || a.hilang || a.tayang == null) continue; const r = a.retensi, t = Date.parse(v.mulaiPosting || v.terposting), baca = [a.tayang, a.suka, a.komentar, ...(r ? [r.lanjut, r.detik, r.persen, r.dari] : [])];
    const x = catat[v.id] || { t, d: Date.parse(v.dibuat), j: new Date(t + WIB).getUTCHours(), w: v.durasi, judul: String(v.judul || '').split(' | ')[0].slice(0, 60), ...(profilDari(v) !== p ? { p: profilDari(v) } : ciriVideo(v)) }; if (!Number.isFinite(x.t)) continue;
    if (!x.n && kini - x.t >= BUKTI.umur * HARI && (r || kini - x.t >= 21 * HARI)) x.n = baca; x.akhir = baca; catat[v.id] = x;
  }
  return catat;
}
/** Ciri yang dibandingkan: s = jenis cerita, h = jenis pembuka (Satir), k = kartu nilai (1 baik, 0 perlu dicek) */
const ciriVideo = (v) => { const p = profilDari(v), k = Object.fromEntries(Object.entries(v.nilai || {}).filter(([, x]) => x && x.ok !== null && x.ok !== undefined).map(([a, x]) => [a, x.ok ? 1 : 0])); return { ...(p === 'satir' ? { s: v.sumber || 'berita', h: jenisHook((v.naskah || [])[0]) } : p === 'senter' ? { s: v.seri ? 'series' : 'solo' } : {}), ...(Object.keys(k).length ? { k } : {}) }; };
// ---------------------------------------------------------------------- cadangan mingguan (pipeline/cadangan.js)
/** Kelompok catatan yang boleh dicadangkan. Izin YouTube, sesi, dan kunci sengaja TIDAK ada di sini; jangan ditambahkan. */
const CADANG = ['setelan', 'geserLebaran', 'videos', 'video:', 'ideDipakai:', 'khDipakai', 'dipakai', 'seriSorot', 'seriTanggal:', 'tulisan', 'tulis:', 'catat:', 'belajar:', 'gayaDiterima:'], RAHASIA = /token|kunci|sandi|secret|refresh|^pin$/i;
const bolehCadang = (k) => CADANG.some((x) => k.startsWith(x)) && !/^yt_/.test(k), tanpaRahasia = (k, v) => (/^setelan/.test(k) && v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).filter(([n]) => !RAHASIA.test(n))) : v);
async function bacaCadangan(env, awalan, kursor) {
  if (!awalan) return { kelompok: CADANG }; if (!CADANG.includes(awalan)) throw new Error('kelompok tidak dikenal');
  const d = await env.KV.list({ prefix: awalan, limit: 80, ...(kursor ? { cursor: kursor } : {}) }), K = d.keys.map((x) => x.name).filter(bolehCadang), isi = {};
  (await Promise.all(K.map((k) => env.KV.get(k, 'json').catch(() => null)))).forEach((v, i) => { if (v != null) isi[K[i]] = tanpaRahasia(K[i], v); }); return { isi, kursor: d.list_complete === false ? d.cursor : '' };
}
/** Hanya mengisi yang hilang. Yang tadinya siap tayang kembali menunggu: sesudah cadangan dibuat videonya mungkin sudah tayang. */
async function isiCadangan(env, b) {
  const h = { diisi: 0, sudahAda: 0 }, turun = (v) => (v && ['antre', 'memposting', 'posting'].includes(v.status) ? { ...v, status: 'menunggu' } : v);
  for (const [k, v] of Object.entries((b && b.isi) || {}).slice(0, 60)) { if (!bolehCadang(k)) continue; if ((await env.KV.get(k)) != null) { h.sudahAda++; continue; }
    const x = k.startsWith('video:') ? turun(v) : k === 'videos' && Array.isArray(v) ? v.map(turun) : v; if (x && x.klaimWorkflow && x.status === 'menunggu') delete x.klaimWorkflow; await kvPut(env, k, x); h.diisi++; }
  return h;
}
async function daftarJelek(env, p) { try { return ((await env.KV.list({ prefix: `jelek:${p}:` })).keys || []).map((x) => x.metadata).filter(Boolean); } catch (e) { return []; } }
async function ubahSetelan(env, p, ubah) { const k = p === 'satir' ? 'setelan' : 'setelanAkun:' + p, s = { ...(await kvGet(env, k, {})), ...ubah }; for (const x in ubah) if (ubah[x] === null) delete s[x]; await kvPut(env, k, s); }
/** Senin 10.00-13.00, satu akun per jam supaya tiap kejadian ringan; angka YouTube gagal dibaca = dicoba lagi jam berikutnya. Pesannya satu, dikirim sesudah semua akun yang menyala selesai. Sakelar mati = hanya membaca satu kunci kecil per akun. */
async function belajarMingguan(env, jam) {
  const hari = tanggalWib(), kini = Date.parse(hari + 'T10:00:00+07:00'), tutup = jam >= JAM_BELAJAR + 3, akun = ['satir', ...Object.keys(AKUN)], S = {}, JAM = {}; /* kini selalu Senin 10.00, jadi hitungan minggu percobaan tidak bergeser oleh jam ulang */ for (const p of akun) S[p] = await kvGet(env, kunciBelajar(p));
  const giliran = akun.filter((p) => S[p] && S[p].hidup && S[p].minggu !== hari); if (!giliran.length) return; for (const p of akun) JAM[p] = Number((await setelanDari(env, p)).jamPosting); const JS = jamSatir(await setelan(env)), tambahan = JS.length > 1 ? JS.map((x) => x.jam) : [];
  for (const p of giliran) try {
    const st = S[p], vs = await semuaVideo(env, p);
    const angka = await angkaPenonton(env, p, vs), gagal = angka.galat || angka.tanpaIzin || angka.retensiGagal; if (gagal && !tutup) continue;
    const milik = vs.filter((v) => wadahDari(v) === p && v.status === 'terposting'), catat = catatAngka(await kvGet(env, kunciCatat(p), {}), milik, angka, p, kini); if (milik.length) await kvPut(env, kunciCatat(p), catat);
    const jelek = await daftarJelek(env, p), set = await setelanDari(env, p), jamLain = akun.filter((q) => q !== p).flatMap((q) => { const { jam: j, coba: c } = S[q] || {}; return [JAM[q], ...(j && j.kini === JAM[q] ? [j.pemilik] : []), ...(c && c.tuas === 'jam' ? [c.ke, c.dari] : [])]; }).concat(p !== 'satir' ? tambahan : tambahan.length ? [JAM.satir - 1, JAM.satir, JAM.satir + 1] : []).filter(Number.isFinite); // jam yang sedang atau akan dipakai akun lain, termasuk pasangan percobaannya
    const o = gagal ? { st: { ...st, minggu: hari }, ubah: null, hasil: { jenis: 'gagal', izin: !!angka.tanpaIzin } } : pikirBelajar({ p, st, catat, jelek, set, jamLain, kini, hari }), kata = kataBelajar(o.hasil, kini, jelek);
    // Mulai: keadaan dulu, supaya percobaan tidak pernah jalan tanpa catatan. Mengembalikan: setelan dulu, supaya tidak pernah tertinggal di nilai percobaan.
    const kembali = o.hasil.jenis === 'kembali'; if (o.ubah && kembali) await ubahSetelan(env, p, o.ubah); S[p] = { ...o.st, kata: kata[0], pesan: kata, tgl: hari }; await kvPut(env, kunciBelajar(p), S[p]); if (o.ubah && !kembali) await ubahSetelan(env, p, o.ubah); if (o.ubah && 'jamPosting' in o.ubah) JAM[p] = o.ubah.jamPosting;
    if (!tutup) break;
  } catch (e) { console.warn('[belajar]', p, e.message); }
  const nyala = akun.filter((p) => S[p] && S[p].hidup), sudah = nyala.filter((p) => S[p].minggu === hari); if (!sudah.length || (sudah.length < nyala.length && !tutup)) return;
  await kirimPesan(env, '🧠 <b>Belajar mingguan</b>\n\n' + sudah.map((p) => labelAkun(p) + (S[p].pesan || []).map(esc).join('\n')).join('\n\n') + '\n\nTidak perlu dijawab.');
}
/** Dipanggil tiap jam sesudah cronJam; bekerja hanya Senin 10-13. */
async function cronBelajar(env) { const jam = sekarangWib().getUTCHours(); if (jam >= JAM_BELAJAR && jam <= JAM_BELAJAR + 3 && sekarangWib().getUTCDay() === 1) await belajarMingguan(env, jam).catch((e) => console.warn('[belajar]', e.message)); }
/** Sakelar per akun. Dimatikan saat ada percobaan: setelannya dikembalikan, kecuali sudah diganti pemilik. Catatan angka tetap disimpan. */
async function sakelarBelajar(env, p, hidup) {
  const st = (await kvGet(env, kunciBelajar(p))) || {}, c = st.coba; if (hidup) { if (!st.hidup) Object.assign(st, { hidup: true, sejak: Date.now(), kata: '' }); }
  else {
    st.hidup = false; const s = await setelanDari(env, p), ubah = {}, sama = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null), k = c && KUNCI_TUAS[c.tuas]; if (c && sama(s[k], c.tuas === 'jam' ? c.kini : c.ke)) ubah[k] = c.dari ?? null; delete st.coba;
    const h = 'hook' in ubah ? ubah.hook : s.hook; if (h && (st.riwayat || []).some((x) => x.tuas === 'hook' && x.hasil === 'pakai' && sama(x.ke, h))) ubah.hook = null; // bobot pembuka tidak ada di layar Setelan, jadi ikut mati bersama sakelarnya
    if (Object.keys(ubah).length) await ubahSetelan(env, p, ubah);
  }
  await kvPut(env, kunciBelajar(p), st); return st;
}
const NAMA_TUAS = { hook: 'jenis pembuka', panjang: 'panjang naskah', porsi: 'porsi Receh', series: 'porsi series', jam: 'jam tayang (paling jauh satu jam)' };
const lihatBelajar = (p, st) => ({ hidup: !!(st || {}).hidup, kata: (st || {}).kata || '', tgl: (st || {}).tgl || '', boleh: TUAS[p].map((t) => NAMA_TUAS[t]) });

// ====================================================================== bot Telegram (SATU ARAH: hanya notifikasi)
/** Sekali saja: lepas webhook lama & pasang deskripsi bot. Dipanggil otomatis, tidak perlu tombol. */
async function rapikanBot(env) {
  if (!env.TELEGRAM_BOT_TOKEN || (await env.KV.get('botSatuArah2'))) return;
  await tg(env, 'deleteMyCommands', {});
  await tg(env, 'setMyDescription', { description: 'Notifikasi Studio v8. Bot hanya mengirim kabar; satu-satunya yang bisa ditekan: tombol penilaian video uji gaya (Jelek / Revisi / Terima).' });
  await tg(env, 'setMyShortDescription', { short_description: 'Notifikasi Studio v8' });
  await env.KV.delete('botTombol'); // pasang ulang webhook tombol di permintaan berikutnya
  await env.KV.put('botSatuArah2', '1');
}

// Webhook HANYA untuk tombol (callback_query). Pesan/perintah teks tetap diabaikan (bot tetap satu arah untuk chat).
async function tokenTg(env) { return (await hmac(env.HOOK_SECRET || 'x', 'tg-tombol')).slice(0, 40); }
async function pasangWebhook(env, origin) {
  if (!env.TELEGRAM_BOT_TOKEN || !origin || !/^https:/.test(origin)) return;
  const tanda = origin + '|v1';
  if ((await env.KV.get('botTombol')) === tanda) return;
  const tok = await tokenTg(env);
  const r = await tg(env, 'setWebhook', { url: origin + '/tg/' + tok, secret_token: tok, allowed_updates: ['callback_query'], drop_pending_updates: true });
  if (r && r.ok) await env.KV.put('botTombol', tanda);
}
async function terimaTelegram(req, env, p) {
  const tok = await tokenTg(env);
  if (p !== '/tg/' + tok || req.headers.get('x-telegram-bot-api-secret-token') !== tok) return teks('tolak', 403);
  const u = await req.json().catch(() => ({}));
  const cq = u.callback_query; if (!cq) return teks('ok');
  const pesan = cq.message || {};
  if (String((pesan.chat || {}).id) !== String(env.TELEGRAM_CHAT_ID)) { await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: 'Bukan untukmu' }); return teks('ok'); }
  const [, aksi, id] = String(cq.data || '').split(':'), papanLama = ((pesan.reply_markup || {}).inline_keyboard || []), sedang = ['tahan', 'jelek', 'revisi', 'terima'].includes(aksi); let berganti = false;
  if (sedang) await gantiPapan(env, pesan.chat.id, pesan.message_id, [[{ text: '⏳ Sedang diproses', callback_data: 'x:tunggu:' + id }]]); // langsung terlihat berubah; tombol aslinya kembali bila gagal
  const ubah = async (tambahan, tombol = [], asli = pesan.caption || pesan.text || '') => {
    berganti = true;
    const isi = [asli, tambahan].filter(Boolean).join('\n\n');
    if (pesan.caption != null || pesan.video) await tg(env, 'editMessageCaption', { chat_id: pesan.chat.id, message_id: pesan.message_id, caption: isi.slice(0, 1000), reply_markup: { inline_keyboard: tombol } });
    else await tg(env, 'editMessageText', { chat_id: pesan.chat.id, message_id: pesan.message_id, text: isi.slice(0, 4000), reply_markup: { inline_keyboard: tombol } });
  };
  const tahan = [TOMBOL.tahan(id)], nilai = [TOMBOL.nilai(id)]; // salah tekan bisa dibalik tanpa membuka studio
  try {
    if (aksi === 'diam') await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: 'Ini hanya keterangan' });
    else if (aksi === 'tunggu') { const v = await kvGet(env, 'video:' + id); await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: v ? 'Keadaan terbaru ditampilkan' : 'Videonya sudah tidak ada' }); await gantiPapan(env, pesan.chat.id, pesan.message_id, v ? papanVideo(v) : []); } // jaga-jaga bila prosesnya terputus di tengah
    else if (aksi === 'tahan') {
      const v = await kvGet(env, 'video:' + id); if (!v) throw new Error('Video tidak ditemukan');
      if (v.status !== 'antre') { await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: 'Sudah tidak di antrean' }); await ubah('ℹ️ Video ini sudah tidak ada di antrean (status: ' + v.status + ').'); return teks('ok'); }
      await aksiVideo(env, id, 'tahan', 'telegram');
      await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: 'Ditahan' }); await ubah('✋ Ditahan: kembali ke Menunggu, tidak akan tayang sebelum kamu terima.', nilai);
    } else if (aksi === 'tiktok' || aksi === 'tiktokbatal') { // pesan posting: tandai beres tanpa membuka studio; caption tetap utuh, hanya tombolnya yang berganti
      const beres = aksi === 'tiktok'; await aksiVideo(env, id, beres ? 'tiktok_selesai' : 'tiktok_batal', 'telegram');
      const lain = ((pesan.reply_markup || {}).inline_keyboard || []).map((b) => b.filter((x) => !/^t:/.test(x.callback_data || ''))).filter((b) => b.length);
      await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: beres ? 'Beres, tercatat di TikTok' : 'Kembali jadi belum' });
      await tg(env, 'editMessageReplyMarkup', { chat_id: pesan.chat.id, message_id: pesan.message_id, reply_markup: { inline_keyboard: [...lain, [beres ? { text: '✅ Beres di TikTok (ketuk untuk batal)', callback_data: 't:tiktokbatal:' + id } : { text: '☑️ Sudah diunggah ke TikTok', callback_data: 't:tiktok:' + id }]] } });
    } else if (/^naskah(buat|tanya|kembali|batal)$/.test(aksi)) { // naskah siap dibaca: isinya hilang dari pesan sesudah tombolnya ditekan
      const kepala = (pesan.text || '').split('\n').slice(0, 3).join('\n'), papan = (b) => tg(env, 'editMessageReplyMarkup', { chat_id: pesan.chat.id, message_id: pesan.message_id, reply_markup: { inline_keyboard: b } }), jawab = (x) => tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: x });
      if (aksi === 'naskahtanya') { await jawab('Hapus naskah ini?'); await papan([[{ text: '🗑 Ya, hapus naskahnya', callback_data: 'n:naskahbatal:' + id }], [{ text: '↩️ Tidak jadi', callback_data: 'n:naskahkembali:' + id }]]); }
      else if (aksi === 'naskahkembali') { await jawab('Naskahnya tetap ada'); await papan([[{ text: '🎬 Buat video', callback_data: 'n:naskahbuat:' + id }, { text: '✖️ Batal', callback_data: 'n:naskahtanya:' + id }]]); }
      else if (aksi === 'naskahbatal') { await aksiTulisan(env, id, 'batal', {}, 'telegram'); await jawab('Naskah dihapus'); await ubah('✖️ Dibatalkan, naskahnya dihapus.', [], kepala); }
      else { await aksiTulisan(env, id, 'buat', {}, 'telegram'); await jawab('Video mulai dibuat'); await ubah('🎬 Videonya sedang dibuat. Sesudah jadi, videonya menunggu kamu tekan Terima.', [], kepala); }
    } else if (aksi === 'jelek') {
      const { v, sudah } = await aksiVideo(env, id, 'hapus', 'telegram'); await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: sudah ? 'Sudah dihapus' : 'Dihapus' });
      const terjawab = sudah && (await kvGet(env, kunciAlasan(v))); if (!/👎 Dinilai jelek/.test(pesan.caption || pesan.text || '')) await ubah('👎 Dinilai jelek, video dihapus.' + (terjawab ? '' : '\n\n' + TANYA_ALASAN), terjawab ? [] : tombolAlasan(id));
    } else if (aksi === 'lewati' || Object.keys(ALASAN).includes(aksi)) {
      if (aksi !== 'lewati') await catatAlasan(env, id, aksi); await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: aksi === 'lewati' ? 'Dilewati' : 'Dicatat, terima kasih' });
      await ubah(aksi === 'lewati' ? '' : 'Yang paling kurang: ' + ALASAN[aksi], [], (pesan.caption || pesan.text || '').replace('\n\n' + TANYA_ALASAN, ''));
    }
    else if (aksi === 'revisi') { const r = await aksiVideo(env, id, 'ulang', 'telegram'); await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: 'Revisi dimulai' }); await ubah((r.v && r.v.status !== 'dihapus' ? '🔁 Revisi: versi baru sedang dibuat (±20 menit). Video ini tetap ada di studio sampai versi barunya jadi. Job ' : '🔁 Revisi: video ini dihapus, naskah & video baru sedang dibuat (±5 menit). Job ') + (r.job || '-')); }
    else if (aksi === 'terima') {
      const v = await kvGet(env, 'video:' + id); if (!v) throw new Error('Video tidak ditemukan');
      const pv = wadahDari(v); if (pv === 'satir' || AKUN[pv]) { // Terima = masuk Siap tayang, juga bila akunnya masih mati (tayangnya menunggu akun dinyalakan)
        if (!['uji_gaya', 'gaya_diterima', 'menunggu'].includes(v.status)) { // pesan lama yang tombolnya masih ada: bilang apa yang terjadi, jangan sampai terbaca seolah tombol Terima yang menghapus (30 Des 2026)
          const kapan = v.dihapusPada ? ' pada ' + new Date(v.dihapusPada).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
          const kata = v.status === 'dihapus' ? (v.digantiOleh ? 'Video ini sudah diganti versi barunya, jadi yang ini tidak bisa diterima lagi.' : `Video ini SUDAH dihapus sebelumnya${kapan}${v.dihapusLewat ? ' lewat ' + v.dihapusLewat : ''}, bukan oleh tombol ini. Tidak bisa diterima lagi.`) : v.status === 'antre' ? 'Sudah diterima, videonya ada di Siap tayang.' : v.status === 'terposting' ? 'Video ini sudah tayang.' : v.status === 'memposting' ? 'Video ini sedang diposting.' : 'Postingnya gagal. Lihat di studio.';
          await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: kata, show_alert: v.status === 'dihapus' }); await ubah('ℹ️ ' + kata, v.status === 'antre' ? tahan : []); return teks('ok');
        }
        const { v: vb } = await aksiVideo(env, id, 'setujui', 'telegram'); const n = hitungStok(await semuaVideo(env, pv), pv), hidup = pv === 'satir' ? (await setelan(env)).postingAktif : (await setelanAkun(env, pv)).aktif;
        await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: 'Masuk antrean' }); await ubah(`✅ Diterima, masuk Siap tayang${AKUN[pv] ? ' ' + AKUN[pv].nama : ''}${vb.tayangManual ? '.\n📆 Tidak tayang sendiri: tekan Post di studio pada harinya' : bertanggal(vb) ? `.\n📆 Tayang ${namaTanggal(tglTayang(vb))}` : ` (stok ${n})`}.${hidup ? '' : '\nAkunnya belum aktif, jadi belum tayang sampai kamu nyalakan di Setelan.'}`, tahan); return teks('ok');
      }
      v.status = 'gaya_diterima'; v.diterima = new Date().toISOString(); await simpanVideo(env, v);
      await kvPut(env, 'gayaDiterima:' + (v.profil || '-'), { id, judul: v.judul, waktu: v.diterima });
      await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: 'Gaya diterima' });
      await ubah('✅ Gaya diterima. Lanjutkan di chat Claude untuk membuat gaya berikutnya.');
    } else await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: 'Tombol tidak dikenal' });
  } catch (e) { await tg(env, 'answerCallbackQuery', { callback_query_id: cq.id, text: ('Gagal: ' + e.message).slice(0, 190), show_alert: true }); }
  if (sedang && !berganti) await gantiPapan(env, pesan.chat.id, pesan.message_id, papanLama);
  return teks('ok');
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
const HALAMAN_MASUK = `<!doctype html><html lang=id><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Masuk • Studio v8</title><link rel=manifest href=/manifest.webmanifest><meta name=theme-color content=#0b1020><link rel=apple-touch-icon href=/ikon-180.png?v=2>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0d1224;color:#eef;font-family:system-ui,sans-serif}form{background:#161d36;padding:28px;border-radius:20px;width:min(88vw,340px);box-shadow:0 10px 40px #0008}h1{margin:0 0 6px;font-size:22px}p{margin:0 0 18px;color:#9aa6c8;font-size:14px}input{width:100%;box-sizing:border-box;padding:14px;border-radius:12px;border:1px solid #2c3863;background:#0d1224;color:#fff;font-size:20px;letter-spacing:6px;text-align:center}button{margin-top:14px;width:100%;padding:14px;border:0;border-radius:12px;background:#ffc93c;color:#141414;font-weight:800;font-size:16px}.e{color:#ff6b6b;font-size:13px;min-height:18px;margin-top:8px}</style>
<form onsubmit="event.preventDefault();fetch('/api/masuk',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({pin:p.value})}).then(r=>r.ok?location.reload():r.json().then(j=>e.textContent=j.galat||'PIN salah'))"><h1>🎬 Studio v8</h1><p>Masukkan PIN studio</p><input id=p type=password inputmode=numeric autocomplete=current-password autofocus><button>Masuk</button><div class=e id=e></div></form>`;

// ====================================================================== aplikasi terinstal (PWA)
const MANIFEST = JSON.stringify({
  name: 'Studio v8', short_name: 'Studio v8', start_url: '/', scope: '/', display: 'standalone', orientation: 'portrait',
  background_color: '#0b1020', theme_color: '#0b1020', lang: 'id',
  icons: ['any', 'maskable'].flatMap((purpose) => [192, 512].map((u) => ({ src: `/ikon-${u}.png?v=2`, sizes: `${u}x${u}`, type: 'image/png', purpose }))) // ?v= dinaikkan tiap gambar ikon diganti, supaya HP mengambil yang baru
});
// service worker sederhana: selalu ambil dari jaringan (data studio harus segar), cadangan halaman offline
const SW = `const HAL='/__offline';self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open('sv8').then(c=>c.put(HAL,new Response('<meta name=viewport content="width=device-width"><body style="font-family:sans-serif;background:#0b1020;color:#fff;padding:30px"><h2>📡 Tidak ada koneksi</h2><p>Studio v8 butuh internet. Coba lagi sebentar.</p>',{headers:{'content-type':'text/html'}}))))});self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));self.addEventListener('fetch',e=>{if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>caches.match(HAL)))});`;
async function ikonRepo(env, ctx, nama) {
  const cache = caches.default; const kunci = new Request('https://cache.studio/' + nama + '-' + VERSI);
  const ada = await cache.match(kunci); if (ada) return ada;
  const r = await gh(env, `/repos/${env.GH_REPO}/contents/studio-v8/ui/${nama}?ref=${env.GH_BRANCH || 'main'}`, { headers: { accept: 'application/vnd.github.raw' } });
  if (!r.ok) return teks('ikon tidak ada', 404);
  const res = new Response(await r.arrayBuffer(), { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' } });
  ctx.waitUntil(cache.put(kunci, res.clone()));
  return res;
}

// Contoh suara & musik untuk tombol "▶ Dengar" (dibuat alur GitHub studio-v8-contoh.yml, disimpan di repo)
async function indeksContoh(env) {
  const r = await gh(env, `/repos/${env.GH_REPO}/contents/studio-v8/contoh/dengar/indeks.json?ref=${env.GH_BRANCH || 'main'}`, { headers: { accept: 'application/vnd.github.raw' } });
  if (!r.ok) return { suara: {}, musik: {}, urutan: [] };
  return r.json();
}
async function berkasContoh(env, ctx, nama, v) {
  const cache = caches.default; const kunci = new Request('https://cache.studio/contoh/' + nama + '?v=' + (v || '0'));
  const ada = await cache.match(kunci); if (ada) return ada;
  const r = await gh(env, `/repos/${env.GH_REPO}/contents/studio-v8/contoh/dengar/${nama}?ref=${env.GH_BRANCH || 'main'}`, { headers: { accept: 'application/vnd.github.raw' } });
  if (!r.ok) return teks('contoh tidak ada', 404);
  const res = new Response(await r.arrayBuffer(), { headers: { 'content-type': 'audio/mpeg', 'cache-control': 'private, max-age=2592000' } });
  ctx.waitUntil(cache.put(kunci, res.clone()));
  return res;
}

// ====================================================================== halaman publik (untuk Google/TikTok)
const gayaPublik = '<meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><style>body{font-family:system-ui,sans-serif;max-width:720px;margin:0 auto;padding:28px 20px;line-height:1.6;color:#1b2437}h1{font-size:24px}h2{font-size:18px;margin-top:26px}a{color:#2f6fed}footer{margin-top:40px;color:#7a8499;font-size:13px}</style>';
const kaki = '<footer><a href="/tentang">Tentang</a> · <a href="/privasi">Kebijakan Privasi</a> · <a href="/ketentuan">Ketentuan Layanan</a></footer>';
const HALAMAN_PUBLIK = {
  '/tentang': `<!doctype html><title>Studio v8 — Setengah Sadar</title>${gayaPublik}<h1>Studio v8 — Setengah Sadar</h1><p>Studio v8 adalah alat produksi pribadi milik kanal <b>Setengah Sadar</b>, kanal video pendek bergenre <b>satir</b> tentang isu yang sedang ramai di Indonesia. Alat ini menyusun naskah, suara, dan animasi, lalu mengunggah video ke kanal milik pemiliknya sendiri setelah disetujui secara manual.</p><p>Aplikasi ini tidak melayani pengguna umum dan tidak mengumpulkan data penonton.</p><p>Kontak: melalui halaman kanal Setengah Sadar di YouTube, Facebook, atau TikTok.</p>${kaki}`,
  '/privasi': `<!doctype html><title>Kebijakan Privasi — Studio v8</title>${gayaPublik}<h1>Kebijakan Privasi</h1><p>Berlaku sejak 16 Desember 2026.</p><h2>Data yang diakses</h2><p>Studio v8 hanya mengakses akun YouTube, Facebook, dan TikTok milik pemilik kanal Setengah Sadar, dengan izin yang diberikan pemilik sendiri, untuk satu tujuan: <b>mengunggah video buatan studio ke kanal tersebut</b>. Izin YouTube yang dipakai: unggah video (youtube.upload) dan membaca info kanal (youtube.readonly).</p><h2>Penyimpanan</h2><p>Token akses disimpan di penyimpanan Cloudflare milik pemilik kanal (dilindungi enkripsi bawaan penyimpanan itu dan hanya dapat dibaca oleh Studio ini) dan tidak dibagikan kepada pihak mana pun. Studio tidak menyimpan data penonton, komentar, atau data pribadi orang lain.</p><h2>Pencabutan izin</h2><p>Pemilik dapat mencabut izin kapan saja melalui pengaturan keamanan akun Google (myaccount.google.com/permissions) atau melalui tombol putus sambungan di studio.</p><h2>Layanan pihak ketiga</h2><p>Penggunaan data yang diterima dari Google API mematuhi Kebijakan Data Pengguna Layanan API Google, termasuk persyaratan Penggunaan Terbatas. Studio juga menggunakan YouTube API Services; dengan menggunakan studio ini berlaku <a href="https://www.youtube.com/t/terms">Ketentuan Layanan YouTube</a> dan <a href="https://policies.google.com/privacy">Kebijakan Privasi Google</a>.</p>${kaki}`,
  '/ketentuan': `<!doctype html><title>Ketentuan Layanan — Studio v8</title>${gayaPublik}<h1>Ketentuan Layanan</h1><p>Berlaku sejak 16 Desember 2026.</p><p>Studio v8 adalah alat pribadi untuk kanal Setengah Sadar dan hanya dipakai oleh pemiliknya. Konten yang dihasilkan adalah <b>satir/parodi</b>; tokoh dan kutipan di dalam video adalah rekaan, sedangkan fakta berita merujuk pada pemberitaan media. Setiap video ditinjau dan disetujui pemilik sebelum diunggah. Penggunaan YouTube tunduk pada <a href="https://www.youtube.com/t/terms">Ketentuan Layanan YouTube</a>.</p>${kaki}`
};

// ====================================================================== router
/** Keadaan tiap jam tayang hari ini, hanya bila lebih dari satu (jam utama tetap terbaca di postingHariIni/lewatiHariIni). */
async function jamHariIni(env, s) { const J = jamSatir(s); return J.length < 2 ? {} : { jamTayang: await Promise.all(J.map(async (x) => ({ ...x, posting: await kvGet(env, kunciHari('posting', 'satir') + akhiranJam(x)), lewati: (await kvGet(env, kunciHari('lewatiCron', 'satir') + akhiranJam(x))) || false }))) }; }
/** Judul yang diketik pemilik: tanpa tanda berita (kunci) dan tanpa id ide bank. */
const diketik = (t) => !!(t && t.judul && !t.kunci && !t.ideId && !t.seriId);
async function api(req, env, ctx, url) {
  const p = url.pathname; const m = req.method;
  // --- tanpa login (dilindungi kunci rahasia) ---
  // klaim posting: workflow posting menanyakan dulu apakah ia yang berhak mengunggah video ini (cegah dua workflow mengunggah video sama)
  if (p === '/api/posting/klaim' && m === 'POST') {
    if (!kunciBenar(req, env)) return json({ galat: 'kunci salah' }, 401);
    const { id, run } = await req.json().catch(() => ({})); const v = id ? await kvGet(env, 'video:' + id) : null;
    if (!v) return json({ boleh: true }); // video uji (tak ada di KV)
    if (v.status === 'terposting' || (v.klaimWorkflow && v.klaimWorkflow !== String(run))) return json({ boleh: false, alasan: v.status === 'terposting' ? 'sudah terposting' : 'sudah diklaim workflow lain' });
    if (!v.klaimWorkflow) { v.klaimWorkflow = String(run); await simpanVideo(env, v); }
    const a = v.aset || {}; return json({ boleh: true, ...(profilDari(v) !== 'satir' ? { aset: { mp4: (a.mp4 || {}).id, json: (a.json || {}).id, ...(a.pendek ? { pendek: a.pendek.id } : {}) } } : {}) }); // berkas yang ditonton di studio, bukan yang namanya <id>.mp4: gambarnya mungkin sudah diganti (jenis rapikan, tidak berlaku untuk Satir)
  }
  if (p === '/api/lapor' && m === 'POST') { if (!kunciBenar(req, env)) return json({ galat: 'kunci salah' }, 401); ctx.waitUntil(pasangWebhook(env, url.origin).catch(() => {})); const hl = await terimaLapor(env, await req.json()); return json({ ok: true, ...(hl || {}) }); }
  if (p === '/api/tulisan-mesin') { if (!kunciBenar(req, env)) return json({ galat: 'kunci salah' }, 401); if (m === 'POST') { const h = await terimaMesin(env, await req.json().catch(() => ({})), url.origin); return json(h, h.galat ? 400 : 200); } const t = await bacaTulisan(env, url.searchParams.get('id')); return t ? json({ ...t, judulPakai: judulTulisan(t), kalimat: t.kalimat.map((k) => { const i = kenaliTempat(k.tempat, t.profil); return i ? { ...k, tempatId: i } : k; }) }) : json({ galat: 'tulisan tidak ditemukan' }, 404); } // naskah pemilik: diambil dan diisi pipeline
  if (p === '/api/seri-sorot') { if (!kunciBenar(req, env)) return json({ galat: 'kunci salah' }, 401); if (m === 'POST') { const h = await simpanSeri(env, await req.json().catch(() => ({}))); return json(h, h.galat ? 400 : 200); } const d = await kvGet(env, 'seriSorot:' + url.searchParams.get('id')); return d ? json(d) : json({ galat: 'series tidak ditemukan' }, 404); } // naskah series: disimpan dan diambil pipeline
  if (p === '/api/token/youtube') { if (!kunciBenar(req, env)) return json({ galat: 'kunci salah' }, 401); const pf = wadahNama(url.searchParams.get('profil')); if (pf !== 'satir' && !AKUN[pf]) return json({ galat: 'akun tidak dikenal' }, 400); try { return json({ token: await tokenYoutube(env, pf) }); } catch (e) { return json({ galat: e.message }, 400); } }
  if (p === '/api/cadangan') { if (!kunciBenar(req, env)) return json({ galat: 'kunci salah' }, 401); try { return json(m === 'POST' ? await isiCadangan(env, await req.json()) : await bacaCadangan(env, url.searchParams.get('awalan'), url.searchParams.get('kursor'))); } catch (e) { return json({ galat: e.message }, 400); } }
  if (p === '/api/masuk' && m === 'POST') {
    const { pin } = await req.json().catch(() => ({}));
    if (!env.STUDIO_PIN) return json({ galat: 'STUDIO_PIN belum diisi di Worker' }, 500);
    if (cobaPin.sampai <= Date.now()) cobaPin = { n: 0, sampai: Date.now() + 15 * 60000 };
    if (++cobaPin.n > 12) return json({ galat: 'Terlalu banyak percobaan. Coba lagi ' + Math.ceil((cobaPin.sampai - Date.now()) / 60000) + ' menit lagi. HP yang sudah masuk tetap bisa dipakai.' }, 429);
    // batas percobaan: 5 PIN salah dari satu alamat = dikunci 15 menit (hitungan di KV, hanya ditulis saat salah)
    let ip = req.headers.get('cf-connecting-ip') || 'x'; if (ip.includes(':')) ip = ip.split(':').slice(0, 4).join(':'); /* satu pelanggan IPv6 memegang jutaan alamat /64 */ const kg = 'gagalMasuk:' + ip; const cat = await kvGet(env, kg, { n: 0, sampai: 0 });
    if (cat.sampai > Date.now()) return json({ galat: 'Terlalu banyak percobaan. Coba lagi ' + Math.ceil((cat.sampai - Date.now()) / 60000) + ' menit lagi.' }, 429);
    if (!sama(await hmac('pin', String(pin)), await hmac('pin', String(env.STUDIO_PIN)))) {
      const n = (cat.sampai && cat.sampai <= Date.now() ? 0 : cat.n) + 1;
      await kvPut(env, kg, n >= 5 ? { n: 0, sampai: Date.now() + 15 * 60000 } : { n, sampai: 0 }, 900);
      return json({ galat: 'PIN salah' }, 401);
    }
    if (cat.n) await env.KV.delete(kg);
    cobaPin.n--; return json({ ok: true }, 200, { 'set-cookie': `sesi=${await buatSesi(env)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${MASA_SESI}` });
  }
  if (!(await sudahMasuk(req, env))) return json({ galat: 'belum masuk' }, 401);
  // --- dengan login ---
  if (p === '/api/status') {
    ctx.waitUntil(rapikanBot(env).then(() => pasangWebhook(env, url.origin)).catch(() => {}));
    const idx = await indeks(env); const s = await setelan(env); const akun = {}, milik = (p2) => idx.filter((e) => wadahNama(e.profil) === p2), perluCek = (p2) => milik(p2).filter((e) => ['menunggu', 'uji_gaya', 'gaya_diterima'].includes(e.status)).length;
    for (const p2 of Object.keys(AKUN)) akun[p2] = { ...AKUN[p2], setelan: await setelanAkun(env, p2), youtube: !!(await env.KV.get(kunciYt(p2))), kanal: await kvGet(env, 'yt_kanal:' + p2), hitung: { ...hitungStatus(milik(p2)), perluCek: perluCek(p2) }, ideDipakai: (await kvGet(env, 'ideDipakai:' + p2, [])).length, lewatiHariIni: !!(await kvGet(env, kunciHari('lewatiCron', p2))), postingHariIni: await kvGet(env, kunciHari('posting', p2)) }; for (const p2 of Object.keys(akun)) if (akun[p2].setelan.seriTanggal) akun[p2].seri = await ringkasSeri(env, p2);
    return json({ versi: VERSI, setelan: s, akun, produk: PRODUK, youtube: !!(await env.KV.get('yt_refresh')), telegram: !!env.TELEGRAM_BOT_TOKEN, github: !!env.GH_TOKEN, repo: env.GH_REPO, google: !!env.GOOGLE_CLIENT_ID, hitung: { ...hitungStatus(milik('satir')), menunggu: perluCek('satir') }, stok: { total: idx.filter((v) => v.status !== 'dihapus').length, batas: BATAS_INDEKS }, postingHariIni: await kvGet(env, 'posting:' + tanggalWib()), lewatiHariIni: !!(await kvGet(env, 'lewatiCron:' + tanggalWib())), jamWib: sekarangWib().toISOString().slice(11, 16), ...(await jamHariIni(env, s)) });
  }
  if (p === '/api/contoh') return json(await indeksContoh(env));
  if (p === '/api/contoh/buat' && m === 'POST') { await picuWorkflow(env, 'studio-v8-contoh.yml', { jenis: 'semua', maks: '10' }); return json({ ok: true }); }
  if (p === '/api/berita') return json(await kumpulkanBerita(env, url.searchParams.get('segar') === '1'));
  if (p === '/api/produksi' && m === 'POST') { const b = await req.json(); try { return json({ job: await mulaiProduksi(env, b.topik || {}, 'studio', b.profil || 'satir', b.sumber === 'keseharian' ? 'keseharian' : 'berita', diketik(b.topik) ? { manual: 'ide' } : {}) }); } catch (e) { return json({ galat: e.message }, 400); } }
  if (p === '/api/tulisan' || p.startsWith('/api/tulisan/')) try { // tab Buat: ide dan naskah pemilik
    const mt = p.match(/^\/api\/tulisan\/(t[\w-]{4,40})(\/aksi)?$/), b = m === 'POST' ? await req.json().catch(() => ({})) : {};
    if (p === '/api/tulisan') return json(m === 'POST' ? { ok: true, ...lihatTulisan((await terimaTulisan(env, b)).t) } : { penulis: PENULIS, ukuran: UKURAN, tempat: Object.fromEntries(Object.entries(TEMPAT_NASKAH).map(([k, d]) => [k, Object.values(d).map((x) => x.split(', ')[0])])), daftar: (await kvGet(env, 'tulisan', [])).map(bukaTabungan), seri: seriBelum(await kvGet(env, 'seriSorot', [])) });
    if (p === '/api/tulisan/periksa' && m === 'POST') { if (!UKURAN[b.profil]) throw galat('Jenis video tidak dikenal.'); if (String(b.teks || '').length > 12000) throw galat('Naskahnya terlalu panjang untuk satu video.'); const n = bacaNaskah(b.teks, b.profil); if (b.judul && !n.judul) n.judul = rapiTanda(b.judul).slice(0, 120); if (b.pakai && Number.isInteger(b.pakai.n)) pakaiSaran(n, b.pakai.n, b.pakai); return json({ naskah: n, teks: tulisNaskah(n), ...periksaNaskah(n, b.profil), siap: PENULIS[b.profil] }); }
    if (mt && mt[2] && m === 'POST') { const h = await aksiTulisan(env, mt[1], b.aksi, b); return json({ ok: true, ...(h.hapus ? { hapus: true } : { ...lihatTulisan(h.t), job: h.job }) }); }
    if (mt && !mt[2]) { const t = await bacaTulisan(env, mt[1]); if (!t) return json({ galat: 'Tulisan itu sudah dihapus.' }, 404); const j = ['ditulis', 'dinilai', 'dibuat'].includes(t.status) ? await kvGet(env, 'job:' + t.job) : null; return json({ ...lihatTulisan(t), ...(j ? { mesin: { tahap: j.tahap, persen: j.persen, pesan: j.pesan, mulai: j.mulai } } : {}) }); }
    return json({ galat: 'tidak ditemukan' }, 404);
  } catch (e) { return json({ galat: e.message, ...(e.periksa ? { periksa: e.periksa } : {}) }, 400); }
  if (p === '/api/jobs') { const ids = await kvGet(env, 'jobs', []), lewati = (url.searchParams.get('lewati') || '').split(','); const js = (await Promise.all(ids.slice(0, 20).map((id) => (lewati.includes(id) ? { job: id } : kvGet(env, 'job:' + id))))).filter(Boolean); for (const j of js) if (j.tahap && !tamat(j) && diamJob(j) >= DIAM_WAJAR && diamJob(j) < DIAM_MATI) j.hidup = await jobHidup(env, j); /* lama diam tetapi masih antre: studio jangan menyuruh membuat lagi */ return json(js); } // lewati = sudah selesai dan sudah dipegang layar: cukup id-nya, tanpa membaca KV
  if (p === '/api/angka') { const pf = url.searchParams.get('profil') || 'satir'; if (pf !== 'satir' && !AKUN[pf]) return json({ galat: 'akun tidak dikenal' }, 404); return json(await angkaPenonton(env, pf)); }
  if (p === '/api/belajar') { // GET: keadaan satu akun; POST { hidup }: sakelarnya
    const pf = url.searchParams.get('profil') || 'satir'; if (!TUAS[pf]) return json({ galat: 'akun tidak dikenal' }, 404); return json(lihatBelajar(pf, m === 'POST' ? await sakelarBelajar(env, pf, !!(await req.json()).hidup) : await kvGet(env, kunciBelajar(pf))));
  }
  if (p === '/api/runs') { const r = await gh(env, `/repos/${env.GH_REPO}/actions/runs?per_page=8`); const j = await r.json(); return json((j.workflow_runs || []).map((x) => ({ nama: x.name, status: x.status, hasil: x.conclusion, mulai: x.run_started_at, url: x.html_url }))); }
  if (p === '/api/antrean') { const vs = await semuaVideo(env), J = jamSatir(await setelan(env)); const urut = ['satir', ...Object.keys(AKUN)].flatMap((p2) => urutAntrean(vs, p2)).map((v) => v.id); const th = vs.filter((v) => v.status === 'antre' && tertahanSeri(v, vs)).map((v) => v.id); return json({ video: vs.filter((v) => v.status !== 'dihapus'), urutan: th.length ? [...urut.filter((id) => !th.includes(id)), ...urut.filter((id) => th.includes(id))] : urut, ...(th.length ? { tertahan: th } : {}), ...(vs.some((v) => bertanggal(v) && BELUM_TAYANG.includes(v.status)) ? { tanggal: daftarTanggal(vs, J), geser: GESER } : {}), ...(J.length > 1 ? { jam: J, diJam: Object.fromEntries(vs.filter((v) => wadahDari(v) === 'satir' && v.status !== 'dihapus' && v.status !== 'terposting').map((v) => [v.id, jamVideo(v, J).id])) } : {}) }); } // yang masih ditahan ditaruh di bawah: nomor urut = urutan tayang
  let mm = p.match(/^\/api\/video\/([\w-]+)\/(mp4|jpg)$/);
  if (mm) { const v = await kvGet(env, 'video:' + mm[1]); const a = v && v.aset && v.aset[mm[2]]; if (!a) return json({ galat: 'tidak ada' }, 404); const loc = await urlAset(env, a); return loc ? Response.redirect(loc, 302) : json({ galat: 'aset tidak bisa diambil' }, 502); }
  mm = p.match(/^\/api\/video\/([\w-]+)\/tanggal$/);
  if (mm && m === 'POST') { try { await aturTanggal(env, mm[1], await req.json()); return json({ ok: true }); } catch (e) { return json({ galat: e.message }, 400); } }
  mm = p.match(/^\/api\/video\/([\w-]+)\/jam$/);
  if (mm && m === 'POST') { try { const x = await pindahJam(env, mm[1], (await req.json()).ke); return json({ ok: true, jam: x.jam }); } catch (e) { return json({ galat: e.message }, 400); } }
  if (p === '/api/geser-lebaran' && m === 'POST') { // kedaluwarsa sendiri sesudah 120 hari, supaya tidak terbawa ke Lebaran tahun depan
    const n = Number((await req.json()).hari); if (![-1, 0, 1].includes(n)) return json({ galat: 'Geseran hanya satu hari maju atau mundur.' }, 400); if (n) await kvPut(env, 'geserLebaran', n, 120 * 86400); else await env.KV.delete('geserLebaran');
    const vs = await semuaVideo(env); GESER = n; const d = Object.values(daftarTanggal(vs, jamSatir(await setelan(env)))); return json({ ok: true, geser: n, kena: d.filter((x) => x.ikut).length, lewat: d.filter((x) => x.ikut && x.lewat).length, bentrok: d.filter((x) => x.bentrok).length });
  }
  mm = p.match(/^\/api\/video\/([\w-]+)\/aksi$/);
  if (mm && m === 'POST') { const { aksi } = await req.json(); try { const r = await aksiVideo(env, mm[1], aksi, 'studio'); if (['setujui', 'utamakan', 'tahan', 'hapus', 'ulang', 'post'].includes(aksi)) await segarkanBot(env, r.v, ' lewat studio'); return json({ ok: true, video: r.v, job: r.job }); } catch (e) { return json({ galat: e.message }, 400); } }
  mm = p.match(/^\/api\/video\/([\w-]+)\/alasan$/);
  if (mm && m === 'POST') { try { await catatAlasan(env, mm[1], (await req.json()).alasan); return json({ ok: true }); } catch (e) { return json({ galat: e.message }, 400); } }
  if (p === '/api/setelan' && m === 'POST') { const b = await req.json(); const lama = await setelan(env), s = { ...lama, ...b, kata2: 1, tempo2: 1 }, g = salahJam(s); if (g) return json({ galat: g }, 400); await kvPut(env, 'setelan', s); if (kaliPosting(lama) < 2 && kaliPosting(s) < 2) return json(s); return json({ ...s, dilewati: await gantiJam(env, s) }); }
  if (p === '/api/uji-telegram' && m === 'POST') { await env.KV.delete('botSatuArah2'); await rapikanBot(env); await pasangWebhook(env, url.origin); const r = await kirimPesan(env, '👋 Uji notifikasi Studio v8. Bot hanya mengirim kabar (plus tombol penilaian video uji gaya).'); return json({ ok: !!(r && r.ok), hasil: r }); }
  mm = p.match(/^\/api\/akun\/([a-z0-9]+)$/);
  if (mm && m === 'POST') {
    if (!AKUN[mm[1]]) return json({ galat: 'akun tidak dikenal' }, 404);
    const b = await req.json(); const lama = await setelanAkun(env, mm[1]); const jam = Number(b.jamPosting), jp = b.jamProduksi === undefined ? NaN : Number(b.jamProduksi), ts = Math.round(Number(b.targetStok));
    const s = { v: 3, tt: true, aktif: b.aktif === undefined ? lama.aktif : !!b.aktif, autopilot: b.autopilot === undefined ? !!lama.autopilot : !!b.autopilot, kejar: b.kejar === undefined ? !!lama.kejar : !!b.kejar, jamProduksi: Number.isInteger(jp) && jp >= 0 && jp <= 23 ? jp : lama.jamProduksi, targetStok: ts >= 1 && ts <= 30 ? ts : lama.targetStok, jamPosting: Number.isInteger(jam) && jam >= 0 && jam <= 23 ? jam : lama.jamPosting, privasiYoutube: ['public', 'unlisted', 'private'].includes(b.privasiYoutube) ? b.privasiYoutube : lama.privasiYoutube, platform: { ...lama.platform, ...(b.platform || {}) } };
    if (mm[1] === 'senter') s.porsiSeries = [0, 25, 50, 75, 100].includes(Number(b.porsiSeries)) && b.porsiSeries !== '' && b.porsiSeries !== null ? Number(b.porsiSeries) : lama.porsiSeries;
    if ('seriTanggal' in AKUN[mm[1]].bawaan) s.seriTanggal = b.seriTanggal === undefined ? lama.seriTanggal === true : b.seriTanggal === true;
    await kvPut(env, 'setelanAkun:' + mm[1], s); if (!s.seriTanggal === !lama.seriTanggal) return json(s);
    if (!s.seriTanggal) { await env.KV.delete(kunciSeri(mm[1])); return json(s); } await bacaSeri(env, mm[1], true); return json({ ...s, seri: await ringkasSeri(env, mm[1]) }); // baru dinyalakan: langsung kelihatan daftarnya terbaca atau tidak
  }
  if (p === '/api/putus-youtube' && m === 'POST') { const pf = url.searchParams.get('profil') || 'satir'; if (pf !== 'satir' && !AKUN[pf]) return json({ galat: 'akun tidak dikenal' }, 400); await env.KV.delete(kunciYt(pf)); await env.KV.delete('yt_kanal:' + pf); return json({ ok: true }); }
  return json({ galat: 'tidak ditemukan' }, 404);
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url); const p = url.pathname;
    try {
      if (p.startsWith('/tg/')) return req.method === 'POST' ? await terimaTelegram(req, env, p) : teks('webhook tombol', 405);
      if (HALAMAN_PUBLIK[p]) return teks(HALAMAN_PUBLIK[p], 200, 'text/html');
      if (p === '/manifest.webmanifest') return new Response(MANIFEST, { headers: { 'content-type': 'application/manifest+json', 'cache-control': 'public, max-age=3600' } });
      if (p === '/sw.js') return new Response(SW, { headers: { 'content-type': 'text/javascript', 'cache-control': 'no-cache' } });
      if (/^\/ikon-(180|192|512)\.png$/.test(p)) return ikonRepo(env, ctx, p.slice(1));
      if (/^\/contoh\/(suara|musik)-[A-Za-z_]+\.mp3$/.test(p)) return (await sudahMasuk(req, env)) ? berkasContoh(env, ctx, p.slice(8), url.searchParams.get('v')) : teks('belum masuk', 401);
      if (p.startsWith('/api/')) return await api(req, env, ctx, url);
      if (p === '/oauth/youtube') {
        if (!(await sudahMasuk(req, env))) return Response.redirect(url.origin + '/', 302);
        if (!env.GOOGLE_CLIENT_ID) return teks('GOOGLE_CLIENT_ID belum diisi di Worker', 500);
        const pf = url.searchParams.get('profil') || 'satir'; if (pf !== 'satir' && !AKUN[pf]) return teks('akun tidak dikenal', 404);
        const q = new URLSearchParams({ client_id: env.GOOGLE_CLIENT_ID, redirect_uri: url.origin + '/oauth/youtube/callback', response_type: 'code', scope: SCOPE_YT, access_type: 'offline', prompt: 'consent select_account', state: (await tokenSesi(env)).slice(0, 16) + (pf === 'satir' ? '' : '.' + pf) });
        return Response.redirect('https://accounts.google.com/o/oauth2/v2/auth?' + q, 302);
      }
      if (p === '/oauth/youtube/callback') {
        const [st, pf = 'satir'] = String(url.searchParams.get('state') || '').split('.');
        if (st !== (await tokenSesi(env)).slice(0, 16) || (pf !== 'satir' && !AKUN[pf])) return teks('state salah', 400);
        const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ code: url.searchParams.get('code') || '', client_id: env.GOOGLE_CLIENT_ID, client_secret: env.GOOGLE_CLIENT_SECRET, redirect_uri: url.origin + '/oauth/youtube/callback', grant_type: 'authorization_code' }) });
        const j = await r.json();
        if (!j.refresh_token) return teks('Gagal: ' + JSON.stringify(j), 400);
        // sambungan lama tidak ditimpa bila izin unggah/lihat tidak dicentang, atau (Satir) kanalnya bukan kanal yang selama ini dipakai
        const izin = String(j.scope || ''), kurang = ['youtube.upload', 'youtube.readonly'].filter((x) => !izin.includes(x)), analitik = izin.includes('yt-analytics.readonly') ? '✅ Izin baca analitik aktif' : '⚠️ Izin analitik belum dicentang (posting tetap jalan)';
        const gagal = (t) => teks(`<meta name=viewport content="width=device-width"><body style="font-family:sans-serif;padding:30px;background:#0d1224;color:#fff"><h2>❌ Tidak diubah</h2><p>${esc(t)}</p><p>Sambungan yang lama tetap dipakai.</p><p><a style="color:#ffc93c" href="/oauth/youtube?profil=${pf}">Ulangi</a> &nbsp; <a style="color:#ffc93c" href="/">Kembali ke studio</a></p>`, 400, 'text/html');
        if (j.scope && kurang.length) return gagal('Izin untuk mengunggah atau melihat YouTube belum dicentang. Centang semua izin.');
        if (pf === 'satir') {
          const ada = await env.KV.get('yt_refresh'), lama = ada ? (await tokenYoutube(env).then(kanalYoutube).catch(() => null)) || (await kvGet(env, 'yt_kanal:satir')) : null, baru = await kanalYoutube(j.access_token).catch(() => null), lain = baru ? await pemakaiKanal(env, baru.id, 'satir') : '';
          if (lain) return gagal(`Kanal "${baru.judul}" sudah dipakai akun ${lain}. Pilih akun Google milik Satir.`);
          if (lama && (!baru || baru.id !== lama.id)) return gagal(`Yang dipilih ${baru ? 'kanal "' + baru.judul + '"' : 'akun tanpa kanal YouTube'}, padahal Satir memakai kanal "${lama.judul}". Pilih akun yang benar.`);
        }
        if (pf !== 'satir') { // pastikan kanalnya benar: bukan kanal Setengah Sadar atau akun lain yang sudah tersambung
          const k = await kanalYoutube(j.access_token); const tolak = (t) => teks(`<meta name=viewport content="width=device-width"><body style="font-family:sans-serif;padding:30px;background:#0d1224;color:#fff"><h2>❌ Belum tersambung</h2><p>${esc(t)}</p><p><a style="color:#ffc93c" href="/oauth/youtube?profil=${pf}">Ulangi dan pilih akun yang benar</a></p>`, 400, 'text/html');
          if (!k) return tolak('Akun Google ini tidak punya kanal YouTube, atau kanalnya tidak bisa dibaca.');
          const utama = await tokenYoutube(env).then(kanalYoutube).catch(() => null);
          if (utama && utama.id === k.id) return tolak(`Yang dipilih kanal "${k.judul}", itu kanal Satir. Pilih akun ${AKUN[pf].nama}.`);
          const lain = await pemakaiKanal(env, k.id, pf); if (lain) return tolak(`Kanal "${k.judul}" sudah dipakai akun ${lain}. Pilih akun ${AKUN[pf].nama}.`);
          await env.KV.put(kunciYt(pf), j.refresh_token); await env.KV.delete('angka:' + pf).catch(() => {}); /* izin mungkin berubah: angka dibaca ulang */ await kvPut(env, 'yt_kanal:' + pf, k);
          return teks(`<meta name=viewport content="width=device-width"><body style="font-family:sans-serif;padding:30px;background:#0d1224;color:#fff"><h2>✅ ${esc(AKUN[pf].nama)} terhubung</h2><p>Kanal: <b>${esc(k.judul)}</b></p><p>${analitik}</p><p><a style="color:#ffc93c" href="/">Kembali ke studio</a></p>`, 200, 'text/html');
        }
        await env.KV.put('yt_refresh', j.refresh_token); await env.KV.delete('yt_kanal:satir'); await ingatKanalSatir(env).catch(() => {}); await env.KV.delete('angka:' + pf).catch(() => {}); /* izin mungkin berubah: angka dibaca ulang */
        return teks(`<meta name=viewport content="width=device-width"><body style="font-family:sans-serif;padding:30px;background:#0d1224;color:#fff"><h2>✅ YouTube terhubung</h2><p>${analitik}</p><p><a style="color:#ffc93c" href="/">Kembali ke studio</a></p>`, 200, 'text/html');
      }
      if (p === '/' || p === '/index.html') return (await sudahMasuk(req, env)) ? halamanStudio(env, ctx) : teks(HALAMAN_MASUK, 200, 'text/html');
      if (p === '/keluar') return new Response('', { status: 302, headers: { location: '/', 'set-cookie': 'sesi=; Path=/; Max-Age=0' } });
      return teks('Studio v8', 404);
    } catch (e) {
      return json({ galat: e.message }, 500);
    }
  },
  async scheduled(ev, env, ctx) { ctx.waitUntil(cronJam(env).catch((e) => kirimPesan(env, '❌ Cron: ' + esc(e.message))).then(() => cronBelajar(env))); }
};
