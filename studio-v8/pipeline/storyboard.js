/**
 * Studio v8 — pipeline/storyboard.js
 * Mengubah naskah (keluaran sutradara AI) + waktu suara menjadi storyboard siap render.
 * Semua masukan AI diperiksa dan dirapikan di sini: nama templat, kostum, latar, pose,
 * ekspresi, benda yang tidak dikenal diganti dengan nilai aman. Mesin tidak boleh berhenti.
 */
'use strict';

const { KEJADIAN, ANTAR, BATAS_GESER } = require('./kejadian');

const TEMPLAT = ['benda_bicara', 'studio_berita', 'dialog', 'podium', 'grafik', 'angka', 'hp_komentar', 'headline', 'reaksi', 'banding', 'kerumunan', 'daftar', 'lokasi', 'kutipan', 'teks', 'chat', 'kalender', 'timbangan'];
const KOSTUM = ['pejabat', 'pejabat_batik', 'warga', 'netizen', 'emak', 'pedagang', 'karyawan', 'mahasiswa', 'ojol', 'presenter', 'presenter_hijab', 'crazy_rich', 'petani', 'guru', 'pengusaha'];
const LATAR = ['studio_berita', 'jalan_kota', 'pasar', 'warung_kopi', 'kantor_pemerintah', 'gedung_dpr', 'ruang_rapat', 'ruang_tamu', 'dapur', 'spbu', 'bank_atm', 'sekolah', 'bursa', 'desa_sawah', 'rumah_mewah', 'kamar', 'minimarket', 'stadion', 'kantor', 'stasiun', 'kuburan', 'polos', 'sinar'];
const SATIR = require('../mesin/satir-benda');
const POSE = ['diam', 'bicara', 'tunjuk', 'tunjuk_atas', 'tunjuk_penonton', 'angkat_bahu', 'pinggang', 'panik', 'dada', 'tepuk_jidat', 'dadah', 'pegang_hp', 'pegang_mic', 'sedekap', 'sorak', 'hitung_uang', 'tangan_terbuka', 'pegang_kertas', 'mikir'];
const EKSPRESI = ['netral', 'senang', 'sombong', 'kaget', 'sedih', 'marah', 'bingung', 'panik', 'licik', 'lelah'];
const BENDA = ['uang', 'lembar_uang', 'koin', 'hp', 'mikrofon', 'dokumen', 'tabung_gas', 'galon', 'karung_beras', 'cabai', 'tv_berita', 'palu', 'koper', 'kalkulator', 'jam_dinding', 'megafon', 'label_harga', 'layar_harga_merah', 'kardus', 'mobil', 'motor', 'bendera', 'piala', 'kursi_empuk', 'gelas_kopi', 'ember', 'papan_tanda', 'grafik_turun', 'toga', 'rumah', 'dompet', 'laptop', 'roket', 'api'];
const BENDA_BARU = ['kasur', 'bantal', 'sikat_gigi', 'panci', 'sandal', 'kipas_angin', 'kulkas', 'rice_cooker', 'remote_tv', 'jam_weker', 'charger', 'dispenser', 'pocong', 'kuntilanak'];
const BENDA_SEMUA = BENDA.concat(BENDA_BARU, SATIR.NAMA);
/** Templat yang boleh dipakai profil Benda Bicara (sisanya diubah ke benda_bicara). */
const TEMPLAT_BENDA = ['benda_bicara', 'hp_komentar', 'daftar', 'angka', 'teks', 'headline', 'grafik'];
const KAMERA = ['dorong', 'geser_kiri', 'tarik_dekat', 'geser_kanan', 'statis'];
const TRANSISI = ['whip', 'sapu', 'zoom', 'pop', 'glitch'];

const ALIAS = {
  kostum: { politisi: 'pejabat', menteri: 'pejabat', anggota_dewan: 'pejabat', dpr: 'pejabat', ibu: 'emak', ibu_ibu: 'emak', rakyat: 'warga', bapak: 'warga', pegawai: 'karyawan', pekerja: 'karyawan', buruh: 'karyawan', influencer: 'crazy_rich', sultan: 'crazy_rich', investor: 'crazy_rich', driver: 'ojol', ojek: 'ojol', pelajar: 'mahasiswa', siswa: 'mahasiswa', reporter: 'presenter', pembawa_berita: 'presenter', penjual: 'pedagang', bos: 'pengusaha', konglomerat: 'pengusaha' },
  latar: { pasar_tradisional: 'pasar', jalan: 'jalan_kota', kota: 'jalan_kota', warung: 'warung_kopi', kantor: 'kantor_pemerintah', kelurahan: 'kantor_pemerintah', dpr: 'gedung_dpr', rapat: 'ruang_rapat', rumah: 'ruang_tamu', kripto: 'bursa', saham: 'bursa', desa: 'desa_sawah', sawah: 'desa_sawah', bank: 'bank_atm', atm: 'bank_atm', studio: 'studio_berita', kelas: 'sekolah', kampus: 'sekolah', pom_bensin: 'spbu', makam: 'kuburan', pemakaman: 'kuburan', kuburan_tua: 'kuburan' },
  benda: { uang_kertas: 'lembar_uang', bitcoin: 'koin', kripto: 'koin', handphone: 'hp', ponsel: 'hp', mic: 'mikrofon', kertas: 'dokumen', surat: 'dokumen', gas: 'tabung_gas', elpiji: 'tabung_gas', beras: 'karung_beras', tv: 'tv_berita', televisi: 'tv_berita', jam: 'jam_dinding', weker: 'jam_weker', alarm: 'jam_weker', jam_alarm: 'jam_weker', springbed: 'kasur', ranjang: 'kasur', kipas: 'kipas_angin', magic_com: 'rice_cooker', magicom: 'rice_cooker', penanak_nasi: 'rice_cooker', sendal: 'sandal', sandal_jepit: 'sandal', remot: 'remote_tv', remote: 'remote_tv', sikat: 'sikat_gigi', cas: 'charger', casan: 'charger', wajan: 'panci', kuali: 'panci', lemari_es: 'kulkas', guling: 'bantal', toa: 'megafon', harga: 'label_harga', grafik: 'grafik_turun', kursi: 'kursi_empuk', kopi: 'gelas_kopi', poster: 'papan_tanda', spanduk: 'papan_tanda' }
};

/** Apa pun bentuknya (teks, daftar, kosong) jadikan daftar. Teks dipecah di koma. */
const keDaftar = (v, pecah = true) => (Array.isArray(v) ? v : v == null || v === '' ? [] : typeof v === 'string' && pecah ? v.split(/\s*[,;]\s*/) : [v]).filter((x) => x != null && x !== '');
const norm = (s) => String(s || '').toLowerCase().trim().replace(/[\s-]+/g, '_');
function pilih(nilai, daftar, alias, bawaan) {
  const n = norm(nilai); if (daftar.includes(n)) return n;
  if (alias && alias[n]) return alias[n];
  const mirip = daftar.find((d) => n && (d.includes(n) || n.includes(d)));
  return mirip || bawaan;
}
const potongKata = (s, n) => String(s || '').split(/\s+/).filter(Boolean).slice(0, n).join(' ');

function rapikanTokoh(t, i) {
  t = t || {};
  return { kostum: pilih(t.kostum, KOSTUM, ALIAS.kostum, i ? 'warga' : 'pejabat'), pose: pilih(t.pose, POSE, null, 'bicara'), ekspresi: pilih(t.ekspresi, EKSPRESI, null, 'netral'), bicara: !!t.bicara, benih: i };
}

function rapikanBenda(t, i) {
  if (typeof t === 'string') t = { benda: t };
  t = t || {};
  return { kostum: pilih(t.benda || t.kostum || t.nama, BENDA_SEMUA, ALIAS.benda, i ? 'gelas_kopi' : 'galon'), pose: pilih(t.pose, POSE, null, 'bicara'), ekspresi: pilih(t.ekspresi, EKSPRESI, null, 'netral'), bicara: !!t.bicara, benih: i, cermin: !!t.cermin };
}

function rapikanData(templat, a) {
  a = a || {};
  const d = {};
  d.latar = pilih(a.latar, LATAR, ALIAS.latar, null) || undefined;
  if (['siang', 'sore', 'malam', 'hujan'].includes(a.waktu)) d.waktu = a.waktu;
  d.tokoh = keDaftar(a.tokoh, false).filter((t) => typeof t === 'object' || typeof t === 'string').map((t) => (typeof t === 'string' ? { kostum: t } : t)).slice(0, 3).map(rapikanTokoh);
  d.benda = keDaftar(a.benda).map((b) => pilih(b, BENDA_SEMUA, ALIAS.benda, null)).filter(Boolean).slice(0, 2);
  if (templat === 'benda_bicara') {
    const sumber = keDaftar(a.tokoh, false).length ? keDaftar(a.tokoh, false) : keDaftar(a.benda, false);
    d.tokoh = sumber.slice(0, 2).map(rapikanBenda);
    if (!d.tokoh.length) d.tokoh = [rapikanBenda({ benda: 'galon' }, 0)];
    d.benda = keDaftar(a.properti).map((b) => pilih(b, BENDA_SEMUA, ALIAS.benda, null)).filter(Boolean).slice(0, 1);
    if (a.dekat) d.dekat = true;
    if (a.ekspresiManusia) d.ekspresiManusia = pilih(a.ekspresiManusia, EKSPRESI, null, 'netral');
  }
  if (a.teksLayar) d.teksLayar = potongKata(a.teksLayar, 6);
  if (a.judul) d.judul = potongKata(a.judul, 12);
  if (a.stempel) d.stempel = potongKata(a.stempel, 2);
  if (a.kutipan) d.kutipan = potongKata(a.kutipan, 22);
  if (a.sumber) d.sumber = potongKata(a.sumber, 6);
  if (a.ticker) d.ticker = potongKata(a.ticker, 16);
  if (a.komentar) d.komentar = keDaftar(a.komentar, false).slice(0, 5).map((k) => potongKata(k, 10));
  if (a.teksPapan) d.teksPapan = keDaftar(a.teksPapan).slice(0, 3).map((k) => potongKata(k, 4));
  if (a.daftar) d.daftar = keDaftar(a.daftar, false).slice(0, 5).map((x) => (typeof x === 'string' ? { teks: potongKata(x, 7), status: 'gagal' } : { teks: potongKata(x.teks, 7), status: ['beres', 'gagal', 'tanya', 'ya', 'tidak'].includes(x.status) ? x.status : 'gagal' }));
  if (a.angka && typeof a.angka === 'object') {
    const num = (v, b) => { const n = Number(String(v ?? '').replace(/[^0-9.,-]/g, '').replace(/\.(?=\d{3})/g, '').replace(',', '.')); return Number.isFinite(n) ? n : b; };
    d.angka = { dari: num(a.angka.dari, 0), ke: num(a.angka.ke, 100), awalan: potongKata(a.angka.awalan, 2), akhiran: potongKata(a.angka.akhiran, 2), label: potongKata(a.angka.label, 5), keterangan: potongKata(a.angka.keterangan, 12), buruk: a.angka.buruk !== false, hujan: ['uang', 'koin', 'kertas', 'konfeti'].includes(a.angka.hujan) ? a.angka.hujan : undefined };
  }
  if (a.grafik && typeof a.grafik === 'object') d.grafik = { arah: a.grafik.arah === 'naik' ? 'naik' : 'turun', label: potongKata(a.grafik.label, 4), nilai: potongKata(a.grafik.nilai, 1) };
  for (const sisi of ['kiri', 'kanan']) if (a[sisi] && typeof a[sisi] === 'object') {
    const s = a[sisi]; d[sisi] = { judul: potongKata(s.judul, 3), teks: potongKata(s.teks, 8), kostum: s.kostum ? pilih(s.kostum, KOSTUM, ALIAS.kostum, 'warga') : undefined, benda: s.benda ? pilih(s.benda, BENDA.concat(SATIR.NAMA), ALIAS.benda, undefined) : undefined, pose: pilih(s.pose, POSE, null, undefined), ekspresi: pilih(s.ekspresi, EKSPRESI, null, undefined) };
  }
  if (templat === 'kalender') { const k = (a.kalender && typeof a.kalender === 'object') ? a.kalender : {}; const n = (v, b) => { const x = parseInt(v, 10); return x >= 1 && x <= 31 ? x : b; }; d.kalender = { bulan: potongKata(k.bulan || a.judul || 'BULAN INI', 3), dari: n(k.dari, 1), ke: n(k.ke, 31), keterangan: potongKata(k.keterangan, 6) }; }
  if (templat === 'timbangan') { d.berat = a.berat === 'kiri' ? 'kiri' : 'kanan'; d.kiri = d.kiri || { judul: 'INI' }; d.kanan = d.kanan || { judul: 'ITU' }; }
  if (a.balon && a.balon.teks) d.balon = { i: Math.min(2, Math.max(0, Number(a.balon.tokoh) || 0)), teks: potongKata(a.balon.teks, 6) };
  // pengaman per templat
  if (templat === 'dialog' && d.tokoh.length < 2) { while (d.tokoh.length < 2) d.tokoh.push(rapikanTokoh({ kostum: d.tokoh.length ? 'warga' : 'pejabat' }, d.tokoh.length)); }
  if (templat === 'studio_berita' && !d.tokoh.length) d.tokoh = [rapikanTokoh({ kostum: 'presenter', pose: 'bicara' }, 0)];
  if (templat === 'podium' && !d.tokoh.length) d.tokoh = [rapikanTokoh({ kostum: 'pejabat', pose: 'bicara', ekspresi: 'sombong' }, 0)];
  if (templat === 'reaksi' && !d.tokoh.length) d.tokoh = [rapikanTokoh({ kostum: 'warga', ekspresi: 'kaget' }, 0)];
  if (templat === 'lokasi' && !d.tokoh.length) d.tokoh = [rapikanTokoh({ kostum: 'warga' }, 0)];
  if (templat === 'teks' && !d.teksLayar) d.teksLayar = 'TUNGGU DULU';
  // latar gedung DPR hanya bila topik memang soal DPR (kesepakatan)
  return d;
}

/** Ubah satu kata menjadi bentuk banding (tanpa tanda baca, huruf kecil). */
const bersih = (w) => String(w).toLowerCase().replace(/[^\p{L}\p{N}%]/gu, '');


// ====================================================================== cerita pendongeng (profil Bayang)
const BY = {
  latar: ['kampung', 'beranda', 'dalam_rumah', 'pintu', 'jalan', 'pohon', 'kuburan'],
  cahaya: ['senja', 'bulan', 'lampu', 'merah', 'pagi', 'gelap'],
  jenis: ['anak', 'ibu', 'nenek', 'bapak', 'kakek', 'warga', 'sosok', 'pocong', 'kuntilanak'],
  pose: ['berdiri', 'duduk', 'bersila', 'berbaring', 'selimut', 'menunjuk', 'membungkuk', 'jalan', 'mengintip'],
  objek: ['lampu', 'kendi', 'mata', 'tangan', 'jejak', 'kaki'],
  shot: ['lebar', 'sedang', 'dekat'],
  efek: ['langkah', 'ketuk', 'derit', 'teguk', 'tetes', 'bisik', 'dentang', 'gemuruh', 'ayam', 'detak', 'seret', 'getar', 'klik'],
  bed: ['angin', 'jangkrik', 'dengung', 'detak'],
  alias: {
    latar: { rumah: 'dalam_rumah', kamar: 'dalam_rumah', ruang: 'dalam_rumah', dalam: 'dalam_rumah', teras: 'beranda', serambi: 'beranda', desa: 'kampung', pekarangan: 'kampung', halaman: 'kampung', luar: 'kampung', jalan_desa: 'jalan', gang: 'jalan', hutan: 'pohon', beringin: 'pohon', kebun: 'pohon', makam: 'kuburan', pemakaman: 'kuburan', sumur: 'kampung', dapur: 'dalam_rumah' },
    cahaya: { malam: 'bulan', bulan_purnama: 'bulan', siang: 'pagi', fajar: 'pagi', subuh: 'pagi', remang: 'gelap', hitam: 'gelap', kegelapan: 'gelap', darah: 'merah', sore: 'senja', petang: 'senja', lampu_minyak: 'lampu', temaram: 'lampu', hangat: 'lampu' },
    jenis: { cucu: 'anak', bocah: 'anak', anak_kecil: 'anak', gadis: 'ibu', wanita: 'ibu', perempuan: 'ibu', emak: 'ibu', pria: 'bapak', lelaki: 'bapak', laki_laki: 'bapak', ayah: 'bapak', penduduk: 'warga', tetangga: 'warga', manusia: 'warga', orang: 'warga', narator: 'warga', hantu: 'sosok', makhluk: 'sosok', bayangan: 'sosok', setan: 'sosok', kunti: 'kuntilanak', kuntilanak_putih: 'kuntilanak' },
    pose: { tidur: 'berbaring', rebah: 'berbaring', terbaring: 'berbaring', meringkuk: 'selimut', menyelimuti: 'selimut', jongkok: 'duduk', melangkah: 'jalan', berjalan: 'jalan', bungkuk: 'membungkuk', menoleh: 'berdiri', diam: 'berdiri', mengendap: 'mengintip', tunjuk: 'menunjuk' }
  }
};
const klem = (v, a, b, bawaan) => { const n = Number(v); return Number.isFinite(n) ? Math.min(b, Math.max(a, n)) : bawaan; };

function rapikanBayang(a) {
  a = (a && typeof a === 'object') ? a : {};
  const d = {};
  d.latar = pilih(a.latar, BY.latar, BY.alias.latar, 'kampung');
  d.cahaya = pilih(a.cahaya, BY.cahaya, BY.alias.cahaya, 'bulan');
  d.shot = pilih(a.shot, BY.shot, null, 'sedang');
  d.tokoh = keDaftar(a.tokoh, false).filter((t) => t && typeof t === 'object').slice(0, 3).map((t) => {
    const jenis = pilih(t.jenis || t.kostum || t.benda, BY.jenis, BY.alias.jenis, 'warga');
    const hantu = jenis === 'pocong' || jenis === 'kuntilanak';
    const o = { jenis, pose: hantu ? 'berdiri' : pilih(t.pose, BY.pose, BY.alias.pose, 'berdiri'), x: klem(t.x, 0.12, 0.88, 0.5), hadap: t.hadap === 'kiri' ? 'kiri' : 'kanan' };
    if (!hantu && t.pose2) { const p2 = pilih(t.pose2, BY.pose, BY.alias.pose, null); if (p2) o.pose2 = p2; }
    if (!hantu && t.gerak && typeof t.gerak === 'object') { const dr = klem(t.gerak.dari, -0.1, 1.1, null), ke = klem(t.gerak.ke, -0.1, 1.1, null); if (dr != null && ke != null) o.gerak = { dari: dr, ke }; }
    const sk = Number(t.skala); if (sk) o.skala = klem(sk, 0.6, 2.2, undefined);
    return o;
  });
  d.objek = keDaftar(a.objek).map((o) => pilih(o, BY.objek, null, null)).filter(Boolean).filter((o, i, ar) => ar.indexOf(o) === i).slice(0, 2);
  d.bunyiLatar = keDaftar(a.bunyiLatar).map(norm).filter((x) => BY.bed.includes(x)).filter((x, i, ar) => ar.indexOf(x) === i).slice(0, 2);
  // aturan gambar
  if (d.latar === 'pintu') { d.tokoh = []; if (!d.objek.length) d.objek = ['kaki']; }
  if (d.objek.includes('kaki') && d.latar !== 'pintu') d.objek = d.objek.filter((o) => o !== 'kaki');
  if (d.objek.includes('kendi') && d.latar !== 'beranda') d.latar = 'beranda';
  d.tokoh.forEach((t) => {
    if (t.pose === 'berbaring') { if (d.latar === 'dalam_rumah') t.x = klem(t.x, 0.2, 0.5, 0.38); else t.pose = 'duduk'; }
    if (t.pose2 === 'berbaring' && d.latar !== 'dalam_rumah') delete t.pose2;
  });
  for (let i = 1; i < d.tokoh.length; i++) if (Math.abs(d.tokoh[i].x - d.tokoh[i - 1].x) < 0.16 && !d.tokoh[i].gerak && !d.tokoh[i - 1].gerak) d.tokoh[i].x = d.tokoh[i - 1].x < 0.5 ? Math.min(0.88, d.tokoh[i - 1].x + 0.3) : Math.max(0.12, d.tokoh[i - 1].x - 0.3);
  if (d.shot === 'dekat' && d.tokoh.length > 1) d.shot = 'sedang';
  if (d.shot === 'dekat' && !d.tokoh.length && !d.objek.length) d.shot = 'sedang';
  return d;
}


// ---- Senter: daftar nilai sah dan perapi arahan adegan
const SN = {
  benda: ['kaset', 'pintu', 'gagang', 'kendi', 'tali', 'jam', 'dipan', 'jendela', 'lorong', 'pohon', 'kursi', 'sandal', 'tangan', 'mata', 'lampu', 'jejak', 'ponsel', 'mangkuk', 'sumur', 'rumah', 'cermin', 'daun', 'tangga', 'sapu', 'bayangan', 'penjaga', 'tulisan', 'denah', 'teras', 'telepon', 'kabel', 'lift', 'gedung', 'kelompok', 'motor', 'mobil', 'pagar', 'foto', 'gelas', 'boneka', 'uang', 'meja', 'jaket', 'helm', ...require('../mesin/senter-benda').NAMA],
  alias: { tape: 'kaset', tape_recorder: 'kaset', perekam: 'kaset', radio: 'kaset', kaset_tua: 'kaset', kunci: 'gagang', handle: 'gagang', pintu_belakang: 'pintu', pagar: 'pintu', celah: 'pintu', jam_dinding: 'jam', ranjang: 'dipan', kasur: 'dipan', tempat_tidur: 'dipan', kamar: 'dipan', korden: 'jendela', jendela_kaca: 'jendela', koridor: 'lorong', gang: 'lorong', jalan: 'lorong', beringin: 'pohon', hutan: 'pohon', kayu: 'pohon', bangku: 'kursi', rak: 'sandal', rak_sandal: 'sandal', sandal_jepit: 'sandal', mata_merah: 'mata', teplok: 'lampu', lilin: 'lampu', lampu_minyak: 'lampu', telapak: 'tangan', hp: 'ponsel', telepon_dinding: 'telepon', telepon_rumah: 'telepon', gagang_telepon: 'telepon', kabel_telepon: 'kabel', elevator: 'lift', pintu_lift: 'lift', kantor: 'gedung', bangunan: 'gedung', anak_tangga: 'tangga', handphone: 'ponsel', mangkok: 'mangkuk', bakso: 'mangkuk', piring: 'mangkuk', nasi: 'mangkuk', sendok: 'mangkuk', rumah_kampung: 'rumah', gubuk: 'rumah', cermin_retak: 'cermin', kaca: 'cermin', pisang: 'daun', kebun: 'daun', kebun_pisang: 'daun', tali_simpul: 'tali', simpul: 'tali', tambang: 'tali', jejak_kaki: 'jejak', kaki: 'jejak', tangga_rumah: 'tangga', penyapu: 'sapu', sosok: 'bayangan', hantu: 'bayangan', tokoh: 'penjaga', orang: 'penjaga', manusia: 'penjaga', pria: 'penjaga', surat: 'tulisan', catatan: 'tulisan', denah_rumah: 'denah', beranda: 'teras', siluet: 'bayangan', guci: 'kendi', kendi_tanah: 'kendi' },
  cahaya: ['hangat', 'dingin', 'merah'],
  aliasCahaya: { terang: 'hangat', lampu: 'hangat', senja: 'hangat', pagi: 'hangat', rumah: 'hangat', malam: 'dingin', bulan: 'dingin', gelap: 'dingin', biru: 'dingin', darah: 'merah', bahaya: 'merah', puncak: 'merah' },
  sorot: ['menyapu', 'tahan', 'mendekat']
};
function rapikanSenter(a) {
  a = (a && typeof a === 'object') ? a : {};
  const d = {};
  d.cahaya = pilih(a.cahaya, SN.cahaya, SN.aliasCahaya, 'dingin');
  d.shot = pilih(a.shot, BY.shot, null, 'sedang');
  d.benda = keDaftar(a.benda, false).filter((b) => b && typeof b === 'object').map((b) => {
    const j = pilih(b.jenis, SN.benda, SN.alias, null); if (!j) return null;
    const o = { jenis: j, x: klem(b.x, 0.18, 0.82, 0.5), y: klem(b.y, 0.32, 0.68, 0.48) };
    const sk = Number(b.skala); if (sk) o.skala = klem(sk, 0.55, 1.7, undefined);
    if (j === 'tali' && b.simpul != null) o.simpul = Math.round(klem(b.simpul, 1, 12, 7));
    if (j === 'sandal' && b.pasang != null) o.pasang = Math.round(klem(b.pasang, 1, 7, 5));
    if (j === 'gagang' && b.turun === false) o.turun = false;
    if (j === 'ponsel' && b.getar === false) o.getar = false;
    if (j === 'rumah' && b.terang === false) o.terang = false;
    if (j === 'penjaga' && ['berdiri', 'mendekat', 'mundur', 'beku', 'duduk', 'menoleh', 'mengulur', 'menunduk'].includes(b.pose)) o.pose = b.pose;
    if (j === 'penjaga' && ['lelaki', 'perempuan', 'anak'].includes(b.bentuk)) o.bentuk = b.bentuk;
    if ((j === 'pintu' && b.buka)) o.buka = true; if (j === 'sandal' && b.kosong) o.kosong = true; if (j === 'jejak' && b.sepatu) o.sepatu = true;
    if (j === 'ponsel' && ['sosok', 'pintu'].includes(b.isi)) o.isi = b.isi;
    if (b.balik) o.balik = true; if (b.bayang) o.bayang = true;
    if (j === 'jam' && b.jam != null) o.jam = Math.round(klem(b.jam, 1, 12, 1));
    if (['kelompok', 'gelas', 'kunci'].includes(j) && b.n != null) o.n = Math.round(klem(b.n, 1, 7, 4));
    return o;
  }).filter(Boolean).slice(0, 3);
  for (let i = 1; i < d.benda.length; i++) if (Math.abs(d.benda[i].x - d.benda[i - 1].x) < 0.22 && Math.abs(d.benda[i].y - d.benda[i - 1].y) < 0.12) d.benda[i].x = d.benda[i - 1].x < 0.5 ? Math.min(0.82, d.benda[i - 1].x + 0.34) : Math.max(0.18, d.benda[i - 1].x - 0.34);
  d.sorot = pilih(a.sorot, SN.sorot, null, d.benda.length > 1 ? 'menyapu' : 'tahan');
  if (d.benda.length < 2 && d.sorot === 'menyapu') d.sorot = 'tahan';
  if (d.shot === 'dekat' && d.benda.length > 1) d.shot = 'sedang';
  d.kedip = !!a.kedip && d.cahaya === 'merah';
  d.bunyiLatar = keDaftar(a.bunyiLatar).map(norm).filter((x) => BY.bed.includes(x)).filter((x, i, ar) => ar.indexOf(x) === i).slice(0, 2);
  return d;
}

function bedBawaan(d) {
  if (d.benda) return d.cahaya === 'merah' ? ['dengung', 'detak'] : d.cahaya === 'hangat' ? ['jangkrik'] : ['angin', 'jangkrik'];
  if (d.cahaya === 'pagi') return [];
  return d.latar === 'dalam_rumah' || d.latar === 'pintu' ? ['dengung'] : (d.latar === 'kuburan' || d.latar === 'pohon' ? ['jangkrik', 'angin'] : ['jangkrik']);
}

/** Suara khusus Senter: bunyi diambil dari KEJADIAN di layar (waktu tepat di kata), latar bertingkat naik menuju puncak
 *  (jangkrik -> angin -> dengung -> detak makin kuat), jangkrik berhenti mendadak di ketukan pertama, hening sebelum kejutan,
 *  satu hentakan di awal cahaya merah pertama, dentang di akhir. Dipakai hanya bila visual = senter; Bayang tidak berubah. */
function rencanaSfxSenter(adegan, ks, waktu) {
  const dasar = rencanaSfxCerita(adegan, ks, waktu).filter((x) => !x.bed && !['ketuk', 'getar'].includes(x.jenis)); // kata kunci, hening, hentak; ketuk/getar kini dari kejadian
  const jendela = []; adegan.forEach((x) => (x.data.aksi || []).forEach((e) => jendela.push([e.t - 1.2, e.t + (KEJADIAN[e.jenis] || { bunyi: 1.2 }).bunyi + 0.2])));
  const sfx = dasar.filter((x) => x.jenis !== 'hentak' && !(x.t0 == null && jendela.some(([p, q]) => x.t > p && x.t < q))); sfx.push({ t: 0.02, jenis: 'klik', vol: 0.8 }); const total = adegan.length ? adegan[adegan.length - 1].selesai : 0;
  const ev = []; adegan.forEach((a) => (a.data.aksi || []).forEach((e) => ev.push(e)));
  ev.sort((p, q) => p.t - q.t);
  let terakhirHening = -99; let ketukPertama = null;
  let akhirKejadian = 0;
  ev.forEach((e) => {
    const sp = { ...(KEJADIAN[e.jenis] || { awalan: 0.5, bunyi: 1.2 }), awalan: e.awalan != null && !e.tumpang ? e.awalan : (KEJADIAN[e.jenis] || { awalan: 0.5 }).awalan }; const duck = e.tumpang ? 0.93 : 0.6; // tumpang = jatuh di tengah kalimat panjang: narasi dibisukan hampir penuh
    akhirKejadian = Math.max(akhirKejadian, e.t + sp.bunyi);
    if (e.jenis === 'ketuk') {
      if (ketukPertama == null) ketukPertama = e.t;
      if (e.t - terakhirHening > 6) { sfx.push({ jenis: 'hening', t: e.t - sp.awalan + 0.05, t0: e.t - sp.awalan + 0.05, t1: e.t - 0.02 }); terakhirHening = e.t; }
      [[0, 0.85], [0.37, 0.92], [0.71, 0.78], [1.05, 0.86]].slice(0, e.n || 3).forEach(([dt, v], k) => sfx.push({ t: e.t + dt, jenis: 'tok', vol: v, duck: k === 0 ? sp.bunyi : undefined, duckDalam: duck })); // jarak tak rata seperti tangan sungguhan
    } else if (e.jenis === 'getar') sfx.push({ t: e.t, jenis: 'getar', vol: 0.4, duck: sp.bunyi, duckDalam: duck });
    else if (e.jenis === 'dering' || e.jenis === 'denting') sfx.push({ t: e.t, jenis: e.jenis, vol: e.jenis === 'dering' ? 0.9 : 0.8, duck: sp.bunyi, duckDalam: duck });
    else if (e.jenis === 'berhenti') { sfx.push({ jenis: 'hening', t: e.t - sp.awalan + 0.05, t0: e.t - sp.awalan + 0.05, t1: e.t + 1.0 }); sfx.push({ t: e.t, jenis: 'pita', vol: 1.1, duck: sp.bunyi, duckDalam: duck }); }
  });
  const merah = adegan.find((a) => a.data.cahaya === 'merah' && a.mulai > (adegan[adegan.length - 1].selesai || 0) * 0.4) || adegan.find((a) => a.data.cahaya === 'merah'); // hentakan untuk puncak, bukan untuk kilasan merah di awal
  if (merah) { sfx.push({ jenis: 'hening', t: Math.max(0, merah.mulai - 0.8), t0: Math.max(0, merah.mulai - 0.8), t1: merah.mulai - 0.02 }); sfx.push({ t: Math.max(0, merah.mulai - 0.1), jenis: 'hentak', vol: 1.3 }); }
  const akhir = ks.length - 1; const kal = waktu.kalimat || [];
  if (kal[akhir]) sfx.push({ t: Math.max(kal[akhir].selesai + 0.15, akhirKejadian + 0.25), jenis: 'dentang', vol: 1.0 });
  // latar bertingkat (dalam bagian dari total durasi)
  const U = (f) => total * f; const dur = (a, b) => Math.max(1, Math.min(110, b - a));
  const bed = (jenis, a, b, vol) => { if (b - a > 1.5) sfx.push({ jenis, bed: true, t: Math.max(0, a - 0.2), dur: dur(a, b) + 0.9, vol }); };
  bed('angin', U(0.12), total, 0.16); // jangkrik dan nada dasar kini dari musik (suasana-senter.js)
  bed('detak', U(0.6), U(0.75), 0.25); bed('detak', U(0.75), U(0.9), 0.4); bed('detak', U(0.9), total, 0.6);
  return sfx.sort((p, q) => p.t - q.t);
}

/** Rencana suara cerita (riset 19 Des): latar rendah yang terdengar di HP (±15 dB di bawah narasi), efek kecil di JEDA
 *  (bukan saat narator bicara, supaya tidak tertutup), hening sebelum puncak, dan paling banyak SATU hentakan. Tanpa musik. */
function rencanaSfxCerita(adegan, ks, waktu) {
  const sfx = []; const VOL = { seret: 0.9, getar: 0.8, klik: 0.9, langkah: 1.6, ketuk: 1, derit: 0.9, teguk: 0.9, tetes: 0.9, bisik: 1, dentang: 0.8, gemuruh: 1.6, ayam: 0.8, detak: 0.9 };
  const kal = waktu.kalimat || []; let terakhir = -9;
  ks.forEach((k, i) => {
    const nama = keDaftar(k.sfx).map(norm).find((x) => BY.efek.includes(x)); if (!nama || !kal[i]) return;
    // taruh di jeda sebelum kalimat itu; kalau jedanya sempit, di jeda sesudahnya; kalau tidak ada jeda, di awal kalimat
    const jedaSebelum = i > 0 ? kal[i].mulai - kal[i - 1].selesai : kal[i].mulai;
    const jedaSesudah = kal[i + 1] ? kal[i + 1].mulai - kal[i].selesai : 9;
    // jeda sebelum kalimat puncak (sangat_panjang) dibiarkan hening: efeknya digeser ke jeda sesudah kalimat
    const t = jedaSebelum >= 0.35 && k.jeda !== 'sangat_panjang' ? Math.max(0.1, (i > 0 ? kal[i - 1].selesai : 0) + 0.05) : jedaSesudah >= 0.35 && !(ks[i + 1] && ks[i + 1].jeda === 'sangat_panjang') ? kal[i].selesai + 0.05 : Math.max(0.1, kal[i].mulai - 0.05);
    if (t - terakhir < 1.6) return;
    terakhir = t; sfx.push({ t, jenis: nama, vol: VOL[nama] || 0.9, dur: nama === 'detak' ? 5 : undefined });
  });
  // hening (latar turun ±92%) di jeda "sangat_panjang" sebelum puncak; satu hentakan di awal kalimat puncak pertama (bila lewat detik 20)
  let hentak = false;
  ks.forEach((k, i) => {
    if (i === 0 || k.jeda !== 'sangat_panjang' || !kal[i] || !kal[i - 1]) return;
    const t0 = kal[i - 1].selesai + 0.05, t1 = kal[i].mulai - 0.02; if (t1 - t0 < 0.5) return;
    sfx.push({ jenis: 'hening', t: t0, t0, t1 });
    if (!hentak && kal[i].mulai > 20) { hentak = true; sfx.push({ t: Math.max(0, kal[i].mulai - 0.12), jenis: 'hentak', vol: 1.5 }); }
  });
  const BED_VOL = { jangkrik: 1.0, angin: 0.75, dengung: 0.55, detak: 1.1 };
  const aktif = {}; const hasil = [];
  adegan.forEach((a) => {
    const set = new Set(a.data.bunyiLatar && a.data.bunyiLatar.length ? a.data.bunyiLatar : bedBawaan(a.data));
    Object.keys(aktif).forEach((j) => { if (!set.has(j)) { hasil.push({ jenis: j, ...aktif[j] }); delete aktif[j]; } });
    set.forEach((j) => { if (aktif[j]) aktif[j].t1 = a.selesai; else aktif[j] = { t0: a.mulai, t1: a.selesai }; });
  });
  Object.keys(aktif).forEach((j) => hasil.push({ jenis: j, ...aktif[j] }));
  hasil.forEach((b) => sfx.push({ jenis: b.jenis, bed: true, t: Math.max(0, b.t0 - 0.2), dur: Math.min(110, b.t1 - b.t0 + 0.9), vol: BED_VOL[b.jenis] || 0.5 }));
  return sfx.sort((a, b) => a.t - b.t);
}

function bangunCerita(naskah, waktu, opsi) {
  const ks = naskah.kalimat || [];
  const grup = [];
  ks.forEach((k, i) => { const b = k.bagian == null ? 0 : k.bagian; const ak = grup[grup.length - 1]; if (ak && ak.bagian === b) ak.kalimat.push(i); else grup.push({ bagian: b, kalimat: [i] }); });
  const mulaiG = (g) => waktu.kalimat[g.kalimat[0]].mulai, akhirG = (g) => waktu.kalimat[g.kalimat[g.kalimat.length - 1]].selesai;
  for (let i = 1; i < grup.length;) { if (!ks[grup[i].kalimat[0]].ruang && akhirG(grup[i]) - mulaiG(grup[i]) < (opsi.visual === 'senter' ? 1.15 : 3.6)) { grup[i - 1].kalimat.push(...grup[i].kalimat); grup.splice(i, 1); } else i++; }
  const adegan = grup.map((g, gi) => {
    const senter = opsi.visual === 'senter';
    const d = (senter ? rapikanSenter : rapikanBayang)(ks[g.kalimat[0]].arahan);
    const p = gi ? grup[gi - 1]._d : null;
    if (senter && !d.benda.length) d.benda = p && p.benda.length ? p.benda.slice(0, 1).map((x) => ({ ...x })) : [{ jenis: 'pintu', x: 0.5, y: 0.48 }];
    if (senter) {
      // peristiwa: benda bereaksi pada kata yang diucapkan (waktu absolut dari waktu kata); kosakata tertutup
      d.aksi = []; const bebasK = {};
      g.kalimat.forEach((ki) => (ks[ki].aksi || []).forEach((a) => {
        const jenis = KEJADIAN[a && a.jenis] ? a.jenis : null; const bj = pilih(a && a.benda, SN.benda, SN.alias, null); if (!jenis || !bj) return;
        let off = 0; for (let j = 0; j < ki; j++) off += String(ks[j].teks).split(' ').length;
        const w = (waktu.kata || [])[off + (Number(a.kata) || 0)]; const t0 = w ? w.mulai : (waktu.kalimat[ki] || {}).mulai; if (!Number.isFinite(t0)) return;
        // kejadian dibunyikan berurutan di celah SESUDAH kalimat yang menyebutnya (bukan saat narator bicara); bila kata itu jauh dari ujung kalimat panjang, tetap di katanya dan narasi dibisukan sementara
        const sp = KEJADIAN[jenis], kk = waktu.kalimat[ki], sesudah = waktu.kalimat[ki + 1]; const geser = !!(kk && Number.isFinite(kk.selesai) && kk.selesai - t0 <= BATAS_GESER);
        let tk = t0, awalanE = 0, tumpang = true;
        if (geser) {
          const bebas = Math.max(kk.selesai, bebasK[ki] || 0), pertama = !bebasK[ki], ruang = sesudah ? sesudah.mulai - bebas : 99;
          awalanE = pertama ? Math.max(0.12, Math.min(sp.awalan, ruang - sp.bunyi - 0.1)) : ANTAR; tk = bebas + awalanE; bebasK[ki] = tk + sp.bunyi;
          tumpang = !!(sesudah && tk + sp.bunyi > sesudah.mulai - 0.02);
        }
        d.aksi.push({ jenis, benda: bj, t: Math.round(tk * 100) / 100, awalan: Math.round(awalanE * 100) / 100, ...(tumpang ? { tumpang: true } : {}), ...(a.n ? { n: a.n } : {}) });
        if (!d.benda.some((x) => x.jenis === bj) && d.benda.length < 3) d.benda.push({ jenis: bj, x: d.benda.length ? (d.benda[0].x < 0.5 ? 0.72 : 0.28) : 0.5, y: 0.5 });
      }));
    }
    const samaPersis = senter ? (p && p.cahaya === d.cahaya && p.shot === d.shot && p.benda.map((x) => x.jenis).join() === d.benda.map((x) => x.jenis).join()) : (p && p.latar === d.latar && p.cahaya === d.cahaya && p.shot === d.shot);
    if (senter && gi === 0) d.benda.forEach((x) => { x.y = 0.55; }); // ruang untuk tulisan pembuka di atasnya
    if (samaPersis) d.shot = d.shot === 'sedang' ? 'lebar' : 'sedang';
    if (gi % 3 === 2 && d.shot !== 'dekat') d.tarik = true;
    g._d = d;
    // pergantian gambar di tengah jeda antarkalimat: gambar baru sudah tampil saat suara mulai
    let mulai = gi === 0 ? 0 : Math.max(0, (waktu.kalimat[g.kalimat[0] - 1].selesai + mulaiG(g)) / 2);
    // adegan baru menunggu kejadian adegan sebelumnya selesai (ketukan tidak terpotong pergantian gambar)
    if (senter && p && p.aksi && p.aksi.length) { const akhirKej = Math.max(...p.aksi.map((e) => e.t + (KEJADIAN[e.jenis] || { bunyi: 0 }).bunyi)) + 0.1; if (akhirKej > mulai) mulai = Math.max(mulai, Math.min(akhirKej, mulaiG(g) - 0.05)); }
    const rg = senter && ks[g.kalimat[0]].ruang; if (rg) return { templat: 'ruang', mulai, selesai: 0, kamera: 'statis', data: { ...JSON.parse(JSON.stringify(rg)), cahaya: rg.cahaya || d.cahaya, aksi: d.aksi, benda: [] }, kalimat: g.kalimat };
    return { templat: senter ? 'senter' : 'bayang', mulai, selesai: 0, kamera: 'statis', data: d, kalimat: g.kalimat };
  });
  const durasi = Math.max(waktu.durasi + 1.8 + (((adegan[adegan.length - 1] || {}).data || {}).tutup ? 2.4 : 0) + ((((adegan[adegan.length - 1] || {}).data || {}).aksi || []).length ? 1.6 : 0), 6); // series: ruang untuk tulisan "Bersambung..."
  adegan.forEach((a, i) => { a.selesai = adegan[i + 1] ? adegan[i + 1].mulai : durasi; });
  adegan.forEach((a, i) => { const b = adegan[i + 1]; if (!b) return; a.transisi = opsi.visual === 'senter' ? 'gelap' : (a.data.cahaya !== b.data.cahaya && ['gelap', 'merah', 'pagi'].includes(b.data.cahaya) ? 'gelap' : 'lebur'); });
  const kata = (waktu.kata || []).map((w) => Object.assign({}, w, { tekan: false, penutur: 'benda' }, (ks[w.kalimat] || {}).tokoh ? { tokoh: ks[w.kalimat].tokoh } : {}));
  return {
    versi: 8, id: opsi.id || 'video', judul: naskah.judul || '', judulSampul: naskah.judulSampul || '',
    channel: opsi.channel || 'Bayang', channelPendek: opsi.channelPendek || 'BYG', labelKonten: opsi.label || 'CERITA SERAM', profil: opsi.profil || 'bayang',
    takarirY: 1330, gayaTakarir: 'tenang', lamaTransisi: opsi.visual === 'senter' ? 0.44 : 0.9, warnaLabel: opsi.warnaLabel,
    hook: opsi.visual === 'senter' ? { teks: require('./sutradara-senter').hookLayar(naskah), sorot: '', selesai: 3.4, tampil: true, gaya: 'judul' } : { teks: naskah.judulSampul || naskah.judul || '', sorot: '', selesai: 4.6, label: opsi.channel || 'Bayang', tampil: true, gaya: 'judul' },
    durasi, adegan, kata, arahPasar: null,
    kalimat: (waktu.kalimat || []).map((w, i) => ({ teks: (ks[i] || {}).teks, ...((ks[i] || {}).tokoh ? { tokoh: ks[i].tokoh } : {}), penutur: 'benda', mulai: w.mulai, selesai: w.selesai })),
    amplop: waktu.amplop || [], amplopFps: waktu.amplopFps || 30,
    efekSuara: opsi.visual === 'senter' ? rencanaSfxSenter(adegan, ks, waktu) : rencanaSfxCerita(adegan, ks, waktu),
    encode: { crf: 24, maxrate: '3500k', bufsize: '7000k' }
  };
}

/**
 * naskah: { judul, hook:{teks, sorot}, kalimat:[{teks, tekan[], adegan, arahan}] , ... }
 * waktu:  { kalimat:[{mulai, selesai}], kata:[{w, mulai, selesai, kalimat}], durasi, amplop[], amplopFps }
 */
function bangun(naskah, waktu, opsi = {}) {
  if (opsi.pendongeng) return bangunCerita(naskah, waktu, opsi);
  const ks = naskah.kalimat || [];
  const rng = (() => { let s = 1234567 + (opsi.benih || 0); return () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648); })();
  const topikDpr = /\bdpr\b|dewan|parlemen|senayan/i.test((naskah.judul || '') + ' ' + ks.map((k) => k.teks).join(' '));

  // kelompokkan kalimat menjadi adegan
  const grup = [], loop = !!naskah.loop && ks.length > 2; // loop: kalimat terakhir (kalimat sambung) memakai adegan pertama lagi
  ks.forEach((k, i) => {
    if (loop && i === ks.length - 1) return;
    const boleh = opsi.templatBoleh || (opsi.profil === 'benda' ? TEMPLAT_BENDA : null);
    let templat = pilih(k.adegan, TEMPLAT, null, boleh ? 'benda_bicara' : 'lokasi');
    if (boleh && !boleh.includes(templat)) templat = 'benda_bicara';
    const ar = (k.arahan && typeof k.arahan === 'object') ? k.arahan : {};
    const akhir = grup[grup.length - 1];
    const maks = ['dialog', 'daftar', 'hp_komentar', 'chat', 'kerumunan', 'banding'].includes(templat) ? 3 : 2;
    const durGabung = akhir && waktu.kalimat[i] && waktu.kalimat[akhir.kalimat[0]] ? waktu.kalimat[i].selesai - waktu.kalimat[akhir.kalimat[0]].mulai : 0;
    const batasDetik = ['dialog', 'daftar', 'hp_komentar', 'banding'].includes(templat) ? 7.5 : 5.2;
    const lanjut = !opsi.dialog && akhir && akhir.templat === templat && ar.baru !== true && akhir.kalimat.length < maks && i !== 1 && durGabung <= batasDetik;
    if (lanjut) akhir.kalimat.push(i); else grup.push({ templat, kalimat: [i] });
  });

  // Satir: benda yang DISEBUT narasi harus terlihat. Benda pilihan sutradara dipertahankan bila memang disebut; kalau tidak, diganti yang disebut.
  const satir = (opsi.profil || 'satir') === 'satir'; const barusan = [];
  const sebut = (teks) => (globalThis.MESIN.bendaDariTeks(teks) || []).filter((b) => BENDA_SEMUA.includes(b) || SATIR.NAMA.includes(b));
  const lengkapiBenda = (templat, d, teks) => {
    if (!satir) return;
    if (templat === 'banding' || templat === 'timbangan') { for (const s of ['kiri', 'kanan']) if (d[s]) { const b = sebut((d[s].teks || '') + ' ' + (d[s].judul || ''))[0]; if (b) d[s].benda = b; } if (d.kiri && d.kanan && d.kiri.benda && d.kiri.benda === d.kanan.benda) { const lain = sebut(teks).find((b) => b !== d.kiri.benda); if (lain) d.kiri.benda = lain; else delete d.kiri.benda; } return; }
    if (!['lokasi', 'headline', 'reaksi', 'teks', 'angka', 'studio_berita'].includes(templat)) return;
    const s = sebut(teks + ' ' + (d.teksLayar || '')), ada = d.benda.filter((b) => s.includes(b)); const pilihan = ada[0] || s.find((b) => !barusan.includes(b)) || (s.length ? s[0] : templat === 'angka' ? null : d.benda.find((b) => !barusan.slice(-2).includes(b)));
    d.benda = pilihan ? [pilihan] : []; if (pilihan) barusan.push(pilihan);
  };

  // latar: ikut tempat yang disebut; bila sutradara mengulang latar yang sama di satu video, pakai tetangganya
  const TEMPAT = [['stadion', /stadion|futsal|pertandingan|konser|suporter/i], ['stasiun', /stasiun|kereta|krl|mrt|peron/i], ['minimarket', /minimarket|swalayan|kasir|checkout|belanja/i], ['kamar', /kamar|kos(an)?\b|rebahan|kasur|tidur/i], ['kantor', /lembur|bos\b|atasan|rapat|kantor(?! pemerintah)/i]];
  const TETANGGA = { ruang_tamu: 'kamar', kamar: 'ruang_tamu', warung_kopi: 'minimarket', jalan_kota: 'stasiun', kantor_pemerintah: 'kantor', ruang_rapat: 'kantor', sekolah: 'kamar', pasar: 'minimarket' }; const latarPakai = [];
  const aturLatar = (templat, d, teks) => {
    if (!satir || !['lokasi', 'dialog', 'kerumunan'].includes(templat)) return; const kata = String(d.latar || 'jalan_kota').split('_')[0];
    const t = TEMPAT.find(([n, re]) => re.test(teks) && !latarPakai.includes(n)); if (!d.latar && t) d.latar = t[0]; else if (latarPakai.includes(d.latar || 'jalan_kota') && !new RegExp(kata, 'i').test(teks)) { const g = (t && t[0]) || TETANGGA[d.latar || 'jalan_kota']; if (g && !latarPakai.includes(g)) d.latar = g; }
    latarPakai.push(d.latar || 'jalan_kota');
  };

  // variasi antarvideo: urutan kamera & sudut pandang tidak selalu mulai dari yang sama
  const geser = Math.floor(rng() * KAMERA.length);
  const geserShot = Math.floor(rng() * 3);
  const adegan = grup.map((g, gi) => {
    const k0 = ks[g.kalimat[0]];
    const d = rapikanData(g.templat, k0.arahan);
    if (d.latar === 'gedung_dpr' && !topikDpr) d.latar = 'kantor_pemerintah';
    if (g.templat === 'benda_bicara') { if (!d.latar && grup._latarBenda) { d.latar = grup._latarBenda; if (!d.waktu && grup._waktuBenda) d.waktu = grup._waktuBenda; } if (d.latar) { grup._latarBenda = d.latar; grup._waktuBenda = d.waktu; } }
    // gabungkan isi kalimat lanjutan (daftar/komentar menumpuk)
    g.kalimat.slice(1).forEach((ki) => {
      const a = rapikanData(g.templat, ks[ki].arahan);
      if (a.daftar) d.daftar = (d.daftar || []).concat(a.daftar).slice(0, 5);
      if (a.komentar) d.komentar = (d.komentar || []).concat(a.komentar).slice(0, 5);
    });
    // adegan lanjutan dengan templat sama mewarisi isi adegan sebelumnya (judul spanduk, latar, kostum)
    if (gi > 0 && grup[gi - 1].templat === g.templat && grup[gi - 1]._d) {
      const p = grup[gi - 1]._d;
      for (const k of ['judul', 'latar', 'waktu', 'ticker', 'grafik', 'kostumKerumunan', 'teksPapan']) if (d[k] == null && p[k] != null) d[k] = p[k];
      const tAsli = (k0.arahan && Array.isArray(k0.arahan.tokoh)) ? k0.arahan.tokoh : [];
      d.tokoh = d.tokoh.map((t, i) => (tAsli[i] && (tAsli[i].kostum || tAsli[i].benda || typeof tAsli[i] === 'string')) || !p.tokoh[i] ? t : { ...t, kostum: p.tokoh[i].kostum, benih: p.tokoh[i].benih });
    }
    aturLatar(g.templat, d, g.kalimat.map((ki) => ks[ki].teks).join(' ')); lengkapiBenda(g.templat, d, g.kalimat.map((ki) => ks[ki].teks).join(' '));
    g._d = d;
    const mulai = gi === 0 ? 0 : waktu.kalimat[g.kalimat[0]].mulai - 0.06;
    // ketukan: satu per kalimat
    d.ketukan = g.kalimat.map((ki) => {
      const a = rapikanData(g.templat, ks[ki].arahan);
      const tok = (a.tokoh.length ? a.tokoh : d.tokoh).map((x, j) => ({ pose: x.pose, ekspresi: x.ekspresi, bicara: x.bicara, j }));
      let bicara = tok.findIndex((x) => x.bicara);
      if (bicara < 0 && ['studio_berita', 'podium', 'benda_bicara'].includes(g.templat)) bicara = 0;
      const manusia = ks[ki].penutur === 'manusia';
      if (manusia) bicara = -1;
      return { t: Math.max(0, waktu.kalimat[ki].mulai - mulai), tokoh: tok, bicara: bicara >= 0 ? bicara : undefined, manusia, eksM: a.ekspresiManusia, balon: a.balon, teksLayar: ki === g.kalimat[0] ? undefined : a.teksLayar };
    });
    let kamera = KAMERA[(gi + geser) % KAMERA.length];
    if (gi > 0 && grup[gi - 1].templat === g.templat) kamera = 'tarik_dekat'; // potongan ke sudut lebih dekat
    if (g.templat === 'reaksi' || (g.templat === 'benda_bicara' && d.dekat)) kamera = 'goyang';
    if (['grafik', 'daftar', 'banding', 'kutipan', 'teks', 'chat', 'kalender', 'timbangan'].includes(g.templat)) kamera = 'dorong';
    if (ks[g.kalimat[0]].arahan && KAMERA.concat(['goyang']).includes(ks[g.kalimat[0]].arahan.kamera)) kamera = ks[g.kalimat[0]].arahan.kamera;
    if (opsi.dialog && g.templat === 'benda_bicara') {
      d.pov = true;
      d.kostumManusia = pilih((k0.arahan || {}).kostumManusia || opsi.kostumManusia, KOSTUM, ALIAS.kostum, 'warga');
      if (opsi.waktu) d.waktu = opsi.waktu;
      // variasi sudut kamera: kalimat "kamu" → close-up kamu; kalimat benda bergiliran dua / tangan / lebar
      if (!d.dekat) {
        const pakai = grup._shot || [];
        let shot = ks[g.kalimat[0]].penutur === 'manusia' ? (pakai[pakai.length - 1] === 'kamu' ? 'dua' : 'kamu') : ['dua', 'tangan', 'lebar'][(geserShot + (grup._iBenda = (grup._iBenda || 0) + 1)) % 3];
        if (gi === 0) shot = 'dua';
        if (pakai[pakai.length - 1] === shot) shot = shot === 'dua' ? 'lebar' : 'dua';
        d.shot = shot; pakai.push(shot); grup._shot = pakai;
      }
    }
    return { templat: g.templat, mulai, selesai: 0, kamera, data: d, kalimat: g.kalimat };
  });
  const durasi = loop ? Math.ceil(waktu.durasi * 30 - 0.01) / 30 : Math.max(waktu.durasi + 0.7, 3);
  if (loop) adegan.push({ templat: adegan[0].templat, mulai: Math.min(waktu.kalimat[ks.length - 1].mulai, durasi - 0.5), selesai: durasi, kamera: adegan[0].kamera, data: {}, kalimat: [ks.length - 1], ulang: true });
  adegan.forEach((a, i) => { a.selesai = adegan[i + 1] ? adegan[i + 1].mulai : durasi; });
  // transisi bervariasi; masuk ke reaksi pakai zoom, kadang potong keras
  adegan.forEach((a, i) => {
    const b = adegan[i + 1]; if (!b) return;
    a.transisi = TRANSISI[Math.floor(rng() * TRANSISI.length)];
    if (i > 0 && adegan[i - 1].transisi === a.transisi) a.transisi = TRANSISI[(TRANSISI.indexOf(a.transisi) + 1) % TRANSISI.length];
    if (b.templat === 'reaksi' || (b.templat === 'benda_bicara' && b.data.dekat)) a.transisi = 'zoom';
    if ((b.templat === 'teks' && !satir) || b.templat === a.templat) a.transisi = 'potong'; // potong keras = ganti sudut kamera
  });
  // tandai kata tekanan & guncangan
  const kata = (waktu.kata || []).map((w) => {
    const k = ks[w.kalimat] || {}; const tekan = keDaftar(k.tekan).flatMap((x) => String(x).split(/\s+/)).map(bersih);
    return Object.assign({}, w, { tekan: tekan.includes(bersih(w.w)), penutur: k.penutur });
  });
  // batasi punch-in: maksimal 1 per kalimat
  const sudah = new Set(); kata.forEach((w) => { if (w.tekan) { if (sudah.has(w.kalimat)) w.tekan = false; else sudah.add(w.kalimat); } });

  const hook = naskah.hook || {};
  const adaGrafik = adegan.find((a) => a.data.grafik && a.data.grafik.arah);
  return {
    versi: 8, id: opsi.id || 'video', judul: naskah.judul || '', judulSampul: naskah.judulSampul || '',
    channel: opsi.channel || 'Setengah Sadar', channelPendek: opsi.channelPendek || 'KSS', labelKonten: opsi.label || 'KABAR SATIR', profil: opsi.profil || 'satir', takarirY: opsi.dialog || opsi.profil === 'benda' ? 1400 : undefined, filter: opsi.filter, kameraCctv: opsi.kameraCctv,
    hook: { teks: potongKata(hook.teks || (ks[0] && ks[0].teks), opsi.gayaHook === 'pov' || opsi.gayaHook === 'cctv' ? 11 : 8), sorot: hook.sorot || '', selesai: opsi.gayaHook === 'pov' || opsi.gayaHook === 'cctv' ? Math.max(3, (waktu.kalimat[1] || waktu.kalimat[0] || { selesai: 3 }).selesai) : waktu.kalimat[0] ? waktu.kalimat[0].selesai : 2.5, label: opsi.label || 'KABAR SATIR', tampil: opsi.gayaHook === 'pov' || opsi.gayaHook === 'cctv' || !(adegan[0] && ['headline', 'teks'].includes(adegan[0].templat)), gaya: opsi.gayaHook || 'kartu', chip: opsi.chipHook },
    warnaLabel: opsi.warnaLabel, namaPenutur: opsi.dialog ? { benda: String(naskah.benda || ((((ks[0] || {}).arahan || {}).tokoh || [])[0] || {}).benda || 'BENDA').replace(/_/g, ' ').toUpperCase(), manusia: 'KAMU' } : undefined,
    durasi, ...(loop ? { loop: true } : {}), adegan, kata, arahPasar: adaGrafik ? adaGrafik.data.grafik.arah : null,
    kalimat: (waktu.kalimat || []).map((w, i) => ({ teks: (ks[i] || {}).teks, penutur: (ks[i] || {}).penutur, mulai: w.mulai, selesai: w.selesai })),
    amplop: waktu.amplop || [], amplopFps: waktu.amplopFps || 30,
    efekSuara: rencanaSfx(adegan, kata)
  };
}

/** Rencana efek suara: whoosh di transisi, pop di stiker/teks, "ding" di angka, boom kecil di punchline. */
function rencanaSfx(adegan, kata) {
  const sfx = [];
  adegan.forEach((a, i) => {
    if (i > 0) sfx.push({ t: Math.max(0, a.mulai - 0.16), jenis: adegan[i - 1].transisi === 'potong' ? 'pop' : adegan[i - 1].transisi === 'glitch' ? 'glitch' : 'whoosh' });
    if (a.ulang) return;
    if (a.templat === 'angka') sfx.push({ t: a.mulai + Math.max(0.6, (a.selesai - a.mulai) * 0.55), jenis: 'ding' });
    if (a.templat === 'headline' && a.data.stempel) sfx.push({ t: a.mulai + 0.9, jenis: 'stempel' });
    if (a.templat === 'reaksi' || (a.templat === 'benda_bicara' && a.data.dekat)) sfx.push({ t: a.mulai + 0.05, jenis: 'boing' });
    if (a.templat === 'hp_komentar') (a.data.komentar || []).forEach((_, j) => sfx.push({ t: a.mulai + 0.25 + j * Math.max(0.45, (a.selesai - a.mulai - 0.6) / Math.max(1, a.data.komentar.length)), jenis: 'notif' }));
    if (a.templat === 'grafik') sfx.push({ t: a.mulai + (a.selesai - a.mulai) * 0.45, jenis: a.data.grafik && a.data.grafik.arah === 'naik' ? 'ding' : 'jatuh' });
  });
  kata.filter((k) => k.tekan).forEach((k) => sfx.push({ t: k.mulai, jenis: 'tekan' }));
  sfx.push({ t: 0.02, jenis: 'hook' });
  return sfx.sort((a, b) => a.t - b.t);
}

/** Waktu tiruan (tanpa suara asli) untuk uji: kecepatan bicara kira-kira. */
function waktuTiruan(naskah, kataPerDetik = 2.9) {
  const kal = [], kata = []; let t = 0.15;
  (naskah.kalimat || []).forEach((k, i) => {
    const ws = k.teks.split(/\s+/).filter(Boolean); const mulai = t;
    ws.forEach((w) => { const d = (0.18 + w.length * 0.055) * (2.9 / kataPerDetik); kata.push({ w, mulai: t, selesai: t + d, kalimat: i }); t += d; });
    kal.push({ mulai, selesai: t }); t += 0.22;
  });
  const fps = 30, n = Math.ceil(t * fps); const amplop = [];
  for (let f = 0; f < n; f++) { const tt = f / fps; const aktif = kata.some((w) => tt >= w.mulai && tt < w.selesai); amplop.push(aktif ? 0.35 + 0.45 * Math.abs(Math.sin(tt * 19)) : 0); }
  return { kalimat: kal, kata, durasi: t, amplop, amplopFps: fps };
}

module.exports = { bangun, bangunCerita, rapikanBayang, rapikanSenter, rencanaSfxCerita, rencanaSfxSenter, waktuTiruan, rapikanData, rencanaSfx, TEMPLAT, TEMPLAT_BENDA, KOSTUM, LATAR, POSE, EKSPRESI, BENDA, BENDA_SEMUA };
