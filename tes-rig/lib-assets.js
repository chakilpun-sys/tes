(() => {
  'use strict';

  const EXPECTED_VERSION = '7.2.0';
  window.STUDIO_MODULES = window.STUDIO_MODULES || {};
  window.STUDIO_MODULES['lib-assets'] = EXPECTED_VERSION;

  const COSTUMES = {
    kakek_nenek: {
      id: 'kakek_nenek',
      label: 'Kakek / Nenek',
      topColor: 'putihKain',
      bottomColor: 'biru',
      stripeColor: 'kuning',
      shoeColor: 'cokelatTua',
      headgear: 'none',
      hairStyle: 'uban_samping',
      torsoProp: 'sarung',
      handItem: null,
      mustache: true
    },
    demonstran: {
      id: 'demonstran',
      label: 'Demonstran',
      topColor: 'putihKain',
      bottomColor: 'biru',
      stripeColor: 'merah',
      shoeColor: 'hitamArang',
      headgear: 'ikat_kepala',
      hairStyle: 'jambul',
      torsoProp: 'kaos_garis',
      handItem: null,
      mustache: false
    },
    polisi: {
      id: 'polisi',
      label: 'Polisi',
      topColor: 'cokelatMuda',
      bottomColor: 'cokelatTua',
      stripeColor: 'kuning',
      shoeColor: 'hitamArang',
      headgear: 'topi_polisi',
      hairStyle: 'rapi',
      torsoProp: 'seragam_lencana',
      handItem: null,
      mustache: true
    },
    pejabat_berjas: {
      id: 'pejabat_berjas',
      label: 'Pejabat Berjas',
      topColor: 'hitamArang',
      bottomColor: 'hitamArang',
      stripeColor: 'merah',
      shoeColor: 'hitamArang',
      headgear: 'none',
      hairStyle: 'klimis',
      torsoProp: 'jas_dasi',
      handItem: null,
      mustache: false
    },
    ibu_ibu: {
      id: 'ibu_ibu',
      label: 'Ibu-ibu',
      topColor: 'merah',
      bottomColor: 'biru',
      stripeColor: 'kuning',
      shoeColor: 'merah',
      headgear: 'kerudung',
      hairStyle: 'tertutup',
      torsoProp: 'daster_motif',
      handItem: null,
      mustache: false
    },
    pedagang: {
      id: 'pedagang',
      label: 'Pedagang',
      topColor: 'biru',
      bottomColor: 'cokelatTua',
      stripeColor: 'kremKartu',
      shoeColor: 'cokelatTua',
      headgear: 'peci',
      hairStyle: 'rapi',
      torsoProp: 'celemek',
      handItem: null,
      mustache: true
    },
    ojol: {
      id: 'ojol',
      label: 'Driver Ojol',
      topColor: 'hijauOjol',
      bottomColor: 'hitamArang',
      stripeColor: 'kuning',
      shoeColor: 'hitamArang',
      headgear: 'helm_ojol',
      hairStyle: 'tertutup',
      torsoProp: 'jaket_ojol',
      handItem: null,
      mustache: false
    },
    anak_muda_hp: {
      id: 'anak_muda_hp',
      label: 'Anak Muda + HP',
      topColor: 'kuning',
      bottomColor: 'biru',
      stripeColor: 'merah',
      shoeColor: 'putihKain',
      headgear: 'none',
      hairStyle: 'acak',
      torsoProp: 'kaos_garis',
      handItem: 'hp',
      mustache: false
    }
  };

  const EXPRESSIONS = ['netral', 'senang', 'kaget', 'takut', 'marah', 'sedih'];

  // 11 benda beranimasi (6 utama CP4 + 5 tambahan penutup Fase 1)
  const PROPS = {
    lubang_jalan: { id: 'lubang_jalan', label: 'Lubang Jalan' },
    spanduk: { id: 'spanduk', label: 'Spanduk Demo' },
    pita_peresmian: { id: 'pita_peresmian', label: 'Pita Peresmian' },
    hp_live: { id: 'hp_live', label: 'HP Live' },
    mikrofon: { id: 'mikrofon', label: 'Mikrofon' },
    megafon: { id: 'megafon', label: 'Megafon' },
    tanaman_tumbuh: { id: 'tanaman_tumbuh', label: 'Tanaman Tumbuh' },
    pintu_ayun: { id: 'pintu_ayun', label: 'Pintu Berayun' },
    grafik_naik_turun: { id: 'grafik_naik_turun', label: 'Grafik Saham/Kripto' },
    koin_jatuh: { id: 'koin_jatuh', label: 'Koin Jatuh' },
    amplop: { id: 'amplop', label: 'Amplop' }
  };

  const POSES = {
    netral: {
      torso: 0.04, head: 0.0,
      lThigh: 0.06, lShin: 0.04,
      rThigh: -0.06, rShin: 0.04,
      lUpper: 0.14, lFore: -0.35,
      rUpper: 0.16, rFore: -0.38
    },
    diam: {
      torso: 0.02, head: -0.02,
      lThigh: 0.04, lShin: 0.03,
      rThigh: -0.04, rShin: 0.03,
      lUpper: 0.10, lFore: -0.25,
      rUpper: 0.12, rFore: -0.28
    },
    bicara: {
      torso: 0.06, head: -0.05,
      lThigh: 0.05, lShin: 0.04,
      rThigh: -0.05, rShin: 0.04,
      lUpper: 0.18, lFore: -0.52,
      rUpper: -0.32, rFore: -0.65
    },
    menunjuk: {
      torso: 0.08, head: -0.04,
      lThigh: 0.05, lShin: 0.04,
      rThigh: -0.07, rShin: 0.06,
      lUpper: 0.16, lFore: -0.42,
      rUpper: -0.78, rFore: -0.18
    },
    bereaksi: {
      torso: -0.06, head: -0.12,
      lThigh: 0.09, lShin: 0.08,
      rThigh: -0.09, rShin: 0.08,
      lUpper: -0.58, lFore: -0.72,
      rUpper: -0.62, rFore: -0.75
    },
    membungkuk: {
      torso: 0.65, head: -0.35,
      lThigh: 0.32, lShin: -0.18,
      rThigh: -0.24, rShin: 0.12,
      lUpper: 0.45, lFore: -0.35,
      rUpper: 0.55, rFore: -0.25
    },
    menyiram: {
      torso: 0.36, head: -0.18,
      lThigh: 0.18, lShin: -0.08,
      rThigh: -0.16, rShin: 0.08,
      lUpper: 0.25, lFore: -0.45,
      rUpper: -0.62, rFore: -0.25
    },
    berdiri_sedih: {
      torso: 0.14, head: 0.18,
      lThigh: 0.04, lShin: 0.05,
      rThigh: -0.04, rShin: 0.05,
      lUpper: 0.18, lFore: -0.22,
      rUpper: 0.20, rFore: -0.24
    },
    berteriak: {
      torso: -0.08, head: -0.16,
      lThigh: 0.12, lShin: 0.10,
      rThigh: -0.14, rShin: 0.12,
      lUpper: -0.85, lFore: -0.55,
      rUpper: -0.95, rFore: -0.45
    },
    menangis: {
      torso: 0.18, head: 0.22,
      lThigh: 0.04, lShin: 0.05,
      rThigh: -0.04, rShin: 0.05,
      lUpper: -0.48, lFore: -1.15,
      rUpper: -0.42, rFore: -1.10
    },
    tertawa: {
      torso: -0.06, head: -0.14,
      lThigh: 0.06, lShin: 0.08,
      rThigh: -0.06, rShin: 0.08,
      lUpper: -0.35, lFore: -0.75,
      rUpper: -0.40, rFore: -0.80
    },
    memberi: {
      torso: 0.10, head: -0.04,
      lThigh: 0.05, lShin: 0.04,
      rThigh: -0.06, rShin: 0.05,
      lUpper: 0.15, lFore: -0.35,
      rUpper: -0.52, rFore: -0.22
    },
    mengangkat_spanduk: {
      torso: -0.04, head: -0.10,
      lThigh: 0.08, lShin: 0.06,
      rThigh: -0.08, rShin: 0.06,
      lUpper: -1.15, lFore: -0.35,
      rUpper: -1.10, rFore: -0.32
    },
    pegang_hp: {
      torso: 0.06, head: 0.04,
      lThigh: 0.05, lShin: 0.04,
      rThigh: -0.05, rShin: 0.04,
      lUpper: 0.16, lFore: -0.45,
      rUpper: -0.38, rFore: -0.88
    }
  };

  window.LIB_ASSETS = {
    version: EXPECTED_VERSION,
    COSTUMES,
    EXPRESSIONS,
    PROPS,
    POSES
  };
})();
