/**
 * Studio v8 — mesin3d/film/tembus-sebut.js (modul browser, dipanggil tembus-perabot.js)
 * Kejadian yang disebut kalimat wajib kelihatan: "Kakek menunduk paling lama" tidak boleh menampilkan Nenek saja (temuan 25 Des 2026).
 * Yang diperiksa hanya ucapan pencerita, dan hanya nama yang menjadi pelaku di awal anak kalimat; "kancing Bapak" atau "Bapak, tolong!" tidak dihitung.
 * periksaDandanan: tokoh tidak boleh berganti kerudung, peci, atau baju di tengah adegan (tempat dan malamnya sama, tanpa kata waktu di kalimatnya). Yang memang berganti waktu tanpa kata itu: "adeganBaru": 1 di potongannya.
 * catatan = [{ no (potongan, mulai 1), kal (kalimat, mulai 0), nama, tampak }]
 */
const NAMA = 'Bapak|Ibu|Karin|Adik|Nenek|Kakek|Kakak', SAMBUNG = 'terus|jadi|soalnya|padahal|habis itu|lalu|tapi|nah|ternyata|akhirnya|makanya|malamnya|paginya|besoknya|sorenya|waktu itu|sejak itu|kemarin|tadi';
const PELAKU = new RegExp(`(?:^|[.!?:;]\\s+|,\\s+|(?:^|[.,!?]\\s*)(?:${SAMBUNG}),?\\s+)((?:${NAMA})(?:(?:,\\s*|\\s+dan\\s+|\\s+sama\\s+|,\\s*dan\\s+)(?:${NAMA}))*)(?=\\s+([^.,!?]*))`, 'gi');
const TIDAK_ADA = /^(?:lagi |masih |sudah |udah )?(?:nggak ada|tidak ada|belum pulang|belum datang|hilang|pergi|di kantor|di luar kota)\b/i;
/** nama tokoh yang jadi pelaku di kalimat itu, huruf kecil */
export function pelaku(teks) { const H = new Set(); PELAKU.lastIndex = 0; let m; while ((m = PELAKU.exec(String(teks || '')))) { if (!TIDAK_ADA.test(m[2] || '')) for (const n of m[1].match(new RegExp(NAMA, 'gi'))) if (/^[A-Z]/.test(n)) H.add(n.toLowerCase()); } return [...H]; }
export function periksaSebut(S, catatan, diperiksa) {
  const gagal = [], peringatan = []; let lama = null; (S.kalimat || []).forEach((k, i) => {
    const P = S.syuting.map((a, j) => [a, j + 1]).filter(([a]) => a._k === i); if (P.length) lama = P[P.length - 1]; const pakai = P.length ? P : lama ? [lama] : []; if ((k.siapa && !(S.berucap || {})[k.siapa] /* episode khusus: benda lain yang bercerita ikut diperiksa */) || !pakai.length || pakai.some(([, no]) => !diperiksa.has(no))) return;
    for (const n of pelaku(k.teks)) { const C = catatan.filter((c) => c.nama === n && pakai.some(([, no]) => no === c.no)); if (C.some((c) => c.tampak)) continue; const [a, no] = pakai[0], it = { potongan: no, kalimat: i + 1, syuting: 1, tempat: a.tempat || 'dapur', detik: Math.round(a.mulai * 100) / 100, detikPotongan: 0, jenis: 'sebut', siapa: n, bagian: 'muka', benda: '', cm: 0, terlihat: false, henti: false };
      if (C.length) gagal.push({ ...it, pesan: `kalimatnya menyebut ${n} ("${String(k.teks).slice(0, 48)}") tetapi ${n} tidak kelihatan di gambar` }); else peringatan.push({ ...it, pesan: `kalimatnya menyebut ${n} ("${String(k.teks).slice(0, 48)}") tetapi ${n} tidak ada di gambarnya` }); }
  }); return { gagal, peringatan };
}

const TUTUP = ['kerudung', 'peci', 'helm', 'tudung', 'topi_pesta'], daftarPakai = (p) => (Array.isArray(p) ? p.map((x) => (Array.isArray(x) ? x[0] : x)) : p && typeof p === 'object' ? Object.keys(p).filter((k) => p[k]) : p ? [p] : []), WAKTU = /\b(besok(nya)?|esok(nya)?|lusa(nya)?|kemarin|pagi(nya)?|siang(nya)?|sore(nya)?|malam(nya)?|(jam|menit|hari|minggu|bulan|tahun) (kemudian|berikutnya|lalu)|se(jam|hari|minggu|bulan|tahun)( kemudian)?|dulu|waktu itu|ganti baju|pulang (dari )?(tarawih|silaturahmi)|(hari|malam|menjelang) lebaran)\b/i;
/** [{ potongan, siapa, dari, jadi, pesan, saran }] ; hanya membaca naskahnya, jadi bisa dipakai tanpa gambar */
export function periksaDandanan(S) {
  const gagal = [], peringatan = [], saran = [], T = S.tetapan || {}, kini = new Map(); let lalu = null, no = new Map();
  (S.syuting || []).forEach((a, i) => {
    const ke = (no.get(a._k) || 0) + 1; no.set(a._k, ke); const baru = !lalu || a.adeganBaru || (a.tempat || 'dapur') !== (lalu.tempat || 'dapur') || !!a.malam !== !!lalu.malam || (a._k !== lalu._k && WAKTU.test(((S.kalimat || [])[a._k] || {}).teks || '')); if (baru) kini.clear(); lalu = a;
    (a.lakon || []).forEach((L, j) => {
      if (['karin', 'adik', 'teman'].includes(L.siapa) && L.barang === 'kembang_api') peringatan.push({ potongan: i + 1, kalimat: (a._k || 0) + 1, syuting: ke, tempat: a.tempat || 'dapur', detik: Math.round((a.mulai || 0) * 100) / 100, detikPotongan: 0, jenis: 'aman', siapa: L.siapa, bagian: 'tangan', benda: 'kembang_api', cm: 0, terlihat: true, henti: false, pesan: `kembang api dipegang ${L.siapa}: biar orang dewasa yang memegang, anak menonton dari jarak satu langkah` });
      const t = T[L.siapa] || {}, lebaran = (a.keadaan || []).some((k) => ['lebaran', 'kondangan'].includes(k && k.nama ? k.nama : k) && !(k && k.baju === 0)) /* keadaannya memberi baju kondangan sendiri */, pakai = daftarPakai(L.pakai || t.pakai).filter((p) => TUTUP.includes(p)).sort().join('+'), baju = L.baju || t.baju || (lebaran ? 'kondangan' : ''), x = kini.get(L.siapa + (L.no || '')); kini.set(L.siapa + (L.no || ''), { pakai, baju, asli: L.pakai || t.pakai || [], no: i + 1 }); if (!x) return; const it = { potongan: i + 1, kalimat: (a._k || 0) + 1, syuting: ke, tempat: a.tempat || 'dapur', detik: Math.round((a.mulai || 0) * 100) / 100, detikPotongan: 0, jenis: 'dandanan', siapa: L.siapa, bagian: 'kepala', benda: '', cm: 0, terlihat: true, henti: false }, sebut = (p) => (p ? 'memakai ' + p.replace('+', ' dan ') : 'tanpa penutup kepala');
      if (x.pakai !== pakai) { gagal.push({ ...it, benda: pakai || x.pakai, pesan: `${L.siapa} berganti dandanan di tengah adegan: ${sebut(x.pakai)} di potongan ${x.no}, lalu ${sebut(pakai)}` }); saran.push({ potongan: it.potongan, kalimat: it.kalimat, syuting: ke, untuk: 'lakon', siapa: L.siapa, tujuan: 'lakon' + j, ubah: { pakai: x.asli }, pesan: `samakan dandanan ${L.siapa} dengan potongan ${x.no}` }); }
      if (x.baju !== baju) peringatan.push({ ...it, bagian: 'badan', benda: 'baju', pesan: `${L.siapa} berganti baju di tengah adegan: ${x.baju || 'baju biasa'} di potongan ${x.no}, lalu ${baju || 'baju biasa'}` });
    });
  }); return { gagal, peringatan, saran };
}
