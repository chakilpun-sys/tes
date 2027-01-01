'use strict';
/**
 * Penulis otomatis Sorot Misteri. Hasilnya berbentuk sama dengan cerita stok: teks satu kalimat per paragraf + arahan gambar per kalimat,
 * jadi diproduksi lewat jalur yang sama (naskah-manual.dariTeks) dan contoh yang ditiru mutunya adalah cerita stok itu sendiri.
 *   tulisSolo({ ide, tayang, buat, log })   -> { jenis:'solo', bagian: [satu], panggilan }        3 sampai 6 panggilan Gemini teks
 *   tulisSeries({ ide, tayang, buat, log }) -> { jenis:'series', nama, bagian: [tiga], panggilan } 7 sampai 9 panggilan untuk tiga video
 * Tiap bagian = { judul, judulVideo, caption, tagar, teks, adegan, catatan }. Series: akhir ditentukan dulu, tiga naskah ditulis dan diperiksa sekaligus.
 * Naskah yang masih melanggar syarat wajib menggagalkan job dengan pesan jelas; tidak pernah jatuh ke penulis lama.
 * Naskah yang mutunya masih lemah (mutu-cerita.js, atau nilai di bawah AMBANG) diberi catatan "sisa:", jadi Worker menahan videonya untuk ditonton dulu.
 */
const fs = require('fs'), T = require('./topik-sorot'), G = require('./gambar-sorot'), TP = require('./tempat-sorot'), JAM = require('./jam-cerita'), M = require('./mutu-cerita');
const kata = (s) => String(s || '').trim().split(/\s+/).filter(Boolean), polos = G.polos;
const TAGAR = ['sorotmisteri', 'ceritahoror', 'ceritaseram', 'horor', 'ceritamalam'];
const BATAS = { kalimat: [15, 24], kata: [88, 128], detik: [60, 88], kalimatMaks: 14 };
/** Nilai terendah dari penilai yang masih diterima (0 sampai 10). Di bawahnya: diperbaiki sekali, dinilai ulang, lalu ditahan bila tetap rendah. */
const AMBANG = { solo: { paham: 7, peduli: 6, seram: 6, akhir: 7 }, series: { sambung: 7, paham: 7, seram: 7, baru: 7, akhir: 8 } };
const SEBUT = { adik: 'adikku', anak: 'anakku', ibu: 'ibu', bapak: 'bapak', nenek: 'nenek', kakak: 'kakakku', istri: 'istriku', teman: 'temanku' };

// ---------------------------------------------------------------- merapikan jawaban
const SATUAN = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas', 'dua belas'];
/** Satu entri jawaban -> satu atau lebih kalimat siap pakai (tanda baca, label ucapan, angka kecil). */
function rapikanKalimat(mentah) {
  const hasil = [];
  for (const x of Array.isArray(mentah) ? mentah : []) {
    let s = String(typeof x === 'string' ? x : (x && (x.teks || x.kalimat)) || '').replace(/[“”"«»*_`]/g, '').replace(/\s*[—–]\s*/g, ', ').replace(/!+/g, '.').replace(/\.{2,}|…/g, '.').replace(/\s+/g, ' ').replace(/^\d+[.)]\s*/, '').trim(); if (!s) continue;
    s = s.replace(/tel(?:pon|fon|epun|efon)(?![a-z])/gi, 'telepon').replace(/(?<![\w.,])(\d{1,2})(?![\w]|[.,]\d)/g, (m, d) => SATUAN[Number(d)] || m);
    const u = s.match(/^([\p{L}]{3,12})\s*:\s*(.+)$/u);
    if (u) { const isi = u[2].replace(/([.?])\s+(\p{Lu})/gu, (m, t, h) => (t === '?' ? '? ' : ', ') + h.toLowerCase()); s = `${u[1].toUpperCase()}: ${isi.charAt(0).toUpperCase() + isi.slice(1)}`; if (!/[.?]$/.test(s)) s += '.'; hasil.push(s); continue; }
    s.split(/(?<=[.?])\s+(?=\p{Lu})/u).forEach((k) => { k = k.trim(); if (!k) return; k = k.charAt(0).toUpperCase() + k.slice(1); hasil.push(/[.?]$/.test(k) ? k : k.replace(/[,;:]$/, '') + '.'); });
  }
  return hasil;
}
const rapikanJudul = (s) => { const w = kata(String(s || '').replace(/[^\p{L}\p{N} ]/gu, ' ')); return w.map((x) => x.charAt(0).toUpperCase() + x.slice(1)).join(' '); };
const rapikanCaption = (s) => { const c = String(s || '').replace(/[“”"<>#]/g, '').replace(/!+/g, '.').replace(/\s+/g, ' ').trim(); return c && !/[.?]$/.test(c) ? c + '.' : c; };

/** Perkiraan lama video: laju narator terukur 2,15 kata/dtk + jeda antar kalimat + penutup. */
function perkiraanDetik(kalimat) { const S = require('./suara-senter'), k = kalimat.map((t) => ({ teks: polos(t), ...(G.penutur(t) ? { tokoh: G.penutur(t) } : {}) })); return kata(kalimat.map(polos).join(' ')).length / 2.15 + S.rencanaCelah(k).reduce((a, b) => a + b, 0) + 3.6; }

// ---------------------------------------------------------------- pemeriksa (kode, tanpa Gemini)
const RASA = /(?<![a-z])(ketakutan|menakutkan|panik|gemetar|ngeri|cemas|tegang|merinding|gelisah|kaget|terkejut|khawatir|seram|mencekam|misterius)(?![a-z])/i;
const PUITIS = /(?<![a-z])(membekukan|pekat|merayap|menyelimuti|mistis|kelam|suram|semerbak|rintihan|anyir|lirih|temaram|gulita|meremang|mencengkeram|legam|hampa|menjalar|bergema|bagaikan|laksana|ibarat|sosok (gelap|hitam|misterius))(?![a-z])/i;
/** benda yang tidak ada gambarnya: boleh disebut sekali, tidak boleh jadi inti cerita */
const TAK_TERGAMBAR = /(?<![a-z])(lemari|cermin|boneka|mainan|sepeda|kucing|anjing|ayam jago|payung|televisi|tv|radio|sumur|kolam|sungai|sawah|hutan|buku|sepatu|topi|kacamata|kipas|laptop|kamera|cctv|kalung|cincin|gelang|lift|pasar|sekolah|rumah sakit|kereta|bus|kapal)(ku|mu|nya)?(?![a-z])/gi;
const JELAS = /(?<![a-z])(ternyata (dia|itu) (adalah|memang)|berarti selama ini|jadi selama ini|sejak saat itu|sampai sekarang aku|begitulah|itulah)(?![a-z])/i;
/** sebutan yang punya suara dan gambar */
const SUARA = new Set(['ADIK', 'ANAK', 'IBU', 'BAPAK', 'AYAH', 'NENEK', 'KAKEK', 'KAKAK', 'ISTRI', 'TEMAN']);
const UMUM = new Set('yang dan terus tapi jadi padahal lagi sudah belum tidak bukan ada aku dia itu ini dari sampai waktu habis satu dua tiga masih cuma juga sama kalau mau malam tiap selalu pelan sekali semua biar buat supaya untuk dengan'.split(' '));
const akar = (t) => new Set(polos(t).toLowerCase().replace(/[^a-z ]+/g, ' ').split(' ').filter((w) => w.length > 2 && !UMUM.has(w)).map((w) => w.replace(/^(meng|mem|men|me|ber|ter|di|ke|ku)(?=[a-z]{4})/, '').replace(/(nya|ku|mu|kan|an|i)$/, '').slice(0, 5)));
const samaIsi = (a, b) => { let n = 0; const B = new Set(b.flatMap((t) => [...akar(t)])); new Set(a.flatMap((t) => [...akar(t)])).forEach((w) => { if (B.has(w)) n++; }); return n; };

/**
 * Kembali { wajib: [], ringan: [], mutu: [] }. wajib = tidak boleh diproduksi; mutu = ditahan bila tetap tersisa; ringan = diperbaiki bila sempat.
 * ops: { tokoh, ke, dari, lalu: kalimat bagian sebelumnya }
 */
function periksa(n, ops = {}) {
  const w = [], r = [], K = n.kalimat, semua = K.map(polos).join(' '), jml = kata(semua).length, dtk = perkiraanDetik(K), L = String(ops.tokoh || '').toUpperCase();
  if (K.length < BATAS.kalimat[0] || K.length > BATAS.kalimat[1]) w.push(`jumlah kalimat ${K.length}, harus ${BATAS.kalimat[0]} sampai ${BATAS.kalimat[1]} (sasaran 17 sampai 21)`);
  if (jml < BATAS.kata[0] || jml > BATAS.kata[1]) w.push(`jumlah kata ${jml}, harus ${BATAS.kata[0]} sampai ${BATAS.kata[1]} (sasaran 98 sampai 115)`); else if (dtk < BATAS.detik[0] || dtk > BATAS.detik[1]) w.push(`perkiraan lama video ${Math.round(dtk)} detik, harus ${BATAS.detik[0]} sampai ${BATAS.detik[1]}: ${dtk > BATAS.detik[1] ? 'kurangi' : 'tambah'} satu atau dua kalimat`);
  const lr = T.larangan([n.judul, n.caption, semua].join(' ')); if (lr) w.push(`ada kata terlarang "${lr}"`);
  const label = [...new Set(K.map((t) => (t.match(/^([A-Z]{3,12})\s*:/) || [])[1]).filter(Boolean))]; if (label.length > 1) w.push(`hanya satu orang yang boleh berucap dengan titik dua, sekarang ${label.join(' dan ')}: ucapan yang lain diceritakan biasa`); else if (label.length && !SUARA.has(label[0])) w.push(`sebutan ${label[0]} tidak dikenal: yang berucap harus ${L || 'IBU'}`);
  const ucap = K.filter((t) => /^[A-Z]{3,12}\s*:/.test(t)); if (!ucap.length) r.push(`belum ada ucapan ${L || 'tokoh'}: tulis satu sampai empat ucapan pendek berbentuk "${L || 'IBU'}: ..."`); if (ucap.length > 6) r.push(`ucapan terlalu banyak (${ucap.length}), paling banyak lima`);
  K.forEach((t, i) => { const p = kata(polos(t)).length; if (p > 17) w.push(`kalimat ${i + 1} ${p} kata, pecah jadi dua`); else if (p > BATAS.kalimatMaks || (/^[A-Z]{3,12}\s*:/.test(t) && p > 11)) r.push(`kalimat ${i + 1} terlalu panjang (${p} kata)`); if (/\d/.test(t)) r.push(`kalimat ${i + 1}: angka ditulis dengan huruf`); const m = (/^[A-Z]{3,12}\s*:/.test(t) ? null : t.match(RASA)) || t.match(PUITIS); if (m) r.push(`kalimat ${i + 1}: kata "${m[0]}" diganti perbuatan, benda, atau bunyi`); });
  if (kata(polos(K[0] || '')).length > 12) r.push('kalimat pertama paling banyak sebelas kata');
  if (ops.tokoh && !K.slice(0, 3).some((t) => G.siapaDi(t).includes(ops.tokoh === 'teman' ? 'kakak' : ops.tokoh))) r.push(`${SEBUT[ops.tokoh]} harus sudah disebut di dua kalimat pertama`);
  const pendek = K.filter((t) => kata(polos(t)).length <= 4).length; if (pendek < 2) r.push('buat minimal tiga kalimat sangat pendek (dua sampai empat kata) di saat yang seram'); const rata = jml / (K.length || 1); if (rata > 7.6) r.push(`kalimat rata-rata ${rata.toFixed(1)} kata, buat rata-rata lima sampai enam`);
  const N = require('./naskah'); const kk = N.cekKaku(K.map(polos)); if (kk.length > 1) r.push(...kk.slice(0, 3)); r.push(...M.bahasa(K)); const jam = N.waktuDisebut(semua); if (jam.length > 2) r.push(`terlalu banyak jam disebut (${jam.join(', ')}), paling banyak dua`); r.push(...JAM.periksaTeks(K));
  const smb = K.slice(1).filter((t) => /^(padahal|tapi|terus|jadi|makanya|soalnya|kupikir|habis itu|ternyata|pas|begitu|lalu|akhirnya|waktu|sampai|dan|karena|malam|malamnya|pagi|paginya|besok\w*|sejak|sekarang|tadi|kali|kalau|tiap|jam|bulan|minggu|minggunya|seminggu|dulu|pelan)(?![a-z])|, (padahal|tapi|jadi|soalnya|terus|dan|karena|sampai|waktu)(?![a-z])/i.test(t)).length; if (smb < Math.floor(K.length / 5)) r.push('kalimatnya berdiri sendiri-sendiri: tiap pindah waktu atau tempat diberi kata sambung (terus, habis itu, padahal, jadi, malamnya)');
  K.forEach((t, i) => { if (i && polos(t).toLowerCase() === polos(K[i - 1]).toLowerCase()) r.push(`kalimat ${i + 1} sama dengan kalimat sebelumnya`); });
  const tg = {}; K.forEach((t) => (polos(t).match(TAK_TERGAMBAR) || []).forEach((b) => { const x = b.toLowerCase().replace(/(ku|mu|nya)$/, ''); tg[x] = (tg[x] || 0) + 1; })); const berat = Object.entries(tg).filter(([, c]) => c >= 2).map(([b]) => b); if (berat.length) r.push(`benda ini tidak punya gambar, jadi jangan dijadikan inti: ${berat.join(', ')}. Ganti dengan benda dari daftar`);
  const ak = K[K.length - 1] || ''; if (JELAS.test(ak)) r.push('kalimat terakhir masih menjelaskan: ganti dengan satu kejadian, ucapan, atau bunyi, lalu berhenti');
  if (!(ops.dari > 1 && ops.ke < ops.dari) && !ucap.includes(ak) && !samaIsi(K.slice(-3), (ops.lalu || []).concat(K.slice(0, Math.ceil(K.length * 0.45))))) r.push('akhirnya tidak bergema: tiga kalimat terakhir harus memakai lagi kebiasaan atau benda dari awal cerita');
  const jd = kata(n.judul); if (jd.length < 1 || jd.length > 4 || String(n.judul).length > 32) r.push('judul harus satu sampai empat kata'); else if (!samaIsi([n.judul], K)) r.push('kata judul harus muncul di cerita'); if (kata(n.caption).length > 18) r.push('caption paling banyak lima belas kata');
  if (ops.ke > 1 && ops.lalu && !samaIsi(K.slice(0, 1), ops.lalu)) w.push(`bagian ${ops.ke}: kalimat pertama harus satu kalimat ingatan yang mengulang inti bagian sebelumnya`);
  return { wajib: w, ringan: r, mutu: ops.dari > 1 ? [] : M.satu(K) };
}
/** Nama orang di tengah kalimat (huruf besar): harus sama di ketiga bagian. */
const SAPA = new Set(['Kak', 'Bu', 'Pak', 'Nak', 'Dek', 'Nek', 'Yah', 'Mas', 'Mbak', 'Ibu', 'Bapak', 'Ayah', 'Kakak', 'Adik', 'Nenek', 'Kakek', 'Om', 'Tante', 'Bibi', 'Paman']);
const namaOrang = (K) => new Set(K.flatMap((t) => (polos(t).match(/(?<=[a-z,] )\p{Lu}\p{Ll}{2,}/gu) || [])).filter((x) => !SAPA.has(x)));
function periksaSeri(B, tokoh) {
  const hasil = B.map((b, i) => periksa(b, { tokoh, ke: i + 1, dari: B.length, lalu: B.slice(0, i).flatMap((x) => x.kalimat) }));
  const n1 = namaOrang(B[0].kalimat); B.slice(1).forEach((b, i) => { const asing = [...namaOrang(b.kalimat)].filter((x) => !n1.has(x)); if (asing.length) hasil[i + 1].wajib.push(`nama ${asing.join(', ')} belum pernah disebut di bagian 1: pakai nama yang sama, atau sebutan seperti kakak dan tetangga`); });
  M.seri(B.map((b) => b.kalimat)).forEach((m, i) => { hasil[i].mutu = m; });
  const jd = B.map((b) => b.judul.toLowerCase()); B.forEach((b, i) => { if (jd.indexOf(jd[i]) !== i) hasil[i].wajib.push('judul bagian ini sama dengan bagian lain'); });
  B.slice(1).forEach((b, i) => { const l = B[i].kalimat, sama = b.kalimat.slice(1).filter((t) => l.some((x) => kata(polos(x)).length > 4 && polos(x).toLowerCase() === polos(t).toLowerCase())).length; if (sama > 3) hasil[i + 1].ringan.push(`${sama} kalimat disalin dari bagian sebelumnya`); });
  return hasil;
}

// ---------------------------------------------------------------- permintaan ke Gemini
/** Contoh = cerita stok yang sudah diterima pemilik; dipilih yang jenis kejanggalannya berbeda dari idenya supaya tidak ditiru isinya. */
function contohStok(ide, series) {
  const { STOK } = require('./stok-senter'), I = require('./isi').jalur, baca = (s) => { try { const b = fs.readFileSync(I(`contoh/naskah-manual-${s.berkas}.txt`), 'utf8').split('\n').map((x) => x.trim()).filter(Boolean); return { judul: b[0], kalimat: b.slice(1) }; } catch (e) { return null; } };
  const beda = (s) => { const l = T.labelId(s.id) || {}; return (l.kejanggalan !== ide.kejanggalan ? 2 : 0) + (l.akhir !== ide.akhir ? 1 : 0) + (l.tempat !== ide.tempat ? 1 : 0); };
  if (series) { const nama = [...new Set(STOK.filter((s) => s.seri).map((s) => s.seri.nama))].map((n) => STOK.filter((s) => s.seri && s.seri.nama === n)).sort((a, b) => beda(b[0]) - beda(a[0]))[0] || []; return nama.map(baca).filter(Boolean).map((c, i) => `CONTOH BAGIAN ${i + 1} (${c.judul}):\n${c.kalimat.join('\n')}`).join('\n\n'); }
  return STOK.filter((s) => !s.seri).sort((a, b) => beda(b) - beda(a)).slice(0, 3).map(baca).filter(Boolean).map((c, i) => `CONTOH ${i + 1} (${c.judul}):\n${c.kalimat.join('\n')}`).join('\n\n');
}
const ATURAN = (tokoh) => { const L = String(tokoh || 'ibu').toUpperCase(); return `ATURAN MENULIS "Sorot Misteri" (cerita rekaan, didengar SEKALI sambil rebahan, dibacakan satu narator tenang):
1. Orang pertama, "aku". Bahasa orang bercerita ke temannya: Bapakku, lagi, terus, padahal, kubuka, kebangun, cuma, dikasih. Bukan bahasa buku.
2. SATU KALIMAT SATU KEJADIAN, rata-rata lima sampai enam kata, paling panjang dua belas. Selipkan tiga sampai enam kalimat sangat pendek (dua sampai empat kata) tepat di saat yang seram. Isinya kejadian, asal bunyi, atau larangan: "Dari dalam kamarku." "Jangan." "Satu ketukan."
3. Panjang satu video: 17 sampai 21 kalimat, 98 sampai 115 kata. Tidak boleh lebih.
4. Kalimat pertama langsung ORANG YANG DISAYANG dan kebiasaannya, paling banyak sebelas kata. Tanpa perkenalan, tanpa sapaan, tanpa pertanyaan ke penonton. Di empat kalimat pertama ada satu hal kecil yang hangat dan khas cuma antara aku dan orang itu, supaya penonton ikut sayang dan kehilangannya terasa.
5. Urutannya: kebiasaan kecil yang hangat, kebiasaan itu terjadi pada saat yang tidak mungkin, satu bukti polos di TENGAH cerita yang membuat penonton langsung paham apa yang salah (telepon, pesan, atau orangnya ada di tempat lain), aku BERBUAT sesuatu, lalu akhir yang memakai lagi kebiasaan tadi dengan arti terbalik. TANAMAN HARUS DIBAYAR: hal khusus yang disebut di awal (benda, sifatnya, kalimat ucapan) kembali di akhir dengan benda, sifat, atau kalimat yang SAMA, cuma keadaannya yang tidak mungkin. Kalau di awal nasi buatan Ibu selalu masih hangat, di akhir nasi itu masih hangat padahal Ibu sudah tidak ada; jangan malah dingin. Barang yang berpindah harus jelas tadinya di mana.
6. Cuma SATU hal yang aneh, makin lama makin dekat. Jangan menambah keanehan jenis lain, jangan menyuruh penonton menghitung atau mengingat detail.
7. Tiap pindah waktu atau tempat WAJIB memakai kata sambung: terus, habis itu, malamnya, besoknya, padahal, jadi, tapi, sejak itu. Tidak ada kejadian yang tiba-tiba.
8. Selalu jelas siapa berbuat apa dan di mana. Sebutan orang tidak berganti-ganti.
9. Kalimat terakhir satu kejadian, satu ucapan, atau satu bunyi, lalu BERHENTI. Jangan menjelaskan, menyimpulkan, atau menyebut dia itu apa.
10. Perasaan diperlihatkan lewat perbuatan ("Selimut kutarik sampai mulut", "Aku pura-pura tidur, napas kutahan"), tidak disebut. Dilarang: takut (kecuali di ucapan), panik, merinding, ngeri, mencekam, sosok misterius, dan perumpamaan puitis.
11. Ucapan ditulis sebagai kalimat sendiri: "${L}: Nak, sini." Hanya ${L} yang boleh berucap begitu, satu sampai empat kali, paling panjang sembilan kata. Ucapanku dan orang lain diceritakan biasa ("Belum, kubilang.").
12. Benda dan tempat yang bisa digambar (pakai ini saja sebagai inti): kasur, selimut, pintu, lubang kunci, celah bawah pintu, jendela dan gorden, dinding, lampu, jam dinding, ponsel (pesan dan telepon), meja makan, kursi, piring nasi, sendok, cangkir kopi atau teh, kompor, foto bapak di dinding, sofa, tangan, ujung baju, motor dan pagar, teras, halaman, lorong kos dan pintu kamar kos, sandal di depan pintu, kamar mandi (keran, bak, pintunya), tangga rumah, mobil malam (setir, spion, sabuk, kursi belakang, jalan sepi), kantor malam (meja dan layar), dapur gelap, kulkas, keran. Jangan memakai lemari, cermin, boneka, hewan, payung, kamera.
13. Tanpa agama, doa, ibadah, tokoh agama, makhluk bernama (hantu, setan, dan sejenisnya), dukun, darah, luka, pembunuhan, bunuh diri, kekerasan ke anak, nama kota, dan merek. Orang yang sudah tidak ada cukup disebut "meninggal" sekali, tanpa sebabnya.
14. Angka ditulis huruf. Tanpa tanda seru, tanda kutip, singkatan, dan emoji.
15. TIAP KALIMAT MEMBAWA HAL BARU. Kalimat yang cuma suasana, keadaan badan, atau sifat benda ("Gelap sekali." "Lututku lemas." "Baunya manis." "Udara terasa dingin.") paling banyak DUA dalam satu cerita. Gambaran yang sama tidak disebut dua kali.
16. Hubungan orangnya masuk akal: keluarga dan teman dekat tahu rumahku, nomorku, dan kebiasaanku.
17. KALIMAT LISAN YANG WAJAR. Ucapkan tiap kalimat keras-keras: kalau temanmu tidak akan ngomong begitu, ganti. Kata kerja ku- hanya yang biasa diucapkan (kubuka, kulihat, kutahan, kumatikan, kudorong, kubilang, kutaruh, kukasih). Contoh BURUK dan gantinya: "Napas kukunci." jadi "Aku menahan napas."; "Kutelpon nomor temanku dari ponselku." jadi "Aku telepon temanku."; "Setrika kuberikan begitu saja dari meja." jadi "Kuambil setrika di meja, terus kukasih."; "Kopi mengendap di dasar." jadi "Kopinya tinggal sedikit.".
18. BENDA YANG BARU DISEBUT TIDAK DIULANG LENGKAP di kalimat yang sama atau kalimat berikutnya: pakai situ, sana, dia, atau akhiran nya. BURUK: "Kubuka celah pintu, tangan temanku muncul dari celah." jadi "Kubuka pintu sedikit, tangannya langsung masuk." BURUK: "Cangkir kopi ada di meja. Asap keluar dari cangkir kopi." jadi "Cangkir kopi ada di meja. Masih mengepul.".`; };
const ideTeks = (ide) => `IDE: ${ide.inti}${ide.kunci ? `\nYANG TERJADI DI AKHIR: ${ide.kunci}` : ''}${ide.tempat ? `\nTempat utama: ${T.TEMPAT[ide.tempat]}. Kejanggalannya jenis: ${T.KEJANGGALAN[ide.kejanggalan]}. Akhirnya jenis: ${T.AKHIR[ide.akhir]}.` : ''}`;
const musimTeks = (tayang) => { const s = T.suasana(tayang); return s.length ? `\nBoleh memakai suasana ini bila cocok dengan ceritanya (tidak wajib, jangan dipaksakan): ${s.join('; ')}.` : ''; };

const promptSolo = (ide, tayang) => `${ATURAN(ide.tokoh)}

CONTOH CERITA YANG DITERIMA (tiru MUTU, irama, dan cara bertuturnya; jangan meniru orang, benda, atau kejadiannya):

${contohStok(ide)}

${ideTeks(ide)}${musimTeks(tayang)}

Tulis DUA VERSI cerita dari ide itu yang berbeda cara bertuturnya. Untuk tiap versi kerjakan berurutan:
- "akhir": satu kalimat, apa yang terjadi di detik terakhir dan kenapa itu membalik kebiasaan di awal;
- "bukti": satu kalimat, bukti polos di tengah cerita;
- "kalimat": ceritanya, satu kalimat satu entri;
- "judul": dua sampai tiga kata, dari kebiasaan atau benda di cerita, tidak membocorkan akhir;
- "caption": satu pertanyaan pendek ke penonton tentang pilihan di cerita itu, paling banyak dua belas kata.
Baca ulang tiap versi seolah kamu mendengarnya sekali. Kalimat yang perlu dipikir dua kali diganti.
Jawab HANYA JSON: {"versi":[{"akhir":"","bukti":"","kalimat":["",""],"judul":"","caption":""},{"akhir":"","bukti":"","kalimat":["",""],"judul":"","caption":""}]}`;

const nomor = (K) => K.map((t, i) => `${i + 1}. ${t}`).join('\n');
const promptJuri = (ide, V) => `Kamu penonton biasa sekaligus penyunting yang jujur. Kamu mendengar tiap cerita di bawah ini SEKALI.

${V.map((v, i) => `VERSI ${i + 1} (judul: ${v.judul})\n${nomor(v.kalimat)}`).join('\n\n')}

Untuk tiap versi nilai 0 sampai 10 (5 = biasa saja, 7 = bagus, 9 = masih teringat besoknya): "paham" (langsung mengerti apa yang salah tanpa berpikir), "peduli" (ikut sayang pada orangnya karena ada hal kecil yang hangat, bukan cuma disebut), "seram" (makin dekat, menahan napas), "akhir" (kalimat terakhir kena, nyambung dengan kebiasaan di awal, tidak menjelaskan).
Lalu pilih SATU versi terbaik dan tulis masalahnya: kalimat yang membingungkan, tidak masuk akal, tidak nyambung dengan kalimat sebelumnya, terdengar seperti buku, cuma suasana tanpa kejadian, atau tidak ada gunanya. Paling banyak enam. Jangan mencari-cari masalah; kosongkan bila memang sudah baik.
"tanam": untuk versi terpilih, satu sampai tiga hal khusus yang ditanam di awal (benda dan sifatnya, atau kalimat kebiasaan), nomor kalimat yang menanam, nomor kalimat yang membayarnya di akhir (0 bila tidak ada), dan "cocok": false bila tidak dibayar atau sifatnya malah berlawanan.
Jawab HANYA JSON: {"nilai":[{"paham":0,"peduli":0,"seram":0,"akhir":0}],"pilih":1,"tangkap":"ceritakan ulang versi terpilih dalam dua kalimat","tanam":[{"hal":"","ditanam":1,"dibayar":17,"cocok":true}],"masalah":[{"kalimat":1,"sebab":"","saran":"kalimat pengganti"}]}`;

const promptPerbaiki = (ide, B, masalah) => `${ATURAN(ide.tokoh)}

${ideTeks(ide)}

${B.length > 1 ? 'TIGA NASKAH' : 'NASKAH'} SEKARANG:
${B.map((b, i) => `${B.length > 1 ? `BAGIAN ${i + 1} ` : ''}(judul: ${b.judul}; caption: ${b.caption})\n${nomor(b.kalimat)}`).join('\n\n')}

MASALAH YANG HARUS DISELESAIKAN:
${masalah.map((x) => '- ' + x).join('\n')}

Perbaiki HANYA yang bermasalah; kalimat lain biarkan persis sama. Kalimat yang dibuang diganti kejadian atau hal baru, bukan suasana lain. Jumlah kalimat tetap 17 sampai 21 per ${B.length > 1 ? 'bagian' : 'cerita'}.${B.length > 1 ? ' Kalimat pertama bagian 2 dan 3 tetap satu kalimat ingatan. Nama, tempat, dan petunjuk harus sama di ketiga bagian.' : ''}
Jawab HANYA JSON: {"bagian":[${B.map(() => '{"judul":"","caption":"","kalimat":["",""]}').join(',')}]}`;

const promptRancang = (ide, tayang) => `${ATURAN(ide.tokoh)}

CONTOH SERIES YANG DITERIMA (tiru MUTU dan cara menyambungnya, bukan isinya):

${contohStok(ide, true)}

${ideTeks(ide)}${musimTeks(tayang)}

Rancang SERIES TIGA BAGIAN dari ide itu. Tiap bagian satu video yang bisa dinikmati sendiri. Kerjakan berurutan, AKHIR CERITA DULU:
1. "akhir": apa yang terjadi di detik terakhir bagian 3, dan kenapa itu membalik kebiasaan di awal bagian 1. Seluruh pertanyaan besar terjawab di bagian 3.
2. "kenyataan": apa yang sebenarnya terjadi, dua kalimat polos yang dimengerti anak SMP.
3. "kebiasaan": kebiasaan kecil yang hangat antara aku dan ${SEBUT[ide.tokoh] || 'dia'}.
4. "orang": paling banyak tiga orang selain aku, dengan sebutan tetap. "tempat": paling banyak dua tempat.
5. "petunjuk": satu atau dua hal kecil yang disebut di bagian 1 dan baru berarti di bagian 2 atau 3.
6. "bagian": tiga bagian. Tiap bagian: "judul" (dua sampai tiga kata, berbeda-beda, memakai kata yang pasti ada di naskah bagian itu; judul bagian 1 menjadi nama series), "fakta_baru" (satu kalimat: hal yang BELUM diketahui penonton dan mengubah arti bagian sebelumnya, misalnya yang selama ini dikira A ternyata B, atau yang dituju bukan dia tapi aku; bukan kejadian bagian sebelumnya yang diulang di tempat lain), "ingatan" (bagian 2 dan 3: SATU kalimat pembuka yang mengingatkan inti cerita sebelumnya untuk orang yang belum menonton, langsung terasa aneh), "kejadian" (lima sampai tujuh kejadian, tiap kejadian akibat kejadian sebelumnya), "gantungan" (kejadian terakhir; bagian 1 dan 2 berhenti saat orang harus tahu lanjutannya, bagian 3 tuntas).
Jawab HANYA JSON: {"akhir":"","kenyataan":"","kebiasaan":"","orang":[{"sebut":"","siapa":""}],"tempat":[""],"petunjuk":[{"hal":"","arti":""}],"bagian":[{"judul":"","fakta_baru":"","ingatan":"","kejadian":["",""],"gantungan":""},{"judul":"","fakta_baru":"","ingatan":"","kejadian":["",""],"gantungan":""},{"judul":"","fakta_baru":"","ingatan":"","kejadian":["",""],"gantungan":""}]}`;

const promptTiga = (ide, R) => `${ATURAN(ide.tokoh)}

CONTOH SERIES YANG DITERIMA (tiru MUTU, irama, dan cara menyambungnya, bukan isinya):

${contohStok(ide, true)}

RANCANGAN (wajib diikuti):
${JSON.stringify(R)}
${M.rancangan(R).map((x) => 'KURANG: ' + x + '\n').join('')}
Tulis KETIGA naskah sekaligus. Tiap bagian 17 sampai 21 kalimat, 98 sampai 115 kata.
- Bagian 1: buka dengan orang dan kebiasaannya. Tutup tepat di gantungannya.
- Bagian 2 dan 3: kalimat PERTAMA satu kalimat ingatan (paling banyak dua belas kata) yang langsung bisa dimengerti orang yang belum menonton. Sesudah itu langsung lanjut, jangan mengulang cerita lama.
- Tiap bagian punya kaitnya sendiri, satu kejadian baru yang lebih dekat, dan berhenti di kejadian yang kuat.
- FAKTA BARU tiap bagian disampaikan lewat satu kalimat polos atau satu kejadian yang langsung terlihat, dan sesudah itu cerita berubah arah karenanya. Bagian 3 tidak boleh berupa kejadian bagian 1 yang diulang di tempat lain.
- Gambaran dan kalimat (selain ucapan kebiasaan) tidak diulang di bagian lain. Pesan dan telepon tidak dipakai dengan cara yang sama dua kali.
- Bagian 3: petunjuk dari bagian 1 terjawab, cerita tuntas, lalu berhenti tanpa menjelaskan.
- Nama, sebutan, tempat, jam, dan kebiasaan sama persis di ketiga bagian.
"caption": satu pertanyaan atau kalimat pendek ke penonton, paling banyak dua belas kata.
Jawab HANYA JSON: {"bagian":[{"judul":"","kalimat":["",""],"caption":""},{"judul":"","kalimat":["",""],"caption":""},{"judul":"","kalimat":["",""],"caption":""}]}`;

const promptPeriksaTiga = (R, B) => `Kamu pemeriksa cerita bersambung yang teliti. Baca tiga naskah ini berurutan, lalu baca bagian 2 dan bagian 3 sekali lagi seolah kamu BELUM menonton bagian sebelumnya.

RANCANGAN: ${JSON.stringify({ akhir: R.akhir, kenyataan: R.kenyataan, orang: R.orang, tempat: R.tempat, petunjuk: R.petunjuk, fakta_baru: R.bagian.map((b) => b.fakta_baru || '') })}

${B.map((b, i) => `BAGIAN ${i + 1} (${b.judul})\n${nomor(b.kalimat)}`).join('\n\n')}

Periksa: (a) nama, sebutan, tempat, jam, dan kebiasaan sama di ketiga bagian; (b) tidak ada kejadian yang bertentangan; (c) kalimat pertama bagian 2 dan 3 cukup untuk orang yang belum menonton; (d) bagian 1 dan 2 berhenti saat orang ingin tahu lanjutannya; (e) bagian 3 tuntas: petunjuk terjawab dan akhirnya membalik kebiasaan di bagian 1, tanpa penjelasan panjang; (f) tidak ada kalimat yang membingungkan atau tiba-tiba; (g) bagian 2 dan 3 masing-masing membuka hal yang belum diketahui dan mengubah arti bagian sebelumnya, bukan mengulang kejadian yang sama di tempat lain; (h) tidak ada gambaran yang diulang antarbagian dan tidak ada kalimat yang cuma suasana; (i) hubungan orangnya masuk akal.
"fakta": tiga entri, tiap entri satu kalimat: hal baru yang dibuka NASKAH bagian itu (bukan rancangannya). Tulis "" bila bagian itu hanya mengulang.
Nilai 0 sampai 10 (5 = biasa saja, 7 = bagus, 9 = masih teringat besoknya): "sambung", "paham", "seram", "baru" (hal baru di tiap bagian), "akhir". Tulis paling banyak sembilan masalah yang benar-benar perlu; kosongkan bila sudah baik.
Jawab HANYA JSON: {"fakta":["","",""],"nilai":{"sambung":0,"paham":0,"seram":0,"baru":0,"akhir":0},"masalah":[{"bagian":1,"kalimat":1,"sebab":"","saran":"kalimat pengganti"}]}`;

/** Tempat tiap kalimat untuk pemilih gambar: "1-6 kantor; 7-12 rumah" (kosong bila seluruhnya di rumah atau tidak diketahui). */
function tempatKalimat(ide, kalimat) {
  const L = TP.lacak(kalimat, { tempat: T.LATAR[ide.tempat], tempatKal: ide.tempatKal }), R = []; if (L.every((l) => !l.utama || l.utama === 'rumah')) return '';
  L.forEach((l, i) => { const n = TP.NAMA[l.utama] || 'bebas', a = R[R.length - 1]; if (a && a.n === n) a.ke = i + 1; else R.push({ n, dari: i + 1, ke: i + 1 }); }); return R.map((r) => `${r.dari === r.ke ? r.dari : r.dari + '-' + r.ke} ${r.n}`).join('; ');
}
const promptGambar = (ide, b) => `Kamu sutradara gambar. Tiap kalimat cerita mendapat SATU gambar dari daftar KARTU. Gambar harus memperlihatkan persis yang dikatakan kalimat itu.

KARTU YANG ADA (hanya boleh memakai ini; isi dalam kurung kurawal = keterangan dan pilihannya, yang pertama = bawaan):
${G.menu()}

CERITA (tempat utama: ${T.TEMPAT[ide.tempat] || 'rumah'}; "aku" selalu orang dewasa berbaju biru; ${String(ide.tokoh || '').toUpperCase()} yang berucap = ${ide.tokoh === 'teman' ? 'kakak' : ide.tokoh}${ide.tokoh === 'teman' ? ' (gambar teman memakai "kakak")' : ''}):
${nomor(b.kalimat)}${tempatKalimat(ide, b.kalimat) ? `

TEMPAT TIAP KALIMAT: ${tempatKalimat(ide, b.kalimat)}.` : ''}

ATURAN:
- Satu entri per kalimat, berurutan, jumlahnya tepat ${b.kalimat.length}.
- Kalimat PERTAMA wajib memperlihatkan ORANG yang disebut di kalimat itu (di_pintu, menyetir, berbaring, orang, hadap, dan sebagainya), bukan pintu, spion, atau meja yang kosong, dan bukan sosok gelap.
- Kalimat menyebut benda atau perbuatan: pilih kartu yang menggambarkannya (tidur = berbaring, kopi atau teh = cangkir, hujan = jendela kosong, di kantor = kantor isi hujan).
- KETUKAN digambar menurut benda yang diketuk: MEJA diketuk seseorang = mengetuk_meja; meja diketuk DARI BAWAH = ketukan_bawah_meja; dari balik sekat = sekat_meja; dinding atau pintu = mengetuk, ketukan_dinding, atau bawah_pintu. Jangan memakai dinding untuk meja.
- TEMPAT gambar harus sama dengan tempat kalimatnya, dan tetap di situ sampai ceritanya berpindah. Kasur, kamar, gorden, teras, dan meja makan HANYA untuk cerita di rumah: di kantor, sekolah, warung, rumah sakit, kendaraan, atau jalan jangan memakainya, kecuali kalimatnya sendiri menyebut kasur, tidur, atau kamar. Isi pesan atau perkataan orang ("Ibu bilang ada di dapur") tidak memindahkan tempat.
- BISIKAN atau suara yang salah juga mengikuti tempatnya: di kasur = di_telingaku; dekat kaki atau dari bawah meja = kolong_meja isi samar, lalu mengintip_kolong dekat 1; di tempat lain = muka_takut.
- Layar ponsel mengikuti kata di ceritanya: pesan = ponsel_pesan, menelepon atau diangkat = ponsel_telepon. "Ponselku bergetar" yang kalimat berikutnya tentang pesan = ponsel_pesan dengan "pesan" dikosongkan. Isi "pesan" adalah kata-kata pengirimnya, bukan kalimat narator.
- Ucapan ("IBU: ...") : hadap untuk orang yang wajar; kartu puncak (sosok_di_pintu, lubang_kunci, di_telingaku) atau jendela bila suaranya datang dari yang salah di RUMAH; di tempat lain mengintip_kolong, sekat_meja gelap, atau muka_takut.
- Yang salah atau belum jelas digambar GELAP (sosok, sosok_di_pintu, kasur_sebelah isi duduk), bukan dengan wajah terang.
- Gambar yang sama persis tidak boleh diulang di seluruh cerita; boleh kartu sama dengan "dekat" atau isi yang berbeda. Kartu wajah paling banyak lima kali.
- "cahaya": hangat untuk awal yang tenang, dingin sesudah ada yang salah, merah HANYA di puncak (satu sampai empat kalimat di paruh akhir). "kedip": true paling banyak satu kali, di puncak.
Jawab HANYA JSON: {"gambar":[{"no":1,"kartu":"","cahaya":"hangat", ...keterangan kartunya}]}`;

// ---------------------------------------------------------------- mesin penulis
/**
 * Pemanggil Gemini dengan jatah panggilan DAN jatah waktu: melewatinya = galat, supaya satu cerita tidak pernah menghabiskan kuota atau menahan antrean produksi.
 * Waktu untuk gambar (gambarMs) disisihkan: langkah tulisan berhenti lebih dulu. Gambar yang belum terpilih dicoba lagi paling banyak dua kali dengan waktunya sendiri
 * (WAKTU.susul, di luar jatah menulis; 1 Jan 2027: empat cerita berturut-turut gambarnya dipilih kode karena server ramai, hasilnya salah tempat), baru sesudah itu dipilih kode.
 */
const WAKTU = { solo: 7 * 60e3, series: 12 * 60e3, gambar: 45e3, susul: 5 * 60e3, susulSemua: 18 * 60e3, jeda: 60e3 }; let jamDinding = () => Date.now(), tidur = (ms) => new Promise((r) => setTimeout(r, ms));
function jatah(maks, buat, log, waktuMs, gambarMs, bawaan = {}) {
  const mulai = jamDinding(), habis = mulai + waktuMs; let susul = WAKTU.susulSemua; const f = async (nama, prompt, ops = {}) => {
    const S = /^susul gambar /.test(nama); if (!S && f.n >= maks) throw new Error(`jatah ${maks} panggilan untuk satu cerita habis`); const t0 = jamDinding(), tenggat = S ? t0 + Math.min(WAKTU.susul, susul) : /^gambar /.test(nama) ? habis : habis - gambarMs; if (tenggat - jamDinding() < 15e3) { f.penuh = true; throw new Error(`waktu menulis habis (${Math.round(waktuMs / 60e3)} menit), server Gemini sedang lambat`); } if (!S) f.n++; f.rinci.push(nama); log(`penulis: ${nama}${S ? '' : ` (panggilan ${f.n} dari paling banyak ${maks})`}`); const r = await buat(prompt, { json: true, suhu: 0.9, maks: 12000, pro: true, batasMs: 110000, ...bawaan, ...ops, tenggat }).catch((e) => { f.penuh = f.penuh || !/JSON/i.test(e.message); throw e; }).finally(() => { if (S) susul -= jamDinding() - t0; }); if (!r || !r.json || typeof r.json !== 'object') throw new Error(`jawaban ${nama} tidak terbaca`); f.model = r.model || f.model; return r.json;
  };
  f.n = 0; f.penuh = false; /* pernah tidak dijawab atau kehabisan waktu */ f.rinci = []; f.sisa = () => maks - f.n; f.sempat = (cadang) => f.sisa() > cadang && habis - gambarMs - jamDinding() > 40e3; f.lama = () => Math.round((jamDinding() - mulai) / 1000); return f;
}
const galatBerat = (e) => /HTTP (401|403)|API key|kuota|quota|429/i.test(String(e && e.message));
const bacaBagian = (j, jml) => { const a = Array.isArray(j.bagian) ? j.bagian : Array.isArray(j.versi) ? j.versi : Array.isArray(j) ? j : [j]; return a.slice(0, jml).map((b) => ({ judul: rapikanJudul(b && b.judul), caption: rapikanCaption(b && b.caption), kalimat: rapikanKalimat(b && b.kalimat) })); };
const angka = (x) => { const n = Number(x); return Number.isFinite(n) ? n : null; };
const bobot = (p) => p.wajib.length * 5 + (p.mutu || []).length * 2 + p.ringan.length;
const masalahJuri = (a, bagian) => (Array.isArray(a) ? a : []).filter((x) => x && x.sebab).slice(0, 9).map((x) => `${bagian && x.bagian ? `bagian ${x.bagian} ` : ''}kalimat ${x.kalimat || '?'}: ${String(x.sebab).slice(0, 160)}${x.saran ? ` (saran: ${String(x.saran).slice(0, 120)})` : ''}`);

async function perbaiki(P, ide, B, masalah, cek) {
  // naskah baru dipakai hanya bila lengkap dan pemeriksa kode tidak menilainya lebih buruk
  const j = await P(`perbaikan (${masalah.length} masalah)`, promptPerbaiki(ide, B, masalah), { suhu: 0.4 }); const baru = bacaBagian(j, B.length); if (baru.length !== B.length || baru.some((b) => b.kalimat.length < 10)) return null;
  baru.forEach((b, i) => { b.judul = b.judul || B[i].judul; b.caption = b.caption || B[i].caption; }); const a = cek(B).reduce((s, p) => s + bobot(p), 0), c = cek(baru).reduce((s, p) => s + bobot(p), 0); return c <= Math.max(a, 1) ? baru : null;
}
/** Judul yang katanya tidak ada di cerita (atau kembar) diganti: judul cadangan, atau benda dan keterangannya dari cerita itu sendiri. */
const BENDA_JUDUL = /(?<![a-z])(kasur|pintu|jendela|kursi|piring|meja|lampu|sandal|sendok|kopi|teh|selimut|spion|setir|pagar|motor|mobil|tangga|kamar|lorong|gorden|foto|jam|keran|sofa|kunci|teras|setrika)(?:ku|nya)? (kosong|makan|depan|belakang|tengah|sebelah|kedua|panas|terakhir|malam|mandi|dinding|kos|bapak|ibu|nenek|adik|kakak)(?![a-z])/i;
function betulkanJudul(B, cadangan = []) {
  B.forEach((b, i) => { const cocok = (j) => j && kata(j).length <= 4 && samaIsi([j], b.kalimat) && !B.some((x, k) => k !== i && String(x.judul).toLowerCase() === j.toLowerCase()); if (cocok(b.judul)) return;
    const j = [cadangan[i], ...b.kalimat.filter((t) => !G.penutur(t)).map((t) => polos(t).match(BENDA_JUDUL)).filter(Boolean).map((m) => rapikanJudul(`${m[1]} ${m[2]}`))].find(cocok); if (j) b.judul = j; });
  return B;
}
/**
 * Memperbaiki naskah paling banyak dua kali, dan menilainya sekali lagi bila nilai awalnya di bawah AMBANG.
 * o: { ide, cek, batas, juri: jawaban penilai, nilai: (jawaban) => nilai, ulang: (B) => jawaban penilai, saran: (jawaban) => [..], cadang: panggilan yang disisakan untuk gambar, judul: [cadangan], log }
 */
async function matangkan(P, B, o) {
  let J = o.juri || {}, nilai = o.nilai(J), N = M.juri(nilai, o.batas, J), saran = o.saran(J); const lewati = (apa) => (e) => { if (galatBerat(e)) throw e; o.log(`${apa} dilewati: ` + String(e.message).slice(0, 100)); return null; }; betulkanJudul(B, o.judul);
  for (let c = 0; c < 2 && P.sempat(o.cadang); c++) {
    const p = o.cek(B), berat = p.some((x) => x.wajib.length || x.mutu.length), m = p.flatMap((x, i) => x.wajib.concat(x.mutu, x.ringan).map((t) => (B.length > 1 && !/^bagian/.test(t) ? `bagian ${i + 1}: ${t}` : t))).concat(c && !berat ? [] : N.masalah, c && !berat ? [] : saran);
    if (!m.length || (c && !berat)) break; const b = await perbaiki(P, o.ide, B, m, o.cek).catch(lewati('perbaikan')); if (!b) continue; B = betulkanJudul(b, o.judul); saran = [];
    if (!c && N.rendah.length && P.sempat(o.cadang)) { const J2 = await o.ulang(B).catch(lewati('penilai ulang')); if (J2 && o.nilai(J2)) { J = J2; nilai = o.nilai(J); N = M.juri(nilai, o.batas, J); saran = o.saran(J); o.log(`dinilai ulang: ${N.rendah.length ? N.rendah.length + ' nilai masih rendah' : 'cukup'}`); } }
  }
  return { B, nilai, rendah: N.rendah.length || nilai ? N.rendah : null };
}
/** Catatan yang membuat video ditahan untuk ditonton dulu. */
const sisaMutu = (p, rendah, penuh) => [].concat(!rendah ? [`sisa: naskah belum sempat dinilai${penuh ? ', server penuh' : ', jawaban penilai rusak'}`] : rendah.length ? [`sisa: penilai memberi nilai rendah pada ${rendah.join(', ')}`] : [], p.mutu.length ? [`sisa: ${p.mutu[0]}${p.mutu.length > 1 ? ` (dan ${p.mutu.length - 1} lagi)` : ''}`] : [], p.ringan.length > 3 ? [`sisa: ${p.ringan.length} catatan naskah belum beres`] : [], p.mutu.slice(1).concat(p.ringan).map((x) => 'catatan naskah: ' + x));
async function gambari(P, ide, b, log, jam) {
  let pilihan = [], sebab = '';
  for (let c = 0; c < 3; c++) {
    if (c) { log(`gambar ${b.judul}: belum terpilih, dicoba lagi sebentar lagi`); await tidur(WAKTU.jeda * c); }
    try { const j = await P((c ? 'susul gambar ' : 'gambar ') + b.judul, promptGambar(ide, b), { suhu: 0.3, batasMs: c ? 120000 : 80000 }); const a = Array.isArray(j) ? j : j.gambar || j.adegan || []; if (!Array.isArray(a) || !a.length) throw new Error('jawaban gambar kosong'); pilihan = b.kalimat.map((_, i) => a.find((x) => x && Number(x.no) === i + 1) || (a.some((x) => x && x.no) ? null : a[i])); sebab = ''; break; }
    catch (e) { sebab = String(e.message).slice(0, 100); if (/HTTP (401|403)|API key/i.test(e.message)) break; }
  }
  const r = G.susun(pilihan, b.kalimat, { tempat: T.LATAR[ide.tempat], tokoh: ide.tokoh === 'teman' ? 'kakak' : ide.tokoh, jam }); if (r.diganti.length) log(`gambar ${b.judul}: ${r.diganti.length} dari ${b.kalimat.length} diganti pemeriksa`);
  const catatan = []; if (sebab || G.salahPilih(r.diganti) > b.kalimat.length * 0.6) catatan.push(`sisa: gambar dipilih kode${sebab ? ' (' + sebab + ')' : ''}, lihat dulu videonya`); const salah = JAM.periksa(r.adegan, b.kalimat); if (salah.length) catatan.push('sisa: ' + salah[0]); return { adegan: r.adegan, diganti: r.diganti, catatan };
}
const jadikan = (b, ide, judulVideo, caption, x) => ({ judul: b.judul, judulVideo, caption, tagar: TAGAR, teks: b.judul + '\n\n' + b.kalimat.join('\n\n') + '\n', adegan: x.adegan, catatan: x.catatan });
function gagalWajib(cek) { const w = cek.flatMap((p, i) => p.wajib.map((x) => (cek.length > 1 && !/^bagian/.test(x) ? `bagian ${i + 1}: ` : '') + x)); if (w.length) throw new Error('Naskah otomatis belum memenuhi syarat, tidak diproduksi: ' + w.slice(0, 3).join('; ')); }

async function tulisSolo({ ide, tayang, buat, log = () => {}, batasWaktu }) {
  const P = jatah(6, buat || require('./gemini').buatTeks, log, Math.min(WAKTU.solo, batasWaktu || Infinity), WAKTU.gambar), cek = (B) => B.map((b) => periksa(b, { tokoh: ide.tokoh })); let V = [];
  for (let c = 0; c < 2 && !V.length; c++) { try { V = bacaBagian(await P('menulis dua versi', promptSolo(ide, tayang), { batasMs: 90000 }), 2).filter((v) => v.kalimat.length >= 10); } catch (e) { if (c || galatBerat(e)) throw e; log('penulis: ' + e.message); } }
  if (!V.length) throw new Error('Penulis tidak menghasilkan cerita (jawaban kosong atau rusak dua kali)');
  V.forEach((v, i) => { v.cek = periksa(v, { tokoh: ide.tokoh }); log(`versi ${i + 1}: ${v.kalimat.length} kalimat, ${v.cek.wajib.length} masalah wajib, ${v.cek.ringan.length} ringan`); });
  let i = V.length > 1 && bobot(V[1].cek) < bobot(V[0].cek) ? 1 : 0, juri = null, dipilih = false;
  try { juri = await P('penilai', promptJuri(ide, V), { suhu: 0.2, maks: 5000, batasMs: 70000 }); const p = angka(juri.pilih); if (p >= 1 && p <= V.length && bobot(V[p - 1].cek) <= bobot(V[i].cek) + 6) { i = p - 1; dipilih = true; } } catch (e) { if (galatBerat(e)) throw e; log('penilai dilewati: ' + String(e.message).slice(0, 100)); }
  const J = juri && { ...juri, nilai: Array.isArray(juri.nilai) ? juri.nilai[Math.min(i, juri.nilai.length - 1)] : null, ...(dipilih ? {} : { masalah: [], tanam: [] }) }; /* saran penilai hanya berlaku untuk versi pilihannya */
  const { B, nilai, rendah } = await matangkan(P, [{ judul: V[i].judul, caption: V[i].caption, kalimat: V[i].kalimat }], { ide, cek, log, batas: AMBANG.solo, juri: J, nilai: (j) => j.nilai || null, saran: (j) => masalahJuri(j.masalah), cadang: 1, judul: [V[1 - i] && V[1 - i].judul], ulang: async (b) => { const j = await P('penilai ulang', promptJuri(ide, b), { suhu: 0.2, maks: 5000, batasMs: 70000 }); return { ...j, nilai: Array.isArray(j.nilai) ? j.nilai[0] : j.nilai }; } });
  const c = cek(B); gagalWajib(c); const catatan = sisaMutu(c[0], rendah, P.penuh);
  const x = await gambari(P, ide, B[0], log); x.catatan = catatan.concat(x.catatan);
  return { jenis: 'solo', ide, bagian: [jadikan(B[0], ide, B[0].judul + ' | Sorot Misteri', B[0].caption || 'Kalau kamu di posisi itu, kamu buka atau diam?', x)], nilai, panggilan: P.n, lama: P.lama(), rinci: P.rinci, model: P.model };
}

const rancanganSah = (R) => R && typeof R === 'object' && R.akhir && Array.isArray(R.bagian) && R.bagian.length >= 3 && R.bagian.slice(0, 3).every((b) => b && Array.isArray(b.kejadian) && b.kejadian.length >= 3);
async function tulisSeries({ ide, tayang, buat, log = () => {} }) {
  const P = jatah(9, buat || require('./gemini').buatTeks, log, WAKTU.series, WAKTU.gambar * 3), cek = (B) => periksaSeri(B, ide.tokoh); let R = null, B = [];
  for (let c = 0; c < 2 && !R; c++) { try { const j = await P('rancangan series', promptRancang(ide, tayang)); if (rancanganSah(j)) { R = j; R.bagian = R.bagian.slice(0, 3); } } catch (e) { if (c || galatBerat(e)) throw e; log('penulis: ' + e.message); } }
  if (!R) throw new Error('Rancangan series tidak terbentuk (jawaban rusak dua kali)');
  for (let c = 0; c < 2 && B.length !== 3; c++) { try { B = bacaBagian(await P('menulis tiga bagian', promptTiga(ide, R), { maks: 16000 }), 3).filter((b) => b.kalimat.length >= 10); } catch (e) { if (c || galatBerat(e)) throw e; log('penulis: ' + e.message); } }
  if (B.length !== 3) throw new Error('Tiga naskah series tidak lengkap (jawaban rusak dua kali)');
  B.forEach((b, i) => { b.judul = b.judul || rapikanJudul(R.bagian[i].judul); });
  const nilaiTiga = (b, nama = 'pemeriksa tiga bagian') => P(nama, promptPeriksaTiga(R, b), { suhu: 0.2, maks: 6000, batasMs: 80000 }); let juri = null; try { juri = await nilaiTiga(B); } catch (e) { if (galatBerat(e)) throw e; log('pemeriksa dilewati: ' + String(e.message).slice(0, 100)); }
  const h = await matangkan(P, B, { ide, cek, log, batas: AMBANG.series, juri, nilai: (j) => (j.nilai && !Array.isArray(j.nilai) ? j.nilai : null), saran: (j) => masalahJuri(j.masalah, true), cadang: 3, judul: R.bagian.map((b) => rapikanJudul(b.judul)), ulang: (b) => nilaiTiga(b, 'pemeriksa ulang') }), { nilai, rendah } = h; B = h.B;
  const c = cek(B); gagalWajib(c); const nama = B[0].judul, J = ' | Sorot Misteri', bagian = [], jam = { utama: JAM.utama(B.flatMap((b) => b.kalimat)), awal: 0 }; // jam dinding ketiga bagian satu aturan
  for (let i = 0; i < 3; i++) {
    const x = await gambari(P, ide, B[i], log, { ...jam }); jam.awal = JAM.jam(B[i].kalimat, jam).pop(); x.catatan = sisaMutu(c[i], rendah, P.penuh).concat(x.catatan);
    const cp = [`${B[0].caption} Sambungannya: ${B[1].judul}.`.trim(), `Lanjutan dari ${nama}. Sambungannya: ${B[2].judul}.`, `Akhir dari ${nama}. ${B[2].caption}`.trim()][i];
    bagian.push(jadikan(B[i], ide, i ? `${B[i].judul}, ${i === 1 ? 'Lanjutan' : 'Akhir'} ${nama}${J}` : nama + J, cp, x));
  }
  return { jenis: 'series', nama, ide, rancangan: R, bagian, nilai, panggilan: P.n, lama: P.lama(), rinci: P.rinci, model: P.model };
}
module.exports = { AMBANG, WAKTU, aturJam: (f) => { jamDinding = f || (() => Date.now()); }, aturTidur: (f) => { tidur = f; }, /* aturJam, aturTidur: untuk penguji */ jatah, sisaMutu, betulkanJudul, tulisSolo, tulisSeries, periksa, periksaSeri, rapikanKalimat, perkiraanDetik, promptSolo, promptJuri, promptRancang, promptTiga, promptPeriksaTiga, promptPerbaiki, promptGambar, contohStok, namaOrang, BATAS, TAGAR };
