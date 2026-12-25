'use strict';
/**
 * Kejadian yang BISA DIGAMBAR mesin film, untuk penulis cerita keluarga.
 *   KEADAAN   : cuaca dan keadaan rumah (hujan, petir, mati lampu, bocor, berantakan, ...). Berlangsung terus sampai cerita menghentikannya (alur()).
 *   PERBUATAN : yang dilakukan orang (minum, nabur, naik kursi, salim, ...). Kata di kalimat -> gerak atau bidikan yang memperlihatkannya.
 *   TAK_BISA  : perbuatan yang belum ada gambarnya; kalimatnya harus ditulis ulang.
 * periksaKejadian() mencocokkan kata kejadian di sebuah kalimat dengan potongan KALIMAT ITU SENDIRI. Ucapan tokoh, larangan, rencana, dan yang batal terjadi tidak dihitung.
 * Menambah kemampuan: tambahkan bidikan atau geraknya dulu, lalu satu baris di sini. Penulis otomatis langsung tahu lewat daftar().
 */
const B = require('./bidikan-keluarga');
const kecil = (s) => String(s || '').toLowerCase();

// ------------------------------------------------------------------ sungguh terjadi atau cuma disebut
/** kata tepat sebelum kejadiannya yang berarti kejadiannya belum atau tidak terjadi */
const BELUM = /\b(nggak|gak|tidak|belum|jangan|bukan|tanpa|kalau|biar|supaya|mau|pengin|ingin|harus|disuruh|suruh|minta|batal|lupa|boleh|bisa|bakal|siap|rencana|jadwal|takut|dilarang|berhenti|selesai|habis|waktunya|jatah|manggil|memanggil|nunggu|menunggu|ajak|diajak|musim|jas|payung|biasanya|untuk|buat|kamar|tempat|jam|meja|ruang|cara|lomba|hobi|kapan|soal|tentang|tukang|katanya|kata|uang|kue|rahasia|daftar|balik|awan|menuduh|nuduh|nyangka|menyangka|dikira|mengira|ngira|kirain|pikir|mikir)\b(\s+(\w+|\w+-\w+)){0,1}\s*$/;
/** cocok = hasil regex, atau null bila kejadiannya cuma dibicarakan; tetap = kata depan yang tidak membatalkannya ("kamar bocor") */
function terjadi(teks, r, tetap) {
  const t = kecil(teks), g = new RegExp(r.source, 'g'); let m; while ((m = g.exec(t))) { const depan = t.slice(0, m.index).split(/[,.?!]/).pop(); const b = BELUM.exec(depan); if (!b || (tetap && tetap.test(b[0]))) return m; if (!m[0]) g.lastIndex++; } return null;
}
/** nama orang terakhir yang disebut sebelum kata kerjanya = pelakunya; kata kerja pasif (di-) tidak punya pelaku yang pasti */
const NAMA = [[/\bbapak\b/g, 'bapak'], [/\bibu\b/g, 'ibu'], [/\bkarin\b/g, 'karin'], [/\badik\b/g, 'adik'], [/\bnenek\b/g, 'nenek'], [/\bkakek\b/g, 'kakek'], [/\bbu rt\b/g, 'burt'], [/\bbu guru\b/g, 'buguru'], [/\bbu warung\b/g, 'warung'], [/\bkurir\b/g, 'kurir'], [/\bkucing\b/g, 'kucing']];
function pelaku(teks, m) {
  if (!m || /^di(?!am|a\b)/.test(m[0].trim())) return ''; const s = kecil(teks).slice(0, m.index).split(/[.?!]/).pop().replace(/\b(sama|dari|punya|buat|kata|milik|kamar|kasur|baju|sandal|hp|uang|dompet|rumah|depan|dekat|belakang) (bapak|ibu|karin|adik|nenek|kakek|bu \w+)\b/g, (x) => ' '.repeat(x.length)); let ada = '', di = -1;
  for (const [r, n] of NAMA) { r.lastIndex = 0; let x; while ((x = r.exec(s))) if (x.index > di) { di = x.index; ada = n; } } return ada;
}

// ------------------------------------------------------------------ keadaan: cuaca dan rumah
const HUJAN = ['hujan', 'petir', 'gerimis'], LUAR = (t) => !(B.TEMPAT[t] || { dalam: true }).dalam, BISA_JENDELA = ['kamar', 'dapur', 'ruangtamu'], LANGIT = ['teras', 'halaman', 'nenek', 'warung'];
const cuacaTampak = (v) => LUAR(v.t) || v.s === 'jendela';
/** kata: pemicu; jadi: isian potongan; tampak: apakah kelihatan di potongan; tampil(k): potongan yang memperlihatkannya; henti: kata yang mengakhirinya */
const KEADAAN = {
  petir: { guna: 'petir menyambar sambil hujan deras, langit gelap', kata: /\b(petir(?!nya bunyi)|kilat\b|geledek|guntur|halilintar)/, jadi: { cuaca: 'petir' }, tampak: (v) => v.cuaca === 'petir' && cuacaTampak(v), henti: /\b(reda|berhenti|terang lagi|cerah)\b/ },
  hujan: { guna: 'hujan deras (di luar rumah, atau di balik jendela kamar, dapur, ruang tamu)', kata: /\b(hujan(?!-hujanan)|kehujanan|hujannya|hujan-hujanan)\b/, jadi: { cuaca: 'hujan' }, tampak: (v) => HUJAN.includes(v.cuaca) && cuacaTampak(v), henti: /\b(reda|berhenti hujan|hujan(nya)? berhenti|terang lagi|cerah)\b/ },
  gerimis: { guna: 'gerimis', kata: /\bgerimis/, jadi: { cuaca: 'gerimis' }, tampak: (v) => HUJAN.includes(v.cuaca) && cuacaTampak(v), henti: /\b(reda|berhenti|terang lagi|cerah)\b/ },
  mendung: { guna: 'langit mendung, awan hitam, belum hujan', kata: /\b(mendung|awan|langit\w* (\w+ )?(gelap|hitam|item))/, jadi: { cuaca: 'mendung' }, tampak: (v) => !!v.cuaca && cuacaTampak(v), henti: /\b(terang lagi|cerah)\b/ },
  cerah: { guna: 'langit cerah, panas terik', sekali: 1, kata: /\b(cerah|terik|matahari\w*)\b/, tampak: (v) => !v.cuaca && !['malam', 'larut'].includes(v.waktu) && (['langit', 'jendela'].includes(v.s) || (LUAR(v.t) && ['jauh', 'utuh', 'lewat', 'berdua', 'bertiga', 'sekeluarga', 'jemur'].includes(v.s))), tampil: (k, x) => (LANGIT.includes(k.tempat) ? { bidikan: 'langit' } : BISA_JENDELA.includes(k.tempat) ? { bidikan: 'jendela' } : LUAR(k.tempat) && x.a ? { bidikan: 'utuh', a: x.a } : null) },
  matilampu: { guna: 'lampu serumah mati, gelap, satu lilin', kata: /\b(mati lampu|lampu(nya)? (\w+ )?mati|listrik(nya)? mati|gelap gulita|gelap-gelapan)\b/, jadi: { keadaan: 'mati_lampu', waktu: 'malam' }, bisa: (t) => B.KEADAAN.mati_lampu(t), tampak: (v) => v.keadaan === 'mati_lampu', henti: /\b(nyala lagi|lampu(nya)? nyala|menyala lagi)\b/ },
  berantakan: { guna: 'ruangan berantakan: barang berserakan di lantai', kata: /\b(berantakan|acak-acakan|berserakan|diberantakin|kapal pecah)\b/, jadi: { keadaan: 'berantakan' }, bisa: (t) => t !== 'pasar' && t !== 'warung', setempat: 1, tampak: (v) => v.keadaan === 'berantakan' || v.s === 'tabur', henti: /\b(beres|beres-beres|rapi|dirapikan|dirapiin|bersih)\b/ },
  agustusan: { guna: 'suasana tujuh belasan: bendera dan tali segitiga di halaman, teras, jalan, warung, pos ronda', kata: /\b(tujuh belasan|tujuhbelasan|agustusan)\b/, jadi: { keadaan: 'tujuhbelasan' }, bisa: (t) => B.KEADAAN.tujuhbelasan(t), tampak: (v) => v.keadaan === 'tujuhbelasan', henti: /$^/ },
  /* yang di bawah ini satu kejadian, bukan suasana yang berlanjut */
  bocor: { tetap: /^(kamar|ruang)/, guna: 'atap bocor, air menetes dari plafon ke lantai atau ke ember', sekali: 1, kata: /\b(bocor|netes|menetes|tetesan\w*|rembes|merembes)\b/, tampak: (v) => ['bocor', 'atas_lemari'].includes(v.s), tampil: (k, x) => (['dapur', 'ruangtamu', 'kamar', 'kamarbapak'].includes(k.tempat) ? { bidikan: 'bocor', ...x } : null), orang: 2 },
  ataslemari: { hanyaDi: ['kamar', 'kamarbapak'], guna: 'selimut basah (atau barang lain) di atas lemari, ujungnya menjuntai dan menetes', sekali: 1, kata: /\b(atas lemari\w*|puncakku|atasku|atas kepalaku)\b/, tampak: (v) => v.s === 'atas_lemari', tampil: (k, x) => (['kamar', 'kamarbapak'].includes(k.tempat) ? { bidikan: 'atas_lemari', ...(/sarung/.test(kecil(k.teks)) ? { barang: 'sarung' } : {}), ...(x.a && ['karin', 'adik'].includes(x.a.siapa) ? {} : { a: x.a }) } : null), orang: 1 },
  gosong: { guna: 'masakan gosong berasap hitam di kompor', sekali: 1, kata: /\b(gosong|hangus)\b/, tampak: (v) => v.s === 'masak' && v.q.gosong, tampil: (k, x) => (k.tempat === 'dapur' && x.a ? { bidikan: 'masak', gosong: true, a: dewasa(x.a) } : null), orang: 1 },
  pecah: { guna: 'piring atau gelas pecah berkeping-keping', sekali: 1, kata: /\b(pecah|pecahan\w*)\b(?! rekor)/, tampak: (v) => v.b.has('pecahan'), tampil: () => ({ bidikan: 'barang', barang: 'pecahan' }) }
};
const dewasa = (a) => (a && !['karin', 'adik', 'kucing', 'ayam', 'teman'].includes(a.siapa) ? a : { siapa: 'ibu', emosi: (a || {}).emosi || 'panik' });

// ------------------------------------------------------------------ perbuatan
/** g: gerak yang memperlihatkannya; s: bidikan; e: emosi; b: barang yang wajib ikut; tampil: isian untuk pelakunya. id dipakai penulis di isian "lihat" */
const P = (id, guna, kata, x) => ({ id, guna, kata, ...x });
const PERBUATAN = [
  P('minum', 'minum dari cangkir kopi, gelas, sirup, atau botol', /\b(minum|nyeruput|menyeruput|seruput|ngopi|meneguk)\b/, { g: ['minum'], s: ['meja_makan'], barang: { kopi: /\b(kopi|ngopi)/, sirup: /\bsirup/, gelas: /\b(teh|susu|air putih|gelas)/, botol: /\bbotol/ } }),
  P('makan', 'makan sesuatu yang dipegang (permen, es krim, gorengan, kerupuk, telur, kue)', /\b(makan|dimakan|ngunyah|mengunyah|kunyah|nyomot|ngemil|jajan|gigit|menggigit|jilat|menjilat|ngemut|suap|nyuap|disuapin|sarapan)\b(?! (malam|siang|pagi|sore)\b)/, { g: ['makan', 'suap'], s: ['meja_makan', 'buka_kulkas'] }),
  P('masak', 'orang dewasa memasak di kompor', /\b(masak|memasak|dimasak|goreng|menggoreng|numis|ngaduk|mengaduk)\b/, { s: ['masak'], bidikan: 'masak', tempat: ['dapur'], dewasa: 1 }),
  P('cuci_piring', 'mencuci piring di dapur', /\b(cuci|nyuci|mencuci|dicuci)\b (\w+ )?piring/, { s: ['cuci_piring'], bidikan: 'cuci_piring', tempat: ['dapur'] }),
  P('jemur', 'menjemur baju di halaman', /\b(jemur|menjemur|ngejemur|jemurin|dijemur)\b/, { s: ['jemur'], bidikan: 'jemur', tempat: ['halaman'] }),
  P('sapu', 'menyapu', /\b(nyapu|menyapu|disapu|sapuin)\b/, { g: ['sapu'] }),
  P('pel', 'mengepel', /\b(ngepel|mengepel|dipel)\b/, { g: ['pel'], utuh: 1 }),
  P('tabur', 'menabur garam sampai berserakan di lantai', /\b(nabur|menabur|ditabur|taburin|naburin|tabur)\b/, { s: ['tabur'], bidikan: 'tabur', barang1: 'garam' }),
  P('naik', 'berdiri di atas kursi, dingklik, atau (dewasa) tangga, meraih ke atas', /\b(naik|manjat|memanjat|menaiki|naikin) (\w+ )?(kursi|bangku|dingklik|tangga|meja)\b|\b(manjat|memanjat|panjat)\b/, { s: ['naik', 'atas_lemari'], bidikan: 'naik', alat: { tangga: /\btangga/, dingklik: /\bdingklik/ } }),
  P('bawa_tangga', 'orang dewasa berjalan membawa tangga', /\b(bawa|membawa|ambil|angkat|nenteng|gotong|nyeret|panggul|manggul)( \w+)? tangga\b/, { s: ['panggul_tangga'], bidikan: 'panggul_tangga', tempat: ['halaman', 'teras', 'jalan', 'dapur'], dewasa: 1 }),
  P('hentak', 'menghentakkan kaki karena kesal', /\b(\w*hentak\w*|jejak-jejak)\b/, { s: ['hentak'], bidikan: 'hentak' }),
  P('jatuh', 'jatuh terduduk (hanya bapak, adik, kurir, teman)', /\b(kepeleset|terpeleset|kejengkang|nyungsep|jatuh terduduk|jatuh duduk|jatuh telentang)\b/, { s: ['jatuh'], bidikan: 'jatuh' }),
  P('umpetin', 'menyembunyikan barang kecil di balik punggung', /\b(ngumpetin|umpetin|diumpetin|nyembunyiin|menyembunyikan|disembunyiin|disembunyikan)\b/, { s: ['umpet'], bidikan: 'umpet', perluBarang: 1 }),
  P('beri', 'menyodorkan barang kecil kepada orang lain', /\b(ngasih|dikasih|kasih|nyodorin|menyodorkan|disodorin|menyerahkan|nyerahin)\b(?! (tahu|contoh|ampun|kesempatan|makan|tanda|aba-aba|nama|julukan|semangat|izin|alasan))/, { s: ['beri'], bidikan: 'beri', dua: 1, perluBarang: 1, longgar: (v) => v.o.size > 0 && v.b.size > 0 }),
  P('salim', 'karin atau adik mencium tangan orang dewasa', /\b(salim|disalimin|salimin|cium tangan)\b/, { s: ['salim'], bidikan: 'salim', dua: 1 }),
  P('telepon', 'menelepon', /\b(nelepon|menelepon|teleponan|ditelepon|telepon (?!video))\b/, { g: ['telepon', 'hp'] }),
  P('hp', 'main HP', /\b(main hp|mainan hp|lihat hp|ngetik|mengetik|scroll)\b/, { g: ['hp'] }),
  P('tidur', 'tidur di ranjang atau sofa', /\b(tidur|ketiduran|tertidur|ngorok|mendengkur|pulas|merem|rebahan|tiduran)\b/, { s: ['rebah'], e: ['tidur'], bidikan: 'rebah', tempat: ['kamar', 'kamarbapak'] }),
  P('nangis', 'menangis', /\b(nangis|menangis|mewek|tangis)\b/, { g: ['tangis'], e: ['nangis'] }),
  P('ketawa', 'tertawa', /\b(ketawa|tertawa|ngakak|cekikikan|terbahak)\b/, { e: ['tertawa', 'nyengir'], g: ['tutup_mulut'] }),
  P('teriak', 'berteriak', /\b(teriak|berteriak|jerit|menjerit|menjerit|jejeritan)\b/, { g: ['teriak', 'kaget', 'suruh', 'pegang_kepala'] }),
  P('lari', 'lari', /\b(lari|berlari|ngibrit|kabur|ngacir|lari-lari|kejar|dikejar|ngejar|kejar-kejaran)\b/, { g: ['lari', 'jalan'], s: ['lewat', 'kejar', 'masuk'], bidikan: 'lewat', lari: 1 }),
  P('joget', 'berjoget', /\b(joget|berjoget|nari|menari|joget-joget)\b/, { g: ['joget'], utuh: 1 }),
  P('lompat', 'melompat', /\b(lompat|melompat|loncat|meloncat|lompat-lompat|loncat-loncat|jingkrak|jingkrak-jingkrak)\b/, { g: ['lompat'], utuh: 1 }),
  P('duduk', 'duduk di sofa, kursi teras, ranjang, meja makan, atau lesehan di tikar', /\b(duduk|nongkrong|lesehan)\b(?! perkara)/, { s: ['duduk', 'meja_makan', 'tikar', 'nonton_tv', 'naik_motor', 'murid', 'jatuh'], g: ['bersila', 'jongkok'], bidikan: 'duduk' }),
  P('jongkok', 'jongkok', /\b(jongkok|berjongkok)\b/, { g: ['jongkok'], utuh: 1 }),
  P('tikar', 'arisan atau kumpul lesehan di tikar (dua sampai empat orang, bukan karin)', /\b(arisan|tikar)\b/, { s: ['tikar'], bidikan: 'tikar', tempat: ['ruangtamu', 'teras', 'halaman', 'nenek', 'ronda', 'kamarbapak'], ramai: 1 }),
  P('intip', 'mengintip', /\b(ngintip|mengintip|intip|ngumpet|sembunyi|bersembunyi)\b/, { g: ['intip', 'jongkok'], s: ['buka_kulkas'] }),
  P('tulis', 'menulis atau menggambar di kertas', /\b(nulis|menulis|ditulis|mencatat|nyatat|dicatat|menggambar|ngegambar)\b/, { g: ['tulis'], b: ['kertas', 'buku', 'buku_buka', 'buku_pr'] }),
  P('baca', 'membaca', /\b(baca|membaca|dibaca)\b/, { g: ['baca'], b: ['kertas', 'buku', 'buku_buka', 'koran', 'struk', 'rapor'] }),
  P('taruh', 'menaruh barang kecil di atas bangku', /\b(naruh|menaruh|ditaruh|taruh)\b/, { s: ['taruh', 'tanam', 'umpet'], bidikan: 'taruh', perluBarang: 1, longgar: (v) => v.o.size > 0 && v.b.size > 0 }),
  P('ambil', 'mengambil barang kecil dari atas bangku', /\b(ambil|diambil|ngambil|nyomot|dicomot|nyolong|dicolong)\b(?! (kesimpulan|untung|pusing))/, { s: ['ambil_barang', 'buka_kulkas', 'panggul_tangga'], g: ['ambil'], bidikan: 'ambil_barang', perluBarang: 1, longgar: (v) => v.o.size > 0 && v.b.size > 0 }),
  P('tanam', 'menancapkan permen, uang, atau sayur ke bak tanaman', /\b(nanam|menanam|ditanam|tanam)\b/, { s: ['tanam', 'siram'], bidikan: 'tanam', tempat: ['halaman'], hanyaDi: ['halaman'] }),
  P('siram', 'menyiram bak tanaman dengan gembor', /\b(nyiram|menyiram|disiram|nyiramin|siram)\b/, { s: ['siram'], bidikan: 'siram', tempat: ['halaman'] }),
  P('bongkar', 'membongkar sofa sampai bantalnya beterbangan', /\b(bongkar|dibongkar|ngebongkar|membongkar)\b/, { s: ['bongkar_sofa', 'masuk'], g: ['ambil', 'cari'], bidikan: 'bongkar_sofa', tempat: ['ruangtamu'] }),
  P('geledah', 'orang yang digeledah angkat tangan', /\b(geledah|digeledah|ngegeledah|menggeledah)\b/, { s: ['geledah'], g: ['cari', 'detektif'], bidikan: 'geledah' }),
  P('pencet', 'menodongkan remot atau botol ke TV sambil dipencet', /\b(mencet|dipencet|pencet|mencetin)\b/, { s: ['pencet'], bidikan: 'pencet', tempat: ['ruangtamu'], hanyaDi: ['ruangtamu'] }),
  P('tepuk_tv', 'orang dewasa menepuk-nepuk TV', /\b(ditepuk-tepuk|ditepuk|nepuk-nepuk|nepukin)\b/, { s: ['tepuk_tv'], g: ['tepuk'], bidikan: 'tepuk_tv', tempat: ['ruangtamu'], hanyaDi: ['ruangtamu'], dewasa: 1 }),
  P('geleng', 'menggeleng', /\b(geleng|menggeleng|geleng-geleng)\b/, { g: ['geleng'] }),
  P('angguk', 'mengangguk', /\b(angguk|ngangguk|mengangguk|manggut-manggut|manggut)\b/, { g: ['angguk'] }),
  P('cari', 'mencari-cari', /\b(nyari-nyari|cari-cari|nyari|mencari|ngobrak-abrik|ngecek|meriksa|memeriksa|diperiksa|selidik|menyelidiki|nyelidikin)\b/, { g: ['cari', 'detektif', 'intip', 'ambil', 'jongkok'], s: ['buka_kulkas', 'barang_dan', 'geledah', 'bongkar_sofa', 'masuk'] }),
  P('tunjuk', 'menunjuk atau menuduh', /\b(nunjuk|menunjuk|ditunjuk|nuduh|menuduh|dituduh)\b/, { g: ['tunjuk'], s: ['tuduh', 'barang', 'barang_dan', 'kucing'] }),
  P('tepuk', 'bertepuk tangan', /\b(tepuk tangan)\b/, { g: ['tepuk'] }),
  P('garuk', 'menggaruk kepala', /\b(garuk|garuk-garuk|menggaruk|ngegaruk)\b/, { g: ['garuk'] }),
  P('ketuk', 'mengetuk pintu', /\b(ngetuk|ngetok|mengetuk|ketuk|ketok|ngetok-ngetok)\b/, { g: ['ketuk'] }),
  P('lambai', 'melambai', /\b(dadah|melambai|lambai|dadah-dadah)\b/, { g: ['lambai'] }),
  P('bisik', 'berbisik', /\b(bisik|bisik-bisik|berbisik|ngebisik\w*|dibisikin)\b/, { g: ['bisik'], s: ['bisik'], bidikan: 'bisik', dua: 1 }),
  P('nonton', 'menonton TV dari sofa', /\b(nonton|menonton)\b/, { s: ['nonton_tv', 'layar_tv'], bidikan: 'nonton_tv', tempat: ['ruangtamu'], hanyaDi: ['ruangtamu'], longgar: (v) => v.p === 'tv' && /^pencerita|^mata/.test(v.s) }),
  P('buka_kulkas', 'membuka kulkas, dilihat dari dalam kulkas', /\b(buka|membuka|dibuka|bukain) kulkas\b/, { s: ['buka_kulkas'], bidikan: 'buka_kulkas', tempat: ['dapur'] }),
  P('pidato', 'memberi perintah di depan yang lain berjajar', /\b(pidato|berpidato|mengumumkan|ngumumin|apel)\b/, { s: ['rombongan'], g: ['suruh', 'tunjuk'] })
];
const PER = Object.fromEntries(PERBUATAN.map((x) => [x.id, x]));
/** perbuatan yang belum ada gambarnya sama sekali */
const TAK_BISA = /\b(lempar\w*|melempar\w*|ngelempar\w*|dilempar\w*|nendang|menendang|ditendang|berenang|renang|nyelam|menyelam|gulung|menggulung|digulung|dilipat|melipat|ngelipat|nyetrika|menyetrika|disetrika|motong\w*|memotong\w*|dipotong|ngupas|mengupas|keramas|ngecat|mengecat|gali|menggali|jahit|menjahit|nyetir|menyetir|bonceng|dibonceng|ngebut|gelantungan|bergelantungan|terbang|melayang|meledak|kebakaran|banjir|tenggelam|merayap|merangkak|guling-guling|berguling|berguling-guling|jungkir balik|salto|tersedak|keselek|nyembur|menyembur|muntah|bersin|menyala-nyala|meleleh)\b/;

// ------------------------------------------------------------------ keadaan yang berlanjut
/** kalimat -> [{ cuaca, keadaan }] per kalimat: hujan yang sudah turun tetap turun di gambar berikutnya sampai ceritanya bilang berhenti atau hari berganti */
const GANTI_HARI = /\b(besok(nya)?|paginya|lusanya|esoknya|minggu depan|hari berikutnya)\b/;
function alur(kal, musim = '') {
  let c = '', kd = '', tpt = '', kering = false; return kal.map((k) => {
    const t = kecil(k.teks); if (GANTI_HARI.test(t) && !k.siapa) { c = ''; kd = ''; } if (!k.siapa) {
      if (/\b(reda|hujan(nya)? (sudah )?berhenti|berhenti hujan|cerah|terang lagi|nggak hujan|padahal kemarau)\b/.test(t)) kering = true; if (!kering && !c && terjadi(t, KEADAAN.bocor.kata, KEADAAN.bocor.tetap) && /\b(atap|plafon|kamar|dapur|ruang|genteng|langit-langit)/.test(t)) c = 'hujan'; /* atap bocor berarti di luar sedang hujan, sampai ceritanya bilang berhenti */
      if (terjadi(t, KEADAAN.cerah.kata)) c = ''; for (const [, K] of Object.entries(KEADAAN)) if (!K.sekali && ((c && K.jadi.cuaca === c) || (kd && K.jadi.keadaan === kd)) && K.henti.test(t)) { if (K.jadi.cuaca) c = ''; else kd = ''; }
      for (const n of ['mendung', 'gerimis', 'hujan', 'petir']) if (terjadi(t, KEADAAN[n].kata) && !KEADAAN[n].henti.test(t)) c = n === 'mendung' && HUJAN.includes(c) ? c : n === 'hujan' && c === 'petir' ? c : n;
      for (const n of ['matilampu', 'berantakan', 'agustusan']) if (terjadi(t, KEADAAN[n].kata) && !(n === 'matilampu' && /langit/.test(t)) && !(n === 'berantakan' && KEADAAN[n].henti.test(t))) { kd = KEADAAN[n].jadi.keadaan; tpt = k.tempat; }
    }
    /* petir hanya menyambar di kalimat yang menyebutnya; sesudahnya hujan biasa */
    const cu = c === 'petir' && !KEADAAN.petir.kata.test(t) ? 'hujan' : c, ada = kd || (musim === 'agustus' ? 'tujuhbelasan' : ''), K = Object.values(KEADAAN).find((x) => (x.jadi || {}).keadaan === ada); return { cuaca: cu, keadaan: ada && K.bisa(k.tempat) && !(K.setempat && k.tempat !== tpt) ? ada : '' };
  });
}
/** kata waktu di kalimat -> waktu gambarnya */
const WAKTU_KATA = [[/^(tengah malam|jam (sebelas|dua belas|satu|dua|tiga) malam)|\btengah malam(nya)?\b/, 'larut'], [/^(malamnya|malam itu|malam-malam|besok malamnya)|\bjam (tujuh|delapan|sembilan|sepuluh|setengah \w+) malam\b/, 'malam'], [/^(besok )?(paginya|pagi itu|pagi-pagi)/, 'pagi'], [/^(siangnya|siang itu|siang hari)/, 'siang'], [/^(sorenya|sore itu|sore hari|besok sorenya)/, 'sore']];
const waktuKata = (teks) => { const t = kecil(teks).replace(/^(terus|habis itu|nah|eh|akhirnya|sampai|jadi|tapi|untung),? /, ''); return (WAKTU_KATA.find(([r]) => r.test(t)) || [])[1] || ''; };

// ------------------------------------------------------------------ pemeriksa
/** kejadian yang disebut satu kalimat pencerita: [{ jenis:'keadaan'|'perbuatan', id, kata, siapa }] */
function sebut(k) {
  if (!k || k.siapa) return []; const L = []; for (const [id, K] of Object.entries(KEADAAN)) { if (K.hanyaDi && !K.hanyaDi.includes(k.tempat)) continue; const m = terjadi(k.teks, K.kata, K.tetap); if (m && !(K.henti && K.henti.test(kecil(k.teks)))) L.push({ jenis: 'keadaan', id, kata: m[0].trim() }); }
  if (L.some((x) => x.id === 'petir') || L.some((x) => x.id === 'hujan')) for (const id of ['mendung', 'gerimis']) { const i = L.findIndex((x) => x.id === id); if (i >= 0) L.splice(i, 1); }
  if (L.some((x) => ['petir', 'mendung', 'hujan'].includes(x.id)) && !/lampu|listrik/.test(kecil(k.teks))) { const i = L.findIndex((x) => x.id === 'matilampu'); if (i >= 0) L.splice(i, 1); } /* langit gelap gulita bukan mati lampu */
  if (L.some((x) => x.id === 'petir')) { const i = L.findIndex((x) => x.id === 'hujan'); if (i >= 0) L.splice(i, 1); }
  for (const p of PERBUATAN) { if (p.hanyaDi && !p.hanyaDi.includes(k.tempat)) continue; const m = terjadi(k.teks, p.kata); if (m) L.push({ jenis: 'perbuatan', id: p.id, kata: m[0].trim(), siapa: pelaku(k.teks, m) }); } return L;
}
/** satu potongan memperlihatkan perbuatan p oleh s (kosong = siapa saja) */
function lakukan(p, v, s, teks) {
  if ((p.s || []).includes(v.s) && (!s || v.o.has(s) || v.s === 'barang')) return true; if (p.longgar && p.longgar(v) && (!s || v.o.has(s) || !v.o.size)) return true;
  if ((p.b || []).some((x) => v.b.has(x)) && (!s || v.o.has(s) || !v.o.size)) return true;
  const cocok = v.l.filter((o) => (!s || o.siapa === s) && ((p.g || []).includes(o.gerak) || (p.e || []).includes(o.emosi) || (p.e || []).includes(o.emosi2))); if (!cocok.length) return false;
  if (p.barang) for (const [b, r] of Object.entries(p.barang)) if (r.test(kecil(teks)) && !cocok.some((o) => (o.barang || v.q.barang || 'botol') === b || (b === 'kopi' && o.barang === 'cangkir') || (b === 'sirup' && o.barang === 'gelas_sirup'))) return false; return true;
}
/** kal, V = [[yang kelihatan per potongan]] per kalimat -> masalah { no, m, jenis:'kejadian'|'perbuatan', id, siapa } */
function periksaKejadian(kal, V) {
  const M = []; kal.forEach((k, i) => { for (const x of sebut(k)) {
    if (x.jenis === 'keadaan') { if (!V[i].some((v) => KEADAAN[x.id].tampak(v))) M.push({ no: i, jenis: 'kejadian', id: x.id, kata: x.kata, m: `kalimatnya bilang "${x.kata}", tetapi gambarnya tidak memperlihatkan ${KEADAAN[x.id].guna}` }); }
    else if (!x.siapa && String(k.teks).trim().split(/\s+/).length <= 3) continue; /* celetukan pendek tanpa pelaku ("Minum, pakai piring.") menanggapi kalimat sebelumnya */
    else if (!V[i].some((v) => lakukan(PER[x.id], v, x.siapa, k.teks))) M.push({ no: i, jenis: 'perbuatan', id: x.id, kata: x.kata, siapa: x.siapa, m: `kalimatnya bilang ${x.siapa ? x.siapa + ' ' : ''}"${x.kata}", tetapi di gambar tidak ada yang ${PER[x.id].guna}` });
  } }); return M;
}
/** perbuatan yang tidak bisa digambar -> katanya, atau '' */
const takBisa = (k) => { if (!k || k.siapa) return ''; const m = terjadi(k.teks, TAK_BISA); return m ? m[0].trim() : ''; };

// ------------------------------------------------------------------ isian "lihat" dari penulis: "karin tabur garam", "ibu bapak beri uang", "aku", "hujan"
function bacaLihat(s) {
  const W = kecil(s).replace(/\bbu rt\b/g, 'burt').replace(/\bbu guru\b/g, 'buguru').replace(/\bbu warung\b/g, 'warung').replace(/[^a-z0-9_]+/g, ' ').trim().split(' ').filter(Boolean), siapa = [], barang = []; let buat = '', kejadian = '', aku = false;
  for (const w of W) { if (['aku', 'pencerita'].includes(w)) aku = true; else if (B.TOKOH[w]) { if (!siapa.includes(w)) siapa.push(w); } else if (!buat && PER[w]) buat = w; else if (!kejadian && KEADAAN[w]) kejadian = w; else if (!buat && B.GERAK.includes(w)) buat = w; else if (B.BARANG.includes(w) && !barang.includes(w)) barang.push(w); else if (w === 'cangkir') barang.push('kopi'); }
  return { siapa, buat, kejadian, barang: barang[0] || '', aku, kosong: !siapa.length && !buat && !kejadian && !barang.length && !aku };
}
/** "lihat" -> satu pilihan bidikan yang memperagakannya; null bila isinya tidak cukup */
function bidikanLihat(L, k, emosi = 'datar') {
  const t = { tempat: k.tempat, waktu: k.waktu }, o = L.siapa.map((s) => ({ siapa: s, emosi })), p = PER[L.buat], T = B.TEMPAT[k.tempat] || {}, huruf = (q, d) => { d.slice(0, 4).forEach((x, i) => { q['abcd'[i]] = x; }); return q; };
  if (L.kejadian) { const Kd = KEADAAN[L.kejadian], suasana = Kd.jadi && o.length && (L.buat || L.barang) && (!Kd.jadi.cuaca || LUAR(k.tempat)); if (suasana) Object.assign(t, Kd.jadi); else { const r = tampilKeadaan(L.kejadian, k, o.length ? { a: o[0], ...(o[1] ? { b: o[1] } : {}) } : {}); if (r) return { ...t, ...r }; } }
  if (p && o.length) { const r = tampilPerbuatan(p, k, o, L.barang); if (r) return { ...t, ...r }; }
  if (!o.length) return L.barang ? { ...t, bidikan: 'barang', barang: L.barang } : L.aku ? { ...t, bidikan: 'pencerita', emosi } : null; void T;
  if (o.length === 1) { const g = B.GERAK.includes(L.buat) ? L.buat : ''; return { ...t, bidikan: L.barang && !g ? (B.TIDAK_DISOROT.includes(L.barang) || !(T.sorot) ? 'sendiri' : 'barang_dan') : g ? 'sendiri' : 'dekat', a: { ...o[0], ...(g ? { gerak: g } : {}), ...(L.barang && (g || B.PEGANG.includes(L.barang)) ? { barang: L.barang, gerak: g || 'pegang' } : {}) }, ...(L.barang && !g ? { barang: L.barang } : {}) }; }
  if (B.GERAK.includes(L.buat)) o[0].gerak = L.buat; return huruf({ ...t, bidikan: o.length === 2 ? 'berdua' : o.length === 3 ? 'bertiga' : 'sekeluarga' }, o);
}
/** potongan yang memperlihatkan suatu keadaan di kalimat k; x = { a, b } orang yang ikut */
function tampilKeadaan(id, k, x = {}) {
  const K = KEADAAN[id]; if (!K) return null; if (K.tampil) return K.tampil(k, x); if (K.jadi.cuaca) { if (LUAR(k.tempat) && x.a) return { bidikan: x.b ? 'berdua' : 'utuh', ...K.jadi, ...x }; if (LANGIT.includes(k.tempat)) return { bidikan: 'langit', ...K.jadi }; if (LUAR(k.tempat)) return null; return { tempat: BISA_JENDELA.includes(k.tempat) ? k.tempat : 'ruangtamu', bidikan: 'jendela', ...K.jadi }; }
  if (!K.bisa(k.tempat)) return null; return { ...K.jadi, bidikan: x.a ? (x.b ? 'berdua' : 'utuh') : 'jauh', ...x };
}
/** yang biasanya dilakukan bersama-sama: semua orang di "lihat" ikut melakukannya */
const BARENG = new Set(['joget', 'lompat', 'nangis', 'ketawa', 'makan', 'minum', 'cari', 'tepuk', 'teriak']);
/** potongan yang memperlihatkan perbuatan p oleh orang-orang o (yang pertama pelakunya) */
function tampilPerbuatan(p, k, o, barang) {
  const [a, b] = o, teks = kecil(k.teks), T = k.tempat; if (!a) return null; if (p.dewasa && ['karin', 'adik', 'teman'].includes(a.siapa)) return null;
  if (p.bidikan && (!p.tempat || p.tempat.includes(T)) && B.bolehDi(T, k.pencerita || 'kulkas').includes(p.bidikan)) {
    const br = barang || p.barang1 || ''; if (p.perluBarang && !br) return p.dua && b ? null : null; if (p.dua && !b) return null; if (p.id === 'salim' && !['karin', 'adik'].includes(a.siapa)) return b && ['karin', 'adik'].includes(b.siapa) ? { bidikan: 'salim', a: b, b: a } : null; if (p.id === 'jatuh' && !['bapak', 'adik', 'kurir', 'teman'].includes(a.siapa)) return null; if (p.ramai && (o.length < 2 || o.some((x) => x.siapa === 'karin'))) return null;
    const al = p.alat ? Object.entries(p.alat).find(([, r]) => r.test(teks)) : null, q = { bidikan: p.bidikan, ...(al ? { barang: al[0] === 'tangga' && ['karin', 'adik'].includes(a.siapa) ? 'dingklik' : al[0] } : p.id === 'naik' && ['dingklik', 'tangga'].includes(barang) ? { barang } : br && !al && p.id !== 'naik' ? { barang: br } : {}), a: { ...a, ...(p.lari ? { gerak: 'lari' } : {}), ...(p.id === 'tidur' ? { emosi: 'tidur' } : {}) }, ...(b && (p.dua || p.ramai || ['duduk', 'nonton'].includes(p.id)) ? { b } : {}) }; if (p.ramai) o.slice(2, 4).forEach((x, i) => { q['cd'[i]] = x; }); return q;
  }
  const g = (p.g || [])[0]; if (g) { let br = barang; if (p.barang) br = (Object.entries(p.barang).find(([, r]) => r.test(teks)) || [barang])[0]; const u = p.utuh; const isi = { gerak: g, ...(br ? { barang: br } : {}) }, c = o[2], semua = BARENG.has(p.id); return { bidikan: c && semua ? 'bertiga' : b ? 'berdua' : u ? 'utuh' : 'sendiri', a: { ...a, ...isi }, ...(b ? { b: semua ? { ...b, ...isi } : b } : {}), ...(c && semua ? { c: { ...c, ...isi } } : {}) }; }
  if (p.e) return { bidikan: b ? 'berdua' : 'dekat', a: { ...a, emosi: p.e[0] }, ...(b ? { b } : {}) }; return null;
}

// ------------------------------------------------------------------ untuk perintah AI
const daftar = (tempat) => { const ada = (p) => !p.tempat || !tempat || p.tempat.some((t) => tempat.includes(t)); return `KEADAAN: ${Object.entries(KEADAAN).filter(([, K]) => !tempat || !K.bisa || tempat.some((t) => K.bisa(t))).map(([id, K]) => `${id} (${K.guna})`).join('; ')}.\nPERBUATAN: ${PERBUATAN.filter(ada).map((p) => `${p.id} (${p.guna}${p.tempat && p.tempat.length < 4 ? '; hanya di ' + p.tempat.join(', ') : ''})`).join('; ')}; ${['kaget', 'pegang_kepala', 'pinggang', 'lipat', 'mikir', 'angkat_bahu', 'suruh', 'tutup_mulut', 'pegang', 'bawa', 'angkat_kaki'].join(', ')}.`; };
module.exports = { KEADAAN, PERBUATAN, PER, TAK_BISA, terjadi, pelaku, alur, waktuKata, sebut, lakukan, periksaKejadian, takBisa, bacaLihat, bidikanLihat, tampilKeadaan, tampilPerbuatan, daftar, HUJAN, LUAR, cuacaTampak };
