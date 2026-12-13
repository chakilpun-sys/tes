(() => {
  'use strict';

  const EXPECTED_VERSION = '7.2.0';
  window.STUDIO_MODULES = window.STUDIO_MODULES || {};
  window.STUDIO_MODULES['niche-config'] = EXPECTED_VERSION;

  window.NICHE_CONFIG = {
    version: EXPECTED_VERSION,
    id: 'satir_tren_id',
    nama: 'Satir Komedi Tren Indonesia',
    suaraNarator: 'Puck',
    modelTtsUtama: 'gemini-3.8-flash-tts',
    modelTtsCadangan: 'gemini-3.8-flash-lite-tts',
    daftarLatar: [
      'jalan',
      'ruang_rapat',
      'warung_kopi',
      'rumah_dalam',
      'rumah_luar',
      'pasar',
      'studio_tv',
      'gedung_pemerintah'
    ],
    daftarBenda: [
      'lubang_jalan',
      'spanduk',
      'pita_peresmian',
      'hp_live',
      'mikrofon',
      'megafon',
      'tanaman_tumbuh',
      'pintu_ayun',
      'grafik_naik_turun',
      'koin_jatuh',
      'amplop'
    ],
    gaya: {
      lebar: 720,
      tinggi: 1280,
      fps: 30,
      garisTebal: 4,
      garisWarna: '#2B1E1A',
      fontUtama: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
      bayangan: 'rgba(43, 30, 26, 0.12)',
      kulit: ['#F2C9A0', '#D9A066', '#B5754A', '#7A4A2B'],
      rambut: {
        hitam: '#241D1A',
        uban: '#C7C2BA',
        cokelat: '#5A3A28',
        klimis: '#241D1A'
      },
      palet: {
        langitSiang: '#8EC9F0',
        tanah: '#8B5A3C',
        tanahDalam: '#694129',
        rumput: '#6DBE45',
        bukit: '#79B465',
        awan: '#F7F3E8',
        siluetMassa: '#5A6570',
        hujanGaris: 'rgba(220, 236, 250, 0.68)',
        merah: '#D64545',
        biru: '#3A7BD5',
        kuning: '#F2C14E',
        hijauDaun: '#4CAF50',
        hijauOjol: '#2E8B57',
        putihKain: '#F4F1EA',
        kremKartu: '#FFF3D6',
        cokelatTua: '#4E342E',
        cokelatMuda: '#9C6B43',
        hitamArang: '#2B2624'
      }
    }
  };
})();
