/**
 * Kejadian (peristiwa) gaya Senter yang dikenali dari TEKS kalimat, tanpa AI.
 * Dipakai semua jalur naskah (manual maupun Gemini) supaya suara dan visual kejadian
 * (ketukan, kaset berhenti, ponsel bergetar) selalu muncul, apa pun naskahnya.
 *
 * Aturan waktu: kejadian TIDAK dibunyikan saat narator bicara. Bunyinya ditaruh di celah
 * sesudah kalimat yang menyebutnya; celahnya dibuat cukup panjang lewat jedaKejadian().
 */

// durasi bunyi (detik) dihitung dari awal kejadian; awalan = hening sebelum bunyi pertama
const KEJADIAN = {
  ketuk: { awalan: 0.55, bunyi: 1.15 },
  getar: { awalan: 0.35, bunyi: 1.3 },
  dering: { awalan: 0.35, bunyi: 2.0 },
  denting: { awalan: 0.3, bunyi: 1.1 },
  berhenti: { awalan: 0.5, bunyi: 1.45 },
  klakson: { awalan: 0.45, bunyi: 1.1 } // bunyinya dibuat di suasana-senter.js
};
const CELAH_AKHIR = 0.3; // napas sesudah bunyi sebelum narator lanjut

const BATAL = /^(kalau|jika|bila|seandainya|andai|misalnya)\b/i;
const TIDAK = (re) => new RegExp('\\b(tidak|tak|bukan|tanpa|belum)\\s+(ada\\s+)?(suara\\s+|bunyi\\s+)?' + re.source, 'i');

/** Daftar kejadian dalam satu kalimat: [{jenis, benda, kata}] (kata = urutan kata dalam kalimat). */
function aksiKalimat(teks) {
  const t = String(teks || ''); const kata = t.split(/\s+/); const a = [];
  const idx = (re) => Math.max(0, kata.findIndex((w) => re.test(w)));
  if (BATAL.test(t)) return a;
  if (/ketuk|mengetuk/i.test(t) && !/(pakai|punya|arti|artinya|kode|soal|tentang|bunyi) ketuk/i.test(t) && !TIDAK(/(ketuk|mengetuk)/).test(t) && !/ketuk\w*\s+(itu\s+)?(berhenti|hilang|lenyap|reda|usai|sirna)/i.test(t)) {
    const benda = /jendela/i.test(t) && !/pintu/i.test(t) ? 'jendela' : 'pintu';
    a.push({ jenis: 'ketuk', benda, kata: idx(/ketuk|mengetuk/i) });
  }
  if (/klakson\w*\s+(\w+\s+)?bunyi/i.test(t)) a.push({ jenis: 'klakson', benda: 'pintu', kata: idx(/bunyi/i) });
  const kaset = /(kaset|tape|perekam|rekaman|pita)/i.test(t);
  if (kaset && /(berhenti|mati|padam)/i.test(t) && !TIDAK(/(berhenti|mati)/).test(t)) a.push({ jenis: 'berhenti', benda: 'kaset', kata: idx(/(berhenti|mati|padam)/i) });
  else if (kaset && /(berbunyi|menyala|memutar|berputar)/i.test(t) && !TIDAK(/(berbunyi|menyala)/).test(t)) a.push({ jenis: 'getar', benda: 'kaset', kata: idx(/(berbunyi|menyala|memutar|berputar)/i) });
  else if (/tele?pon/i.test(t) && !/(ponsel|\bhp\b)/i.test(t) && /(berdering|berbunyi|\bdering)/i.test(t) && !TIDAK(/(berdering|berbunyi)/).test(t)) a.push({ jenis: 'dering', benda: 'telepon', kata: idx(/(berdering|berbunyi|^dering)/i) });
  else if (/\blift\b/i.test(t) && /(denting|berbunyi|\bbel\b)/i.test(t) && !TIDAK(/(berdenting|berbunyi)/).test(t)) a.push({ jenis: 'denting', benda: 'lift', kata: idx(/(denting|berbunyi|^bel$)/i) });
  else if (/(ponsel|hp|telepon|telpon)/i.test(t) && /(getar|berdering|berbunyi)/i.test(t) && !TIDAK(/(getar|berdering|berbunyi)/).test(t)) a.push({ jenis: 'getar', benda: 'ponsel', kata: idx(/(getar|berdering|berbunyi)/i) });
  return a;
}

/** Isi aksi tiap kalimat dari teks bila Gemini/penulis tidak menyebutkannya. Mengubah array di tempat. */
function lengkapiAksi(kalimat, anggaran = 11) {
  kalimat.forEach((k) => { if (k.tokoh) { k.aksi = []; return; } const dariTeks = aksiKalimat(k.teks); if (dariTeks.length || !Array.isArray(k.aksi)) k.aksi = dariTeks; });
  // jumlah ketukan yang disebut (di kalimat itu atau kalimat pendek sesudahnya) dibunyikan persis: "Dua kali." = dua ketukan
  kalimat.forEach((k, i) => (k.aksi || []).forEach((e) => { if (e.jenis !== 'ketuk' && e.jenis !== 'klakson') return; const s = kalimat[i + 1] ? kalimat[i + 1].teks : '', cari = (t) => { const m = /(?<![a-z])(sekali|satu|dua|tiga|empat)(?= ketukan| kali|[.,]|$)|(?<![a-z])sekali(?![a-z])/i.exec(t); return m ? { sekali: 1, satu: 1, dua: 2, tiga: 3, empat: 4 }[m[0].toLowerCase()] : 0; }; e.n = cari(k.teks) || (s.split(/\s+/).length <= 4 ? cari(s) : 0) || (e.jenis === 'klakson' ? 1 : 3); }));
  return batasiKejadian(kalimat, anggaran);
}

const PRIORITAS = { klakson: 3, berhenti: 3, ketuk: 3, dering: 3, denting: 2, getar: 1 };
/**
 * Anggaran jeda: tiap kejadian menambah jeda hening di video. Terlalu banyak membuat video melewati batas durasi dan
 * membosankan. Yang dipertahankan: prioritas tertinggi dulu (kaset berhenti, ketukan), sisanya sampai anggaran (detik) habis.
 */
function batasiKejadian(kalimat, anggaran = 7, dasar = 0.8) {
  const biaya = (k) => Math.max(0, butuhCelah(k.aksi) + 0.2 - dasar);
  const calon = kalimat.map((k, i) => ({ i, p: Math.max(0, ...(k.aksi || []).map((e) => PRIORITAS[e.jenis] || 0)), c: biaya(k) })).filter((x) => x.c > 0);
  calon.sort((a, b) => b.p - a.p || a.i - b.i);
  let sisa = anggaran; const simpan = new Set();
  calon.forEach((x) => { if (x.c <= sisa) { sisa -= x.c; simpan.add(x.i); } });
  kalimat.forEach((k, i) => { if (!simpan.has(i)) k.aksi = []; });
  return kalimat;
}

const ANTAR = 0.25; // jarak antar dua kejadian dalam satu kalimat
const BATAS_GESER = 4.5; // kejadian yang jatuh lebih dari ini sebelum akhir kalimat tetap di katanya (narasi dibisukan sementara)

/** Total waktu bebas-narasi yang dibutuhkan semua kejadian satu kalimat, berurutan (awalan + bunyi, antar, napas). */
function butuhCelah(aksi) {
  const a = (aksi || []).filter((e) => KEJADIAN[e.jenis]); if (!a.length) return 0;
  return KEJADIAN[a[0].jenis].awalan + a.reduce((m, e) => m + KEJADIAN[e.jenis].bunyi, 0) + ANTAR * (a.length - 1) + CELAH_AKHIR;
}

/**
 * Jeda tambahan (detik) sebelum kalimat berikutnya, per kalimat, supaya sesudah kalimat berkejadian
 * ada celah selebar yang dibutuhkan. dasar = jeda antarkalimat normal (detik); awal = jedaTambahan yang sudah ada.
 */
function jedaKejadian(kalimat, dasar, awal) {
  const hasil = kalimat.map((_, i) => Number(awal && awal[i]) || 0);
  kalimat.forEach((k, i) => {
    const perlu = butuhCelah(k.aksi); if (!perlu || i + 1 >= kalimat.length) return;
    hasil[i + 1] = Math.max(hasil[i + 1], Math.max(0, perlu + 0.2 - (dasar || 0.8))); // +0.2 pengaman: batas kalimat dari pengenal suara tidak persis
  });
  return hasil;
}

/** Celah hening total yang diinginkan sebelum tiap kalimat (0 = bebas). Dipakai olahNarasi (opsi.celahMinimal). */
function celahKejadian(kalimat) {
  const hasil = kalimat.map(() => 0);
  kalimat.forEach((k, i) => { const perlu = butuhCelah(k.aksi); if (perlu && i + 1 < kalimat.length) hasil[i + 1] = perlu + 0.45; }); // +0.45 pengaman (uji nyata: celah hasil rata-rata 0,3-0,5 dtk lebih sempit dari target karena batas kalimat pengenal suara)
  return hasil;
}

module.exports = { celahKejadian, batasiKejadian, ANTAR, BATAS_GESER, KEJADIAN, aksiKalimat, lengkapiAksi, butuhCelah, jedaKejadian };
