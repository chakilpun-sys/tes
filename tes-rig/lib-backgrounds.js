(() => {
  'use strict';

  const EXPECTED_VERSION = '7.2.0';
  window.STUDIO_MODULES = window.STUDIO_MODULES || {};
  window.STUDIO_MODULES['lib-backgrounds'] = EXPECTED_VERSION;

  const BACKGROUNDS = {
    jalan: {
      id: 'jalan',
      label: 'Jalan & Demo',
      kind: 'outdoor',
      skyCol: '#8EC9F0',
      farCol: '#9FC5A8',
      midCol: '#7B746E',
      groundCol: '#5E5852',
      deepCol: '#48433E'
    },
    ruang_rapat: {
      id: 'ruang_rapat',
      label: 'Ruang Rapat',
      kind: 'indoor',
      skyCol: '#DCE8F2',
      farCol: '#C8D3DC',
      midCol: '#B8A896',
      groundCol: '#D8CFC2',
      deepCol: '#B9AEA0'
    },
    warung_kopi: {
      id: 'warung_kopi',
      label: 'Warung Kopi',
      kind: 'outdoor',
      skyCol: '#8EC9F0',
      farCol: '#88B87E',
      midCol: '#A67C52',
      groundCol: '#8B5A3C',
      deepCol: '#694129'
    },
    rumah_dalam: {
      id: 'rumah_dalam',
      label: 'Rumah Dalam',
      kind: 'indoor',
      skyCol: '#FFF3D6',
      farCol: '#E6D6BC',
      midCol: '#C99E6B',
      groundCol: '#D9C3A3',
      deepCol: '#B89F7D'
    },
    rumah_luar: {
      id: 'rumah_luar',
      label: 'Rumah Luar',
      kind: 'outdoor',
      skyCol: '#8EC9F0',
      farCol: '#88B87E',
      midCol: '#E6D6BC',
      groundCol: '#6DBE45',
      deepCol: '#8B5A3C'
    },
    pasar: {
      id: 'pasar',
      label: 'Pasar',
      kind: 'outdoor',
      skyCol: '#8EC9F0',
      farCol: '#9FC5A8',
      midCol: '#D64545',
      groundCol: '#8B5A3C',
      deepCol: '#694129'
    },
    studio_tv: {
      id: 'studio_tv',
      label: 'Studio TV / Debat',
      kind: 'indoor',
      skyCol: '#2B3856',
      farCol: '#3A7BD5',
      midCol: '#4B5563',
      groundCol: '#5B6270',
      deepCol: '#424752'
    },
    gedung_pemerintah: {
      id: 'gedung_pemerintah',
      label: 'Gedung Pemerintah',
      kind: 'outdoor',
      skyCol: '#8EC9F0',
      farCol: '#A5B8C9',
      midCol: '#E5DEC9',
      groundCol: '#8B5A3C',
      deepCol: '#694129'
    }
  };

  window.LIB_BACKGROUNDS = {
    version: EXPECTED_VERSION,
    BACKGROUNDS
  };
})();
