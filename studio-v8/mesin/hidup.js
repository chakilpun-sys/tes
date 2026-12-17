/**
 * Studio v8 — mesin/hidup.js
 * Gaya "Benda Bicara": benda sehari-hari diberi mata, alis, mulut (ikut suara), tangan karet & kaki.
 * Berisi: 12 benda rumah tangga baru + templat adegan `benda_bicara` (1–2 benda, balon, stiker).
 * Dimuat setelah adegan.js (butuh M._bantuAdegan).
 */
(function (root) {
  'use strict';
  const M = root.MESIN; const G = M.g; const W = M.warna; const E = M.ease;
  const { clamp, lerp } = M; const A = M.ADEGAN; const B = M.BENDA;
  const H = M._bantuAdegan;
  const GARIS = '#1D1A2B';
  const mulai = (ctx, x, y, s, rot) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(s, s); };
  const tepi = (ctx, w = 8, c = GARIS) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineJoin = 'round'; ctx.stroke(); };

  // ====================================================================== benda rumah tangga baru
  B.kasur = (ctx, x, y, s = 1) => {
    mulai(ctx, x, y, s);
    G.isiRR(ctx, -250, -40, 30, 40, 6, '#6E4428'); G.isiRR(ctx, 220, -40, 30, 40, 6, '#6E4428');
    G.rr(ctx, -260, -200, 520, 170, 40); ctx.fillStyle = '#F4F1EA'; ctx.fill(); tepi(ctx);
    G.rr(ctx, -260, -120, 520, 90, 30); ctx.fillStyle = '#5B8DEF'; ctx.fill(); tepi(ctx, 6);
    ctx.save(); ctx.globalAlpha = 0.25; for (let i = -3; i <= 3; i++) G.garis(ctx, [i * 70, -110, i * 70 + 20, -40], 6, '#fff'); ctx.restore();
    ctx.restore();
  };
  B.bantal = (ctx, x, y, s = 1) => {
    mulai(ctx, x, y, s);
    ctx.beginPath(); ctx.moveTo(-170, -20); ctx.quadraticCurveTo(-200, -120, -160, -220); ctx.quadraticCurveTo(0, -250, 160, -220); ctx.quadraticCurveTo(200, -120, 170, -20); ctx.quadraticCurveTo(0, 10, -170, -20); ctx.closePath();
    ctx.fillStyle = '#FFF4E0'; ctx.fill(); tepi(ctx);
    ctx.save(); ctx.globalAlpha = 0.18; G.elips(ctx, 60, -60, 90, 30, '#C9A26B'); ctx.restore();
    ctx.restore();
  };
  B.sikat_gigi = (ctx, x, y, s = 1) => {
    mulai(ctx, x, y, s);
    G.rr(ctx, -45, -380, 90, 380, 40); ctx.fillStyle = '#2EC4B6'; ctx.fill(); tepi(ctx);
    G.isiRR(ctx, -20, -340, 40, 240, 18, 'rgba(255,255,255,.35)');
    for (let i = 0; i < 7; i++) { G.isiRR(ctx, -40 + i * 12, -470, 9, 90, 4, i % 2 ? '#FFFFFF' : '#8FD3FF'); }
    G.rr(ctx, -46, -400, 92, 26, 8); ctx.fillStyle = '#239E93'; ctx.fill(); tepi(ctx, 5);
    ctx.restore();
  };
  B.panci = (ctx, x, y, s = 1) => {
    mulai(ctx, x, y, s);
    G.rr(ctx, -270, -190, 60, 34, 14); ctx.fillStyle = '#2B2B33'; ctx.fill();
    G.rr(ctx, 210, -190, 60, 34, 14); ctx.fillStyle = '#2B2B33'; ctx.fill();
    G.rr(ctx, -210, -230, 420, 230, 30); ctx.fillStyle = '#B8C0CC'; ctx.fill(); tepi(ctx);
    G.isiRR(ctx, -170, -200, 40, 170, 16, 'rgba(255,255,255,.45)');
    ctx.beginPath(); ctx.ellipse(0, -240, 225, 34, 0, 0, Math.PI * 2); ctx.fillStyle = '#9AA3B0'; ctx.fill(); tepi(ctx, 7);
    G.rr(ctx, -40, -300, 80, 40, 16); ctx.fillStyle = '#2B2B33'; ctx.fill();
    ctx.restore();
  };
  B.sandal = (ctx, x, y, s = 1) => {
    mulai(ctx, x, y, s);
    ctx.beginPath(); ctx.ellipse(0, -170, 110, 175, 0, 0, Math.PI * 2); ctx.fillStyle = '#3E7CB1'; ctx.fill(); tepi(ctx);
    ctx.beginPath(); ctx.ellipse(0, -170, 90, 155, 0, 0, Math.PI * 2); ctx.fillStyle = '#F4F1EA'; ctx.fill();
    G.garis(ctx, [0, -290, -80, -170], 20, '#3E7CB1'); G.garis(ctx, [0, -290, 80, -170], 20, '#3E7CB1'); G.lingkaran(ctx, 0, -290, 16, '#2B5D87');
    ctx.restore();
  };
  B.kipas_angin = (ctx, x, y, s = 1, env) => {
    mulai(ctx, x, y, s);
    G.rr(ctx, -110, -40, 220, 40, 16); ctx.fillStyle = '#E9ECEF'; ctx.fill(); tepi(ctx, 6);
    G.isiRR(ctx, -16, -260, 32, 230, 10, '#CED4DA');
    ctx.beginPath(); ctx.arc(0, -400, 170, 0, Math.PI * 2); ctx.fillStyle = 'rgba(173,216,255,.35)'; ctx.fill(); tepi(ctx, 8);
    const rot = env ? env.t * 9 : 0;
    ctx.save(); ctx.translate(0, -400); ctx.rotate(rot); ctx.globalAlpha = 0.85;
    for (let i = 0; i < 3; i++) { ctx.rotate((Math.PI * 2) / 3); ctx.beginPath(); ctx.ellipse(0, -80, 46, 80, 0.3, 0, Math.PI * 2); ctx.fillStyle = '#4DABF7'; ctx.fill(); }
    ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.5; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; G.garis(ctx, [Math.cos(a) * 30, -400 + Math.sin(a) * 30, Math.cos(a) * 165, -400 + Math.sin(a) * 165], 3, '#868E96'); } ctx.restore();
    G.lingkaran(ctx, 0, -400, 30, '#495057');
    ctx.restore();
  };
  B.kulkas = (ctx, x, y, s = 1) => {
    mulai(ctx, x, y, s);
    G.rr(ctx, -150, -560, 300, 560, 30); ctx.fillStyle = '#F8F9FA'; ctx.fill(); tepi(ctx);
    G.garis(ctx, [-150, -380, 150, -380], 7, GARIS);
    G.isiRR(ctx, 100, -520, 18, 110, 9, '#ADB5BD'); G.isiRR(ctx, 100, -340, 18, 150, 9, '#ADB5BD');
    G.isiRR(ctx, -120, -520, 30, 120, 12, 'rgba(173,216,255,.5)');
    G.isiRR(ctx, -120, -20, 30, 20, 4, '#495057'); G.isiRR(ctx, 90, -20, 30, 20, 4, '#495057');
    ctx.restore();
  };
  B.rice_cooker = (ctx, x, y, s = 1) => {
    mulai(ctx, x, y, s);
    G.rr(ctx, -170, -260, 340, 260, 70); ctx.fillStyle = '#FFFFFF'; ctx.fill(); tepi(ctx);
    ctx.beginPath(); ctx.ellipse(0, -255, 170, 60, 0, Math.PI, 0); ctx.fillStyle = '#F06595'; ctx.fill(); tepi(ctx, 7);
    G.rr(ctx, -40, -330, 80, 26, 12); ctx.fillStyle = '#C2255C'; ctx.fill();
    G.isiRR(ctx, -60, -90, 120, 50, 12, '#F1F3F5'); G.lingkaran(ctx, -25, -65, 10, '#FA5252'); G.lingkaran(ctx, 25, -65, 10, '#FAB005');
    ctx.save(); ctx.globalAlpha = 0.35; ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo(-40 + i * 40, -360); ctx.quadraticCurveTo(-55 + i * 40, -400, -40 + i * 40, -430); } ctx.lineWidth = 8; ctx.strokeStyle = '#ADB5BD'; ctx.stroke(); ctx.restore();
    ctx.restore();
  };
  B.remote_tv = (ctx, x, y, s = 1) => {
    mulai(ctx, x, y, s);
    G.rr(ctx, -70, -420, 140, 420, 40); ctx.fillStyle = '#343A40'; ctx.fill(); tepi(ctx);
    G.lingkaran(ctx, 0, -370, 22, '#FA5252');
    for (let r = 0; r < 4; r++) for (let c = -1; c <= 1; c++) G.isiRR(ctx, c * 38 - 14, -150 + r * 34, 28, 22, 6, '#868E96');
    ctx.restore();
  };
  B.jam_weker = (ctx, x, y, s = 1, env) => {
    mulai(ctx, x, y, s);
    const g = env ? Math.sin(env.t * 40) * 0.04 : 0; ctx.rotate(g);
    G.garis(ctx, [-90, -20, -120, 10], 14, GARIS); G.garis(ctx, [90, -20, 120, 10], 14, GARIS);
    G.lingkaran(ctx, -110, -300, 50, '#FAB005'); G.lingkaran(ctx, 110, -300, 50, '#FAB005');
    ctx.beginPath(); ctx.arc(0, -170, 160, 0, Math.PI * 2); ctx.fillStyle = '#E8590C'; ctx.fill(); tepi(ctx);
    ctx.beginPath(); ctx.arc(0, -170, 130, 0, Math.PI * 2); ctx.fillStyle = '#FFF9DB'; ctx.fill();
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; G.garis(ctx, [Math.cos(a) * 112, -170 + Math.sin(a) * 112, Math.cos(a) * 124, -170 + Math.sin(a) * 124], 5, GARIS); }
    ctx.restore();
  };
  B.charger = (ctx, x, y, s = 1) => {
    mulai(ctx, x, y, s);
    G.isiRR(ctx, -50, -420, 22, 70, 6, '#ADB5BD'); G.isiRR(ctx, 28, -420, 22, 70, 6, '#ADB5BD');
    G.rr(ctx, -110, -360, 220, 280, 40); ctx.fillStyle = '#F8F9FA'; ctx.fill(); tepi(ctx);
    ctx.beginPath(); ctx.moveTo(0, -80); ctx.bezierCurveTo(0, -20, 120, -40, 140, 0); ctx.lineWidth = 16; ctx.strokeStyle = '#F8F9FA'; ctx.stroke();
    ctx.restore();
  };
  B.dispenser = (ctx, x, y, s = 1) => {
    mulai(ctx, x, y, s);
    G.rr(ctx, -130, -420, 260, 420, 24); ctx.fillStyle = '#E9ECEF'; ctx.fill(); tepi(ctx);
    G.isiRR(ctx, -90, -250, 180, 90, 12, '#495057');
    G.isiRR(ctx, -60, -232, 26, 40, 6, '#4DABF7'); G.isiRR(ctx, 34, -232, 26, 40, 6, '#FA5252');
    ctx.globalAlpha = 0.85; G.rr(ctx, -95, -720, 190, 300, 50); ctx.fillStyle = 'rgba(120,190,255,.8)'; ctx.fill(); ctx.globalAlpha = 1; tepi(ctx, 6, '#2F6FED');
    ctx.restore();
  };

  // ====================================================================== ukuran benda (titik asal tengah bawah, skala 1)
  // [kiri, kanan, atas, bawah] diukur sekali dari gambar asli; wajah: posisi relatif (0 = atas, 1 = bawah)
  const KOTAK = { uang: [-120, 125, -140, 3], lembar_uang: [-90, 89, -44, 43], koin: [-80, 79, -86, 79], hp: [-70, 69, -260, -1], mikrofon: [-34, 33, -274, 6], dokumen: [-100, 99, -270, -1], tabung_gas: [-96, 95, -290, -1], galon: [-80, 79, -300, -1], karung_beras: [-117, 116, -304, -1], cabai: [-142, 96, -52, 40], tv_berita: [-220, 219, -330, 4], palu: [-138, 95, -142, 161], koper: [-150, 149, -236, -1], kalkulator: [-90, 89, -260, -1], jam_dinding: [-106, 105, -206, 5], megafon: [-104, 88, -104, 83], label_harga: [-165, 169, -70, 72], layar_harga_merah: [-230, 229, -260, -1], kardus: [-130, 129, -200, -1], mobil: [-260, 269, -230, 1], motor: [-210, 209, -256, -1], bendera: [-5, 169, -425, 4], piala: [-159, 158, -300, -1], kursi_empuk: [-190, 189, -420, -1], gelas_kopi: [-40, 39, -100, -1], ember: [-116, 115, -313, -1], papan_tanda: [-170, 169, -420, -1], grafik_turun: [-160, 159, -260, -1], toga: [-150, 149, -120, 72], rumah: [-180, 179, -350, -1], dompet: [-130, 149, -170, -1], laptop: [-230, 229, -250, -1], roket: [-110, 109, -300, 29], api: [-94, 98, -260, -1],
    kasur: [-264, 264, -204, 0], bantal: [-190, 190, -244, 4], sikat_gigi: [-49, 49, -470, 4], panci: [-270, 270, -300, 4], sandal: [-114, 114, -349, 9], kipas_angin: [-174, 174, -574, 4], kulkas: [-154, 154, -564, 4], rice_cooker: [-174, 174, -430, 4], remote_tv: [-74, 74, -424, 4], jam_weker: [-164, 164, -350, 16], charger: [-114, 148, -420, 8], dispenser: [-134, 134, -720, 4] };
  const WAJAH = { tv_berita: { fy: 0.42 }, hp: { fy: 0.42 }, galon: { fy: 0.36 }, tabung_gas: { fy: 0.42 }, koin: { fy: 0.5 }, mobil: { fy: 0.62 }, motor: { fy: 0.45 }, laptop: { fy: 0.35 }, kasur: { fy: 0.42 }, bantal: { fy: 0.48 }, sikat_gigi: { fy: 0.52 }, panci: { fy: 0.58 }, sandal: { fy: 0.6 }, kipas_angin: { fy: 0.3 }, kulkas: { fy: 0.42 }, rice_cooker: { fy: 0.6 }, remote_tv: { fy: 0.33 }, jam_weker: { fy: 0.52 }, charger: { fy: 0.6, fx: -0.06 }, dispenser: { fy: 0.72 }, kursi_empuk: { fy: 0.3 }, rumah: { fy: 0.6 }, bendera: { fy: 0.25, fx: 0.2 }, kardus: { fy: 0.5 }, dompet: { fy: 0.5 }, karung_beras: { fy: 0.42 }, ember: { fy: 0.5 } };
  M.BENDA_HIDUP = Object.keys(KOTAK);

  // ====================================================================== wajah benda
  function gambarWajah(ctx, x, y, u, nama, st, lihat) {
    const e = (M.EKSPRESI && M.EKSPRESI[st.ekspresi]) || (M.EKSPRESI && M.EKSPRESI.netral) || { alis: [0, 0], alisY: 0, mata: 1, mulut: 'senyum_kecil' };
    const t = st.t;
    const r = M.acak(M.hashStr(nama + (st.idx || 0))); const per = 2.4 + r() * 2; const ph = (t + r() * per) % per;
    const kedip = ph < 0.13 ? Math.sin((ph / 0.13) * Math.PI) : 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(u, u);
    if (e.merah) { ctx.save(); ctx.globalAlpha = 0.28 + 0.1 * Math.sin(t * 9); G.elips(ctx, 0, 20, 140, 110, '#FF4D4D'); ctx.restore(); }
    if (e.pipi) { ctx.save(); ctx.globalAlpha = Math.min(0.6, e.pipi * 1.4); G.elips(ctx, -92, 50, 24, 14, '#FF7F9F'); G.elips(ctx, 92, 50, 24, 14, '#FF7F9F'); ctx.restore(); }
    const uk = e.mata * (1 + 0.03 * Math.sin(t * 1.7));
    for (const s of [-1, 1]) {
      const ex = s * 56, ey = 0;
      if (e.mataSenyum && (st.mulut || 0) < 0.45) { ctx.beginPath(); ctx.arc(ex, ey + 10, 26, Math.PI * 1.12, Math.PI * 1.88); ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.strokeStyle = GARIS; ctx.stroke(); continue; }
      const rx = 36 * uk, ry = 44 * uk * (1 - kedip * 0.92);
      G.elips(ctx, ex, ey, rx, Math.max(3, ry), '#FFFFFF'); ctx.beginPath(); ctx.ellipse(ex, ey, rx, Math.max(3, ry), 0, 0, Math.PI * 2); ctx.lineWidth = 7; ctx.strokeStyle = GARIS; ctx.stroke();
      if (kedip < 0.6) {
        const pr = e.mataPutih ? 11 : 17; const px = ex + lihat.x * 14, py = ey + lihat.y * 10 + (e.mataPutih ? 0 : 4);
        ctx.save(); ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2); ctx.clip();
        G.lingkaran(ctx, px, py, pr, GARIS); G.lingkaran(ctx, px + 6, py - 7, pr * 0.32, '#fff');
        if (e.kelopak) { ctx.fillStyle = '#5C5F6E'; ctx.fillRect(ex - rx - 2, ey - ry - 2, rx * 2 + 4, (ry * 2 + 4) * e.kelopak * 0.8); G.garis(ctx, [ex - rx, ey - ry + (ry * 2) * e.kelopak * 0.8, ex + rx, ey - ry + (ry * 2) * e.kelopak * 0.8], 6, GARIS); }
        ctx.restore();
      }
    }
    // alis tebal
    const naik = (e.alisY || 0) * 1.3 + (st.kejutAlis || 0);
    for (const s of [-1, 1]) {
      const a = s < 0 ? e.alis[0] : -e.alis[1];
      ctx.save(); ctx.translate(s * 56, -64 + naik); ctx.rotate(a * 0.9);
      G.garis(ctx, [-28, 0, 28, 0], 13, GARIS); ctx.restore();
    }
    // mulut (ikut suara)
    ctx.save(); ctx.translate(0, 82); ctx.scale(1.25, 1.25); M.gambarMulut(ctx, 0, 0, e.mulut, st.mulut || 0, t, st.visem); ctx.restore();
    // keringat, air mata, tanda tanya
    if (e.keringat) { const p = (t * 0.9) % 1; ctx.save(); ctx.globalAlpha = 1 - p; const sx = 120, sy = -80 + p * 70; ctx.beginPath(); ctx.moveTo(sx, sy - 22); ctx.quadraticCurveTo(sx + 17, sy + 5, sx, sy + 12); ctx.quadraticCurveTo(sx - 17, sy + 5, sx, sy - 22); ctx.fillStyle = '#8FD3FF'; ctx.fill(); ctx.restore(); }
    if (e.air) { const yy = 30 + ((t * 130) % 90); ctx.save(); ctx.globalAlpha = 0.85; G.elips(ctx, -60, yy, 9, 14, '#7EC8FF'); G.elips(ctx, 60, yy + 25, 9, 14, '#7EC8FF'); ctx.restore(); }
    if (e.tanya) M.teks.tulis(ctx, '?', 150, -150 + Math.sin(t * 4) * 8, { ukuran: 110, warna: M.TEMA.warna.kuning, tepi: GARIS, tepiLebar: 10 });
    if (st.ekspresi === 'marah') { ctx.save(); ctx.translate(-150, -120); ctx.rotate(Math.sin(t * 10) * 0.1); for (const a of [0, 1.57, 3.14, 4.71]) { ctx.save(); ctx.rotate(a); G.garis(ctx, [10, 10, 26, 6, 30, 22], 8, '#E03131'); ctx.restore(); } ctx.restore(); }
    ctx.restore();
  }

  // ====================================================================== tangan karet & kaki
  const TANGAN = {
    // [dx, dy] relatif bahu, s = sisi (−1 kiri, +1 kanan). fungsi (s, w) → [x, y]
    diam: (s, w) => [s * 50, 150 + 6 * Math.sin(w.t * 2 + s)],
    bicara: (s, w) => (s > 0 ? [150, -10 + 40 * Math.sin(w.t * 5) * (0.4 + w.amp)] : [s * 50, 150]),
    tangan_terbuka: (s) => [s * 175, -30],
    angkat_bahu: (s) => [s * 180, -70],
    tunjuk: (s) => (s > 0 ? [230, -40] : [s * 50, 150]),
    tunjuk_penonton: (s) => (s > 0 ? [150, 40] : [s * 50, 150]),
    tunjuk_atas: (s) => (s > 0 ? [90, -260] : [s * 50, 150]),
    panik: (s, w) => [s * 110 + 15 * Math.sin(w.t * 14 + s), -230 + 25 * Math.sin(w.t * 12 + s)],
    sorak: (s, w) => [s * 140, -250 + 20 * Math.sin(w.t * 9 + s)],
    pinggang: (s) => [s * 60, 110],
    sedekap: (s) => [-s * 70, 70],
    dada: (s) => (s > 0 ? [-40, 40] : [s * 50, 150]),
    dadah: (s, w) => (s > 0 ? [150 + 30 * Math.sin(w.t * 9), -220] : [s * 50, 150]),
    mikir: (s) => (s > 0 ? ['wajah', 0, 130] : [s * 50, 150]),
    tepuk_jidat: (s) => (s > 0 ? ['wajah', 0, -60] : [s * 50, 150])
  };
  function posTangan(pose, s, w, fokus) {
    const f = TANGAN[pose] || TANGAN.bicara; const p = f(s, w);
    if (p[0] === 'wajah') return { abs: true, x: fokus.x + p[1] * w.u, y: fokus.y + p[2] * w.u };
    return { abs: false, x: p[0] * w.u, y: p[1] * w.u };
  }
  function gambarLengan(ctx, bx, by, hx, hy, s, u, tunjuk) {
    const mx = (bx + hx) / 2 + s * 40 * u, my = (by + hy) / 2 + 50 * u;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(mx, my, hx, hy); ctx.lineWidth = 17 * u; ctx.lineCap = 'round'; ctx.strokeStyle = GARIS; ctx.stroke();
    // sarung tangan putih
    G.lingkaran(ctx, hx, hy, 30 * u, '#FFFFFF'); ctx.beginPath(); ctx.arc(hx, hy, 30 * u, 0, Math.PI * 2); ctx.lineWidth = 6 * u; ctx.strokeStyle = GARIS; ctx.stroke();
    if (tunjuk) { G.garis(ctx, [hx, hy, hx + s * 46 * u, hy - 6 * u], 16 * u, GARIS); G.garis(ctx, [hx, hy, hx + s * 44 * u, hy - 6 * u], 8 * u, '#FFFFFF'); }
    else { G.lingkaran(ctx, hx - s * 22 * u, hy - 18 * u, 11 * u, '#FFFFFF'); ctx.beginPath(); ctx.arc(hx - s * 22 * u, hy - 18 * u, 11 * u, 0, Math.PI * 2); ctx.lineWidth = 5 * u; ctx.stroke(); }
  }
  function gambarKaki(ctx, x, y, u, fase, jalan) {
    for (const s of [-1, 1]) {
      const ay = jalan ? Math.sin(fase + (s > 0 ? Math.PI : 0)) * 22 * u : 0;
      const kx = x + s * 46 * u, ky = y + 105 * u - Math.max(0, ay);
      G.garis(ctx, [x + s * 40 * u, y, kx, ky], 17 * u, GARIS);
      ctx.beginPath(); ctx.ellipse(kx + s * 18 * u, ky + 6 * u, 40 * u, 20 * u, 0, 0, Math.PI * 2); ctx.fillStyle = '#E03131'; ctx.fill(); ctx.lineWidth = 6 * u; ctx.strokeStyle = GARIS; ctx.stroke();
      G.isiRR(ctx, kx - 14 * u + s * 18 * u, ky + 8 * u, 40 * u, 10 * u, 4 * u, '#FFFFFF');
    }
  }

  // ====================================================================== benda hidup utuh
  /**
   * Gambar satu benda bicara. x = tengah, lantai = garis lantai, tinggi/lebar maksimum layar.
   * Kembalikan posisi kepala untuk balon.
   */
  function bendaHidup(ctx, nama, x, lantai, tMaks, lMaks, st, env, o = {}) {
    if (!M.BENDA[nama]) nama = 'galon';
    const kb = KOTAK[nama] || [-120, 120, -300, 0];
    const w = kb[1] - kb[0], h = kb[3] - kb[2];
    const k = Math.min(tMaks / h, lMaks / w);
    const wS = w * k, hS = h * k;
    const u = clamp(Math.min(wS, hS) / 430, 0.55, 1.2);
    const amp = st.mulut || 0;
    // pantulan saat bicara, napas, kejutan lompat
    const napas = Math.sin(st.t * 2.2 + (o.idx || 0)) * 0.012;
    const sqY = 1 + napas + amp * 0.045, sqX = 1 - napas * 0.6 - amp * 0.025;
    const lompat = st.kejut ? Math.abs(Math.exp(-5 * st.kejut) * Math.sin(st.kejut * 16)) * 60 : 0;
    const jalan = !!o.jalan; let hop = jalan ? Math.abs(Math.sin(o.fase || 0)) * 18 : 0;
    if (nama === 'pocong') hop = Math.abs(Math.sin(st.t * (amp > 0.1 ? 7 : 3))) * (jalan ? 70 : 34);
    if (nama === 'kuntilanak') hop = 60 + Math.sin(st.t * 2) * 22;
    let kakiY = lantai - 110 * u;          // pangkal kaki = dasar benda
    const wjFy = (WAJAH[nama] || {}).fy ?? 0.45;
    if (o.wajahY) kakiY += o.wajahY - (kakiY - (hS - h * wjFy * k)); // close-up: geser supaya wajah di tinggi yang diminta
    const dasar = kakiY - lompat - hop;
    const miring = (o.miring || 0) + Math.sin(st.t * 1.3 + (o.idx || 0)) * 0.015 + (st.pose === 'angkat_bahu' ? Math.sin(st.poseSejak * 6) * 0.03 : 0);
    const mx = (kb[0] + kb[1]) / 2;
    const wj = WAJAH[nama] || {}; const fy = wj.fy ?? 0.45; const fxR = wj.fx || 0;
    // posisi wajah (koordinat layar)
    const wajah = { x: x + (fxR * w) * k * sqX, y: dasar - (hS - h * fy * k) * sqY };
    const bahuY = wajah.y + 120 * u;
    const bahuX = Math.min(wS / 2 - 10, 230 * u + wS * 0.2);
    // bayangan
    G.bayangan(ctx, x, lantai + 6, Math.max(120, wS * 0.45), 0.22);
    const w2 = { t: st.t, amp, u };
    const pose = st.pose || 'diam'; const poseL = st.poseLama || pose; const pk = E.outBack(clamp((st.poseSejak ?? 1) / 0.28, 0, 1));
    const tangan = [-1, 1].map((s) => {
      const a = posTangan(poseL, s, w2, wajah), b = posTangan(pose, s, w2, wajah);
      const bx = x + s * bahuX, by = bahuY;
      const ax = a.abs ? a.x : bx + a.x, ay = a.abs ? a.y : by + a.y; const cx = b.abs ? b.x : bx + b.x, cy = b.abs ? b.y : by + b.y;
      return { s, bx, by, hx: lerp(ax, cx, pk), hy: lerp(ay, cy, pk), tunjuk: /tunjuk/.test(pose) && s > 0, depan: pose === 'sedekap' || ((pose === 'mikir' || pose === 'tepuk_jidat' || pose === 'dada') && s > 0) };
    });
    const tanpaKaki = nama === 'pocong' || nama === 'kuntilanak', tanpaTangan = nama === 'pocong';
    if (!tanpaKaki) gambarKaki(ctx, x, kakiY - hop - lompat, u, o.fase || 0, jalan);
    // lengan belakang
    if (!tanpaTangan) tangan.filter((t) => !t.depan).forEach((t) => gambarLengan(ctx, t.bx, t.by, t.hx, t.hy, t.s, u, t.tunjuk));
    // badan benda
    ctx.save(); ctx.translate(x, dasar); ctx.rotate(miring); ctx.scale(sqX * (o.cermin ? -1 : 1), sqY);
    M.BENDA[nama](ctx, -mx * k, -kb[3] * k, k, env, o.opsiBenda || {});
    ctx.restore();
    // wajah
    gambarWajah(ctx, wajah.x, wajah.y, u, nama, { ...st, idx: o.idx || 0, kejutAlis: st.kejut ? -18 * Math.exp(-4 * st.kejut) : 0 }, o.lihat || { x: 0, y: 0 });
    // lengan depan
    if (!tanpaTangan) tangan.filter((t) => t.depan).forEach((t) => gambarLengan(ctx, t.bx, t.by, t.hx, t.hy, t.s, u, t.tunjuk));
    return { x: wajah.x, y: dasar - hS * sqY - 30, wajah, u };
  }
  M.bendaHidup = bendaHidup;

  // ====================================================================== "kamu": manusia yang hadir di sketsa POV
  const _manusia = new Map();
  /** cfg: { sk, x, kepalaY, rot } — kepalaY = tinggi pusat kepala di layar */
  function manusiaRaksasa(ctx, d, env, k, cfg) {
    const kostum = d.kostumManusia || 'warga';
    if (!_manusia.has(kostum)) _manusia.set(kostum, M.buatTokoh(kostum, 11));
    const tk = _manusia.get(kostum);
    const bicara = !!k.manusia;
    const sejak = env.lt - (k.t || 0);
    const masuk = E.outBack(clamp(env.lt / 0.45, 0, 1));
    const eks = k.eksM || d.ekspresiManusia || (bicara ? 'senang' : 'netral');
    const st = { t: env.t + 3.3, pose: bicara ? (cfg.pose || 'tunjuk') : (cfg.poseDiam || 'diam'), poseLama: 'diam', poseSejak: bicara ? sejak : 1, ekspresi: eks, mulut: bicara ? clamp(env.amplop * 1.7, 0, 1) : 0, visem: bicara ? env.visem : null, kejut: 0, hadap: cfg.hadap ?? -0.55, lihatX: -1, lihatY: 0.3 };
    const maju = bicara ? E.outC(clamp(sejak / 0.3, 0, 1)) * 30 : 0;
    const sk = cfg.sk;
    const x = lerp(1400, cfg.x, masuk) - maju, y = cfg.kepalaY + 600 * sk;
    ctx.save(); ctx.translate(x, y); ctx.rotate((cfg.rot ?? -0.16) + Math.sin(env.t * 1.1) * 0.015); ctx.scale(sk, sk);
    M.gambarTokoh(ctx, tk, st);
    ctx.restore();
    return tk;
  }
  /** Tangan raksasa "kamu" masuk dari kanan, mencolek/meraih benda. */
  function tanganRaksasa(ctx, env, tx, ty, kulit, lengan) {
    const p = E.outBack(clamp((env.lt - 0.15) / 0.5, 0, 1)); if (p <= 0) return;
    const colek = Math.max(0, Math.sin(env.lt * 5)) * 26;
    const hx = lerp(1300, tx + 70, p) - colek, hy = ty;
    ctx.save();
    ctx.beginPath(); ctx.moveTo(1200, hy + 150); ctx.lineTo(hx + 90, hy + 46); ctx.lineTo(hx + 90, hy - 50); ctx.lineTo(1200, hy + 10); ctx.closePath(); ctx.fillStyle = kulit; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = GARIS; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(1200, hy + 170); ctx.lineTo(hx + 210, hy + 96); ctx.lineTo(hx + 210, hy - 76); ctx.lineTo(1200, hy - 20); ctx.closePath(); ctx.fillStyle = lengan || '#7B5CC4'; ctx.fill(); ctx.stroke();
    G.elips(ctx, hx + 40, hy, 78, 62, kulit); ctx.beginPath(); ctx.ellipse(hx + 40, hy, 78, 62, 0, 0, Math.PI * 2); ctx.stroke();
    // telunjuk mencolek + jari menekuk
    G.rr(ctx, hx - 110, hy - 22, 130, 40, 20); ctx.fillStyle = kulit; ctx.fill(); ctx.stroke();
    for (let i = 0; i < 3; i++) { G.rr(ctx, hx - 20, hy + 6 + i * 20, 60, 26, 13); ctx.fillStyle = kulit; ctx.fill(); ctx.lineWidth = 5; ctx.stroke(); }
    ctx.restore();
  }

  // ====================================================================== templat adegan
  // shot (sketsa POV): dua | lebar | tangan | kamu ; dekat = close-up wajah benda
  A.benda_bicara = {
    gambar(ctx, d, env) {
      const LANTAI = H.LANTAI;
      H.latar(ctx, d, env, 'ruang_tamu'); if (M.lapisWaktu) M.lapisWaktu(ctx, d.waktu, env.t);
      const tokoh = (d.tokoh && d.tokoh.length) ? d.tokoh : [{ kostum: 'galon' }];
      const n = Math.min(2, tokoh.length);
      const kepala = [];
      const dekat = !!d.dekat;
      const { k } = H.ketukanAktif(d, env.lt);
      const pov = !!d.pov && !dekat && n === 1;
      const shot = pov ? (d.shot || 'dua') : null;
      (d.benda || []).slice(0, 1).forEach((b) => H.bendaMelayang(ctx, b, n === 1 ? 870 : 540, 640, 0.55, env, 0.3));
      // tata letak per shot
      const L = { dua: { x: 420, t: 820, l: 620, m: { sk: 1.55, x: 965, kepalaY: 790 } }, lebar: { x: 380, t: 600, l: 470, m: { sk: 1.15, x: 820, kepalaY: 960, rot: -0.08 } }, tangan: { x: 470, t: 860, l: 700 }, kamu: { x: 215, t: 430, l: 330, m: { sk: 2.35, x: 700, kepalaY: 690, rot: -0.05, hadap: -0.3 }, depan: true } }[shot] || null;
      let tkM = null;
      const gambarBenda = () => {
        for (let i = 0; i < n; i++) {
          const st = H.stTokoh(d, env, i);
          let x = L ? L.x : n === 1 ? 540 : (i === 0 ? 290 : 790); let jalan = false; let fase = 0;
          if (d.masuk !== false && i === 0 && !(L && L.depan)) { const p = clamp(env.lt / 0.55, 0, 1); x = lerp(n === 1 ? -320 : -300, x, E.outC(p)); jalan = p < 1; fase = env.lt * 16; }
          const lihat = n === 1 ? { x: Math.sin(env.t * 0.7) * 0.25, y: 0.05 } : { x: i === 0 ? 0.8 : -0.8, y: 0 };
          if (st.bicaraAktif && n > 1) lihat.x *= 0.4;
          if (L) { lihat.x = 0.7; lihat.y = shot === 'kamu' ? -0.5 : -0.2; }
          const tMaks = dekat ? 1150 : L ? L.t : n === 1 ? 820 : 600; const lMaks = dekat ? 960 : L ? L.l : n === 1 ? 780 : 460;
          const lantai = dekat ? LANTAI + 520 : LANTAI + 40;
          kepala[i] = bendaHidup(ctx, tokoh[i].kostum, x, lantai, tMaks, lMaks, st, env, { wajahY: dekat ? 820 : undefined, idx: i, jalan, fase, lihat, cermin: n > 1 && i === 1 && tokoh[i].cermin });
        }
      };
      if (L && L.depan) { tkM = manusiaRaksasa(ctx, d, env, k, L.m); gambarBenda(); }
      else { gambarBenda(); if (L && L.m) tkM = manusiaRaksasa(ctx, d, env, k, L.m); }
      if (shot === 'tangan') { if (!tkM) tkM = M.buatTokoh(d.kostumManusia || 'warga', 11); tanganRaksasa(ctx, env, kepala[0] ? kepala[0].x + 150 : 760, kepala[0] ? kepala[0].wajah.y + 260 : 1100, tkM.kulit, tkM.wAtas); }
      const bal = kepala.map((p) => p && { x: p.x, y: Math.max(330, p.y) });
      H.balonAktif(ctx, d, env, bal);
      const teks = k.teksLayar || d.teksLayar;
      if (teks) H.stikerTeks(ctx, teks, 540, 470, env.lt - (k.teksLayar ? k.t : 0.3), { ukuran: 118, maxH: 250 });
    }
  };

  // ====================================================================== HANTU (gaya Hantu Apes)
  B.pocong = (ctx, x, y, s = 1) => {
    mulai(ctx, x, y, s);
    ctx.beginPath(); ctx.moveTo(-120, -30); ctx.quadraticCurveTo(-150, -320, -110, -520); ctx.quadraticCurveTo(0, -600, 110, -520); ctx.quadraticCurveTo(150, -320, 120, -30); ctx.quadraticCurveTo(0, 10, -120, -30); ctx.closePath();
    ctx.fillStyle = '#F1F3F5'; ctx.fill(); tepi(ctx);
    ctx.save(); ctx.clip(); ctx.globalAlpha = 0.18; for (let i = 0; i < 7; i++) G.garis(ctx, [-140, -80 - i * 62, 140, -110 - i * 62], 7, '#868E96'); ctx.restore();
    // ikatan atas + kain menjuntai
    ctx.beginPath(); ctx.moveTo(-30, -560); ctx.quadraticCurveTo(0, -640, 30, -560); ctx.quadraticCurveTo(70, -620, 60, -680); ctx.quadraticCurveTo(0, -650, -60, -680); ctx.quadraticCurveTo(-70, -620, -30, -560); ctx.fillStyle = '#F1F3F5'; ctx.fill(); tepi(ctx, 6);
    G.garis(ctx, [-50, -560, 50, -560], 10, '#ADB5BD'); G.garis(ctx, [-60, -90, 60, -90], 10, '#ADB5BD');
    // lubang wajah
    ctx.beginPath(); ctx.ellipse(0, -390, 96, 104, 0, 0, Math.PI * 2); ctx.fillStyle = '#C9D3C2'; ctx.fill(); tepi(ctx, 5, '#ADB5BD');
    ctx.restore();
  };
  B.kuntilanak = (ctx, x, y, s = 1, env) => {
    mulai(ctx, x, y, s);
    const t = env ? env.t : 0;
    // gaun putih melambai
    ctx.beginPath(); ctx.moveTo(-110, -380);
    ctx.quadraticCurveTo(-170, -160, -170 + Math.sin(t * 3) * 10, 0);
    for (let i = 0; i <= 6; i++) { const xx = -170 + i * 57; ctx.lineTo(xx, (i % 2 ? -40 : 0) + Math.sin(t * 4 + i) * 10); }
    ctx.quadraticCurveTo(170, -160, 110, -380); ctx.closePath(); ctx.fillStyle = '#F8F9FA'; ctx.fill(); tepi(ctx);
    // rambut panjang hitam di belakang & samping
    ctx.beginPath(); ctx.moveTo(-120, -620); ctx.quadraticCurveTo(-200, -380, -150 + Math.sin(t * 2) * 8, -150); ctx.lineTo(-90, -200); ctx.quadraticCurveTo(-100, -420, -60, -560); ctx.closePath(); ctx.fillStyle = '#111317'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(120, -620); ctx.quadraticCurveTo(200, -380, 150 + Math.sin(t * 2 + 1) * 8, -150); ctx.lineTo(90, -200); ctx.quadraticCurveTo(100, -420, 60, -560); ctx.closePath(); ctx.fill();
    // wajah pucat
    ctx.beginPath(); ctx.ellipse(0, -500, 105, 122, 0, 0, Math.PI * 2); ctx.fillStyle = '#E9ECE4'; ctx.fill(); tepi(ctx, 6);
    // poni
    ctx.beginPath(); ctx.ellipse(0, -600, 128, 66, 0, Math.PI, 0); ctx.fillStyle = '#111317'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-128, -600); ctx.quadraticCurveTo(-60, -560, 0, -590); ctx.quadraticCurveTo(60, -560, 128, -600); ctx.closePath(); ctx.fill();
    ctx.restore();
  };
  Object.assign(KOTAK, { pocong: [-150, 150, -690, 10], kuntilanak: [-205, 205, -690, 14] });
  Object.assign(WAJAH, { pocong: { fy: 0.42 }, kuntilanak: { fy: 0.27 } });
  M.BENDA_HIDUP = Object.keys(KOTAK);

  // latar kuburan malam
  M.LATAR.kuburan = function (ctx, d, env) {
    const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, '#0B1026'); g.addColorStop(0.6, '#1E2A4A'); g.addColorStop(1, '#2B3A2E');
    ctx.fillStyle = g; ctx.fillRect(-300, -300, 1680, 2520);
    G.lingkaran(ctx, 820, 330, 110, '#FFF3BF'); ctx.save(); ctx.globalAlpha = 0.15; G.lingkaran(ctx, 820, 330, 190, '#FFF3BF'); ctx.restore();
    const r = M.acak(5); ctx.save(); ctx.globalAlpha = 0.7; for (let i = 0; i < 40; i++) G.lingkaran(ctx, r() * 1080, r() * 700, 2 + r() * 2, '#fff'); ctx.restore();
    // pohon kamboja siluet
    ctx.fillStyle = '#0D1117'; G.rr(ctx, 90, 600, 60, 1000, 20); ctx.fill();
    for (const [a, b, c] of [[120, 620, 190], [10, 720, 130], [230, 700, 150]]) { ctx.beginPath(); ctx.arc(a, b, c, 0, Math.PI * 2); ctx.fill(); }
    // tanah & nisan
    ctx.fillStyle = '#25331F'; ctx.fillRect(-300, 1420, 1680, 800);
    const nisan = [[300, 1380, 0.8], [620, 1340, 0.7], [960, 1400, 0.9], [470, 1520, 1.1], [820, 1560, 1.2]];
    nisan.forEach(([x, y, s]) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-50, -120); ctx.quadraticCurveTo(0, -170, 50, -120); ctx.lineTo(50, 0); ctx.closePath(); ctx.fillStyle = '#6C757D'; ctx.fill(); tepi(ctx, 5); G.elips(ctx, 0, 6, 90, 18, '#1B2616'); ctx.restore(); });
    // kabut
    ctx.save(); ctx.globalAlpha = 0.22; for (let i = 0; i < 4; i++) G.elips(ctx, ((env.t * 30 + i * 400) % 1600) - 260, 1430 + i * 40, 420, 60, '#DEE2E6'); ctx.restore();
  };

  // ====================================================================== filter CCTV (gaya Hantu Apes)
  M.filterCctv = function (ctx, env) {
    const t = env.t; const W = M.W, Hh = M.H;
    ctx.save();
    ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'hsl(0,0%,50%)'; ctx.globalAlpha = 0.85; ctx.fillRect(0, 0, W, Hh);
    ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 1; ctx.fillStyle = 'rgb(150,235,175)'; ctx.fillRect(0, 0, W, Hh);
    ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = 'rgba(30,60,40,0.9)'; ctx.fillRect(0, 0, W, Hh);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 0.10; ctx.fillStyle = '#000'; for (let y = 0; y < Hh; y += 6) ctx.fillRect(0, y, W, 2);
    const r = M.acak(Math.floor(t * 30)); ctx.globalAlpha = 0.18; ctx.fillStyle = '#fff'; for (let i = 0; i < 260; i++) ctx.fillRect(r() * W, r() * Hh, 2 + r() * 3, 2);
    // garis gangguan sesekali
    if ((Math.floor(t * 30) % 47) < 3) { ctx.globalAlpha = 0.25; ctx.fillRect(0, (r() * Hh) | 0, W, 18 + r() * 30); }
    ctx.globalAlpha = 1;
    // REC & jam
    if (Math.floor(t * 2) % 2 === 0) G.lingkaran(ctx, 812, 236, 14, '#FF3B3B');
    M.teks.tulis(ctx, 'REC', 870, 238, { ukuran: 34, warna: '#FFFFFF', font: '700 34px "Poppins"' });
    const detik = 13 * 60 + 7 + Math.floor(t); const jam = `01:${String(Math.floor(detik / 60) % 60).padStart(2, '0')}:${String(detik % 60).padStart(2, '0')}`;
    M.teks.tulis(ctx, (env.story.kameraCctv || 'CAM 02') + '   ' + jam, 540, 1710, { ukuran: 36, warna: 'rgba(255,255,255,.85)', font: '700 36px "Poppins"' });
    // bingkai sudut kamera
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 6;
    for (const [x, y, sx, sy] of [[60, 300, 1, 1], [1020, 300, -1, 1], [60, 1660, 1, -1], [1020, 1660, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y + sy * 60); ctx.lineTo(x, y); ctx.lineTo(x + sx * 60, y); ctx.stroke(); }
    ctx.restore();
  };

  M.DAFTAR_ADEGAN = Object.keys(A);
  if (typeof module === 'object' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
