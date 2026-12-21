'use strict';

/**
 * Builder storyboard 3D berbasis arahan sutradara.
 * Waktu event diturunkan dari indeks global story.kata[], bukan ditebak.
 */
const JENIS = new Set(['pohon','tali','rumah','pintu','lampu','sosok']);
const ALIAS = {beringin:'pohon',pohon_beringin:'pohon',tambang:'tali',tali_tambang:'tali',rumah_kampung:'rumah',pintu_kamar:'pintu',lentera:'lampu',orang:'sosok'};
const AKSI_AKTIF = new Set(['menunjuk']);
const norm = s => String(s || '').toLowerCase().trim().replace(/[\\s-]+/g, '_');

function jenis(v) {
  const n = norm(v), x = ALIAS[n] || n;
  if (!JENIS.has(x)) throw Error('Jenis entitas 3D tidak dikenal: ' + String(v));
  return x;
}
function validasiEvent(event, indeksKalimat, kata, idEntitas) {
  if (!event || typeof event !== 'object') throw Error('Peristiwa harus berupa objek');
  if (!event.subjek || !idEntitas.has(String(event.subjek))) throw Error('Subjek peristiwa tidak ditemukan: ' + String(event.subjek || ''));
  if (!AKSI_AKTIF.has(event.aksi)) throw Error('Aksi 3D belum didukung pada demonstrasi ini: ' + String(event.aksi || ''));
  if (event.target && !idEntitas.has(String(event.target))) throw Error('Target peristiwa tidak ditemukan: ' + event.target);
  if (!event.waktu || event.waktu.kalimat !== indeksKalimat || !Array.isArray(event.waktu.kata) || event.waktu.kata.length !== 2) {
    throw Error('Waktu peristiwa wajib {kalimat, kata:[indeksMulai, indeksAkhir]}');
  }
  const [awal, akhir] = event.waktu.kata;
  if (!Number.isInteger(awal) || !Number.isInteger(akhir) || awal < 0 || akhir < awal || akhir >= kata.length) throw Error('Indeks kata peristiwa di luar story.kata[]');
  const rentang = kata.slice(awal, akhir + 1);
  if (rentang.some(k => Number(k.kalimat) !== indeksKalimat || !Number.isFinite(Number(k.mulai)) || !Number.isFinite(Number(k.selesai)))) {
    throw Error('Indeks kata peristiwa harus menunjuk kata dalam kalimat yang sama dan memiliki waktu');
  }
  if (rentang.some((k, i) => i && Number(k.mulai) < Number(rentang[i - 1].mulai))) throw Error('Urutan waktu kata peristiwa tidak sah');
  return {
    subjek: String(event.subjek), aksi: event.aksi, target: event.target ? String(event.target) : null,
    emosi: String(event.emosi || 'netral'), pose: String(event.pose || 'berdiri'),
    properti: Array.isArray(event.properti) ? event.properti.map(String) : [],
    lokasi: event.lokasi || null, shot: String(event.shot || 'sedang'),
    fungsi_visual: String(event.fungsi_visual || ''),
    kalimat: indeksKalimat, kata: [awal, akhir],
    mulai: Number(kata[awal].mulai), selesai: Number(kata[akhir].selesai)
  };
}

function bangun(naskah, waktu, opsi = {}) {
  if (!naskah || !Array.isArray(naskah.kalimat) || !naskah.kalimat.length) throw Error('naskah.kalimat wajib berupa daftar kalimat');
  if (!waktu || !Array.isArray(waktu.kalimat) || waktu.kalimat.length !== naskah.kalimat.length) throw Error('waktu.kalimat harus cocok jumlahnya dengan naskah.kalimat');
  if (!Array.isArray(waktu.kata) || !waktu.kata.length) throw Error('waktu.kata wajib tersedia untuk menyelaraskan peristiwa');
  const profil = opsi.profil || '3d';
  if (profil !== '3d') throw Error('Builder ini hanya untuk profil 3d');
  const stabil = new Map();
  const kalimat = naskah.kalimat.map((k, i) => ({
    teks: String(k.teks || '').trim(),
    mulai: Number(waktu.kalimat[i].mulai),
    selesai: Number(waktu.kalimat[i].selesai)
  }));
  if (kalimat.some(k => !k.teks || !Number.isFinite(k.mulai) || !Number.isFinite(k.selesai) || k.selesai <= k.mulai)) throw Error('Teks atau waktu kalimat tidak sah');

  const adegan = naskah.kalimat.map((k, i) => {
    const arahan = (k.arahan && k.arahan.tigaD) || {};
    if (!Array.isArray(arahan.entitas) || !arahan.entitas.length) throw Error('Arahan sutradara wajib menyebut entitas eksplisit pada kalimat ' + i);
    const entitas = arahan.entitas.map((e, j) => {
      const jns = jenis(e.jenis), id = String(e.id || ('entitas-' + jns + '-' + j));
      if (!stabil.has(id)) stabil.set(id, jns);
      if (stabil.get(id) !== jns) throw Error('ID entitas ' + id + ' berubah jenis antaradegan');
      return {id, jenis:jns, posisi:e.posisi || {}, rotasi:e.rotasi || {}, skala:Number(e.skala) || 1};
    });
    const idEntitas = new Set(entitas.map(e => e.id));
    const peristiwa = (arahan.peristiwa || []).map(e => validasiEvent(e, i, waktu.kata, idEntitas));
    return {
      templat:'scene_3d', mulai:Number(waktu.kalimat[i].mulai), selesai:Number(waktu.kalimat[i].selesai),
      kamera:arahan.shot || 'sedang', kalimat:[i],
      data:{tigaD:{
        lingkungan:arahan.lingkungan || {langit:'#101827'},
        kamera:arahan.kamera || {x:0,y:3,z:12,fokusX:0,fokusY:1,fokusZ:0},
        entitas, peristiwa
      }}
    };
  });
  const akhir = Math.max(...kalimat.map(k => k.selesai));
  return {
    versi:8, id:String(opsi.id || '3d-demonstrasi'), profil, judul:String(naskah.judul || 'Cerita 3D'),
    judulSampul:String(naskah.judulSampul || naskah.judul || 'Cerita 3D'),
    durasi:Number(waktu.durasi) || akhir, kalimat, adegan, kata:waktu.kata
  };
}
module.exports = {bangun, jenis, validasiEvent};
