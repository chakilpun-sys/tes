(() => {
  'use strict';

  const EXPECTED_VERSION = '7.1.0';
  window.STUDIO_MODULES = window.STUDIO_MODULES || {};
  window.STUDIO_MODULES['lib-backgrounds'] = EXPECTED_VERSION;

  const BACKGROUNDS = {
    jalan: {
      id: 'jalan',
      label: 'Jalan & Demo',
      skyCol: '#8EC9F0',
      farCol: '#9FC5A8',
      midCol: '#7B746E',
      groundCol: '#5E5852',
      deepCol: '#48433E'
    },
    ruang_rapat: {
      id: 'ruang_rapat',
      label: 'Ruang Rapat',
      skyCol: '#DCE8F2',
      farCol: '#C8D3DC',
      midCol: '#B8A896',
      groundCol: '#9E7B56',
      deepCol: '#7C5D3E'
    },
    warung_kopi: {
      id: 'warung_kopi',
      label: 'Warung Kopi',
      skyCol: '#8EC9F0',
      farCol: '#88B87E',
      midCol: '#A67C52',
      groundCol: '#8B5A3C',
      deepCol: '#694129'
    }
  };

  window.LIB_BACKGROUNDS = {
    version: EXPECTED_VERSION,
    BACKGROUNDS
  };
})();
