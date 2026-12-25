'use strict';
/**
 * Jam dinding yang cocok dengan ceritanya (Sorot Misteri). Dulu angkanya dipasang per kartu gambar, jadi cerita "jam tiga" bisa memperlihatkan jam 1 lalu jam 9.
 * Cerita dibagi per malam (atau pagi, siang, sore) dari kata waktunya, lalu:
 *   - kalimat yang menyebut jam: jamnya persis itu, dan sesudahnya tetap di situ sampai jam lain disebut (tidak pernah mundur dalam satu malam);
 *   - sebelum jam itu disebut, malam yang sama: dua jam lebih awal; malam yang tidak menyebut jam: satu angka saja, yaitu jam utama cerita (yang pertama disebut) atau jam 1;
 *   - kebiasaan di awal cerita yang tidak menyebut jam: jam 9 malam; "sampai pagi" = 5, "paginya" = 6.
 *   jam(kalimat, ops) -> angka per kalimat | pasang(adegan, kalimat, ops) mengisi gambar yang berjam dinding | periksa(adegan, kalimat, ops) -> daftar masalah
 *   ops: { utama, awal } untuk bagian series: jam utama seluruh series dan jam terakhir bagian sebelumnya
 */
const ANGKA = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10, sebelas: 11, 'dua belas': 12 };
const NA = 'dua belas|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|\\d{1,2}';
const SEBUT = new RegExp(`\\b(?:jam|pukul)\\s+(setengah\\s+)?(${NA})\\b(?:[.:]\\d{2})?(?:\\s+(pagi|siang|sore|malam))?`, 'gi');
const polos = (t) => String(t).replace(/^[A-Z]{3,12}\s*:\s*/, '').toLowerCase().trim();
/** Semua jam yang disebut satu kalimat: [{ jam (2.5 = setengah tiga), saat }]. */
function semua(t) {
  const h = []; for (const m of polos(t).matchAll(SEBUT)) { let n = ANGKA[m[2]] || Number(m[2]); if (!(n >= 0 && n <= 24)) continue; n = n % 12 || 12; if (m[1]) n = n === 1 ? 12.5 : n - 0.5; h.push({ jam: n, saat: m[3] || '' }); }
  if (!h.length && /\btengah malam\b/.test(polos(t))) h.push({ jam: 12, saat: 'malam' }); return h;
}
/** Jam yang disebut kalimat itu (yang terakhir kalau lebih dari satu), 0 = tidak ada. */
const disebut = (t) => { const a = semua(t); return a.length ? a[a.length - 1].jam : 0; };
/** Urutan dalam satu malam: jam 6 sore paling awal, jam 5 pagi paling akhir. */
const urut = (j) => (j + 6) % 12;
const lebihAwal = (j) => (urut(j) >= 3 ? ((j + 9) % 12) + 1 : j);

const SAMBUNG = /^(jadi|terus|tapi|padahal|makanya|soalnya|dan|lalu|habis itu|ternyata|nah)\b[ ,]*/;
const PAGI = /^(besok )?(paginya|pagi(-pagi| harinya| itu| ini)?|subuh\w*|menjelang pagi|tadi pagi)\b/, SIANG = /^(besok |tadi )?siang\w*\b/, SORE = /^((besok |tadi )?sore\w*|menjelang malam)\b/;
const MALAM = /^(malam (itu|ini|pertama|ke\w+|berikutnya|terakhir|harinya)|malamnya|suatu malam|tadi malam|semalam|kemarin|besok\w*|lusa\w*|sejak|(se)?(minggu|bulan|tahun) (lalu|kemarin|berikutnya|depan)|(se|\w+ )(malam|hari|minggu|bulan|tahun) (lalu|kemudian|sesudah\w*|setelah\w*|berikutnya))\b/;
const TENGAH = /\b(malam itu|malamnya|tadi malam|semalam|malam ini|minggu lalu|bulan lalu)\b/;
/** Bagi cerita menjadi babak waktu: [{ jenis: umum|malam|pagi|siang|sore, dari, jam? }]. */
function babak(kalimat) {
  const B = [{ jenis: 'umum', dari: 0 }], kini = () => B[B.length - 1], baru = (jenis, dari, jam) => { if (kini().dari === dari) B.pop(); B.push({ jenis, dari, ...(jam ? { jam } : {}) }); };
  kalimat.forEach((k, i) => {
    let t = polos(k); for (let q = 0; q < 3 && SAMBUNG.test(t); q++) t = t.replace(SAMBUNG, ''); const S = semua(k), a = S[S.length - 1];
    if (/^sampai (pagi|subuh)\b/.test(t)) baru('pagi', i, 5); else if (PAGI.test(t)) baru('pagi', i, 6); else if (SIANG.test(t)) baru('siang', i, 1); else if (SORE.test(t)) baru('sore', i, 5);
    else if (MALAM.test(t) || (/^sekarang\b/.test(t) && kini().jenis !== 'malam') || (TENGAH.test(t) && kini().jenis !== 'pagi' && kini().dari !== i)) baru('malam', i);
    if (a && a.saat && a.saat !== kini().jenis && !(a.saat === 'malam' && kini().jenis === 'umum') && !(a.saat === 'pagi' && a.jam < 5)) baru(a.saat, i);
    if (!a && /[ ,](paginya|besok paginya)\b/.test(t) && !PAGI.test(t) && i + 1 < kalimat.length) baru('pagi', i + 1, 6); // "Ditaruh di meja, paginya sudah bersih": paginya baru berlaku sesudah kalimat ini
  });
  return B.filter((b, i) => !(B[i + 1] && B[i + 1].dari <= b.dari)).map((b, i, L) => ({ ...b, sampai: L[i + 1] ? L[i + 1].dari : kalimat.length }));
}
/** Jam pertama yang disebut di seluruh naskah (untuk series: gabungan ketiga bagian). */
const utama = (kalimat) => { for (const k of kalimat) { const j = disebut(k); if (j) return j; } return 0; };

function hitung(kalimat, ops = {}) {
  const J = [], mundur = [], pokok = ops.utama || utama(kalimat);
  babak(kalimat).forEach((b, nb) => {
    const A = []; for (let i = b.dari; i < b.sampai; i++) { const j = disebut(kalimat[i]); if (j) A.push([i, j]); }
    const bawaan = b.jam || (nb === 0 && b.jenis === 'umum' ? ops.awal || 9 : pokok || 1); let kini = bawaan;
    if (A.length) kini = b.jam ? b.jam : nb === 0 && ops.awal && urut(ops.awal) <= urut(A[0][1]) ? ops.awal : lebihAwal(A[0][1]);
    let lalu = 0; for (let i = b.dari; i < b.sampai; i++) { const a = A.find((x) => x[0] === i); if (a) { if (lalu && b.jenis === 'malam' && urut(a[1]) < urut(lalu)) mundur.push(i); lalu = kini = a[1]; } J[i] = kini; }
  });
  return { J, mundur };
}
const jam = (kalimat, ops) => hitung(kalimat, ops).J;
/** Jam yang tergambar di adegan itu (0 = tidak ada jam dinding). Angka bawaan mesin ikut dihitung. */
const diGambar = (a) => { const o = (a && a.o) || {}; return a && a.gambar === 'punggung' ? o.jam || 1 : a && a.gambar === 'panggung' && o.latar === 'ruang_makan' ? (o.opsi || {}).jam || 7 : 0; };
function pasang(adegan, kalimat, ops) {
  const J = jam(kalimat, ops); adegan.forEach((a, i) => { if (!diGambar(a)) return; if (a.gambar === 'punggung') a.o = { ...a.o, jam: J[i] }; else a.o = { ...a.o, opsi: { ...a.o.opsi, jam: J[i] } }; }); return adegan;
}
/** Masalah jam di gambar yang sudah jadi: beda dengan yang disebut, mundur dalam satu malam, atau berubah-ubah di malam yang tidak menyebut jam. */
function periksa(adegan, kalimat) {
  const r = []; babak(kalimat).forEach((b) => {
    let lalu = 0, sebut = 0; for (let i = b.dari; i < b.sampai; i++) {
      const g = diGambar(adegan[i]), s = disebut(kalimat[i]), ada = s || sebut; if (s) { sebut = s; lalu = 0; } if (!g) continue;
      if (ada && g !== ada) r.push(`kalimat ${i + 1}: jam dinding menunjuk ${g}, ceritanya jam ${ada}`); else if (lalu && g !== lalu) r.push(`kalimat ${i + 1}: jam dinding berubah dari ${lalu} ke ${g} di waktu yang sama`); lalu = g;
    }
    const A = []; for (let i = b.dari; i < b.sampai; i++) { const g = diGambar(adegan[i]); if (g) A.push([i, g]); } if (b.jenis === 'malam') A.forEach(([i, g], k) => { if (k && urut(g) < urut(A[k - 1][1]) && !hitung(kalimat).mundur.some((m) => m <= i && m > A[k - 1][0])) r.push(`kalimat ${i + 1}: jam dinding mundur dari ${A[k - 1][1]} ke ${g}`); });
  }); return [...new Set(r)];
}
/** Naskah yang jamnya mundur dalam satu malam ("jam tiga" lalu "jam dua" tanpa kata malam baru). */
const periksaTeks = (kalimat) => hitung(kalimat).mundur.map((i) => `kalimat ${i + 1}: jamnya mundur dalam malam yang sama, betulkan jamnya atau sebut malam yang lain`);
module.exports = { jam, pasang, periksa, periksaTeks, disebut, utama, babak, diGambar };
