'use strict';
/**
 * Studio v8 — pipeline/cerita-satir.js: menyusun SATIR CERITA (profil satir_cerita) dari naskah + waktu kata.
 * Naskah: { ceritaSatir:true, judul, judulSampul, hook, total, kalimat:[{teks, tekan[], tempat, celah, pada:{nama:"kata"|["kata","kata"]}}] }
 *   tempat = pintu | lorong | kasir | mandi. Kalimat berurutan dengan tempat sama menjadi SATU gambar yang menyambung.
 *   celah  = hening minimal sebelum kalimat itu (detik). pada = kejadian yang terjadi tepat saat kata itu diucapkan ("masuk#2" = kemunculan ke-2).
 *   diam:true = musik berhenti sejak sebelum kalimat ini sampai kalimat berikutnya mulai.
 * loop:true = video berulang mulus: kalimat terakhir menggantung lalu disambung kalimat pertama; gambar, kartu judul, dan musik di bingkai terakhir bersambung ke bingkai pertama.
 * rekaman = berkas WAV suara narator yang sudah ada (tidak memakai jatah suara).
 * Perpindahan punya arti: pindah tempat = geser + wus di jeda; tempat sama = kamera mendekat tanpa efek; puncak = musik berhenti + satu bunyi.
 */
const bulat = (v) => Math.round(v * 1000) / 1000;
const bersih = (s) => String(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const PERLU = { pintu: ['jalan0', 'jalan1'], lorong: ['promo', 'dekat', 'ambil', 'jatuh'], kasir: ['total', 'kaget', 'gengsi', 'balik'], mandi: ['raih', 'eh', 'belum'] };

/** naskah yang disusun dari potongan kejadian umum (cerita-potong.js); contoh Sabun memakai pada:{} dan tempatnya sendiri di bawah */
const potongan = (naskah) => (naskah.kalimat || []).some((k) => k.kejadian || k.awal);

/** pemeriksa naskah, dipanggil sebelum jatah suara dipakai */
function periksa(naskah) {
  const s = potongan(naskah) ? require('./cerita-potong').masalah(naskah) : []; if (!potongan(naskah)) (naskah.kalimat || []).forEach((k, i) => { if (!PERLU[k.tempat]) s.push(`kalimat ${i + 1}: tempat "${k.tempat}" tidak dikenal`); Object.values(k.pada || {}).flat().forEach((p) => { if (letak(k.teks.split(/\s+/), p) < 0) s.push(`kalimat ${i + 1}: kata "${p}" tidak ada`); }); });
  if (!(naskah.kalimat || []).length) s.push('naskah kosong');
  if (s.length) throw new Error('Naskah satir cerita belum benar: ' + s.join('; '));
}
function letak(kata, pola) { const [w, n] = String(pola).split('#'); let ke = 0; for (let i = 0; i < kata.length; i++) if (bersih(kata[i]) === bersih(w) && ++ke === (Number(n) || 1)) return i; return -1; }

function susun(naskah, waktu, opsi = {}) {
  if (potongan(naskah)) return require('./cerita-potong').susun(naskah, waktu, opsi);
  const ks = naskah.kalimat, kal = waktu.kalimat, kataK = ks.map((_, i) => waktu.kata.filter((w) => w.kalimat === i));
  const saat = (i, pola) => { const j = letak(ks[i].teks.split(/\s+/), pola); const w = kataK[i][j]; return w ? w.mulai : lerp(kal[i].mulai, kal[i].selesai, j / ks[i].teks.split(/\s+/).length); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const grup = []; ks.forEach((k, i) => { const z = grup[grup.length - 1]; if (z && z.tempat === k.tempat) z.kalimat.push(i); else grup.push({ tempat: k.tempat, kalimat: [i] }); });
  const durasi = naskah.loop ? Math.ceil((kal[kal.length - 1].selesai + 0.3) * 30) / 30 : kal[kal.length - 1].selesai + 0.75, sfx = [];
  const adegan = grup.map((g, gi) => {
    const a = g.kalimat[0], mulai = gi ? (kal[a - 1].selesai + kal[a].mulai) / 2 : 0; const w = {};
    g.kalimat.forEach((i) => Object.entries(ks[i].pada || {}).forEach(([n, p]) => { const v = [p].flat().map((q) => saat(i, q)); w[n] = (w[n] || []).concat(v); }));
    return { templat: 'cerita', mulai: bulat(mulai), selesai: durasi, kamera: 'statis', transisi: 'pindah', data: { tempat: g.tempat, w, tutup: gi > 0 && g.tempat === grup[0].tempat, total: naskah.total || 187500, ...(naskah.loop && gi === grup.length - 1 ? { ulang: durasi } : {}) }, kalimat: g.kalimat };
  });
  adegan.forEach((a, gi) => {
    const b = adegan[gi + 1], w = a.data.w, i0 = a.kalimat[0], akhir = b ? b.mulai : durasi; a.selesai = bulat(akhir);
    for (const n of Object.keys(w)) if (n !== 'jatuh') w[n] = w[n][0];
    w.akhir = akhir; const t = a.data.tempat;
    if (t === 'pintu') { w.jalan0 = a.mulai; w.jalan1 = a.data.tutup ? Math.min(durasi - 0.3, a.mulai + 1.9) : akhir; if (!a.data.tutup) { w.buka = w.buka || akhir - 0.8; sfx.push({ t: w.buka, jenis: 'denting', vol: 0.4 }); } if (a.data.ulang) w.jalan1 = durasi - 0.12; w.niat = w.niat || akhir - (a.data.ulang ? 0.5 : 1); if (a.data.tutup) sfx.push({ t: w.niat, jenis: 'pop', vol: 0.6 }); }
    if (t === 'lorong') {
      w.jalan0 = a.mulai - 0.1; w.jalan1 = a.mulai + 0.95; w.promo = w.promo || kal[i0].mulai + 1; w.dekat = w.dekat || kal[a.kalimat[1] ?? i0].mulai; w.ambil = w.ambil || w.dekat + 1; w.jatuh = w.jatuh || [];
      // sesudah barang yang disebut, tiga barang lagi ikut masuk tanpa disebut (hanya terlihat dan terdengar), di sisa waktu adegan ini
      const z = w.jatuh[w.jatuh.length - 1]; if (z) [0.42, 0.62, 0.82].forEach((d) => { if (z + d < akhir - 0.2) w.jatuh.push(z + d); });
      sfx.push({ t: w.promo, jenis: 'tekan', vol: 0.5 }, { t: w.ambil - 0.05, jenis: 'pop', vol: 0.5 }); w.jatuh.forEach((q, i) => sfx.push({ t: q - 0.02, jenis: 'jatuh_keranjang', vol: i < 3 ? 0.95 : 0.6 }));
    }
    if (t === 'kasir') { w.total = w.total || kal[i0].mulai + 0.8; w.kaget = w.kaget || w.total + 1; w.gengsi = w.gengsi || w.kaget + 1; w.balik = w.balik || w.gengsi + 0.8; for (let q = w.total - 0.45; q < w.kaget - 0.12; q += 0.19) sfx.push({ t: q, jenis: 'bip', vol: 0.35 }); sfx.push({ t: w.kaget, jenis: 'tekan', vol: 0.8 }); }
    if (t === 'mandi') { w.jalan0 = a.mulai - 0.1; w.jalan1 = a.mulai + 0.95; w.raih = w.raih || w.jalan1 + 0.3; w.eh = w.eh || akhir - 1.6; w.belum = w.belum || w.eh + 0.8; }
    if (b) sfx.push({ t: b.mulai - 0.21, jenis: 'whoosh', vol: 0.8 });
    for (const n of Object.keys(w)) w[n] = Array.isArray(w[n]) ? w[n].map(bulat) : bulat(w[n]);
  });
  const diam = []; ks.forEach((k, i) => { if (!k.diam) return; const t0 = kal[i - 1] ? kal[i - 1].selesai + 0.05 : 0, t1 = kal[i + 1] ? kal[i + 1].mulai - 0.12 : durasi; diam.push([bulat(t0), bulat(t1)]); sfx.push({ t: Math.max(t0 + 0.12, kal[i].mulai - 0.42), jenis: 'tetes_satu', vol: 0.9 }); });
  const tekan = ks.map((k) => (k.tekan || []).map(bersih));
  return {
    versi: 8, id: opsi.id || 'video', judul: naskah.judul || '', judulSampul: naskah.judulSampul || '', channel: opsi.channel || 'Setengah Sadar', channelPendek: 'KSS', labelKonten: opsi.label || 'KABAR SATIR', profil: opsi.profil || 'satir_cerita',
    takarirY: 1452, lamaTransisi: 0.36, hook: { teks: (naskah.hook || {}).teks || naskah.judulSampul, sorot: (naskah.hook || {}).sorot || '', label: opsi.label || 'KABAR SATIR', selesai: Math.max(1.8, kal[0].selesai - 0.15), tampil: true, gaya: 'kartu' },
    durasi: naskah.loop ? durasi : bulat(durasi), ...(naskah.loop ? { loop: true } : {}), adegan, kata: waktu.kata.map((w) => ({ ...w, tekan: (tekan[w.kalimat] || []).includes(bersih(w.w)) })),
    kalimat: kal.map((w, i) => ({ teks: ks[i].teks, mulai: w.mulai, selesai: w.selesai })), amplop: waktu.amplop || [], amplopFps: waktu.amplopFps || 30,
    efekSuara: sfx.sort((a, b) => a.t - b.t).map((s) => ({ ...s, t: Math.max(0, bulat(s.t)) })), diam
  };
}
/** musik benar-benar berhenti di rentang diam (bukan cuma mengecil) */
function hentikanMusik(bgm, diam, sr) {
  if (!bgm) return bgm; const turun = 0.05, naik = 0.1; for (const [a, b] of diam || []) for (const k of bgm) for (let i = Math.max(0, Math.floor((a - turun) * sr)); i < Math.min(k.length, Math.ceil((b + naik) * sr)); i++) { const t = i / sr; k[i] *= t < a ? (a - t) / turun : t > b ? (t - b) / naik : 0; }
  return bgm;
}
/**
 * Musik untuk video berulang. Musik memang berhenti di rentang diam terakhir, jadi sesudahnya ia dimulai lagi dari ketukan pertama;
 * awal video memakai lanjutannya. Hasilnya bunyi di akhir video bersambung tepat ke bunyi di awal video. buat(detik) = penghasil musik.
 */
function musikLoop(buat, story, sr) {
  const n = Math.ceil(story.durasi * sr), d = story.diam[story.diam.length - 1], t0 = d ? d[1] + 0.1 : story.durasi - 1.5, g = Math.round(t0 * sr), x = n - g, m = buat(story.durasi + (x / sr) + 2.5);
  return m.map((k) => { const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = i < g ? k[i + x] || 0 : k[i - g] || 0; if (!d) for (let i = 0, f = Math.round(sr * 0.5); i < f; i++) { const w = i / f; o[g - f + i] *= 1 - w; } return o; });
}
const celah = (naskah) => ({ jedaTitik: 0.45, kalimat: naskah.kalimat.map((k) => ({ celah: k.celah || 0.52 })) });
module.exports = { susun, periksa, hentikanMusik, musikLoop, celah, letak };
