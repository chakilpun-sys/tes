(() => {
  'use strict';

  const EXPECTED_VERSION = '7.2.0';
  window.STUDIO_MODULES = window.STUDIO_MODULES || {};
  window.STUDIO_MODULES['lib-assets'] = EXPECTED_VERSION;

  const COSTUMES = {
    kakek_nenek: {
      label: 'Warga',
      topColor: 'putihKain',
      bottomColor: 'cokelatTua',
      shoeColor: 'hitamArang',
      stripeColor: 'kuning',
      torsoProp: 'sarung',
      headgear: 'peci',
      hairStyle: 'uban_samping',
      mustache: true,
      handItem: null
    },
    pejabat_berjas: {
      label: 'Pejabat',
      topColor: 'hitamArang',
      bottomColor: 'hitamArang',
      shoeColor: 'hitamArang',
      stripeColor: 'merah',
      torsoProp: 'jas_dasi',
      headgear: null,
      hairStyle: 'klimis',
      mustache: true,
      handItem: null
    },
    demonstran: {
      label: 'Demonstran',
      topColor: 'putihKain',
      bottomColor: 'biru',
      shoeColor: 'hitamArang',
      stripeColor: 'merah',
      torsoProp: 'kaos_garis',
      headgear: 'ikat_kepala',
      hairStyle: 'acak',
      mustache: false,
      handItem: null
    },
    ibu_ibu: {
      label: 'Ibu-ibu',
      topColor: 'merah',
      bottomColor: 'biru',
      shoeColor: 'cokelatTua',
      stripeColor: 'kuning',
      torsoProp: 'daster_motif',
      headgear: 'kerudung',
      hairStyle: 'rapi',
      mustache: false,
      handItem: null
    },
    ojol: {
      label: 'Ojol',
      topColor: 'hijauOjol',
      bottomColor: 'hitamArang',
      shoeColor: 'hitamArang',
      stripeColor: 'kuning',
      torsoProp: 'jaket_ojol',
      headgear: 'helm_ojol',
      hairStyle: 'rapi',
      mustache: false,
      handItem: 'hp'
    },
    polisi: {
      label: 'Petugas',
      topColor: 'cokelatMuda',
      bottomColor: 'cokelatTua',
      shoeColor: 'hitamArang',
      stripeColor: 'kuning',
      torsoProp: 'seragam_lencana',
      headgear: 'topi_polisi',
      hairStyle: 'rapi',
      mustache: true,
      handItem: null
    },
    pedagang: {
      label: 'Pedagang',
      topColor: 'kuning',
      bottomColor: 'biru',
      shoeColor: 'cokelatTua',
      stripeColor: 'merah',
      torsoProp: 'celemek',
      headgear: null,
      hairStyle: 'jambul',
      mustache: false,
      handItem: null
    }
  };

  const POSES = {
    netral: {
      torso: 0.02,
      head: 0.0,
      lThigh: -0.04,
      lShin: 0.08,
      rThigh: 0.04,
      rShin: 0.06,
      lUpper: 0.12,
      lFore: -0.22,
      rUpper: -0.10,
      rFore: -0.24
    },
    diam: {
      torso: 0.03,
      head: -0.04,
      lThigh: -0.03,
      lShin: 0.06,
      rThigh: 0.03,
      rShin: 0.06,
      lUpper: 0.16,
      lFore: -0.30,
      rUpper: -0.12,
      rFore: -0.32
    },
    bicara: {
      torso: -0.04,
      head: 0.06,
      lThigh: -0.05,
      lShin: 0.10,
      rThigh: 0.05,
      rShin: 0.08,
      lUpper: -0.35,
      lFore: -0.85,
      rUpper: -0.58,
      rFore: -0.95
    },
    menunjuk: {
      torso: -0.06,
      head: 0.04,
      lThigh: -0.08,
      lShin: 0.12,
      rThigh: 0.08,
      rShin: 0.08,
      lUpper: 0.18,
      lFore: -0.35,
      rUpper: -1.35,
      rFore: -0.15
    },
    bereaksi: {
      torso: 0.08,
      head: -0.12,
      lThigh: -0.10,
      lShin: 0.18,
      rThigh: 0.10,
      rShin: 0.18,
      lUpper: -0.85,
      lFore: -0.65,
      rUpper: -0.95,
      rFore: -0.55
    },
    berdiri_sedih: {
      torso: 0.12,
      head: 0.18,
      lThigh: -0.02,
      lShin: 0.08,
      rThigh: 0.02,
      rShin: 0.08,
      lUpper: 0.08,
      lFore: -0.15,
      rUpper: 0.06,
      rFore: -0.15
    }
  };

  const PROPS = {
    lubang_jalan: true,
    spanduk: true,
    pita_peresmian: true,
    hp_live: true,
    mikrofon: true,
    megafon: true,
    tanaman_tumbuh: true,
    pintu_ayun: true,
    grafik_naik_turun: true,
    koin_jatuh: true,
    amplop: true,
    papan_proyek_baru: true,
    gerobak_kopi: true
  };

  window.LIB_ASSETS = {
    version: EXPECTED_VERSION,
    COSTUMES,
    POSES,
    PROPS
  };
})();
