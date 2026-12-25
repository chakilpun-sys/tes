'use strict';
/**
 * Studio v8 — pipeline/cerita-potong.js: SATIR CERITA yang disusun dari potongan kejadian umum (gambarnya: mesin/cerita-umum.js).
 * Kalimat: { teks, tekan[], celah, diam, tempat, waktu, baru, nama, isi[], awal:[kejadian], kejadian:[{ saat, apa, ... }] }
 *   tempat + waktu yang sama berurutan = SATU gambar yang menyambung (kamera mendekat); berganti = geser + wus. baru:true = paksa gambar baru di tempat yang sama.
 *   saat = kata yang diucapkan ("masuk#2" = kemunculan ke-2), "akhir" = ujung kalimat, kosong = awal kalimat. numpuk boleh memakai daftar kata: satu barang per kata.
 *   awal = yang sudah ada sebelum gambar ini mulai. Barang yang ditaruh, dipegang, atau dipakai TETAP ADA di gambar berikutnya sampai diambil, dilepas, atau dihilangkan.
 *   nama = tulisan papan (toko, warung, antrean); isi = barang di rak toko (["cermin"] = tukang cukur).
 * loop:true = kalimat terakhir kembali ke tempat pertama dengan keadaan persis detik 0.
 */
const M = require('./render').muatMesin(), K = M.KATA_CERITA, TEMPAT = M.TEMPAT_UMUM;
const TITIK = Object.fromEntries(Object.entries(TEMPAT).map(([n, t]) => [n, t.titik])), UKURAN = Object.fromEntries(Object.entries(M.BARANG_CERITA).map(([n, b]) => [n, [b[0], b[1]]]));
const bulat = (v) => Math.round(v * 1000) / 1000, bersih = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function letak(kata, pola) { const [w, n] = String(pola).split('#'); let ke = 0; for (let i = 0; i < kata.length; i++) if (bersih(kata[i]) === bersih(w) && ++ke === (Number(n) || 1)) return i; return -1; }
/** kejadian yang tidak memperlihatkan benda */
const RIASAN = ['gaya', 'tanda', 'sikap', 'waktu', 'cuaca', 'lampu', 'jalan', 'hp_tutup', 'orang_pergi', 'tutup', 'copot'];
const WADAH_TANGAN = ['keranjang', 'piring', 'kresek'];

/** pemeriksa naskah: tempat, barang, letak, kata, dan isian tiap potongan. Mengembalikan daftar masalah (kosong = siap digambar). */
function masalah(naskah) {
  const s = [], ks = naskah.kalimat || []; if (!ks.length) return ['naskah kosong'];
  const barang = (b, di) => { for (const n of [b].flat()) if (!UKURAN[n]) s.push(`${di}: barang "${n}" tidak ada`); };
  let barisan = 2; ks.forEach((k, i) => {
    if (k.baru || !i || ks[i - 1].tempat !== k.tempat) barisan = 2; const di = `kalimat ${i + 1}`, titik = TITIK[k.tempat], kata = String(k.teks || '').split(/\s+/); if (!titik) return s.push(`${di}: tempat "${k.tempat}" tidak dikenal`); if (!String(k.teks || '').trim()) s.push(`${di}: teks kosong`); if (k.waktu && !K.WAKTU.includes(k.waktu)) s.push(`${di}: waktu "${k.waktu}" tidak dikenal`);
    for (const b of k.isi || []) if (b !== 'cermin') barang(b, di);
    for (const [asal, e] of [...(k.awal || []).map((e) => ['awal', e]), ...(k.kejadian || []).map((e) => ['kejadian', e])]) {
      const n = `${di}, ${e.apa}`, wajib = K.KEJADIAN[e.apa]; if (!wajib) { s.push(`${di}: potongan "${e.apa}" tidak dikenal`); continue; } for (const w of wajib) if (e[w] == null || e[w] === '') s.push(`${n}: "${w}" belum diisi`);
      if (asal === 'kejadian') for (const p of [e.saat || []].flat()) if (!['akhir', 'awal'].includes(p) && letak(kata, p) < 0) s.push(`${n}: kata "${p}" tidak ada di kalimatnya`);
      if (e.benda) barang(e.benda, n); if (e.apa === 'gaya' && !K.GAYA.includes(e.jadi)) s.push(`${n}: gaya "${e.jadi}" tidak dikenal`); if (e.apa === 'sikap' && !K.SIKAP.includes(e.jadi)) s.push(`${n}: sikap "${e.jadi}" tidak dikenal`); if (e.apa === 'sikap' && e.jadi !== 'berdiri' && !TEMPAT[k.tempat].duduk) s.push(`${n}: di ${k.tempat} tidak ada tempat duduk`); if (e.apa === 'sikap' && ['rebah', 'tidur'].includes(e.jadi) && !TEMPAT[k.tempat].rebah) s.push(`${n}: di ${k.tempat} tidak ada kasur`);
      for (const w of ['di', 'dari', 'ke']) if (e[w] != null && ['muncul', 'numpuk', 'hilang', 'kosong', 'cari', 'pegang', 'lepas'].includes(e.apa) && !titik[e[w]] && !(e.apa === 'numpuk' && WADAH_TANGAN.includes(e[w])) && !(e.apa === 'pegang' && w === 'dari' && e.dari === 'orang')) s.push(`${n}: letak "${e[w]}" tidak ada di ${k.tempat} (yang ada: ${Object.keys(titik).join(', ')})`);
      if (e.apa === 'jalan' && !['keluar', 'kiri', 'tengah', 'kanan'].includes(e.ke) && !titik[e.ke]) s.push(`${n}: tujuan "${e.ke}" tidak ada`); if (['buka', 'tutup'].includes(e.apa) && !(TEMPAT[k.tempat].wadah || {})[e.apa_yang]) s.push(`${n}: "${e.apa_yang}" tidak bisa dibuka di ${k.tempat}`);
      if (e.apa === 'orang' && !K.ORANG.includes(e.siapa)) s.push(`${n}: orang "${e.siapa}" tidak dikenal`); if (['orang', 'bilang'].includes(e.apa) && e.siapa && e.siapa !== 'kamu' && !TEMPAT[k.tempat].orang) s.push(`${n}: ${k.tempat} tidak punya tempat untuk orang lain`); if (e.apa === 'hp' && !K.LAYAR.includes(e.layar)) s.push(`${n}: layar "${e.layar}" tidak dikenal`); if (e.apa === 'tanda' && !K.TANDA.includes(e.jenis)) s.push(`${n}: tanda "${e.jenis}" tidak dikenal`); if (e.apa === 'waktu' && !K.WAKTU.includes(e.jadi)) s.push(`${n}: waktu "${e.jadi}" tidak dikenal`); if (['pakai', 'copot'].includes(e.apa) && !K.PAKAI.includes(e.benda)) s.push(`${n}: "${e.benda}" tidak bisa dipakai (yang bisa: ${K.PAKAI.join(', ')})`); if (e.apa === 'antre' && k.tempat !== 'antrean') s.push(`${n}: barisan orang hanya ada di tempat "antrean"`); if (e.apa === 'antre' && e.baris && e.baris !== 'sebelah') s.push(`${n}: baris "${e.baris}" tidak dikenal (kosong = barisan kamu, "sebelah" = kasir sebelah)`); if (e.apa === 'antre' && !e.baris) { if (asal === 'kejadian' && e.saat !== 'awal' && Number(e.jumlah) > barisan) s.push(`${n}: barisan di depan kamu hanya bisa berkurang; kalau jadi ${e.jumlah} orang, tulis di "awal" gambar baru (baru:true)`); barisan = Number(e.jumlah); } if (e.apa === 'pikir' && !e.benda && !e.teks) s.push(`${n}: isi benda atau teks`);
      if (['papan', 'angka', 'jam', 'bilang', 'pikir'].includes(e.apa)) for (const w of ['teks', 'teks2', 'label']) if (e[w] && String(e[w]).length > (e.apa === 'bilang' ? 48 : 24)) s.push(`${n}: "${e[w]}" terlalu panjang`);
    }
  });
  if (naskah.loop && ks[0] && ks[ks.length - 1].tempat !== ks[0].tempat) s.push('video berulang: kalimat terakhir harus kembali ke tempat kalimat pertama');
  return s;
}

const SUARA = { muncul: ['pop', 0.45], buka: ['tok', 0.6], tutup: ['tok', 0.55], papan: ['tekan', 0.5], pikir: ['pop', 0.4], bilang: ['pop', 0.5], orang: ['pop', 0.4], kosong: ['tekan', 0.7], tanda: ['pop', 0.45], pegang: ['pop', 0.35], lepas: ['tok', 0.4], cari: ['sapu', 0.4], hilang: ['pop', 0.4], lampu: ['klik', 0.8], pakai: ['pop', 0.35], jam: ['tok', 0.5] };
const SUARA_HP = { chat: ['notif', 0.55], belanja: ['pop', 0.5], alarm: ['klik', 0.35], peta: ['notif', 0.4], video: ['whoosh', 0.25], baterai: ['tekan', 0.4], teks: ['notif', 0.5], foto: ['klik', 0.7] };
function suara(e, hujanSampai) {
  const o = (jenis, vol, t = e.t, x = {}) => ({ t, jenis, vol, ...x });
  if (e.apa === 'numpuk') return (e.ts || [e.t]).map((t, i) => o('jatuh_keranjang', i < 3 ? 0.95 : 0.6, t - 0.02)); if (e.apa === 'gaya') return ['kaget', 'panik'].includes(e.jadi) ? [o('tekan', 0.7)] : []; if (e.apa === 'angka') { const a = []; for (let q = 0.12; q < 0.85; q += 0.17) a.push(o('bip', 0.35, e.t + q)); return [...a, o('tekan', 0.7, e.t + 0.92)]; }
  if (e.apa === 'hp') return e.dering ? [o('dering', 0.6)] : [o(...SUARA_HP[e.layar])]; if (e.apa === 'cuaca') return e.jadi === 'hujan' ? [o('hujan', 0.5, e.t, { durasi: Math.max(1, hujanSampai - e.t) })] : []; if (['buka', 'tutup'].includes(e.apa) && e.apa_yang === 'kulkas') return [o('kulkas_' + e.apa, 0.6, e.t - 0.05)]; if (e.apa_yang === 'tv') return [o('klik', 0.5)]; if (e.apa === 'tanda' && e.jenis === 'zzz') return [o('dengkur', 0.35)]; if (e.apa === 'tanda' && e.jenis === 'bunyi') return [o('bip', 0.5), o('bip', 0.5, e.t + 0.3), o('bip', 0.5, e.t + 0.6)]; if (e.apa === 'muncul' && e.jumlah > 2) return [0, 1, 2].map((i) => o('pop', 0.45, e.t + i * 0.09));
  return SUARA[e.apa] ? [o(...SUARA[e.apa])] : [];
}

/** keadaan yang terbawa sesudah satu gambar: barang di tempatnya, yang dipegang, yang dipakai (barang yang berhamburan karena dicari dianggap sudah dirapikan) */
function terbawa(awal, ev) {
  let barang = [], pegang = null, pakai = [], isi = [], tv = false; const ambil = (di, benda, n = Infinity) => { for (let i = barang.length - 1; i >= 0 && n > 0; i--) if (barang[i].di === di && (!benda || barang[i].benda === benda)) { barang.splice(i, 1); n--; } };
  for (const e of [...awal, ...ev]) {
    if (e.apa === 'muncul') for (let i = 0; i < (e.jumlah || 1); i++) barang.push({ benda: e.benda, di: e.di }); if (e.apa === 'numpuk') { const b = [e.benda].flat(); (e.ts || b).forEach((_, i) => (WADAH_TANGAN.includes(e.di) ? isi : barang).push({ benda: b[i % b.length], di: e.di })); }
    if (e.apa === 'hilang') ambil(e.di, e.benda, e.jumlah); if (e.apa === 'pegang') { if (e.dari) ambil(e.dari, e.benda, 1); pegang = e.benda; isi = []; } if (e.apa === 'lepas') { if (pegang && e.ke) barang.push({ benda: pegang, di: e.ke }); pegang = null; isi = []; }
    if (e.apa === 'pakai') pakai = [...pakai.filter((x) => x !== e.benda), e.benda]; if (e.apa === 'copot') pakai = pakai.filter((x) => x !== e.benda); if (['buka', 'tutup'].includes(e.apa) && e.apa_yang === 'tv') tv = e.apa === 'buka';
  }
  return { barang, tv, tangan: [...(pegang ? [{ apa: 'pegang', benda: pegang }] : []), ...isi.map((b) => ({ apa: 'numpuk', ...b })), ...pakai.map((b) => ({ apa: 'pakai', benda: b }))] };
}

/** muka dan sikap di awal gambar berikutnya: yang tadi sedih atau kesal tidak mendadak tertawa hanya karena pindah gambar; di tempat yang sama, yang duduk tetap duduk */
const SISA_MUKA = { kesal: 'kesal', sedih: 'sedih', tepuk_jidat: 'sedih', lelah: 'lelah', nahan: 'lelah', panik: 'biasa', kaget: 'biasa', bengong: 'biasa', bingung: 'biasa', mikir: 'biasa', malu: 'biasa', biasa: 'biasa' };
function sisaTokoh(adegan) { let muka = '', sikap = 'berdiri'; for (const e of [...adegan.data.awal, ...adegan.data.ev]) { if (e.apa === 'gaya') muka = e.jadi; if (e.apa === 'jalan') sikap = 'berdiri'; if (e.apa === 'sikap') sikap = e.jadi === 'bangun' ? 'duduk' : e.jadi; } return { muka: SISA_MUKA[muka] || '', sikap }; }

function susun(naskah, waktu, opsi = {}) {
  const ks = naskah.kalimat, kal = waktu.kalimat, kataK = ks.map((_, i) => waktu.kata.filter((w) => w.kalimat === i)), lerp = (a, b, t) => a + (b - a) * t;
  const saat = (i, p) => { if (p === 'akhir') return kal[i].selesai - 0.12; if (!p) return kal[i].mulai; const kt = ks[i].teks.split(/\s+/), j = letak(kt, p), w = kataK[i][j]; return w ? w.mulai : lerp(kal[i].mulai, kal[i].selesai, Math.max(0, j) / kt.length); };
  const durasi = bulat(naskah.loop ? Math.ceil((kal[kal.length - 1].selesai + 0.3) * 30) / 30 : kal[kal.length - 1].selesai + 0.75), hookSelesai = Math.max(1.8, kal[0].selesai - 0.15), sfx = [];
  const grup = []; let wk = 'siang'; ks.forEach((k, i) => { const z = grup[grup.length - 1]; if (k.waktu) wk = k.waktu; const penutup = naskah.loop && i && i === ks.length - 1; if (z && z.tempat === k.tempat && z.waktu === wk && !k.baru && !penutup) z.kalimat.push(i); else grup.push({ tempat: k.tempat, waktu: wk, nama: k.nama, isi: k.isi, kalimat: [i] }); for (const e of k.kejadian || []) if (e.apa === 'waktu') wk = e.jadi; });
  const ingat = {}, kunci = (g) => g.tempat + '|' + (g.nama || ''); let tangan = [], dasar = null; // dua kasir di toko yang sama punya mejanya sendiri
  const adaSebelah = ks.some((k) => [...(k.awal || []), ...(k.kejadian || [])].some((e) => e.apa === 'antre' && e.baris));
  const adegan = []; grup.forEach((g, gi) => {
    const a = g.kalimat[0], mulai = gi ? bulat((kal[a - 1].selesai + kal[a].mulai) / 2) : 0, b = grup[gi + 1], selesai = b ? bulat((kal[b.kalimat[0] - 1].selesai + kal[b.kalimat[0]].mulai) / 2) : durasi, tutup = !!(naskah.loop && gi && gi === grup.length - 1), lalu = grup[gi - 1];
    let awal, ev = [];
    if (tutup) awal = dasar.awal; else {
      const m = ingat[kunci(g)] || { barang: [] }, tulis = g.kalimat.flatMap((i) => [...(ks[i].awal || []), ...(ks[i].kejadian || []).filter((e) => e.saat === 'awal')]).map(({ saat: _, ...e }) => e), beda = tulis.some((e) => ['pegang', 'lepas'].includes(e.apa)); awal = [...m.barang.map((x) => ({ apa: 'muncul', ...x })), ...(m.tv ? [{ apa: 'buka', apa_yang: 'tv' }] : []), ...tangan.filter((e) => !beda || e.apa === 'pakai'), ...(adaSebelah && g.tempat === 'antrean' && !tulis.some((e) => e.apa === 'antre' && e.baris) ? [{ apa: 'antre', jumlah: 1, baris: 'sebelah' }] : []), ...tulis];
      g.kalimat.forEach((i) => (ks[i].kejadian || []).forEach((e) => { if (e.saat === 'awal') return; const { saat: p, ...x } = e, ts = Array.isArray(p) ? p.map((q) => bulat(saat(i, q))) : null; let t = ts ? ts[0] : saat(i, p); if (!i && ['papan', 'angka', 'jam', 'hp', 'bilang'].includes(e.apa)) t = Math.max(t, hookSelesai + 0.12); ev.push({ t: bulat(Math.max(t, mulai + 0.05)), ...x, ...(ts ? { ts } : {}), ...(ks[i].diam && e.apa === 'muncul' && e.jumlah > 1 ? { jeda: bulat(Math.max(0.12, Math.min(0.3, (kal[i].selesai - t) / e.jumlah))), ...(e.jumlah > 2 ? { rapat: true } : {}) } : {}) }); /* pukulan akhir: muncul satu per satu, berimpit supaya tidak mengecil */ }));
      for (const i of g.kalimat) if (ks[i].diam && !(ks[i].kejadian || []).some((e) => !RIASAN.includes(e.apa))) { const G = require('./gambar-satir'), S = require('./mutu-satir').SEPADAN, sebut = new Set(G.barangDi(ks[i].teks).flatMap((x) => [x.benda, ...(S[x.benda] || [])])), ada = [...new Set(terbawa(awal, ev).barang.filter((b) => sebut.has(b.benda)).map((b) => b.benda))]; if (ada.length) ev.push({ t: bulat(kal[i].mulai), apa: 'sorot', benda: ada }); } // pukulan akhirnya barang yang sudah ada: kamera mendekatinya
      ev = ev.map((e, i) => [e, i]).sort((x, y) => x[0].t - y[0].t || x[1] - y[1]).map((x) => x[0]);
    }
    if (gi && !tutup) { const s = sisaTokoh(adegan[gi - 1]); if (s.muka && !awal.some((e) => e.apa === 'gaya')) awal = [...awal, { apa: 'gaya', jadi: s.muka }]; if (s.sikap !== 'berdiri' && lalu.tempat === g.tempat && (lalu.nama || '') === (g.nama || '') && !awal.some((e) => ['sikap', 'jalan'].includes(e.apa))) awal = [...awal, { apa: 'sikap', jadi: s.sikap }]; }
    if (!gi) dasar = { awal }; const z = terbawa(awal, ev); ingat[kunci(g)] = z; tangan = z.tangan;
    const pindah = gi > 0 && (lalu.tempat !== g.tempat || (g.nama && g.nama !== lalu.nama)), diam = (t) => g.kalimat.find((i) => ks[i].diam && t > kal[i].mulai - 0.2 && t < kal[i].selesai + 0.4);
    if (!tutup) for (const e of ev) for (const s of suara(e, selesai)) if (diam(s.t) == null || ['dering', 'notif', 'jatuh_keranjang'].includes(s.jenis)) sfx.push(s); if (gi) sfx.push({ t: mulai - 0.21, jenis: 'whoosh', vol: 0.8 });
    adegan.push({ templat: 'cerita_umum', mulai, selesai, kamera: 'statis', transisi: 'pindah', kalimat: g.kalimat, data: { tempat: g.tempat, waktu: g.waktu, ...(g.nama ? { nama: g.nama } : {}), ...(g.isi ? { isi: g.isi } : {}), ...(pindah ? { masuk: true } : {}), awal, ev, kal: g.kalimat.map((i) => [bulat(kal[i].mulai), bulat(kal[i].selesai), ks[i].diam ? 1 : 0]), ...(gi ? {} : { panelMulai: bulat(hookSelesai) }), ...(tutup ? { ulang: durasi } : {}) } });
  });
  if (naskah.loop) { const a = adegan[adegan.length - 1].data; a.waktu = adegan[0].data.waktu; a.nama = adegan[0].data.nama; a.isi = adegan[0].data.isi; if (adegan[0].data.awal.some((e) => e.apa === 'pikir')) sfx.push({ t: durasi - 0.5, jenis: 'pop', vol: 0.4 }); }
  const diam = []; ks.forEach((k, i) => { if (!k.diam) return; const t0 = kal[i - 1] ? kal[i - 1].selesai + 0.05 : 0, t1 = kal[i + 1] ? kal[i + 1].mulai - 0.12 : durasi; diam.push([bulat(t0), bulat(t1)]); sfx.push({ t: Math.max(t0 + 0.12, kal[i].mulai - 0.42), jenis: 'tetes_satu', vol: 0.9 }); });
  const tekan = ks.map((k) => (k.tekan || []).map(bersih)), hook = naskah.hook || {};
  return {
    versi: 8, id: opsi.id || 'video', judul: naskah.judul || '', judulSampul: naskah.judulSampul || '', channel: opsi.channel || 'Setengah Sadar', channelPendek: 'KSS', labelKonten: opsi.label || 'KABAR SATIR', profil: opsi.profil || 'satir_cerita', takarirY: 1452, lamaTransisi: 0.36,
    hook: { teks: hook.teks || naskah.judulSampul, sorot: hook.sorot || '', label: opsi.label || 'KABAR SATIR', selesai: hookSelesai, tampil: true, gaya: 'kartu' }, durasi, ...(naskah.loop ? { loop: true } : {}), adegan, kata: waktu.kata.map((w) => ({ ...w, tekan: (tekan[w.kalimat] || []).includes(bersih(w.w)) })),
    kalimat: kal.map((w, i) => ({ teks: ks[i].teks, mulai: w.mulai, selesai: w.selesai })), amplop: waktu.amplop || [], amplopFps: waktu.amplopFps || 30, efekSuara: sfx.map((s) => ({ ...s, t: Math.max(0, bulat(s.t)) })).sort((a, b) => a.t - b.t), diam
  };
}
module.exports = { masalah, susun, RIASAN, KATA: K, TITIK, UKURAN };
