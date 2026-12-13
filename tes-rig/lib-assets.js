(() => {
  'use strict';

  window.STUDIO_MODULES = window.STUDIO_MODULES || {};
  window.STUDIO_MODULES['lib-assets'] = '7.1.0';

  // Definisi 8 kostum peran sesuai brief (mengambil warna dari NICHE_CONFIG)
  const COSTUMES = {
    kakek_nenek: {
      label: 'Kakek / Nenek',
      topColor: 'putihKain',
      bottomColor: 'biru',
      stripeColor: 'biruGelap',
      shoeColor: 'cokelatTua',
      hairStyle: 'uban_samping',
      mustache: true,
      headgear: 'none',
      torsoProp: 'sarung'
    },
    demonstran: {
      label: 'Demonstran',
      topColor: 'merah',
      bottomColor: 'hitamArang',
      stripeColor: 'putihKain',
      shoeColor: 'hitamArang',
      hairStyle: 'acak',
      mustache: false,
      headgear: 'ikat_kepala',
      torsoProp: 'kaos_garis'
    },
    polisi: {
      label: 'Polisi',
      topColor: 'cokelatPolisi',
      bottomColor: 'cokelatTua',
      stripeColor: 'kuning',
      shoeColor: 'hitamArang',
      hairStyle: 'rapi',
      mustache: true,
      headgear: 'topi_polisi',
      torsoProp: 'seragam_lencana'
    },
    pejabat_berjas: {
      label: 'Pejabat Berjas',
      topColor: 'hitamArang',
      bottomColor: 'hitamArang',
      stripeColor: 'merah',
      shoeColor: 'hitamArang',
      hairStyle: 'klimis',
      mustache: false,
      headgear: 'none',
      torsoProp: 'jas_dasi'
    },
    ibu_ibu: {
      label: 'Ibu-ibu',
      topColor: 'kuning',
      bottomColor: 'merah',
      stripeColor: 'putihKain',
      shoeColor: 'cokelatTua',
      hairStyle: 'sanggul',
      mustache: false,
      headgear: 'kerudung',
      torsoProp: 'daster_motif'
    },
    pedagang: {
      label: 'Pedagang',
      topColor: 'biru',
      bottomColor: 'cokelatTua',
      stripeColor: 'putihKain',
      shoeColor: 'cokelatTua',
      hairStyle: 'rapi',
      mustache: false,
      headgear: 'peci',
      torsoProp: 'celemek'
    },
    ojol: {
      label: 'Driver Ojol',
      topColor: 'hijauOjol',
      bottomColor: 'hitamArang',
      stripeColor: 'kuning',
      shoeColor: 'hitamArang',
      hairStyle: 'none',
      mustache: false,
      headgear: 'helm_ojol',
      torsoProp: 'jaket_ojol'
    },
    anak_muda_hp: {
      label: 'Anak Muda + HP',
      topColor: 'biru',
      bottomColor: 'abuMuda',
      stripeColor: 'kuning',
      shoeColor: 'merah',
      hairStyle: 'jambul',
      mustache: false,
      headgear: 'none',
      torsoProp: 'hoodie',
      handItem: 'hp'
    }
  };

  const EXPRESSIONS = ['netral', 'senang', 'kaget', 'takut', 'marah', 'sedih'];

  // 7 Aksi Awal + 8 Aksi Lanjutan = 15 Pose Lengkap
  const POSES = {
    netral: {
      torso: 0.02, head: 0.0,
      lThigh: -0.05, lShin: 0.06, rThigh: 0.06, rShin: 0.04,
      lUpper: 0.14, lFore: -0.18, rUpper: -0.12, rFore: -0.15
    },
    membungkuk_menanam: {
      torso: 0.66, head: -0.22,
      lThigh: -0.50, lShin: 0.76, rThigh: -0.20, rShin: 0.42,
      lUpper: -0.45, lFore: -0.25, rUpper: -0.56, rFore: -0.32
    },
    menyiram: {
      torso: 0.18, head: 0.14,
      lThigh: -0.12, lShin: 0.15, rThigh: 0.14, rShin: 0.08,
      lUpper: 0.24, lFore: -0.35, rUpper: -0.55, rFore: -0.25
    },
    berdiri_sedih: {
      torso: 0.24, head: 0.34,
      lThigh: -0.04, lShin: 0.06, rThigh: 0.04, rShin: 0.06,
      lUpper: 0.08, lFore: -0.05, rUpper: 0.05, rFore: -0.05
    },
    menunjuk: {
      torso: -0.04, head: -0.04,
      lThigh: -0.08, lShin: 0.08, rThigh: 0.12, rShin: 0.05,
      lUpper: 0.22, lFore: -0.30, rUpper: -1.38, rFore: -0.08
    },
    berteriak: {
      torso: -0.14, head: -0.20,
      lThigh: -0.16, lShin: 0.18, rThigh: 0.18, rShin: 0.12,
      lUpper: -2.35, lFore: -0.35, rUpper: -2.45, rFore: -0.30
    },
    buka_pintu: {
      torso: 0.10, head: 0.02,
      lThigh: -0.08, lShin: 0.10, rThigh: 0.10, rShin: 0.05,
      lUpper: 0.18, lFore: -0.25, rUpper: -1.10, rFore: -0.45
    },
    // 8 Aksi Lanjutan
    jatuh: {
      torso: 1.32, head: -0.35,
      lThigh: 0.25, lShin: 0.35, rThigh: -0.30, rShin: 0.55,
      lUpper: -1.80, lFore: -0.40, rUpper: -1.50, rFore: -0.25
    },
    duduk: {
      torso: 0.05, head: 0.04,
      lThigh: -1.48, lShin: 1.48, rThigh: -1.42, rShin: 1.42,
      lUpper: -0.35, lFore: -0.65, rUpper: -0.40, rFore: -0.60
    },
    menangis: {
      torso: 0.28, head: 0.30,
      lThigh: -0.06, lShin: 0.08, rThigh: 0.06, rShin: 0.08,
      lUpper: -1.45, lFore: -1.25, rUpper: -1.55, rFore: -1.20
    },
    tertawa: {
      torso: -0.22, head: -0.28,
      lThigh: -0.12, lShin: 0.14, rThigh: 0.14, rShin: 0.10,
      lUpper: -0.55, lFore: -1.15, rUpper: -0.45, rFore: -1.10
    },
    memberi: {
      torso: 0.14, head: 0.05,
      lThigh: -0.10, lShin: 0.10, rThigh: 0.14, rShin: 0.08,
      lUpper: 0.15, lFore: -0.20, rUpper: -1.05, rFore: -0.18
    },
    menerima: {
      torso: 0.10, head: 0.06,
      lThigh: -0.08, lShin: 0.08, rThigh: 0.10, rShin: 0.06,
      lUpper: -0.85, lFore: -0.45, rUpper: -0.92, rFore: -0.40
    },
    mengangkat_spanduk: {
      torso: -0.06, head: -0.08,
      lThigh: -0.16, lShin: 0.18, rThigh: 0.18, rShin: 0.12,
      lUpper: -2.65, lFore: -0.15, rUpper: -2.72, rFore: -0.12
    },
    pegang_hp: {
      torso: 0.12, head: 0.24,
      lThigh: -0.05, lShin: 0.06, rThigh: 0.08, rShin: 0.05,
      lUpper: 0.12, lFore: -0.25, rUpper: -0.75, rFore: -1.18
    }
  };

  window.LIB_ASSETS = {
    COSTUMES,
    EXPRESSIONS,
    POSES,
    getAllowedCostumeIds(config) {
      const all = Object.keys(COSTUMES);
      const allowed = config && config.asetDiizinkan && config.asetDiizinkan.kostum;
      if (!allowed || allowed === 'ALL') return all;
      return allowed.filter(id => Boolean(COSTUMES[id]));
    }
  };
})();
