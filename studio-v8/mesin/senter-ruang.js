/**
 * Studio v8 — mesin/senter-ruang.js
 * Gaya Senter versi "ruangan utuh": satu tempat nyata memenuhi layar, gelap, dan tersingkap cahaya senter yang bergerak.
 * Orang bertubuh sendi (bukan ikon), bayangannya jatuh di dinding, kamera bergerak pelan. Semua digambar kode, asli.
 * Data adegan: { gambar: nama di GAMBAR, cahaya: hangat|dingin|merah, o: {opsi gambar}, sorot: [[x,y,r],[x,y,r]], kam: [[x,y,zoom],[x,y,zoom]], kedip }
 */
(function (root) {
  'use strict';
  const M = root.MESIN, G = M.g, E = M.ease, { clamp, lerp } = M, A = M.ADEGAN, TAU = Math.PI * 2;
  const OX = 210, OY = 240, LW = 1500, LH = 2400;
  const SINAR = { hangat: [255, 222, 168], dingin: [206, 222, 255], merah: [255, 128, 104] }, SEKITAR = { hangat: [50, 40, 34], dingin: [30, 37, 56], merah: [40, 15, 17] };
  const rgb = (a, k = 1) => `rgb(${a.map((v) => Math.round(clamp(v * k, 0, 255))).join(',')})`, rgba = (a, k) => `rgba(${a[0]},${a[1]},${a[2]},${k})`;
  const gelap = (h, k) => { const n = parseInt(h.slice(1), 16); return rgb([n >> 16, (n >> 8) & 255, n & 255], k); };

  // ---------------------------------------------------------------- alat gambar
  function mulus(c, p, warna) { const n = p.length; c.beginPath(); for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; if (!i) { const z = p[n - 1]; c.moveTo((z[0] + a[0]) / 2, (z[1] + a[1]) / 2); } c.quadraticCurveTo(a[0], a[1], mx, my); } c.closePath(); if (warna) { c.fillStyle = warna; c.fill(); } }
  function poli(c, p, warna) { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); c.fillStyle = warna; c.fill(); }
  const kt = (c, x, y, w, h, warna) => { c.fillStyle = warna; c.fillRect(x, y, w, h); };
  const bl = (c, x, y, rx, ry, warna, r = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, TAU); c.fillStyle = warna; c.fill(); };
  const grs = (c, p, w, warna) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = warna; c.stroke(); };
  function ruas(c, x1, y1, x2, y2, w1, w2, warna) { const a = Math.atan2(y2 - y1, x2 - x1), s = Math.sin(a), k = Math.cos(a); c.beginPath(); c.moveTo(x1 - s * w1, y1 + k * w1); c.arc(x1, y1, w1, a + Math.PI / 2, a - Math.PI / 2); c.lineTo(x2 + s * w2, y2 - k * w2); c.arc(x2, y2, w2, a - Math.PI / 2, a + Math.PI / 2); c.closePath(); c.fillStyle = warna; c.fill(); }
  /** Sapuan kuas dan serat halus supaya bidang tidak polos seperti plastik. */
  function tekstur(c, x, y, w, h, benih, kuat = 1) { const r = M.acak(benih); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); for (let i = 0; i < 260; i++) { const a = r() * w + x, b = r() * h + y, p = 60 + r() * 260; c.strokeStyle = r() < 0.5 ? `rgba(0,0,0,${0.035 * kuat * r()})` : `rgba(255,255,255,${0.035 * kuat * r()})`; c.lineWidth = 8 + r() * 34; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a + p / 2, b + (r() - 0.5) * 30, a + p, b + (r() - 0.5) * 24); c.stroke(); } for (let i = 0; i < 2600; i++) { c.fillStyle = r() < 0.6 ? `rgba(0,0,0,${0.1 * kuat * r()})` : `rgba(255,255,255,${0.08 * kuat * r()})`; c.fillRect(x + r() * w, y + r() * h, 1 + r() * 2.5, 1 + r() * 2.5); } c.restore(); }

  const kelas = (o, d) => (o === undefined ? d : o);
  // ---------------------------------------------------------------- orang bersendi (menghadap kanan; o.kiri = dibalik). Titik asal = telapak kaki
  const BENTUK = {
    aku: { t: 1, kulit: '#b98a68', baju: '#5d6f82', bawah: '#39424f', rambut: '#1d1719', gaya: 'pendek' },
    adik: { t: 0.62, kpl: 1.42, kulit: '#c4946f', baju: '#c99a4b', bawah: '#6d7f8a', rambut: '#1d1719', gaya: 'poni' },
    ibu: { t: 0.93, kulit: '#b98a68', baju: '#8a5b63', bawah: '#8a5b63', rambut: '#4a4147', gaya: 'gelung', rok: 1 },
    kakak: { t: 0.97, kulit: '#bd8d6a', baju: '#6a7a5c', bawah: '#3c4450', rambut: '#1d1719', gaya: 'panjang' },
    bapak: { t: 1.03, kulit: '#a87c5c', baju: '#7b7a6a', bawah: '#3b3a3c', rambut: '#2a2526', gaya: 'pendek' },
    nenek: { t: 0.82, kulit: '#b08462', baju: '#6e6480', bawah: '#6e6480', rambut: '#a9a3a0', gaya: 'gelung', rok: 1 }
  };
  // sudut: badan, kepala, [lengan atas, bawah] x2, [paha, betis] x2; duduk = tinggi pinggul
  const POSE = {
    berdiri: { b: 0.02, k: 0.02, l: [[0.06, 0.12], [-0.08, 0.06]], p: [[0.05, 0], [-0.05, 0]] },
    kaku: { b: 0, k: 0.05, l: [[0.02, 0.02], [-0.02, 0.02]], p: [[0.02, 0], [-0.02, 0]] },
    miring: { b: 0.03, k: 0.62, l: [[0.02, 0.05], [-0.04, 0.02]], p: [[0.03, 0], [-0.03, 0]] },
    menunduk: { b: 0.82, k: 0.35, l: [[0.35, 0.5], [0.15, 0.45]], p: [[0.1, 0.02], [-0.12, 0.05]] },
    condong: { b: 0.5, k: 0.45, l: [[-0.35, -0.1], [-0.42, -0.2]], p: [[0.12, 0.05], [-0.1, 0.1]] },
    mengulur: { b: 0.14, k: 0.08, l: [[1.35, 1.45], [0.1, 0.3]], p: [[0.16, 0], [-0.14, 0.05]] },
    menempel: { b: 0.05, k: -0.05, l: [[1.7, 1.9], [1.2, 1.7]], p: [[0.08, 0], [-0.1, 0]] },
    duduk: { b: 0.1, k: 0.1, l: [[0.3, 0.85], [0.2, 0.7]], p: [[1.45, 0.05], [1.32, 0.0]], duduk: 170 },
    lutut: { b: 0.42, k: 0.3, l: [[0.95, 1.2], [0.8, 1.15]], p: [[2.25, -0.45], [2.15, -0.4]], duduk: 60 }
  };
  /** Kepala dari samping menghadap kanan (tinggi ±350). o.mata: 1 melek, 0 terpejam, 2 melirik. */
  function kepala(c, B, o = {}) {
    const W = (h) => o.polos || (o.dia ? '#0a090c' : h), an = B.kpl ? 1 : 0, kl = B.kulit, rb = B.rambut; const f = (p) => p.map(([x, y]) => [x * (an ? 0.94 : 1), y]);
    if (B.gaya === 'panjang') mulus(c, [[-60, -190], [60, -200], [60, -100], [-20, 0], [-30, 150], [-40, 330], [-150, 340], [-190, 160], [-180, -60]], W(rb)); if (B.gaya === 'gelung') bl(c, -170, 6, 74, 70, W(rb));
    mulus(c, [[-96, 90], [-80, 230], [40, 240], [50, 120]], W(gelap(kl, 0.82))); // leher
    if (an) mulus(c, [[-152, -50], [-130, -158], [-30, -210], [70, -196], [120, -140], [124, -86], [110, -50], [112, -26], [134, -6], [128, 14], [108, 18], [116, 32], [126, 42], [108, 54], [120, 66], [108, 84], [98, 96], [92, 124], [50, 146], [-20, 134], [-86, 100], [-140, 40]], W(kl));
    else mulus(c, [[-150, -60], [-120, -160], [-20, -205], [66, -188], [106, -136], [114, -92], [104, -62], [116, -36], [154, -2], [146, 16], [116, 18], [120, 32], [134, 42], [118, 54], [130, 66], [120, 84], [104, 94], [112, 118], [90, 146], [36, 148], [-30, 122], [-80, 100], [-140, 40]], W(kl));
    if (o.polos || o.dia) { mulus(c, [[-176, 60], [-190, -80], [-120, -214], [20, -240], [110, -190], [100, -130], [0, -150], [-60, -60], [-90, 80]], W(rb)); if (o.dia && !o.polos) for (let i = 0; i < 7; i++) grs(c, [[70 - i * 34, -190 + i * 8], [96 - i * 36, -90 + i * 10], [70 - i * 38, 20 + i * 14]], 11, '#050506'); return; }
    c.globalAlpha = an ? 0.1 : 0.14; mulus(c, [[-70, 96], [-20, 84], [40, 122], [90, 124], [84, 148], [30, 150]], '#000'); c.globalAlpha = an ? 0.28 : 0.12; bl(c, 58, 26, an ? 36 : 28, an ? 26 : 20, '#d0503c'); c.globalAlpha = 1;
    if (o.mata) { if (an) { c.save(); c.translate(-20, 12); c.scale(1.2, 1.25); } mulus(c, [[58, -46], [84, -66], [106, -52], [92, -36], [70, -34]], '#efe6da'); bl(c, o.mata === 2 ? 72 : 92, -50, 10, 13, '#1a1012'); grs(c, [[54, -48], [80, -70], [108, -60]], 8, '#1a1012'); if (an) c.restore(); } else { grs(c, [[56, -52], [72, -40], [92, -40], [106, -50]], 8, '#1a1012'); for (const x of [66, 80, 94]) grs(c, [[x, -38], [x + 3, -28]], 4, '#1a1012'); }
    grs(c, an ? [[70, -100], [88, -106], [104, -105]] : [[52, -92], [80, -106], [108, -112]], an ? 7 : 10, gelap(rb, 0.9)); grs(c, [[98, 52], [124, 52]], 5, '#6b3328');
    mulus(c, [[-176, 70], [-196, -70], [-130, -214], [16, -246], [110, -206], [124, -146], [70, B.gaya === 'poni' ? -112 : -160], [10, B.gaya === 'poni' ? -110 : -140], [-30, -70], [-44, -16], [-70, 40], [-96, 96]], W(rb)); c.globalAlpha = 0.18; for (let i = 0; i < 5; i++) grs(c, [[-150 + i * 26, 20 - i * 26], [-130 + i * 34, -120 - i * 6], [-30 + i * 28, -206]], 7, '#fff'); c.globalAlpha = 1;
    mulus(c, [[-62, -26], [-40, -48], [-14, -34], [-16, 4], [-36, 34], [-54, 22]], W(gelap(kl, 0.93))); grs(c, [[-46, -28], [-28, -30], [-28, -2], [-40, 12]], 6, gelap(kl, 0.62));
  }
  function orang(c, o, t, polos) {
    const B = BENTUK[o.siapa] || BENTUK.aku, s = (o.s || 1) * B.t, dia = o.dia, P = JSON.parse(JSON.stringify(POSE[o.pose] || POSE.berdiri)), W = (h) => polos || (dia ? '#0b0a0d' : h), kp = B.kpl || 1, nf = Math.sin(t * 1.7 + (o.x || 0)) * (dia ? 0 : 1);
    if (o.pose === 'jalan') { const f = t * (o.laju || 4.2), q = Math.sin(f), w = Math.cos(f); P.b = 0.06; P.p = [[q * 0.42, Math.min(0, w) * 0.5 + q * 0.2], [-q * 0.42, Math.min(0, -w) * 0.5 - q * 0.2]]; P.l = [[-q * 0.4, -q * 0.4 + 0.2], [q * 0.4, q * 0.4 + 0.2]]; }
    const lp = dia ? 1.22 : 1, tk = dia ? 0.9 : 1; c.save(); c.translate(o.x || 0, o.y || 0); c.scale(o.kiri ? -s : s, s);
    const hy = P.duduk != null ? -P.duduk : -318, sx = Math.sin(P.b) * 196, sy = hy - Math.cos(P.b) * 196 + nf * 2, ps = 158;
    const kaki = (p, w, b) => { const kx = Math.sin(p[0]) * ps, ky = hy + Math.cos(p[0]) * ps, fx = kx + Math.sin(p[1]) * ps, fy = ky + Math.cos(p[1]) * ps; ruas(c, 0, hy, kx, ky, 40 * tk, 30 * tk, w); ruas(c, kx, ky, fx, fy, 30 * tk, 19 * tk, w); mulus(c, [[fx - 22, fy - 12], [fx + 26, fy - 14], [fx + 58, fy + 4], [fx + 52, fy + 16], [fx - 20, fy + 16]], b); };
    const tangan = (l, w, b) => { const L = 132 * lp, ax = sx * 0.94, ay = sy + 26, ex = ax + Math.sin(l[0]) * L, ey = ay + Math.cos(l[0]) * L, hx = ex + Math.sin(l[1]) * L * 0.95, hy2 = ey + Math.cos(l[1]) * L * 0.95; ruas(c, ax, ay, ex, ey, 27 * tk, 20 * tk, w); ruas(c, ex, ey, hx, hy2, 19 * tk, 13 * tk, dia ? w : b); bl(c, hx, hy2, 17, 20, b, -l[1]); if (dia) for (let j = -1; j < 3; j++) ruas(c, hx, hy2, hx + Math.sin(l[1] + j * 0.22) * 54, hy2 + Math.cos(l[1] + j * 0.22) * 54, 6, 3, b); };
    tangan(P.l[1], W(gelap(B.baju, 0.72)), W(gelap(B.kulit, 0.72)));
    if (!B.rok || P.duduk != null) { kaki(P.p[1], W(gelap(B.bawah, 0.72)), W(gelap(B.kulit, 0.7))); kaki(P.p[0], W(B.bawah), W(B.kulit)); } else { kaki(P.p[1], W(gelap(B.kulit, 0.7)), W(gelap(B.kulit, 0.7))); kaki(P.p[0], W(B.kulit), W(B.kulit)); const g = Math.sin(t * 1.3) * 5; mulus(c, [[-48, hy - 40], [48, hy - 40], [70 + g, hy + 120], [82 + g, hy + 236], [0, hy + 250], [-78 + g, hy + 236], [-64, hy + 110]], W(B.bawah)); }
    { const ax = Math.sin(P.b) * 196, ay = -Math.cos(P.b) * 196, nx = Math.cos(P.b), ny = Math.sin(P.b), q = (f, w) => [ax * f + nx * w * tk, hy + ay * f + ny * w * tk]; const bdn = [q(-0.14, -46), q(0.05, -52), q(0.45, -50), q(0.85, -60), q(1.02, -40), q(1.07, 0), q(1.0, 42), q(0.8, 56), q(0.45, 50), q(0.05, 48), q(-0.14, 46)]; mulus(c, bdn, W(B.baju)); if (!polos && !dia) { c.globalAlpha = 0.24; mulus(c, [q(-0.14, -46), q(0.05, -52), q(0.45, -50), q(0.85, -60), q(1.02, -40), q(0.8, -22), q(0.4, -14), q(-0.12, -6)], '#000'); c.globalAlpha = 1; } }
    { const h = P.b + P.k + (dia ? Math.sin(t * 0.5) * 0.04 : nf * 0.012) + (o.toleh || 0), lh = 62 * (kp > 1 ? 1.2 : 1); ruas(c, sx, sy, sx + Math.sin(h) * 40, sy - Math.cos(h) * 40, 23, 20, W(gelap(B.kulit, 0.8))); c.save(); c.translate(sx + Math.sin(h) * lh, sy - Math.cos(h) * lh); c.rotate(h); c.scale(0.33 * kp, 0.33 * kp); c.translate(20, 0); kepala(c, B, { mata: kelas(o.mata, 1), dia, polos }); c.restore(); }
    tangan(P.l[0], W(B.baju), W(B.kulit)); c.restore();
  }
  /** Orang berbaring dilihat dari samping, kepala di kiri. Titik asal = bantal. */
  function rebah(c, o, t, polos) {
    const B = BENTUK[o.siapa] || BENTUK.aku, s = (o.s || 1), kp = B.kpl ? 1.12 : 1, pj = B.kpl ? 0.68 : 1, W = (h) => polos || (o.dia ? '#0b0a0d' : h), nf = Math.sin(t * 1.5) * (o.diam ? 1 : 7), sl = o.selimut || '#7c6a86'; c.save(); c.translate(o.x, o.y); c.scale(o.kiri ? -s : s, s);
    if (!o.tanpaBantal) mulus(c, [[-120, 34], [-116, -26], [-40, -44], [70, -36], [104, 6], [96, 40], [-10, 48]], polos || '#d6cdbd');
    c.save(); c.translate(-4, -46); c.rotate(-Math.PI / 2 + 0.12); c.scale(0.36 * kp, 0.36 * kp); kepala(c, B, { mata: o.mata, dia: o.dia, polos }); c.restore();
    const L = 640 * pj; mulus(c, [[64, 40], [58, -40], [130, -98 - nf], [250 * pj + 30, -112 - nf], [L * 0.62, -78 - nf * 0.5], [L * 0.8, -64], [L * 0.96, -84], [L + 20, -40], [L + 26, 44], [L * 0.5, 56]], polos || sl); if (!polos) { c.globalAlpha = 0.28; for (const q of [0.28, 0.45, 0.66, 0.84]) grs(c, [[L * q, -92 + q * 30], [L * q + 26, -20], [L * q + 6, 44]], 7, gelap(sl, 0.5)); grs(c, [[66, 26], [74, -30], [132, -84 - nf]], 13, '#e9e0d0'); c.globalAlpha = 1; }
    c.restore();
  }
  /** Seseorang di balik selimut yang ditarik sampai menutup kepala: bentuknya jelas, wajahnya tidak. */
  function tutup(c, x, y, s, t, polos) { const nf = Math.sin(t * 1.1) * 6, w = polos || '#8b7a4e'; c.save(); c.translate(x, y); c.scale(s, s); if (!polos) mulus(c, [[-120, 34], [-116, -26], [-40, -44], [70, -36], [104, 6], [96, 40], [-10, 48]], '#d6cdbd'); mulus(c, [[-96, 48], [-92, -40], [-52, -112], [16, -122], [66, -84], [104, -62], [170, -92 - nf], [250, -96 - nf], [330, -66], [398, -82], [440, -40], [446, 48]], w); if (!polos) { c.globalAlpha = 0.34; const k = gelap('#8b7a4e', 0.5); for (const p of [[[-40, -104], [-20, -40], [-44, 40]], [[40, -100], [60, -30], [30, 40]], [[120, -70], [150, 0], [126, 44]], [[230, -88], [250, -10], [226, 44]], [[330, -60], [340, 0], [322, 44]]]) grs(c, p, 8, k); grs(c, [[-34, -66], [4, -74], [30, -58]], 6, k); grs(c, [[-30, -20], [6, -12], [34, -24]], 6, k); c.globalAlpha = 1; } c.restore(); }
  const ranjang = (c, x, y, w, h, warna = '#5b4030', sprei = '#93a0a3') => { kt(c, x - 16, y - 178 * h, 30, 330 * h, gelap(warna, 1.15)); mulus(c, [[x - 24, y - 170 * h], [x, y - 200 * h], [x + 22, y - 170 * h], [x + 18, y - 120 * h], [x - 20, y - 120 * h]], gelap(warna, 1.2)); kt(c, x + w - 14, y - 66 * h, 26, 220 * h, warna); kt(c, x, y - 2, w, 62 * h, sprei); kt(c, x, y + 46 * h, w, 18 * h, gelap(sprei, 0.7)); kt(c, x - 4, y + 60 * h, w + 8, 44 * h, warna); };

  // ---------------------------------------------------------------- latar diam (digambar sekali, disimpan)
  const LATAR = {
    kamar(c, o) {
      kt(c, -OX, -OY, LW, 1280, '#8d8c80'); tekstur(c, -OX, -OY, LW, 1280, 11, 1.4); for (let x = -180; x < 1290; x += 96) { c.globalAlpha = 0.05; kt(c, x, -OY, 34, 1280, '#1d2a2c'); } c.globalAlpha = 1;
      const g = c.createLinearGradient(0, 1036, 0, 2160); g.addColorStop(0, '#6a4c37'); g.addColorStop(1, '#3a281d'); kt(c, -OX, 1040, LW, 1120, g); for (let i = 0; i < 9; i++) { const y = 1052 + i * i * 13; c.globalAlpha = 0.35; kt(c, -OX, y, LW, 3 + i * 0.6, '#2a1b12'); } c.globalAlpha = 1; tekstur(c, -OX, 1040, LW, 1120, 12, 1.5); kt(c, -OX, 1012, LW, 32, '#54473d'); kt(c, -OX, 1010, LW, 5, '#93836f');
      // jendela, tirai
      kt(c, 96, 300, 300, 400, '#4b3a2e'); kt(c, 114, 318, 264, 364, '#25365a'); bl(c, 306, 396, 34, 34, '#dfe6ee'); for (const [x, y] of [[150, 360], [212, 420], [172, 520], [330, 560]]) bl(c, x, y, 2.5, 2.5, '#cfd8e6'); mulus(c, [[114, 640], [170, 588], [240, 620], [300, 570], [378, 616], [378, 690], [114, 690]], '#141d2e'); kt(c, 240, 318, 12, 364, '#4b3a2e'); kt(c, 114, 494, 264, 12, '#4b3a2e');
      for (const [x, k] of [[60, 1], [432, -1]]) mulus(c, [[x, 270], [x + 74 * k, 270], [x + 58 * k, 420], [x + 80 * k, 600], [x + 44 * k, 746], [x - 6 * k, 746], [x - 4 * k, 480]], '#8d5b4c'); kt(c, 30, 258, 432, 14, '#3b2c22');
      // pintu
      if (o.pintu !== 0) { kt(c, 760, 330, 262, 684, '#4a382b'); const b = o.pintu === 'buka'; kt(c, 780, 350, 222, 664, b ? '#0b0b10' : '#8a6446'); if (b) poli(c, [[780, 350], [842, 384], [842, 1000], [780, 1014]], '#7a583d'); else { kt(c, 806, 392, 170, 230, '#7a573c'); kt(c, 806, 672, 170, 290, '#7a573c'); bl(c, 966, 690, 13, 13, '#c9a256'); tekstur(c, 780, 350, 222, 664, 14, 1.5); } }
      // gambar anak, bingkai
      if (o.anak) for (const [x, y, w, r, k] of [[500, 420, 104, -0.05, '#d8c98c'], [622, 470, 92, 0.06, '#c9b8a0'], [540, 560, 96, 0.03, '#b7c2a4']]) { c.save(); c.translate(x, y); c.rotate(r); kt(c, -w / 2, -56, w, 112, k); grs(c, [[-24, 26], [-24, -10], [0, -32], [24, -10], [24, 26], [-24, 26]], 5, '#8a4a3c'); bl(c, 30, -34, 9, 9, '#c98a2c'); c.restore(); } else { kt(c, 520, 420, 150, 190, '#4a382b'); kt(c, 534, 434, 122, 162, '#b9ab90'); bl(c, 578, 492, 21, 25, '#6d5a4c'); mulus(c, [[544, 596], [556, 530], [600, 530], [618, 596]], '#6d5a4c'); bl(c, 620, 506, 17, 20, '#857160'); }
      if (o.belakang) { bl(c, 560, 1050, 330, 30, 'rgba(0,0,0,.35)'); ranjang(c, 300, 936, 500, 0.72, '#6a4a35', '#a3a792'); }
    },
    dinding(c, o) { kt(c, -OX, -OY, LW, LH, o.warna || '#86918d'); tekstur(c, -OX, -OY, LW, LH, 21, 2); for (let x = -180; x < 1290; x += 150) { c.globalAlpha = 0.06; kt(c, x, -OY, 54, LH, '#1d2a2c'); } c.globalAlpha = 1; const r = M.acak(5); let x = 250, y = -40; const p = [[x, y]]; while (y < 900) { x += (r() - 0.45) * 60; y += 40 + r() * 50; p.push([x, y]); } grs(c, p, 4, 'rgba(30,30,32,.45)'); },
    lantai(c) { const g = c.createLinearGradient(0, -OY, 0, 2160); g.addColorStop(0, '#4d3728'); g.addColorStop(1, '#7a573f'); kt(c, -OX, -OY, LW, LH, g); for (let i = 0; i < 16; i++) { const y = -200 + i * i * 9 + i * 30; c.globalAlpha = 0.4; kt(c, -OX, y, LW, 4 + i * 0.5, '#24160d'); } c.globalAlpha = 1; tekstur(c, -OX, -OY, LW, LH, 31, 2); },
    malam(c) { const g = c.createLinearGradient(0, -OY, 0, 2160); g.addColorStop(0, '#2a3140'); g.addColorStop(1, '#171a22'); kt(c, -OX, -OY, LW, LH, g); tekstur(c, -OX, -OY, LW, LH, 41, 1.2); }
  };
  const simpan = new Map();
  function latar(env, nama, o) { const k = nama + JSON.stringify(o || {}); if (!simpan.has(k)) { const v = env.buatKanvas(LW, LH), c = v.getContext('2d'); c.translate(OX, OY); LATAR[nama](c, o || {}); simpan.set(k, v); if (simpan.size > 12) simpan.delete(simpan.keys().next().value); } return simpan.get(k); }

  // ---------------------------------------------------------------- daftar gambar: { latar, opsi latar, orang/benda bergerak, sorot, kamera }
  
  const GAMBAR = {
    /** Dua kasur: aku di depan (dekat penonton), dia di kasur belakang. o.isi: adik|dia|kosong|duduk|turun ; o.siapa */
    dua_kasur: { latar: 'kamar', opsi: (o) => ({ anak: 1, belakang: 1 }), sorot: [[560, 860, 330], [540, 880, 360]], kam: [[540, 900, 1.0], [540, 900, 1.07]],
      orang(c, o, t, u, polos) {
        const isi = kelas(o.isi, 'adik'), dia = isi !== 'adik' && isi !== 'kosong' && isi !== 'tutup';
        if (isi === 'adik' || isi === 'dia') rebah(c, { x: 392, y: 906, s: 0.6, siapa: o.siapa || 'adik', selimut: '#8b7a4e', diam: dia, mata: o.mata }, t, polos); else if (isi === 'duduk') { orang(c, { x: 590, y: 1010, s: 1.0, siapa: o.siapa || 'adik', pose: 'duduk', toleh: o.toleh ? 0.55 : 0.5 * E.inOutS(clamp((u - 0.35) / 0.3, 0, 1)), dia: 1, kiri: 1 }, t, polos); } else if (isi === 'turun') orang(c, { x: lerp(620, 540, u), y: lerp(1050, 1120, u), s: lerp(0.95, 1.15, u), siapa: o.siapa || 'adik', pose: 'miring', dia: 1, kiri: 1 }, t, polos);
        else if (isi === 'tutup') tutup(c, 392, 906, 0.6, t, polos);
        else if (!polos) mulus(c, [[340, 930], [420, 888], [560, 906], [700, 896], [776, 934]], '#8b7a4e'); },
      depan(c, o, t) { kt(c, -OX, 1420, LW, 760, '#2c211c'); ranjang(c, -70, 1330, 1240, 1.25, '#4a3226', '#7f8b92'); rebah(c, { x: 130, y: 1288, s: 1.28, siapa: 'aku', selimut: '#5f6b84', mata: kelas(o.aku, 1) }, t); } },
    /** Dekat: anak/ibu di kasurnya, setengah badan, menghadap penonton dari balik selimut. */
    di_kasur: { latar: 'kamar', opsi: (o) => ({ anak: o.siapa === 'adik' ? 1 : 0, pintu: 0 }), sorot: [[430, 800, 420], [470, 820, 440]], kam: [[470, 860, 1.05], [450, 850, 1.16]],
      orang(c, o, t, u, polos) { if (!polos) ranjang(c, 60, 940, 1300, 1.5, '#6a4a35', '#a3a792'); if (o.tutup) tutup(c, 270, 892, 1.5, t, polos); else rebah(c, { x: 270, y: 892, s: 1.5, siapa: o.siapa || 'adik', selimut: o.siapa === 'ibu' ? '#7d6a74' : '#8b7a4e', mata: kelas(o.mata, 1), diam: o.dia }, t, polos); if (o.jaga) orang(c, { x: 830, y: 1280, s: 1.35, siapa: o.jaga, pose: o.pose || 'menunduk', kiri: 1 }, t, polos); } },
    /** Aku berbaring, wajah besar dari samping. o.mata 1 = melek. o.dia = sosok membungkuk ke telinga. */
    aku_rebah: { latar: 'dinding', opsi: () => ({ warna: '#6e7b7e' }), sorot: [[430, 900, 430], [470, 880, 400]], kam: [[500, 900, 1.0], [470, 880, 1.12]],
      orang(c, o, t, u, polos) { if (o.dia) { const k = o.dia === 2 ? 1 : E.inOutS(clamp(u * 1.5, 0, 1)); c.save(); c.translate(lerp(190, 40, k), lerp(-190, 40, k)); wajahDia(c, t, o.siapa || 'adik', polos); c.restore(); } if (!polos) kt(c, -OX, 1130, LW, 1100, '#7f8b92'); rebah(c, { x: 330, y: 1110, s: 2.55, siapa: 'aku', selimut: '#5f6b84', mata: kelas(o.mata, 1), diam: o.tahan }, t, polos); } },
    /** Ponsel di tangan dengan isi pesan yang bisa dibaca. */
    ponsel_pesan: { latar: 'malam', sorot: [[540, 860, 360], [540, 860, 380]], kam: [[540, 900, 1.0], [540, 880, 1.09]], terang: [540, 820, 620, [150, 190, 255]],
      orang(c, o, t, u, polos) { const g = Math.sin(t * 1.3) * 5; c.save(); c.translate(540, 830 + g); c.rotate(-0.045); const kl = '#a87c5c'; mulus(c, [[-150, 1300], [-190, 700], [-268, 420], [-262, 140], [-214, 60], [-176, 160], [-150, 420], [150, 470], [250, 560], [270, 1300]], polos || gelap(kl, 0.62));
        c.beginPath(); c.roundRect(-226, -420, 452, 850, 54); c.fillStyle = polos || '#15161b'; c.fill(); if (!polos) { c.beginPath(); c.roundRect(-204, -396, 408, 802, 38); c.fillStyle = '#dfe7ee'; c.fill(); c.save(); c.clip(); kt(c, -204, -396, 408, 104, '#3c5a72'); bl(c, -150, -344, 30, 30, '#c9b8a0'); c.fillStyle = '#fff'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.font = '700 38px Poppins'; c.fillText(o.dari || 'Ibu', -104, -344); const k = clamp((u * (o._dur || 4) - 0.25) / 0.3, 0, 1); c.globalAlpha = k; const br = !o.pesan ? [] : bungkus(c, o.pesan || '', 300, '500 36px Poppins'); const h = br.length * 48 + 46; if (br.length) { c.beginPath(); c.roundRect(-184, -262 + (1 - k) * 26, 356, h, 26); c.fillStyle = '#ffffff'; c.fill(); } c.fillStyle = '#1b2530'; c.font = '500 36px Poppins'; br.forEach((b, i) => c.fillText(b, -160, -262 + (1 - k) * 26 + 48 + i * 48)); c.globalAlpha = 1; c.restore(); }
        for (let i = 0; i < 4; i++) ruas(c, 262, 60 + i * 92, 196, 40 + i * 92, 32, 27, polos || gelap(kl, 0.95 - i * 0.05)); ruas(c, -262, 250, -190, 60, 42, 32, polos || kl); c.restore(); } },
    /** Bohlam kamar yang padam. */
    bohlam: { latar: 'kamar', opsi: () => ({ anak: 1, pintu: 0 }), sorot: [[560, 620, 420], [560, 640, 340]], kam: [[560, 620, 1.3], [560, 660, 1.2]],
      orang(c, o, t, u, polos) { const a = Math.sin(t * 1.4) * 0.05; c.save(); c.translate(560, -240); c.rotate(a); grs(c, [[0, 0], [0, 700]], 7, polos || '#1d1a18'); kt(c, -22, 690, 44, 54, polos || '#3a332d'); const nyala = u < 0.4 ? 1 : u < 0.44 ? 0.2 : u < 0.48 ? 0.8 : 0; mulus(c, [[-22, 744], [-58, 800], [-46, 862], [0, 884], [46, 862], [58, 800], [22, 744]], polos || (nyala > 0.5 ? '#ffeab0' : '#8d8a80')); if (!polos) grs(c, [[-14, 800], [-6, 780], [2, 802], [10, 780], [16, 800]], 4, nyala > 0.5 ? '#fff' : '#3a332d'); c.restore(); o._nyala = nyala; } },
    /** Kaki kecil turun dari kasur, dilihat setinggi lantai. */
    kaki_turun: { latar: 'lantai', sorot: [[560, 960, 380], [500, 1010, 400]], kam: [[540, 940, 1.0], [520, 980, 1.12]],
      orang(c, o, t, u, polos) { if (!polos) { kt(c, -OX, -OY, LW, 800, '#191318'); kt(c, -OX, 340, LW, 130, '#a3a792'); kt(c, -OX, 450, LW, 26, '#6f735f'); kt(c, -OX, 476, LW, 84, '#5a3f2e'); poli(c, [[-210, 300], [330, 300], [352, 640], [300, 690], [210, 650], [120, 700], [20, 660], [-90, 706], [-210, 660]], '#8b7a4e'); c.globalAlpha = 0.35; for (const x of [-120, 0, 110, 230]) grs(c, [[x, 330], [x + 16, 480], [x + 4, 640]], 12, '#5d5132'); c.globalAlpha = 1; }
        const kl = polos || (o.dia ? '#17131a' : '#c4946f'); [[470, 0], [650, 0.35]].forEach(([x, d], i) => { const k = E.inOutS(clamp((u - d) / 0.35, 0, 1)), y = lerp(620, 1040, k), g = (1 - k) * 0.35; c.save(); c.translate(x, 0); ruas(c, 20 * i, 470, 6, y - 90, 58, 40, kl); c.translate(0, y); c.rotate(g); mulus(c, [[-44, -110], [44, -110], [54, -40], [96, 4], [104, 34], [40, 46], [-48, 42], [-62, 0]], kl); for (let j = 0; j < 5; j++) bl(c, 66 + j * 9 - 6 * j, 30 - j * 13, 17 - j * 1.6, 14 - j, kl); c.restore(); }); } },
    /** Sosok kecil berdiri di samping kasurku, dilihat dari bantal. Bayangannya raksasa. */
    di_samping: { latar: 'kamar', opsi: (o) => ({ anak: 1, belakang: 1, pintu: o.pintu }), sorot: [[600, 760, 380], [600, 720, 400]], kam: [[560, 860, 1.05], [580, 800, 1.2]], bayang: 1.75,
      orang(c, o, t, u, polos) { orang(c, { x: lerp(760, 640, E.outC(clamp(u * 1.6, 0, 1))), y: 1330, s: (o.siapa || 'adik') === 'adik' ? 1.75 : 1.4, siapa: o.siapa || 'adik', pose: o.pose || (u < 0.55 ? 'jalan' : 'miring'), laju: 5, dia: kelas(o.dia, 1), kiri: 1 }, t, polos); },
      depan(c, o, t) { mulus(c, [[-260, 1330], [40, 1240], [420, 1290], [800, 1260], [1290, 1330], [1290, 2200], [-260, 2200]], '#5f6b84'); c.globalAlpha = 0.3; grs(c, [[120, 1270], [180, 1420], [150, 1600]], 12, '#333c50'); grs(c, [[620, 1290], [560, 1460], [610, 1640]], 12, '#333c50'); c.globalAlpha = 1; } }
  };
  function bungkus(c, s, w, f) { c.font = f; const o = []; let b = ''; String(s).split(/\s+/).forEach((k) => { const x = b ? b + ' ' + k : k; if (c.measureText(x).width > w && b) { o.push(b); b = k; } else b = x; }); if (b) o.push(b); return o; }
  /** Kepala besar gelap yang menunduk ke telinga: tanpa wajah, hanya rambut dan garis pipi. */
  function wajahDia(c, t, siapa, polos) { const w = polos || '#0b0a0d', g = Math.sin(t * 0.7) * 5, B = BENTUK[siapa] || BENTUK.adik; mulus(c, [[470, 640], [420, 420], [560, 250], [800, 180], [1080, 120], [1080, 900], [700, 820]], w); c.save(); c.translate(400, 560 + g); c.scale(-1.45, 1.45); c.rotate(0.62); if (!polos) { c.save(); c.translate(7, 5); kepala(c, B, { polos: 'rgba(214,120,104,.55)' }); c.restore(); } kepala(c, B, { dia: 1, polos }); c.restore(); if (!polos) for (let i = 0; i < 8; i++) grs(c, [[330 + i * 26, 330 + i * 6], [270 + i * 30 + g, 470 + i * 8], [296 + i * 30 + g * 2, 590 + i * 10]], 9, '#050506'); }

  // ---------------------------------------------------------------- kamera, cahaya, susun lapisan
  let K = null; const kanvas = (env) => { if (!K) { const b = (w, h) => { const v = env.buatKanvas(w, h); return { v, c: v.getContext('2d') }; }; K = { s: b(1080, 1920), l: b(216, 384), b: b(216, 384), n: b(540, 960) }; const r = M.acak(99), d = K.n.c; for (let i = 0; i < 52000; i++) { d.fillStyle = r() < 0.5 ? `rgba(255,255,255,${r() * 0.05})` : `rgba(0,0,0,${r() * 0.1})`; d.fillRect(r() * 540, r() * 960, 1.4, 1.4); } } return K; };
  const antar = (a, k) => a[0].map((v, i) => lerp(v, a[1][i], k));
  A.ruang = {
    fokus() { return { x: 540, y: 960, s: 1 }; },
    gambar(ctx, d, env) {
      const t = env.t, lt = env.lt, dur = Math.max(1, env.dur || 4), u = clamp(lt / dur, 0, 1), g = GAMBAR[d.gambar] || GAMBAR.dua_kasur, o = d.o || (d.o = {}); o._dur = dur; let wr = SINAR[d.cahaya] ? d.cahaya : 'dingin', S = kanvas(env), c = S.s.c, L = S.l.c, seed = (env.ad && env.ad._i) || 0;
      const kam = antar(d.kam || g.kam, E.inOutS(u)), goy = [5 * Math.sin(t * 1.1 + seed) + 2 * Math.sin(t * 2.7), 4 * Math.sin(t * 0.9 + seed * 2)], so = antar(d.sorot || g.sorot, E.inOutS(clamp(u * 1.25, 0, 1)));
      // senter dipegang tangan: menyapu dari arah adegan sebelumnya lalu mengunci
      const datang = E.outC(clamp(lt / 0.55, 0, 1)), sx = so[0] + (1 - datang) * (seed % 2 ? 300 : -300) + 13 * Math.sin(t * 1.9 + seed) + 6 * Math.sin(t * 4.9), sy = so[1] + (1 - datang) * 170 + 11 * Math.sin(t * 1.5 + seed * 3) + 5 * Math.sin(t * 4.3), sr = so[2] * (1 + 0.012 * Math.sin(t * 21)); let ny = o._nyala > 0.5 ? 0.25 : 1; if (d.kedip) ny = lt < 0.1 ? 0 : lt < 0.2 ? 0.8 : lt < 0.3 ? 0.1 : Math.sin(t * 9.7) * Math.sin(t * 4.1) > 0.86 ? 0.25 : 1;
      const cam = (x, k = 1) => { const z = 1 + (kam[2] - 1) * k; x.translate(540, 900); x.scale(z, z); x.translate(-(540 + (kam[0] - 540) * k + goy[0] * k), -(900 + (kam[1] - 900) * k + goy[1] * k)); };
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.save(); cam(c); c.drawImage(latar(env, g.latar, g.opsi ? g.opsi(o) : {}), -OX, -OY);
      // bayangan orang di dinding: menjauhi senter, lebih besar, lembut
      if (g.orang) { const B = S.b.c; B.setTransform(1, 0, 0, 1, 0, 0); B.clearRect(0, 0, 216, 384); B.scale(0.2, 0.2); const q = g.bayang || 1.16, ax = 540 + (540 - sx) * 0.05; B.translate(ax + (ax - 540) * 0.6 + 34, 1040); B.scale(q, q); B.translate(-ax, -1040 - (q - 1) * 60); g.orang(B, { ...o }, t, u, '#000'); c.globalAlpha = 0.42; c.imageSmoothingEnabled = true; c.drawImage(S.b.v, 0, 0, 1080, 1920); c.globalAlpha = 1; g.orang(c, o, t, u); }
      c.restore(); if (g.depan) { c.save(); cam(c, 1.35); g.depan(c, o, t, u); c.restore(); }
      if (g === GAMBAR.bohlam && o._nyala < 0.5) wr = 'dingin'; // lampu mati: tinggal senter
      // peta cahaya kecil (tepinya otomatis lembut), lalu dikalikan
      const z = kam[2], px = (540 + (sx - kam[0]) * z) * 0.2, py = (900 + (sy - kam[1]) * z) * 0.2, pr = sr * z * 0.2, W = SINAR[wr]; L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = 'source-over'; L.fillStyle = rgb(SEKITAR[wr], o._nyala > 0.5 ? 2.6 : 1); L.fillRect(0, 0, 216, 384); L.globalCompositeOperation = 'lighter';
      const rad = (x, y, r, w, st) => { const q = L.createRadialGradient(x, y, 0, x, y, r); st.forEach(([p, a]) => q.addColorStop(p, rgba(w, a))); L.fillStyle = q; L.fillRect(0, 0, 216, 384); }; rad(px, py, pr * 1.02, W, [[0, 0.8 * ny], [0.55, 0.72 * ny], [0.8, 0.4 * ny], [0.93, 0.12 * ny], [1, 0]]); rad(px, py, pr * 2.5, W, [[0, 0.1 * ny], [1, 0]]);
      if (g.terang) rad(g.terang[0] * 0.2, g.terang[1] * 0.2, g.terang[2] * 0.2, g.terang[3], [[0, 0.8], [0.45, 0.42], [1, 0]]); if (g.latar === 'kamar') rad((540 + (240 - kam[0]) * z) * 0.2, (900 + (500 - kam[1]) * z) * 0.2, 62, [96, 120, 180], [[0, 0.36], [1, 0]]);
      c.globalCompositeOperation = 'multiply'; c.drawImage(S.l.v, 0, 0, 1080, 1920); c.globalCompositeOperation = 'source-over'; ctx.drawImage(S.s.v, 0, 0);
      // sinar tipis dari bawah, debu, butir film, tepi gelap
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const X = px * 5, Y = py * 5, Rr = pr * 5; ctx.fillStyle = G.gradRadial(ctx, X, Y, 10, Rr * 1.1, [[0, rgba(W, 0.07 * ny)], [1, rgba(W, 0)]]); ctx.fillRect(X - Rr * 1.2, Y - Rr * 1.2, Rr * 2.4, Rr * 2.4);
      const rr = M.acak(4242); ctx.globalAlpha = ny; for (let i = 0; i < 38; i++) { const a0 = rr() * TAU, d0 = Math.sqrt(rr()) * Rr * 0.92, sp = 0.1 + rr() * 0.3; bl(ctx, X + Math.cos(a0 + t * sp * 0.4) * d0, Y + Math.sin(a0 * 1.3 + t * sp * 0.4) * d0, 1.2 + rr() * 2, 1.2 + rr() * 2, `rgba(255,244,220,${0.12 + rr() * 0.3})`); } ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.8; const of = Math.floor(t * 12) % 4; ctx.scale(of & 1 ? -1 : 1, of & 2 ? -1 : 1); ctx.drawImage(S.n.v, of & 1 ? -1080 : 0, of & 2 ? -1920 : 0, 1080, 1920); ctx.restore(); ctx.fillStyle = G.gradRadial(ctx, 540, 860, 620, 1250, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.72)']]); ctx.fillRect(0, 0, 1080, 1920); 
      const gb = ctx.createLinearGradient(0, 1180, 0, 1920); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(0.3, 'rgba(0,0,0,.42)'); gb.addColorStop(1, 'rgba(0,0,0,.86)'); ctx.fillStyle = gb; ctx.fillRect(0, 1180, 1080, 740); if (M.gambarSenterTangan && !g.terang) M.gambarSenterTangan(ctx, { x: X, y: Y, r: Rr, nyala: ny }, wr, 1);
      const ads = env.story.adegan; if (env.ad && env.ad._i === ads.length - 1) { const k = clamp((lt - (dur - 1.3)) / 1.2, 0, 1); if (k > 0) { ctx.fillStyle = `rgba(0,0,0,${k})`; ctx.fillRect(0, 0, 1080, 1920); } }
    }
  };
  M.RUANG = { GAMBAR: Object.keys(GAMBAR), BENTUK: Object.keys(BENTUK) }; M.DAFTAR_ADEGAN = Object.keys(A);
  if (typeof module === 'object' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
