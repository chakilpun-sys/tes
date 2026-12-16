/**
 * Studio v8 — mesin/latar.js
 * Latar lokasi bergaya flat vector dengan lapisan kedalaman (paralaks ringan) dan pencahayaan waktu.
 * Koordinat dunia 1080x1920, digambar lebih lebar (-240..1320) supaya aman saat kamera bergerak.
 * Lantai/tanah utama di y = 1560 (tempat kaki tokoh).
 */
(function (root) {
  'use strict';
  const M = root.MESIN; const G = M.g; const W = M.warna; const C = M.TEMA.warna;
  const X0 = -260, X1 = 1340, Y0 = -260, Y1 = 2180, LANTAI = 1560;
  M.LANTAI = LANTAI;

  const langit = (ctx, atas, bawah, sampai = LANTAI) => { ctx.fillStyle = G.gradLinear(ctx, 0, Y0, 0, sampai, [[0, atas], [1, bawah]]); ctx.fillRect(X0, Y0, X1 - X0, sampai - Y0 + 2); };
  const lantai = (ctx, w1, w2, dari = LANTAI) => { ctx.fillStyle = G.gradLinear(ctx, 0, dari, 0, Y1, [[0, w1], [1, w2]]); ctx.fillRect(X0, dari, X1 - X0, Y1 - dari); };
  const awan = (ctx, x, y, s, a = 0.9) => { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 50, 0, 7); ctx.arc(55, -20, 62, 0, 7); ctx.arc(115, 0, 48, 0, 7); ctx.arc(60, 18, 50, 0, 7); ctx.fill(); ctx.restore(); };
  const jendela = (ctx, x, y, w, h, kaca, bingkai) => { G.isiRR(ctx, x - 8, y - 8, w + 16, h + 16, 8, bingkai); G.isiRR(ctx, x, y, w, h, 4, kaca); ctx.save(); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(x + w * 0.15, y + h); ctx.lineTo(x + w * 0.55, y); ctx.lineTo(x + w * 0.75, y); ctx.lineTo(x + w * 0.35, y + h); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); G.garis(ctx, [x + w / 2, y, x + w / 2, y + h], 6, bingkai, 'butt'); };
  const tanaman = (ctx, x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); G.isiRR(ctx, -40, -70, 80, 70, 10, '#C0623B'); for (let i = 0; i < 7; i++) { ctx.save(); ctx.rotate(-1.2 + i * 0.4); G.elips(ctx, 0, -150, 26, 80, i % 2 ? '#3C9D5D' : '#2E8B57'); ctx.restore(); } ctx.restore(); };
  const lampuGantung = (ctx, x, y, t, w = '#FFD166') => { G.garis(ctx, [x, Y0, x, y - 30], 4, '#333'); ctx.beginPath(); ctx.moveTo(x - 50, y); ctx.quadraticCurveTo(x, y - 70, x + 50, y); ctx.closePath(); ctx.fillStyle = '#2E2E38'; ctx.fill(); ctx.save(); ctx.globalAlpha = 0.18 + 0.03 * Math.sin(t * 3); ctx.fillStyle = G.gradRadial(ctx, x, y, 10, 380, [[0, w], [1, 'rgba(255,209,102,0)']]); ctx.fillRect(x - 400, y - 100, 800, 700); ctx.restore(); G.elips(ctx, x, y + 4, 20, 10, w); };

  // ---------------------------------------------------------------- daftar latar
  const L = M.LATAR;

  L.studio_berita = function (ctx, d, env) {
    const t = env.t;
    langit(ctx, '#0E1630', '#1C2C5B', Y1);
    // lantai mengkilap
    ctx.fillStyle = G.gradLinear(ctx, 0, 1380, 0, Y1, [[0, '#132040'], [1, '#0A1022']]); ctx.fillRect(X0, 1380, X1 - X0, Y1 - 1380);
    // panel cahaya belakang
    for (let i = 0; i < 7; i++) {
      const x = -120 + i * 220; ctx.save(); ctx.globalAlpha = 0.5;
      G.isiRR(ctx, x, 260, 160, 1060, 18, i % 2 ? '#1E3470' : '#17295A');
      ctx.globalAlpha = 0.6 + 0.2 * Math.sin(t * 1.5 + i); G.isiRR(ctx, x + 70, 300, 20, 980, 10, i % 3 ? '#2F6FED' : '#21B8C4'); ctx.restore();
    }
    // garis kota di layar besar belakang
    ctx.save(); ctx.globalAlpha = 0.35;
    for (let i = 0; i < 24; i++) { const h = 120 + ((i * 73) % 260); ctx.fillStyle = '#3756A8'; ctx.fillRect(-200 + i * 66, 1180 - h, 52, h); }
    ctx.restore();
    // sorot lampu
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.08;
    for (const sx of [140, 940]) { ctx.beginPath(); ctx.moveTo(sx - 40, Y0); ctx.lineTo(sx + 40, Y0); ctx.lineTo(sx + 340, 1500); ctx.lineTo(sx - 340, 1500); ctx.closePath(); ctx.fillStyle = '#9CC3FF'; ctx.fill(); }
    ctx.restore();
  };

  L.jalan_kota = function (ctx, d, env) {
    const t = env.t; const r = M.acak(11);
    langit(ctx, '#7EC4F2', '#D7EEFB');
    awan(ctx, 120 + (t * 8) % 200, 330, 1.2); awan(ctx, 720 - (t * 5) % 160, 240, 0.9, 0.8);
    // gedung jauh
    for (let i = 0; i < 12; i++) { const h = 380 + r() * 420, w = 110 + r() * 80, x = -240 + i * 140; ctx.fillStyle = W.campur('#9FC3DE', '#7FA6C6', r()); ctx.fillRect(x, LANTAI - 260 - h, w, h + 10); ctx.save(); ctx.globalAlpha = 0.35; for (let yy = LANTAI - 240 - h; yy < LANTAI - 300; yy += 46) for (let xx = x + 14; xx < x + w - 20; xx += 30) ctx.fillRect(xx, yy, 16, 24); ctx.restore(); }
    // ruko
    const warnaRuko = ['#F4A259', '#5B8E7D', '#E76F51', '#F2CC8F', '#8AB17D', '#BC4B51'];
    for (let i = 0; i < 6; i++) {
      const x = -240 + i * 270, w = 262, h = 520, y = LANTAI - 40 - h; const wr = warnaRuko[i % warnaRuko.length];
      ctx.fillStyle = wr; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = W.gelap(wr, 0.18); ctx.fillRect(x, y, w, 26);
      jendela(ctx, x + 36, y + 70, 80, 100, '#BFE3F7', W.gelap(wr, 0.3)); jendela(ctx, x + 146, y + 70, 80, 100, '#BFE3F7', W.gelap(wr, 0.3));
      // papan nama
      G.isiRR(ctx, x + 20, y + 214, w - 40, 64, 8, i % 2 ? '#FFF4E0' : '#1B2A4A');
      ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = i % 2 ? '#BC4B51' : '#FFC93C'; ctx.font = M.teks.font(30, 'tebal'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(['TOKO JAYA', 'WARUNG MAKMUR', 'FOTOKOPI', 'APOTEK', 'BENGKEL', 'SALON'][i % 6], x + w / 2, y + 248); ctx.restore();
      // rolling door
      ctx.fillStyle = '#B8C0CC'; ctx.fillRect(x + 30, y + 300, w - 60, h - 300);
      ctx.save(); ctx.globalAlpha = 0.25; for (let yy = y + 310; yy < y + h; yy += 18) G.garis(ctx, [x + 30, yy, x + w - 30, yy], 3, '#555', 'butt'); ctx.restore();
      // tenda
      for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#fff' : wr; ctx.beginPath(); ctx.moveTo(x + 20 + k * 37, y + 290); ctx.lineTo(x + 57 + k * 37, y + 290); ctx.lineTo(x + 57 + k * 37, y + 330); ctx.quadraticCurveTo(x + 38 + k * 37, y + 350, x + 20 + k * 37, y + 330); ctx.closePath(); ctx.fill(); }
    }
    // trotoar & jalan
    ctx.fillStyle = '#C9CCD3'; ctx.fillRect(X0, LANTAI - 40, X1 - X0, 80);
    ctx.fillStyle = '#9EA3AD'; ctx.fillRect(X0, LANTAI + 30, X1 - X0, 14);
    lantai(ctx, '#4A4E5A', '#2F323B', LANTAI + 44);
    for (let x = X0; x < X1; x += 220) G.isiRR(ctx, x, 1800, 120, 18, 6, '#F2F2F2');
    // tiang lampu
    for (const lx of [80, 1000]) { G.garis(ctx, [lx, LANTAI - 30, lx, 900], 16, '#3A3F4B'); G.garis(ctx, [lx, 910, lx + (lx < 540 ? 90 : -90), 880], 12, '#3A3F4B'); G.elips(ctx, lx + (lx < 540 ? 100 : -100), 884, 34, 14, '#FFE8A3'); }
    if (d.rusak) { for (const [px, pw] of [[300, 180], [760, 120]]) { G.elips(ctx, px, 1720, pw, 34, '#22242B'); G.elips(ctx, px, 1714, pw * 0.85, 24, '#5A87A8'); } }
  };

  L.pasar = function (ctx, d, env) {
    const t = env.t; const r = M.acak(21);
    langit(ctx, '#F7E3C6', '#F2D2A9');
    ctx.fillStyle = '#D9B48F'; ctx.fillRect(X0, 300, X1 - X0, LANTAI - 300);
    // tiang & terpal
    const terpal = ['#E63946', '#2A9D8F', '#F4A261', '#457B9D'];
    for (let i = 0; i < 5; i++) {
      const x = -260 + i * 340; const w = terpal[i % 4];
      ctx.beginPath(); ctx.moveTo(x, 520); ctx.lineTo(x + 340, 520); ctx.lineTo(x + 320, 690); ctx.lineTo(x + 20, 690); ctx.closePath(); ctx.fillStyle = w; ctx.fill();
      ctx.save(); ctx.globalAlpha = 0.25; for (let k = 0; k < 6; k++) { ctx.fillStyle = '#fff'; ctx.fillRect(x + 20 + k * 56, 520, 26, 170); } ctx.restore();
      for (let k = 0; k < 8; k++) { ctx.beginPath(); ctx.arc(x + 40 + k * 38, 690, 19, 0, Math.PI); ctx.fillStyle = W.gelap(w, 0.15); ctx.fill(); }
      G.garis(ctx, [x + 30, 690, x + 30, LANTAI], 12, '#6B4F3A'); G.garis(ctx, [x + 310, 690, x + 310, LANTAI], 12, '#6B4F3A');
      // meja dagangan
      G.isiRR(ctx, x + 20, 1180, 300, 40, 6, '#8C5E3C'); ctx.fillStyle = '#6E4428'; ctx.fillRect(x + 30, 1220, 280, LANTAI - 1220);
      const buah = [['#E63946', 26], ['#F4A261', 24], ['#2A9D8F', 22], ['#FFD166', 24], ['#8AB17D', 28]][i % 5];
      for (let k = 0; k < 22; k++) { const bx = x + 50 + (k % 8) * 34 + (Math.floor(k / 8) % 2) * 16, by = 1170 - Math.floor(k / 8) * 34; G.lingkaran(ctx, bx, by, buah[1], W.campur(buah[0], '#000', r() * 0.15)); ctx.save(); ctx.globalAlpha = 0.35; G.lingkaran(ctx, bx - 7, by - 8, 6, '#fff'); ctx.restore(); }
      // label harga
      ctx.save(); ctx.translate(x + 170, 1250); ctx.rotate(-0.05); G.isiRR(ctx, -70, -30, 140, 60, 6, '#FFF4E0'); ctx.fillStyle = '#C62E3A'; ctx.font = M.teks.font(28, 'tebal'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(d.harga || ['15RB', '22RB', '8RB', '30RB', '12RB'][i % 5], 0, 2); ctx.restore();
      lampuGantung(ctx, x + 170, 760, t + i);
    }
    lantai(ctx, '#B79A7B', '#8E7258');
  };

  L.warung_kopi = function (ctx, d, env) {
    const t = env.t;
    ctx.fillStyle = '#7A4E2D'; ctx.fillRect(X0, Y0, X1 - X0, LANTAI - Y0);
    for (let x = X0; x < X1; x += 90) { ctx.fillStyle = (x / 90) % 2 ? '#6E4428' : '#7F5332'; ctx.fillRect(x, Y0, 88, LANTAI - Y0); }
    // rak & renceng sachet
    G.isiRR(ctx, -60, 520, 1200, 26, 4, '#4A2F1B');
    const warnaS = ['#E63946', '#FFD166', '#06D6A0', '#118AB2', '#F78C6B', '#9B5DE5'];
    for (let k = 0; k < 14; k++) { const x = -40 + k * 86; for (let j = 0; j < 6; j++) { G.isiRR(ctx, x, 560 + j * 58, 60, 52, 6, warnaS[(k + j) % 6]); ctx.save(); ctx.globalAlpha = 0.35; G.isiRR(ctx, x + 8, 570 + j * 58, 44, 10, 4, '#fff'); ctx.restore(); } }
    G.isiRR(ctx, -60, 300, 1200, 22, 4, '#4A2F1B');
    for (let k = 0; k < 10; k++) { const x = 0 + k * 110; G.isiRR(ctx, x, 200, 70, 100, 12, '#D8E2DC'); G.isiRR(ctx, x + 8, 230, 54, 62, 8, ['#F4A261', '#E9C46A', '#E76F51', '#2A9D8F'][k % 4]); G.isiRR(ctx, x + 4, 186, 62, 20, 6, '#C1121F'); }
    // papan menu
    G.isiRR(ctx, 640, 960, 360, 240, 14, '#2B2B2B'); ctx.save(); ctx.fillStyle = '#F1FAEE'; ctx.font = M.teks.font(34, 'tebal'); ctx.textAlign = 'left'; ctx.fillText('MENU', 670, 1010); ctx.font = '600 26px Poppins'; ['KOPI ITAM  4RB', 'ES TEH  3RB', 'INDOMIE  8RB', 'GORENGAN  1RB'].forEach((s, i) => ctx.fillText(s, 670, 1060 + i * 36)); ctx.restore();
    lampuGantung(ctx, 300, 900, t);
    // meja depan
    lantai(ctx, '#5C3A21', '#3E2715');
    G.isiRR(ctx, X0, 1640, X1 - X0, 60, 6, '#A0673F'); ctx.fillStyle = '#6E4428'; ctx.fillRect(X0, 1700, X1 - X0, 300);
    for (const gx of [160, 880]) { G.isiRR(ctx, gx - 34, 1560, 68, 84, 10, 'rgba(255,255,255,.55)'); G.isiRR(ctx, gx - 28, 1580, 56, 58, 8, '#3B1F0E'); ctx.save(); ctx.globalAlpha = 0.35; for (let s = 0; s < 3; s++) { ctx.beginPath(); const sx = gx - 14 + s * 14; ctx.moveTo(sx, 1550); ctx.bezierCurveTo(sx + 14, 1520 - (t * 40) % 20, sx - 14, 1500, sx + 4, 1470); ctx.lineWidth = 5; ctx.strokeStyle = '#fff'; ctx.stroke(); } ctx.restore(); }
  };

  L.kantor_pemerintah = function (ctx, d, env) {
    ctx.fillStyle = '#EDE6D6'; ctx.fillRect(X0, Y0, X1 - X0, LANTAI - Y0);
    ctx.fillStyle = '#8C5E3C'; ctx.fillRect(X0, 1080, X1 - X0, LANTAI - 1080);
    for (let x = X0; x < X1; x += 120) G.garis(ctx, [x, 1080, x, LANTAI], 4, '#6E4428', 'butt');
    G.isiRR(ctx, X0, 1060, X1 - X0, 26, 2, '#6E4428');
    // bingkai foto (siluet, tanpa wajah asli)
    for (const fx of [270, 810]) { G.isiRR(ctx, fx - 110, 380, 220, 280, 8, '#C9A227'); G.isiRR(ctx, fx - 92, 398, 184, 244, 4, '#DCE3EA'); G.elips(ctx, fx, 480, 46, 52, '#AAB4C0'); G.elips(ctx, fx, 610, 80, 60, '#AAB4C0'); }
    // lambang di tengah (bintang generik)
    ctx.save(); ctx.translate(540, 320); G.bintang(ctx, 0, 0, 70, 30, 5); ctx.fillStyle = '#C9A227'; ctx.fill(); ctx.restore();
    // bendera merah putih
    G.garis(ctx, [980, LANTAI - 20, 980, 520], 10, '#C9A227'); G.lingkaran(ctx, 980, 514, 14, '#C9A227');
    const kib = Math.sin(env.t * 3) * 8;
    ctx.beginPath(); ctx.moveTo(986, 540); ctx.quadraticCurveTo(1060, 540 + kib, 1140, 548); ctx.lineTo(1140, 618); ctx.quadraticCurveTo(1060, 610 + kib, 986, 610); ctx.closePath(); ctx.fillStyle = '#E63946'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(986, 610); ctx.quadraticCurveTo(1060, 610 + kib, 1140, 618); ctx.lineTo(1140, 688); ctx.quadraticCurveTo(1060, 680 + kib, 986, 680); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill();
    // loket
    if (d.loket !== false) { G.isiRR(ctx, 60, 760, 400, 80, 8, '#1B4965'); M.teks.tulis(ctx, d.tulisanLoket || 'LOKET 1', 260, 802, { ukuran: 40, warna: '#fff' }); }
    lantai(ctx, '#D8CFC0', '#B7AC99');
    for (let x = X0; x < X1; x += 160) G.garis(ctx, [x, LANTAI, x - 120, Y1], 3, 'rgba(0,0,0,.08)');
  };

  L.gedung_dpr = function (ctx, d, env) {
    const t = env.t;
    langit(ctx, '#86C5F0', '#E1F2FC');
    awan(ctx, 80 + (t * 6) % 120, 300, 1.1); awan(ctx, 760, 420, 0.8, 0.85);
    // kubah hijau khas (generik)
    ctx.save(); ctx.translate(540, 1080);
    ctx.fillStyle = '#E9E6DF'; ctx.fillRect(-620, 0, 1240, 380);
    ctx.beginPath(); ctx.moveTo(-430, 0); ctx.bezierCurveTo(-360, -380, 360, -380, 430, 0); ctx.closePath(); ctx.fillStyle = '#2F9C6B'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-330, 0); ctx.bezierCurveTo(-260, -300, 260, -300, 330, 0); ctx.closePath(); ctx.fillStyle = '#3DB07D'; ctx.fill();
    ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.moveTo(-300, -40); ctx.bezierCurveTo(-240, -250, -60, -280, 40, -270); ctx.lineWidth = 18; ctx.strokeStyle = '#fff'; ctx.stroke(); ctx.globalAlpha = 1;
    for (let i = -5; i <= 5; i++) { ctx.fillStyle = '#F6F4EF'; ctx.fillRect(i * 110 - 18, 40, 36, 300); }
    ctx.fillStyle = '#D8D3C8'; ctx.fillRect(-620, 0, 1240, 46); ctx.fillRect(-620, 330, 1240, 50);
    ctx.restore();
    // tangga & halaman
    for (let i = 0; i < 4; i++) { ctx.fillStyle = W.campur('#D8D3C8', '#B9B3A6', i / 4); ctx.fillRect(X0, 1460 + i * 26, X1 - X0, 26); }
    lantai(ctx, '#9DBF7A', '#7DA05E');
    for (const px of [60, 1020]) { G.garis(ctx, [px, LANTAI, px, 1200], 18, '#6B4F3A'); G.lingkaran(ctx, px, 1150, 110, '#3C8D4F'); G.lingkaran(ctx, px - 60, 1200, 80, '#2F7A42'); G.lingkaran(ctx, px + 60, 1210, 80, '#348A49'); }
  };

  L.ruang_rapat = function (ctx, d, env) {
    ctx.fillStyle = '#2A3550'; ctx.fillRect(X0, Y0, X1 - X0, LANTAI - Y0);
    for (let x = X0; x < X1; x += 140) { ctx.fillStyle = (x / 140) % 2 ? '#2F3B58' : '#2A3550'; ctx.fillRect(x, Y0, 140, LANTAI - Y0); }
    // layar presentasi
    G.isiRR(ctx, 180, 300, 720, 440, 14, '#11182B'); G.isiRR(ctx, 200, 320, 680, 400, 8, '#F4F7FB');
    const naik = d.grafikNaik !== false;
    ctx.save(); ctx.beginPath(); const pts = naik ? [[240, 680], [360, 640], [470, 660], [580, 560], [700, 520], [840, 380]] : [[240, 420], [360, 470], [470, 450], [580, 560], [700, 600], [840, 690]];
    pts.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.lineWidth = 12; ctx.strokeStyle = naik ? '#2BC48A' : '#FF4D4D'; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
    M.teks.tulis(ctx, d.judulLayar || 'TARGET 2026', 540, 360, { ukuran: 34, warna: '#1B2A4A' });
    // meja panjang
    lantai(ctx, '#3B2A20', '#24180F', LANTAI);
    ctx.beginPath(); ctx.moveTo(-200, 1420); ctx.lineTo(1280, 1420); ctx.lineTo(1340, 1700); ctx.lineTo(-260, 1700); ctx.closePath(); ctx.fillStyle = '#7A4E2D'; ctx.fill();
    ctx.fillStyle = '#5C3A21'; ctx.fillRect(-260, 1700, 1600, 60);
    for (let i = 0; i < 5; i++) { const x = 0 + i * 260; G.isiRR(ctx, x, 1460, 150, 46, 6, '#F4F1EA'); G.isiRR(ctx, x + 180, 1420, 26, 70, 8, 'rgba(173,216,230,.85)'); G.isiRR(ctx, x + 178, 1410, 30, 14, 4, '#2F6FED'); }
  };

  L.ruang_tamu = function (ctx, d, env) {
    const t = env.t;
    ctx.fillStyle = '#F3E9DC'; ctx.fillRect(X0, Y0, X1 - X0, LANTAI - Y0);
    ctx.save(); ctx.globalAlpha = 0.25; for (let x = X0; x < X1; x += 60) G.garis(ctx, [x, Y0, x, LANTAI], 3, '#D9C7B0', 'butt'); ctx.restore();
    ctx.fillStyle = '#C8B6A0'; ctx.fillRect(X0, 1480, X1 - X0, 80);
    jendela(ctx, 640, 420, 340, 420, d.waktu === 'malam' ? '#1F2A4D' : '#A9D6F5', '#FFFFFF');
    // jam dinding
    ctx.save(); ctx.translate(260, 470); G.lingkaran(ctx, 0, 0, 90, '#fff'); ctx.lineWidth = 10; ctx.strokeStyle = '#3D405B'; ctx.beginPath(); ctx.arc(0, 0, 90, 0, 7); ctx.stroke();
    const jm = t * 0.6; G.garis(ctx, [0, 0, Math.sin(jm) * 46, -Math.cos(jm) * 46], 9, '#3D405B'); G.garis(ctx, [0, 0, Math.sin(jm * 8) * 68, -Math.cos(jm * 8) * 68], 5, '#E63946'); ctx.restore();
    // tv & rak
    G.isiRR(ctx, 80, 980, 460, 290, 14, '#1E1E24'); G.isiRR(ctx, 96, 996, 428, 258, 8, '#2F6FED');
    ctx.save(); ctx.globalAlpha = 0.5; G.isiRR(ctx, 120, 1200, 380, 34, 6, '#FF4D4D'); ctx.restore();
    G.isiRR(ctx, 40, 1270, 540, 210, 10, '#8C5E3C'); G.isiRR(ctx, 70, 1300, 220, 150, 8, '#7A4E2D'); G.isiRR(ctx, 330, 1300, 220, 150, 8, '#7A4E2D');
    tanaman(ctx, 960, 1480, 1.1);
    lantai(ctx, '#B98B5E', '#9C7148');
    ctx.save(); ctx.globalAlpha = 0.5; G.elips(ctx, 540, 1760, 520, 120, '#C0504D'); ctx.restore();
  };

  L.dapur = function (ctx, d, env) {
    const t = env.t;
    ctx.fillStyle = '#E8F1F2'; ctx.fillRect(X0, Y0, X1 - X0, LANTAI - Y0);
    for (let y = 700; y < 1300; y += 70) for (let x = X0; x < X1; x += 70) { ctx.fillStyle = ((x + y) / 70) % 2 ? '#D7E8EA' : '#E3F0F1'; ctx.fillRect(x, y, 68, 68); }
    // rak atas
    G.isiRR(ctx, -100, 380, 1280, 260, 10, '#9C6644'); for (let i = 0; i < 6; i++) G.isiRR(ctx, -80 + i * 210, 400, 190, 220, 8, '#B07D56');
    // meja kompor
    G.isiRR(ctx, -200, 1260, 1480, 40, 4, '#5E6472'); ctx.fillStyle = '#8D6E63'; ctx.fillRect(-200, 1300, 1480, 260);
    G.isiRR(ctx, 260, 1200, 360, 62, 8, '#2B2D42'); for (const bx of [350, 530]) { G.elips(ctx, bx, 1206, 60, 12, '#111'); ctx.save(); ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 20 + bx); G.elips(ctx, bx, 1196, 40, 8, '#4CC9F0'); ctx.restore(); }
    G.isiRR(ctx, 300, 1080, 120, 110, 12, '#ADB5BD'); G.isiRR(ctx, 290, 1076, 140, 18, 8, '#6C757D');
    // tabung gas hijau
    M.BENDA.tabung_gas && M.BENDA.tabung_gas(ctx, 820, 1500, 1, env);
    lantai(ctx, '#CFC6B8', '#B3A896');
  };

  L.spbu = function (ctx, d, env) {
    langit(ctx, '#8FD0F5', '#E6F5FD');
    // kanopi
    ctx.fillStyle = '#F1F1F1'; ctx.fillRect(-260, 420, 1600, 140); ctx.fillStyle = '#D62828'; ctx.fillRect(-260, 540, 1600, 40); ctx.fillStyle = '#1D4E89'; ctx.fillRect(-260, 420, 1600, 30);
    for (const px of [160, 920]) { ctx.fillStyle = '#E5E5E5'; ctx.fillRect(px - 26, 580, 52, LANTAI - 580); }
    // pompa
    for (const px of [360, 720]) {
      G.isiRR(ctx, px - 90, 940, 180, 560, 18, '#F8F9FA'); G.isiRR(ctx, px - 90, 940, 180, 80, 18, '#D62828');
      G.isiRR(ctx, px - 64, 1060, 128, 120, 8, '#1B263B');
      ctx.save(); ctx.fillStyle = '#7CFC9A'; ctx.font = '600 40px Anton'; ctx.textAlign = 'center'; ctx.fillText(d.harga || '10.000', px, 1136); ctx.restore();
      G.garis(ctx, [px + 90, 1200, px + 130, 1260, px + 120, 1400], 12, '#222');
    }
    // papan harga
    G.isiRR(ctx, 820, 700, 300, 380, 12, '#1D4E89'); M.teks.tulis(ctx, 'HARGA', 970, 750, { ukuran: 36, warna: '#fff' });
    ['RON90', 'RON92', 'SOLAR'].forEach((s, i) => { G.isiRR(ctx, 840, 790 + i * 92, 260, 76, 8, '#0B2545'); ctx.save(); ctx.fillStyle = '#FFC93C'; ctx.font = '600 34px Anton'; ctx.textAlign = 'left'; ctx.fillText(s, 856, 842 + i * 92); ctx.textAlign = 'right'; ctx.fillStyle = '#FF6B6B'; ctx.fillText(['10.000', '12.500', '6.800'][i], 1086, 842 + i * 92); ctx.restore(); });
    lantai(ctx, '#B8BEC6', '#8D949E');
    for (let x = X0; x < X1; x += 200) G.isiRR(ctx, x, 1700, 120, 14, 6, '#F2F2F2');
  };

  L.bank_atm = function (ctx, d, env) {
    ctx.fillStyle = '#E9EEF5'; ctx.fillRect(X0, Y0, X1 - X0, LANTAI - Y0);
    G.isiRR(ctx, -260, 300, 1600, 120, 0, '#0B3D91'); M.teks.tulis(ctx, d.namaBank || 'BANK SEJAHTERA', 540, 362, { ukuran: 56, warna: '#FFC93C' });
    for (const ax of [220, 540, 860]) {
      G.isiRR(ctx, ax - 130, 640, 260, 880, 20, '#5C677D'); G.isiRR(ctx, ax - 110, 700, 220, 170, 10, '#0F172A'); G.isiRR(ctx, ax - 96, 714, 192, 142, 6, '#38BDF8');
      ctx.save(); ctx.globalAlpha = 0.7; M.teks.tulis(ctx, d.layar || 'SALDO', ax, 784, { ukuran: 32, warna: '#0F172A' }); ctx.restore();
      G.isiRR(ctx, ax - 90, 920, 180, 110, 8, '#3E4C63'); for (let k = 0; k < 12; k++) G.isiRR(ctx, ax - 78 + (k % 4) * 42, 930 + Math.floor(k / 4) * 32, 34, 24, 4, '#C9D1DD');
      G.isiRR(ctx, ax - 70, 1080, 140, 16, 6, '#111');
    }
    lantai(ctx, '#CDD5E0', '#AEB8C6');
    // tali antrean
    for (const tx of [100, 540, 980]) { G.isiRR(ctx, tx - 10, 1380, 20, 180, 8, '#C9A227'); G.lingkaran(ctx, tx, 1376, 16, '#C9A227'); }
    ctx.beginPath(); ctx.moveTo(100, 1400); ctx.quadraticCurveTo(320, 1460, 540, 1400); ctx.quadraticCurveTo(760, 1460, 980, 1400); ctx.lineWidth = 12; ctx.strokeStyle = '#C1121F'; ctx.stroke();
  };

  L.sekolah = function (ctx, d, env) {
    ctx.fillStyle = '#FFF3D6'; ctx.fillRect(X0, Y0, X1 - X0, LANTAI - Y0);
    ctx.fillStyle = '#9BC4A0'; ctx.fillRect(X0, 1200, X1 - X0, LANTAI - 1200);
    G.isiRR(ctx, 100, 380, 880, 500, 14, '#7A4E2D'); G.isiRR(ctx, 124, 404, 832, 452, 6, '#2F5D50');
    ctx.save(); ctx.fillStyle = '#F1FAEE'; ctx.font = '600 52px Poppins'; ctx.textAlign = 'center'; ctx.fillText(d.papan || '2 + 2 = ?', 540, 600); ctx.font = '600 34px Poppins'; ctx.globalAlpha = 0.6; ctx.fillText(d.papan2 || 'PR: jangan lupa', 540, 680); ctx.restore();
    G.isiRR(ctx, 760, 880, 160, 20, 4, '#7A4E2D');
    jendela(ctx, -200, 400, 220, 360, '#A9D6F5', '#fff');
    lantai(ctx, '#D4B483', '#B89B6C');
    for (const mx of [200, 880]) { G.isiRR(ctx, mx - 140, 1460, 280, 40, 6, '#C08552'); ctx.fillStyle = '#8C5E3C'; ctx.fillRect(mx - 120, 1500, 20, 120); ctx.fillRect(mx + 100, 1500, 20, 120); }
  };

  L.bursa = function (ctx, d, env) {
    const t = env.t; const arah = d.arah || (d.grafik && d.grafik.arah) || env.story.arahPasar || null; const turun = arah === 'turun';
    ctx.fillStyle = '#0B1020'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    for (let k = 0; k < 6; k++) {
      const x = -220 + (k % 3) * 520, y = 240 + Math.floor(k / 3) * 520;
      G.isiRR(ctx, x, y, 480, 440, 14, '#141B33'); G.isiRR(ctx, x + 12, y + 12, 456, 416, 8, '#0E1428');
      const r = M.acak(k * 7 + 3); let v = 200;
      for (let i = 0; i < 16; i++) {
        const dv = (r() - (arah === 'turun' ? 0.66 : arah === 'naik' ? 0.34 : 0.5)) * 70; const o = v, c2 = v + dv; v = c2;
        const cx = x + 36 + i * 26; const naik = c2 < o;
        const yo = y + 60 + Math.min(Math.max(o, 20), 380), yc = y + 60 + Math.min(Math.max(c2, 20), 380);
        G.garis(ctx, [cx, Math.min(yo, yc) - 14, cx, Math.max(yo, yc) + 14], 3, naik ? '#2BC48A' : '#FF4D4D', 'butt');
        ctx.fillStyle = naik ? '#2BC48A' : '#FF4D4D'; ctx.fillRect(cx - 8, Math.min(yo, yc), 16, Math.max(6, Math.abs(yc - yo)));
      }
    }
    // pita ticker
    ctx.fillStyle = '#111827'; ctx.fillRect(X0, 1300, X1 - X0, 90);
    ctx.save(); ctx.beginPath(); ctx.rect(X0, 1300, X1 - X0, 90); ctx.clip();
    ctx.font = '600 44px Anton'; ctx.textBaseline = 'middle';
    // isi pita: nama pasar dari data (d.pasar) atau umum; panah & warna mengikuti arah berita, netral bila tak diketahui
    const nama = (d.pasar && d.pasar.length ? d.pasar : ['IHSG', 'EMAS', 'RUPIAH', 'SAHAM', 'KRIPTO']);
    const rr = M.acak(31); const isi = nama.map((n) => arah ? `${n} ${arah === 'naik' ? '▲' : '▼'} ${(1 + rr() * 9).toFixed(1).replace('.', ',')}%` : n);
    const warnaPita = arah === 'naik' ? '#2BC48A' : arah === 'turun' ? '#FF6B6B' : '#C9D3EA';
    let x = -((t * 160) % 1400) - 200;
    for (let rpt = 0; rpt < 3; rpt++) for (const s2 of isi) { ctx.fillStyle = warnaPita; ctx.fillText(s2, x, 1346); x += ctx.measureText(s2).width + 70; }
    ctx.restore();
    lantai(ctx, '#151C33', '#0A0F1E');
  };

  L.desa_sawah = function (ctx, d, env) {
    const t = env.t;
    langit(ctx, '#8ED1F4', '#F4F1D0', 1100);
    awan(ctx, 100 + (t * 7) % 140, 300, 1.1); awan(ctx, 700, 220, 0.8, 0.85);
    ctx.beginPath(); ctx.moveTo(X0, 1100); ctx.lineTo(120, 640); ctx.lineTo(420, 1100); ctx.closePath(); ctx.fillStyle = '#7A9CC6'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(240, 1100); ctx.lineTo(720, 560); ctx.lineTo(1340, 1100); ctx.closePath(); ctx.fillStyle = '#6C8EBF'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(620, 680); ctx.lineTo(720, 560); ctx.lineTo(820, 680); ctx.quadraticCurveTo(720, 650, 620, 680); ctx.fillStyle = '#fff'; ctx.fill();
    const hijau = ['#8CC63F', '#7DB83A', '#9BD150', '#6FAE34', '#86C13F'];
    for (let i = 0; i < 6; i++) { const y = 1100 + i * 80; ctx.beginPath(); ctx.moveTo(X0, y); for (let x = X0; x <= X1; x += 80) ctx.lineTo(x, y + Math.sin(x * 0.006 + i) * 20); ctx.lineTo(X1, Y1); ctx.lineTo(X0, Y1); ctx.closePath(); ctx.fillStyle = hijau[i % 5]; ctx.fill(); }
    // gubuk
    ctx.save(); ctx.translate(880, 1300); ctx.beginPath(); ctx.moveTo(-130, 0); ctx.lineTo(0, -110); ctx.lineTo(130, 0); ctx.closePath(); ctx.fillStyle = '#B5835A'; ctx.fill(); ctx.fillStyle = '#8C5E3C'; ctx.fillRect(-100, 0, 14, 140); ctx.fillRect(86, 0, 14, 140); ctx.fillRect(-100, 80, 200, 16); ctx.restore();
    lantai(ctx, '#7DB83A', '#5E9A2B');
  };

  L.rumah_mewah = function (ctx, d, env) {
    langit(ctx, '#7EC4F2', '#E3F4FD');
    awan(ctx, 120, 300, 1);
    ctx.fillStyle = '#F7F3EA'; ctx.fillRect(-60, 640, 1200, 860);
    ctx.beginPath(); ctx.moveTo(-120, 660); ctx.lineTo(540, 360); ctx.lineTo(1200, 660); ctx.closePath(); ctx.fillStyle = '#3D405B'; ctx.fill();
    for (let i = 0; i < 6; i++) { ctx.fillStyle = '#FFFFFF'; ctx.fillRect(40 + i * 200, 700, 40, 800); }
    for (let i = 0; i < 5; i++) jendela(ctx, 110 + i * 200, 760, 100, 160, '#BDE0FE', '#C9A227');
    G.isiRR(ctx, 470, 1160, 140, 340, 8, '#7A4E2D'); G.lingkaran(ctx, 590, 1340, 8, '#C9A227');
    lantai(ctx, '#9DBF7A', '#7DA05E');
    // kolam renang
    ctx.beginPath(); ctx.ellipse(540, 1760, 600, 110, 0, 0, 7); ctx.fillStyle = '#E9F5FF'; ctx.fill(); ctx.beginPath(); ctx.ellipse(540, 1760, 560, 90, 0, 0, 7); ctx.fillStyle = '#48CAE4'; ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.4; for (let k = 0; k < 6; k++) G.garis(ctx, [200 + k * 120, 1750 + Math.sin(env.t * 2 + k) * 8, 260 + k * 120, 1750 + Math.sin(env.t * 2 + k) * 8], 5, '#fff'); ctx.restore();
  };

  L.rumah_sakit_luar = L.kantor_pemerintah; // cadangan sopan

  L.polos = function (ctx, d, env) {
    const w = d.warna || C.navy;
    ctx.fillStyle = G.gradRadial(ctx, 540, 900, 100, 1500, [[0, W.terang(w, 0.15)], [1, W.gelap(w, 0.35)]]);
    ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  };

  // sinar komik (untuk reaksi / punchline)
  L.sinar = function (ctx, d, env) {
    const w = d.warna || C.kuning;
    ctx.fillStyle = w; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    ctx.save(); ctx.globalAlpha = 0.5; G.sinar(ctx, 540, 900, 2200, 18, env.t * 0.25, W.terang(w, 0.25), W.gelap(w, 0.08)); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.2; const r = M.acak(5); for (let i = 0; i < 160; i++) G.lingkaran(ctx, X0 + r() * (X1 - X0), Y0 + r() * (Y1 - Y0), 6 + r() * 6, '#000'); ctx.restore();
  };

  /** Lapisan waktu: siang (tanpa), sore, malam, hujan. */
  M.lapisWaktu = function (ctx, waktu, t) {
    if (!waktu || waktu === 'siang') return;
    ctx.save();
    if (waktu === 'sore') { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(255,170,110,0.35)'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); }
    if (waktu === 'malam') { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(40,55,110,0.62)'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); }
    if (waktu === 'hujan') {
      ctx.fillStyle = 'rgba(90,110,140,0.32)'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
      ctx.globalAlpha = 0.45; ctx.strokeStyle = '#DCE8F5'; ctx.lineWidth = 3; const r = M.acak(3);
      for (let i = 0; i < 140; i++) { const x = X0 + r() * (X1 - X0), y = ((r() * 2400 + t * 1800) % 2400) + Y0; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 46); ctx.stroke(); }
    }
    ctx.restore();
  };

  M.DAFTAR_LATAR = Object.keys(L).filter((k) => !['rumah_sakit_luar'].includes(k));
  if (typeof module === 'object' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
