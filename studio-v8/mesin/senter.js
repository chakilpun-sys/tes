/**
 * Studio v8 — mesin/senter.js
 * Gaya "Senter": layar nyaris gelap total. Penonton memegang senter: lingkaran cahaya bergerak pelan dan
 * menyingkap gambar goresan tinta di atas kertas lusuh. Garis sengaja "bergetar" seperti sketsa tangan.
 * Tidak ada tokoh sebagai wajah; semua dilihat dari mata "aku".
 *
 * Data adegan (d): { cahaya: hangat|dingin|merah, shot: lebar|sedang|dekat, sorot: menyapu|tahan|mendekat,
 *                    kedip: bool, benda:[{jenis, x, y, skala, simpul, pasang, turun, getar, ...}], bunyiLatar:[...] }
 */
(function (root) {
  'use strict';
  const M = root.MESIN; const G = M.g; const E = M.ease; const { clamp, lerp, inv } = M; const A = M.ADEGAN;
  const INK = '#1a1410';
  const AMBIEN = 0.09; // terang gambar di luar sorot (riset: 5-12%)
  const OX = 210, OY = 240; // lapisan kerja 1500x2400, titik asal layar ada di (OX,OY)

  const TINT = { hangat: '#ffe3b0', dingin: '#bcd0ff', merah: '#ff8f7c' };
  const GLOW = { hangat: [255, 214, 140], dingin: [170, 195, 255], merah: [255, 110, 90] };

  // ---------------------------------------------------------------- pena tinta (garis bergetar)
  const hsh = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
  const jt = (P, i, a) => (hsh(P.seed, i) - 0.5) * 2 * (a === undefined ? P.amp : a);
  function jalur(P, pts, tutup, geser = 0) {
    const c = P.c; c.beginPath();
    pts.forEach((p, i) => { const x = p[0] + jt(P, i * 2 + geser), y = p[1] + jt(P, i * 2 + 1 + geser); if (!i) c.moveTo(x, y); else c.lineTo(x, y); });
    if (tutup) c.closePath();
  }
  function gar(P, pts, o = {}) {
    const c = P.c; c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = o.warna || INK;
    for (let k = 0; k < 2; k++) { c.lineWidth = (o.w || 6) * (k ? 0.5 : 1); c.globalAlpha = k ? 0.65 : 1; jalur(P, pts, o.tutup, k * 41); c.stroke(); }
    c.restore();
  }
  function isi(P, pts, warna, a = 1) { const c = P.c; c.save(); jalur(P, pts, true); c.globalAlpha = a; c.fillStyle = warna; c.fill(); c.restore(); }
  function arsir(P, pts, o = {}) {
    const c = P.c; c.save(); jalur(P, pts, true); c.clip();
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; pts.forEach((p) => { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    const R = Math.hypot(x1 - x0, y1 - y0); c.translate((x0 + x1) / 2, (y0 + y1) / 2); c.rotate(o.sudut === undefined ? -0.8 : o.sudut);
    c.strokeStyle = o.warna || INK; c.globalAlpha = o.a || 0.5; c.lineWidth = o.w || 3; c.lineCap = 'round';
    const g = o.gap || 14; for (let y = -R / 2; y < R / 2; y += g) { c.beginPath(); c.moveTo(-R / 2, y + jt(P, y, 2)); c.lineTo(R / 2, y + jt(P, y + 9, 2)); c.stroke(); }
    c.restore();
  }
  const bulat = (cx, cy, rx, ry, n = 18, rot = 0) => { const a = []; for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; const x = Math.cos(t) * rx, y = Math.sin(t) * ry; a.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]); } return a; };
  const kotak = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const putar = (pts, a, cx = 0, cy = 0) => pts.map(([x, y]) => [cx + (x - cx) * Math.cos(a) - (y - cy) * Math.sin(a), cy + (x - cx) * Math.sin(a) + (y - cy) * Math.cos(a)]);

  // ---------------------------------------------------------------- daftar benda (koordinat lokal, tinggi sekitar 500)
  const OBJ = {
    pintu(P, t, o) {
      const w = 360, h = 640; const d = kotak(-w / 2, -h / 2, w, h);
      if (o && o.buka) { // terbuka sedikit: celah gelap di kanan, daun pintu menyempit ke dalam
        const c = 86 + 10 * Math.sin(t * 0.7); isi(P, d, '#0b0908'); gar(P, d, { tutup: true, w: 11 }); const xr = w / 2 - c;
        const q = [[-w / 2, -h / 2], [xr, -h / 2 + 34], [xr, h / 2 - 34], [-w / 2, h / 2]]; isi(P, q, '#a98456'); arsir(P, q, { gap: 13, sudut: 1.57, a: 0.35 }); gar(P, q, { tutup: true, w: 9 });
        for (const f of [0.36, 0.68]) { const x = -w / 2 + (xr + w / 2) * f; gar(P, [[x, -h / 2 + 34 * f], [x, h / 2 - 34 * f]], { w: 4 }); }
        for (const y of [-190, 190]) gar(P, [[-w / 2, y], [xr, y * 0.9]], { w: 10 }); gar(P, bulat(xr - 34, 28, 15, 17, 12), { w: 6 }); return;
      }
      isi(P, d, '#a98456'); arsir(P, d, { gap: 13, sudut: 1.57, a: 0.35 });
      gar(P, d, { tutup: true, w: 9 }); for (const x of [-60, 60]) gar(P, [[x, -h / 2], [x, h / 2]], { w: 4 });
      gar(P, [[-w / 2, -190], [w / 2, -190]], { w: 11 }); gar(P, [[-w / 2, 190], [w / 2, 190]], { w: 11 });
      gar(P, bulat(122, 30, 17, 17, 12), { w: 6 }); gar(P, [[122, 47], [122, 78]], { w: 6 });
      isi(P, kotak(-w / 2 + 8, h / 2 - 15, w - 16, 9), '#fff0c2');
    },
    gagang(P, t, o) {
      isi(P, kotak(-140, -230, 280, 460), '#a98456'); gar(P, kotak(-140, -230, 280, 460), { tutup: true, w: 8 });
      const a = o.turun === false ? 0 : Math.max(0, Math.sin(t * 1.3)) * 0.55;
      const tuas = putar([[-40, -20], [250, -20], [270, 0], [250, 20], [-40, 20]], a, -40, 0);
      isi(P, tuas, '#d6a94a'); gar(P, tuas, { tutup: true, w: 8 }); isi(P, bulat(-40, 0, 52, 52, 16), '#c79a3c'); gar(P, bulat(-40, 0, 52, 52, 16), { tutup: true, w: 8 });
      isi(P, bulat(-40, 0, 14, 14, 10), INK);
    },
    kendi(P) {
      const b = [[-42, -236], [-58, -200], [-66, -160], [-136, -70], [-156, 40], [-124, 150], [-62, 218], [62, 218], [124, 150], [156, 40], [136, -70], [66, -160], [58, -200], [42, -236]];
      isi(P, b, '#b4744a'); arsir(P, b, { gap: 12, a: 0.4 }); gar(P, b, { tutup: true, w: 9 }); gar(P, bulat(0, -238, 54, 15, 16), { tutup: true, w: 7 });
      gar(P, [[-110, -10], [-70, 40], [-20, 60]], { w: 4, warna: INK });
    },
    tali(P, t, o) {
      const n = Math.max(1, Math.min(12, Number(o.simpul) || 7)); const pts = []; const sway = (y) => 12 * Math.sin(t * 0.9 + y * 0.012) * ((y + 330) / 640);
      for (let i = 0; i <= 18; i++) { const y = -330 + (i / 18) * 640; pts.push([sway(y), y]); }
      gar(P, pts, { w: 12, warna: '#5d4a32' }); gar(P, pts.map(([x, y]) => [x + 5, y]), { w: 3, warna: '#2b2016' });
      for (let i = 0; i < n; i++) { const y = -250 + (i + 0.5) * (520 / n); const x = sway(y); isi(P, bulat(x, y, 26, 20, 12), '#6e5a3b'); gar(P, bulat(x, y, 26, 20, 12), { tutup: true, w: 5 }); gar(P, [[x - 22, y - 8], [x + 22, y + 8]], { w: 3 }); }
    },
    jam(P, t, o) {
      isi(P, bulat(0, 0, 178, 178, 24), '#efe4cb'); gar(P, bulat(0, 0, 178, 178, 24), { tutup: true, w: 11 }); gar(P, bulat(0, 0, 150, 150, 24), { tutup: true, w: 3 });
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; gar(P, [[Math.sin(a) * 128, -Math.cos(a) * 128], [Math.sin(a) * 148, -Math.cos(a) * 148]], { w: 5 }); }
      const h = ((o.jam === undefined ? 1 : Number(o.jam)) % 12) / 12 * Math.PI * 2; const mnt = h * 12 % (Math.PI * 2);
      gar(P, [[0, 0], [Math.sin(h) * 80, -Math.cos(h) * 80]], { w: 10 }); gar(P, [[0, 0], [Math.sin(mnt) * 118, -Math.cos(mnt) * 118]], { w: 6 });
      const s = Math.floor(t * 2) * 0.5 * 0.5236 + 1.6 * Math.sin(t * 40) * 0.02; gar(P, [[0, 0], [Math.sin(s) * 135, -Math.cos(s) * 135]], { w: 3, warna: '#8a1c1c' }); isi(P, bulat(0, 0, 9, 9, 8), INK);
    },
    dipan(P, t) {
      gar(P, kotak(-300, 40, 600, 36), { tutup: true, w: 8 }); for (const x of [-290, 260]) gar(P, kotak(x, 76, 30, 100), { tutup: true, w: 7 });
      isi(P, kotak(-300, -130, 34, 210), '#8a6a44'); gar(P, kotak(-300, -130, 34, 210), { tutup: true, w: 7 });
      isi(P, kotak(-266, -20, 566, 60), '#d9cfb6'); gar(P, kotak(-266, -20, 566, 60), { tutup: true, w: 6 });
      const sel = [[-130, -20], [-110, -70], [-40, -95], [60, -85], [150, -50], [190, -20]]; isi(P, sel, '#a45a4e'); arsir(P, sel, { gap: 11, a: 0.35 }); gar(P, sel, { w: 6 });
      isi(P, bulat(-215, -45, 46, 26, 14), '#efe7d2'); gar(P, bulat(-215, -45, 46, 26, 14), { tutup: true, w: 5 });
    },
    jendela(P, t) {
      const d = kotak(-170, -230, 340, 460); isi(P, d, '#c6d2dc'); arsir(P, d, { gap: 40, a: 0.12, sudut: 0.6, w: 10 }); gar(P, d, { tutup: true, w: 12 });
      gar(P, [[0, -230], [0, 230]], { w: 8 }); gar(P, [[-170, 0], [170, 0]], { w: 8 });
      const tir = [[-170, -230], [-60, -230], [-40, -100], [-80, 40], [-50, 150], [-170, 230]]; isi(P, tir, '#9a5a52', 0.9); arsir(P, tir, { gap: 12, a: 0.4, sudut: 1.4 }); gar(P, tir, { tutup: true, w: 5 });
    },
    lorong(P) {
      const luar = [[-270, -430], [270, -430], [270, 430], [-270, 430]]; const dalam = [[-70, -150], [70, -150], [70, 150], [-70, 150]];
      isi(P, [[-270, -430], [-70, -150], [-70, 150], [-270, 430]], '#8d8070'); arsir(P, [[-270, -430], [-70, -150], [-70, 150], [-270, 430]], { gap: 16, a: 0.3, sudut: 1.5 });
      isi(P, [[270, -430], [70, -150], [70, 150], [270, 430]], '#9b8e7c'); isi(P, dalam, INK);
      isi(P, [[-270, 430], [-70, 150], [70, 150], [270, 430]], '#6e6354'); arsir(P, [[-270, 430], [-70, 150], [70, 150], [270, 430]], { gap: 18, a: 0.35, sudut: 0 });
      for (let i = 0; i < 4; i++) { const k = i / 3; gar(P, [[lerp(-270, -70, k), lerp(430, 150, k)], [lerp(270, 70, k), lerp(430, 150, k)]], { w: 3 }); }
      gar(P, luar.map((p, i) => [p, dalam[i]]).flat(), { w: 4 }); gar(P, dalam, { tutup: true, w: 8 });
    },
    pohon(P, t) {
      const b = [[-120, 330], [-76, -60], [-96, -270], [-36, -330], [44, -310], [96, -256], [76, -60], [126, 330]];
      isi(P, b, '#6f5a42'); arsir(P, b, { gap: 10, a: 0.45, sudut: 1.45 }); gar(P, b, { tutup: true, w: 9 });
      for (let i = 0; i < 9; i++) { const x = -180 + i * 45; const y0 = -250 + Math.abs(i - 4) * 12; const p = []; for (let k = 0; k <= 8; k++) p.push([x + 8 * Math.sin(t * 0.8 + i + k * 0.7), y0 + k * (60 + (i % 3) * 22)]); gar(P, p, { w: 5 + (i % 2) * 2, warna: '#3d3024' }); }
      gar(P, [[-96, -270], [-250, -330], [-340, -300]], { w: 9 }); gar(P, [[96, -256], [250, -320], [330, -290]], { w: 9 });
    },
    kursi(P) {
      const duduk = kotak(-115, -10, 230, 34), sandar = kotak(-115, -200, 230, 180);
      isi(P, sandar, '#3d6aa8'); arsir(P, sandar, { gap: 14, a: 0.3 }); gar(P, sandar, { tutup: true, w: 8 }); isi(P, duduk, '#3d6aa8'); gar(P, duduk, { tutup: true, w: 8 });
      for (const x of [-100, 90]) gar(P, [[x, 24], [x + (x < 0 ? -14 : 14), 230]], { w: 9 });
    },
    sandal(P, t, o) {
      const n = o.kosong ? 0 : Math.max(1, Math.min(7, Number(o.pasang) || 5)); gar(P, kotak(-280, 50, 560, 22), { tutup: true, w: 8 }); gar(P, [[-270, 72], [-270, 190]], { w: 8 }); gar(P, [[270, 72], [270, 190]], { w: 8 });
      for (let i = 0; i < n; i++) { const kecil = o.kecil !== false && i === n - 1 && n > 1; const x = -250 + (i + 0.5) * (500 / n); const r = (kecil ? 0.62 : 1) * Math.min(1, 5 / n + 0.25);
        for (const dx of [-21, 21]) { const cx = x + dx * r; const s = bulat(cx, 14, 17 * r, 38 * r, 12, 0.1); isi(P, s, kecil ? '#4f6f8c' : '#8a7458'); gar(P, s, { tutup: true, w: 4 });
          gar(P, [[cx - 11 * r, -8 * r], [cx, 22 * r], [cx + 11 * r, -8 * r]], { w: 4, warna: kecil ? '#1d2c3a' : '#3b2c1c' }); }
        if (kecil) { gar(P, [[x, 52 * r], [x, 82 * r]], { w: 3, warna: '#4f6f8c' }); } }
    },
    tangan(P, t) {
      const telapak = bulat(0, 120, 78, 90, 16); isi(P, telapak, '#c9a688'); gar(P, telapak, { tutup: true, w: 8 });
      const sudut = [-0.62, -0.3, 0, 0.3, 0.55]; const panjang = [150, 200, 220, 195, 140];
      sudut.forEach((a, i) => { const bend = Math.sin(t * 1.5 + i) * 0.06; const x0 = -54 + i * 27; const f = putar([[x0 - 14, 80], [x0 + 14, 80], [x0 + 11, 80 - panjang[i]], [x0 - 11, 80 - panjang[i]]], a + bend, x0, 80); isi(P, f, '#c9a688'); gar(P, f, { tutup: true, w: 7 }); });
      arsir(P, telapak, { gap: 13, a: 0.25 });
    },
    mata(P, t, o) {
      const kedip = Math.max(0.12, 1 - Math.pow(Math.max(0, Math.sin(t * 0.9 + 1)), 40) * 0.9); const iris = o.merah === false ? '#5a7a52' : '#9c2a22';
      for (const dx of [-95, 95]) {
        const atas = [], bawah = []; for (let i = 0; i <= 10; i++) { const x = (i / 10 - 0.5) * 170; const h = Math.sin((i / 10) * Math.PI) * 52 * kedip; atas.push([dx + x, -h]); bawah.push([dx + x, h * 0.8]); }
        const l = atas.concat(bawah.reverse()); isi(P, l, '#f4efe2'); isi(P, bulat(dx + 4, 0, 33, 33 * kedip, 14), iris); isi(P, bulat(dx + 4, 0, 13, 13 * kedip, 10), INK); gar(P, l, { tutup: true, w: 8 });
      }
    },
    lampu(P, t) {
      const kaca = [[-34, -90], [34, -90], [58, -10], [-58, -10]]; isi(P, kaca, '#e9dcb4', 0.8); gar(P, kaca, { tutup: true, w: 6 });
      isi(P, bulat(0, 70, 78, 70, 16), '#8a6a3a'); gar(P, bulat(0, 70, 78, 70, 16), { tutup: true, w: 8 }); gar(P, kotak(-50, -12, 100, 20), { tutup: true, w: 6 });
      const k = 1 + 0.12 * Math.sin(t * 17) + 0.07 * Math.sin(t * 29); const api = [[0, -92 * k - 20], [22, -48], [14, -12], [-14, -12], [-22, -48]]; isi(P, api, '#ffd25a'); gar(P, api, { tutup: true, w: 3, warna: '#a35a10' });
      P.c.save(); P.c.globalCompositeOperation = 'lighter'; P.c.fillStyle = G.gradRadial(P.c, 0, -50, 5, 260, [[0, 'rgba(255,200,100,0.55)'], [1, 'rgba(255,200,100,0)']]); P.c.fillRect(-300, -300, 600, 500); P.c.restore();
    },
    jejak(P, t, o) {
      if (o && o.sepatu) { // cetakan sol sepatu
        for (let i = 0; i < 5; i++) { const y = 230 - i * 112; const x = (i % 2 ? 56 : -56) + i * 6; const sol = bulat(x, y - 16, 31, 44, 14), hak = bulat(x, y + 46, 23, 19, 10);
          [sol, hak].forEach((k) => { isi(P, k, '#4f6f8c', 0.85); gar(P, k, { tutup: true, w: 5, warna: '#243646' }); });
          for (let g = 0; g < 4; g++) gar(P, [[x - 20, y - 42 + g * 17], [x + 20, y - 42 + g * 17]], { w: 5, warna: '#243646' }); gar(P, [[x - 14, y + 46], [x + 14, y + 46]], { w: 5, warna: '#243646' }); }
        return;
      }
      for (let i = 0; i < 5; i++) { const y = 240 - i * 108; const x = (i % 2 ? 50 : -50) + i * 6;
        const tumit = bulat(x, y + 38, 21, 24, 12); const depan = bulat(x, y - 8, 31, 46, 14);
        [tumit, depan].forEach((k) => { isi(P, k, '#4f6f8c', 0.8); arsir(P, k, { gap: 9, a: 0.4, warna: '#243646' }); gar(P, k, { tutup: true, w: 4, warna: '#243646' }); });
        for (let k = 0; k < 5; k++) { const tx = x - 26 + k * 13; const ty = y - 60 - Math.abs(k - 1.5) * 3; isi(P, bulat(tx, ty, 8, 10, 8), '#4f6f8c', 0.85); gar(P, bulat(tx, ty, 8, 10, 8), { tutup: true, w: 3, warna: '#243646' }); }
        if (i < 3) gar(P, [[x + 4, y + 66], [x + 4, y + 88]], { w: 3, warna: '#4f6f8c' }); }
    },
    ponsel(P, t, o) {
      const g = o.getar === false ? 0 : (Math.sin(t * 55) * 3 * (Math.sin(t * 5) > 0 ? 1 : 0)); P.c.save(); P.c.translate(g, 0);
      const b = [[-100, -200], [100, -200], [100, 200], [-100, 200]]; isi(P, b, '#2a2a2e'); gar(P, b, { tutup: true, w: 10 }); isi(P, kotak(-86, -176, 172, 340), '#bfe4ff');
      if (o.isi === 'sosok' || o.isi === 'pintu') { // layar menampilkan rekaman: pintu, dan sosok bila ada orangnya
        isi(P, kotak(-86, -176, 172, 340), '#33495c'); const px = o.isi === 'sosok' ? -34 : 0; isi(P, kotak(px - 40, -96, 80, 196), '#7d94a8'); gar(P, kotak(px - 40, -96, 80, 196), { tutup: true, w: 5 });
        if (o.isi === 'sosok') { const s = [[20, -28], [54, -28], [66, 104], [8, 104]]; isi(P, s, '#0d0f12'); gar(P, s, { tutup: true, w: 4 }); isi(P, bulat(37, -50, 21, 25, 14), '#0d0f12'); }
        if (Math.sin(t * 5) > -0.3) isi(P, bulat(-62, -150, 9, 9, 10), '#e0392b'); gar(P, [[-40, -150], [6, -150]], { w: 7, warna: '#dfe9f2' });
      } else for (let i = 0; i < 4; i++) gar(P, [[-60, -110 + i * 50], [60 - (i % 2) * 40, -110 + i * 50]], { w: 10, warna: '#6a8aa6' });
      gar(P, [[-30, 190], [30, 190]], { w: 5, warna: '#aaa' });
      P.c.globalCompositeOperation = 'lighter'; P.c.fillStyle = G.gradRadial(P.c, 0, -10, 20, 380, [[0, 'rgba(150,210,255,0.5)'], [1, 'rgba(150,210,255,0)']]); P.c.fillRect(-400, -400, 800, 800); P.c.restore();
    },
    mangkuk(P, t, o) {
      const b = [[-160, -10], [-128, 92], [-64, 146], [64, 146], [128, 92], [160, -10]]; isi(P, b, '#e6dac0'); arsir(P, b, { gap: 12, a: 0.3 }); gar(P, b, { tutup: true, w: 9 });
      isi(P, bulat(0, -10, 160, 32, 18), '#8a5a2e'); gar(P, bulat(0, -10, 160, 32, 18), { tutup: true, w: 7 });
      for (let i = 0; i < 3; i++) { const p = []; for (let k = 0; k < 8; k++) p.push([-50 + i * 50 + 12 * Math.sin(t * 1.6 + k * 0.8 + i), -50 - k * 26]); gar(P, p, { w: 4, warna: '#7a7a7a' }); }
      const a = -0.5 + 0.18 * Math.sin(t * 1.3); gar(P, putar([[0, -14], [150, -150]], a, 0, -14), { w: 9, warna: '#555' });
    },
    sumur(P, t) {
      isi(P, kotak(-200, 0, 400, 170), '#8b8576'); arsir(P, kotak(-200, 0, 400, 170), { gap: 16, a: 0.3, sudut: 0 }); gar(P, kotak(-200, 0, 400, 170), { tutup: true, w: 9 });
      isi(P, bulat(0, 0, 200, 62, 22), '#9b9484'); gar(P, bulat(0, 0, 200, 62, 22), { tutup: true, w: 9 }); isi(P, bulat(0, 4, 150, 40, 20), INK);
      gar(P, [[-190, -2], [-190, -260], [190, -260], [190, -2]], { w: 9 }); const y = 60 + 26 * Math.sin(t * 0.9);
      gar(P, [[0, -260], [0, y - 260 + 160]], { w: 5, warna: '#5d4a32' });
    },
    rumah(P, t, o) {
      const atap = [[-270, -60], [0, -240], [270, -60]]; isi(P, atap, '#5e4b3a'); arsir(P, atap, { gap: 12, a: 0.4 }); gar(P, atap, { tutup: true, w: 9 });
      const dn = kotak(-215, -60, 430, 240); isi(P, dn, '#c9b48a'); arsir(P, dn, { gap: 15, a: 0.22, sudut: 1.57 }); gar(P, dn, { tutup: true, w: 9 });
      const pintu = kotak(-40, 20, 80, 160); isi(P, pintu, '#6b5236'); gar(P, pintu, { tutup: true, w: 7 });
      if (o.terang !== false) for (const x of [-170, 100]) { isi(P, kotak(x, 10, 70, 80), '#ffd86b'); gar(P, kotak(x, 10, 70, 80), { tutup: true, w: 6 }); gar(P, [[x + 35, 10], [x + 35, 90]], { w: 4 }); }
      else for (const x of [-170, 100]) { isi(P, kotak(x, 10, 70, 80), '#33373d'); gar(P, kotak(x, 10, 70, 80), { tutup: true, w: 6 }); }
    },
    cermin(P, t) {
      const o1 = bulat(0, 0, 160, 240, 24); isi(P, o1, '#5a3d28'); isi(P, bulat(0, 0, 132, 212, 24), '#cfd9dc'); gar(P, o1, { tutup: true, w: 10 });
      arsir(P, bulat(0, 0, 132, 212, 24), { gap: 34, a: 0.18, sudut: 0.9, w: 12, warna: '#ffffff' }); gar(P, [[40, -150], [10, -40], [60, 20], [20, 120]], { w: 4 });
    },
    daun(P, t) {
      for (let i = 0; i < 5; i++) { const a = (-0.9 + i * 0.45) + 0.04 * Math.sin(t * 0.8 + i); const l = putar([[0, 260], [-48, 80], [-36, -140], [0, -280], [36, -140], [48, 80]], a, 0, 260); isi(P, l, '#5f7e4c'); arsir(P, l, { gap: 13, a: 0.3, sudut: a + 1.57 }); gar(P, l, { tutup: true, w: 6 }); gar(P, putar([[0, 260], [0, -270]], a, 0, 260), { w: 4 }); }
    },
    // sekelompok orang (atau bayangannya); yang paling ujung bergerak terlambat
    kelompok(P, t, o) {
      const n = Math.max(3, Math.min(7, Number(o.n) || 4)); const w = 560 / n;
      for (let i = 0; i < n; i++) { const x = -280 + (i + 0.5) * w, ujung = i === n - 1; const g = Math.sin(t * 1.6 - (ujung ? 0.9 : 0)) * 7, h = 210 + ((i * 37) % 3) * 22, s = Math.min(1, w / 105); const wr = o.bayang ? (ujung ? '#050505' : '#4a4238') : (ujung ? '#17110c' : '#33271c');
        const b = [[x - 40 * s, 230], [x - 44 * s + g, 230 - h * 0.7], [x - 22 * s + g, 230 - h], [x + 22 * s + g, 230 - h], [x + 44 * s + g, 230 - h * 0.7], [x + 40 * s, 230]]; isi(P, b, wr); if (!o.bayang) arsir(P, b, { gap: 13, a: 0.2, warna: '#d8c9a8' }); gar(P, b, { tutup: true, w: 5 });
        const k = bulat(x + g * 1.2, 230 - h - 38 * s, 32 * s, 38 * s, 14); isi(P, k, wr); gar(P, k, { tutup: true, w: 5 }); }
    },
    jaket(P, t) { // jaket tergantung
      const a = 0.025 * Math.sin(t * 1.1); const R = (k) => putar(k, a, 0, -250);
      gar(P, R([[0, -196], [0, -232], [22, -250], [4, -268], [-14, -256]]), { w: 8 }); gar(P, R([[-150, -140], [0, -198], [150, -140]]), { w: 9 });
      const l1 = R([[-96, -150], [-168, -118], [-206, 120], [-146, 136], [-104, -10]]), l2 = R([[96, -150], [168, -118], [206, 120], [146, 136], [104, -10]]);
      const b = R([[-62, -172], [-118, -146], [-124, 210], [124, 210], [118, -146], [62, -172], [0, -126]]);
      for (const k of [l1, l2, b]) { isi(P, k, '#3d4650'); arsir(P, k, { gap: 14, a: 0.35 }); gar(P, k, { tutup: true, w: 9 }); }
      gar(P, R([[0, -126], [0, 210]]), { w: 6 }); for (const s of [-1, 1]) gar(P, R([[s * 46, 70], [s * 92, 96]]), { w: 7 }); gar(P, R([[-62, -172], [-34, -96], [0, -126], [34, -96], [62, -172]]), { w: 7 });
      for (const x of [-92, 24, 104]) { const y = 226 + ((t * 90 + x * 3 + 400) % 90); isi(P, bulat(x, y, 6, 11, 8), '#7fa3bf', 0.8); }
    },
    helm(P) {
const b = bulat(-6, -20, 178, 164, 22, 0.02).concat();
      isi(P, b, '#7d3a2c'); arsir(P, b, { gap: 13, a: 0.3 }); gar(P, b, { tutup: true, w: 10 });
      const k = [[-10, -86], [120, -96], [168, -30], [166, 34], [16, 46], [-22, -10]]; isi(P, k, '#15181c'); gar(P, k, { tutup: true, w: 8 }); gar(P, [[30, -52], [96, -58]], { w: 7, warna: '#8fa3b5' });
      isi(P, bulat(-52, -6, 20, 20, 12), '#cfd8dc'); gar(P, bulat(-52, -6, 20, 20, 12), { tutup: true, w: 6 }); gar(P, [[-160, 20], [-60, 80], [30, 108]], { w: 5 }); gar(P, [[-110, 140], [-60, 196], [10, 140]], { w: 7 });
    },
    motor(P, t) {
      const y = 130 + Math.sin(t * 9) * 1.5; for (const x of [-185, 185]) { isi(P, bulat(x, y, 92, 92, 20), '#2a241e'); gar(P, bulat(x, y, 92, 92, 20), { tutup: true, w: 11 }); isi(P, bulat(x, y, 50, 50, 16), '#b9a98a'); gar(P, bulat(x, y, 50, 50, 16), { tutup: true, w: 5 }); }
      const b = [[-210, 30], [-60, -40], [-20, 40], [70, 46], [110, -70], [160, -84], [196, 40], [120, 110], [-90, 116]]; isi(P, b, '#7d3a2c'); arsir(P, b, { gap: 13, a: 0.3 }); gar(P, b, { tutup: true, w: 8 });
      const j = [[-230, -14], [-216, -62], [-40, -62], [10, -16], [-20, 8]]; isi(P, j, '#2a241e'); gar(P, j, { tutup: true, w: 7 });
      gar(P, [[140, -80], [112, -176], [66, -188]], { w: 11 }); gar(P, [[116, -170], [140, -238]], { w: 6 }); isi(P, bulat(144, -252, 30, 20, 12), '#cfd8dc'); gar(P, bulat(144, -252, 30, 20, 12), { tutup: true, w: 5 }); isi(P, bulat(186, -60, 26, 28, 12), '#ffe08a'); gar(P, bulat(186, -60, 26, 28, 12), { tutup: true, w: 5 });
    },
    mobil(P, t) {
      const b = [[-300, 110], [-296, 0], [-170, -20], [-110, -140], [110, -140], [180, -20], [296, 6], [300, 110]]; isi(P, b, '#5b6470'); arsir(P, b, { gap: 15, a: 0.28 }); gar(P, b, { tutup: true, w: 9 });
      for (const q of [[[-140, -26], [-94, -118], [-10, -118], [-10, -26]], [[12, -26], [12, -118], [96, -118], [144, -26]]]) { isi(P, q, '#1c1a18'); gar(P, q, { tutup: true, w: 5 }); }
      for (const x of [-180, 180]) { isi(P, bulat(x, 114, 58, 58, 18), '#2a241e'); gar(P, bulat(x, 114, 58, 58, 18), { tutup: true, w: 9 }); } isi(P, bulat(284, 30, 16, 20, 10), Math.sin(t * 6) > -0.7 ? '#ffe08a' : '#8a7a4a');
    },
    pagar(P, t) {
      const a = 0.03 * Math.sin(t * 0.9); for (let i = 0; i < 8; i++) { const x = -290 + i * 83; const q = putar([[x - 24, 220], [x - 24, -110], [x, -160], [x + 24, -110], [x + 24, 220]], i === 4 ? a : 0, x, 220); isi(P, q, '#8a7452'); arsir(P, q, { gap: 15, a: 0.25, sudut: 1.5 }); gar(P, q, { tutup: true, w: 6 }); }
      for (const y of [-50, 130]) { isi(P, kotak(-320, y, 650, 26), '#6e5a3c'); gar(P, kotak(-320, y, 650, 26), { tutup: true, w: 6 }); }
    },
    foto(P, t) {
      const r = kotak(-240, -190, 480, 380); isi(P, r, '#6a4a2c'); gar(P, r, { tutup: true, w: 9 }); isi(P, kotak(-206, -156, 412, 312), '#d9c8a0'); gar(P, kotak(-206, -156, 412, 312), { tutup: true, w: 5 });
      [[-120, 1], [-30, 0.86], [56, 0.95]].forEach(([x, s]) => { isi(P, [[x - 40 * s, 154], [x - 36 * s, 154 - 120 * s], [x + 36 * s, 154 - 120 * s], [x + 40 * s, 154]], '#5a4630'); isi(P, bulat(x, 154 - 154 * s, 28 * s, 34 * s, 12), '#8a6e4c'); gar(P, bulat(x, 154 - 154 * s, 28 * s, 34 * s, 12), { tutup: true, w: 4 }); });
      const g = Math.sin(t * 0.8) * 3; isi(P, [[128 + g, 154], [132 + g, -40], [178 + g, -40], [184 + g, 154]], '#0d0a08'); isi(P, bulat(154 + g, -76, 28, 40, 12), '#0d0a08');
    },
    gelas(P, t, o) {
      const n = Math.max(1, Math.min(7, Number(o.n) || 1)); const s = n === 1 ? 1.5 : Math.min(1, 3.4 / n); const w = n === 1 ? 0 : 560 / n;
      for (let i = 0; i < n; i++) { const x = n === 1 ? 0 : -280 + (i + 0.5) * w; const g = [[-62, -70], [62, -70], [50, 90], [-50, 90]].map(([a, b]) => [x + a * s, b * s + 20]); isi(P, g, '#cdbf9f'); isi(P, [[-58, -30], [58, -30], [49, 86], [-49, 86]].map(([a, b]) => [x + a * s, b * s + 20]), '#3a2415'); gar(P, g, { tutup: true, w: 7 * Math.max(0.6, s) });
        const u = []; for (let k = 0; k < 8; k++) u.push([x + 12 * s * Math.sin(t * 1.7 + k * 0.8 + i), (-84 - k * 20) * s + 20]); gar(P, u, { w: 4, warna: '#8a8274' }); }
      gar(P, [[-300, 20 + 96 * s], [300, 22 + 96 * s]], { w: 8 });
    },
    boneka(P, t) {
      const k = Math.sin(t * 0.9) * 0.14; isi(P, [[-92, 210], [-60, -20], [60, -20], [92, 210]], '#a8574a'); arsir(P, [[-92, 210], [-60, -20], [60, -20], [92, 210]], { gap: 13, a: 0.3 }); gar(P, [[-92, 210], [-60, -20], [60, -20], [92, 210]], { tutup: true, w: 7 });
      for (const s of [-1, 1]) { gar(P, [[s * 58, 6], [s * 118, 90]], { w: 22, warna: '#d8c0a0' }); gar(P, [[s * 36, 210], [s * 40, 262]], { w: 22, warna: '#d8c0a0' }); }
      P.c.save(); P.c.translate(0, -110); P.c.rotate(k); isi(P, bulat(0, 0, 88, 92, 20), '#e0cba8'); gar(P, bulat(0, 0, 88, 92, 20), { tutup: true, w: 7 }); isi(P, [[-92, 0], [-84, -80], [0, -112], [84, -80], [92, 0], [58, -46], [-58, -46]], '#2a1a10');
      isi(P, bulat(-32, 4, 17, 19, 12), INK); isi(P, bulat(32, 4, 17, 19, 12), INK); isi(P, bulat(-28, -2, 5, 5, 8), '#fff'); isi(P, bulat(36, -2, 5, 5, 8), '#fff'); gar(P, [[-24, 46], [0, 54], [24, 46]], { w: 5 }); P.c.restore();
    },
    uang(P) {
      for (const [a, x, y] of [[-0.22, -30, 40], [0.05, 0, 0], [0.26, 34, -36]]) { const r = putar(kotak(x - 190, y - 88, 380, 176), a, x, y); isi(P, r, '#a9b58c'); arsir(P, r, { gap: 17, a: 0.2 }); gar(P, r, { tutup: true, w: 6 }); gar(P, putar(bulat(x, y, 48, 54, 16), a, x, y), { tutup: true, w: 5 }); }
      for (const [x, y] of [[-130, 170], [40, 190], [150, 140]]) gar(P, [[x, y], [x, y + 34]], { w: 6, warna: '#4f6f8c' });
    },
    meja(P) {
      isi(P, kotak(-300, -60, 600, 44), '#8a6a44'); gar(P, kotak(-300, -60, 600, 44), { tutup: true, w: 8 }); for (const x of [-276, 240]) { isi(P, kotak(x, -16, 36, 246), '#6e5232'); gar(P, kotak(x, -16, 36, 246), { tutup: true, w: 7 }); }
      isi(P, kotak(-120, -16, 240, 84), '#7a5c3a'); gar(P, kotak(-120, -16, 240, 84), { tutup: true, w: 7 }); isi(P, kotak(-120, 40, 240, 14), '#0d0a08'); gar(P, bulat(0, 18, 11, 11, 10), { w: 6 });
    },
    // anak tangga dengan pegangan, naik ke kanan menuju gelap
    tangga(P) {
      const n = 6, lx = 88, ty = 82; const x0 = -270, y0 = 250; const pr = [[x0, y0]];
      for (let k = 0; k < n; k++) { pr.push([x0 + k * lx, y0 - (k + 1) * ty]); pr.push([x0 + (k + 1) * lx, y0 - (k + 1) * ty]); } pr.push([x0 + n * lx, y0]);
      isi(P, pr, '#a08a68'); arsir(P, pr, { gap: 16, a: 0.3 }); gar(P, pr, { tutup: true, w: 8 });
      for (let k = 0; k < n; k++) { const x = x0 + k * lx + 44, y = y0 - (k + 1) * ty; gar(P, [[x, y], [x, y - 150]], { w: 5 }); }
      gar(P, [[x0 + 20, y0 - ty - 126], [x0 + n * lx - 20, y0 - n * ty - 172]], { w: 12 });
    },
    // telepon dinding: badan kotak, tombol, lampu merah kecil, gagang tergantung di samping dengan kabel ikal
    telepon(P, t) {
      const b = kotak(-150, -230, 300, 460); isi(P, b, '#8c7a5e'); arsir(P, b, { gap: 15, a: 0.28 }); gar(P, b, { tutup: true, w: 9 });
      isi(P, kotak(20, -190, 96, 50), '#2a2420'); gar(P, kotak(20, -190, 96, 50), { tutup: true, w: 5 }); isi(P, bulat(68, -165, 13, 13, 10), Math.sin(t * 5) > -0.2 ? '#e0402f' : '#5a1f18');
      for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { const q = kotak(14 + k * 38, -100 + r * 58, 28, 38); isi(P, q, '#efe3c2'); gar(P, q, { tutup: true, w: 4 }); }
      const g = [[-128, -190], [-62, -196], [-54, -112], [-82, -92], [-82, 52], [-54, 72], [-62, 156], [-128, 150], [-140, 90], [-140, -130]]; isi(P, g, '#2b2622'); gar(P, g, { tutup: true, w: 7 });
      const kb = []; for (let k = 0; k < 34; k++) kb.push([-96 + k * 3.4 + 15 * Math.cos(k * 1.5), 156 + 118 * Math.sin((k / 33) * Math.PI) + 11 * Math.sin(k * 1.5)]); gar(P, kb, { w: 5 });
    },
    // kabel telepon putus: ujung serabut tergeletak
    kabel(P, t) {
      const a = []; for (let k = 0; k < 40; k++) a.push([-290 + k * 7.2 + 17 * Math.cos(k * 1.4), -210 + k * 9.4 + 13 * Math.sin(k * 1.4)]); gar(P, a, { w: 11, warna: '#241f1b' });
      const u = a[a.length - 1]; for (let k = 0; k < 6; k++) gar(P, [u, [u[0] + 44 + 9 * (k % 3), u[1] - 34 + k * 14]], { w: 4, warna: '#b06a2a' });
      const c = [[290, 190], [214, 172], [150, 196], [108, 178]]; gar(P, c, { w: 11, warna: '#241f1b' }); for (let k = 0; k < 6; k++) gar(P, [[108, 178], [66 - 7 * (k % 3), 146 + k * 13]], { w: 4, warna: '#b06a2a' });
    },
    // pintu lift dua daun, panel angka di atas, tombol di samping
    lift(P, t) {
      const r = kotak(-215, -270, 430, 560); isi(P, r, '#7d7462'); gar(P, r, { tutup: true, w: 10 });
      for (const x of [-180, 4]) { const d = kotak(x, -190, 176, 470); isi(P, d, '#b9ad92'); arsir(P, d, { gap: 20, a: 0.22, sudut: 1.57 }); gar(P, d, { tutup: true, w: 7 }); }
      isi(P, kotak(-70, -256, 140, 52), '#241d18'); gar(P, kotak(-70, -256, 140, 52), { tutup: true, w: 5 });
      for (let k = 0; k < 3; k++) isi(P, bulat(-40 + k * 40, -230, 10, 10, 9), Math.floor(t * 1.2) % 3 === k ? '#ff6a4a' : '#5a3a2c');
      gar(P, bulat(246, 30, 16, 16, 10), { w: 6 }); isi(P, bulat(246, 30, 9, 9, 8), '#e0a43a');
    },
    // gedung bertingkat, satu jendela paling atas menyala
    gedung(P, t) {
      const r = kotak(-190, -300, 380, 590); isi(P, r, '#8b8069'); arsir(P, r, { gap: 18, a: 0.25 }); gar(P, r, { tutup: true, w: 9 });
      for (let b = 0; b < 3; b++) for (let k = 0; k < 3; k++) { const q = kotak(-150 + k * 110, -255 + b * 148, 80, 92); isi(P, q, b === 0 && k === 2 && Math.sin(t * 3) > -0.6 ? '#ffd76a' : '#2c2823'); gar(P, q, { tutup: true, w: 5 }); }
      isi(P, kotak(-45, 196, 90, 94), '#3a2c20'); gar(P, kotak(-45, 196, 90, 94), { tutup: true, w: 6 });
    },
    sapu(P, t) {
      gar(P, [[0, -320], [0, 100]], { w: 12, warna: '#6a5232' }); const bulu = [[-18, 100], [18, 100], [70, 300], [-70, 300]]; isi(P, bulu, '#a08a52'); arsir(P, bulu, { gap: 9, a: 0.5, sudut: 1.5 }); gar(P, bulu, { tutup: true, w: 6 });
    },
    kaset(P, t, o) {
      // perekam kaset tua: dua gulungan berputar; berhenti pada saat o.henti (detik absolut) bila ada
      const tt = Number.isFinite(o.henti) ? Math.min(t, o.henti) : t; const a = tt * 3.4;
      const badan = kotak(-230, -150, 460, 300); isi(P, badan, '#8a8f93'); arsir(P, badan, { gap: 16, a: 0.25 }); gar(P, badan, { tutup: true, w: 9 });
      const jendela = kotak(-175, -105, 350, 150); isi(P, jendela, '#2b2724'); gar(P, jendela, { tutup: true, w: 7 });
      for (const cx of [-85, 85]) {
        isi(P, bulat(cx, -30, 52, 52, 20), '#d9d2c0'); gar(P, bulat(cx, -30, 52, 52, 20), { tutup: true, w: 6 });
        for (let k = 0; k < 6; k++) { const s = a + (k * Math.PI) / 3; gar(P, [[cx, -30], [cx + Math.cos(s) * 44, -30 + Math.sin(s) * 44]], { w: 5 }); }
        isi(P, bulat(cx, -30, 11, 11, 10), INK);
      }
      gar(P, [[-85, 22], [85, 22]], { w: 5 }); gar(P, [[-137, -30], [-120, 22]], { w: 4 }); gar(P, [[137, -30], [120, 22]], { w: 4 });
      for (let i = 0; i < 5; i++) { const bx = -170 + i * 70; isi(P, kotak(bx, 78, 56, 44), i === 1 ? '#c79a3c' : '#5a5f63'); gar(P, kotak(bx, 78, 56, 44), { tutup: true, w: 5 }); }
      if (!Number.isFinite(o.henti) || t < o.henti) for (let k = 0; k < 3; k++) { const ph = (t * 1.6 + k / 3) % 1; gar(P, [[255 + ph * 60, -40 - ph * 30], [275 + ph * 60, -10], [255 + ph * 60, 20 + ph * 30]], { w: 5, warna: 'rgba(26,20,16,' + (0.7 * (1 - ph)).toFixed(2) + ')' }); }
    },
    bayangan(P, t) {
      const badan = [[-50, 330], [-60, 40], [-84, -120], [-44, -200], [-34, -260], [34, -260], [44, -200], [84, -120], [60, 40], [50, 330]];
      isi(P, badan, INK); gar(P, badan, { tutup: true, w: 5 }); isi(P, bulat(0, -300, 52, 62, 16), INK);
      for (const dx of [-17, 17]) isi(P, bulat(dx, -300, 9, 13, 8), '#f4efe2');
    },
    // manusia bersiluet (tanpa wajah): pose = berdiri | mendekat | mundur | beku | duduk | menoleh
    penjaga(P, t, o) {
      const pose = o.pose || 'berdiri'; const c = P.c;
      const napas = Math.sin(t * 1.9) * 4; let gx = 0, rot = 0, kepala = 0, lenganA = 0.15, lenganB = 0.15, kaki = 0;
      if (pose === 'mendekat') { const ph = t * 3.4; gx = Math.sin(ph) * 10; rot = 0.07; kaki = Math.sin(ph) * 38; lenganA = 0.15 + Math.sin(ph) * 0.5; lenganB = 0.15 - Math.sin(ph) * 0.5; kepala = 0.05; }
      else if (pose === 'mundur') { rot = -0.17 + Math.sin(t * 7) * 0.012; lenganA = 2.3; lenganB = 2.1; kaki = 30; kepala = -0.12; }
      else if (pose === 'beku') { gx = Math.sin(t * 17) * 1.6; lenganA = 0.05; lenganB = 0.05; kepala = 0.16; rot = 0.02; }
      else if (pose === 'mengulur') { lenganB = 1.35 + Math.sin(t * 1.6) * 0.05; lenganA = 0.1; rot = 0.04; }
      else if (pose === 'menunduk') { rot = 0.16; kepala = 0.5; lenganA = -0.1; lenganB = 0.35; }
      else if (pose === 'menoleh') { kepala = Math.sin(t * 1.1) * 0.35 + 0.2; lenganB = 0.6; }
      const warna = '#2a1f16';
      const bt = o.bentuk || 'lelaki'; c.save(); c.translate(gx, 0); if (o.balik) c.scale(-1, 1); if (bt === 'anak') { c.translate(0, 95); c.scale(0.62, 0.62); } c.rotate(rot);
      const rambut = (x, y) => { if (bt === 'perempuan') { const r = [[x - 54, y - 20], [x - 40, y - 60], [x, y - 72], [x + 40, y - 60], [x + 54, y - 20], [x + 62, y + 96], [x + 34, y + 112], [x + 30, y + 30], [x - 30, y + 30], [x - 34, y + 112], [x - 62, y + 96]]; isi(P, r, '#120c08'); gar(P, r, { tutup: true, w: 5 }); } };
      if (pose === 'duduk') {
        const badan = [[-70, 250], [-80, 60], [-60, -90], [-26, -150], [26, -150], [60, -90], [80, 60], [70, 250]];
        isi(P, badan, warna); arsir(P, badan, { gap: 12, a: 0.3, warna: '#d8c9a8' }); gar(P, badan, { tutup: true, w: 6 });
        const lutut = [[-80, 250], [-20, 120], [150, 140], [200, 250]]; isi(P, lutut, warna); gar(P, lutut, { tutup: true, w: 6 });
        const kpl = bulat(10, -215 + napas * 0.5, 50, 58, 16, 0.25); isi(P, kpl, warna); gar(P, kpl, { tutup: true, w: 6 }); rambut(10, -215);
        c.restore(); return;
      }
      isi(P, [[-48, 110], [-40, 250 + kaki * 0.3], [-4, 250 + kaki * 0.3], [0, 110]], warna); isi(P, [[48, 110], [40, 250 - kaki * 0.3], [4, 250 - kaki * 0.3], [0, 110]], warna);
      gar(P, [[-40, 250 + kaki * 0.3], [-4, 250 + kaki * 0.3]], { w: 6 }); gar(P, [[40, 250 - kaki * 0.3], [4, 250 - kaki * 0.3]], { w: 6 });
      const badan = [[-58, 120 + napas * 0.4], [-66, -60], [-52, -150], [-24, -178], [24, -178], [52, -150], [66, -60], [58, 120 + napas * 0.4]];
      if (bt === 'perempuan') { badan.splice(0, 1, [-104, 214 + napas * 0.4], [-50, 40]); badan.splice(-1, 1, [50, 40], [104, 214 + napas * 0.4]); }
      isi(P, badan, warna); arsir(P, badan, { gap: 12, a: 0.28, warna: '#d8c9a8' }); gar(P, badan, { tutup: true, w: 6 });
      for (const [sx, ao] of [[-1, lenganA], [1, lenganB]]) {
        const L = 150, bx = sx * 62, by = -140; const ux = bx + sx * Math.sin(ao) * L, uy = by + Math.cos(ao) * L;
        const nx = Math.cos(ao), ny = -sx * Math.sin(ao); isi(P, [[bx - 14 * nx, by - 14 * ny], [bx + 14 * nx, by + 14 * ny], [ux + 11 * nx, uy + 11 * ny], [ux - 11 * nx, uy - 11 * ny]], warna); gar(P, [[bx, by], [ux, uy]], { w: 4 });
      }
      c.save(); c.translate(0, -214); c.rotate(kepala); const kpl = bulat(0, napas * 0.4, 50, 58, 16); isi(P, kpl, warna); gar(P, kpl, { tutup: true, w: 6 });
      if (pose === 'menoleh' || pose === 'mundur') isi(P, [[44, -6], [62, 6], [44, 14]], warna); rambut(0, 0); c.restore();
      c.restore();
    },
    // secarik tulisan tangan (mis. label di punggung kaset)
    tulisan(P, t, o) {
      const w = 420, h = 300; const d = [[-w / 2, -h / 2], [w / 2 - 20, -h / 2 + 8], [w / 2, -h / 2 + 40], [w / 2 - 8, h / 2], [-w / 2 + 30, h / 2 - 10], [-w / 2, h / 2 - 40]];
      isi(P, d, '#efe3c2'); gar(P, d, { tutup: true, w: 7 });
      for (let i = 0; i < 4; i++) { const y = -90 + i * 56; const pts = []; for (let k = 0; k < 14; k++) pts.push([-150 + k * (i === 3 ? 14 : 22), y + Math.sin(k * 1.7 + i * 2) * 9]); gar(P, pts, { w: 5 }); }
      gar(P, [[-150, 116], [140, 108]], { w: 7, warna: '#9a2a22' });
    },
    // denah rumah: satu ruang yang "tidak ada" ditandai putus-putus dan tanda tanya merah
    denah(P, t, o) {
      const c = P.c; isi(P, kotak(-250, -200, 500, 400), '#e9dcba'); gar(P, kotak(-250, -200, 500, 400), { tutup: true, w: 9 });
      gar(P, [[-250, 20], [60, 20]], { w: 7 }); gar(P, [[60, -200], [60, 20]], { w: 7 }); gar(P, [[-60, 20], [-60, 200]], { w: 7 });
      c.save(); c.setLineDash([16, 14]); gar(P, kotak(70, 30, 170, 160), { tutup: true, w: 5, warna: '#9a2a22' }); c.restore();
      c.save(); c.font = '150px "Special Elite", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#9a2a22'; c.globalAlpha = 0.55 + 0.35 * Math.max(0, Math.sin(t * 2.4)); c.fillText('?', 155, 112); c.restore();
    },
    // undakan teras dengan satu tiang dan lampu mati
    teras(P, t) {
      for (let i = 0; i < 3; i++) { const r = kotak(-300 + i * 36, 120 - i * 74, 600 - i * 72, 74); isi(P, r, i % 2 ? '#b99665' : '#a98456'); gar(P, r, { tutup: true, w: 7 }); }
      gar(P, [[-250, -270], [-250, -90]], { w: 14 }); gar(P, [[-250, -270], [-120, -270]], { w: 8 });
      gar(P, [[-170, -270], [-170, -230]], { w: 5 }); const lp = bulat(-170, -205, 22, 28, 12); isi(P, lp, '#7d7360'); gar(P, lp, { tutup: true, w: 5 });
    },
    mulut() {} // cadangan kosong
  };
  require('./senter-benda').pasang(OBJ, { gar, isi, arsir, bulat, kotak, putar, G }); // perpustakaan benda tambahan
  const ALIAS = {
    kunci: 'gagang', handle: 'gagang', pintu_belakang: 'pintu', pagar: 'pintu', celah: 'pintu', jam_dinding: 'jam', ranjang: 'dipan', kasur: 'dipan', tempat_tidur: 'dipan', kamar: 'dipan',
    korden: 'jendela', jendela_kaca: 'jendela', koridor: 'lorong', gang: 'lorong', jalan: 'lorong', beringin: 'pohon', hutan: 'pohon', kayu: 'pohon', bangku: 'kursi', rak: 'sandal', rak_sandal: 'sandal', sandal_jepit: 'sandal',
    mata_merah: 'mata', teplok: 'lampu', lilin: 'lampu', lampu_minyak: 'lampu', telapak: 'tangan', hp: 'ponsel', handphone: 'ponsel', mangkok: 'mangkuk', bakso: 'mangkuk', piring: 'mangkuk', nasi: 'mangkuk',
    rumah_kampung: 'rumah', gubuk: 'rumah', cermin_retak: 'cermin', kaca: 'cermin', pisang: 'daun', kebun: 'daun', tali_simpul: 'tali', simpul: 'tali', tambang: 'tali', jejak_kaki: 'jejak', kaki: 'jejak', tangga_rumah: 'tangga', anak_tangga: 'tangga', telepon_dinding: 'telepon', telepon_rumah: 'telepon', gagang_telepon: 'telepon', kabel_telepon: 'kabel', elevator: 'lift', pintu_lift: 'lift', kantor: 'gedung', bangunan: 'gedung',
    tape: 'kaset', tape_recorder: 'kaset', perekam: 'kaset', radio: 'kaset', kaset_tua: 'kaset', penyapu: 'sapu', hantu: 'bayangan', sosok: 'bayangan', orang: 'penjaga', manusia: 'penjaga', tokoh: 'penjaga', pria: 'penjaga', surat: 'tulisan', catatan: 'tulisan', label: 'tulisan', denah_rumah: 'denah', peta: 'denah', undakan: 'teras', beranda: 'teras', siluet: 'bayangan', sendok: 'mangkuk', kendi_tanah: 'kendi', guci: 'kendi'
  };
  const nama = (j) => { const k = String(j || '').toLowerCase().trim().replace(/[\s-]+/g, '_'); if (OBJ[k] && k !== 'mulut') return k; return ALIAS[k] || null; };

  // ---------------------------------------------------------------- kertas lusuh (sekali, disimpan)
  let _kertas = null;
  function kertas(env) {
    if (_kertas || !env.buatKanvas) return _kertas;
    const c = env.buatKanvas(1500, 2400); const x = c.getContext('2d'); const r = M.acak(777);
    x.fillStyle = G.gradRadial(x, 750, 1200, 200, 1500, [[0, '#d9cdaf'], [1, '#a99a7a']]); x.fillRect(0, 0, 1500, 2400);
    for (let i = 0; i < 26; i++) { const px = r() * 1500, py = r() * 2400, pr = 90 + r() * 260; x.fillStyle = G.gradRadial(x, px, py, 0, pr, [[0, `rgba(110,80,40,${0.05 + r() * 0.07})`], [1, 'rgba(110,80,40,0)']]); x.fillRect(px - pr, py - pr, pr * 2, pr * 2); }
    for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '60,45,25' : '255,250,235'},${0.05 + r() * 0.12})`; const s = 1 + r() * 2.4; x.fillRect(r() * 1500, r() * 2400, s, s); }
    x.strokeStyle = 'rgba(70,50,25,0.16)'; x.lineWidth = 3; for (const fx of [500, 1000]) { x.beginPath(); x.moveTo(fx, 0); x.lineTo(fx + 8, 2400); x.stroke(); } x.beginPath(); x.moveTo(0, 1200); x.lineTo(1500, 1190); x.stroke();
    _kertas = c; return c;
  }
  let _lapis = null;
  function lapis(env) { if (!env.buatKanvas) return null; if (!_lapis) { const c = env.buatKanvas(1500, 2400); _lapis = { c, x: c.getContext('2d') }; } return _lapis; }

  // ---------------------------------------------------------------- sorot senter
  function posisiBenda(d) {
    return (d.benda || []).map((b, i, a) => ({ x: clamp(Number.isFinite(+b.x) ? +b.x : (a.length === 1 ? 0.5 : 0.25 + (0.5 * i) / Math.max(1, a.length - 1)), 0.12, 0.88) * 1080, y: clamp(Number.isFinite(+b.y) ? +b.y : 0.45, 0.2, 0.75) * 1920 }));
  }
  function sorot(d, env) {
    const t = env.t, lt = env.lt, dur = Math.max(2, env.dur || 8); const wp = posisiBenda(d); if (!wp.length) wp.push({ x: 540, y: 900 });
    const mode = d.sorot || 'menyapu'; const u = clamp(lt / (dur - 0.6), 0, 1); let x, y;
    if (mode === 'tahan' || wp.length === 1) { x = wp[0].x; y = wp[0].y; }
    else { const f = E.inOutS(u) * (wp.length - 1); const i = Math.min(wp.length - 2, Math.floor(f)); const k = E.inOutS(f - i); x = lerp(wp[i].x, wp[i + 1].x, k); y = lerp(wp[i].y, wp[i + 1].y, k); }
    const ak = wp[wp.length - 1]; if (mode === 'mendekat') { x = lerp(x, ak.x, E.inOutS(u)); y = lerp(y, ak.y, E.inOutS(u)); }
    let kA = 0; const evs = (d.aksi || []).slice().sort((p, q) => p.t - q.t); let aktif = null; for (const a of evs) if (t >= a.t - 0.3) aktif = a;
    if (aktif && t - aktif.t < 5) { const ix = (d.benda || []).findIndex((b) => nama(b.jenis) === nama(aktif.benda)); if (ix >= 0 && wp[ix]) { kA = E.outC(clamp((t - (aktif.t - 0.3)) / 0.5, 0, 1)); x = lerp(x, wp[ix].x, kA); y = lerp(y, wp[ix].y, kA); } }
    const seed = (env.ad && env.ad.seed) || 1;
    x += 15 * Math.sin(t * 2.1 + seed) + 8 * Math.sin(t * 5.3 + seed * 2); y += 12 * Math.sin(t * 1.7 + seed * 3) + 7 * Math.sin(t * 4.7);
    const shot = d.shot || 'sedang'; let r = shot === 'dekat' ? 385 : shot === 'lebar' ? 490 : 440; if (mode === 'mendekat') r *= lerp(1.0, 0.78, E.inOutS(u));
    r *= 1 - 0.12 * kA; r *= 1 + 0.022 * Math.sin(t * 23) + 0.015 * Math.sin(t * 37);
    let nyala = 1; if (env.ad && env.ad._i === 0 && lt < 0.55) nyala = lt < 0.12 ? 1 : lt < 0.2 ? 0.35 : lt < 0.36 ? 1 : lt < 0.44 ? 0.45 : 1; // pembuka: senter dinyalakan, gambar terbaca sejak bingkai pertama
    if (d.kedip) nyala = Math.sin(t * 9.7) * Math.sin(t * 4.1) > 0.8 ? 0.12 : 1;
    return { x, y, r, nyala };
  }

  // ---------------------------------------------------------------- senter di bawah layar + sorot tipis menuju lingkaran
  const NAIK = 130; // senter dinaikkan supaya kaca dan kepalanya tidak tertutup keterangan TikTok/Shorts
  function gambarSenter(ctx, so, warna, s) {
    const g = GLOW[warna]; const rgba = (a) => `rgba(${g[0]},${g[1]},${g[2]},${a})`; const k = 1 / s; // k: lawan zoom kamera supaya senter diam di tempat
    const px = 540, py = 960 + (900 - NAIK) * k; const sud = Math.atan2(so.x - px, py - so.y) * 0.8; const L = 205 * k; // poros di bawah layar; badan condong ke arah sorot
    const lx = px + Math.sin(sud) * L, ly = py - Math.cos(sud) * L; const dx = so.x - lx, dy = so.y - ly, D = Math.hypot(dx, dy); if (D < so.r + 20) return;
    const ux = dx / D, uy = dy / D, nx = -uy, ny = ux; const lw = 84 * k;
    // sorot: kerucut lembut dari kaca ke garis singgung lingkaran lalu habis perlahan di dalam lingkaran (tanpa garis sambungan)
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createLinearGradient(lx, ly, so.x - ux * so.r * 0.25, so.y - uy * so.r * 0.25); gr.addColorStop(0, rgba(0.2)); gr.addColorStop(0.3, rgba(0.1)); gr.addColorStop(0.62, rgba(0.055)); gr.addColorStop(1, rgba(0)); ctx.fillStyle = gr;
    for (const [f, a] of [[1, 0.5], [0.93, 0.5], [0.82, 0.55], [0.62, 0.5]]) { const R = so.r * f, w = lw * f; ctx.globalAlpha = a * so.nyala; ctx.beginPath(); ctx.moveTo(lx + nx * w, ly + ny * w); ctx.lineTo(so.x + nx * R, so.y + ny * R); ctx.lineTo(so.x - nx * R, so.y - ny * R); ctx.lineTo(lx - nx * w, ly - ny * w); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    // badan senter bergaya tinta
    ctx.save(); ctx.translate(px, py); ctx.rotate(sud); ctx.scale(k, k); const P = { c: ctx, seed: 5.3, amp: 1.6 };
    const leher = [[-58, -70], [58, -70], [54, 240 + NAIK], [-54, 240 + NAIK]], kepala = [[-94, -196], [94, -196], [90, -150], [60, -66], [-60, -66], [-90, -150]];
    isi(P, leher, '#2b2a2c'); arsir(P, leher, { gap: 15, sudut: 0, a: 0.55, warna: '#0d0c0d' }); gar(P, leher, { tutup: true, w: 7, warna: '#0a0908' });
    isi(P, kepala, '#3a383a'); arsir(P, kepala, { gap: 14, sudut: 1.57, a: 0.4, warna: '#0d0c0d' }); gar(P, kepala, { tutup: true, w: 8, warna: '#0a0908' });
    isi(P, kotak(-64, -72, 128, 20), '#8f2b24'); gar(P, kotak(-64, -72, 128, 20), { tutup: true, w: 5, warna: '#0a0908' }); // gelang merah, senada cap
    isi(P, bulat(0, -8, 15, 21, 12), '#8f2b24'); gar(P, bulat(0, -8, 15, 21, 12), { tutup: true, w: 5, warna: '#0a0908' });
    gar(P, [[-50, -44], [-47, 230 + NAIK]], { w: 3, warna: '#8d877c' }); gar(P, [[-84, -184], [-82, -152], [-55, -76]], { w: 3, warna: '#8d877c' }); // kilau tepi
    ctx.globalAlpha = 0.25 + 0.75 * so.nyala; isi(P, bulat(0, -198, 92, 19, 20), TINT[warna]); isi(P, bulat(0, -198, 60, 11, 16), '#ffffff'); ctx.globalAlpha = 1; gar(P, bulat(0, -198, 92, 19, 20), { tutup: true, w: 6, warna: '#0a0908' });
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = so.nyala; ctx.fillStyle = G.gradRadial(ctx, 0, -205, 8, 190, [[0, rgba(0.5)], [0.4, rgba(0.14)], [1, rgba(0)]]); ctx.fillRect(-200, -405, 400, 400); ctx.restore();
    // gagang meredup ke bawah: keterangan aplikasi tetap terbaca di atasnya
    const y1 = 960 + 720 * k, y2 = 960 + 860 * k, gl = ctx.createLinearGradient(0, y1, 0, y2); gl.addColorStop(0, 'rgba(0,0,0,0)'); gl.addColorStop(1, 'rgba(0,0,0,.8)'); ctx.fillStyle = gl; ctx.fillRect(-300, y1, 1680, 2220 - y1);
  }

  A.senter = {
    fokus(env, d) { const dur = Math.max(2, env.dur || 8); const p = E.inOutS(clamp(env.lt / dur, 0, 1)); const akhir = (d.shot === 'dekat') ? 1.14 : 1.06; const s = d.tarik ? lerp(akhir, 1.0, p) : lerp(1.0, akhir, p); return { x: 540, y: 960, s }; },
    gambar(ctx, d, env) {
      const t = env.t, so = sorot(d, env); const warna = d.cahaya && TINT[d.cahaya] ? d.cahaya : 'hangat'; const seedAd = (env.ad && env.ad.seed) || 1;
      ctx.fillStyle = '#030303'; ctx.fillRect(-300, -300, 1680, 2520);
      const L = lapis(env); const kp = kertas(env); const tg = L ? L.x : ctx;
      if (L) { tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'source-over'; tg.globalAlpha = 1; tg.clearRect(0, 0, 1500, 2400); tg.translate(OX, OY); }
      else { ctx.save(); ctx.beginPath(); ctx.arc(so.x, so.y, so.r, 0, Math.PI * 2); ctx.clip(); }
      if (kp) tg.drawImage(kp, -OX, -OY); else { tg.fillStyle = '#c9bb9a'; tg.fillRect(-300, -300, 1680, 2520); }
      // benda
      const denyut = Math.floor(t * 7); const daftar = (d.benda || []).map((b) => ({ b, n: nama(b.jenis) })).filter((e) => e.n);
      const pos = posisiBenda(d); const banyak = daftar.length;
      daftar.forEach((e, i) => {
        const b = e.b; const p = pos[i] || { x: 540, y: 900 }; const sk = Number.isFinite(+b.skala) ? clamp(+b.skala, 0.4, 2.2) : (banyak > 1 ? 0.8 : 1.15);
        const P = { c: tg, seed: seedAd * 3.1 + i * 17.7 + denyut * 1.37, amp: 2.4 / Math.max(0.6, sk * 0.9) };
        const mine = (d.aksi || []).filter((a) => nama(a.benda) === e.n); let dx = 0, dy = 0; const hn = mine.find((a) => a.jenis === 'berhenti'); const o2 = hn ? Object.assign({}, b, { henti: hn.t }) : b;
        mine.forEach((a) => { const dt = t - a.t; if (dt < 0) return; if (a.jenis === 'ketuk') { for (let k = 0; k < 3; k++) { const q = dt - k * 0.34; if (q >= 0 && q < 0.35) { dx += 16 * Math.exp(-q * 13) * Math.sin(q * 70); dy -= 5 * Math.exp(-q * 13); } } } else if (a.jenis === 'getar' && dt < 1.4) { dx += 9 * Math.sin(dt * 75) * (1 - dt / 1.4); } else if (a.jenis === 'dering' && dt < 1.9) { const n = dt < 0.8 || dt > 1.05 ? 1 : 0; dx += 8 * n * Math.sin(dt * 95); dy += 3 * n * Math.sin(dt * 80); } });
        tg.save(); tg.translate(p.x + dx, p.y + dy); tg.scale(sk, sk); // bayangan tipis di bawah benda
        tg.fillStyle = 'rgba(30,20,10,0.12)'; tg.beginPath(); tg.ellipse(0, 250, 190, 26, 0, 0, Math.PI * 2); tg.fill();
        OBJ[e.n](P, t, o2); tg.restore();
      });
      // warna cahaya senter (mengalikan warna kertas)
      tg.save(); tg.globalCompositeOperation = 'multiply'; tg.fillStyle = TINT[warna]; tg.fillRect(-OX, -OY, 1500, 2400); tg.restore();
      if (L) {
        ctx.save(); ctx.globalAlpha = AMBIEN; ctx.drawImage(L.c, -OX, -OY); ctx.restore(); // cahaya sekitar redup: gambar tetap samar di luar sorot
        const gl = G.gradRadial(tg, so.x, so.y, so.r * 0.35, so.r * 1.05, [[0, 'rgba(0,0,0,1)'], [0.6, 'rgba(0,0,0,0.92)'], [0.85, 'rgba(0,0,0,0.38)'], [1, 'rgba(0,0,0,0.04)']]);
        tg.globalCompositeOperation = 'destination-in'; tg.globalAlpha = so.nyala; tg.fillStyle = gl; tg.fillRect(-OX, -OY, 1500, 2400); tg.globalAlpha = 1; tg.globalCompositeOperation = 'source-over';
        ctx.drawImage(L.c, -OX, -OY);
      } else ctx.restore();
      // sinar dan debu di dalam lingkaran
      const g = GLOW[warna]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = so.nyala;
      ctx.fillStyle = G.gradRadial(ctx, so.x, so.y, 10, so.r * 1.15, [[0, `rgba(${g[0]},${g[1]},${g[2]},0.14)`], [1, `rgba(${g[0]},${g[1]},${g[2]},0)`]]); ctx.fillRect(so.x - so.r * 1.2, so.y - so.r * 1.2, so.r * 2.4, so.r * 2.4);
      const rr = M.acak(4242); for (let i = 0; i < 46; i++) { const a0 = rr() * 6.28, d0 = Math.sqrt(rr()) * so.r * 0.95, sp = 0.15 + rr() * 0.35; const dx = so.x + Math.cos(a0 + t * sp * 0.4) * d0, dy = so.y + Math.sin(a0 * 1.3 + t * sp * 0.5) * d0 - ((t * 14 * sp) % 40); ctx.fillStyle = `rgba(255,250,235,${0.1 + rr() * 0.22})`; ctx.fillRect(dx, dy, 2.2 + rr() * 2, 2.2 + rr() * 2); }
      ctx.restore();
      const fk = A.senter.fokus(env, d); gambarSenter(ctx, so, warna, (fk && fk.s) || 1);
      // lebur masuk dari hitam (adegan pertama) dan keluar ke hitam (adegan terakhir)
      const ads = env.story.adegan; const i = env.ad._i; const lt = env.lt;
      if (i === ads.length - 1) { const k = inv(env.dur - 1.9, env.dur, lt); if (k > 0) { ctx.save(); ctx.fillStyle = `rgba(0,0,0,${k})`; ctx.fillRect(-300, -300, 1680, 2520); ctx.restore(); } }
    }
  };

  M.gambarSenterTangan = gambarSenter; // dipakai juga oleh senter-ruang.js
  M.SENTER = { BENDA: Object.keys(OBJ).filter((k) => k !== 'mulut'), CAHAYA: Object.keys(TINT), SOROT: ['menyapu', 'tahan', 'mendekat'], SHOT: ['lebar', 'sedang', 'dekat'], ALIAS, nama };
  M.DAFTAR_ADEGAN = Object.keys(A);
  if (typeof module === 'object' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
