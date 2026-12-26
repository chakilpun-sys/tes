'use strict';
/**
 * Penulis cerita Keluarga Karin (Pojok Bersuara, mesin film): ide -> kerangka -> dua draf -> penyunting -> sutradara -> naskah film yang sah.
 * Hemat kuota: 4 panggilan teks bila lancar, paling banyak 7 (MAKS_PANGGILAN). Hasil tiap tahap disimpan di .cache/keluarga-<job>.json, jadi percobaan ulang
 * pekerjaan yang sama melanjutkan dari tahap terakhir. Pemeriksa (periksa-keluarga.js) dan perakit (rakit-keluarga.js) berjalan tanpa kuota.
 * Naskah yang masih cacat sesudah dua putaran perbaikan DIBATALKAN dengan pesan jelas, tidak pernah diloloskan. Petunjuk: BACA-PENULIS-KELUARGA.md
 */
const fs = require('fs'), path = require('path');
const B = require('./bidikan-keluarga'), P = require('./periksa-keluarga'), A = require('./rakit-keluarga'), K = require('./ide-keluarga'), { NADA_TOKOH, NADA_PENCERITA } = require('./nada-keluarga');
const VERSI = 'keluarga-1.0', MAKS_PANGGILAN = 7, AKAR = path.join(__dirname, '..');
const kt = (s) => String(s || '').trim().split(/\s+/).filter(Boolean), rapi = (s, n = 400) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n), baris = (d) => d.filter(Boolean).join('\n');

// ------------------------------------------------------------------ dunia cerita
const WATAK = {
  bapak: 'Bapak: gengsian, merasa bisa memperbaiki semuanya, suka menunda, langsung membela diri sebelum ditanya. Kausnya selalu JUARA 3 CATUR RT 05', ibu: 'Ibu: cepat marah tapi sayang, hafal letak semua barang, hitung-hitungan soal uang', karin: 'Karin: 5 tahun, anak TK, sok komandan dan detektif, punya aturan sendiri', adik: 'Adik: 3 tahun, polos, jujur di saat yang salah, suka makan',
  nenek: 'Nenek: tenang, usil, sering menang diam-diam', kakek: 'Kakek: suka membanggakan zaman dulu, pura-pura tidak dengar', burt: 'Bu RT: serbatahu urusan tetangga, suka mencatat', buguru: 'Bu Guru: sabar, menahan tawa', warung: 'Bu Warung: ramah, ingat semua utang', kurir: 'kurir: buru-buru, sering salah rumah', teman: 'teman Karin: sainganya di TK', kucing: 'kucing oren tetangga: menatap datar, paling sering dituduh', ayam: 'ayam tetangga'
};
const JELAS_JENIS = { pelaku: 'yang paling ribut mencari ternyata pelakunya sendiri', pegang: 'barangnya dari tadi ada di situ', salah: 'salah paham', baik: 'diam-diam mereka saling menolong', balik: 'yang membuat aturan malah melanggar', sia: 'usaha besar untuk hal yang ternyata tidak perlu', ulang: 'kejadiannya terulang lagi di akhir' };
const NAMA_LAIN = { potong: 'potongan kue', kotak: 'kotak kue', es: 'es krim', belanja: 'belanjaan', kaca: 'kaca pembesar', dompet_kosong: 'dompet kosong', buku_buka: 'buku terbuka', buku_tabungan: 'buku tabungan', obat: 'botol obat', baju: 'baju jemuran', sandal_biru: 'sandal biru', sandal_pink: 'sandal pink', jejak: 'jejak kaki lumpur', ranting: 'ranting', genangan: 'genangan air', kopi: 'cangkir kopi', telur_rak: 'telur satu rak', sirup: 'botol sirup', gelas_sirup: 'gelas sirup', piring_kue: 'piring kue', mobilan: 'mobil-mobilan', kok: 'kok bulu tangkis', buku_pr: 'buku PR', tas_sekolah: 'tas sekolah', jas_hujan: 'jas hujan', dingklik: 'dingklik (bangku kecil)', tangga: 'tangga lipat' };
const namaBarang = () => B.BARANG.map((b) => NAMA_LAIN[b] || b).join(', ');
const namaTempat = (d) => d.map((t) => `${t} (${B.TEMPAT[t].label})`).join(', ');

const ATURAN = `ATURAN KALIMAT (wajib):
- Penonton orang dewasa yang mendengar SEKALI sambil rebahan. Tiap kalimat satu kejadian, pendek (3-10 kata, paling panjang 12), urut, dan jelas siapa berbuat apa.
- Kalimat 1 langsung masalahnya, paling panjang 10 kata, bikin penasaran. Tanpa salam, tanpa perkenalan.
- Tiap kalimat adalah akibat atau jawaban dari kalimat sebelumnya, dan sambungannya terdengar: terus, soalnya, makanya, padahal, ternyata, nah, habis itu, tapi, akhirnya, sementara itu, sorenya, besoknya. Jangan memakai kata sambung yang sama dua kali berturut-turut.
- Setiap pindah tempat atau waktu WAJIB diawali kata penghubung waktu atau sebab ("Malamnya, ...", "Habis itu mereka cari di halaman").
- Bahasa ngobrol sehari-hari: nggak, cuma, terus, kayak, bilang. DILARANG kata buku (merupakan, sehingga, tersebut, namun, ketika), kata puitis, perumpamaan indah, dan kata gaul musiman.
- Lucunya dari KELAKUAN dan alasan orangnya, yang bisa dilihat di gambar; bukan dari komentar "lucu banget", bukan dari mengejek badan, suku, agama, pekerjaan, atau kemampuan orang. Pakai rumus: hal wajar, hal wajar, lalu satu hal konyol yang disebut dengan datar.
- Kalimat jatuh (punchline) pendek, 1-5 kata, nada datar, jeda "lucu".
- Yang berucap langsung HANYA pencerita ("aku") dan SATU tokoh. Ucapan orang lain diceritakan: "Katanya, bukan dia."
- Ucapan tokoh 4 sampai 6 kali sepanjang cerita, tiap ucapan 1-8 kata, seperti orang sungguhan bicara di rumah.
- Tanpa merek, tokoh nyata, sakit parah, kematian, kekerasan (termasuk mencubit dan menjewer), rokok, politik, atau agama. Ibadah tidak dijadikan bahan lucu.
- Angka ditulis dengan huruf.`;

/** contoh mutu diambil dari dua episode yang sudah disetujui; naskahnya ada di gudang privat, jadi tidak ditulis di sini */
function contohMutu() {
  const isi = require('./isi'), out = []; for (const f of ['contoh/film-kue-karin.json', 'contoh/film-sandal.json']) { let n; try { n = isi.baca(f, null); } catch { n = null; } if (!n || !Array.isArray(n.kalimat)) continue; out.push(`CONTOH ${out.length + 1} (pencerita ${n.pencerita || 'kulkas'}):\n${n.kalimat.map((k) => `[${k.siapa || 'pencerita'}, ${k.nada || 'cerita'}] ${k.teks}`).join('\n')}`); }
  return out.length ? `CONTOH EPISODE YANG BAGUS (tiru irama, sebab-akibat, dan cara lucunya; JANGAN tiru isinya):\n${out.join('\n\n')}` : '';
}

// ------------------------------------------------------------------ perintah tiap tahap
function dasar(ide, kr) {
  const pc = (kr || ide).pencerita, tokoh = [...new Set([(kr || ide).tokoh, ...((kr || ide).lain || [])])].filter((t) => WATAK[t]);
  return baris([`SERIAL "Keluarga Karin": cerita lucu 80 detik tentang satu masalah kecil di rumah, untuk orang dewasa. Tiap episode TAMAT sendiri.`, pc ? `PENCERITA: ${P.NAMA_BENDA[pc]} di ${B.rumahPencerita(pc).map((t) => B.TEMPAT[t].label).join(' atau ')}. Dia menyebut dirinya "aku", tahu semuanya, tapi tidak bisa memberi tahu siapa pun. Dia tidak pernah berbicara dengan keluarga itu.` : '', tokoh.length ? `TOKOH:\n${tokoh.map((t) => '- ' + WATAK[t]).join('\n')}` : '']);
}
function mintaKerangka(ide, ingatan, ulang) {
  const bebas = !ide.tokoh || !ide.pencerita, T = Object.keys(B.TEMPAT);
  return `Kamu penulis cerita komedi keluarga. Buat KERANGKA satu episode.

${dasar(ide)}
${bebas ? `IDE DARI PEMILIK CERITA: ${ide.masalah}${ide.ringkas ? `\n${ide.ringkas}` : ''}\nPilih sendiri tokoh utama (${Object.keys(WATAK).filter((t) => !B.hewan(t)).join(', ')}), pencerita, dan kejutannya. Pencerita harus benda yang wajar menyaksikan kejadian: ${B.PENCERITA.map((p) => `${p} (${B.rumahPencerita(p).join('/')})`).join(', ')}.${(ide.hindari || []).length ? ` Jangan ${ide.hindari.join(', ')} (baru dipakai).` : ''}\nWatak:\n${Object.values(WATAK).slice(0, 7).map((x) => '- ' + x).join('\n')}` : `TOKOH UTAMA: ${ide.tokoh}\nMASALAH: ${ide.masalah}\nKEJUTAN: ${ide.kejutan || 'tentukan sendiri'}${ide.jenis ? ` (jenis: ${JELAS_JENIS[ide.jenis] || ide.jenis})` : ''}${ide.bahan ? `\nBAHAN (pakai yang cocok, jangan disalin mentah):\n${ide.bahan}` : ''}`}
TEMPAT yang boleh: ${ide.tempat && ide.tempat.length ? namaTempat([...new Set([...ide.tempat, ...B.rumahPencerita(ide.pencerita)])].filter((t) => B.TEMPAT[t])) + '. Boleh tambah satu dari: ' + T.join(', ') : namaTempat(T)}. Paling banyak 4 tempat, sebagian besar di rumah. Di kamar mandi tidak ada yang mandi atau buang air: hanya antre, bercermin, sikat gigi, mencari barang, atau mengurus keran.
BENDA yang ada gambarnya: ${namaBarang()}; perabot: kulkas, TV, jam dinding, kipas, sofa, lemari, sandal, motor, celengan, tas sekolah, penanak nasi, bantal, jemuran. Benda lain belum bisa digambar, jangan dipakai.
${ingatan.length ? `INGATAN KELUARGA (hal yang pernah terjadi di episode lain; boleh disebut SATU kali sekilas kalau pas, tidak wajib):\n${ingatan.map((x) => '- ' + x).join('\n')}\n` : ''}${ulang ? `Ini penulisan ULANG episode "${ulang}": jalan cerita, bukti, dan leluconnya harus berbeda dari yang biasa terpikir pertama kali.\n` : ''}
SYARAT KERANGKA:
- Enam sampai delapan langkah. Tiap langkah terjadi KARENA langkah sebelumnya (isi "karena").
- Masalahnya makin besar atau makin konyol. Ada tiga usaha atau tiga tersangka; yang ketiga paling tidak terduga.
- "petunjuk": satu hal kecil yang terlihat di awal dan baru terasa artinya setelah kejutan.
- Kejutannya masuk akal dan adil: penonton bisa bilang "oh iya, pantas".
- "penutup": sesudah kejutan ada satu putaran lucu terakhir yang mengulang awal cerita.
- Di suatu titik pencerita berkata "Aku mau bilang. Tapi aku cuma ${ide.pencerita ? P.NAMA_BENDA[ide.pencerita] : '(benda itu)'}."
- "ucap": satu tokoh yang suaranya terdengar, pilih dari: ${B.SUARA.join(', ')}${ide.ucap ? ` (saran: ${ide.ucap})` : ''}.
Jawab JSON: {"tokoh":"","pencerita":"","ucap":"","lain":["tokoh lain yang ikut"],"tempat":["maks 4"],"masalah":"1 kalimat","kenapaPenting":"kenapa ini masalah bagi mereka","petunjuk":"","bukti":["3 benda yang kelihatan"],"langkah":[{"apa":"","karena":"","tempat":"","lucu":""}],"kejutan":"","penutup":""}`;
}
const BENTUK_KALIMAT = `Tiap kalimat berbentuk {"teks":"","siapa":"","nada":"","tempat":"","waktu":"","jeda":""}:
- siapa: kosong untuk pencerita, atau nama tokoh yang berucap. Di "teks" jangan ada nama pembicara atau tanda kutip.
- waktu: ${B.WAKTU.join(', ')} (larut = tengah malam, orang sudah tidur).
- jeda: "lucu" sesudah kalimat jatuh (paling banyak 8 kali), "rapat" kalau langsung disambung, selain itu "biasa".`;
const nadaUntuk = (u) => `- nada pencerita: ${NADA_PENCERITA.join(', ')}. nada ${u}: ${(NADA_TOKOH[u] || []).join(', ')}.`;
function mintaDraf(ide, kr) {
  return `Kamu penulis naskah komedi keluarga yang dikenal karena ceritanya gampang diikuti dan lucunya wajar.

${dasar(ide, kr)}

KERANGKA:
${JSON.stringify({ masalah: kr.masalah, kenapaPenting: kr.kenapaPenting, petunjuk: kr.petunjuk, bukti: kr.bukti, langkah: kr.langkah, kejutan: kr.kejutan, penutup: kr.penutup })}

${ATURAN}

${contohMutu()}

TUGAS: tulis DUA draf berbeda dari kerangka itu, masing-masing 25-31 kalimat dan 150-175 kata (75-88 detik). Draf B memakai urutan lelucon dan kalimat pembuka yang berbeda.
Yang berucap selain pencerita hanya: ${kr.ucap}. Tempat: ${kr.tempat.join(', ')}.
${BENTUK_KALIMAT}
${nadaUntuk(kr.ucap)}
Jawab JSON: {"draf":[{"kalimat":[...]},{"kalimat":[...]}]}`;
}
const tulis = (kal) => kal.map((k, i) => `${i + 1}. [${k.siapa || 'pencerita'}, ${k.nada}, ${k.tempat} ${k.waktu}${k.jeda === 'lucu' ? ', jeda lucu' : ''}] ${k.teks}`).join('\n');
function mintaSunting(ide, kr, draf, masalah) {
  return `Kamu penyunting cerita komedi yang teliti. Kamu membaca sebagai penonton biasa yang mendengar SEKALI.

${dasar(ide, kr)}
KEJUTAN CERITA: ${kr.kejutan}
PETUNJUK DI AWAL: ${kr.petunjuk}

${draf.map((d, i) => `DRAF ${'AB'[i]}:\n${tulis(d)}${masalah[i].length ? `\nTemuan pemeriksa:\n${masalah[i].slice(0, 12).map((m) => `- ${m.no >= 0 ? `kalimat ${m.no + 1}: ` : ''}${m.m}`).join('\n')}` : ''}`).join('\n\n')}

${ATURAN}

TUGAS:
1. Pilih draf yang ceritanya paling gampang diikuti dan paling lucu. Kalimat bagus dari draf lain boleh dipindahkan.
2. Baca kalimat demi kalimat dan betulkan: kalimat yang membuat orang bertanya "kok tiba-tiba?", sebab yang hilang, siapa yang dimaksud tidak jelas, lelucon yang dijelaskan, kejutan yang bocor terlalu awal, petunjuk yang tidak kelihatan di awal.
3. Pastikan akhir ceritanya terasa selesai dan penutupnya mengulang awal cerita dengan lucu.
4. Beri judul, tulisan sampul, caption, dan tagar. Judul dan sampul bikin penasaran tanpa membocorkan kejutan. Isi "nilai" dengan jujur; "kejutan" = seberapa susah akhirnya ditebak penonton.
Hasil akhir 25-31 kalimat, 150-175 kata.
${BENTUK_KALIMAT}
${nadaUntuk(kr.ucap)}
Jawab JSON: {"kalimat":[...],"judul":"4-8 kata","judulSampul":"2 baris dipisah \\n, tiap baris maks 18 huruf","caption":"1 kalimat pertanyaan yang memancing komentar penonton","tagar":["5 kata tanpa #"],"nilai":{"sebabAkibat":1-10,"lucu":1-10,"kejutan":1-10,"aman":true},"ragu":"bagian yang masih kurang, boleh kosong"}`;
}
function mintaPerbaiki(ide, kr, kal, M) {
  return `Betulkan HANYA kalimat yang salah dari naskah komedi keluarga ini. Kalimat lain tidak boleh berubah.

${dasar(ide, kr)}
KEJUTAN CERITA: ${kr.kejutan}

NASKAH:
${tulis(kal)}

YANG SALAH:
${M.map((m) => `- ${m.no >= 0 ? `kalimat ${m.no + 1}: ` : 'seluruh naskah: '}${m.m}`).join('\n')}

${ATURAN}
${nadaUntuk(kr.ucap)}
BENDA yang ada gambarnya: ${namaBarang()}.
Untuk memanjangkan atau memendekkan: sisipkan atau hapus kalimat yang tidak merusak sebab-akibat.
Jawab JSON: {"ganti":[{"no":3,"teks":"","siapa":"","nada":"","tempat":"","waktu":"","jeda":""}],"hapus":[nomor],"sisip":[{"sesudah":7,"teks":"","siapa":"","nada":"","tempat":"","waktu":"","jeda":""}]}`;
}
const PANDUAN_GAMBAR = (kr) => `BIDIKAN SIAP PAKAI (posisi orang dan kamera sudah diatur, kamu hanya memilih):
${B.daftarUntukPenulis(kr.tempat, kr.pencerita)}

ISIAN tiap potongan: {"bidikan":"","kata":"","a":{"siapa":"","gerak":"","emosi":"","emosi2":"","saat":"","barang":""},"b":{...},"c":{...},"d":{...},"barang":"","jumlah":1,"emosi":"","emosi2":"","saat":"","bunyi":"","jam":"23:00"}
- a, b, c, d: orang di gambar (hanya sebanyak yang diminta bidikannya). Isian yang tidak perlu DIHAPUS saja, jangan ditulis kosong.
- gerak: ${B.GERAK.join(', ')}. "pegang" perlu "barang": ${B.PEGANG.join(', ')}. "bawa" perlu "barang": ${B.BAWA.join(', ')}.
- emosi: ${B.EMOSI.join(', ')}. emosi2 = wajah yang berubah pada kata "saat" (satu kata dari kalimat itu).
- emosi/emosi2/saat di luar orang = wajah pencerita. barang (untuk bidikan barang): ${B.BARANG.filter((b) => !B.TIDAK_DISOROT.includes(b)).join(', ')}.
- bunyi (boleh kosong): ${Object.keys(B.BUNYI).join(', ')}.
- kata: untuk potongan kedua dan ketiga, SATU kata dari kalimat itu tempat gambarnya berganti.`;
const ATURAN_GAMBAR = (kr) => `ATURAN:
- Satu potongan untuk kalimat pendek (1-5 kata), dua potongan untuk kalimat 6 kata ke atas. Rata-rata gambar berganti tiap 2-3 detik.
- Gambar MEMPERAGAKAN isi kalimat: siapa yang disebut harus kelihatan, benda yang disebut harus kelihatan (dipegang orangnya atau disorot).
- Jangan membocorkan kejutan: yang belum ketahuan pelakunya jangan diperlihatkan sebelum kalimatnya.
- Kalimat yang diucapkan tokoh: tokoh itu harus ada di gambar, biasanya "dekat" atau "berdua".
- Kalimat jatuh (jeda lucu): wajah datar dari dekat, kucing, atau wajah pencerita.
- ${P.NAMA_BENDA[kr.pencerita]} (pencerita) kelihatan 4-8 kali; di kalimat "Aku mau bilang" pakai "pencerita_jauh".
- Bidikan yang sama tidak dua kali berturut-turut. Pakai paling sedikit 10 macam bidikan.
- Emosi orang mengikuti kejadian, bukan senyum terus.`;
function mintaGambar(ide, kr, kal) {
  return `Kamu sutradara film animasi keluarga. Untuk tiap kalimat, pilih gambar dari daftar bidikan.

${dasar(ide, kr)}
KEJUTAN CERITA (jangan bocor): ${kr.kejutan}

NASKAH (jangan diubah):
${tulis(kal)}

${PANDUAN_GAMBAR(kr)}

${ATURAN_GAMBAR(kr)}

CONTOH isian: {"no":4,"p":[{"bidikan":"berdua","a":{"siapa":"ibu","gerak":"pinggang","emosi":"curiga"},"b":{"siapa":"bapak","gerak":"angkat_bahu","emosi":"nyengir","emosi2":"panik","saat":"dompet"}},{"bidikan":"barang","kata":"dompet","barang":"dompet"}]}
Jawab JSON, satu isian untuk tiap nomor 1-${kal.length}: {"gambar":[{"no":1,"p":[{...}]},...]}`;
}
function mintaPerbaikiGambar(ide, kr, kal, G, M) {
  const no = [...new Set(M.filter((m) => m.no >= 0).map((m) => m.no))], pilih = no.length ? no : kal.map((_, i) => i);
  return `Betulkan pilihan gambar untuk beberapa kalimat film animasi keluarga.

${dasar(ide, kr)}

YANG SALAH:
${M.map((m) => `- ${m.no >= 0 ? `kalimat ${m.no + 1}: ` : 'seluruhnya: '}${m.m}`).join('\n')}

KALIMAT DAN GAMBARNYA SEKARANG:
${pilih.map((i) => `${i + 1}. [${kal[i].siapa || 'pencerita'}, ${kal[i].tempat}] ${kal[i].teks}\n   sekarang: ${JSON.stringify((G[i] || []).map(({ tempat, waktu, ...x }) => x))}`).join('\n')}

${PANDUAN_GAMBAR(kr)}

${ATURAN_GAMBAR(kr)}
Jawab JSON hanya untuk nomor yang diubah: {"gambar":[{"no":4,"p":[{...}]}]}`;
}

// ------------------------------------------------------------------ jawaban AI -> bentuk baku
function bakuKerangka(j, ide) {
  if (!j || typeof j !== 'object') return null; const T = (x) => [...new Set([].concat(x || []).map((t) => String(t).toLowerCase().split(/[ (]/)[0]).filter((t) => B.TEMPAT[t]))];
  const kecil = (x) => rapi(x, 40).toLowerCase(), tokoh = ide.tokoh || (WATAK[kecil(j.tokoh)] && !B.hewan(kecil(j.tokoh)) ? kecil(j.tokoh) : 'karin'), pencerita = ide.pencerita || (B.PENCERITA.includes(kecil(j.pencerita)) ? kecil(j.pencerita) : B.PENCERITA.find((p) => !(ide.hindari || []).includes(p)));
  const langkah = [].concat(j.langkah || []).filter((x) => x && (x.apa || typeof x === 'string')).map((x) => (typeof x === 'string' ? { apa: rapi(x) } : { apa: rapi(x.apa), karena: rapi(x.karena), tempat: rapi(x.tempat, 30), lucu: rapi(x.lucu) })).slice(0, 9);
  let tempat = T(ide.tempat && ide.tempat.length ? [...ide.tempat, ...T(j.tempat)] : j.tempat).slice(0, 4); const r = B.rumahPencerita(pencerita); if (!tempat.some((t) => r.includes(t))) tempat = [r[0], ...tempat].slice(0, 4);
  const ucap = [kecil(j.ucap), ide.ucap, tokoh, 'ibu'].find((x) => B.SUARA.includes(x)); if (langkah.length < 4 || !rapi(j.kejutan || ide.kejutan)) return null;
  return { tokoh, pencerita, ucap, lain: [...new Set([...(ide.lain || []), ...[].concat(j.lain || []).map(kecil)])].filter((t) => WATAK[t] && t !== tokoh).slice(0, 5), tempat, masalah: rapi(j.masalah || ide.masalah), kenapaPenting: rapi(j.kenapaPenting), petunjuk: rapi(j.petunjuk), bukti: [].concat(j.bukti || []).map((x) => rapi(x, 80)).slice(0, 5), langkah, kejutan: rapi(j.kejutan || ide.kejutan), penutup: rapi(j.penutup) };
}
const PENCERITA_LAIN = /^(pencerita|narator|narrator|aku|null|-|kosong|)$/;
/** kalimat mentah -> { teks, siapa, nada, tempat, waktu, jeda }; yang bisa dibetulkan tanpa AI dibetulkan di sini */
function bakuKalimat(L, kr) {
  const out = []; let t = kr.tempat[0], w = 'siang', lucu = 0;
  for (const x of [].concat(L || [])) {
    const k = typeof x === 'string' ? { teks: x } : x || {}, teks = P.rapikanTeks(k.teks); if (!teks || kt(teks).length < 1) continue; let s = String(k.siapa || '').toLowerCase().trim(); if (PENCERITA_LAIN.test(s) || s === kr.pencerita) s = '';
    const tp = String(k.tempat || '').toLowerCase().split(/[ (]/)[0]; if (B.TEMPAT[tp]) t = tp; const wk = String(k.waktu || '').toLowerCase(); if (B.WAKTU.includes(wk)) w = wk;
    const N = s ? NADA_TOKOH[s] || [] : NADA_PENCERITA, nd = String(k.nada || '').toLowerCase().trim(), nada = N.includes(nd) ? nd : N.find((n) => n.endsWith('_' + nd)) || (s ? N[0] || nd : 'cerita'); let jeda = ['rapat', 'biasa', 'lucu'].includes(k.jeda) ? k.jeda : 'biasa'; if (jeda === 'lucu' && ++lucu > 10) jeda = 'biasa';
    const dasarnya = { siapa: s, nada, tempat: t, waktu: w, ...(k.hujan ? { hujan: true } : {}) };
    // terlalu panjang tetapi terdiri dari beberapa kalimat: pecah di titiknya
    const bag = kt(teks).length > P.BATAS.kataPerKalimat ? teks.split(/(?<=[.?!])\s+/) : [teks]; bag.forEach((b, i) => out.push({ teks: P.rapikanTeks(b), ...dasarnya, jeda: i < bag.length - 1 ? 'rapat' : jeda }));
  }
  return out;
}
function terapkanPerbaikan(kal, j, kr) {
  if (!j || typeof j !== 'object') return kal; const L = kal.map((k) => ({ ...k, sisip: [] })), satu = (x, d) => bakuKalimat([{ ...d, ...Object.fromEntries(Object.entries(x).filter(([, v]) => v !== '' && v != null)), siapa: x.siapa === undefined ? d.siapa : x.siapa }], kr);
  for (const x of [].concat(j.ganti || j.perbaikan || [])) { const i = Number(x && x.no) - 1; if (!L[i] || !rapi(x.teks)) continue; const b = satu(x, kal[i]); if (b.length) { const { sisip } = L[i]; L[i] = { ...b[0], sisip }; sisip.push(...b.slice(1)); } }
  for (const x of [].concat(j.sisip || [])) { const i = Number(x && x.sesudah) - 1; if (L[i] && rapi(x.teks)) L[i].sisip.push(...satu(x, { ...kal[i], siapa: '', nada: 'cerita', jeda: 'biasa' })); }
  const buang = new Set([].concat(j.hapus || []).map((n) => Number(n) - 1).filter((n) => n > 0)); if (buang.size > 8) buang.clear();
  return L.flatMap(({ sisip, ...k }, i) => (buang.has(i) ? [] : [k]).concat(sisip));
}
/** judul, sampul, caption, tagar: dirapikan; isi terlarang diganti yang netral */
function bakuJudul(j, ide, prof) {
  const aman = (s) => !P.isiTerlarang(s), jd = [rapi(j.judul, 80).replace(/["“”.]+/g, ''), K.judulIde(ide)].find((x) => x && kt(x).length >= 2 && aman(x)) || 'Cerita di Rumah Karin';
  let s = String(j.judulSampul || '').replace(/\\n/g, '\n').toUpperCase().split('\n').map((x) => rapi(x, 40)).filter(Boolean); if (!s.length || !aman(s.join(' ')) || s.join(' ').length > 44) s = [jd.toUpperCase()];
  if (s.length === 1 && s[0].length > 14) { const w = s[0].split(' '); let b = 1, bd = 1e9; for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd) { bd = d; b = i; } } s = [w.slice(0, b).join(' '), w.slice(b).join(' ')].filter(Boolean); }
  const cp = rapi(j.caption, 180), tg = [prof.tagarWajib, 'ceritalucu', 'keluarga', ...[].concat(j.tagar || [])].map((t) => String(t || '').replace(/^#/, '').replace(/[^\p{L}\p{N}]+/gu, '').toLowerCase()).filter((t) => t && aman(t));
  return { judul: jd, judulSampul: s.slice(0, 2).join('\n'), caption: cp && aman(cp) ? cp : 'Kejadian begini pernah ada di rumah kalian?', tagar: [...new Set(tg)].slice(0, 7) };
}
const bakuGambar = (j, n) => { const G = Array.from({ length: n }, () => []); [].concat((j && (j.gambar || j.kalimat)) || (Array.isArray(j) ? j : [])).forEach((x, i) => { if (!x || typeof x !== 'object') return; const no = Number(x.no) >= 1 ? Number(x.no) - 1 : i, p = [].concat(x.p || x.potongan || (x.bidikan ? [x] : [])).filter((q) => q && q.bidikan); if (G[no] && p.length) G[no] = p; }); return G; };

// ------------------------------------------------------------------ urutan kerja
/**
 * topik = { judul, ringkas, ideId, ...isi ide dari pilihIde }; setelan.ideDipakai = daftar id yang sudah jadi video.
 * alat (untuk uji): { buat(prompt, opsi), render: false | fungsi(naskah, log), cache: folder, jobId, tayang }
 */
async function buatNaskahKeluarga(prof, topik, setelan = {}, log = console.log, alat = {}) {
  const buat = alat.buat || require('./gemini').buatTeks, dipakai = [].concat(setelan.ideDipakai || []).map(String), jobId = String(alat.jobId || process.env.JOB_ID || '').replace(/[^\w-]/g, '_'), dir = alat.cache || path.join(AKAR, '.cache'), fC = jobId ? path.join(dir, `keluarga-${jobId}.json`) : '';
  let C = {}; if (fC) try { C = JSON.parse(fs.readFileSync(fC, 'utf8')); } catch { C = {}; } const simpan = () => { if (!fC) return; try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(fC, JSON.stringify(C)); } catch (e) { log('hasil sementara tidak tersimpan: ' + e.message); } };
  const ide = bacaIde(topik, dipakai); if (C.versi !== VERSI || C.ideId !== ide.id) C = { versi: VERSI, ideId: ide.id }; else log(`melanjutkan hasil sementara (${['kerangka', 'draf', 'sunting', 'gambar'].filter((x) => C[x]).join(', ') || 'kosong'})`);
  let panggilan = 0; const model = C.model || (C.model = {}), catatan = [], catat = (m) => { catatan.push(m); };
  const minta = async (nama, prompt, opsi) => { if (panggilan >= MAKS_PANGGILAN) throw new Error(`Naskah keluarga dibatalkan: sudah ${panggilan} panggilan AI dan belum rapi (tahap ${nama}). Coba lagi nanti, bagian yang sudah jadi tersimpan.`); panggilan++;
    try { const r = await buat(prompt, { json: true, maks: 16384, ...opsi }); model[nama] = r.model; return r.json; }
    catch (e) { /* kuota habis atau server ramai: berhenti, jangan diulang di sini; jawaban yang tidak terbaca dianggap kosong */ if (/HTTP \d|quota|RESOURCE_EXHAUSTED|high demand|overloaded|UNAVAILABLE|tidak menjawab|server ramai|API.?key|fetch/i.test(e.message || '')) throw new Error(`${require('./gemini').pesanRamah(e)} (tahap ${nama}; bagian yang sudah jadi tersimpan) [${String(e.message).slice(0, 120)}]`); log(`tahap ${nama}: ${rapi(e.message, 120)}`); return null; } };
  /** jawaban yang rusak diminta sekali lagi */
  const mintaSah = async (nama, prompt, opsi, olah) => { for (let c = 0; c < 2; c++) { const h = olah(await minta(nama, prompt, c ? { ...opsi, suhu: Math.max(0.3, (opsi.suhu || 0.8) - 0.3) } : opsi)); if (h) return h; log(`jawaban tahap ${nama} rusak atau terpotong, ${c ? 'berhenti' : 'diminta sekali lagi'}`); } throw new Error(`Naskah keluarga dibatalkan: jawaban AI untuk tahap ${nama} rusak dua kali. Coba lagi nanti.`); };

  // 1. kerangka
  if (!C.kerangka) { log(`menyusun kerangka cerita: ${K.judulIde(ide)}…`); C.kerangka = await mintaSah('kerangka', mintaKerangka(ide, K.ingatan(dipakai, ide), topik.ulangDari || setelan.ulangDari), { suhu: 0.95 }, (j) => bakuKerangka(j, ide)); simpan(); }
  const kr = C.kerangka, info = { pencerita: kr.pencerita, ucap: kr.ucap, luar: kr.tempat.filter((t) => B.TEMPAT[t].rumah).length * 2 <= kr.tempat.length };

  // 2. dua draf, 3. penyunting, lalu perbaikan terarah
  if (!C.sunting) {
    if (!C.draf) { log(`menulis dua draf (pencerita ${P.NAMA_BENDA[kr.pencerita]}, yang berucap ${kr.ucap})…`); C.draf = await mintaSah('draf', mintaDraf(ide, kr), { suhu: 1.0 }, (j) => { const d = [].concat((j && j.draf) || (j && j.kalimat ? [j] : [])).map((x) => bakuKalimat(x && (x.kalimat || x), kr)).filter((x) => x.length >= 14).slice(0, 2); return d.length ? d : null; }); simpan(); }
    const M0 = C.draf.map((d) => P.periksaTeks(d, info)); log(`menyunting (${C.draf.map((d, i) => `draf ${'AB'[i]}: ${d.length} kalimat, ${M0[i].length} temuan`).join('; ')})…`);
    C.sunting = await mintaSah('sunting', mintaSunting(ide, kr, C.draf, M0), { suhu: 0.6 }, (j) => { const kal = bakuKalimat(j && j.kalimat, kr); return kal.length >= 14 ? { kal, judul: rapi(j.judul, 90), judulSampul: String(j.judulSampul || '').slice(0, 60), caption: rapi(j.caption, 200), tagar: [].concat(j.tagar || []).map(String).slice(0, 8), nilai: j.nilai || {}, ragu: rapi(j.ragu, 300) } : null; });
    if (C.sunting.nilai && C.sunting.nilai.aman === false) { const r = C.sunting.ragu; delete C.sunting; delete C.draf; simpan(); throw new Error(`Naskah keluarga dibatalkan: penyunting menilai isinya tidak aman${r ? ` (${r})` : ''}.`); }
    simpan();
  }
  let kal = C.sunting.kal, M = P.periksaTeks(kal, info);
  for (let z = C.putaran || 0; M.length && z < 2; z++) {
    log(`memperbaiki teks (putaran ${z + 1}): ${ringkas(M, 160)}`); const j = await minta('perbaikan', mintaPerbaiki(ide, kr, kal, M), { suhu: 0.4, maks: 8192 }), baru = terapkanPerbaikan(kal, j, kr), M2 = P.periksaTeks(baru, info);
    if (bobot(M2) < bobot(M)) { kal = baru; M = M2; } else catat(`perbaikan teks putaran ${z + 1} tidak lebih baik, diabaikan`); C.sunting.kal = kal; C.putaran = z + 1; simpan();
  }
  if (M.length) { const s = ringkas(M, 400); delete C.sunting; delete C.draf; delete C.putaran; delete C.gambar; simpan(); throw new Error(`Naskah keluarga dibatalkan karena masih cacat sesudah dua kali perbaikan: ${s}`); }

  // 4. sutradara: AI memilih bidikan, perakit membetulkan yang bisa dibetulkan tanpa AI
  const jd = bakuJudul(C.sunting, ide, prof), bahan = { ide, pencerita: kr.pencerita, ucap: kr.ucap, ...jd, akhiranJudul: prof.akhiranJudul || '', kalimat: kal };
  if (!C.gambar) { log('memilih gambar tiap kalimat…'); C.gambar = await mintaSah('sutradara', mintaGambar(ide, kr, kal), { suhu: 0.7 }, (j) => { const G = bakuGambar(j, kal.length), ada = G.filter((x) => x.length).length; if (ada < kal.length) catat(`sutradara mengisi ${ada} dari ${kal.length} kalimat`); return ada >= kal.length * 0.7 ? G : null; }); simpan(); }
  bahan.gambar = C.gambar; let r = A.rakit(bahan);
  for (let z = 0; r.masalah.length && z < 2; z++) {
    log(`memperbaiki gambar (putaran ${z + 1}): ${ringkas(r.masalah, 160)}`); const j = await minta('perbaikanGambar', mintaPerbaikiGambar(ide, kr, kal, r.gambar, r.masalah), { suhu: 0.4, maks: 8192 }), G2 = bakuGambar(j, kal.length).map((x, i) => (x.length ? x : r.gambar[i])), r2 = A.rakit({ ...bahan, gambar: G2 });
    if (r2.masalah.length < r.masalah.length) { r = r2; C.gambar = r.gambar; simpan(); } else catat(`perbaikan gambar putaran ${z + 1} tidak lebih baik, diabaikan`);
  }
  if (r.masalah.length) { delete C.gambar; simpan(); throw new Error(`Naskah keluarga dibatalkan karena gambarnya masih cacat: ${ringkas(r.masalah, 400)}`); }

  // 5. diperiksa mesin 3D sungguhan: yang tembus atau menabrak perabot diganti bidikannya, tanpa kuota
  r = await periksaMesin(bahan, r, log, alat.render); C.gambar = r.gambar; simpan();
  catat(`${panggilan} panggilan AI`); [...r.catatan, ...catatan].slice(-40).forEach((x) => log('  · ' + x));
  return { naskah: r.naskah, catatan: [...r.catatan, ...catatan], kerangka: kr, nilai: C.sunting.nilai, model, panggilan, versiPrompt: VERSI, sensitif: false, profil: prof.nama, topik: { judul: r.naskah.judul, ideId: ide.id } };
}
/** paling banyak empat putaran: geser sedikit, lepas gerak, ganti bidikan, lalu gambar polos. Tidak pernah meloloskan yang masih tembus. */
async function periksaMesin(bahan, r, log, render) {
  if (render === false) { r.catatan.push('mesin 3D tidak dijalankan (uji cepat)'); return r; } const cek = typeof render === 'function' ? render : P.periksaRender; let k = null; if (!render) k = await require('../mesin3d/render3d').buka();
  try {
    for (let z = 0; z < 4; z++) {
      const T = await cek(r.naskah, log, k); if (!T.length) { log(z ? `gambar bersih sesudah ${z} kali dibetulkan` : 'gambar bersih: tidak ada yang tembus atau menabrak'); return r; }
      log(`mesin gambar menemukan ${T.length} masalah: ${T.map((t) => `kalimat ${t.no + 1} ${t.m}`).join(' | ').slice(0, 300)}`); /* geseran beberapa sentimeter lebih baik daripada mengganti bidikan */ if (!render && T.every((t) => t.jenis === 'perabot')) { const n = await P.geserPerabot(r.naskah, k, log); if (n && !(await cek(n, log, k)).length) { r.catatan.push(`kalimat ${[...new Set(T.map((t) => t.no + 1))].join(', ')}: posisi digeser menurut pemeriksa perabot`); return { ...r, naskah: n }; } }
      if (z === 3) throw new Error(`Naskah keluarga dibatalkan: gambar masih bermasalah sesudah tiga kali dibetulkan (${T.slice(0, 3).map((t) => `kalimat ${t.no + 1}: ${t.m}`).join('; ')})`);
      const G = JSON.parse(JSON.stringify(r.gambar)), cat = []; A.hindari(T, { ...bahan, gambar: G }, z, (m) => cat.push(m)); const r2 = A.rakit({ ...bahan, gambar: G }); if (r2.masalah.length) throw new Error(`Naskah keluarga dibatalkan: gambar pengganti tidak cocok (${ringkas(r2.masalah, 200)})`); r2.catatan.push(...cat); r = r2;
    }
  } finally { if (k) await k.tutup(); }
  return r;
}
const ringkas = (M, n) => M.map((m) => `${m.no >= 0 ? `kalimat ${m.no + 1}: ` : ''}${m.m}`).join('; ').slice(0, n), bobot = (M) => M.reduce((a, m) => a + (m.no < 0 ? 3 : 1), 0);
/** topik dari produksi -> ide lengkap: isi ide sudah menempel, id dari bank, atau ketikan pemilik */
function bacaIde(topik, dipakai) {
  if (topik.masalah && topik.tokoh && topik.pencerita) return { ...topik, id: topik.id || topik.ideId, musim: topik.musimIde || '' };
  const b = K.IDE.concat(K.LAMA).find((x) => x.id === topik.ideId) || require('./seri-tanggal').ide(topik.ideId); if (b) return { ...b };
  const p = String(topik.ideId || '').split('~'), [m, kj] = String(topik.ringkas || '').split(/\s*Kejutan:\s*/); if (p.length === 3 && B.TOKOH[p[0]] && B.PENCERITA.includes(p[1])) return { id: topik.ideId, judul: topik.judul, tokoh: p[0], pencerita: p[1], tempat: B.rumahPencerita(p[1]).slice(0, 1), lain: [], masalah: rapi(m || topik.judul || p[2].replace(/-/g, ' ')), kejutan: rapi(kj), jenis: '' };
  const d = K.dariKetikan(rapi([topik.judul, topik.ringkas].filter(Boolean).join('. '), 600), dipakai); if (topik.ideId && !d.dariBank) d.id = topik.ideId; return d;
}
/** ide berikutnya untuk produksi: isinya ditempel ke topik supaya ikut tersimpan di riwayat pekerjaan */
async function pilihTopik({ dipakai = [], tahan = [], tayang, log = console.log, buat } = {}) { const x = await K.pilihIde({ dipakai, tahan, tayang, log, buat }); const { musim, ...isi } = x; return { ...isi, ...(musim ? { musimIde: musim } : {}) /* topik.musim dipakai jalur produksi untuk hal lain */, ideId: x.id, judul: K.judulIde(x), ringkas: `${x.masalah}${x.kejutan ? ` Kejutan: ${x.kejutan}` : ''}` }; }

/** dipanggil produksi bila topik kosong. Ide yang terpilih ikut disimpan: pekerjaan yang diulang memakai ide yang sama, bukan ide acak baru */
async function siapkanIde(prof, setelan = {}, log = console.log, alat = {}) {
  const jobId = String(alat.jobId || process.env.JOB_ID || '').replace(/[^\w-]/g, '_'), f = jobId ? path.join(alat.cache || path.join(AKAR, '.cache'), `keluarga-ide-${jobId}.json`) : '';
  if (f) try { const t = JSON.parse(fs.readFileSync(f, 'utf8')); if (t.ideId && t.masalah) { log(`ide yang tadi dipakai lagi: ${t.judul}`); return t; } } catch { /* belum ada */ }
  let tayang = alat.tayang; if (!tayang) try { const j = setelan.jadwal || {}; tayang = require('./kalender-musim').perkiraanTayang({ jamPosting: j.jam, antre: j.antre }); } catch { /* kalender belum ada: tanpa musim */ }
  const t = await pilihTopik({ dipakai: setelan.ideDipakai || [], tahan: setelan.seriTanggal ? require('./seri-tanggal').tahan('3d', tayang) : [], log, buat: alat.buat, tayang }); if (f) try { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(t)); } catch { /* tidak apa */ } return t;
}

const adaId = (id) => K.IDE.concat(K.LAMA).some((x) => x.id === id);

module.exports = { buatNaskahKeluarga, pilihTopik, siapkanIde, adaId, bacaIde, periksaMesin, bakuKerangka, bakuKalimat, bakuGambar, bakuJudul, terapkanPerbaikan, mintaKerangka, mintaDraf, mintaSunting, mintaPerbaiki, mintaGambar, mintaPerbaikiGambar, contohMutu, VERSI, MAKS_PANGGILAN, WATAK };
