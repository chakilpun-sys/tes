'use strict';
const assert = require('assert');
const katalog = require('../mesin3d/aset.json');
const { ambil } = require('./profil');
const { periksa, validasiNaskah3D } = require('./naskah');

const profil = ambil('3d');
assert.strictEqual(profil.renderer, '3d');
assert.strictEqual(profil.penutupPertanyaan, false);

function kalimat(i, penutur = 'narator') {
  const teks = penutur === 'objek' ? 'Objek ini sedang bicara.' : 'Narator menjelaskan satu fakta.';
  return {
    teks,
    penutur,
    ...(penutur === 'objek' ? { objekBicara: 'objek-utama' } : {}),
    arahan: { tigaD: {
      kamera: { x: 0, y: 3, z: 12, fokusX: 0, fokusY: 1, fokusZ: 0, gerak: 'diam' },
      lingkungan: { langit: '#d9e1e4' },
      entitas: [{
        id: 'objek-utama', jenis: 'objek', bentuk: 'bola', warna: '#d9a441',
        wajah: { aktif: true, ekspresi: 'senang' },
        posisi: { x: 0, y: 0, z: 0 }, rotasi: { x: 0, y: 0, z: 0 }, skala: 1
      }],
      peristiwa: penutur === 'objek' ? [{
        subjek: 'objek-utama', aksi: 'berbicara',
        waktu: { kalimat: i, kata: [0, 1] }
      }] : [],
      sfx: []
    } }
  };
}

const naskah = {
  judul: 'Contoh Pengetahuan',
  caption: 'Contoh uji.',
  tagar: [],
  kalimat: [kalimat(0), kalimat(1, 'objek'), kalimat(2), kalimat(3), kalimat(4), kalimat(5), kalimat(6), kalimat(7)]
};
const hasil = validasiNaskah3D(naskah, katalog);
const contoh = require('../contoh/contoh-naskah-3d.json');
validasiNaskah3D(contoh, katalog);
assert.strictEqual(hasil.kalimat.length, 8);
assert.strictEqual(hasil.kalimat[1].objekBicara, 'objek-utama');

const tanpaPertanyaan = periksa({
  judul: 'Punchline',
  caption: 'Uji penutup.',
  tagar: [],
  kalimat: [{ teks: 'Hook yang jelas.' }, { teks: 'Fakta selesai dengan punchline.' }]
}, profil).naskah;
assert(!/\?\s*$/.test(tanpaPertanyaan.kalimat.at(-1).teks), 'Profil 3D tidak boleh dipaksa menutup dengan pertanyaan');

function harusMenolak(mutasi, pola, pesan) {
  const salinan = structuredClone(naskah);
  mutasi(salinan);
  assert.throws(() => validasiNaskah3D(salinan, katalog), pola, pesan);
}
harusMenolak(n => { n.kalimat[0].arahan.tigaD.entitas[0].bentuk = 'bentuk-acak'; }, /Bentuk objek tidak terdaftar/, 'Bentuk tak dikenal ditolak');
harusMenolak(n => { n.kalimat[1].arahan.tigaD.peristiwa = []; }, /wajib memiliki peristiwa berbicara/, 'Dialog objek tanpa animasi mulut ditolak');
harusMenolak(n => { n.kalimat[1].arahan.tigaD.entitas[0].wajah = { aktif: false, ekspresi: 'senang' }; }, /wajah aktif/, 'Objek tanpa wajah aktif tidak boleh berbicara');
harusMenolak(n => { n.kalimat[0].arahan.tigaD.peristiwa = [{ subjek: 'objek-utama', aksi: 'aksi-acak', waktu: { kalimat: 0, kata: [0, 1] } }]; }, /Aksi atau subjek peristiwa tidak sah/, 'Aksi tak dikenal ditolak');
harusMenolak(n => { n.kalimat[0].arahan.tigaD.kamera.gerak = 'kamera-acak'; }, /Gerak kamera tidak terdaftar/, 'Gerak kamera tak dikenal ditolak');

console.log('NASKAH_3D_OK');
