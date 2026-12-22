'use strict';

const KATALOG = require('./aset.json');
const JENIS = new Set(Object.keys(KATALOG.entitas || {}));
const AKSI = KATALOG.aksi || {};
const GERAK = new Set(Object.keys(KATALOG.gerak || {}));
const GERAK_KAMERA = new Set(Object.keys(KATALOG.gerakKamera || {}));
const BENTUK_OBJEK = new Set(Object.keys(KATALOG.bentukObjek || {}));
const EKSPRESI_OBJEK = new Set(Object.keys(KATALOG.ekspresiObjek || {}));
const SFX = new Set(Object.keys(KATALOG.sfx || {}));

/**
 * Builder storyboard 3D berbasis arahan sutradara.
 * Waktu peristiwa selalu diturunkan dari indeks global story.kata[].
 */
const ALIAS = {
  beringin: 'pohon', pohon_beringin: 'pohon',
  tambang: 'tali', tali_tambang: 'tali',
  rumah_kampung: 'rumah', pintu_kamar: 'pintu',
  lentera: 'lampu', orang: 'sosok', manusia: 'sosok', karakter: 'sosok',
  bayang: 'bayangan', jam_dinding: 'jam', tempat_tidur: 'dipan',
  koridor: 'lorong', tangan_manusia: 'tangan'
};
const norm = s => String(s || '').toLowerCase().trim().replace(/[\s-]+/g, '_');

function jenis(v) {
  const n = norm(v), x = ALIAS[n] || n;
  if (!JENIS.has(x)) throw Error('Jenis entitas 3D tidak dikenal: ' + String(v));
  return x;
}

function vektor(v, nama) {
  if (v == null) v = {};
  if (typeof v !== 'object' || Array.isArray(v)) throw Error(nama + ' harus berupa objek x/y/z');
  const hasil = {};
  for (const sumbu of ['x', 'y', 'z']) {
    const nilai = v[sumbu] == null ? 0 : Number(v[sumbu]);
    if (!Number.isFinite(nilai)) throw Error(nama + '.' + sumbu + ' harus berupa angka');
    hasil[sumbu] = nilai;
  }
  return hasil;
}

function validasiEvent(event, indeksKalimat, kata, entitas) {
  if (!event || typeof event !== 'object') throw Error('Peristiwa harus berupa objek');
  if (!event.subjek || !entitas.has(String(event.subjek))) throw Error('Subjek peristiwa tidak ditemukan: ' + String(event.subjek || ''));

  const aksi = AKSI[event.aksi];
  if (!aksi) throw Error('Aksi 3D belum didukung renderer: ' + String(event.aksi || ''));
  const subjek = entitas.get(String(event.subjek));
  if (Array.isArray(aksi.subjekJenis) && !aksi.subjekJenis.includes(subjek.jenis)) {
    throw Error('Aksi ' + event.aksi + ' tidak cocok untuk subjek jenis ' + subjek.jenis);
  }

  if (aksi.targetWajib && !event.target) throw Error('Aksi ' + event.aksi + ' wajib memiliki target');
  if (event.target && !entitas.has(String(event.target))) throw Error('Target peristiwa tidak ditemukan: ' + event.target);
  if (event.target && String(event.target) === String(event.subjek)) throw Error('Subjek dan target peristiwa tidak boleh sama');

  if (!event.waktu || event.waktu.kalimat !== indeksKalimat || !Array.isArray(event.waktu.kata) || event.waktu.kata.length !== 2) {
    throw Error('Waktu peristiwa wajib {kalimat, kata:[indeksMulai, indeksAkhir]}');
  }
  const [awalLokal, akhirLokal] = event.waktu.kata;
  const indeksGlobal = [];
  kata.forEach((k, indeks) => { if (Number(k.kalimat) === indeksKalimat) indeksGlobal.push(indeks); });
  if (!Number.isInteger(awalLokal) || !Number.isInteger(akhirLokal) || awalLokal < 0 || akhirLokal < awalLokal || akhirLokal >= indeksGlobal.length) {
    throw Error('Indeks kata peristiwa harus berada dalam rentang kata kalimatnya');
  }
  const awal = indeksGlobal[awalLokal], akhir = indeksGlobal[akhirLokal];
  const rentang = kata.slice(awal, akhir + 1);
  if (rentang.some(k => Number(k.kalimat) !== indeksKalimat || !Number.isFinite(Number(k.mulai)) ||
    !Number.isFinite(Number(k.selesai)) || Number(k.selesai) <= Number(k.mulai))) {
    throw Error('Indeks kata peristiwa harus menunjuk kata dalam kalimat yang sama dan memiliki waktu sah');
  }
  if (rentang.some((k, i) => i && Number(k.mulai) < Number(rentang[i - 1].mulai))) {
    throw Error('Urutan waktu kata peristiwa tidak sah');
  }
  return {
    subjek: String(event.subjek),
    aksi: event.aksi,
    target: event.target ? String(event.target) : null,
    emosi: String(event.emosi || 'netral'),
    pose: String(event.pose || 'berdiri'),
    properti: Array.isArray(event.properti) ? event.properti.map(String) : [],
    lokasi: event.lokasi || null,
    shot: String(event.shot || 'sedang'),
    fungsi_visual: String(event.fungsi_visual || ''),
    kalimat: indeksKalimat,
    kata: [awal, akhir],
    kataLokal: [awalLokal, akhirLokal],
    mulai: Number(kata[awal].mulai),
    selesai: Number(kata[akhir].selesai)
  };
}


function validasiSfx(sfx, indeksKalimat, kata) {
  if (!sfx || typeof sfx !== 'object') throw Error('Efek suara harus berupa objek');
  if (!SFX.has(sfx.jenis)) throw Error('Efek suara belum didukung: ' + String(sfx.jenis || ''));
  if (!Array.isArray(sfx.kata) || sfx.kata.length !== 2) throw Error('Waktu SFX wajib memakai rentang kata lokal [awal, akhir]');
  const indeksGlobal = [];
  kata.forEach((k, indeks) => { if (Number(k.kalimat) === indeksKalimat) indeksGlobal.push(indeks); });
  const [awalLokal, akhirLokal] = sfx.kata;
  if (!Number.isInteger(awalLokal) || !Number.isInteger(akhirLokal) || awalLokal < 0 || akhirLokal < awalLokal || akhirLokal >= indeksGlobal.length) {
    throw Error('Rentang kata SFX di luar kalimat ' + indeksKalimat);
  }
  const awal = indeksGlobal[awalLokal], akhir = indeksGlobal[akhirLokal];
  const dur = sfx.dur == null ? null : Number(sfx.dur);
  const vol = sfx.vol == null ? 0.65 : Number(sfx.vol);
  const pan = sfx.pan == null ? 0 : Number(sfx.pan);
  if (dur != null && (!Number.isFinite(dur) || dur <= 0 || dur > 12)) throw Error('Durasi SFX harus 0-12 detik');
  if (!Number.isFinite(vol) || vol < 0 || vol > 1.5) throw Error('Volume SFX harus 0-1.5');
  if (!Number.isFinite(pan) || pan < -1 || pan > 1) throw Error('Pan SFX harus -1 sampai 1');
  return {
    t: Number(kata[awal].mulai), jenis: sfx.jenis,
    ...(dur != null ? { dur } : {}),
    vol, pan, bed: !!sfx.bed,
    kalimat: indeksKalimat, kata: [awal, akhir], kataLokal: [awalLokal, akhirLokal]
  };
}

function bangun(naskah, waktu, opsi = {}) {
  if (!naskah || !Array.isArray(naskah.kalimat) || !naskah.kalimat.length) {
    throw Error('naskah.kalimat wajib berupa daftar kalimat');
  }
  if (!waktu || !Array.isArray(waktu.kalimat) || waktu.kalimat.length !== naskah.kalimat.length) {
    throw Error('waktu.kalimat harus cocok jumlahnya dengan naskah.kalimat');
  }
  if (!Array.isArray(waktu.kata) || !waktu.kata.length) throw Error('waktu.kata wajib tersedia untuk menyelaraskan peristiwa');
  const profil = opsi.profil || '3d';
  if (profil !== '3d') throw Error('Builder ini hanya untuk profil 3d');

  const stabil = new Map();
  const efekSuara = [];
  const kalimat = naskah.kalimat.map((k, i) => ({
    teks: String(k.teks || '').trim(),
    mulai: Number(waktu.kalimat[i].mulai),
    selesai: Number(waktu.kalimat[i].selesai)
  }));
  if (kalimat.some(k => !k.teks || !Number.isFinite(k.mulai) || !Number.isFinite(k.selesai) || k.mulai < 0 || k.selesai <= k.mulai)) {
    throw Error('Teks atau waktu kalimat tidak sah');
  }
  if (kalimat.some((k, i) => i && k.mulai < kalimat[i - 1].selesai - 0.001)) {
    throw Error('Rentang waktu kalimat tidak boleh tumpang tindih');
  }
  if (waktu.kata.some((k, i) => !k || !Number.isInteger(Number(k.kalimat)) ||
    Number(k.kalimat) < 0 || Number(k.kalimat) >= kalimat.length ||
    !Number.isFinite(Number(k.mulai)) || !Number.isFinite(Number(k.selesai)) ||
    Number(k.mulai) < 0 || Number(k.selesai) <= Number(k.mulai) ||
    (i > 0 && Number(k.mulai) < Number(waktu.kata[i - 1].mulai)))) {
    throw Error('Daftar waktu kata tidak sah atau tidak berurutan');
  }

  const adegan = naskah.kalimat.flatMap((k, i) => {
    const arahan = (k.arahan && k.arahan.tigaD) || {};
    const shot = String(arahan.shot || 'sedang');
    if (!['lebar', 'sedang', 'dekat'].includes(shot)) throw Error('Shot 3D harus lebar, sedang, atau dekat');
    const kamera = { ...(arahan.kamera || { x: 0, y: 3, z: 12, fokusX: 0, fokusY: 1, fokusZ: 0 }) };
    kamera.gerak = kamera.gerak || 'diam';
    if (!GERAK_KAMERA.has(kamera.gerak)) throw Error('Gerak kamera belum didukung: ' + kamera.gerak);
    for (const nama of ['x', 'y', 'z', 'fokusX', 'fokusY', 'fokusZ', 'jarak', 'sudut', 'amplitudo']) {
      if (kamera[nama] != null && !Number.isFinite(Number(kamera[nama]))) throw Error('Nilai kamera ' + nama + ' harus berupa angka');
      if (['jarak', 'sudut', 'amplitudo'].includes(nama) && kamera[nama] != null && Number(kamera[nama]) < 0) throw Error('Nilai kamera ' + nama + ' tidak boleh negatif');
    }
    if (!Array.isArray(arahan.entitas) || !arahan.entitas.length) {
      throw Error('Arahan sutradara wajib menyebut entitas eksplisit pada kalimat ' + i);
    }
    const idAdegan = new Set();
    const entitas = arahan.entitas.map((e, j) => {
      const jns = jenis(e.jenis), id = String(e.id || ('entitas-' + jns + '-' + j));
      if (!id.trim()) throw Error('ID entitas tidak boleh kosong');
      if (idAdegan.has(id)) throw Error('ID entitas ganda pada kalimat ' + i + ': ' + id);
      idAdegan.add(id);
      if (stabil.has(id) && stabil.get(id) !== jns) throw Error('ID entitas ' + id + ' berubah jenis antaradegan');
      stabil.set(id, jns);

      const skala = e.skala == null ? 1 : Number(e.skala);
      if (!Number.isFinite(skala) || skala <= 0) throw Error('Skala entitas ' + id + ' harus lebih besar dari nol');
      const gerak = e.gerak == null ? null : String(e.gerak);
      if (gerak && !GERAK.has(gerak)) throw Error('Gerak entitas belum didukung renderer: ' + gerak);
      const putar = e.putar == null ? 0 : Number(e.putar);
      if (!Number.isFinite(putar)) throw Error('Putaran entitas ' + id + ' harus berupa angka');
      const bentuk = e.bentuk == null ? null : String(e.bentuk);
      if (jns === 'objek' && !BENTUK_OBJEK.has(bentuk)) throw Error('Objek wajib memiliki bentuk yang didukung: ' + String(bentuk));
      if (jns !== 'objek' && bentuk) throw Error('Properti bentuk hanya berlaku untuk entitas objek');
      const warna = e.warna == null ? null : String(e.warna);
      if (warna && (jns !== 'objek' || !/^#[0-9a-f]{6}$/i.test(warna))) throw Error('Warna objek harus berupa HEX #RRGGBB');
      let wajah = null;
      if (e.wajah && jns !== 'objek') throw Error('Wajah hanya berlaku untuk entitas objek');
      if (e.wajah === true) wajah = { aktif: true, ekspresi: 'netral' };
      else if (e.wajah && typeof e.wajah === 'object' && !Array.isArray(e.wajah)) {
        const ekspresi = String(e.wajah.ekspresi || 'netral');
        if (!EKSPRESI_OBJEK.has(ekspresi)) throw Error('Ekspresi wajah objek tidak dikenal: ' + ekspresi);
        wajah = { aktif: e.wajah.aktif !== false, ekspresi };
      }

      return {
        id, jenis: jns,
        posisi: vektor(e.posisi, 'posisi entitas ' + id),
        rotasi: vektor(e.rotasi, 'rotasi entitas ' + id),
        skala,
        ...(gerak ? { gerak } : {}),
        ...(putar ? { putar } : {}),
        ...(bentuk ? { bentuk } : {}),
        ...(warna ? { warna } : {}),
        ...(wajah ? { wajah } : {})
      };
    });
    const idEntitas = new Map(entitas.map(e => [e.id, e]));
    if (idEntitas.size !== entitas.length) throw Error('ID entitas ganda pada kalimat ' + i);
    const peristiwa = (arahan.peristiwa || []).map(e => validasiEvent(e, i, waktu.kata, idEntitas));
    const sfx = (arahan.sfx || []).map(e => validasiSfx(e, i, waktu.kata));
    efekSuara.push(...sfx);
    const mulaiKalimat = Number(waktu.kalimat[i].mulai);
    const selesaiKalimat = Number(waktu.kalimat[i].selesai);
    const durasiKalimat = selesaiKalimat - mulaiKalimat;
    const jumlahShot = Math.max(1, Math.ceil(durasiKalimat / 3.2));
    return Array.from({ length: jumlahShot }, (_, shotIndex) => {
      const mulai = mulaiKalimat + durasiKalimat * shotIndex / jumlahShot;
      const selesai = mulaiKalimat + durasiKalimat * (shotIndex + 1) / jumlahShot;
      const kameraShot = { ...kamera };
      // Peristiwa hanya ditempel pada shot yang benar-benar melintasi waktunya.
      // Ini mencegah aksi seolah dimulai ulang pada setiap potongan kalimat.
      const peristiwaShot = peristiwa.filter(ev => ev.mulai < selesai && ev.selesai > mulai);
      let shotVisual = shot;
      if (shotIndex > 0) {
        // Potongan lanjutan berganti skala gambar: dekat untuk detail, lebar untuk konteks.
        const fokusAksi = peristiwaShot.find(ev => ev.target) || peristiwaShot[0];
        const aksiInteraksi = fokusAksi && ['membuka', 'masuk', 'mundur', 'mengambil', 'menyerahkan', 'meletakkan'].includes(fokusAksi.aksi);
        shotVisual = aksiInteraksi ? shot : (shotIndex % 2 === 1
          ? (shot === 'dekat' ? 'lebar' : 'dekat')
          : shot);
        if (fokusAksi) {
          const pelaku = idEntitas.get(fokusAksi.subjek);
          const sasaran = fokusAksi.target ? idEntitas.get(fokusAksi.target) : null;
          const px = Number(pelaku?.posisi?.x || 0), py = Number(pelaku?.posisi?.y || 0);
          const tx = Number(sasaran?.posisi?.x ?? px), ty = Number(sasaran?.posisi?.y ?? py);
          const fx = (px + tx) / 2, fy = (py + ty) / 2 + 0.35;
          kameraShot.fokusX = fx;
          kameraShot.fokusY = fy;
          kameraShot.x = fx + (shotIndex % 2 ? -1.15 : 1.15);
          kameraShot.z = Math.max(6, Number(kameraShot.z ?? 12) - 1.6);
        } else if (entitas.length > 1) {
          // Tanpa aksi eksplisit, pindahkan fokus ke entitas berbeda agar shot bukan salinan.
          const fokus = entitas[shotIndex % entitas.length];
          kameraShot.fokusX = Number(fokus.posisi.x || 0);
          kameraShot.fokusY = Number(fokus.posisi.y || 0) + 0.45;
          kameraShot.x = kameraShot.fokusX + (shotIndex % 2 ? -0.9 : 0.9);
          kameraShot.z = Math.max(6, Number(kameraShot.z ?? 12) + (shotVisual === 'dekat' ? -1.8 : 0.8));
        }
      }
      return {
        templat: 'scene_3d',
        mulai,
        selesai,
        kamera: shotVisual,
        kalimat: [i],
        potongan: shotIndex + 1,
        jumlahPotongan: jumlahShot,
        data: {
          tigaD: {
            shot: shotVisual,
            lingkungan: arahan.lingkungan || { langit: '#d9e1e4' },
            kamera: kameraShot,
            entitas,
            peristiwa: peristiwaShot
          }
        }
      };
    });
  });
  const akhir = Math.max(...kalimat.map(k => k.selesai));
  return {
    versi: 8,
    id: String(opsi.id || '3d-demonstrasi'),
    profil,
    judul: String(naskah.judul || 'Cerita 3D'),
    judulSampul: String(naskah.judulSampul || naskah.judul || 'Cerita 3D'),
    durasi: Number(waktu.durasi) || akhir,
    kalimat,
    adegan,
    kata: waktu.kata,
    efekSuara
  };
}

module.exports = { bangun, jenis, validasiEvent };
