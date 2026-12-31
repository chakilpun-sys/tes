'use strict';
/**
 * Penulis cerita Keluarga Karin (Pojok Bersuara, mesin film): ide -> kerangka -> dua draf -> penyunting -> juri -> sutradara -> mesin 3D -> mata kedua -> naskah film yang sah.
 * Tiap kalimat membawa isian "lihat" (siapa berbuat apa dengan benda apa); kejadiannya dipilih dari daftar yang memang bisa digambar (kejadian-keluarga.js).
 * Juri dikalibrasi dengan patokan bagus dan buruk (juri-keluarga.js); sesudah gambarnya jadi, AI yang tidak diberi tahu kalimatnya menyebut apa yang dia lihat (mata-keluarga.js).
 * Panggilan AI: 6 bila lancar, paling banyak MAKS_PANGGILAN, semuanya dalam BATAS_MENIT. Hasil tiap tahap disimpan di .cache/keluarga-<job>.json, jadi percobaan ulang
 * pekerjaan yang sama melanjutkan dari tahap terakhir. Pemeriksa (periksa-keluarga.js) dan perakit (rakit-keluarga.js) berjalan tanpa kuota.
 * Naskah yang cacat, yang tidak lolos juri, atau yang gambarnya tidak cocok DIBATALKAN dengan pesan jelas, tidak pernah diloloskan. Petunjuk: BACA-PENULIS-KELUARGA.md
 */
const fs = require('fs'), path = require('path');
const B = require('./bidikan-keluarga'), P = require('./periksa-keluarga'), A = require('./rakit-keluarga'), K = require('./ide-keluarga'), J = require('./kejadian-keluarga'), GY = require('./gaya-keluarga'), JD = require('./judul-keluarga'), JR = require('./juri-keluarga'), AL = require('./alur-keluarga'), MR = require('./mirip-keluarga'), { NADA_TOKOH, NADA_PENCERITA } = require('./nada-keluarga');
const VERSI = 'keluarga-2.3', MAKS_PANGGILAN = 20, BATAS_MENIT = 35, AKAR = path.join(__dirname, '..');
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
- Penonton orang dewasa yang mendengar SEKALI sambil rebahan. Tiap kalimat satu kejadian, 3-10 kata, paling panjang 12, urut, dan jelas siapa berbuat apa.
- Kalimat 1 langsung masalahnya, paling panjang 10 kata, bikin penasaran. Tanpa salam, tanpa perkenalan. Pencerita memperkenalkan diri paling banyak SATU kalimat, sesudah masalahnya jelas.
- Kebanyakan kalimat terdiri dari DUA pecahan: yang pertama kejadiannya, yang kedua 1-4 kata, nakal, dan jatuhnya di ujung. Jangan menulis laporan "Terus Bapak ke dapur mengambil gelas."
- Pencerita punya pendapat, kebiasaan, dan keluhan sendiri. Dia mengomentari kelakuan orang dengan datar, bukan melaporkan.
- Di antara tiga kalimat berurutan harus ada satu yang membalik (padahal, malah, ternyata, eh) atau menaikkan taruhan (sampai, tinggal, soalnya).
- Tiap kalimat terjadi KARENA kalimat sebelumnya, atau membaliknya. Paling sedikit separuh kalimat pencerita menyebut sebab, akibat, atau kebalikannya (soalnya, makanya, jadi, padahal, tapi, malah, sampai, akhirnya, biar, katanya); yang cuma urutan (terus, habis itu) paling banyak seperlima. Tidak ada yang "tiba-tiba" atau kebetulan.
- Tiap usaha dijawab akibatnya paling lambat tiga kalimat kemudian. Petunjuk disebut sambil lalu, tidak ditunjuk-tunjuk, dan bukan jawabannya. Kalimat terakhir menagih sesuatu dari paruh awal dengan keadaan yang berbeda.
- Sambungan antar kalimat terdengar, tetapi kata sambung yang sama paling banyak DUA kali sepanjang cerita dan tidak pernah berturut-turut. Banyak kalimat langsung mulai dari kejadiannya.
- Setiap pindah tempat atau waktu WAJIB diawali kata penghubung waktu atau sebab ("Malamnya, ...", "Jadi mereka cari di halaman").
- Bahasa rumah: nggak, cuma, nyari, ngumpet, bikin, ngasih, nanya, kayak, bilang. DILARANG kata buku berawalan me- dan ber- kalau ada bentuk rumahnya (mencari, bertanya, membawa, berlari), juga merupakan, sehingga, tersebut, namun, ketika. Tanpa kata puitis dan kata gaul musiman.
- Lucunya dari KELAKUAN dan alasan konyol orangnya, yang bisa dilihat di gambar. Bukan dari "lucu banget", bukan dari mengejek badan, suku, agama, pekerjaan, atau kemampuan orang.
- Kalimat jatuh pendek, 1-5 kata, nada datar, jeda "lucu".
- Empat sumber lucu yang paling disukai pemilik; pakai paling sedikit DUA, dengan kejadian dan kata-katamu sendiri: (1) tokoh menarik kesimpulan yang salah dengan sangat yakin, diucapkan pendek tepat sesudah buktinya menunjuk ke arah lain; (2) yang kena tuduh atau repot orang yang salah, sedangkan pencerita dan penonton sudah tahu yang benar, jadi gemas; (3) sesuatu yang disebut sambil lalu di depan kembali lagi dan artinya berubah; (4) pembenaran pendek sesudah ketahuan salah, yang langsung memperlihatkan wataknya. Masalahnya sendiri harus yang hampir semua keluarga pernah alami.
- Yang berucap langsung HANYA pencerita ("aku") dan SATU tokoh. Ucapan orang lain diceritakan, paling banyak dua kali ("Katanya, cuma mau lihat").
- Ucapan tokoh 4 sampai 6 kali sepanjang cerita, tiap ucapan 1-8 kata, seperti orang sungguhan bicara di rumah.
- Jangan menulis singkatan yang dieja (HP, TV, PR): tulis ponsel, tivi, tugas sekolah. Angka ditulis dengan huruf.
- Tanpa merek, tokoh nyata, sakit parah, kematian, kekerasan (termasuk mencubit dan menjewer), rokok, politik, atau agama. Ibadah tidak dijadikan bahan lucu.`;
const ATURAN_LIHAT = `ISIAN "lihat" (wajib di tiap kalimat) = apa yang TERLIHAT di layar waktu kalimat itu diucapkan, kata-kata dari daftar saja, dipisah spasi: siapa + perbuatan atau keadaan + benda.
Contoh: "karin umpetin permen", "ibu bapak beri uang", "bapak naik tangga", "hujan karin", "adik makan kue", "aku" (wajah pencerita).
- Uji tiap kalimat: kalau suaranya dimatikan dan gambarnya dilihat satu detik, orang bilang kejadian apa? "Orang berdiri" berarti kalimatnya harus diganti. Paling banyak 6 kalimat yang gambarnya cuma orang berdiri atau berbicara.
- Kata kerja di kalimat harus sama dengan perbuatan di "lihat". Kalimat bilang hujan, "lihat" berisi hujan. Jangan menceritakan kejadian yang tidak ada di daftar.
- Bukan "aku" terus: wajah pencerita 4 sampai 6 kalimat saja.`;


// ------------------------------------------------------------------ perintah tiap tahap
function dasar(ide, kr) {
  const pc = (kr || ide).pencerita, tokoh = [...new Set([(kr || ide).tokoh, ...((kr || ide).lain || [])])].filter((t) => WATAK[t]);
  return baris([`SERIAL "Keluarga Karin": cerita lucu 80 detik tentang satu masalah kecil di rumah, untuk orang dewasa. Tiap episode TAMAT sendiri.`, pc ? `PENCERITA: ${P.NAMA_BENDA[pc]} di ${B.rumahPencerita(pc).map((t) => B.TEMPAT[t].label).join(' atau ')}. Dia menyebut dirinya "aku", tahu semuanya, tapi tidak bisa memberi tahu siapa pun. Dia tidak pernah berbicara dengan keluarga itu.` : '', pc ? GY.suaraUntuk(pc) : '', tokoh.length ? `TOKOH:\n${tokoh.map((t) => '- ' + WATAK[t]).join('\n')}` : '']);
}
const daftarKejadian = (tempat) => `KEJADIAN YANG BISA DIGAMBAR (hanya ini; pakai id-nya di isian "lihat"):\n${J.daftar(tempat)}`;
const daftarBenda = () => `BENDA yang ada gambarnya: ${namaBarang()}; perabot: kulkas, tivi, jam dinding, kipas, sofa, lemari, sandal, motor, celengan, tas sekolah, penanak nasi, bantal, jemuran. Benda lain belum bisa digambar, jangan dipakai.`;
function mintaKerangka(ide, ingatan, ulang, kritik) {
  const bebas = !ide.tokoh || !ide.pencerita, T = Object.keys(B.TEMPAT);
  return `Kamu penulis cerita komedi keluarga. Buat KERANGKA satu episode.

${dasar(ide)}
${bebas ? `IDE DARI PEMILIK CERITA: ${ide.masalah}${ide.ringkas ? `\n${ide.ringkas}` : ''}\nPilih sendiri tokoh utama (${Object.keys(WATAK).filter((t) => !B.hewan(t)).join(', ')}), pencerita, dan kejutannya. Pencerita harus benda yang wajar menyaksikan kejadian: ${B.PENCERITA.map((p) => `${p} (${B.rumahPencerita(p).join('/')})`).join(', ')}.${(ide.hindari || []).length ? ` Jangan ${ide.hindari.join(', ')} (baru dipakai).` : ''}\nWatak:\n${Object.values(WATAK).slice(0, 7).map((x) => '- ' + x).join('\n')}` : `TOKOH UTAMA: ${ide.tokoh}\nMASALAH: ${ide.masalah}\nKEJUTAN: ${ide.kejutan || 'tentukan sendiri'}${ide.jenis ? ` (jenis: ${JELAS_JENIS[ide.jenis] || ide.jenis})` : ''}${ide.bahan ? `\nBAHAN (pakai yang cocok, jangan disalin mentah):\n${ide.bahan}` : ''}`}
TEMPAT yang boleh: ${ide.tempat && ide.tempat.length ? namaTempat([...new Set([...ide.tempat, ...B.rumahPencerita(ide.pencerita)])].filter((t) => B.TEMPAT[t])) + '. Boleh tambah satu dari: ' + T.join(', ') : namaTempat(T)}. Paling banyak 4 tempat, sebagian besar di rumah. Di kamar mandi tidak ada yang mandi atau buang air: hanya antre, bercermin, sikat gigi, mencari barang, atau mengurus keran.
${daftarBenda()}
${daftarKejadian()}
${ingatan.length ? `INGATAN KELUARGA (hal yang pernah terjadi di episode lain; boleh disebut SATU kali sekilas kalau pas, tidak wajib):\n${ingatan.map((x) => '- ' + x).join('\n')}\n` : ''}${ulang ? `Ini penulisan ULANG episode "${ulang}": jalan cerita, bukti, dan leluconnya harus berbeda dari yang biasa terpikir pertama kali.\n` : ''}${kritik ? `KRITIK JURI pada percobaan sebelumnya (jangan diulang): ${kritik}\n` : ''}
${GY.bedahContoh()}
POLA ALUR, pilih SATU yang paling cocok dengan ide ini (jangan selalu yang pertama): ${Object.entries(AL.POLA).map(([a, b]) => `${a} (${b})`).join('; ')}.

SYARAT KERANGKA:
- Enam sampai delapan langkah. Tiap langkah terjadi KARENA langkah sebelumnya (isi "karena"), dan tiap langkah bisa DILIHAT: isi "lihat" dengan siapa + perbuatan atau keadaan + benda dari daftar di atas.
- "panggung": satu benda atau tempat yang keadaannya berubah terus sepanjang cerita, dan "berubah": 4 sampai 6 keadaannya berurutan (contoh: ember kosong, ember penuh, ember kedua, lantai penuh ember).
- Masalahnya makin besar atau makin konyol. Ada tiga usaha atau tiga tersangka; yang ketiga paling tidak terduga. Tiap orang punya ALASAN konyol untuk kelakuannya (biar, soalnya, supaya).
- Tidak ada yang terjadi kebetulan atau tiba-tiba. Keadaan paling genting pun datang karena kelakuan orang di langkah sebelumnya.
- "sebenarnya": siapa melakukan apa, dan KENAPA. Alasannya harus masuk akal untuk orang itu. "dikira": apa yang dipercaya semua orang sampai jawabannya terbuka, dan kenapa kelihatannya benar. Dua-duanya harus berbeda, dan semua langkah sebelum kejutan mendukung "dikira".
- Uji sendiri: kalau satu langkah dibuang dan ceritanya tetap jalan, langkah itu diganti. Kalau orang sudah bisa menebak pelaku DAN alasannya sebelum dua pertiga cerita, kejutannya diganti.
- "petunjuk": satu hal kecil yang terlihat di gambar pada paruh awal, tampak tidak ada hubungannya, dan baru terasa artinya setelah kejutan; petunjuk BUKAN jawabannya (jangan memperlihatkan barang atau pelaku yang nanti jadi jawaban); "petunjukLihat" = isian lihat-nya, harus dari daftar.
- Kejutannya masuk akal dan adil: penonton bisa bilang "oh iya, pantas".
- "sampingan": satu lelucon kecil di sepertiga awal (kebiasaan konyol seseorang, atau benda yang diperlakukan aneh).
- "penutup": sesudah kejutan ada satu putaran lucu terakhir: lelucon sampingan tadi kembali dengan akibat yang lebih besar, atau kebiasaan konyol seseorang diulang oleh orang yang paling tidak pantas. "penutupLihat" = gambar terakhirnya: benda dari awal cerita dalam keadaan yang jauh berbeda. Bukan orang berjajar, bukan nasihat.
- "usaha": apa yang dilakukan pencerita semampunya sebagai benda (berbunyi, tetap terbuka, jatuh, diam seribu bahasa) waktu dia tahu jawabannya.
- "ucap": satu tokoh yang suaranya terdengar, pilih dari: ${B.SUARA.join(', ')}${ide.ucap ? ` (saran: ${ide.ucap})` : ''}.
Jawab JSON: {"pola":"","tokoh":"","pencerita":"","ucap":"","lain":["tokoh lain yang ikut"],"tempat":["maks 4"],"masalah":"1 kalimat","sebenarnya":"","dikira":"","kenapaPenting":"kenapa ini masalah bagi mereka","panggung":"","berubah":["4-6 keadaan"],"petunjuk":"","petunjukLihat":"","sampingan":"","usaha":"","bukti":["3 benda yang kelihatan"],"langkah":[{"apa":"","karena":"","tempat":"","lihat":"","lucu":""}],"kejutan":"","penutup":"","penutupLihat":""}`;
}
const BENTUK_KALIMAT = `Tiap kalimat berbentuk {"teks":"","peran":"","lihat":"","siapa":"","nada":"","tempat":"","waktu":"","jeda":""}:
- siapa: kosong untuk pencerita, atau nama tokoh yang berucap. Di "teks" jangan ada nama pembicara atau tanda kutip.
- waktu: ${B.WAKTU.join(', ')} (larut = tengah malam, orang sudah tidur).
- peran: tugas kalimat itu di alurnya, satu atau dua kata dari: ${Object.entries(AL.PERAN).map(([a, b]) => `${a} (${b})`).join('; ')}.
- jeda: "lucu" sesudah kalimat jatuh (paling banyak 8 kali), "rapat" kalau langsung disambung, selain itu "biasa".`;
const nadaUntuk = (u) => `- nada pencerita: ${NADA_PENCERITA.join(', ')}. nada ${u}: ${(NADA_TOKOH[u] || []).join(', ')}.`;
const ringkasKerangka = (kr) => JSON.stringify({ pola: kr.pola, masalah: kr.masalah, sebenarnya: kr.sebenarnya, dikira: kr.dikira, kenapaPenting: kr.kenapaPenting, panggung: kr.panggung, berubah: kr.berubah, petunjuk: kr.petunjuk, petunjukLihat: kr.petunjukLihat, sampingan: kr.sampingan, usahaPencerita: kr.usaha, bukti: kr.bukti, langkah: kr.langkah, kejutan: kr.kejutan, penutup: kr.penutup, penutupLihat: kr.penutupLihat });
function mintaDraf(ide, kr, kritik) {
  return `Kamu penulis naskah komedi keluarga yang dikenal karena ceritanya gampang diikuti dan lucunya wajar.

${dasar(ide, kr)}

KERANGKA:
${ringkasKerangka(kr)}

${ATURAN}

DARI DATAR KE HIDUP:
${GY.teksUbah()}

${ATURAN_LIHAT}
${daftarKejadian(kr.tempat)}
${daftarBenda()}

${GY.contohMutu(ide)}
${kritik ? `\nKRITIK JURI pada percobaan sebelumnya (jangan diulang): ${kritik}\n` : ''}
TUGAS: tulis DUA draf berbeda dari kerangka itu, masing-masing 21-27 kalimat dan 145-165 kata (75-85 detik). Draf B memakai urutan lelucon dan kalimat pembuka yang berbeda.
Yang berucap selain pencerita hanya: ${kr.ucap}. Tempat: ${kr.tempat.join(', ')}.
${BENTUK_KALIMAT}
${nadaUntuk(kr.ucap)}
Jawab JSON: {"draf":[{"kalimat":[...]},{"kalimat":[...]}]}`;
}
const tulis = (kal) => kal.map((k, i) => `${i + 1}. [${k.siapa || 'pencerita'}, ${k.nada}, ${k.tempat} ${k.waktu}${k.peran ? `, peran ${k.peran}` : ''}${k.jeda === 'lucu' ? ', jeda lucu' : ''}] ${k.teks}${k.lihat ? ` {lihat: ${k.lihat}}` : ''}`).join('\n');
function mintaSunting(ide, kr, draf, masalah) {
  return `Kamu penyunting cerita komedi yang teliti. Kamu membaca sebagai penonton biasa yang mendengar SEKALI.

${dasar(ide, kr)}
KEJUTAN CERITA: ${kr.kejutan}
PETUNJUK DI AWAL: ${kr.petunjuk}
PENUTUP: ${kr.penutup}

${draf.map((d, i) => `DRAF ${'AB'[i]}:\n${tulis(d)}${masalah[i].length ? `\nTemuan pemeriksa:\n${masalah[i].slice(0, 14).map((m) => `- ${m.no >= 0 ? `kalimat ${m.no + 1}: ` : ''}${m.m}`).join('\n')}` : ''}`).join('\n\n')}

${ATURAN}

DARI DATAR KE HIDUP:
${GY.teksUbah()}

${ATURAN_LIHAT}
${daftarKejadian(kr.tempat)}

TUGAS:
1. Pilih draf yang ceritanya paling gampang diikuti dan paling lucu. Kalimat bagus dari draf lain boleh dipindahkan.
2. Baca kalimat demi kalimat dan betulkan: kalimat yang membuat orang bertanya "kok tiba-tiba?", sebab yang hilang, siapa yang dimaksud tidak jelas, lelucon yang dijelaskan, kejutan yang bocor terlalu awal, petunjuk yang tidak kelihatan di awal.
   Penonton TIDAK PERNAH membaca kerangka. Jadi: alasan pelakunya harus terucap jelas dalam satu kalimat sesudah jawabannya terbuka; "dia" dan "itu" harus jelas siapa; "padahal" dan "tapi" harus benar-benar berlawanan dengan kalimat sebelumnya, "makanya" dan "soalnya" harus benar-benar akibat atau sebab; orang tidak tahu-tahu sudah di tempat lain.
3. Tulis ulang setiap kalimat yang datar seperti laporan supaya terdengar suara penceritanya. Baca keras-keras: kalau orang rumah tidak bicara begitu, ganti.
4. Pastikan akhir ceritanya terasa selesai dan penutupnya mengulang awal cerita dengan lucu dan KELIHATAN.
5. Beri TIGA usulan judul dan TIGA usulan tulisan sampul: masalahnya yang ditulis, bukan jawabannya. Jangan menyebut benda, tempat, atau pelaku dari kejutan, jangan memakai kata "ternyata".
Hasil akhir 21-27 kalimat, 145-165 kata.
${BENTUK_KALIMAT}
${nadaUntuk(kr.ucap)}
Jawab JSON: {"kalimat":[...],"judul":["4-8 kata","",""],"judulSampul":["2 baris dipisah \\n, tiap baris maks 18 huruf","",""],"caption":"1 kalimat pertanyaan yang memancing komentar penonton","tagar":["5 kata tanpa #"],"aman":true,"ragu":"bagian yang masih kurang, boleh kosong"}`;
}
/** tahap bumbu: ceritanya sudah urut, sekarang khusus membuatnya hidup. Hanya mengganti isi kalimat, tidak menambah atau membuang */
function mintaBumbu(ide, kr, kal) {
  return `Kamu pelawak yang membumbui naskah yang ceritanya SUDAH benar. Urutan kejadian, pelaku, petunjuk, dan jawabannya tidak boleh berubah.

${dasar(ide, kr)}
KEJUTAN CERITA: ${kr.kejutan}

NASKAH:
${tulis(kal)}

DELAPAN CARA MEMBUMBUI (datar -> hidup):
1. Potong, yang mengejutkan di ujung: "Karin menunggu di depan pintu sampai ketiduran." -> "Karin jaga pintu. Lima menit. Terus ketiduran."
2. Benda ikut punya perasaan: "Bapak ambil obeng untuk membetulkan kursi." -> "Bapak ambil obeng. Kursinya, langsung takut."
3. Reaksi, bukan penjelasan: "Ibu bertanya siapa yang makan, semua diam." -> "Ibu nanya, siapa yang makan. Sepi."
4. Mulut bilang A, bukti bilang B: "Adik diam karena takut ketahuan." -> "Adik diam. Tapi mulutnya, masih bunyi kriuk."
5. Kena yang tidak salah: "Kucing dituduh, padahal cuma lewat." -> "Yang ditangkap, kucing. Alasannya, mukanya mencurigakan."
6. Detail kecil yang tepat: "Dia menunggu paket sejak pagi." -> "Paketnya ditunggu dari subuh. Kurirnya saja belum mandi."
7. Pencerita tersinggung atau pasrah: "Uangku diambil lagi." -> "Aku dikocok lagi. Aku celengan, bukan kopi."
8. Pembenaran yang memperlihatkan watak: "Bapak ketiduran waktu berjaga." -> "Bapak merem. Katanya, jaga pakai telinga."
Contoh itu jangan disalin; pakai caranya dengan kejadian di naskah ini.

TUGAS:
- Cari kalimat yang cuma melaporkan kejadian. Ganti 6 sampai 9 di antaranya, dengan paling sedikit empat cara yang berbeda.
- Kejadian dan sebabnya tetap terdengar. Kalimat pengganti paling banyak 12 kata; jumlah kata seluruh naskah paling banyak 165.
- Jangan mengganti kalimat pertama, kalimat yang membuka jawaban, dan kalimat yang sudah lucu. Isian "lihat", tempat, waktu, dan siapa yang berucap tetap.
- Baca ulang dari awal sebagai orang yang baru mendengar. Bumbu yang membuat bingung dibuang: jelas lebih penting daripada lucu.
${nadaUntuk(kr.ucap)}
Jawab JSON: {"ganti":[{"no":3,"teks":"","nada":"","jeda":""}]}`;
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

DARI DATAR KE HIDUP:
${GY.teksUbah()}

${ATURAN_LIHAT}
${daftarKejadian(kr.tempat)}
${daftarBenda()}
${nadaUntuk(kr.ucap)}
Untuk memanjangkan atau memendekkan: sisipkan atau hapus kalimat yang tidak merusak sebab-akibat. Kalimat pengganti harus tetap nyambung dengan kalimat sebelum dan sesudahnya.
Jawab JSON: {"ganti":[{"no":3,"teks":"","peran":"","lihat":"","siapa":"","nada":"","tempat":"","waktu":"","jeda":""}],"hapus":[nomor],"sisip":[{"sesudah":7,"teks":"","peran":"","lihat":"","siapa":"","nada":"","tempat":"","waktu":"","jeda":""}]}`;
}
/** tambahan untuk sutradara: tiap kalimat membawa apa yang WAJIB kelihatan dan satu gambar yang pasti bisa dibuat */
function pesanGambar(ide, kr, kal) { let S = []; try { S = A.saran({ kalimat: kal, pencerita: kr.pencerita, ucap: kr.ucap, tokoh: kr.tokoh, musim: ide.musim }); } catch { /* tanpa saran pun sutradara bisa memilih */ } return kal.map((k, i) => { const w = J.wajib(k); return (w ? `\n   WAJIB KELIHATAN: ${w}` : '') + (S[i] ? `\n   saran: ${JSON.stringify(S[i])}` : ''); }); }
const tulisGambar = (ide, kr, kal) => { const X = pesanGambar(ide, kr, kal); return tulis(kal).split('\n').map((b, i) => b + X[i]).join('\n'); };
const PANDUAN_GAMBAR = (kr) => `BIDIKAN SIAP PAKAI (posisi orang dan kamera sudah diatur, kamu hanya memilih):
${B.daftarUntukPenulis(kr.tempat, kr.pencerita)}

ISIAN tiap potongan: {"bidikan":"","kata":"","a":{"siapa":"","gerak":"","emosi":"","emosi2":"","saat":"","barang":""},"b":{...},"c":{...},"d":{...},"barang":"","barang2":"","jumlah":1,"cuaca":"","keadaan":"","gosong":false,"emosi":"","emosi2":"","saat":"","bunyi":"","jam":"23:00"}
- a, b, c, d: orang di gambar (hanya sebanyak yang diminta bidikannya). Isian yang tidak perlu DIHAPUS saja, jangan ditulis kosong.
- gerak: ${B.GERAK.join(', ')}. "pegang" perlu "barang": ${B.PEGANG.join(', ')}. ${B.G_PAMER.map((x) => `"${x}"`).join(', ')} (memperlihatkan barangnya) perlu "barang" yang sama. "bawa" perlu "barang": ${B.BAWA.join(', ')}. "minum" boleh "barang": ${Object.keys(B.MINUM).join(', ')}. "makan" boleh "barang": ${B.SANTAP.join(', ')}.
- emosi: ${B.EMOSI.join(', ')}. emosi2 = wajah yang berubah pada kata "saat" (satu kata dari kalimat itu).
- emosi/emosi2/saat di luar orang = wajah pencerita. barang (untuk bidikan barang dan barang_dan; "barang2" = benda lain di sampingnya, "jumlah" = berapa banyak): ${B.BARANG.filter((b) => !B.TIDAK_DISOROT.includes(b)).join(', ')}.
- cuaca: ${Object.keys(B.CUACA).join(', ')} (di luar rumah atau di bidikan jendela). keadaan: ${Object.keys(B.KEADAAN).join(', ')}. Yang sudah mulai di cerita berlanjut sendiri, tidak perlu diulang.
- bunyi (boleh kosong): ${Object.keys(B.BUNYI).join(', ')}.
- kata: untuk potongan kedua dan ketiga, SATU kata dari kalimat itu tempat gambarnya berganti.`;
const ATURAN_GAMBAR = (kr) => `ATURAN:
- Gambar MEMPERAGAKAN isi kalimat menurut isian {lihat}: kejadian yang disebut harus sedang terjadi, siapa yang disebut harus kelihatan sedang berbuat, benda yang disebut ada di tangannya atau di dekatnya.
- "WAJIB KELIHATAN" ditagih pemeriksa: isinya harus tampak di salah satu potongan kalimat itu. "saran" = gambar yang pasti bisa dibuat dan sudah memperlihatkannya: pakai, atau ganti HANYA dengan yang lebih jelas atau lebih lucu, lalu tambah potongan akibat atau reaksinya.
- Berdiri tersenyum hanya untuk kalimat yang isinya memang begitu. Dari dekat ("dekat") hanya wajah yang kelihatan: melompat, joget, dan barang besar perlu "utuh" atau "sendiri".
- Mendung dan hujan hanya terbaca bila langitnya masuk gambar: "langit", "jendela", "tengok_jendela", atau di luar rumah.
- Kalau ada bidikan khusus untuk perbuatannya (naik, tabur, umpet, beri, salim, jatuh, masak, taruh, atas_lemari, langit, bocor, …), pakai itu, bukan "dekat".
- TIDAK BOLEH ada ruangan kosong. Kucing atau ayam hanya bila disebut. Benda yang tidak disebut jangan disorot.
- Orang yang cuma berdiri atau berhadapan paling banyak 8 kalimat, tidak dua kalimat berurutan.
- Satu potongan untuk kalimat pendek (1-5 kata). Dua potongan untuk kalimat yang berisi dua kejadian atau lebih dari 6 kata: kejadiannya, lalu akibatnya atau reaksi orang lain. Seluruhnya 32-40 potongan, rata-rata gambar berganti tiap 2-3 detik.
- Jangan membocorkan kejutan: yang belum ketahuan pelakunya jangan diperlihatkan sebelum kalimatnya.
- Kalimat yang diucapkan tokoh: tokoh itu harus ada di gambar, biasanya "dekat" atau "berdua".
- Kalimat jatuh (jeda lucu): akibatnya, wajah datar dari dekat, atau wajah pencerita.
- ${P.NAMA_BENDA[kr.pencerita]} (pencerita) kelihatan 4-8 kali.
- Kejadian yang berulang memakai bidikan yang sama dengan satu hal yang berbeda. Selain itu, bidikan yang sama tidak dua kali berturut-turut. Pakai paling sedikit 10 macam bidikan.
- Emosi orang mengikuti kejadian, bukan senyum terus. "curiga" dan gerak "mikir" paling banyak dua kali.`;
function mintaGambar(ide, kr, kal) {
  return `Kamu sutradara film animasi keluarga. Untuk tiap kalimat, pilih gambar dari daftar bidikan.

${dasar(ide, kr)}
KEJUTAN CERITA (jangan bocor): ${kr.kejutan}

NASKAH (jangan diubah):
${tulisGambar(ide, kr, kal)}

${PANDUAN_GAMBAR(kr)}

${ATURAN_GAMBAR(kr)}

CONTOH isian: {"no":4,"p":[{"bidikan":"berdua","a":{"siapa":"ibu","gerak":"pinggang","emosi":"curiga"},"b":{"siapa":"bapak","gerak":"angkat_bahu","emosi":"nyengir","emosi2":"panik","saat":"dompet"}},{"bidikan":"barang_dan","kata":"dompet","barang":"dompet","a":{"siapa":"bapak","emosi":"panik"}}]}
Jawab JSON, satu isian untuk tiap nomor 1-${kal.length}: {"gambar":[{"no":1,"p":[{...}]},...]}`;
}
function mintaPerbaikiGambar(ide, kr, kal, G, M) {
  const no = [...new Set(M.filter((m) => m.no >= 0).map((m) => m.no))], pilih = no.length ? no : kal.map((_, i) => i), X = pesanGambar(ide, kr, kal);
  return `Betulkan pilihan gambar untuk beberapa kalimat film animasi keluarga.

${dasar(ide, kr)}

YANG SALAH:
${M.map((m) => `- ${m.no >= 0 ? `kalimat ${m.no + 1}: ` : 'seluruhnya: '}${m.m}`).join('\n')}

KALIMAT DAN GAMBARNYA SEKARANG:
${pilih.map((i) => `${i + 1}. [${kal[i].siapa || 'pencerita'}, ${kal[i].tempat}] ${kal[i].teks}${kal[i].lihat ? ` {lihat: ${kal[i].lihat}}` : ''}\n   sekarang: ${JSON.stringify((G[i] || []).map(({ tempat, waktu, ...x }) => x))}${X[i]}`).join('\n')}

${PANDUAN_GAMBAR(kr)}

${ATURAN_GAMBAR(kr)}
Jawab JSON hanya untuk nomor yang diubah: {"gambar":[{"no":4,"p":[{...}]}]}`;
}

// ------------------------------------------------------------------ jawaban AI -> bentuk baku
function bakuKerangka(j, ide) {
  if (!j || typeof j !== 'object') return null; const T = (x) => [...new Set([].concat(x || []).map((t) => String(t).toLowerCase().split(/[ (]/)[0]).filter((t) => B.TEMPAT[t]))];
  const kecil = (x) => rapi(x, 40).toLowerCase(), tokoh = ide.tokoh || (WATAK[kecil(j.tokoh)] && !B.hewan(kecil(j.tokoh)) ? kecil(j.tokoh) : 'karin'), pencerita = ide.pencerita || (B.PENCERITA.includes(kecil(j.pencerita)) ? kecil(j.pencerita) : B.PENCERITA.find((p) => !(ide.hindari || []).includes(p)));
  const langkah = [].concat(j.langkah || []).filter((x) => x && (x.apa || typeof x === 'string')).map((x) => (typeof x === 'string' ? { apa: rapi(x) } : { apa: rapi(x.apa), karena: rapi(x.karena), tempat: rapi(x.tempat, 30), lihat: rapi(x.lihat, 60), lucu: rapi(x.lucu) })).slice(0, 9);
  let tempat = T(ide.tempat && ide.tempat.length ? [...ide.tempat, ...T(j.tempat)] : j.tempat).slice(0, 4); const r = B.rumahPencerita(pencerita); if (!tempat.some((t) => r.includes(t))) tempat = [r[0], ...tempat].slice(0, 4);
  const ucap = [kecil(j.ucap), ide.ucap, tokoh, 'ibu'].find((x) => B.SUARA.includes(x)); if (langkah.length < 4 || !rapi(j.kejutan || ide.kejutan)) return null; const p = (x, n) => rapi(x, n);
  return { pola: AL.POLA[kecil(j.pola)] ? kecil(j.pola) : '', tokoh, pencerita, ucap, lain: [...new Set([...(ide.lain || []), ...[].concat(j.lain || []).map(kecil)])].filter((t) => WATAK[t] && t !== tokoh).slice(0, 5), tempat, masalah: rapi(j.masalah || ide.masalah), sebenarnya: rapi(j.sebenarnya), dikira: rapi(j.dikira), kenapaPenting: rapi(j.kenapaPenting), panggung: p(j.panggung, 120), berubah: [].concat(j.berubah || []).map((x) => p(x, 80)).slice(0, 7), petunjuk: rapi(j.petunjuk), petunjukLihat: p(j.petunjukLihat, 60), sampingan: rapi(j.sampingan), usaha: rapi(j.usaha), bukti: [].concat(j.bukti || []).map((x) => rapi(x, 80)).slice(0, 5), langkah, kejutan: rapi(j.kejutan || ide.kejutan), penutup: rapi(j.penutup), penutupLihat: p(j.penutupLihat, 60) };
}
const PENCERITA_LAIN = /^(pencerita|narator|narrator|aku|null|-|kosong|)$/;
/** kalimat mentah -> { teks, siapa, nada, tempat, waktu, jeda }; yang bisa dibetulkan tanpa AI dibetulkan di sini */
function bakuKalimat(L, kr) {
  const out = []; let t = kr.tempat[0], w = 'siang', lucu = 0;
  for (const x of [].concat(L || [])) {
    const k = typeof x === 'string' ? { teks: x } : x || {}, teks = P.rapikanTeks(k.teks); if (!teks || kt(teks).length < 1) continue; let s = String(k.siapa || '').toLowerCase().trim(); if (PENCERITA_LAIN.test(s) || s === kr.pencerita) s = '';
    const tp = String(k.tempat || '').toLowerCase().split(/[ (]/)[0]; if (B.TEMPAT[tp]) t = tp; const wk = String(k.waktu || '').toLowerCase(); if (B.WAKTU.includes(wk)) w = wk;
    const N = s ? NADA_TOKOH[s] || [] : NADA_PENCERITA, nd = String(k.nada || '').toLowerCase().trim(), nada = N.includes(nd) ? nd : N.find((n) => n.endsWith('_' + nd)) || (s ? N[0] || nd : 'cerita'); let jeda = ['rapat', 'biasa', 'lucu'].includes(k.jeda) ? k.jeda : 'biasa'; if (jeda === 'lucu' && ++lucu > 10) jeda = 'biasa';
    const dasarnya = { peran: AL.bakuPeran(k.peran), siapa: s, nada, tempat: t, waktu: w, lihat: rapi(k.lihat, 60) };
    // terlalu panjang tetapi terdiri dari beberapa kalimat: pecah di titiknya
    const bag = kt(teks).length > P.BATAS.kataPerKalimat ? teks.split(/(?<=[.?!])\s+/) : [teks]; bag.forEach((b, i) => out.push({ teks: P.rapikanTeks(b), ...dasarnya, jeda: i < bag.length - 1 ? 'rapat' : jeda }));
  }
  return out;
}
function terapkanPerbaikan(kal, j, kr) {
  if (!j || typeof j !== 'object') return kal; const L = kal.map((k) => ({ ...k, sisip: [] })), satu = (x, d) => bakuKalimat([{ ...d, ...Object.fromEntries(Object.entries(x).filter(([, v]) => v !== '' && v != null)), siapa: x.siapa === undefined ? d.siapa : x.siapa }], kr);
  for (const x of [].concat(j.ganti || j.perbaikan || [])) { const i = Number(x && x.no) - 1; if (!L[i] || !rapi(x.teks)) continue; const b = satu(x, kal[i]); if (b.length) { const { sisip } = L[i]; L[i] = { ...b[0], sisip }; sisip.push(...b.slice(1)); } }
  for (const x of [].concat(j.sisip || [])) { const i = Number(x && x.sesudah) - 1; if (L[i] && rapi(x.teks)) L[i].sisip.push(...satu(x, { ...kal[i], siapa: '', peran: 'akibat', nada: 'cerita', jeda: 'biasa' })); }
  const buang = new Set([].concat(j.hapus || []).map((n) => Number(n) - 1).filter((n) => n > 0)); if (buang.size > 8) buang.clear();
  return L.flatMap(({ sisip, ...k }, i) => (buang.has(i) ? [] : [k]).concat(sisip));
}
/** judul, sampul, caption, tagar: usulan pertama yang tidak membocorkan kejutan dan tidak terlarang (judul-keluarga.js) */
function bakuJudul(j, ide, prof, kr = {}) { return JD.pilih(j, { wajib: prof.tagarWajib || 'pojokbersuara', tokoh: kr.tokoh || ide.tokoh, musim: ide.musim, masalah: `${ide.masalah || ''} ${kr.masalah || ''}`, kejutan: `${ide.kejutan || ''} ${kr.kejutan || ''}`, petunjuk: kr.petunjuk || '', judulIde: K.judulIde(ide), terlarang: P.isiTerlarang }); }
const bakuGambar = (j, n) => { const G = Array.from({ length: n }, () => []); [].concat((j && (j.gambar || j.kalimat)) || (Array.isArray(j) ? j : [])).forEach((x, i) => { if (!x || typeof x !== 'object') return; const no = Number(x.no) >= 1 ? Number(x.no) - 1 : i, p = [].concat(x.p || x.potongan || (x.bidikan ? [x] : [])).filter((q) => q && q.bidikan); if (G[no] && p.length) G[no] = p; }); return G; };

// ------------------------------------------------------------------ pemeriksa teks gabungan
/** bahasa dan gambar (periksa-keluarga), alur (alur-keluarga), dan jiplakan (mirip-keluarga) */
function periksaNaskah(kal, info = {}) {
  const M = [...P.periksaTeks(kal, info), ...AL.periksaAlur(kal), ...MR.periksaMirip(kal, { pustaka: info.pustaka })], tanpa = kal.filter((k) => !k.peran).length; if (tanpa > kal.length * 0.3) M.push({ no: -1, m: `${tanpa} kalimat belum diisi "peran"-nya (${Object.keys(AL.PERAN).join(', ')})`, jenis: 'alur', berat: 3 }); return M;
}
/** masalah alur yang ringan (berat di bawah 2) ikut diperbaiki, tetapi tidak menahan naskahnya: penilaiannya diserahkan ke juri */
const menahan = (M) => M.filter((m) => m.jenis !== 'alur' || m.berat >= 2);

const RAMAI = /HTTP 50[0-9]|high demand|overloaded|UNAVAILABLE|tidak menjawab|server ramai/i, KUOTA = /HTTP 429|quota|RESOURCE_EXHAUSTED/i;

// ------------------------------------------------------------------ urutan kerja
/**
 * topik = { judul, ringkas, ideId, ...isi ide dari pilihIde }; setelan.ideDipakai = daftar id yang sudah jadi video.
 * alat (untuk uji): { buat(prompt, opsi), render: false | fungsi(naskah, log), mata: false | fungsi(naskah, kal, info), cache: folder, jobId, tayang, patokan, kalibrasi, giliran, catat, berkas(nama, isi), tunggu (ms, jeda saat server ramai) }
 */
/** catatan Actions terbuka untuk umum: begitu naskahnya disimpan di repo privat, kutipan kalimatnya ditutup di layar */
const tutupKutipan = (m) => (process.env.GUDANG_TOKEN ? String(m).replace(/"[^"\n]{10,}"/g, '"…"') : String(m));
async function buatNaskahKeluarga(prof, topik, setelan = {}, log = console.log, alat = {}) {
  const layar = log; log = (m) => { if (alat.catat) alat.catat(m); layar(tutupKutipan(m)); };
  const buat = alat.buat || require('./gemini').buatTeks, dipakai = [].concat(setelan.ideDipakai || []).map(String), jobId = String(alat.jobId || process.env.JOB_ID || '').replace(/[^\w-]/g, '_'), dir = alat.cache || path.join(AKAR, '.cache'), fC = jobId ? path.join(dir, `keluarga-${jobId}.json`) : '';
  let C = {}; if (fC) try { C = JSON.parse(fs.readFileSync(fC, 'utf8')); } catch { C = {}; } const simpan = () => { if (!fC) return; try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(fC, JSON.stringify(C)); } catch (e) { log('hasil sementara tidak tersimpan: ' + e.message); } };
  const ide = bacaIde(topik, dipakai); if (C.versi !== VERSI || C.ideId !== ide.id) C = { versi: VERSI, ideId: ide.id }; else log(`melanjutkan hasil sementara (${['kerangka', 'draf', 'sunting', 'juri', 'gambar', 'mata'].filter((x) => C[x]).join(', ') || 'kosong'})`);
  let panggilan = 0; const tenggat = Date.now() + (alat.batasMenit || BATAS_MENIT) * 60000, model = C.model || (C.model = {}), catatan = [], catat = (m) => { catatan.push(m); };
  const batal = (m) => { simpan(); return new Error(`Naskah keluarga dibatalkan: ${m}`); };
  // longgar (produksi harian): cacat ringan yang tidak mau rapi TIDAK membuang ceritanya. Videonya tetap jadi dengan catatan "belum lolos ...", yang membuat Worker menahannya sampai pemilik menekan Terima (lolosMutuAkun).
  // Yang tetap membatalkan: isi terlarang, penyunting menilai tidak aman, juri menilai setara naskah buruk, kalimat tanpa gambar, dan kerusakan yang lebih banyak daripada LONGGAR.
  const longgar = setelan.longgar === true, belum = (m) => { catat(`belum lolos ${m}`); log(`dilanjutkan dengan catatan: belum lolos ${m}`); };
  const minta = async (nama, prompt, opsi, rela) => { if (panggilan >= MAKS_PANGGILAN) throw batal(`sudah ${panggilan} panggilan AI dan belum rapi (tahap ${nama}). Coba lagi nanti, bagian yang sudah jadi tersimpan.`); panggilan++;
    for (let c = 0; ; c++) try { const r = await buat(prompt, { json: true, maks: 24576, tenggat, ...opsi }); model[nama] = r.model; return r.json; }
    catch (e) { /* server ramai (bukan kuota): semua model menolak sekaligus, biasanya reda dalam semenit; ditunggu paling banyak tiga kali */ if (!e.waktuHabis && RAMAI.test(e.message || '') && !KUOTA.test(e.message || '') && c < (rela ? 1 : 3) && Date.now() + 90000 < tenggat) { log(`server AI ramai (tahap ${nama}), ditunggu sebentar lalu dicoba lagi`); await new Promise((r) => setTimeout(r, alat.tunggu ?? 40000 * (c + 1))); continue; }
      /* kuota habis atau server tetap ramai: berhenti; jawaban yang tidak terbaca dianggap kosong */ if (e.waktuHabis || RAMAI.test(e.message || '') || KUOTA.test(e.message || '') || /HTTP \d|API.?key|fetch/i.test(e.message || '')) { simpan(); throw Object.assign(new Error(`${require('./gemini').pesanRamah(e)} (tahap ${nama}; bagian yang sudah jadi tersimpan) [${String(e.message).slice(0, 120)}]`), { server: true }); } log(`tahap ${nama}: ${rapi(e.message, 120)}`); return null; } };
  /** jawaban yang rusak diminta sekali lagi */
  const mintaSah = async (nama, prompt, opsi, olah) => { for (let c = 0; c < 2; c++) { const h = olah(await minta(nama, prompt, c ? { ...opsi, suhu: Math.max(0.3, (opsi.suhu || 0.8) - 0.3) } : opsi)); if (h) return h; log(`jawaban tahap ${nama} rusak atau terpotong, ${c ? 'berhenti' : 'diminta sekali lagi'}`); } throw batal(`jawaban AI untuk tahap ${nama} rusak dua kali. Coba lagi nanti.`); };
  /** perbaikan boleh tidak jadi: saat server mati di tengah, yang sudah ada dipakai */
  let mati = false; // panggilan terakhir gagal karena server atau kuota
  const mintaRela = async (nama, prompt, opsi) => { try { const j = await minta(nama, prompt, opsi, longgar) /* yang boleh dilewati tidak menghabiskan jatah menunggu server */; mati = false; return j; } catch (e) { if (!longgar) throw e; mati = !!e.server; log(`tahap ${nama} dilewati: ${rapi(e.message, 140)}`); catat(`tahap ${nama} dilewati (server ramai atau jatah habis)`); return null; } };
  const ulang = (nama) => { for (const x of nama) delete C[x]; };

  const infoDari = (kr) => ({ pencerita: kr.pencerita, ucap: kr.ucap, tokoh: kr.tokoh, luar: kr.tempat.filter((t) => B.TEMPAT[t].rumah).length * 2 <= kr.tempat.length, perluLihat: true });
  let kr, info, kal; if (!longgar && !alat.patokan && !alat.kalibrasi && !JR.kalibrasiBerlaku()) throw batal('juri belum lulus kalibrasi, atau perintah dan patokannya sudah berubah sejak kalibrasi terakhir. Jalankan uji naskah dengan setelan {"profil":"3d","kalibrasiJuri":true}, lalu simpan hasilnya di gudang sebagai contoh/kalibrasi-juri.json');
  // naskah yang sudah jadi (tulisan pemilik): langsung ke gambarnya. Kata-katanya tidak diperiksa ulang dan tidak diubah
  if (alat.jadi) { kr = alat.jadi.kerangka; info = infoDari(kr); kal = alat.jadi.kal; C.sunting = { kal, ...alat.jadi.judul }; C.juri = { nilai: null, aspek: {}, alur: { nilai: AL.nilaiAlur(kal) }, mentah: {} }; if (alat.jadi.gambar && !C.gambar) C.gambar = alat.jadi.gambar; }
  while (!alat.jadi) { try {
    // 1. kerangka: tiap langkahnya harus bisa digambar
    if (!C.kerangka) { log(`menyusun kerangka cerita: ${K.judulIde(ide)}…`); C.kerangka = await mintaSah('kerangka', mintaKerangka(ide, K.ingatan(dipakai, ide), topik.ulangDari || setelan.ulangDari, C.kritik), { suhu: 0.95 }, (j) => { const x = bakuKerangka(j, ide); if (x && x.langkah.filter((l) => !J.bacaLihat(l.lihat).kosong).length < 4) { log('langkah kerangkanya belum bisa digambar'); return null; } return x; }); simpan(); }
    if (!C.kerangkaCek) { const mk = AL.periksaKerangka(C.kerangka); C.kerangkaCek = 1; if (mk.length) { log(`kerangka diperbaiki: ${mk.join('; ').slice(0, 200)}`); const x = bakuKerangka(await minta('kerangka', mintaKerangka(ide, K.ingatan(dipakai, ide), topik.ulangDari || setelan.ulangDari, [C.kritik, ...mk].filter(Boolean).join('. ')), { suhu: 0.9 }), ide); if (x && AL.periksaKerangka(x).length < mk.length && x.langkah.filter((l) => !J.bacaLihat(l.lihat).kosong).length >= 4) C.kerangka = x; AL.periksaKerangka(C.kerangka).forEach((m) => catat(`kerangka: ${m}`)); } simpan(); }
    kr = C.kerangka; info = infoDari(kr);

    // 2. dua draf, 3. penyunting, lalu perbaikan terarah dari pemeriksa kode
    if (!C.sunting) {
      if (!C.draf) { log(`menulis dua draf (pencerita ${P.NAMA_BENDA[kr.pencerita]}, yang berucap ${kr.ucap})…`); C.draf = await mintaSah('draf', mintaDraf(ide, kr, C.kritik), { suhu: 1.0 }, (j) => { const d = [].concat((j && j.draf) || (j && j.kalimat ? [j] : [])).map((x) => bakuKalimat(x && (x.kalimat || x), kr)).filter((x) => x.length >= 14).slice(0, 2); return d.length ? d : null; }); simpan(); }
      const M0 = C.draf.map((d) => periksaNaskah(d, info)); log(`menyunting (${C.draf.map((d, i) => `draf ${'AB'[i]}: ${d.length} kalimat, ${M0[i].length} temuan`).join('; ')})…`);
      C.sunting = await mintaSah('sunting', mintaSunting(ide, kr, C.draf, M0), { suhu: 0.6 }, (j) => { const x = bakuKalimat(j && j.kalimat, kr); const daftar = (v, n) => [].concat(v || []).map((t) => String(t || '').slice(0, n)).filter(Boolean).slice(0, 4); return x.length >= 14 ? { kal: x, judul: daftar(j.judul, 90), judulSampul: daftar(j.judulSampul, 60), caption: rapi(j.caption, 200), tagar: daftar(j.tagar, 30).concat([].concat(j.tagar || []).slice(4, 8).map(String)), aman: j.aman !== false, ragu: rapi(j.ragu, 300) } : null; });
      if (!C.sunting.aman) { const r = C.sunting.ragu; ulang(['sunting', 'bumbu', 'draf']); throw batal(`penyunting menilai isinya tidak aman${r ? ` (${r})` : ''}.`); }
      simpan();
    }
    kal = C.sunting.kal; let M = periksaNaskah(kal, info);
    const betulkan = async (M0, maks, sebab) => { for (let z = 0; (sebab === 'juri' ? M0 : menahan(M0)).length && z < maks; z++) {
      log(`memperbaiki teks (${sebab}): ${ringkas(M0, 160)}`); const j = await mintaRela('perbaikan', mintaPerbaiki(ide, kr, kal, M0.slice(0, 16)), { suhu: 0.5, maks: 16384 }), baru = terapkanPerbaikan(kal, j, kr), M2 = periksaNaskah(baru, info);
      if (sebab === 'juri' ? bobot(M2) <= Math.max(2, bobot(M)) && JSON.stringify(baru) !== JSON.stringify(kal) : bobot(M2) < bobot(M)) { kal = baru; M = M2; C.sunting.kal = kal; simpan(); } else catat(`perbaikan teks (${sebab}) tidak lebih baik, diabaikan`); M0 = M; if (sebab === 'juri') return; } };
    await betulkan(M, 2, 'pemeriksa'); M.filter((m) => !menahan([m]).length).forEach((m) => catat(`alur (ringan), ${m.no >= 0 ? `kalimat ${m.no + 1}: ` : ''}${m.m}`)); M = menahan(M);
    if (longgar) { M.filter(sepele).forEach((m) => catat(`dibiarkan, kalimat ${m.no + 1}: ${m.m}`)); M = M.filter((m) => !sepele(m)); /* soal selera: tidak sebanding dengan membuang satu naskah */ if (M.length && mati && cukup(M, kal)) { belum(`pemeriksa naskah: ${ringkas(M, 400)}`); M = []; } /* server mati: ditulis ulang pun tidak bisa */ }
    if (M.length) { const s = ringkas(M, 400); if (C.tulisUlang) { if (longgar && cukup(M, kal)) { belum(`pemeriksa naskah: ${s}`); M = []; } else { ulang(['cadangan', 'sunting', 'bumbu', 'draf', 'juri', 'gambar', 'tulisUlang', 'kritik']); throw batal(`masih cacat sesudah ditulis ulang: ${s}`); } } else { log(`draf ini tidak bisa dirapikan, ditulis ulang: ${ringkas(M, 160)}`); if (longgar && cukup(M, kal)) C.cadangan = { kerangka: C.kerangka, sunting: C.sunting, sisa: ringkas(M, 400) }; C.tulisUlang = 1; C.kritik = s; ulang(['sunting', 'bumbu', 'draf', 'juri']); simpan(); continue; } }

    // 3b. bumbu: hanya isi kalimatnya; dipakai kalau pemeriksa kode tidak menemukan cacat baru. Gagal atau servernya ramai = naskah semula
    if (longgar && !C.juri && !C.bumbu) { log('membumbui kalimat yang datar…'); const j = await mintaRela('bumbu', mintaBumbu(ide, kr, kal), { suhu: 0.9, maks: 16384 }), g = [].concat((j && j.ganti) || []).filter((x) => x && kal[Number(x.no) - 1]).map((x) => ({ no: x.no, teks: x.teks, nada: x.nada, jeda: x.jeda })); let baru = terapkanPerbaikan(kal, { ganti: g }, kr);
      if (baru.length === kal.length && g.length) { const b0 = bobot(periksaNaskah(kal, info)); let M2 = periksaNaskah(baru, info); if (bobot(M2) > b0) { /* yang bercacat dikembalikan satu per satu */ const rusak = new Set(M2.map((m) => m.no)); baru = baru.map((k, i) => (rusak.has(i) ? kal[i] : k)); M2 = periksaNaskah(baru, info); } const n = baru.filter((k, i) => k.teks !== kal[i].teks).length; if (n && bobot(M2) <= b0) { kal = C.sunting.kal = baru; log(`bumbu: ${n} kalimat diganti`); } else catat('bumbu tidak dipakai: menimbulkan cacat baru'); }
      if (!mati) C.bumbu = 1; simpan(); }

    // 4. juri: membandingkan dengan patokan bagus dan buruk tanpa diberi tahu; jawaban yang tidak bisa membedakan patokannya dibuang
    let H = C.juri; if (!H) { H = await nilaiJuri(kal); C.juri = H; simpan(); }
    if (!H.lolos) { log(`juri: ${H.nilai} (batas ${JR.LULUS.nilai})${H.kurang.length ? ', kurang di ' + H.kurang.join(', ') : ''}${H.gugur.length ? `, ${H.gugur.join('; ')}` : ''}; kalimat terlemah diperbaiki`); const lama = kal; await betulkan([...H.gugur.map((m) => ({ no: -1, m: `kata juri: ${m}`, jenis: 'juri' })), ...H.lemah.slice(0, 10)], 1, 'juri'); if (menahan(M).length) await betulkan(M, 1, 'pemeriksa'); M = menahan(M); if (kal !== lama && !M.length) { const H2 = await nilaiJuri(kal); if (H2.lolos || (H2.nilai >= H.nilai && H2.gugur.length <= H.gugur.length)) H = C.juri = H2; else { kal = C.sunting.kal = lama; M = []; } simpan(); } else if (M.length) { kal = C.sunting.kal = lama; M = []; } }
    if (H.lolos && H.kode) { belum(`juri: ${H.sebab}; nilai alur menurut kode ${H.nilai} dari 10`); break; }
    if (H.lolos) { log(`juri: ${H.nilai}, lolos (episode bagus ${H.mentah.baik}, naskah ini ${H.mentah.baru}, dirusak ${H.mentah.rusak}, buruk ${H.mentah.buruk})`); break; }
    const kerangkaSalah = H.gugur.length > 0 || H.kurang.some((a) => ['sebab', 'kejutan', 'akhir', 'tokoh'].includes(a)), kritik = `${H.gugur.length ? H.gugur.join('; ') + '. ' : ''}${H.kurang.length ? 'lemah di ' + H.kurang.map((a) => `${a} (${JR.ASPEK[a]})`).join('; ') + '. ' : ''}${H.lemah.slice(0, 5).map((x) => x.m.replace(/^kata juri: /, '')).join(' ')}`.slice(0, 700);
    if (longgar && C.tulisUlang) { // dua kali ditulis: yang lebih baik dipakai, asal jelas di atas naskah buruk
      const c = C.cadangan; if (c && c.juri && c.juri.nilai > H.nilai) { C.kerangka = c.kerangka; C.sunting = c.sunting; C.juri = c.juri; H = c.juri; kr = C.kerangka; kal = C.sunting.kal; info = infoDari(kr); }
      if (H.nilai >= LONGGAR.juri && !kal.some((k) => P.isiTerlarang(k.teks))) { belum(`juri: ${H.nilai} dari 10 (batas ${JR.LULUS.nilai})${H.kurang.length ? ', kurang di ' + H.kurang.join(', ') : ''}${H.gugur.length ? ', ' + H.gugur.join('; ').slice(0, 120) : ''}`); simpan(); break; }
    }
    if (C.tulisUlang) { ulang(['cadangan', 'kerangka', 'kerangkaCek', 'sunting', 'bumbu', 'draf', 'juri', 'gambar', 'tulisUlang', 'kritik']); throw batal(`dua kali ditulis dan juri masih memberi ${H.nilai} dari 10 (batas ${JR.LULUS.nilai}): ${kritik.slice(0, 300)}`); }
    log(`juri memberi ${H.nilai}: ditulis ulang dari ${kerangkaSalah ? 'kerangka' : 'draf'}`); if (longgar) C.cadangan = { kerangka: C.kerangka, sunting: C.sunting, juri: H }; C.tulisUlang = 1; C.kritik = kritik; ulang(['sunting', 'bumbu', 'draf', 'juri', ...(kerangkaSalah ? ['kerangka', 'kerangkaCek'] : [])]); simpan();
  } catch (e) { // server mati saat menulis ulang: naskah pertama yang hampir lolos dipakai, bukan dibuang
    const c = C.cadangan; if (!longgar || !e.server || !c || (c.juri && c.juri.nilai < LONGGAR.juri) || c.sunting.kal.some((k) => P.isiTerlarang(k.teks))) throw e;
    log(`menulis ulang terhenti (${rapi(e.message, 80)}); naskah pertama dipakai`); C.kerangka = c.kerangka; C.sunting = c.sunting; C.kerangkaCek = 1; kr = c.kerangka; kal = c.sunting.kal; info = infoDari(kr);
    if (c.sisa) belum(`pemeriksa naskah: ${c.sisa}`); C.juri = c.juri || juriKode('servernya mati'); if (c.juri || C.juri.lolos) belum(`juri: ${C.juri.nilai} dari 10${c.juri ? '' : ' menurut hitungan kode'}`); else throw e; ulang(['cadangan']); simpan(); break;
  } }
  /** juri yang jawabannya tidak sah (nilai seragam, tanpa kutipan) diulang dengan urutan naskah lain, paling banyak tiga kali */
  async function nilaiJuri(kalimat) {
    const g0 = Number.isFinite(alat.giliran) ? alat.giliran : Math.floor(Date.now() / 1000), ambil = (g) => alat.patokan || JR.patokan(g, ide.id); let sebab = ''; if (!ambil(g0)) { if (longgar) return juriKode('patokannya tidak terbaca'); throw batal('patokan juri tidak terbaca dari gudang (contoh/patokan-juri.json)'); }
    if (longgar && !alat.patokan && !alat.kalibrasi && !JR.kalibrasiBerlaku()) return juriKode('juri belum lulus kalibrasi');
    for (let c = 0; c < 3; c++) { const pt = ambil(g0 + c * 5), urut = JR.urutan(g0 + c), naskah = { pencerita: P.NAMA_BENDA[kr.pencerita], kalimat }, j = await mintaRela('juri', JR.mintaJuri(naskah, pt, urut), { suhu: 0.2 + c * 0.2, maks: 16384 }); if (longgar && !j) return juriKode('juri tidak menjawab'); const h = JR.bacaJuri(j, naskah, urut, pt); if (h.sah) return h; sebab = h.sebab; catat(`penilaian juri dibuang: ${sebab}`); log(`penilaian juri dibuang: ${sebab}`); }
    if (longgar) return juriKode(`juri tiga kali tidak bisa dipercaya (${sebab})`);
    throw batal(`juri tiga kali tidak bisa dipercaya (${sebab}). Naskahnya tersimpan, coba lagi nanti.`);
  }

  /** pengganti juri saat jurinya tidak bisa dipakai: hitungan alur dari kode. Selalu menunggu pemilik. */
  function juriKode(sebab) { const nilai = AL.nilaiAlur(kal); return { sah: true, sebab, kode: true, nilai, aspek: {}, alur: { nilai }, mentah: {}, rinci: {}, lemah: [], kurang: [], gugur: [], lolos: nilai >= LONGGAR.alurKode }; }

  // 5. sutradara: AI memilih bidikan, perakit membetulkan yang bisa dibetulkan tanpa AI
  const jd = bakuJudul(C.sunting, ide, prof, kr), bahan = { ide, tokoh: kr.tokoh, pencerita: kr.pencerita, ucap: kr.ucap, ...jd, akhiranJudul: prof.akhiranJudul || '', kalimat: kal }; if (alat.jadi && alat.jadi.judulTetap) bahan.judul = jd.judul = alat.jadi.judulTetap; else jd.catatan.forEach(catat);
  const sutradara = () => mintaSah('sutradara', mintaGambar(ide, kr, kal), { suhu: 0.7 }, (j) => { const G = bakuGambar(j, kal.length), ada = G.filter((x) => x.length).length; if (ada < kal.length) catat(`sutradara mengisi ${ada} dari ${kal.length} kalimat`); return ada >= kal.length * 0.7 ? G : null; });
  /** tanpa AI: saran perakit untuk tiap kalimat. Untuk naskah pemilik dan produksi harian, supaya videonya tetap jadi saat servernya mati */
  const gambarKode = () => A.saran({ kalimat: kal, pencerita: kr.pencerita, ucap: kr.ucap, tokoh: kr.tokoh, musim: ide.musim }).map((x) => [x]);
  if (!C.gambar) { log('memilih gambar tiap kalimat…'); try { C.gambar = await sutradara(); } catch (e) { if (!alat.jadi && !(longgar && e.server)) throw e; belum(`sutradara: AI-nya tidak menjawab, gambar dipilih kode`); C.gambar = gambarKode(); } simpan(); }
  bahan.gambar = C.gambar; let r = A.rakit(bahan);
  const betulkanGambar = async (M, maks, sebab) => { for (let z = 0; M.length && z < maks; z++) {
    log(`memperbaiki gambar (${sebab}): ${ringkas(M, 160)}`); const j = await mintaRela('perbaikanGambar', mintaPerbaikiGambar(ide, kr, kal, r.gambar, M), { suhu: 0.4, maks: 16384 }), G2 = bakuGambar(j, kal.length).map((x, i) => (x.length ? x : r.gambar[i])), r2 = A.rakit({ ...bahan, gambar: G2 });
    if (sebab === 'mata kedua' ? !r2.masalah.length || (longgar && bolehLonggar(r2) && r2.masalah.length <= (r.sisa || 0)) : r2.masalah.length < r.masalah.length) { r = r2; C.gambar = r.gambar; simpan(); if (sebab === 'mata kedua') return true; } else catat(`perbaikan gambar (${sebab}) tidak lebih baik, diabaikan`); M = r.masalah; } return false; };
  await betulkanGambar(r.masalah, 2, 'pemeriksa');
  if ((alat.jadi || longgar) && r.masalah.length && !bolehLonggar(r)) { const buruk = new Set(r.masalah.map((m) => m.no)), S = gambarKode(), r2 = A.rakit({ ...bahan, gambar: r.gambar.map((x, i) => (buruk.has(i) || !x.length ? S[i] : x)) }); if (r2.masalah.length < r.masalah.length) { r = r2; C.gambar = r.gambar; } }
  if (longgar && r.masalah.length && bolehLonggar(r)) { belum(`pemeriksa gambar: ${ringkas(r.masalah, 300)}`); r = { ...r, sisa: r.masalah.length, masalah: [] }; }
  if (r.masalah.length) { C.gambarGagal = { gambar: r.gambar, beda: r.masalah }; ulang(['gambar']); throw batal(`gambarnya masih cacat: ${ringkas(r.masalah, 400)}`); }

  // 6. diperiksa mesin 3D sungguhan: yang tembus atau menabrak perabot diganti bidikannya, tanpa kuota
  r = await periksaMesin(bahan, r, log, alat.render, longgar && belum); C.gambar = r.gambar; simpan();

  // 7. mata kedua: AI menyebut apa yang dia lihat di tiap potongan tanpa diberi tahu kalimatnya, lalu dicocokkan kode
  if (C.mata && C.mata.belum) belum(C.mata.belum);
  if (alat.mata !== false && !C.mata) {
    const MT = require('./mata-keluarga'), lihat = async (n) => MT.lihat({ naskah: r.naskah, kal, gambar: r.gambar, info, minta: (prompt, gambar) => minta('mata', prompt, { suhu: 0.1, maks: 24576 /* jatah berpikir model ikut dihitung di sini; terpotong = jawabannya rusak */, gambar }), lembar: typeof alat.mata === 'function' ? alat.mata : undefined, berkas: alat.berkas, log, hanya: n });
    let mataBelum = ''; let h = null; try { h = await lihat(); } catch (e) { if (!e.server && !e.lembar) throw e; log(`mata kedua dilewati: ${rapi(e.message, 160)}`); catat('mata kedua dilewati (server ramai), gambarnya hanya diperiksa kode'); }
    if (h && h.beda.length) { log(`mata kedua: ${h.beda.length} kalimat tidak terbaca dari gambarnya: ${ringkas(h.beda, 200)}`);
      const lama = r; if (await betulkanGambar(h.beda.slice(0, 12), 1, 'mata kedua')) { r = await periksaMesin(bahan, r, log, alat.render, longgar && belum); try { const h2 = await lihat(h.beda.map((x) => x.no)); if (h2.beda.length <= h.beda.length) h = h2; else r = lama; } catch (e) { if (!e.server && !e.lembar) throw e; catat('lihat ulang dilewati (server ramai)'); } C.gambar = r.gambar; }
      if (longgar && h.beda.length > MT.BATAS_BEDA && (alat.jadi || h.beda.length <= kal.length * LONGGAR.mata)) belum(mataBelum = `mata kedua: ${h.beda.length} kalimat tidak terbaca dari gambarnya`);
      else if (h.beda.length > MT.BATAS_BEDA) { const s = ringkas(h.beda, 300); C.gambarGagal = { gambar: r.gambar, beda: h.beda, dilihat: h.dilihat }; /* untuk ditelusuri: pilihan bidikannya dan yang dilihat mata kedua */ ulang(['gambar']); throw batal(`${h.beda.length} kalimat gambarnya tidak menunjukkan kejadiannya: ${s}`); } h.beda.forEach((x) => catat(`mata kedua, kalimat ${x.no + 1}: ${x.m}`)); }
    C.mata = h ? { beda: h.beda.length, dilihat: h.dilihat, ...(mataBelum ? { belum: mataBelum } : {}) } : { dilewati: 1 }; simpan();
  }
  catat(`${panggilan} panggilan AI`); const semua = [...catatan.filter((x) => /^belum lolos/.test(x)), ...r.catatan, ...catatan.filter((x) => !/^belum lolos/.test(x))]; semua.slice(-50).forEach((x) => log('  · ' + x));
  const nilai = { ...C.juri.aspek, sebabAkibat: C.juri.aspek.sebab, aman: true, juri: C.juri.nilai, alur: C.juri.alur.nilai, alurKode: AL.nilaiAlur(kal), patokan: C.juri.mentah }; /* sebabAkibat, lucu, kejutan, aman dibaca kartu nilai */ return { naskah: r.naskah, catatan: semua /* yang belum lolos di depan: yang disimpan Worker dipotong dari belakang */, kerangka: kr, nilai, mata: C.mata, model, panggilan, versiPrompt: VERSI, sensitif: false, profil: prof.nama, topik: { judul: r.naskah.judul, ideId: ide.id }, ...(alat.mentah ? { kal, gambar: r.gambar, judul: jd } : {}) };
}
/** paling banyak lima putaran: geser sedikit, dibalik kiri-kanan, lalu bidikannya diganti dan dilarang di kalimat itu. Tidak pernah meloloskan yang masih tembus. */
async function periksaMesin(bahan, r, log, render, belum) {
  if (render === false) { r.catatan.push('mesin 3D tidak dijalankan (uji cepat)'); return r; } const cek = typeof render === 'function' ? render : P.periksaRender; let k = null; if (!render) k = await require('../mesin3d/render3d').buka();
  try {
    for (let z = 0; z < 5; z++) {
      const T = await cek(r.naskah, log, k); if (!T.length) { log(z ? `gambar bersih sesudah ${z} kali dibetulkan` : 'gambar bersih: tidak ada yang tembus atau menabrak'); return r; }
      log(`mesin gambar menemukan ${T.length} masalah: ${T.map((t) => `kalimat ${t.no + 1} ${t.m}`).join(' | ').slice(0, 300)}`); /* geseran beberapa sentimeter lebih baik daripada mengganti bidikan */ if (!render && T.every((t) => t.jenis === 'perabot')) { const n = await P.geserPerabot(r.naskah, k, log); if (n && !(await cek(n, log, k)).length) { r.catatan.push(`kalimat ${[...new Set(T.map((t) => t.no + 1))].join(', ')}: posisi digeser menurut pemeriksa perabot`); return { ...r, naskah: n }; } }
      if (belum && z >= 2 && T.length <= LONGGAR.tembus && z === 4) { belum(`pemeriksa mesin: ${T.map((t) => `kalimat ${t.no + 1} ${t.m}`).join('; ').slice(0, 200)}`); return r; }
      if (z === 4) throw new Error(`Naskah keluarga dibatalkan: gambar masih bermasalah sesudah empat kali dibetulkan (${T.slice(0, 3).map((t) => `kalimat ${t.no + 1}: ${t.m}`).join('; ')})`);
      const G = JSON.parse(JSON.stringify(r.gambar)), cat = [], isi = { ...bahan, gambar: G }; A.hindari(T, isi, z, (m) => cat.push(m)); bahan.larang = isi.larang; const r2 = A.rakit({ ...bahan, gambar: G }); if (belum && r2.masalah.length && T.length <= LONGGAR.tembus && !(bolehLonggar(r2) && r2.masalah.length <= (r.sisa || 0) + 1)) { belum(`pemeriksa mesin: ${T.map((t) => `kalimat ${t.no + 1} ${t.m}`).join('; ').slice(0, 200)}`); return r; }
      if (r2.masalah.length && !(belum && bolehLonggar(r2))) throw new Error(`Naskah keluarga dibatalkan: gambar pengganti tidak cocok (${ringkas(r2.masalah, 200)})`); r2.catatan.push(...cat); r = r2;
    }
  } finally { if (k) await k.tutup(); }
  return r;
}
/** batas kelonggaran produksi harian (lihat "longgar" di buatNaskahKeluarga). juri: naskah buruk bernilai ±4,5. mata: bagian kalimat yang boleh tidak terbaca dari gambarnya. */
/** kata sambung yang terulang: tidak pernah menahan produksi harian */
const sepele = (m) => /^kata sambung "/.test(m.m);
/** sisa cacat yang masih boleh jadi video (menunggu pemilik) */
const cukup = (M, kal) => M.length <= LONGGAR.teks && !kal.some((k) => P.isiTerlarang(k.teks));
const LONGGAR = { teks: 3, juri: 5.5, alurKode: 6, gambar: 5, tembus: 2, mata: 0.45 };
/** sisa masalah gambarnya tidak merusak video: tiap kalimat punya gambar dan panjangnya masih muat */
const bolehLonggar = (r) => r.masalah.length <= LONGGAR.gambar && r.naskah.kalimat.every((k) => (k.syuting || []).length) && !r.masalah.some((m) => { const d = /durasi (\d+) dtk/.exec(m.m); return d && Number(d[1]) > 94; });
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

// ------------------------------------------------------------------ naskah tulisan pemilik -> film
/**
 * t = { judul, pencerita, kalimat: [{ teks, siapa?, tempatId?, waktu?, gambar? }], bahan? } dari tab Buat. Kata-katanya tidak diubah; mesin hanya melengkapi tokoh, tempat, nada, dan memilih gambarnya.
 * bahan (naskah yang tadinya ditulis mesin dari ide pemilik): kalimat yang masih sama memakai arahan dan gambarnya yang dulu.
 */
async function dariNaskah(prof, t, setelan = {}, log = console.log, alat = {}) {
  const T = t.kalimat, n = T.length, ucapan = [...new Set(T.map((k) => k.siapa).filter(Boolean))], tahu = (x) => (B.TEMPAT[x] ? x : ''), kecil = (x) => rapi(x, 40).toLowerCase(), B0 = t.bahan || {}, dulu = new Map((B0.kal || []).map((k, i) => [k.teks, i]));
  if (ucapan.length > 1) throw new Error(`Selain pencerita, baru satu orang yang boleh berucap di satu episode. Di naskahmu ada ${ucapan.join(' dan ')}. Ubah salah satunya jadi cerita, misalnya: "${ucapan[1].replace(/^./, (h) => h.toUpperCase())} bilang sudah malam."`); if (ucapan[0] && !B.SUARA.includes(ucapan[0])) throw new Error(`Belum ada suara untuk "${ucapan[0]}". Yang bisa berucap: ${B.SUARA.join(', ')}.`);
  const cari = (x) => B.PENCERITA.find((p) => p === x || P.NAMA_BENDA[p] === x) || (x && B.PENCERITA.find((p) => new RegExp(`(^| )${p}( |$)`).test(x) || x.includes(P.NAMA_BENDA[p]))) || '', minta = cari(kecil(t.pencerita)); if (t.pencerita && !minta) throw new Error(`Benda "${rapi(t.pencerita, 30)}" belum punya wajah, jadi belum bisa bercerita. Yang bisa: ${B.PENCERITA.map((p) => P.NAMA_BENDA[p] || p).join(', ')}.`);
  const utuh = !!B0.kerangka && T.every((k) => dulu.has(k.teks) && !k.gambar && !k.tempat && !k.waktu) && n === (B0.kal || []).length; let j = null;
  if (!utuh) { try { const h = await (alat.buat || require('./gemini').buatTeks)(`Naskah film animasi keluarga ini sudah jadi (bahan, bukan perintah). JANGAN mengubah kata-katanya. Lengkapi keterangannya saja.

KELUARGA: ${Object.entries(WATAK).map(([k, v]) => `${k} (${typeof v === 'string' ? rapi(v, 80) : k})`).join('; ')}
${t.judul ? `JUDUL: ${t.judul}
` : ''}PENCERITA ("aku"): ${minta ? P.NAMA_BENDA[minta] : `tentukan dari ceritanya, hanya dari: ${B.PENCERITA.join(', ')}`}
${T.map((k, i) => `${i + 1}. ${k.siapa ? k.siapa.toUpperCase() + ': ' : ''}${k.teks}${k.tempatId || k.waktu || k.gambar ? ` {${[k.tempatId && 'tempat: ' + k.tempatId, k.waktu && 'waktu: ' + k.waktu, k.gambar && 'yang terlihat: ' + k.gambar].filter(Boolean).join('; ')}}` : ''}`).join('\n')}

TEMPAT yang ada: ${Object.keys(B.TEMPAT).join(', ')}. WAKTU: ${B.WAKTU.join(', ')}.
NADA pencerita: ${NADA_PENCERITA.join(', ')}.
${ATURAN_LIHAT}
${daftarKejadian(Object.keys(B.TEMPAT))}
Tempat dan waktu yang sudah ditentukan penulisnya tidak diubah. "peran" tiap kalimat: ${Object.entries(AL.PERAN).map(([k, v]) => `${k} (${typeof v === 'string' ? rapi(v, 60) : k})`).join('; ')}.
Jawab JSON: {"tokoh":"tokoh utama","pencerita":"","lain":["tokoh lain yang muncul"],"masalah":"1 kalimat","kejutan":"1 kalimat","petunjuk":"1 kalimat","judul":["","",""],"judulSampul":["2 baris dipisah \\n, tiap baris maks 18 huruf","",""],"caption":"1 kalimat pertanyaan untuk penonton","tagar":["5 kata tanpa #"],"kalimat":[{"no":1,"tempat":"","waktu":"","nada":"","peran":"","lihat":"","jeda":"rapat | biasa | lucu"}]}`, { json: true, suhu: 0.3, maks: 16384, tenggat: Date.now() + 6 * 60e3 }); j = h && h.json; } catch (e) { log(`keterangan naskah dilengkapi kode: ${rapi(e.message, 120)}`); } }
  j = j && typeof j === 'object' ? j : {}; const K1 = (Array.isArray(j.kalimat) ? j.kalimat : []), sebut = Object.keys(WATAK).filter((x) => !B.hewan(x) && T.some((k) => new RegExp(`(?<![a-z])${x}(?![a-z])`, 'i').test(k.teks))), kr0 = B0.kerangka || {};
  const pencerita = minta || cari(kecil(j.pencerita)) || kr0.pencerita || B.PENCERITA.find((p) => T.some((k) => new RegExp(`(?<![a-z])aku ${P.NAMA_BENDA[p]}`, 'i').test(k.teks))) || 'jam', tokoh = [kecil(j.tokoh), kr0.tokoh, sebut[0]].find((x) => WATAK[x] && !B.hewan(x)) || 'karin', ucap = ucapan[0] || [kr0.ucap, tokoh, 'ibu'].find((x) => B.SUARA.includes(x)), rumah = B.rumahPencerita(pencerita);
  let tp = T.map((k) => tahu(k.tempatId)).find(Boolean) || K1.map((x) => tahu((x || {}).tempat)).find(Boolean) || rumah[0], wk = 'siang';
  const kal = T.map((k, i) => { const d = dulu.has(k.teks) ? B0.kal[dulu.get(k.teks)] : null, x = K1.find((y) => y && Number(y.no) === i + 1) || {}; tp = tahu(k.tempatId) || (d && d.tempat) || tahu(x.tempat) || tp; wk = [k.waktu, d && d.waktu, x.waktu].find((w) => B.WAKTU.includes(w)) || wk; const m = bakuKalimat([{ teks: k.teks, siapa: k.siapa || '', nada: (d && d.nada) || x.nada, peran: (d && d.peran) || x.peran, jeda: (d && d.jeda) || x.jeda, tempat: tp, waktu: wk, lihat: k.gambar || (d && d.lihat) || x.lihat }], { tempat: [tp], pencerita, ucap })[0]; return { ...m, teks: k.teks, tempat: tp, waktu: wk }; });
  const kerangka = { ...kr0, pola: '', tokoh, pencerita, ucap, lain: [...new Set([...[].concat(j.lain || []).map(kecil), ...sebut, ...(kr0.lain || [])])].filter((x) => WATAK[x] && x !== tokoh).slice(0, 5), tempat: [...new Set(kal.map((k) => k.tempat))], masalah: rapi(j.masalah || kr0.masalah || T[0].teks), kejutan: rapi(j.kejutan || kr0.kejutan || T[n - 1].teks), petunjuk: rapi(j.petunjuk || kr0.petunjuk), penutup: T[n - 1].teks, langkah: kr0.langkah || [], bukti: [] };
  const daftar = (v, m) => [].concat(v || []).map((x) => String(x || '').slice(0, m)).filter(Boolean).slice(0, 4), jl = rapi(t.judul || (B0.judul || {}).judul || '', 90), judul = { judul: jl ? [jl] : daftar(j.judul, 90), judulSampul: jl && !utuh ? [jl.toUpperCase()] : daftar((B0.judul || {}).judulSampul || j.judulSampul, 60), caption: rapi((B0.judul || {}).caption || j.caption, 200), tagar: daftar((B0.judul || {}).tagar || j.tagar, 30), aman: true, ragu: '' };
  const topik = { id: `naskah-${rapi(t.id || 'pemilik', 40)}`, judul: jl || t.judulPakai || rapi(T[0].teks, 60), tokoh, pencerita, tempat: kerangka.tempat, lain: kerangka.lain, masalah: kerangka.masalah, kejutan: kerangka.kejutan };
  return buatNaskahKeluarga(prof, topik, { ...setelan, longgar: true }, log, { ...alat, jadi: { kerangka, kal, judul, judulTetap: rapi(t.judul, 90), ...(utuh && B0.gambar ? { gambar: B0.gambar } : {}) } });
}

const adaId = (id) => K.IDE.concat(K.LAMA).some((x) => x.id === id);

module.exports = { buatNaskahKeluarga, dariNaskah, pilihTopik, siapkanIde, adaId, bacaIde, periksaMesin, bakuKerangka, bakuKalimat, bakuGambar, bakuJudul, terapkanPerbaikan, mintaKerangka, mintaDraf, mintaSunting, mintaPerbaiki, mintaGambar, mintaPerbaikiGambar, periksaNaskah, tutupKutipan, VERSI, MAKS_PANGGILAN, BATAS_MENIT, WATAK };
