/**
 * Studio v8 — mesin/inti.js
 * Inti mesin gambar: alat bantu, kamera, transisi, teks, takarir, dan render per frame.
 * Satu kode untuk dua tempat: Node (@napi-rs/canvas, render server) dan browser (pratinjau).
 * Semua gambar deterministik: frame yang sama selalu menghasilkan gambar yang sama.
 */
(function (root) {
  'use strict';
  const M = root.MESIN = root.MESIN || {};
  M.VERSI = '8.0.0';
  M.W = 1080; M.H = 1920; M.FPS = 30;

  // ---------------------------------------------------------------- tema
  M.TEMA = {
    font: { tebal: 'Archivo Black', judul: 'Anton', isi: 'Poppins', mesin: 'Special Elite' },
    warna: {
      malam: '#111A2E', navy: '#1B2A4A', biru: '#2F6FED', biruMuda: '#7FB8FF',
      kuning: '#FFC93C', oranye: '#FF8A3D', merah: '#FF4D4D', merahTua: '#C62E3A',
      hijau: '#2BC48A', tosca: '#21B8C4', ungu: '#7B5CFF', pink: '#FF7AB6',
      krem: '#FFF4E0', putih: '#FFFFFF', hitam: '#141414', abu: '#8A94A6', abuMuda: '#D9DEE8',
      kayu: '#A0673F', kayuTua: '#6E4428', garis: '#1D1A2B'
    },
    kulit: ['#E0A66E', '#C98A55', '#F0C08E', '#A86B3C', '#D69A63'],
    rambut: ['#1F1A1A', '#2E2321', '#3B2A22', '#151313']
  };

  // ---------------------------------------------------------------- matematika & acak
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const inv = (a, b, v) => (b === a ? 0 : clamp((v - a) / (b - a), 0, 1));
  M.clamp = clamp; M.lerp = lerp; M.inv = inv;

  const E = M.ease = {
    lin: (t) => t,
    inQ: (t) => t * t,
    outQ: (t) => 1 - (1 - t) * (1 - t),
    outC: (t) => 1 - Math.pow(1 - t, 3),
    inOutS: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
    inOutC: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    outBackBig: (t) => { const c1 = 2.6, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    outElastic: (t) => { if (t <= 0) return 0; if (t >= 1) return 1; return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1; }
  };
  // pegas teredam: 0 -> 1 dengan sedikit lewat
  M.pegas = (t, frek = 4.5, redam = 5) => (t <= 0 ? 0 : 1 - Math.exp(-redam * t) * Math.cos(frek * 2 * Math.PI * t));
  // denyut sekali: 0 -> 1 -> 0
  M.denyut = (t, lama) => { if (t < 0 || t > lama) return 0; const x = t / lama; return Math.sin(Math.PI * Math.pow(x, 0.6)); };
  // masuk animasi pada lt mulai a selama lama
  M.masuk = (lt, a, lama, fn = E.outBack) => fn(inv(a, a + lama, lt));

  M.hashStr = (s) => { let h = 2166136261 >>> 0; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  M.acak = (seed) => { let a = (typeof seed === 'number' ? seed : M.hashStr(seed)) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  // derau halus 1D (untuk goyang alami)
  M.derau = (x, seed = 0) => {
    const f = Math.floor(x), r = x - f;
    const h = (n) => { const v = Math.sin((n + seed * 57.13) * 127.1) * 43758.5453; return v - Math.floor(v); };
    const s = r * r * (3 - 2 * r);
    return lerp(h(f), h(f + 1), s) * 2 - 1;
  };

  // ---------------------------------------------------------------- warna
  M.warna = {
    hex2rgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map((c) => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; },
    rgb2hex(r, g, b) { return '#' + [r, g, b].map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); },
    campur(a, b, t) { const x = this.hex2rgb(a), y = this.hex2rgb(b); return this.rgb2hex(lerp(x[0], y[0], t), lerp(x[1], y[1], t), lerp(x[2], y[2], t)); },
    gelap(h, t = 0.2) { return this.campur(h, '#000000', t); },
    terang(h, t = 0.2) { return this.campur(h, '#ffffff', t); },
    alfa(h, a) { const x = this.hex2rgb(h); return `rgba(${x[0]},${x[1]},${x[2]},${a})`; }
  };

  // ---------------------------------------------------------------- bentuk dasar
  const G = M.g = {
    rr(ctx, x, y, w, h, r) {
      r = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
    },
    isiRR(ctx, x, y, w, h, r, warna) { G.rr(ctx, x, y, w, h, r); ctx.fillStyle = warna; ctx.fill(); },
    elips(ctx, x, y, rx, ry, warna) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, Math.PI * 2); if (warna) { ctx.fillStyle = warna; ctx.fill(); } },
    lingkaran(ctx, x, y, r, warna) { G.elips(ctx, x, y, r, r, warna); },
    bayangan(ctx, x, y, rx, a = 0.18) { ctx.save(); ctx.globalAlpha *= a; G.elips(ctx, x, y, rx, rx * 0.16, '#000'); ctx.restore(); },
    garis(ctx, pts, lebar, warna, cap = 'round') { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.lineWidth = lebar; ctx.strokeStyle = warna; ctx.lineCap = cap; ctx.lineJoin = 'round'; ctx.stroke(); },
    gradLinear(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; },
    gradRadial(ctx, x, y, r0, r1, stops) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; },
    bintang(ctx, x, y, r1, r2, n, rot = 0) {
      ctx.beginPath();
      for (let i = 0; i < n * 2; i++) { const r = i % 2 ? r2 : r1; const a = rot + (i * Math.PI) / n - Math.PI / 2; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); }
      ctx.closePath();
    },
    // sinar memancar (latar komik)
    sinar(ctx, x, y, r, n, rot, w1, w2) {
      for (let i = 0; i < n; i++) {
        const a0 = rot + (i / n) * Math.PI * 2, a1 = a0 + Math.PI / n;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a0) * r, y + Math.sin(a0) * r); ctx.lineTo(x + Math.cos(a1) * r, y + Math.sin(a1) * r); ctx.closePath();
        ctx.fillStyle = i % 2 ? w1 : w2; ctx.fill();
      }
    },
    hati(ctx, x, y, r, warna) {
      ctx.beginPath(); ctx.moveTo(x, y + r * 0.9);
      ctx.bezierCurveTo(x - r * 1.6, y - r * 0.2, x - r * 0.9, y - r * 1.4, x, y - r * 0.55);
      ctx.bezierCurveTo(x + r * 0.9, y - r * 1.4, x + r * 1.6, y - r * 0.2, x, y + r * 0.9);
      ctx.closePath(); ctx.fillStyle = warna; ctx.fill();
    },
    panah(ctx, x0, y0, x1, y1, tebal, warna) {
      const a = Math.atan2(y1 - y0, x1 - x0), kep = tebal * 2.4;
      const bx = x1 - Math.cos(a) * kep, by = y1 - Math.sin(a) * kep;
      G.garis(ctx, [x0, y0, bx, by], tebal, warna, 'round');
      ctx.beginPath(); ctx.moveTo(x1, y1);
      ctx.lineTo(bx + Math.cos(a + Math.PI / 2) * kep * 0.75, by + Math.sin(a + Math.PI / 2) * kep * 0.75);
      ctx.lineTo(bx + Math.cos(a - Math.PI / 2) * kep * 0.75, by + Math.sin(a - Math.PI / 2) * kep * 0.75);
      ctx.closePath(); ctx.fillStyle = warna; ctx.fill();
    }
  };

  // ---------------------------------------------------------------- teks
  const T = M.teks = {
    font(ukuran, jenis = 'tebal') { const f = M.TEMA.font[jenis] || jenis; return `${jenis === 'isi' ? '700 ' : ''}${Math.round(ukuran)}px "${f}"`; },
    bungkus(ctx, teks, maxW) {
      const kata = String(teks || '').split(/\s+/).filter(Boolean); const baris = []; let b = '';
      for (const k of kata) { const coba = b ? b + ' ' + k : k; if (ctx.measureText(coba).width > maxW && b) { baris.push(b); b = k; } else b = coba; }
      if (b) baris.push(b); return baris;
    },
    // cari ukuran font terbesar yang muat di kotak
    pas(ctx, teks, maxW, maxH, ukMax, ukMin, jenis = 'tebal', jarak = 1.08) {
      for (let u = ukMax; u >= ukMin; u -= 4) {
        ctx.font = T.font(u, jenis); const b = T.bungkus(ctx, teks, maxW);
        if (b.length * u * jarak <= maxH && b.every((x) => ctx.measureText(x).width <= maxW)) return { u, baris: b };
      }
      ctx.font = T.font(ukMin, jenis); return { u: ukMin, baris: T.bungkus(ctx, teks, maxW) };
    },
    // tulis teks dengan garis tepi tebal dan bayangan keras
    tulis(ctx, s, x, y, o = {}) {
      ctx.save();
      ctx.font = o.font || T.font(o.ukuran || 60, o.jenis || 'tebal');
      ctx.textAlign = o.rata || 'center'; ctx.textBaseline = o.dasar || 'middle';
      if (o.spasi) try { ctx.letterSpacing = o.spasi + 'px'; } catch (e) { /* abaikan */ }
      if (o.bayang) { ctx.fillStyle = o.bayang; ctx.fillText(s, x + (o.bx ?? 0), y + (o.by ?? 8)); }
      if (o.tepi) { ctx.lineWidth = o.tepiLebar || 10; ctx.strokeStyle = o.tepi; ctx.lineJoin = 'round'; ctx.miterLimit = 2; ctx.strokeText(s, x, y); }
      ctx.fillStyle = o.warna || '#fff'; ctx.fillText(s, x, y);
      ctx.restore();
    },
    // label pil (kotak membulat berisi teks)
    pil(ctx, s, x, y, o = {}) {
      ctx.save();
      ctx.font = o.font || T.font(o.ukuran || 34, o.jenis || 'isi');
      const w = ctx.measureText(s).width + (o.pad || 28) * 2, h = (o.ukuran || 34) * 1.55;
      const x0 = o.rata === 'left' ? x : o.rata === 'right' ? x - w : x - w / 2;
      if (o.bayang !== false) G.isiRR(ctx, x0 + 4, y - h / 2 + 6, w, h, o.r ?? h / 2, 'rgba(0,0,0,.25)');
      G.isiRR(ctx, x0, y - h / 2, w, h, o.r ?? h / 2, o.latar || M.TEMA.warna.kuning);
      ctx.fillStyle = o.warna || M.TEMA.warna.hitam; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(s, x0 + w / 2, y + 2);
      ctx.restore();
      return w;
    }
  };

  // ---------------------------------------------------------------- daftar pendaftaran
  M.ADEGAN = M.ADEGAN || {};   // templat adegan (diisi adegan.js)
  M.LATAR = M.LATAR || {};     // latar (diisi latar.js)
  M.BENDA = M.BENDA || {};     // benda (diisi benda.js)

  // ---------------------------------------------------------------- kamera
  /**
   * Kamera per adegan. Mode: dorong, tarik_dekat, geser_kiri, geser_kanan, statis, goyang.
   * Zoom tidak pernah di bawah 1,0 (kesepakatan). Punch-in pada waktu tekanan (punchline).
   */
  M.kamera = function (ad, lt, env) {
    const dur = Math.max(0.1, ad.selesai - ad.mulai), p = clamp(lt / dur, 0, 1);
    const mode = ad.kamera || 'dorong';
    let s = 1, x = 0, y = 0, r = 0;
    const halus = E.inOutS(p);
    if (mode === 'dorong') { s = lerp(1.0, 1.09, halus); }
    else if (mode === 'tarik_dekat') { s = lerp(1.04, 1.22, E.inOutC(p)); y = lerp(0, -40, halus); }
    else if (mode === 'geser_kiri') { s = 1.08; x = lerp(36, -36, halus); }
    else if (mode === 'geser_kanan') { s = 1.08; x = lerp(-36, 36, halus); }
    else if (mode === 'goyang') { s = 1.06; }
    else if (mode === 'statis') { s = 1.02; }
    // goyang genggam halus (kamera hidup)
    const tg = ad.data && ad.data.ulang ? env.t - ad.data.ulang : env.t;
    x += M.derau(tg * 0.6, 3) * 5; y += M.derau(tg * 0.5, 7) * 5; r += M.derau(tg * 0.35, 11) * 0.003;
    // punch-in di kata tekanan
    for (const tk of env.tekananGlobal) {
      const d = env.t - tk;
      if (d >= -0.02 && d < 0.9) { const k = Math.exp(-5 * d) * (d < 0.06 ? d / 0.06 : 1); s += 0.11 * k; r += 0.012 * k * (M.hashStr(tk) % 2 ? 1 : -1); }
    }
    // guncangan (adegan goyang atau kejutan)
    if (mode === 'goyang' || (ad.guncang && ad.guncang.length)) {
      const daftar = mode === 'goyang' ? [ad.mulai + 0.05] : ad.guncang;
      for (const g0 of daftar) { const d = env.t - g0; if (d >= 0 && d < 0.5) { const k = Math.exp(-7 * d); x += Math.sin(d * 70) * 22 * k; y += Math.cos(d * 63) * 16 * k; } }
    }
    // fokus dari templat (mis. dialog berpindah tokoh)
    const f = env.fokus || { x: M.W / 2, y: M.H / 2, s: 1 };
    return { s: Math.max(1, s * (f.s || 1)), x: x, y: y, r: r, fx: f.x, fy: f.y };
  };
  M.pasangKamera = function (ctx, k) {
    ctx.translate(M.W / 2 + k.x, M.H / 2 + k.y);
    ctx.rotate(k.r); ctx.scale(k.s, k.s);
    ctx.translate(-k.fx, -k.fy);
  };

  // ---------------------------------------------------------------- takarir (caption)
  /**
   * Kata dipecah menjadi potongan 1-3 kata. Satu potongan tampil penuh, kata aktif disorot kuning
   * dan membesar. Kata tekanan berwarna merah-oranye. Huruf kapital, garis tepi tebal.
   */
  M.potongTakarir = function (kata) {
    const out = []; let cur = [];
    const tutup = () => { if (cur.length) { out.push({ kata: cur, mulai: cur[0].mulai, selesai: cur[cur.length - 1].selesai, kalimat: cur[0].kalimat }); cur = []; } };
    for (let i = 0; i < kata.length; i++) {
      const k = kata[i];
      if (cur.length && cur[0].kalimat !== k.kalimat) tutup();
      cur.push(k);
      const panjang = cur.map((x) => x.w).join(' ').length;
      if (cur.length >= 3 || panjang >= 16 || /[,.!?;:]$/.test(k.w)) tutup();
    }
    tutup();
    for (let i = 0; i < out.length; i++) { const nx = out[i + 1]; out[i].tampilSampai = nx ? Math.min(nx.mulai, out[i].selesai + 0.35) : out[i].selesai + 0.6; }
    return out;
  };

  M.gambarTakarir = function (ctx, env) {
    const pot = env.potongan; if (!pot) return;
    const t = env.t;
    let aktif = null;
    for (const p of pot) if (t >= p.mulai - 0.04 && t < p.tampilSampai) { aktif = p; break; }
    if (!aktif) return;
    if (env.sembunyiTakarir && env.sembunyiTakarir(aktif)) return;
    const lt = t - aktif.mulai;
    const tenang = env.story.gayaTakarir === 'tenang';
    const sc = tenang ? lerp(0.96, 1, E.outC(clamp(lt / 0.3, 0, 1))) : lerp(0.82, 1, E.outBack(clamp(lt / 0.16, 0, 1)));
    const y = env.takarirY || 1330;
    ctx.save();
    const sn = env.story.profil === 'senter'; // Senter: huruf mesin tik di atas gelap
    const JN = sn ? 'mesin' : 'tebal';
    const UK = sn ? 54 : tenang ? 64 : 86;
    ctx.font = T.font(UK, JN);
    const kataT = aktif.kata.map((k) => k.w.toUpperCase().replace(/[“”"()]/g, '').replace(/[.,;:]+$/, ''));
    const lebarSpasi = tenang ? 22 : 30;
    const lebar = kataT.map((w) => ctx.measureText(w).width * (sn ? 1.04 : 1.1));
    let total = lebar.reduce((a, b) => a + b, 0) + lebarSpasi * (kataT.length - 1);
    let skalaMuat = total > 940 ? 940 / total : 1;
    const np = env.story.namaPenutur; const pen = aktif.kata[0] && aktif.kata[0].penutur;
    if (np && pen) { const manusia = pen === 'manusia'; T.pil(ctx, manusia ? np.manusia : np.benda, M.W / 2, y - 92, { ukuran: 32, latar: manusia ? '#1C7ED6' : (env.story.warnaLabel || '#0CA678'), warna: '#fff', jenis: 'tebal', pad: 22 }); }
    ctx.translate(M.W / 2, y); ctx.scale(sc * skalaMuat, sc * skalaMuat);
    let x = -total / 2;
    for (let i = 0; i < kataT.length; i++) {
      const k = aktif.kata[i]; const w = lebar[i];
      const on = t >= k.mulai - 0.03 && t < k.selesai + 0.05;
      const sudah = t >= k.selesai;
      const pk = clamp((t - k.mulai) / 0.12, 0, 1);
      const angkat = on ? E.outBack(pk) : 0;
      const warna = sn ? (k.tokoh ? (on ? '#FFB38A' : '#D98F6C') : on ? '#F3D9A4' : '#D9CDB4') : tenang ? (on ? '#FFE0AE' : '#F1EAE0') : k.tekan ? M.TEMA.warna.oranye : on ? (k.penutur === 'manusia' ? '#74C0FC' : M.TEMA.warna.kuning) : '#FFFFFF';
      ctx.save();
      ctx.translate(x + w / 2, 0);
      const s2 = tenang ? 1 : 1 + 0.12 * angkat * (on ? 1 : 0);
      ctx.scale(s2, s2); ctx.rotate(tenang ? 0 : on ? -0.02 * angkat : 0);
      ctx.globalAlpha = sudah || on ? 1 : 0.92;
      T.tulis(ctx, kataT[i], 0, 0, { ukuran: UK, jenis: JN, warna, tepi: '#0a0808', tepiLebar: sn ? 9 : tenang ? 12 : 16, bayang: 'rgba(0,0,0,.65)', by: tenang ? 5 : 9 });
      ctx.restore();
      x += w + lebarSpasi;
    }
    ctx.restore();
  };

  // ---------------------------------------------------------------- hook gaya POV: pita gelap + teks diketik
  function hookPov(ctx, h, t, akhir, story) {
    const pIn = clamp(t / 0.3, 0, 1), pOut = clamp((t - akhir) / 0.25, 0, 1);
    const isi = h.teks.replace(/^(pov|cctv|rekaman cctv)\s*:?\s*/i, '');
    const n = Math.floor(clamp((t - 0.15) / 0.9, 0, 1) * isi.length);
    ctx.save(); ctx.globalAlpha = 1 - pOut; ctx.translate(0, lerp(-80, 0, E.outC(pIn)));
    ctx.font = T.font(64, 'tebal');
    const baris = T.bungkus(ctx, isi, 800); const lh = 76;
    const tinggi = baris.length * lh + 120, y0 = 330;
    G.isiRR(ctx, 50, y0, 980, tinggi, 30, 'rgba(12,14,22,.86)');
    T.pil(ctx, h.chip || 'POV', 100, y0 + 52, { ukuran: 38, latar: story.warnaLabel || '#0CA678', warna: '#fff', rata: 'left', jenis: 'tebal', pad: 24 });
    let sisa = n; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = T.font(64, 'tebal');
    baris.forEach((b, i) => { const tampil = b.slice(0, Math.max(0, sisa)); sisa -= b.length + 1; ctx.fillText(tampil, 100, y0 + 120 + lh * i); if (i === baris.length - 1 && n < isi.length && Math.floor(t * 4) % 2 === 0) { const w = ctx.measureText(tampil).width; ctx.fillRect(108 + w, y0 + 92 + lh * i, 6, 56); } });
    ctx.restore();
  }

  // ---------------------------------------------------------------- hook (3 detik pertama)
  // ---------------------------------------------------------------- hook gaya judul (pendongeng): teks tenang memudar masuk
  function hookJudul(ctx, h, t, akhir) {
    const a = E.inOutS(clamp(t / 1.2, 0, 1)) * (1 - E.inOutS(clamp((t - akhir + 0.9) / 0.9, 0, 1)));
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = T.font(34, 'tebal'); ctx.fillStyle = 'rgba(255,214,160,.85)';
    const label = String(h.label || '').toUpperCase().split('').join(' ');
    ctx.fillText(label, M.W / 2, 700);
    G.garis(ctx, [M.W / 2 - 60, 742, M.W / 2 + 60, 742], 3, 'rgba(255,214,160,.6)');
    const isi = String(h.teks || '').toUpperCase(); const fit = T.pas(ctx, isi, 860, 420, 120, 60, 'judul', 1.1);
    ctx.font = T.font(fit.u, 'judul'); ctx.fillStyle = '#F4EBDD'; ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 24;
    fit.baris.forEach((b, i) => ctx.fillText(b, M.W / 2, 880 + (i - (fit.baris.length - 1) / 2) * fit.u * 1.1));
    ctx.restore();
  }

  M.gambarHook = function (ctx, env) {
    const h = env.story.hook; if (!h || !h.teks || h.tampil === false) return;
    let t = env.t, turun = 0; const akhir = h.selesai || 2.8;
    if (env.story.loop && t > env.story.durasi - 0.4) { t -= env.story.durasi; turun = -900 * (1 - E.outC(clamp((t + 0.4) / 0.36, 0, 1))); } // video berulang: kartu judul sudah turun lagi sebelum bingkai terakhir
    if (t > akhir + 0.25) return;
    if (h.gaya === 'pov' || h.gaya === 'cctv') { hookPov(ctx, h, t, akhir, env.story); return; }
    if (h.gaya === 'judul') { (env.story.profil === 'senter' ? hookJudulSenter : hookJudul)(ctx, h, t, akhir, env.story); return; }
    const sat = ['satir', 'satir_cerita'].includes(env.story.profil || 'satir'); const pIn = clamp(t / 0.35, 0, 1), pOut = clamp((t - akhir) / 0.25, 0, 1);
    const sc = (sat ? 1 + 0.035 * Math.sin(Math.PI * clamp(t / 0.45, 0, 1)) : lerp(1.6, 1, E.outBack(pIn))) * lerp(1, 0.6, E.inQ(pOut));
    ctx.save();
    ctx.globalAlpha = (1 - pOut);
    ctx.translate(M.W / 2, 520 + turun);
    ctx.rotate(-0.035 + M.derau(t * 2, 5) * 0.006);
    ctx.scale(sc, sc);
    // kotak stiker putih
    const isi = h.teks.toUpperCase();
    const fit = T.pas(ctx, isi, 820, 380, 96, 56, 'tebal', 1.12);
    const tinggi = fit.baris.length * fit.u * 1.12 + 70;
    G.isiRR(ctx, -470 + 14, -tinggi / 2 + 18, 940, tinggi, 34, 'rgba(0,0,0,.35)');
    G.isiRR(ctx, -470, -tinggi / 2, 940, tinggi, 34, '#FFFFFF');
    // label kecil
    T.pil(ctx, h.label || 'SATIR', -470 + 40, -tinggi / 2, { ukuran: 30, latar: M.TEMA.warna.merah, warna: '#fff', rata: 'left', jenis: 'tebal', pad: 22 });
    const sorot = (h.sorot || '').toUpperCase();
    ctx.font = T.font(fit.u, 'tebal'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    fit.baris.forEach((b, i) => {
      const yy = -tinggi / 2 + 35 + fit.u * 1.12 * (i + 0.5) + 4;
      // sorot kata kunci dengan blok kuning
      if (sorot) {
        const idx = b.indexOf(sorot);
        if (idx >= 0) {
          const kiri = ctx.measureText(b).width / 2;
          const x0 = -kiri + ctx.measureText(b.slice(0, idx)).width;
          const lw = ctx.measureText(sorot).width;
          const pk = sat ? 1 : E.outC(clamp((t - 0.35) / 0.3, 0, 1));
          G.isiRR(ctx, x0 - 10, yy - fit.u * 0.55, (lw + 20) * pk, fit.u * 1.05, 10, M.TEMA.warna.kuning);
        }
      }
      ctx.fillStyle = M.TEMA.warna.hitam; ctx.fillText(b, 0, yy);
    });
    ctx.restore();
  };

  // ---------------------------------------------------------------- identitas Senter: tinta, kertas, mesin tik
  const KERTAS = '#E6D8BC';
  // coretan tinta bergetar (tetap sama tiap frame): garis dari (x0,y0) ke (x1,y1) dengan sedikit goyang
  function coret(ctx, x0, y0, x1, y1, lebar, warna, benih) {
    const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 38)); ctx.save(); ctx.strokeStyle = warna; ctx.lineWidth = lebar; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i <= n; i++) { const f = i / n; const g = M.derau(benih + i * 1.7, 3) * lebar * 0.55; ctx.lineTo(lerp(x0, x1, f) + g * 0.4, lerp(y0, y1, f) + g); }
    ctx.stroke(); ctx.restore();
  }
  /** Cap stempel Senter: bingkai coretan ganda, label kecil di atas, nama besar di bawah. */
  // cap: nama dua baris di dalam kotak; kata pemanis merah miring memotong sudut kanan bawah (garis kotak terputus di situ)
  M.gambarStempel = function (ctx, nama, pemanis, x, y, o = {}) {
    const k = o.skala || 1; const a = o.alpha == null ? 0.9 : o.alpha; const c = o.warna || KERTAS;
    const jarak = (v) => { try { ctx.letterSpacing = v + 'px'; } catch (e) { /* abaikan */ } };
    const kata = String(nama).trim().split(/\s+/); const tgh = Math.ceil(kata.length / 2); const baris = kata.length > 1 ? [kata.slice(0, tgh).join(' '), kata.slice(tgh).join(' ')] : kata;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(o.rot == null ? -0.035 : o.rot); ctx.scale(k, k);
    jarak(0); ctx.font = T.font(56, 'mesin'); const wn = Math.max(...baris.map((b) => ctx.measureText(b).width + 3 * b.length));
    const w = wn + 26 + (pemanis ? 80 : 26), h = 54 + baris.length * 58, p = pemanis ? 100 : 0; // p = panjang sudut yang dipotong
    if (o.tengah) ctx.translate(-w / 2, 0); // x = titik tengah cap
    coret(ctx, 0, 0, w, 0, 3.5, c, 1); coret(ctx, w, 0, w, h - p, 3.5, c, 5); coret(ctx, w - p, h, 0, h, 3.5, c, 9); coret(ctx, 0, h, 0, 0, 3.5, c, 13);
    coret(ctx, 7, 7, w - 7, 6, 1.6, c, 21); coret(ctx, w - 6, 8, w - 7, h - p - 3, 1.6, c, 25); coret(ctx, w - p - 3, h - 6, 6, h - 7, 1.6, c, 29); coret(ctx, 7, h - 7, 6, 8, 1.6, c, 33);
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillStyle = o.warnaTeks || c; ctx.font = T.font(56, 'mesin'); jarak(3);
    baris.forEach((b, i) => ctx.fillText(b, 26, 46 + i * 58));
    if (pemanis) { ctx.save(); ctx.translate(w - p / 2, h - p / 2); ctx.rotate(-Math.PI / 4); ctx.textAlign = 'center'; ctx.font = T.font(32, 'mesin'); jarak(2); ctx.fillStyle = '#E4483A'; ctx.globalAlpha = Math.min(1, a * 1.1); ctx.fillText(pemanis, 1, 2); ctx.restore(); }
    jarak(0); ctx.restore();
  };
  // pembuka Senter: tulisan mesin tik di atas lingkaran cahaya (gambar tetap terang), terbaca sejak bingkai pertama
  function hookJudulSenter(ctx, h, t, akhir) {
    const a = (1 - E.inOutS(clamp((t - akhir + 0.4) / 0.4, 0, 1)));
    if (a <= 0) return;
    const isi = String(h.teks || '').toUpperCase(); const fit = T.pas(ctx, isi, 930, 300, 88, 50, 'mesin', 1.16); const n = fit.baris.length, lh = fit.u * 1.16; const yt = 560;
    ctx.save(); ctx.globalAlpha = a; const g = ctx.createLinearGradient(0, yt - n * lh / 2 - 110, 0, yt + n * lh / 2 + 110); g.addColorStop(0, 'rgba(4,3,2,0)'); g.addColorStop(0.3, 'rgba(4,3,2,.8)'); g.addColorStop(0.7, 'rgba(4,3,2,.8)'); g.addColorStop(1, 'rgba(4,3,2,0)');
    ctx.fillStyle = g; ctx.fillRect(0, yt - n * lh / 2 - 110, M.W, n * lh + 220);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; try { ctx.letterSpacing = '0px'; } catch (e) { /* abaikan */ }
    ctx.font = T.font(fit.u, 'mesin'); ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = 'rgba(4,3,2,.9)'; ctx.fillStyle = '#F3E6C8';
    fit.baris.forEach((b, i) => { ctx.save(); ctx.translate(M.W / 2, yt + (i - (n - 1) / 2) * lh); ctx.rotate(i % 2 ? 0.006 : -0.006); ctx.strokeText(b, 0, 0); ctx.fillText(b, 0, 0); ctx.restore(); });
    const lw = 620 * E.outC(clamp((t - 0.2) / 0.6, 0, 1)); const yb = yt + n * lh / 2 + 18; if (lw > 20) coret(ctx, M.W / 2 - lw / 2, yb, M.W / 2 + lw / 2, yb + 4, 7, '#B5362B', 41);
    ctx.restore();
  }

  // ---------------------------------------------------------------- bug merek (pojok)
  M.gambarMerek = function (ctx, env) {
    if (env.story.profil === 'senter') { // Senter punya cap sendiri, bukan pil Satir
      const a0 = clamp(env.t / 0.5, 0, 1); const thump = 1 + 0.18 * (1 - E.outC(clamp(env.t / 0.3, 0, 1)));
      M.gambarStempel(ctx, (env.story.channel || 'Sorot Misteri').toUpperCase(), 'SENTER', 56, 280, { alpha: 0.86 * a0, skala: 0.58 * thump });
      return;
    }
    // filosofi merek: [KABAR SATIR] = jenis konten, SETENGAH SADAR = nama akun
    const nama = (env.story.channel || 'Setengah Sadar').toUpperCase();
    const label = (env.story.labelKonten || 'KABAR SATIR').toUpperCase();
    const t = env.t; const a = ['satir', 'satir_cerita'].includes(env.story.profil || 'satir') ? 1 : clamp(t / 0.5, 0, 1);
    ctx.save(); ctx.globalAlpha = 0.92 * a;
    ctx.font = T.font(20, 'tebal'); const wl = ctx.measureText(label).width + 28;
    ctx.font = T.font(26, 'tebal'); const wn = ctx.measureText(nama).width;
    const x = 52, y = 236;
    G.isiRR(ctx, x, y - 26, wl + wn + 40, 52, 14, 'rgba(17,26,46,.78)');
    G.isiRR(ctx, x + 8, y - 18, wl, 36, 9, env.story.warnaLabel || M.TEMA.warna.merah);
    T.tulis(ctx, label, x + 8 + wl / 2, y + 1, { ukuran: 20, warna: '#fff' });
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = T.font(26, 'tebal');
    ctx.fillText(nama, x + wl + 22, y + 2);
    ctx.restore();
  };

  // ---------------------------------------------------------------- efek akhir (vinyet & butir)
  let _vinyet = null, _butir = [];
  M.siapkanEfek = function (buatKanvas) {
    if (_vinyet) return;
    _vinyet = buatKanvas(M.W, M.H);
    const v = _vinyet.getContext('2d');
    v.fillStyle = G.gradRadial(v, M.W / 2, M.H * 0.46, M.H * 0.32, M.H * 0.78, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.38)']]);
    v.fillRect(0, 0, M.W, M.H);
    for (let n = 0; n < 4; n++) {
      const c = buatKanvas(256, 256); const g = c.getContext('2d');
      const img = g.createImageData(256, 256); const r = M.acak(99 + n);
      for (let i = 0; i < img.data.length; i += 4) { const v2 = r() * 255; img.data[i] = img.data[i + 1] = img.data[i + 2] = v2; img.data[i + 3] = 255; }
      g.putImageData(img, 0, 0); _butir.push(c);
    }
  };
  M.gambarEfek = function (ctx, env) {
    if (!_vinyet) return;
    ctx.drawImage(_vinyet, 0, 0);
    const b = _butir[env.frame % _butir.length];
    ctx.save(); ctx.globalAlpha = 0.035; ctx.globalCompositeOperation = 'overlay';
    const pat = ctx.createPattern(b, 'repeat'); ctx.fillStyle = pat; ctx.fillRect(0, 0, M.W, M.H);
    ctx.restore();
  };

  // ---------------------------------------------------------------- transisi
  M.TRANSISI = {
    // lebur halus (cerita pendongeng)
    lebur(ctx, a, b, p) { ctx.drawImage(a, 0, 0); ctx.save(); ctx.globalAlpha = E.inOutS(p); ctx.drawImage(b, 0, 0); ctx.restore(); },
    // memudar lewat hitam
    gelap(ctx, a, b, p) { const k = p < 0.5 ? E.inOutS(p * 2) : E.inOutS((1 - p) * 2); ctx.drawImage(p < 0.5 ? a : b, 0, 0); ctx.fillStyle = `rgba(0,0,0,${k})`; ctx.fillRect(0, 0, M.W, M.H); },
    // geser cepat dengan garis gerak
    whip(ctx, a, b, p) {
      const e = E.inOutC(p), dx = M.W * e;
      ctx.drawImage(a, -dx, 0); ctx.drawImage(b, M.W - dx, 0);
      const k = Math.sin(Math.PI * p);
      ctx.save(); ctx.globalAlpha = 0.55 * k;
      const r = M.acak(7);
      for (let i = 0; i < 26; i++) { const y = r() * M.H, h = 4 + r() * 22; ctx.fillStyle = i % 3 ? '#ffffff' : M.TEMA.warna.kuning; ctx.fillRect(0, y, M.W, h * k); }
      ctx.restore();
    },
    // zoom masuk dengan kilat putih
    zoom(ctx, a, b, p) {
      if (p < 0.5) { const s = 1 + E.inQ(p * 2) * 0.6; ctx.save(); ctx.translate(M.W / 2, M.H / 2); ctx.scale(s, s); ctx.drawImage(a, -M.W / 2, -M.H / 2); ctx.restore(); }
      else { const s = 1.4 - E.outC((p - 0.5) * 2) * 0.4; ctx.save(); ctx.translate(M.W / 2, M.H / 2); ctx.scale(s, s); ctx.drawImage(b, -M.W / 2, -M.H / 2); ctx.restore(); }
      ctx.save(); ctx.globalAlpha = Math.pow(Math.sin(Math.PI * p), 3) * 0.85; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, M.W, M.H); ctx.restore();
    },
    // sapuan pita warna miring
    sapu(ctx, a, b, p) {
      ctx.drawImage(p < 0.5 ? a : b, 0, 0);
      const e = E.inOutC(p); const x = lerp(-M.W * 1.6, M.W * 1.6, e);
      ctx.save(); ctx.translate(M.W / 2 + x, M.H / 2); ctx.rotate(-0.32);
      ctx.fillStyle = M.TEMA.warna.kuning; ctx.fillRect(-520, -2000, 1040, 4000);
      ctx.fillStyle = M.TEMA.warna.merah; ctx.fillRect(-520, -2000, 90, 4000); ctx.fillRect(430, -2000, 90, 4000);
      ctx.restore();
    },
    // lingkaran membuka
    pop(ctx, a, b, p) {
      ctx.drawImage(a, 0, 0);
      const r = E.inOutC(p) * 1250;
      ctx.save(); ctx.beginPath(); ctx.arc(M.W / 2, M.H * 0.45, r, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(b, 0, 0); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.arc(M.W / 2, M.H * 0.45, r, 0, Math.PI * 2); ctx.lineWidth = 26 * Math.sin(Math.PI * p); ctx.strokeStyle = M.TEMA.warna.kuning; ctx.stroke(); ctx.restore();
    },
    // gangguan sinyal (cocok untuk berita)
    glitch(ctx, a, b, p) {
      const src = p < 0.5 ? a : b; ctx.drawImage(src, 0, 0);
      const k = Math.sin(Math.PI * p); const r = M.acak(Math.floor(p * 12) + 3);
      for (let i = 0; i < 10; i++) {
        const y = Math.floor(r() * M.H), h = Math.floor(20 + r() * 140), dx = (r() - 0.5) * 220 * k;
        ctx.drawImage(src, 0, y, M.W, h, dx, y, M.W, h);
      }
      ctx.save(); ctx.globalAlpha = 0.25 * k; ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = '#ff0040'; ctx.fillRect(0, 0, M.W, M.H); ctx.restore();
    }
  };
  M.LAMA_TRANSISI = 0.34;

  // ---------------------------------------------------------------- persiapan story
  /** Menyiapkan data turunan sekali saja (potongan takarir, waktu tekanan, kalimat aktif). */
  M.siapkan = function (story) {
    if (story._siap) return story;
    story.kata = story.kata || [];
    story.potongan = M.potongTakarir(story.kata);
    story.tekananGlobal = story.kata.filter((k) => k.tekan).map((k) => k.mulai);
    const ke = {}; story.adegan.forEach((a) => { a._ke = ke[a.templat] || 0; ke[a.templat] = a._ke + 1; }); // templat yang muncul dua kali memakai tata letak berbeda
    story.adegan.forEach((a, i) => { a._i = i; a.seed = a.seed || M.hashStr((story.id || 'x') + i); });
    story._siap = true;
    return story;
  };
  M.durasi = (story) => story.durasi || (story.adegan.length ? story.adegan[story.adegan.length - 1].selesai : 0);

  M.kalimatPada = function (story, t) {
    const ks = story.kalimat || [];
    for (let i = 0; i < ks.length; i++) if (t >= ks[i].mulai && t < (ks[i + 1] ? ks[i + 1].mulai : Infinity)) return i;
    return -1;
  };
  M.amplopPada = function (story, t) {
    const a = story.amplop; if (!a || !a.length) return 0;
    const i = Math.floor(t * (story.amplopFps || 30));
    return a[clamp(i, 0, a.length - 1)] || 0;
  };

  /** Bentuk mulut saat t: vokal kata yang sedang diucapkan (ejaan Indonesia = bunyinya). 'm' = bibir rapat. */
  M.visemPada = function (story, t) {
    const w = (story.kata || []).find((k) => t >= k.mulai && t < k.selesai); if (!w) return null;
    const bunyi = String(w.w).toLowerCase().match(/[aiueo]|[mbp]/g); if (!bunyi) return null;
    const p = (t - w.mulai) / Math.max(0.01, w.selesai - w.mulai);
    const b = bunyi[Math.min(bunyi.length - 1, Math.floor(p * bunyi.length))];
    return 'mbp'.includes(b) ? 'm' : b;
  };

  // ---------------------------------------------------------------- render satu adegan
  function gambarAdegan(ctx, story, ad, t, frame, extra) {
    const tAsli = t, ul = ad.ulang ? ad : null; if (ul) { ad = story.adegan[0]; t -= story.durasi; } // video berulang: adegan pertama diputar mundur dari detik 0, jadi ujungnya bersambung
    let lt = t - ad.mulai; const sat = (story.profil || 'satir') === 'satir';
    // Satir: bingkai pertama = gambar sampul di Facebook/YouTube, jadi adegan pertama mulai saat isinya sudah lengkap di layar
    const dA = ad.selesai - ad.mulai; if (sat && ad._i === 0 && dA > 1.4) lt = 0.62 + lt * (dA - 0.62) / dA; if (ul) { const L0 = story.durasi - ul.mulai, d = Math.min(0.3, L0 * 0.3); lt = t < -d ? Math.max(0.02, 0.602 * (t + L0) / (L0 - d)) : lerp(0.602, 0.62, 1 + t / d); } // tokoh sudah selesai berjalan masuk sebelum sambungan, jadi posenya tidak berganti mendadak
    const fn = M.ADEGAN[ad.templat] || M.ADEGAN.lokasi;
    const env = {
      t, lt, frame, story, ad, dur: ad.selesai - ad.mulai,
      tekananGlobal: story.tekananGlobal, fokus: null,
      kalimat: M.kalimatPada(story, t), amplop: M.amplopPada(story, tAsli), visem: M.visemPada(story, tAsli),
      acak: M.acak(ad.seed), buatKanvas: extra.buatKanvas
    };
    // templat boleh menyiapkan fokus kamera lebih dulu
    if (fn.fokus) env.fokus = fn.fokus(env, ad.data || {});
    const k = M.kamera(ad, lt, env);
    if (sat && fn.atas) { k.s = Math.min(k.s, Math.max(1, (960 - 278) / (960 - fn.atas))); k.y = Math.max(k.y, -12); } // tulisan atas tidak masuk ke area merek
    ctx.save();
    M.pasangKamera(ctx, k);
    (fn.gambar || fn)(ctx, ad.data || {}, env);
    ctx.restore();
    // lapisan layar (tidak ikut kamera), mis. teks judul adegan
    if (fn.layar) { ctx.save(); fn.layar(ctx, ad.data || {}, env); ctx.restore(); }
  }

  /**
   * Render satu frame utuh ke ctx.
   * opsi: { buatKanvas(w,h), tanpaTakarir, tanpaEfek }
   */
  const _kanvasTransisi = {};
  M.renderFrame = function (ctx, story, frame, opsi = {}) {
    M.siapkan(story);
    const t = frame / M.FPS;
    if (!opsi.tanpaEfek) M.siapkanEfek(opsi.buatKanvas);
    const ads = story.adegan;
    let i = ads.findIndex((a) => t >= a.mulai && t < a.selesai);
    if (i < 0) i = t < (ads[0] ? ads[0].mulai : 0) ? 0 : ads.length - 1;
    const ad = ads[i];
    const LT = story.lamaTransisi || M.LAMA_TRANSISI;
    ctx.save();
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, M.W, M.H);
    // transisi berpusat di batas adegan
    const berikut = ads[i + 1], sebelum = ads[i - 1];
    let trans = null;
    if (berikut && t > ad.selesai - LT / 2) trans = { a: ad, b: berikut, p: (t - (ad.selesai - LT / 2)) / LT, jenis: ad.transisi };
    else if (sebelum && t < ad.mulai + LT / 2) trans = { a: sebelum, b: ad, p: (t - (ad.mulai - LT / 2)) / LT, jenis: sebelum.transisi };
    if (trans && trans.jenis !== 'potong' && opsi.buatKanvas) {
      if (!_kanvasTransisi.a) { _kanvasTransisi.a = opsi.buatKanvas(M.W, M.H); _kanvasTransisi.b = opsi.buatKanvas(M.W, M.H); }
      const ca = _kanvasTransisi.a, cb = _kanvasTransisi.b;
      const xa = ca.getContext('2d'), xb = cb.getContext('2d');
      xa.setTransform(1, 0, 0, 1, 0, 0); xb.setTransform(1, 0, 0, 1, 0, 0);
      xa.fillStyle = '#000'; xa.fillRect(0, 0, M.W, M.H); xb.fillStyle = '#000'; xb.fillRect(0, 0, M.W, M.H);
      gambarAdegan(xa, story, trans.a, Math.min(t, trans.a.selesai - 0.001), frame, opsi);
      gambarAdegan(xb, story, trans.b, Math.max(t, trans.b.mulai), frame, opsi);
      const fnT = M.TRANSISI[trans.jenis] || M.TRANSISI.whip;
      fnT(ctx, ca, cb, clamp(trans.p, 0, 1));
    } else {
      gambarAdegan(ctx, story, ad, t, frame, opsi);
    }
    let adSkrg = ads[Math.max(0, ads.findIndex((a) => t >= a.mulai && t < a.selesai))] || ad; if (adSkrg.ulang) adSkrg = ads[0];
    if (story.filter === 'cctv' && M.filterCctv) M.filterCctv(ctx, { t, story });
    const envL = { t, frame, story, potongan: story.potongan, takarirY: story.takarirY || (M.SUBTITLE_SATIR && (story.profil || 'satir') === 'satir' ? M.SUBTITLE_SATIR(adSkrg, story) : null), sembunyiTakarir: (p) => (story.hook && story.hook.tampil !== false && story.hook.gaya !== 'judul' && p.kalimat === 0 && t < (story.hook.selesai || 0)) || adSkrg.templat === 'teks' };
    if (!opsi.tanpaEfek) M.gambarEfek(ctx, envL);
    if (!opsi.tanpaMerek) M.gambarMerek(ctx, envL);
    if (!opsi.tanpaHook) M.gambarHook(ctx, envL);
    if (!opsi.tanpaTakarir) M.gambarTakarir(ctx, envL);
    ctx.restore();
  };

  if (typeof module === 'object' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
