/**
 * Studio v8 — mesin/senter-benda.js
 * PERPUSTAKAAN BENDA gaya Senter. Menambah gambar baru cukup di SATU tempat ini: tulis kata pemicunya dan cara menggambarnya.
 * Sutradara (kata -> gambar), daftar nilai sah (storyboard.js), dan mesin gambar membacanya otomatis.
 *
 *   nama: { kata: 'kata|kata lain', gambar(P, t, o, U) { ... } }
 *
 * Koordinat lokal: (0,0) di tengah, muat di dalam kira-kira x -300..300 dan y -320..300. t = detik (untuk gerak kecil).
 * U.b(titik, warna, {a, gap, w}) = bidang berwarna + arsir + garis tepi. U.g(titik, tebal, warna) = garis. U.o(x,y,rx,ry) = bulatan. U.k(x,y,w,h) = kotak.
 * Uji: node pipeline/uji-benda.js (memeriksa semua benda dan membuat lembar gambar).
 */
'use strict';
const KAYU = '#8a6a44', KAYU2 = '#a98456', BESI = '#8b949c', GELAP = '#2a241e', MERAH = '#7d3a2c', KAIN = '#b9a98a', KERTAS = '#efe4cb', BIRU = '#4f6f8c', KUNING = '#d6a94a', HIJAU = '#5c6b45', KACA = '#a9c3cf', HITAM = '#15181c';

const BENDA_TAMBAHAN = {
  payung: { kata: 'payung', gambar(P, t, o, U) {
    const p = [[-250, -20], [-215, -120], [-120, -200], [0, -228], [120, -200], [215, -120], [250, -20], [170, -52], [84, -20], [0, -52], [-84, -20], [-170, -52]];
    U.b(p, MERAH); for (const x of [-84, 84]) U.g([[0, -226], [x * 0.8, -130], [x, -22]], 5); U.g([[0, -226], [0, -270]], 9); U.g([[0, -50], [0, 200], [16, 236], [52, 236], [62, 206]], 13);
    for (const x of [-200, -60, 120, 220]) { const y = 20 + ((t * 120 + x * 7 + 900) % 170); U.b(U.o(x, y, 6, 13, 8), '#7fa3bf', { a: 0, w: 2 }); } } },
  keset: { kata: 'keset', gambar(P, t, o, U) {
    const k = [[-270, 110], [-190, -60], [190, -60], [270, 110]]; U.b(k, '#8c7448', { gap: 9, a: 0.5 }); U.g([[-226, 84], [-166, -34], [166, -34], [226, 84], [-226, 84]], 5);
    for (let i = 0; i < 14; i++) { const x = -262 + i * 40; U.g([[x, 112], [x - 4, 138]], 5); } } },
  kunci: { kata: 'kunci|gembok', gambar(P, t, o, U) {
    const a = 0.06 * Math.sin(t * 1.4); const R = (k) => U.putar(k, a, 0, -190); U.g(R(U.o(0, -190, 60, 60, 16)), 11, null, true);
    for (const [dx, q] of (o.n === 1 ? [[0, 0.04]] : [[-26, 0.24], [30, -0.2]])) { const S = (k) => R(U.putar(k, q, 0, -130)); U.b(S(U.o(dx, -70, 58, 58, 14)), KUNING, { a: 0.25 }); U.b(S(U.o(dx, -78, 20, 20, 10)), HITAM, { a: 0 });
      U.b(S([[dx - 13, -14], [dx + 13, -14], [dx + 13, 90], [dx + 50, 90], [dx + 50, 116], [dx + 13, 116], [dx + 13, 142], [dx + 42, 142], [dx + 42, 168], [dx - 13, 176]]), KUNING, { a: 0.2 }); } } },
  tas: { kata: 'tas|ransel|koper|karung|dompet', gambar(P, t, o, U) {
    U.g([[-70, -120], [-58, -196], [58, -196], [70, -120]], 13); U.b([[-190, -110], [-160, -134], [160, -134], [190, -110], [206, 190], [180, 214], [-180, 214], [-206, 190]], '#6a5138');
    U.b([[-192, -90], [192, -90], [176, 40], [0, 74], [-176, 40]], '#7b6044', { a: 0.25 }); U.b(U.k(-26, 34, 52, 56), KUNING, { a: 0 }); } },
  paket: { kata: 'paket|kardus|kotak|bungkusan|kado|pesanan', gambar(P, t, o, U) {
    U.b([[-230, -70], [-150, -150], [250, -150], [180, -70]], '#c69c67', { a: 0.2 }); U.b([[180, -70], [250, -150], [250, 110], [180, 190]], '#94703f'); U.b(U.k(-230, -70, 410, 260), '#b4884f', { a: 0.25 });
    U.b([[-60, -70], [14, -150], [72, -150], [6, -70]], KERTAS, { a: 0 }); U.b(U.k(-60, -70, 66, 90), KERTAS, { a: 0 }); U.g([[-190, 120], [-90, 120]], 6); U.g([[-190, 146], [-120, 146]], 6); } },
  lemari: { kata: 'lemari', gambar(P, t, o, U) {
    U.b(U.k(-200, -300, 400, 580), KAYU, { gap: 15, a: 0.3, w: 11 }); U.b(U.k(-216, -322, 432, 34), '#6e5231', { a: 0.2 });
    const c = 26 + 5 * Math.sin(t * 0.8); U.b(U.k(-176, -266, 168, 470), KAYU2, { sudut: 1.57, a: 0.3 }); U.b(U.k(8, -266, 168, 470), HITAM, { a: 0 }); U.b([[8 + c, -254], [176, -266], [176, 204], [8 + c, 192]], KAYU2, { sudut: 1.57, a: 0.3 });
    U.b(U.o(-26, -20, 9, 13, 10), KUNING, { a: 0 }); U.b(U.o(c + 26, -20, 9, 13, 10), KUNING, { a: 0 }); U.b(U.k(-176, 218, 352, 48), KAYU2, { a: 0.2 }); } },
  laci: { kata: 'laci', gambar(P, t, o, U) {
    U.b(U.k(-220, -220, 440, 440), KAYU, { w: 11, a: 0.3 }); for (const y of [-196, -66]) { U.b(U.k(-194, y, 388, 112), KAYU2, { a: 0.25 }); U.b(U.o(0, y + 56, 30, 11, 12), KUNING, { a: 0 }); }
    U.b(U.k(-194, 64, 388, 60), HITAM, { a: 0 }); U.b([[-194, 70], [194, 70], [232, 128], [-232, 128]], '#4d3b26', { a: 0.4 }); U.b(U.k(-232, 128, 464, 122), KAYU2, { a: 0.25 }); U.b(U.o(0, 190, 34, 12, 12), KUNING, { a: 0 }); } },
  tembok: { kata: 'tembok|(?<!(jam|telepon|telpon) )dinding', gambar(P, t, o, U) {
    U.b(U.k(-290, -270, 580, 540), '#a89a80', { gap: 22, a: 0.18 }); for (let r = 0; r < 6; r++) { const y = -270 + r * 90; U.g([[-290, y], [290, y]], 5); for (let i = 0; i < 4; i++) { const x = -220 + i * 150 + (r % 2 ? 74 : 0); if (x < 285) U.g([[x, y], [x, y + 90]], 5); } }
    U.g([[-40, -270], [-12, -190], [-46, -120], [6, -50], [-22, 20], [24, 84]], 9, HITAM); U.g([[6, -50], [70, -20], [92, 40]], 6, HITAM); } },
  plafon: { kata: 'plafon|loteng|langit-langit|atap', gambar(P, t, o, U) {
    U.b([[-300, 170], [-170, -170], [170, -170], [300, 170]], '#b3a283', { gap: 18, a: 0.22 }); for (const f of [0.33, 0.67]) { U.g([[-300 + 600 * f, 170], [-170 + 340 * f, -170]], 6); U.g([[-300 + 130 * f, 170 - 340 * f], [300 - 130 * f, 170 - 340 * f]], 6); }
    U.b([[-58, 52], [-46, -44], [54, -44], [68, 52]], HITAM, { a: 0, w: 9 }); U.b([[-58, 52], [68, 52], [86, 124], [-74, 124]], '#93825f', { a: 0.3 }); const m = Math.sin(t * 1.7) > -0.9; if (m) for (const x of [-14, 20]) U.b(U.o(x, 4, 6, 7, 8), '#e8eef5', { a: 0, w: 1 }); } },
  tv: { kata: 'tv|televisi', gambar(P, t, o, U) {
    U.g([[-20, -170], [-110, -280]], 7); U.g([[20, -170], [100, -290]], 7); U.b([[-240, -170], [240, -170], [250, 170], [-250, 170]], '#5a4632', { w: 11 }); U.b([[-206, -136], [96, -136], [104, 134], [-212, 134]], '#9fb4c0', { a: 0, w: 9 });
    for (let i = 0; i < 26; i++) { const x = -196 + ((i * 67 + Math.floor(t * 12) * 41) % 280), y = -120 + ((i * 43 + Math.floor(t * 12) * 29) % 240); U.g([[x, y], [x + 16, y]], 6, i % 2 ? '#e9f0f3' : '#4a5a64'); }
    for (const y of [-90, -20]) { U.b(U.o(176, y, 26, 26, 12), KAIN, { a: 0 }); U.g([[176, y], [176, y - 20]], 5); } for (const y of [50, 74, 98]) U.g([[142, y], [212, y]], 6); U.g([[-180, 172], [-200, 226]], 11); U.g([[180, 172], [200, 226]], 11); } },
  radio: { kata: 'radio', gambar(P, t, o, U) {
    U.g([[150, -120], [236, -276]], 7); U.g([[-150, -122], [-130, -178], [130, -178], [150, -122]], 11); U.b(U.k(-250, -120, 500, 280), '#6e4a32', { w: 11 }); U.b(U.o(-120, 26, 92, 92, 20), '#3a3028', { a: 0.5 }); U.b(U.o(-120, 26, 34 + 3 * Math.sin(t * 20), 34, 14), KAIN, { a: 0.2 });
    U.b(U.k(14, -84, 204, 58), KERTAS, { a: 0 }); for (let i = 0; i < 8; i++) U.g([[32 + i * 24, -76], [32 + i * 24, -58]], 4); U.g([[110 + 30 * Math.sin(t * 0.6), -82], [110 + 30 * Math.sin(t * 0.6), -30]], 6, '#c0392b'); for (const x of [60, 170]) U.b(U.o(x, 58, 34, 34, 14), KUNING, { a: 0.2 }); } },
  komputer: { kata: 'komputer|laptop|monitor', gambar(P, t, o, U) {
    U.b([[-210, -200], [210, -200], [218, 70], [-218, 70]], GELAP, { a: 0, w: 11 }); U.b([[-186, -176], [186, -176], [192, 46], [-192, 46]], '#bfdcec', { a: 0 }); for (let i = 0; i < 5; i++) U.g([[-150, -136 + i * 36], [-150 + [220, 160, 250, 120, 190][i], -136 + i * 36]], 8, '#5f7f99');
    if (Math.sin(t * 6) > 0) U.g([[60, 8], [60, 30]], 9, '#33495c'); U.b([[-218, 74], [218, 74], [276, 170], [-276, 170]], '#4c4f53', { a: 0.2 }); for (const y of [100, 122, 144]) U.g([[-200 - y * 0.3, y], [200 + y * 0.3, y]], 6); } },
  kamera: { kata: 'cctv|kamera pengawas|kamera', gambar(P, t, o, U) {
    U.b(U.k(-256, -190, 54, 200), BESI); U.g([[-202, -90], [-110, -90], [-80, -50]], 18); const a = 0.12 * Math.sin(t * 0.6) + 0.14; const R = (k) => U.putar(k, a, -80, -40);
    U.b(R([[-130, -92], [190, -92], [190, 48], [-130, 48]]), '#cfd3d4', { a: 0.2, w: 10 }); U.b(R([[-150, -112], [226, -112], [226, -86], [-150, -86]]), BESI, { a: 0.2 }); U.b(R(U.o(196, -22, 44, 60, 16)), HITAM, { a: 0 }); U.b(R(U.o(204, -30, 16, 20, 10)), '#56708a', { a: 0, w: 3 });
    if (Math.sin(t * 4) > -0.2) U.b(R(U.o(-96, 16, 12, 12, 10)), '#ff3b2e', { a: 0, w: 2 }); } },
  kipas: { kata: 'kipas|kipas angin', gambar(P, t, o, U) {
    U.g([[0, 90], [0, 240]], 16); U.b([[-110, 262], [-84, 232], [84, 232], [110, 262]], BESI); for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.094; U.b(U.putar([[-18, -100], [-54, -210], [30, -226], [30, -100]], a, 0, -80), '#7f97a8', { a: 0.2, w: 6 }); }
    U.g(U.o(0, -80, 180, 180, 28), 9, null, true); U.g(U.o(0, -80, 104, 104, 22), 4, null, true); for (let i = 0; i < 12; i++) { const a = i * 0.5236; U.g([[Math.cos(a) * 34, -80 + Math.sin(a) * 34], [Math.cos(a) * 180, -80 + Math.sin(a) * 180]], 3); } U.b(U.o(0, -80, 32, 32, 14), KUNING, { a: 0.2 }); } },
  kompor: { kata: 'kompor|panci|wajan|memasak|dapur', gambar(P, t, o, U) {
    U.b(U.k(-240, 90, 480, 130), BESI, { w: 10 }); for (const x of [-150, 150]) U.b(U.o(x, 156, 28, 28, 12), HITAM, { a: 0.1 }); for (let i = 0; i < 7; i++) { const x = -96 + i * 32, h = 34 + 14 * Math.sin(t * 11 + i * 2); U.b([[x - 13, 90], [x, 90 - h], [x + 13, 90]], '#5b9bd0', { a: 0, w: 3 }); }
    U.b([[-160, -90], [160, -90], [146, 52], [-146, 52]], '#6b7379', { w: 10 }); U.g([[-160, -58], [-216, -58]], 16); U.g([[160, -58], [216, -58]], 16); U.b([[-170, -94], [-110, -132], [110, -132], [170, -94]], '#7d868c', { a: 0.25 }); U.b(U.o(0, -146, 20, 15, 10), GELAP, { a: 0 }); U.uap(0, -180, t); } },
  ember: { kata: 'ember|baskom|gayung', gambar(P, t, o, U) {
    U.g([[-176, -90], [-120, -230], [0, -270], [120, -230], [176, -90]], 8); U.b([[-180, -90], [180, -90], [130, 210], [-130, 210]], BIRU, { w: 10 }); U.b(U.o(0, -90, 180, 42, 22), '#16222c', { a: 0 }); const r = (t * 0.5) % 1; U.g(U.o(0, -88, 30 + 110 * r, 8 + 24 * r, 18), 4, '#8fb4cf', true); } },
  keran: { kata: 'keran|kran|wastafel|kamar mandi|pancuran', gambar(P, t, o, U) {
    U.b([[-250, 90], [250, 90], [180, 230], [-180, 230]], '#d5d3c8', { a: 0.2, w: 10 }); U.b([[-60, 90], [-60, -120], [-30, -170], [90, -170], [120, -140], [120, -70], [84, -70], [84, -120], [-14, -120], [-14, 90]], BESI, { w: 9 }); U.b([[-86, -190], [12, -190], [12, -166], [-86, -166]], '#6b7379', { a: 0.1 });
    const y = -60 + ((t * 1.1) % 1) ** 2 * 150; U.b(U.o(102, y, 9, 15, 10), '#7fb1d6', { a: 0, w: 3 }); } },
  api: { kata: 'api|unggun|membakar|terbakar|tungku', gambar(P, t, o, U) {
    for (const [x, s, w] of [[0, 1, '#d9622b'], [-70, 0.66, '#d9622b'], [74, 0.72, '#d9622b'], [4, 0.56, '#f3c44e']]) { const g = 14 * Math.sin(t * 8 + x); U.b([[x - 84 * s, 130], [x - 96 * s, 20 * s], [x - 40 * s + g, -110 * s], [x - 26 * s, -50 * s], [x + 12 * s + g, -270 * s], [x + 56 * s, -80 * s], [x + 92 * s, 10], [x + 80 * s, 130]], w, { a: 0, w: 7 }); }
    U.b(U.putar(U.k(-210, 126, 420, 44), 0.14), KAYU); U.b(U.putar(U.k(-210, 136, 420, 44), -0.14), '#6e5231'); } },
  lilin: { kata: 'lilin', gambar(P, t, o, U) {
    U.b([[-62, -90], [-50, -112], [40, -116], [62, -86], [62, 190], [-62, 190]], KERTAS, { a: 0.18 }); U.g([[-34, -96], [-38, -20], [-26, 4]], 7, '#c8b99a'); U.b([[-150, 190], [150, 190], [110, 236], [-110, 236]], KUNING, { a: 0.25 }); U.g([[0, -114], [2, -146]], 7);
    const g = 8 * Math.sin(t * 7); U.sinar(0, -190, 230); U.b([[-24, -146], [-28, -186], [g, -262], [28, -186], [22, -146]], '#ffc65a', { a: 0, w: 4 }); } },
  hujan: { kata: 'gerimis|(?<!tidak |tak )hujan|badai', gambar(P, t, o, U) {
    const a = [[-230, -110], [-250, -170], [-190, -220], [-120, -216], [-70, -272], [30, -274], [84, -226], [170, -236], [240, -180], [226, -112]]; U.b(a, '#6d7780', { gap: 16, a: 0.35 });
    for (let i = 0; i < 22; i++) { const x = -230 + (i * 71) % 470, y = -90 + ((t * 420 + i * 97) % 350); U.g([[x, y], [x - 12, y + 42]], 5, BIRU); } for (const x of [-150, 20, 170]) { const r = (t * 1.3 + x) % 1; U.g(U.o(x, 280, 16 + Math.abs(r) * 34, 5 + Math.abs(r) * 7, 12), 3, BIRU, true); } } },
  kabut: { kata: 'kabut|asap', gambar(P, t, o, U) {
    for (const [x, w] of [[-210, 20], [-90, 13], [60, 24], [200, 15]]) { U.b([[x - w, 250], [x - w * 0.6, -250], [x + w * 0.6, -250], [x + w, 250]], '#3d362d', { a: 0.3, w: 6 }); U.g([[x, -90], [x + 56, -170]], 7); U.g([[x, -140], [x - 50, -214]], 6); }
    P.c.save(); for (let i = 0; i < 9; i++) { const x = -260 + (i * 173) % 520 + 40 * Math.sin(t * 0.35 + i), y = 20 + (i * 67) % 230, r = 120 + (i * 31) % 60; P.c.fillStyle = U.G.gradRadial(P.c, x, y, 8, r, [[0, 'rgba(226,230,226,0.62)'], [1, 'rgba(226,230,226,0)']]); P.c.fillRect(x - r, y - r, r * 2, r * 2); } P.c.restore(); } },
  bulan: { kata: 'rembulan|bulan (purnama|sabit)|cahaya bulan', gambar(P, t, o, U) {
    U.sinar(0, -40, 330); U.b(U.o(0, -40, 186, 186, 30), '#ece4c8', { a: 0.1, w: 8 }); for (const [x, y, r] of [[-60, -90, 34], [50, -10, 46], [-40, 50, 26], [90, -110, 18]]) U.b(U.o(x, y, r, r * 0.86, 12), '#cfc4a2', { a: 0.2, w: 3 }); const d = 24 * Math.sin(t * 0.3); U.b([[-280 + d, 110], [-190 + d, 66], [-70 + d, 88], [50 + d, 58], [190 + d, 90], [270 + d, 118], [60 + d, 142], [-150 + d, 138]], '#5c6670', { a: 0.3, w: 6 }); } },
  bus: { kata: 'bus|angkot|minibus', gambar(P, t, o, U) {
    const y = Math.sin(t * 9) * 2; U.b([[-290, -170 + y], [270, -170 + y], [292, -30 + y], [292, 130 + y], [-290, 130 + y]], '#6f7f5c', { gap: 18, a: 0.22, w: 10 }); for (let i = 0; i < 4; i++) U.b(U.k(-262 + i * 106, -132 + y, 88, 104), i === 2 ? '#e7cf8d' : '#1c1f22', { a: 0, w: 6 }); { const x = -262 + 2 * 106 + 44; U.b([[x - 26, -28 + y], [x - 20, -66 + y], [x + 20, -66 + y], [x + 26, -28 + y]], HITAM, { a: 0, w: 2 }); U.b(U.o(x, -86 + y, 17, 21, 12), HITAM, { a: 0, w: 2 }); }
    U.b([[174, -132 + y], [254, -132 + y], [272, 120 + y], [174, 120 + y]], '#3b4348', { a: 0.1, w: 6 }); U.g([[-290, 40 + y], [170, 40 + y]], 8); for (const x of [-180, 90]) { U.b(U.o(x, 136, 56, 56, 18), GELAP, { a: 0 }); U.b(U.o(x, 136, 24, 24, 12), KAIN, { a: 0 }); } } },
  kereta: { kata: 'kereta|rel|stasiun|gerbong', gambar(P, t, o, U) {
    for (let i = 0; i < 6; i++) { const y = 90 + i * i * 7, w = 120 + i * 34; U.b(U.k(-w, y, w * 2, 12 + i * 2), KAYU, { a: 0, w: 5 }); } U.g([[-70, 76], [-220, 284]], 12); U.g([[70, 76], [220, 284]], 12); U.sinar(0, -60, 250);
    U.b([[-130, 80], [-140, -170], [-90, -240], [90, -240], [140, -170], [130, 80]], '#4f5b66', { w: 11 }); U.b([[-96, -110], [-88, -190], [88, -190], [96, -110]], HITAM, { a: 0 }); for (const x of [-74, 74]) U.b(U.o(x, 6, 24, 24, 14), '#ffe08a', { a: 0, w: 6 }); U.b(U.k(-24, -60, 48, 34), KERTAS, { a: 0, w: 5 }); } },
  sepeda: { kata: 'sepeda', gambar(P, t, o, U) {
    for (const x of [-160, 160]) { U.g(U.o(x, 90, 116, 116, 26), 11, null, true); for (let i = 0; i < 6; i++) { const a = i * 0.5236 + t * 0.4; U.g([[x - Math.cos(a) * 110, 90 - Math.sin(a) * 110], [x + Math.cos(a) * 110, 90 + Math.sin(a) * 110]], 2); } } U.g([[-160, 90], [-60, -80], [96, -80], [0, 96], [-160, 90]], 13, MERAH); U.g([[-60, -80], [0, 96]], 13, MERAH); U.g([[160, 90], [96, -80], [84, -150], [136, -168]], 11); U.b([[-116, -112], [-10, -118], [-6, -98], [-70, -84]], GELAP, { a: 0 }); U.g([[-64, -100], [-56, -76]], 9); U.b(U.o(0, 96, 24, 24, 12), BESI, { a: 0 }); } },
  karcis: { kata: 'karcis|tiket|struk|kuitansi|amplop|undangan|kartu', gambar(P, t, o, U) {
    const R = (k) => U.putar(k, -0.1 + 0.015 * Math.sin(t)); U.b(R([[-260, -130], [260, -130], [260, -30], [236, 0], [260, 30], [260, 130], [-260, 130], [-260, 30], [-236, 0], [-260, -30]]), KERTAS, { a: 0.08, w: 9 }); for (let i = 0; i < 6; i++) U.g(R([[110, -116 + i * 42], [110, -96 + i * 42]]), 5); U.g(R([[-206, -76], [40, -76]]), 11); for (const y of [-26, 14, 54]) U.g(R([[-206, y], [y === 14 ? -20 : 50, y]]), 6, '#6b5d48'); U.g(R(U.o(184, 0, 42, 42, 16)), 7, '#a8322a', true); } },
  buku: { kata: 'buku|diary', gambar(P, t, o, U) {
    U.b([[-280, -130], [0, -96], [280, -130], [280, 160], [0, 196], [-280, 160]], MERAH, { a: 0.2, w: 10 }); U.b([[-262, -146], [-130, -160], [0, -112], [0, 176], [-130, 130], [-262, 142]], KERTAS, { a: 0.06 }); U.b([[262, -146], [130, -160], [0, -112], [0, 176], [130, 130], [262, 142]], KERTAS, { a: 0.06 }); for (let i = 0; i < 6; i++) { U.g([[-226, -100 + i * 36], [-40, -76 + i * 38]], 5, '#6b5d48'); if (i < 3) U.g([[40, -76 + i * 38], [226, -100 + i * 36]], 5, '#6b5d48'); } } },
  kucing: { kata: 'kucing', gambar(P, t, o, U) {
    const e = 26 * Math.sin(t * 1.6); U.g([[110, 190], [220, 170], [250, 70 + e], [206, 10 + e]], 26, HITAM); U.b([[-110, 210], [-96, 20], [-50, -60], [50, -60], [104, 40], [130, 210]], '#2b2724', { gap: 12, a: 0.4 }); U.b([[-112, -108], [-120, -250], [-58, -204], [22, -204], [82, -250], [78, -108], [34, -50], [-66, -50]], '#2b2724', { gap: 12, a: 0.3 });
    const k = Math.sin(t * 0.9) > -0.96 ? 1 : 0.1; for (const x of [-62, 26]) { U.b(U.o(x, -132, 21, 19 * k + 1, 12), '#e6cf5a', { a: 0, w: 3 }); U.b(U.o(x, -132, 5, 16 * k + 1, 8), HITAM, { a: 0, w: 1 }); } U.g([[-26, -92], [-18, -84], [-10, -92]], 5, KAIN); for (const s of [-1, 1]) for (const y of [-92, -78]) U.g([[-18 + s * 34, y], [-18 + s * 118, y - 8]], 3, KAIN); } },
  anjing: { kata: 'anjing', gambar(P, t, o, U) {
    const e = 16 * Math.sin(t * 5); U.g([[-190, 10], [-262, -60 + e]], 20, '#4a3a2a'); U.b([[-200, -10], [90, -30], [120, 90], [-190, 96]], '#6a523a', { gap: 12 }); for (const x of [-180, -130, 50, 96]) U.b([[x - 16, 80], [x + 18, 80], [x + 14, 224], [x - 12, 224]], '#5b4631', { a: 0.3, w: 7 }); U.b([[60, 20], [80, -120], [120, -170], [190, -160], [270, -112], [270, -80], [190, -66], [140, 30]], '#6a523a', { gap: 12 }); U.b([[104, -160], [86, -80], [122, -70], [146, -150]], '#3b2c1e', { a: 0.2, w: 7 }); U.b(U.o(182, -124, 9, 9, 10), '#f0e2a0', { a: 0, w: 3 }); U.b(U.o(266, -104, 14, 11, 10), HITAM, { a: 0, w: 2 }); } },
  burung: { kata: 'burung|gagak|burung hantu|ayam|kokok', gambar(P, t, o, U) {
    U.g([[-280, 150], [280, 130]], 20, KAYU); const a = 0.05 * Math.sin(t * 2); const R = (k) => U.putar(k, a, 0, 130); U.b(R([[-90, 130], [-120, 0], [-70, -110], [20, -130], [90, -60], [100, 60], [50, 132]]), '#26262b', { gap: 11, a: 0.4 }); U.b(R([[-120, 20], [-200, 200], [-130, 190], [-60, 100]]), '#1c1c20', { a: 0.3 }); U.b(R(U.o(50, -140, 74, 68, 18)), '#26262b', { a: 0.3 }); U.b(R([[112, -158], [200, -128], [114, -112]]), KUNING, { a: 0.2, w: 6 }); U.b(R(U.o(72, -152, 12, 12, 10)), '#e8e2c6', { a: 0, w: 3 }); for (const x of [-20, 30]) U.g([[x, 128], [x, 156]], 8, KUNING); } },
  baju: { kata: 'baju|gaun|daster|kebaya|seragam|kain|sarung', gambar(P, t, o, U) {
    const s = 10 * Math.sin(t * 1.1); U.g([[0, -214], [0, -250], [20, -268], [2, -284]], 8); U.g([[-120, -160], [0, -216], [120, -160]], 9); U.b([[-56, -186], [-140, -150], [-186, -20], [-136, 0], [-94, -80], [-86, 0], [-150 + s, 270], [150 + s, 270], [86, 0], [94, -80], [136, 0], [186, -20], [140, -150], [56, -186], [0, -140]], '#d8d2c2', { gap: 17, a: 0.2 }); for (const x of [-60, 0, 62]) U.g([[x * 0.6, 20], [x + s, 262]], 4); U.g([[-86, 0], [86, 0]], 6); } },
  topi: { kata: 'topi|peci|caping', gambar(P, t, o, U) {
    U.b([[-270, 90], [-150, 40], [150, 40], [270, 90], [160, 136], [-160, 136]], '#6b5638', { w: 10 }); U.b([[-150, 70], [-130, -120], [-60, -160], [0, -138], [60, -160], [130, -120], [150, 70], [0, 100]], '#7d6644', { w: 10 }); U.b([[-150, 70], [-146, 24], [0, 54], [146, 24], [150, 70], [0, 100]], HITAM, { a: 0, w: 5 }); } },
  kacamata: { kata: 'kacamata', gambar(P, t, o, U) {
    for (const x of [-130, 130]) { U.b(U.o(x, 20, 104, 92, 22), KACA, { a: 0, w: 14, isi: 0.55 }); U.g([[x - 50, 40], [x + 10, -34]], 7, '#ffffff'); } U.g([[-30, 0], [0, -20], [30, 0]], 13); U.g([[-232, 0], [-262, -110]], 11); U.g([[232, 0], [262, -110]], 11); } },
  botol: { kata: 'botol|termos|obat|sirup|galon', gambar(P, t, o, U) {
    U.b([[-40, -250], [40, -250], [40, -130], [96, -60], [96, 210], [-96, 210], [-96, -60], [-40, -130]], '#6f8f6e', { a: 0.15, w: 10 }); U.b(U.k(-46, -284, 92, 44), KAYU, { a: 0.3 }); const g = 5 * Math.sin(t * 1.8); U.b([[-90, 60 + g], [90, 60 - g], [90, 204], [-90, 204]], '#3f5a4b', { a: 0, w: 4 }); U.b(U.k(-96, -24, 192, 120), KERTAS, { a: 0.06, w: 6 }); U.g([[-60, 14], [60, 14]], 7); U.g([[-60, 44], [30, 44]], 5); } },
  kasir: { kata: 'kasir|minimarket|toko|warung|kios|swalayan', gambar(P, t, o, U) {
    const n = Math.sin(t * 13) * Math.sin(t * 3.1) > -0.55; U.b(U.k(-270, -130, 540, 370), '#b8ab90', { gap: 20, a: 0.18, w: 10 }); for (let i = 0; i < 6; i++) U.b([[-290 + i * 97, -196], [-193 + i * 97, -196], [-193 + i * 97, -110], [-241 + i * 97, -92], [-290 + i * 97, -110]], i % 2 ? KERTAS : MERAH, { a: 0.1, w: 6 }); U.b(U.k(-150, -270, 300, 62), n ? '#ffe9a6' : '#6d654c', { a: 0, w: 8 }); for (const x of [-90, -20, 50]) U.g([[x, -240], [x + 40, -240]], 9);
    U.b(U.k(-236, -64, 270, 210), n ? '#f6e2a8' : '#8d8158', { a: 0, w: 8 }); for (const y of [0, 70]) U.g([[-236, y], [34, y]], 6); for (let i = 0; i < 6; i++) U.b(U.k(-222 + i * 42, -36 + (i % 2) * 6, 26, 34 - (i % 2) * 6), [BIRU, MERAH, HIJAU][i % 3], { a: 0, w: 4 }); U.b(U.k(76, -64, 150, 304), '#3b4348', { a: 0.1, w: 8 }); U.b(U.o(98, 100, 8, 14, 8), KUNING, { a: 0, w: 3 }); } },
  sekolah: { kata: 'sekolah|ruang kelas|papan tulis', gambar(P, t, o, U) {
    U.b(U.k(-290, -220, 580, 360), KAYU, { a: 0.3, w: 10 }); U.b(U.k(-264, -196, 528, 312), '#2f4438', { gap: 24, a: 0.15, w: 6 }); for (let i = 0; i < 4; i++) U.g([[-220, -146 + i * 56], [-220 + [330, 250, 380, 150][i], -146 + i * 56 + (i % 2) * 5]], 7, '#dfe6df'); U.b(U.k(-120, 118, 240, 16), KAYU2, { a: 0, w: 5 }); U.b(U.k(-60, 104, 46, 14), '#fff', { a: 0, w: 3 }); for (const x of [-230, 230]) U.g([[x, 140], [x, 250]], 14); } },
  ranjang_rs: { kata: 'rumah sakit|brankar|puskesmas|klinik|perawat|infus', gambar(P, t, o, U) {
    U.b([[-270, 20], [250, 20], [250, 74], [-270, 74]], '#d9dcda', { a: 0.12, w: 9 }); U.b([[-262, 18], [-200, -90], [-130, -80], [-150, 18]], '#eef0ee', { a: 0.1 }); U.b([[-130, 18], [-60, -36], [120, -26], [246, 6], [246, 22]], '#a9bfc4', { a: 0.25 }); for (const x of [-240, 220]) { U.g([[x, 74], [x, 210]], 11, BESI); U.b(U.o(x, 226, 18, 18, 12), HITAM, { a: 0 }); } U.g([[-270, -110], [-270, 74]], 11, BESI); U.g([[250, -50], [250, 74]], 11, BESI);
    U.g([[180, 210], [180, -270], [240, -270]], 9, BESI); U.b([[214, -262], [268, -262], [262, -160], [220, -160]], '#cfe3ea', { a: 0.1, w: 6 }); U.g([[241, -160], [236, -60], [150, -30]], 4); const y = -156 + ((t * 0.8) % 1) * 40; U.b(U.o(241, y, 4, 7, 8), '#6aa0c0', { a: 0, w: 1 }); } },
  jembatan: { kata: 'jembatan|sungai|danau|kolam|rawa', gambar(P, t, o, U) {
    U.b([[-300, 120], [300, 120], [300, 270], [-300, 270]], '#2f4656', { a: 0, w: 6 }); for (let i = 0; i < 9; i++) { const x = -260 + (i * 127) % 500 + 16 * Math.sin(t + i), y = 146 + (i * 37) % 110; U.g([[x, y], [x + 62, y]], 5, '#7f9db0'); } for (const x of [-190, 0, 190]) U.b(U.k(x - 14, 30, 28, 130), '#5a4632', { a: 0.4, w: 7 }); U.b([[-300, 0], [0, -40], [300, 0], [300, 36], [0, -4], [-300, 36]], KAYU, { w: 9 }); for (let i = 0; i < 7; i++) { const x = -270 + i * 90, y = -Math.abs(1 - Math.abs(x) / 300) * 40; U.g([[x, y], [x, y - 110]], 9, KAYU); } U.g([[-300, -104], [0, -146], [300, -104]], 10, KAYU); } },
  sawah: { kata: 'sawah|ladang|padi|alang-alang|ilalang|rumput', gambar(P, t, o, U) {
    for (let r = 0; r < 3; r++) for (let i = 0; i < 13; i++) { const x = -290 + i * 48 + r * 16, y = 60 + r * 90, g = 16 * Math.sin(t * 1.4 + i * 0.6 + r), h = 150 + ((i * 37 + r * 11) % 60); U.g([[x, y + 60], [x + g * 0.4, y - h * 0.4], [x + g, y - h]], 6, r === 2 ? HIJAU : '#46523a'); U.g([[x + g, y - h], [x + g + 14, y - h + 26]], 9, KUNING); } } },
  nisan: { kata: 'makam|kuburan|nisan|pemakaman', gambar(P, t, o, U) {
    U.b([[-280, 210], [-190, 130], [200, 130], [286, 210], [200, 250], [-200, 250]], '#5d5038', { gap: 11 }); U.b([[-110, 150], [-116, -110], [-84, -190], [0, -226], [84, -190], [116, -110], [110, 150]], '#9a968a', { gap: 16, a: 0.3, w: 10 }); U.g([[-60, -90], [60, -90]], 7); U.g([[-60, -50], [40, -50]], 7); U.g([[70, -200], [44, -140], [66, -100]], 6); for (const [x, h] of [[-230, 60], [-200, 80], [210, 74], [240, 54]]) U.g([[x, 200], [x + 8 * Math.sin(t * 1.5 + x), 200 - h]], 6, HIJAU); } },
  ayunan: { kata: 'ayunan|taman|perosotan', gambar(P, t, o, U) {
    U.g([[-230, 250], [-160, -260], [160, -260], [230, 250]], 16, BESI); U.g([[-120, 250], [-160, -260]], 11, BESI); U.g([[120, 250], [160, -260]], 11, BESI); const a = 0.3 * Math.sin(t * 1.7); const R = (k) => U.putar(k, a, 0, -260); U.g(R([[-62, -256], [-62, 100]]), 6); U.g(R([[62, -256], [62, 100]]), 6); U.b(R(U.k(-86, 96, 172, 24)), KAYU, { a: 0.3 }); } },
  tenda: { kata: 'tenda|kemah|berkemah|pendaki|mendaki|gunung|bukit', gambar(P, t, o, U) {
    U.b([[-300, 60], [-150, -190], [-70, -90], [60, -260], [300, 60]], '#4b5550', { gap: 20, a: 0.3, w: 6 }); U.b([[-210, 210], [0, -60], [210, 210]], '#8a6b3c', { w: 10 }); const g = 6 * Math.sin(t * 1.5); U.b([[-70, 210], [g, -20], [70, 210]], '#f0cf86', { a: 0, w: 7 }); U.b([[-24, 210], [-20, 120], [20, 120], [24, 210]], HITAM, { a: 0, w: 2 }); U.b(U.o(0, 98, 17, 20, 12), HITAM, { a: 0, w: 2 }); } },
  biola: { kata: 'gitar|biola|piano|gamelan|gong|seruling', gambar(P, t, o, U) {
    const R = (k) => U.putar(k, 0.3); U.b(R([[-22, -290], [22, -290], [18, -60], [-18, -60]]), '#4d3521', { a: 0.2, w: 8 }); U.b(R([[-70, -60], [70, -60], [96, -10], [70, 40], [126, 120], [100, 214], [0, 240], [-100, 214], [-126, 120], [-70, 40], [-96, -10]]), '#a5662f', { w: 10, a: 0.3 }); U.b(R(U.o(0, 66, 40, 40, 16)), HITAM, { a: 0 }); for (const x of [-9, -3, 3, 9]) U.g(R([[x, -280], [x + Math.sin(t * 40 + x) * 1.5, 170]]), 2, KERTAS); U.b(R(U.k(-46, 166, 92, 16)), GELAP, { a: 0, w: 4 }); } }
};

/** Alat gambar ringkas di atas pena tinta senter.js, lalu bungkus tiap benda menjadi fungsi OBJ(P,t,o). */
function pasang(OBJ, alat) {
  const { gar, isi, arsir, bulat, kotak, putar, G } = alat;
  Object.entries(BENDA_TAMBAHAN).forEach(([nama, d]) => {
    OBJ[nama] = (P, t, o) => {
      const U = {
        G, k: kotak, o: bulat, putar: (p, a, cx = 0, cy = 0) => putar(p, a, cx, cy),
        b: (p, warna, q = {}) => { isi(P, p, warna, q.isi === undefined ? 1 : q.isi); if (q.a !== 0) arsir(P, p, { gap: q.gap || 13, a: q.a || 0.35, ...(q.sudut !== undefined ? { sudut: q.sudut } : {}) }); gar(P, p, { tutup: true, w: q.w || 8 }); },
        g: (p, w = 6, warna = null, tutup = false) => gar(P, p, { w, tutup, ...(warna ? { warna } : {}) }),
        sinar: (x, y, r) => { P.c.save(); P.c.globalCompositeOperation = 'lighter'; P.c.fillStyle = G.gradRadial(P.c, x, y, 10, r, [[0, 'rgba(255,215,140,0.45)'], [1, 'rgba(255,215,140,0)']]); P.c.fillRect(x - r, y - r, r * 2, r * 2); P.c.restore(); },
        uap: (x, y, tt) => { for (let i = 0; i < 3; i++) { const f = (tt * 0.4 + i / 3) % 1; const q = []; for (let k = 0; k < 6; k++) q.push([x - 60 + i * 60 + 12 * Math.sin(k * 1.3 + tt * 2), y - f * 40 - k * 16]); P.c.save(); P.c.globalAlpha = 0.7 * (1 - f); gar(P, q, { w: 7, warna: '#cfd3d0' }); P.c.restore(); } }
      };
      d.gambar(P, t, o || {}, U);
    };
  });
}
module.exports = { BENDA_TAMBAHAN, pasang, NAMA: Object.keys(BENDA_TAMBAHAN) };
