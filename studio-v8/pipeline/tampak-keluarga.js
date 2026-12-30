'use strict';
/**
 * Yang BENAR-BENAR tergambar di satu potongan, dibaca dari potongan jadi (syuting mesin), bukan dari permintaannya. Tanpa AI, tanpa Chrome.
 * Bidikan bisa mengganti gerak diam-diam (Karin tidak boleh mengintip atau mengambil, bidikan wajah tidak memuat lompat), jadi menilai permintaan saja sering keliru:
 * "Karin ambil payung" lolos padahal gambarnya cuma berdiri memegang payung.
 *   jadi(s, info)     -> { orang:[{ siapa, G, b, E, ... }], aku, b, langit, jendela, basah, awan, ... }
 *   LAKU[id](o, v, teks, kata) -> orang o memperlihatkan perbuatan id (kejadian-keluarga.js)
 *   RASA              -> kata perasaan di kalimat dan wajah yang membuatnya terbaca
 * Berlaku untuk potongan dari perpustakaan bidikan maupun film tulisan tangan.
 */
const B = require('./bidikan-keluarga');
const RAD = Math.PI / 180, tan = (d) => Math.tan(d * RAD), sudut = (y, x) => Math.atan2(y, x) / RAD;

// ------------------------------------------------------------------ barang
const SAMA = { permen_kebun: 'permen', permen_jejer: 'permen', uang_tegak: 'uang', koin: 'uang', kertas_meja: 'kertas', piring_kotor: 'piring', piring_kosong: 'piring', kerupuk_bungkus: 'kerupuk', cangkir: 'kopi', selimut_lipat: 'selimut', selimut_mini: 'selimut', kantong_gorengan: 'gorengan', bakwan: 'gorengan', tahu_goreng: 'gorengan', bangku: 'kursi', tangga_pijak: 'tangga', payung_tutup: 'payung', panci_sayur: 'panci', hp_layar: 'hp', hp_cas: 'hp', brokoli_rimbun: 'brokoli' };
const baku = (n) => { const x = String(n || '').replace(/^(rebah|taruh)_/, '').replace(/_atas$/, ''); return SAMA[x] || x; };
/** barang yang menempel pada geraknya walau tidak disebut */
const IKUT = { hp: 'hp', telepon: 'hp', sapu: 'sapu', pel: 'pel', detektif: 'kaca', kotak: 'kotak', dompet: 'dompet', tulis: 'kertas', catat: ['kertas', 'buku'], baca: 'kertas', minum: 'botol', makan: 'potong', tabur_isi: 'garam', panggul: 'tangga', suap: 'sendok', raket: 'raket', tarik_struk: 'struk', obeng: 'obeng', tunjukkan: 'hp' };

// ------------------------------------------------------------------ langit dan jendela
/** benda setinggi h di jarak z yang menutup langit bila kamera menghadap ke sana; arah lain tertutup dinding rumah */
const TEPI = { teras: { luar: [2.1, 7] }, nenek: { luar: [2.1, 8] }, warung: { luar: [2.1, 7] }, halaman: { dalam: [2.0, -1.9] } };
const JENDELA = { kamar: [0, 1.5, -1.9], dapur: [-0.72, 1.6, -1.9], ruangtamu: [-0.75, 1.5, -1.9] };
const kamera = (s) => { const k = Array.isArray(s.kam) ? s.kam[0] : s.kam; return k && (k.ke || k.dari) && k.lihat ? { p: k.ke || k.dari, l: k.lihat, fov: k.fov || 38 } : null; };
/** bagian tinggi bingkai yang berisi langit (0-1) */
function langit(s, t) { const K = kamera(s), T = TEPI[t]; if (!K || !T) return 0; const dz = K.l[2] - K.p[2], arah = dz > 0 ? T.luar : T.dalam; if (!arah) return 0; const naik = sudut(K.l[1] - K.p[1], Math.hypot(K.l[0] - K.p[0], dz)), tepi = sudut(arah[0] - K.p[1], Math.abs(arah[1] - K.p[2])); return Math.max(0, Math.min(1, (naik + K.fov / 2 - tepi) / K.fov)); }
/** bagian lebar bingkai yang berisi jendela (0-1); orang yang berdiri persis di depannya menutupinya */
function jendela(s, t) {
  const K = kamera(s), J = JENDELA[t]; if (!K || !J || K.l[2] > K.p[2]) return 0; const f = [K.l[0] - K.p[0], K.l[1] - K.p[1], K.l[2] - K.p[2]], n = Math.hypot(...f), d = f.map((x) => x / n), kn = [-d[2], 0, d[0]], pk = Math.hypot(...kn) || 1;
  const proyeksi = (q) => { const w = q.map((x, i) => x - K.p[i]), dl = w.reduce((a, x, i) => a + x * d[i], 0), h = w.reduce((a, x, i) => a + x * kn[i] / pk, 0), at = w[1] - dl * d[1], H = dl * tan(K.fov / 2); return { dl, x: h / (H * 9 / 16), y: at / H, W: 0.85 / (2 * H * 9 / 16), H }; };
  const j = proyeksi(J); if (j.dl <= 0.2 || Math.abs(j.x) > 1 || Math.abs(j.y) > 1) return 0; let r = j.W * Math.min(1, (1 - Math.abs(j.x)) / Math.max(0.01, j.W) + 0.5);
  for (const L of s.lakon || []) { const p = L.di || L.ke; if (!p || !B.TOKOH[L.siapa]) continue; const o = proyeksi([p[0], (L.y || 0) + B.TOKOH[L.siapa][0], p[1]]); if (o.dl > 0.2 && o.dl < j.dl && Math.abs(o.x - j.x) < j.W * 0.8 && o.y > j.y - 0.85 / j.H * 0.5) r -= Math.min(0.3, 0.25 / (o.H * 9 / 16)); } return Math.max(0, Math.min(1, r));
}

// ------------------------------------------------------------------ satu potongan
function bacaOrang(L) {
  const G = new Set([L.gerak || 'diam', L.sambil].filter(Boolean)), b = new Set(), E = new Set([L.emosi, L.emosi2].filter(Boolean)); for (const n of [L.barang, L.kiri, L.barang2, L.tampung]) if (typeof n === 'string') b.add(baku(n)); for (const g of G) if (IKUT[g] && !L.barang) [].concat(IKUT[g]).forEach((x) => b.add(x));
  if (L.geleng) G.add('geleng'); if (L.angguk) G.add('angguk'); if (L.tikar) { G.add('duduk'); G.add('tikar'); } if (L.lari) G.add('lari'); const pindah = !!(L.dari && L.ke && Math.hypot(L.dari[0] - L.ke[0], L.dari[1] - L.ke[1]) > 0.3); if (pindah) G.add('pindah'); if ((L.y || 0) > 0.15 && !G.has('duduk') && !G.has('rebah')) G.add('naik');
  return { siapa: L.siapa, G, b, E, tidur: !!L.tidur || E.has('tidur'), bicara: !!L.bicara, kepada: L.kepada || '', ambil: !!L.ambil, hadap: ((L.hadap || 0) + 540) % 360 - 180 };
}
/** pencerita yang bisa dijinjing: jauh dari tempatnya pun dia kelihatan bila sedang dipegang orang */
const DIJINJING = { sapu: { gerak: 'sapu' }, hp: { gerak: 'hp' }, tas: { gerak: 'pegang', barang: 'tas_sekolah' }, sandal: { gerak: 'pegang', barang: 'sandal_biru', lantai: 1 /* dipegang menutupi muka anak, jadi difoto di lantai */ } };
/** potongan syuting -> isinya. info.pencerita = benda yang bercerita */
function jadi(s, info = {}) {
  const t = s.tempat || 'dapur', dalam = (B.TEMPAT[t] || { dalam: 1 }).dalam, orang = [], b = new Set(), kd = (s.keadaan || []).map((x) => (typeof x === 'string' ? { nama: x } : x)), cu = kd.find((x) => x.nama === 'cuaca'), aku = { G: new Set(), E: new Set(), ada: false };
  for (const L of s.lakon || []) { if (B.TOKOH[L.siapa]) { const o = bacaOrang(L); orang.push(o); o.b.forEach((x) => b.add(x)); } else if (L.siapa === info.pencerita) { aku.ada = true; [L.emosi, L.emosi2].filter(Boolean).forEach((e) => aku.E.add(e)); if (L.gerak) aku.G.add(L.gerak); } }
  if (s.kulkas && (s.kulkas.muka || info.pencerita === 'kulkas')) { aku.ada = aku.ada || !!s.kulkas.muka; [s.kulkas.muka, s.kulkas.muka2].filter(Boolean).forEach((e) => aku.E.add(e)); }
  const letak = (s.letak || []).map((x) => ({ n: baku(x.nama), y: x.y || 0 })); letak.forEach((x) => b.add(x.n)); if (s.kulkas && s.kulkas.kue) b.add('potong');
  { const D = DIJINJING[info.pencerita]; if (info.pencerita === 'sandal' && letak.some((x) => x.n === 'sandal_biru')) aku.ada = true; if (D && orang.some((o) => o.G.has(D.gerak) && (!D.barang || o.b.has(D.barang)))) aku.ada = true; }
  const L = dalam ? 0 : langit(s, t), J = dalam ? jendela(s, t) : 0, hujan = !!s.hujan || (cu && cu.jenis !== 'mendung'), buka = B.TERBUKA.includes(t), gelap = cu ? cu.gelap ?? (cu.jenis === 'mendung' ? 0.8 : 1) : 0;
  return { t, dalam, orang, aku, b, letak, kd: new Set(kd.map((x) => x.nama)), asap: kd.some((x) => x.nama === 'asap' && x.warna === 'asap'), malam: !!s.malam, kulkas: !!(s.kulkas && s.kulkas.buka), jam: s.jam, tv: !!s.acara, langit: L, jendela: J, cuaca: hujan ? 'hujan' : cu ? 'mendung' : '', petir: !!(cu && cu.kilat),
    basah: hujan && (buka || L > 0.08 || J >= 0.3), awan: !!cu && (L >= 0.2 || (J >= 0.5 && gelap >= 0.9 /* di balik kaca, mendung yang lebih terang terbaca langit cerah */)), terang: !hujan && !cu && !s.malam && (!dalam || J >= 0.45), s };
}

// ------------------------------------------------------------------ perbuatan -> tanda di gambar
const ada = (...g) => (o) => g.some((x) => o.G.has(x)), rasa = (o, ...e) => e.some((x) => o.E.has(x)), MULUT = ['tertawa', 'kaget', 'murka', 'panik', 'nyengir', 'nangis'];
const LAKU = {
  minum: ada('minum', 'seruput', 'teguk'), makan: (o, v, t, x) => ada('makan', 'santap', 'suap', 'gigit', 'emut', 'cemil')(o) || (/suap/.test(x) && ada('sodor', 'suguh')(o)), masak: (o) => ada('aduk', 'tuang', 'kocok')(o) || o.b.has('baskom_beras'), cuci_piring: ada('cuci'), jemur: ada('jemur'), sapu: ada('sapu'), pel: ada('pel'), tabur: ada('tabur_isi', 'tabur'),
  naik: ada('naik'), bawa_tangga: (o) => o.G.has('panggul') || o.b.has('tangga'), hentak: ada('hentak', 'injak'), jatuh: ada('terduduk', 'jatuh', 'tengkurap'), umpetin: ada('umpet_belakang', 'umpet', 'dekap'), beri: (o, v, t, x) => ada('sodor', 'suguh', 'ulur', 'sodor_jari')(o) || (/^di/.test(x) && o.b.size > 0) /* "dikasih raket": barangnya sudah di tangan */, salim: ada('salim', 'ulur'),
  telepon: ada('telepon', 'hp'), hp: ada('hp', 'telepon', 'tunjukkan'), tidur: (o, v, t) => o.tidur && (/sambil tidur|tidur sambil/.test(t) || ['duduk', 'rebah', 'bersila', 'tengkurap', 'tidur_jalan'].some((x) => o.G.has(x))), nangis: (o) => o.G.has('tangis') || rasa(o, 'nangis'),
  ketawa: (o) => !['tutup_mulut', 'tangis'].some((x) => o.G.has(x)) && (rasa(o, 'tertawa') || o.G.has('ngakak') || (rasa(o, 'nyengir') && ada('tepuk', 'girang', 'pinggang')(o))), teriak: (o) => !['tutup_mulut'].some((x) => o.G.has(x)) && (rasa(o, 'kaget', 'murka', 'panik') || o.bicara || (o.G.has('teriak') && rasa(o, ...MULUT))),
  lari: ada('lari', 'pindah', 'jalan'), joget: ada('joget', 'girang'), lompat: ada('lompat'), duduk: ada('duduk', 'bersila', 'jongkok', 'terduduk', 'tikar'), jongkok: ada('jongkok', 'intip', 'obok', 'tengkurap'), tikar: ada('tikar', 'bersila', 'duduk'),
  intip: (o, v, teks, x) => ada('intip', 'umpet', 'jongkok')(o) || (/umpet|sembunyi/.test(x) && o.G.has('pindah')) || (v.jendela >= 0.4 && Math.abs(o.hadap) > 70 /* mukanya ke kaca, bukan ke penonton */) || (o.G.has('detektif') && !/\b(jendela|luar|langit)/.test(teks || '')), tulis: ada('tulis', 'catat'), baca: (o) => ada('baca', 'cermati', 'pamer', 'tunjukkan', 'hp')(o) || ['kertas', 'buku', 'koran', 'struk', 'rapor'].some((x) => o.b.has(x)),
  /* barang besar (ember, panci) cukup kelihatan dibawa; barang kecil yang cuma dipegang belum bercerita apa-apa */
  taruh: (o) => (o.G.has('letakkan') && !o.ambil) || ada('raih', 'umpet_belakang', 'suguh', 'bawa')(o), ambil: (o) => (o.G.has('letakkan') && o.ambil) || ada('raih', 'ambil', 'obok', 'panggul', 'jinjing', 'bawa', 'cemil')(o), tanam: ada('letakkan'), siram: ada('siram'),
  bongkar: (o, v) => v.kd.has('sofa_bongkar') || ada('obok', 'cari', 'obeng')(o), geledah: ada('angkat_tangan', 'cari', 'detektif', 'obok'), pencet: ada('pencet', 'tekan', 'tepuk_benda'), tepuk_tv: ada('tepuk_benda', 'tepuk'), geleng: ada('geleng'), angguk: ada('angguk'),
  cari: ada('cari', 'tidur_jalan' /* meraba-raba dalam gelap */, 'detektif', 'intip', 'ambil', 'obok', 'jongkok', 'telusur', 'raih', 'cermati', 'tengkurap', 'dompet', 'raba_kumis'), tutup_mulut: ada('tutup_mulut', 'pegang_pipi'), mikir: ada('mikir', 'garuk', 'pegang_pipi'), tunjuk: ada('tunjuk', 'suruh', 'telusur', 'tunjukkan', 'acung'), tepuk: ada('tepuk'), garuk: ada('garuk', 'tepok_nyamuk'), ketuk: ada('ketuk', 'tepuk_benda'), lambai: ada('lambai', 'unjuk'), bisik: ada('bisik'),
  nonton: (o, v) => ada('duduk', 'tonton', 'bersila')(o) || v.tv, buka_kulkas: (o, v) => v.kulkas, pidato: ada('suruh', 'tunjuk', 'gaya_pahlawan', 'acung', 'rentang', 'angkat_piala'),
  nyanyi: (o) => ada('joget', 'girang', 'rentang', 'tepuk', 'lompat')(o) && (o.bicara || rasa(o, ...MULUT, 'senang')), ngaku: (o) => ada('unjuk', 'maaf', 'angguk', 'tunjuk')(o) || rasa(o, 'malu', 'takut', 'pasrah'), maaf: ada('maaf', 'salim', 'garuk', 'angguk'), pamer: ada('pamer', 'angkat_piala', 'acung', 'gaya_pahlawan', 'sodor', 'tunjukkan', 'suguh', 'pinggang', 'rentang', 'joget'), peluk: ada('peluk', 'dekap'),
  buka_aku: (o, v) => v.kulkas || (v.aku.ada && o.G.has('raih')),
  datang: (o) => ada('pindah', 'jalan', 'lari')(o), pergi: ada('pindah', 'jalan', 'lari', 'lambai'), bawa: (o) => o.b.size > 0, putar: (o) => ada('angkat_piala', 'acung')(o) && o.b.size > 0, sorak: ada('girang', 'lompat', 'tepuk', 'joget'), tolak: ada('jauhkan', 'geleng', 'lipat'), bangun: (o) => (o.G.has('rebah') && !o.tidur) || rasa(o, 'menguap', 'ngantuk', 'kaget')
};
/** perasaan: kata di kalimat, wajah yang membuatnya terbaca, dan wajah yang dipakai bila mesin yang memilih */
const RASA = {
  marah: { kata: /\b(marah\w*|ngomel\w*|ngamuk|kesal|cemberut|ngambek|geram|jengkel|sewot|manyun|melotot|tersinggung)\b/, e: ['marah', 'murka', 'kaget'], pilih: 'marah' },
  takut: { kata: /\b(ketakutan|takut|panik|gawat|gemetar\w*|merinding|cemas|deg-degan|khawatir)\b/, e: ['takut', 'panik', 'kaget'], pilih: 'panik' },
  kaget: { kata: /\b(kaget|melongo|terkejut|terbelalak|bengong|syok)\b/, e: ['kaget', 'panik', 'takut', 'murka', 'bingung'], pilih: 'kaget' },
  senang: { kata: /\b(senang|girang|gembira|bahagia|puas|bangga|semangat|lega|ceria|nyengir|senyum\w*|tersenyum)\b/, e: ['senang', 'tertawa', 'nyengir', 'bangga', 'lega', 'licik'], pilih: 'senang' },
  sedih: { kata: /\b(sedih|kecewa|lemas|lesu|murung|menyesal|nyesel|masuk angin|meriang)\b/, e: ['sedih', 'nangis', 'pasrah', 'malu', 'takut', 'malas'], pilih: 'sedih' },
  malu: { kata: /\b(malu|malu-malu|salah tingkah)\b/, e: ['malu', 'nyengir', 'sedih', 'pasrah', 'takut'], pilih: 'malu' },
  bingung: { kata: /\b(bingung|heran|curiga|penasaran)\b/, e: ['bingung', 'mikir', 'curiga', 'datar', 'kaget', 'marah'], pilih: 'bingung' },
  ngantuk: { kata: /\b(ngantuk|mengantuk|menguap|nguap)\b/, e: ['ngantuk', 'menguap', 'malas', 'tidur'], pilih: 'menguap' }
};
/** kalimat tentang orang serumah: gambarnya tidak cukup satu orang */
const RAMAI = /\b(serumah|sekeluarga|orang serumah|semua orang|satu rumah|bertiga|berempat|berlima|semua (pada )?(nengok|noleh|diam|ketawa|tidur|kaget|kabur|lari|bengong|melongo|kumpul|ikut|nyari|cari|sibuk|nunggu\w*|makan|nonton|bingung|panik|senang|heran|setuju|pura-pura|menatap|ngeliatin|duduk|bangun|berdiri|berjajar|langsung)|tiga-tiganya|empat-empatnya|ramai-ramai|rame-rame)\b/;
module.exports = { DIJINJING, jadi, bacaOrang, baku, langit, jendela, LAKU, RASA, RAMAI, MULUT };
