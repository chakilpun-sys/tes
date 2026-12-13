(() => {
  'use strict';

  window.STUDIO_MODULES = window.STUDIO_MODULES || {};
  window.STUDIO_MODULES['niche-config'] = '7.1.0';

  window.NICHE_CONFIG = {
    id: 'kabar_setengah_sadar',
    nama: 'Kabar Setengah Sadar',
    akunTujuan: ['youtube', 'facebook', 'tiktok'],

    tts: {
      suara: 'Puck',
      modelUtama: 'gemini-3.8-flash-tts',
      modelCadangan: 'gemini-3.8-flash-lite-tts',
      jumlahKelompok: 2
    },

    gaya: {
      lebar: 720,
      tinggi: 1280,
      fps: 30,
      garisWarna: '#2B1E1A',
      garisTebal: 4,
      fontUtama: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
      kulit: ['#F2C9A0', '#D9A066', '#B5754A', '#7A4A2B'],
      rambut: {
        hitam: '#2B1E1A',
        cokelat: '#5C3A21',
        uban: '#ECE7E1',
        pirang: '#D4A84F'
      },
      palet: {
        langitSiang: '#8EC9F0',
        langitHujan: '#6F869E',
        tanah: '#8B5A3C',
        tanahDalam: '#5C3722',
        rumput: '#6DBE45',
        bukit: '#79BD57',
        bukitHujan: '#5D9943',
        merah: '#D64545',
        biru: '#3A7BD5',
        biruGelap: '#244E8A',
        kuning: '#F2C14E',
        hijauDaun: '#4CAF50',
        hijauOjol: '#2E9E4B',
        hitamArang: '#2E2B29',
        putihKain: '#F4F1EA',
        abuMuda: '#C7CED6',
        cokelatPolisi: '#8A6D4B',
        cokelatTua: '#5C3A21',
        kremKartu: '#FFF3D6',
        awan: '#FFFFFF',
        awanMendung: '#B5C2CF',
        hujanTint: 'rgba(127, 147, 168, 0.20)',
        hujanGaris: 'rgba(228, 242, 255, 0.72)',
        bayangan: 'rgba(0, 0, 0, 0.12)',
        siluetMassa: 'rgba(43, 30, 26, 0.34)'
      },
      presetTema: {
        hangat: { aksen: '#F2C14E', kartu: '#FFF3D6' },
        tegang: { aksen: '#D64545', kartu: '#FDE8E8' },
        dingin: { aksen: '#3A7BD5', kartu: '#E8F1FD' }
      }
    },

    asetDiizinkan: {
      latar: 'ALL',
      kostum: [
        'kakek_nenek',
        'demonstran',
        'polisi',
        'pejabat_berjas',
        'ibu_ibu',
        'pedagang',
        'ojol',
        'anak_muda_hp'
      ],
      benda: 'ALL'
    },

    prompt: {
      aturanKonten: [
        'Satir menyasar perilaku dan pola pikir orang ramai lewat tokoh umum, bukan individu nyata yang disebut namanya.',
        'Topik kripto dan saham tidak boleh terdengar seperti saran beli atau jual.',
        'Narasi tidak boleh mengarang fakta, angka, atau kutipan tentang peristiwa nyata.'
      ],
      tahap1Cerita:
        'Tulis fabel satir komedi 12 sampai 20 kalimat pendek. Setiap adegan satu kalimat maksimal 14 kata.',
      tahap2Sutradara:
        'Ubah setiap kalimat menjadi JSON adegan (latar, pemeran, aksi, benda, kamera, efek) hanya dengan ID dari perpustakaan.'
    },

    formatPublikasi: {
      templateCaption: '{judul}\n\n{deskripsi}\n\n{hashtag}',
      hashtagWajib: ['#komedisatir', '#animasi2d', '#ceritasingkat']
    }
  };
})();
