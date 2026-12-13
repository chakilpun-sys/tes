/**
 * lib-assets.js v8.0.0
 * Katalog 8 kostum tokoh, 6 ekspresi, 14 pose sendi, dan 11 benda ber-jangkar otomatis.
 */
(function () {
  'use strict';

  const SKIN_TONES = ['#f5cba7', '#e5b28a', '#c68b59', '#9c6644'];

  const COSTUMES = {
    pejabat_berjas: {
      nama: 'Pejabat Berjas',
      baju: '#1e293b',
      dalam: '#ffffff',
      dasi: '#dc2626',
      celana: '#0f172a',
      topi: 'peci'
    },
    demonstran: {
      nama: 'Demonstran',
      baju: '#dc2626',
      dalam: '#fee2e2',
      dasi: null,
      celana: '#1f2937',
      topi: 'ikat_kepala'
    },
    ibu_ibu: {
      nama: 'Ibu-ibu Warga',
      baju: '#d97706',
      dalam: '#fef3c7',
      dasi: null,
      celana: '#78350f',
      topi: 'kerudung'
    },
    ojol: {
      nama: 'Driver Ojol',
      baju: '#16a34a',
      dalam: '#111827',
      dasi: null,
      celana: '#1f2937',
      topi: 'helm_ojol'
    },
    presenter_berita: {
      nama: 'Presenter Berita',
      baju: '#1d4ed8',
      dalam: '#ffffff',
      dasi: '#f59e0b',
      celana: '#1e3a8a',
      topi: null
    },
    warga_santai: {
      nama: 'Warga Santai',
      baju: '#0284c7',
      dalam: '#e0f2fe',
      dasi: null,
      celana: '#334155',
      topi: null
    },
    satpol_pp: {
      nama: 'Petugas Lapangan',
      baju: '#65a30d',
      dalam: '#ecfccb',
      dasi: null,
      celana: '#365314',
      topi: 'topi_petugas'
    },
    mahasiswa: {
      nama: 'Mahasiswa',
      baju: '#eab308',
      dalam: '#ffffff',
      dasi: null,
      celana: '#1e293b',
      topi: null
    }
  };

  const EXPRESSIONS = {
    netral: { alis: 0, mata: 'normal', mulut: 'datar' },
    senang: { alis: -2, mata: 'lengkungan', mulut: 'senyum' },
    marah: { alis: 6, mata: 'tajam', mulut: 'geram' },
    kaget: { alis: -5, mata: 'lebar', mulut: 'bulat' },
    sedih: { alis: -4, mata: 'sayu', mulut: 'murung' },
    sinis: { alis: 3, mata: 'sipit', mulut: 'miring' }
  };

  const POSES = {
    netral: { badanTilt: 0, kepalaTilt: 0, lenganKiri: 0.25, lenganKanan: -0.25, kakiKiri: 0, kakiKanan: 0, bobOffset: 0 },
    diam: { badanTilt: 0, kepalaTilt: 0.02, lenganKiri: 0.22, lenganKanan: -0.22, kakiKiri: 0, kakiKanan: 0, bobOffset: 0 },
    bicara: { badanTilt: 0.03, kepalaTilt: -0.04, lenganKiri: 0.55, lenganKanan: -0.75, kakiKiri: 0, kakiKanan: 0, bobOffset: -3 },
    menunjuk: { badanTilt: 0.06, kepalaTilt: -0.02, lenganKiri: 0.2, lenganKanan: -1.35, kakiKiri: -0.05, kakiKanan: 0.05, bobOffset: -2 },
    bereaksi: { badanTilt: -0.06, kepalaTilt: 0.06, lenganKiri: 1.05, lenganKanan: -1.05, kakiKiri: -0.08, kakiKanan: 0.08, bobOffset: -6 },
    berdiri_sedih: { badanTilt: 0.07, kepalaTilt: 0.12, lenganKiri: 0.15, lenganKanan: -0.15, kakiKiri: 0, kakiKanan: 0, bobOffset: 4 },
    angkat_tangan: { badanTilt: 0, kepalaTilt: -0.05, lenganKiri: 2.35, lenganKanan: -2.35, kakiKiri: 0, kakiKanan: 0, bobOffset: -5 },
    silang_tangan: { badanTilt: -0.02, kepalaTilt: 0.03, lenganKiri: -0.6, lenganKanan: 0.6, kakiKiri: 0, kakiKanan: 0, bobOffset: 0 },
    membungkuk: { badanTilt: 0.18, kepalaTilt: 0.15, lenganKiri: 0.35, lenganKanan: -0.35, kakiKiri: 0, kakiKanan: 0, bobOffset: 8 },
    kaget_mundur: { badanTilt: -0.12, kepalaTilt: -0.08, lenganKiri: 1.2, lenganKanan: -1.2, kakiKiri: -0.12, kakiKanan: 0.04, bobOffset: -4 },
    tepuk_tangan: { badanTilt: 0.02, kepalaTilt: -0.02, lenganKiri: -0.85, lenganKanan: 0.85, kakiKiri: 0, kakiKanan: 0, bobOffset: -3 },
    pegang_kepala: { badanTilt: 0.04, kepalaTilt: 0.09, lenganKiri: 2.1, lenganKanan: -0.25, kakiKiri: 0, kakiKanan: 0, bobOffset: 2 },
    jalan_kaki: { badanTilt: 0.04, kepalaTilt: 0, lenganKiri: -0.55, lenganKanan: 0.55, kakiKiri: 0.25, kakiKanan: -0.25, bobOffset: -4 },
    hormat: { badanTilt: 0, kepalaTilt: 0, lenganKiri: 0.2, lenganKanan: -2.2, kakiKiri: 0, kakiKanan: 0, bobOffset: 0 }
  };

  // Setiap benda punya anchor default agar otomatis terpasang rapi tanpa menutupi kaki tokoh
  const PROPS = {
    lubang_jalan: { nama: 'Lubang Aspal Tergenang', anchor: 'lantai_tengah', blocksFeet: false, halfW: 95 },
    pita_peresmian: { nama: 'Pita Peresmian', anchor: 'lantai_tengah', blocksFeet: false, halfW: 110 },
    grafik_naik_turun: { nama: 'Papan Grafik Ekonomi', anchor: 'dinding_atas', blocksFeet: false, halfW: 105 },
    papan_proyek_baru: { nama: 'Papan Proyek Baru', anchor: 'pinggir_kanan', blocksFeet: true, halfW: 85 },
    gerobak_kopi: { nama: 'Gerobak Kopi Keliling', anchor: 'pinggir_kiri', blocksFeet: true, halfW: 85 },
    mikrofon_berita: { nama: 'Mikrofon Liputan', anchor: 'meja_depan', blocksFeet: false, halfW: 45 },
    tumpukan_berkas: { nama: 'Tumpukan Berkas Rapat', anchor: 'pinggir_kanan', blocksFeet: true, halfW: 65 },
    spanduk_protes: { nama: 'Spanduk Tuntutan Warga', anchor: 'dinding_atas', blocksFeet: false, halfW: 120 },
    meja_rapat: { nama: 'Meja Sidang Panjang', anchor: 'meja_depan', blocksFeet: false, halfW: 160 },
    tiang_listrik: { nama: 'Tiang Kabel Semrawut', anchor: 'pinggir_kiri', blocksFeet: true, halfW: 45 },
    kerucut_jalan: { nama: 'Kerucut Pembatas Jalan', anchor: 'pinggir_kanan', blocksFeet: true, halfW: 45 }
  };

  window.LIB_ASSETS = {
    version: '8.0.0',
    SKIN_TONES: SKIN_TONES,
    COSTUMES: COSTUMES,
    EXPRESSIONS: EXPRESSIONS,
    POSES: POSES,
    PROPS: PROPS
  };
})();
