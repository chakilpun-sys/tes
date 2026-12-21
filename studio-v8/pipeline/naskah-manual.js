/**
 * Studio v8 — pipeline/naskah-manual.js
 * Jalur naskah manual: cerita ditulis pemilik (berkas teks), tanpa Gemini teks.
 * Dipakai lewat setelan.naskahFile (jalur relatif terhadap folder studio-v8), hanya untuk profil pendongeng (Senter/Bayang).
 *
 * Bentuk berkas: baris pertama = judul, baris kosong, lalu cerita. Paragraf (dipisah baris kosong) = satu bagian/adegan.
 * Bila paragraf lebih dari 10 (mis. satu kalimat per paragraf), kalimat dibagi rata menjadi 8 bagian.
 *
 * Arahan adegan dibuat sederhana oleh kode (tanpa AI): benda dari kata kunci, cahaya hangat di awal lalu dingin,
 * ukuran shot bergilir. SFX dari kata kunci di kalimat (maks satu per kalimat).
 */
'use strict';

const BENDA = [
  [/\b(kaset\w*|tape)\b/i, 'kaset'],
  [/\b(pintu|ketuk\w*|gagang)\b/i, 'pintu'], [/\b(rumah|teras)\b/i, 'rumah'], [/\b(kamar|ranjang|kasur)\b/i, 'dipan'],
  [/\b(ponsel|telepon|menelepon|hp)\b/i, 'ponsel'], [/\blampu\b/i, 'lampu'], [/\bcermin\b/i, 'cermin'], [/\bjendela\b/i, 'jendela'],
  [/\btangga\b/i, 'tangga'], [/\blorong\b/i, 'lorong'], [/\bjam\b/i, 'jam'], [/\btangan\b/i, 'tangan'], [/\bmata\b/i, 'mata'],
  [/\bsumur\b/i, 'sumur'], [/\bkursi\b/i, 'kursi'], [/\btali\b/i, 'tali'], [/\bpohon\b/i, 'pohon'], [/\bbayangan\b/i, 'bayangan']
];
const SFX = [
  [/\bketuk\w*/i, 'ketuk'], [/\b(berlari|melangkah|langkah\w*)\b/i, 'langkah'], [/\bdentang\w*|berdentang\b/i, 'dentang'],
  [/\b(berbisik|bisik\w*)\b/i, 'bisik'], [/\bgetar\w*\b/i, 'getar']
];
const SHOT = ['lebar', 'sedang', 'dekat', 'sedang'];

function pecahKalimat(p) {
  return String(p).replace(/\s+/g, ' ').trim().split(/(?<=[.!?…])\s+(?=[A-Z“"(])/).map((s) => s.trim()).filter(Boolean);
}

/** Teks bebas -> struktur "bagian" yang dipahami ratakanCerita (naskah.js). */
function susunBagian(teks) {
  const baris = String(teks || '').replace(/\r/g, '').split('\n');
  const judul = (baris.shift() || '').trim().replace(/^#+\s*/, '');
  const paragraf = baris.join('\n').split(/\n\s*\n/).map((p) => pecahKalimat(p)).filter((p) => p.length);
  // satu kalimat = satu bagian (satu gambar), supaya gambar berganti mengikuti alur cerita
  const kelompok = paragraf.flat().map((k) => [k]);
  return { judul, kelompok };
}

function arahanBagian(kal, i, total, prev) {
  const teks = kal.join(' '); const ada = [];
  BENDA.forEach(([re, j]) => { const m = teks.search(re); if (m >= 0 && !ada.find((a) => a.j === j)) ada.push({ j, m }); });
  const jenis = ada.sort((a, b) => a.m - b.m).slice(0, 2).map((a) => a.j);
  const warisi = !jenis.length && prev && prev.length; if (!jenis.length && !warisi) jenis.push('bayangan');
  const posisi = jenis.length > 1 ? [0.3, 0.7] : [0.5];
  return {
    cahaya: i < Math.max(1, Math.round(total * 0.25)) ? 'hangat' : 'dingin',
    shot: SHOT[i % SHOT.length], sorot: (warisi ? prev.length : jenis.length) > 1 ? 'menyapu' : 'tahan',
    benda: warisi ? prev.map((b) => ({ ...b })) : jenis.map((j, k) => ({ jenis: j, x: posisi[k], y: 0.5 }))
  };
}

/** Peristiwa dari kata kunci (tanpa AI): ketukan, kaset berhenti, perekam menyala/berbunyi. kata = urutan kata dalam kalimat. */
function aksiKalimat(t) {
  const kata = t.split(' '); const idx = (re) => Math.max(0, kata.findIndex((w) => re.test(w))); const a = [];
  if (/ketuk/i.test(t)) a.push({ jenis: 'ketuk', benda: 'pintu', kata: idx(/ketuk/i) });
  if (/(kaset|tape)/i.test(t) && /berhenti/i.test(t) && !/^(kalau|jika|bila)\b/i.test(t)) a.push({ jenis: 'berhenti', benda: 'kaset', kata: idx(/berhenti/i) });
  else if (/(kaset|tape)/i.test(t) && /(berbunyi|menyala)/i.test(t)) a.push({ jenis: 'getar', benda: 'kaset', kata: idx(/(berbunyi|menyala)/i) });
  return a;
}

function dariTeks(teks, prof) {
  const { ratakanCerita } = require('./naskah');
  const { judul, kelompok } = susunBagian(teks);
  if (!judul) throw new Error('Naskah manual: baris pertama (judul) kosong');
  let prevB = null;
  const n = {
    judul, judulSampul: judul,
    bagian: kelompok.map((kal, i) => ({
      adegan: (prevB = arahanBagian(kal, i, kelompok.length, prevB && prevB.benda)),
      kalimat: kal.map((t) => { const s = SFX.find(([re]) => re.test(t)); return { teks: t, sfx: s ? [s[1]] : [], aksi: aksiKalimat(t) }; })
    }))
  };
  const p = ratakanCerita(n, prof);
  p.catatan.push('naskah manual dari pemilik (tanpa Gemini teks); arahan adegan sederhana dari kode');
  return { ...p, fakta: 'Naskah manual dari pemilik', calon: [], versiPrompt: 'manual-' + prof.nama, sensitif: false, profil: prof.nama, model: { penulis: 'pemilik' } };
}

module.exports = { dariTeks, susunBagian, arahanBagian };
