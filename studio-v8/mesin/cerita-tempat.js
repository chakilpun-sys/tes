/**
 * Studio v8 — mesin/cerita-tempat.js : tempat untuk SATIR CERITA yang disusun dari potongan umum (mesin/cerita-umum.js).
 * Tiap tempat: latar(c, q) di belakang tokoh, depan(c, q) di depan tokoh (meja, selimut), dan letak yang boleh disebut naskah:
 *   titik  = tempat menaruh barang { x, y (alas barang), lebar, maks, s (skala), depan (digambar sesudah tokoh), tx (tokoh berdiri di sini saat mendekat) }
 *   wadah  = yang bisa dibuka/ditutup; isinya = titik bernama sama dan hanya terlihat saat terbuka
 *   tokoh  = x berdiri biasa; duduk/rebah = letak pinggul bila tempat itu punya kursi atau kasur; orang = letak orang lain
 * Aturan tata letak (dari contoh Sabun): tokoh di kiri, yang dilihatnya di kanan, jadi layar HP dan papan tidak pernah menutupi mukanya.
 * q = { t, u (waktu ayunan, bersambung di video berulang), langit:[atas, bawah], malam 0..1, buka(nama) 0..1, nama, isi, duduk 0..1, rebah 0..1, hujan 0..1 }
 */
(function (root) {
  'use strict';
  const M = root.MESIN, G = M.g, T = M.teks, W = M.warna, A = M.ALAT_CERITA, { R, O, poli, di, X0, X1, rak, LATAR } = A, { lerp } = M;
  const L = (c, p, w, f) => G.garis(c, p, w, f), LB = X1 - X0;
  const teks = (c, s, x, y, u, f, o = {}) => T.tulis(c, s, x, y, { ukuran: u, warna: f, ...o });
  /** tulisan yang mengecil sendiri supaya muat di lebarnya */
  const muat = (c, s, x, y, w, u, f, o) => { c.font = T.font(u, 'tebal'); const l = c.measureText(s).width; teks(c, s, x, y, l > w ? Math.floor(u * w / l) : u, f, o); };

  // ------------------------------------------------------------ alat bersama
  function langit(c, q, y1, x0 = X0, x1 = X1) {
    c.fillStyle = G.gradLinear(c, 0, -100, 0, y1, [[0, q.langit[0]], [1, q.langit[1]]]); c.fillRect(x0, -300, x1 - x0, y1 + 300);
    if (q.malam < 0.95) { c.save(); c.globalAlpha = (1 - q.malam) * (1 - 0.35 * q.hujan); const f = q.hujan > 0.3 ? '#B9C7D3' : '#fff'; for (const [x, y, s] of [[190, 340, 1], [880, 270, 0.85], [560, 520, 0.6]]) { const k = x + Math.sin(q.u * 0.25 + x) * 14; O(c, k, y, 90 * s, 34 * s, f); O(c, k + 50 * s, y - 24 * s, 56 * s, 34 * s, f); O(c, k - 34 * s, y - 14 * s, 46 * s, 28 * s, f); } c.restore(); }
  }
  /** malam di luar rumah: semuanya meredup, lalu bintang, bulan, dan cahaya lampu di (x, y) */
  function malamLuar(c, q, x, y, r = 420) {
    if (q.malam < 0.02) return; c.fillStyle = `rgba(16,22,60,${0.42 * q.malam})`; c.fillRect(X0, -300, LB, 2500); const n = M.acak(77); c.save();
    for (let i = 0; i < 30; i++) { const a = X0 + n() * LB, b = -100 + n() * 540, k = 0.35 + 0.5 * n(); c.globalAlpha = q.malam * k * (0.75 + 0.25 * Math.sin(q.u * 2 + i)); O(c, a, b, 3.2, 3.2, '#fff'); } c.globalAlpha = q.malam; O(c, 880, 330, 62, 62, '#FFF3C4'); O(c, 858, 316, 13, 11, '#EADCA0'); O(c, 900, 350, 9, 8, '#EADCA0'); c.restore();
    if (x != null) { c.fillStyle = G.gradRadial(c, x, y, 20, r, [[0, `rgba(255,218,145,${0.45 * q.malam})`], [1, 'rgba(255,218,145,0)']]); c.fillRect(X0, -300, LB, 2500); }
  }
  function jendela(c, q, x, y, w, h, tirai) {
    R(c, x - 16, y - 16, w + 32, h + 32, 12, '#fff'); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = G.gradLinear(c, 0, y, 0, y + h, [[0, q.langit[0]], [1, q.langit[1]]]); c.fillRect(x, y, w, h);
    if (q.malam > 0.05) { c.globalAlpha = q.malam; O(c, x + w * 0.7, y + h * 0.3, 26, 26, '#FFF3C4'); for (const [a, b] of [[0.2, 0.2], [0.42, 0.5], [0.16, 0.66], [0.84, 0.72]]) O(c, x + w * a, y + h * b, 4, 4, '#fff'); c.globalAlpha = 1; }
    if (q.malam < 0.95) { c.globalAlpha = 1 - q.malam; O(c, x + w * 0.34 + Math.sin(q.u * 0.3) * 8, y + h * 0.4, w * 0.16, h * 0.07, '#fff'); O(c, x + w * 0.44 + Math.sin(q.u * 0.3) * 8, y + h * 0.35, w * 0.12, h * 0.07, '#fff'); c.globalAlpha = 1; }
    if (q.hujan > 0.02) hujan(c, q, 0.8, x, x + w, y, y + h); c.restore(); R(c, x + w / 2 - 6, y, 12, h, 0, '#fff'); R(c, x, y + h / 2 - 6, w, 12, 0, '#fff'); R(c, x - 28, y + h + 12, w + 56, 20, 6, '#E8ECF1');
    if (tirai) for (const s of [-1, 1]) { const a = s < 0 ? x - 34 : x + w + 34; c.beginPath(); c.moveTo(a, y - 26); c.lineTo(a - s * w * 0.3, y - 26); c.quadraticCurveTo(a - s * w * 0.26, y + h * 0.5, a - s * w * 0.06, y + h * 0.72); c.lineTo(a - s * w * 0.12, y + h + 26); c.lineTo(a, y + h + 26); c.closePath(); c.fillStyle = tirai; c.fill(); }
    if (tirai) R(c, x - 54, y - 40, w + 108, 14, 7, '#8A5A33');
  }
  function hujan(c, q, k = 1, xa = X0, xb = X1, ya = -300, yb = 1900) {
    const r = M.acak(5), n = Math.round((xb - xa) * (yb - ya) / 22000); c.save(); c.globalAlpha = 0.6 * q.hujan * k; for (let i = 0; i < n; i++) { const x = xa + r() * (xb - xa), v = 1500 + r() * 500, y = ya + (r() * (yb - ya) + q.t * v) % (yb - ya); L(c, [x, y, x - 9, y + 44], 4, '#CFE6F7'); } c.restore();
  }
  const dinding = (c, f, garis) => { c.fillStyle = f; c.fillRect(X0, -300, LB, 1850); if (garis) { c.save(); c.globalAlpha = 0.5; for (let x = X0; x < X1; x += 90) R(c, x, -300, 44, 1800, 0, garis); c.restore(); } };
  const lantai = (c, a, b, y) => { A.lantai(c, a, b, y); }, plint = (c, f) => R(c, X0, 1466, LB, 26, 0, f);
  /** malam di dalam rumah: ruangannya meredup, tokohnya tidak */
  const redup = (c, q, x, y) => { if (q.malam < 0.02) return; c.fillStyle = `rgba(20,24,66,${0.36 * q.malam})`; c.fillRect(X0, -300, LB, 2500); if (x != null) { c.fillStyle = G.gradRadial(c, x, y, 20, 460, [[0, `rgba(255,214,140,${0.5 * q.malam})`], [1, 'rgba(255,214,140,0)']]); c.fillRect(X0, -300, LB, 2500); } };
  /** warna perabot yang digambar sesudah ruangan diredupkan */
  const gelap = (f, q) => (q.malam < 0.02 ? f : W.campur(f, '#141842', 0.36 * q.malam));
  const bingkai = (c, x, y, w, h, f, isi) => { R(c, x, y, w, h, 6, f); R(c, x + 10, y + 10, w - 20, h - 20, 3, '#fff'); isi(x + w / 2, y + h / 2); };
  const lampuMeja = (c, x, y, q) => { R(c, x - 26, y - 12, 52, 12, 6, '#5E6C79'); R(c, x - 5, y - 74, 10, 66, 3, '#5E6C79'); poli(c, [[x - 26, y - 128], [x + 26, y - 128], [x + 42, y - 68], [x - 42, y - 68]], q.malam > 0.4 && !q.gelap ? '#FFE08A' : '#F6C89B'); };
  const potDaun = (c, x, y, s) => M.gambarBarangCerita(c, 'tanaman', x, y, s);
  /** daun pintu yang berputar di engselnya: hx = engsel, arah -1 = daun ke kiri saat tertutup */
  const daunPintu = (c, hx, y0, y1, w, p, arah, f, hias) => { const a = p * 1.82, ex = hx + arah * w * Math.cos(a), dy = Math.sin(a) * 30; poli(c, [[hx, y0], [ex, y0 - dy], [ex, y1 + dy], [hx, y1]], p > 0.5 ? W.gelap(f, 0.14) : W.gelap(f, 0.1 * p)); if (hias && p < 0.5) hias(ex, dy); };
  /** meja di depan tokoh yang duduk: bagian depannya tertutup sampai bawah; barang ditaruh di atasnya. taplak = warna kain, kalau kosong papan kayu */
  const mejaDepan = (c, q, a, b, y, taplak) => {
    if (taplak) { R(c, 0, y + 20, 1080, 360, 8, gelap(taplak, q)); for (let i = 0; i < 10; i++) { c.save(); c.globalAlpha = 0.5; R(c, 40 + i * 108, y + 30, 36, 340, 0, '#fff'); c.restore(); } for (let i = 0; i < 12; i++) O(c, 45 + i * 90, y + 378, 46, 22, gelap(i % 2 ? taplak : W.terang(taplak, 0.45), q)); R(c, -30, y, 1140, 40, 12, gelap('#fff', q)); return; }
    R(c, 6, y + 30, 1068, 350, 0, gelap(b, q)); R(c, 6, y + 30, 1068, 22, 0, 'rgba(0,0,0,.12)'); for (let i = 0; i < 4; i++) R(c, 40 + i * 258, y + 78, 226, 270, 10, gelap(W.gelap(b, 0.08), q)); R(c, -30, y, 1140, 42, 12, gelap(a, q));
  };

  const KAMAR = '#E6DDF2', TP = {};
  // ------------------------------------------------------------ kamar: kasur
  TP.kamar = {
    dalam: true, tokoh: { x: 420 }, duduk: { x: 300, y: 1268, kaki: 'selimut' }, rebah: { x: 612, y: 1236 },
    titik: { meja_kecil: { x: 955, y: 1182, lebar: 230, maks: 2, s: 0.85, tx: 650 }, laci: { x: 955, y: 1322, lebar: 170, maks: 5, s: 0.8, tx: 650, sesak: true }, kasur: { x: 620, y: 1220, lebar: 330, maks: 3, depan: true, tx: 420 }, lantai: { x: 700, y: 1650, lebar: 620, maks: 5, depan: true, tx: 420 }, dinding: { x: 420, y: 760, lebar: 150, maks: 1, tx: 420 } },
    wadah: { laci: { x: 955, y: 1260 } },
    latar(c, q) {
      dinding(c, KAMAR, '#EFE8F7'); plint(c, '#C9BBDD'); lantai(c, '#D8B48C', '#C49E74', 1490); jendela(c, q, 690, 440, 270, 270, '#8FB8E8');
      bingkai(c, 90, 470, 150, 190, '#FFC93C', (x, y) => { O(c, x, y + 10, 40, 40, '#7FB8FF'); G.bintang(c, x, y + 10, 30, 13, 5); c.fillStyle = '#fff'; c.fill(); });
      O(c, 480, 1740, 470, 86, '#F2A6B4'); O(c, 480, 1740, 390, 66, '#F7C2CB');
      // kasur menghadap kanan: papan kepala di kiri
      R(c, -90, 1010, 110, 520, 20, '#8A5A33'); R(c, -60, 1290, 880, 200, 14, '#A87344'); R(c, 790, 1200, 40, 330, 10, '#8A5A33'); R(c, -20, 1222, 820, 120, 28, '#F7F4EF');
      c.save(); c.translate(lerp(120, 178, q.rebah), lerp(1176, 1196, q.rebah)); c.rotate(lerp(-0.3, 0, q.rebah)); R(c, -92, -58, 184, 116, 40, '#fff'); R(c, -92, 18, 184, 40, 26, '#EAE6F2'); c.restore();
      if (q.kosong) { R(c, 190, 1206, 616, 190, 34, '#5B8DEF'); R(c, 190, 1206, 616, 40, 20, '#8FB1F5'); }
      laci(c, q); redup(c, q, 1020, 1090); lampuMeja(c, 1020, 1182, q);
    },
    /** selimut menutupi kaki; menggunduk mengikuti badan */
    depan(c, q) {
      if (q.kosong) return; const a = q.rebah, x0 = lerp(196, 400, a), y0 = lerp(1226, 1130, a); c.beginPath(); c.moveTo(x0, y0 + 18); c.quadraticCurveTo(lerp(330, 520, a), lerp(1150, 1086, a), lerp(520, 640, a), lerp(1186, 1112, a)); c.quadraticCurveTo(lerp(640, 720, a), 1160, 780, 1206); c.quadraticCurveTo(812, 1220, 806, 1280); c.lineTo(806, 1380); c.quadraticCurveTo(806, 1398, 780, 1398); c.lineTo(x0 + 20, 1398); c.quadraticCurveTo(x0 - 26, 1330, x0, y0 + 18); c.closePath(); c.fillStyle = gelap('#5B8DEF', q); c.fill();
      c.save(); c.clip(); L(c, [x0 - 10, y0 + 30, x0 + 26, 1400], 62, gelap('#8FB1F5', q)); c.globalAlpha = 0.35; for (const [x, y] of [[430, 1290], [560, 1340], [660, 1270], [740, 1350], [500, 1240], [620, 1210]]) O(c, x + a * 40, y, 12, 12, '#fff'); c.restore();
    }
  };
  /** lemari laci pendek di kanan; laci atas bisa ditarik */
  function laci(c, q) {
    const p = q.buka('laci'); R(c, 838, 1182, 234, 24, 8, '#C98F56'); R(c, 850, 1206, 210, 284, 6, '#B57B45'); for (const y of [1312, 1402]) { R(c, 862, y, 186, 80, 6, '#C98F56'); O(c, 955, y + 40, 11, 11, '#F2D9A8'); }
    if (p < 0.03) { R(c, 862, 1218, 186, 84, 6, '#C98F56'); O(c, 955, 1260, 11, 11, '#F2D9A8'); } else { R(c, 862, 1218, 186, 84, 6, '#5A3818'); }
  }
  /** daun laci terbuka, digambar sesudah isinya supaya barang terlihat berada di dalam */
  const laciDepan = (c, q) => { const p = q.buka('laci'); if (p < 0.03) return; const d = 34 * p; R(c, 862 - d * 0.5, 1296 - 78 * (1 - p), 186 + d, 84, 8, gelap('#D9A066', q)); O(c, 955, 1338 - 78 * (1 - p), 13, 13, '#F2D9A8'); };
  TP.kamar.tutupIsi = laciDepan;

  // ------------------------------------------------------------ kamar: sudut lemari baju dan kursi
  TP.lemari = {
    dalam: true, tokoh: { x: 420 },
    titik: { kursi: { x: 130, y: 1336, lebar: 150, maks: 7, s: 0.95, tumpuk: 1, tx: 420 }, lemari: { x: 815, y: 1300, lebar: 330, maks: 8, s: 0.62, baris: 4, naik: 128, tx: 480 }, lantai: { x: 690, y: 1650, lebar: 640, maks: 5, depan: true, tx: 420 }, dinding: { x: 420, y: 700, lebar: 150, maks: 1, tx: 420 } },
    wadah: { lemari: { x: 815, y: 1000 } },
    latar(c, q) {
      dinding(c, KAMAR, '#EFE8F7'); plint(c, '#C9BBDD'); lantai(c, '#D8B48C', '#C49E74', 1490); R(c, 40, 460, 190, 400, 20, '#C98F56'); R(c, 56, 476, 158, 368, 12, '#D6EDF7'); L(c, [84, 620, 150, 520], 10, 'rgba(255,255,255,.8)'); L(c, [84, 680, 178, 540], 8, 'rgba(255,255,255,.6)');
      R(c, 612, 560, 406, 940, 14, '#8A5A33'); R(c, 630, 580, 370, 880, 6, '#5A3818'); const p = q.buka('lemari');
      if (p > 0.02) { R(c, 630, 640, 370, 12, 0, '#C9A227'); for (let i = 0; i < 6; i++) { const f = ['#F25F5C', '#7FB8E8', '#2A9D8F', '#F6C23E', '#7B5CFF', '#E8ECF1'][i], x = 668 + i * 59; L(c, [x, 640, x, 664], 5, '#AEB7C4'); poli(c, [[x - 27, 690], [x, 662], [x + 27, 690], [x + 24, 900], [x - 24, 900]], f); L(c, [x, 700, x, 890], 3, W.gelap(f, 0.2)); } for (const y of [1000, 1172, 1300]) if (y !== 1000) R(c, 630, y, 370, 14, 0, '#A87344'); }
      redup(c, q, 420, 500);
    },
    tutupIsi(c, q) { const p = q.buka('lemari'); for (const s of [-1, 1]) daunPintu(c, s < 0 ? 628 : 1002, 576, 1464, 187, p, -s, gelap('#C98F56', q), (ex) => { R(c, s < 0 ? ex - 30 : ex + 14, 1000, 16, 90, 8, '#F2D9A8'); }); },
    kursi: (c) => M.gambarBarangCerita(c, 'kursi', 130, 1502, 1)
  };
  // ------------------------------------------------------------ meja kerja, tokoh duduk di belakangnya
  TP.meja = {
    dalam: true, tokoh: { x: 330 }, duduk: { x: 330, turun: 64, kaki: 'hilang' }, mulaiDuduk: true,
    titik: { meja: { x: 770, y: 1236, lebar: 420, maks: 4, depan: true, tx: 330 }, laptop: { x: 330, y: 1236, lebar: 10, maks: 1, depan: true, tx: 330 }, dinding: { x: 660, y: 760, lebar: 240, maks: 2, s: 1.1, tx: 330 }, lantai: { x: 700, y: 1660, lebar: 560, maks: 4, depan: true, tx: 330 } },
    latar(c, q) {
      dinding(c, '#DCEBE6', '#E6F1ED'); plint(c, '#B4CFC6'); lantai(c, '#D8B48C', '#C49E74', 1490); jendela(c, q, 90, 420, 250, 250, '#F2A97E');
      if (!q.pakai('dinding')) { R(c, 560, 860, 440, 22, 5, '#A87344'); for (const [x, w, h, f] of [[590, 30, 120, '#E63946'], [624, 26, 104, '#F4A261'], [654, 34, 128, '#2A9D8F'], [692, 26, 96, '#457B9D'], [722, 30, 116, '#7B5CFF']]) { R(c, x, 860 - h, w, h, 4, f); R(c, x + 6, 860 - h + 14, w - 12, 10, 2, 'rgba(255,255,255,.7)'); } potDaun(c, 890, 860, 0.62); } redup(c, q, 985, 1130);
    },
    depan(c, q) { mejaDepan(c, q, '#C98F56', '#B57B45', 1236); lampuMeja(c, 1020, 1238, q); if (!q.pakai('laptop')) di(c, 330, 1238, 1, 0, () => { R(c, -112, -112, 224, 104, 12, '#4A5763'); R(c, -102, -102, 204, 90, 7, '#5E6C79'); O(c, 0, -58, 13, 13, '#AEB7C4'); R(c, -134, -12, 268, 14, 7, '#8D99A6'); }); }
  };
  // ------------------------------------------------------------ ruang tamu
  TP.ruang_tamu = {
    dalam: true, tokoh: { x: 330 }, duduk: { x: 270, turun: 104, kaki: 'tekuk' },
    titik: { meja: { x: 690, y: 1296, lebar: 250, maks: 3, s: 0.9, depan: true, tx: 420 }, sofa: { x: 470, y: 1424, lebar: 120, maks: 1, s: 0.95, tx: 300 }, dinding: { x: 480, y: 856, lebar: 170, maks: 1, tx: 330 }, lantai: { x: 700, y: 1660, lebar: 620, maks: 5, depan: true, tx: 330 }, rak_tv: { x: 990, y: 1190, lebar: 90, maks: 1, s: 0.8, tx: 640 } },
    wadah: { tv: { x: 850, y: 960 } },
    latar(c, q) {
      dinding(c, '#F6E7CF', '#FAEFDD'); plint(c, '#DDC49C'); lantai(c, '#CFA678', '#B98E62', 1490); jendela(c, q, 80, 430, 260, 270, '#7DBE9A'); O(c, 560, 1740, 520, 96, '#E98A6D'); O(c, 560, 1740, 440, 74, '#F2A98F');
      // televisi di atas lemari pendek
      redup(c, q, 210, 1000); const p = q.buka('tv'); R(c, 700, 1190, 380, 300, 10, '#A87344'); for (const x of [716, 900]) { R(c, x, 1210, 166, 250, 8, '#C98F56'); O(c, x + (x < 800 ? 146 : 20), 1330, 9, 9, '#F2D9A8'); } R(c, 830, 1160, 60, 32, 4, '#22252D'); R(c, 690, 860, 340, 306, 18, '#22252D'); c.save(); c.beginPath(); c.rect(708, 878, 304, 268); c.clip(); R(c, 708, 878, 304, 268, 0, '#2F3643');
      if (p > 0.02) { c.globalAlpha = p; R(c, 708, 878, 304, 268, 0, '#7FC4FF'); R(c, 708, 1060, 304, 90, 0, '#6FBF73'); O(c, 860 + Math.sin(q.u * 2.4) * 70, 1050 - Math.abs(Math.sin(q.u * 4.8)) * 90, 24, 24, '#fff'); O(c, 940, 930, 24, 24, '#FFC93C'); R(c, 708, 1108, 304, 40, 0, '#E63946'); teks(c, 'LAGI SERU', 860, 1129, 26, '#fff'); } else L(c, [740, 960, 820, 900], 10, 'rgba(255,255,255,.18)'); c.restore();
      // sofa
      const k = (f) => gelap(f, q); R(c, -70, 1100, 640, 330, 44, k('#3F8F8B')); R(c, -40, 1130, 290, 260, 30, k('#4FA5A0')); R(c, 262, 1130, 280, 260, 30, k('#4FA5A0')); R(c, -60, 1400, 620, 110, 26, k('#57B3AD')); R(c, 500, 1250, 96, 262, 36, k('#3F8F8B')); for (const x of [-20, 540]) R(c, x, 1505, 26, 44, 6, '#5E3118');
    },
    depan(c, q) { if (!q.pakaiMeja) return; R(c, 540, 1296, 300, 26, 10, '#C98F56'); for (const x of [566, 790]) R(c, x, 1322, 24, 250, 5, '#A87344'); }
  };
  // ------------------------------------------------------------ dapur
  TP.dapur = {
    dalam: true, tokoh: { x: 440 },
    titik: { kulkas: { x: 800, y: 1150, lebar: 270, maks: 6, s: 0.8, baris: 3, naik: 190, tx: 440 }, kompor: { x: 126, y: 1168, lebar: 190, maks: 1, s: 0.84, tx: 440 }, meja: { x: 280, y: 1192, lebar: 116, maks: 2, s: 0.86, tx: 440 }, laci: { x: 150, y: 1352, lebar: 180, maks: 5, s: 0.8, tx: 440, sesak: true }, lantai: { x: 560, y: 1660, lebar: 760, maks: 6, depan: true, tx: 440 } },
    wadah: { kulkas: { x: 800, y: 1040 }, laci: { x: 150, y: 1290 } },
    latar(c, q) {
      dinding(c, '#FBF1DC'); c.save(); c.beginPath(); c.rect(X0, 720, LB, 480); c.clip(); for (let y = 720; y < 1200; y += 80) for (let x = X0; x < X1; x += 80) R(c, x + 2, y + 2, 76, 76, 4, ((x + 300) / 80 + (y - 720) / 80) % 2 ? '#CDE8DF' : '#DDF1EA'); c.restore(); lantai(c, '#E3D9CB', '#CDBFAC', 1490);
      R(c, X0, 420, 860, 250, 8, '#C98F56'); for (let i = 0; i < 4; i++) { R(c, X0 + 14 + i * 212, 434, 198, 222, 8, '#D9A066'); O(c, X0 + (i % 2 ? 36 : 190) + i * 212, 610, 9, 9, '#8A5A33'); }
      R(c, X0, 1190, 860, 34, 6, '#8D99A6'); R(c, X0, 1224, 860, 270, 0, '#C98F56'); const p = q.buka('laci'); for (const [x, w] of [[-160, 190], [300, 250]]) { R(c, x, 1240, w, 230, 8, '#D9A066'); O(c, x + 26, 1350, 9, 9, '#8A5A33'); } R(c, 46, 1240, 238, 100, 8, p > 0.03 ? '#5A3818' : '#D9A066'); if (p < 0.03) R(c, 126, 1284, 78, 12, 6, '#8A5A33'); R(c, 46, 1354, 238, 116, 8, '#D9A066'); R(c, 126, 1404, 78, 12, 6, '#8A5A33');
      R(c, 26, 1172, 196, 20, 6, '#2F343D'); for (const x of [76, 172]) R(c, x - 32, 1164, 64, 9, 3, '#4A5763'); // kompor
      // kulkas: badan dan isinya; pintunya digambar sesudah barang di dalamnya
      R(c, 640, 640, 330, 850, 24, '#DDE6EC'); R(c, 660, 664, 290, 560, 10, '#F7FBFD'); for (const y of [770, 960, 1150]) R(c, 660, y, 290, 12, 0, '#B7CBD8'); R(c, 660, 1236, 290, 230, 10, '#EEF4F7'); if (q.buka('kulkas') > 0.05) { c.fillStyle = G.gradRadial(c, 805, 930, 40, 320, [[0, 'rgba(255,246,200,.8)'], [1, 'rgba(255,246,200,0)']]); c.fillRect(480, 610, 660, 640); } redup(c, q, 520, 300);
    },
    tutupIsi(c, q) {
      const p = q.buka('kulkas'), f = gelap('#EDF3F6', q); daunPintu(c, 972, 640, 1226, 334, p, -1, f, (ex) => { R(c, ex + 24, 1040, 16, 130, 8, '#8D99A6'); }); if (p < 0.5) { c.save(); c.globalAlpha = 1 - 2 * p; R(c, 760, 760, 92, 104, 4, '#FFE27A'); R(c, 772, 790, 60, 8, 3, '#C9A227'); R(c, 772, 812, 46, 8, 3, '#C9A227'); O(c, 806, 764, 11, 11, '#E63946'); c.restore(); }
      R(c, 640, 1232, 332, 258, 12, f); R(c, 664, 1252, 16, 90, 8, '#8D99A6'); R(c, 640, 1226, 332, 8, 0, '#C5D3DC');
      const b = q.buka('laci'); if (b > 0.03) { R(c, 46 - 12 * b, 1318 - 78 * (1 - b), 238 + 24 * b, 96, 8, gelap('#E3AF78', q)); R(c, 126, 1360 - 78 * (1 - b), 78, 13, 6, '#8A5A33'); }
    }
  };
  // ------------------------------------------------------------ meja makan di rumah
  TP.meja_makan = {
    dalam: true, tokoh: { x: 320 }, duduk: { x: 320, turun: 64, kaki: 'hilang' }, mulaiDuduk: true,
    titik: { meja: { x: 760, y: 1240, lebar: 520, maks: 4, depan: true, tx: 320 }, piring: { x: 320, y: 1244, lebar: 200, maks: 5, s: 0.9, tumpuk: 2, depan: true, tx: 320 }, dinding: { x: 480, y: 740, lebar: 160, maks: 1, tx: 320 }, lantai: { x: 700, y: 1660, lebar: 560, maks: 4, depan: true, tx: 320 } },
    latar(c, q) { dinding(c, '#FBE3B8', '#FCEBCB'); R(c, X0, 1010, LB, 500, 0, '#F2CF94'); R(c, X0, 1000, LB, 16, 0, '#DDB26E'); lantai(c, '#D8B48C', '#C49E74', 1490); jendela(c, q, 690, 430, 290, 290, '#E98A6D'); bingkai(c, 90, 470, 170, 170, '#2A9D8F', (x, y) => { O(c, x, y, 46, 46, '#FFC93C'); O(c, x, y, 26, 26, '#F4A261'); }); L(c, [430, -300, 430, 300], 8, '#6B7688'); poli(c, [[360, 372], [500, 372], [470, 300], [390, 300]], '#E63946'); redup(c, q, 430, 420); if (q.malam > 0.3) O(c, 430, 376, 30, 14, '#FFE9A8'); },
    depan(c, q) { mejaDepan(c, q, '#fff', '', 1230, '#E98A6D'); }
  };
  // ------------------------------------------------------------ warung makan
  TP.warung = {
    tokoh: { x: 300 }, duduk: { x: 300, turun: 64, kaki: 'hilang' }, mulaiDuduk: true, orang: { x: 850, y: 1590, s: 0.95 },
    titik: { meja: { x: 640, y: 1240, lebar: 380, maks: 3, depan: true, tx: 300 }, piring: { x: 300, y: 1244, lebar: 200, maks: 5, s: 0.9, tumpuk: 2, depan: true, tx: 300 }, lantai: { x: 700, y: 1660, lebar: 560, maks: 4, depan: true, tx: 300 } },
    latar(c, q) {
      dinding(c, '#F2D3A2'); for (let x = X0; x < X1; x += 110) R(c, x, -300, 5, 1800, 0, '#E0BB84'); lantai(c, '#B9B2A6', '#A29A8C', 1490); R(c, X0, 330, LB, 120, 0, '#2A9D8F'); for (let i = 0; i < 17; i++) O(c, X0 + 50 + i * 100, 450, 50, 26, i % 2 ? '#2A9D8F' : '#F7F9FB'); muat(c, q.nama || 'WARUNG SEBELAH', 540, 392, 900, 62, '#fff');
      R(c, 40, 540, 400, 210, 14, '#5A3818'); R(c, 54, 554, 372, 182, 8, '#23413A'); teks(c, 'MENU', 240, 588, 34, '#FFC93C'); ['NASI GORENG', 'SOTO', 'NASI TELUR'].forEach((s, i) => { T.tulis(c, s, 76, 632 + i * 36, { ukuran: 25, warna: '#F7F9FB', rata: 'left' }); T.tulis(c, ['15RB', '13RB', '10RB'][i], 404, 632 + i * 36, { ukuran: 25, warna: '#FFE27A', rata: 'right' }); });
      R(c, 600, 700, 520, 18, 4, '#A87344'); for (const [n, x] of [['kaleng', 690], ['keripik', 830], ['keripik', 940], ['bumbu', 1040]]) M.gambarBarangCerita(c, n, x, 702, 0.72); redup(c, q, 640, 560);
    },
    depan(c, q) { mejaDepan(c, q, '#C98F56', '#B57B45', 1230); R(c, 880, 1152, 40, 80, 8, '#E63946'); R(c, 888, 1136, 24, 20, 5, '#fff'); R(c, 936, 1166, 52, 66, 8, 'rgba(214,236,248,.95)'); for (const x of [946, 958, 970]) L(c, [x, 1206, x + 4, 1130], 5, '#D9B384'); }
  };
  // ------------------------------------------------------------ depan rumah
  TP.teras = {
    luar: true, tokoh: { x: 350 }, duduk: { x: 330, turun: 96, kaki: 'tekuk' }, orang: { x: 830, y: 1586, s: 1.02 },
    titik: { halaman: { x: 770, y: 1596, lebar: 560, maks: 2, s: 1.35, tx: 380 }, pot: { x: 730, y: 1366, lebar: 420, maks: 5, tx: 380 }, pintu: { x: 130, y: 1622, lebar: 220, maks: 2, depan: true, tx: 380 }, lantai: { x: 640, y: 1660, lebar: 640, maks: 5, depan: true, tx: 350 }, gantungan: { x: 640, y: 1240, lebar: 150, maks: 1, s: 0.8, tx: 480 } },
    wadah: { pintu: { x: 150, y: 1150 } },
    latar(c, q) {
      langit(c, q, 1300); for (const [x, y, s] of [[760, 1210, 1.2], [1040, 1230, 1]]) { R(c, x - 14 * s, y - 60, 28 * s, 330, 6, '#8A5A33'); O(c, x, y - 150 * s, 120 * s, 118 * s, '#3C9D5D'); O(c, x - 74 * s, y - 90 * s, 80 * s, 72 * s, '#358C53'); O(c, x + 76 * s, y - 94 * s, 82 * s, 74 * s, '#46AB68'); }
      R(c, 470, 1190, 940, 310, 0, '#E9DCC8'); R(c, 470, 1176, 940, 26, 6, '#C98F56'); for (let x = 500; x < X1; x += 74) R(c, x, 1222, 34, 270, 8, '#F7F0E4');
      // rumah di kiri: dinding, atap, pintu, jendela kecil
      R(c, X0, 640, 790, 860, 0, '#FBE7C6'); R(c, X0, 1300, 790, 200, 0, '#E7B98A'); poli(c, [[X0, 470], [440, 470], [560, 660], [X0, 660]], '#D0563F'); for (let i = 0; i < 4; i++) L(c, [X0, 510 + i * 44, 462 + i * 28, 510 + i * 44], 5, '#B54733'); R(c, 440, 660, 26, 840, 4, '#F7F9FB');
      R(c, 40, 786, 220, 716, 8, '#8A5A33'); R(c, 56, 802, 188, 700, 0, '#4A3426'); daunPintu(c, 56, 802, 1500, 188, q.buka('pintu'), 1, '#B97A48', (ex) => { O(c, ex - 26, 1160, 12, 12, '#FFC93C'); R(c, 84, 850, ex - 118, 220, 8, '#A2673A'); R(c, 84, 1210, ex - 118, 220, 8, '#A2673A'); });
      R(c, 300, 880, 110, 180, 6, '#fff'); R(c, 310, 890, 90, 160, 3, q.malam > 0.4 ? '#FFE08A' : '#BFE4F2'); lantai(c, '#D9CDB9', '#C2B49C', 1490); R(c, 40, 1512, 220, 34, 10, '#7B5CFF'); malamLuar(c, q, 356, 800);
      if (q.pakai('pot')) { R(c, 480, 1366, 500, 24, 6, gelap('#C98F56', q)); for (const x of [506, 930]) R(c, x, 1390, 24, 150, 4, gelap('#A87344', q)); } // bangku teras
      if (q.duduk > 0.02) { R(c, 190, 1450, 280, 26, 8, '#C98F56'); for (const x of [212, 430]) R(c, x, 1476, 20, 104, 4, '#A87344'); }
    }
  };
  // ------------------------------------------------------------ pinggir jalan
  TP.jalan = {
    luar: true, tokoh: { x: 300 }, orang: { x: 800, y: 1590, s: 1.02 },
    titik: { jalan: { x: 760, y: 1604, lebar: 560, maks: 2, s: 1.35, tx: 300 }, lantai: { x: 640, y: 1670, lebar: 620, maks: 5, depan: true, tx: 300 }, gerobak: { x: 760, y: 1190, lebar: 400, maks: 4, s: 0.85, tx: 360 } },
    latar(c, q) {
      langit(c, q, 1300); const r = M.acak(12); for (let x = X0; x < X1; x += 130) { const h = 260 + r() * 330; R(c, x, 1200 - h, 118, h + 300, 4, q.malam > 0.5 ? '#2C3A6B' : '#B9D3E4'); for (let y = 1230 - h; y < 1150; y += 54) for (const a of [22, 68]) R(c, x + a, y, 26, 28, 3, q.malam > 0.5 && r() > 0.45 ? '#FFE08A' : q.malam > 0.5 ? '#3B4B82' : '#D9E8F2'); }
      R(c, X0, 1190, LB, 310, 0, q.malam > 0.5 ? '#232F58' : '#8FA5B5'); /* di sela-sela toko */ for (const [x, f, g, s] of [[-280, '#F4A261', '#E63946', 'FOTOKOPI'], [60, '#F7E1B5', '#2A9D8F', 'TOKO KUE'], [400, '#CFE3F2', '#7B5CFF', 'BENGKEL'], [740, '#F2C9C2', '#F6A21C', 'LAUNDRY'], [1080, '#D5EBCB', '#E63946', 'KONTER']]) { R(c, x, 960, 326, 540, 8, f); R(c, x + 30, 1180, 266, 320, 4, '#8D99A6'); for (let y = 1200; y < 1490; y += 28) L(c, [x + 34, y, x + 292, y], 4, '#7A8794'); R(c, x + 24, 990, 278, 70, 8, W.gelap(g, 0.1)); muat(c, s, x + 163, 1026, 240, 38, '#fff'); for (let i = 0; i < 6; i++) { poli(c, [[x + i * 54.4, 1090], [x + (i + 1) * 54.4, 1090], [x + (i + 1) * 54.4, 1150], [x + i * 54.4, 1150]], i % 2 ? '#fff' : g); O(c, x + (i + 0.5) * 54.4, 1150, 27, 16, i % 2 ? '#fff' : g); } }
      R(c, X0, 1490, LB, 130, 0, '#CFC8BC'); for (let x = X0; x < X1; x += 110) L(c, [x, 1492, x - 26, 1618], 4, '#B9B1A3'); R(c, X0, 1612, LB, 22, 0, '#F2F2EE'); for (let x = X0; x < X1; x += 160) R(c, x, 1612, 80, 22, 0, '#3B4252'); R(c, X0, 1634, LB, 700, 0, '#59606E'); for (let x = X0; x < X1; x += 220) R(c, x, 1780, 130, 16, 4, '#F2F2EE');
      R(c, 1010, 660, 20, 850, 6, '#4A5763'); R(c, 900, 652, 130, 18, 8, '#4A5763'); O(c, 912, 676, 40, 14, q.malam > 0.4 ? '#FFE08A' : '#E8ECF1'); malamLuar(c, q, 912, 700, 640);
      if (q.basah > 0.02) { c.save(); c.globalAlpha = 0.5 * q.basah; for (const [x, y, a] of [[220, 1700, 120], [760, 1840, 170], [980, 1690, 90]]) O(c, x, y, a, a * 0.13, '#BFD9EA'); c.restore(); }
    },
    /** gerobak makanan, hanya bila ada barang yang ditaruh di sana */
    perabot(c, q) { if (!q.pakai('gerobak')) return; for (const x of [600, 930]) { O(c, x, 1530, 58, 58, '#22252D'); O(c, x, 1530, 36, 36, '#AEB7C4'); } R(c, 520, 1190, 490, 280, 12, '#2A9D8F'); R(c, 500, 1176, 530, 26, 8, '#F7F9FB'); for (const x of [520, 996]) R(c, x, 830, 14, 350, 4, '#8D99A6'); for (let i = 0; i < 6; i++) { R(c, 490 + i * 92, 800, 92, 70, 0, i % 2 ? '#fff' : '#E63946'); O(c, 536 + i * 92, 870, 46, 20, i % 2 ? '#fff' : '#E63946'); } muat(c, q.nama || 'JAJANAN SORE', 765, 1330, 430, 54, '#fff'); }
  };
  // ------------------------------------------------------------ toko: isi rak dan papan namanya dari naskah; isi 'cermin' = tukang cukur
  TP.toko = {
    tokoh: { x: 262 }, duduk: { x: 280, turun: 96, kaki: 'tekuk' }, orang: { x: 880, y: 1560, s: 0.98, meja: true },
    titik: { meja: { x: 620, y: 1186, lebar: 260, maks: 2, tx: 262, depan: true }, lantai: { x: 420, y: 1660, lebar: 560, maks: 4, depan: true, tx: 262 } },
    latar(c, q) {
      dinding(c, '#E3EEF6'); lantai(c, '#D9D3C7', '#C4BCAC', 1490); R(c, X0, 300, LB, 130, 0, '#7B5CFF'); R(c, X0, 430, LB, 16, 0, '#FFC93C'); muat(c, q.nama || 'TOKO SEBELAH', 540, 368, 940, 64, '#fff');
      if (q.isi && q.isi[0] === 'cermin') { R(c, 60, 560, 430, 560, 26, '#C98F56'); R(c, 80, 580, 390, 520, 16, '#CFE9F3'); L(c, [120, 800, 260, 610], 14, 'rgba(255,255,255,.8)'); L(c, [150, 880, 330, 640], 10, 'rgba(255,255,255,.6)'); for (let i = 0; i < 9; i++) { const y = 560 + ((i * 74 + q.u * 60) % 520); c.save(); c.beginPath(); c.rect(560, 560, 60, 520); c.clip(); poli(c, [[560, y], [620, y - 40], [620, y - 8], [560, y + 32]], i % 3 === 0 ? '#E63946' : i % 3 === 1 ? '#2F6FED' : '#fff'); c.restore(); } R(c, 552, 544, 76, 20, 8, '#8D99A6'); R(c, 552, 1078, 76, 20, 8, '#8D99A6'); R(c, 150, 1300, 260, 40, 14, '#C62E3A'); R(c, 262, 1400, 36, 160, 6, '#8D99A6'); R(c, 190, 1550, 180, 24, 10, '#5E6C79'); R(c, 160, 1160, 240, 320, 30, '#E63946'); }
      else { const isi = q.isi && q.isi.length ? q.isi : ['kaos', 'sepatu', 'payung', 'buku']; for (let b = 0; b < 3; b++) { const y = 700 + b * 190; for (let k = 0; k < 6; k++) { const n = isi[(k + b * 2) % isi.length], u = M.BARANG_CERITA[n]; if (u) M.gambarBarangCerita(c, n, 60 + k * 196, y, Math.min(0.95, 150 / u[0], 140 / u[1])); } R(c, X0, y, LB, 20, 4, '#93A1AD'); R(c, X0, y + 20, LB, 10, 0, 'rgba(0,0,0,.12)'); } }
    },
    /** meja penjual, di depan penjualnya */
    mejaOrang(c) { LATAR.mejaKasir(c); }
  };
  // ------------------------------------------------------------ kondangan
  TP.kondangan = {
    tokoh: { x: 300 }, orang: { x: 860, y: 1575, s: 1 },
    titik: { meja: { x: 760, y: 1186, lebar: 480, maks: 4, tx: 330 }, kotak: { x: 560, y: 1186, lebar: 120, maks: 1, tx: 330 }, lantai: { x: 640, y: 1660, lebar: 600, maks: 4, depan: true, tx: 300 } },
    latar(c, q) {
      dinding(c, '#FBEDE4'); for (let i = 0; i < 9; i++) { const x = X0 + i * 200; c.beginPath(); c.moveTo(x, -300); c.lineTo(x + 200, -300); c.lineTo(x + 200, 330); c.quadraticCurveTo(x + 100, 460, x, 330); c.closePath(); c.fillStyle = i % 2 ? '#F7B7C3' : '#FFF9F2'; c.fill(); } for (let i = 0; i < 9; i++) { const x = X0 + i * 200, y = 356 + Math.sin(q.u * 1.6 + i) * 4; O(c, x, y, 20, 20, '#FFC93C'); L(c, [x, y + 16, x - 10, y + 80], 5, '#7DB83A'); L(c, [x, y + 16, x + 10, y + 84], 5, '#9CCB5A'); }
      // pelaminan
      c.beginPath(); c.moveTo(330, 1480); c.lineTo(330, 860); c.quadraticCurveTo(330, 560, 640, 560); c.quadraticCurveTo(950, 560, 950, 860); c.lineTo(950, 1480); c.closePath(); c.fillStyle = '#F2D9DE'; c.fill(); c.lineWidth = 30; c.strokeStyle = '#E9B8C4'; c.stroke(); const r = M.acak(9); for (let i = 0; i < 34; i++) { const a = Math.PI + (i / 33) * Math.PI, x = 640 + Math.cos(a) * 312, y = 850 + Math.sin(a) * 292; O(c, x + (r() - 0.5) * 24, y + (r() - 0.5) * 24, 23, 23, ['#E63946', '#fff', '#F7A3AB', '#FFC93C'][i % 4]); } G.hati(c, 640, 730, 46, '#EFC2CC'); lantai(c, '#E9D6C4', '#D6BFA8', 1490);
    },
    perabot(c, q) { if (!q.pakai('meja') && !q.pakai('kotak')) return; R(c, 470, 1186, 900, 40, 8, '#fff'); poli(c, [[480, 1226], [1370, 1226], [1370, 1520], [480, 1520]], '#F7B7C3'); for (let i = 0; i < 9; i++) O(c, 520 + i * 100, 1228, 52, 30, i % 2 ? '#fff' : '#F2D9DE'); }
  };
  // ------------------------------------------------------------ antrean: petugas di kanan, orang-orang berbaris ke kiri
  TP.antrean = {
    tokoh: { x: 214 }, keluar: -260, geserPanel: [40, -78], orang: { x: 948, y: 1560, s: 0.95, meja: true }, antre: { x: 720, jarak: 104, s: 0.86, y: 1574 },
    titik: { meja: { x: 860, y: 1186, lebar: 160, maks: 1, depan: true }, lantai: { x: 420, y: 1670, lebar: 560, maks: 4, depan: true } },
    latar(c, q) {
      const nomor = (String(q.nama || 'KASIR 1').match(/\d+/) || [''])[0], nm = String(q.nama || 'KASIR 1');
      dinding(c, '#E4EDF3'); c.fillStyle = '#DDE4E9'; c.fillRect(X0, 1600, LB, 700); lantai(c, '#DDE4E9', '#C2CCD4', q.sebelah ? 960 : 1490); R(c, X0, 280, LB, 116, 0, '#2F6FED'); R(c, X0, 396, LB, 14, 0, '#FFC93C'); muat(c, q.sebelah && nomor ? nm.replace(/\s*\d+/, '') : nm, q.sebelah ? 790 : 700, 340, 600, 80, '#fff'); for (let x = X0; x < X1; x += 260) R(c, x + 20, 480, 200, q.sebelah ? 230 : 300, 10, '#D3E0E8'); R(c, X0, q.sebelah ? 830 : 1000, LB, 14, 0, '#C2D2DC');
    },
    /* kasir sebelah: lebih jauh, jadi lebih kecil dan lebih tinggi di layar; tetap terlihat di atas kepala barisan depan */
    sebelah: {
      x: 790, y: 1012, s: 0.5, jarak: 66, petugas: 940,
      belakang(c, q) { const n = Number((String(q.nama || '').match(/\d+/) || [1])[0]) === 1 ? 2 : 1; for (const x of [900, 980]) R(c, x, 410, 6, 60, 0, '#6B7688'); R(c, 868, 466, 150, 118, 14, '#2F6FED'); R(c, 876, 474, 134, 102, 10, '#fff'); teks(c, String(n), 943, 528, 92, '#2F6FED'); },
      meja(c) { R(c, 846, 806, 540, 24, 6, '#B98B5E'); R(c, 854, 830, 520, 220, 0, '#D9B384'); R(c, 854, 830, 520, 10, 0, 'rgba(0,0,0,.14)'); for (let x = 870; x < X1; x += 100) R(c, x, 860, 80, 160, 6, '#CBA06E'); }
    },
    mejaOrang(c, q) { R(c, 780, 1180, 640, 44, 10, '#B98B5E'); R(c, 796, 1224, 620, 420, 0, '#D9B384'); R(c, 796, 1224, 620, 18, 0, 'rgba(0,0,0,.14)'); for (let x = 824; x < X1; x += 190) R(c, x, 1286, 150, 300, 10, '#CBA06E'); const n = q && q.sebelah && (String(q.nama || 'KASIR 1').match(/\d+/) || [])[0]; if (n) { R(c, 842, 1256, 190, 130, 16, '#2F6FED'); R(c, 852, 1266, 170, 110, 11, '#fff'); teks(c, n, 937, 1325, 104, '#2F6FED'); } }
  };
  // ------------------------------------------------------------ dari contoh Sabun: kamar mandi, minimarket
  TP.kamar_mandi = {
    dalam: true, tokoh: { x: 430 },
    titik: { rak: { x: 880, y: 1066, lebar: 210, maks: 2, tx: 520 }, bangku: { x: 112, y: 1374, lebar: 220, maks: 1, s: 0.95, tx: 430 }, keran: { x: 905, y: 900, lebar: 100, maks: 1, s: 1.1, tx: 560 }, lantai: { x: 640, y: 1660, lebar: 620, maks: 4, depan: true, tx: 430 } },
    latar(c, q) { LATAR.mandi(c); if (q.malam > 0.02) { c.save(); c.globalAlpha = q.malam; R(c, 78, 418, 264, 224, 8, '#1B2A5C'); O(c, 270, 480, 22, 22, '#FFF3C4'); L(c, [210, 418, 210, 642], 10, '#fff'); c.restore(); } if (q.pakai('rak')) R(c, 762, 1066, 236, 24, 10, '#8CA0AE'); if (q.pakai('bangku')) { R(c, -20, 1372, 270, 24, 10, '#A87344'); R(c, 0, 1396, 22, 150, 4, '#8A5A33'); R(c, 206, 1396, 22, 150, 4, '#8A5A33'); } redup(c, q, 540, 400); }
  };
  TP.minimarket = {
    tokoh: { x: 380 }, titik: { rak: { x: 840, y: 1080, lebar: 220, maks: 2, s: 0.8, tx: 460 }, lantai: { x: 700, y: 1660, lebar: 620, maks: 4, depan: true, tx: 380 } },
    latar(c, q) { LATAR.lorong(c, q.pakai('rak') ? [[2, 712, 960]] : []); }
  };
  TP.kasir = {
    tokoh: { x: 236 }, orang: { x: 905, y: 1560, s: 0.98, meja: true, siapa: 'kasir' }, titik: { meja: { x: 625, y: 1186, lebar: 300, maks: 2, tx: 236, depan: true }, lantai: { x: 420, y: 1670, lebar: 520, maks: 4, depan: true, tx: 236 } },
    latar(c) { LATAR.kasir(c); }, mejaOrang(c) { LATAR.mejaKasir(c); R(c, 850, 1090, 150, 94, 12, '#3B4652'); R(c, 868, 1082, 114, 14, 5, '#1D2433'); }
  };
  TP.minimarket_depan = {
    luar: true, tokoh: { x: 300 }, orang: { x: 840, y: 1586, s: 1 }, titik: { lantai: { x: 700, y: 1660, lebar: 620, maks: 4, depan: true, tx: 300 } }, wadah: { pintu: { x: 780, y: 1180 } },
    latar(c, q) { LATAR.pintu(c, q.u, q.buka('pintu') * 190); malamLuar(c, q, 540, 1100, 700); }
  };
  M.TEMPAT_UMUM = TP; M.ALAT_TEMPAT = { hujan, muat, teks };
})(typeof window !== 'undefined' ? window : globalThis);
