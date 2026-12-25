'use strict';
/**
 * Pemeriksa GAMBAR cerita satir dengan kode: film dijalankan cepat di kanvas kecil, lalu kotak kepala, barang, panel, gelembung,
 * dan orang lain dibandingkan sesudah kamera dihitung. Tidak menilai lucu atau bagusnya, hanya yang pasti salah dilihat.
 * periksaGambar(film) -> { wajib: [...], ringan: [...], jejak: [{ t, kal, adegan, x, sikap, s }] } (jejak = letak dan sikap tokoh serta ukuran gambar, dipakai mutu-satir.js), tiap isi: "8,4 dtk (kalimat 3): kepala tertutup panel jam"
 */
const { createCanvas } = require('@napi-rs/canvas'); const render = require('./render');
const M = render.muatMesin(), LANGKAH = 0.2, KECIL = 0.1, BAWAH = [1396, 1512]; // BAWAH = pita tulisan kalimat di layar
const luas = (k) => Math.max(0, k[2] - k[0]) * Math.max(0, k[3] - k[1]), potong = (a, b) => [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])], tutup = (a, b) => (luas(a) ? luas(potong(a, b)) / luas(a) : 0);
const angka = (t) => t.toFixed(1).replace('.', ',');

function periksaGambar(film, { langkah = LANGKAH } = {}) {
  M.siapkan(film); const kanvas = createCanvas(M.W * KECIL, M.H * KECIL), c = kanvas.getContext('2d'), temu = new Map(), jejak = [], T = M.ADEGAN.cerita_umum;
  const pas = M.teks.pas(c, String(film.hook.teks || '').toUpperCase(), 820, 380, 96, 56, 'tebal', 1.12), tj = pas.baris.length * pas.u * 1.12 + 70, judul = [86, 520 - tj / 2, 994, 520 + tj / 2]; // kotak kartu judul (M.gambarHook)
  const catat = (tingkat, isi, t, i) => { const k = tingkat + isi + '|' + i, z = temu.get(k) || { tingkat, isi, t, n: 0, i }; z.n++; temu.set(k, z); };
  for (const [ke, ad] of film.adegan.entries()) {
    const d = ad.data; if (ad.templat !== 'cerita_umum') continue; const keluar = d.ev.filter((e) => e.apa === 'jalan' && e.ke === 'keluar').map((e) => e.t), mulai = ad.mulai + (d.masuk ? 1.1 : 0.2);
    for (let t = mulai; t < ad.selesai - 0.2; t += langkah) {
      const env = { t, ad, story: film, lt: t - ad.mulai, frame: Math.round(t * 30), kalimat: null, amplop: 0, visem: null, acak: M.acak(ad.seed), buatKanvas: render.buatKanvas }; env.fokus = T.fokus(env, d); const f = env.fokus, layar = (k) => [(k[0] - f.x) * f.s + 540, (k[1] - f.y) * f.s + 960, (k[2] - f.x) * f.s + 540, (k[3] - f.y) * f.s + 960];
      M.CATAT_CERITA = []; c.setTransform(KECIL, 0, 0, KECIL, 0, 0); try { T.gambar(c, d, env); } finally { var isi = M.CATAT_CERITA; M.CATAT_CERITA = null; }
      const i = Math.max(0, d.kal.findIndex((k) => t < k[1] + 0.15)), kal = (ad.kalimat || [])[i] ?? ke, ambil = (j) => isi.filter((x) => x.jenis === j), kp = ambil('kepala')[0], bd = ambil('badan')[0], sk = ambil('sikap')[0], w = (s) => catat('wajib', s, t, kal), r = (s) => catat('ringan', s, t, kal), penutup = [...ambil('panel'), ...ambil('gelembung')];
      if (sk) jejak.push({ t, kal, adegan: ke, x: sk.kotak[0], sikap: sk.nama, s: f.s });
      const kartu = t < film.hook.selesai ? judul : null, jalanKeluar = keluar.some((q) => t > q - 0.1);
      if (kp && !jalanKeluar) {
        const lihat = luas(potong(layar(kp.kotak), [0, 0, 1080, 1920])) / luas(layar(kp.kotak)); if (lihat < 0.94 && !(f.s > 1.35 && lihat < 0.24)) w('kepala tokoh terpotong tepi layar'); /* di luar gambar karena kamera ke layar HP atau lawan bicara: boleh */
        if (kartu && tutup(layar(kp.kotak), kartu) > 0.03) w(`kepala tokoh tertutup kartu judul (${pas.baris.length} baris): pakai judul yang lebih pendek`);
        for (const x of penutup) if (tutup(kp.kotak, x.kotak) > 0.05) w(`kepala tokoh tertutup ${x.nama}`);
        for (const x of ambil('barang')) if (x.depan && x.diam && tutup(kp.kotak, x.kotak) > 0.12) w(`kepala tokoh tertutup ${x.nama}`);
        for (const x of ambil('orang')) if (tutup(kp.kotak, x.kotak) > 0.2) w(`kepala tokoh bertumpuk dengan ${x.nama}`);
      }
      for (const x of penutup) { const l = layar(x.kotak); if (luas(potong(l, [0, 0, 1080, 1920])) < 0.93 * luas(l) && x.nama !== 'hp') w(`${x.nama} terpotong tepi layar`); }
      for (const x of ambil('gelembung')) for (const y of ambil('panel')) if (tutup(x.kotak, y.kotak) > 0.05) w(`gelembung tertutup ${y.nama}`);
      for (const x of ambil('orang')) for (const y of penutup) if (y.nama !== 'jam' && tutup(x.kotak, y.kotak) > 0.35) r(`muka ${x.nama} tertutup ${y.nama}`);
      for (const x of ambil('barang')) {
        if (!x.diam) continue; const l = layar(x.kotak); const utuh = luas(potong(l, [0, 0, 1080, 1920])) / luas(l); if (utuh < 0.72 && (f.s < 1.18 || utuh > 0.52)) w(`${x.nama} di ${x.di} terpotong tepi layar`);
        if (l[1] > BAWAH[0] - 20 && l[3] < BAWAH[1] + 20) r(`${x.nama} di ${x.di} tertutup tulisan`);
        if (!x.depan && [kp, bd].some((y) => y && tutup(x.kotak, y.kotak) > 0.6)) r(`${x.nama} di ${x.di} tertutup badan tokoh`); if (kartu && tutup(l, kartu) > 0.6) r(`${x.nama} di ${x.di} tertutup kartu judul`);
      }
    }
  }
  const hasil = { wajib: [], ringan: [], jejak }; for (const z of temu.values()) if (z.n * langkah >= 0.55) hasil[z.tingkat].push(`${angka(z.t)} dtk (kalimat ${z.i + 1}): ${z.isi}`); return hasil;
}
module.exports = { periksaGambar };
