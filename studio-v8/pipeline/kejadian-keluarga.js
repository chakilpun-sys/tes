'use strict';
/**
 * Kejadian yang BISA DIGAMBAR mesin film, untuk penulis cerita keluarga.
 *   KEADAAN   : cuaca dan keadaan rumah (hujan, petir, mati lampu, bocor, berantakan, ...). Berlangsung terus sampai cerita menghentikannya (alur()).
 *   PERBUATAN : yang dilakukan orang (minum, nabur, naik kursi, salim, ...). Kata di kalimat -> gerak atau bidikan yang memperlihatkannya.
 *   TAK_BISA  : perbuatan yang belum ada gambarnya; kalimatnya harus ditulis ulang.
 * periksaKejadian() mencocokkan kata kejadian di sebuah kalimat dengan potongan KALIMAT ITU SENDIRI. Ucapan tokoh, larangan, rencana, dan yang batal terjadi tidak dihitung.
 * Menambah kemampuan: tambahkan bidikan atau geraknya dulu, lalu satu baris di sini. Penulis otomatis langsung tahu lewat daftar().
 */
const B = require('./bidikan-keluarga'), T = require('./tampak-keluarga');
const kecil = (s) => String(s || '').toLowerCase();

// ------------------------------------------------------------------ sungguh terjadi atau cuma disebut
/** kata tepat sebelum kejadiannya yang berarti kejadiannya belum atau tidak terjadi */
const BELUM = /\b(nggak|gak|tidak|belum|jangan|bukan|tanpa|kalau|biar|supaya|mau|pengin|ingin|harus|disuruh|suruh|minta|batal|lupa|boleh|bisa|bakal|siap|rencana|rencananya|niat|niatnya|jadwal|takut|dilarang|berhenti|selesai|habis|waktunya|jatah|manggil|memanggil|nunggu|menunggu|ajak|diajak|musim|biasanya|giliran|untuk|buat|cara|lomba|hobi|kapan|soal|tentang|katanya|kata|balik|menuduh|nuduh|nyangka|menyangka|dikira|mengira|ngira|kirain|pikir|mikir)\b(\s+(\w+|\w+-\w+)){0,1}\s*$/;
/** kata benda tepat di depannya: "payung hujan", "uang jajan", "kue arisan" itu nama benda, bukan kejadian; "kue diambil" tetap kejadian */
const NAMA_BENDA = /\b(jas|payung|awan|uang|kue|kamar|tempat|jam|meja|ruang|tukang|rahasia|daftar|baju|kursi|ember|air|buku|tikar|acara)\s*$/, BUKAN_ADA = /\b(nggak|gak|tidak|belum) ada( yang)?( \w+)?\s*$/;
/** pelakunya cuaca atau benda, bukan orang: "langit cuma kasih gerimis" */
const BUKAN_ORANG = /\b(langit(nya)?|awan(nya)?|hujan(nya)?|petir(nya)?|angin|cuaca|hari|nasib|masalah(nya)?|jalanan)( \w+)?\s*$|\b(?!(?:dua|tiga|empat|ibu|bapak|adik|kakak|nenek|kakek|anak|guru|orang|tamu|kurir|tetangga|warung|cucu|temen|teman|rupa|maka|akhir|biasa|ternyata|sore|siang|malam|besok|pagi|untung|sayang|aneh|soal|harus|kata|semua|pokok|masalah|padahal|kaya|kayak)nya\b)\w{3,}nya\s*$/;
/** yang muncul atau datang bukan orang: "jejak lumpur muncul lagi" */
const BUKAN_TAMU = /\b(jejak|lampu|air|suara|bau|noda|debu|kabar|bocor\w*|tetesan)(nya)?( \w+){0,2}\s*$/;
/** cocok = hasil regex, atau null bila kejadiannya cuma dibicarakan; tetap = kata depan yang tidak membatalkannya ("kamar bocor") */
function terjadi(teks, r, tetap) {
  const t = kecil(teks), g = new RegExp(r.source, 'g'); let m; while ((m = g.exec(t))) { const depan = t.slice(0, m.index).split(/[,.?!]/).pop(); const b = BELUM.exec(depan) || BUKAN_ADA.exec(depan) || (!/^(di|me|ng|ny)/.test(m[0]) && NAMA_BENDA.exec(depan)); if (!b || (tetap && tetap.test(b[0]))) return m; if (!m[0]) g.lastIndex++; } return null;
}
/** nama orang terakhir yang disebut sebelum kata kerjanya = pelakunya; kata kerja pasif (di-) tidak punya pelaku yang pasti */
const NAMA = [[/\bbapak\b/g, 'bapak'], [/\bibu\b/g, 'ibu'], [/\bkarin\b/g, 'karin'], [/\badik\b/g, 'adik'], [/\bnenek\b/g, 'nenek'], [/\bkakek\b/g, 'kakek'], [/\bbu rt\b/g, 'burt'], [/\bbu guru\b/g, 'buguru'], [/\bbu warung\b/g, 'warung'], [/\bkurir(nya)?\b/g, 'kurir'], [/\bkucing\b/g, 'kucing'], [/\baku\b/g, 'aku']];
/** "aku" pelakunya hanya di awal klausa ("tapi aku"), bukan di "lihat aku, langsung teriak" */
const AWAL_KLAUSA = /(^|,|\b(tapi|padahal|soalnya|makanya|terus|jadi|nah|eh|cuma|kalau|waktu|pas|sampai|akhirnya|untung|sekarang|dan|karena|begitu|lagian|malah|besoknya|malamnya|paginya))\s*$/;
function pelaku(teks, m) {
  if (!m) return ''; if (/^di(?!am|a\b)/.test(m[0].trim())) { /* pasif: pelakunya sesudah kata kerjanya ("dihabisin Adik") */ const d = kecil(teks).slice(m.index + m[0].length).split(/[,.?!]/)[0]; for (const [r, n] of NAMA) { r.lastIndex = 0; const x = r.exec(d); if (n !== 'aku' && x && x.index <= 9 && !/\b(ke|di|buat|untuk|dari|milik|punya|kamar)\s*$/.test(d.slice(0, x.index))) return n; } return ''; } const s = kecil(teks).slice(0, m.index).split(/[.?!]/).pop().replace(/\b(sama|dari|punya|buat|kata|milik|kamar|kasur|baju|sandal|hp|uang|dompet|rumah|depan|dekat|belakang) (bapak|ibu|karin|adik|nenek|kakek|bu \w+)\b/g, (x) => ' '.repeat(x.length)); let ada = '', di = -1;
  for (const [r, n] of NAMA) { r.lastIndex = 0; let x; while ((x = r.exec(s))) if (x.index > di && (n !== 'aku' || AWAL_KLAUSA.test(s.slice(0, x.index)))) { di = x.index; ada = n; } } return ada;
}

// ------------------------------------------------------------------ keadaan: cuaca dan rumah
const HUJAN = ['hujan', 'petir', 'gerimis'], LUAR = (t) => !(B.TEMPAT[t] || { dalam: true }).dalam, BISA_JENDELA = ['kamar', 'dapur', 'ruangtamu'], LANGIT = ['teras', 'halaman', 'nenek', 'warung'];
/** dinilai dari potongan jadi (v.H): hujan dan awan hanya dihitung bila langit, jendela, atau rintiknya memang masuk bingkai */
const cuacaTampak = (v) => v.H.basah || v.H.awan;
/** kata: pemicu; jadi: isian potongan; tampak: apakah kelihatan di potongan; tampil(k): potongan yang memperlihatkannya; henti: kata yang mengakhirinya */
const KEADAAN = {
  petir: { guna: 'petir menyambar sambil hujan deras, langit gelap', kata: /\b(petir(?!nya bunyi)|kilat\b|geledek|guntur|halilintar)/, jadi: { cuaca: 'petir' }, tampak: (v) => v.H.petir && v.H.basah, henti: /\b(reda|berhenti|terang lagi|cerah)\b/ },
  hujan: { guna: 'hujan deras (di luar rumah, atau di balik jendela kamar, dapur, ruang tamu)', kata: /\b(hujan(?!-hujanan)|kehujanan|hujannya|hujan-hujanan)\b/, jadi: { cuaca: 'hujan' }, tampak: (v) => v.H.basah, henti: /\b(reda|berhenti hujan|hujan(nya)? berhenti|terang lagi|cerah)\b/ },
  gerimis: { guna: 'gerimis', kata: /\bgerimis/, jadi: { cuaca: 'gerimis' }, tampak: (v) => v.H.basah, henti: /\b(reda|berhenti|terang lagi|cerah)\b/ },
  mendung: { guna: 'langit mendung, awan hitam, belum hujan', kata: /\b(mendung|awan|langit\w* (?!masih )(\w+ )?(gelap|hitam|item))/, jadi: { cuaca: 'mendung' }, tampak: cuacaTampak, henti: /\b(terang lagi|cerah)\b/ },
  cerah: { guna: 'langit cerah, panas terik', sekali: 1, kata: /\b(cerah|terik|matahari\w*)\b/, tampak: (v) => v.H.terang, tampil: (k, x) => (LANGIT.includes(k.tempat) ? { bidikan: 'langit' } : BISA_JENDELA.includes(k.tempat) ? { bidikan: 'jendela' } : LUAR(k.tempat) && x.a ? { bidikan: 'utuh', a: x.a } : null) },
  matilampu: { guna: 'lampu serumah mati, gelap, satu lilin', kata: /\b(mati lampu|lampu(nya)? (\w+ )?mati|listrik(nya)? mati|gelap gulita|gelap-gelapan)\b/, jadi: { keadaan: 'mati_lampu', waktu: 'malam' }, bisa: (t) => B.KEADAAN.mati_lampu(t), tampak: (v) => v.H.kd.has('mati_lampu'), henti: /\b(nyala lagi|lampu(nya)? nyala|menyala lagi)\b/ },
  berantakan: { guna: 'ruangan berantakan: barang berserakan di lantai', kata: /\b(berantakan|acak-acakan|berserakan|diberantakin|kapal pecah)\b/, jadi: { keadaan: 'berantakan' }, bisa: (t) => t !== 'pasar' && t !== 'warung', setempat: 1, tampak: (v) => ['berantakan', 'serbuk', 'sofa_bongkar'].some((x) => v.H.kd.has(x)) || v.H.letak.length > 3, henti: /\b(beres|beres-beres|rapi|dirapikan|dirapiin|bersih)\b/ },
  agustusan: { guna: 'suasana tujuh belasan: bendera dan tali segitiga di halaman, teras, jalan, warung, pos ronda', kata: /\b(tujuh belasan|tujuhbelasan|agustusan)\b/, jadi: { keadaan: 'tujuhbelasan' }, bisa: (t) => B.KEADAAN.tujuhbelasan(t), tampak: (v) => v.H.kd.has('tujuhbelasan'), henti: /$^/ },
  /* yang di bawah ini satu kejadian, bukan suasana yang berlanjut */
  bocor: { tetap: /^(kamar|ruang)/, guna: 'atap bocor, air menetes dari plafon ke lantai atau ke ember', sekali: 1, kata: /\b(bocor|netes|menetes|tetesan\w*|rembes|merembes)\b/, tampak: (v) => v.H.kd.has('bocor') || v.H.kd.has('tetes'), tampil: (k, x) => (['dapur', 'ruangtamu', 'kamar', 'kamarbapak'].includes(k.tempat) ? { bidikan: 'bocor', ...x } : null), orang: 2 },
  ataslemari: { hanyaDi: ['kamar', 'kamarbapak'], guna: 'selimut basah (atau barang lain) di atas lemari, ujungnya menjuntai dan menetes', sekali: 1, kata: /\b(atas lemari\w*|puncakku|atasku|atas kepalaku)\b/, tampak: (v) => v.H.letak.some((x) => x.y > 1.7), tampil: (k, x) => (['kamar', 'kamarbapak'].includes(k.tempat) ? { bidikan: 'atas_lemari', ...(/sarung/.test(kecil(k.teks)) ? { barang: 'sarung' } : {}), ...(x.a && ['karin', 'adik'].includes(x.a.siapa) ? {} : { a: x.a }) } : null), orang: 1 },
  gosong: { guna: 'masakan gosong berasap hitam di kompor', sekali: 1, kata: /\b(gosong|hangus)\b/, tampak: (v) => v.H.asap, tampil: (k, x) => (k.tempat === 'dapur' && x.a ? { bidikan: 'masak', gosong: true, a: dewasa(x.a) } : null), orang: 1 },
  pecah: { guna: 'piring atau gelas pecah berkeping-keping', sekali: 1, kata: /\b(pecah|pecahan\w*)\b(?! rekor)/, tampak: (v) => v.H.b.has('pecahan'), tampil: () => ({ bidikan: 'barang', barang: 'pecahan' }) }
};
const dewasa = (a) => (a && !['karin', 'adik', 'kucing', 'ayam', 'teman'].includes(a.siapa) ? a : { siapa: 'ibu', emosi: (a || {}).emosi || 'panik' });

// ------------------------------------------------------------------ perbuatan
/** g: gerak yang memperlihatkannya; s: bidikan; e: emosi; b: barang yang wajib ikut; tampil: isian untuk pelakunya. id dipakai penulis di isian "lihat" */
const P = (id, guna, kata, x) => ({ id, guna, kata, ...x });
const PERBUATAN = [
  P('minum', 'minum dari cangkir kopi, gelas, sirup, atau botol', /\b((?<!\b(?:dikasih|kasih|ngasih|minta|air|disuruh|nawarin|ditawarin) )minum|diminum|nyeruput|menyeruput|seruput|ngopi|meneguk)\b/, { g: ['minum'], s: ['meja_makan'], barang: { kopi: /\b(kopi|ngopi)/, sirup: /\bsirup/, gelas: /\b(teh|susu|air putih|gelas)/, botol: /\bbotol/ } }),
  P('makan', 'makan sesuatu yang dipegang (permen, es krim, gorengan, kerupuk, telur, kue)', /\b(makan|dimakan|ngunyah|mengunyah|kunyah|nyomot|ngemil|jajan|gigit|menggigit|jilat|menjilat|ngemut|digigit|suap|nyuap|disuapin|sarapan)\b(?! (malam|siang|pagi|sore)\w*)/, { g: ['makan', 'suap'], s: ['meja_makan', 'buka_kulkas'] }),
  P('masak', 'orang dewasa memasak di kompor', /\b(masak|memasak|dimasak|goreng|menggoreng|numis|ngaduk|mengaduk)\b/, { s: ['masak'], bidikan: 'masak', tempat: ['dapur'], dewasa: 1 }),
  P('cuci_piring', 'mencuci piring di dapur', /\b(cuci|nyuci|mencuci|dicuci)\b (\w+ )?piring/, { s: ['cuci_piring'], bidikan: 'cuci_piring', tempat: ['dapur'] }),
  P('jemur', 'menjemur baju di halaman', /\b(jemur|menjemur|ngejemur|jemurin|dijemur)\b/, { s: ['jemur'], bidikan: 'jemur', tempat: ['halaman'] }),
  P('sapu', 'menyapu', /\b(nyapu|menyapu|disapu|sapuin|(?<=\b(dia|bapak|ibu|karin|adik|nenek) )sapu)\b/, { g: ['sapu'] }),
  P('pel', 'mengepel', /\b(ngepel|mengepel|dipel)\b/, { g: ['pel'], utuh: 1 }),
  P('tabur', 'menabur garam sampai berserakan di lantai', /\b(nabur|menabur|ditabur|taburin|naburin|tabur)\b/, { s: ['tabur'], bidikan: 'tabur', barang1: 'garam' }),
  P('naik', 'berdiri di atas kursi, dingklik, atau (dewasa) tangga, meraih ke atas', /\b(naik|manjat|memanjat|menaiki|naikin) (\w+ )?(kursi|bangku|dingklik|tangga|meja)\b|\b(manjat|memanjat|panjat)\b/, { s: ['naik', 'atas_lemari'], bidikan: 'naik', alat: { tangga: /\btangga/, dingklik: /\bdingklik/ } }),
  P('bawa_tangga', 'orang dewasa berjalan membawa tangga', /\b(bawa|membawa|ambil|angkat|nenteng|gotong|nyeret|panggul|manggul)( \w+)? tangga\b/, { s: ['panggul_tangga'], bidikan: 'panggul_tangga', tempat: ['halaman', 'teras', 'jalan', 'dapur'], dewasa: 1 }),
  P('hentak', 'menghentakkan kaki karena kesal', /\b(\w*hentak\w*|jejak-jejak)\b/, { s: ['hentak'], bidikan: 'hentak' }),
  P('jatuh', 'jatuh terduduk (hanya bapak, adik, kurir, teman)', /\b(kepeleset|terpeleset|kejengkang|nyungsep|jatuh terduduk|jatuh duduk|jatuh telentang)\b/, { s: ['jatuh'], bidikan: 'jatuh' }),
  P('umpetin', 'menyembunyikan barang kecil di balik punggung', /\b(ngumpetin|umpetin|diumpetin|nyembunyiin|menyembunyikan|disembunyiin|disembunyikan)\b/, { s: ['umpet'], bidikan: 'umpet', perluBarang: 1 }),
  P('beri', 'menyodorkan barang kecil kepada orang lain', /\b(ngasih|dikasih|kasih|nyodorin|menyodorkan|disodorin|menyerahkan|nyerahin)\b(?! (tahu|contoh|ampun|kesempatan|makan|tanda|aba-aba|nama|julukan|semangat|izin|alasan))/, { s: ['beri'], bidikan: 'beri', dua: 1, perluBarang: 1 }),
  P('salim', 'karin atau adik mencium tangan orang dewasa', /\b(salim|disalimin|salimin|cium tangan)\b/, { s: ['salim'], bidikan: 'salim', dua: 1 }),
  P('telepon', 'menelepon', /\b(nelepon|menelepon|teleponan|ditelepon|telepon (?!video))\b/, { g: ['telepon', 'hp'] }),
  P('hp', 'main HP', /\b(main hp|mainan hp|lihat hp|ngetik|mengetik|scroll)\b/, { g: ['hp'] }),
  P('tidur', 'tidur di ranjang, sofa, kursi teras, atau meja makan (tidak pernah berdiri)', /\b(tidur|ketiduran|tertidur|ngorok|mendengkur|pulas|merem|rebahan|tiduran)\b/, { s: ['rebah'], e: ['tidur'], bidikan: 'rebah', ganti: 'duduk' }),
  P('nangis', 'menangis', /\b(nangis|menangis|mewek|tangis)\b/, { g: ['tangis'], e: ['nangis'] }),
  P('ketawa', 'tertawa', /\b(ketawa|tertawa|ngakak|cekikikan|terbahak)\b/, { g: ['ngakak'], e: ['tertawa'] }),
  P('teriak', 'berteriak', /\b(teriak|berteriak|jerit|menjerit|menjerit|jejeritan)\b/, { g: ['teriak'], e: ['kaget'] }),
  P('lari', 'lari', /\b(lari|berlari|ngibrit|kabur|ngacir|lari-lari|kejar|dikejar|ngejar|kejar-kejaran)\b/, { g: ['lari', 'jalan'], s: ['lewat', 'kejar', 'masuk'], bidikan: 'lewat', lari: 1 }),
  P('joget', 'berjoget', /\b(joget|berjoget|nari|menari|joget-joget)\b/, { g: ['joget'], utuh: 1 }),
  P('lompat', 'melompat', /\b(lompat|melompat|loncat|meloncat|lompat-lompat|loncat-loncat|jingkrak|jingkrak-jingkrak)\b/, { g: ['lompat'], utuh: 1 }),
  P('duduk', 'duduk di sofa, kursi teras, ranjang, meja makan, atau lesehan di tikar', /\b(duduk|nongkrong|lesehan)\b(?! perkara)/, { s: ['duduk', 'meja_makan', 'tikar', 'nonton_tv', 'naik_motor', 'murid', 'jatuh'], g: ['bersila', 'jongkok'], bidikan: 'duduk' }),
  P('jongkok', 'jongkok', /\b(jongkok|berjongkok)\b/, { g: ['jongkok'], utuh: 1 }),
  P('tikar', 'arisan atau kumpul lesehan di tikar (dua sampai empat orang, bukan karin)', /\b(arisan|tikar)\b/, { s: ['tikar'], bidikan: 'tikar', tempat: ['ruangtamu', 'teras', 'halaman', 'nenek', 'ronda', 'kamarbapak'], ramai: 1 }),
  P('intip', 'mengintip', /\b(ngintip|mengintip|intip|ngumpet(nya)?|sembunyi(nya)?|bersembunyi)\b/, { g: ['intip', 'jongkok'], s: ['buka_kulkas'] }),
  P('tulis', 'menulis atau menggambar di kertas', /\b(nulis|menulis|ditulis|mencatat|nyatat|nyatet|dicatat|dicatet|menggambar|ngegambar|nyoret|nyoret-nyoret|mencoret|dicoret|tanda tangan)\b/, { g: ['tulis'], b: ['kertas', 'buku', 'buku_buka', 'buku_pr'] }),
  P('baca', 'membaca', /\b(baca|membaca|dibaca|bacain|dibacain|membacakan)\b/, { g: ['baca'], b: ['kertas', 'buku', 'buku_buka', 'koran', 'struk', 'rapor'] }),
  P('taruh', 'menaruh barang di atas bangku, atau menaruh si pencerita', /\b(naruh|menaruh|ditaruh|taruh)\b/, { s: ['taruh', 'tanam', 'umpet'], bidikan: 'taruh', perluBarang: 1 }),
  P('ambil', 'mengambil barang dari atas bangku, atau mengambil si pencerita', /\b(ambil|diambil|ngambil|nyomot|dicomot|nyolong|dicolong)\b(?! (kesimpulan|untung|pusing))/, { s: ['ambil_barang', 'buka_kulkas', 'panggul_tangga'], g: ['ambil'], bidikan: 'ambil_barang', perluBarang: 1 }),
  P('tanam', 'menancapkan permen, uang, atau sayur ke bak tanaman', /\b(nanam|menanam|ditanam|tanam)\b/, { s: ['tanam', 'siram'], bidikan: 'tanam', tempat: ['halaman'], hanyaDi: ['halaman'] }),
  P('siram', 'menyiram bak tanaman dengan gembor', /\b(nyiram|menyiram|disiram|nyiramin|siram)\b/, { s: ['siram'], bidikan: 'siram', tempat: ['halaman'] }),
  P('bongkar', 'membongkar sofa sampai bantalnya beterbangan', /\b(bongkar|dibongkar|ngebongkar|membongkar)\b/, { s: ['bongkar_sofa', 'masuk'], g: ['ambil', 'cari'], bidikan: 'bongkar_sofa', tempat: ['ruangtamu'] }),
  P('geledah', 'orang yang digeledah angkat tangan', /\b(geledah|digeledah|ngegeledah|menggeledah)\b/, { s: ['geledah'], g: ['cari', 'detektif'], bidikan: 'geledah' }),
  P('pencet', 'menodongkan remot atau botol ke TV sambil dipencet', /\b(mencet|dipencet|pencet|mencetin)\b/, { s: ['pencet'], bidikan: 'pencet', tempat: ['ruangtamu'], hanyaDi: ['ruangtamu'] }),
  P('tepuk_tv', 'orang dewasa menepuk-nepuk TV', /\b(ditepuk-tepuk|ditepuk|nepuk-nepuk|nepukin)\b/, { s: ['tepuk_tv'], g: ['tepuk'], bidikan: 'tepuk_tv', tempat: ['ruangtamu'], hanyaDi: ['ruangtamu'], dewasa: 1 }),
  P('geleng', 'menggeleng', /\b(geleng|menggeleng|geleng-geleng)\b/, { g: ['geleng'] }),
  P('angguk', 'mengangguk', /\b(angguk|ngangguk|mengangguk|manggut-manggut|manggut)\b/, { g: ['angguk'] }),
  P('cari', 'mencari-cari', /\b(nyari-nyari|cari-cari|nyari|nyariin|cari|dicari|mencari|ngobrak-abrik|ngecek|meriksa|memeriksa|diperiksa|selidik|menyelidiki|nyelidikin)\b/, { g: ['cari', 'detektif', 'intip', 'ambil', 'jongkok'], s: ['buka_kulkas', 'barang_dan', 'geledah', 'bongkar_sofa', 'masuk'] }),
  P('tunjuk', 'menunjuk atau menuduh', /\b(nunjuk|menunjuk|ditunjuk|nuduh|menuduh|dituduh)\b/, { g: ['tunjuk'], s: ['tuduh', 'barang', 'barang_dan', 'kucing'] }),
  P('tepuk', 'bertepuk tangan', /\b(tepuk tangan|bertepuk tangan|tepok tangan)\b/, { g: ['tepuk'] }),
  P('garuk', 'menggaruk kepala', /\b(garuk|garuk-garuk|menggaruk|ngegaruk)\b/, { g: ['garuk'] }),
  P('ketuk', 'mengetuk pintu', /\b(ngetuk|ngetok|mengetuk|ketuk|ketok|ngetok-ngetok)\b/, { g: ['ketuk'] }),
  P('tutup_mulut', 'menutup mulutnya dengan tangan', /\b(tutup mulut(nya)?|nutup mulut|nutupin mulut|menutup mulut)\b/, { g: ['tutup_mulut'], lunak: 1 /* sering kiasan: langsung diam */ }),
  P('mikir', 'berpikir, tangan di dagu', /\b(mikir|mikirin|berpikir|merenung|menebak|nebak)\b/, { g: ['mikir'], lunak: 1 }),
  P('lambai', 'melambai', /\b(dadah|melambai|melambaikan|lambai|dilambaiin|dilambai|dadah-dadah)\b/, { g: ['lambai'] }),
  P('bisik', 'berbisik', /\b(bisik|bisik-bisik|berbisik|ngebisik\w*|dibisikin)\b/, { g: ['bisik'], s: ['bisik'], bidikan: 'bisik', dua: 1 }),
  P('nonton', 'menonton TV dari sofa', /\b(nonton|menonton)\b/, { s: ['nonton_tv', 'layar_tv'], bidikan: 'nonton_tv', tempat: ['ruangtamu'], hanyaDi: ['ruangtamu'] }),
  P('buka_kulkas', 'membuka kulkas, dilihat dari dalam kulkas', /\b(buka|membuka|dibuka|bukain) kulkas\b/, { s: ['buka_kulkas'], bidikan: 'buka_kulkas', tempat: ['dapur'] }),
  P('buka_aku', 'membuka pintu atau tutup si pencerita', /\b(pintuku|tutupku) (\w+ )?(dibuka|terbuka|dibukain)\b|\b(buka|membuka|bukain) (\w+ )?(aku|pintuku|tutupku)\b/, { bidikan: 'sentuh_pencerita' }),
  P('pidato', 'memberi perintah di depan yang lain berjajar', /\b(pidato|berpidato|mengumumkan|ngumumin|apel)\b/, { s: ['rombongan'], g: ['suruh', 'tunjuk'] }),
  P('nyanyi', 'menyanyi: mulut terbuka, dua tangan terbuka', /\b(nyanyi|menyanyi|bernyanyi|nyanyi-nyanyi|karaoke)\b/, { g: ['rentang', 'joget'], e: ['tertawa'], utuh: 1 }),
  P('ngaku', 'mengaku: satu tangan terangkat', /\b(ngaku|mengaku|unjuk tangan|angkat tangan)\b/, { g: ['unjuk'] }),
  P('maaf', 'minta maaf: dua telapak tangan bertemu', /\b(minta maaf|maaf|maaf-maafan|mohon-mohon|memohon)\b/, { g: ['maaf'] }),
  P('pamer', 'memamerkan diri atau barang', /\b(pamer|pamerin|memamerkan|dipamerin|gaya pahlawan|bergaya|jumawa)\b/, { g: ['gaya_pahlawan', 'acungkan'] }),
  P('sorak', 'bersorak, dua tangan ke atas', /\b(sorak|bersorak|sorak-sorak|hore|kegirangan|kesenangan)\b/, { g: ['girang'], e: ['tertawa'], utuh: 1 }),
  P('tolak', 'menolak, dua telapak tangan ke depan', /\b(nolak|menolak|ditolak|ogah|protes)\b/, { g: ['jauhkan', 'geleng'] }),
  P('peluk', 'memeluk barang di dada', /\b(meluk|memeluk|dipeluk|dekap|didekap|peluk)\b/, { g: ['dekap'], perluBarang: 1 }),
  P('datang', 'berjalan masuk ke tempat ini', /\b(datang|muncul|nongol|pulang|masuk|mampir)\b(?! (angin|akal|kantong|dompet|lemari|kulkas|perut))/, { g: ['jalan'], s: ['masuk', 'lewat'], bidikan: 'masuk', lunak: 1 }),
  P('pergi', 'berjalan menyeberang atau pergi', /\b(pergi|lewat|keluar|berangkat|nyamperin|menghampiri|mondar-mandir|jalan kaki|keliling|muter-muter|(?<=\b(bapak|ibu|karin|adik|nenek|kakek|dia) )ke (dalam|luar|dapur|teras|kamar|depan|belakang|warung|halaman))\b/, { g: ['jalan'], s: ['lewat', 'masuk'], bidikan: 'lewat', lunak: 1 }),
  P('bawa', 'memegang atau membawa barang', /\b(bawa|nganter|mengantar|nganterin|membawa|dibawa|nenteng|menenteng|megang|pegang|memegang|dipegang|megangin|angkat|diangkat|ngangkat|mengangkat|gendong|digendong)\b/, { g: ['pegang', 'bawa'], perluBarang: 1, lunak: 1 }),
  P('bangun', 'terbangun atau menguap di ranjang', /\b(bangun|terbangun|kebangun|dibangunin|melek)\b/, { s: ['rebah'], bidikan: 'rebah', tempat: ['kamar', 'kamarbapak'], lunak: 1 })
];
/* lunak = dipakai memilih gambar, tetapi tidak menuduh: katanya terlalu sering dipakai kiasan ("datang akalnya", "bawa sial") */
const PER = Object.fromEntries(PERBUATAN.map((x) => [x.id, x]));
/** perbuatan yang belum ada gambarnya sama sekali */
const TAK_BISA = /\b(lempar\w*|melempar\w*|ngelempar\w*|dilempar\w*|nendang|menendang|ditendang|berenang|renang|nyelam|menyelam|gulung|menggulung|digulung|dilipat|melipat|ngelipat|nyetrika|menyetrika|disetrika|motong\w*|memotong\w*|dipotong|ngupas|mengupas|keramas|ngecat|mengecat|gali|menggali|jahit|menjahit|nyetir|menyetir|bonceng|dibonceng|ngebut|gelantungan|bergelantungan|terbang|melayang|meledak|kebakaran|banjir|tenggelam|merayap|merangkak|guling-guling|berguling|berguling-guling|jungkir balik|salto|tersedak|keselek|diputar|diputar-putar|memutar|muterin|diputerin|nyembur|menyembur|muntah|bersin|menyala-nyala|meleleh)\b/;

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
const WAKTU_KATA = [[/\blangit\w* masih gelap\b/, 'malam'], [/^(tengah malam|jam (sebelas|dua belas|satu|dua|tiga) malam)|\btengah malam(nya)?\b/, 'larut'], [/^(malamnya|malam itu|malam-malam|besok malamnya)|\bjam (tujuh|delapan|sembilan|sepuluh|setengah \w+) malam\b/, 'malam'], [/^(besok )?(paginya|pagi itu|pagi-pagi)/, 'pagi'], [/^(siangnya|siang itu|siang hari)/, 'siang'], [/^(sorenya|sore itu|sore hari|besok sorenya)/, 'sore']];
const waktuKata = (teks) => { const t = kecil(teks).replace(/^(terus|habis itu|nah|eh|akhirnya|sampai|jadi|tapi|untung),? /, ''); return (WAKTU_KATA.find(([r]) => r.test(t)) || [])[1] || ''; };

// ------------------------------------------------------------------ pemeriksa
/** "Kata Ibu, makan dulu!": yang sesudah koma itu ucapan, bukan kejadian di gambarnya */
const tanpaUcapan = (t) => String(t || '').replace(/^((?:\S+,? )?(?:[Kk]ata(?:nya)?(?: \S+){0,2}|[Tt]ulisannya|(?:\S+ ){1,2}bilang)[,:]) .*$/, '$1');
/** "Bapak angkat aku", "aku ditaruh di lantai": yang dikenai perbuatannya si pencerita sendiri */
const kenaAku = (teks, m) => { const t = kecil(teks), sesudah = t.slice(m.index + m[0].length); return /^( \w+)? aku\b/.test(sesudah) || (/^di/.test(m[0]) && /\baku( \w+)?\s*$/.test(t.slice(0, m.index).split(/[,.?!]/).pop())); };
/** "membawaku" = membawa aku */
const uraiAku = (t) => String(t).replace(/\b((?:meng|nge|ng|ny|mem|men|me)[a-z]{2,})ku\b/gi, '$1 aku');
/** kejadian yang disebut satu kalimat pencerita: [{ jenis:'keadaan'|'perbuatan', id, kata, siapa, aku }] */
function sebut(k0) {
  if (!k0 || k0.siapa) return []; const k = { ...k0, teks: uraiAku(tanpaUcapan(k0.teks)) }, L = []; for (const [id, K] of Object.entries(KEADAAN)) { if (K.hanyaDi && !K.hanyaDi.includes(k.tempat)) continue; const m = terjadi(k.teks, K.kata, K.tetap); if (m && !(K.henti && K.henti.test(kecil(k.teks)))) L.push({ jenis: 'keadaan', id, kata: m[0].trim() }); }
  if (L.some((x) => x.id === 'petir') || L.some((x) => x.id === 'hujan')) for (const id of ['mendung', 'gerimis']) { const i = L.findIndex((x) => x.id === id); if (i >= 0) L.splice(i, 1); }
  if (L.some((x) => ['petir', 'mendung', 'hujan'].includes(x.id)) && !/lampu|listrik/.test(kecil(k.teks))) { const i = L.findIndex((x) => x.id === 'matilampu'); if (i >= 0) L.splice(i, 1); } /* langit gelap gulita bukan mati lampu */
  if (L.some((x) => x.id === 'petir')) { const i = L.findIndex((x) => x.id === 'hujan'); if (i >= 0) L.splice(i, 1); }
  for (const p of PERBUATAN) { if (p.hanyaDi && !p.hanyaDi.includes(k.tempat)) continue; const m = terjadi(k.teks, p.kata); const depan = m && kecil(k.teks).slice(0, m.index).split(/[,.?!]/).pop(); if (m && !BUKAN_ORANG.test(depan) && !(['datang', 'pergi'].includes(p.id) && BUKAN_TAMU.test(depan))) { const aku = kenaAku(k.teks, m), s = pelaku(k.teks, m); const pecahan = kecil(k.teks).split(/[.?!]/).find((x) => x.includes(m[0].trim())) || ''; L.push({ jenis: 'perbuatan', id: p.id, kata: m[0].trim(), siapa: s, ...(aku ? { aku: 1 } : {}), ...(p.lunak || (!s && p.id === 'buka_aku') /* "pintuku dibuka": yang membuka tidak disebut */ || (!s && pecahan.trim().split(/\s+/).length < 2) ? { lunak: 1 } : {}) }); } } return L;
}
/** perasaan yang disebut kalimatnya: [{ id, kata, siapa }]; siapa 'aku' = si pencerita, '' = tidak disebut */
function perasaan(k) { if (!k || k.siapa) return []; const t = tanpaUcapan(k.teks), L = []; for (const [id, R] of Object.entries(T.RASA)) { const m = terjadi(t, R.kata); if (m) L.push({ id, kata: m[0].trim(), siapa: pelaku(t, m) }); } return L; }
/** perbuatan yang hasilnya tetap kelihatan tanpa orangnya ("uangnya ditaruh di meja": uang di meja) */
const HASILNYA = new Set(['taruh', 'tanam', 'siram', 'tabur', 'bongkar', 'umpetin', 'tulis', 'baca', 'masak', 'bawa', 'jemur', 'ambil', 'tunjuk', 'pencet']);
/** satu potongan memperlihatkan perbuatan p oleh s (kosong = siapa saja). Dinilai dari potongan JADI (v.H), bukan dari permintaannya; aku = yang dikenai si pencerita */
function lakukan(p, v, s, teks, aku, kata = '') {
  const H = v.H, f = T.LAKU[p.id] || (() => false); if (s === 'aku') return H.aku.ada; if (s === 'kucing') return H.orang.some((o) => o.siapa === 'kucing');
  if (aku) return H.orang.some((o) => (!s || o.siapa === s) && (o.G.has('raih') || f(o, H, kecil(teks), kata) || (H.aku.ada && [...o.G].some((g) => !BERDIRI.has(g)))));
  const cocok = H.orang.filter((o) => (!s || o.siapa === s) && !B.hewan(o.siapa) && f(o, H, kecil(teks), kata)); if (!cocok.length) return !s && !H.orang.length && H.b.size > 0 && HASILNYA.has(p.id);
  if (p.barang) for (const [b, r] of Object.entries(p.barang)) if (r.test(kecil(teks)) && !cocok.some((o) => o.b.has(b) || (b === 'sirup' && o.b.has('gelas_sirup')) || H.letak.some((x) => x.n === b))) return false; return true;
}
const BERDIRI = new Set(['diam', 'pinggang', 'lipat', 'mikir', 'angkat_bahu', 'garuk', 'kaget', 'pegang_kepala', 'tutup_mulut']);
/** wajah yang cocok kelihatan pada orangnya */
const rasakan = (id, v, s) => { const e = T.RASA[id].e, ada = (o) => e.some((x) => o.E.has(x)) || (id === 'senang' && ['girang', 'ngakak', 'joget', 'lompat'].some((g) => o.G.has(g))); return s === 'aku' ? !v.H.aku.ada || ada(v.H.aku) : v.H.orang.some((o) => (!s || o.siapa === s) && ada(o)) || (!s && v.H.aku.ada && ada(v.H.aku)); };
/** "mereka ketemu", "dua-duanya masak" -> dua orang yang terakhir disebut; kosong kalau bukan kalimat seperti itu */
function duaOrang(kal, i) {
  const k = kal[i]; if (k.siapa || T.RAMAI.test(kecil(k.teks)) || !/\b(mereka|dua-duanya|keduanya|berdua|saling)\b/.test(kecil(tanpaUcapan(k.teks))) || /\b(nggak|gak|tidak|belum) ada yang\b/i.test(k.teks) || (/\b(dua-duanya|keduanya)\b/i.test(k.teks) && require('./periksa-keluarga').disebut(k.teks).length === 1) /* "kaki Bapak sama, dua-duanya nyeker" */) return [];
  const H = []; for (let n = i; n >= 0 && H.length < 2; n--) for (const o of [...require('./periksa-keluarga').disebut(kal[n].teks), kal[n].siapa]) if (B.TOKOH[o] && !B.hewan(o) && !H.includes(o)) H.push(o); return H.length < 2 ? [] : H.slice(0, 2);
}
/** kal, V = [[yang kelihatan per potongan]] per kalimat -> masalah { no, m, jenis:'kejadian'|'perbuatan'|'rasa'|'ramai', id, siapa } */
function periksaKejadian(kal, V) {
  const M = []; kal.forEach((k, i) => {
    const pendek = String(k.teks).trim().split(/\s+/).length <= 3; for (const x of sebut(k)) {
      if (x.jenis === 'keadaan') { if (!V[i].some((v) => KEADAAN[x.id].tampak(v))) M.push({ no: i, jenis: 'kejadian', id: x.id, kata: x.kata, m: `kalimatnya bilang "${x.kata}", tetapi gambarnya tidak memperlihatkan ${KEADAAN[x.id].guna}` }); }
      else if (x.lunak || (!x.siapa && pendek)) continue; /* celetukan pendek tanpa pelaku ("Minum, pakai piring.") menanggapi kalimat sebelumnya */
      else if (!V[i].some((v) => lakukan(PER[x.id], v, x.siapa, k.teks, x.aku, x.kata))) M.push({ no: i, jenis: 'perbuatan', id: x.id, kata: x.kata, siapa: x.siapa, ...(x.aku ? { aku: 1 } : {}), m: `kalimatnya bilang ${x.siapa ? x.siapa + ' ' : ''}"${x.kata}", tetapi di gambar tidak ada yang ${PER[x.id].guna}` });
    }
    if (!pendek) for (const x of perasaan(k)) if (V[i].some((v) => v.H.orang.length || v.H.aku.ada) && !V[i].some((v) => rasakan(x.id, v, x.siapa))) M.push({ no: i, jenis: 'rasa', id: x.id, kata: x.kata, siapa: x.siapa, m: `kalimatnya bilang ${x.siapa ? x.siapa + ' ' : ''}"${x.kata}", tetapi wajah di gambarnya tidak begitu (perlu ${T.RASA[x.id].pilih})` });
    if (!k.siapa && T.RAMAI.test(kecil(tanpaUcapan(k.teks))) && !V[i].some((v) => v.H.orang.length >= (v.H.orang.some((o) => o.tidur) ? 2 : 3) /* yang tidur muat berdua di sofa */)) M.push({ no: i, jenis: 'ramai', m: 'kalimatnya tentang orang serumah, tetapi di gambar kurang dari tiga orang' });
    if (duaOrang(kal, i).length && !V[i].some((v) => v.H.orang.length >= 2)) M.push({ no: i, jenis: 'dua', m: `kalimatnya tentang dua orang (${duaOrang(kal, i).join(' dan ')}), tetapi di gambar tidak berdua` });
  }); return M;
}
/** perbuatan yang tidak bisa digambar -> katanya, atau '' */
const takBisa = (k) => { if (!k || k.siapa) return ''; const m = terjadi(k.teks, TAK_BISA); return m ? m[0].trim() : ''; };

// ------------------------------------------------------------------ isian "lihat" dari penulis: "karin tabur garam", "ibu bapak beri uang", "aku", "hujan"
function bacaLihat(s) {
  const W = kecil(s).replace(/\bbu rt\b/g, 'burt').replace(/\bbu guru\b/g, 'buguru').replace(/\bbu warung\b/g, 'warung').replace(/[^a-z0-9_]+/g, ' ').trim().split(' ').filter(Boolean), siapa = [], barang = []; let buat = '', kejadian = '', aku = false;
  const buatan = (w) => (PER[w] || B.GERAK.includes(w) || B.BARANG.includes(w) ? '' : (PERBUATAN.find((p) => { const m = p.kata.exec(w); return m && m[0] === w; }) || {}).id); /* "menyapu", "menunjuk": kata biasa ikut dimengerti */
  for (const w of W) { const id = (PER[w] || B.GERAK.includes(w)) && !B.BARANG.includes(w) ? w : buatan(w); if (id) { buat = id; break; } }
  for (const w of W) { if (['aku', 'pencerita'].includes(w)) aku = true; else if (B.TOKOH[w]) { if (!siapa.includes(w)) siapa.push(w); } else if (!buat && PER[w]) buat = w; else if (!kejadian && KEADAAN[w]) kejadian = w; else if (!buat && B.GERAK.includes(w)) buat = w; else if (B.BARANG.includes(w) && !barang.includes(w)) barang.push(w); else if (w === 'cangkir') barang.push('kopi'); }
  return { siapa, buat, kejadian, barang: barang[0] || '', aku, kosong: !siapa.length && !buat && !kejadian && !barang.length && !aku };
}
/** "lihat" -> satu pilihan bidikan yang memperagakannya; null bila isinya tidak cukup */
function bidikanLihat(L, k, emosi = 'datar') {
  const t = { tempat: k.tempat, waktu: k.waktu }, o = L.siapa.map((s) => ({ siapa: s, emosi })), p = PER[L.buat], T = B.TEMPAT[k.tempat] || {}, huruf = (q, d) => { d.slice(0, 4).forEach((x, i) => { q['abcd'[i]] = x; }); return q; };
  if (L.kejadian) { const Kd = KEADAAN[L.kejadian], suasana = Kd.jadi && o.length && (L.buat || L.barang) && (!Kd.jadi.cuaca || LUAR(k.tempat)); if (suasana) Object.assign(t, Kd.jadi); else { const r = tampilKeadaan(L.kejadian, k, o.length ? { a: o[0], ...(o[1] ? { b: o[1] } : {}) } : {}); if (r) return { ...t, ...r }; } }
  if (p && o.length) { const r = tampilPerbuatan(p, k, o, L.barang); if (r) return { ...t, ...r }; }
  if (!o.length) return L.barang ? { ...t, bidikan: 'barang', barang: L.barang } : L.aku ? { ...t, bidikan: 'pencerita', emosi } : null; void T;
  if (o.length === 1 && B.hewan(o[0].siapa)) return { ...t, bidikan: 'kucing' };
  if (o.length === 1) { const g = B.GERAK.includes(L.buat) ? L.buat : ''; return { ...t, bidikan: L.barang && !g ? (B.TIDAK_DISOROT.includes(L.barang) || !(T.sorot) ? 'sendiri' : 'barang_dan') : g ? 'sendiri' : 'dekat', a: { ...o[0], ...(g ? { gerak: g } : {}), ...(L.barang && (g || B.PEGANG.includes(L.barang)) ? { barang: L.barang, gerak: g || 'pegang' } : {}) }, ...(L.barang && !g ? { barang: L.barang } : {}) }; }
  if (B.GERAK.includes(L.buat)) o[0].gerak = L.buat; return huruf({ ...t, bidikan: o.length === 2 ? 'berdua' : o.length === 3 ? 'bertiga' : 'sekeluarga' }, o);
}
/** semua potongan yang bisa memperlihatkan suatu keadaan di kalimat k; x = { a, b } orang yang ikut */
function calonKeadaan(id, k, x = {}) {
  const K = KEADAAN[id], C = [], t = k.tempat; if (!K) return C; if (K.tampil) { const q = K.tampil(k, x); return q ? [q] : C; }
  if (K.jadi.cuaca) { /* mendung hanya terbaca kalau awannya masuk bingkai: langit, kaca jendela, atau teras yang menghadap ke luar */
    if (JENDELA.includes(t)) { if (x.a) C.push({ bidikan: 'tengok_jendela', ...K.jadi, a: x.a }); C.push({ bidikan: 'jendela', ...K.jadi }); } else if (LUAR(t)) { if (x.a && (id !== 'mendung' || t === 'teras')) C.push({ bidikan: x.b ? 'berdua' : 'utuh', ...K.jadi, ...x }, { bidikan: 'sendiri', ...K.jadi, a: x.a }); C.push({ tempat: LANGIT.includes(t) ? t : 'teras', bidikan: 'langit', ...K.jadi }); } else C.push({ tempat: 'ruangtamu', bidikan: 'jendela', ...K.jadi }); return C; }
  if (!K.bisa(t)) { if (id === 'matilampu') C.push({ tempat: 'ruangtamu', ...K.jadi, bidikan: x.a ? (x.b ? 'berdua' : 'utuh') : 'jauh', ...x }); return C; } C.push({ ...K.jadi, bidikan: x.a ? (x.b ? 'berdua' : 'utuh') : 'jauh', ...x }); return C;
}
const tampilKeadaan = (id, k, x) => calonKeadaan(id, k, x)[0] || null;
/** yang biasanya dilakukan bersama-sama: semua orang di "lihat" ikut melakukannya */
const BARENG = new Set(['joget', 'lompat', 'nangis', 'ketawa', 'makan', 'minum', 'cari', 'tepuk', 'teriak', 'nyanyi', 'sorak', 'tidur']);
/** wajah bawaan tiap perbuatan, dipakai bila kalimatnya tidak menyebut perasaan apa pun: orang yang sibuk dengan muka datar terbaca seperti patung */
const WAJAH = { ketawa: 'tertawa', nyanyi: 'tertawa', sorak: 'tertawa', teriak: 'kaget', nangis: 'nangis', tidur: 'tidur', joget: 'senang', lompat: 'senang', lari: 'panik', cari: 'bingung', intip: 'nyengir', tunjuk: 'marah', makan: 'senang', minum: 'lega', masak: 'senang', umpetin: 'nyengir', beri: 'senang', salim: 'senang', jatuh: 'kaget', hentak: 'marah', geledah: 'takut', pencet: 'bingung', garuk: 'bingung', nonton: 'senang', pidato: 'nyengir', bisik: 'nyengir', lambai: 'senang', ngaku: 'malu', maaf: 'malu', tolak: 'takut', pamer: 'nyengir', peluk: 'senang', bongkar: 'panik', tepuk: 'senang', tepuk_tv: 'marah', bangun: 'ngantuk', tulis: 'mikir', baca: 'mikir', geleng: 'datar', ambil: 'nyengir', naik: 'takut', datang: 'senang', pergi: 'senang', tanam: 'senang', siram: 'senang', tabur: 'nyengir', hp: 'senang', telepon: 'bingung' };
/** wajah yang harus begitu apa pun perasaan yang disebut: ketawa tidak bisa sambil datar, tidur tidak bisa melek */
const PAKSA = new Set(['ketawa', 'nyanyi', 'sorak', 'nangis', 'tidur']), LUGU = ['netral', 'datar', '', undefined];
const JENDELA = ['kamar', 'dapur', 'ruangtamu'];
/** "Bapak dan Adik ketawa", "semua ketawa": dilakukan bersama */
const bareng = (teks, p) => { const t = kecil(teks), m = p.kata.exec(t), d = m ? t.slice(0, m.index).split(/[.?!]/).pop() : ''; return !m || T.RAMAI.test(t) || /\bsemua\b|\b(dan|sama|bareng) (bapak|ibu|karin|adik|nenek|kakek|bu \w+)\b/.test(d); };
/** semua potongan yang bisa memperlihatkan perbuatan p oleh orang-orang o (yang pertama pelakunya), yang paling jelas di depan. aku = yang dikenai si pencerita */
function calonPerbuatan(p, k, o0, barang, aku) {
  /* yang disebut di anak kalimat lain tidak ikut berbuat: "Bapak tidur. Adik makan permen." */
  const o1 = o0.length > 1 && BARENG.has(p.id) && !bareng(k.teks, p) ? o0.slice(0, 1) : o0, o = o1.map((x, i) => (!i || BARENG.has(p.id) ? { ...x, emosi: PAKSA.has(p.id) ? WAJAH[p.id] : p.id === 'teriak' ? (x.emosi === 'marah' || x.emosi === 'murka' ? 'murka' : 'kaget') : LUGU.includes(x.emosi) && WAJAH[p.id] ? WAJAH[p.id] : x.emosi } : x)), [a, b] = o, C = [], teks = kecil(k.teks), t = k.tempat; if (!a) return C;
  const kecilkah = ['karin', 'adik', 'teman'].includes(a.siapa), boleh = B.bolehDi(t, k.pencerita || 'kulkas'), bisaDi = (n) => boleh.includes(n); if (p.dewasa && kecilkah) return C;
  if (B.hewan(a.siapa)) return bisaDi('kucing') ? [{ bidikan: 'kucing' }] : C;
  if (['buka_kulkas', 'buka_aku'].includes(p.id) && (p.id === 'buka_kulkas' || k.pencerita === 'kulkas')) return [{ tempat: 'dapur', bidikan: 'buka_kulkas', a: { ...a, gerak: 'intip' } }];
  if (aku && bisaDi('sentuh_pencerita')) C.push({ bidikan: 'sentuh_pencerita', a, emosi: 'kaget' });
  if (p.id === 'intip' && JENDELA.includes(t) && (a.siapa === 'karin' || /\b(jendela|luar|langit\w*|hujan|mendung)\b/.test(teks))) C.push({ bidikan: 'tengok_jendela', a });
  if (p.id === 'ketuk' && bisaDi('ketuk_pintu')) C.push({ bidikan: 'ketuk_pintu', a });
  if (p.id === 'tidur' && !bisaDi('rebah')) { for (const n of ['duduk', 'meja_makan']) if (bisaDi(n)) C.push({ bidikan: n, a: { ...a, gerak: undefined }, ...(b && o.length === 2 && BARENG.has(p.id) ? { b } : {}) }); return C; }
  if (p.bidikan && (!p.tempat || p.tempat.includes(t)) && bisaDi(p.bidikan)) (() => {
    const br = barang || p.barang1 || ''; if ((p.perluBarang && !br) || (p.dua && !b)) return; if (p.id === 'salim' && !['karin', 'adik'].includes(a.siapa)) { if (b && ['karin', 'adik'].includes(b.siapa)) C.push({ bidikan: 'salim', a: b, b: a }); return; } if (p.id === 'jatuh' && !['bapak', 'adik', 'kurir', 'teman'].includes(a.siapa)) return; if (p.ramai && (o.length < 2 || o.some((x) => x.siapa === 'karin'))) return;
    const al = p.alat ? Object.entries(p.alat).find(([, r]) => r.test(teks)) : null, q = { bidikan: p.bidikan, ...(al ? { barang: al[0] === 'tangga' && kecilkah ? 'dingklik' : al[0] } : p.id === 'naik' && ['dingklik', 'tangga'].includes(barang) ? { barang } : br && !al && p.id !== 'naik' ? { barang: br } : {}), a: { ...a, ...(p.lari ? { gerak: 'lari' } : {}) }, ...(b && (p.dua || p.ramai || ['duduk', 'nonton'].includes(p.id)) ? { b } : {}) };
    if (['datang', 'pergi'].includes(p.id) && br) { if (br === 'kotak') q.a = { ...q.a, gerak: 'kotak' }; else if (B.PEGANG.includes(br)) q.a = { ...q.a, gerak: 'pegang', barang: br }; else if (B.BAWA.includes(br)) q.a = { ...q.a, gerak: 'bawa', barang: br }; } if (p.ramai) o.slice(2, 4).forEach((x, i) => { q['cd'[i]] = x; }); C.push(q); if (p.dua || q.barang) { const { barang: buang, ...tanpa } = q; if (!p.dua && !p.perluBarang) C.push(tanpa); void buang; }
  })();
  for (const g of (p.g || [])) { if (['jalan', 'ambil', 'jongkok', 'bersila'].includes(g) && (g === 'jalan' || kecilkah)) continue; let br = barang; if (p.barang) br = (Object.entries(p.barang).find(([, r]) => r.test(teks)) || [barang])[0]; if (['pegang', 'bawa', 'acungkan', 'dekap'].includes(g) && !(g === 'bawa' ? B.BAWA : B.PEGANG).includes(br)) continue;
    const isi = { gerak: g, ...(br ? { barang: br } : {}) }, c = o[2], semua = BARENG.has(p.id), lebar = p.utuh || B.G_BADAN.includes(g); if (c && semua) C.push({ bidikan: 'bertiga', a: { ...a, ...isi }, b: { ...b, ...isi }, c: { ...c, ...isi } }); if (b) C.push({ bidikan: 'berdua', a: { ...a, ...isi }, b: semua ? { ...b, ...isi } : b }); C.push({ bidikan: lebar ? 'utuh' : 'sendiri', a: { ...a, ...isi } }, { bidikan: lebar ? 'sendiri' : 'utuh', a: { ...a, ...isi } }); }
  if (p.id === 'bawa' && barang === 'kotak') C.push({ bidikan: 'sendiri', a: { ...a, gerak: 'kotak' } });
  if (p.e && !p.g) C.push({ bidikan: b ? 'berdua' : 'dekat', a: { ...a, emosi: p.e[0] }, ...(b ? { b } : {}) }); return C;
}
const tampilPerbuatan = (p, k, o, barang, aku) => calonPerbuatan(p, k, o, barang, aku)[0] || null;

// ------------------------------------------------------------------ untuk perintah AI
/** yang wajib kelihatan di gambar kalimat k, dalam kata biasa; dibaca sutradara AI. Isinya sama dengan yang nanti ditagih periksaKejadian() */
const wajib = (k) => { if (!k || k.siapa) return ''; const L = sebut(k).filter((x) => !x.lunak).map((x) => (x.jenis === 'keadaan' ? KEADAAN[x.id].guna : `${x.siapa === 'aku' ? 'pencerita' : x.siapa || 'pelakunya'} ${PER[x.id].guna}${x.aku ? ' (yang dikenai si pencerita)' : ''}`)); perasaan(k).forEach((x) => L.push(`wajah ${x.siapa === 'aku' ? 'pencerita' : x.siapa || 'orangnya'} ${T.RASA[x.id].pilih}`)); if (T.RAMAI.test(kecil(tanpaUcapan(k.teks)))) L.push('minimal tiga orang'); return [...new Set(L)].join('; '); };
const daftar = (tempat) => { const ada = (p) => !p.tempat || !tempat || p.tempat.some((t) => tempat.includes(t)); return `KEADAAN: ${Object.entries(KEADAAN).filter(([, K]) => !tempat || !K.bisa || tempat.some((t) => K.bisa(t))).map(([id, K]) => `${id} (${K.guna})`).join('; ')}.\nPERBUATAN: ${PERBUATAN.filter(ada).map((p) => `${p.id} (${p.guna}${p.tempat && p.tempat.length < 4 ? '; hanya di ' + p.tempat.join(', ') : ''})`).join('; ')}; ${['kaget', 'pegang_kepala', 'pinggang', 'lipat', 'mikir', 'angkat_bahu', 'suruh', 'tutup_mulut', 'pegang', 'bawa', 'angkat_kaki'].join(', ')}.`; };
module.exports = { duaOrang, calonPerbuatan, calonKeadaan, WAJAH, perasaan, tanpaUcapan, rasakan, KEADAAN, PERBUATAN, PER, TAK_BISA, terjadi, pelaku, alur, waktuKata, sebut, lakukan, periksaKejadian, takBisa, bacaLihat, bidikanLihat, tampilKeadaan, tampilPerbuatan, daftar, wajib, uraiAku, HUJAN, LUAR, cuacaTampak };
