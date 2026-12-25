/**
 * Studio v8 — mesin/cerita-barang.js : barang untuk SATIR CERITA yang disusun dari potongan umum (mesin/cerita-umum.js).
 * Tambah barang di SATU tempat: nama: [lebar, tinggi, (ctx, t) => gambar]. Titik asal = tengah bawah, ukuran = ukuran di layar saat skala 1
 * (tokoh ±810). Ukurannya dipakai mengatur letak supaya tidak menutupi tokoh; dicocokkan dengan gambarnya oleh uji-worker/satir-umum.js.
 */
(function (root) {
  'use strict';
  const M = root.MESIN, G = M.g, T = M.teks, A = M.ALAT_CERITA, { R, O, poli, di } = A;
  const L = (c, p, w, f) => G.garis(c, p, w, f);
  /** benda satir yang sudah ada, dikecilkan ke ukuran sebenarnya; dy = geser supaya alasnya tepat di 0 */
  const pakai = (nama, k, dy = 0) => (c, t) => M.BENDA[nama](c, 0, dy * k, k, { t }, {});
  const baju = (c, f, o = {}) => { // kaos terlipat rapi (dipegang, di rak, atau ditumpuk)
    poli(c, [[-62, -96], [-26, -112], [26, -112], [62, -96], [62, 0], [-62, 0]], f); c.beginPath(); c.arc(0, -110, 24, 0, Math.PI); c.lineWidth = 9; c.strokeStyle = M.warna.gelap(f, 0.25); c.stroke();
    L(c, [-30, -90, -30, -8], 4, M.warna.gelap(f, 0.18)); L(c, [30, -90, 30, -8], 4, M.warna.gelap(f, 0.18)); if (o.garis) R(c, -62, -56, 124, 16, 0, o.garis);
  };
  const mangkuk = (c, f, isi) => { O(c, 0, -74, 78, 20, M.warna.gelap(f, 0.18)); isi(); c.beginPath(); c.moveTo(-80, -72); c.quadraticCurveTo(-66, -6, -34, -4); c.lineTo(34, -4); c.quadraticCurveTo(66, -6, 80, -72); c.quadraticCurveTo(0, -46, -80, -72); c.closePath(); c.fillStyle = f; c.fill(); R(c, -34, -8, 68, 8, 4, M.warna.gelap(f, 0.25)); };
  const uap = (c, t, y) => { c.save(); c.globalAlpha = 0.55; for (const x of [-22, 6, 32]) { c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(x + Math.sin(t * 3 + i * 0.8 + x) * 7, y - i * 7); c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = '#fff'; c.stroke(); } c.restore(); };
  const gelas = (c, isi, y = -78) => { poli(c, [[-34, -110], [34, -110], [27, 0], [-27, 0]], 'rgba(214,236,248,.95)'); if (isi) poli(c, [[-32 + (y + 110) * 0.05, y], [32 - (y + 110) * 0.05, y], [25, -6], [-25, -6]], isi); L(c, [-20, -96, -16, -16], 6, 'rgba(255,255,255,.85)'); };
  const daun = (c, n, w1, w2, s, miring = 0) => { for (let i = 0; i < n; i++) { c.save(); c.translate(0, -66); c.rotate((-1.15 + (i * 2.3) / (n - 1)) * (1 + miring) + (miring ? 0.25 * (i % 2 ? 1 : -1) : 0)); O(c, 0, -62 * s, 17, 58 * s, i % 2 ? w1 : w2); c.restore(); } };
  const potBunga = (c) => { poli(c, [[-46, -72], [46, -72], [34, 0], [-34, 0]], '#C0623B'); R(c, -52, -82, 104, 22, 6, '#D9754B'); };

  const B = {
    // dari contoh Sabun
    sabun: [132, 74, A.BARANG.sabun], keripik: [122, 160, A.BARANG.keripik], minuman: [62, 184, A.BARANG.minuman], sandal: [134, 156, A.BARANG.sandal], tisu: [88, 112, A.BARANG.tisu], biskuit: [68, 130, A.BARANG.biskuit], mi: [100, 84, A.BARANG.mi],
    // dari benda Satir harian
    uang: [124, 72, pakai('uang', 0.5)], buku: [132, 114, pakai('buku', 0.5)], sepatu: [168, 108, pakai('sepatu', 0.6, 4)], payung_buka: [420, 420, null], kado: [124, 132, pakai('kado', 0.5)], celengan: [168, 158, pakai('celengan', 0.6)],
    kucing: [172, 186, pakai('kucing', 0.66)], jam_weker: [118, 135, (c, t, menit = 240) => { pakai('jam_weker', 0.36, -20)(c, t); const a = menit / 30 * Math.PI, b = menit / 360 * Math.PI; L(c, [0, -64, Math.sin(a) * 28, -64 - Math.cos(a) * 28], 6, '#1D1A2B'); L(c, [0, -64, Math.sin(b) * 20, -64 - Math.cos(b) * 20], 8, '#1D1A2B'); O(c, 0, -64, 5, 5, '#1D1A2B'); }], nasi_piring: [210, 108, pakai('nasi_piring', 0.7)], sambal: [118, 102, pakai('sambal', 0.42)], es_teh: [78, 163, pakai('es_teh', 0.55)],
    telur: [140, 96, pakai('telur', 0.5)], obat: [68, 105, pakai('obat', 0.4)], galon: [104, 195, pakai('galon', 0.65)], lampu: [140, 152, (c) => pakai('lampu', 0.5, 17)(c, 0.1)], minyak: [76, 145, pakai('minyak_goreng', 0.5)], beras: [152, 198, pakai('karung_beras', 0.65)],
    motor: [420, 268, null], dompet: [126, 77, pakai('dompet', 0.45)],
    // belanja
    keranjang: [360, 158, null], kresek: [256, 296, (c) => { di(c, -34, -150, 0.7, -0.2, A.BARANG.keripik); di(c, 46, -140, 0.7, 0.24, A.BARANG.minuman); A.kresek(c, 0, 0, 1); }],
    paket: [190, 150, (c) => { R(c, -95, -150, 190, 150, 8, '#C99A66'); R(c, -95, -150, 190, 30, 6, '#B78850'); R(c, -18, -150, 36, 150, 0, '#E3C79B'); R(c, 28, -78, 52, 44, 4, '#fff'); for (const y of [-68, -58, -48]) R(c, 34, y, 40, 4, 2, '#8A94A6'); }],
    kotak_sepatu: [180, 104, (c) => { R(c, -84, -80, 168, 80, 6, '#E05A4F'); R(c, -90, -104, 180, 32, 6, '#C8453B'); T.tulis(c, 'SEPATU', 0, -38, { ukuran: 30, warna: '#fff' }); }],
    kardus: [220, 170, (c) => { poli(c, [[-84, -118], [84, -118], [110, -166], [-110, -166]], '#9C6B3C'); poli(c, [[-84, -118], [-84, -150], [-112, -170], [-112, -134]], '#D3A56F'); poli(c, [[84, -118], [84, -150], [112, -170], [112, -134]], '#D3A56F'); R(c, -84, -120, 168, 120, 5, '#C99A66'); R(c, -84, -120, 168, 14, 3, '#B78850'); R(c, -16, -106, 32, 106, 0, '#DDBB8B'); }],
    genangan: [320, 40, (c) => { O(c, 0, -16, 160, 18, '#8CC8EE'); O(c, -34, -20, 84, 8, '#BFE2F7'); O(c, 118, -4, 44, 8, '#8CC8EE'); }], kopi_tumpah: [330, 112, (c) => { O(c, -52, -12, 110, 13, '#5A3318'); O(c, -80, -15, 56, 5, '#8A5A34'); O(c, 40, -8, 70, 8, '#5A3318'); di(c, 126, -40, 1, -1.5, () => { G.garis(c, [36, -58, 62, -54, 60, -26, 34, -20], 11, '#DCE3EA'); R(c, -40, -80, 80, 114, 14, '#F4F7FA'); O(c, 0, -78, 40, 11, '#C9D3DC'); O(c, 0, -77, 31, 7, '#5A3318'); }); }],
    kaos: [124, 112, (c) => baju(c, '#F25F5C')], kaos_kuning: [124, 112, (c) => baju(c, '#F6C23E')], kaos_hitam: [124, 112, (c) => baju(c, '#2B2D35')], kemeja: [124, 112, (c) => { baju(c, '#7FB8E8', { garis: '#fff' }); }],
    jaket: [136, 122, (c) => { poli(c, [[-68, -100], [-28, -122], [28, -122], [68, -100], [68, 0], [-68, 0]], '#2A9D8F'); L(c, [0, -112, 0, 0], 7, '#1C6E64'); poli(c, [[-28, -122], [0, -92], [28, -122], [18, -122], [0, -108], [-18, -122]], '#1C6E64'); R(c, -54, -44, 36, 8, 4, '#1C6E64'); R(c, 18, -44, 36, 8, 4, '#1C6E64'); }],
    celana: [104, 132, (c) => { poli(c, [[-46, -132], [46, -132], [52, 0], [8, 0], [0, -84], [-8, 0], [-52, 0]], '#3D5A80'); R(c, -48, -132, 96, 18, 4, '#2B4263'); L(c, [0, -114, 0, -86], 4, '#2B4263'); }],
    kaos_kaki: [118, 118, (c) => { for (const [x, f] of [[24, '#D9DEE8'], [-22, '#fff']]) { c.save(); c.translate(x, 0); c.beginPath(); c.moveTo(-22, -118); c.lineTo(20, -118); c.lineTo(20, -46); c.quadraticCurveTo(36, -40, 34, -18); c.quadraticCurveTo(30, 0, 4, 0); c.quadraticCurveTo(-22, -2, -22, -40); c.closePath(); c.fillStyle = f; c.fill(); R(c, -22, -108, 42, 9, 0, '#E63946'); R(c, -22, -92, 42, 9, 0, '#2F6FED'); c.restore(); } }],
    topi: [150, 82, (c) => { c.beginPath(); c.moveTo(-58, -14); c.quadraticCurveTo(-56, -82, 4, -82); c.quadraticCurveTo(60, -80, 60, -14); c.closePath(); c.fillStyle = '#7B5CFF'; c.fill(); c.beginPath(); c.ellipse(26, -12, 56, 12, 0.04, 0, 7); c.fillStyle = '#5B3FD6'; c.fill(); O(c, 4, -80, 8, 6, '#5B3FD6'); }],
    kursi: [190, 330, (c) => { for (const x of [-78, 62]) R(c, x, -150, 16, 150, 4, '#8A5A33'); R(c, -84, -330, 18, 200, 6, '#A87344'); R(c, 66, -330, 18, 200, 6, '#A87344'); for (const y of [-316, -262]) R(c, -74, y, 148, 30, 8, '#BD8653'); R(c, -95, -166, 190, 30, 10, '#C9935F'); }],
    // rumah
    kabel: [120, 92, (c) => { c.lineWidth = 9; c.strokeStyle = '#F7F9FB'; for (const [x, y, a, b] of [[0, -42, 46, 34], [6, -38, 32, 22]]) { c.beginPath(); c.ellipse(x, y, a, b, 0.1, 0, 7); c.strokeStyle = '#D5DCE4'; c.lineWidth = 13; c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 8; c.stroke(); } L(c, [-40, -26, -54, -70], 8, '#fff'); R(c, -60, -92, 18, 28, 4, '#8A94A6'); R(c, 30, -30, 30, 26, 6, '#fff'); R(c, 36, -6, 5, 6, 1, '#8A94A6'); R(c, 48, -6, 5, 6, 1, '#8A94A6'); }],
    kunci: [92, 96, (c) => { c.beginPath(); c.arc(0, -78, 14, 0, 7); c.lineWidth = 7; c.strokeStyle = '#8A94A6'; c.stroke(); for (const [r, f] of [[0.42, '#C9A227'], [-0.3, '#E2BE45']]) { c.save(); c.translate(0, -68); c.rotate(r); c.beginPath(); c.arc(0, 14, 14, 0, 7); c.lineWidth = 9; c.strokeStyle = f; c.stroke(); R(c, -5, 26, 10, 42, 2, f); R(c, 4, 46, 11, 7, 1, f); R(c, 4, 58, 9, 7, 1, f); c.restore(); } O(c, -34, -46, 13, 18, '#E63946'); }],
    remote: [48, 132, (c) => { R(c, -24, -132, 48, 132, 12, '#2B2F3A'); O(c, 0, -112, 7, 7, '#E63946'); for (let y = -90; y < -20; y += 20) for (const x of [-12, 0, 12]) R(c, x - 4, y, 8, 11, 2, '#AEB7C4'); }],
    bantal: [170, 108, (c) => { c.beginPath(); c.moveTo(-80, -100); c.quadraticCurveTo(0, -84, 80, -100); c.quadraticCurveTo(66, -52, 82, -6); c.quadraticCurveTo(0, -18, -82, -6); c.quadraticCurveTo(-66, -52, -80, -100); c.closePath(); c.fillStyle = '#FFC93C'; c.fill(); L(c, [-50, -54, 50, -54], 6, '#E5AE1F'); L(c, [0, -80, 0, -26], 6, '#E5AE1F'); }],
    wadah: [150, 84, (c) => { poli(c, [[-68, -72], [68, -72], [58, 0], [-58, 0]], 'rgba(127,196,255,.92)'); R(c, -75, -84, 150, 16, 6, '#5AA9E6'); R(c, -46, -52, 92, 24, 6, 'rgba(255,255,255,.55)'); }],
    tutup_wadah: [150, 30, (c) => { R(c, -75, -24, 150, 24, 9, '#E63946'); R(c, -58, -30, 116, 12, 6, '#F2707B'); }],
    tutup_lain: [118, 30, (c) => { R(c, -59, -24, 118, 24, 9, '#2BB673'); R(c, -44, -30, 88, 12, 6, '#6AD49C'); }],
    panci: [190, 118, (c) => { R(c, -76, -92, 152, 92, 16, '#AEB7C4'); R(c, -95, -74, 24, 14, 6, '#4A5763'); R(c, 71, -74, 24, 14, 6, '#4A5763'); R(c, -82, -102, 164, 16, 6, '#8D99A6'); O(c, 0, -108, 14, 10, '#4A5763'); R(c, -58, -76, 14, 60, 6, 'rgba(255,255,255,.5)'); }],
    wajan: [262, 74, (c) => { c.translate(-42, 0); R(c, 60, -52, 112, 14, 7, '#4A3426'); c.beginPath(); c.moveTo(-86, -58); c.quadraticCurveTo(-60, 0, -10, 0); c.quadraticCurveTo(40, 0, 68, -58); c.closePath(); c.fillStyle = '#2F343D'; c.fill(); O(c, -9, -58, 78, 12, '#444B57'); O(c, -12, -60, 44, 9, '#3A2415'); O(c, -8, -62, 18, 5, '#5A3A1C'); }],
    bumbu: [136, 118, (c) => { for (const [x, f, g] of [[-46, '#E63946', '#8E1F2B'], [0, '#F4A261', '#A85B1F'], [46, '#2A9D8F', '#17635A']]) { R(c, x - 20, -92, 40, 92, 8, 'rgba(235,244,250,.95)'); R(c, x - 20, -66, 40, 66, 8, f); R(c, x - 21, -112, 42, 22, 6, g); } }],
    kunci_inggris: [52, 176, (c) => { R(c, -13, -132, 26, 132, 12, '#8D99A6'); O(c, 0, -142, 26, 30, '#8D99A6'); poli(c, [[-13, -180], [13, -180], [10, -140], [-10, -140]], '#EDF3F6'); O(c, 0, -18, 6, 6, '#5E6C79'); R(c, -6, -116, 12, 74, 6, '#AEB7C4'); }],
    meteran: [170, 206, (c, t) => { R(c, -85, -206, 170, 206, 14, '#E8ECF1'); R(c, -70, -192, 140, 78, 8, '#20302A'); T.tulis(c, '00,42', 0, -152, { ukuran: 42, warna: Math.floor(t * 3) % 2 ? '#FF6B6B' : '#7A2A2A' }); O(c, 56, -96, 9, 9, Math.floor(t * 3) % 2 ? '#FF3B3B' : '#7A2A2A'); for (let i = 0; i < 6; i++) R(c, -62 + (i % 3) * 32, -100 + Math.floor(i / 3) * 34, 24, 24, 5, '#AEB7C4'); }],
    keran: [190, 128, (c) => { R(c, 40, -100, 55, 26, 6, '#8D99A6'); R(c, 84, -114, 14, 54, 5, '#5E6C79'); R(c, -52, -96, 104, 22, 10, '#AEB7C4'); c.beginPath(); c.moveTo(-52, -96); c.quadraticCurveTo(-86, -92, -84, -52); c.lineTo(-60, -52); c.quadraticCurveTo(-60, -74, -40, -74); c.closePath(); c.fillStyle = '#AEB7C4'; c.fill(); R(c, 0, -122, 14, 30, 4, '#8D99A6'); R(c, -28, -128, 70, 14, 7, '#E63946'); }],
    tanaman: [220, 188, (c) => { daun(c, 7, '#3C9D5D', '#2E8049', 1); potBunga(c); }], tanaman_layu: [184, 150, (c) => { daun(c, 6, '#A88B4A', '#8E7338', 0.85, 0.55); potBunga(c); }], pot: [104, 82, potBunga],
    // makanan
    apel: [84, 98, (c) => { O(c, -14, -40, 28, 38, '#E63946'); O(c, 14, -40, 28, 38, '#E63946'); O(c, -20, -52, 8, 12, '#FF8A8A'); L(c, [0, -74, 6, -94], 6, '#6E4428'); c.save(); c.translate(22, -88); c.rotate(-0.4); O(c, 0, 0, 16, 8, '#3C9D5D'); c.restore(); }],
    piring: [236, 34, (c) => { O(c, 0, -16, 118, 17, '#E3EAF0'); O(c, 0, -20, 84, 9, '#F9FBFD'); }],
    gorengan: [112, 72, (c) => { c.beginPath(); c.moveTo(-54, -6); c.quadraticCurveTo(-60, -34, -34, -48); c.quadraticCurveTo(-10, -78, 20, -62); c.quadraticCurveTo(56, -56, 54, -22); c.quadraticCurveTo(50, 2, 10, 0); c.quadraticCurveTo(-40, 4, -54, -6); c.closePath(); c.fillStyle = '#E09A35'; c.fill(); for (const [x, y, r] of [[-26, -30, 9], [6, -46, 8], [28, -24, 10], [-2, -16, 7]]) O(c, x, y, r, r * 0.7, '#C27A1E'); O(c, 14, -30, 6, 4, '#7DB83A'); }],
    sate: [156, 60, (c) => { for (const y of [-14, -38]) { L(c, [-76, y, 76, y - 4], 5, '#E3C79B'); for (const x of [-46, -14, 18, 46]) { R(c, x - 14, y - 14, 28, 24, 9, '#8A4B22'); O(c, x - 3, y - 7, 6, 4, '#B5703A'); } } }],
    rendang: [120, 74, (c) => { for (const [x, y, r] of [[-30, -24, 28], [28, -24, 30], [0, -46, 28]]) { O(c, x, y, r, r * 0.8, '#5E3118'); O(c, x - 6, y - 8, r * 0.4, r * 0.24, '#8A4F2A'); } }],
    nasi: [150, 72, (c) => { c.beginPath(); c.moveTo(-74, 0); c.quadraticCurveTo(-62, -72, 0, -72); c.quadraticCurveTo(62, -72, 74, 0); c.closePath(); c.fillStyle = '#FDFDFB'; c.fill(); for (const [x, y] of [[-34, -22], [-6, -44], [24, -28], [6, -14], [40, -10]]) O(c, x, y, 6, 3.4, '#DDE3E6'); }],
    kerupuk: [116, 104, (c) => { for (const [x, y, r] of [[-26, -36, 32], [28, -34, 30], [4, -70, 32]]) { O(c, x, y, r, r, '#F6DDB0'); for (let i = 0; i < 6; i++) O(c, x + Math.cos(i * 1.05) * r * 0.58, y + Math.sin(i * 1.05) * r * 0.58, 5.5, 5.5, '#E3BE82'); O(c, x, y, 7, 7, '#E3BE82'); } }],
    nasi_telur: [210, 82, (c) => { O(c, 0, -14, 104, 16, '#E3EAF0'); O(c, 0, -18, 80, 10, '#F9FBFD'); di(c, -18, -18, 0.86, 0, (k) => B.nasi[2](k)); O(c, 30, -46, 52, 26, '#fff'); O(c, 32, -50, 21, 14, '#FFB627'); O(c, 26, -54, 7, 4, '#FFE08A'); O(c, -72, -24, 16, 8, '#3C9D5D'); }],
    soto: [160, 130, (c, t) => { mangkuk(c, '#E8F1F5', () => { O(c, 0, -74, 68, 15, '#E9B44C'); O(c, -22, -76, 17, 7, '#fff'); O(c, -22, -77, 8, 4, '#FFB627'); O(c, 24, -72, 13, 5, '#3C9D5D'); }); uap(c, t, -92); }],
    mangkuk_mi: [160, 130, (c, t) => { mangkuk(c, '#E63946', () => { O(c, 0, -74, 68, 15, '#F2C35B'); for (let i = -3; i < 4; i++) { c.beginPath(); c.arc(i * 17, -74, 9, 0.2, 3); c.lineWidth = 4; c.strokeStyle = '#D99A2B'; c.stroke(); } O(c, 26, -78, 18, 8, '#fff'); O(c, 27, -79, 9, 5, '#FFB627'); }); uap(c, t, -92); }],
    es_buah: [160, 116, (c) => mangkuk(c, '#B2D6EC', () => { O(c, 0, -76, 70, 17, '#FF9EBB'); for (const [x, y, f] of [[-34, -84, '#7DB83A'], [-6, -92, '#fff'], [22, -86, '#FFC93C'], [44, -80, '#E63946'], [2, -78, '#fff']]) R(c, x - 11, y - 11, 22, 22, 5, f); })],
    kolak: [160, 92, (c) => mangkuk(c, '#8AB17D', () => { O(c, 0, -74, 70, 16, '#A8672F'); for (const [x, f] of [[-34, '#F2C35B'], [-2, '#E8903A'], [32, '#F2C35B']]) O(c, x, -77, 15, 8, f); })],
    martabak: [150, 64, (c) => { R(c, -75, -52, 150, 52, 10, '#F4E3C2'); for (const x of [-44, 0, 44]) { R(c, x - 20, -64, 40, 40, 7, '#D9902F'); R(c, x - 13, -56, 26, 9, 3, '#6E4428'); } }],
    gelas: [68, 110, (c) => gelas(c, '#8FD3FF')], kopi: [98, 116, (c, t) => { R(c, 24, -62, 26, 40, 14, '#fff'); R(c, 30, -54, 14, 24, 8, '#C9B49A'); R(c, -36, -78, 68, 78, 12, '#fff'); O(c, -2, -76, 31, 7, '#4A2B17'); c.save(); c.scale(0.62, 0.62); uap(c, t, -136); c.restore(); }],
    kaleng: [170, 92, (c) => { R(c, -82, -74, 164, 74, 14, '#1D4FB8'); R(c, -85, -92, 170, 26, 10, '#2F6FED'); O(c, 0, -36, 58, 24, '#fff'); T.tulis(c, 'BISKUIT', 0, -36, { ukuran: 22, warna: '#1D4FB8' }); }],
    benang: [120, 78, (c) => { for (const [x, f] of [[-38, '#E63946'], [0, '#2BB673'], [38, '#FFC93C']]) { R(c, x - 17, -78, 34, 9, 3, '#D9B384'); R(c, x - 13, -70, 26, 60, 4, f); for (const y of [-58, -44, -30]) L(c, [x - 12, y, x + 12, y + 5], 3, 'rgba(0,0,0,.18)'); R(c, x - 17, -10, 34, 10, 3, '#D9B384'); } }],
    // kertas dan sekolah
    amplop: [146, 92, (c) => { R(c, -73, -92, 146, 92, 8, '#fff'); poli(c, [[-73, -90], [73, -90], [0, -34]], '#E4EAF0'); L(c, [-70, -88, 0, -34, 70, -88], 4, '#B9C4CF'); G.hati(c, 0, -36, 13, '#E63946'); }],
    kertas: [104, 138, (c) => { R(c, -52, -138, 104, 138, 5, '#FFF6D8'); R(c, -52, -138, 104, 16, 4, '#F2C35B'); for (let i = 0; i < 5; i++) { O(c, -36, -104 + i * 21, 4, 4, '#E63946'); R(c, -24, -108 + i * 21, i % 2 ? 48 : 62, 7, 3, '#8A94A6'); } }],
    hp: [66, 118, (c) => { R(c, -33, -118, 66, 118, 12, '#1E1E24'); R(c, -27, -108, 54, 98, 6, '#7FB8FF'); for (let i = 0; i < 4; i++) R(c, -20, -98 + i * 22, i % 2 ? 26 : 40, 12, 4, 'rgba(255,255,255,.8)'); }],
    handuk: [96, 210, (c) => { R(c, -48, -210, 96, 210, 12, '#FFC93C'); for (const y of [-64, -36]) R(c, -48, y, 96, 12, 0, '#fff'); }],
    helm: [146, 122, (c) => { c.beginPath(); c.moveTo(-68, -6); c.quadraticCurveTo(-82, -120, 0, -122); c.quadraticCurveTo(82, -120, 72, -6); c.closePath(); c.fillStyle = '#FF8A3D'; c.fill(); R(c, -34, -78, 104, 50, 16, '#23303F'); R(c, -20, -68, 40, 9, 4, 'rgba(255,255,255,.6)'); R(c, -72, -12, 144, 12, 6, '#D96A22'); }],
    payung: [70, 250, (c) => { L(c, [0, -250, 0, -34], 9, '#5E3118'); c.beginPath(); c.arc(-15, -32, 15, 0, Math.PI); c.lineWidth = 9; c.strokeStyle = '#5E3118'; c.stroke(); poli(c, [[-7, -238], [7, -238], [27, -84], [0, -70], [-27, -84]], '#E63946'); poli(c, [[-2, -230], [2, -230], [9, -76], [-9, -76]], '#F2707B'); }],
    masker: [100, 62, (c) => { R(c, -50, -62, 100, 62, 18, '#BFE4F2'); for (const y of [-46, -31, -16]) L(c, [-38, y, 38, y], 3, '#8DBFD1'); }]
  };
  /** payung terbuka: titik asal = ujung bawah gagang yang digenggam */
  B.payung_buka = [420, 420, (c) => {
    L(c, [0, 0, 0, -330], 10, '#5E3118'); c.beginPath(); c.moveTo(-210, -240); c.quadraticCurveTo(-190, -410, 0, -416); c.quadraticCurveTo(190, -410, 210, -240); c.quadraticCurveTo(140, -276, 70, -240); c.quadraticCurveTo(0, -276, -70, -240); c.quadraticCurveTo(-140, -276, -210, -240); c.closePath(); c.fillStyle = '#E63946'; c.fill();
    c.beginPath(); c.moveTo(-70, -240); c.quadraticCurveTo(-60, -400, 0, -416); c.quadraticCurveTo(60, -400, 70, -240); c.quadraticCurveTo(0, -276, -70, -240); c.closePath(); c.fillStyle = '#F2707B'; c.fill(); R(c, -5, -424, 10, 16, 4, '#5E3118');
  }];
  /** motor bebek menghadap kiri (dipegang, dinaiki, atau diparkir) */
  B.motor = [420, 268, (c) => {
    for (const x of [-140, 140]) { O(c, x, -56, 56, 56, '#22252D'); O(c, x, -56, 34, 34, '#AEB7C4'); O(c, x, -56, 11, 11, '#4A5763'); }
    L(c, [-140, -56, -104, -190], 14, '#8D99A6'); poli(c, [[-132, -196], [-92, -204], [-66, -96], [30, -84], [10, -58], [-86, -62]], '#E63946'); poli(c, [[6, -168], [196, -160], [208, -118], [120, -100], [30, -84]], '#E63946'); poli(c, [[40, -150], [186, -144], [150, -118], [50, -112]], '#C62E3A');
    R(c, 6, -186, 176, 26, 13, '#22252D'); L(c, [-108, -204, -98, -244, -72, -252], 11, '#22252D'); O(c, -128, -196, 17, 20, '#FFF3C4'); R(c, 196, -146, 14, 20, 4, '#FF6B6B'); L(c, [30, -70, 128, -58], 12, '#8D99A6'); L(c, [-98, -244, -112, -268], 6, '#4A5763'); O(c, -114, -258, 14, 9, '#8D99A6');
  }];
  /** gambar satu barang; keranjang dan isinya digambar mesin (cerita-umum) */
  M.BARANG_CERITA = B;
  M.gambarBarangCerita = (c, nama, x, y, s = 1, rot = 0, t = 0) => { const b = B[nama]; if (!b || !b[2]) return; di(c, x, y, s, rot, () => b[2](c, t)); };
  B.keranjang[2] = (c) => A.keranjang(c, 0, -142, 1, () => 0);
})(typeof window !== 'undefined' ? window : globalThis);
