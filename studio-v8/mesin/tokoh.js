/**
 * Studio v8 — mesin/tokoh.js
 * Tokoh vektor dengan rig: pose (IK dua ruas), ekspresi, kedip, gerak mulut, jalan, napas.
 * Titik asal = tengah telapak kaki. Tinggi tokoh ±740 satuan pada skala 1.
 */
(function (root) {
  'use strict';
  const M = root.MESIN;
  const { clamp, lerp } = M; const G = M.g; const W = M.warna;

  // ---------------------------------------------------------------- kostum
  const KOSTUM = {
    pejabat: { atas: 'jas', wAtas: '#1F2638', dalam: '#F4F4F4', dasi: '#D62839', bawah: '#1F2638', kepala: 'peci', kumis: true, buncit: true, pin: true, lengan: 'panjang' },
    pejabat_batik: { atas: 'batik', wAtas: '#8C4A1E', motif: '#E9B44C', bawah: '#1F2638', kepala: 'peci', kumis: true, buncit: true, lengan: 'panjang' },
    warga: { atas: 'kaos', wAtas: ['#3FA7D6', '#F25F5C', '#59CD90', '#FAC05E', '#7D5BA6'], bawah: '#3B3F4A', kepala: 'rambut_pendek', lengan: 'pendek' },
    netizen: { atas: 'hoodie', wAtas: ['#7B5CFF', '#2EC4B6', '#FF6B6B', '#3D405B'], bawah: '#2B2D42', kepala: 'rambut_acak', kacamata: 'bulat', lengan: 'panjang' },
    emak: { atas: 'gamis', wAtas: ['#E85D75', '#4D9DE0', '#9B5DE5'], motif: '#FFFFFF', kepala: 'hijab', wKepala: ['#F2A541', '#3BB273', '#E15554', '#5BC0EB'], lengan: 'panjang' },
    pedagang: { atas: 'kaos', wAtas: '#F25F5C', celemek: '#F7F3E3', kepala: 'topi', wKepala: '#247BA0', bawah: '#5C4A3D', lengan: 'pendek' },
    karyawan: { atas: 'kemeja', wAtas: '#BFD7EA', dasi: '#1D3557', lanyard: true, bawah: '#2B2D42', kepala: 'rambut_rapi', lengan: 'panjang' },
    mahasiswa: { atas: 'jaket', wAtas: ['#F6C23E', '#1E5AA8', '#2A9D8F'], dalam: '#FFFFFF', bawah: '#36454F', kepala: 'rambut_acak', lengan: 'panjang' },
    ojol: { atas: 'jaket', wAtas: '#1FAA59', dalam: '#0F5132', bawah: '#2B2D42', kepala: 'helm', wKepala: '#1FAA59', lengan: 'panjang' },
    presenter: { atas: 'blazer', wAtas: '#D7263D', dalam: '#FFFFFF', bawah: '#1B1B2F', kepala: 'rambut_rapi', lengan: 'panjang' },
    presenter_hijab: { atas: 'blazer', wAtas: '#1B4965', dalam: '#FFFFFF', bawah: '#1B1B2F', kepala: 'hijab', wKepala: '#E8A87C', lengan: 'panjang' },
    crazy_rich: { atas: 'kemeja_terbuka', wAtas: '#F5F1E8', bawah: '#E9E4D8', kepala: 'rambut_klimis', kacamata: 'hitam', kalung: true, lengan: 'panjang' },
    petani: { atas: 'kemeja', wAtas: '#8D6E63', bawah: '#3E2723', kepala: 'caping', lengan: 'panjang' },
    guru: { atas: 'kemeja', wAtas: '#E9D8A6', bawah: '#594A3C', kepala: 'rambut_rapi', kacamata: 'bulat', kumis: true, lengan: 'panjang' },
    pengusaha: { atas: 'jas', wAtas: '#3A3F58', dalam: '#FFFFFF', dasi: '#E9C46A', bawah: '#3A3F58', kepala: 'rambut_klimis', lengan: 'panjang', buncit: true }
  };
  M.KOSTUM = KOSTUM;
  M.DAFTAR_KOSTUM = Object.keys(KOSTUM);

  const pilih = (v, r) => (Array.isArray(v) ? v[Math.floor(r() * v.length)] : v);
  /** Bentuk tokoh tetap (warna, rambut) dari kostum + benih. */
  M.buatTokoh = function (kostum, seed) {
    const k = KOSTUM[kostum] || KOSTUM.warga; const r = M.acak('tokoh' + kostum + (seed || 0));
    return {
      kostum: KOSTUM[kostum] ? kostum : 'warga', k,
      wAtas: pilih(k.wAtas, r), wKepala: pilih(k.wKepala, r),
      kulit: M.TEMA.kulit[Math.floor(r() * M.TEMA.kulit.length)],
      rambut: M.TEMA.rambut[Math.floor(r() * M.TEMA.rambut.length)],
      seed: Math.floor(r() * 1e6)
    };
  };

  // ---------------------------------------------------------------- pose (target tangan relatif bahu; x positif = ke luar)
  const POSE = {
    diam: { r: [16, 226], l: [16, 226] },
    bicara: { r: [112, 92], l: [36, 205], gerak: 1 },
    tunjuk: { r: [222, -24], l: [16, 226], jariR: 1 },
    tunjuk_atas: { r: [66, -212], l: [16, 226], jariR: 1 },
    tunjuk_penonton: { r: [-20, 40], l: [16, 226], jariR: 1, maju: 1 },
    angkat_bahu: { r: [138, 36], l: [138, 36], bahu: 20, telapak: 1 },
    pinggang: { r: [22, 162], l: [22, 162], sikuLuar: 1 },
    panik: { r: [22, -150], l: [22, -150] },
    dada: { r: [-96, 70], l: [16, 226] },
    tepuk_jidat: { r: [-62, -178], l: [16, 226] },
    dadah: { r: [118, -168], l: [16, 226], gerak: 2 },
    pegang_hp: { r: [-38, 70], l: [-52, 92], benda: 'hp' },
    pegang_mic: { r: [-70, -92], l: [16, 226], benda: 'mic' },
    sedekap: { r: [-112, 96], l: [-112, 96] },
    sorak: { r: [92, -205], l: [92, -205] },
    hitung_uang: { r: [-58, 74], l: [-36, 94], benda: 'uang' },
    tangan_terbuka: { r: [150, 58], l: [16, 226], telapak: 1 },
    pegang_kertas: { r: [-30, 60], l: [-30, 60], benda: 'kertas' },
    mikir: { r: [-70, -60], l: [-100, 110] },
    jalan: { r: [16, 226], l: [16, 226], ayun: 1 }
  };
  M.POSE = POSE;
  M.DAFTAR_POSE = Object.keys(POSE);
  M.DAFTAR_EKSPRESI = ['netral', 'senang', 'sombong', 'kaget', 'sedih', 'marah', 'bingung', 'panik', 'licik', 'lelah'];

  const L1 = 118, L2 = 112;
  function ik(sx, sy, tx, ty, arahLuar, sikuLuar) {
    let dx = tx - sx, dy = ty - sy; let d = Math.hypot(dx, dy);
    const maks = L1 + L2 - 2; if (d > maks) { dx *= maks / d; dy *= maks / d; d = maks; }
    if (d < 20) { d = 20; }
    const a = Math.atan2(dy, dx);
    const c = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
    const b = Math.acos(c);
    const e1 = { x: sx + Math.cos(a + b) * L1, y: sy + Math.sin(a + b) * L1 };
    const e2 = { x: sx + Math.cos(a - b) * L1, y: sy + Math.sin(a - b) * L1 };
    // pilih siku yang lebih ke luar (dan sedikit ke bawah)
    const skor = (e) => e.x * arahLuar * (sikuLuar ? 2.5 : 1) + e.y * 0.35;
    const e = skor(e1) > skor(e2) ? e1 : e2;
    return { ex: e.x, ey: e.y, hx: sx + dx, hy: sy + dy };
  }

  // ---------------------------------------------------------------- ekspresi
  const EKS = {
    netral: { alis: [0.0, 0.0], alisY: 0, mata: 1, kelopak: 0, mulut: 'senyum_kecil', pipi: 0.15 },
    senang: { alis: [-0.15, -0.15], alisY: -8, mata: 1, kelopak: 0, mulut: 'senyum_lebar', pipi: 0.35, mataSenyum: 1 },
    sombong: { alis: [-0.25, 0.18], alisY: -4, mata: 1, kelopak: 0.5, mulut: 'seringai', pipi: 0.1 },
    kaget: { alis: [-0.2, -0.2], alisY: -20, mata: 1.35, kelopak: 0, mulut: 'o', pipi: 0, mataPutih: 1 },
    sedih: { alis: [0.38, 0.38], alisY: -6, mata: 0.95, kelopak: 0.25, mulut: 'cemberut', pipi: 0, air: 1 },
    marah: { alis: [-0.42, -0.42], alisY: 6, mata: 0.95, kelopak: 0.3, mulut: 'geram', pipi: 0, merah: 1 },
    bingung: { alis: [0.3, -0.25], alisY: -6, mata: 1, kelopak: 0, mulut: 'gelombang', pipi: 0, tanya: 1 },
    panik: { alis: [0.35, 0.35], alisY: -18, mata: 1.3, kelopak: 0, mulut: 'teriak', pipi: 0, keringat: 1, mataPutih: 1 },
    licik: { alis: [-0.35, -0.1], alisY: 2, mata: 0.9, kelopak: 0.45, mulut: 'seringai', pipi: 0.1 },
    lelah: { alis: [0.2, 0.2], alisY: 2, mata: 0.9, kelopak: 0.55, mulut: 'datar', pipi: 0, keringat: 1 }
  };

  // ---------------------------------------------------------------- bagian kepala
  function gambarRambut(ctx, tk, kepala, h, fase) {
    const k = tk.k, rm = tk.rambut, x = h * 10;
    ctx.save();
    if (fase === 'belakang') {
      if (kepala === 'hijab') {
        const wj = tk.wKepala || '#F2A541';
        // kain hijab melingkupi kepala dan bahu
        ctx.beginPath(); ctx.ellipse(x * 0.4, -598, 136, 148, 0, 0, Math.PI * 2); ctx.fillStyle = wj; ctx.fill();
        ctx.beginPath(); ctx.moveTo(-150, -560); ctx.quadraticCurveTo(-170, -430, -112, -400); ctx.lineTo(112, -400); ctx.quadraticCurveTo(170, -430, 150, -560); ctx.closePath(); ctx.fillStyle = wj; ctx.fill();
        ctx.beginPath(); ctx.moveTo(-112, -400); ctx.quadraticCurveTo(0, -360, 112, -400); ctx.lineTo(80, -440); ctx.lineTo(-80, -440); ctx.closePath(); ctx.fillStyle = W.gelap(wj, 0.12); ctx.fill();
      }
      if (kepala === 'rambut_rapi' || kepala === 'rambut_pendek' || kepala === 'rambut_acak' || kepala === 'rambut_klimis' || kepala === 'peci' || kepala === 'topi') {
        G.elips(ctx, x * 0.3, -615, 118, 126, rm);
      }
      ctx.restore(); return;
    }
    if (kepala === 'rambut_pendek' || kepala === 'peci' || kepala === 'topi') {
      ctx.beginPath(); ctx.moveTo(-114, -600); ctx.quadraticCurveTo(-120, -735, x, -738); ctx.quadraticCurveTo(120, -735, 114, -600);
      ctx.quadraticCurveTo(100, -660, 60 + x, -668); ctx.quadraticCurveTo(10 + x, -650, -30 + x, -672); ctx.quadraticCurveTo(-90, -660, -114, -600); ctx.closePath();
      ctx.fillStyle = rm; ctx.fill();
    } else if (kepala === 'rambut_rapi') {
      ctx.beginPath(); ctx.moveTo(-116, -596); ctx.quadraticCurveTo(-126, -748, 10 + x, -746); ctx.quadraticCurveTo(128, -740, 116, -596);
      ctx.quadraticCurveTo(104, -680, 40 + x, -684); ctx.quadraticCurveTo(-40 + x, -700, -86, -660); ctx.quadraticCurveTo(-104, -640, -116, -596); ctx.closePath();
      ctx.fillStyle = rm; ctx.fill();
      ctx.globalAlpha = 0.25; G.garis(ctx, [-40 + x, -735, 30 + x, -700], 7, '#fff'); ctx.globalAlpha = 1;
    } else if (kepala === 'rambut_acak') {
      ctx.beginPath(); ctx.moveTo(-118, -596);
      const duri = [[-130, -680], [-96, -700], [-110, -748], [-56, -728], [-40, -772], [6, -738], [40, -776], [60, -730], [112, -752], [96, -690], [132, -676], [118, -596]];
      duri.forEach(([a, b]) => ctx.lineTo(a + x * 0.5, b));
      ctx.quadraticCurveTo(96, -660, 50 + x, -664); ctx.lineTo(20 + x, -646); ctx.lineTo(-10 + x, -668); ctx.lineTo(-50 + x, -650); ctx.quadraticCurveTo(-96, -656, -118, -596); ctx.closePath();
      ctx.fillStyle = rm; ctx.fill();
    } else if (kepala === 'rambut_klimis') {
      ctx.beginPath(); ctx.moveTo(-114, -610); ctx.quadraticCurveTo(-110, -742, 10 + x, -742); ctx.quadraticCurveTo(122, -738, 114, -610); ctx.quadraticCurveTo(100, -672, 0 + x, -676); ctx.quadraticCurveTo(-96, -672, -114, -610); ctx.closePath();
      ctx.fillStyle = rm; ctx.fill();
      ctx.globalAlpha = 0.35; G.garis(ctx, [-60 + x, -722, 50 + x, -726], 8, '#fff'); G.garis(ctx, [-40 + x, -702, 40 + x, -706], 5, '#fff'); ctx.globalAlpha = 1;
    } else if (kepala === 'botak') {
      ctx.globalAlpha = 0.25; G.elips(ctx, -30 + x, -690, 34, 16, '#fff'); ctx.globalAlpha = 1;
    }
    // tutup kepala
    if (kepala === 'peci') {
      ctx.save(); ctx.translate(x * 0.5, -716); ctx.rotate(-0.04);
      ctx.beginPath(); ctx.moveTo(-104, 22); ctx.lineTo(-92, -46); ctx.quadraticCurveTo(0, -64, 92, -46); ctx.lineTo(104, 22); ctx.quadraticCurveTo(0, 34, -104, 22); ctx.closePath();
      ctx.fillStyle = '#1A1A1E'; ctx.fill();
      ctx.globalAlpha = 0.18; G.garis(ctx, [-80, -30, 80, -30], 6, '#fff'); ctx.globalAlpha = 1;
      ctx.restore();
    } else if (kepala === 'topi') {
      const wk = tk.wKepala || '#247BA0';
      ctx.beginPath(); ctx.moveTo(-118, -655); ctx.quadraticCurveTo(-112, -770, x, -772); ctx.quadraticCurveTo(116, -770, 118, -655); ctx.closePath(); ctx.fillStyle = wk; ctx.fill();
      ctx.beginPath(); ctx.ellipse(70 + x * 1.5, -655, 100, 22, 0.05, 0, Math.PI * 2); ctx.fillStyle = W.gelap(wk, 0.2); ctx.fill();
      G.lingkaran(ctx, x, -768, 10, W.gelap(wk, 0.3));
    } else if (kepala === 'helm') {
      const wk = tk.wKepala || '#1FAA59';
      ctx.beginPath(); ctx.moveTo(-132, -590); ctx.quadraticCurveTo(-140, -780, x, -782); ctx.quadraticCurveTo(140, -780, 132, -590); ctx.lineTo(118, -590); ctx.quadraticCurveTo(110, -655, x, -662); ctx.quadraticCurveTo(-110, -655, -118, -590); ctx.closePath();
      ctx.fillStyle = wk; ctx.fill();
      ctx.globalAlpha = 0.3; G.garis(ctx, [-70 + x, -752, 40 + x, -764], 10, '#fff'); ctx.globalAlpha = 1;
      G.garis(ctx, [-118, -590, -96, -520], 6, '#222'); G.garis(ctx, [118, -590, 96, -520], 6, '#222');
    } else if (kepala === 'caping') {
      ctx.beginPath(); ctx.moveTo(-230 + x, -650); ctx.lineTo(x, -800); ctx.lineTo(230 + x, -650); ctx.quadraticCurveTo(x, -628, -230 + x, -650); ctx.closePath();
      ctx.fillStyle = '#D9B26F'; ctx.fill();
      ctx.globalAlpha = 0.35; for (let i = -3; i <= 3; i++) G.garis(ctx, [x, -796, x + i * 62, -646], 3, '#8C6A33'); ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function gambarWajah(ctx, tk, st, h) {
    const e = EKS[st.ekspresi] || EKS.netral; const t = st.t;
    const fx = h * 24; const kulit = tk.kulit; const gelapKulit = W.gelap(kulit, 0.14);
    const hijab = tk.k.kepala === 'hijab';
    // kepala
    if (!hijab) { G.elips(ctx, -112 + fx * 0.3, -598, 20, 28, gelapKulit); G.elips(ctx, 112 + fx * 0.3, -598, 20, 28, gelapKulit); }
    ctx.beginPath();
    if (hijab) ctx.ellipse(fx * 0.4, -596, 96, 106, 0, 0, Math.PI * 2);
    else ctx.ellipse(fx * 0.2, -600, 112, 122, 0, 0, Math.PI * 2);
    ctx.fillStyle = e.merah ? W.campur(kulit, '#E05252', 0.18 + 0.06 * Math.sin(t * 9)) : kulit; ctx.fill();
    // bayang dagu
    ctx.save(); ctx.globalAlpha = 0.12; G.elips(ctx, fx * 0.2, -500, 70, 14, '#000'); ctx.restore();
    // pipi
    if (e.pipi) { ctx.save(); ctx.globalAlpha = e.pipi; G.elips(ctx, -62 + fx, -566, 22, 13, '#FF7F7F'); G.elips(ctx, 62 + fx, -566, 22, 13, '#FF7F7F'); ctx.restore(); }
    // mata
    const kedip = st.kedip || 0; const ukMata = e.mata * (1 + 0.04 * Math.sin(t * 1.3));
    const lx = st.lihatX || 0, ly = st.lihatY || 0;
    for (const s of [-1, 1]) {
      const ex = s * 42 + fx, ey = -606;
      if (e.mataSenyum && (st.mulut || 0) < 0.5) {
        ctx.beginPath(); ctx.arc(ex, ey + 6, 16, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.strokeStyle = '#1D1A2B'; ctx.stroke();
        continue;
      }
      const ry = 19 * ukMata * (1 - kedip * 0.92);
      if (e.mataPutih) { G.elips(ctx, ex, ey, 21 * ukMata, ry * 1.18, '#fff'); G.elips(ctx, ex + lx * 6, ey + ly * 5, 8, Math.min(8, ry), '#1D1A2B'); }
      else {
        G.elips(ctx, ex + lx * 4, ey + ly * 3, 14 * ukMata, ry, '#1D1A2B');
        if (kedip < 0.5) G.lingkaran(ctx, ex + lx * 4 + 5, ey + ly * 3 - ry * 0.4, 4.5, '#fff');
      }
      // kelopak (sombong / licik / lelah)
      if (e.kelopak && kedip < 0.6) {
        ctx.save(); ctx.beginPath(); ctx.rect(ex - 26, ey - 32, 52, 32 * e.kelopak + 4); ctx.fillStyle = kulit; ctx.fill();
        G.garis(ctx, [ex - 18, ey - 30 + 32 * e.kelopak + 4, ex + 18, ey - 30 + 32 * e.kelopak + 4], 5, '#1D1A2B'); ctx.restore();
      }
    }
    // alis
    const alisNaik = e.alisY + (st.alisKejut || 0) * -14;
    for (const s of [-1, 1]) {
      const ax = s * 42 + fx, ay = -648 + alisNaik; const a = (s < 0 ? e.alis[0] : -e.alis[1]);
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(a * (s < 0 ? -1 : -1) * -1);
      G.garis(ctx, [-20, 0, 20, 0], 10, tk.k.kepala === 'hijab' ? '#2A1F1D' : tk.rambut); ctx.restore();
    }
    // hidung
    ctx.beginPath(); ctx.moveTo(fx * 1.25 - 4, -600); ctx.quadraticCurveTo(fx * 1.25 + 12, -578, fx * 1.25 - 6, -574); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.strokeStyle = gelapKulit; ctx.stroke();
    // kumis
    if (tk.k.kumis) {
      ctx.beginPath(); ctx.moveTo(fx - 50, -556); ctx.quadraticCurveTo(fx - 26, -582, fx, -566); ctx.quadraticCurveTo(fx + 26, -582, fx + 50, -556); ctx.quadraticCurveTo(fx + 24, -562, fx, -556); ctx.quadraticCurveTo(fx - 24, -562, fx - 50, -556); ctx.closePath();
      ctx.fillStyle = tk.rambut; ctx.fill();
    }
    // mulut
    gambarMulut(ctx, fx, -536 + (tk.k.kumis ? 6 : 0), e.mulut, st.mulut || 0, t, st.visem);
    // kacamata
    if (tk.k.kacamata === 'bulat') {
      ctx.save(); ctx.lineWidth = 6; ctx.strokeStyle = '#1D1A2B';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 42 + fx, -606, 30, 0, Math.PI * 2); ctx.stroke(); }
      G.garis(ctx, [-12 + fx, -610, 12 + fx, -610], 6, '#1D1A2B'); ctx.globalAlpha = 0.25; G.garis(ctx, [-60 + fx, -620, -46 + fx, -630], 5, '#fff'); ctx.restore();
    } else if (tk.k.kacamata === 'hitam') {
      ctx.save();
      for (const s of [-1, 1]) { G.rr(ctx, s * 42 + fx - 34, -630, 68, 44, 18); ctx.fillStyle = '#111'; ctx.fill(); }
      G.garis(ctx, [-10 + fx, -616, 10 + fx, -616], 7, '#111'); ctx.globalAlpha = 0.35; G.garis(ctx, [-64 + fx, -620, -48 + fx, -606], 6, '#fff'); G.garis(ctx, [22 + fx, -620, 38 + fx, -606], 6, '#fff'); ctx.restore();
    }
    // air mata, keringat, tanda tanya
    if (e.air) { const yy = -590 + ((t * 120) % 80); ctx.save(); ctx.globalAlpha = 0.85; G.elips(ctx, -48 + fx, yy, 7, 11, '#7EC8FF'); ctx.restore(); }
    if (e.keringat) { const p = (t * 0.9) % 1; ctx.save(); ctx.globalAlpha = 1 - p; ctx.beginPath(); const sx = 108 + fx * 0.3, sy = -680 + p * 60; ctx.moveTo(sx, sy - 18); ctx.quadraticCurveTo(sx + 14, sy + 4, sx, sy + 10); ctx.quadraticCurveTo(sx - 14, sy + 4, sx, sy - 18); ctx.fillStyle = '#8FD3FF'; ctx.fill(); ctx.restore(); }
    if (e.tanya) { ctx.save(); const b = Math.sin(t * 4) * 8; M.teks.tulis(ctx, '?', 150, -760 + b, { ukuran: 96, warna: M.TEMA.warna.kuning, tepi: '#1D1A2B', tepiLebar: 10 }); ctx.restore(); }
  }

  function gambarMulut(ctx, x, y, jenis, buka, t, visem) {
    const gelap = '#3A1F24', lidah = '#E86A6A';
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const o = clamp(buka, 0, 1);
    // bentuk mulut mengikuti vokal: [lebar, tinggi] relatif
    const V = visem && o > 0.08 && { a: [1, 1.15], i: [1.25, 0.45], u: [0.42, 0.7], e: [1.15, 0.7], o: [0.6, 1.05], m: [0.9, 0] }[visem];
    if (V && V[1] === 0) { G.garis(ctx, [x - 28, y + 4, x + 28, y + 4], 9, gelap); ctx.restore(); return; }
    if (V && (visem === 'u' || visem === 'o')) { const rx = 36 * V[0], ry = (8 + o * 22) * V[1]; G.elips(ctx, x, y + 10, rx, ry, gelap); G.elips(ctx, x, y + 10 + ry * 0.55, rx * 0.6, ry * 0.35, lidah); ctx.restore(); return; }
    if (o > 0.08 && jenis !== 'o' && jenis !== 'teriak') {
      // mulut berbicara: bentuk dasar mengikuti ekspresi
      const lebar = (jenis === 'senyum_lebar' ? 46 : jenis === 'geram' ? 44 : 34) * (V ? V[0] : 1);
      const naik = jenis === 'cemberut' ? -6 : jenis === 'senyum_lebar' || jenis === 'senyum_kecil' ? 6 : 0;
      const tinggi = 6 + o * 34 * (V ? V[1] : 1);
      ctx.beginPath(); ctx.moveTo(x - lebar, y - naik * 0.5);
      ctx.quadraticCurveTo(x, y - 8 + naik * 0.2, x + lebar, y - naik * 0.5);
      ctx.quadraticCurveTo(x + lebar * 0.7, y + tinggi, x, y + tinggi + 4);
      ctx.quadraticCurveTo(x - lebar * 0.7, y + tinggi, x - lebar, y - naik * 0.5); ctx.closePath();
      ctx.fillStyle = gelap; ctx.fill();
      ctx.save(); ctx.clip();
      G.elips(ctx, x, y + tinggi + 2, lebar * 0.55, 14, lidah);
      ctx.fillStyle = '#fff'; ctx.fillRect(x - lebar, y - 12, lebar * 2, 9);
      ctx.restore();
      ctx.restore(); return;
    }
    switch (jenis) {
      case 'senyum_lebar':
        ctx.beginPath(); ctx.moveTo(x - 48, y - 8); ctx.quadraticCurveTo(x, y + 4, x + 48, y - 8); ctx.quadraticCurveTo(x + 30, y + 40, x, y + 42); ctx.quadraticCurveTo(x - 30, y + 40, x - 48, y - 8); ctx.closePath();
        ctx.fillStyle = gelap; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(x - 50, y - 10, 100, 12); G.elips(ctx, x, y + 40, 24, 12, lidah); ctx.restore(); break;
      case 'senyum_kecil':
        ctx.beginPath(); ctx.moveTo(x - 26, y - 2); ctx.quadraticCurveTo(x, y + 16, x + 26, y - 2); ctx.lineWidth = 8; ctx.strokeStyle = gelap; ctx.stroke(); break;
      case 'seringai':
        ctx.beginPath(); ctx.moveTo(x - 30, y + 6); ctx.quadraticCurveTo(x + 4, y + 16, x + 34, y - 10); ctx.lineWidth = 8; ctx.strokeStyle = gelap; ctx.stroke(); break;
      case 'o': { const r = 16 + o * 10; G.elips(ctx, x, y + 10, r * 0.8, r, gelap); G.elips(ctx, x, y + 10 + r * 0.5, r * 0.5, r * 0.35, lidah); break; }
      case 'teriak': { ctx.beginPath(); ctx.moveTo(x - 36, y - 4); ctx.lineTo(x + 36, y - 4); ctx.quadraticCurveTo(x + 30, y + 52 + o * 10, x, y + 56 + o * 10); ctx.quadraticCurveTo(x - 30, y + 52 + o * 10, x - 36, y - 4); ctx.closePath(); ctx.fillStyle = gelap; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = '#fff'; ctx.fillRect(x - 40, y - 6, 80, 10); G.elips(ctx, x, y + 54, 22, 14, lidah); ctx.restore(); break; }
      case 'cemberut':
        ctx.beginPath(); ctx.moveTo(x - 26, y + 12); ctx.quadraticCurveTo(x, y - 8, x + 26, y + 12); ctx.lineWidth = 8; ctx.strokeStyle = gelap; ctx.stroke(); break;
      case 'geram':
        G.rr(ctx, x - 38, y - 6, 76, 26, 10); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = gelap; ctx.stroke(); G.garis(ctx, [x - 36, y + 7, x + 36, y + 7], 3, gelap);
        for (let i = -2; i <= 2; i++) G.garis(ctx, [x + i * 13, y - 4, x + i * 13, y + 18], 3, gelap); break;
      case 'gelombang':
        ctx.beginPath(); ctx.moveTo(x - 28, y + 4); ctx.quadraticCurveTo(x - 14, y - 8, x, y + 4); ctx.quadraticCurveTo(x + 14, y + 16, x + 28, y + 2); ctx.lineWidth = 7; ctx.strokeStyle = gelap; ctx.stroke(); break;
      default:
        G.garis(ctx, [x - 22, y + 4, x + 22, y + 4], 8, gelap);
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------- badan
  function gambarBadan(ctx, tk, st, shrug, napas) {
    const k = tk.k; const wa = tk.wAtas || '#3FA7D6'; const wb = k.bawah || '#333';
    const buncit = k.buncit ? 1 : 0; const atas = k.atas;
    const bahuY = -462 - shrug;
    ctx.save(); ctx.translate(0, -215); ctx.scale(1, napas); ctx.translate(0, 215);
    // badan dasar
    ctx.beginPath();
    ctx.moveTo(-104, bahuY + 18);
    ctx.quadraticCurveTo(-100, bahuY - 4, -70, bahuY - 6);
    ctx.lineTo(70, bahuY - 6); ctx.quadraticCurveTo(100, bahuY - 4, 104, bahuY + 18);
    ctx.quadraticCurveTo(112 + buncit * 30, -330, 96 + buncit * 16, -205);
    ctx.lineTo(-96 - buncit * 16, -205);
    ctx.quadraticCurveTo(-112 - buncit * 30, -330, -104, bahuY + 18); ctx.closePath();
    const panjangBawah = atas === 'gamis';
    ctx.fillStyle = wa; ctx.fill();
    ctx.save(); ctx.clip();
    // bayangan samping
    ctx.globalAlpha = 0.12; ctx.fillStyle = '#000'; ctx.fillRect(60, -480, 80, 300); ctx.globalAlpha = 1;
    if (atas === 'jas' || atas === 'blazer') {
      const wd = k.dalam || '#fff';
      ctx.beginPath(); ctx.moveTo(-40, bahuY - 6); ctx.lineTo(0, -300); ctx.lineTo(40, bahuY - 6); ctx.closePath(); ctx.fillStyle = wd; ctx.fill();
      if (k.dasi) { ctx.beginPath(); ctx.moveTo(-12, bahuY + 4); ctx.lineTo(12, bahuY + 4); ctx.lineTo(18, -330); ctx.lineTo(0, -300); ctx.lineTo(-18, -330); ctx.closePath(); ctx.fillStyle = k.dasi; ctx.fill(); G.elips(ctx, 0, bahuY + 4, 14, 10, W.gelap(k.dasi, 0.15)); }
      // kerah jas
      ctx.beginPath(); ctx.moveTo(-40, bahuY - 6); ctx.lineTo(-62, bahuY + 60); ctx.lineTo(-10, -310); ctx.lineTo(0, -300); ctx.closePath(); ctx.fillStyle = W.gelap(wa, 0.18); ctx.fill();
      ctx.beginPath(); ctx.moveTo(40, bahuY - 6); ctx.lineTo(62, bahuY + 60); ctx.lineTo(10, -310); ctx.lineTo(0, -300); ctx.closePath(); ctx.fill();
      G.lingkaran(ctx, 0, -270, 7, W.gelap(wa, 0.35)); G.lingkaran(ctx, 0, -236, 7, W.gelap(wa, 0.35));
      if (k.pin) { G.lingkaran(ctx, -62, bahuY + 70, 11, '#F2C14E'); G.lingkaran(ctx, -62, bahuY + 70, 5, '#D62839'); }
    } else if (atas === 'batik') {
      const m = k.motif || '#E9B44C';
      ctx.globalAlpha = 0.85;
      for (let yy = bahuY; yy < -200; yy += 46) for (let xx = -140; xx < 140; xx += 46) {
        const ox = ((yy / 46) | 0) % 2 ? 23 : 0;
        ctx.save(); ctx.translate(xx + ox, yy + 20); ctx.rotate(Math.PI / 4);
        ctx.strokeStyle = m; ctx.lineWidth = 4; ctx.strokeRect(-10, -10, 20, 20); G.lingkaran(ctx, 0, 0, 4, m); ctx.restore();
      }
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.moveTo(-34, bahuY - 6); ctx.lineTo(0, bahuY + 34); ctx.lineTo(34, bahuY - 6); ctx.lineWidth = 10; ctx.strokeStyle = W.gelap(wa, 0.25); ctx.stroke();
    } else if (atas === 'kaos') {
      ctx.beginPath(); ctx.arc(0, bahuY - 6, 36, 0, Math.PI); ctx.lineWidth = 10; ctx.strokeStyle = W.gelap(wa, 0.2); ctx.stroke();
    } else if (atas === 'kemeja') {
      ctx.beginPath(); ctx.moveTo(-36, bahuY - 6); ctx.lineTo(-6, bahuY + 30); ctx.lineTo(-30, bahuY + 36); ctx.closePath(); ctx.fillStyle = W.terang(wa, 0.35); ctx.fill();
      ctx.beginPath(); ctx.moveTo(36, bahuY - 6); ctx.lineTo(6, bahuY + 30); ctx.lineTo(30, bahuY + 36); ctx.closePath(); ctx.fill();
      for (let yy = bahuY + 50; yy < -220; yy += 46) G.lingkaran(ctx, 0, yy, 5, W.gelap(wa, 0.3));
      if (k.dasi) { ctx.beginPath(); ctx.moveTo(-10, bahuY + 20); ctx.lineTo(10, bahuY + 20); ctx.lineTo(16, -320); ctx.lineTo(0, -296); ctx.lineTo(-16, -320); ctx.closePath(); ctx.fillStyle = k.dasi; ctx.fill(); }
      if (k.lanyard) { G.garis(ctx, [-40, bahuY, -24, -340], 6, '#E63946'); G.garis(ctx, [40, bahuY, 24, -340], 6, '#E63946'); G.isiRR(ctx, -30, -345, 60, 76, 8, '#fff'); G.isiRR(ctx, -20, -330, 40, 26, 4, '#A8DADC'); }
    } else if (atas === 'hoodie') {
      G.garis(ctx, [-22, bahuY + 20, -20, -330], 5, '#fff'); G.garis(ctx, [22, bahuY + 20, 20, -330], 5, '#fff');
      G.rr(ctx, -70, -320, 140, 80, 22); ctx.fillStyle = W.gelap(wa, 0.12); ctx.fill();
    } else if (atas === 'jaket') {
      ctx.fillStyle = k.dalam || '#fff'; ctx.fillRect(-26, bahuY - 6, 52, 270);
      G.garis(ctx, [-26, bahuY - 6, -26, -205], 6, W.gelap(wa, 0.25)); G.garis(ctx, [26, bahuY - 6, 26, -205], 6, W.gelap(wa, 0.25));
      ctx.beginPath(); ctx.moveTo(-26, bahuY - 6); ctx.lineTo(-70, bahuY + 46); ctx.lineTo(-26, bahuY + 60); ctx.closePath(); ctx.fillStyle = W.gelap(wa, 0.15); ctx.fill();
      ctx.beginPath(); ctx.moveTo(26, bahuY - 6); ctx.lineTo(70, bahuY + 46); ctx.lineTo(26, bahuY + 60); ctx.closePath(); ctx.fill();
      if (tk.kostum === 'ojol') { ctx.globalAlpha = 0.9; G.isiRR(ctx, -100, -300, 74, 16, 6, '#E8F5E9'); G.isiRR(ctx, 26, -300, 74, 16, 6, '#E8F5E9'); ctx.globalAlpha = 1; }
    } else if (atas === 'gamis') {
      if (k.motif) { ctx.globalAlpha = 0.5; const r = M.acak(tk.seed); for (let i = 0; i < 40; i++) G.lingkaran(ctx, -130 + r() * 260, bahuY + r() * 280, 5 + r() * 5, k.motif); ctx.globalAlpha = 1; }
    } else if (atas === 'kemeja_terbuka') {
      ctx.beginPath(); ctx.moveTo(-34, bahuY - 6); ctx.lineTo(0, bahuY + 80); ctx.lineTo(34, bahuY - 6); ctx.closePath(); ctx.fillStyle = tk.kulit; ctx.fill();
      ctx.beginPath(); ctx.moveTo(-34, bahuY - 6); ctx.lineTo(-58, bahuY + 30); ctx.lineTo(-8, bahuY + 76); ctx.closePath(); ctx.fillStyle = W.gelap(wa, 0.1); ctx.fill();
      ctx.beginPath(); ctx.moveTo(34, bahuY - 6); ctx.lineTo(58, bahuY + 30); ctx.lineTo(8, bahuY + 76); ctx.closePath(); ctx.fill();
    }
    if (k.celemek) {
      G.rr(ctx, -78, bahuY + 70, 156, 260, 18); ctx.fillStyle = k.celemek; ctx.fill();
      G.garis(ctx, [-70, bahuY + 74, -40, bahuY - 2], 6, k.celemek); G.garis(ctx, [70, bahuY + 74, 40, bahuY - 2], 6, k.celemek);
      G.rr(ctx, -40, -310, 80, 50, 10); ctx.lineWidth = 4; ctx.strokeStyle = W.gelap(k.celemek, 0.2); ctx.stroke();
    }
    ctx.restore();
    // ikat pinggang
    if (!panjangBawah && atas !== 'hoodie') { G.isiRR(ctx, -98 - buncit * 16, -222, 196 + buncit * 32, 20, 8, W.gelap(wb, 0.3)); G.isiRR(ctx, -14, -224, 28, 24, 4, '#C9A227'); }
    if (k.kalung) { ctx.beginPath(); ctx.arc(0, bahuY + 16, 46, 0.2, Math.PI - 0.2); ctx.lineWidth = 7; ctx.strokeStyle = '#F2C14E'; ctx.stroke(); G.lingkaran(ctx, 0, bahuY + 64, 12, '#F2C14E'); }
    ctx.restore();
  }

  function gambarKaki(ctx, tk, st) {
    const k = tk.k; const wb = k.atas === 'gamis' ? (tk.wAtas || '#E85D75') : (k.bawah || '#333');
    const jalan = st.jalan; const f = st.faseJalan || 0;
    for (const s of [-1, 1]) {
      const ayun = jalan ? Math.sin(f + (s > 0 ? Math.PI : 0)) * 0.34 : 0;
      const angkat = jalan ? Math.max(0, Math.sin(f + (s > 0 ? Math.PI : 0))) * 18 : 0;
      ctx.save(); ctx.translate(s * 44, -212); ctx.rotate(ayun);
      if (k.atas === 'gamis') { /* tertutup gamis */ }
      G.isiRR(ctx, -32, 0, 64, 196 - angkat * 0.3, 26, wb);
      ctx.globalAlpha = 0.12; G.isiRR(ctx, 10, 0, 22, 190, 12, '#000'); ctx.globalAlpha = 1;
      // sepatu
      ctx.translate(0, 198 - angkat * 0.3);
      ctx.beginPath(); ctx.moveTo(-34, 4); ctx.quadraticCurveTo(-34, -16, -10, -16); ctx.lineTo(18, -16); ctx.quadraticCurveTo(50 * s > 0 ? 54 : 54, -10, 54 * 1, 8); ctx.lineTo(-34, 8); ctx.closePath();
      ctx.fillStyle = k.sepatu || '#26232B'; ctx.save(); if (s < 0) ctx.scale(-1, 1); ctx.fill(); ctx.restore();
      ctx.restore();
    }
    if (k.atas === 'gamis') {
      // rok gamis panjang menutupi kaki
      ctx.beginPath(); ctx.moveTo(-100, -230); ctx.lineTo(100, -230); ctx.quadraticCurveTo(128, -110, 124, -14); ctx.lineTo(-124, -14); ctx.quadraticCurveTo(-128, -110, -100, -230); ctx.closePath();
      ctx.fillStyle = tk.wAtas; ctx.fill();
      if (k.motif) { ctx.save(); ctx.clip(); ctx.globalAlpha = 0.5; const r = M.acak(tk.seed + 1); for (let i = 0; i < 30; i++) G.lingkaran(ctx, -120 + r() * 240, -230 + r() * 220, 5 + r() * 5, k.motif); ctx.restore(); }
    }
  }

  function gambarLengan(ctx, tk, sisi, sh, tgt, st, pose) {
    const k = tk.k; const wa = tk.wAtas || '#3FA7D6';
    const sx = sisi * 100, sy = sh;
    const tx = sx + sisi * tgt[0], ty = sy + tgt[1];
    const j = ik(sx, sy, tx, ty, sisi, pose.sikuLuar);
    const pendek = k.lengan === 'pendek';
    const wl = k.atas === 'gamis' ? wa : wa;
    // lengan atas
    G.garis(ctx, [sx, sy, j.ex, j.ey], 46, wl);
    // lengan bawah
    G.garis(ctx, [j.ex, j.ey, j.hx, j.hy], 40, pendek ? tk.kulit : wl);
    if (pendek) { G.garis(ctx, [sx, sy, sx + (j.ex - sx) * 0.62, sy + (j.ey - sy) * 0.62], 50, wl); }
    else { // manset
      const ax = j.hx - (j.hx - j.ex) * 0.12, ay = j.hy - (j.hy - j.ey) * 0.12;
      G.garis(ctx, [ax, ay, ax + (j.hx - j.ex) * 0.02, ay + (j.hy - j.ey) * 0.02], 44, W.gelap(wl, 0.2));
    }
    // tangan
    const ang = Math.atan2(j.hy - j.ey, j.hx - j.ex);
    ctx.save(); ctx.translate(j.hx, j.hy); ctx.rotate(ang);
    const jari = (sisi > 0 && pose.jariR);
    G.elips(ctx, 8, 0, 27, 24, tk.kulit);
    if (jari) { G.garis(ctx, [20, -4, 54, -4], 15, tk.kulit); G.garis(ctx, [10, 14, 22, 18], 12, W.gelap(tk.kulit, 0.06)); }
    else { G.garis(ctx, [12, -18, 22, -24], 12, tk.kulit); }
    ctx.restore();
    return { x: j.hx, y: j.hy, a: ang };
  }

  // ---------------------------------------------------------------- benda pegangan
  function gambarPegangan(ctx, jenis, p, st) {
    if (!jenis) return;
    ctx.save(); ctx.translate(p.x, p.y);
    if (jenis === 'hp') {
      ctx.rotate(-0.1); G.isiRR(ctx, -34, -64, 68, 116, 12, '#1E1E24'); G.isiRR(ctx, -28, -56, 56, 98, 7, '#7FB8FF');
      ctx.globalAlpha = 0.7; for (let i = 0; i < 4; i++) G.isiRR(ctx, -22, -48 + i * 22, 44, 12, 4, '#fff'); ctx.globalAlpha = 1;
    } else if (jenis === 'mic') {
      ctx.rotate(-0.5); G.isiRR(ctx, -9, -10, 18, 80, 8, '#2B2B33'); G.lingkaran(ctx, 0, -26, 24, '#55555F');
      ctx.globalAlpha = 0.3; for (let i = -2; i <= 2; i++) G.garis(ctx, [-18, -26 + i * 8, 18, -26 + i * 8], 2, '#000'); ctx.globalAlpha = 1;
    } else if (jenis === 'uang') {
      for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(-0.5 + i * 0.22); G.isiRR(ctx, -20, -90, 40, 86, 6, i % 2 ? '#E85D75' : '#F07C8E'); ctx.globalAlpha = 0.5; G.lingkaran(ctx, 0, -48, 10, '#fff'); ctx.restore(); }
    } else if (jenis === 'kertas') {
      ctx.rotate(0.05); G.isiRR(ctx, -70, -110, 140, 170, 6, '#FFFFFF'); ctx.globalAlpha = 0.5;
      for (let i = 0; i < 6; i++) G.isiRR(ctx, -52, -88 + i * 24, i === 0 ? 70 : 104, 9, 4, '#8A94A6'); ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  // ---------------------------------------------------------------- utama
  /**
   * st: { t, pose, poseLama, poseSejak, ekspresi, mulut(0..1), hadap(-1..1), lihatX, jalan, faseJalan, pegang, kejut }
   */
  M.EKSPRESI = EKS; M.gambarMulut = gambarMulut; // dipakai mesin/hidup.js (benda bicara)
  M.gambarTokoh = function (ctx, tk, st) {
    const t = st.t || 0; const seed = tk.seed || 0;
    const pose = POSE[st.pose] || POSE.diam; const poseL = POSE[st.poseLama] || pose;
    const kp = st.poseSejak == null ? 1 : M.ease.outBack(clamp(st.poseSejak / 0.3, 0, 1));
    const napas = 1 + Math.sin(t * 2.3 + seed) * 0.012;
    const goyang = M.derau(t * 0.8, seed % 97) * 0.02 + (st.miring || 0);
    const lompat = st.jalan ? Math.abs(Math.sin(st.faseJalan || 0)) * 10 : 0;
    const kejut = st.kejut ? Math.exp(-6 * st.kejut) * Math.sin(st.kejut * 30) * 12 : 0;
    // kedip berkala
    const r = M.acak(seed); const per = 2.6 + r() * 1.8; let ph = (t + r() * per) % per; if (ph < 0) ph += per;
    const kedip = st.merem ? 1 : ph < 0.12 ? Math.sin((ph / 0.12) * Math.PI) : 0;
    ctx.save();
    ctx.translate(0, -lompat - Math.abs(kejut));
    if (!st.kaki) G.bayangan(ctx, 0, lompat + Math.abs(kejut), 150, 0.2);
    ctx.rotate(goyang);
    const shrug = lerp(poseL.bahu || 0, pose.bahu || 0, kp);
    const h = clamp(st.hadap || 0, -1, 1);
    // rambut belakang / hijab
    gambarRambut(ctx, tk, tk.k.kepala, h, 'belakang');
    if (st.kaki) st.kaki(ctx, tk); else gambarKaki(ctx, tk, st); /* kaki sendiri: duduk atau tertutup selimut (mesin/cerita-umum.js) */
    gambarBadan(ctx, tk, st, shrug, napas);
    // leher
    if (tk.k.kepala !== 'hijab') G.isiRR(ctx, -30, -500, 60, 50, 20, W.gelap(tk.kulit, 0.1));
    // kepala (sedikit miring mengikuti bicara)
    ctx.save();
    const angguk = (st.mulut || 0) * 0.04 * Math.sin(t * 7);
    ctx.translate(0, -480); ctx.rotate(angguk + h * 0.03); ctx.translate(0, 480);
    gambarWajah(ctx, tk, { ...st, kedip }, h);
    gambarRambut(ctx, tk, tk.k.kepala, h, 'depan');
    ctx.restore();
    // lengan
    const sh = -450 - shrug;
    const gerak = pose.gerak && st.bicaraAktif !== false ? pose.gerak : 0;
    let tr = [lerp(poseL.r[0], pose.r[0], kp), lerp(poseL.r[1], pose.r[1], kp)];
    let tl = [lerp(poseL.l[0], pose.l[0], kp), lerp(poseL.l[1], pose.l[1], kp)];
    if (gerak === 1) { tr[0] += M.derau(t * 2.2, seed) * 34; tr[1] += M.derau(t * 2.6, seed + 3) * 40; tl[1] += M.derau(t * 1.8, seed + 5) * 14; }
    if (gerak === 2) { tr[0] += Math.sin(t * 12) * 34; }
    if (pose.ayun || st.jalan) { const f = st.faseJalan || 0; tr = [16 + Math.sin(f) * 40, 222]; tl = [16 - Math.sin(f) * 40, 222]; }
    const pr = gambarLengan(ctx, tk, 1, sh, tr, st, pose);
    const pl = gambarLengan(ctx, tk, -1, sh, tl, st, pose);
    if (st.tangan) st.tangan(ctx, pr, pl); else gambarPegangan(ctx, st.pegang || pose.benda, pr, st);
    ctx.restore();
  };

  /** Ringkas: buat state tokoh dari waktu adegan dan daftar ketukan pose. */
  M.stateDariKetukan = function (ketukan, lt, dasar) {
    // ketukan: [{t, pose, ekspresi}] terurut
    let cur = ketukan[0] || {}, lama = null, sejak = lt;
    for (let i = 0; i < ketukan.length; i++) { if (lt >= ketukan[i].t) { lama = i > 0 ? ketukan[i - 1] : null; cur = ketukan[i]; sejak = lt - ketukan[i].t; } }
    return Object.assign({}, dasar, { pose: cur.pose || 'diam', ekspresi: cur.ekspresi || 'netral', poseLama: lama ? lama.pose : cur.pose, poseSejak: sejak, kejut: cur.kejut ? sejak : 0 });
  };

  if (typeof module === 'object' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
