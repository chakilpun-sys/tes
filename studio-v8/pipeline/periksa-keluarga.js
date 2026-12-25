'use strict';
/**
 * Pemeriksa naskah cerita keluarga (Pojok Bersuara), tanpa kuota.
 *   periksaTeks(kal, info)      -> masalah kalimat: durasi, panjang, kata sambung, satu tokoh berucap, bahasa, isi aman, benda yang tidak bisa digambar
 *   periksaFilm(kal, gambar, info) -> masalah gambar: benda dan tokoh yang disebut harus kelihatan, variasi, lama potongan, jumlah tempat
 *   geserPerabot(naskah, k)     -> naskah yang orang/kameranya digeser sedikit menurut saran pemeriksa perabot, atau null bila tidak bersih
 *   periksaRender(naskah, log)  -> mesin 3D sungguhan: tembusan (alat/periksa-tembus.js) dan perabot (film/periksa-perabot.js bila ada)
 * Tiap masalah = { no, m }: no = nomor kalimat mulai 0, atau -1 untuk keseluruhan. Penulis hanya memperbaiki nomor yang salah.
 */
const F = require('../mesin3d/film/susun'), B = require('./bidikan-keluarga'), { NADA_TOKOH, NADA_PENCERITA } = require('./nada-keluarga');
const kt = (s) => String(s || '').trim().split(/\s+/).filter(Boolean), kecil = (s) => String(s || '').toLowerCase();
const EKOR = 1.6, LAJU = 0.95; // rekaman sungguhan 0,95 x perkiraan (Kue Ibu 88,0 dtk dari 92,3; sandal 81,4 dari 86,2)
const BATAS = { kalimat: [23, 36], kata: [135, 186], detik: [73, 89.5], kataPerKalimat: 13, kataTokoh: 9, ucapan: [3, 7], tempat: 4, potongan: 5.4, rata: [1.6, 3.3] };
const durasi = (kal, ekor = EKOR) => (F.waktuKira(kal.map((k) => ({ teks: k.teks, celah: k.celah }))).durasi + ekor) * LAJU;

// ------------------------------------------------------------------ bahasa
const GANTI = [[/\bTidak\b/g, 'Nggak'], [/\btidak\b/g, 'nggak'], [/\b([Tt])etapi\b/g, '$1api'], [/\bNamun\b/g, 'Tapi'], [/\bnamun\b/g, 'tapi'], [/\bhanya\b/g, 'cuma'], [/\bHanya\b/g, 'Cuma'], [/\bkemudian\b/g, 'terus'], [/\bKemudian\b/g, 'Terus'], [/\bmengatakan\b/g, 'bilang'], [/\bketika\b/g, 'waktu'], [/\bKetika\b/g, 'Waktu'], [/\bsangat (\w+)\b/g, '$1 banget'], [/\bseperti\b/g, 'kayak'], [/\bapabila\b/gi, 'kalau'], [/\s*[—–]\s*/g, ', '], [/["“”]/g, ''], [/\s*\.\.\.+/g, '.'], [/…/g, '.'], [/\s+([,.?!])/g, '$1'], [/%/g, ' persen']];
const SATUAN = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
const bilang = (n) => (n < 12 ? SATUAN[n] : n < 20 ? SATUAN[n - 10] + ' belas' : n < 100 ? SATUAN[Math.floor(n / 10)] + ' puluh' + (n % 10 ? ' ' + SATUAN[n % 10] : '') : n === 100 ? 'seratus' : n < 200 ? 'seratus ' + bilang(n - 100) : n < 1000 ? SATUAN[Math.floor(n / 100)] + ' ratus' + (n % 100 ? ' ' + bilang(n % 100) : '') : n < 2000 ? 'seribu' + (n % 1000 ? ' ' + bilang(n % 1000) : '') : n < 1e6 ? bilang(Math.floor(n / 1000)) + ' ribu' + (n % 1000 ? ' ' + bilang(n % 1000) : '') : String(n));
/** ejaan dan tanda baca yang bisa dirapikan tanpa mengubah maksud */
function rapikanTeks(s) {
  let t = String(s || '').replace(/^\s*(\d+[.)]|\[[^\]]*\]|[-*])\s*/, '').replace(/^(bapak|ibu|karin|adik|nenek|kakek|pencerita)\s*:\s*/i, '').replace(/\s+/g, ' ').trim(); for (const [a, b] of GANTI) t = t.replace(a, b);
  t = t.replace(/\b\d{1,6}\b/g, (x) => bilang(+x)).replace(/([,.?!]){2,}/g, (x) => (x.includes('?') ? '?' : x.includes('!') ? '!' : x[0])).trim(); if (t && !/[.?!]$/.test(t)) t += '.'; return t.charAt(0).toUpperCase() + t.slice(1);
}
const SAMBUNG = ['terus', 'habis itu', 'nah', 'padahal', 'soalnya', 'makanya', 'gara-gara', 'ternyata', 'sementara', 'akhirnya', 'tapi', 'eh', 'jadi', 'sejak', 'begitu', 'karena', 'untung', 'sayangnya', 'masalahnya', 'anehnya', 'lagian', 'kalau', 'dan', 'waktu', 'sampai', 'sesudah', 'sebelum', 'lama-lama', 'mula-mula', 'awalnya', 'pertama', 'besoknya', 'paginya', 'siangnya', 'sorenya', 'malamnya', 'lusanya', 'besok', 'malam itu', 'hari', 'sekarang', 'tinggal', 'kali ini', 'katanya', 'kata', 'giliran', 'cuma', 'malah', 'supaya', 'biar', 'berarti', 'pantas', 'soal', 'dari tadi', 'dua hari', 'tiga hari', 'seminggu', 'jam', 'tahu-tahu', 'tiba-tiba', 'barusan', 'tadi', 'kemarin', 'semalam', 'mulai', 'tiap', 'setelah', 'selesai', 'belum', 'baru', 'ujung-ujungnya', 'pokoknya', 'sebentar', 'yang'];
const PINDAH = ['terus', 'habis itu', 'nah', 'padahal', 'soalnya', 'makanya', 'gara-gara', 'ternyata', 'sementara', 'akhirnya', 'tapi', 'eh', 'jadi', 'sejak', 'begitu', 'karena', 'untung', 'sayangnya', 'masalahnya', 'anehnya', 'lagian', 'kalau', 'dan', 'waktu', 'sampai', 'sesudah', 'sebelum', 'lama-lama', 'awalnya', 'pertama', 'besok', 'pagi', 'siang', 'sore', 'malam', 'lusa', 'sekarang', 'tinggal', 'giliran', 'jam', 'tahu-tahu', 'tiba-tiba', 'tadi', 'kemarin', 'semalam', 'hari', 'minggu', 'kali ini', 'mulai', 'tiap', 'setelah', 'selesai', 'di ', 'balik', 'pulang', 'dari', 'ujung-ujungnya'];
const mulaiDengan = (teks, daftar) => { const t = kecil(teks); return daftar.some((w) => t.startsWith(w)); }, adaDi = (teks, daftar) => { const t = ' ' + kecil(teks).replace(/[.,?!]/g, ' ') + ' '; return daftar.some((w) => new RegExp(`[\\s]${w.trim()}`).test(t)); };
const tanpaSambung = (teks) => !String(teks).split(/(?<=[.?!,])\s+/).some((x) => mulaiDengan(x, SAMBUNG));
const KAKU = /\b(merupakan|sehingga|tersebut|menyebabkan|adalah|yakni|yaitu|oleh karena itu|dikarenakan|seketika|sontak|ayahanda|ibunda|beliau|sang|kini|pun akhirnya|melainkan|bahwasanya|telah|saat ini|para)\b/i;
const PUITIS = /\b(semesta|senja|rindu|sunyi|sepi yang|bagaikan|bagai|laksana|seolah waktu|hati yang|pelukan malam|air mata|takdir|kenangan|abadi|cahaya hati|cinta sejati|keheningan|membisu)\b/i;
const EJEK = /\b(bodoh|goblok|tolol|bego|dungu|jelek|gendut|gembrot|hitam legam|pesek|botak|cebol|kampungan|udik|miskin banget|idiot|autis|banci|gila)\b/i;
const ISI = /\b(meninggal|tewas|jenazah|mayat|bunuh|berdarah|darah|narkoba|sabu|judi|bugil|telanjang|seks|kristen|islam|katolik|yahudi|hindu|buddha|gereja|masjid|musala|ustaz|pendeta|cina|tionghoa|madura|batak|papua|sunda|jawa|presiden|menteri|gubernur|partai|pemilu|polisi|tentara|tuhan|allah|setan|iblis|neraka|kiamat|rokok|merokok|miras|mabuk|dipukul|ditampar|dicubit|dijewer)\b/i;
const MEREK = /\b(tupperware|indomie|whatsapp|facebook|instagram|tiktok|youtube|google|tokopedia|shopee|gojek|grab|honda|yamaha|samsung|iphone|aqua|khong guan|teh botol|alfamart|indomaret|netflix)\b/i;
const isiTerlarang = (s) => [ISI, EJEK, MEREK].map((r) => (r.exec(String(s || '')) || [])[0]).find(Boolean) || '';
/** barang yang gambarnya belum ada di mesin: kalimat yang bertumpu padanya harus ditulis ulang */
const TAK_BISA = /\b(sepatu|helm|topi|jaket|mobil(?!-mobilan)|sepeda|becak|laptop|komputer|kamera|gitar|layangan|jam tangan|cincin|kalung|kursi roda|genteng|obeng|palu|gunting|ikan|ayam goreng|sate|bakso|martabak|pizza|spidol|cat tembok|mesin cuci|blender|wajan|koper|tikar|kelereng|boneka beruang raksasa|akuarium|burung|anjing|tikus|kecoak|cicak|nyamuk|semut)\b/i;

/** kata di kalimat -> cara benda itu bisa kelihatan di gambar */
const KATA_BENDA = [
  [/\bremot/, { b: ['remot'] }], [/\bpayung/, { b: ['payung'] }], [/\bember/, { b: ['ember'] }], [/\b(sapu|nyapu|disapu|menyapu)\b/, { b: ['sapu'], g: ['sapu'], p: 'sapu' }], [/\b(hp|ponsel)\b/, { b: ['hp'], g: ['hp', 'telepon'], p: 'hp' }], [/\bbotol/, { b: ['botol'], g: ['minum'] }],
  [/\bkue\b/, { b: ['potong', 'piring', 'kotak', 'piring_kue', 'toples'], s: ['isi_kulkas', 'buka_kulkas'], g: ['suap', 'makan'] }], [/\bdompet/, { b: ['dompet', 'dompet_kosong'], g: ['dompet'] }], [/\bpermen/, { b: ['permen'] }], [/\b(uang|duit)/, { b: ['uang', 'amplop', 'dompet'], g: ['dompet'] }], [/\bamplop/, { b: ['amplop'] }],
  [/\b(surat|kertas|undangan)\b/, { b: ['kertas', 'amplop', 'struk'], g: ['baca', 'tulis'] }], [/\bstruk/, { b: ['struk'] }], [/\brapor/, { b: ['rapor', 'buku'], g: ['baca'] }], [/\bbuku/, { b: ['buku', 'buku_buka', 'buku_tabungan', 'buku_pr'], g: ['baca', 'tulis'] }], [/\bpensil/, { b: ['pensil'], g: ['tulis'] }], [/\bpiring/, { b: ['piring'] }], [/\bmangkuk/, { b: ['mangkuk'] }], [/\bsendok/, { b: ['sendok'], g: ['suap'] }],
  [/\bes krim/, { b: ['es'] }], [/\bgorengan/, { b: ['gorengan'] }], [/\bbalon/, { b: ['balon'] }], [/\bsenter/, { b: ['senter'] }], [/\bkaca pembesar/, { b: ['kaca'], g: ['detektif'] }], [/\bgayung/, { b: ['gayung'] }], [/\bkoran/, { b: ['koran'], g: ['baca'] }], [/\bpaket/, { b: ['paket', 'kotak'], g: ['kotak'] }], [/\bboneka/, { b: ['boneka'] }], [/\bgelas/, { b: ['gelas', 'kopi', 'gelas_sirup'], g: ['minum'] }],
  [/\bkopi\b/, { b: ['kopi', 'gelas'], g: ['minum'] }], [/\bkunci\b/, { b: ['kunci'] }], [/\b(obat|minyak)\b/, { b: ['obat', 'botol'] }], [/\bselimut/, { b: ['selimut'], s: ['rebah'], t: ['kamar', 'kamarbapak'] }], [/\bkardus/, { b: ['kardus', 'kotak'], g: ['kotak'] }], [/\bbantal\b/, { p: 'bantal', s: ['rebah'], t: ['kamar', 'kamarbapak', 'ruangtamu'] }], [/\bbelanjaan/, { b: ['belanja'] }],
  [/\bsandal/, { b: ['sandal_biru', 'sandal_pink'], p: 'sandal', t: ['teras'] }], [/(?<!kunci )\bmotor/, { p: 'motor', t: ['teras'] }], [/\bkulkas/, { p: 'kulkas', t: ['dapur'] }], [/\b(tv|televisi)\b/, { p: 'tv', s: ['layar_tv', 'nonton_tv'], t: ['ruangtamu'] }], [/\bkipas/, { p: 'kipas', t: ['ruangtamu'] }], [/\bsofa\b/, { t: ['ruangtamu'] }], [/\bjemuran/, { t: ['halaman'], b: ['baju'] }], [/\blemari\b/, { p: 'lemari', t: ['kamar', 'kamarbapak'] }],
  [/\bcelengan/, { p: 'celengan', t: ['kamar'] }], [/\b(magicom|penanak nasi)\b/, { p: 'magicom', t: ['dapur'] }], [/\bkucing\b/, { o: 'kucing' }], [/\bayam\b/, { o: 'ayam' }], [/\bkacamata/, { b: ['kacamata'], o: 'nenek' }], [/\btelur/, { b: ['telur', 'telur_rak'] }], [/\bcab[ae]i?\b/, { b: ['cabai'] }], [/\bgalon/, { b: ['galon'] }], [/\bpanci/, { b: ['panci'] }], [/\btoples/, { b: ['toples'] }], [/\bsirup/, { b: ['sirup', 'gelas_sirup'], g: ['minum'] }], [/\btermos/, { b: ['termos'] }], [/\brantang/, { b: ['rantang'] }], [/\bnampan/, { b: ['nampan'] }],
  [/\bsetrika/, { b: ['setrika'] }], [/\bbohlam/, { b: ['bohlam'] }], [/\blilin/, { b: ['lilin'] }], [/\bmobil-mobilan/, { b: ['mobilan'] }], [/\braket/, { b: ['raket'] }], [/\bkerupuk/, { b: ['kerupuk'] }], [/\bbendera/, { b: ['bendera'] }], [/\bjas hujan/, { b: ['jas_hujan'] }], [/\btas sekolah/, { b: ['tas_sekolah'], p: 'tas', t: ['kamar'] }], [/(?<!rumah |anak )\btangga\b/, { b: ['tangga'] }], [/\bbaju\b|\bkaus\b|\bdaster\b/, { b: ['baju', 'selimut'], orang: 1 }]
];
const SEBUT = [[/\bBapak\b/, 'bapak'], [/\bIbu\b/, 'ibu'], [/\bKarin\b/, 'karin'], [/\bAdik\b/, 'adik'], [/\bNenek\b/, 'nenek'], [/\bKakek\b/, 'kakek'], [/\bBu RT\b/, 'burt'], [/\bBu Guru\b/, 'buguru'], [/\bBu Warung\b/, 'warung'], [/\b[Kk]urir\b/, 'kurir']];
const NAMA_BENDA = { kulkas: 'kulkas', tv: 'TV', jam: 'jam', kipas: 'kipas', sandal: 'sandal', motor: 'motor', celengan: 'celengan', tas: 'tas', lemari: 'lemari', magicom: 'penanak nasi', sapu: 'sapu', bantal: 'bantal', hp: 'HP' };

/** yang diceritakan justru tidak ada: jangan dipaksa kelihatan, nanti leluconnya bocor */
const TIDAK_ADA = /\b(siapa yang \w+in|hilang|lenyap|ke mana|di mana|mana|dicari|nyari|mencari|pencari|cari|(nggak|belum|bukan|tanpa) (kelihatan|ada|ketemu|bersuara|muncul|pulang|datang|di situ|ditemukan))\b/i;

/** tokoh yang benar-benar berperan di kalimat ini (bukan "uang dari Kakek", "kasur Bapak") */
const disebut = (t) => { const u = String(t).replace(/\b(dari|punya|buat|untuk|milik|kamar|kasur|ranjang|dompet|uang|HP|suara|lemari|baju|kaus|sandal|motor|rumah|kue) (Bapak|Ibu|Karin|Adik|Nenek|Kakek|Bu \w+)\b/g, '$1'); return SEBUT.filter(([r]) => r.test(u)).map((x) => x[1]); };

function periksaTeks(kal, info = {}) {
  const M = [], add = (no, m) => M.push({ no, m }); if (!Array.isArray(kal) || kal.length < 12) return [{ no: -1, m: `naskah terpotong: hanya ${(kal || []).length} kalimat` }];
  const n = kal.length, kata = kt(kal.map((k) => k.teks).join(' ')).length, d = durasi(kal);
  if (n < BATAS.kalimat[0] || n > BATAS.kalimat[1]) add(-1, `jumlah kalimat ${n}, seharusnya 28-33`);
  if (d > BATAS.detik[1] || kata > BATAS.kata[1]) add(-1, `terlalu panjang: ${kata} kata, kira-kira ${d.toFixed(0)} detik (paling lama 89 detik, sekitar 170 kata). Buang ${Math.max(6, Math.round((d - 86) * 1.9))} kata`);
  else if (d < BATAS.detik[0] || kata < BATAS.kata[0]) add(-1, `terlalu pendek: ${kata} kata, kira-kira ${d.toFixed(0)} detik (paling sedikit 75 detik, sekitar 150 kata). Tambah ${Math.max(8, Math.round((78 - d) * 1.9))} kata`);
  const bicara = kal.filter((k) => k.siapa), tokoh = [...new Set(bicara.map((k) => k.siapa))];
  if (tokoh.length > 1) { const u = info.ucap && tokoh.includes(info.ucap) ? info.ucap : tokoh[0]; kal.forEach((k, i) => { if (k.siapa && k.siapa !== u) add(i, `hanya ${u} yang boleh berucap sendiri; ucapan ${k.siapa} harus diceritakan pencerita ("Kata ${k.siapa}, ...")`); }); }
  tokoh.forEach((t) => { if (!B.SUARA.includes(t)) kal.forEach((k, i) => { if (k.siapa === t) add(i, `${t} belum punya suara, ceritakan lewat pencerita`); }); });
  if (bicara.length < BATAS.ucapan[0]) add(-1, `tokoh ${info.ucap || ''} baru berucap ${bicara.length} kali, seharusnya 4-6 kali`); if (bicara.length > BATAS.ucapan[1]) add(-1, `tokoh terlalu banyak berucap (${bicara.length} kali), paling banyak 6`);
  let kosong = 0, lalu = ''; const pakai = {};
  kal.forEach((k, i) => {
    const w = kt(k.teks), t = k.teks; if (!w.length) return add(i, 'kalimat kosong');
    if (w.length > BATAS.kataPerKalimat) add(i, `terlalu panjang (${w.length} kata), paling banyak 12: pecah atau pendekkan`); if (k.siapa && w.length > BATAS.kataTokoh) add(i, `ucapan tokoh terlalu panjang (${w.length} kata), paling banyak 8`);
    if (!i && w.length > 11) add(0, 'kalimat pertama paling panjang 10 kata'); if (!i && /^(halo|hai|kenalin|perkenalkan|tahukah|pernahkah|pada suatu|suatu hari)/i.test(t)) add(0, 'kalimat pertama harus langsung masalahnya, tanpa salam atau pembukaan dongeng'); if (!i && k.siapa) add(0, 'kalimat pertama diucapkan pencerita');
    for (const [r, m] of [[KAKU, 'kata kaku'], [PUITIS, 'kata puitis'], [EJEK, 'kata yang mengejek orang'], [ISI, 'isi yang dilarang'], [MEREK, 'merek']]) { const x = r.exec(t); if (x) add(i, `${m}: "${x[0]}"; ganti dengan bahasa sehari-hari yang aman`); }
    const x = TAK_BISA.exec(t); if (x) add(i, `"${x[0]}" belum bisa digambar; ganti dengan benda dari daftar`);
    if (!k.siapa) { if (tanpaSambung(t)) { kosong++; if (kosong === 4) { add(i, 'empat kalimat berturut-turut tanpa kata sambung: hubungkan kalimat ini dengan sebelumnya (terus, soalnya, makanya, padahal, ternyata, nah, …)'); kosong = 0; } } else kosong = 0; }
    const aw = (kecil(t).match(/^(terus|habis itu|nah|padahal|soalnya|makanya|ternyata|akhirnya|tapi|eh|jadi)\b/) || [])[1]; if (aw) { pakai[aw] = (pakai[aw] || 0) + 1; if (aw === lalu) add(i, `kata sambung "${aw}" dipakai dua kalimat berturut-turut, ganti`); if (pakai[aw] === 6) add(i, `kata sambung "${aw}" sudah terlalu sering, ganti`); } lalu = aw || '';
    if (k.siapa ? NADA_TOKOH[k.siapa] && !NADA_TOKOH[k.siapa].includes(k.nada) : !NADA_PENCERITA.includes(k.nada)) add(i, `nada "${k.nada}" tidak dikenal untuk ${k.siapa || 'pencerita'}`);
    if (!B.TEMPAT[k.tempat]) add(i, `tempat "${k.tempat}" tidak ada`); else if (i) { const p = kal[i - 1]; if (p.tempat !== k.tempat && !k.siapa && !(k.nada === 'datar' && w.length < 4) && !adaDi(t, PINDAH)) add(i, `pindah dari ${(B.TEMPAT[p.tempat] || {}).label || p.tempat} ke ${B.TEMPAT[k.tempat].label} tanpa kata penghubung: jelaskan kenapa atau kapan pindah`); }
  });
  const tp = [...new Set(kal.map((k) => k.tempat).filter((t) => B.TEMPAT[t]))]; if (tp.length > BATAS.tempat) add(-1, `memakai ${tp.length} tempat (${tp.join(', ')}), paling banyak ${BATAS.tempat}`);
  const rm = kal.filter((k) => B.TEMPAT[k.tempat] && B.TEMPAT[k.tempat].rumah).length / n; if (rm < (info.luar ? 0.3 : 0.55) /* luar = separuh tempat idenya memang di luar rumah */) add(-1, `hanya ${Math.round(rm * 100)}% cerita terjadi di rumah, seharusnya sekitar 70%`);
  if (kal.filter((k) => !k.siapa && /\b(aku|\w{2,}ku)\b/i.test(k.teks)).length < 2) add(1, `pencerita (${NAMA_BENDA[info.pencerita] || info.pencerita || 'benda'}) harus menyebut dirinya "aku" sejak awal`);
  const dua = {}; kal.forEach((k, i) => { const s = kecil(k.teks).replace(/[^a-z ]/g, ''); if (dua[s] !== undefined && kt(s).length > 2 && !k.siapa) add(i, `sama persis dengan kalimat ${dua[s] + 1}`); else dua[s] = i; });
  return M;
}

// ------------------------------------------------------------------ gambar
const peran = (q) => ['a', 'b', 'c', 'd', 'e'].map((h) => q[h]).filter((x) => x && x.siapa);
/** semua yang kelihatan di satu pilihan bidikan */
function kelihatan(q, k, info) {
  const o = new Set(peran(q).map((x) => x.siapa)), b = new Set(), g = new Set(), t = q.tempat || k.tempat; peran(q).forEach((x) => { if (x.barang && ['pegang', 'bawa', undefined].includes(x.gerak)) b.add(x.barang); if (x.gerak) g.add(x.gerak); }); if (q.barang) b.add(q.barang); if (g.has('kotak')) b.add('kotak'); if (g.has('dompet')) b.add('dompet');
  if (q.bidikan === 'kucing') o.add('kucing'); if (['belanja_warung', 'penjaga_warung'].includes(q.bidikan)) o.add('warung'); if (['jemur'].includes(q.bidikan)) b.add('baju'); return { o, b, g, t, s: q.bidikan, p: info.pencerita };
}
function bendaTampak(c, L) { return L.some((v) => (c.b || []).some((x) => v.b.has(x)) || (c.g || []).some((x) => v.g.has(x)) || (c.s || []).includes(v.s) || (c.t || []).includes(v.t) || (c.o && v.o.has(c.o)) || (c.p && c.p === v.p) || (c.orang && v.o.size)); }
const kunci = (q) => [q.bidikan, q.tempat, peran(q).map((x) => x.siapa + (['pegang', 'bawa'].includes(x.gerak) ? ':' + x.barang : '')).join('+'), q.barang || ''].join('|');
/** benda yang sedang dicari di cerita tidak boleh muncul di gambar sebelum ditemukan: nomor kalimat ditemukannya per kata benda */
function bendaDicari(kal) { const H = new Map(); KATA_BENDA.forEach(([r]) => { const i = kal.findIndex((k) => TIDAK_ADA.test(k.teks) && r.test(kecil(k.teks))); if (i < 0) return; const j = kal.findIndex((k, n) => n > i && !k.siapa && r.test(kecil(k.teks)) && !TIDAK_ADA.test(k.teks) && /\b(ketemu|ternyata|ada di|muncul|nongol|di dalam|di bawah|di balik|di atas)\b/i.test(k.teks)); H.set(r, j < 0 ? 1e9 : j); }); return H; }
function periksaFilm(kal, gambar, info = {}) {
  const M = [], add = (no, m, x = {}) => M.push({ no, m, ...x }), S = [];
  kal.forEach((k, i) => (gambar[i] || []).forEach((q, j) => S.push({ i, j, q, k }))); kal.forEach((k, i) => { if (!(gambar[i] || []).length) add(i, 'belum ada gambar'); });
  S.forEach((x, n) => { if (n && kunci({ ...x.q, tempat: x.q.tempat || x.k.tempat }) === kunci({ ...S[n - 1].q, tempat: S[n - 1].q.tempat || S[n - 1].k.tempat })) add(x.i, `bidikan sama berturut-turut (${x.q.bidikan})`, { j: x.j, jenis: 'kembar' }); });
  const dicari = bendaDicari(kal), V = kal.map((k, i) => (gambar[i] || []).map((q) => kelihatan(q, k, info)));
  kal.forEach((k, i) => {
    if (k.siapa && !V[i].some((v) => v.o.has(k.siapa))) add(i, `diucapkan ${k.siapa}, tetapi ${k.siapa} tidak kelihatan`, { jenis: 'orang', apa: k.siapa });
    const dekat = [...(V[i - 1] || []), ...V[i], ...(V[i + 1] || [])];
    if (!TIDAK_ADA.test(k.teks)) for (const [r, c] of KATA_BENDA) { const w = i < (dicari.get(r) ?? 0) ? null : r.exec(kecil(k.teks)); if (w && !bendaTampak(c, dekat)) add(i, `"${w[0]}" disebut tetapi tidak kelihatan di gambar`, { jenis: 'benda', apa: c, kata: w[0] }); }
    if (!k.siapa && !TIDAK_ADA.test(k.teks)) { const s = disebut(k.teks); if (s.length && !s.some((o) => dekat.some((v) => v.o.has(o)))) add(i, `${s.join(' dan ')} disebut tetapi tidak kelihatan`, { jenis: 'orang', apa: s[0] }); }
  });
  const macam = new Set(S.map((x) => x.q.bidikan)); if (S.length > 20 && macam.size < 8) add(-1, `baru ${macam.size} macam bidikan, seharusnya paling sedikit 9`);
  const hit = {}; S.forEach((x) => { hit[x.q.bidikan] = (hit[x.q.bidikan] || 0) + 1; }); Object.entries(hit).forEach(([b, n]) => { if (S.length > 20 && n / S.length > 0.34) add(-1, `bidikan "${b}" dipakai ${n} dari ${S.length} kali, terlalu sering`); });
  if (S.length > 20) { const p = S.filter((x) => /^pencerita|^mata_pencerita|^buka_kulkas$|^isi_kulkas$/.test(x.q.bidikan)).length; if (p < 3) add(-1, `pencerita (${info.pencerita}) baru kelihatan ${p} kali, seharusnya 4-8`); }
  return M;
}
/** lama potongan memakai waktu perkiraan */
function lamaPotongan(naskah) { const w = F.waktuKira(naskah.kalimat), s = F.susun(naskah, w, { id: 'periksa', diam: true }); let j = {}; return { masalah: s.masalah, durasi: s.durasi * LAJU, potongan: s.syuting.map((x) => { j[x._k] = (j[x._k] ?? -1) + 1; return { i: x._k, j: j[x._k], lama: (x.selesai - x.mulai) * LAJU }; }) }; }

// ------------------------------------------------------------------ mesin 3D sungguhan
/** [{ no, j, m, siapa, jenis:'tembus'|'perabot' }] ; butuh Chrome. buka = pengganti untuk uji */
async function periksaRender(naskah, log = () => {}, k0) {
  const k = k0 || await require('../mesin3d/render3d').buka(), hasil = [];
  try {
    const w = F.waktuKira(naskah.kalimat), story = F.susun(naskah, w, { id: 'periksa', diam: true }); story.amplop = w.amplop; story.amplopFps = 30;
    const urut = []; { const n = {}; story.syuting.forEach((s) => { n[s._k] = (n[s._k] ?? -1) + 1; urut.push([s._k, n[s._k]]); }); }
    const p = await k.halaman(story, { skala: 0.1 }), r = await p.evaluate(() => M3.periksaCerita(0.12)); const galat = (p.galat || []).slice(0, 3); await p.close();
    if (galat.length) throw new Error('mesin gambar menolak naskah: ' + galat.join(' | ').slice(0, 300));
    r.forEach((x) => { const a = /potongan (\d+): (\S+) (\S+),/.exec(x); if (a) hasil.push({ no: urut[a[1] - 1][0], j: urut[a[1] - 1][1], siapa: a[2], m: x, jenis: 'tembus' }); });
    let P = null; try { P = require('../mesin3d/film/periksa-perabot'); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') log('pemeriksa perabot dilewati: ' + e.message); }
    if (P && P.periksaPerabot) { const h = await P.periksaPerabot(naskah, { k }); (h.gagal || []).forEach((x) => { const u = urut[x.potongan - 1] || [0, 0]; hasil.push({ no: u[0], j: u[1], siapa: x.siapa, m: x.pesan, jenis: 'perabot' }); }); }
  } finally { if (!k0) await k.tutup(); }
  return hasil;
}
/** tokoh yang dibuang saran pemeriksa tidak boleh yang disebut atau yang berucap di kalimat itu: kalau begitu bidikannya yang harus diganti */
function bolehBuang(lama, baru) {
  return lama.kalimat.every((q, i) => { const perlu = [...disebut(q.teks), q.siapa].filter(Boolean); return q.syuting.every((s, j) => { const b = ((baru.kalimat[i] || {}).syuting || [])[j], sisa = ((b || {}).lakon || []).map((x) => x.siapa); return !(s.lakon || []).some((x) => perlu.includes(x.siapa) && !sisa.includes(x.siapa)); }); });
}
async function geserPerabot(naskah, k, log = () => {}) {
  let P = null; try { P = require('../mesin3d/film/periksa-perabot'); } catch { return null; } if (!P.betulkan) return null;
  const h = await P.betulkan(naskah, { k, putaran: 2 }); if (h.hasil.gagal.length || !h.putaran) return null; if (!bolehBuang(naskah, h.naskah)) { log('saran pemeriksa membuang tokoh yang sedang dibicarakan, tidak dipakai'); return null; } return h.naskah;
}
module.exports = { periksaTeks, periksaFilm, periksaRender, geserPerabot, bolehBuang, lamaPotongan, durasi, rapikanTeks, isiTerlarang, kelihatan, peran, kunci, KATA_BENDA, disebut, TIDAK_ADA, BATAS, EKOR, LAJU, TAK_BISA, NAMA_BENDA, bilang };
