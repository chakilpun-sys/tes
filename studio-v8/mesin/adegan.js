/**
 * Studio v8 — mesin/adegan.js
 * Templat adegan motion-graphic satir berita. Tiap templat: { gambar(ctx, d, env), fokus?(env, d), layar?(ctx, d, env) }.
 * d = data adegan dari sutradara (lihat pipeline/storyboard.js untuk skema lengkap).
 */
(function (root) {
  'use strict';
  const M = root.MESIN; const G = M.g; const W = M.warna; const T = M.teks; const E = M.ease;
  const C = M.TEMA.warna; const { clamp, lerp, inv } = M; const A = M.ADEGAN;
  const LANTAI = 1560;

  // ---------------------------------------------------------------- bantuan
  const ketukanAktif = (d, lt) => { const k = d.ketukan || []; let i = 0; for (let j = 0; j < k.length; j++) if (lt >= k[j].t) i = j; return { i, k: k[i] || {}, lama: k[i - 1] || null }; };
  const cacheTokoh = new Map();
  const ambilTokoh = (spec, i) => { const key = (spec.kostum || 'warga') + '|' + (spec.benih ?? i); if (!cacheTokoh.has(key)) cacheTokoh.set(key, M.buatTokoh(spec.kostum || 'warga', spec.benih ?? i)); return cacheTokoh.get(key); };

  /** Status tokoh ke-idx pada waktu lt. */
  function stTokoh(d, env, idx, tambahan = {}) {
    const lt = env.lt; const { k, lama } = ketukanAktif(d, lt);
    const spec = (d.tokoh || [])[idx] || {};
    const cur = (k.tokoh && k.tokoh[idx]) || {};
    const sebelum = (lama && lama.tokoh && lama.tokoh[idx]) || {};
    const pose = cur.pose || spec.pose || 'diam';
    const eks = cur.ekspresi || spec.ekspresi || 'netral';
    const sejak = lt - (k.t || 0);
    let mulut = 0;
    if (k.bicara === idx) mulut = clamp(env.amplop * 1.7, 0, 1);
    else if (k.balon && k.balon.i === idx && sejak < 1.6) mulut = clamp(0.5 + 0.5 * Math.sin(lt * 17), 0, 1) * (sejak < 1.4 ? 1 : 0) * 0.8;
    const kejut = (eks === 'kaget' || eks === 'panik') && sebelum.ekspresi !== eks ? sejak : 0;
    return Object.assign({ t: env.t + idx * 1.7, pose, poseLama: sebelum.pose || pose, poseSejak: sejak, ekspresi: eks, mulut, visem: k.bicara === idx ? env.visem : null, kejut, bicaraAktif: k.bicara === idx || (k.balon && k.balon.i === idx) }, tambahan);
  }

  function gambarTokohDi(ctx, d, env, idx, x, y, s, tambahan = {}) {
    const spec = (d.tokoh || [])[idx]; if (!spec) return null;
    const tk = ambilTokoh(spec, idx);
    const st = stTokoh(d, env, idx, tambahan);
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (tambahan.cermin ? -1 : 1), s);
    M.gambarTokoh(ctx, tk, st); ctx.restore();
    return st;
  }

  /** Balon dialog di atas kepala (koordinat dunia). */
  function balon(ctx, x, y, teks, umur, arah = 1, o = {}) {
    if (!teks) return;
    const p = E.outBack(clamp(umur / 0.22, 0, 1)); if (p <= 0) return;
    ctx.save(); ctx.translate(x, y + Math.sin(umur * 3) * 4); ctx.scale(p, p);
    ctx.font = T.font(o.ukuran || 46, 'tebal');
    const baris = T.bungkus(ctx, teks.toUpperCase(), o.maxW || 500);
    const lh = (o.ukuran || 46) * 1.15; const w = Math.max(...baris.map((b) => ctx.measureText(b).width)) + 70; const h = baris.length * lh + 50;
    const bx = -w / 2 + arah * 40, by = -h;
    G.isiRR(ctx, bx + 8, by + 10, w, h, 34, 'rgba(0,0,0,.22)');
    ctx.beginPath(); ctx.moveTo(arah * 10 - 26, -8); ctx.lineTo(arah * -30, 56); ctx.lineTo(arah * 10 + 30, -8); ctx.closePath(); ctx.fillStyle = o.latar || '#fff'; ctx.fill();
    G.isiRR(ctx, bx, by, w, h, 34, o.latar || '#fff');
    ctx.lineWidth = 6; ctx.strokeStyle = '#141414'; G.rr(ctx, bx, by, w, h, 34); ctx.stroke();
    ctx.fillStyle = o.warna || '#141414'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    baris.forEach((b, i) => ctx.fillText(b, bx + w / 2, by + 25 + lh * (i + 0.5)));
    ctx.restore();
  }

  function balonAktif(ctx, d, env, posKepala) {
    const { k } = ketukanAktif(d, env.lt);
    if (!k.balon || !k.balon.teks) return;
    const i = k.balon.i || 0; const p = posKepala[i]; if (!p) return;
    balon(ctx, p.x, p.y, k.balon.teks, env.lt - (k.t || 0), p.x > 540 ? -1 : 1);
  }

  /** Teks besar di layar (stiker) yang muncul per ketukan atau dari d.teksLayar. */
  function stikerTeks(ctx, teks, x, y, umur, o = {}) {
    if (!teks) return;
    const p = clamp(umur / 0.28, 0, 1); if (p <= 0) return;
    const s = lerp(1.8, 1, E.outBack(p));
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? -0.05); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, p * 2.2);
    const fit = T.pas(ctx, teks.toUpperCase(), o.maxW || 860, o.maxH || 300, o.ukuran || 150, 60, 'tebal', 1.02);
    ctx.font = T.font(fit.u, 'tebal'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    fit.baris.forEach((b, i) => {
      const yy = (i - (fit.baris.length - 1) / 2) * fit.u * 1.02;
      ctx.lineJoin = 'round'; ctx.lineWidth = fit.u * 0.2; ctx.strokeStyle = '#141414'; ctx.strokeText(b, 6, yy + 10); ctx.strokeText(b, 0, yy);
      ctx.fillStyle = o.warna || C.kuning; ctx.fillText(b, 0, yy);
    });
    ctx.restore();
  }

  function latar(ctx, d, env, bawaan) {
    const nama = d.latar && M.LATAR[d.latar] ? d.latar : bawaan;
    M.LATAR[nama](ctx, d, env);
    return nama;
  }

  // partikel jatuh (uang, koin, kertas)
  function hujanBenda(ctx, env, jenis, n, seed, o = {}) {
    const r = M.acak(seed); const lt = env.lt;
    for (let i = 0; i < n; i++) {
      const x0 = -100 + r() * 1280, kec = 380 + r() * 420, mulai = r() * 1.4, rot0 = r() * 6, vr = (r() - 0.5) * 4, s = 0.35 + r() * 0.3;
      const tt = lt - mulai; if (tt < 0) continue;
      const y = -200 + tt * kec; if (y > 2100) continue;
      const x = x0 + Math.sin(tt * 2 + i) * 60;
      if (jenis === 'uang') M.BENDA.lembar_uang(ctx, x, y, s, env, { rot: rot0 + vr * tt });
      else if (jenis === 'koin') M.BENDA.koin(ctx, x, y, s * 0.8, env, { rot: rot0 + vr * tt, simbol: o.simbol });
      else if (jenis === 'kertas') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot0 + vr * tt); G.isiRR(ctx, -40, -54, 80, 108, 6, '#fff'); ctx.restore(); }
      else if (jenis === 'konfeti') { ctx.save(); ctx.translate(x, y); ctx.rotate(rot0 + vr * tt * 3); ctx.fillStyle = [C.kuning, C.merah, C.tosca, C.ungu, C.hijau][i % 5]; ctx.fillRect(-12, -6, 24, 12); ctx.restore(); }
    }
  }

  // garis aksi komik
  function garisAksi(ctx, x, y, t, warna = '#141414', n = 20, r0 = 420, r1 = 1300) {
    const r = M.acak(Math.floor(t * 12)); ctx.save(); ctx.globalAlpha = 0.5;
    for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2; const a0 = r0 + r() * 120; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * a0, y + Math.sin(a) * a0); ctx.lineTo(x + Math.cos(a - 0.03) * r1, y + Math.sin(a - 0.03) * r1); ctx.lineTo(x + Math.cos(a + 0.03) * r1, y + Math.sin(a + 0.03) * r1); ctx.closePath(); ctx.fillStyle = warna; ctx.fill(); }
    ctx.restore();
  }

  function bendaDi(ctx, nama, x, y, s, env, o) { const f = M.BENDA[nama]; if (f) f(ctx, x, y, s, env, o || {}); }

  // benda melayang dengan animasi masuk
  function bendaMelayang(ctx, nama, x, y, s, env, tunda = 0, o) {
    const p = E.outBack(clamp((env.lt - tunda) / 0.35, 0, 1)); if (p <= 0) return;
    const ap = Math.sin(env.t * 2 + x) * 10;
    ctx.save(); ctx.translate(x, y + ap); ctx.scale(p, p); ctx.rotate(Math.sin(env.t * 1.5 + y) * 0.05);
    bendaDi(ctx, nama, 0, 0, s, env, o); ctx.restore();
  }

  // ====================================================================== TEMPLAT

  // 1) STUDIO BERITA: presenter di meja, layar besar di belakang, ticker bawah
  A.studio_berita = {
    gambar(ctx, d, env) {
      const lt = env.lt, t = env.t;
      M.LATAR.studio_berita(ctx, d, env);
      // layar besar
      const ly = 300, lh = 470;
      G.isiRR(ctx, 120, ly - 14, 840, lh + 28, 26, '#0A0F1F');
      ctx.save(); G.rr(ctx, 134, ly, 812, lh, 18); ctx.clip();
      ctx.fillStyle = G.gradLinear(ctx, 0, ly, 0, ly + lh, [[0, '#2F6FED'], [1, '#1B2A4A']]); ctx.fillRect(134, ly, 812, lh);
      ctx.globalAlpha = 0.18; G.sinar(ctx, 540, ly + lh / 2, 900, 14, t * 0.2, '#fff', 'rgba(255,255,255,0)'); ctx.globalAlpha = 1;
      if (d.benda && d.benda[0]) bendaMelayang(ctx, d.benda[0], 540, ly + lh - 70, 1.05, env, 0.1, d.opsiBenda);
      else if (d.teksLayar) stikerTeks(ctx, d.teksLayar, 540, ly + lh / 2, lt - 0.15, { maxW: 720, maxH: 360, ukuran: 120 });
      ctx.restore();
      // label LIVE
      const wLive = T.pil(ctx, '   LIVE', 170, ly + 40, { ukuran: 28, latar: C.merah, warna: '#fff', rata: 'left', jenis: 'tebal' });
      ctx.save(); ctx.globalAlpha = 0.6 + 0.4 * Math.sin(t * 6); G.lingkaran(ctx, 204, ly + 41, 9, '#fff'); ctx.restore();
      // presenter
      const st = gambarTokohDi(ctx, Object.assign({}, d, { tokoh: d.tokoh && d.tokoh.length ? d.tokoh : [{ kostum: 'presenter' }] }), env, 0, 540, 1560, 1.05);
      // meja
      ctx.beginPath(); ctx.moveTo(40, 1330); ctx.lineTo(1040, 1330); ctx.lineTo(1100, 1620); ctx.lineTo(-20, 1620); ctx.closePath();
      ctx.fillStyle = G.gradLinear(ctx, 0, 1330, 0, 1620, [[0, '#E9EEF7'], [1, '#AEB9CF']]); ctx.fill();
      G.isiRR(ctx, 20, 1316, 1040, 30, 10, '#FFFFFF');
      G.isiRR(ctx, 300, 1400, 480, 120, 16, C.navy);
      T.tulis(ctx, (env.story.channelPendek || 'KSS').toUpperCase(), 540, 1462, { ukuran: 64, warna: C.kuning, font: '400 72px "Anton"' });
    },
    layar(ctx, d, env) {
      // ticker bawah (tidak ikut kamera)
      const t = env.t; const y = 1490;
      ctx.fillStyle = C.merah; ctx.fillRect(0, y, 300, 76); T.tulis(ctx, 'BREAKING', 150, y + 40, { ukuran: 40, warna: '#fff' });
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(300, y, 780, 76);
      ctx.save(); ctx.beginPath(); ctx.rect(300, y, 780, 76); ctx.clip();
      const s = '  ' + (d.ticker || env.story.judul || 'Kabar terkini') + '   •   ';
      ctx.font = '700 38px "Poppins"'; ctx.fillStyle = C.hitam; ctx.textBaseline = 'middle';
      const w = ctx.measureText(s).width; let x = 300 - ((t * 170) % w);
      for (let i = 0; i < 4; i++) { ctx.fillText(s, x, y + 40); x += w; }
      ctx.restore();
    }
  };

  // 2) DIALOG: dua tokoh, kamera memotong ke yang bicara
  A.dialog = {
    fokus(env, d) {
      const { k } = ketukanAktif(d, env.lt);
      const aktif = k.balon ? k.balon.i : k.bicara;
      if (aktif === 0) return { x: 430, y: 1000, s: 1.12 };
      if (aktif === 1) return { x: 650, y: 1000, s: 1.12 };
      return { x: 540, y: 980, s: 1.0 };
    },
    gambar(ctx, d, env) {
      latar(ctx, d, env, 'jalan_kota'); M.lapisWaktu(ctx, d.waktu, env.t);
      const masuk = E.outC(clamp(env.lt / 0.5, 0, 1));
      const xa = lerp(120, 300, masuk), xb = lerp(960, 790, masuk);
      const jalan = env.lt < 0.5;
      const kepala = [];
      gambarTokohDi(ctx, d, env, 0, xa, LANTAI + 40, 0.98, { hadap: 0.6, lihatX: 1, jalan, faseJalan: env.lt * 14 });
      kepala[0] = { x: xa + 40, y: LANTAI + 40 - 0.98 * 780 };
      if (d.tokoh && d.tokoh[1]) { gambarTokohDi(ctx, d, env, 1, xb, LANTAI + 40, 0.98, { hadap: -0.6, lihatX: -1, jalan, faseJalan: env.lt * 14 + 1 }); kepala[1] = { x: xb - 40, y: LANTAI + 40 - 0.98 * 780 }; }
      (d.benda || []).slice(0, 1).forEach((b) => bendaDi(ctx, b, 545, LANTAI + 60, 0.75, env, d.opsiBenda));
      balonAktif(ctx, d, env, kepala);
    }
  };

  // 3) PODIUM: pejabat konferensi pers, kilat kamera
  A.podium = {
    gambar(ctx, d, env) {
      const t = env.t, lt = env.lt;
      ctx.fillStyle = '#5A1E1E'; ctx.fillRect(-260, -260, 1600, 2440);
      for (let x = -260; x < 1340; x += 80) { ctx.fillStyle = (x / 80) % 2 ? '#6B2323' : '#5A1E1E'; ctx.fillRect(x, -260, 80, 2440); }
      // spanduk
      G.isiRR(ctx, 70, 330, 940, 200, 18, C.krem);
      const fit = T.pas(ctx, (d.judul || 'KONFERENSI PERS').toUpperCase(), 860, 160, 76, 36, 'tebal');
      ctx.font = T.font(fit.u, 'tebal'); ctx.fillStyle = C.merahTua; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      fit.baris.forEach((b, i) => ctx.fillText(b, 540, 430 + (i - (fit.baris.length - 1) / 2) * fit.u * 1.05));
      M.BENDA.bendera(ctx, 960, LANTAI - 40, 1.2, env);
      gambarTokohDi(ctx, Object.assign({}, d, { tokoh: d.tokoh && d.tokoh.length ? d.tokoh : [{ kostum: 'pejabat' }] }), env, 0, 540, 1700, 1.12);
      // podium
      ctx.beginPath(); ctx.moveTo(300, 1280); ctx.lineTo(780, 1280); ctx.lineTo(740, 1760); ctx.lineTo(340, 1760); ctx.closePath(); ctx.fillStyle = '#6E4428'; ctx.fill();
      G.isiRR(ctx, 280, 1262, 520, 40, 8, '#8C5E3C');
      ctx.save(); ctx.translate(540, 1420); G.bintang(ctx, 0, 0, 56, 24, 5); ctx.fillStyle = '#C9A227'; ctx.fill(); ctx.restore();
      // mikrofon
      const warnaMic = [C.merah, C.biru, C.hijau, C.kuning, C.ungu];
      for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.25; ctx.save(); ctx.translate(540 + (i - 2) * 40, 1270); ctx.rotate(a * 0.5); bendaDi(ctx, 'mikrofon', 0, 0, 0.7, env, { logo: warnaMic[i] }); ctx.restore(); }
      // kilat kamera
      const r = M.acak(Math.floor(t * 4) + 9);
      for (let i = 0; i < 3; i++) { const fx = r() * 1080, fy = 1300 + r() * 500; const k = M.denyut((t * 4) % 1, 0.25) * (r() > 0.4 ? 1 : 0); if (k > 0) { ctx.save(); ctx.globalAlpha = k; ctx.fillStyle = G.gradRadial(ctx, fx, fy, 0, 260, [[0, '#fff'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(fx - 260, fy - 260, 520, 520); ctx.restore(); } }
      // tangan wartawan dengan hp
      for (let i = 0; i < 4; i++) { const x = 60 + i * 320 + Math.sin(t * 2 + i) * 14; ctx.save(); ctx.translate(x, 1900 + Math.cos(t * 1.7 + i) * 10); ctx.rotate(-0.2 + i * 0.13); G.isiRR(ctx, -40, -40, 80, 200, 30, '#2B2D42'); G.elips(ctx, 0, -50, 46, 40, '#C98A55'); bendaDi(ctx, 'hp', 0, -60, 0.8, env, { layar: '#9AD1FF' }); ctx.restore(); }
    }
  };

  // 4) GRAFIK: grafik garis bergerak + angka besar
  A.grafik = {
    gambar(ctx, d, env) {
      const lt = env.lt, dur = env.dur; const g = d.grafik || {}; const turun = g.arah !== 'naik';
      M.LATAR.bursa(ctx, { arah: turun ? 'turun' : 'naik' }, env);
      ctx.save(); ctx.globalAlpha = 0.86; ctx.fillStyle = '#0B1020'; ctx.fillRect(-260, -260, 1600, 2440); ctx.restore();
      const x0 = 110, y0 = 420, w = 860, h = 760;
      G.isiRR(ctx, x0 - 20, y0 - 120, w + 40, h + 160, 30, '#141B33');
      T.tulis(ctx, (g.label || d.judul || 'HARGA').toUpperCase(), x0 + 20, y0 - 60, { ukuran: 50, warna: '#fff', rata: 'left' });
      ctx.save(); ctx.globalAlpha = 0.15; for (let i = 0; i <= 5; i++) G.garis(ctx, [x0, y0 + i * h / 5, x0 + w, y0 + i * h / 5], 2, '#fff'); ctx.restore();
      const r = M.acak(env.ad.seed); const n = 26; const pts = []; let v = turun ? 0.18 : 0.82;
      for (let i = 0; i < n; i++) { const f = i / (n - 1); const target = turun ? lerp(0.2, 0.94, Math.pow(f, 2.4)) : lerp(0.82, 0.08, Math.pow(f, 2.4)); v = lerp(v, target, 0.6) + (r() - 0.5) * 0.06; pts.push([x0 + f * w, y0 + clamp(v, 0.03, 0.97) * h]); }
      const prog = E.inOutS(clamp(lt / Math.max(1, dur * 0.7), 0, 1)); const m = Math.max(2, Math.floor(prog * (n - 1)) + 1);
      const warna = turun ? C.merah : C.hijau;
      ctx.save(); ctx.beginPath(); pts.slice(0, m).forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)));
      const ujung = pts[m - 1]; ctx.lineTo(ujung[0], y0 + h); ctx.lineTo(x0, y0 + h); ctx.closePath();
      ctx.fillStyle = G.gradLinear(ctx, 0, y0, 0, y0 + h, [[0, W.alfa(warna, 0.45)], [1, W.alfa(warna, 0)]]); ctx.fill(); ctx.restore();
      ctx.beginPath(); pts.slice(0, m).forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.lineWidth = 14; ctx.strokeStyle = warna; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
      G.lingkaran(ctx, ujung[0], ujung[1], 20, '#fff'); G.lingkaran(ctx, ujung[0], ujung[1], 12, warna);
      // angka besar
      const nilai = g.nilai || (M.satir && M.satir(env) ? (turun ? 'TURUN' : 'NAIK') : turun ? '-15%' : '+15%'); // Satir: tidak pernah menampilkan persen karangan
      const pa = clamp((lt - dur * 0.45) / 0.3, 0, 1);
      if (pa > 0) { ctx.save(); ctx.translate(x0 + w * 0.62, y0 + (turun ? 220 : h - 200)); const s = lerp(2, 1, E.outBack(pa)); ctx.scale(s, s); ctx.rotate(-0.06); T.tulis(ctx, nilai, 0, 0, { font: '400 220px "Anton"', warna, tepi: '#0B1020', tepiLebar: 18 }); ctx.restore(); }
      // tokoh kecil bereaksi
      if (d.tokoh && d.tokoh[0]) gambarTokohDi(ctx, d, env, 0, 840, 1760, 0.62, { hadap: -0.4 });
      if (turun && pa > 0) G.panah(ctx, 260, 1300, 470, 1530, 26, C.merah);
    },
    fokus() { return { x: 540, y: 960, s: 1 }; }
  };

  // 5) ANGKA: penghitung angka raksasa
  A.angka = {
    gambar(ctx, d, env) {
      const lt = env.lt, dur = env.dur; const a = d.angka || {};
      const warna = a.warna || (a.buruk === false ? C.hijau : C.merah);
      M.LATAR.polos(ctx, { warna: a.latar || C.navy }, env);
      ctx.save(); ctx.globalAlpha = 0.12; G.sinar(ctx, 540, 900, 1800, 16, env.t * 0.15, '#fff', 'rgba(255,255,255,0)'); ctx.restore();
      if (a.hujan) hujanBenda(ctx, env, a.hujan, 14, env.ad.seed, { simbol: a.simbol });
      T.pil(ctx, (a.label || 'ANGKA').toUpperCase(), 540, 600, { ukuran: 46, latar: C.kuning, jenis: 'tebal', pad: 34 });
      const p = E.outC(clamp(lt / Math.max(0.6, dur * 0.55), 0, 1));
      const dari = Number(a.dari ?? 0), ke = Number(a.ke ?? 100);
      const v = lerp(dari, ke, p);
      const desimal = a.desimal ?? (Math.abs(ke) < 10 && !Number.isInteger(ke) ? 1 : 0);
      const fmt = (x) => x.toLocaleString('id-ID', { minimumFractionDigits: desimal, maximumFractionDigits: desimal });
      const s = (a.awalan || '') + fmt(v) + (a.akhiran || '');
      const goyang = p >= 1 ? 0 : Math.sin(lt * 50) * 4;
      ctx.save(); ctx.translate(540 + goyang, 900);
      const fit = T.pas(ctx, s, 960, 400, 300, 90, 'judul');
      const bump = 1 + 0.08 * Math.exp(-8 * Math.max(0, lt - dur * 0.55)) * (lt > dur * 0.55 ? 1 : 0);
      ctx.scale(bump, bump);
      T.tulis(ctx, s, 0, 0, { font: `400 ${fit.u}px "Anton"`, warna: '#fff', tepi: '#141414', tepiLebar: 22, bayang: warna, by: 16 });
      ctx.restore();
      if (a.keterangan) { const pk = clamp((lt - 0.6) / 0.3, 0, 1); ctx.save(); ctx.globalAlpha = pk; const fit2 = T.pas(ctx, a.keterangan, 880, 160, 52, 30, 'isi'); ctx.font = T.font(fit2.u, 'isi'); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; fit2.baris.forEach((b, i) => ctx.fillText(b, 540, 1130 + i * fit2.u * 1.2)); ctx.restore(); }
      if (d.benda && d.benda[0]) bendaMelayang(ctx, d.benda[0], 540, 1640, 0.9, env, 0.3, d.opsiBenda);
    }
  };

  // 6) HP_KOMENTAR: layar ponsel dengan komentar netizen
  A.hp_komentar = {
    gambar(ctx, d, env) {
      const lt = env.lt, t = env.t;
      M.LATAR.polos(ctx, { warna: d.warnaLatar || '#5B3CC4' }, env);
      ctx.save(); ctx.globalAlpha = 0.1; for (let i = 0; i < 10; i++) { if (i % 4 === 2) G.hati(ctx, (i * 233) % 1080, (i * 389) % 1900, 60, '#fff'); else T.tulis(ctx, ['#', '@', '', '!?'][i % 4], (i * 233) % 1080, (i * 389) % 1900, { ukuran: 160, warna: '#fff' }); } ctx.restore();
      const px = 140, py = 260, pw = 800, ph = 1300;
      G.isiRR(ctx, px + 14, py + 24, pw, ph, 70, 'rgba(0,0,0,.35)');
      G.isiRR(ctx, px, py, pw, ph, 70, '#111');
      G.isiRR(ctx, px + 22, py + 22, pw - 44, ph - 44, 52, '#F5F6FA');
      G.isiRR(ctx, px + pw / 2 - 90, py + 34, 180, 34, 17, '#111');
      // kepala postingan
      G.isiRR(ctx, px + 22, py + 90, pw - 44, 210, 0, '#fff');
      G.lingkaran(ctx, px + 90, py + 150, 38, C.merah); T.tulis(ctx, 'K', px + 90, py + 152, { ukuran: 40, warna: '#fff' });
      ctx.font = '700 32px Poppins'; ctx.fillStyle = C.hitam; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.fillText(d.akun || '@kabarsetengahsadar', px + 146, py + 138);
      ctx.font = '500 24px Poppins'; ctx.fillStyle = C.abu; ctx.fillText('baru saja • Trending #1', px + 146, py + 174);
      const fitJ = T.pas(ctx, d.judul || env.story.judul || 'Postingan viral', pw - 110, 90, 40, 26, 'isi');
      ctx.font = T.font(fitJ.u, 'isi'); ctx.fillStyle = C.hitam; fitJ.baris.forEach((b, i) => ctx.fillText(b, px + 56, py + 232 + i * fitJ.u * 1.2));
      // komentar
      const kom = (d.komentar || ['Hah serius?', 'Rakyat lagi, rakyat lagi', 'Udah biasa', 'Plot twist!']).slice(0, 5);
      const nama = ['@warga62', '@mamah_muda', '@ojol_kuat', '@si_paling_tau', '@anak_kos'];
      const warnaAv = [C.tosca, C.oranye, C.hijau, C.ungu, C.pink];
      const jeda = Math.max(0.45, (env.dur - 0.6) / Math.max(1, kom.length));
      kom.forEach((k, i) => {
        const tm = 0.25 + i * jeda; const p = E.outBack(clamp((lt - tm) / 0.3, 0, 1)); if (p <= 0) return;
        const y = py + 340 + i * 190; const x = px + 46;
        ctx.save(); ctx.translate(x + (1 - p) * 120, y); ctx.globalAlpha = clamp(p, 0, 1);
        G.lingkaran(ctx, 40, 50, 36, warnaAv[i % 5]);
        G.isiRR(ctx, 96, 0, pw - 200, 150, 26, '#fff');
        ctx.font = '700 26px Poppins'; ctx.fillStyle = C.abu; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(nama[i % 5], 124, 32);
        const fitK = T.pas(ctx, k, pw - 260, 90, 36, 24, 'isi'); ctx.font = T.font(fitK.u, 'isi'); ctx.fillStyle = C.hitam; fitK.baris.forEach((b, j) => ctx.fillText(b, 124, 76 + j * fitK.u * 1.15));
        const suka = Math.floor((lt - tm) * 900 * (i + 1) + 12); ctx.font = '700 24px Poppins'; ctx.fillStyle = C.merah; ctx.textAlign = 'right'; ctx.fillText(suka.toLocaleString('id-ID'), pw - 120, 32); G.hati(ctx, pw - 120 - ctx.measureText(suka.toLocaleString('id-ID')).width - 22, 30, 12, C.merah);
        ctx.restore();
      });
      // hati melayang
      const r = M.acak(4);
      for (let i = 0; i < 9; i++) { const st = r() * 3, x = 880 + r() * 120, tt = (lt + st) % 2.2, uk = 26 + r() * 14; ctx.save(); ctx.globalAlpha = 1 - tt / 2.2; G.hati(ctx, x + Math.sin(tt * 4 + i) * 30, 1500 - tt * 420, uk, [C.merah, C.pink][i % 2]); ctx.restore(); }
    },
    fokus(env) { const p = E.inOutS(clamp(env.lt / Math.max(1, env.dur), 0, 1)); return { x: 540, y: lerp(820, 1100, p), s: 1.06 }; }
  };

  // 7) HEADLINE: koran berputar masuk + stempel
  A.headline = {
    gambar(ctx, d, env) {
      const lt = env.lt;
      M.LATAR.polos(ctx, { warna: d.warnaLatar || '#24324F' }, env);
      const p = E.outBack(clamp(lt / 0.55, 0, 1));
      ctx.save(); ctx.translate(540, 900); ctx.rotate(lerp(Math.PI * 3, -0.04, E.outC(clamp(lt / 0.55, 0, 1)))); ctx.scale(p, p);
      G.isiRR(ctx, -430 + 16, -560 + 22, 860, 1120, 10, 'rgba(0,0,0,.35)');
      G.isiRR(ctx, -430, -560, 860, 1120, 10, '#F3EFE6');
      ctx.fillStyle = '#141414'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '400 74px "Anton"'; ctx.fillText(d.koran || 'HARIAN SETENGAH SADAR', 0, -480);
      G.garis(ctx, [-390, -430, 390, -430], 6, '#141414'); G.garis(ctx, [-390, -418, 390, -418], 2, '#141414');
      ctx.font = '500 22px Poppins'; ctx.fillText('EDISI KHUSUS  •  HARGA: KESABARAN', 0, -396);
      const fit = T.pas(ctx, (d.judul || 'BERITA PANAS').toUpperCase(), 780, 300, 104, 46, 'judul', 1.0);
      ctx.font = `400 ${fit.u}px "Anton"`; fit.baris.forEach((b, i) => ctx.fillText(b, 0, -300 + fit.u * 0.5 + i * fit.u * 1.0));
      const yGambar = -300 + fit.baris.length * fit.u + 30;
      G.isiRR(ctx, -390, yGambar, 460, 380, 6, '#C9CED6');
      ctx.save(); G.rr(ctx, -390, yGambar, 460, 380, 6); ctx.clip();
      if (d.benda && d.benda[0]) bendaDi(ctx, d.benda[0], -160, yGambar + 340, 0.95, env, d.opsiBenda);
      else if (d.tokoh && d.tokoh[0]) { gambarTokohDi(ctx, d, env, 0, -160, yGambar + 600, 0.6); }
      ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.45; for (let i = 0; i < 12; i++) G.isiRR(ctx, 100, yGambar + i * 32, 290, 12, 4, '#5D6470'); for (let i = 0; i < 4; i++) G.isiRR(ctx, -390, yGambar + 410 + i * 32, 780, 12, 4, '#5D6470'); ctx.restore();
      ctx.restore();
      // stempel
      if (d.stempel) {
        const ps = clamp((lt - 0.9) / 0.18, 0, 1);
        if (ps > 0) { ctx.save(); ctx.translate(700, 1260); ctx.rotate(-0.22); const s = lerp(3, 1, E.outQ(ps)); ctx.scale(s, s); ctx.globalAlpha = ps; ctx.lineWidth = 14; ctx.strokeStyle = C.merah; G.rr(ctx, -260, -80, 520, 160, 20); ctx.stroke(); T.tulis(ctx, d.stempel.toUpperCase(), 0, 6, { ukuran: 88, warna: C.merah }); ctx.restore(); }
      }
    },
    fokus(env) { return { x: 540, y: 960, s: lerp(1.0, 1.06, clamp(env.lt / 3, 0, 1)) }; }
  };

  // 8) REAKSI: wajah close-up + sinar komik + teks besar (punchline)
  A.reaksi = {
    gambar(ctx, d, env) {
      const lt = env.lt; const { k } = ketukanAktif(d, lt);
      M.LATAR.sinar(ctx, { warna: d.warnaLatar || C.kuning }, env);
      garisAksi(ctx, 540, 1000, env.t, '#141414', 22, 520);
      gambarTokohDi(ctx, d, env, 0, 540, 2420, 2.25, { hadap: 0 });
      const teks = k.teksLayar || d.teksLayar;
      if (teks) stikerTeks(ctx, teks, 540, 470, lt - (k.teksLayar ? k.t : 0.08), { ukuran: 170, warna: '#fff', rot: -0.07 });
    },
    fokus(env) { return { x: 540, y: 960, s: 1 + 0.03 * Math.sin(env.lt * 2) }; }
  };

  // 9) BANDING: harapan vs kenyataan (atas / bawah)
  A.banding = {
    gambar(ctx, d, env) {
      const lt = env.lt; const ka = d.kiri || {}, kb = d.kanan || {};
      const pB = clamp((lt - (d.tundaBawah ?? Math.max(0.6, env.dur * 0.42))) / 0.35, 0, 1);
      // atas
      ctx.save(); ctx.beginPath(); ctx.rect(-260, -260, 1600, 1220); ctx.clip();
      M.LATAR.polos(ctx, { warna: ka.warna || '#2E86AB' }, env);
      if (ka.latar && M.LATAR[ka.latar]) { ctx.save(); ctx.translate(0, -560); M.LATAR[ka.latar](ctx, d, env); ctx.restore(); ctx.fillStyle = 'rgba(46,134,171,.25)'; ctx.fillRect(-260, -260, 1600, 1300); }
      if (ka.kostum) { const dd = { tokoh: [{ kostum: ka.kostum, benih: 1 }], ketukan: [{ t: 0, tokoh: [{ pose: ka.pose || 'sorak', ekspresi: ka.ekspresi || 'senang' }] }] }; gambarTokohDi(ctx, dd, env, 0, 300, 1120, 0.8); }
      if (ka.benda) bendaMelayang(ctx, ka.benda, 780, 860, 0.85, env, 0.1, ka.opsi);
      ctx.restore();
      // bawah
      ctx.save(); ctx.beginPath(); ctx.rect(-260, 960, 1600, 1300); ctx.clip();
      ctx.translate(0, (1 - E.outC(pB)) * 900);
      M.LATAR.polos(ctx, { warna: kb.warna || '#8B2E3C' }, env);
      if (kb.kostum) { const dd = { tokoh: [{ kostum: kb.kostum, benih: 2 }], ketukan: [{ t: 0, tokoh: [{ pose: kb.pose || 'panik', ekspresi: kb.ekspresi || 'sedih' }] }] }; gambarTokohDi(ctx, dd, env, 0, 300, 1980, 0.8); }
      if (kb.benda) bendaDi(ctx, kb.benda, 780, 1700, 0.85, env, kb.opsi);
      ctx.restore();
      // garis pemisah zigzag
      ctx.beginPath(); ctx.moveTo(-260, 960); for (let x = -260; x <= 1340; x += 60) ctx.lineTo(x, 960 + ((x / 60) % 2 ? 22 : -22)); ctx.lineWidth = 16; ctx.strokeStyle = '#fff'; ctx.stroke();
      // label
      T.pil(ctx, (ka.judul || 'HARAPAN').toUpperCase(), 540, 330, { ukuran: 58, latar: '#fff', jenis: 'tebal', pad: 40 });
      if (ka.teks) { const fit = T.pas(ctx, ka.teks, 460, 260, 52, 30, 'tebal'); ctx.save(); ctx.font = T.font(fit.u, 'tebal'); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 10; ctx.strokeStyle = '#141414'; ctx.lineJoin = 'round'; fit.baris.forEach((b, i) => { ctx.strokeText(b, 780, 520 + i * fit.u * 1.1); ctx.fillText(b, 780, 520 + i * fit.u * 1.1); }); ctx.restore(); }
      if (pB > 0) {
        ctx.save(); ctx.globalAlpha = pB;
        T.pil(ctx, (kb.judul || 'KENYATAAN').toUpperCase(), 540, 1060, { ukuran: 58, latar: C.kuning, jenis: 'tebal', pad: 40 });
        if (kb.teks) { const fit = T.pas(ctx, kb.teks, 460, 240, 52, 30, 'tebal'); ctx.font = T.font(fit.u, 'tebal'); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 10; ctx.strokeStyle = '#141414'; ctx.lineJoin = 'round'; fit.baris.forEach((b, i) => { ctx.strokeText(b, 780, 1180 + i * fit.u * 1.1); ctx.fillText(b, 780, 1180 + i * fit.u * 1.1); }); }
        ctx.restore();
      }
    },
    fokus() { return { x: 540, y: 960, s: 1 }; }
  };

  // 10) KERUMUNAN: banyak warga, papan tulisan
  A.kerumunan = {
    gambar(ctx, d, env) {
      latar(ctx, d, env, 'jalan_kota'); M.lapisWaktu(ctx, d.waktu, env.t);
      const kost = d.kostumKerumunan || ['warga', 'emak', 'ojol', 'mahasiswa', 'netizen', 'pedagang', 'karyawan', 'warga', 'emak'];
      const papan = d.teksPapan || [];
      const baris = [{ y: 1420, s: 0.55, n: 6 }, { y: 1520, s: 0.68, n: 5 }];
      let id = 0;
      for (const b of baris) {
        for (let i = 0; i < b.n; i++) {
          const x = -40 + (i + 0.5) * (1160 / b.n) + (b.n === 5 ? 40 : 0);
          const spec = { kostum: kost[(id) % kost.length], benih: 10 + id };
          const tk = ambilTokoh(spec, id);
          const r = M.acak(id + 77);
          const lompat = Math.abs(Math.sin(env.t * (5 + r() * 3) + id)) * 16 * (d.heboh === false ? 0.2 : 1);
          const pose = papan.length && id % 3 === 1 ? 'sorak' : ['bicara', 'angkat_bahu', 'tunjuk_atas', 'pinggang', 'pegang_hp'][id % 5];
          ctx.save(); ctx.translate(x, b.y - lompat); ctx.scale(b.s * (i % 2 ? -1 : 1), b.s);
          M.gambarTokoh(ctx, tk, { t: env.t + id, pose, ekspresi: d.ekspresiKerumunan || ['kaget', 'bingung', 'marah', 'sedih', 'panik'][id % 5], mulut: 0.4 + 0.4 * Math.sin(env.t * 9 + id) });
          ctx.restore();
          if (papan.length && id % 3 === 1) { const ps = papan[Math.floor(id / 3) % papan.length]; bendaDi(ctx, 'papan_tanda', x, b.y - lompat - b.s * 700, b.s * 1.2, env, { teks: ps, rot: Math.sin(env.t * 3 + id) * 0.06 }); }
          id++;
        }
      }
      // tokoh utama di depan
      if (d.tokoh && d.tokoh[0]) gambarTokohDi(ctx, d, env, 0, 540, 1760, 0.95);
      // gelembung ?! melayang
      const r = M.acak(8);
      for (let i = 0; i < 6; i++) { const x = 80 + r() * 920, tt = (env.lt * 0.8 + r()) % 1.6; ctx.save(); ctx.globalAlpha = 1 - tt / 1.6; T.tulis(ctx, ['?!', '!!', '??', 'HAH'][i % 4], x, 760 - tt * 200, { ukuran: 70, warna: '#fff', tepi: '#141414', tepiLebar: 10 }); ctx.restore(); }
    },
    fokus(env) { return { x: 540, y: 1000, s: 1.0 }; }
  };

  // 11) DAFTAR: kartu ceklis
  A.daftar = {
    gambar(ctx, d, env) {
      const lt = env.lt;
      M.LATAR.polos(ctx, { warna: d.warnaLatar || '#1F7A6B' }, env);
      ctx.save(); ctx.globalAlpha = 0.08; for (let y = -200; y < 2100; y += 80) G.garis(ctx, [-260, y, 1340, y], 4, '#fff'); ctx.restore();
      const item = (d.daftar || [{ teks: 'Janji', status: 'gagal' }]).slice(0, 5);
      const hKartu = 260 + item.length * 170;
      const y0 = 960 - hKartu / 2;
      ctx.save(); ctx.translate(540, 960); ctx.rotate(-0.02); ctx.translate(-540, -960);
      G.isiRR(ctx, 110 + 14, y0 + 20, 860, hKartu, 34, 'rgba(0,0,0,.3)');
      G.isiRR(ctx, 110, y0, 860, hKartu, 34, '#FFFDF6');
      G.isiRR(ctx, 110, y0, 860, 170, 34, C.kuning); ctx.fillStyle = C.kuning; ctx.fillRect(110, y0 + 120, 860, 50);
      const fitJ = T.pas(ctx, (d.judul || 'DAFTAR').toUpperCase(), 780, 120, 70, 36, 'tebal');
      ctx.font = T.font(fitJ.u, 'tebal'); ctx.fillStyle = C.hitam; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; fitJ.baris.forEach((b, i) => ctx.fillText(b, 540, y0 + 88 + (i - (fitJ.baris.length - 1) / 2) * fitJ.u));
      const jeda = Math.max(0.4, (env.dur - 0.5) / Math.max(1, item.length));
      item.forEach((it, i) => {
        const tm = 0.2 + i * jeda; const p = clamp((lt - tm) / 0.25, 0, 1); if (p <= 0) return;
        const y = y0 + 230 + i * 170;
        ctx.save(); ctx.globalAlpha = p; ctx.translate((1 - E.outC(p)) * -80, 0);
        G.isiRR(ctx, 160, y, 96, 96, 20, '#fff'); ctx.lineWidth = 8; ctx.strokeStyle = '#141414'; G.rr(ctx, 160, y, 96, 96, 20); ctx.stroke();
        const pc = E.outBack(clamp((lt - tm - 0.2) / 0.25, 0, 1));
        if (pc > 0) {
          ctx.save(); ctx.translate(208, y + 48); ctx.scale(pc, pc);
          if (it.status === 'beres' || it.status === 'ya') G.garis(ctx, [-30, 0, -8, 24, 34, -30], 16, C.hijau);
          else if (it.status === 'gagal' || it.status === 'tidak') { G.garis(ctx, [-28, -28, 28, 28], 16, C.merah); G.garis(ctx, [28, -28, -28, 28], 16, C.merah); }
          else T.tulis(ctx, '?', 0, 4, { ukuran: 70, warna: C.oranye });
          ctx.restore();
        }
        const fit = T.pas(ctx, it.teks || '', 640, 120, 54, 30, 'isi');
        ctx.font = T.font(fit.u, 'isi'); ctx.fillStyle = C.hitam; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        fit.baris.forEach((b, j) => ctx.fillText(b, 290, y + 48 + (j - (fit.baris.length - 1) / 2) * fit.u * 1.1));
        if (pc > 0 && (it.status === 'gagal' || it.status === 'tidak')) { ctx.save(); ctx.globalAlpha = 0.75; G.garis(ctx, [284, y + 50, 284 + Math.min(620, ctx.measureText(fit.baris[0] || '').width + 10) * pc, y + 50], 8, C.merah); ctx.restore(); }
        ctx.restore();
      });
      ctx.restore();
    },
    fokus() { return { x: 540, y: 960, s: 1 }; }
  };

  // 12) LOKASI: tokoh masuk ke lokasi, berganti pose per kalimat (templat umum)
  A.lokasi = {
    gambar(ctx, d, env) {
      latar(ctx, d, env, 'jalan_kota'); M.lapisWaktu(ctx, d.waktu, env.t);
      const n = Math.min(3, (d.tokoh || []).length || 1);
      if (!d.tokoh || !d.tokoh.length) d = Object.assign({}, d, { tokoh: [{ kostum: 'warga' }] });
      const posX = n === 1 ? [540] : n === 2 ? [330, 760] : [230, 540, 850];
      const kepala = [];
      const masuk = d.masuk !== false;
      const benda = d.benda || [];
      // benda di belakang
      const satB = M.satir && M.satir(env); // Satir: benda setinggi dada supaya terlihat jelas, bukan di dekat kaki
      benda.slice(0, 2).forEach((b, i) => bendaMelayang(ctx, b, n === 1 ? (i ? 200 : 880) : 540, n === 1 ? (satB ? 1240 : 1500) : 1250 - i * 300, n === 1 ? 0.8 : 0.6, env, (satB ? 0.1 : 0.25) + i * 0.15, d.opsiBenda));
      for (let i = 0; i < n; i++) {
        let x = posX[i]; let jalan = false;
        if (masuk && i === 0) { const p = clamp(env.lt / 0.6, 0, 1); x = lerp(n === 1 ? -200 : -260, posX[i], E.outC(p)); jalan = p < 1; }
        const s = n === 1 ? 1.12 : 0.96;
        gambarTokohDi(ctx, d, env, i, x, LANTAI + (n === 1 ? 120 : 60), s, { hadap: n === 1 ? 0.15 : (i === 0 ? 0.45 : -0.45), jalan, faseJalan: env.lt * 15 });
        kepala[i] = { x: x + (i === 0 ? 50 : -50), y: LANTAI + (n === 1 ? 120 : 60) - s * 790 };
      }
      balonAktif(ctx, d, env, kepala);
      const { k } = ketukanAktif(d, env.lt);
      const teks = k.teksLayar || d.teksLayar;
      const sat = M.satir && M.satir(env), adaBalon = sat && ketukanAktif(d, env.lt).k.balon; // Satir: stiker naik bila ada balon percakapan
      if (teks) stikerTeks(ctx, teks, 540, adaBalon ? 455 : sat ? 520 : 560, env.lt - (k.teksLayar ? k.t : sat ? 0.1 : 0.3), { ukuran: adaBalon ? 100 : 120, maxH: adaBalon ? 200 : 260 });
    }
  };

  // 13) KUTIPAN: kartu kutipan besar
  A.kutipan = {
    gambar(ctx, d, env) {
      const lt = env.lt;
      M.LATAR.polos(ctx, { warna: d.warnaLatar || '#2B2D42' }, env);
      T.tulis(ctx, '“', 230, 700, { font: '400 520px "Anton"', warna: W.alfa(C.kuning, 0.28) });
      const teks = d.kutipan || 'Semua terkendali.';
      const p = clamp(lt / Math.max(0.6, env.dur * 0.6), 0, 1);
      const kata = teks.split(/\s+/); const nTampil = Math.ceil(kata.length * p);
      const fit = T.pas(ctx, teks, 860, 560, 80, 40, 'tebal', 1.15);
      ctx.font = T.font(fit.u, 'tebal'); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      let hitung = 0; const y0 = 860 - (fit.baris.length * fit.u * 1.15) / 2;
      fit.baris.forEach((b, i) => { let x = 110; for (const w of b.split(' ')) { hitung++; ctx.fillStyle = hitung <= nTampil ? '#fff' : 'rgba(255,255,255,.18)'; ctx.fillText(w, x, y0 + i * fit.u * 1.15); x += ctx.measureText(w + ' ').width; } });
      const pa = clamp((lt - 0.4) / 0.3, 0, 1);
      if (pa > 0) {
        ctx.save(); ctx.globalAlpha = pa; const yA = Math.min(1120, y0 + fit.baris.length * fit.u * 1.15 + 30);
        G.lingkaran(ctx, 170, yA + 30, 60, C.kuning);
        ctx.save(); ctx.beginPath(); ctx.arc(170, yA + 30, 56, 0, 7); ctx.clip(); const spec = (d.tokoh && d.tokoh[0]) || { kostum: 'pejabat' }; ctx.translate(170, yA + 30 + 330); ctx.scale(0.5, 0.5); M.gambarTokoh(ctx, ambilTokoh(spec, 0), { t: env.t, pose: 'diam', ekspresi: 'sombong' }); ctx.restore();
        ctx.font = '700 40px Poppins'; ctx.fillStyle = C.kuning; ctx.fillText('— ' + (d.sumber || 'seorang pejabat (fiktif)'), 250, yA + 30);
        ctx.restore();
      }
    },
    fokus(env) { return { x: 540, y: 960, s: lerp(1.0, 1.05, clamp(env.lt / 4, 0, 1)) }; }
  };

  // 14) TEKS: tipografi kinetik
  A.teks = {
    gambar(ctx, d, env) {
      const lt = env.lt;
      const palet = [C.merah, C.ungu, C.tosca, C.oranye, C.biru];
      const w = d.warnaLatar || palet[(env.ad._i || 0) % palet.length];
      M.LATAR.polos(ctx, { warna: w }, env);
      const isi = (d.teksLayar || 'TUNGGU DULU').toUpperCase().split(/\s+/).slice(0, 7);
      const jeda = Math.min(0.32, (env.dur * 0.6) / isi.length);
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const ukuran = isi.length <= 2 ? 190 : isi.length <= 4 ? 150 : 118;
      const total = isi.length * ukuran * 1.0;
      isi.forEach((kata, i) => {
        const p = clamp((lt - i * jeda) / 0.22, 0, 1); if (p <= 0) return;
        const y = 920 - total / 2 + (i + 0.5) * ukuran * 1.0;
        ctx.save(); ctx.translate(540, y); ctx.rotate((i % 2 ? 1 : -1) * 0.03); const s = lerp(2.2, 1, E.outBack(p)); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, p * 2);
        const fit = T.pas(ctx, kata, 940, ukuran * 1.2, ukuran, 60, 'tebal');
        ctx.font = T.font(fit.u, 'tebal'); ctx.lineWidth = fit.u * 0.16; ctx.lineJoin = 'round'; ctx.strokeStyle = '#141414'; ctx.strokeText(kata, 0, 0);
        ctx.fillStyle = i === isi.length - 1 ? C.kuning : '#fff'; ctx.fillText(kata, 0, 0); ctx.restore();
      });
      ctx.restore();
    },
    fokus() { return { x: 540, y: 960, s: 1 }; }
  };

  M.DAFTAR_ADEGAN = Object.keys(A);
  M._bantuAdegan = { gambarTokohDi, bendaDi, stTokoh, balon, balonAktif, stikerTeks, ketukanAktif, ambilTokoh, latar, bendaMelayang, garisAksi, LANTAI };
  if (typeof module === 'object' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
