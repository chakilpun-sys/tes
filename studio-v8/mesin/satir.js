/**
 * Studio v8 — mesin/satir.js
 * Ragam tampilan khusus SATIR (profil lain tidak tersentuh):
 *  1. TEMA WARNA + motif latar berganti tiap video dan tiap adegan (sebelumnya tiap templat selalu berwarna sama).
 *  2. Tiap templat lama punya 2-3 tata letak; dipilih dari id video, jadi dua video berurutan tidak kembar.
 *  3. Templat baru: chat, kalender, timbangan. Latar baru: kamar, minimarket, stadion, kantor, stasiun.
 *  4. Teks menjauh dari merek di atas dan subtitle di bawah.
 * Menambah ragam: tambah fungsi di V[templat] (tata letak) atau baris di TEMA (warna).
 */
(function (root) {
  'use strict';
  const M = root.MESIN; const G = M.g, W = M.warna, T = M.teks, E = M.ease, C = M.TEMA.warna; const { clamp, lerp } = M; const A = M.ADEGAN, L = M.LATAR, H = M._bantuAdegan;
  const X0 = -260, X1 = 1340, Y0 = -260, Y1 = 2180, LANTAI = 1560;
  const satir = (env) => ((env.story && env.story.profil) || 'satir') === 'satir';
  M.satir = satir;

  const TEMA = [
    ['#24324F', '#C8553D', '#2A7F74', '#D99A2B', '#6B3FA0'], ['#0B4F6C', '#D9560F', '#5F2A55', '#3D8B5F', '#C98A1E'],
    ['#3A2E5C', '#C6414F', '#00798C', '#CF8F22', '#2E5E4E'], ['#14493B', '#B34A32', '#3C6E91', '#C78A1C', '#7A3B69'],
    ['#1F2A44', '#8E3B46', '#3F8072', '#CC7A40', '#355691'], ['#4A2A3C', '#BF4B08', '#1B6B73', '#C08520', '#4B5FA5'],
    ['#28324A', '#B0413E', '#4E8230', '#CC8C10', '#7D55A0'], ['#103B52', '#CC5230', '#7C3F58', '#C98500', '#3B7F5F']
  ];
  const CERAH = ['#FFC93C', '#FF9A4D', '#3CC9D3', '#FF8FC0', '#97D65A', '#8EC5FF', '#C3A6FF', '#FF7F6B'];
  const benih = (env, s) => M.hashStr((env.story.id || env.story.judul || 'x') + '|' + s);
  const ragam = (env, templat, n) => benih(env, templat) % n;
  const warnaKe = (env, geser = 0) => TEMA[benih(env, 'tema') % TEMA.length][((env.ad._i || 0) + geser) % 5];
  const cerahKe = (env) => CERAH[(benih(env, 'cerah') + (env.ad._i || 0) * 3) % CERAH.length];
  Object.assign(M, { warnaKe, cerahKe, ragamSatir: ragam });

  // ---------------------------------------------------------------- motif latar
  const MOTIF = [
    (c, t) => { for (let x = -900; x < 2200; x += 150) { c.beginPath(); c.moveTo(x + (t * 14) % 150, Y1); c.lineTo(x + 900 + (t * 14) % 150, Y0); c.lineTo(x + 960 + (t * 14) % 150, Y0); c.lineTo(x + 60 + (t * 14) % 150, Y1); c.closePath(); c.fill(); } },
    (c, t) => { for (let y = 0; y < 22; y++) for (let x = 0; x < 15; x++) G.lingkaran(c, X0 + x * 112 + (y % 2) * 56, Y0 + y * 112 + (t * 10) % 112, 6 + 16 * (y / 22), '#fff'); },
    (c, t) => { for (let x = X0; x < X1; x += 120) c.fillRect(x + (t * 8) % 120, Y0, 5, Y1 - Y0); for (let y = Y0; y < Y1; y += 120) c.fillRect(X0, y, X1 - X0, 5); },
    (c, t) => { c.strokeStyle = '#fff'; c.lineWidth = 34; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(540, 960, 120 + i * 170 + (t * 16) % 170, 0, 7); c.stroke(); } },
    (c, t) => { c.strokeStyle = '#fff'; c.lineWidth = 22; for (let y = Y0; y < Y1; y += 150) { c.beginPath(); for (let x = X0; x <= X1; x += 40) c.lineTo(x, y + Math.sin(x * 0.012 + t * 0.9) * 34); c.stroke(); } },
    (c, t) => { for (let i = 0; i < 26; i++) { const x = X0 + (i * 397) % 1600, y = Y0 + ((i * 271 + t * 22) % 2440); c.save(); c.translate(x, y); c.rotate(i + t * 0.15); c.fillRect(-34, -34, 68, 68); c.restore(); } }
  ];
  function dasar(ctx, env, warna, o = {}) {
    ctx.fillStyle = G.gradRadial(ctx, 540, 820, 100, 1500, [[0, W.terang(warna, 0.13)], [1, W.gelap(warna, 0.34)]]); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
    ctx.save(); ctx.globalAlpha = o.a || 0.07; ctx.fillStyle = '#fff'; MOTIF[o.motif === undefined ? (benih(env, 'motif') + (env.ad._i || 0) * 5) % MOTIF.length : o.motif](ctx, env.t); ctx.restore();
  }

  // ---------------------------------------------------------------- bantuan tokoh & teks
  /** Tokoh utama video: orang pertama yang bukan presenter/pejabat; muncul lagi di adegan yang tadinya kosong. */
  function tokohUtama(story) {
    if (story._utama) return story._utama; const semua = []; story.adegan.forEach((a) => { const d = a.data || {}; (d.tokoh || []).forEach((x) => semua.push(x)); ['kiri', 'kanan'].forEach((s) => d[s] && d[s].kostum && semua.push({ kostum: d[s].kostum, benih: 1 })); });
    const x = semua.find((y) => !/presenter|pejabat|pengusaha/.test(y.kostum)) || semua[0] || { kostum: 'warga', benih: 1 }; story._utama = { kostum: x.kostum, benih: x.benih || 0 }; return story._utama;
  }
  function orang(ctx, env, spec, x, y, s, o = {}) {
    const tk = H.ambilTokoh({ kostum: spec.kostum || 'warga', benih: spec.benih || 0 }, 0); const mulut = o.bicara ? clamp(env.amplop * 1.7, 0, 1) : 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.cermin ? -1 : 1), s);
    M.gambarTokoh(ctx, tk, { t: env.t + (o.fase || 0), pose: o.pose || 'diam', poseLama: o.pose || 'diam', poseSejak: env.lt, ekspresi: o.ekspresi || 'netral', mulut, visem: o.bicara ? env.visem : null, bicaraAktif: !!o.bicara, hadap: o.hadap || 0, kejut: 0 }); ctx.restore();
  }
  const PUSAT = /^(cabai|koin|lembar_uang|megafon|label_harga|palu)$/; // benda bertitik asal tengah: digeser supaya sejajar dengan benda lain
  const benda = (ctx, n, x, y, s, env, o) => { const f = M.BENDA[n]; if (f) f(ctx, x, PUSAT.test(n) ? y - (n === 'palu' ? 165 : 135) * s : y, n === 'cabai' ? s * 1.4 : s, env, o || {}); };
  /** Benda di atas lingkaran terang supaya jelas terbaca di latar apa pun. */
  function bendaSorot(ctx, n, x, y, s, env, tunda = 0.1, o = {}) {
    if (!M.BENDA[n]) return; const p = E.outBack(clamp((env.lt - tunda) / 0.35, 0, 1)); if (p <= 0) return; const ap = Math.sin(env.t * 2 + x) * 8;
    ctx.save(); ctx.translate(x, y + ap); ctx.scale(p, p); if (o.alas !== false) { G.lingkaran(ctx, 8, -130 * s + 12, 205 * s, 'rgba(0,0,0,.22)'); G.lingkaran(ctx, 0, -130 * s, 205 * s, o.alas || '#FFF7E6'); }
    ctx.rotate(Math.sin(env.t * 1.4) * 0.04); benda(ctx, n, 0, 0, s * 0.92, env, o.opsi); ctx.restore();
  }
  function blok(ctx, teks, x, y, maxW, maxH, uk, o = {}) {
    if (!teks) return 0; const fit = T.pas(ctx, o.asli ? teks : String(teks).toUpperCase(), maxW, maxH, uk, o.min || 28, o.jenis || 'tebal', o.jarak || 1.1); const lh = fit.u * (o.jarak || 1.1);
    ctx.save(); ctx.font = T.font(fit.u, o.jenis || 'tebal'); ctx.textAlign = o.rata || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    fit.baris.forEach((b, i) => { const yy = o.atas ? y + (i + 0.5) * lh : y + (i - (fit.baris.length - 1) / 2) * lh; if (o.tepi) { ctx.lineWidth = fit.u * 0.2; ctx.strokeStyle = o.tepi; ctx.strokeText(b, x, yy); } ctx.fillStyle = o.warna || '#fff'; ctx.fillText(b, x, yy); }); ctx.restore(); return fit.baris.length * lh;
  }
  const kartu = (ctx, x, y, w, h, r, warna) => { G.isiRR(ctx, x + 12, y + 18, w, h, r, 'rgba(0,0,0,.28)'); G.isiRR(ctx, x, y, w, h, r, warna); };
  function stempel(ctx, d, env, x, y) {
    if (!d.stempel) return; const ps = clamp((env.lt - 0.75) / 0.18, 0, 1); if (ps <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.17); const s = lerp(1.5, 1, E.outQ(ps)); ctx.scale(s, s); ctx.globalAlpha = ps;
    const fit = T.pas(ctx, d.stempel.toUpperCase(), 520, 110, 88, 40, 'tebal'); ctx.font = T.font(fit.u, 'tebal'); const w = Math.max(...fit.baris.map((b) => ctx.measureText(b).width)) + 70, h = fit.baris.length * fit.u * 1.1 + 46;
    G.isiRR(ctx, -w / 2, -h / 2, w, h, 18, 'rgba(255,255,255,.88)'); ctx.lineWidth = 12; ctx.strokeStyle = C.merah; G.rr(ctx, -w / 2, -h / 2, w, h, 18); ctx.stroke(); blok(ctx, d.stempel, 0, 4, 520, 110, fit.u, { warna: C.merah }); ctx.restore();
  }
  const ketukan = (d, env) => H.ketukanAktif(d, env.lt).k || {};

  // ====================================================================== TATA LETAK PER TEMPLAT
  const V = {};

  // 1) pembawa berita: studio (warna berganti) atau laporan dari lapangan
  V.studio_berita = [
    null,
    (ctx, d, env, lama) => { lama(); ctx.save(); ctx.globalCompositeOperation = 'hue'; ctx.globalAlpha = 0.9; ctx.fillStyle = ['#B3261E', '#1E8E5A', '#7B3FB3', '#C77700'][benih(env, 'studio') % 4]; ctx.fillRect(X0, Y0, X1 - X0, 1576); ctx.restore(); V._pembawa(ctx, d, env); },
    (ctx, d, env) => { // laporan lapangan
      const cerita = env.story.adegan.map((a) => (a.data || {}).latar).find((x) => x && L[x] && !/studio|polos|sinar/.test(x)); const nama = cerita || ['jalan_kota', 'kantor_pemerintah', 'pasar', 'stasiun'][benih(env, 'lapangan') % 4]; /* tempat yang sama dengan ceritanya */ L[d.latar && L[d.latar] && d.latar !== 'studio_berita' ? d.latar : nama](ctx, d, env);
      ctx.fillStyle = 'rgba(10,18,40,.18)'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
      const sp = (d.tokoh && d.tokoh[0]) || { kostum: 'presenter' }; const k = ketukan(d, env); const e = ((k.tokoh || [])[0] || {}).ekspresi || sp.ekspresi || 'netral';
      if (d.benda && d.benda[0]) bendaSorot(ctx, d.benda[0], 850, 1250, 0.9, env);
      orang(ctx, env, sp, d.benda && d.benda[0] ? 440 : 540, 1790, 1.22, { pose: 'pegang_mic', ekspresi: e, bicara: true }); T.pil(ctx, 'LAPORAN LANGSUNG', 540, 1420, { ukuran: 34, latar: C.merah, warna: '#fff', jenis: 'tebal', pad: 30 });
    }
  ];
  V._pembawa = function (ctx, d, env) { // gambar ulang orang + meja di atas studio yang sudah diwarnai
    const sp = (d.tokoh && d.tokoh[0]) || { kostum: 'presenter' }; const k = ketukan(d, env), tk = (k.tokoh || [])[0] || sp; orang(ctx, env, sp, 540, 1560, 1.05, { pose: tk.pose || 'bicara', ekspresi: tk.ekspresi || 'netral', bicara: true });
    const w = warnaKe(env, 1); ctx.beginPath(); ctx.moveTo(110, 1330); ctx.lineTo(970, 1330); ctx.quadraticCurveTo(1090, 1450, 1060, 1620); ctx.lineTo(20, 1620); ctx.quadraticCurveTo(-10, 1450, 110, 1330); ctx.closePath(); ctx.fillStyle = G.gradLinear(ctx, 0, 1330, 0, 1620, [[0, W.terang(w, 0.1)], [1, W.gelap(w, 0.35)]]); ctx.fill();
    G.isiRR(ctx, 80, 1314, 920, 32, 14, '#FFF4E0'); T.tulis(ctx, (env.story.channelPendek || 'KSS').toUpperCase(), 540, 1420, { warna: C.kuning, font: '400 78px "Anton"' });
  };

  // 2) jumpa pers: tirai, dinding logo, atau dicegat di luar gedung
  const podiumIsi = (ctx, d, env, luar) => {
    const t = env.t; const sp = (d.tokoh && d.tokoh[0]) || { kostum: 'pejabat' }; const k = ketukan(d, env), tk = (k.tokoh || [])[0] || sp; const w = warnaKe(env, 1);
    kartu(ctx, 90, 345, 900, 170, 20, luar ? w : '#FFF4E0'); blok(ctx, d.judul || 'KONFERENSI PERS', 540, 432, 820, 140, 70, { warna: luar ? '#fff' : W.gelap(w, 0.2) });
    orang(ctx, env, sp, 540, 1700, 1.12, { pose: tk.pose || 'bicara', ekspresi: tk.ekspresi || 'sombong', bicara: true });
    if (!luar) { ctx.beginPath(); ctx.moveTo(290, 1290); ctx.lineTo(790, 1290); ctx.lineTo(745, 1790); ctx.lineTo(335, 1790); ctx.closePath(); ctx.fillStyle = W.gelap(w, 0.25); ctx.fill(); G.isiRR(ctx, 268, 1270, 544, 42, 10, W.terang(w, 0.2)); ctx.save(); ctx.translate(540, 1500); G.bintang(ctx, 0, 0, 60, 26, 5); ctx.fillStyle = '#E2B93B'; ctx.fill(); ctx.restore(); }
    const mic = [C.merah, C.biru, C.hijau, C.kuning, C.ungu]; const n = luar ? 5 : 3; for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2); ctx.save(); ctx.translate(540 + a * (luar ? 96 : 60), (luar ? 1430 + Math.abs(a) * 26 : 1284)); ctx.rotate(-a * (luar ? 0.3 : 0.16)); benda(ctx, 'mikrofon', 0, 0, luar ? 1.0 : 0.7, env, { logo: mic[(i + 1) % 5] }); ctx.restore(); if (luar) { const xa = 540 + a * 96, ya = 1436 + Math.abs(a) * 26, xb = 540 + a * 260, yb = 2000, f = 0.3; G.garis(ctx, [xa + (xb - xa) * f, ya + (yb - ya) * f, xb, yb], 74, [C.biru, '#6B7688', C.merahTua, C.tosca, '#7B3FB3'][i]); G.garis(ctx, [xa, ya, xa + (xb - xa) * f, ya + (yb - ya) * f], 40, ['#C98A55', '#E0A66E', '#A86B3C'][i % 3]); G.lingkaran(ctx, xa, ya - 6, 32, ['#C98A55', '#E0A66E', '#A86B3C'][i % 3]); } }
    const r = M.acak(Math.floor(t * 4) + 9); for (let i = 0; i < 3; i++) { const fx = r() * 1080, fy = 1450 + r() * 380, kk = M.denyut((t * 4) % 1, 0.25) * (r() > 0.5 ? 1 : 0); if (kk > 0) { ctx.save(); ctx.globalAlpha = kk * 0.8; ctx.fillStyle = G.gradRadial(ctx, fx, fy, 0, 230, [[0, '#fff'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(fx - 230, fy - 230, 460, 460); ctx.restore(); } }
  };
  V.podium = [
    (ctx, d, env) => { const w = warnaKe(env); for (let x = X0, i = 0; x < X1; x += 80, i++) { ctx.fillStyle = i % 2 ? W.gelap(w, 0.18) : W.gelap(w, 0.34); ctx.fillRect(x, Y0, 81, Y1 - Y0); } podiumIsi(ctx, d, env); },
    (ctx, d, env) => { const w = warnaKe(env); ctx.fillStyle = W.terang(w, 0.72); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); ctx.save(); ctx.globalAlpha = 0.34; for (let y = 0; y < 13; y++) for (let x = 0; x < 6; x++) { const xx = -150 + x * 270 + (y % 2) * 90, yy = 60 + y * 150; if ((x + y) % 2) T.tulis(ctx, 'JUMPA PERS', xx, yy, { ukuran: 30, warna: w }); else { ctx.save(); ctx.translate(xx, yy); G.bintang(ctx, 0, 0, 28, 12, 5); ctx.fillStyle = w; ctx.fill(); ctx.restore(); } } ctx.restore(); ctx.fillStyle = W.gelap(w, 0.3); ctx.fillRect(X0, 1700, X1 - X0, 500); podiumIsi(ctx, d, env); },
    (ctx, d, env) => { L[d.latar && L[d.latar] && !/studio/.test(d.latar) ? d.latar : 'kantor_pemerintah'](ctx, d, env); ctx.fillStyle = 'rgba(20,25,45,.16)'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); podiumIsi(ctx, d, env, true); }
  ];

  // 3) banding: atas-bawah atau kiri-kanan
  const sisi = (ctx, env, s, bawaan, x, y, sk, fase) => { if (s.kostum) orang(ctx, env, { kostum: s.kostum, benih: 1 + fase }, x, y, sk, { pose: s.pose || bawaan.pose, ekspresi: s.ekspresi || bawaan.eks, fase }); };
  V.banding = [
    (ctx, d, env) => {
      const a = d.kiri || {}, b = d.kanan || {}, w1 = warnaKe(env), w2 = warnaKe(env, 1); const pB = clamp((env.lt - Math.max(0.5, env.dur * 0.4)) / 0.35, 0, 1); const Y = 880;
      ctx.save(); ctx.beginPath(); ctx.rect(X0, Y0, X1 - X0, Y - Y0); ctx.clip(); dasar(ctx, env, w1); sisi(ctx, env, a, { pose: 'sorak', eks: 'senang' }, 300, 1070, 0.8, 0); if (a.benda) bendaSorot(ctx, a.benda, 790, 850, 0.72, env); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.rect(X0, Y, X1 - X0, Y1); ctx.clip(); dasar(ctx, env, w2, { motif: (benih(env, 'motif') + 2) % 6 }); ctx.translate(0, (1 - E.outC(pB)) * 900); sisi(ctx, env, b, { pose: 'panik', eks: 'sedih' }, 300, 1690, 0.82, 1); if (b.benda && pB > 0) bendaSorot(ctx, b.benda, 790, 1700, 0.8, env, 0); ctx.restore();
      ctx.beginPath(); ctx.moveTo(X0, Y); for (let x = X0, i = 0; x <= X1; x += 60, i++) ctx.lineTo(x, Y + (i % 2 ? 20 : -20)); ctx.lineWidth = 16; ctx.strokeStyle = '#fff'; ctx.stroke();
      T.pil(ctx, (a.judul || 'HARAPAN').toUpperCase(), 540, 375, { ukuran: 54, latar: '#fff', jenis: 'tebal', pad: 38 }); blok(ctx, a.teks, 790, 505, 440, 130, 50, { tepi: '#141414' });
      if (pB > 0) { ctx.save(); ctx.globalAlpha = pB; T.pil(ctx, (b.judul || 'KENYATAAN').toUpperCase(), 540, 965, { ukuran: 54, latar: C.kuning, jenis: 'tebal', pad: 38 }); blok(ctx, b.teks, 790, 1105, 440, 130, 50, { tepi: '#141414' }); ctx.restore(); }
    },
    (ctx, d, env) => {
      const a = d.kiri || {}, b = d.kanan || {}, w1 = warnaKe(env), w2 = warnaKe(env, 1); const pB = clamp((env.lt - Math.max(0.5, env.dur * 0.4)) / 0.35, 0, 1);
      [[a, w1, X0, 540 - X0, 280, 0, 1], [b, w2, 540, X1 - 540, 800, 1, pB]].forEach(([s, w, x, lb, cx, i, p]) => {
        ctx.save(); ctx.beginPath(); ctx.moveTo(i ? 575 : X0, Y0); ctx.lineTo(i ? X1 : 575, Y0); ctx.lineTo(i ? X1 : 505, Y1); ctx.lineTo(i ? 505 : X0, Y1); ctx.closePath(); ctx.clip(); dasar(ctx, env, w, { motif: (benih(env, 'motif') + i * 2) % 6 });
        ctx.translate((1 - E.outC(p)) * 700 * (i ? 1 : 0), 0); T.pil(ctx, (s.judul || (i ? 'KENYATAAN' : 'HARAPAN')).toUpperCase(), cx, 385, { ukuran: String(s.judul || '').length > 11 ? 34 : 42, latar: i ? C.kuning : '#fff', jenis: 'tebal', pad: 26 });
        blok(ctx, s.teks, cx, 545, 420, 200, 50, { tepi: '#141414' }); if (s.benda) bendaSorot(ctx, s.benda, cx, 935, 0.68, env, i ? 0 : 0.1); sisi(ctx, env, s, i ? { pose: 'panik', eks: 'sedih' } : { pose: 'sorak', eks: 'senang' }, cx, 1880, 1.16, i); ctx.restore();
      });
      G.garis(ctx, [576, Y0, 504, Y1], 16, '#fff');
    }
  ];

  // 4) daftar: kartu, papan tulis, atau catatan tempel; tokoh utama ikut menonton di bawah
  V.daftar = [0, 1, 2].map((v) => (ctx, d, env) => {
    const lt = env.lt, item = (d.daftar || [{ teks: 'Janji', status: 'gagal' }]).slice(0, 5); const w = warnaKe(env); dasar(ctx, env, w);
    const gelap = v === 1; const hItem = Math.min(150, 720 / item.length), hKepala = 160, h = hKepala + 50 + item.length * hItem, y0 = Math.max(345, 790 - h / 2);
    const u = tokohUtama(env.story); const sud = item.length && lt > env.dur * 0.6; orang(ctx, env, (d.tokoh && d.tokoh[0]) || u, benih(env, 'sisi') % 2 ? 790 : 290, 2230, 1.02, { pose: sud ? 'tepuk_jidat' : 'tunjuk_atas', ekspresi: sud ? 'lelah' : 'bingung', cermin: !(benih(env, 'sisi') % 2) });
    ctx.save(); ctx.translate(540, y0 + h / 2); ctx.rotate(v === 2 ? 0.018 : -0.015); ctx.translate(-540, -(y0 + h / 2));
    if (v === 1) { kartu(ctx, 96, y0 - 14, 888, h + 28, 26, '#8A5A33'); G.isiRR(ctx, 120, y0 + 10, 840, h - 20, 12, '#234B3B'); } else kartu(ctx, 110, y0, 860, h, v ? 8 : 34, v ? '#FFF1A8' : '#FFFDF6');
    if (v === 0) { G.isiRR(ctx, 110, y0, 860, hKepala, 34, cerahKe(env)); ctx.fillStyle = cerahKe(env); ctx.fillRect(110, y0 + hKepala - 40, 860, 40); } if (v === 2) { ctx.save(); ctx.translate(540, y0); ctx.rotate(-0.03); ctx.globalAlpha = 0.7; ctx.fillStyle = W.terang(w, 0.45); ctx.fillRect(-130, -34, 260, 68); ctx.restore(); }
    blok(ctx, d.judul || 'DAFTAR', 540, y0 + (v ? 96 : 82), 760, 110, 64, { warna: gelap ? '#FFE9A8' : C.hitam }); if (v) G.garis(ctx, [180, y0 + 156, 900, y0 + 156], 5, gelap ? '#DDE8DD' : '#C9A93A');
    const jeda = Math.max(0.35, (env.dur - 0.5) / Math.max(1, item.length));
    item.forEach((it, i) => {
      const tm = 0.15 + i * jeda, p = clamp((lt - tm) / 0.25, 0, 1); if (p <= 0) return; const cy = y0 + hKepala + 20 + (i + 0.5) * hItem, k = Math.min(44, hItem * 0.32); const pc = E.outBack(clamp((lt - tm - 0.2) / 0.25, 0, 1)); const ya = it.status === 'beres' || it.status === 'ya', no = it.status === 'gagal' || it.status === 'tidak';
      ctx.save(); ctx.globalAlpha = p; ctx.translate((1 - E.outC(p)) * -80, 0); if (!gelap) G.isiRR(ctx, 206 - k, cy - k, k * 2, k * 2, 16, '#fff'); ctx.lineWidth = 7; ctx.strokeStyle = gelap ? '#F2F5EF' : '#141414'; G.rr(ctx, 206 - k, cy - k, k * 2, k * 2, 16); ctx.stroke();
      if (pc > 0) { ctx.save(); ctx.translate(206, cy); ctx.scale(pc * k / 44, pc * k / 44); if (ya) G.garis(ctx, [-28, 0, -8, 24, 32, -28], 15, gelap ? '#8CE99A' : C.hijau); else if (no) { G.garis(ctx, [-26, -26, 26, 26], 15, C.merah); G.garis(ctx, [26, -26, -26, 26], 15, C.merah); } else T.tulis(ctx, '?', 0, 4, { ukuran: 66, warna: C.oranye }); ctx.restore(); }
      blok(ctx, it.teks || '', 284, cy, 640, hItem - 24, 52, { asli: true, jenis: 'isi', rata: 'left', warna: gelap ? '#F2F5EF' : C.hitam }); ctx.restore();
    }); ctx.restore();
  });

  // 5) berita utama: koran, pemberitahuan di HP, atau papan iklan pinggir jalan
  V.headline = [
    (ctx, d, env) => {
      const lt = env.lt; dasar(ctx, env, warnaKe(env)); const p = E.outBack(clamp(lt / 0.5, 0, 1)); ctx.save(); ctx.translate(540, 850); ctx.rotate(lerp(0.5, -0.03, E.outC(clamp(lt / 0.5, 0, 1)))); ctx.scale(p, p);
      kartu(ctx, -430, -500, 860, 1060, 10, '#F3EFE6'); T.tulis(ctx, d.koran || 'HARIAN SETENGAH SADAR', 0, -425, { warna: '#141414', font: '400 72px "Anton"' }); G.garis(ctx, [-390, -376, 390, -376], 6, '#141414'); ctx.font = '500 22px Poppins'; ctx.fillStyle = '#141414'; ctx.textAlign = 'center'; ctx.fillText('EDISI KHUSUS  •  HARGA: KESABARAN', 0, -340);
      const hj = blok(ctx, d.judul || 'BERITA PANAS', 0, -310, 780, 330, 116, { jenis: 'judul', warna: '#141414', jarak: 1.02, atas: true, min: 50 }); const yg = -285 + hj; const tg = Math.min(420, 520 - yg);
      G.isiRR(ctx, -390, yg, 470, tg, 6, W.terang(warnaKe(env, 2), 0.55)); ctx.save(); G.rr(ctx, -390, yg, 470, tg, 6); ctx.clip(); if (d.benda && d.benda[0]) benda(ctx, d.benda[0], -155, yg + tg - 40, Math.min(1.05, tg / 370), env, d.opsiBenda); else orang(ctx, env, (d.tokoh && d.tokoh[0]) || tokohUtama(env.story), -155, yg + 640, 0.72, { pose: ((d.tokoh || [])[0] || {}).pose || 'panik', ekspresi: ((d.tokoh || [])[0] || {}).ekspresi || 'kaget' }); ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.4; for (let i = 0; i < Math.floor(tg / 32); i++) G.isiRR(ctx, 110, yg + 6 + i * 32, 280 - (i % 4 === 3 ? 90 : 0), 12, 4, '#5D6470'); ctx.restore(); ctx.restore(); stempel(ctx, d, env, 730, 1165);
    },
    (ctx, d, env) => {
      const lt = env.lt; dasar(ctx, env, warnaKe(env)); const p = E.outBack(clamp(lt / 0.5, 0, 1)); const y = lerp(420, 330, p);
      G.isiRR(ctx, 124, y + 18, 860, 1500, 90, 'rgba(0,0,0,.35)'); G.isiRR(ctx, 110, y, 860, 1500, 90, '#15171C'); ctx.save(); G.rr(ctx, 134, y + 24, 812, 1452, 70); ctx.clip(); const w = warnaKe(env, 2); ctx.fillStyle = G.gradLinear(ctx, 0, y, 0, y + 1450, [[0, W.terang(w, 0.25)], [1, W.gelap(w, 0.4)]]); ctx.fillRect(134, y, 812, 1476);
      T.tulis(ctx, '07.00', 540, y + 120, { warna: '#fff', font: '700 92px Poppins' }); const ky = y + 200, tinggi = 700; kartu(ctx, 164, ky, 752, tinggi, 40, '#FFFFFF'); G.isiRR(ctx, 196, ky + 32, 66, 66, 18, C.merah); T.tulis(ctx, 'K', 229, ky + 67, { ukuran: 40, warna: '#fff' }); ctx.font = '700 32px Poppins'; ctx.fillStyle = '#5D6470'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('KABAR TERBARU  •  sekarang', 284, ky + 67);
      const hj = blok(ctx, d.judul || 'BERITA PANAS', 540, ky + 118, 690, 300, 92, { warna: '#141414', atas: true, min: 44, jarak: 1.06 }); const yb = ky + tinggi - 24; const sk = Math.min(0.95, (tinggi - 160 - hj) / 340); if (d.benda && d.benda[0]) benda(ctx, d.benda[0], 540, yb, sk, env, d.opsiBenda); else { ctx.save(); G.rr(ctx, 164, ky, 752, tinggi, 40); ctx.clip(); orang(ctx, env, (d.tokoh && d.tokoh[0]) || tokohUtama(env.story), 540, ky + 130 + hj + 680, 0.85, { pose: 'panik', ekspresi: ((d.tokoh || [])[0] || {}).ekspresi || 'kaget' }); ctx.restore(); }
      for (let i = 0; i < 2; i++) { G.isiRR(ctx, 164, ky + tinggi + 130 + i * 150, 752, 124, 34, 'rgba(255,255,255,.35)'); G.isiRR(ctx, 200, ky + tinggi + 166 + i * 150, 460, 18, 8, 'rgba(255,255,255,.75)'); G.isiRR(ctx, 200, ky + tinggi + 204 + i * 150, 330, 18, 8, 'rgba(255,255,255,.5)'); } ctx.restore(); stempel(ctx, d, env, 730, ky + tinggi - 40);
    },
    (ctx, d, env) => {
      L[d.latar && L[d.latar] && !/studio/.test(d.latar) ? d.latar : 'jalan_kota'](ctx, d, env); const p = E.outBack(clamp(env.lt / 0.45, 0, 1)); G.isiRR(ctx, 250, 900, 40, 700, 6, '#4A4E5A'); G.isiRR(ctx, 790, 900, 40, 700, 6, '#4A4E5A');
      ctx.save(); ctx.translate(540, 640); ctx.scale(p, p); const w = warnaKe(env, 1); kartu(ctx, -470, -300, 940, 620, 16, '#2B2F3A'); G.isiRR(ctx, -448, -278, 896, 576, 8, w); const ada = d.benda && d.benda[0]; blok(ctx, d.judul || 'BERITA PANAS', ada ? -150 : 0, 6, ada ? 540 : 840, 500, 104, { tepi: '#141414', min: 44, jarak: 1.08 }); if (ada) bendaSorot(ctx, d.benda[0], 290, 170, 0.68, env, 0); for (const x of [-300, 0, 300]) { G.garis(ctx, [x, -300, x, -340], 10, '#2B2F3A'); G.elips(ctx, x, -344, 34, 14, '#FFE8A3'); } ctx.restore();
      const sp = (d.tokoh && d.tokoh[0]) || tokohUtama(env.story); orang(ctx, env, sp, 540, 1690, 0.86, { pose: ((ketukan(d, env).tokoh || [])[0] || {}).pose || 'tunjuk_atas', ekspresi: sp.ekspresi || 'kaget' }); stempel(ctx, d, env, 720, 985);
    }
  ];

  // 6) komentar: layar HP atau balon besar-besar
  V.hp_komentar = [
    (ctx, d, env) => {
      const lt = env.lt, w = warnaKe(env); dasar(ctx, env, w); const px = 130, py = 320, pw = 820, ph = 1330; G.isiRR(ctx, px + 14, py + 24, pw, ph, 70, 'rgba(0,0,0,.35)'); G.isiRR(ctx, px, py, pw, ph, 70, '#111'); G.isiRR(ctx, px + 22, py + 22, pw - 44, ph - 44, 52, '#F5F6FA');
      G.isiRR(ctx, px + 22, py + 60, pw - 44, 200, 0, '#fff'); G.lingkaran(ctx, px + 88, py + 116, 36, C.merah); T.tulis(ctx, 'K', px + 88, py + 118, { ukuran: 38, warna: '#fff' }); ctx.font = '700 30px Poppins'; ctx.fillStyle = C.abu; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(d.akun || '@kabarsetengahsadar', px + 142, py + 116); blok(ctx, d.judul || env.story.judul || '', px + 50, py + 206, pw - 100, 96, 42, { asli: true, jenis: 'isi', rata: 'left', warna: C.hitam });
      const kom = (d.komentar || ['Hah serius?', 'Rakyat lagi, rakyat lagi']).slice(0, 4), jeda = Math.max(0.4, (env.dur - 0.6) / kom.length), nm = ['@warga62', '@mamah_muda', '@ojol_kuat', '@anak_kos', '@si_paling_tau'], av = [C.tosca, C.oranye, C.hijau, C.ungu, C.pink], g = benih(env, 'nm') % 5;
      kom.forEach((k, i) => { const tm = 0.15 + i * jeda, p = E.outBack(clamp((lt - tm) / 0.3, 0, 1)); if (p <= 0) return; const y = py + 290 + i * 162; ctx.save(); ctx.translate(px + 44 + (1 - p) * 120, y); ctx.globalAlpha = clamp(p, 0, 1); G.lingkaran(ctx, 38, 46, 34, av[(i + g) % 5]); G.isiRR(ctx, 90, 0, pw - 190, 142, 26, '#fff'); ctx.font = '700 24px Poppins'; ctx.fillStyle = C.abu; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(nm[(i + g) % 5], 116, 30); blok(ctx, k, 116, 84, pw - 250, 88, 38, { asli: true, jenis: 'isi', rata: 'left', warna: C.hitam }); ctx.restore(); });
      const r = M.acak(4); for (let i = 0; i < 8; i++) { const x = 890 + r() * 110, tt = (lt + r() * 3) % 2.2; ctx.save(); ctx.globalAlpha = 1 - tt / 2.2; G.hati(ctx, x + Math.sin(tt * 4 + i) * 30, 1560 - tt * 420, 26 + r() * 14, [C.merah, C.pink][i % 2]); ctx.restore(); }
    },
    (ctx, d, env) => {
      const lt = env.lt; dasar(ctx, env, warnaKe(env)); const buka = env.ad._i === 0 && env.story.hook && env.story.hook.tampil !== false; const kom = (d.komentar || ['Hah serius?', 'Rakyat lagi, rakyat lagi']).slice(0, buka ? 3 : 4), jeda = Math.max(0.4, (env.dur - 0.6) / kom.length); if (!buka) { kartu(ctx, 90, 330, 900, 190, 34, '#fff'); G.lingkaran(ctx, 170, 425, 44, C.merah); T.tulis(ctx, 'K', 170, 427, { ukuran: 44, warna: '#fff' }); blok(ctx, d.judul || env.story.judul || '', 240, 425, 710, 140, 50, { asli: true, jenis: 'isi', rata: 'left', warna: C.hitam }); } // saat pembuka, tempat ini dipakai kartu hook
      orang(ctx, env, tokohUtama(env.story), 540, 2230, 1.02, { pose: 'pegang_hp', ekspresi: lt > env.dur * 0.5 ? 'kaget' : 'bingung' });
      kom.forEach((k, i) => { const tm = 0.15 + i * jeda, p = E.outBack(clamp((lt - tm) / 0.3, 0, 1)); if (p <= 0) return; const kn = i % 2, y = (buka ? 760 : 570) + i * 172, w = 720, x = kn ? 1000 - w : 80, c = cerahKe({ story: env.story, ad: { _i: i } }); ctx.save(); ctx.translate(x + w / 2, y + 70); ctx.scale(p, p); ctx.rotate(kn ? 0.015 : -0.015); kartu(ctx, -w / 2, -70, w, 146, 40, c); ctx.beginPath(); ctx.moveTo(kn ? w / 2 - 90 : -w / 2 + 50, 70); ctx.lineTo(kn ? w / 2 - 30 : -w / 2 + 20, 112); ctx.lineTo(kn ? w / 2 - 50 : -w / 2 + 100, 70); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); blok(ctx, k, 0, 2, w - 80, 118, 48, { asli: true, jenis: 'isi', warna: C.hitam }); ctx.restore(); });
    }
  ];

  // 7) kutipan: tulisan besar atau balon bicara; orang yang bicara terlihat
  V.kutipan = [0, 1].map((v) => (ctx, d, env) => {
    const lt = env.lt, w = warnaKe(env); dasar(ctx, env, W.gelap(w, v ? 0.1 : 0.42)); const sp = (d.tokoh && d.tokoh[0]) || { kostum: 'pejabat' }; const teks = d.kutipan || 'Semua terkendali.'; const kanan = benih(env, 'kutip') % 2;
    if (v) { const p = E.outBack(clamp(lt / 0.35, 0, 1)); ctx.save(); ctx.translate(540, 760); ctx.scale(p, p); kartu(ctx, -460, -410, 920, 800, 60, '#fff'); ctx.beginPath(); ctx.moveTo(kanan ? 60 : -160, 380); ctx.lineTo(kanan ? 190 : -190, 560); ctx.lineTo(kanan ? 160 : -60, 380); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.restore(); } else T.tulis(ctx, '“', 210, 600, { font: '400 480px "Anton"', warna: W.alfa(C.kuning, 0.4) });
    const fit = T.pas(ctx, teks, v ? 800 : 880, 560, 88, 40, 'tebal', 1.16), lh = fit.u * 1.16; const n = teks.split(/\s+/).length, tampil = Math.ceil(n * clamp((lt + 0.15) / Math.max(0.6, env.dur * 0.55), 0, 1)); let c = 0; const yt = (v ? 715 : 740) - fit.baris.length * lh / 2; ctx.font = T.font(fit.u, 'tebal'); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    fit.baris.forEach((b, i) => { let x = v ? 540 - ctx.measureText(b).width / 2 : 100; for (const k of b.split(' ')) { c++; ctx.fillStyle = c <= tampil ? (v ? C.hitam : '#fff') : (v ? 'rgba(20,20,20,.12)' : 'rgba(255,255,255,.18)'); ctx.fillText(k, x, yt + (i + 0.5) * lh); x += ctx.measureText(k + ' ').width; } });
    orang(ctx, env, sp, kanan ? 760 : 320, 2230, 1.04, { pose: 'tangan_terbuka', ekspresi: sp.ekspresi || 'sombong', bicara: true }); T.pil(ctx, d.sumber || 'pejabat (fiktif)', 540, v ? 1095 : Math.min(1180, yt + fit.baris.length * lh + 70), { ukuran: 36, latar: C.kuning, pad: 30 });
  });

  // 8) teks penutup: tidak lagi layar kosong, tokoh utama bertanya ke penonton
  V.teks = [0, 1].map((v) => (ctx, d, env) => {
    const lt = env.lt; if (v) { L.sinar(ctx, { warna: warnaKe(env) }, env); } else dasar(ctx, env, warnaKe(env), { a: 0.1 }); const isi = (d.teksLayar || 'TUNGGU DULU').toUpperCase().split(/\s+/).slice(0, 7); const uk = isi.length <= 2 ? 190 : isi.length <= 4 ? 150 : 104; const jeda = Math.min(0.28, env.dur * 0.5 / isi.length), tot = isi.length * uk;
    const akhir = env.ad._i === env.story.adegan.length - (env.story.loop ? 2 : 1); const u = (d.tokoh && d.tokoh[0]) || tokohUtama(env.story); const b = d.benda && d.benda[0]; if (b) bendaSorot(ctx, b, 850, 1560, 0.85, env, 0.25); orang(ctx, env, u, b ? 400 : 540, 2010, 1.25, { pose: akhir ? (lt > env.dur * 0.55 ? 'angkat_bahu' : 'tunjuk_penonton') : 'mikir', ekspresi: akhir ? 'licik' : 'bingung', bicara: akhir });
    isi.forEach((k, i) => { const p = clamp((lt - i * jeda + 0.05) / 0.2, 0, 1); if (p <= 0) return; ctx.save(); ctx.translate(540, 660 - tot / 2 + (i + 0.5) * uk); ctx.rotate((i % 2 ? 1 : -1) * 0.022); const s = lerp(1.6, 1, E.outBack(p)); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, p * 2); const f = T.pas(ctx, k, 900, uk * 1.2, uk, 54, 'tebal'); ctx.font = T.font(f.u, 'tebal'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = f.u * 0.17; ctx.lineJoin = 'round'; ctx.strokeStyle = '#141414'; ctx.strokeText(k, 0, 0); ctx.fillStyle = i === isi.length - 1 ? C.kuning : '#fff'; ctx.fillText(k, 0, 0); ctx.restore(); });
  });

  // 9) wajah besar: warna sinar berganti, benda yang dibicarakan ikut tampil
  V.reaksi = [(ctx, d, env) => {
    L.sinar(ctx, { warna: cerahKe(env) }, env); H.garisAksi(ctx, 540, 1000, env.t, '#141414', 22, 520); const k = ketukan(d, env), sp = (d.tokoh && d.tokoh[0]) || tokohUtama(env.story), tk = (k.tokoh || [])[0] || sp; const b = d.benda && d.benda[0]; if (b) bendaSorot(ctx, b, 240, 930, 0.7, env, 0.2); // kanan dipakai tanda tanya/keringat tokoh
    orang(ctx, env, sp, b ? 640 : 540, 2350, 2.2, { pose: tk.pose || 'panik', ekspresi: tk.ekspresi || 'kaget', bicara: k.bicara === 0 }); const teks = k.teksLayar || d.teksLayar; if (teks) H.stikerTeks(ctx, teks, 540, 470, env.lt - (k.teksLayar ? k.t : 0.05), { ukuran: 160, maxH: 260, warna: '#fff', rot: -0.05 });
  }];

  // 10) lokasi: lebar, setengah badan (dekat), atau berdampingan dengan benda besar
  const lokasiLatar = (ctx, d, env) => { L[d.latar && L[d.latar] ? d.latar : 'jalan_kota'](ctx, d, env); M.lapisWaktu(ctx, d.waktu, env.t); };
  const lokasiSatu = (gaya) => (ctx, d, env, lama) => {
    if ((d.tokoh || []).length > 1) return lama(); const sp = (d.tokoh || [])[0] || tokohUtama(env.story), k = ketukan(d, env), tk = (k.tokoh || [])[0] || sp, b = (d.benda || [])[0], teks = k.teksLayar || d.teksLayar, umur = env.lt - (k.teksLayar ? k.t : 0.1), bc = k.bicara === 0; const balon = k.balon && k.balon.teks;
    if (gaya === 1) { ctx.save(); ctx.translate(540, 1200); ctx.scale(1.5, 1.5); ctx.translate(-540, -1200); lokasiLatar(ctx, d, env); ctx.restore(); ctx.fillStyle = 'rgba(15,20,40,.12)'; ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); if (b) bendaSorot(ctx, b, 230, 1010, 0.74, env); orang(ctx, env, sp, b ? 640 : 540, 2000, 1.6, { pose: tk.pose, ekspresi: tk.ekspresi, bicara: bc }); if (balon) H.balon(ctx, b ? 640 : 540, 740, k.balon.teks, env.lt - (k.t || 0), -1); if (teks) H.stikerTeks(ctx, teks, 540, balon ? 420 : 480, umur, { ukuran: balon ? 96 : 120, maxH: balon ? 170 : 240 }); }
    else { lokasiLatar(ctx, d, env); const kr = benih(env, 'lok') % 2; const x = b ? (kr ? 330 : 750) : 540, xb = kr ? 780 : 300; if (b) bendaSorot(ctx, b, xb, 1190, 1.02, env); orang(ctx, env, sp, x, 1690, 1.16, { pose: tk.pose, ekspresi: tk.ekspresi, bicara: bc, cermin: !!b && !kr }); if (balon) H.balon(ctx, x, 790, k.balon.teks, env.lt - (k.t || 0), kr ? 1 : -1); if (teks) H.stikerTeks(ctx, teks, 540, balon ? 420 : 500, umur, { ukuran: balon ? 96 : 120, maxH: balon ? 170 : 250, rot: 0.03 }); }
  };
  V.lokasi = [null, lokasiSatu(1), lokasiSatu(2)];

  // 11) dialog: berhadapan di tempat yang sama, atau panggilan video layar terbelah
  V.dialog = [null, (ctx, d, env, lama) => {
    if ((d.tokoh || []).length < 2) return lama(); const k = ketukan(d, env), Y = 930; [0, 1].forEach((i) => { const sp = d.tokoh[i], tk = (k.tokoh || [])[i] || sp, bal = k.balon && (k.balon.i || 0) === i, aktif = bal || k.bicara === i; ctx.save(); ctx.beginPath(); ctx.rect(X0, i ? Y : Y0, X1 - X0, i ? Y1 : Y - Y0); ctx.clip(); if (i === 0 && d.latar && L[d.latar]) { ctx.save(); ctx.translate(0, -620); L[d.latar](ctx, d, env); ctx.restore(); ctx.fillStyle = 'rgba(15,20,40,.2)'; ctx.fillRect(X0, Y0, X1 - X0, Y1); } else dasar(ctx, env, warnaKe(env, i), { motif: (benih(env, 'motif') + i * 3) % 6 }); const s = (aktif ? 1.06 : 1) * (i ? 1.26 : 1.04); orang(ctx, env, sp, i ? 740 : 330, (i ? 1930 : 1290) + (aktif ? Math.sin(env.t * 5) * 5 : 0), s, { pose: tk.pose || 'bicara', ekspresi: tk.ekspresi, bicara: k.bicara === i, cermin: i === 1, fase: i * 2 });
      if (k.balon && bal) H.balon(ctx, i ? 330 : 770, i ? 1170 : 620, k.balon.teks, env.lt - (k.t || 0), i ? 1 : -1, { maxW: 350 }); ctx.restore(); });
    ctx.fillStyle = '#fff'; ctx.fillRect(X0, Y - 8, X1 - X0, 16); [[540, C.merah]].forEach(([x, w]) => { G.lingkaran(ctx, x, Y, 62, '#fff'); G.lingkaran(ctx, x, Y, 50, w); ctx.save(); ctx.translate(x, Y); ctx.rotate(2.36); G.isiRR(ctx, -30, -9, 60, 18, 9, '#fff'); G.isiRR(ctx, -32, -9, 20, 28, 7, '#fff'); G.isiRR(ctx, 12, -9, 20, 28, 7, '#fff'); ctx.restore(); });
  }];

  // 12) grafik: garis, atau batang yang tumbuh/menyusut
  V.grafik = [null, (ctx, d, env) => {
    const g = d.grafik || {}, turun = g.arah !== 'naik', w = turun ? C.merah : C.hijau; dasar(ctx, env, W.gelap(warnaKe(env), 0.35)); kartu(ctx, 80, 340, 920, 830, 34, '#FFFDF6'); blok(ctx, g.label || d.judul || 'HARGA', 540, 415, 800, 90, 58, { warna: C.hitam }); const n = 6, r = M.acak(env.ad.seed);
    for (let i = 0; i < n; i++) { const f = i / (n - 1), t = (turun ? lerp(1, 0.16, f * f * 0.4 + f * 0.6) : lerp(0.16, 1, f * f * 0.4 + f * 0.6)) + (i && i < n - 1 ? (r() - 0.5) * 0.12 : 0); const p = E.outBack(clamp((env.lt - i * env.dur * 0.09) / 0.35, 0, 1)), h = 560 * t * p; G.isiRR(ctx, 140 + i * 136, 1110 - h, 104, Math.max(4, h), 14, i === n - 1 ? w : W.campur(w, '#FFFFFF', 0.55)); } G.garis(ctx, [120, 1112, 960, 1112], 8, C.hitam);
    { const nl = g.nilai || (turun ? 'TURUN' : 'NAIK'); const pa = clamp((env.lt - env.dur * 0.42) / 0.3, 0, 1); if (pa > 0) { ctx.save(); ctx.translate(turun ? 720 : 340, 610); const s = lerp(1.7, 1, E.outBack(pa)); ctx.scale(s, s); ctx.rotate(-0.06); T.tulis(ctx, nl, 0, 0, { font: '400 160px "Anton"', warna: w, tepi: '#fff', tepiLebar: 26 }); ctx.restore(); } } orang(ctx, env, (d.tokoh || [])[0] || tokohUtama(env.story), turun ? 780 : 300, 2230, 1.02, { pose: turun ? 'panik' : 'sorak', ekspresi: turun ? 'panik' : 'senang' });
  }];

  // 13) angka: penghitung raksasa, atau layar kalkulator
  V.angka = [null, (ctx, d, env) => {
    const a = d.angka || {}, w = warnaKe(env); dasar(ctx, env, w); const p = E.outC(clamp(env.lt / Math.max(0.6, env.dur * 0.55), 0, 1)), ke = Number(a.ke == null ? 100 : a.ke), v = lerp(Number(a.dari || 0), ke, p), ds = Math.abs(ke) < 10 && !Number.isInteger(ke) ? 1 : 0; const s = (a.awalan || '') + v.toLocaleString('id-ID', { minimumFractionDigits: ds, maximumFractionDigits: ds }) + (a.akhiran || '');
    ctx.save(); if (a.keterangan) { ctx.translate(540, 340); ctx.scale(0.92, 0.92); ctx.translate(-540, -340); } // memberi tempat keterangan, supaya tidak tertindih subtitle
    kartu(ctx, 130, 340, 820, 860, 60, '#2B2F3A'); G.isiRR(ctx, 180, 390, 720, 300, 26, '#CFE8D5'); blok(ctx, a.label || '', 540, 432, 660, 52, 36, { warna: '#3E5A48' }); const f = T.pas(ctx, s, 670, 210, 200, 60, 'judul'); T.tulis(ctx, s, 880, 580, { font: `400 ${f.u}px "Anton"`, warna: '#17301F', rata: 'right' });
    const tb = ['7', '8', '9', ':', '4', '5', '6', 'x', '1', '2', '3', '-', '0', ',', '=', '+'], tekan = p < 1 ? Math.floor(env.t * 9) % 16 : 14; tb.forEach((x, i) => { const cx = 268 + (i % 4) * 182, cy = 770 + Math.floor(i / 4) * 112, on = i === tekan; G.isiRR(ctx, cx - 76, cy - 44 + (on ? 5 : 0), 152, 90, 20, i % 4 === 3 ? C.oranye : on ? '#fff' : '#5D6470'); T.tulis(ctx, x, cx, cy + (on ? 7 : 2), { ukuran: 48, warna: on ? C.hitam : '#fff' }); });
    ctx.restore(); if (a.keterangan) blok(ctx, a.keterangan, 540, 1182, 900, 48, 40, { tepi: '#141414' }); orang(ctx, env, tokohUtama(env.story), 300, 2230, 1.02, { pose: p < 1 ? 'mikir' : 'tepuk_jidat', ekspresi: p < 1 ? 'bingung' : 'kaget' }); if (d.benda && d.benda[0]) bendaSorot(ctx, d.benda[0], 800, 1740, 0.8, env, 0.3);
  }];

  // 14) kerumunan: warga, urutan kostum, dan wajahnya berganti tiap video
  V.kerumunan = [(ctx, d, env, lama) => { if (!d.kostumKerumunan) { const a = ['warga', 'emak', 'ojol', 'mahasiswa', 'netizen', 'pedagang', 'karyawan', 'guru', 'petani', 'crazy_rich'], r = M.acak(benih(env, 'ramai')); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } d.kostumKerumunan = a; } lama(); }];

  // ====================================================================== TEMPLAT BARU
  /** CHAT: grup obrolan. arahan: judul (nama grup), komentar[3-5 pesan pendek]. */
  A.chat = { gambar(ctx, d, env) {
    const lt = env.lt, w = warnaKe(env); ctx.fillStyle = W.terang(w, 0.8); ctx.fillRect(X0, Y0, X1 - X0, Y1 - Y0); ctx.save(); ctx.globalAlpha = 0.09; ctx.fillStyle = w; MOTIF[(benih(env, 'motif') + 1) % 6](ctx, env.t * 0.4); ctx.restore();
    ctx.fillStyle = W.gelap(w, 0.15); ctx.fillRect(X0, Y0, X1 - X0, 725); G.lingkaran(ctx, 150, 386, 52, '#fff'); [[-18, 0], [18, 0]].forEach(([a]) => { G.lingkaran(ctx, 150 + a, 376, 14, w); G.isiRR(ctx, 132 + a, 394, 36, 22, 11, w); }); blok(ctx, d.judul || 'Grup Keluarga', 230, 366, 720, 60, 46, { asli: true, jenis: 'isi', rata: 'left' }); const ms = (d.komentar || ['Halo', 'Jadi?']).slice(0, 5), jeda = Math.max(0.4, (env.dur - 0.4) / ms.length);
    ctx.font = '500 28px Poppins'; ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const n = ms.filter((_, i) => lt > 0.1 + i * jeda).length; ctx.fillText(n < ms.length ? 'seseorang sedang mengetik...' : 'online', 230, 422);
    const nm = ['Budi', 'Mbak Sri', 'Om Joko', 'Dina', 'Pak RT'], wn = ['#C62E3A', '#2F6FED', '#1E8E5A', '#7B3FB3', '#C77700'], hh = 158;
    ms.forEach((m, i) => { const p = E.outBack(clamp((lt - 0.1 - i * jeda) / 0.28, 0, 1)); if (p <= 0) return; const aku = i % 3 === 2, y = 500 + i * hh, lb = 690, x = aku ? 1010 - lb : 70; ctx.save(); ctx.translate(aku ? 1010 : 70, y); ctx.scale(p, p); ctx.translate(aku ? -lb : 0, 0); kartu(ctx, 0, 0, lb, hh - 22, 26, aku ? '#D8F8C6' : '#fff'); if (!aku) { ctx.font = '700 26px Poppins'; ctx.fillStyle = wn[(i + benih(env, 'nm')) % 5]; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(nm[(i + benih(env, 'nm')) % 5], 30, 30); } blok(ctx, m, 30, aku ? 68 : 84, lb - 60, aku ? 110 : 84, 42, { asli: true, jenis: 'isi', rata: 'left', warna: C.hitam }); ctx.restore(); });
    orang(ctx, env, tokohUtama(env.story), 540, 2260, 1.0, { pose: 'pegang_hp', ekspresi: lt > env.dur * 0.6 ? 'lelah' : 'bingung' });
  }, atas: 330 };
  /** KALENDER: lembar tanggal tersobek. arahan: kalender{bulan:"DESEMBER 2026", dari:1, ke:31, keterangan}. */
  A.kalender = { gambar(ctx, d, env) {
    const k = d.kalender || {}, w = warnaKe(env); dasar(ctx, env, w); const dari = k.dari || 1, ke = k.ke || 31; const p = E.inOutS(clamp((env.lt - 0.15) / Math.max(0.8, env.dur * 0.6), 0, 1)), v = lerp(dari, ke, p), kini = Math.round(v), f = ke === dari ? 0 : Math.abs(v - Math.floor(v)); const x = 210, y = 380, lb = 660, t = 740;
    kartu(ctx, x, y, lb, t, 30, '#fff'); G.isiRR(ctx, x, y, lb, 180, 30, C.merah); ctx.fillStyle = C.merah; ctx.fillRect(x, y + 130, lb, 50); for (const a of [150, 510]) { G.lingkaran(ctx, x + a, y + 10, 24, '#fff'); G.isiRR(ctx, x + a - 9, y - 46, 18, 70, 9, '#3A3F4B'); } blok(ctx, k.bulan || 'BULAN INI', 540, y + 104, 600, 90, 62); T.tulis(ctx, String(kini), 540, y + 460, { warna: C.hitam, font: '400 440px "Anton"' });
    if (p > 0 && p < 1) { ctx.save(); ctx.translate(540 + f * 420, y + 460 + f * 700); ctx.rotate(f * 0.9); ctx.globalAlpha = 1 - f; kartu(ctx, -300, -240, 600, 480, 12, '#FFFDF6'); ctx.restore(); }
    if (k.keterangan) { ctx.save(); ctx.globalAlpha = clamp((env.lt - 0.3) / 0.3, 0, 1); blok(ctx, k.keterangan, 540, 1210, 900, 110, 56, { tepi: '#141414' }); ctx.restore(); } orang(ctx, env, (d.tokoh && d.tokoh[0]) || tokohUtama(env.story), benih(env, 'kal') % 2 ? 780 : 300, 2230, 1.02, { pose: p < 1 ? 'mikir' : 'panik', ekspresi: p < 1 ? 'bingung' : 'kaget' });
  }, atas: 345 };
  /** TIMBANGAN: mana yang lebih berat. arahan: kiri{judul, benda}, kanan{judul, benda}, berat:"kiri"|"kanan". */
  A.timbangan = { gambar(ctx, d, env) {
    const a = d.kiri || {}, b = d.kanan || {}, w = warnaKe(env); dasar(ctx, env, w); const arah = d.berat === 'kiri' ? -1 : 1; const s = clamp((env.lt - Math.max(0.4, env.dur * 0.3)) / 0.9, 0, 1), sud = arah * 0.27 * (s <= 0 ? 0 : M.pegas(s * 1.4, 1.1, 3)); const px = 540, py = 520;
    G.garis(ctx, [px, py, px, 1230], 30, '#E9D8A6'); G.isiRR(ctx, px - 170, 1210, 340, 46, 18, '#C9A227'); G.lingkaran(ctx, px, py, 34, '#C9A227'); const uj = (k) => [px + Math.cos(sud) * 300 * k, py + Math.sin(sud) * 300 * k]; const [lx, ly] = uj(-1), [rx, ry] = uj(1); G.garis(ctx, [lx, ly, rx, ry], 24, '#E9D8A6');
    [[a, lx, ly, C.biruMuda], [b, rx, ry, C.kuning]].forEach(([q, x, y, wr]) => { const yb = y + 420; G.garis(ctx, [x, y, x - 140, yb], 6, '#fff'); G.garis(ctx, [x, y, x + 140, yb], 6, '#fff'); if (q.benda) benda(ctx, q.benda, x, yb - 4, 0.8, env); ctx.beginPath(); ctx.moveTo(x - 170, yb); ctx.quadraticCurveTo(x, yb + 100, x + 170, yb); ctx.closePath(); ctx.fillStyle = '#C9A227'; ctx.fill(); T.pil(ctx, (q.judul || '').toUpperCase() || '?', clamp(x, 230, 850), yb + 110, { ukuran: (q.judul || '').length > 12 ? 32 : 40, latar: wr, jenis: 'tebal', pad: 24 }); });
    blok(ctx, d.judul, 540, 395, 900, 120, 62, { tepi: '#141414' }); orang(ctx, env, (d.tokoh && d.tokoh[0]) || tokohUtama(env.story), 540, 2250, 1.0, { pose: s > 0.4 ? 'tepuk_jidat' : 'mikir', ekspresi: s > 0.4 ? 'lelah' : 'bingung' });
  }, atas: 340 };

  // ====================================================================== LATAR BARU
  const lantaiRata = (ctx, w1, w2) => { ctx.fillStyle = G.gradLinear(ctx, 0, LANTAI, 0, Y1, [[0, w1], [1, w2]]); ctx.fillRect(X0, LANTAI, X1 - X0, Y1 - LANTAI); };
  L.kamar = (ctx, d, env) => { ctx.fillStyle = '#C9D7C0'; ctx.fillRect(X0, Y0, X1 - X0, LANTAI - Y0); for (let x = X0; x < X1; x += 90) { ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(x, Y0, 40, LANTAI - Y0); } G.isiRR(ctx, 690, 560, 300, 360, 10, '#7A5A3C'); G.isiRR(ctx, 712, 582, 256, 316, 4, '#9AD0EE'); G.isiRR(ctx, 834, 582, 12, 316, 0, '#7A5A3C'); for (const [x, y, w] of [[110, 620, '#E4572E'], [280, 690, '#2E86AB'], [150, 830, '#F3A712']]) { ctx.save(); ctx.translate(x + 70, y + 60); ctx.rotate((x % 7 - 3) * 0.02); G.isiRR(ctx, -70, -60, 140, 170, 4, w); G.isiRR(ctx, -50, -40, 100, 60, 4, 'rgba(255,255,255,.5)'); ctx.restore(); }
    G.isiRR(ctx, -200, 1250, 720, 320, 24, '#8A5A3C'); G.isiRR(ctx, -190, 1290, 700, 190, 40, '#5C80BC'); G.isiRR(ctx, -170, 1210, 230, 120, 40, '#F7F3E8'); G.isiRR(ctx, 760, 1180, 330, 26, 6, '#6E4428'); G.isiRR(ctx, 780, 1206, 24, 360, 4, '#6E4428'); G.isiRR(ctx, 1040, 1206, 24, 360, 4, '#6E4428'); M.BENDA.laptop(ctx, 920, 1182, 0.62, env); lantaiRata(ctx, '#B98B5E', '#8F6844'); G.elips(ctx, 560, 1740, 420, 90, '#D9646A'); };
  L.minimarket = (ctx, d, env) => { ctx.fillStyle = '#EAF2F5'; ctx.fillRect(X0, Y0, X1 - X0, LANTAI - Y0); G.isiRR(ctx, X0, 300, 1600, 130, 0, '#E63946'); G.isiRR(ctx, X0, 430, 1600, 26, 0, '#FFC93C'); T.tulis(ctx, 'MINIMARKET SEBELAH', 540, 368, { ukuran: 62 }); const r = M.acak(31), w = ['#E63946', '#F4A261', '#2A9D8F', '#457B9D', '#FFC93C', '#8AB17D', '#B56576'];
    for (let k = 0; k < 4; k++) { const y = 660 + k * 215; G.isiRR(ctx, X0, y, 1600, 22, 4, '#9AA7B2'); for (let x = X0 + 10; x < X1 - 60;) { const lb = 40 + r() * 44, tt = 80 + r() * 86; G.isiRR(ctx, x, y - tt, lb, tt, 8, w[Math.floor(r() * 7)]); G.isiRR(ctx, x + 6, y - tt * 0.62, lb - 12, tt * 0.26, 3, 'rgba(255,255,255,.7)'); x += lb + 8; } for (let x = X0 + 60; x < X1; x += 230) G.isiRR(ctx, x, y + 2, 84, 34, 4, '#FFF4E0'); } lantaiRata(ctx, '#D7DEE3', '#AAB5BD'); ctx.save(); ctx.globalAlpha = 0.4; for (let x = X0; x < X1; x += 180) G.garis(ctx, [x, LANTAI, x + (x - 540) * 0.5, Y1], 4, '#fff'); ctx.restore(); };
  L.stadion = (ctx, d, env) => { ctx.fillStyle = G.gradLinear(ctx, 0, Y0, 0, 900, [[0, '#12224A'], [1, '#3C5FA8']]); ctx.fillRect(X0, Y0, X1 - X0, 1300); for (const x of [40, 1040]) { G.garis(ctx, [x, 330, x, 900], 16, '#2B2F3A'); G.isiRR(ctx, x - 110, 270, 220, 110, 10, '#2B2F3A'); for (let i = 0; i < 6; i++) G.lingkaran(ctx, x - 74 + (i % 3) * 74, 300 + Math.floor(i / 3) * 50, 18, '#FFF7D1'); } const r = M.acak(12); for (let b = 0; b < 6; b++) { const y = 800 + b * 88; ctx.fillStyle = b % 2 ? '#2D3E6B' : '#34487C'; ctx.fillRect(X0, y, X1 - X0, 90); for (let i = 0; i < 28; i++) { const lp = Math.abs(Math.sin(env.t * 4 + i + b * 2)) * 10; G.lingkaran(ctx, X0 + i * 58 + (b % 2) * 28, y + 34 - lp, 17, ['#E0A66E', '#C98A55', '#A86B3C'][Math.floor(r() * 3)]); G.isiRR(ctx, X0 - 20 + i * 58 + (b % 2) * 28, y + 50 - lp, 40, 40, 10, ['#E63946', '#fff', '#2A9D8F', '#FFC93C', '#457B9D'][Math.floor(r() * 5)]); } }
    G.isiRR(ctx, X0, 1320, 1600, 90, 0, '#F4F4F4'); T.tulis(ctx, 'AYO   •   SEMANGAT   •   JANGAN PULANG DULU', 540, 1366, { ukuran: 36, warna: '#C62E3A' }); for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#3E9B4F' : '#48AB5B'; ctx.fillRect(X0, 1410 + i * 100, X1 - X0, 100); } G.garis(ctx, [X0, 1480, X1, 1480], 10, '#fff'); };
  L.kantor = (ctx, d, env) => { ctx.fillStyle = '#DCE3EA'; ctx.fillRect(X0, Y0, X1 - X0, LANTAI - Y0); for (let i = 0; i < 4; i++) { const x = -120 + i * 330; G.isiRR(ctx, x, 480, 280, 420, 6, '#A7D3EE'); ctx.fillStyle = '#8FB4D0'; for (let k = 0; k < 4; k++) ctx.fillRect(x + 12 + k * 66, 900 - 120 - (k * 53) % 150, 54, 120 + (k * 53) % 150); for (let y = 480; y < 640; y += 22) G.isiRR(ctx, x, y, 280, 10, 2, 'rgba(255,255,255,.8)'); } for (const x of [-60, 640]) { G.isiRR(ctx, x, 1130, 480, 200, 8, '#7C8DA6'); G.isiRR(ctx, x - 20, 1330, 520, 26, 4, '#B98B5E'); G.isiRR(ctx, x, 1356, 20, 210, 2, '#6E4428'); G.isiRR(ctx, x + 460, 1356, 20, 210, 2, '#6E4428'); G.isiRR(ctx, x + 130, 1170, 210, 130, 8, '#1E1E24'); G.isiRR(ctx, x + 142, 1182, 186, 106, 4, '#8ECAE6'); G.isiRR(ctx, x + 215, 1300, 40, 32, 2, '#1E1E24'); G.isiRR(ctx, x + 40, 1290, 60, 40, 4, '#FFF4E0'); G.isiRR(ctx, x + 380, 1150, 44, 44, 2, '#FFE066'); } lantaiRata(ctx, '#8392A6', '#5E6B7D'); };
  L.stasiun = (ctx, d, env) => { ctx.fillStyle = '#E8DFCF'; ctx.fillRect(X0, Y0, X1 - X0, LANTAI - Y0); ctx.fillStyle = '#4A5568'; ctx.beginPath(); ctx.moveTo(X0, 420); ctx.lineTo(540, 300); ctx.lineTo(X1, 420); ctx.lineTo(X1, 480); ctx.lineTo(540, 366); ctx.lineTo(X0, 480); ctx.closePath(); ctx.fill(); const g = (env.t * 60) % 40; G.isiRR(ctx, X0, 760, 1600, 560, 0, '#F4F6F8'); G.isiRR(ctx, X0, 1140, 1600, 70, 0, '#E4572E'); for (let i = 0; i < 6; i++) { const x = -240 + i * 280; if (i % 3 === 2) { G.isiRR(ctx, x, 840, 180, 480, 10, '#C9D2DB'); G.garis(ctx, [x + 90, 850, x + 90, 1310], 5, '#8A94A6'); } else { G.isiRR(ctx, x, 860, 220, 200, 20, '#2B3A55'); G.isiRR(ctx, x + 20 + g * 0.5, 880, 60, 160, 10, 'rgba(255,255,255,.12)'); } } for (const x of [60, 1020]) G.isiRR(ctx, x - 24, 440, 48, 1130, 6, '#6B7688'); G.isiRR(ctx, 290, 540, 500, 130, 14, '#1B2A4A'); T.tulis(ctx, 'PERON 1  •  TELAT', 540, 607, { ukuran: 42, warna: '#FFC93C' }); lantaiRata(ctx, '#B9BFC7', '#868E99'); G.isiRR(ctx, X0, LANTAI + 10, 1600, 26, 0, '#FFC93C'); };
  M.DAFTAR_LATAR = (M.DAFTAR_LATAR || []).concat(['kamar', 'minimarket', 'stadion', 'kantor', 'stasiun'].filter((x) => !(M.DAFTAR_LATAR || []).includes(x)));

  // ====================================================================== PASANG: hanya bila story.profil satir
  const ATAS = { podium: 340, banding: 335, daftar: 340, headline: 345, hp_komentar: 335, kutipan: 340, teks: 300, reaksi: 340, lokasi: 400, dialog: 480, studio_berita: 300, kerumunan: 480, grafik: 300, angka: 540 };
  Object.keys(V).filter((k) => k[0] !== '_').forEach((nama) => {
    const lama = A[nama].gambar, layarLama = A[nama].layar, fokusLama = A[nama].fokus; const daftar = V[nama];
    A[nama].gambar = function (ctx, d, env) { if (!satir(env)) return lama(ctx, d, env); const v = nama === 'hp_komentar' && env.ad._i === 0 ? daftar[1] : daftar[(ragam(env, nama, daftar.length) + (env.ad._ke || 0)) % daftar.length]; return v ? v(ctx, d, env, () => lama(ctx, d, env)) : lama(ctx, d, env); };
    A[nama].ragam = daftar.length;
    if (fokusLama) A[nama].fokus = function (env, d) { const asli = nama === 'dialog' && ragam(env, nama, daftar.length) + (env.ad._ke || 0) & 1; return satir(env) && (nama !== 'dialog' || asli) ? { x: 540, y: 960, s: 1 } : fokusLama(env, d); }; if (layarLama) A[nama].layar = layarLama;
  });
  Object.entries(ATAS).forEach(([k, y]) => { if (A[k]) A[k].atas = y; });
  // latar polos/angka/grafik lama ikut tema
  const polosLama = L.polos; L.polos = function (ctx, d, env) { if (!satir(env) || !env.ad) return polosLama(ctx, d, env); dasar(ctx, env, warnaKe(env)); };
  M.SUBTITLE_SATIR = (ad, story) => (ad && ad.templat === 'banding' && ragam({ story }, 'banding', 2) === 0 ? 1395 : null);
  M.DAFTAR_ADEGAN = Object.keys(A);
  if (typeof module === 'object' && module.exports) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
