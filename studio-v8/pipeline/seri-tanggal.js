'use strict';
/**
 * Seri bertanggal (misalnya hitung mundur Lebaran): daftar episode yang masing-masing punya hari tayang sendiri.
 * Daftarnya stok/bertanggal.json di repo privat. Worker membacanya tiap pagi, memilih episode yang jatuh tempo, lalu mengirim id, tanggal, dan nama berkasnya SAJA.
 * Isi ceritanya diambil di sini dari repo privat, supaya tidak pernah lewat di Actions yang catatannya terbuka untuk umum.
 *   ide(id)          -> ide lengkap untuk penulis keluarga (bentuk ide-keluarga.js + bahan), atau null
 *   entri(id)        -> baris daftarnya, atau null
 *   tahan(akun, tayang) -> id ide bank yang topiknya bentrok, selama seri (dan 14 hari sebelum dan sesudahnya)
 *   periksa(akun)    -> temuan pada daftar (dipakai alat/periksa-bertanggal.js)
 * Bentuk: { "akun": { "3d": { "acuan": "2027-03-10", "ikut": "lebaran", "ide": "contoh/.../daftar-ide.json", "tahan": [id bank], "episode": [{ "id", "ide", "hari": -30, "naskah": "contoh/film-x.json" }] } } }
 */
const isi = require('./isi'), B = require('./bidikan-keluarga'), BERKAS = 'stok/bertanggal.json', HARI = 86400e3, JARAK = 14;
const teksHari = (t, n = 0) => new Date(Date.parse(t) + n * HARI).toISOString().slice(0, 10), larik = (x) => [].concat(x || []).filter(Boolean), rapi = (x) => String(x || '').replace(/\s+/g, ' ').trim();
const simpan = new Map(), baca = (f) => { if (!simpan.has(f)) simpan.set(f, isi.baca(f, null)); return simpan.get(f); }; // sekali baca per produksi
const daftar = () => (baca(BERKAS) || {}).akun || {};
const entri = (id) => { for (const [akun, d] of Object.entries(daftar())) { const e = larik(d.episode).find((x) => x.id === id); if (e) return { ...e, akun, d }; } return null; };
const semuaIde = (d) => { const I = (d.ide && baca(d.ide)) || {}; return { ide: [...larik(I.episode), ...larik(I.hariLebaran), ...larik(I.sesudahLebaran)], kamus: I.kamusGambar || {} }; };

/** Ide seri -> bentuk yang dikenal penulis keluarga. Yang belum ada di mesin film diganti atau disebut terus terang, bukan dibiarkan gagal. */
function ide(id) {
  const e = entri(id); if (!e) return null; const { ide: I, kamus } = semuaIde(e.d), x = I.find((y) => y.id === (e.ide || e.id)); if (!x || !x.masalah || !x.kejutan || !B.TOKOH[x.tokoh]) return null;
  const tempat = larik(x.tempat).filter((t) => B.TEMPAT[t]), ucap = B.SUARA.includes(x.ucap) ? x.ucap : B.SUARA.includes(x.tokoh) ? x.tokoh : 'ibu';
  const pencerita = B.PENCERITA.includes(x.pencerita) ? x.pencerita : ['kulkas', 'tv', 'jam', 'lemari', 'motor', ...B.PENCERITA].find((p) => B.rumahPencerita(p).some((t) => tempat.includes(t))) || 'kulkas';
  const kurang = larik(x.gambarBaru).filter((g) => !B.BARANG.includes(g)), belum = kurang.map((g) => rapi((kamus[g] || {}).nama || g.replace(/_/g, ' ')).split(/[,:]/)[0]);
  const bahan = [['Pembuka yang disarankan', x.pembuka], ['Bukti yang kelihatan', larik(x.bukti).join('; ')], ['Petunjuk yang adil', larik(x.petunjuk).join('; ')], ['Kenapa masuk akal', x.logika], ['Penutup', x.penutup], ['Selipan, paling panjang satu kalimat', x.kaleng && !kurang.includes('kaleng_biskuit') ? x.kaleng.replace(/^Tahap \d+[^:]*:\s*/, '') : ''], ['Belum ada gambarnya, jadi jangan diperlihatkan (cukup diceritakan, atau ganti dengan benda yang ada)', belum.join(', ')]].filter(([, y]) => rapi(y)).map(([a, y]) => `${a}: ${rapi(y)}`).join('\n');
  return { id: e.id, judul: x.judul, tokoh: x.tokoh, pencerita, tempat: tempat.length ? tempat : [B.rumahPencerita(pencerita)[0]], lain: [...new Set([...larik(x.lain), ...(ucap !== x.tokoh ? [ucap] : [])])].filter((t) => B.TOKOH[t] && t !== x.tokoh), masalah: rapi(x.masalah), kejutan: rapi(x.kejutan), jenis: x.jenis || 'salah', ingat: rapi(x.ingat), ucap, bahan, ...(pencerita !== x.pencerita ? { penceritaAsal: x.pencerita } : {}) };
}
/** tayang: Date, angka, atau 'YYYY-MM-DD' */
function tahan(akun, tayang) {
  const d = daftar()[akun], h = larik((d || {}).episode).map((e) => e.hari).filter(Number.isFinite); if (!h.length || !Number.isFinite(Date.parse(d.acuan))) return [];
  const t = new Date(tayang || Date.now()).toISOString().slice(0, 10); return t >= teksHari(d.acuan, Math.min(...h) - JARAK) && t <= teksHari(d.acuan, Math.max(...h) + JARAK) ? larik(d.tahan).map(String) : [];
}
/** Temuan: berat = episode itu tidak akan jadi, ringan = jadi tetapi tidak seperti idenya. Yang disebut hanya id, bukan isi cerita. */
function periksa(akun) {
  const d = daftar()[akun], berat = [], ringan = [], fs = require('fs'); if (!d) return { berat: ['daftar untuk akun ini tidak ada'], ringan, episode: 0, berkas: 0 };
  const E = larik(d.episode), id = new Set(), hari = new Set(); if (!/^\d{4}-\d\d-\d\d$/.test(d.acuan || '') || !Number.isFinite(Date.parse(d.acuan))) berat.push('acuan bukan tanggal');
  for (const e of E) {
    if (!/^[\w-]{3,40}$/.test(e.id || '')) berat.push(`${e.id}: id hanya boleh huruf, angka, garis`); if (id.has(e.id)) berat.push(e.id + ': id ganda'); id.add(e.id); if (!Number.isInteger(e.hari) || Math.abs(e.hari) > 90) berat.push(e.id + ': hari harus angka bulat'); if (hari.has(e.hari)) berat.push(`${e.id}: hari ${e.hari} sudah dipakai episode lain`); hari.add(e.hari);
    if (e.naskah) { if (!/^contoh\/[\w.-]+\.json$/.test(e.naskah)) berat.push(`${e.id}: naskah harus contoh/nama.json (tombol Revisi tidak mengenali yang lain)`); else if (!fs.existsSync(isi.jalur(e.naskah))) berat.push(`${e.id}: berkas ${e.naskah} tidak ada`); continue; }
    if (e.butuhNaskah) { ringan.push(e.id + ': menunggu naskahnya, tidak dibuat sendiri'); continue; } const x = ide(e.id); if (!x) { berat.push(`${e.id}: idenya tidak ketemu atau belum lengkap`); continue; }
    if (x.penceritaAsal) ringan.push(`${e.id}: pencerita ${x.penceritaAsal} belum ada di mesin, diganti ${x.pencerita}`); const g = (x.bahan.match(/Belum ada gambarnya[^:]*: (.*)$/m) || [])[1]; if (g) ringan.push(`${e.id}: ${g.split(', ').length} gambar belum ada`);
  }
  const bank = new Set(require('./ide-keluarga').IDE.map((x) => x.id)); for (const t of larik(d.tahan)) if (!bank.has(t)) ringan.push(`tahan ${t}: tidak ada di bank ide`); return { berat, ringan, episode: E.length, berkas: E.filter((e) => e.naskah).length };
}
module.exports = { BERKAS, daftar, entri, ide, tahan, periksa };
