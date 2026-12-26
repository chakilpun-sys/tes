'use strict';
/**
 * Kalender musim untuk pemilihan topik (dipakai ketiga akun).
 *   aktif(tanggalTayang)  -> ['hujan','akhirtahun', …]  kunci musim yang berjalan pada tanggal itu
 *   rincian(tanggal)      -> semua musim: { kunci, nama, mulai, selesai, aktif, hariMenuju }
 *   meta(kunci, tanggal)  -> { kunci, mulai, selesai } untuk ditempel di data video (Worker tinggal membandingkan tanggal)
 *   perkiraanTayang({...}) -> 'YYYY-MM-DD' hari video itu kira-kira diposting
 * Selalu pakai perkiraan TANGGAL TAYANG, bukan tanggal dibuat: video bisa mengantre beberapa hari.
 * Tanggal boleh Date, angka ms, 'YYYY-MM-DD', atau teks ISO; semuanya dihitung menurut hari WIB.
 */
const HARI = 86400e3, WIB = 7 * 3600e3;
const teksHari = (h) => new Date(h * HARI).toISOString().slice(0, 10);
/** nomor hari WIB (bilangan bulat) dari bentuk tanggal apa pun; tanggal rusak = hari ini */
function nomorHari(t) {
  if (typeof t === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t)) { const v = Date.parse(t + 'T00:00:00Z'); if (!Number.isNaN(v)) return Math.round(v / HARI); }
  const ms = t == null ? Date.now() : t instanceof Date ? t.getTime() : typeof t === 'number' ? t : Date.parse(t);
  return Math.floor(((Number.isNaN(ms) ? Date.now() : ms) + WIB) / HARI);
}

/**
 * Hari pertama puasa dan hari pertama Lebaran (perkiraan kalender Hijriah: umur bulan saat magrib di Indonesia).
 * Penetapan pemerintah (sidang isbat) BISA BERBEDA 1 HARI. Bila sudah diumumkan, cukup ganti tanggalnya di sini.
 * Tahun 2030 punya dua Ramadan. Tabel habis sesudah Lebaran Januari 2033: tambah baris baru sebelum itu.
 */
const HIJRIAH = [
  { puasa: '2027-02-08', lebaran: '2027-03-10' },
  { puasa: '2028-01-28', lebaran: '2028-02-27' },
  { puasa: '2029-01-16', lebaran: '2029-02-15' },
  { puasa: '2030-01-06', lebaran: '2030-02-04' },
  { puasa: '2030-12-26', lebaran: '2031-01-25' },
  { puasa: '2031-12-16', lebaran: '2032-01-14' },
  { puasa: '2032-12-04', lebaran: '2033-01-03' }
];

/** Musim bertanggal tetap: [bulan, tanggal] mulai dan selesai (boleh melewati tahun baru). */
const TETAP = [
  { kunci: 'hujan', nama: 'musim hujan', dari: [11, 1], sampai: [3, 31] },
  { kunci: 'akhirtahun', nama: 'akhir tahun', dari: [12, 10], sampai: [12, 31] },
  { kunci: 'tahunbaru', nama: 'tahun baru', dari: [12, 26], sampai: [1, 10] },
  { kunci: 'sekolah', nama: 'tahun ajaran baru', dari: [7, 1], sampai: [8, 5] },
  { kunci: 'agustus', nama: 'tujuh belasan', dari: [8, 1], sampai: [8, 20] }
];

/** semua jendela musim (nomor hari) yang menyentuh rentang tahun di sekitar tanggal h */
function jendela(h) {
  const th = new Date(h * HARI).getUTCFullYear(), hasil = [];
  for (const m of TETAP) for (const t of [th - 1, th, th + 1]) {
    const a = nomorHari(teksHari(Date.UTC(t, m.dari[0] - 1, m.dari[1]) / HARI)), lewat = m.sampai[0] < m.dari[0] ? 1 : 0;
    hasil.push({ kunci: m.kunci, nama: m.nama, a, b: Math.round(Date.UTC(t + lewat, m.sampai[0] - 1, m.sampai[1]) / HARI) });
  }
  for (const x of HIJRIAH) {
    const p = nomorHari(x.puasa), l = nomorHari(x.lebaran);
    hasil.push({ kunci: 'ramadan', nama: 'Ramadan', a: p, b: l - 1 });
    hasil.push({ kunci: 'lebaran', nama: 'mudik dan Lebaran', a: l - 7, b: l + 7 });
  }
  // tanggal muda: hari gajian sampai awal bulan
  const bl = new Date(h * HARI).getUTCMonth();
  for (const i of [-1, 0, 1]) hasil.push({ kunci: 'gajian', nama: 'gajian', a: Math.round(Date.UTC(th, bl + i, 25) / HARI), b: Math.round(Date.UTC(th, bl + i + 1, 3) / HARI) });
  return hasil.sort((x, y) => x.a - y.a);
}
const URUT = ['ramadan', 'lebaran', 'agustus', 'sekolah', 'tahunbaru', 'akhirtahun', 'hujan', 'gajian']; // yang paling sempit dan paling dicari orang didahulukan

function rincian(tanggal) {
  const h = nomorHari(tanggal), semua = jendela(h);
  return URUT.map((k) => {
    const w = semua.find((x) => x.kunci === k && x.b >= h); // jendela yang sedang berjalan, atau yang berikutnya
    return w && { kunci: k, nama: w.nama, mulai: teksHari(w.a), selesai: teksHari(w.b), aktif: w.a <= h, hariMenuju: Math.max(0, w.a - h) };
  }).filter(Boolean);
}
const aktif = (tanggal) => rincian(tanggal).filter((x) => x.aktif).map((x) => x.kunci);
/** Tanda musim untuk data video. Musim yang tidak dikenal (atau di luar tabel) = undefined, video dianggap tidak musiman. */
function meta(kunci, tanggal) {
  const x = kunci && rincian(tanggal).find((y) => y.kunci === kunci);
  return x ? { kunci: x.kunci, mulai: x.mulai, selesai: x.selesai } : undefined;
}
/**
 * Hari tayang kira-kira: slot posting berikutnya, ditambah satu hari untuk tiap video yang sudah mengantre di depannya.
 * jeda = menit yang dibutuhkan sampai video jadi (video yang selesai sesudah jam posting ikut besok).
 */
function perkiraanTayang({ jamPosting = 19, antre = 0, kini = Date.now(), jeda = 60 } = {}) {
  const t = new Date((kini instanceof Date ? kini.getTime() : kini) + jeda * 60e3), h = nomorHari(t), jam = new Date(t.getTime() + WIB).getUTCHours();
  return teksHari(h + (jam >= jamPosting ? 1 : 0) + Math.max(0, Math.floor(Number(antre) || 0)));
}

const KUNCI_TANGGAL = ['tayangTanggal', 'tayangManual', 'tayangIkut'];
/** Tanda tanggal tayang dari sumber pertama yang punya: topik (pilihan pemilik, dibawa tombol Revisi), naskah, stok cerita. Satu sumber utuh, tidak dicampur. */
function tanggalTayang(...asal) {
  const x = asal.find((o) => o && KUNCI_TANGGAL.some((k) => o[k])) || {}; return Object.fromEntries(KUNCI_TANGGAL.filter((k) => x[k]).map((k) => [k, x[k]]));
}

module.exports = { aktif, rincian, meta, perkiraanTayang, tanggalTayang, HIJRIAH };
