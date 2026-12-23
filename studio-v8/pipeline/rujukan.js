'use strict';
/**
 * Studio v8 — pipeline/rujukan.js: bahan fakta gratis dari Wikipedia (Indonesia dulu, lalu Inggris) untuk topik yang tidak ada di bank.
 * Dipakai karena pencarian Google lewat Gemini tidak tersedia di paket gratis. Tidak butuh kunci. Teksnya hanya bahan bacaan penulis, tidak disalin ke naskah.
 */
const UA = 'StudioV8/1.0 (https://studio-v8.chakil-pun.workers.dev)';
async function api(bahasa, param) {
  const h = new AbortController(), j = setTimeout(() => h.abort(), 15000);
  try { const r = await fetch(`https://${bahasa}.wikipedia.org/w/api.php?` + new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', ...param }), { headers: { 'user-agent': UA }, signal: h.signal }); if (!r.ok) throw new Error(`Wikipedia ${bahasa} HTTP ${r.status}`); return await r.json(); } finally { clearTimeout(j); }
}
const kata = (s) => [...new Set(String(s).toLowerCase().match(/[a-zà-ÿ]{4,}/g) || [])];
/** ambil paragraf yang paling banyak memuat kata kunci, urutan asli dipertahankan */
function saringTeks(teks, kunci, maks) {
  const p = String(teks).split(/\n+/).map((x) => x.trim()).filter((x) => x.length > 60 && !/^=/.test(x)); const nilai = p.map((x, i) => { const l = x.toLowerCase(); return { i, x, n: kunci.reduce((a, k) => a + (l.includes(k) ? 1 : 0), 0) + (i < 2 ? 1.5 : 0) }; });
  let jml = 0; return nilai.sort((a, b) => b.n - a.n || a.i - b.i).filter((q) => q.n > 0 && (jml += q.x.length) <= maks).sort((a, b) => a.i - b.i).map((q) => q.x).join('\n');
}
/** cari = { id: ['frasa', ...], en: ['phrase', ...] } -> [{ judul, bahasa, teks }] */
async function ambil(cari, maksTotal = 9000) {
  const hasil = [], galat = [], ada = new Set();
  for (const b of ['id', 'en']) for (const f of [].concat((cari || {})[b] || []).slice(0, 3)) {
    try {
      const s = await api(b, { list: 'search', srlimit: '2', srsearch: String(f).slice(0, 120) }), jd = ((s.query || {}).search || []).map((x) => x.title).filter((x) => !ada.has(b + x)); 
      for (const t of jd.slice(0, 1)) { ada.add(b + t); const e = await api(b, { prop: 'extracts', explaintext: '1', redirects: '1', titles: t }), q = ((e.query || {}).pages || [])[0]; const isi = q && q.extract ? saringTeks(q.extract, kata([].concat(cari[b]).join(' ')), 2600) : ''; if (isi.length > 200) hasil.push({ judul: q.title, bahasa: b, teks: isi }); }
    } catch (e) { galat.push(String(e.message).slice(0, 80)); }
  }
  let n = 0; const pakai = hasil.filter((h) => (n += h.teks.length) <= maksTotal); if (!pakai.length) throw new Error('rujukan Wikipedia tidak ditemukan' + (galat.length ? ' (' + galat[0] + ')' : '')); return pakai;
}
module.exports = { ambil, saringTeks };
