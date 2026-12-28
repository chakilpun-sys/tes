'use strict';
/**
 * Studio v8 — pipeline/penulis-satir-cerita.js: penulis otomatis SATIR CERITA (profil satir_cerita).
 *   tulis({ ide, tayang, setelan, buat, log, batasWaktu, kalibrasi, bahan }) -> { naskah, catatan[], nilai, juri, panggilan, permintaan, rinci, lama, model, cerita:{ tema, tempat, penutup, inti } }
 *   siapkan({ topik, setelan, tayang, simpanan, ... })                       -> memilih ide lalu: karangan siap pakai bila ada dan masih lolos pemeriksa (tanpa Gemini), kalau tidak tulis(); tulis() gagal = karangan lain
 * Urutan: dua KERANGKA sebab-akibat (kode memilih, alur-satir.js) -> dua versi KALIMAT -> JURI yang dikalibrasi dengan karangan tangan (juri-satir.js) -> perbaikan sekali bila perlu, dinilai lagi -> kejadian yang digambar -> kode memeriksa dan memperbaiki.
 * JATAH (kunci Gemini-nya sama dengan Satir harian): biasanya 4 panggilan, PALING BANYAK 6 per cerita (7 bila bank ide habis), dan paling banyak 14 permintaan ke server, 6 per model.
 * Satir harian memakai 3 sampai 4 per video; berita + keseharian + satu cerita = paling banyak 14 per model sehari (batas gratis yang terbaca di lapangan sekitar 20, bukan angka resmi).
 * Dua macam tidak jadi:
 *   e.ditunda = server sibuk, jatah atau waktu habis, atau jurinya tidak bisa dipercaya. Yang sudah jadi (e.bahan) disimpan, dan giliran berikutnya melanjutkan dari situ. Tidak ada yang diulang-ulang di giliran yang sama, dan model yang belum terbukti tidak pernah meluluskan.
 *   e.ditolak = sudah dinilai juri yang sah dan belum cukup bagus sesudah diperbaiki sekali. Tidak dijadikan video.
 * Yang lolos juri tetapi gambarnya kurang tetap jadi, dengan catatan "sisa: ..." yang membuat Worker MENAHAN videonya untuk ditonton.
 */
const M = require('./mutu-satir'), A = require('./alur-satir'), JR = require('./juri-satir'), G = require('./gambar-satir'), T = require('./topik-satir'), S = require('./penulis-sorot'), CP = require('./cerita-potong'), { runtun } = require('./mirip-keluarga');
const JATAH = { panggilan: 6, permintaan: 14, perModel: 6 }, WAKTU = { tulis: 12 * 60e3, gambar: 90e3 }, TUNDA = { coba: 2, hari: 10, ditolak: 30 }, TAGAR = ['satir', 'keseharian', 'ceritalucu', 'relate', 'kabarsetengahsadar'];
const CARA = { lucu: 'puncaknya harus membalik niat di kalimat pertama, dengan benda yang sudah terlihat sebelumnya', jelas: 'satu kalimat satu kejadian, sebut barang dan tempatnya', akibat: 'tiap kalimat harus terjadi gara-gara kalimat sebelumnya, dan makin repot', sambung: 'tulis ulang kalimat terakhir supaya dibaca menyambung dengan kalimat pertama sebagai satu kalimat' };
const kata = (s) => String(s || '').trim().split(/\s+/).filter(Boolean), kecil = (s) => String(s || '').toLowerCase().trim(), nomor = (K) => K.map((k, i) => `${i + 1}. [${k.tempat}${k.waktu ? ', ' + k.waktu : ''}] ${k.teks}`).join('\n');
const anggaranBaru = () => ({ sisa: JATAH.permintaan, perModel: JATAH.perModel, pakai: {} });

// ---------------------------------------------------------------- merapikan jawaban
const rapikanTeks = (s) => String(s || '').replace(/\s*[—–]\s*/g, ', ').replace(/\.{2,}|…/g, ',').replace(/["“”()]/g, '').replace(/[!;:]+/g, '.').replace(/\s+([,.?])/g, '$1').replace(/([,.?])[,.]+/g, '$1').replace(/\s+/g, ' ').trim();
const judulRapi = (s) => rapikanTeks(s).replace(/\s*\|.*$/, '').replace(/[.,?]+$/, '');
/** satu versi dari Gemini -> { judul, sorot, caption, kalimat:[{ teks, tempat, waktu, diam, celah, kelihatan }] }; null = tidak bisa dipakai */
function versi(v, ide = {}) {
  if (!v || !Array.isArray(v.kalimat)) return null; let lalu = (ide.tempat || [])[0] || 'ruang_tamu', wk = ''; const ks = [];
  for (const k of v.kalimat) { let teks = rapikanTeks(typeof k === 'string' ? k : k && (k.teks || k.kalimat)); if (!teks) continue; teks = teks[0].toUpperCase() + teks.slice(1); lalu = G.tempat((k || {}).tempat) || lalu; const w = kecil((k || {}).waktu); wk = CP.KATA.WAKTU.includes(w) ? w : wk; ks.push({ teks, tempat: lalu, ...(wk ? { waktu: wk } : {}), kelihatan: rapikanTeks((k || {}).kelihatan).slice(0, 120), puncak: (k || {}).puncak === true }); }
  if (ks.length < 6 || ks.length > 14) return null; const n = ks.length, z = ks[n - 1]; ks.forEach((k, i) => { if (i < n - 1 && !/[.?]$/.test(k.teks)) k.teks = k.teks.replace(/,$/, '') + '.'; });
  z.teks = z.teks.replace(/[.?\s]+$/, ''); z.tempat = ks[0].tempat; if (ks[0].waktu) z.waktu = ks[0].waktu; else delete z.waktu;
  const p = ks.map((k, i) => (k.puncak && i > 1 && i < n - 1 ? i : -1)).filter((i) => i > 0).pop() || n - 2; ks.forEach((k, i) => { delete k.puncak; if (i === p) k.diam = true; const pindah = i && (k.tempat !== ks[i - 1].tempat || (k.waktu && ks[i - 1].waktu && k.waktu !== ks[i - 1].waktu)), c = !i ? 0 : k.diam ? 0.95 : i === n - 1 ? 0.85 : pindah ? 0.7 : 0; if (c) k.celah = c; });
  const judul = judulRapi(v.judul) || ide.judul || '', sorot = kecil(v.sorot).replace(/[^\p{L}\p{N}\s]/gu, ''); return { judul, sorot: sorot && kecil(judul).includes(sorot) ? sorot : (kata(judul).sort((a, b) => b.length - a.length)[0] || ''), caption: rapikanTeks(v.caption), kalimat: ks };
}
const jadiNaskah = (v, kalimat, ide = {}) => ({ ceritaSatir: true, loop: true, judul: v.judul + ' | Satir', judulSampul: v.judul.toUpperCase(), hook: { teks: v.judul, sorot: v.sorot }, caption: v.caption || v.judul, tagar: TAGAR, suasana: 'santai_ironis', ...(ide.id ? { ideId: ide.id } : {}), kalimat: kalimat || v.kalimat.map(({ kelihatan, ...k }) => k) });
/** tulisan (mutu-satir.js) + alur dan kata sambung (alur-satir.js) + kalimat yang disalin dari karangan contoh */
function periksa(v, lalu, ide) {
  const p = M.tulisan(jadiNaskah(v), { penutupLalu: lalu }), k = (s) => kecil(s).replace(/[^a-z\s]/g, '').split(/\s+/).filter(Boolean), lama = ide ? CONTOH.filter((c) => c !== ide.contoh).map(karangan).filter(Boolean).flatMap((n) => n.kalimat.map((x) => k(x.teks))) : [], salin = v.kalimat.map((x, i) => (lama.some((y) => runtun(k(x.teks), y) >= 6) ? i : -1)).filter((i) => i >= 0);
  const sambung = A.sambungan(v.kalimat).filter((x) => !p.mutu.some((y) => /tanpa kata sambung/.test(y) && y.startsWith(x.split(' ', 2).join(' ') + ' '))); return { ...p, alur: ide ? A.periksa(v.kalimat, ide) : [], mutu: p.mutu.concat(salin.map((i) => `kalimat ${i + 1} menyalin kalimat contoh: tulis kejadianmu sendiri`), sambung) };
}
const bobot = (p) => p.wajib.length * 5 + p.mutu.length * 2 + p.alur.length * 3;

// ---------------------------------------------------------------- permintaan ke Gemini
/** karangan tangan yang sudah lolos pemeriksa: contoh irama dan bentuk (hanya ada di folder privat; tanpa itu, contoh pendek di bawah dipakai) */
const karangan = (nama) => (/^[a-z0-9-]+$/.test(nama || '') ? require('./isi').baca(`contoh/karangan-satir/${nama}.json`, null) : null);
const CONTOH = ['antre', 'kabel', 'kondangan', 'takjil', 'ojek', 'payung', 'kulkas', 'token'];
function contoh(ide, n = 2) {
  const B = T.BANK(), tema = (c) => (B.find((x) => x.contoh === c) || {}).tema, pilih = CONTOH.filter((c) => c !== ide.contoh).sort((a, b) => (tema(a) === ide.tema ? 1 : 0) - (tema(b) === ide.tema ? 1 : 0)).slice(0, 5), mulai = kata(ide.inti).length % pilih.length;
  return [...pilih.slice(mulai), ...pilih.slice(0, mulai)].map(karangan).filter(Boolean).slice(0, n);
}
const CONTOH_PENDEK = `1. [antrean, siang] Kamu antre di kasir, di depan tinggal dua orang.
2. [antrean] Tapi antrean sebelah kelihatannya jalan lebih cepat.
3. [antrean] Jadi kamu pindah, lumayan hemat lima menit.
4. [antrean] Baru sampai, yang di depan bayarnya pakai isi celengan.
(akhir) Jadi kamu pulang dulu, terus`;
const ATURAN = `ATURAN MENULIS satir cerita "Setengah Sadar" (didengar SEKALI, dibacakan satu narator santai, videonya berulang tanpa putus):
1. Tokohnya selalu "kamu", satu orang biasa. Yang ditertawakan KEBIASAAN SENDIRI. Tidak ada aku, saya, anda.
2. PANJANG: ${M.SASARAN.kalimat[0]} sampai ${M.SASARAN.kalimat[1]} kalimat, ${M.SASARAN.kata[0] + 2} sampai ${M.SASARAN.kata[1] - 2} kata seluruhnya (dibaca ${M.SASARAN.detik.join(' sampai ')} detik). Satu kalimat lima sampai sembilan kata, paling panjang tiga belas.
3. Kalimat pertama paling banyak sebelas kata, langsung kejadiannya: kamu, sedang apa, di mana. Tanpa sapaan, tanpa pertanyaan ke penonton, tanpa kenalan.
4. TIAP KALIMAT LAHIR DARI KALIMAT SEBELUMNYA. Kejadiannya terjadi GARA-GARA kalimat sebelumnya, dan tiap langkah membuat kamu makin repot, makin rugi, atau makin malu. UJINYA: buang satu kalimat; kalau cerita sesudahnya tetap masuk akal, kalimat itu tidak berguna. BURUK: "Sendoknya habis semua." lalu "Terus kamu nyapu teras." (sendoknya tidak berakibat apa-apa, menyapunya tidak ada sebabnya). BAIK: "Sendoknya habis semua." lalu "Jadi buburnya kamu makan pakai sumpit." lalu "Setengah jam, mangkuknya masih penuh." Kata "jadi" dan "karena" di depan kalimat yang tidak ada sebabnya tetap BURUK. Dua kalimat boleh punya sebab yang sama hanya bila isinya daftar atau tumpukan.
5. SEMUA KALIMAT TERDENGAR TERSAMBUNG. Sesudah kalimat pertama, tiap kalimat punya kata sambung di depan atau di tengahnya, dan artinya COCOK: akibat (jadi, makanya, sampai, akhirnya), berbalik (tapi, padahal, eh, malah, ternyata, tahu-tahu), alasan (karena, soalnya, biar), waktu (pas, baru, begitu, besoknya, lima menit kemudian). Ganti-ganti: kata pembuka yang sama paling banyak dua kali, tidak pernah berturut-turut. Paling banyak satu kalimat boleh tanpa kata sambung.
6. TIAP KALIMAT PUNYA KEJADIAN YANG KELIHATAN: barang muncul, bertambah, diambil, atau hilang; orang datang; antrean bergeser; layar HP; kamu berjalan, duduk, atau rebahan. Kalimat yang isinya cuma perasaan atau pendapat dibuang.
7. Kamu tidak boleh diam di tempat dan pose yang sama lebih dari dua kalimat. Pindah tempat dua sampai empat kali, tiap kali diawali kata sambung (jadi, terus, pas, sampai rumah, besoknya, lima menit kemudian).
8. PUNCAK: satu kalimat pendek menjelang akhir yang membalik niat di awal, memakai barang atau tempat yang sudah kelihatan. Kalimat-kalimat sebelumnya mengarahkan pendengar ke sangkaan LAIN; begitu puncaknya terdengar, semuanya tetap masuk akal. Bendanya harus bisa digambar besar dan jelas (tumpukan payung, dompet yang tidak ada, isi layar HP), bukan cuma perasaan. Sesudahnya paling banyak dua kalimat. Benda di kalimat awal harus kembali di puncak atau sesudahnya; jangan menambah benda baru yang cuma lewat.
9. KALIMAT TERAKHIR MENGGANTUNG, dua sampai enam kata, tanpa titik, dan disambung kalimat pertama sebagai SATU kalimat saat videonya berulang. Contoh: "Sambil mikir mau belanja apa," disambung "Kamu buka kulkas, padahal baru aja makan." Baca keduanya keras-keras: harus masuk akal dan lucu. BURUK: "Dan begitulah," atau "Akhirnya kamu sadar," (itu kesimpulan, tidak jadi satu kalimat dengan kalimat pertama).
10. Bahasa ngobrol: nggak, udah, terus, malah, pas, kok, eh. Bukan bahasa buku (tidak ada: namun, sehingga, tersebut, merupakan, ketika, telah). Angka ditulis huruf. Hanya titik dan koma.
11. Tanpa agama, ibadah, politik, suku, kaya atau miskin, bentuk tubuh, penyakit, korban, merek, nama kota, tokoh nyata, dan tanpa menjelekkan orang lain.
12. Jangan menasihati dan jangan menjelaskan lucunya.`;
const larangPenutup = (lalu) => { const j = [...new Set((lalu || []).map((x) => M.penutup(x)).filter((x) => x !== 'lain'))]; return lalu && lalu.length ? `\nPENUTUP LIMA CERITA TERAKHIR (jangan sejenis dan jangan diawali kata yang sama): ${lalu.map((x) => `"${x}"`).join(', ')}.${j.length ? ` Jadi jangan memakai penutup jenis: ${j.join(', ')}.` : ''}` : ''; };
const FORMAT_KALIMAT = '{"teks":"","tempat":"","waktu":"pagi, siang, sore, atau malam","kelihatan":"apa yang berubah di gambar saat kalimat ini, paling banyak sepuluh kata","puncak":false}';

/** bagian inti ide yang wajib ada, satu per satu, supaya tidak ada yang hilang di jalan */
const bagianWajib = (ide) => { const U = A.unsur(ide).inti; return `BAGIAN WAJIB (semuanya harus ada, urutannya tetap, angkanya jangan diganti atau dihilangkan):\n${U.map((u, i) => `W${i + 1}. ${u.teks}`).join('\n')}\nPUNCAK (wajib, artinya persis ini, jangan disebut atau ditebak-tebak sebelumnya): ${ide.puncak || 'buat sendiri: satu kejadian yang membalik niat di W1'}${ide.sambung ? `\nCONTOH KALIMAT AKHIR (boleh diganti yang lebih pas): ${ide.sambung}` : ''}`; };
const barisKerangka = (kr) => kr.langkah.map((l, i) => `${i + 1}. [${l.tempat}${l.waktu ? ', ' + l.waktu : ''}] ${l.kejadian}${i ? ` (gara-gara langkah ${l.karena}: ${l.sebab})` : ''} repot ${l.repot}${i + 1 === Number(kr.puncak) ? ' = PUNCAK' : ''}`).join('\n') + `${kr.dugaan ? `\n(sebelum puncak penonton menyangka: ${kr.dugaan})` : ''}\n(akhir) ${kr.akhir}`;
const KERANGKA_PENDEK = '1. [teras, pagi] kamu jemur baju, langitnya cerah repot 0\n2. [kamar, siang] kamu tinggal tidur siang (gara-gara langkah 1: yakin nggak bakal hujan) repot 1\n3. [teras, siang] bajunya kehujanan semua (gara-gara langkah 2: ketiduran waktu hujan) repot 3';
const contohKerangka = (ide, n = 2) => { const K = (JR.bahan() || {}).kerangka || {}, B = T.BANK(), L = Object.entries(K).filter(([c, k]) => c !== ide.contoh && k && Array.isArray(k.langkah)).sort(([a], [b]) => ((B.find((x) => x.contoh === a) || {}).tema === ide.tema ? 1 : 0) - ((B.find((x) => x.contoh === b) || {}).tema === ide.tema ? 1 : 0)); const m = kata(ide.inti).length % Math.max(1, L.length); return [...L.slice(m), ...L.slice(0, m)].slice(0, n).map(([, k]) => barisKerangka(k)); };

const promptKerangka = (ide, tayang, lalu) => { const c = contohKerangka(ide), s = T.suasana(tayang); return `Kamu perancang cerita lucu tiga puluh detik untuk akun "Setengah Sadar": satu orang biasa ("kamu") menertawakan KEBIASAANNYA SENDIRI. Sekarang belum menulis kalimat. Susun dulu KERANGKA sebab-akibatnya.

IDE: ${ide.judul}
${bagianWajib(ide)}
Tempatnya: ${(ide.tempat || []).join(', ') || 'bebas dari daftar'}.${larangPenutup(lalu)}${s.length ? `\nBoleh memakai suasana ini bila cocok (tidak wajib): ${s.join('; ')}.` : ''}

CARA MENYUSUN:
1. Delapan sampai sembilan langkah. Bagian wajib tersebar di dalamnya, dan sela-selanya kamu isi dengan akibat. Langkah tambahan harus LAHIR dari langkah sebelumnya.
2. "karena" = nomor langkah yang MENYEBABKAN langkah ini, biasanya tepat sebelumnya. "sebab" = alasannya, paling banyak sepuluh kata. "Habis itu" dan "terus" bukan alasan. Kalau alasannya tidak ketemu, buang langkahnya.
3. UJI BUANG: tutup satu langkah. Kalau langkah sesudahnya tetap masuk akal, langkah itu cuma lewat. Ganti.
4. MAKIN REPOT: "repot" 0 sampai 5, naik bertahap sampai puncak. Caranya: waktunya makin habis, uangnya makin banyak keluar, barangnya makin menumpuk, atau bohongnya makin besar.
5. Paling banyak tiga benda utama, dan dipakai berulang. Benda dari langkah awal harus kembali di puncak atau sesudahnya. Jangan menambah benda atau tempat yang cuma dilewati.
6. Puncak di langkah ketujuh atau kedelapan, sesudahnya paling banyak satu langkah: akibat yang membuat semuanya bisa terulang.
7. KEJUTAN: "dugaan" = yang disangka penonton tepat sebelum puncak, paling banyak sepuluh kata. Langkah-langkah sebelumnya mengarah ke situ, lalu puncaknya LAIN. Kalau dugaannya sama dengan puncaknya, tidak ada yang lucu.
8. "akhir" = awal kalimat yang menggantung, dua sampai enam kata, disambung ke langkah 1 saat videonya berulang. Bacalah "akhir" lalu langkah 1 sebagai satu kalimat: harus masuk akal.

CONTOH KERANGKA YANG BENAR (tiru cara sebab-akibatnya, bukan ceritanya):
${c.length ? c.join('\n\n') : KERANGKA_PENDEK}

TEMPAT YANG ADA GAMBARNYA ("tempat" hanya dari sini):
${G.menuTempat()}
BARANG YANG ADA GAMBARNYA (benda utama hanya dari sini): ${G.menuBarang()}.

Buat DUA kerangka yang langkah tambahannya berbeda. Jawab HANYA JSON: {"kerangka":[{"langkah":[{"no":1,"tempat":"","waktu":"pagi, siang, sore, atau malam","kejadian":"paling banyak dua belas kata","karena":0,"sebab":"","benda":[""],"repot":0}],"puncak":7,"dugaan":"","akhir":""}]}`; };
/** jawaban -> kerangka yang bisa dipakai, yang paling sedikit cacatnya dulu */
function bacaKerangka(j, ide) {
  return (Array.isArray(j && j.kerangka) ? j.kerangka : j && j.langkah ? [j] : []).slice(0, 3).map((k) => { const L = (Array.isArray(k && k.langkah) ? k.langkah : []).filter((l) => l && rapikanTeks(l.kejadian)).slice(0, 12); let t = (ide.tempat || [])[0] || 'ruang_tamu'; const kr = { langkah: L.map((l, i) => { t = G.tempat(l.tempat) || t; const w = kecil(l.waktu); return { no: i + 1, tempat: t, ...(CP.KATA.WAKTU.includes(w) ? { waktu: w } : {}), kejadian: rapikanTeks(l.kejadian).slice(0, 140), karena: Math.round(Number(l.karena)) || 0, sebab: rapikanTeks(l.sebab).slice(0, 100), benda: [].concat(l.benda || []).map((b) => rapikanTeks(b).slice(0, 24)).filter(Boolean).slice(0, 4), repot: Math.max(0, Math.min(5, Number(l.repot) || 0)) }; }), puncak: Math.round(Number(k && k.puncak)) || 0, ...(rapikanTeks(k && k.dugaan) ? { dugaan: rapikanTeks(k.dugaan).slice(0, 90) } : {}), akhir: rapikanTeks(k && k.akhir).replace(/[.\s]+$/, '').slice(0, 60) }; if (kr.puncak < 1 || kr.puncak > L.length) kr.puncak = Math.max(1, L.length - 1); const c = A.periksaKerangka(kr, ide); return { ...kr, masalah: c.masalah, berat: c.berat }; }).filter((k) => k.berat < 90).sort((a, b) => a.berat - b.berat);
}

const promptKalimat = (ide, K, lalu) => { const c = contoh(ide); return `${ATURAN}

CONTOH YANG DITERIMA (tiru irama, sebab akibat, dan cara menyambungnya; jangan meniru kejadian atau kalimatnya):

${c.length ? c.map((n) => `${n.judul.replace(/\s*\|.*/, '')}\n${nomor(n.kalimat)}`).join('\n\n') : CONTOH_PENDEK}

IDE: ${ide.judul}
${bagianWajib(ide)}${larangPenutup(lalu)}

${K.map((k, i) => `KERANGKA ${K.length > 1 ? i + 1 + ' ' : ''}YANG HARUS DIIKUTI:\n${barisKerangka(k)}${k.masalah.length ? `\nYang masih kurang di kerangka ini, betulkan waktu menulis:\n${k.masalah.map((x) => '- ' + x).join('\n')}` : ''}`).join('\n\n')}

"tempat" hanya dari: ${Object.keys(CP.TITIK).join(', ')}. Barang yang ada gambarnya: ${G.menuBarang()}.

Tulis DUA VERSI${K.length > 1 ? ', versi 1 dari kerangka 1 dan versi 2 dari kerangka 2' : ' dari kerangka itu, kata-katanya berbeda'}. Satu langkah jadi satu kalimat, urutannya tetap. Sebabnya harus KEDENGERAN di kalimatnya, jangan cuma ada di kerangka: orang yang mendengar harus tahu kenapa kejadian itu terjadi.
Sebelum menjawab, periksa tiap versi: (1) tiap kalimat, tanya "kenapa bisa begitu?", jawabannya sudah ada di kalimat sebelumnya; (2) tidak ada dua kalimat berturut-turut yang diawali kata yang sama; (3) kalimat terakhir lalu kalimat pertama dibaca sebagai satu kalimat; (4) jumlah katanya.
Jawab HANYA JSON: {"versi":[{"judul":"dua sampai empat kata, tidak membocorkan puncak","sorot":"satu kata dari judul","caption":"satu kalimat pendek yang menggoda","kalimat":[${FORMAT_KALIMAT}]}]}`; };

const promptPerbaiki = (ide, v, masalah, lalu) => `${ATURAN}${larangPenutup(lalu)}

IDE: ${ide.judul}
${bagianWajib(ide)}

NASKAH SEKARANG (${v.judul}):
${nomor(v.kalimat)}

MASALAH YANG HARUS DIPERBAIKI:
${masalah.map((x) => '- ' + x).join('\n')}

Kalimat yang tidak disebut biarkan persis. Kalimat pengganti harus terjadi gara-gara kalimat sebelumnya DAN menyebabkan kalimat sesudahnya, memakai benda yang sudah ada di cerita. "tempat" hanya dari: ${Object.keys(CP.TITIK).join(', ')}. Panjangnya tetap ${M.SASARAN.kata.join(' sampai ')} kata.
Jawab HANYA JSON, naskah lengkap: {"versi":[{"judul":"","sorot":"","caption":"","kalimat":[${FORMAT_KALIMAT}]}]}`;

function promptGambar(ide, v, masalah = [], lama = null) {
  const c = contoh(ide, 1)[0], ringkas = (n) => n.kalimat.slice(0, -1).map((k, i) => JSON.stringify({ no: i + 1, ...(k.baru ? { baru: true } : {}), ...(k.nama ? { nama: k.nama } : {}), ...(k.isi ? { isi: k.isi } : {}), ...(k.awal ? { awal: k.awal } : {}), kejadian: k.kejadian, ...(k.tekan ? { tekan: k.tekan } : {}) })).join(',\n');
  return `Kamu sutradara gambar video kartun datar. Tiap kalimat diberi KEJADIAN yang terjadi tepat saat satu katanya diucapkan. Gambar harus memperlihatkan persis yang dikatakan kalimat itu.

KEJADIAN YANG ADA ("saat" = satu kata dari kalimat itu; tanpa "saat" = awal kalimat):
${G.menuKejadian()}

TEMPAT DAN LETAKNYA:
${G.menuTempat()}

BARANG: ${G.menuBarang()}.
${c ? `\nCONTOH JAWABAN untuk cerita lain:\n${nomor(c.kalimat)}\n[${ringkas(c)}]\n` : ''}
CERITA INI (dalam kurung = tempatnya; "kelihatan" = maksud penulisnya):
${v.kalimat.map((k, i) => `${i + 1}. [${k.tempat}${k.waktu ? ', ' + k.waktu : ''}] ${k.teks}${k.kelihatan ? ` (kelihatan: ${k.kelihatan})` : ''}`).join('\n')}

ATURAN:
- Satu entri per kalimat, nomor 1 sampai ${v.kalimat.length - 1}. Kalimat terakhir tidak perlu: gambarnya kembali ke awal.
- Tiap kalimat minimal SATU kejadian selain gaya dan tanda, dan satu gaya. Paling banyak empat kejadian.
- "awal" = yang sudah ada sebelum gambar tempat itu mulai (barang di meja, kamu sudah duduk, orang sudah di sana). Hanya di kalimat pertama tempat itu.
- Kamu tidak boleh berdiri di letak dan pose yang sama lebih dari dua kalimat: beri jalan, sikap duduk, atau pegang barang.
- Layar HP, papan, angka, jam, dan gelembung memaksa gambar lebar: jangan dipakai di lebih dari dua kalimat berurutan, dan hanya satu macam per kalimat.
- Barang yang disebut kalimat harus terlihat saat kata itu diucapkan. Barang yang ditaruh tetap ada sampai diambil, jadi jangan dimunculkan dua kali. Barang yang dipegang terbawa ke tempat berikutnya: beri lepas bila sudah tidak dibawa. Makanan ditaruh di meja atau dipegang, bukan di lantai. Tidur harus sambil rebah atau duduk.
- KALIMAT PUNCAK (kalimat ${v.kalimat.findIndex((k) => k.diam) + 1}): di situ lucunya, jadi beri SATU benda yang jelas dan besar, bukan cuma muka. Tumpukan memakai "jumlah" (muncul satu per satu). Benda kecil di sebelah kiri: beri "jalan" ke kanan di "awal" supaya kamera bisa mendekat. Gayanya malu, tepuk_jidat, bengong, lelah, atau sedih; jangan tertawa.
- Angka di layar sama dengan yang diucapkan. Tulisan di layar pendek, tanpa merek.
- "tekan" = satu kata terpenting di kalimat itu.
${masalah.length ? `\nJAWABANMU SEBELUMNYA:\n[${ringkas({ kalimat: lama })}]\nMASALAHNYA (perbaiki ini, yang lain biarkan):\n${masalah.map((x) => '- ' + x).join('\n')}\n` : ''}
Jawab HANYA JSON: {"gambar":[{"no":1,"nama":"tulisan papan bila toko, warung, atau antrean","awal":[],"kejadian":[{"saat":"","apa":""}],"tekan":[""]}]}`;
}

// ---------------------------------------------------------------- menulis
const singkat = (e) => String((e && e.message) || e).split('\n')[0].slice(0, 110), kunciDitolak = (e) => /HTTP (401|403)|API key|belum diisi/i.test(String(e && e.message)), jawabanRusak = (e) => /JSON|tidak terbaca|jawaban kosong/i.test(String(e && e.message)), kuota = (e) => /HTTP 429|quota|RESOURCE_EXHAUSTED/i.test(String(e && e.message));
/** masalah untuk perintah perbaikan: temuan kode dulu, lalu bacaan juri. Kalimat yang ditunjuk keduanya cukup disebut sekali */
function masalahnya(v, p, q) {
  const m = [...p.wajib, ...p.mutu, ...p.alur], sudah = (no) => m.some((x) => x.startsWith(`kalimat ${no} `) || x.startsWith(`kalimat ${no}:`)); if (!q) return m; const K = (no) => (v.kalimat[no - 1] || {}).teks;
  q.lemah.filter((x) => !sudah(x.no)).forEach((x) => m.push(x.m)); if (q.bacaan.lepas.length > 1) q.bacaan.lepas.filter((no) => !sudah(no)).forEach((no) => m.push(`kalimat ${no} ("${K(no)}") bisa dibuang tanpa mengubah cerita: ganti dengan akibat dari "${K(no - 1)}"`));
  q.gugur.filter((x) => !/tidak ada sebabnya/.test(x)).forEach((x) => m.push('juri: ' + x)); if (q.bacaan.naik < JR.LULUS.naik) m.push(`keadaannya tidak makin repot (${q.bacaan.repot.join(' ')}): tiap langkah harus lebih rugi, lebih lama, atau lebih malu dari sebelumnya`); q.kurang.forEach((k) => m.push(`juri memberi ${q.aspek[k]} dari 10 untuk ${k}: ${CARA[k]}`)); return m.slice(0, 12);
}
/**
 * bahan = simpanan giliran sebelumnya { kerangka, versi, putusan, diperbaiki, lolos, coba }: tahap yang sudah ada tidak diminta lagi. kalibrasi = hasil kalibrasi juri (bawaan: yang tersimpan di gudang).
 */
async function tulis({ ide, tayang, setelan = {}, buat, log = () => {}, batasWaktu, anggaran = anggaranBaru(), kalibrasi, bahan }) {
  const KB = kalibrasi || JR.kalibrasiBerlaku(); if (!KB) throw new Error('Juri Satir cerita belum dikalibrasi (contoh/kalibrasi-juri-satir.json di repo privat belum ada atau sudah tidak cocok), jadi mesin tidak menulis cerita sendiri');
  const lalu = T.penutupLalu(setelan), P = S.jatah(JATAH.panggilan, buat || require('./gemini').buatTeks, log, Math.min(WAKTU.tulis, batasWaktu || Infinity), WAKTU.gambar, { pro: false, anggaran, maks: 8000, batasMs: 80000 }), B = { ide, coba: 0, ...(bahan || {}) };
  const tunda = (tahap, e) => Object.assign(new Error(`Ditunda: ${e && kuota(e) ? 'kuota Gemini hari ini habis' : e && e.tanpaJuri ? 'penilai ceritanya belum bisa dipercaya' : 'AI-nya sedang sibuk'} waktu ${tahap}. Yang sudah jadi disimpan, dilanjutkan di giliran berikutnya.`), { ditunda: true, tahap, bahan: B, sebab: e ? singkat(e) : 'jawaban rusak dua kali' });
  /** satu tahap: jawaban yang rusak diminta sekali lagi; server sibuk, jatah, atau waktu habis = ditunda, tidak diulang di giliran ini */
  const minta = async (tahap, prompt, ops, baca, kali = 2) => { for (let c = 0; c < kali; c++) { let j; try { j = await P(tahap, prompt, { ...ops, dulu: P.model }); } catch (e) { if (kunciDitolak(e)) throw e; if (e.tanpaModel) throw new Error('Juri Satir cerita harus dikalibrasi ulang: model yang sudah terbukti tidak ada lagi di server'); if (c || !jawabanRusak(e)) throw tunda(tahap, e); log('penulis: ' + singkat(e)); continue; } const x = baca(j); if (x) return x; log(`penulis: jawaban ${tahap} tidak bisa dipakai`); } throw tunda(tahap); };
  // 1. kerangka: dua buah, kode yang memilih
  if (!B.versi && !B.kerangka) { B.kerangka = await minta('kerangka sebab-akibat', promptKerangka(ide, tayang, lalu), { suhu: 1 }, (j) => { const k = bacaKerangka(j, ide); return k.length ? k : null; }); log(`kerangka: ${B.kerangka.map((k) => `${k.langkah.length} langkah, cacat ${k.berat}`).join(' | ')}`); }
  // ide ketikan pemilik tidak punya puncak: puncak kerangka terpilih jadi pegangan sesudah ini
  const K = B.kerangka || [], ideKr = ide.puncak || !K.length ? ide : { ...ide, puncak: K[0].langkah[K[0].puncak - 1].kejadian }, cek = (v) => periksa(v, lalu, ideKr), lihat = (v, p, n) => log(`${n}: ${v.kalimat.length} kalimat, ${p.kata} kata, perkiraan ${p.durasi} dtk, ${p.wajib.length} masalah wajib, ${p.mutu.length} mutu, ${p.alur.length} alur`);
  // 2. kalimat: dua versi; kerangka kedua dipakai hanya bila hampir sama baiknya
  if (!B.versi) { const pakai = ide.puncak && K[1] && K[1].berat <= K[0].berat + 1.5 ? K.slice(0, 2) : K.slice(0, 1); B.versi = await minta('menulis kalimat', promptKalimat(ide, pakai, lalu), { suhu: 0.9 }, (j) => { const V = (Array.isArray(j.versi) ? j.versi : Array.isArray(j) ? j : [j]).slice(0, 2).map((v) => versi(v, ide)).filter(Boolean); return V.length ? V : null; }); }
  // 3. juri. Hanya model yang terbukti di kalibrasi; jawaban yang tidak bisa membedakan patokannya dibuang dan dicoba sekali lagi dengan patokan lain
  const nilaiJuri = async (V, tahap) => { for (let c = 0; c < 2; c++) { const L = JR.lembar(V, kata(ide.inti).length + B.coba * 3 + c * 7 + (B.diperbaiki ? 5 : 0), ide); if (!L) throw new Error('patokan juri Satir cerita tidak terbaca dari repo privat'); const h = await minta(tahap, JR.mintaJuri(L), { ...JR.OPSI, hanya: (m, i, urut) => JR.bolehMenilai(KB, m, urut) }, (j) => JR.bacaJuri(j, L)); if (h.sah) return h.baru; log(`${tahap}: jawaban juri dibuang (${h.sebab})`); } throw tunda(tahap, { message: 'juri tidak bisa membedakan patokannya', tanpaJuri: true }); };
  let v, p, q; const lulus = (x, y) => !!y && y.lolos && !x.wajib.length && !x.alur.length, urutan = (x, y) => (y ? y.nilai : 0) - bobot(x) * 0.3 + (lulus(x, y) ? 10 : 0);
  if (!B.lolos) {
    const V = B.versi, C = V.map(cek); C.forEach((x, i) => lihat(V[i], x, `versi ${i + 1}`)); if (!B.putusan) { B.putusan = await nilaiJuri(V, B.diperbaiki ? 'juri ulang' : 'juri'); log(`juri: ${B.putusan.map((x) => `${x.nilai}${x.lolos ? ' lolos' : ''}`).join(' | ')}`); }
    const i = V.length > 1 && urutan(C[1], B.putusan[1]) > urutan(C[0], B.putusan[0]) ? 1 : 0; v = V[i]; p = C[i]; q = B.putusan[i];
    // 4. perbaikan, sekali saja. Yang sudah lolos juri dan cuma kurang di panjang atau tanda baca tidak dinilai lagi, asal sebagian besar kalimatnya tetap
    if (!(lulus(p, q) && !p.mutu.length) && !B.diperbaiki) {
      const lolosJuri = lulus(p, q); if (!lolosJuri && P.sisa() < 2) throw tunda('perbaikan', { message: 'jatah panggilan tinggal ' + P.sisa() });
      const m = masalahnya(v, p, lolosJuri ? null : q), b = await minta(`perbaikan (${m.length} masalah)`, promptPerbaiki(ideKr, v, m, lalu), { suhu: 0.5 }, (j) => versi((Array.isArray(j.versi) ? j.versi : [j])[0], ide), lolosJuri ? 1 : 2).catch((e) => { if (lolosJuri && e.ditunda) return null; throw e; });
      if (b) { b.judul = b.judul || v.judul; b.caption = b.caption || v.caption; const x = cek(b), tetap = b.kalimat.filter((k) => v.kalimat.some((y) => y.teks === k.teks)).length / b.kalimat.length; lihat(b, x, 'perbaikan');
        if (lolosJuri) { if (bobot(x) < bobot(p) && tetap >= 0.5) { v = b; p = x; } }
        else if (x.wajib.length || x.alur.length) log('perbaikan masih bermasalah menurut kode, tidak dinilai lagi');
        else { Object.assign(B, { versi: [b], putusan: null, diperbaiki: true }); B.putusan = await nilaiJuri([b], 'juri ulang'); v = b; p = x; q = B.putusan[0]; log(`juri ulang: ${q.nilai}${q.lolos ? ' lolos' : ''}`); } }
    }
    if (!lulus(p, q)) throw Object.assign(new Error(`Cerita buatan mesin belum cukup bagus, tidak dijadikan video (juri ${q.nilai} dari 10, minimal ${JR.LULUS.nilai}${p.wajib.length + p.alur.length ? `, ${p.wajib.length + p.alur.length} masalah menurut kode` : ''})`), { ditolak: true, bahan: B, putusan: q });
    Object.assign(B, { lolos: true, versi: [v], putusan: [q] });
  } else { v = B.versi[0]; p = cek(v); q = B.putusan[0]; log('cerita yang sudah lolos juri di giliran sebelumnya, tinggal gambarnya'); }
  // 5. gambar: satu panggilan, dibersihkan dan diperbaiki kode; dipanggil sekali lagi hanya bila kode tidak berhasil dan jatahnya masih ada. Server sibuk = ditunda (ceritanya sudah lolos), kecuali sudah pernah ditunda: kode yang memilih gambarnya
  const lewat = (e) => { if (kunciDitolak(e)) throw e; if (!jawabanRusak(e) && !B.coba) throw tunda('memilih gambar', e); log('gambar dilewati: ' + singkat(e)); return null; };
  const ops = { penutupLalu: lalu }, susun = (pilihan) => { const r = G.rapikan(pilihan, v.kalimat), w = G.rawat(jadiNaskah(v, r.kalimat, ide), ops); log(`gambar: ${r.diganti.length} kalimat diisi kode, ${w.coba} percobaan, sisa ${w.h.wajib.length} wajib ${w.h.mutu.length} mutu`); return { ...w, diganti: r.diganti }; }, bacaGambar = (j) => { const a = j && (Array.isArray(j) ? j : j.gambar || j.kalimat || j.adegan); return Array.isArray(a) ? a : null; };
  let mentah = bacaGambar(await P('gambar cerita', promptGambar(ide, v), { suhu: 0.3, dulu: P.model }).catch(lewat)), g = susun(mentah || []);
  if (mentah && (g.h.wajib.length || g.h.mutu.length > p.mutu.length) && P.sisa() > 0) { const j = bacaGambar(await P('gambar ulang', promptGambar(ide, v, [...g.h.wajib, ...g.h.mutu].slice(0, 8), g.naskah.kalimat), { suhu: 0.3, dulu: P.model }).catch((e) => { if (kunciDitolak(e)) throw e; log('gambar ulang dilewati: ' + singkat(e)); return null; })); if (j) { const b = susun(j); if (G.nilai(b.h) < G.nilai(g.h)) g = b; } }
  if (g.h.wajib.length) throw new Error('Gambar naskah otomatis belum memenuhi syarat, tidak diproduksi: ' + g.h.wajib.slice(0, 3).join('; ')); require('./cerita-satir').periksa(g.naskah);
  const catatan = [...(!mentah || g.diganti.length > v.kalimat.length * 0.5 ? ['sisa: gambar dipilih kode, lihat dulu videonya'] : []), ...(g.h.mutu.length ? [`sisa: ${g.h.mutu[0]}${g.h.mutu.length > 1 ? ` (dan ${g.h.mutu.length - 1} lagi)` : ''}`] : []), ...g.h.mutu.slice(1).concat(g.h.ringan, p.mutu.filter((x) => !g.h.mutu.includes(x))).map((x) => 'catatan naskah: ' + x)];
  return { naskah: g.naskah, catatan, nilai: { ...q.aspek }, juri: { nilai: q.nilai, tanpaSebab: q.bacaan.lepas.length, repot: q.bacaan.repot, diperbaiki: !!B.diperbaiki }, durasi: g.h.durasi, kata: g.h.kata, panggilan: P.n, permintaan: { ...anggaran.pakai }, rinci: P.rinci, lama: P.lama(), model: P.model, ide, cerita: label(ide, g.naskah) };
}
/** label yang disimpan Worker supaya cerita berikutnya tidak sama temanya, tempatnya, dan penutupnya */
const label = (ide, n) => ({ tema: ide.tema || '', tempat: n.kalimat[0].tempat, penutup: n.kalimat[n.kalimat.length - 1].teks, inti: String(ide.inti || '').slice(0, 300) });

/** Urutan bahan (keputusan pemilik, 25 Des): karangan tangan yang belum tayang dulu, sesudah habis baru tulisan mesin. Dibalik dengan false di sini, atau setelan.karanganDulu = false untuk satu video. */
const KARANGAN_DULU = true;
/** karangan tangan milik satu ide, bila ada dan masih lolos semua pemeriksa kode */
function siapPakai(ide, setelan, log) {
  const n = ide.contoh && karangan(ide.contoh); if (!n) return null; const h = M.semua(n, { penutupLalu: T.penutupLalu(setelan) }); if (h.wajib.length || h.mutu.length) { log(`karangan siap pakai tidak dipakai (${h.wajib.length + h.mutu.length} catatan)`); return null; }
  return { naskah: { ...n, ideId: ide.id }, catatan: [], nilai: null, durasi: h.durasi, kata: h.kata, rinci: [], lama: 0, model: 'karangan', ide, cerita: label(ide, n) };
}
/** Catatan antarhari di gudang privat: { tunda: bahan cerita yang belum selesai, ditolak: [{ id, tanggal }] }. Tidak terbaca atau gagal ditulis = dianggap tidak ada, bukan galat. */
const NAMA_CATATAN = 'satir-cerita.json', simpananGudang = { baca: () => require('./gudang').bacaCatatan(NAMA_CATATAN), simpan: (x) => require('./gudang').simpanCatatan(NAMA_CATATAN, x) }, umur = (t) => (Date.now() - Date.parse(t || 0)) / 86400e3;
/** perintah atau batas yang berubah membuat bahan lama tidak dilanjutkan */
const sidikTulis = () => require('crypto').createHash('sha256').update(ATURAN + JR.sidik() + String(promptKerangka) + String(promptKalimat)).digest('hex').slice(0, 12);
/**
 * Memilih ide lalu menyiapkan naskahnya. topik: { judul?, ideId? }; setelan.tulisUlang = selalu menulis baru. Hasil dari karangan tangan membawa sisaKarangan.
 * Gemini gagal (kuota, server, naskah tidak lolos) dan topiknya bukan pilihan pemilik: diganti karangan siap pakai yang belum pernah dipakai, supaya hari itu tetap ada video. Tidak ada lagi karangan = galat, dan Worker menggantinya dengan Satir biasa.
 * Cerita yang tertunda dilanjutkan di giliran berikutnya (paling banyak TUNDA.coba kali, dalam TUNDA.hari hari); ide yang ditolak juri tidak dipilih lagi selama TUNDA.ditolak hari.
 */
async function siapkan({ topik = {}, setelan = {}, tayang, benih, buat, log = () => {}, batasWaktu, kalibrasi, simpanan = simpananGudang } = {}) {
  const anggaran = anggaranBaru(), khusus = !!(topik.ideId || topik.judul); let n = 0; const hitung = async (p, o) => { n++; return (buat || require('./gemini').buatTeks)(p, o); }, angkaPakai = () => ({ panggilan: n, permintaan: { ...anggaran.pakai } });
  const pakai = (ide, x = {}) => { const jadi = siapPakai(ide, setelan, log); return jadi && { ...jadi, ...x, sisaKarangan: T.sisaKarangan(setelan, ide.id), ...angkaPakai() }; };
  if (!khusus && !setelan.tulisUlang && (setelan.karanganDulu ?? KARANGAN_DULU)) for (const ide of T.cadangan({ setelan, tayang, maks: 1 })) { const jadi = pakai(ide); if (jadi) { log(`karangan tangan dipakai, sisa ${jadi.sisaKarangan}`); return jadi; } }
  let C = null, lanjut = null; const catat = async (x) => { if (!simpanan) return; try { await simpanan.simpan({ ...C, ...x }); } catch (e) { log('catatan penulis tidak tersimpan: ' + singkat(e)); } };
  try {
    const siap = topik.ideId && T.BANK().find((x) => x.id === topik.ideId), langsung = siap && !setelan.tulisUlang && pakai(siap); if (langsung) { log('memakai karangan siap pakai, tanpa menulis'); return langsung; }
    if (simpanan) try { C = await simpanan.baca(); } catch (e) { log('catatan penulis tidak terbaca: ' + singkat(e)); } C = { tunda: null, ...C, ditolak: ((C && C.ditolak) || []).filter((x) => x && umur(x.tanggal) < TUNDA.ditolak) };
    const t = C.tunda, sama = t && t.ide && (khusus ? (topik.ideId ? t.ide.id === topik.ideId : t.ide.judul === T.dariJudul(topik.judul).judul) : !(setelan.ideDipakai || []).includes(t.ide.id)), segar = (x) => x.sidik === sidikTulis() && x.coba <= TUNDA.coba && umur(x.tanggal) < TUNDA.hari; lanjut = sama && segar(t) ? t : null; if (lanjut) log(`melanjutkan cerita yang tertunda (giliran ke-${lanjut.coba + 1})`);
    const ide = lanjut ? lanjut.ide : siap || (topik.judul || topik.ideId ? T.dariJudul(topik.judul || topik.ideId) : await T.pilih({ setelan: { ...setelan, ideDipakai: [...(setelan.ideDipakai || []), ...C.ditolak.map((x) => x.id)] }, tayang, benih, log, buat: hitung, anggaran }));
    const jadi = !lanjut && !setelan.tulisUlang && pakai(ide); if (jadi) { log('memakai karangan siap pakai, tanpa menulis'); return jadi; }
    const h = await tulis({ ide, tayang, setelan, buat: hitung, log, batasWaktu, anggaran, kalibrasi, bahan: lanjut }); if (lanjut || (t && !segar(t))) await catat({ tunda: null }); return { ...h, ...angkaPakai() };
  } catch (e) {
    const kini = new Date().toISOString();
    if (e.ditunda) {
      const coba = (e.bahan.coba || 0) + 1, lagi = coba <= TUNDA.coba; log(`ditunda: ${e.tahap} (${e.sebab})`); await catat({ tunda: lagi ? { ...e.bahan, coba, sidik: sidikTulis(), tanggal: kini } : null });
      if (!lagi) e.message = `Cerita ini sudah ${coba} giliran tertunda karena AI-nya sibuk, jadi dilepas. Berikutnya mulai dari awal.`; else if (khusus) e.message = e.message.replace(/, dilanjutkan di giliran berikutnya\.$/, ': buat lagi nanti dengan topik yang sama, dan ditulis dari situ.');
    } else if (e.ditolak) await catat({ tunda: null, ditolak: [...C.ditolak, { id: e.bahan.ide.id, tanggal: kini }].slice(-40) });
    else if (lanjut && !kunciDitolak(e)) await catat({ tunda: null });
    if (khusus || setelan.tulisUlang) throw e; log(`penulis tidak selesai: ${singkat(e)}`);
    for (const ide of T.cadangan({ setelan, tayang })) { const jadi = pakai(ide, { catatan: ['catatan naskah: penulis otomatis tidak selesai, memakai karangan tangan'] }); if (jadi) { log('diganti karangan siap pakai'); return jadi; } }
    throw e;
  }
}
module.exports = { KARANGAN_DULU, JATAH, WAKTU, TUNDA, TAGAR, versi, jadiNaskah, periksa, bacaKerangka, masalahnya, promptKerangka, promptKalimat, promptPerbaiki, promptGambar, contoh, contohKerangka, karangan, anggaranBaru, tulis, siapkan };
