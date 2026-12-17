/**
 * Studio v8 — mesin/bayang.js
 * Gaya "Bayang": cerita horor Nusantara bergaya siluet. Latar berlapis dengan cahaya lampu/bulan,
 * tokoh bayangan hitam bercahaya tepi, hantu pucat (pocong, kuntilanak, sosok tinggi), dan benda penting
 * (lampu teplok, kendi, mata, tangan, jejak). Gerak sengaja pelan: tidak ada pop, goyang, atau stiker.
 *
 * Data adegan (d): { latar, cahaya, shot: lebar|sedang|dekat, tokoh:[{jenis, pose, pose2, x, y, skala, hadap, gerak:{dari,ke}}],
 *                    objek:[...], bunyiLatar:[...] }
 */
(function (root) {
  'use strict';
  const M = root.MESIN; const G = M.g; const E = M.ease; const { clamp, lerp, inv } = M; const A = M.ADEGAN;
  const INK = '#07060a';

  // ---------------------------------------------------------------- palet cahaya
  const CAH = {
    senja: { atas: '#1b0f2e', tengah: '#7a2f3a', bawah: '#e08a3c', rim: '#ffb36b', tanah: '#0b0709', matahari: true },
    bulan: { atas: '#050a1c', tengah: '#142245', bawah: '#3a5688', rim: '#a9c1f0', tanah: '#05070d', bulan: true },
    lampu: { atas: '#0b0605', tengah: '#2a1509', bawah: '#6b3a15', rim: '#ffb24a', tanah: '#0a0604' },
    merah: { atas: '#0e0307', tengah: '#3a0b13', bawah: '#7a1a1c', rim: '#ff5a44', tanah: '#080305', bulan: true },
    pagi: { atas: '#2a3858', tengah: '#8f7a86', bawah: '#f2b57a', rim: '#ffdcae', tanah: '#16100f', matahari: true },
    gelap: { atas: '#030305', tengah: '#0a0a12', bawah: '#171826', rim: '#5a6088', tanah: '#020203' }
  };
  const hex = (h) => { h = String(h).replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  const mix = (a, b, t) => { const A1 = hex(a), B1 = hex(b); return `rgb(${Math.round(lerp(A1[0], B1[0], t))},${Math.round(lerp(A1[1], B1[1], t))},${Math.round(lerp(A1[2], B1[2], t))})`; };
  const rgba = (h, a) => { const c = hex(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };

  // ---------------------------------------------------------------- lapisan statis (disimpan, digambar sekali)
  const _cache = new Map();
  const OX = 210, OY = 240;
  function lapisStatis(ctx, env, kunci, gambar) {
    if (!env.buatKanvas) { gambar(ctx); return; }
    let c = _cache.get(kunci);
    if (!c) {
      c = env.buatKanvas(1500, 2400); const x = c.getContext('2d'); x.translate(OX, OY); gambar(x); _cache.set(kunci, c);
      if (_cache.size > 6) _cache.delete(_cache.keys().next().value);
    }
    ctx.drawImage(c, -OX, -OY);
  }

  // ---------------------------------------------------------------- unsur latar
  function langit(x, c) {
    x.fillStyle = G.gradLinear(x, 0, -240, 0, 1500, [[0, c.atas], [0.55, c.tengah], [1, c.bawah]]);
    x.fillRect(-210, -240, 1500, 2400);
  }
  function bintang(x, seed, n = 80) {
    const r = M.acak(seed); x.save();
    for (let i = 0; i < n; i++) { x.globalAlpha = 0.2 + r() * 0.6; x.fillStyle = '#dfe8ff'; const s = r() < 0.12 ? 3 : 2; x.fillRect(r() * 1080, r() * 780, s, s); }
    x.restore();
  }
  function bulan(x, bx, by, br) {
    x.fillStyle = G.gradRadial(x, bx, by, br * 0.8, br * 5, [[0, 'rgba(190,210,255,.40)'], [1, 'rgba(190,210,255,0)']]);
    x.fillRect(-210, -240, 1500, 2400);
    x.beginPath(); x.arc(bx, by, br, 0, 7); x.fillStyle = '#e6ecfb'; x.fill();
    x.save(); x.globalAlpha = 0.09; x.fillStyle = '#6d7aa6';
    [[-0.3, -0.2, 0.28], [0.25, 0.15, 0.2], [-0.1, 0.38, 0.15], [0.35, -0.35, 0.12]].forEach(([a, b, rr]) => { x.beginPath(); x.arc(bx + a * br, by + b * br, rr * br, 0, 7); x.fill(); });
    x.restore();
  }
  function matahari(x, bx, by, warna) {
    x.fillStyle = G.gradRadial(x, bx, by, 20, 760, [[0, rgba(warna, 0.95)], [0.25, rgba(warna, 0.4)], [1, rgba(warna, 0)]]);
    x.fillRect(-210, -240, 1500, 2400);
  }
  function titik(a, b, t) { return { x: (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * b[0] + t * t * a[2], y: (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * b[1] + t * t * a[3] }; }

  /** Pohon: 'kelapa' (batang melengkung + pelepah) atau 'rindang' (tajuk bulat tak beraturan). */
  function pohon(x, px, py, h, seed, tipe, warna) {
    const r = M.acak(seed); x.fillStyle = warna; x.strokeStyle = warna; x.lineCap = 'round'; x.lineJoin = 'round';
    if (tipe === 'kelapa') {
      const lean = (r() - 0.5) * 150, tx = px + lean, ty = py - h;
      x.beginPath(); x.moveTo(px - 17, py); x.quadraticCurveTo(px + lean * 0.15, py - h * 0.5, tx - 7, ty); x.lineTo(tx + 7, ty); x.quadraticCurveTo(px + lean * 0.15 + 20, py - h * 0.5, px + 17, py); x.closePath(); x.fill();
      for (let i = 0; i < 9; i++) {
        const a = -Math.PI + (i / 8) * Math.PI + (r() - 0.5) * 0.3, Lh = 150 + r() * 80;
        const ex = tx + Math.cos(a) * Lh, ey = ty + Math.sin(a) * Lh * 0.5 + Lh * 0.42, cx = tx + Math.cos(a) * Lh * 0.5, cy = ty + Math.sin(a) * Lh * 0.6 - 34;
        x.lineWidth = 9; x.beginPath(); x.moveTo(tx, ty); x.quadraticCurveTo(cx, cy, ex, ey); x.stroke();
        for (let k = 1; k < 11; k++) {
          const t = k / 11, p = titik([tx, ty, ex, ey], [cx, cy], t), p2 = titik([tx, ty, ex, ey], [cx, cy], Math.min(1, t + 0.03));
          const ang = Math.atan2(p2.y - p.y, p2.x - p.x), pj = 44 * (1 - t * 0.55);
          for (const sisi of [-1, 1]) { x.lineWidth = 4.5; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x + Math.cos(ang + sisi * 1.05) * pj, p.y + Math.sin(ang + sisi * 1.05) * pj + pj * 0.35); x.stroke(); }
        }
      }
    } else {
      const lb = h * 0.07;
      x.beginPath(); x.moveTo(px - lb * 1.5, py); x.quadraticCurveTo(px - lb * 0.6, py - h * 0.4, px - lb * 0.5, py - h * 0.62); x.lineTo(px + lb * 0.5, py - h * 0.62); x.quadraticCurveTo(px + lb * 0.6, py - h * 0.4, px + lb * 1.5, py); x.closePath(); x.fill();
      for (let i = 0; i < 11; i++) { const a = r() * 6.28, d = r() * h * 0.26; x.beginPath(); x.arc(px + Math.cos(a) * d * 1.4, py - h * 0.72 + Math.sin(a) * d * 0.8, h * (0.13 + r() * 0.1), 0, 7); x.fill(); }
      for (let i = 0; i < 3; i++) { x.lineWidth = lb * 0.5; x.beginPath(); x.moveTo(px, py - h * 0.55); x.lineTo(px + (r() - 0.5) * h * 0.55, py - h * (0.7 + r() * 0.1)); x.stroke(); }
    }
  }

  function bukit(x, y0, amp, warna, seed, tinggiDasar = 1920) {
    const r = M.acak(seed); x.fillStyle = warna; x.beginPath(); x.moveTo(-210, tinggiDasar);
    let yy = y0; for (let px = -210; px <= 1290; px += 30) { yy = y0 + (r() - 0.5) * amp + Math.sin(px * 0.011 + seed) * amp * 0.6; x.lineTo(px, yy); }
    x.lineTo(1290, tinggiDasar); x.closePath(); x.fill();
  }
  function barisPohon(x, y0, seed, warna, tinggi = 90) {
    const r = M.acak(seed); x.fillStyle = warna;
    for (let px = -200; px < 1300; px += 28 + r() * 40) { x.beginPath(); x.arc(px, y0 - r() * tinggi * 0.6, 34 + r() * tinggi * 0.45, 0, 7); x.fill(); }
    x.fillRect(-210, y0, 1500, 600);
  }

  /** Rumah kampung sederhana (atap limasan + teras). */
  function rumah(x, cx, yTanah, lebar, tinggi, warna, terang) {
    const wl = cx - lebar / 2, wr = cx + lebar / 2, wt = yTanah - tinggi;
    x.fillStyle = warna;
    x.fillRect(wl, wt, lebar, tinggi - 36);
    x.beginPath(); x.moveTo(wl - 0.14 * lebar, wt + 24); x.lineTo(cx - lebar * 0.27, wt - tinggi * 0.5); x.lineTo(cx + lebar * 0.27, wt - tinggi * 0.5); x.lineTo(wr + 0.14 * lebar, wt + 24); x.closePath(); x.fill();
    x.fillRect(cx - lebar * 0.27 - 10, wt - tinggi * 0.5 - 14, lebar * 0.54 + 20, 14);
    x.beginPath(); x.moveTo(wl - 0.2 * lebar, wt + tinggi * 0.62); x.lineTo(wl - 0.06 * lebar, wt + tinggi * 0.34); x.lineTo(wr + 0.06 * lebar, wt + tinggi * 0.34); x.lineTo(wr + 0.2 * lebar, wt + tinggi * 0.62); x.closePath(); x.fill();
    for (const px of [wl - 0.05 * lebar, wl + 0.3 * lebar, wr - 0.3 * lebar, wr + 0.05 * lebar]) x.fillRect(px - 7, wt + tinggi * 0.55, 14, tinggi * 0.45 + 4);
    x.fillRect(wl - 0.08 * lebar, yTanah - tinggi * 0.26, lebar * 1.16, 9);
    for (let i = 0; i < 9; i++) x.fillRect(wl - 0.06 * lebar + i * (lebar * 1.12 / 8), yTanah - tinggi * 0.26, 6, tinggi * 0.2);
    x.fillRect(wl + 10, yTanah - 40, lebar - 20, 40);
    if (terang) {
      const jw = lebar * 0.17, jh = tinggi * 0.34, jy = wt + tinggi * 0.16;
      for (const jx of [cx - lebar * 0.29, cx + lebar * 0.12]) {
        x.fillStyle = '#ffd27a'; x.fillRect(jx, jy, jw, jh);
        x.fillStyle = warna; x.fillRect(jx + jw / 2 - 2.5, jy, 5, jh); x.fillRect(jx, jy + jh * 0.45, jw, 5);
      }
    }
    return { jendela: [{ x: cx - lebar * 0.29 + lebar * 0.085, y: wt + tinggi * 0.33 }, { x: cx + lebar * 0.12 + lebar * 0.085, y: wt + tinggi * 0.33 }] };
  }

  // ---------------------------------------------------------------- daftar latar
  const LAT = {};

  LAT.kampung = {
    statis(x, c, d) {
      langit(x, c);
      if (c.bulan) { bintang(x, 11); bulan(x, 800, 330, 105); }
      if (c.matahari) matahari(x, 720, 1130, c.rim);
      bukit(x, 1180, 70, mix(c.bawah, INK, 0.78), 5);
      barisPohon(x, 1300, 8, mix(c.bawah, INK, 0.9), 110);
      pohon(x, 130, 1420, 800, 3, 'kelapa', INK); pohon(x, 960, 1440, 650, 7, 'kelapa', INK);
      rumah(x, 560, 1440, 520, 330, INK, d.jendelaMati ? false : c !== CAH.pagi);
      x.fillStyle = G.gradLinear(x, 0, 1420, 0, 1920, [[0, mix(c.bawah, c.tanah, 0.82)], [1, c.tanah]]); x.fillRect(-210, 1420, 1500, 700);
      x.save(); x.globalAlpha = 0.5; x.fillStyle = mix(c.bawah, c.tanah, 0.35);
      x.beginPath(); x.moveTo(480, 1440); x.lineTo(650, 1440); x.lineTo(900, 1950); x.lineTo(160, 1950); x.closePath(); x.fill(); x.restore();
    },
    cahaya(c, d) { return d.jendelaMati || c === CAH.pagi ? [] : [{ x: 414, y: 1250, r: 330 }, { x: 706, y: 1250, r: 330 }]; },
    baris: 1560, kabut: 1380, kunang: true
  };

  LAT.beranda = {
    statis(x, c, d) {
      langit(x, c);
      if (c.bulan) { bintang(x, 21); bulan(x, 230, 300, 95); }
      if (c.matahari) matahari(x, 540, 1150, c.rim);
      bukit(x, 1150, 60, mix(c.bawah, INK, 0.8), 9);
      barisPohon(x, 1230, 12, mix(c.bawah, INK, 0.92), 100);
      pohon(x, 200, 1330, 760, 5, 'rindang', INK); pohon(x, 930, 1320, 600, 14, 'kelapa', INK);
      rumah(x, 760, 1270, 250, 190, INK, !d.jendelaMati && c !== CAH.pagi);
      x.fillStyle = mix(c.bawah, c.tanah, 0.88); x.fillRect(-210, 1270, 1500, 300);
      x.fillStyle = G.gradLinear(x, 0, 1480, 0, 1920, [[0, mix(c.bawah, c.tanah, 0.93)], [1, INK]]); x.fillRect(-210, 1480, 1500, 700);
      x.save(); x.globalAlpha = 0.25; x.strokeStyle = '#000'; x.lineWidth = 3; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(-210, 1500 + i * 56); x.lineTo(1290, 1500 + i * 56); x.stroke(); } x.restore();
      x.fillStyle = INK; x.fillRect(-210, 1290, 1500, 28); x.fillRect(-210, 1420, 1500, 16);
      for (const px of [-30, 250, 530, 810, 1090]) x.fillRect(px - 19, 1240, 38, 280);
      x.save(); x.globalAlpha = 0.55; x.fillStyle = c.rim; x.fillRect(-210, 1289, 1500, 3); x.restore();
    },
    cahaya(c, d) { return d.jendelaMati || c === CAH.pagi ? [] : [{ x: 760 - 0.29 * 250 + 21, y: 1130, r: 150 }]; },
    baris: 1580, kabut: 1330, kunang: true
  };

  LAT.dalam_rumah = {
    statis(x, c, d) {
      x.fillStyle = G.gradLinear(x, 0, -240, 0, 1500, [[0, mix(c.atas, '#000000', 0.2)], [1, mix(c.tengah, c.bawah, 0.15)]]); x.fillRect(-210, -240, 1500, 2400);
      x.save(); x.globalAlpha = 0.4; x.fillStyle = INK; for (let px = -210; px < 1290; px += 74) x.fillRect(px, -240, 4, 1700); x.restore();
      x.fillStyle = G.gradLinear(x, 0, 1420, 0, 1920, [[0, mix(c.bawah, INK, 0.7)], [1, INK]]); x.fillRect(-210, 1420, 1500, 700);
      x.save(); x.globalAlpha = 0.45; x.strokeStyle = INK; x.lineWidth = 4; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(-210, 1440 + i * 70); x.lineTo(1290, 1440 + i * 70); x.stroke(); } x.restore();
      // jendela berbulan di kiri
      x.fillStyle = INK; x.fillRect(66, 500, 270, 460);
      x.fillStyle = G.gradLinear(x, 0, 520, 0, 940, [[0, '#2a3c6a'], [1, '#0c1430']]); x.fillRect(84, 518, 234, 424);
      x.fillStyle = INK; x.fillRect(197, 518, 8, 424); x.fillRect(84, 700, 234, 8); x.fillRect(50, 950, 300, 24);
      // dipan
      x.fillStyle = INK; x.fillRect(70, 1370, 590, 26); x.fillRect(80, 1396, 28, 96); x.fillRect(620, 1396, 28, 96); x.fillRect(60, 1210, 30, 190);
      x.fillStyle = mix(c.rim, INK, 0.72); x.fillRect(90, 1345, 560, 30);
      // meja + lampu teplok
      x.fillStyle = INK; x.fillRect(760, 1262, 220, 20); x.fillRect(780, 1282, 22, 240); x.fillRect(938, 1282, 22, 240);
      lampuGambar(x, 870, 1262, 0.9, INK, c, true);
    },
    cahaya(c, d) { return [{ x: 870, y: 1150, r: 980, k: 1.4 }]; },
    nyala: { x: 870, y: 1262 - 150 * 0.9, s: 0.9 }, baris: 1500, kabut: 0, debu: true, bed: 1345
  };

  LAT.pintu = {
    statis(x, c, d) {
      x.fillStyle = G.gradLinear(x, 0, -240, 0, 1500, [[0, mix(c.atas, '#000000', 0.3)], [1, mix(c.tengah, INK, 0.35)]]); x.fillRect(-210, -240, 1500, 2400);
      x.save(); x.globalAlpha = 0.42; x.fillStyle = INK; for (let px = -210; px < 1290; px += 80) x.fillRect(px, -240, 4, 1800); x.restore();
      x.fillStyle = INK; x.fillRect(-210, 1560, 1500, 700);
      // kusen & daun pintu
      x.fillStyle = INK; x.fillRect(262, 530, 556, 1040);
      x.fillStyle = mix(c.tengah, '#2a160b', 0.55); x.fillRect(290, 560, 500, 996);
      x.save(); x.globalAlpha = 0.6; x.fillStyle = INK; for (let k = 1; k < 6; k++) x.fillRect(290 + k * 83, 560, 5, 996); x.restore();
      x.fillStyle = mix(c.tengah, INK, 0.5); x.fillRect(290, 780, 500, 46); x.fillRect(290, 1340, 500, 46);
      x.fillStyle = '#0d0a0a'; x.fillRect(284, 700, 40, 26); x.fillRect(284, 1420, 40, 26);
      x.strokeStyle = '#0d0a0a'; x.lineWidth = 9; x.beginPath(); x.arc(724, 1130, 26, 0, 7); x.stroke();
      x.fillStyle = '#0d0a0a'; x.beginPath(); x.arc(724, 1040, 12, 0, 7); x.fill(); x.fillRect(720, 1040, 8, 40);
      // celah cahaya dari luar
      x.fillStyle = c.rim; x.globalAlpha = 0.9; x.fillRect(292, 1548, 496, 9); x.globalAlpha = 0.55; x.fillRect(288, 562, 4, 990); x.fillRect(788, 562, 4, 990); x.fillRect(292, 556, 496, 4); x.globalAlpha = 1;
    },
    cahaya(c, d) { return [{ x: 540, y: 1550, r: 520, k: 0.9 }]; },
    baris: 1560, kabut: 1500, debu: true
  };

  LAT.jalan = {
    statis(x, c, d) {
      langit(x, c);
      if (c.bulan) { bintang(x, 31); bulan(x, 540, 380, 100); }
      if (c.matahari) matahari(x, 540, 1080, c.rim);
      bukit(x, 1060, 50, mix(c.bawah, INK, 0.8), 15);
      barisPohon(x, 1110, 18, mix(c.bawah, INK, 0.92), 120);
      x.fillStyle = G.gradLinear(x, 0, 1080, 0, 1920, [[0, mix(c.bawah, c.tanah, 0.8)], [1, c.tanah]]); x.fillRect(-210, 1080, 1500, 1100);
      x.fillStyle = G.gradLinear(x, 0, 1080, 0, 1920, [[0, mix(c.bawah, c.tanah, 0.45)], [1, mix(c.bawah, c.tanah, 0.72)]]);
      x.beginPath(); x.moveTo(500, 1080); x.lineTo(590, 1080); x.lineTo(1200, 1980); x.lineTo(-120, 1980); x.closePath(); x.fill();
      pohon(x, 70, 1560, 1500, 22, 'rindang', INK); pohon(x, 1020, 1620, 1650, 26, 'rindang', INK);
      pohon(x, 360, 1180, 420, 27, 'kelapa', INK); pohon(x, 760, 1170, 380, 29, 'kelapa', INK);
      x.fillStyle = INK; x.fillRect(-210, 1900, 1500, 300);
    },
    cahaya(c, d) { return [{ x: 545, y: 1085, r: 260, k: 0.6 }]; },
    baris: 1750, kabut: 1200, kunang: true
  };

  LAT.pohon = {
    statis(x, c, d) {
      langit(x, c);
      if (c.bulan) { bintang(x, 41); bulan(x, 640, 520, 110); }
      if (c.matahari) matahari(x, 540, 1000, c.rim);
      bukit(x, 1180, 60, mix(c.bawah, INK, 0.8), 33);
      x.fillStyle = G.gradLinear(x, 0, 1330, 0, 1920, [[0, mix(c.bawah, c.tanah, 0.8)], [1, c.tanah]]); x.fillRect(-210, 1330, 1500, 800);
      const r = M.acak(77); x.fillStyle = INK; x.strokeStyle = INK; x.lineCap = 'round';
      x.beginPath(); x.moveTo(430, 1560); x.quadraticCurveTo(500, 1200, 470, 820); x.lineTo(640, 820); x.quadraticCurveTo(600, 1200, 690, 1560); x.closePath(); x.fill();
      for (let i = 0; i < 26; i++) { const a = r() * 6.28, dd = r() * 330; x.beginPath(); x.arc(540 + Math.cos(a) * dd * 1.5, 700 + Math.sin(a) * dd * 0.55, 110 + r() * 100, 0, 7); x.fill(); }
      for (let i = 0; i < 22; i++) { const px = 230 + r() * 640, yy = 780 + r() * 120, pj = 280 + r() * 640; x.lineWidth = 5 + r() * 7; x.beginPath(); x.moveTo(px, yy); x.bezierCurveTo(px + (r() - 0.5) * 50, yy + pj * 0.4, px + (r() - 0.5) * 60, yy + pj * 0.75, px + (r() - 0.5) * 30, Math.min(1560, yy + pj)); x.stroke(); }
      x.fillStyle = INK; x.fillRect(-210, 1560, 1500, 700);
    },
    cahaya(c, d) { return []; },
    baris: 1640, kabut: 1380, kunang: true
  };

  LAT.kuburan = {
    statis(x, c, d) {
      langit(x, c);
      if (c.bulan) { bintang(x, 51); bulan(x, 760, 360, 115); }
      if (c.matahari) matahari(x, 540, 1080, c.rim);
      bukit(x, 1150, 70, mix(c.bawah, INK, 0.8), 61);
      barisPohon(x, 1220, 63, mix(c.bawah, INK, 0.92), 90);
      x.fillStyle = G.gradLinear(x, 0, 1230, 0, 1920, [[0, mix(c.bawah, c.tanah, 0.8)], [1, c.tanah]]); x.fillRect(-210, 1230, 1500, 900);
      // pohon kamboja gundul
      x.strokeStyle = INK; x.lineCap = 'round'; x.lineWidth = 26; x.beginPath(); x.moveTo(170, 1450); x.quadraticCurveTo(140, 1100, 230, 860); x.stroke();
      const r = M.acak(88); for (let i = 0; i < 9; i++) { const bx = 190 + (r() - 0.3) * 80, by = 900 + r() * 400; x.lineWidth = 10; x.beginPath(); x.moveTo(bx, by); x.quadraticCurveTo(bx + (r() - 0.2) * 160, by - 70, bx + (r() - 0.1) * 260, by - 160 - r() * 90); x.stroke(); }
      // nisan dari belakang ke depan
      const nisan = [[820, 1290, 0.5], [300, 1320, 0.55], [1010, 1350, 0.7], [560, 1340, 0.6], [140, 1400, 0.85], [900, 1470, 1.0], [440, 1500, 1.1], [1060, 1600, 1.3], [210, 1620, 1.35]];
      nisan.forEach(([nx, ny, s]) => { x.fillStyle = INK; x.beginPath(); x.moveTo(nx - 55 * s, ny); x.lineTo(nx - 55 * s, ny - 130 * s); x.quadraticCurveTo(nx, ny - 215 * s, nx + 55 * s, ny - 130 * s); x.lineTo(nx + 55 * s, ny); x.closePath(); x.fill(); x.fillRect(nx - 80 * s, ny - 6 * s, 160 * s, 16 * s); });
      x.fillStyle = INK; x.fillRect(-210, 1900, 1500, 300);
    },
    cahaya(c, d) { return []; },
    baris: 1700, kabut: 1450, kunang: false
  };

  // ---------------------------------------------------------------- benda
  /** Lampu teplok: dasar kuningan, tabung kaca, sumbu. Api digambar terpisah (nyalaApi). */
  function lampuGambar(x, px, py, s, warna, c, tanpaApi) {
    x.save(); x.translate(px, py); x.scale(s, s); x.fillStyle = warna; x.strokeStyle = warna;
    x.beginPath(); x.moveTo(-50, 0); x.lineTo(-40, -22); x.lineTo(40, -22); x.lineTo(50, 0); x.closePath(); x.fill();
    x.beginPath(); x.ellipse(0, -52, 52, 40, 0, 0, 7); x.fill();
    x.fillRect(-18, -98, 36, 30);
    x.beginPath(); x.moveTo(-22, -96); x.quadraticCurveTo(-34, -150, -14, -188); x.lineTo(14, -188); x.quadraticCurveTo(34, -150, 22, -96); x.closePath(); x.lineWidth = 6; x.stroke();
    x.save(); x.globalAlpha = 0.18; x.fillStyle = '#ffd9a0'; x.fill(); x.restore();
    x.fillRect(-4, -108, 8, 16);
    x.restore();
  }
  function nyalaApi(ctx, px, py, s, t, besar = 1) {
    const f = 0.85 + 0.15 * M.derau(t * 9, 4) + 0.06 * M.derau(t * 31, 8);
    const sway = M.derau(t * 5, 2) * 4 * s * besar;
    ctx.save(); ctx.translate(px, py); ctx.scale(s * besar, s * besar * f);
    const g = G.gradLinear(ctx, 0, 0, 0, -64, [[0, '#ff9a2e'], [0.5, '#ffd36b'], [1, '#fff6d0']]);
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-18, -22, sway * 0.2, -62); ctx.quadraticCurveTo(20, -24, 0, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(0, -14, 5, 11, 0, 0, 7); ctx.fill();
    ctx.restore();
  }

  function kendi(ctx, px, py, s, c) {
    const bentuk = (col, a) => {
      ctx.fillStyle = col; ctx.globalAlpha = a;
      ctx.beginPath(); ctx.moveTo(-34, 0); ctx.bezierCurveTo(-92, -30, -96, -120, -40, -150); ctx.lineTo(-22, -190); ctx.lineTo(-30, -200); ctx.lineTo(30, -200); ctx.lineTo(22, -190); ctx.lineTo(40, -150); ctx.bezierCurveTo(96, -120, 92, -30, 34, 0); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(78, -86); ctx.quadraticCurveTo(128, -112, 136, -154); ctx.lineTo(116, -150); ctx.quadraticCurveTo(108, -110, 74, -66); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
    };
    ctx.save(); ctx.translate(px, py); ctx.scale(s, s);
    ctx.save(); ctx.translate(-4, -3); bentuk(c.rim, 0.75); ctx.restore();
    bentuk(INK, 1);
    ctx.globalAlpha = 0.35; ctx.strokeStyle = c.rim; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, -85, 52, 2.9, 3.7); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.restore();
  }

  function mata(ctx, px, py, s, t, warna, alpha = 1) {
    const kedip = Math.sin(t * 0.8) > 0.985 ? 0.15 : 1;
    ctx.save(); ctx.translate(px, py); ctx.scale(s, s * kedip); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = 'lighter';
    for (const sx of [-1, 1]) {
      const gg = G.gradRadial(ctx, sx * 46, 0, 4, 120, [[0, rgba(warna, 0.55)], [1, rgba(warna, 0)]]); ctx.fillStyle = gg; ctx.fillRect(sx * 46 - 120, -120, 240, 240);
    }
    ctx.globalCompositeOperation = 'source-over';
    for (const sx of [-1, 1]) {
      ctx.save(); ctx.translate(sx * 46, 0); ctx.rotate(-sx * 0.22);
      ctx.fillStyle = warna; ctx.beginPath(); ctx.moveTo(-26, 4); ctx.quadraticCurveTo(0, -20, 26, 2); ctx.quadraticCurveTo(0, 18, -26, 4); ctx.fill();
      ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(1, 2, 3.5, 11, 0, 0, 7); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function tangan(ctx, lt, dur, c) {
    const p = E.inOutS(clamp(lt / Math.max(2, dur), 0, 1)); const wx = lerp(980, 640, p), wy = lerp(1500, 1180, p) + Math.sin(lt * 1.3) * 6;
    const bentuk = (col, a) => {
      ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.lineWidth = 62; ctx.beginPath(); ctx.moveTo(1400, 1900); ctx.quadraticCurveTo(1150, 1650, wx, wy); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(wx - 28, wy - 14, 58, 46, -0.5, 0, 7); ctx.fill();
      [-0.9, -0.55, -0.2, 0.15, 0.5].forEach((a, i) => {
        const base = [wx - 62, wy - 40 + i * 14]; const l1 = 54 + (i === 2 ? 12 : 0) - (i === 0 ? 14 : 0); const ang = Math.PI + a * 0.55 + Math.sin(lt * 1.5 + i) * 0.04;
        const k = [base[0] + Math.cos(ang) * l1, base[1] + Math.sin(ang) * l1]; const e = [k[0] + Math.cos(ang - 0.5) * l1 * 0.85, k[1] + Math.sin(ang - 0.5) * l1 * 0.85 + 10];
        ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(base[0], base[1]); ctx.lineTo(k[0], k[1]); ctx.lineTo(e[0], e[1]); ctx.stroke();
      });
      ctx.globalAlpha = 1;
    };
    ctx.save(); ctx.translate(-4, -3); bentuk(c.rim, 0.7); ctx.restore(); bentuk(INK, 1);
  }

  function jejak(ctx, lt, c) {
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = clamp((lt - 0.5 - i * 0.65) / 0.5, 0, 1); if (a <= 0) continue;
      const u = i / (n - 1), px = lerp(250, 790, u) + (i % 2 ? 26 : -26), py = lerp(1830, 1490, u), s = lerp(1.15, 0.55, u);
      ctx.save(); ctx.translate(px, py); ctx.rotate(0.9 + (i % 2 ? 0.12 : -0.12)); ctx.scale(s, s); ctx.globalAlpha = a * 0.7;
      ctx.fillStyle = mix(c.rim, INK, 0.55); ctx.beginPath(); ctx.ellipse(0, 0, 30, 58, 0, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 70, 22, 18, 0, 0, 7); ctx.fill();
      ctx.globalAlpha = a * 0.35; ctx.fillStyle = c.rim; ctx.beginPath(); ctx.ellipse(-8, -14, 9, 26, 0, 0, 7); ctx.fill();
      ctx.restore();
    }
  }

  function kaki(ctx, lt, c) {
    ctx.save(); ctx.fillStyle = INK; const g = 0.6 + 0.4 * Math.min(1, lt / 0.8);
    ctx.globalAlpha = g;
    for (const dx of [-58, 36]) { ctx.beginPath(); ctx.ellipse(500 + dx, 1553, 38, 8, 0, 0, 7); ctx.fill(); ctx.fillRect(500 + dx - 24, 1546, 48, 12); }
    ctx.restore();
  }

  // ---------------------------------------------------------------- tokoh
  function lengan(x, ax, ay, a1, l1, a2, l2, w1, w2) {
    const kx = ax + Math.sin(a1) * l1, ky = ay + Math.cos(a1) * l1, ex = kx + Math.sin(a2) * l2, ey = ky + Math.cos(a2) * l2;
    x.lineWidth = w1; x.beginPath(); x.moveTo(ax, ay); x.lineTo(kx, ky); x.stroke();
    x.lineWidth = w2; x.beginPath(); x.moveTo(kx, ky); x.lineTo(ex, ey); x.stroke();
    return { kx, ky, ex, ey };
  }

  const JENIS = {
    anak: { k: 0.62, kepala: 40, kain: false, sarung: false },
    ibu: { k: 1, kepala: 41, kain: true, sanggul: true },
    nenek: { k: 0.93, kepala: 40, kain: true, sanggul: true, bungkuk: 0.3, tongkat: true },
    bapak: { k: 1.04, kepala: 43, sarung: true },
    kakek: { k: 0.96, kepala: 41, sarung: true, bungkuk: 0.28, tongkat: true },
    warga: { k: 1, kepala: 42 },
    sosok: { k: 1.38, kepala: 34, kepalaY: 52, lengan: 1.55, kurus: true, sosok: true }
  };

  /** Satu tokoh manusia (sudut pandang samping 3/4). Titik asal = telapak kaki, menghadap +x. */
  function manusia(x, col, o, t) {
    const J = JENIS[o.jenis] || JENIS.warga; const k = J.k;
    const paha = 120 * k, betis = 118 * k, badan = 172 * k, atas = 92 * k * (J.lengan || 1), bawah = 88 * k * (J.lengan || 1);
    const lw = (J.kurus ? 22 : 34) * (0.7 + 0.3 * k), bw = (J.kurus ? 17 : 26) * (0.7 + 0.3 * k);
    const pose = o.poseAktif || 'berdiri'; const nafas = Math.sin(t * 1.7) * 0.012;
    x.strokeStyle = col; x.fillStyle = col; x.lineCap = 'round'; x.lineJoin = 'round';

    if (pose === 'berbaring') {
      const kb = k * 1.0;
      x.beginPath(); x.ellipse(-190 * kb, -52 * kb, 30 * kb, 22 * kb, 0, 0, 7); x.fill();
      x.beginPath(); x.arc(-176 * kb, -78 * kb, J.kepala * kb, 0, 7); x.fill();
      x.beginPath(); x.moveTo(-150 * kb, -30 * kb); x.quadraticCurveTo(-60 * kb, -(100 + nafas * 900) * kb, 60 * kb, -(86 + nafas * 700) * kb); x.quadraticCurveTo(200 * kb, -(80 + nafas * 500) * kb, 270 * kb, -22 * kb); x.lineTo(270 * kb, 0); x.lineTo(-150 * kb, 0); x.closePath(); x.fill();
      return;
    }
    if (pose === 'selimut') {
      const gl = Math.sin(t * 11) * 1.6;
      x.beginPath(); x.moveTo(-122 * k + gl, 0); x.bezierCurveTo(-130 * k, -150 * k, -70 * k, -222 * k, 0, -228 * k); x.bezierCurveTo(70 * k, -222 * k, 130 * k, -150 * k, 122 * k + gl, 0); x.closePath(); x.fill();
      x.beginPath(); x.arc(8 + gl, -262 * k, J.kepala * k * 1.15, 0, 7); x.fill();
      return;
    }

    let lean = (J.bungkuk || 0) + nafas, hipY = -(paha + betis) * 0.985, legs, arms, tilt = 0, dudukBawah = false;
    switch (pose) {
      case 'duduk': hipY = -betis * 1.0; legs = [[1.52, 0.05], [1.5, 0.08]]; arms = [[0.1, 0.5], [0.0, 0.4]]; dudukBawah = true; break;
      case 'bersila': hipY = -52 * k; lean = nafas; legs = null; arms = [[0.15, 0.5], [0.05, 0.45]]; dudukBawah = true; break;
      case 'menunjuk': legs = [[0.05, 0.05], [-0.05, -0.05]]; arms = [[1.52, 1.56], [-0.05, 0.1]]; lean += 0.05; break;
      case 'membungkuk': lean = Math.max(lean, 0.5); legs = [[0.1, 0.12], [-0.1, -0.05]]; arms = [[0.55, 0.3], [0.15, 0.2]]; tilt = 0.25; break;
      case 'jalan': {
        const ph = t * 4.4, sw = Math.sin(ph) * 0.52, sw2 = Math.sin(ph + Math.PI) * 0.52;
        legs = [[sw, sw - Math.max(0, Math.cos(ph)) * 0.45], [sw2, sw2 - Math.max(0, Math.cos(ph + Math.PI)) * 0.45]];
        arms = [[-sw * 0.7, -sw * 0.7 + 0.3], [-sw2 * 0.7, -sw2 * 0.7 + 0.3]]; hipY += Math.abs(Math.sin(ph)) * -7; lean += 0.05; break;
      }
      case 'mengintip': lean = 0.35; legs = [[0.12, 0.12], [-0.1, -0.05]]; arms = [[0.4, 0.9], [0.1, 0.3]]; tilt = 0.2; break;
      default: legs = [[0.04, 0.04], [-0.05, -0.05]]; arms = [[0.12, 0.2], [-0.08, -0.02]];
    }

    const hx = 0, hy = hipY;
    const sx = hx + Math.sin(lean) * badan, sy = hy - Math.cos(lean) * badan;
    const nx = Math.cos(lean), ny = Math.sin(lean);
    const hw = (J.kurus ? 22 : 36) * Math.max(k, 0.8), sw = (J.kurus ? 28 : 46) * Math.max(k, 0.82);

    if (pose === 'duduk') { x.fillRect(-58 * k, hipY + 8, 138 * k, 16); x.fillRect(-44 * k, hipY + 8, 14, -hipY); x.fillRect(52 * k, hipY + 8, 14, -hipY); }
    // kaki
    if (legs) { legs.forEach((l, i) => lengan(x, hx + (i ? 10 : -8) * k, hy, l[0], paha, l[1], betis, lw, lw * 0.82)); }
    else { x.beginPath(); x.ellipse(0, -30 * k, 124 * k, 34 * k, 0, 0, 7); x.fill(); }
    // badan
    x.beginPath(); x.moveTo(sx - nx * sw, sy - ny * sw); x.quadraticCurveTo(sx + nx * 6, sy - 14 * k, sx + nx * sw, sy + ny * sw);
    x.lineTo(hx + hw, hy); x.lineTo(hx - hw, hy); x.closePath(); x.fill();
    // kain / sarung
    if (J.kain || J.sarung) {
      const hem = J.kain ? (dudukBawah ? -30 * k : -18 * k) : -(betis * 0.55 + 14 * k); const gelombang = Math.sin(t * 1.6) * 3;
      x.beginPath(); x.moveTo(hx - hw - 2, hy - 4);
      if (dudukBawah) { x.lineTo(hx - hw - 20, -26 * k); x.lineTo(hx + 90 * k, -34 * k); x.lineTo(hx + hw + 4, hy - 4); }
      else { x.quadraticCurveTo(hx - hw - 22, (hy + hem) / 2, hx - hw - 26 + gelombang, hem); x.lineTo(hx + hw + 26 + gelombang, hem); x.quadraticCurveTo(hx + hw + 22, (hy + hem) / 2, hx + hw + 2, hy - 4); }
      x.closePath(); x.fill();
    }
    // leher & kepala
    const kr = J.kepala * (o.jenis === 'anak' ? 1 : 1), kry = J.kepalaY || kr;
    const lehr = 20 * k, ha = lean * 0.7 + tilt * 0.4;
    const kx = sx + Math.sin(ha) * (lehr + kry), ky = sy - Math.cos(ha) * (lehr + kry);
    x.lineWidth = 20 * k; x.beginPath(); x.moveTo(sx, sy + 4); x.lineTo(kx, ky); x.stroke();
    x.beginPath(); x.ellipse(kx, ky, kr, kry, ha, 0, 7); x.fill();
    if (J.sanggul) { x.beginPath(); x.arc(kx - kr * 0.85, ky - kr * 0.35, kr * 0.5, 0, 7); x.fill(); }
    // lengan
    arms.forEach((a, i) => {
      const ax = sx + nx * sw * (i ? 0.45 : -0.45), ay = sy + ny * sw * (i ? 0.45 : -0.45) + 6;
      const L = lengan(x, ax, ay, a[0] + lean * 0.3, atas, a[1] + lean * 0.3, bawah, bw, bw * 0.85);
      if (J.sosok) { for (let f = -2; f <= 2; f++) { x.lineWidth = 5; x.beginPath(); x.moveTo(L.ex, L.ey); x.lineTo(L.ex + f * 9, L.ey + 54); x.stroke(); } }
      if (J.tongkat && i === 1) { x.lineWidth = 9; x.beginPath(); x.moveTo(L.ex, L.ey); x.lineTo(L.ex + 26 * k, 0); x.stroke(); }
    });
    return { kepala: { x: kx, y: ky }, mataAda: !!J.sosok };
  }

  function pocong(ctx, t, c) {
    const lompat = Math.abs(Math.sin(t * 2.3)), naik = lompat * 78;
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(0, 4, 78 * (1 - lompat * 0.35), 16 * (1 - lompat * 0.3), 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(0, -naik); ctx.rotate(Math.sin(t * 2.3 + 1) * 0.03);
    const g = ctx.createLinearGradient(-86, 0, 86, 0); g.addColorStop(0, '#ece6d3'); g.addColorStop(0.55, '#c8c1ab'); g.addColorStop(1, '#6f6b5d');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(-34, -38); ctx.bezierCurveTo(-80, -150, -88, -330, -68, -430); ctx.bezierCurveTo(-62, -522, -52, -548, 0, -556);
    ctx.bezierCurveTo(52, -548, 62, -522, 68, -430); ctx.bezierCurveTo(88, -330, 80, -150, 34, -38); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-15, -551); ctx.lineTo(-30, -606); ctx.quadraticCurveTo(-6, -584, 2, -594); ctx.quadraticCurveTo(14, -580, 30, -604); ctx.lineTo(15, -551); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-34, -38); ctx.lineTo(-58, -4); ctx.lineTo(-18, -22); ctx.lineTo(2, 0); ctx.lineTo(20, -22); ctx.lineTo(58, -4); ctx.lineTo(34, -38); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(48,44,36,.8)'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (const [yy, w] of [[-512, 54], [-300, 76], [-78, 46]]) { ctx.beginPath(); ctx.moveTo(-w, yy); ctx.quadraticCurveTo(0, yy + 16, w, yy); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(0,0,0,.13)'; ctx.lineWidth = 5; for (const dx of [-36, 8, 40]) { ctx.beginPath(); ctx.moveTo(dx, -420); ctx.quadraticCurveTo(dx + 12, -250, dx - 6, -100); ctx.stroke(); }
    ctx.fillStyle = '#0d0b09'; ctx.beginPath(); ctx.ellipse(0, -468, 34, 46, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#000'; for (const sx of [-14, 14]) { ctx.beginPath(); ctx.ellipse(sx, -480, 9, 12, 0, 0, 7); ctx.fill(); }
    ctx.globalCompositeOperation = 'lighter'; const gl = 0.55 + 0.45 * Math.sin(t * 2.1);
    for (const sx of [-14, 14]) { ctx.fillStyle = `rgba(255,70,50,${0.5 * gl})`; ctx.beginPath(); ctx.arc(sx, -480, 5.5, 0, 7); ctx.fill(); }
    ctx.restore();
  }

  function kuntilanak(ctx, t, c) {
    const apung = -30 + Math.sin(t * 1.3) * 14, miring = 0.1 + Math.sin(t * 0.8) * 0.04;
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 4, 90, 14, 0, 0, 7); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(0, apung);
    const g = ctx.createLinearGradient(0, -480, 0, 0); g.addColorStop(0, '#f0ebdf'); g.addColorStop(1, '#a9a290');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-48, -470); ctx.lineTo(48, -470); ctx.quadraticCurveTo(44, -330, 46, -290);
    for (let i = 0; i <= 10; i++) { const px = 130 - i * 26; ctx.lineTo(px, -26 + Math.sin(i * 1.7 + t * 2.1) * 15 + (i % 2 ? 12 : 0)); }
    ctx.quadraticCurveTo(-44, -330, -48, -470); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.12)'; ctx.lineWidth = 5; for (const dx of [-60, -22, 20, 62]) { ctx.beginPath(); ctx.moveTo(dx * 0.4, -300); ctx.quadraticCurveTo(dx, -160, dx * 1.5 + Math.sin(t * 2 + dx) * 6, -40); ctx.stroke(); }
    ctx.strokeStyle = '#d9d3c4'; ctx.lineCap = 'round'; ctx.lineWidth = 17;
    for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sx * 44, -458); ctx.quadraticCurveTo(sx * 74, -370, sx * 64 + Math.sin(t * 1.2) * 6, -262); ctx.stroke(); ctx.lineWidth = 5; for (let f = -2; f <= 2; f++) { ctx.beginPath(); ctx.moveTo(sx * 64, -262); ctx.lineTo(sx * 64 + f * 6, -214); ctx.stroke(); } ctx.lineWidth = 17; }
    ctx.save(); ctx.translate(0, -470); ctx.rotate(miring);
    ctx.fillStyle = '#d6d0c0'; ctx.beginPath(); ctx.ellipse(0, -52, 36, 44, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#050407';
    ctx.beginPath(); ctx.moveTo(-46, -64); ctx.quadraticCurveTo(-50, -118, 0, -112); ctx.quadraticCurveTo(52, -118, 48, -60); ctx.lineTo(70, 150 + Math.sin(t * 1.4) * 10); ctx.lineTo(-84, 150 + Math.sin(t * 1.4 + 1) * 10); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, -48, 44, 52, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#050407'; ctx.lineWidth = 6; for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 12, 20); ctx.quadraticCurveTo(i * 14 + Math.sin(t * 1.5 + i) * 10, 100, i * 16 + Math.sin(t * 1.8 + i * 2) * 14, 190 + Math.abs(i) * -6); ctx.stroke(); }
    ctx.globalCompositeOperation = 'lighter'; const gl = 0.5 + 0.5 * Math.sin(t * 1.9);
    ctx.fillStyle = `rgba(255,60,40,${0.55 * gl})`; ctx.beginPath(); ctx.arc(8, -52, 5, 0, 7); ctx.fill();
    ctx.restore(); ctx.restore();
  }

  function bayanganTanah(ctx, w) { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(0, 6, w, 14, 0, 0, 7); ctx.fill(); ctx.restore(); }

  /** Gambar satu tokoh pada posisi layar. */
  function gambarTokoh(ctx, tk, d, env, c, lat) {
    const lt = env.lt, dur = env.dur || 8, t = env.t + (tk.i || 0) * 1.3;
    const shot = d.shot || 'sedang'; const skala0 = tk.skala || (shot === 'lebar' ? 0.88 : shot === 'dekat' ? 1.7 : 1.28);
    const g = tk.gerak && Math.abs((tk.gerak.ke || 0) - (tk.gerak.dari || 0)) > 0.01 ? tk.gerak : null;
    const px = (g ? lerp(g.dari, g.ke, E.inOutS(clamp(lt / dur, 0, 1))) : tk.x) * 1080;
    const jenis = tk.jenis; let y = tk.y || lat.baris;
    if (!tk.y && shot === 'dekat') y += 150;
    if (tk.pose === 'berbaring' && lat.bed && !tk.y) y = lat.bed;
    const masuk = E.outC(clamp((lt - 0.2) / 1.4, 0, 1));
    ctx.save(); ctx.translate(px, y); ctx.globalAlpha = masuk;
    const hadapAkhir = g ? (g.ke < g.dari ? -1 : 1) : (tk.hadap === 'kiri' ? -1 : 1);
    ctx.scale(skala0 * hadapAkhir, skala0);
    if (jenis === 'pocong') { pocong(ctx, t, c); }
    else if (jenis === 'kuntilanak') { kuntilanak(ctx, t, c); }
    else {
      const pose = (tk.pose2 && lt > dur * (tk.ganti || 0.5)) ? tk.pose2 : (g ? 'jalan' : tk.pose);
      const o = { jenis, poseAktif: pose };
      bayanganTanah(ctx, 70 * (JENIS[jenis] || JENIS.warga).k + 20);
      ctx.save(); ctx.translate(-3, -2.5); ctx.globalAlpha = masuk * 0.8; manusia(ctx, c.rim, o, t); ctx.restore();
      const info = manusia(ctx, INK, o, t);
      if (info && info.mataAda) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = 0.7 + 0.3 * Math.sin(t * 3.1) * (Math.sin(t * 0.7) > 0.95 ? 0 : 1);
        for (const dx of [-11, 11]) { ctx.fillStyle = G.gradRadial(ctx, info.kepala.x + dx + 6, info.kepala.y - 4, 1, 22, [[0, `rgba(255,255,255,${0.95 * gl})`], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(info.kepala.x + dx - 20, info.kepala.y - 28, 52, 52); }
        ctx.restore();
      }
    }
    ctx.restore();
    return { x: px, y, skala: skala0 };
  }

  // ---------------------------------------------------------------- lapisan dinamis
  function cahayaDinamis(ctx, list, env, c, nyala) {
    const t = env.t;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    list.forEach((l, i) => {
      const f = 0.82 + 0.18 * M.derau(t * 7 + i * 3, 5 + i) + 0.07 * M.derau(t * 29, 9);
      const w = l.warna || (c.rim); const a = 0.42 * (l.k || 1) * f;
      ctx.fillStyle = G.gradRadial(ctx, l.x, l.y, 4, l.r, [[0, rgba(w, a)], [0.4, rgba(w, a * 0.38)], [1, rgba(w, 0)]]);
      ctx.fillRect(l.x - l.r, l.y - l.r, l.r * 2, l.r * 2);
    });
    ctx.restore();
    if (nyala) nyalaApi(ctx, nyala.x, nyala.y, nyala.s, t);
  }

  function kabut(ctx, env, y0, c, kuat = 1) {
    if (!y0) return; const t = env.t; const w = hex(c.rim).map((v) => Math.round(lerp(v, 255, 0.35))).join(','); ctx.save();
    for (let i = 0; i < 6; i++) {
      const px = ((i * 330 + t * (14 + i * 3)) % 1700) - 300, py = y0 + Math.sin(t * 0.25 + i * 1.7) * 28 + (i % 3) * 36, r = 360 + (i % 3) * 90;
      ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.42);
      ctx.fillStyle = G.gradRadial(ctx, 0, 0, 10, r, [[0, `rgba(${w},${0.1 * kuat})`], [1, `rgba(${w},0)`]]);
      ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore();
    }
    ctx.restore();
  }

  function partikel(ctx, env, c, jenis, dekat) {
    const r = M.acak(404); const t = env.t; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const n = jenis === 'kunang' ? 14 : 22;
    for (let i = 0; i < n; i++) {
      const bx = r() * 1080, by = jenis === 'kunang' ? 1150 + r() * 650 : 700 + r() * 800, fz = 0.1 + r() * 0.3;
      const px = bx + Math.sin(t * fz + i) * 70 + Math.sin(t * fz * 2.3 + i * 2) * 25, py = by + Math.cos(t * fz * 0.8 + i * 1.3) * 55 - (jenis === 'debu' ? (t * 6 + i * 30) % 160 : 0);
      const kedip = jenis === 'kunang' ? Math.max(0, Math.sin(t * (0.9 + r()) + i * 2.4)) : 0.35 + 0.25 * Math.sin(t * 0.6 + i);
      const rd = jenis === 'kunang' ? 4 : 2.2; const w = jenis === 'kunang' ? '#d6ff7a' : c.rim;
      ctx.fillStyle = G.gradRadial(ctx, px, py, 0.5, rd * 5, [[0, rgba(w, 0.9 * kedip)], [1, rgba(w, 0)]]); ctx.fillRect(px - rd * 5, py - rd * 5, rd * 10, rd * 10);
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------- templat adegan
  const objekDaftar = (d) => (Array.isArray(d.objek) ? d.objek : d.objek ? [d.objek] : []);

  A.bayang = {
    fokus(env, d) {
      const lat = LAT[d.latar] || LAT.kampung; const lt = env.lt, dur = Math.max(2, env.dur || 8); const p = E.inOutS(clamp(lt / dur, 0, 1));
      const shot = d.shot || 'sedang'; const tks = d.tokoh || []; const obj = objekDaftar(d);
      let fx = 540, fy = 960;
      if (tks.length) {
        const rata = tks.reduce((a, b) => a + (b.x || 0.5), 0) / tks.length; fx = lerp(540, rata * 1080, 0.85);
        fy = shot === 'dekat' ? (lat.baris + 150 - 420 * (tks[0].skala || 1.7)) : lerp(960, lat.baris - 380, 0.6);
      } else if (obj.length) { fy = 1130; if (obj.includes('kendi')) { fx = d.kx || 760; fy = 1180; } if (obj.includes('mata')) { const mp = d.mata || (d.latar === 'pintu' ? [724, 1042] : [540, 1040]); fx = mp[0]; fy = mp[1]; } }
      fx = clamp(fx, 540 - 260, 540 + 260); fy = clamp(fy, 960 - 260, 960 + 260);
      const akhir = shot === 'dekat' ? (obj.includes('mata') ? 1.9 : 1.55) : shot === 'lebar' ? 1.08 : 1.2;
      const s = d.tarik ? lerp(akhir, 1.0, p) : lerp(1.0, akhir, p); const q = clamp((s - 1) / (akhir - 1), 0, 1);
      return { x: lerp(540, fx, q), y: lerp(960, fy, q), s };
    },
    gambar(ctx, d, env) {
      const c = CAH[d.cahaya] || CAH.bulan; const lat = LAT[d.latar] || LAT.kampung; const lt = env.lt;
      const dc = Object.assign({}, d);
      lapisStatis(ctx, env, `${d.latar || 'kampung'}|${d.cahaya || 'bulan'}|${d.jendelaMati ? 1 : 0}`, (x) => lat.statis(x, c, dc));
      cahayaDinamis(ctx, lat.cahaya(c, dc), env, c, lat.nyala);
      const objs = objekDaftar(d);
      if (objs.includes('lampu')) { lampuGambar(ctx, d.lx || 540, d.ly || 1330, 2.1, INK, c); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = G.gradRadial(ctx, d.lx || 540, (d.ly || 1330) - 250, 4, 700, [[0, rgba(c.rim, 0.4)], [1, rgba(c.rim, 0)]]); ctx.fillRect(-200, 400, 1500, 1300); ctx.restore(); nyalaApi(ctx, d.lx || 540, (d.ly || 1330) - 200 * 1.0, 2.1, env.t); }
      if (objs.includes('kendi')) kendi(ctx, d.kx || 760, d.ky || 1292, d.ks || 1.5, c);
      if (objs.includes('jejak')) jejak(ctx, lt, c);
      [...(d.tokoh || [])].map((tk, i) => Object.assign({ i }, tk)).sort((a, b) => (a.y || lat.baris) - (b.y || lat.baris)).forEach((tk) => gambarTokoh(ctx, tk, d, env, c, lat));
      if (objs.includes('tangan')) tangan(ctx, lt, env.dur, c);
      if (objs.includes('kaki')) kaki(ctx, lt, c);
      if (lat.kabut) kabut(ctx, env, lat.kabut, c, d.kabut ?? 1);
      if (lat.kunang) partikel(ctx, env, c, 'kunang'); else if (lat.debu) partikel(ctx, env, c, 'debu');
      // vinyet gelap menekan tepi layar (fokus ke cahaya)
      ctx.save(); const pusat = lat.nyala ? [lat.nyala.x, lat.nyala.y] : [540, 1000];
      ctx.fillStyle = G.gradRadial(ctx, pusat[0], pusat[1], 280, 1500, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.62)']]); ctx.fillRect(-300, -300, 1680, 2520); ctx.restore();
      if (objs.includes('mata')) { const mp = d.mata || (d.latar === 'pintu' ? [724, 1042, 0.3] : [540, 1040, 1.1]); mata(ctx, mp[0], mp[1], mp[2], env.t, d.warnaMata || (c === CAH.lampu || c === CAH.senja ? '#ffd86b' : '#ff4a3a'), E.outC(clamp((lt - 0.8) / 1.5, 0, 1))); }
      // lebur masuk dari hitam (adegan pertama) dan keluar ke hitam (adegan terakhir)
      const ads = env.story.adegan; const i = env.ad._i;
      if (i === 0 && lt < 1.6) { ctx.save(); ctx.fillStyle = `rgba(0,0,0,${1 - E.outC(lt / 1.6)})`; ctx.fillRect(-300, -300, 1680, 2520); ctx.restore(); }
      if (i === ads.length - 1) { const k = inv(env.dur - 1.7, env.dur, lt); if (k > 0) { ctx.save(); ctx.fillStyle = `rgba(0,0,0,${k})`; ctx.fillRect(-300, -300, 1680, 2520); ctx.restore(); } }
    }
  };

  // ---------------------------------------------------------------- daftar nilai yang sah (dipakai storyboard)
  M.BAYANG = {
    LATAR: Object.keys(LAT), CAHAYA: Object.keys(CAH),
    JENIS: ['anak', 'ibu', 'nenek', 'bapak', 'kakek', 'warga', 'sosok', 'pocong', 'kuntilanak'],
    POSE: ['berdiri', 'duduk', 'bersila', 'berbaring', 'selimut', 'menunjuk', 'membungkuk', 'jalan', 'mengintip'],
    OBJEK: ['lampu', 'kendi', 'mata', 'tangan', 'jejak', 'kaki'],
    SHOT: ['lebar', 'sedang', 'dekat']
  };
  M.DAFTAR_ADEGAN = Object.keys(A);
  if (typeof module === 'object' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
