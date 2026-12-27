// Buku panduan pemilik (PANDUAN.md) harus cocok dengan kode: tiap tombol dan pesan yang dikutip di antara “tanda petik” masih benar-benar ada di layar, Worker, atau mesin. … = bagian yang berganti-ganti.
// Yang tidak bertanda 🔜 juga harus sudah ada di versi yang terpasang: `LAMA=<folder studio-v8 versi terpasang> node uji-worker/panduan.mjs`
import fs from 'fs';
const akar = new URL('..', import.meta.url).pathname, baca = (d) => ['ui/index.html', 'worker/worker.js', ...['pesan-bot', 'posting', 'produksi', 'gemini', 'gudang', 'kirim'].map((x) => `pipeline/${x}.js`)].map((b) => { try { return fs.readFileSync(d + '/' + b, 'utf8'); } catch (e) { return ''; } }).join('\n');
const rapi = (s) => s.replace(/\\n/g, ' ').replace(/<\/?[a-z][^>]*>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
// kode dibaca dua cara: isian ${...} dan sambungan ' + ... + ' dibuang, atau dibiarkan
const bahan = (d) => { const a = baca(d); return rapi(a) + ' ' + rapi(a.replace(/\$\{[^{}]*\}/g, '')) + ' ' + rapi(a.replace(/\$\{(?:[^{}]|\{[^{}]*\}|\$\{[^{}]*\})*\}/g, '')); };
const teks = fs.readFileSync(akar + 'PANDUAN.md', 'utf8'), kini = bahan(akar), lama = process.env.LAMA ? bahan(process.env.LAMA) : null; let n = 0, gagal = 0, bagianBaru = false;
const BUKAN = new Set(['tanda petik']); // contoh di petunjuk membaca
for (const [i, b] of teks.split('\n').entries()) {
  if (/^#{2,3} /.test(b)) bagianBaru = /^### /.test(b) && bagianBaru === '##' ? '##' : /🔜/.test(b) ? b.split(' ')[0] : false;
  for (const m of b.matchAll(/“([^”]+)”/g)) {
    if (BUKAN.has(m[1])) continue; const potong = m[1].split('…').map((x) => x.trim()).filter((x) => x.length > 1), hilang = (di) => potong.filter((x) => !di.includes(x)); n++;
    if (hilang(kini).length) { gagal++; console.log(`GAGAL baris ${i + 1}: “${m[1]}” tidak ada di kode (${hilang(kini).join(' | ')})`); }
    else if (lama && !bagianBaru && !/🔜/.test(b) && hilang(lama).length) { gagal++; console.log(`GAGAL baris ${i + 1}: “${m[1]}” belum ada di versi terpasang, beri tanda 🔜`); }
  }
  if (lama && /🔜/.test(b) && !/^#/.test(b)) { const q = [...b.matchAll(/“([^”]+)”/g)].flatMap((m) => m[1].split('…').map((x) => x.trim())).filter((x) => x.length > 1); if (q.length && q.every((x) => lama.includes(x))) console.log(`periksa baris ${i + 1}: semua kutipannya sudah ada di versi terpasang, mungkin tanda 🔜 bisa dilepas`); }
}
// repo ini terbuka untuk umum: alamat, email, dan nama kunci tidak boleh ada di buku ini
for (const [nama, pola] of [['alamat Worker', /workers\.dev|https?:\/\//i], ['email', /[\w.]+@[\w-]+\.\w+/], ['nama kunci', /\b[A-Z]{2,}(?:_[A-Z0-9]+)+\b/], ['id panjang', /\b\d{8,}\b/]]) { n++; const x = teks.match(pola); if (x) { gagal++; console.log(`GAGAL: ${nama} tertulis di panduan: ${x[0]}`); } }
// tautan di dalam buku mengarah ke judul yang ada
const judul = new Set([...teks.matchAll(/^#{2,3} (.+)$/gm)].map((m) => m[1].toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/ /g, '-')));
for (const m of teks.matchAll(/\]\(#([^)]+)\)/g)) { n++; if (!judul.has(m[1])) { gagal++; console.log('GAGAL: tautan tidak ada tujuannya: #' + m[1]); } }
console.log(`panduan: ${n} uji, ${gagal} gagal`); process.exitCode = gagal ? 1 : 0;
