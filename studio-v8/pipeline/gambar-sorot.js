'use strict';
/**
 * Kartu gambar Sorot Misteri: pilihan pendek (dari penulis otomatis) -> arahan gambar ruangan utuh untuk mesin/senter-ruang.js.
 * Letak orang, kamera, dan sorot senter diambil dari 11 cerita yang sudah diterima pemilik, jadi penulis hanya memilih KARTU dan beberapa keterangan,
 * tidak pernah menulis angka letak. Kartu yang tidak dikenal, tidak cocok dengan kalimatnya, atau berulang diganti kode (otomatis()).
 *   menu()                       -> daftar kartu untuk permintaan ke Gemini
 *   susun(pilihan, kalimat, ops) -> { adegan, masalah, diganti }  satu gambar per kalimat, selalu lengkap dan sah
 */
const JAM = require('./jam-cerita');
const ORANG = ['aku', 'adik', 'ibu', 'kakak', 'bapak', 'anak', 'istri', 'nenek'];
const KECIL = ['adik', 'anak'];
/** Sebutan di naskah -> bentuk orang */
const SEBUT = [['adik', /\b(adik(ku|mu|nya)?|dek)\b/i], ['anak', /\b(anak(ku|mu|nya)?|si kecil|anak kita)\b/i], ['nenek', /\b(nenek(ku|nya)?|nek)\b/i], ['ibu', /\b(ibu(ku|mu|nya)?|bu|mama)\b/i], ['bapak', /\b(bapak(ku|mu|nya)?|ayah(ku|nya)?|suami(ku)?|kakek(ku)?|om|paman)\b/i], ['istri', /\b(istri(ku|nya)?)\b/i], ['kakak', /\b(kakak(ku|nya)?|kak|mbak|teman(ku)?|tante|bibi)\b/i]];
const siapaDi = (t) => SEBUT.filter((x) => x[1].test(String(t).replace(/^[A-Z]{3,12}\s*:\s*/, ''))).map((x) => x[0]);
const penutur = (t) => { const m = String(t).match(/^([A-Z]{3,12})\s*:/); return m ? { ADIK: 'adik', ANAK: 'anak', NENEK: 'nenek', IBU: 'ibu', BAPAK: 'bapak', AYAH: 'bapak', KAKEK: 'bapak', KAKAK: 'kakak', ISTRI: 'istri', TEMAN: 'kakak' }[m[1]] || 'bapak' : ''; };

/** Tempat yang bisa menjadi latar orang. y/s = letak kaki dan ukuran orang dewasa. */
const TEMPAT = {
  kamar: { latar: 'kamar', opsi: { pintu: 0, anak: 0 }, y: 1230, s: 1.33 },
  ruang_makan: { latar: 'ruang_makan', opsi: { jam: 9 }, y: 1300, s: 1.3 },
  dapur: { latar: 'dapur', opsi: {}, y: 1230, s: 1.3 },
  lorong: { latar: 'lorong', opsi: {}, y: 1340, s: 1.35 },
  lorong_gelap: { latar: 'lorong', opsi: { gelap: 1 }, y: 1340, s: 1.35 },
  lorong_kos: { latar: 'lorong_kos', opsi: {}, y: 1340, s: 1.35 },
  kamar_mandi: { latar: 'kamar_mandi', opsi: {}, y: 1300, s: 1.3 },
  tangga: { latar: 'tangga', opsi: {}, y: 1370, s: 1.33 },
  kantor: { latar: 'kantor', opsi: {}, y: 1290, s: 1.33 },
  mobil: { latar: 'mobil_samping', opsi: {}, y: 1300, s: 1.3, duduk: 1 },
  halaman: { latar: 'halaman', opsi: {}, y: 1330, s: 1.27 }
};
const tempatSah = (t) => (TEMPAT[t] ? t : 'kamar');
const UTUH = [[540, 690, 420], [540, 690, 430]];

const pg = (tp, isi, opsi, x = {}) => ({ gambar: 'panggung', o: { latar: TEMPAT[tp].latar, isi, opsi: { ...TEMPAT[tp].opsi, ...opsi } }, ...x });
const z = (cx, cy, a, b) => [[cx, cy, a], [cx, cy - 20, b]];
const DEKAT = (d) => [[1.0, 1.1], [1.15, 1.25], [1.4, 1.52]][d] || [1.0, 1.1];
/** Tempat orang bisa berdiri (di mobil orangnya duduk: kartu menyetir). */
const BERDIRI = Object.keys(TEMPAT).filter((x) => !TEMPAT[x].duduk);
/** Kartu. ket = kapan dipakai; isi = keterangan yang boleh diisi (daftar = pilihan sah, yang pertama bawaan); kata = kata yang harus ada di kalimat itu (atau kalimat sebelumnya) supaya kartunya cocok; dekat = boleh diulang lebih dekat. */
const KARTU = {
  wajah: { ket: 'satu orang dewasa dari samping, setengah badan: diam, mendengar, berpikir, menahan napas, tersenyum', isi: { siapa: ['aku', 'ibu', 'kakak', 'bapak', 'istri', 'nenek'], tempat: Object.keys(TEMPAT), mata: ['melek', 'terpejam', 'melirik'], senyum: [false, true] }, dekat: 2,
    buat(k) { const [a, b] = DEKAT(k.dekat), kiri = !['bapak', 'nenek'].includes(k.siapa) || k.siapa === 'bapak' ? 1 : 0; return pg(k.tempat, [{ siapa: k.siapa, x: kiri ? 600 : 480, y: { ibu: 2420, nenek: 2210, bapak: 2600, kakak: 2490, istri: 2450 }[k.siapa] || 2560, s: 3.1, pose: 'kaku', mata: { melek: 1, terpejam: 0, melirik: 2 }[k.mata], ...(k.senyum ? { senyum: 1 } : {}), ...(kiri ? { kiri: 1 } : {}) }], { ...(k.tempat === 'ruang_makan' ? { jendela: 0 } : {}) }, { kam: z(540, 900, a, b), sorot: [[540, 820, 390], [540, 810, 370]] }); } },
  hadap: { ket: 'wajah seseorang menatap lurus ke penonton: ucapan yang ganjil, senyum yang aneh, atau tatapan polos', isi: { siapa: ['adik', 'anak', 'nenek', 'ibu', 'kakak', 'bapak', 'istri'], raut: ['biasa', 'senyum', 'sedih', 'terpejam'] }, dekat: 2,
    buat(k) { const e = [[1, 1.12], [1.1, 1.22], [1.3, 1.5]][k.dekat]; return { gambar: 'hadap', o: { siapa: k.siapa, ...(k.raut === 'senyum' ? { senyum: 1 } : k.raut === 'sedih' ? { sedih: 1 } : k.raut === 'terpejam' ? { mata: 0 } : {}) }, kam: [[540, 850, e[0]], [540, 820, e[1]]] }; } },
  orang: { ket: 'satu orang seluruh badan di suatu tempat: berjalan, berdiri, membungkuk mengambil sesuatu', isi: { siapa: ORANG, tempat: BERDIRI, gerak: ['berdiri', 'jalan', 'membungkuk', 'mengulur'] },
    buat(k) { const T = TEMPAT[k.tempat], s = T.s * (KECIL.includes(k.siapa) ? 1.12 : 1), lr = /^lorong/.test(k.tempat), jl = k.gerak === 'jalan', x = lr ? 540 : jl ? 330 : 520; return pg(k.tempat, [{ siapa: k.siapa, x, y: lr && jl ? 1290 : T.y, s, pose: { jalan: 'jalan', membungkuk: 'menunduk', mengulur: 'mengulur' }[k.gerak] || 'berdiri', ...(jl ? { x2: lr ? 540 : 600, laju: 3.4, ...(lr ? { y2: 1400 } : {}) } : {}) }], {}, { sorot: lr ? [[540, 860, 400], [540, 900, 400]] : k.tempat === 'halaman' ? [[jl ? 440 : 520, 940, 410], [jl ? 600 : 520, 940, 410]] : k.tempat === 'ruang_makan' ? [[jl ? 380 : 520, 800, 410], [jl ? 580 : 520, 800, 410]] : [[jl ? 400 : 520, 720, 410], [jl ? 580 : 520, 720, 420]] }); } },
  sosok: { ket: 'sosok gelap tanpa wajah berdiri di suatu tempat (yang janggal, belum jelas siapa)', isi: { siapa: ORANG.filter((x) => x !== 'aku'), tempat: BERDIRI.filter((x) => x !== 'lorong_gelap') }, kata: /\b(dia|dia itu|sosok|ada yang|berdiri|seseorang|bayangan|yang di|dingin|kosong|tidak ada|duduk)\b/i, dekat: 1,
    buat(k) { const T = TEMPAT[k.tempat], lr = /^lorong/.test(k.tempat); return pg(k.tempat, [{ siapa: k.siapa, x: 540, y: lr ? 1040 : T.y, s: (lr ? 0.98 : T.s) * (KECIL.includes(k.siapa) ? 1.15 : 1), pose: 'miring', dia: 1, kiri: 1 }], {}, { kam: lr ? [[540, 860, 1.05 + k.dekat * 0.3], [540, 800, 1.45 + k.dekat * 0.3]] : [[540, 880, 1 + k.dekat * 0.2], [540, 800, 1.15 + k.dekat * 0.3]], sorot: lr ? [[540, 800, 300], [540, 780, 260]] : [[540, 780, 400], [540, 740, 360]] }); } },
  berdua: { ket: 'aku dan satu orang lain berdiri berhadapan, bicara atau bergandengan', isi: { siapa: ORANG.filter((x) => x !== 'aku'), tempat: ['kamar', 'ruang_makan', 'dapur', 'halaman'], senyum: [false, true] }, kata: /\b(kami|berdua|kubilang|bilang|katanya|tanya|kutanya|sama|menarik|kutarik|jawab|cerita|kasih|kuantar|antar)\b/i,
    buat(k) { const T = TEMPAT[k.tempat]; return pg(k.tempat, [{ siapa: 'aku', x: 310, y: T.y, s: T.s, pose: 'gandeng' }, { siapa: k.siapa, x: KECIL.includes(k.siapa) ? 740 : 785, y: T.y, s: T.s * (KECIL.includes(k.siapa) ? 1.12 : 1), pose: 'gandeng', kiri: 1, ...(k.senyum ? { senyum: 1 } : {}) }], {}, { sorot: k.tempat === 'halaman' ? [[540, 900, 440], [540, 900, 440]] : [[540, 760, 430], [540, 760, 440]] }); } },
  masak: { ket: 'seseorang memasak di dapur', isi: { siapa: ['ibu', 'nenek', 'istri', 'bapak', 'kakak', 'aku'], senyum: [false, true] }, kata: /\b(dapur|masak\w*|memasak|goreng\w*|menggoreng|kompor|wajan|air panas|merebus|panci|teh|kopi|sarapan|bikin\w*)\b/i,
    buat(k) { return pg('dapur', [{ prop: 'kompor', x: 800, y: 1240, s: 1.25 }, { siapa: k.siapa, x: 500, y: 1230, s: 1.33, pose: 'masak', ...(k.senyum ? { senyum: 1 } : {}) }], {}, { kam: [[560, 840, 1], [560, 800, 1.12]], sorot: [[560, 720, 390], [560, 700, 380]] }); } },
  setrika: { ket: 'ibu menyetrika baju di kamar', isi: { siapa: ['ibu', 'nenek', 'istri'] }, kata: /\b(setrika|menyetrika|baju|seragam|kemeja)\b/i,
    buat(k) { return pg('kamar', [{ prop: 'gantungan', x: 560, y: 400, s: 1.1 }, { prop: 'gantungan', x: 700, y: 400, s: 1.1 }, { siapa: k.siapa, x: 430, y: 1230, s: 1.33, pose: 'masak', senyum: 1 }, { prop: 'setrika', x: 620, y: 1300, s: 1.35 }], {}, { sorot: UTUH }); } },
  mengintip: { ket: 'aku mengintip atau menempelkan telinga di pintu kamar', isi: {}, kata: /\b(intip|mengintip|kuintip|celah|pintu|menempel\w*|kudengar|mendengar\w*|dengar|memanggil\w*|suara\w*)\b/i,
    buat() { return pg('kamar', [{ siapa: 'aku', x: 650, y: 1110, s: 1.33, pose: 'menempel' }], { pintu: 'buka' }, { kam: [[600, 820, 1], [660, 780, 1.16]], sorot: [[700, 700, 360], [740, 680, 340]] }); } },
  berbaring: { ket: 'seseorang berbaring di kasurnya, dilihat dekat', isi: { siapa: ['adik', 'anak', 'ibu', 'nenek', 'bapak', 'kakak', 'istri'], mata: ['terpejam', 'melek', 'melirik'] }, kata: /\b(\w*tidur\w*|kasur\w*|merem|bangun\w*|selimut\w*|rebah\w*|berbaring|sakit|jatuh\w*|menyuapi|\w*suap\w*|ditepuk|bantal\w*|ranjang|mimpi|ketiduran|napas\w*)\b/i, dekat: 2,
    buat(k) { const d = [{}, { kam: [[420, 850, 1.3], [380, 840, 1.5]], sorot: [[350, 830, 320], [330, 820, 300]] }, { kam: [[330, 840, 1.6], [320, 835, 1.9]], sorot: [[330, 810, 280], [330, 810, 265]] }][k.dekat]; return { gambar: 'di_kasur', o: { siapa: k.siapa, mata: { terpejam: 0, melek: 1, melirik: 2 }[k.mata] }, ...d }; } },
  kujaga: { ket: 'aku membungkuk di samping kasur seseorang: membetulkan selimut, memeriksa, membangunkan', isi: { siapa: ['adik', 'anak', 'ibu', 'nenek', 'bapak', 'istri'], mata: ['terpejam', 'melek'] }, kata: /\b(selimut\w*|kasur\w*|\w*tidur\w*|kubangunkan|bangunkan|kujaga|jaga\w*|kupegang|kusentuh|kubetulkan|sakit|jatuh\w*|menyuapi|gantian|muka|kubuka|merem)\b/i,
    buat(k) { return { gambar: 'di_kasur', o: { siapa: k.siapa, mata: k.mata === 'melek' ? 1 : 0, jaga: 'aku' }, kam: [[540, 870, 0.98], [520, 855, 1.06]] }; } },
  selimut: { ket: 'seseorang tertutup selimut seluruhnya di kasur, tidak kelihatan wajahnya', isi: { siapa: ['adik', 'anak', 'ibu', 'nenek', 'kakak', 'istri', 'bapak'] }, kata: /\b(selimut\w*|kasur\w*|\w*tidur\w*|menutup\w*|membelakangi)\b/i, dekat: 1,
    buat(k) { return { gambar: 'di_kasur', o: { siapa: k.siapa, tutup: 1 }, kam: k.dekat ? [[330, 840, 1.35], [320, 835, 1.6]] : [[470, 860, 1.05], [450, 850, 1.16]], sorot: k.dekat ? [[330, 800, 320], [320, 800, 280]] : [[400, 800, 400], [380, 800, 390]] }; } },
  aku_berbaring: { ket: 'aku berbaring di kasurku sendiri: tidak bisa tidur, terbangun, pura-pura tidur, menahan napas', isi: { mata: ['melek', 'terpejam', 'melirik'] }, kata: /\b(aku|ku\w+|mataku|napasku|\w*tidur\w*|kasur\w*|kebangun|terbangun|bangun|bantal\w*|merem|malam\w*|jam)\b/i, dekat: 1,
    buat(k) { const m = { melek: 1, terpejam: 0, melirik: 2 }[k.mata]; return { gambar: 'aku_rebah', o: { mata: m, ...(m ? {} : { tahan: 1 }) }, ...(k.dekat ? { kam: [[430, 960, 1.35], [420, 960, 1.55]], sorot: [[430, 960, 330], [425, 960, 290]] } : {}) }; } },
  di_telingaku: { ket: 'puncak: kepala gelap menunduk ke telingaku saat aku berbaring', isi: {}, kata: /\b(telinga\w*|berbisik|bisik\w*|napas\w*|di atasku|mendekat|dekat|menunduk)\b/i, puncak: 1, dekat: 1,
    buat(k) { return k.dekat ? { gambar: 'aku_rebah', o: { mata: 0, dia: 2, tahan: 1 }, kam: [[420, 900, 1.5], [400, 940, 1.85]], sorot: [[410, 900, 300], [400, 940, 250]] } : { gambar: 'aku_rebah', o: { mata: 0, dia: 1, tahan: 1 } }; } },
  kasur_sebelah: { ket: 'dua kasur dalam satu kamar: aku di depan, kasur lain di belakang (tidur, kosong, duduk = sosok gelap duduk, selimut)', isi: { isi: ['tidur', 'kosong', 'duduk', 'selimut'], siapa: ['adik', 'anak', 'kakak', 'ibu', 'nenek'] }, kata: /\b(sebelah\w*|kasur\w*|sekamar|kamar\w*|kosong|duduk|\w*tidur\w*|berderit|seberang)\b/i, dekat: 1,
    buat(k) { return { gambar: 'dua_kasur', o: { isi: { tidur: 'adik', kosong: 'kosong', duduk: 'duduk', selimut: 'tutup' }[k.isi], ...(k.siapa !== 'adik' ? { siapa: k.siapa } : {}), aku: k.isi === 'duduk' ? 2 : 1, ...(k.isi === 'duduk' && k.dekat ? { toleh: 1 } : {}) }, ...(k.dekat ? { kam: [[590, 800, 1.5], [590, 790, 1.8]], sorot: [[590, 830, 260], [590, 820, 230]] } : {}) }; } },
  turun_kasur: { ket: 'sepasang kaki gelap turun dari kasur ke lantai', isi: { gelap: [true, false] }, kata: /\b(turun|kaki\w*|langkah\w*|menapak|lantai|berjalan|jalan)\b/i,
    buat(k) { return { gambar: 'kaki_turun', o: k.gelap ? { dia: 1 } : {} }; } },
  di_samping_kasur: { ket: 'puncak: sosok gelap berdiri tepat di samping kasurku', isi: { siapa: ['adik', 'ibu', 'kakak', 'bapak', 'istri', 'nenek'] }, kata: /\b(samping\w*|sebelah\w*|berdiri|berhenti|mendekat|di depanku|menunggu)\b/i, puncak: 1,
    buat(k) { return { gambar: 'di_samping', o: k.siapa === 'adik' ? {} : { siapa: k.siapa } }; } },
  sosok_di_pintu: { ket: 'puncak: sosok gelap berdiri di ambang pintu kamar yang terbuka', isi: { siapa: ORANG.filter((x) => x !== 'aku') }, kata: /\b(pintu\w*|kamar\w*|memanggil|panggil|berdiri|ada yang|masuk|datang|suara\w*)\b|^[A-Z]{3,}:/, puncak: 1, dekat: 1,
    buat(k) { return pg('kamar', [{ siapa: k.siapa, x: 900, y: 1010, s: KECIL.includes(k.siapa) ? 1.2 : 1.0, pose: 'miring', dia: 1, kiri: 1 }], { pintu: 'buka' }, { kam: k.dekat ? [[840, 740, 2.0], [890, 700, 2.5]] : [[840, 740, 1.4], [890, 720, 1.9]], sorot: [[880, 720, 300], [892, 710, 250]] }); } },
  pintu: { ket: 'pintu kamar saja, terbuka ke gelap atau tertutup, tanpa orang', isi: { keadaan: ['terbuka', 'tertutup'] }, kata: /\b(pintu\w*|kamar\w*|ketuk\w*|mengetuk|diketuk|keluar|masuk|terbuka|terkunci|kukunci|dari dalam|dari luar)\b/i, dekat: 1,
    buat(k) { return pg('kamar', [], { pintu: k.keadaan === 'tertutup' ? 'tutup' : 'buka' }, { kam: k.dekat ? [[840, 740, 1.8], [890, 700, 2.2]] : [[840, 740, 1.3], [890, 700, 1.7]], sorot: [[880, 720, 300], [892, 700, 260]] }); } },
  di_pintu: { ket: 'seseorang yang dikenal (terang, bukan sosok gelap) berdiri di ambang pintu kamar: sembunyi, mengintip, memanggil, menunggu', isi: { siapa: ORANG.filter((x) => x !== 'aku'), senyum: [false, true] }, kata: /\b(pintu\w*|kamar\w*|\w*sembunyi\w*|mengintip|memanggil\w*|menunggu\w*|menjemput|membangunkan)\b/i, dekat: 1,
    buat(k) { return pg('kamar', [{ siapa: k.siapa, x: 880, y: 1010, s: KECIL.includes(k.siapa) ? 1.2 : k.siapa === 'bapak' ? 0.93 : 1.0, pose: 'berdiri', kiri: 1, ...(k.senyum ? { senyum: 1 } : {}) }], { pintu: 'buka' }, KECIL.includes(k.siapa) || k.siapa === 'nenek' ? { kam: k.dekat ? [[840, 740, 1.7], [870, 720, 1.95]] : [[760, 780, 1.15], [840, 740, 1.5]], sorot: [[870, 730, 330], [880, 720, 300]] } : { kam: k.dekat ? [[840, 660, 1.6], [870, 620, 1.85]] : [[760, 740, 1.15], [830, 690, 1.45]], sorot: [[870, 650, 350], [880, 630, 320]] }); } },
  bawah_pintu: { ket: 'pintu dari dalam kamar, bayangan dua kaki terlihat di celah bawahnya', isi: {}, kata: /\b(pintu\w*|depan kamar\w*|langkah\w*|berhenti|kaki\w*|celah|mengetuk|diketuk|ketuk\w*|dari luar|di luar)\b/i, dekat: 1,
    buat(k) { return { gambar: 'lubang_kunci', o: k.dekat ? { dia: 1 } : { dia: 1, datang: 1 }, kam: k.dekat ? [[540, 1100, 1.35], [540, 1080, 1.5]] : [[540, 1000, 1.0], [540, 1050, 1.1]], sorot: k.dekat ? [[540, 1330, 280], [580, 1000, 260]] : [[540, 1240, 330], [540, 1330, 300]] }; } },
  lubang_kunci: { ket: 'puncak: mulut yang bernapas menempel di lubang kunci pintu kamarku', isi: {}, kata: /\b(lubang kunci|pintu\w*|berbisik|bisik\w*|mulut\w*|memanggil)\b|^[A-Z]{3,}:/, puncak: 1, dekat: 1,
    buat(k) { return { gambar: 'lubang_kunci', o: { dia: 1, mulut: 1 }, kam: k.dekat ? [[604, 850, 2.2], [604, 842, 2.8]] : [[600, 900, 1.4], [604, 860, 1.9]], sorot: k.dekat ? [[604, 842, 180], [604, 838, 150]] : [[600, 850, 280], [604, 840, 210]] }; } },
  jendela: { ket: 'jendela kamar pada malam hari: tirai tertutup dengan bayangan di baliknya, tirai dibuka pelan, orang terlihat di luar, sosok gelap di luar, atau kosong', isi: { keadaan: ['tirai', 'dibuka', 'terlihat', 'sosok', 'kosong'], siapa: ['adik', 'anak', 'ibu', 'bapak', 'kakak', 'nenek', 'istri'], sedih: [false, true] }, kata: /\b(jendela\w*|kaca|gorden\w*|tirai\w*|di luar|luar|melambai|lambaian\w*|seberang|hujan\w*|gerimis|petir)\b/i, dekat: 1,
    buat(k) { const o = { tirai: { tirai: 0 }, dibuka: { buka: 1 }, terlihat: {}, sosok: { dia: 1 }, kosong: {} }[k.keadaan]; if (k.keadaan !== 'kosong') o.luar = k.siapa; if (k.hujan) o.hujan = 1; if (k.sedih && !['tirai', 'sosok'].includes(k.keadaan)) o.sedih = 1; return { gambar: 'jendela', o, ...(k.dekat ? { kam: [[540, 780, 1.3], [540, 750, 1.6]], sorot: [[540, 730, 330], [540, 730, 300]] } : {}) }; } },
  mengetuk: { ket: 'kepalan tangan seseorang mengetuk dinding atau pintu', isi: { siapa: ['ibu', 'aku', 'adik', 'nenek', 'bapak', 'kakak'] }, kata: /\b(ketuk\w*|mengetuk|diketuk|kuketuk)\b/i, dekat: 1,
    buat(k) { return { gambar: 'ketuk_dinding', o: { siapa: k.siapa, demo: k.dekat ? 0.5 : 0.7 }, ...(k.dekat ? { kam: [[520, 800, 1.25], [500, 790, 1.5]], sorot: [[520, 770, 300], [500, 770, 260]] } : {}) }; } },
  ketukan_dinding: { ket: 'dinding kamar bergetar karena diketuk dari sebelah, tangannya tidak kelihatan', isi: {}, kata: /\b(ketuk\w*|mengetuk|diketuk|dinding\w*|tembok\w*)\b/i,
    buat() { return { gambar: 'ketuk_dinding', o: { dari: 'dinding' }, sorot: [[560, 600, 400], [560, 600, 380]] }; } },
  jam: { ket: 'jam dinding dari dekat (isi angka jamnya)', isi: { pukul: [2, 1, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] }, kata: /\b(jam|pukul|tengah malam|malam\w*|pagi\w*|subuh|sore)\b/i,
    buat(k) { return pg('ruang_makan', [], { jam: k.pukul }, { kam: [[800, 450, 1.9], [845, 410, 2.4]], sorot: [[830, 430, 260], [850, 405, 220]] }); } },
  ponsel_pesan: { ket: 'layar ponsel dengan pesan yang terbaca ("dari" = pengirim; "pesan" = kata-kata pengirimnya, maksimal 9 kata; kosongkan bila isinya baru dibuka di kalimat berikutnya)', isi: { dari: 'teks', pesan: 'teks' }, kata: /\b(pesan\w*|ponsel\w*|kirim\w*|mengirim|chat|foto|dibalas|membalas|kubalas|kabar)\b/i, dekat: 1,
    buat(k) { return { gambar: 'ponsel_pesan', o: { dari: k.dari, ...(k.pesan ? { pesan: k.pesan } : { baru: 1 }) }, ...(k.dekat ? { kam: [[540, 935, 1.1], [540, 995, 1.3]] } : {}) }; } }, /* bawah layar ponsel tidak boleh masuk alas teks */
  ponsel_telepon: { ket: 'layar ponsel saat ditelepon (keadaan masuk = berdering, bicara = sedang tersambung)', isi: { dari: 'teks', keadaan: ['masuk', 'bicara'] }, kata: /\b(telepon\w*|menelepon|ditelepon|kutelepon|ponsel\w*|bergetar|berdering|diangkat|kuangkat|suaranya)\b|^[A-Z]{3,}:/i, dekat: 1,
    buat(k) { return { gambar: 'ponsel_pesan', o: { dari: k.dari, telepon: k.keadaan === 'bicara' ? 1 : 2 }, ...(k.dekat ? { kam: [[540, 940, 1.12], [540, 980, 1.25]] } : {}) }; } },
  lampu_padam: { ket: 'lampu kamar padam', isi: {}, kata: /\b(lampu\w*|gelap|mati lampu|padam|kumatikan|dimatikan)\b/i,
    buat() { return { gambar: 'bohlam', o: {} }; } },
  meja_makan: { ket: 'meja makan dengan 1, 2, atau 3 piring; orang: kosong, ibu berdiri menaruh, atau aku dan ibu duduk berdua', isi: { piring: [2, 1, 3], orang: ['kosong', 'ibu', 'berdua'] }, kata: /\b(meja|makan\w*|piring\w*|nasi\w*|lauk\w*|sarapan|telur\w*|sayur)\b/i,
    buat(k) { const X = k.piring === 1 ? [540] : k.piring === 2 ? [250, 830] : [250, 540, 830], isi = []; if (k.orang === 'berdua') isi.push({ prop: 'kursi', x: 60, y: 1300, s: 1.25 }, { prop: 'kursi', x: 1020, y: 1300, s: 1.25, kiri: 1 }); if (k.piring !== 2) isi.push({ prop: 'kursi_depan', x: 540, y: 1230, s: 1.15 }); if (k.orang === 'berdua') isi.push({ siapa: 'aku', x: 70, y: 1300, s: 1.25, pose: 'duduk' }, { siapa: 'ibu', x: 1010, y: 1300, s: 1.25, pose: 'duduk', kiri: 1 }); isi.push({ prop: 'meja', x: 540, y: 1300, s: 1 }, ...X.map((x) => ({ prop: 'piring', x, y: 1078, s: 1, isi: 1 }))); if (k.orang === 'ibu') isi.push({ siapa: 'ibu', x: 860, y: 1300, s: 1.3, pose: 'bawa', kiri: 1 }); return pg('ruang_makan', isi, {}, k.orang === 'kosong' ? { kam: [[540, 960, 1.1], [540, 1000, 1.4]], sorot: [[540, 1040, 380], [540, 1050, 320]] } : { kam: [[540, 900, 0.96], [540, 890, 1.02]], sorot: k.orang === 'ibu' ? [[800, 820, 400], [560, 960, 430]] : [[330, 900, 400], [720, 900, 420]] }); } },
  kursi: { ket: 'kursi kosong di meja makan, diam atau bergeser sendiri', isi: { gerak: ['diam', 'bergeser'] }, kata: /\b(kursi\w*|bergeser|duduk\w*|digeser)\b/i, dekat: 1,
    buat(k) { return pg('ruang_makan', [{ prop: 'kursi_depan', x: 540, y: 1230, s: 1.15, ...(k.gerak === 'bergeser' ? { geser: 46 } : {}) }, { prop: 'meja', x: 540, y: 1300, s: 1 }], { jam: 1, jendela: 0 }, k.dekat ? { kam: [[560, 960, 1.3], [560, 980, 1.5]], sorot: [[560, 980, 300], [560, 1000, 250]] } : { kam: [[540, 900, 1], [540, 920, 1.1]], sorot: [[540, 960, 330], [560, 980, 320]] }); } },
  piring: { ket: 'satu piring dari atas: penuh nasi dan telur, kosong bersih, atau berisi ayam', isi: { isi: ['penuh', 'kosong', 'ayam'] }, kata: /\b(piring\w*|nasi\w*|makan\w*|lauk\w*|telur\w*|ayam|habis|kosong|sarapan|sisa\w*|jatah\w*)\b/i, dekat: 1,
    buat(k) { const p = k.isi === 'kosong' ? 0 : k.isi === 'ayam' ? 'ayam' : 1; return { gambar: 'piring', o: { isi: p, ...(p ? { uap: 1 } : {}) }, ...(k.dekat ? { kam: [[540, 860, 1.4], [540, 850, 1.7]], sorot: [[540, 840, 330], [540, 840, 290]] } : {}) }; } },
  cangkir: { ket: 'cangkir kopi atau teh panas di meja dari dekat; satu atau dua cangkir', isi: { jumlah: [1, 2], uap: [true, false] }, kata: /\b(kopi\w*|teh\w*|cangkir\w*|gelas\w*|asapnya|mengepul|menyeruput|diminum|seduh\w*)\b/i, dekat: 1,
    buat(k) { return { gambar: 'cangkir', o: { ...(k.jumlah === 2 ? { dua: 1 } : {}), ...(k.uap ? {} : { dingin: 1 }) }, ...(k.dekat ? { kam: [[540, 850, 1.3], [540, 840, 1.55]], sorot: [[540, 830, 320], [540, 830, 290]] } : {}) }; } },
  tangan_makan: { ket: 'dua tangan seseorang di meja, satu memegang sendok (sisi tangan yang memegang)', isi: { siapa: ['bapak', 'ibu', 'nenek', 'kakak'], sisi: ['kanan', 'kiri'] }, kata: /\b(tangan\w*|sendok\w*|makan\w*|\w*suap\w*|\w*habis\w*)\b/i, dekat: 1,
    buat(k) { return { gambar: 'tangan_sendok', o: { sisi: k.sisi, ...(k.siapa !== 'bapak' ? { siapa: k.siapa } : {}) }, kam: k.dekat ? [[540, 880, 1.1], [540, 840, 1.35]] : [[540, 880, 0.95], [540, 840, 1.05]] }; } },
  punggung_makan: { ket: 'punggung seseorang yang duduk makan, diintip dari celah pintu', isi: { siapa: ['bapak', 'aku', 'kakak'] }, kata: /\b(punggung\w*|duduk\w*|makan\w*|kursi\w*|membelakangi)\b/i, dekat: 1,
    buat(k) { return { gambar: 'punggung', o: k.siapa === 'bapak' ? {} : { siapa: k.siapa }, ...(k.dekat ? { kam: [[560, 760, 1.25], [560, 700, 1.45]], sorot: [[560, 640, 320], [560, 620, 300]] } : {}) }; } },
  foto: { ket: 'foto lelaki dalam bingkai di dinding (orang yang sudah tidak ada)', isi: {}, kata: /\b(foto\w*|gambar\w*|bingkai|meninggal|almarhum\w*|tidak ada|sudah tiada|wajah\w*)\b/i,
    buat() { return pg('ruang_makan', [], {}, { kam: [[560, 470, 1.7], [560, 450, 2.1]], sorot: [[560, 450, 260], [560, 445, 240]] }); } },
  genggam: { ket: 'dua tangan bergenggaman di atas selimut', isi: { siapa: ['ibu', 'nenek', 'adik', 'anak', 'bapak', 'istri', 'kakak'] }, kata: /\b(tangan\w*|genggam\w*|kugenggam|kupegang|pegang\w*|jari\w*)\b/i, dekat: 1,
    buat(k) { return { gambar: 'tangan', o: { siapa: k.siapa }, ...(k.dekat ? { kam: [[540, 880, 1.35], [550, 865, 1.6]], sorot: [[540, 850, 300], [550, 850, 280]] } : {}) }; } },
  peluk_ibu: { ket: 'aku memeluk ibu', isi: {}, kata: /\b(peluk\w*|memeluk|kupeluk)\b/i, buat() { return { gambar: 'peluk', o: {} }; } },
  peluk_adik: { ket: 'ibu memeluk adik di depan rumah', isi: {}, kata: /\b(peluk\w*|memeluk)\b/i,
    buat() { return pg('halaman', [{ siapa: 'adik', x: 452, y: 1330, s: 1.35, pose: 'peluk', kiri: 1 }, { siapa: 'ibu', x: 300, y: 1330, s: 1.3, pose: 'peluk_anak' }], {}, { kam: [[440, 960, 1.1], [410, 960, 1.25]], sorot: [[390, 980, 370], [390, 980, 350]] }); } },
  gendong: { ket: 'aku menggendong anak menyusuri lorong', isi: {}, kata: /\b(gendong\w*|kugendong|menggendong)\b/i,
    buat() { return pg('lorong', [{ siapa: 'aku', x: 540, x2: 560, y: 1330, s: 1.35, pose: 'jalan', laju: 2.6, gendong: 'anak' }], {}, { sorot: [[580, 860, 410], [600, 860, 410]] }); } },
  tangan_di_leher: { ket: 'anak yang kugendong dari belakang, tangannya melingkar di leherku (biasa, wajahnya tersembunyi, atau makin kuat)', isi: { keadaan: ['biasa', 'sembunyi', 'kuat'] }, kata: /\b(leher\w*|melingkar|gendong\w*|kugendong|peluk\w*|bahu\w*|punggungku)\b/i, dekat: 1,
    buat(k) { return { gambar: 'peluk_leher', o: k.keadaan === 'biasa' ? {} : { sembunyi: 1, dingin: 1, ...(k.keadaan === 'kuat' ? { erat: 1 } : {}) }, ...(k.dekat ? { kam: [[520, 880, 1.35], [520, 880, 1.6]], sorot: [[540, 850, 340], [530, 870, 300]] } : {}) }; } },
  sofa: { ket: 'anak atau adik ketiduran di sofa', isi: { siapa: ['anak', 'adik'], arah: ['menghadap', 'membelakangi'] }, kata: /\b(sofa|ketiduran|\w*tidur\w*|ruang tengah|ruang tamu)\b/i, dekat: 1,
    buat(k) { return pg('ruang_makan', [{ prop: 'sofa', x: 540, y: 1200, s: 1.1 }, { rebah: 1, siapa: k.siapa, x: 330, y: 990, s: 0.95, ...(k.arah === 'membelakangi' ? { balik: 1 } : { mata: 0 }) }], { jam: 9 }, k.dekat ? { kam: [[400, 960, 1.7], [390, 960, 1.95]], sorot: [[360, 945, 250], [350, 940, 230]] } : { kam: [[520, 900, 1.05], [480, 920, 1.2]], sorot: [[460, 960, 390], [430, 960, 370]] }); } },
  kasur_kosong: { ket: 'kasur kosong: rapi (orangnya sudah tidak ada), biasa, atau melekuk seperti ada yang baru berbaring', isi: { keadaan: ['biasa', 'rapi', 'melekuk'] }, kata: /\b(kasur\w*|kamar\w*|kosong|meninggal|tidak ada|sudah tiada|ranjang|selimut\w*|bantal\w*|\w*tidur\w*|hangat)\b/i, dekat: 1,
    buat(k) { return { gambar: 'kasur_kosong', o: { pintu: 0, ...(k.keadaan === 'rapi' ? { rapi: 1 } : k.keadaan === 'melekuk' ? { lekuk: 1 } : {}) }, ...(k.dekat ? { kam: [[470, 900, 1.3], [460, 900, 1.7]], sorot: [[470, 900, 310], [465, 910, 250]] } : {}) }; } },
  tidur_berjejer: { ket: 'empat anak tidur berjejer di tikar dilihat dari atas; kelima = ada kepala gelap kelima di pinggir; hitung = tangan nenek menyentuh kepala satu-satu', isi: { keadaan: ['biasa', 'hitung', 'kelima'] }, kata: /\b(berjejer|tikar|sepupu\w*|kami tidur|satu-satu|menghitung|hitung\w*|pinggir)\b/i, dekat: 1,
    buat(k) { return k.keadaan === 'kelima' ? { gambar: 'berjejer', o: { lima: 1, melek: [4], lirik: 1 }, kam: k.dekat ? [[880, 760, 1.45], [900, 740, 1.7]] : [[620, 820, 1], [700, 800, 1.1]], sorot: k.dekat ? [[900, 670, 290], [920, 660, 260]] : [[600, 680, 380], [860, 680, 360]] } : { gambar: 'berjejer', o: k.keadaan === 'hitung' ? { hitung: 4, melek: [1, 2, 3, 4] } : { melek: [4] }, ...(k.dekat ? { kam: [[700, 760, 1.35], [720, 740, 1.55]], sorot: [[735, 680, 300], [735, 680, 280]] } : {}) }; } },
  motor_di_pagar: { ket: 'orang bermotor pakai helm berhenti di luar pagar rumah; membuka = pagarnya sedang dibuka', isi: { keadaan: ['menunggu', 'membuka', 'terbuka'] }, kata: /\b(motor\w*|pagar\w*|klakson\w*|ojek|helm\w*|depan rumah|pulang\w*)\b/i, dekat: 1,
    buat(k) { return { gambar: 'pagar', o: k.keadaan === 'membuka' ? { membuka: 1 } : k.keadaan === 'terbuka' ? { buka: 0.55 } : {}, ...(k.dekat ? { kam: [[540, 700, 1.3], [540, 620, 1.8]], sorot: [[540, 560, 330], [540, 460, 290]] } : {}) }; } },
  pagar_kosong: { ket: 'jalan depan rumah lewat pagar, tidak ada siapa-siapa', isi: {}, kata: /\b(pagar\w*|jalan\w*|depan rumah|di luar|kosong|sepi)\b/i, buat() { return { gambar: 'pagar', o: { motor: 0 } }; } },
  ujung_baju: { ket: 'tangan memegang ujung bajuku (pegang, menarik, tidak ada tangan, atau tangan gelap dari sisi lain)', isi: { keadaan: ['pegang', 'menarik', 'kosong', 'gelap'], siapa: ['adik', 'anak', 'nenek'] }, kata: /\b(baju\w*|pegang\w*|ditarik|menarik|tarik\w*|ujung|tangan\w*)\b/i, dekat: 1,
    buat(k) { return { gambar: 'ujung_baju', o: { ...(k.siapa !== 'adik' ? { siapa: k.siapa } : {}), ...{ pegang: {}, menarik: { tarik: 1 }, kosong: { kosong: 1 }, gelap: { balik: 1, dia: 1, tarik: 1 } }[k.keadaan] }, ...(k.dekat ? (k.keadaan === 'gelap' ? { kam: [[560, 860, 1.1], [600, 880, 1.5]], sorot: [[610, 840, 350], [630, 900, 290]] } : { kam: [[480, 880, 1.4], [460, 890, 1.7]], sorot: [[450, 880, 300], [440, 900, 270]] }) : {}) }; } },
  duduk_di_teras: { ket: 'seseorang duduk di teras rumah, malam', isi: { siapa: ['adik', 'anak', 'nenek', 'bapak', 'ibu', 'kakak'] }, kata: /\b(teras\w*|duduk\w*|depan rumah|halaman|pulang\w*|menunggu\w*)\b/i, dekat: 1,
    buat(k) { return pg('halaman', [{ siapa: k.siapa, x: 240, y: 1180, s: KECIL.includes(k.siapa) ? 1.5 : 1.2, pose: 'duduk' }], {}, k.dekat ? { kam: [[380, 980, 1.2], [320, 980, 1.45]], sorot: [[280, 1010, 330], [270, 1000, 300]] } : { kam: [[480, 900, 0.98], [420, 920, 1.08]], sorot: [[640, 980, 360], [330, 960, 360]] }); } },
  kursi_di_halaman: { ket: 'kursi kosong di halaman malam, diam atau bergeser sendiri', isi: { gerak: ['diam', 'bergeser'] }, kata: /\b(kursi\w*|halaman|bergeser|teras)\b/i,
    buat(k) { return pg('halaman', [{ prop: 'kursi', x: 640, y: 1330, s: 1.35, ...(k.gerak === 'bergeser' ? { geser: 80 } : {}) }], {}, { kam: [[600, 1000, 1.15], [660, 1020, 1.45]], sorot: [[640, 1130, 300], [700, 1130, 260]] }); } },
  // ---- tempat tambahan (25 Des 2026)
  kamar_mandi: { ket: 'bagian dalam kamar mandi: keran mengucur ke bak, sosok gelap berdiri di dekat bak, atau kosong dan keran menetes', isi: { isi: ['air', 'sosok', 'kosong'], siapa: ['kakak', 'adik', 'ibu', 'nenek', 'bapak', 'anak', 'istri'] }, kata: /\b(mandi\w*|air\w*|keran|bak|gayung|basah|menetes|di dalam|dari dalam)\b/i, dekat: 1, latarOrang: 1,
    buat(k) { return { gambar: 'kamar_mandi', o: { isi: k.isi, ...(k.isi === 'sosok' ? { siapa: k.siapa } : {}) }, ...(k.isi === 'sosok' ? { kam: k.dekat ? [[480, 820, 1.35], [450, 780, 1.6]] : [[560, 860, 1], [520, 820, 1.14]], sorot: k.dekat ? [[460, 760, 320], [440, 740, 290]] : [[600, 800, 400], [520, 780, 390]] } : k.dekat ? { kam: [[800, 800, 1.35], [830, 780, 1.6]], sorot: [[830, 760, 290], [836, 760, 260]] } : {}) }; } },
  pintu_kamar_mandi: { ket: 'pintu kamar mandi dari luar: tertutup, ada orang duduk menunggu di depannya, atau terbuka secelah dengan jari dari dalam', isi: { orang: ['kosong', 'menunggu', 'celah'], siapa: ['aku', 'ibu', 'bapak', 'adik', 'kakak', 'nenek', 'istri'] }, kata: /\b(mandi\w*|pintu\w*|menunggu\w*|di dalam|dari dalam|di luar|nyanyi\w*|ketuk\w*|diketuk|mengetuk)\b/i, dekat: 1, latarOrang: 1,
    buat(k) { const d = k.dekat; return { gambar: 'pintu_luar', o: k.orang === 'menunggu' ? { siapa: k.siapa } : k.orang === 'celah' ? { pintu: 'celah', jari: 1 } : {}, ...(k.orang === 'menunggu' ? { kam: [[620, 880, 1 + d * 0.15], [660, 880, 1.12 + d * 0.2]], sorot: [[640, 860, 420], [720, 900, 410]] } : k.orang === 'celah' ? { kam: d ? [[650, 640, 1.5], [680, 540, 2]] : [[560, 820, 1], [600, 720, 1.2]], sorot: d ? [[680, 560, 260], [690, 510, 220]] : [[600, 700, 380], [650, 600, 340]] } : d ? { kam: [[560, 760, 1.35], [580, 740, 1.6]], sorot: [[600, 720, 300], [640, 710, 260]] } : {}) }; } },
  pintu_kos: { ket: 'pintu kamar kos bernomor dari lorong; sandal = berapa pasang sandal di depannya (tidak, satu, dua)', isi: { sandal: ['satu', 'dua', 'tidak'] }, kata: /\b(kos\w*|pintu\w*|kamar\w*|sandal\w*|sebelah|tetangga|nomor)\b/i, dekat: 1,
    buat(k) { return { gambar: 'pintu_luar', o: { jenis: 'kos', sandal: { satu: 1, dua: 2 }[k.sandal] || 0 }, ...(k.dekat && k.sandal !== 'tidak' ? { kam: [[540, 1160, 1.3], [540, 1240, 1.6]], sorot: [[540, 1300, 330], [540, 1370, 270]] } : k.dekat ? { kam: [[540, 560, 1.4], [540, 420, 1.7]], sorot: [[540, 480, 320], [540, 330, 260]] } : k.sandal !== 'tidak' ? { kam: [[540, 940, 1], [540, 1000, 1.1]], sorot: [[540, 700, 380], [540, 1240, 370]] } : {}) }; } },
  tangga: { ket: 'tangga rumah dari bawah: kosong, sosok gelap berdiri di atas atau sudah di tengah, atau seseorang di bawah melihat ke atas', isi: { orang: ['kosong', 'sosok_atas', 'sosok_tengah', 'melihat'], siapa: ['ibu', 'aku', 'adik', 'kakak', 'bapak', 'nenek', 'anak', 'istri'] }, kata: /\b(tangga\w*|lantai (atas|bawah|dua)|di atas|ke atas|naik\w*|turun\w*|langkah\w*)\b/i, dekat: 1, latarOrang: 1,
    buat(k) { const d = k.dekat, sg = /^sosok/.test(k.orang), tg = k.orang === 'sosok_tengah', o = k.orang === 'kosong' ? {} : sg ? { siapa: k.siapa === 'aku' ? 'ibu' : k.siapa, di: tg ? 'tengah' : 'atas', dia: 1 } : { siapa: k.siapa, di: 'bawah' }; return { gambar: 'tangga', o, ...(tg ? { kam: d ? [[540, 700, 1.3], [540, 640, 1.6]] : [[540, 820, 1], [540, 720, 1.2]], sorot: d ? [[540, 640, 320], [540, 600, 290]] : [[540, 760, 400], [540, 660, 370]] } : sg ? { kam: d ? [[520, 480, 1.6], [510, 400, 2.1]] : [[540, 760, 1], [525, 560, 1.35]], sorot: d ? [[515, 380, 260], [510, 350, 220]] : [[540, 760, 380], [515, 390, 300]] } : k.orang === 'melihat' ? { kam: [[520, 880, 1 + d * 0.2], [500, 840, 1.1 + d * 0.25]], sorot: [[430, 860, 400], [440, 820, 390]] } : d ? { kam: [[540, 620, 1.3], [540, 520, 1.6]], sorot: [[540, 560, 330], [540, 440, 290]] } : {}) }; } },
  menyetir: { ket: 'seseorang menyetir mobil malam hari, dari samping; dia = true: sosok gelap duduk di belakangnya', isi: { siapa: ['aku', 'bapak', 'ibu', 'kakak', 'istri'], dia: [false, true], senyum: [false, true] }, kata: /\b(menyetir\w*|setir|mobil\w*|spion|jalan\w*|kursi\w*|sabuk|pulang\w*|sopir|klik)\b/i, dekat: 1,
    buat(k) { return { gambar: 'menyetir', o: { siapa: k.siapa, ...(k.dia ? { dia: 1 } : {}), ...(k.senyum ? { senyum: 1 } : {}) }, ...(k.dia ? { kam: k.dekat ? [[760, 700, 1.3], [800, 660, 1.6]] : [[620, 840, 1], [680, 780, 1.15]], sorot: k.dekat ? [[740, 640, 330], [780, 600, 300]] : [[600, 720, 420], [700, 660, 390]] } : k.dekat ? { kam: [[600, 720, 1.3], [620, 680, 1.55]], sorot: [[610, 660, 330], [620, 640, 300]] } : {}) }; } },
  spion: { ket: 'kaca spion dalam mobil dari dekat, memperlihatkan bangku belakang: kosong atau ada sosok gelap', isi: { isi: ['kosong', 'sosok'] }, kata: /\b(spion|kursi belakang|di belakang|belakang\w*|melirik|kulirik)\b/i, dekat: 1,
    buat(k) { return { gambar: 'spion', o: k.isi === 'sosok' ? { dia: 1 } : {}, ...(k.dekat ? { kam: [[540, 720, 1.2], [540, 700, 1.45]], sorot: [[540, 690, 350], [540, 690, 320]] } : {}) }; } },
  kursi_belakang: { ket: 'bangku mobil tanpa orang: kosong, sabuknya terpasang sendiri, sabuk kursi sebelah sopir terpasang sendiri (depan), atau sosok gelap duduk di sana', isi: { isi: ['kosong', 'sabuk', 'depan', 'sosok'] }, kata: /\b(kursi\w*|bangku|sabuk\w*|di belakang|di sebelahku|belakang\w*|klik|kosong|duduk\w*)\b/i, dekat: 1,
    buat(k) { const dp = k.isi === 'depan'; return { gambar: 'kursi_belakang', o: { ...(k.isi === 'sosok' ? { dia: 1 } : k.isi === 'kosong' ? {} : { isi: 'sabuk' }), ...(dp ? { depan: 1 } : {}) }, ...(k.dekat ? { kam: dp ? [[440, 1000, 1.4], [400, 1060, 1.8]] : k.isi === 'sosok' ? [[840, 780, 1.3], [850, 720, 1.6]] : k.isi === 'kosong' ? [[800, 840, 1.25], [830, 800, 1.45]] : [[760, 1000, 1.4], [700, 1060, 1.8]], sorot: dp ? [[420, 1040, 280], [380, 1090, 230]] : k.isi === 'sosok' ? [[850, 760, 330], [850, 720, 290]] : k.isi === 'kosong' ? [[800, 800, 350], [840, 780, 320]] : [[740, 1040, 290], [690, 1090, 240]] } : dp ? { sorot: [[540, 820, 410], [520, 860, 400]], kam: [[540, 860, 1], [530, 880, 1.14]] } : {}) }; } },
  jalan_malam: { ket: 'jalan malam yang sepi dilihat dari dalam mobil; sosok = ada yang berdiri di tengah jalan', isi: { cuaca: ['hujan', 'kering'], isi: ['kosong', 'sosok'] }, kata: /\b(jalan\w*|hujan\w*|sepi|mobil|gelap|menyetir|di depan|lampu\w*|kabut)\b/i, dekat: 1,
    buat(k) { return { gambar: 'jalan_malam', o: { ...(k.cuaca === 'kering' ? { hujan: 0 } : {}), ...(k.isi === 'sosok' ? { siapa: 'ibu' } : {}) }, ...(k.dekat ? { kam: [[560, 800, 1.3], [590, 780, 1.6]], sorot: [[580, 800, 330], [610, 790, 290]] } : {}) }; } },
  kantor: { ket: 'kantor malam hari waktu lembur: seseorang mengetik sendirian, kursinya kosong, atau sosok gelap di belakang meja-meja', isi: { isi: ['kerja', 'kosong', 'sosok'], siapa: ['aku', 'kakak', 'istri', 'bapak', 'ibu'] }, kata: /\b(kantor\w*|lembur\w*|kerja\w*|meja\w*|komputer|layar\w*|mengetik|kursi\w*|ketik\w*)\b/i, dekat: 1, latarOrang: 1,
    buat(k) { const sg = k.isi === 'sosok'; return { gambar: 'kantor', o: sg ? { isi: 'kosong', sosok: k.siapa === 'aku' ? 'kakak' : k.siapa } : { isi: k.isi, ...(k.isi === 'kerja' ? { siapa: k.siapa } : {}) }, ...(sg ? { kam: k.dekat ? [[400, 760, 1.5], [350, 700, 1.9]] : [[520, 840, 1], [440, 780, 1.2]], sorot: k.dekat ? [[360, 700, 290], [335, 680, 250]] : [[620, 860, 400], [370, 760, 360]] } : k.dekat ? { kam: [[520, 820, 1.35], [500, 800, 1.6]], sorot: [[470, 800, 320], [460, 790, 300]] } : {}) }; } },
  dapur_gelap: { ket: 'dapur gelap di malam hari: keran menetes, kulkas terbuka menyala, atau kosong; orang = siapa yang berdiri di sana, sosok = gelap tanpa wajah', isi: { isi: ['keran', 'kulkas', 'kosong'], orang: ['tidak', 'aku', 'sosok', 'ibu', 'bapak', 'nenek', 'adik'] }, kata: /\b(dapur|keran|kulkas|air|gelas|minum|haus|menetes|gelap)\b/i, dekat: 1,
    buat(k) { const sg = k.orang === 'sosok'; return { gambar: 'dapur_gelap', o: { isi: k.isi, ...(k.orang === 'tidak' ? {} : { siapa: sg ? 'ibu' : k.orang, ...(sg ? { dia: 1 } : {}) }) }, ...(k.dekat ? k.orang === 'tidak' ? { kam: [[780, 760, 1.35], [820, 730, 1.65]], sorot: [[820, 720, 300], [830, 710, 260]] } : { kam: [[460, 780, 1.3], [430, 740, 1.55]], sorot: [[450, 740, 330], [420, 720, 300]] } : {}) }; } }
};

// ---------------------------------------------------------------- daftar untuk penulis
const isiTeks = (k) => Object.entries(k.isi).map(([f, v]) => `${f}: ${Array.isArray(v) ? v.map(String).join('|') : v}`).concat(k.dekat ? [`dekat: 0..${k.dekat}`] : []).join('; ');
const menu = () => Object.entries(KARTU).map(([n, k]) => `- ${n}: ${k.ket}${isiTeks(k) ? ` {${isiTeks(k)}}` : ''}`).join('\n');

// ---------------------------------------------------------------- pemeriksa dan pengganti
const pukul = JAM.disebut;
const polos = (t) => String(t).replace(/^[A-Z]{3,12}\s*:\s*/, '');
const kataIsi = (t) => new Set(polos(t).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(' ').filter((w) => w.length > 2));
const nama = (o) => ({ aku: 'Aku', adik: 'Adik', ibu: 'Ibu', kakak: 'Kakak', bapak: 'Bapak', anak: 'Anak', istri: 'Istri', nenek: 'Nenek' }[o] || 'Ibu');
/** Teman digambar memakai bentuk kakak, tetapi namanya di layar ponsel tetap Teman. */
const namaDi = (o, kal) => (o === 'kakak' && kal.some((t) => /\bteman(ku|nya)?\b/i.test(t)) && !kal.some((t) => /\bkakak(ku)?\b/i.test(polos(t))) ? 'Teman' : nama(o));
// ---- layar ponsel mengikuti kata di ceritanya: pesan atau telepon
const PESAN = /\b(pesan(nya|ku)?|chat|sms|mengirim|mengirimi|kirim|kirimkan|dikirim|membalas|kubalas|dibalas)\b/i, TELEPON = /\b(telepon(nya)?|menelepon|ditelepon|kutelepon|kuangkat|diangkat|mengangkat|panggilan|tersambung)\b/i, BUNYI = /\b(ponsel\w*|hp|bergetar|berdering)\b/i;
/** 'pesan', 'telepon', atau '' bila ceritanya tidak menyebutnya. "Ponselku bergetar" ikut kalimat sesudahnya; ucapan bertitik dua ikut kalimat sebelumnya. */
function layarPonsel(kal, i) {
  const jenis = (t) => { const p = polos(t || '').search(PESAN), q = polos(t || '').search(TELEPON); return p < 0 && q < 0 ? '' : q < 0 || (p >= 0 && p < q) ? 'pesan' : 'telepon'; }, cari = (d) => d.map((x) => (i + x >= 0 ? jenis(kal[i + x]) : '')).find(Boolean) || '';
  if (penutur(kal[i])) return cari([-1, -2]); return jenis(kal[i]) || (BUNYI.test(polos(kal[i])) ? cari([1, 2]) || cari([-1, -2]) : cari([-1, 1, -2]));
}
/** Pengirim atau penelepon: orang yang pertama disebut di kalimat yang memuat pesan atau teleponnya. */
function pengirim(kal, i) {
  for (const d of [0, 1, -1, 2]) { const t = polos(kal[i + d] || ''); if (!PESAN.test(t) && !TELEPON.test(t)) continue; const o = SEBUT.map(([n, r]) => [t.search(r), n]).filter((x) => x[0] >= 0).sort((a, b) => a[0] - b[0])[0]; if (o) return o[1]; }
  return '';
}
/** Kalimat narator yang bukan isi pesan ("Ada pesan masuk dari nomor temanku"). */
const NARASI = /\b(pesan(nya|ku)?|nomor\w*|ponsel\w*|layar\w*|chat)\b|^(ada|padahal|terus|habis itu|katanya|isinya)\b/i, besar = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** Isi pesan menurut ceritanya: ucapan, kalimat "Katanya ...", atau bagian sesudah koma; '' bila kalimat itu belum menyebut isinya. */
function pesanDari(t) {
  const s = polos(t).replace(/[.!?…]+$/, ''), pot = (x) => besar(x.trim().split(/\s+/).slice(0, 11).join(' ')); if (penutur(t)) return pot(s); const k = s.match(/^(?:katanya|isinya|tulisnya|bunyinya|kata \w+),? (.+)$/i); if (k) return pot(k[1]);
  const i = s.search(/[,:]/); return i > 0 && i < s.length - 6 && PESAN.test(s.slice(0, i)) && !NARASI.test(s.slice(i + 1).trim()) ? pot(s.slice(i + 1)) : '';
}
const tanda = (p) => p.kartu + '|' + Object.keys((KARTU[p.kartu] || { isi: {} }).isi).map((f) => p[f]).join(',') + '|' + (p.dekat || 0);

/** Lengkapi dan rapikan satu pilihan: nilai di luar daftar diganti bawaan; orangnya mengikuti kalimat bila pilihannya tidak masuk akal. */
function rapikan(p, i, kal, ops) {
  const K = KARTU[p.kartu], h = { kartu: p.kartu, dekat: Math.max(0, Math.min(K.dekat || 0, Math.round(Number(p.dekat) || 0))) }, disebut = siapaDi(kal[i]), ucap = penutur(kal[i]), dekat = [ucap, ...disebut, ...(i ? [penutur(kal[i - 1]), ...siapaDi(kal[i - 1])] : []), ops.tokoh].filter(Boolean);
  for (const [f, v] of Object.entries(K.isi)) {
    if (f === 'tempat') h.tempat = v.includes(p.tempat) ? p.tempat : v.includes(ops.tempat) ? ops.tempat : v[0];
    else if (f === 'siapa') h.siapa = v.includes(p.siapa) ? p.siapa : v.includes('aku') && !disebut.length && /\b(aku|ku[a-z]{3,})\b/i.test(polos(kal[i])) ? 'aku' : dekat.find((x) => v.includes(x)) || v[0];
    else if (f === 'dari') { const d = String(p.dari || '').replace(/[^\p{L} ]/gu, '').trim(); h.dari = d && d.length <= 14 ? d.charAt(0).toUpperCase() + d.slice(1) : namaDi(pengirim(kal, i) || dekat.find((x) => x !== 'aku') || 'ibu', kal); }
    else if (f === 'pesan') { const d = String(p.pesan || '').replace(/[<>{}\[\]"]/g, '').replace(/[.]+$/, '').trim(), A = kataIsi(d), B = kataIsi(kal.slice(Math.max(0, i - 1), i + 2).join(' ')); let n = 0; A.forEach((w) => { if (B.has(w)) n++; }); const t = polos(kal[i]), isi = !ucap && !PESAN.test(t) && BUNYI.test(t); h.pesan = isi ? '' : d && !NARASI.test(d) && d.split(/\s+/).length <= 12 && d.length <= 70 && A.size && n / A.size >= 0.5 ? besar(d) : pesanDari(kal[i]) || (i ? '' : besar(d)); } /* baru bergetar: isinya belum dibuka */
    else if (f === 'pukul') h.pukul = ops.J ? ops.J[i] : pukul(kal[i]) || (v.includes(Number(p.pukul)) ? Number(p.pukul) : v[0]);
    else h[f] = v.includes(p[f]) ? p[f] : v[0];
  }
  if (h.kartu === 'jendela' && /\b(hujan|gerimis|petir)/i.test(kal[i]) && !/jendela|gorden|tirai|kaca/i.test(kal[i])) Object.assign(h, { keadaan: 'kosong', hujan: true });
  return h;
}
/** Orang yang menjadi pelaku kalimat pembuka ("Tiap malam, Ibu menaruh piring" = ibu; "kursi Nenek tidak boleh kosong" = tidak ada, kursinya yang digambar). */
function pelaku(t) {
  const s = polos(t).replace(/^[^,]{0,32},\s*/, '').replace(/^(aku|kami) (dan|sama|dengan) /i, '').replace(/^(suara|tangan|wajah|pelukan|masakan|kebiasaan) /i, ''), awal = s.split(/\s+/)[0]; return siapaDi(awal).slice(0, 1);
}
const MINUMAN = /\b(kopi\w*|teh|tehnya|cangkir\w*)\b/i, MAKANAN = /\b(piring\w*|nasi\w*|lauk\w*|sendok\w*|sarapan|makanan\w*)\b/i;
/** Kalimatnya tentang kopi atau teh, termasuk "Asapnya mengepul" sesudah kopinya disebut. */
const minuman = (kal, i) => !MAKANAN.test(kal[i]) && (MINUMAN.test(polos(kal[i])) || (/\b(asap\w*|mengepul|aroma\w*|bau\w*|uap\w*)\b/i.test(kal[i]) && kal.slice(Math.max(0, i - 3), i).some((t) => MINUMAN.test(t))));
/** Orang yang benar-benar kelihatan di kartu ini (bukan cuma disebut di keterangannya). */
const TETAP = { peluk_ibu: ['ibu'], peluk_adik: ['adik', 'ibu'], gendong: ['anak'], tangan_di_leher: ['anak'], motor_di_pagar: ['bapak'], foto: ['bapak'] }, KOSONG = { kantor: 'kosong', kamar_mandi: 'air', kasur_sebelah: 'kosong' };
function terlihat(p) {
  if (TETAP[p.kartu]) return TETAP[p.kartu]; if (p.kartu === 'kantor' && p.isi === 'sosok' && p.siapa === 'aku') return ['kakak']; if (p.kartu === 'meja_makan') return p.orang === 'kosong' ? [] : ['ibu']; if (p.kartu === 'dapur_gelap') return /tidak|sosok/.test(p.orang) ? [] : [p.orang];
  if (!p.siapa || (KOSONG[p.kartu] && [KOSONG[p.kartu], 'kosong'].includes(p.isi)) || (/^(tangga|pintu_kamar_mandi)$/.test(p.kartu) && /kosong|celah/.test(p.orang)) || (p.kartu === 'jendela' && /tirai|kosong/.test(p.keadaan))) return []; return [p.siapa];
}
const GELAP = (p) => /^(sosok|sosok_di_pintu|di_samping_kasur)$/.test(p.kartu) || p.isi === 'sosok' || p.keadaan === 'sosok' || /^sosok/.test(p.orang || '');
/** Kenapa kartu ini tidak cocok dengan kalimatnya ('' = cocok). Kata kuncinya boleh berasal dari tiga kalimat sebelumnya (adegan yang masih berlanjut). */
function janggal(p, i, kal) {
  const K = KARTU[p.kartu], t = kal[i], kini = [...siapaDi(t), penutur(t)].filter(Boolean), kata = (x) => K.kata.test(x) || K.kata.test(polos(x));
  if (K.kata && !kal.slice(Math.max(0, i - 3), i + 1).some(kata) && !(p.kartu === 'berdua' && kini.includes(p.siapa))) return `${p.kartu} tidak disebut di kalimatnya`;
  if (K.puncak && i < kal.length * 0.4) return `${p.kartu} terlalu awal`;
  const pj = /^ponsel_/.test(p.kartu) && layarPonsel(kal, i); if (pj && pj !== p.kartu.slice(7)) return `layar ponsel ${p.kartu.slice(7)}, padahal ceritanya ${pj}`;
  if (/^(piring|meja_makan)$/.test(p.kartu) && minuman(kal, i)) return 'kalimatnya tentang minuman, gambarnya piring';
  if (!i) { const o = pelaku(t); if (o.length && !terlihat(p).some((x) => o.includes(x))) return `pembuka tidak memperlihatkan ${o.join('/')}`; if (GELAP(p) && !/meninggal|almarhum|sudah tidak ada|bukan|ada yang|satu lagi|di luar/i.test(t)) return 'pembuka menampilkan sosok gelap'; }
  if (K.isi.siapa && p.siapa !== 'aku' && !K.latarOrang) { // orang di gambar = yang disebut kalimat ini; kalau tidak ada yang disebut, orang yang sudah dikenal di cerita
    if (kini.length && !kini.includes(p.siapa)) return `gambar ${p.siapa}, padahal kalimatnya tentang ${kini.join('/')}`;
    const S = new Set(); kal.slice(0, i + 2).forEach((x) => { siapaDi(x).forEach((y) => S.add(y)); if (penutur(x)) S.add(penutur(x)); }); if (!kini.length && S.size && !S.has(p.siapa)) return `gambar ${p.siapa}, padahal orang itu belum ada di cerita`;
  }
  if (p.kartu === 'orang' && p.siapa === 'aku' && kini.length && !/\b(aku|kami|ku\w+|\w+ku)\b/i.test(polos(t).replace(/\b(adik|ibu|kakak|bapak|ayah|anak|istri|nenek|suami|kakek|teman)ku\b/gi, ''))) return `kalimatnya tentang ${kini[0]}, gambarnya aku`;
  return '';
}

/** Kartu cadangan dari kata-kata kalimatnya; beberapa calon berurutan, dipakai yang pertama belum sama dengan gambar sebelumnya. */
function calon(i, kal, ops) {
  const t = kal[i], s = polos(t), lalu = i ? kal[i - 1] : '', u = penutur(t), S = siapaDi(t), akhir = i >= kal.length * 0.55, dia = u || S.find((x) => x !== 'aku') || '', org = dia || ops.tokoh || 'ibu', ada = (re) => re.test(s), tp = ops.tempat && TEMPAT[ops.tempat] ? ops.tempat : 'kamar', C = [], tambah = (kartu, x = {}) => C.push(kartu === 'orang' && !BERDIRI.includes(x.tempat) ? { kartu: 'menyetir', siapa: x.siapa } : { kartu, ...x });
  const telp = /\b(telepon\w*|menelepon|ditelepon|diangkat|kuangkat|ponsel\w*|suaranya)\b/i;
  if (u) { if (telp.test(polos(lalu)) || (i > 1 && telp.test(polos(kal[i - 2])))) { if (layarPonsel(kal, i) === 'pesan') tambah('ponsel_pesan', { dari: '', dekat: 1 }); else tambah('ponsel_telepon', { keadaan: 'bicara', dari: '', dekat: 1 }); } if (/jendela|kaca|gorden|tirai/i.test(lalu)) tambah('jendela', { keadaan: 'terlihat', siapa: u, dekat: 1 }); if (akhir && /pintu|kamar|dalam|luar|belakang|memanggil/i.test(lalu)) { tambah('sosok_di_pintu', { siapa: u }); tambah('lubang_kunci'); } if (KARTU.hadap.isi.siapa.includes(u)) { tambah('hadap', { siapa: u }); tambah('hadap', { siapa: u, dekat: 1 }); tambah('hadap', { siapa: u, dekat: 2 }); } }
  if (!i && dia && ada(/sembunyi|mengintip|memanggil|menunggu|pintu/i)) tambah('di_pintu', { siapa: dia });
  if (ada(/\b(telepon\w*|menelepon|ditelepon|bergetar|berdering)\b/i) && !(ada(/bergetar/i) && !ada(/ponsel|hp|telepon/i))) { if (layarPonsel(kal, i) === 'pesan') tambah('ponsel_pesan', { dari: '' }); else tambah('ponsel_telepon', { keadaan: 'masuk', dari: '' }); }
  if (ada(/\b(pesan\w*|kirim\w*|mengirim|chat)\b/i)) tambah('ponsel_pesan', { dari: '' }); if (minuman(kal, i)) tambah('cangkir', { jumlah: ada(/\b(dua|kedua|sepasang)\b/i) ? 2 : 1 });
  if (ada(/\b(hujan|gerimis)/i)) tambah(ops.tempat === 'mobil' ? 'jalan_malam' : 'jendela', { keadaan: 'kosong' });
  if (ada(/\b(klakson\w*|motor\w*|helm\w*)\b/i)) tambah('motor_di_pagar'); if (ada(/\bpagar\w*\b/i)) { tambah('motor_di_pagar', { keadaan: 'membuka' }); tambah('pagar_kosong'); }
  if (ada(/\b(jendela\w*|kaca|gorden\w*|tirai\w*)\b/i)) { tambah('jendela', { keadaan: akhir ? 'sosok' : 'tirai', siapa: org }); tambah('jendela', { keadaan: 'kosong' }); }
  if (ada(/\bketuk\w*|mengetuk|diketuk\b/i)) { if (ada(/dinding|tembok/i)) tambah('ketukan_dinding'); if (ada(/pintu/i)) tambah('bawah_pintu'); tambah('mengetuk', { siapa: org }); tambah('ketukan_dinding'); }
  if (ada(/mati lampu|lampu\w*.*(mati|padam)|padam|kumatikan|dimatikan/i)) tambah('lampu_padam');
  if (ada(/\bpeluk|memeluk|kupeluk/i) && org === 'ibu') tambah('peluk_ibu'); if (ada(/gendong/i)) tambah('gendong'); if (ada(/\bleher/i)) tambah('tangan_di_leher', { keadaan: akhir ? 'kuat' : 'biasa' });
  if (ada(/sendok|menyuap/i)) tambah('tangan_makan', { siapa: org }); if (ada(/\bkursi/i)) tambah('kursi', { gerak: ada(/bergeser|bergerak/i) ? 'bergeser' : 'diam' });
  if (ada(/\b(piring\w*|nasi\w*|lauk\w*|telur\w*)\b/i)) { tambah('piring', { isi: ada(/kosong|habis|bersih/i) ? 'kosong' : 'penuh' }); tambah('meja_makan', { piring: ada(/tiga/i) ? 3 : ada(/satu|sepiring/i) ? 1 : 2 }); }
  if (ada(/\b(masak\w*|memasak|goreng\w*|menggoreng|kompor|merebus|bikin (teh|kopi|sarapan))\b/i)) tambah('masak', { siapa: S.length ? org : /\baku|ku\w+/i.test(s) ? 'aku' : org });
  if (ada(/kamar mandi|\bmandi|keran|gayung/i)) { if (akhir && ada(/di dalam|dari dalam|ada yang/i)) tambah('pintu_kamar_mandi', { orang: 'celah' }); tambah('kamar_mandi', { isi: ada(/menetes|berhenti|mati/i) ? 'kosong' : 'air' }); tambah('pintu_kamar_mandi', { orang: ada(/menunggu|kutunggu/i) ? 'menunggu' : 'kosong' }); }
  if (ada(/\btangga\w*|lantai (atas|dua)/i)) { tambah('tangga', { orang: akhir && ada(/ada yang|dia|berdiri|sosok/i) ? 'sosok_atas' : 'kosong', siapa: org }); tambah('tangga', { orang: 'melihat', siapa: 'aku' }); }
  if (ada(/\bspion/i)) tambah('spion', { isi: akhir && ada(/ada yang|dia|duduk/i) ? 'sosok' : 'kosong' }); if (ada(/\bsabuk|kursi belakang|bangku belakang/i)) tambah('kursi_belakang', { isi: ada(/sabuk/i) ? 'sabuk' : 'kosong' });
  if (ada(/menyetir|setir|\bmobil\w*/i)) { tambah('menyetir', { siapa: dia || 'aku' }); tambah('jalan_malam'); } if (ops.tempat === 'mobil' && ada(/\b(jalan\w*|hujan|sepi)\b/i)) tambah('jalan_malam', { cuaca: ada(/hujan/i) ? 'hujan' : 'kering' });
  if (ada(/kantor|lembur|komputer|mengetik|meja kerja/i)) { tambah('kantor', { isi: akhir && ada(/ada yang|dia|berdiri|sosok/i) ? 'sosok' : 'kerja', siapa: 'aku' }); tambah('kantor', { isi: 'kosong' }); }
  if (ada(/\bkos\b|sandal/i)) tambah('pintu_kos', { sandal: ada(/dua (pasang|sandal)|sepasang lagi/i) ? 'dua' : ada(/sandal/i) ? 'satu' : 'tidak' }); if (ada(/kulkas/i)) tambah('dapur_gelap', { isi: 'kulkas' }); if (ada(/keran|menetes|dapur/i) && !ada(/masak/i) && ops.tempat !== 'kamar_mandi') tambah('dapur_gelap', { isi: ada(/keran|menetes|air/i) ? 'keran' : 'kosong' });
  if (ada(/setrika/i)) tambah('setrika', { siapa: org }); if (ada(/\bsofa\b/i)) tambah('sofa', { siapa: org }); if (ada(/berjejer|menghitung/i)) tambah('tidur_berjejer', { keadaan: ada(/hitung/i) ? 'hitung' : 'biasa' });
  if (ada(/ujung baju|bajuku/i)) tambah('ujung_baju', { keadaan: ada(/tarik/i) ? 'menarik' : 'pegang', siapa: org });
  if (akhir && ada(/telinga|berbisik|bisik/i)) { tambah('di_telingaku'); tambah('lubang_kunci'); } if (akhir && ada(/samping|sebelahku|di depanku/i)) tambah('di_samping_kasur', { siapa: org });
  if (ada(/meninggal|almarhum|sudah tidak ada|sudah tiada/i)) { if (dia === 'bapak' || (!dia && ops.tokoh === 'bapak')) tambah('foto'); tambah('kasur_kosong', { keadaan: 'rapi' }); }
  if (ada(/\b(langkah\w*|kaki\w*)\b/i)) { tambah('bawah_pintu'); tambah('turun_kasur'); } if (ada(/intip|celah|kudengar/i)) tambah('mengintip');
  if (ada(/\b(tidur\w*|kasur\w*|selimut\w*|merem|kebangun|terbangun|bantal\w*)\b/i)) { if (dia) { tambah('berbaring', { siapa: dia, mata: ada(/bangun|melek|belum/i) ? 'melek' : 'terpejam' }); tambah('kasur_sebelah', { isi: ada(/kosong/i) ? 'kosong' : 'tidur', siapa: dia }); } tambah('aku_berbaring', { mata: ada(/pura|merem|kututup|tidur lagi/i) ? 'terpejam' : 'melek' }); if (ada(/kosong/i)) tambah('kasur_kosong'); }
  if (ada(/\bpintu\w*|\bkamar\w*/i)) { tambah('pintu', { keadaan: ada(/tutup|kunci/i) ? 'tertutup' : 'terbuka' }); if (/\baku|ku\w+/i.test(s)) tambah('mengintip'); }
  if (ada(/\b(tangan\w*|pegang\w*|kupegang|genggam\w*|jari\w*)\b/i)) tambah('genggam', { siapa: org }); if (ada(/\bfoto\w*/i)) tambah('foto');
  if (ada(/\bteras|duduk di depan/i) && dia) tambah('duduk_di_teras', { siapa: dia }); if (pukul(s) || ada(/tengah malam/i)) tambah('jam');
  if (dia) { if (ada(/\b(kubilang|bilang|katanya|tanya|kami|berdua)\b/i)) tambah('berdua', { siapa: dia, tempat: tp }); if (KARTU.wajah.isi.siapa.includes(dia)) tambah('wajah', { siapa: dia, tempat: tp, senyum: ada(/senyum|ketawa|tertawa/i) }); else tambah('hadap', { siapa: dia, raut: ada(/senyum|ketawa|tertawa/i) ? 'senyum' : ada(/nangis|sedih/i) ? 'sedih' : 'biasa' }); tambah('orang', { siapa: dia, tempat: tp, gerak: ada(/jalan|pergi|datang|pulang|masuk|keluar/i) ? 'jalan' : 'berdiri' }); }
  if (akhir && !dia && ada(/\b(dia|ada yang|suara\w*)\b/i)) tambah('sosok_di_pintu', { siapa: org });
  if (ada(/\b(jalan|keluar|masuk|lari|pergi|pulang|turun|mundur|naik|ke )/i)) tambah('orang', { siapa: 'aku', tempat: tp, gerak: 'jalan' });
  tambah('wajah', { siapa: 'aku', tempat: tp }); tambah('wajah', { siapa: 'aku', tempat: tp, dekat: 1, mata: 'melirik' }); tambah('orang', { siapa: 'aku', tempat: tp, gerak: 'berdiri' }); tambah('wajah', { siapa: 'aku', tempat: tp, dekat: 2 }); tambah('orang', { siapa: 'aku', tempat: 'lorong', gerak: 'jalan' });
  return C;
}

/** Cahaya: hangat di awal, dingin sesudahnya, merah hanya di puncak (paling banyak 4, tidak sebelum 45% cerita). Kalimat terakhir selalu merah atau hangat pilihan penulis. */
function cahaya(pilihan, n) {
  let m = 0; const h = pilihan.map((p, i) => { let c = ['hangat', 'dingin', 'merah'].includes(p.cahaya) ? p.cahaya : ''; if (c === 'merah' && i < n * 0.45) c = 'dingin'; if (!c) c = i < Math.max(3, Math.round(n * 0.3)) ? 'hangat' : KARTU[p.kartu].puncak && i > n * 0.6 ? 'merah' : 'dingin'; return c; });
  for (let i = n - 1; i >= 0; i--) if (h[i] === 'merah' && ++m > 4) h[i] = 'dingin';
  if (!h.includes('merah')) h[n - 1] = 'merah'; if (h.every((c) => c !== 'hangat')) { h[0] = 'hangat'; if (n > 2) h[1] = 'hangat'; }
  return h;
}

/** Pilihan yang hampir benar dibetulkan, bukan dibuang: layar ponsel yang tertukar, dan kursi atau meja di kantor. */
function sesuaikan(p, i, kal, ops) {
  if (/^ponsel_/.test(p.kartu)) { const j = layarPonsel(kal, i); if (j && j !== p.kartu.slice(7)) return { ...p, kartu: 'ponsel_' + j, ...(j === 'telepon' ? { keadaan: penutur(kal[i]) || /\b(diangkat|kuangkat|mengangkat|suara\w*|kata\w*|bilang)\b/i.test(kal[i]) ? 'bicara' : 'masuk' } : {}) }; }
  if (/^(kursi|meja_makan)$/.test(p.kartu)) { const di = kal.slice(0, i + 1).reverse().map((t) => (String(t).toLowerCase().match(/\b(rumah|pulang|kasur|meja makan|kantor|lembur)/g) || []).pop()).map((x) => (x ? (/kantor|lembur/.test(x) ? 'kantor' : 'rumah') : '')).find(Boolean); if (di === 'kantor' || (!di && ops.tempat === 'kantor')) return { ...p, kartu: 'kantor', isi: 'kosong' }; }
  return { ...p };
}

/**
 * pilihan = daftar dari penulis (boleh kurang, rusak, atau kosong); kalimat = teks naskah; ops = { tempat, tokoh, jam } (jam: lihat jam-cerita.js; semua jam dinding diatur dari kalimatnya, bukan dari kartu).
 * Kembali { adegan (siap dipakai naskah-manual.dariTeks), pilihan, diganti: ['3: alasan', …] }.
 */
function susun(pilihan, kalimat, ops = {}) {
  ops = { ...ops, J: JAM.jam(kalimat, ops.jam) }; const P = Array.isArray(pilihan) ? pilihan : [], hasil = [], diganti = []; let akuWajah = 0;
  const deret = (k) => { let n = 0; for (let j = hasil.length - 1; j >= 0 && hasil[j].kartu === k; j--) n++; return n; };
  const boleh = (p, i) => { if (hasil.some((q, j) => j >= i - 1 && tanda(q) === tanda(p))) return 'gambar sama berturut-turut'; if (deret(p.kartu) >= 3) return 'kartu yang sama lebih dari tiga kali berturut-turut'; if (p.kartu === 'wajah' && p.siapa === 'aku' && akuWajah >= 6) return 'wajah aku terlalu sering'; return ''; };
  kalimat.forEach((t, i) => {
    let q = P[i] && typeof P[i] === 'object' && KARTU[P[i].kartu] ? sesuaikan(P[i], i, kalimat, ops) : null, sebab = q ? '' : 'tidak ada kartu yang sah';
    if (q) { let r = rapikan(q, i, kalimat, ops); sebab = janggal(r, i, kalimat); if (!sebab) { sebab = boleh(r, i); while (sebab === 'gambar sama berturut-turut' && r.dekat < (KARTU[r.kartu].dekat || 0)) { r = { ...r, dekat: r.dekat + 1 }; sebab = boleh(r, i); } } q = { ...r, cahaya: q.cahaya, kedip: q.kedip === true }; }
    if (sebab) { const lama = P[i]; diganti.push(`${i + 1}: ${sebab}`); q = calon(i, kalimat, ops).map((c) => ({ ...rapikan(c, i, kalimat, ops) })).find((c) => !janggal(c, i, kalimat) && !boleh(c, i)) || calon(i, kalimat, ops).map((c) => rapikan(c, i, kalimat, ops)).find((c) => !boleh(c, i)) || rapikan({ kartu: 'wajah', siapa: 'aku', dekat: i % 3 }, i, kalimat, ops); q.cahaya = lama && lama.cahaya; }
    if (q.kartu === 'wajah' && q.siapa === 'aku') akuWajah++; hasil.push(q);
  });
  const c = cahaya(hasil, kalimat.length); let kedip = 0;
  const adegan = hasil.map((p, i) => { const { gambar, o, ...sisa } = KARTU[p.kartu].buat(p), kd = c[i] === 'merah' && (p.kedip || (KARTU[p.kartu].puncak && !kedip)) && kedip < 2; if (kd) kedip++; return { gambar, cahaya: c[i], o, ...sisa, ...(kd ? { kedip: true } : {}) }; });
  JAM.pasang(adegan, kalimat, ops.jam); return { adegan, pilihan: hasil, diganti };
}
module.exports = { layarPonsel, terlihat, KARTU, TEMPAT, ORANG, menu, susun, calon, siapaDi, penutur, polos, tanda, pukul };
