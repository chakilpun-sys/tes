'use strict';
const { foto } = require('./foto'), { momen } = require('./momen'), PN = require('./penutur');
/**
 * Studio v8 — mesin3d/film/susun.js: naskah film + waktu suara -> story untuk panggung.js.
 * naskah.kalimat[i] = { teks, siapa?, syuting:[{ pada, tempat, malam, kam, lakon, kulkas, jam, tepung, sapu, debu, gelap, bunyi, keadaan }] }
 *   pada  : 0 (awal kalimat), pecahan 0..1, atau kata ("arisan") = potongan dimulai saat kata itu diucapkan. Kalimat tanpa syuting meneruskan gambar sebelumnya.
 *   "@kata" di mana pun dalam arahan = detik (dihitung dari awal potongan) saat kata itu diucapkan; "@kata+0.3" boleh.
 *   bunyi : [{ jenis, pada, vol }] ; pada = detik dari awal potongan atau "@kata"
 *   khusus: true di naskah = episode khusus: banyak tokoh dan benda boleh berucap (kalimat.siapa). `bicara` tidak perlu ditulis, mulut mengikuti siapa yang sedang berucap; bicara: false = mulutnya tetap diam.
 */
const bersih = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
/** episode khusus: tandai yang berucap di tiap potongan (dipakai panggung.js dan pemeriksa gambar), kembalikan { nama: chip labelnya } */
function tandaiBicara(n, waktu, syuting) {
  const siapa = n.kalimat.map((k) => PN.penuturKalimat(n, k) || PN.bendaUtama(n));
  for (const s of syuting) {
    const U = new Set(siapa.filter((_, i) => Math.min(s.selesai, waktu.kalimat[i].selesai) - Math.max(s.mulai, waktu.kalimat[i].mulai) > 0.1));
    for (const L of s.lakon || []) if (L.bicara !== false && !L.kembar) { if (U.has(L.siapa)) L.bicara = true; else delete L.bicara; }
    if ((s.tempat || 'dapur') === 'dapur' && (U.has('kulkas') || s.kulkas)) s.kulkas = { ...s.kulkas, bicara: U.has('kulkas') && (s.kulkas || {}).bicara !== false };
  }
  return Object.fromEntries(PN.berucap(n).map((s) => [s, (PN.BENDA[s] || {}).chip || null]));
}
function susun(n, waktu, opsi = {}) {
  const ekor = n.ekor ?? 1.1, durasi = Math.round((waktu.durasi + ekor) * 30) / 30, kal = n.kalimat, syuting = [], sfx = [], masalah = [], malam = [];
  const kataDi = (i) => waktu.kata.filter((w) => w.kalimat === i), cari = (i, k) => { const [nama, tb] = String(k).split('+'), w = kataDi(i).find((x) => bersih(x.w) === bersih(nama)) || kataDi(i).find((x) => bersih(x.w).startsWith(bersih(nama))); if (!w) { masalah.push(`kalimat ${i + 1}: kata "${nama}" tidak ada`); return waktu.kalimat[i].mulai; } return w.mulai + (Number(tb) || 0); };
  kal.forEach((k, i) => (k.syuting || []).forEach((s, j) => { const a = waktu.kalimat[i].mulai, b = waktu.kalimat[i].selesai; let m = typeof s.pada === 'string' ? cari(i, s.pada) - 0.06 : a + (b - a) * (s.pada || 0) - (j ? 0 : 0.14); if (typeof s.geser === 'number') m += s.geser; if (j && syuting.length) m = Math.max(m, Math.min(syuting[syuting.length - 1].mulai + 0.85, b - 0.3)); /* potongan di dalam kalimat jangan lebih singkat dari yang bisa ditangkap mata */ syuting.push({ ...(s.dandan ? (q) => momen(q, n.tetapan) : (q) => q)((s.foto ? foto : (q) => q)(JSON.parse(JSON.stringify(s)))), mulai: syuting.length ? Math.max(0, m) : 0, _k: i }); }));
  if (!syuting.length) throw new Error('Naskah film tanpa syuting'); syuting.sort((x, y) => x.mulai - y.mulai);
  syuting.forEach((s, i) => { s.selesai = i + 1 < syuting.length ? syuting[i + 1].mulai : durasi; /* jalan/gerak 'penuh' = sepanjang potongan */ for (const L of [...(s.lakon || []), ...(s.letak || [])]) for (const q of ['jalan', 'gerak']) if (L[q] === 'penuh') L[q] = [0, s.selesai - s.mulai]; if (s.selesai - s.mulai < 0.45) masalah.push(`potongan ${i + 1} (kalimat ${s._k + 1}) hanya ${(s.selesai - s.mulai).toFixed(2)} dtk`); });
  const isi = (v, s) => { if (typeof v === 'string' && v[0] === '@') { const p = v.slice(1).split('~'); return Math.max(0, cari(p[1] ? Number(p[1]) - 1 : s._k, p[0]) - s.mulai); } if (Array.isArray(v)) return v.map((x) => isi(x, s)); if (v && typeof v === 'object') { for (const k of Object.keys(v)) v[k] = isi(v[k], s); return v; } return v; };
  syuting.forEach((s, i) => { const k = s._k; ['kam', 'lakon', 'kulkas', 'tepung', 'sapu', 'debu', 'gelap', 'bunyi', 'hening', 'letak', 'keadaan', 'rekaman'].forEach((q) => { if (s[q] !== undefined) s[q] = isi(s[q], s); }); (s.bunyi || []).forEach((b) => sfx.push({ t: s.mulai + (b.pada || 0), jenis: b.jenis, vol: b.vol ?? 0.5, pan: b.pan ?? 0, ...(b.duck ? { duck: b.duck } : {}) })); if (s.malam && (s.tempat || 'dapur') === 'dapur') malam.push([s.mulai, s.selesai]); if (i && s.potong !== 0) sfx.push({ t: Math.max(0, s.mulai - 0.05), jenis: 'whoosh', vol: s.whoosh ?? 0.06, pan: i % 2 ? 0.3 : -0.3 }); delete s.bunyi; delete s.pada; delete s.geser; void k; });
  // dengung kulkas pelan sepanjang adegan malam
  malam.reduce((a, b) => { const z = a[a.length - 1]; if (z && b[0] - z[1] < 0.05) z[1] = b[1]; else a.push(b.slice()); return a; }, []).forEach(([a, b]) => { if (b - a > 1) sfx.push({ t: a, jenis: 'dengung', dur: b - a, bed: true, vol: 0.13, pan: 0.2 }); });
  // suara hujan mengikuti potongan yang hujan; di teras lebih pelan daripada di jalan
  const bocor = (s) => (s.keadaan || []).some((k) => (k.nama || k) === 'bocor' || (k.nama === 'cuaca' && (k.jenis || 'hujan') === 'hujan')); /* atap bocor = di luar sedang hujan; cuaca hujan dari dalam rumah juga terdengar */
  syuting.filter((s) => s.hujan || bocor(s)).reduce((a, s) => { const z = a[a.length - 1], v = s.tempat === 'jalan' ? 0.3 : s.hujan ? 0.22 : 0.15; if (z && s.mulai - z[1] < 0.05 && z[2] === v) z[1] = s.selesai; else a.push([s.mulai, s.selesai, v]); return a; }, []).forEach(([a, b, v]) => sfx.push({ t: a, jenis: 'hujan', dur: b - a, bed: true, vol: v, pan: 0 }));
  const berucap = n.khusus ? tandaiBicara(n, waktu, syuting) : null;
  if (masalah.length && !opsi.diam) console.warn('[film] ' + masalah.join(' | '));
  return { versi: 'film-1', mesin: 'film', ...(n.pencerita ? { pencerita: n.pencerita } : {}), ...(n.tetapan ? { tetapan: n.tetapan } : {}), ...(berucap ? { khusus: true, berucap } : {}), profil: opsi.profil || '3d', id: opsi.id, durasi, sampulT: n.sampulT ?? Math.min(durasi, waktu.kalimat[0].selesai - 0.15), syuting, adegan: syuting.map((s) => ({ mulai: s.mulai, selesai: s.selesai, jenis: s.tempat || 'dapur', templat: 'film', data: { latar: s.tempat || 'dapur' } })), kalimat: kal.map((k, i) => ({ teks: k.teks, siapa: berucap ? PN.penuturKalimat(n, k) : k.siapa || '', mulai: waktu.kalimat[i].mulai, selesai: waktu.kalimat[i].selesai, kata: kataDi(i).map((w) => ({ w: w.w, mulai: w.mulai, selesai: w.selesai })) })), hook: { teks: (n.hook && n.hook.teks) || n.judulSampul, sampai: Math.min(3.0, Math.max(2.0, waktu.kalimat[0].selesai)) }, amplop: waktu.amplop, amplopFps: waktu.amplopFps || 30, efekSuara: sfx.filter((x) => x.t < durasi).sort((x, y) => x.t - y.t), masalah };
}
/** waktu perkiraan untuk uji tanpa suara */
function waktuKira(kalimat, laju = 0.36, celah = 0.42) { let t = 0.25; const kata = [], kal = []; kalimat.forEach((k, i) => { if (i) t += Math.max(0, (k.celah || celah) - celah); const m = t; k.teks.split(/\s+/).forEach((w) => { const d = laju * (0.55 + Math.min(10, w.length) * 0.085); kata.push({ w, kalimat: i, mulai: t, selesai: t + d }); t += d; if (/[.,?!]$/.test(w)) t += 0.18; }); kal.push({ mulai: m, selesai: t }); t += celah; }); const durasi = t - celah, amplop = Array.from({ length: Math.ceil((durasi + 2) * 30) }, (_, f) => { const s = f / 30, w = kata.find((x) => s >= x.mulai && s < x.selesai); return w ? 0.25 + 0.6 * Math.abs(Math.sin((s - w.mulai) * 15)) : 0; }); return { durasi, kata, kalimat: kal, amplop, amplopFps: 30 }; }
module.exports = { susun, waktuKira };
