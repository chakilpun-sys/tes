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

const BENDA = [ // urutan = prioritas (yang spesifik dulu)
  [/\b(tulisan|label|catatan|surat|kertas)\b|belakang kaset|rekaman penjaga/i, 'tulisan'],
  [/tidak (memiliki|punya|ada) kamar|\bdenah\b/i, 'denah'],
  [/\bkamar belakang\b/i, 'pintu'],
  [/\b(kaset\w*|tape|rekaman)\b/i, 'kaset'],
  [/\bkabel\b/i, 'kabel'], [/\b(ponsel|hp|menelepon)\b/i, 'ponsel'], [/\btele?pon\b/i, 'telepon'], [/\blift\b/i, 'lift'], [/\b(gedung|kantor)\b/i, 'gedung'],
  [/\b(pintu(?! lift)|ketuk\w*|gagang(?! tele?pon)|kunci)\b/i, 'pintu'], [/\bteras\b/i, 'teras'], [/\b(rumah|penginapan|losmen|vila|gubuk)\b/i, 'rumah'], [/\b(kamar|ranjang|kasur)\b/i, 'dipan'],
  [/\blampu\b/i, 'lampu'], [/\bcermin\b/i, 'cermin'], [/\bjendela\b/i, 'jendela'],
  [/\btangga\b/i, 'tangga'], [/\blorong\b/i, 'lorong'], [/\bjam\b/i, 'jam'], [/\b(langkah|sepatu|jejak)\b/i, 'jejak'], [/\btangan(ku|nya)?\b/i, 'tangan'], [/\bmata\b/i, 'mata'],
  [/\bsumur\b/i, 'sumur'], [/\bkursi\b/i, 'kursi'], [/\btali\b/i, 'tali'], [/\bpohon\b/i, 'pohon'], [/\bbayangan\b|belakang (leher|punggung|tubuh)\w*/i, 'bayangan']
];
// tindakan orang di kalimat -> pose sosok bersiluet
const POSE = [
  [/\b(mendekat\w*|menghampiri|melangkah)\b/i, 'mendekat'], [/\b(mundur|berlari)\b/i, 'mundur'], [/\b(membeku|terpaku|terdiam)\b|menahan napas/i, 'beku'],
  [/\bduduk\b/i, 'duduk'], [/\b(menggeleng|menoleh|bertanya|menunjukkan|menemukan)\b/i, 'menoleh']
];
const ORANG = /\b(pak \w+|beliau|penjaga|laki-laki|seseorang|saya|aku|satpam|komandan)\b/i;
// puncak cerita: cahaya merah (maks 3 adegan)
const PUNCAK = /tiba-tiba|menyebut nama saya|suara saya sendiri|belum pernah merekam|tidak memiliki kamar/i;
const SFX = [
  [/\bketuk\w*/i, 'ketuk'], [/\b(berlari|melangkah|mendekat\w*|langkah\w*)\b/i, 'langkah'], [/\bdentang\w*|berdentang\b/i, 'dentang'],
  [/\b(berbisik|bisik\w*|menyebut nama)\b/i, 'bisik'], [/\bgetar\w*\b/i, 'getar'], [/\b(membeku|terpaku)\b/i, 'detak'],
  [/\b(membuka pintu|berderit|terbuka)\b/i, 'derit'], [/\b(menyeret|diseret|terseret|bergeser|menggeser|digeser)\b|\bkursi\w*[^,.]{0,14}\b(ditarik|bergerak)\b/i, 'seret'], [/\b(menelan|menelepon)\b/i, 'teguk'],
  [/\b(menetes|keringat)\b/i, 'tetes'], [/\b(padam|mati|mematikan)\b/i, 'klik']
];
// benda penetral bila kalimat tak menyebut benda apa pun: yang paling jarang tampil belakangan dipilih ('bayangan' khusus puncak teror)
const NETRAL = ['lorong', 'jendela', 'lampu', 'jejak', 'jam', 'kursi'];
const netral = (riwayat) => { const baru = riwayat.slice(-5).flatMap((r) => r.jenis); return NETRAL.map((j) => [j, baru.filter((x) => x === j).length]).sort((a, b) => a[1] - b[1])[0][0]; };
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

function arahanBagian(kal, i, total, prev, riwayat = [], punc = { n: 0 }, ops = {}) {
  const teks = kal.join(' '); const ada = [];
  BENDA.forEach(([re, j]) => { const m = teks.search(re); if (m >= 0 && !ada.find((a) => a.j === j)) ada.push({ j, m }); });
  let jenis = ada.sort((a, b) => a.m - b.m).map((a) => a.j);
  if (jenis.includes('telepon') || jenis.includes('lift')) jenis = jenis.filter((j) => j !== 'lampu'); // lampu indikator telepon/lift, bukan lampu minyak
  if (jenis.includes('kabel')) jenis = ['kabel'];
  // benda khusus (tulisan, denah) tampil sendirian supaya jelas
  const khusus = jenis.find((j) => j === 'tulisan' || j === 'denah'); if (khusus) jenis = [khusus];
  const pose = (POSE.find(([re]) => re.test(teks)) || [])[1];
  const orang = !!pose || (ORANG.test(teks) && jenis.length < 2 && !riwayat.slice(-2).some((r) => r.orang));
  // variasi: benda yang sudah tampil >= 3 kali dalam 5 adegan terakhir diganti agar tidak membosankan
  const baru = riwayat.slice(-(ops.jendela || 5)).flatMap((r) => r.jenis);
  jenis = jenis.filter((j) => baru.filter((x) => x === j).length < (ops.batas || 4));
  if (!jenis.length && !orang && ops.usul) jenis = ops.usul.filter((j) => j && !['penjaga', 'bayangan', 'gagang', 'tali'].includes(j) && !baru.includes(j)).slice(0, 1); // usulan AI yang belum tampil
  let orangFinal = orang;
  if (!jenis.length && !orang) { if (prev && prev.length && riwayat.length < 2) jenis = prev.map((b) => b.jenis).filter((j) => j !== 'penjaga').slice(0, 1); else if (!riwayat.slice(-2).some((r) => r.orang)) orangFinal = true; else jenis = [netral(riwayat)]; }
  if (!jenis.length && !orangFinal) jenis = [netral(riwayat)];
  const berat = orangFinal ? 1 : 2; jenis = jenis.slice(0, berat);
  const daftar = []; if (orangFinal) daftar.push({ jenis: 'penjaga', pose: pose || 'berdiri' }); jenis.forEach((j) => daftar.push({ jenis: j }));
  const posisi = daftar.length > 1 ? [0.3, 0.7] : [0.5]; daftar.forEach((b, k) => { b.x = posisi[k]; b.y = 0.5; if (b.jenis === 'penjaga') b.skala = daftar.length > 1 ? 0.85 : 1.0; });
  // bila susunan sama dengan adegan sebelumnya: tukar sisi dan beri sudut berbeda
  const sig = (a) => a.map((b) => b.jenis).sort().join('+'); const sebelum = riwayat.length ? riwayat[riwayat.length - 1].sig : '';
  let shot = SHOT[i % SHOT.length]; if (sig(daftar) === sebelum) { shot = (riwayat[riwayat.length - 1].shot === 'dekat') ? 'lebar' : 'dekat'; if (daftar.length > 1) daftar.reverse().forEach((b, k) => { b.x = posisi[k]; }); else daftar[0].skala = shot === 'dekat' ? 1.55 : 0.8; }
  const merah = !!(punc.set && punc.set.has(i));
  return {
    cahaya: merah ? 'merah' : i < Math.max(1, Math.round(total * 0.2)) ? 'hangat' : 'dingin', kedip: merah && /tiba-tiba|tidak memiliki/i.test(teks),
    shot, sorot: daftar.length > 1 ? 'menyapu' : (i % 3 === 2 ? 'mendekat' : 'tahan'), benda: daftar, _jenis: daftar.map((b) => b.jenis), _orang: orangFinal, _sig: sig(daftar), _shot: shot
  };
}

const { aksiKalimat } = require('./kejadian');

function dariTeks(teks, prof, ruang, seri) {
  const { ratakanCerita } = require('./naskah');
  const { judul, kelompok } = susunBagian(teks);
  if (!judul) throw new Error('Naskah manual: baris pertama (judul) kosong');
  let prevB = null; const riwayat = []; const punc = { set: null };
  { const cocok = kelompok.map((k, i) => (PUNCAK.test(k.join(' ')) ? i : -1)).filter((i) => i >= 0); punc.set = new Set(cocok.length <= 3 ? cocok : [cocok[0], ...cocok.slice(-2)]); }
  const n = {
    judul, judulSampul: judul,
    bagian: kelompok.map((kal, i) => ({
      adegan: (() => { prevB = arahanBagian(kal, i, kelompok.length, prevB && prevB.benda, riwayat, punc); riwayat.push({ jenis: prevB._jenis, orang: prevB._orang, sig: prevB._sig, shot: prevB._shot }); const { _jenis, _orang, _sig, _shot, ...bersih } = prevB; return bersih; })(),
      kalimat: kal.map((t) => { const s = SFX.find(([re]) => re.test(t)); return { teks: t, sfx: s ? [s[1]] : [], aksi: aksiKalimat(t) }; })
    }))
  };
  if (prof.visual === 'senter' && !punc.set.size) n.bagian.forEach((b) => { delete b.adegan; }); // tak ada kata puncak: cahaya merah ditentukan letak kalimat
  const p = ratakanCerita(n, prof);
  if (Array.isArray(ruang)) { if (ruang.length !== p.naskah.kalimat.length) throw new Error(`arahan gambar ${ruang.length} baris, kalimat ${p.naskah.kalimat.length}`); p.naskah.kalimat.forEach((k, i) => { k.ruang = ruang[i]; }); } // gambar ruangan utuh (mesin/senter-ruang.js), satu per kalimat
  // series (keputusan pemilik 24 Des): bagian 2 dst. bertanda "Bagian N" selama ±3 detik di awal; semua bagian ditutup "Bersambung...", yang terakhir "Tamat"
  if (seri && Array.isArray(ruang)) { const ks = p.naskah.kalimat; if (seri.ke > 1) ks.forEach((k) => { k.ruang = { ...k.ruang, lanjutan: seri.nama, bagian: seri.ke }; }); ks[ks.length - 1].ruang = { ...ks[ks.length - 1].ruang, tutup: seri.ke < seri.dari ? 'Bersambung...' : 'Tamat' }; }
  p.catatan.push('naskah manual dari pemilik (tanpa Gemini teks); arahan adegan sederhana dari kode');
  return { ...p, fakta: 'Naskah manual dari pemilik', calon: [], versiPrompt: 'manual-' + prof.nama, sensitif: false, profil: prof.nama, model: { penulis: 'pemilik' } };
}

module.exports = { SFX, dariTeks, susunBagian, arahanBagian };
