/**
 * niche-config.js v8.0.0
 * Pusat konfigurasi visual, profil multi-channel, dan aturan produksi final.
 */
(function () {
  'use strict';

  const CHANNEL_PROFILES = {
    kabar_setengah_sadar: {
      id: 'kabar_setengah_sadar',
      namaChannel: 'Kabar Setengah Sadar',
      handle: '@kabarswtwngahsadar',
      defaultVoice: 'Puck',
      watermarkText: 'Kabar Setengah Sadar • @kabarswtwngahsadar',
      palette: {
        langitPagi: ['#78b7e8', '#d7ecfa'],
        langitSore: ['#e57e51', '#f7c873'],
        langitMalam: ['#141b2d', '#283655'],
        aksenUtama: '#f2c14e',
        aksenKedua: '#e05a47',
        garisTepi: '#1b1817',
        teksTerang: '#fffaf0',
        teksGelap: '#1a1715'
      }
    },
    kanal_komedi_kantor: {
      id: 'kanal_komedi_kantor',
      namaChannel: 'Drama Meja Kerja',
      handle: '@dramamejakerja',
      defaultVoice: 'Charon',
      watermarkText: 'Drama Meja Kerja • @dramamejakerja',
      palette: {
        langitPagi: ['#8ecae6', '#e0fbfc'],
        langitSore: ['#f4a261', '#ffe8d6'],
        langitMalam: ['#1d3557', '#457b9d'],
        aksenUtama: '#ffb703',
        aksenKedua: '#fb8500',
        garisTepi: '#18181b',
        teksTerang: '#ffffff',
        teksGelap: '#18181b'
      }
    }
  };

  const baseProfile = CHANNEL_PROFILES.kabar_setengah_sadar;

  const NICHE_CONFIG = {
    version: '8.0.0',
    activeProfileId: baseProfile.id,
    CHANNEL_PROFILES: CHANNEL_PROFILES,
    channel: { ...baseProfile },
    gaya: {
      width: 720,
      height: 1280,
      fps: 30,
      strokeWidth: 4,
      fontUtama: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif'
    },
    audioRules: {
      radiusCutSec: 0.50,
      crossfadeSec: 0.020,
      bgmIdleGain: 0.12,
      bgmDuckGain: 0.035,
      sfxRainGain: 0.09,
      sfxPopGain: 0.14
    },
    daftarLatar: [
      'jalan',
      'ruang_rapat',
      'warung_kopi',
      'kantor_kelurahan',
      'pasar_tradisional',
      'studio_berita',
      'perumahan',
      'gedung_dpr'
    ],
    daftarBenda: [
      'lubang_jalan',
      'pita_peresmian',
      'grafik_naik_turun',
      'papan_proyek_baru',
      'gerobak_kopi',
      'mikrofon_berita',
      'tumpukan_berkas',
      'spanduk_protes',
      'meja_rapat',
      'tiang_listrik',
      'kerucut_jalan'
    ],
    applyProfile: function (profileId) {
      const p = CHANNEL_PROFILES[profileId] || CHANNEL_PROFILES.kabar_setengah_sadar;
      this.activeProfileId = p.id;
      this.channel = { ...p, palette: { ...p.palette } };
      return this.channel;
    }
  };

  window.NICHE_CONFIG = NICHE_CONFIG;
})();
