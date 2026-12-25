/**
 * Studio v8 — mesin3d/film/tembus-sebut.js (modul browser, dipanggil tembus-perabot.js)
 * Kejadian yang disebut kalimat wajib kelihatan: "Kakek menunduk paling lama" tidak boleh menampilkan Nenek saja (temuan 25 Des 2026).
 * Yang diperiksa hanya ucapan pencerita, dan hanya nama yang menjadi pelaku di awal anak kalimat; "kancing Bapak" atau "Bapak, tolong!" tidak dihitung.
 * catatan = [{ no (potongan, mulai 1), kal (kalimat, mulai 0), nama, tampak }]
 */
const NAMA = 'Bapak|Ibu|Karin|Adik|Nenek|Kakek|Kakak', SAMBUNG = 'terus|jadi|soalnya|padahal|habis itu|lalu|tapi|nah|ternyata|akhirnya|makanya|malamnya|paginya|besoknya|sorenya|waktu itu|sejak itu|kemarin|tadi';
const PELAKU = new RegExp(`(?:^|[.!?:;]\\s+|,\\s+|(?:^|[.,!?]\\s*)(?:${SAMBUNG}),?\\s+)((?:${NAMA})(?:(?:,\\s*|\\s+dan\\s+|\\s+sama\\s+|,\\s*dan\\s+)(?:${NAMA}))*)(?=\\s+([^.,!?]*))`, 'gi');
const TIDAK_ADA = /^(?:lagi |masih |sudah |udah )?(?:nggak ada|tidak ada|belum pulang|belum datang|hilang|pergi|di kantor|di luar kota)\b/i;
/** nama tokoh yang jadi pelaku di kalimat itu, huruf kecil */
export function pelaku(teks) { const H = new Set(); PELAKU.lastIndex = 0; let m; while ((m = PELAKU.exec(String(teks || '')))) { if (!TIDAK_ADA.test(m[2] || '')) for (const n of m[1].match(new RegExp(NAMA, 'gi'))) if (/^[A-Z]/.test(n)) H.add(n.toLowerCase()); } return [...H]; }
export function periksaSebut(S, catatan, diperiksa) {
  const gagal = [], peringatan = []; let lama = null; (S.kalimat || []).forEach((k, i) => {
    const P = S.syuting.map((a, j) => [a, j + 1]).filter(([a]) => a._k === i); if (P.length) lama = P[P.length - 1]; const pakai = P.length ? P : lama ? [lama] : []; if (k.siapa || !pakai.length || pakai.some(([, no]) => !diperiksa.has(no))) return;
    for (const n of pelaku(k.teks)) { const C = catatan.filter((c) => c.nama === n && pakai.some(([, no]) => no === c.no)); if (C.some((c) => c.tampak)) continue; const [a, no] = pakai[0], it = { potongan: no, kalimat: i + 1, syuting: 1, tempat: a.tempat || 'dapur', detik: Math.round(a.mulai * 100) / 100, detikPotongan: 0, jenis: 'sebut', siapa: n, bagian: 'muka', benda: '', cm: 0, terlihat: false, henti: false };
      if (C.length) gagal.push({ ...it, pesan: `kalimatnya menyebut ${n} ("${String(k.teks).slice(0, 48)}") tetapi ${n} tidak kelihatan di gambar` }); else peringatan.push({ ...it, pesan: `kalimatnya menyebut ${n} ("${String(k.teks).slice(0, 48)}") tetapi ${n} tidak ada di gambarnya` }); }
  }); return { gagal, peringatan };
}
