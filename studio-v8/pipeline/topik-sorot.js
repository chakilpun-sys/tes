'use strict';
/**
 * Pemilih topik Sorot Misteri. Tiap cerita dicatat pada tiga hal: TEMPAT, jenis KEJANGGALAN, dan jenis AKHIR (kosakata tertutup di bawah),
 * dan cerita berikutnya tidak boleh sama dengan beberapa cerita terakhir pada ketiga hal itu.
 *   riwayat(setelan)  -> cerita terakhir (lama ke baru) dari Worker (ceritaTerakhir), atau dari daftar ide yang sudah dipakai
 *   pilih(ops)        -> ide berlabel dari bank (stok/ide-sorot.json, versi lengkapnya di repo privat); bank tidak punya yang cukup berbeda = minta ke Gemini sekali
 * Musim hanya suasana (hujan, mati lampu, mudik, rumah kosong), tanpa unsur agama. Hanya ide mudik yang bertanda musim, karena basi sesudah Lebaran.
 */
const { mirip, slug } = require('./pilih-ide');
const TEMPAT = { kamar: 'kamar tidur', rumah: 'ruang makan atau ruang tengah rumah', dapur: 'dapur', lorong: 'lorong rumah', halaman: 'teras, halaman, atau pagar depan rumah', 'rumah-nenek': 'rumah nenek', kos: 'kamar dan lorong kos', 'kamar-mandi': 'kamar mandi', tangga: 'tangga rumah', mobil: 'di dalam mobil malam hari', kantor: 'kantor waktu lembur' };
const KEJANGGALAN = { 'tiruan-di-dekat': 'orang di dekatku ternyata bukan orangnya', 'suara-tiruan': 'suara orang dekat datang dari tempat yang salah', 'kebiasaan-dipakai': 'kebiasaan kecil keluarga dipakai oleh sesuatu', 'jumlah-lebih': 'jumlahnya lebih satu', 'sudah-tiada': 'orang yang sudah tiada masih melakukan kebiasaannya', 'barang-berpindah': 'barang berpindah atau berubah sendiri', 'kabar-mustahil': 'pesan atau telepon yang tidak mungkin', 'yang-ikut': 'ada yang ikut dan tidak kelihatan', 'diam-mengawasi': 'ada yang diam melihat dari jauh, makin dekat', 'tubuh-berubah': 'orang dekat pulang dengan satu hal yang berubah' };
const AKHIR = { 'ucapan-terbalik': 'satu ucapan yang membalik arti semuanya', 'tanda-dari-dekat': 'tanda yang sama muncul dari arah yang lebih dekat', terlanjur: 'aku sadar sudah terlanjur melakukannya', 'aku-kebalikan': 'ternyata akulah yang tidak wajar', 'pilihan-menggantung': 'berhenti tepat waktu harus memilih', 'sayang-menetap': 'yang ditakuti ternyata menjaga', 'petunjuk-kecil': 'satu petunjuk kecil membuktikan yang tadi nyata' };
const TOKOH = ['adik', 'anak', 'ibu', 'bapak', 'nenek', 'kakak', 'istri', 'teman'];
/** tempat cerita -> latar di kartu gambar (pipeline/gambar-sorot.js); tempat yang gambarnya belum ada tidak pernah dipilih */
const LATAR = { kamar: 'kamar', rumah: 'ruang_makan', dapur: 'dapur', lorong: 'lorong', halaman: 'halaman', 'rumah-nenek': 'kamar', kos: 'lorong_kos', 'kamar-mandi': 'kamar_mandi', tangga: 'tangga', mobil: 'mobil', kantor: 'kantor' };
const bisaDigambar = (t) => !!require('./gambar-sorot').TEMPAT[LATAR[t]];
/** label cerita stok tulisan tangan (series = satu cerita) */
const L = (tempat, kejanggalan, akhir) => ({ tempat, kejanggalan, akhir });
const LABEL_STOK = { 'stok-sudah-tidur': L('kamar', 'tiruan-di-dekat', 'ucapan-terbalik'), 'stok-piring': L('rumah', 'sudah-tiada', 'petunjuk-kecil'), 'stok-dua-ketukan': L('kamar', 'kebiasaan-dipakai', 'tanda-dari-dekat'), 'stok-ayah-pulang': L('rumah', 'tubuh-berubah', 'ucapan-terbalik'), 'stok-adik': L('kamar', 'tiruan-di-dekat', 'tanda-dari-dekat'), 'stok-klakson': L('halaman', 'kebiasaan-dipakai', 'ucapan-terbalik'), 'stok-cucu-kelima': L('rumah-nenek', 'jumlah-lebih', 'ucapan-terbalik') };

const kata = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const LARANG = /(?<![a-z])(ber)?darah(?![a-z])|(?<![a-z])(mayat|jenazah|bunuh|membunuh|dibunuh|pembunuh\w*|gantung diri|tusuk|menusuk|ditusuk|mutilasi|cekik|mencekik|tercekik|perkosa\w*|kafan|pocong|kuntilanak|genderuwo|tuyul|sundel|setan|iblis|jin|hantu|arwah|roh|doa|doanya|berdoa|mendoakan|didoakan|sh?[ao]lat|sembahyang|azan|adzan|mengaji|ngaji|pengajian|ayat|al-?quran|masjid|musala|mushola|gereja|(?<!pura-)pura(?!-)|wihara|vihara|kiai|kyai|ustaz\w*|ustad\w*|pendeta|pastor|biksu|tuhan|allah|tahlilan|kuburan|makam|nisan|dukun|santet|jimat|tumbal|kesurupan|sesajen)(?![a-z])/i;
const TEMPAT_NYATA = /(?<![a-z])(jakarta|bandung|surabaya|semarang|yogya\w*|jogja\w*|solo(?! dan)|medan|makassar|palembang|bogor|depok|bekasi|tangerang|malang(?! sekali)|bali|lombok|aceh|padang|pekanbaru|batam|banjarmasin|pontianak|samarinda|balikpapan|manado|ambon|papua|jawa|sumatra|sumatera|kalimantan|sulawesi|lawang sewu|gunung [a-z]+|pantai [a-z]+)(?![a-z])/i;
const MEREK = /(?<![a-z])(whatsapp|wa|gojek|grab|shopee|tokopedia|instagram|tiktok|facebook|youtube|google|indomaret|alfamart|honda|yamaha|toyota|avanza|suzuki|samsung|iphone)(?![a-z])/i;
/** '' = boleh; selain itu kata yang dilarang */
function larangan(teks) { for (const re of [LARANG, TEMPAT_NYATA, MEREK]) { const m = String(teks).match(re); if (m) return m[0]; } return ''; }

const BANK = () => require('./isi').baca('stok/ide-sorot.json', []);
const sah = (x) => !!(x && TEMPAT[x.tempat] && KEJANGGALAN[x.kejanggalan] && AKHIR[x.akhir] && TOKOH.includes(x.tokoh) && ['solo', 'series'].includes(x.jenis) && kata(x.inti) >= 10);
const labelId = (id) => LABEL_STOK[String(id).replace(/-\d$/, '')] || BANK().find((x) => x.id === id) || null;
const ringkas = (x) => ({ tempat: x.tempat, kejanggalan: x.kejanggalan, akhir: x.akhir });

/** Cerita terakhir, lama ke baru; satu series dihitung satu cerita. */
function riwayat(setelan = {}) {
  const hasil = [], masuk = (x) => { const k = x.kunci; const i = hasil.findIndex((y) => y.kunci === k); if (i >= 0) hasil.splice(i, 1); hasil.push(x); };
  const buat = (id, judul, cerita, seri) => { const l = cerita && cerita.tempat ? cerita : labelId(id); masuk({ kunci: seri ? 'seri:' + (seri.nama || seri) : String(id || judul).replace(/^(stok-.*)-\d$/, '$1'), id: id || '', judul: judul || '', inti: (l && l.inti) || '', ...(l ? ringkas(l) : {}), seri: !!seri }); };
  if ((setelan.ceritaTerakhir || []).length) setelan.ceritaTerakhir.forEach((c) => buat(c.ideId, c.judul, c.cerita, c.seri)); else (setelan.ideDipakai || []).forEach((id) => buat(id, labelId(id) ? '' : String(id).replace(/-/g, ' ')));
  return hasil;
}
const akhirDari = (r, k, n) => new Set(r.slice(-n).map((x) => x[k]).filter(Boolean));
/** Tingkat kelonggaran: 0 = aturan penuh, 1 sampai 3 dipakai hanya bila tidak ada calon lain (3 = asal ceritanya sendiri tidak mirip). */
const ATURAN = [{ tempat: 2, kejanggalan: 3, akhir: 2, pasangan: 10 }, { tempat: 1, kejanggalan: 2, akhir: 1, pasangan: 6 }, { tempat: 0, kejanggalan: 1, akhir: 0, pasangan: 2 }, { tempat: 0, kejanggalan: 0, akhir: 0, pasangan: 0 }];
function terlaluMirip(x, r, tingkat = 0) {
  const a = ATURAN[tingkat];
  for (const k of ['tempat', 'kejanggalan', 'akhir']) if (a[k] && akhirDari(r, k, a[k]).has(x[k])) return `${k} ${x[k]} baru saja dipakai`;
  if (a.pasangan && r.slice(-a.pasangan).some((y) => y.tempat === x.tempat && y.kejanggalan === x.kejanggalan)) return 'tempat dan kejanggalannya sama dengan cerita lama';
  const s = r.find((y) => (y.inti && mirip(x.inti, y.inti) >= 0.6) || (kata(y.judul) >= 4 && mirip(x.inti, y.judul) >= 0.75)); return s ? 'mirip dengan ' + (s.judul || s.id) : '';
}

const daftar = (o) => Object.entries(o).map(([k, v]) => `${k} (${v})`).join('; ');
function promptIde(jenis, r, dipakai) {
  const t = (k) => [...akhirDari(r, k, ATURAN[0][k])].join(', ') || '-';
  return `Buat 8 IDE cerita horor pendek ${jenis === 'series' ? 'BERSAMBUNG TIGA BAGIAN ' : ''}untuk akun "Sorot Misteri": cerita rekaan, orang pertama, keluarga biasa di Indonesia, tanpa darah.
Resep tiap ide: satu orang yang disayang + satu KEBIASAAN kecil yang hangat, lalu kebiasaan itu dipakai atau terjadi pada saat yang tidak mungkin. Akhirnya membalik arti kebiasaan itu.
Contoh yang diterima:
- inti: "Bapak pulang selalu jam sebelas dan klaksonnya bunyi sekali, itu tandanya aku harus buka pagar." kunci: "Bapak di atas motor masih menunggu, lalu bapak yang asli menelepon karena bannya bocor."
- inti: "Ibu suka mengetuk dinding dua kali sebelum tidur, dan aku membalas dua kali." kunci: "Ibu sudah tidur di sebelahku, dan dindingnya diketuk sekali lagi."
Isi "tempat" hanya dari: ${daftar(Object.fromEntries(Object.entries(TEMPAT).filter(([k]) => bisaDigambar(k))))}.
Isi "kejanggalan" hanya dari: ${daftar(KEJANGGALAN)}.
Isi "akhir" hanya dari: ${daftar(AKHIR)}.
Isi "tokoh" (satu-satunya orang lain yang bicara) hanya dari: ${TOKOH.join(', ')}.
JANGAN memakai tempat: ${t('tempat')}. JANGAN memakai kejanggalan: ${t('kejanggalan')}. JANGAN memakai akhir: ${t('akhir')}.
Larangan: agama, ibadah, tokoh agama, makhluk bernama, dukun, darah, pembunuhan, bunuh diri, bencana atau korban nyata, nama kota, merek, dan cerita yang sudah terkenal di internet.
SUDAH DIPAKAI (jangan diulang, jangan yang mirip):
${r.map((x) => x.inti || x.judul).concat(dipakai.map((id) => { const b = labelId(id); return b && b.inti; })).filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).slice(-50).map((x) => '- ' + x).join('\n') || '- (belum ada)'}
Jawab JSON: {"ide":[{"tokoh":"","tempat":"","kejanggalan":"","akhir":"","inti":"kebiasaan dan kejanggalannya, 15 sampai 35 kata","kunci":"apa yang terjadi di akhir, 10 sampai 35 kata"}]}`;
}
function saringIde(jenis, mentah, r, dipakai) {
  const lama = r.map((x) => x.inti).concat(BANK().filter((x) => dipakai.includes(x.id)).map((x) => x.inti)).filter(Boolean), hasil = [];
  for (const c of Array.isArray(mentah) ? mentah : []) {
    if (!c || typeof c !== 'object') continue; const rapi = (s) => String(s || '').replace(/\s+/g, ' ').replace(/[<>{}]/g, '').trim(), kecil = (s) => rapi(s).toLowerCase();
    const x = { jenis, tokoh: kecil(c.tokoh), tempat: kecil(c.tempat), kejanggalan: kecil(c.kejanggalan), akhir: kecil(c.akhir), inti: rapi(c.inti), kunci: rapi(c.kunci) };
    if (!sah(x) || !bisaDigambar(x.tempat) || kata(x.inti) > 60 || kata(x.kunci) > 60 || larangan(x.inti + ' ' + x.kunci) || terlaluMirip(x, r) || lama.concat(hasil.map((h) => h.inti)).some((y) => mirip(x.inti, y) >= 0.6)) continue;
    x.id = (jenis === 'series' ? 'gs-' : 'g-') + slug(x.inti).split('-').slice(0, 9).join('-').slice(0, 60); if (!dipakai.includes(x.id)) hasil.push(x);
  }
  return hasil;
}

/** ops: { jenis: 'solo'|'series', setelan, tayang, benih 0..1, log, buat (pemanggil Gemini) } */
async function pilih({ jenis = 'solo', setelan = {}, tayang, benih = Math.random(), log = () => {}, buat } = {}) {
  const r = riwayat(setelan), dipakai = setelan.ideDipakai || [], aktif = tayang ? require('./kalender-musim').aktif(tayang) : [];
  const bank = BANK().filter((x) => sah(x) && x.jenis === jenis && !dipakai.includes(x.id) && bisaDigambar(x.tempat) && (!x.musim || aktif.includes(x.musim)));
  const ambil = (t) => { const c = bank.filter((x) => !terlaluMirip(x, r, t)), m = c.filter((x) => x.musim), k = m.length ? m : c; return k.length ? { ...k[Math.min(k.length - 1, Math.floor(benih * k.length))] } : null; };
  let x = ambil(0); if (x) { log(`ide ${jenis} dari bank: ${x.id} (${x.tempat}, ${x.kejanggalan}, ${x.akhir}), sisa ${bank.length - 1}`); return x; }
  let galat = '';
  try { const j = await (buat || require('./gemini').buatTeks)(promptIde(jenis, r, dipakai), { json: true, suhu: 1.1, maks: 4096, batasMs: 100000 }), h = saringIde(jenis, j.json && (j.json.ide || j.json), r, dipakai); if (h.length) { log(`ide ${jenis} baru: ${h[0].id} (${h.length} calon lolos)`); return h[0]; } galat = 'tidak ada calon yang cukup berbeda'; }
  catch (e) { galat = String(e.message || e).split('\n')[0].slice(0, 160); }
  for (const t of [1, 2, 3]) { x = ambil(t); if (x) { log(`ide baru gagal (${galat}); memakai ide bank yang agak mirip: ${x.id}`); return x; } }
  throw new Error(`Tidak ada ide ${jenis} yang cukup berbeda (${galat}). Coba lagi besok atau tambah stok/ide-sorot.json.`);
}
/** Topik ketikan pemilik: tanpa label, tidak disaring kemiripannya. */
const dariJudul = (judul, cerita) => ({ id: slug(judul), jenis: 'solo', inti: String(judul).trim(), kunci: '', milikPemilik: true, ...(cerita && cerita.tempat ? ringkas(cerita) : {}) });
/** Suasana musim untuk permintaan naskah; boleh dipakai, tidak wajib. */
const SUASANA = { hujan: 'musim hujan: hujan deras, mati lampu, genting bocor', lebaran: 'musim mudik: rumah kosong, perjalanan pulang, kamar yang lama tidak ditempati (tanpa menyebut ibadah)', akhirtahun: 'akhir tahun: libur, rumah sepi atau saudara menginap', sekolah: 'libur atau awal sekolah' };
const suasana = (tayang) => (tayang ? require('./kalender-musim').aktif(tayang).map((k) => SUASANA[k]).filter(Boolean) : []);
module.exports = { TEMPAT, KEJANGGALAN, AKHIR, TOKOH, LATAR, LABEL_STOK, BANK, ringkas, labelId, larangan, bisaDigambar, riwayat, terlaluMirip, promptIde, saringIde, pilih, dariJudul, suasana, sah };
