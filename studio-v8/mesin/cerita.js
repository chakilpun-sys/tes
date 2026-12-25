/**
 * Studio v8 — mesin/cerita.js : SATIR CERITA (profil satir_cerita, contoh 24 Des 2026).
 * Satu tokoh, satu kejadian, beberapa tempat yang menyambung. Tiap TEMPAT = satu adegan utuh: selama masih di tempat yang sama
 * gambarnya tidak pernah berganti, hanya kameranya yang mendekat. Satir harian tidak memakai berkas ini.
 * Waktu kejadian (d.w) = detik mutlak dari kata yang diucapkan narator, dihitung pipeline/cerita-satir.js.
 */
(function (root) {
  'use strict';
  const M = root.MESIN, G = M.g, T = M.teks, E = M.ease, W = M.warna; const { clamp, lerp, inv } = M;
  const X0 = -300, X1 = 1380, LANTAI = 1580, SK = 1.1;
  M.POSE.bawa_keranjang = { r: [-22, 84], l: [-22, 84] };
  M.POSE.raih = { r: [205, 6], l: [16, 226] };
  // tokoh yang sama di semua adegan: warna ditetapkan, bukan diacak
  const kamu = () => Object.assign(M.buatTokoh('warga', 3), { wAtas: '#2F6FED', kulit: '#D69A63', rambut: '#2E2321', seed: 4211 });
  const kasir = () => Object.assign(M.buatTokoh('pedagang', 5), { wKepala: '#E63946', kulit: '#C98A55', seed: 977 });
  const R = (c, x, y, w, h, r, f) => G.isiRR(c, x, y, w, h, r, f), O = (c, x, y, a, b, f) => G.elips(c, x, y, a, b, f);
  const poli = (c, p, f) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = f; c.fill(); };
  const di = (c, x, y, s, rot, fn) => { c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(s, s); fn(c); c.restore(); };
  /** nilai berkunci waktu: [[t, nilai], ...] dengan peralihan halus di antara dua kunci */
  const kunci = (t, k) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t < k[i][0]) return lerp(k[i - 1][1], k[i][1], E.inOutS(inv(k[i - 1][0], k[i][0], t))); return k[k.length - 1][1]; };
  const ketuk = (t, k) => { let a = k[0], b = null; for (const x of k) if (t >= x[0]) { b = a === x ? null : a; a = x; } return { pose: a[1], ekspresi: a[2], poseLama: b ? b[1] : a[1], poseSejak: t - a[0] }; };

  // ------------------------------------------------------------ barang (titik asal = tengah bawah)
  const BARANG = {
    sabun: (c) => { R(c, -62, -74, 124, 74, 26, '#FF8FB8'); R(c, -50, -66, 100, 40, 18, '#FFB3D0'); T.tulis(c, 'SABUN', 0, -34, { ukuran: 24, warna: '#B02A62' }); },
    keripik: (c) => { poli(c, [[-52, -150], [52, -150], [60, 0], [-60, 0]], '#F9A620'); R(c, -56, -160, 112, 18, 4, '#D9820F'); R(c, -60, -14, 120, 14, 4, '#D9820F'); O(c, 0, -78, 38, 30, '#FFF3C4'); O(c, -8, -80, 20, 13, '#E9B44C'); O(c, 12, -72, 18, 12, '#D99A2B'); },
    minuman: (c) => { R(c, -30, -140, 60, 140, 18, '#2BB673'); R(c, -14, -172, 28, 40, 6, '#1E8E57'); R(c, -18, -184, 36, 18, 5, '#fff'); R(c, -30, -100, 60, 50, 0, '#fff'); O(c, 0, -75, 15, 15, '#FF8A3D'); },
    sandal: (c) => { for (const s of [-1, 1]) { c.save(); c.translate(s * 30, 0); c.rotate(s * 0.14); R(c, -27, -150, 54, 150, 27, '#fff'); R(c, -22, -145, 44, 140, 22, '#7FB8FF'); G.garis(c, [-20, -70, 0, -112, 20, -70], 10, '#1D4FB8'); c.restore(); } },
    mi: (c) => { R(c, -50, -84, 100, 84, 8, '#E63946'); R(c, -50, -56, 100, 30, 0, '#FFC93C'); T.tulis(c, 'MI', 0, -41, { ukuran: 24, warna: '#7A1420' }); },
    tisu: (c) => { R(c, -44, -112, 88, 112, 14, '#EAF2FF'); R(c, -44, -78, 88, 40, 0, '#7B5CFF'); },
    biskuit: (c) => { R(c, -34, -130, 68, 130, 8, '#7D4E2D'); O(c, 0, -66, 24, 24, '#E8B26A'); for (const [x, y] of [[-8, -74], [8, -68], [-2, -56]]) O(c, x, y, 3.5, 3.5, '#5A3318'); }
  };
  /** isi: [{b, x, y, r, s}] letak barang di dalam keranjang (relatif bibir keranjang) */
  const ISI = [{ b: 'keripik', x: -78, y: 40, r: -0.16 }, { b: 'minuman', x: -4, y: 44, r: 0.05 }, { b: 'sandal', x: 82, y: 40, r: 0.2 }, { b: 'mi', x: -36, y: -28, r: 0.12 }, { b: 'tisu', x: 44, y: -34, r: -0.1 }, { b: 'biskuit', x: -100, y: -26, r: -0.34 }];
  /** keranjang belanja, asal = tengah bibir atas. n(i) = 0..1 kemajuan barang i jatuh; asal barang di (ax, ay) */
  function keranjang(c, x, y, s, n, ax = 360, ay = -420, goyang = 0, isi = ISI) {
    di(c, x, y, s, goyang, () => {
      R(c, -166, -12, 332, 40, 14, '#8E1F2B'); // sisi belakang
      const urut = [3, 4, 5, 0, 1, 2];
      urut.forEach((i) => { const p = n(i); if (p < 1 || !isi[i]) return; const b = isi[i]; di(c, b.x, b.y, 1, b.r, BARANG[b.b]); });
      poli(c, [[-172, 0], [172, 0], [142, 142], [-142, 142]], '#E63946'); R(c, -180, -10, 360, 26, 12, '#C62E3A');
      for (let k = 0; k < 6; k++) R(c, -128 + k * 45, 34, 26, 84, 8, '#B8293A');
      isi.forEach((b, i) => { const p = n(i); if (p <= 0 || p >= 1) return; const e = p, qx = lerp(ax, b.x, E.inQ(e)), qy = lerp(ay, b.y - 60, e) - Math.sin(Math.PI * e) * 190; di(c, qx, qy, 1.05, b.r + (1 - e) * 5, (k) => { k.translate(0, 60); BARANG[b.b](k); }); });
    });
  }
  const kresek = (c, x, y, s, t = 0) => di(c, x, y, s, 0, () => { di(c, -34, -150, 0.8, -0.2, BARANG.keripik); di(c, 46, -140, 0.8, 0.24, BARANG.sandal); for (const k of [-56, 56]) { c.beginPath(); c.ellipse(k, -176, 26, 54, 0, 0, 7); c.lineWidth = 12; c.strokeStyle = '#E8ECF1'; c.stroke(); } poli(c, [[-104, -176], [104, -176], [128, -20], [96, 0], [-96, 0], [-128, -20]], '#F7F9FB'); G.garis(c, [-60, -140, -72, -30], 5, '#D5DCE4'); G.garis(c, [50, -150, 66, -40], 5, '#D5DCE4'); T.tulis(c, 'MAKASIH', 0, -78, { ukuran: 36, warna: '#E63946' }); });
  /** gelembung pikiran berisi satu sabun: niat awalnya */
  function pikiran(c, x, y, s, t) {
    if (s <= 0.01) return; di(c, x, y + Math.sin(t * 2.2) * 6, s, 0, () => { O(c, -150, 172, 13, 13, '#fff'); O(c, -118, 132, 22, 22, '#fff'); for (const [a, b, r] of [[-80, 20, 78], [0, -28, 98], [84, 16, 80], [0, 48, 92]]) O(c, a, b, r, r * 0.88, '#fff'); di(c, 0, 58, 1.35, -0.08, BARANG.sabun); for (const [a, b, r] of [[-84, -26, 13], [88, -30, 17], [66, 62, 10]]) { c.beginPath(); c.arc(a, b + Math.sin(t * 3 + a) * 5, r, 0, 7); c.lineWidth = 5; c.strokeStyle = '#7FC4FF'; c.stroke(); } });
  }
  const orang = (c, tk, x, st, env, s = SK, y = LANTAI) => { c.save(); c.translate(x, y); c.scale(s, s); M.gambarTokoh(c, tk, { t: env.t, mulut: 0, bicaraAktif: false, ...st }); c.restore(); };
  const lantai = (c, a, b, y = 1490) => { c.fillStyle = a; c.fillRect(X0, y, X1 - X0, 700); c.save(); c.globalAlpha = 0.5; for (let i = -9; i < 16; i++) G.garis(c, [540 + (i - 3) * 150, y, 540 + (i - 3) * 330, 2200], 4, b); for (const q of [1580, 1710, 1880]) G.garis(c, [X0, q, X1, q], 4, b); c.restore(); };
  const RAK = ['#E63946', '#F4A261', '#2A9D8F', '#457B9D', '#8AB17D', '#B56576', '#FFC93C'];
  function rak(c, ys, x0 = X0, x1 = X1, bolong = []) { // rak penuh barang; bolong: [papan, xa, xb] tempat kosong
    const r = M.acak(31); ys.forEach((y, k) => { for (let x = x0 + 14; x < x1 - 70;) { const lb = 46 + r() * 46, tt = 86 + r() * 74, w = RAK[Math.floor(r() * 7)], kosong = bolong.some(([p, a, b]) => p === k && x + lb > a && x < b); if (!kosong) { R(c, x, y - tt, lb, tt, 9, w); R(c, x + 7, y - tt * 0.64, lb - 14, tt * 0.28, 4, 'rgba(255,255,255,.72)'); } x += lb + 9; } R(c, x0, y, x1 - x0, 24, 4, '#93A1AD'); R(c, x0, y + 24, x1 - x0, 12, 0, 'rgba(0,0,0,.12)'); for (let x = x0 + 70; x < x1; x += 220) R(c, x, y + 1, 76, 30, 4, '#FFF4E0'); });
  }

  // ------------------------------------------------------------ latar (dipakai juga oleh kisah yang disusun dari potongan umum, mesin/cerita-umum.js)
  const LATAR = {
    /** b = lebar pintu geser yang terbuka */
    pintu(c, u, b) {
      c.fillStyle = G.gradLinear(c, 0, 0, 0, 900, [[0, '#8FD0F5'], [1, '#D8F0FB']]); c.fillRect(X0, -300, X1 - X0, 1300);
      for (const [x, y, s] of [[180, 330, 1], [860, 250, 0.8]]) { const q = x + Math.sin(u * 0.25 + x) * 14; O(c, q, y, 90 * s, 34 * s, '#fff'); O(c, q + 50 * s, y - 24 * s, 56 * s, 34 * s, '#fff'); }
      R(c, X0, 716, X1 - X0, 804, 0, '#F2F5F7'); R(c, X0, 716, X1 - X0, 116, 0, '#E63946'); R(c, X0, 832, X1 - X0, 20, 0, '#FFC93C'); T.tulis(c, 'MINIMARKET SEBELAH', 540, 780, { ukuran: 60 });
      c.save(); c.beginPath(); c.rect(X0, 860, X1 - X0, 640); c.clip(); c.fillStyle = '#CFE6EF'; c.fillRect(X0, 860, X1 - X0, 640); rak(c, [1050, 1230, 1410]); c.fillStyle = 'rgba(214,236,245,.55)'; c.fillRect(X0, 860, X1 - X0, 640); c.restore();
      for (const x of [-60, 300]) R(c, x - 8, 850, 16, 650, 0, '#7D8B98');
      c.save(); c.beginPath(); c.rect(520, 860, 520, 640); c.clip(); R(c, 520, 860, 520, 640, 0, '#E7EEF2'); rak(c, [1050, 1230, 1410], 520, 1040); for (const s of [-1, 1]) { const x = s < 0 ? 520 - b : 780 + b; R(c, x, 860, 260, 640, 0, 'rgba(178,220,238,.82)'); G.garis(c, [x + 60, 930, x + 150, 900], 10, 'rgba(255,255,255,.7)'); c.lineWidth = 14; c.strokeStyle = '#5E6C79'; c.strokeRect(x + 7, 867, 246, 640); R(c, s < 0 ? x + 218 : x + 24, 1150, 16, 120, 8, '#3B4652'); } c.restore();
      c.lineWidth = 16; c.strokeStyle = '#4A5763'; c.strokeRect(520, 856, 520, 650); lantai(c, '#C9CED4', '#AEB5BD', 1500);
      R(c, 545, 1508, 470, 46, 10, '#3F7D58'); T.tulis(c, 'SELAMAT DATANG', 780, 1532, { ukuran: 32, warna: '#DDF3E4' });
    },
    lorong(c, bolong) {
      c.fillStyle = '#EDF3F6'; c.fillRect(X0, -300, X1 - X0, 1850); for (const x of [60, 640]) { R(c, x, 60, 380, 26, 10, '#fff'); R(c, x + 10, 84, 360, 8, 4, '#FFF3C4'); }
      rak(c, [700, 890, 1080, 1270, 1460], X0, X1, bolong); lantai(c, '#DDE4E9', '#C2CCD4', 1490);
    },
    kasir(c) { c.fillStyle = '#F4EFE6'; c.fillRect(X0, -300, X1 - X0, 1850); R(c, X0, 300, X1 - X0, 70, 0, '#E63946'); R(c, X0, 370, X1 - X0, 16, 0, '#FFC93C'); rak(c, [880, 1060], 640, X1); lantai(c, '#DDE4E9', '#C2CCD4', 1490); },
    mejaKasir(c) { R(c, 440, 1180, 1000, 46, 10, '#B98B5E'); R(c, 460, 1226, 960, 420, 0, '#D9B384'); R(c, 460, 1226, 960, 20, 0, 'rgba(0,0,0,.14)'); for (let x = 500; x < 1380; x += 190) R(c, x, 1286, 150, 300, 10, '#CBA06E'); },
    mandi(c) {
      c.fillStyle = '#BFE4EA'; c.fillRect(X0, -300, X1 - X0, 1800); c.save(); c.globalAlpha = 0.75; for (let x = X0; x < X1; x += 120) G.garis(c, [x, -300, x, 1490], 5, '#E3F5F8'); for (let y = -300; y < 1490; y += 120) G.garis(c, [X0, y, X1, y], 5, '#E3F5F8'); c.restore(); R(c, X0, 1130, X1 - X0, 20, 0, '#6FB7C4'); lantai(c, '#9CC7D1', '#7FB0BC', 1490);
      R(c, 60, 400, 300, 260, 14, '#fff'); R(c, 78, 418, 264, 224, 8, '#CDEBFF'); G.garis(c, [210, 418, 210, 642], 10, '#fff'); // jendela
      // pancuran
      G.garis(c, [1010, 1130, 1010, 470, 900, 470], 20, '#9AA7B2'); poli(c, [[850, 482], [950, 482], [976, 530], [824, 530]], '#7D8B98');
    }
  };

  // ------------------------------------------------------------ tempat
  const TEMPAT = {
    /** depan minimarket; dipakai untuk pembuka dan penutup dengan susunan sama supaya video berulang mulus */
    pintu: {
      fokus: (t, d) => ({ x: 540, y: 960, s: d.tutup ? 1 : kunci(t, [[d.w.jalan1 - 0.5, 1], [d.w.akhir, 1.06]]) }),
      gambar(c, d, env) {
        const t = env.t, w = d.w, u = d.ulang ? t - d.ulang : t /* video berulang: semua ayunan di adegan penutup bersambung ke detik 0 */; LATAR.pintu(c, u, d.tutup ? 0 : E.inOutC(inv(w.buka, w.buka + 0.55, t)) * 190);
        const x = d.tutup ? lerp(-190, 300, E.outQ(inv(w.jalan0, w.jalan1, t))) : lerp(300, 372, inv(w.jalan0, w.jalan1, t)), jln = d.ulang || t < w.jalan1;
        orang(c, kamu(), x, { pose: 'diam', ekspresi: 'senang', hadap: 0.55, lihatX: 0.6, jalan: jln, faseJalan: u * 8.4 }, { ...env, t: u }, 0.95);
        pikiran(c, x + 420, 1010, 0.9 * (d.tutup ? E.outBack(inv(w.niat, w.niat + 0.35, t)) : 1), u);
      }
    },
    /** lorong rak: sabunnya ADA di rak sejak awal, tidak pernah dilihat */
    lorong: {
      fokus: (t, d) => { const w = d.w; return { x: kunci(t, [[w.dekat, 540], [w.dekat + 0.9, 560]]), y: kunci(t, [[w.dekat, 960], [w.dekat + 0.9, 1080]]), s: kunci(t, [[w.dekat, 1], [w.dekat + 0.9, 1.2], [w.jatuh[2] || w.dekat + 5, 1.28]]) }; },
      gambar(c, d, env) {
        const t = env.t, w = d.w; LATAR.lorong(c, [[2, 752, 950]]);
        di(c, 800, 1080, 0.8, 0, BARANG.sabun); di(c, 902, 1080, 0.8, 0, BARANG.sabun); // si sabun, menunggu diambil
        // papan promo turun saat disebut, berayun lalu diam
        const p = E.outBack(inv(w.promo - 0.12, w.promo + 0.4, t)), ay = Math.exp(-1.6 * Math.max(0, t - w.promo)) * Math.sin((t - w.promo) * 7) * 0.07;
        c.save(); c.translate(786, lerp(-900, 40, p)); c.rotate(p > 0 ? ay : 0); G.garis(c, [-150, -400, -150, 400], 6, '#6B7688'); G.garis(c, [150, -400, 150, 400], 6, '#6B7688'); R(c, -204, 402, 420, 240, 24, 'rgba(0,0,0,.22)'); R(c, -210, 392, 420, 240, 24, '#FFC93C'); R(c, -196, 406, 392, 212, 16, '#E63946'); T.tulis(c, 'BELI 2', 0, 468, { ukuran: 78 }); T.tulis(c, 'GRATIS 1', 0, 560, { ukuran: 66, warna: '#FFE27A' }); c.restore();
        const x = lerp(-170, 400, E.outQ(inv(w.jalan0, w.jalan1, t))), jln = t < w.jalan1, ada = t >= w.ambil;
        const st = ketuk(t, [[0, 'diam', 'netral'], [w.promo + 0.15, 'dada', 'kaget'], [w.promo + 1.1, 'mikir', 'licik'], [w.dekat, 'mikir', 'licik'], [w.ambil - 0.25, 'bawa_keranjang', 'senang'], [w.jatuh[3] || 1e9, 'bawa_keranjang', 'lelah']]);
        const berat = w.jatuh.reduce((a, q) => a + (t >= q ? 7 : 0), 0), kena = w.jatuh.reduce((a, q) => a + M.denyut(t - q, 0.22) * 16, 0);
        orang(c, kamu(), x, { ...st, hadap: t < w.promo ? 0.35 : t < w.ambil ? 0.5 : 0.15, lihatX: t < w.ambil ? 0.7 : 0.1, lihatY: t < w.ambil ? -0.8 : 0.9, jalan: jln, faseJalan: t * 8.4, miring: kena * 0.0012 }, env, SK, LANTAI + kena * 0.3);
        if (ada || t > w.ambil - 0.3) { const q = E.outBack(inv(w.ambil - 0.3, w.ambil + 0.1, t)); keranjang(c, x, lerp(1860, 1172, q) + berat + kena, 1, (i) => inv((w.jatuh[i] ?? 1e9) - 0.42, w.jatuh[i] ?? 1e9, t)); }
      }
    },
    kasir: {
      fokus: (t, d) => { const w = d.w; return { x: kunci(t, [[w.kaget - 0.1, 540], [w.kaget + 0.45, 500]]), y: kunci(t, [[w.kaget - 0.1, 960], [w.kaget + 0.45, 980]]), s: kunci(t, [[w.kaget - 0.1, 1], [w.kaget + 0.45, 1.09], [w.gengsi + 2.5, 1.12]]) }; },
      gambar(c, d, env) {
        const t = env.t, w = d.w; LATAR.kasir(c);
        orang(c, kasir(), 905, { pose: 'tangan_terbuka', ekspresi: 'senang', hadap: -0.55, lihatX: -0.8 }, env, 0.98, 1560);
        // layar total di tiang
        R(c, 566, 760, 20, 420, 6, '#4A5763'); const gt = t >= w.kaget ? Math.exp(-6 * (t - w.kaget)) * Math.sin((t - w.kaget) * 60) * 10 : 0; R(c, 318 + gt, 458, 528, 318, 26, '#2B3340'); R(c, 340 + gt, 480, 484, 274, 16, '#0E1A14');
        const nilai = Math.round(lerp(4500, d.total, E.outQ(inv(w.total - 0.5, w.kaget, t))) / 500) * 500; T.tulis(c, 'TOTAL', 582 + gt, 540, { ukuran: 50, warna: '#8FF0B0' }); T.tulis(c, 'Rp ' + String(nilai).replace(/\B(?=(\d{3})+$)/g, '.'), 582 + gt, 652, { ukuran: 70, warna: t >= w.kaget ? (Math.floor((t - w.kaget) * 5) % 2 && t < w.kaget + 1 ? '#fff' : '#FF6B6B') : '#5CF08D' });
        const st = ketuk(t, [[0, 'diam', 'netral'], [w.total, 'diam', 'netral'], [w.kaget, 'panik', 'kaget'], [w.gengsi, 'pinggang', 'sombong'], [w.balik, 'hitung_uang', 'sombong']]);
        orang(c, kamu(), 236, { ...st, hadap: 0.6, lihatX: 0.9, lihatY: t < w.gengsi ? -0.7 : 0, kejut: t >= w.kaget && t < w.gengsi ? t - w.kaget : 0 }, env);
        if (t >= w.gengsi) { const p = ((t - w.gengsi) * 0.8) % 1; c.save(); c.globalAlpha = 1 - p; O(c, 372, 860 + p * 90, 11, 17, '#7EC8FF'); c.restore(); } // keringat, mukanya tetap gaya
        // meja kasir
        LATAR.mejaKasir(c);
        keranjang(c, 625, 1046, 0.9, () => 1); R(c, 850, 1090, 150, 94, 12, '#3B4652'); R(c, 868, 1082, 114, 14, 5, '#1D2433');
        // struk keluar terus sampai menjuntai ke lantai
        const pj = lerp(0, 440, inv(w.total - 0.3, w.kaget + 0.5, t)); if (pj > 4) { c.save(); c.beginPath(); c.rect(860, 1084, 130, 700); c.clip(); const y1 = 1092 + pj; R(c, 876, 1092, 98, pj, 2, '#fff'); for (let y = y1 - 26; y > 1100; y -= 24) { R(c, 888, y, 44, 7, 2, '#B4BDC7'); R(c, 944, y, 20, 7, 2, '#8A94A6'); } c.restore(); }
      }
    },
    /** kamar mandi: belanjaan ada, sabun tidak. Saat "eh", semua diam dan kamera mendekat ke wadah kosong */
    mandi: {
      fokus: (t, d) => { const w = d.w; return { x: kunci(t, [[w.eh - 0.35, 540], [w.eh + 0.2, 640]]), y: kunci(t, [[w.eh - 0.35, 960], [w.eh + 0.2, 1000]]), s: kunci(t, [[w.eh - 0.35, 1], [w.eh + 0.2, 1.3], [w.akhir, 1.36]]) }; },
      gambar(c, d, env) {
        const t = env.t, w = d.w; LATAR.mandi(c);
        // wadah sabun kosong
        R(c, 762, 1066, 236, 24, 10, '#8CA0AE'); poli(c, [[784, 1022], [976, 1022], [950, 1068], [810, 1068]], '#fff'); O(c, 880, 1022, 96, 17, '#D4DEE6'); T.tulis(c, 'SABUN', 880, 1118, { ukuran: 32, warna: '#fff', tepi: '#3D7C8A', tepiLebar: 8 });
        if (t >= w.eh) { const a = E.outBack(inv(w.eh, w.eh + 0.25, t)); di(c, 880, 1012, 1.15 * a, -0.05, () => { c.setLineDash([16, 12]); c.lineWidth = 7; c.strokeStyle = '#E63946'; G.rr(c, -66, -78, 132, 78, 26); c.stroke(); c.setLineDash([]); }); }
        R(c, -20, 1372, 270, 24, 10, '#A87344'); R(c, 0, 1396, 22, 150, 4, '#8A5A33'); R(c, 206, 1396, 22, 150, 4, '#8A5A33'); kresek(c, 112, 1374, 0.95); // di bangku kecil, tidak tertutup subtitle
        const x = lerp(-170, 430, E.outQ(inv(w.jalan0, w.jalan1, t))), jln = t < w.jalan1;
        const st = ketuk(t, [[0, 'diam', 'senang'], [w.raih, 'raih', 'senang'], [w.eh, 'raih', 'kaget'], [w.belum, 'tepuk_jidat', 'sedih']]);
        orang(c, kamu(), x, { ...st, hadap: 0.6, lihatX: 0.9, lihatY: 0.5, jalan: jln, faseJalan: t * 8.4 }, env);
        // handuk di bahu kiri tokoh, ikut berjalan
        const yh = LANTAI - (jln ? Math.abs(Math.sin(t * 8.4)) * 11 : 0); R(c, x - 124, yh - 520, 72, 232, 14, '#FFC93C'); R(c, x - 124, yh - 334, 72, 14, 0, '#fff'); R(c, x - 124, yh - 368, 72, 14, 0, '#fff');
        if (t >= w.eh - 0.1) { const a = 0.34 * inv(w.eh - 0.1, w.eh + 0.2, t); c.fillStyle = G.gradRadial(c, 660, 940, 330, 900, [[0, 'rgba(8,20,34,0)'], [1, `rgba(8,20,34,${a})`]]); c.fillRect(X0, -300, X1 - X0, 2600); }
      }
    }
  };
  M.ADEGAN.cerita = { fokus: (env, d) => TEMPAT[d.tempat].fokus(env.t, d), gambar: (ctx, d, env) => TEMPAT[d.tempat].gambar(ctx, d, env) };
  /** pindah tempat: gambar bergeser searah jalan tokoh, tanpa pita warna */
  M.TRANSISI.pindah = (ctx, a, b, p) => { const dx = M.W * E.inOutC(p); ctx.drawImage(a, -dx, 0); ctx.drawImage(b, M.W - dx, 0); const k = Math.sin(Math.PI * p); ctx.save(); ctx.globalAlpha = 0.3 * k; const r = M.acak(7); for (let i = 0; i < 18; i++) { ctx.fillStyle = '#fff'; ctx.fillRect(0, r() * M.H, M.W, (3 + r() * 12) * k); } ctx.restore(); };
  M.TEMPAT_CERITA = Object.keys(TEMPAT);
  M.ALAT_CERITA = { X0, X1, LANTAI, SK, kamu, kasir, R, O, poli, di, kunci, BARANG, ISI, keranjang, kresek, orang, lantai, RAK, rak, LATAR };
  if (typeof module === 'object' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
