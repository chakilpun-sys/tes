'use strict';
/**
 * Studio v8 — pipeline/penulis-satir-cerita.js: penulis otomatis SATIR CERITA (profil satir_cerita).
 *   tulis({ ide, tayang, setelan, buat, log, batasWaktu }) -> { naskah, catatan[], nilai, panggilan, permintaan, rinci, lama, model, cerita:{ tema, tempat, penutup, inti } }
 *   siapkan({ topik, setelan, tayang, ... })               -> memilih ide lalu: karangan siap pakai bila ada dan masih lolos pemeriksa (tanpa Gemini), kalau tidak tulis(); tulis() gagal = karangan lain
 * Urutan: dua versi tulisan -> penilai (memilih versi, menilai, menunjuk masalah tanpa akibat) -> perbaikan bila perlu -> kejadian yang digambar -> kode memeriksa dan memperbaiki.
 * JATAH (kunci Gemini-nya sama dengan Satir harian): biasanya 3 panggilan, PALING BANYAK 6 per cerita (7 bila bank ide habis), dan paling banyak 12 permintaan ke server,
 * 5 per model. Satir harian memakai 3 sampai 4 per video; berita + keseharian + satu cerita = paling banyak 13 per model sehari (batas gratis yang terbaca di lapangan sekitar 20, bukan angka resmi).
 * Kalimat rusak atau larangan = galat, tidak jadi video. Yang kurang bagus tetap jadi, dengan catatan "sisa: ..." yang membuat Worker MENAHAN videonya untuk ditonton.
 */
const M = require('./mutu-satir'), G = require('./gambar-satir'), T = require('./topik-satir'), S = require('./penulis-sorot'), CP = require('./cerita-potong');
const JATAH = { panggilan: 6, permintaan: 12, perModel: 5 }, WAKTU = { tulis: 8 * 60e3, gambar: 75e3 }, TAGAR = ['satir', 'keseharian', 'ceritalucu', 'relate', 'kabarsetengahsadar'];
const AMBANG = { lucu: 7, jelas: 7, akibat: 7, sambung: 7 }, NAMA = { lucu: 'lucu', jelas: 'jelas sekali dengar', akibat: 'akibat tiap masalah', sambung: 'sambungan akhir ke awal' };
const CARA = { lucu: 'buat puncaknya membalik niat di kalimat pertama, dengan benda yang sudah terlihat sebelumnya', jelas: 'satu kalimat satu kejadian, sebut barang dan tempatnya', akibat: 'tiap masalah yang disebut harus langsung menyebabkan kejadian di kalimat berikutnya, kalau tidak buang masalahnya', sambung: 'tulis ulang kalimat terakhir supaya dibaca menyambung dengan kalimat pertama sebagai satu kalimat' };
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
const periksa = (v, lalu) => M.tulisan(jadiNaskah(v), { penutupLalu: lalu }), bobot = (p) => p.wajib.length * 5 + p.mutu.length * 2;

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
4. SEBAB AKIBAT BERANTAI. Tiap masalah yang disebut harus punya akibat di kalimat BERIKUTNYA. BURUK: "Eh, dompetnya ketinggalan." lalu "Kamu antre lagi." (dompetnya tidak berakibat apa-apa). BAIK: "Karena nggak ketemu, HP-nya keburu mati." lalu "Besoknya kamu beli lagi." Akibatnya boleh mundur satu kalimat HANYA bila kalimat di antaranya masih bagian dari sebab yang sama ("HP-nya mati." "Casnya juga ketinggalan." "Jadi kamu nanya jalan ke orang.").
5. TIAP KALIMAT PUNYA KEJADIAN YANG KELIHATAN: barang muncul, bertambah, diambil, atau hilang; orang datang; antrean bergeser; layar HP; kamu berjalan, duduk, atau rebahan. Kalimat yang isinya cuma perasaan atau pendapat dibuang.
6. Kamu tidak boleh diam di tempat dan pose yang sama lebih dari dua kalimat. Pindah tempat dua sampai empat kali, tiap kali diawali kata sambung (jadi, terus, pas, sampai rumah, besoknya, lima menit kemudian).
7. PUNCAK: satu kalimat pendek menjelang akhir yang membalik niat di awal, memakai barang atau tempat yang sudah kelihatan. Bendanya harus bisa digambar besar dan jelas (tumpukan payung, dompet yang tidak ada, isi layar HP), bukan cuma perasaan. Sesudahnya paling banyak dua kalimat.
8. KALIMAT TERAKHIR MENGGANTUNG, dua sampai enam kata, tanpa titik, dan disambung kalimat pertama sebagai SATU kalimat saat videonya berulang. Contoh: "Sambil mikir mau belanja apa," disambung "Kamu buka kulkas, padahal baru aja makan." Baca keduanya keras-keras: harus masuk akal dan lucu.
9. Bahasa ngobrol: nggak, udah, terus, malah, pas, kok, eh. Bukan bahasa buku (tidak ada: namun, sehingga, tersebut, merupakan, ketika, telah). Angka ditulis huruf. Hanya titik dan koma.
10. Tanpa agama, ibadah, politik, suku, kaya atau miskin, bentuk tubuh, penyakit, korban, merek, nama kota, tokoh nyata, dan tanpa menjelekkan orang lain.
11. Jangan menasihati dan jangan menjelaskan lucunya.`;
const larangPenutup = (lalu) => { const j = [...new Set((lalu || []).map((x) => M.penutup(x)).filter((x) => x !== 'lain'))]; return lalu && lalu.length ? `\nPENUTUP LIMA CERITA TERAKHIR (jangan sejenis dan jangan diawali kata yang sama): ${lalu.map((x) => `"${x}"`).join(', ')}.${j.length ? ` Jadi jangan memakai penutup jenis: ${j.join(', ')}.` : ''}` : ''; };
const ideTeks = (ide) => `IDE: ${ide.judul}. ${ide.inti}${ide.puncak ? `\nPUNCAK: ${ide.puncak}` : ''}${ide.sambung ? `\nCONTOH KALIMAT AKHIR (boleh diganti yang lebih pas): ${ide.sambung}` : ''}${(ide.tempat || []).length ? `\nTempatnya: ${ide.tempat.join(', ')}.` : ''}`;
const FORMAT_KALIMAT = '{"teks":"","tempat":"","waktu":"pagi, siang, sore, atau malam","kelihatan":"apa yang berubah di gambar saat kalimat ini, paling banyak sepuluh kata","puncak":false}';

const promptTulis = (ide, tayang, lalu) => { const c = contoh(ide), s = T.suasana(tayang); return `${ATURAN}

CONTOH YANG DITERIMA (tiru irama, sebab akibat, dan cara menyambungnya; jangan meniru kejadiannya):

${c.length ? c.map((n) => `${n.judul.replace(/\s*\|.*/, '')}\n${nomor(n.kalimat)}`).join('\n\n') : CONTOH_PENDEK}

${ideTeks(ide)}${larangPenutup(lalu)}${s.length ? `\nBoleh memakai suasana ini bila cocok (tidak wajib): ${s.join('; ')}.` : ''}

TEMPAT YANG ADA GAMBARNYA (isi "tempat" hanya dari sini; keterangan sesudahnya = yang bisa terlihat di sana):
${G.menuTempat()}
BARANG YANG ADA GAMBARNYA (hanya barang ini yang boleh jadi inti cerita): ${G.menuBarang()}.

Tulis DUA VERSI yang jalannya berbeda. Isinya boleh menyimpang dari ide asal puncaknya sama kuat.
Hitung dulu jumlah katanya. Jawab HANYA JSON: {"versi":[{"judul":"dua sampai empat kata, tidak membocorkan puncak","sorot":"satu kata dari judul","caption":"satu kalimat pendek yang menggoda","kalimat":[${FORMAT_KALIMAT}]}]}`; };

const promptJuri = (V) => `Kamu penyunting video pendek yang jujur dan pelit nilai. Penonton mendengar SEKALI sambil lewat, dan videonya berulang terus.

${V.map((v, i) => `VERSI ${i + 1} (${v.judul})\n${nomor(v.kalimat)}\nSAAT BERULANG TERDENGAR: "${v.kalimat[v.kalimat.length - 1].teks} ${v.kalimat[0].teks}"`).join('\n\n')}

Nilai tiap versi 0 sampai 10 (5 = biasa saja, 7 = bagus, 9 = orang akan mengirimnya ke temannya):
"lucu" (puncaknya membalik niat awal dan mengena), "jelas" (sekali dengar langsung paham), "akibat" (tiap masalah menyebabkan kejadian di kalimat berikutnya, tidak ada yang dilupakan), "sambung" (kalimat akhir dan pertama terdengar sebagai satu kalimat yang wajar).
Pilih satu versi. Untuk versi pilihanmu:
"rantai": SEMUA masalah yang disebut cerita, kalimat ke berapa, dan kalimat ke berapa akibatnya PERTAMA kali terlihat (0 bila tidak pernah). Akibat harus ada di kalimat berikutnya. Bila mundur satu kalimat, isi "antara": "sebab" kalau kalimat di antaranya masih menambah sebab yang sama, "lain" kalau membicarakan hal lain.
"masalah": paling banyak enam hal yang benar-benar perlu diperbaiki, dengan kalimat pengganti. Kosongkan bila sudah baik. Periksa juga: ada kejadian yang tidak masuk akal, orang lain yang dijelekkan, atau kalimat yang tidak bisa dilihat.
Jawab HANYA JSON: {"nilai":[{"lucu":0,"jelas":0,"akibat":0,"sambung":0}],"pilih":1,"rantai":[{"masalah":"","kalimat":2,"akibat_di":3,"antara":""}],"masalah":[{"kalimat":1,"sebab":"","saran":""}]}`;

const promptPerbaiki = (v, masalah, lalu) => `${ATURAN}${larangPenutup(lalu)}

NASKAH SEKARANG (${v.judul}):
${nomor(v.kalimat)}

MASALAH YANG HARUS DIPERBAIKI:
${masalah.map((x) => '- ' + x).join('\n')}

Perbaiki yang disebut saja, kalimat lain biarkan. Tempat hanya dari: ${Object.keys(CP.TITIK).join(', ')}. Panjangnya tetap ${M.SASARAN.kata.join(' sampai ')} kata.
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

// ---------------------------------------------------------------- penilai
const angka = (x) => { const n = Number(x); return x != null && x !== '' && Number.isFinite(n) ? n : null; };
/** masalah dari jawaban penilai, dan nilai yang di bawah AMBANG. Akibat harus di kalimat berikutnya; mundur satu kalimat hanya boleh bila kalimat di antaranya bagian dari sebab yang sama (isian "antara"). */
function dariJuri(J, nilai, jml) {
  const rendah = Object.keys(AMBANG).filter((k) => nilai && angka(nilai[k]) != null && angka(nilai[k]) < AMBANG[k]), m = rendah.map((k) => `penilai memberi ${angka(nilai[k])} dari 10 untuk ${NAMA[k]} (minimal ${AMBANG[k]}): ${CARA[k]}`), R = (Array.isArray(J && J.rantai) ? J.rantai : []).filter((x) => x && x.masalah && angka(x.kalimat) > 0 && angka(x.kalimat) < jml - 1);
  const bocor = R.filter((x) => { const a = angka(x.kalimat), b = angka(x.akibat_di) || 0; return b !== a + 1 && !(b === a + 2 && /^(sebab|sama)/i.test(String(x.antara || '').trim())); }).slice(0, 4); bocor.forEach((x) => m.push(`kalimat ${x.kalimat}: masalah "${String(x.masalah).slice(0, 80)}" ${angka(x.akibat_di) > angka(x.kalimat) ? `baru berakibat di kalimat ${x.akibat_di}` : 'tidak punya akibat'}: beri akibatnya di kalimat berikutnya, atau buang masalahnya`));
  (Array.isArray(J && J.masalah) ? J.masalah : []).filter((x) => x && x.sebab).slice(0, 6).forEach((x) => m.push(`kalimat ${angka(x.kalimat) || '?'}: ${String(x.sebab).slice(0, 160)}${x.saran ? ` (saran: ${String(x.saran).slice(0, 120)})` : ''}`));
  return { rendah: rendah.map((k) => NAMA[k]).concat(bocor.length ? ['masalah tanpa akibat'] : []), masalah: m };
}
const singkat = (e) => String((e && e.message) || e).split('\n')[0].slice(0, 110), kunciDitolak = (e) => /HTTP (401|403)|API key|belum diisi/i.test(String(e && e.message));

async function tulis({ ide, tayang, setelan = {}, buat, log = () => {}, batasWaktu, anggaran = anggaranBaru() }) {
  const lalu = T.penutupLalu(setelan), P = S.jatah(JATAH.panggilan, buat || require('./gemini').buatTeks, log, Math.min(WAKTU.tulis, batasWaktu || Infinity), WAKTU.gambar, { pro: false, anggaran, maks: 8000, batasMs: 80000 }), cek = (v) => periksa(v, lalu); let V = [];
  for (let c = 0; c < 2 && !V.length; c++) { try { const j = await P('menulis dua versi', promptTulis(ide, tayang, lalu), { suhu: 1 }); V = (Array.isArray(j.versi) ? j.versi : Array.isArray(j) ? j : [j]).slice(0, 2).map((v) => versi(v, ide)).filter(Boolean); if (!V.length) log('penulis: jawaban tidak berisi naskah'); } catch (e) { if (c || kunciDitolak(e) || e.jatahHabis || /kuota|quota/i.test(e.message)) throw e; log('penulis: ' + singkat(e)); } }
  if (!V.length) throw new Error('Penulis tidak menghasilkan cerita (jawaban kosong atau rusak dua kali)');
  const C = V.map(cek); C.forEach((p, i) => log(`versi ${i + 1}: ${V[i].kalimat.length} kalimat, ${p.kata} kata, perkiraan ${p.durasi} dtk, ${p.wajib.length} masalah wajib, ${p.mutu.length} mutu`));
  // penilai: satu panggilan untuk dua versi. Sesudah titik ini Gemini yang mati tidak menggagalkan cerita, hanya membuatnya ditahan.
  const lewat = (apa) => (e) => { if (kunciDitolak(e)) throw e; log(`${apa} dilewati: ${singkat(e)}`); return null; }; let i = V.length > 1 && bobot(C[1]) < bobot(C[0]) ? 1 : 0, J = await P('penilai', promptJuri(V), { suhu: 0.2, maks: 4000, batasMs: 60000 }).catch(lewat('penilai')); const nilaiKe = (j, k) => { const a = j && j.nilai; return Array.isArray(a) ? a[Math.min(k, a.length - 1)] || null : a || null; };
  if (J) { const p = angka(J.pilih); if (p >= 1 && p <= V.length && bobot(C[p - 1]) <= bobot(C[i]) + 6) i = p - 1; else if (p !== i + 1) J = { ...J, rantai: [], masalah: [] }; }
  let v = V[i], p = C[i], nilai = nilaiKe(J, i), N = dariJuri(J, nilai, v.kalimat.length);
  for (let c = 0; c < 2 && P.sempat(1); c++) {
    const berat = p.wajib.length + p.mutu.length, m = [...p.wajib, ...p.mutu, ...(c && !berat ? [] : N.masalah)]; if (!m.length || (c && !berat)) break;
    const j = await P(`perbaikan (${m.length} masalah)`, promptPerbaiki(v, m, lalu), { suhu: 0.5 }).catch(lewat('perbaikan')), b = j && versi((Array.isArray(j.versi) ? j.versi : [j])[0], ide); if (!b) continue; b.judul = b.judul || v.judul; b.caption = b.caption || v.caption; const q = cek(b); if (bobot(q) > Math.max(bobot(p), 1)) { log('perbaikan tidak lebih baik, naskah lama dipakai'); continue; } v = b; p = q;
    if (!c && N.rendah.length && P.sempat(1)) { const J2 = await P('penilai ulang', promptJuri([v]), { suhu: 0.2, maks: 4000, batasMs: 60000 }).catch(lewat('penilai ulang')); if (nilaiKe(J2, 0)) { J = J2; nilai = nilaiKe(J2, 0); N = dariJuri(J2, nilai, v.kalimat.length); log(`dinilai ulang: ${N.rendah.length ? N.rendah.length + ' hal masih kurang' : 'cukup'}`); } } else N = { ...N, masalah: [] };
  }
  if (p.wajib.length) throw new Error('Naskah otomatis belum memenuhi syarat, tidak diproduksi: ' + p.wajib.slice(0, 3).join('; '));
  // gambar: satu panggilan, dibersihkan dan diperbaiki kode; dipanggil sekali lagi hanya bila kode tidak berhasil dan jatahnya masih ada
  const ops = { penutupLalu: lalu }, susun = (pilihan) => { const r = G.rapikan(pilihan, v.kalimat), w = G.rawat(jadiNaskah(v, r.kalimat, ide), ops); log(`gambar: ${r.diganti.length} kalimat diisi kode, ${w.coba} percobaan, sisa ${w.h.wajib.length} wajib ${w.h.mutu.length} mutu`); return { ...w, diganti: r.diganti }; }, bacaGambar = (j) => { const a = j && (Array.isArray(j) ? j : j.gambar || j.kalimat || j.adegan); return Array.isArray(a) ? a : null; };
  let mentah = bacaGambar(await P('gambar cerita', promptGambar(ide, v), { suhu: 0.3 }).catch(lewat('gambar'))), g = susun(mentah || []);
  if (mentah && (g.h.wajib.length || g.h.mutu.length > p.mutu.length) && P.sisa() > 0) { const j = bacaGambar(await P('gambar ulang', promptGambar(ide, v, [...g.h.wajib, ...g.h.mutu].slice(0, 8), g.naskah.kalimat), { suhu: 0.3 }).catch(lewat('gambar ulang'))); if (j) { const b = susun(j); if (G.nilai(b.h) < G.nilai(g.h)) g = b; } }
  if (g.h.wajib.length) throw new Error('Gambar naskah otomatis belum memenuhi syarat, tidak diproduksi: ' + g.h.wajib.slice(0, 3).join('; ')); require('./cerita-satir').periksa(g.naskah);
  const catatan = [...(!nilai ? ['sisa: naskah belum sempat dinilai' + (P.penuh ? ', server penuh' : ', jawaban penilai rusak')] : N.rendah.length ? [`sisa: penilai memberi nilai rendah pada ${N.rendah.join(', ')}`] : []), ...(!mentah || g.diganti.length > v.kalimat.length * 0.5 ? ['sisa: gambar dipilih kode, lihat dulu videonya'] : []), ...(g.h.mutu.length ? [`sisa: ${g.h.mutu[0]}${g.h.mutu.length > 1 ? ` (dan ${g.h.mutu.length - 1} lagi)` : ''}`] : []), ...g.h.mutu.slice(1).concat(g.h.ringan).map((x) => 'catatan naskah: ' + x)];
  return { naskah: g.naskah, catatan, nilai, durasi: g.h.durasi, kata: g.h.kata, panggilan: P.n, permintaan: { ...anggaran.pakai }, rinci: P.rinci, lama: P.lama(), model: P.model, ide, cerita: label(ide, g.naskah) };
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
/**
 * Memilih ide lalu menyiapkan naskahnya. topik: { judul?, ideId? }; setelan.tulisUlang = selalu menulis baru. Hasil dari karangan tangan membawa sisaKarangan.
 * Gemini gagal (kuota, server, naskah tidak lolos) dan topiknya bukan pilihan pemilik: diganti karangan siap pakai yang belum pernah dipakai, supaya hari itu tetap ada video.
 */
async function siapkan({ topik = {}, setelan = {}, tayang, benih, buat, log = () => {}, batasWaktu } = {}) {
  const anggaran = anggaranBaru(), khusus = !!(topik.ideId || topik.judul); let n = 0; const hitung = async (p, o) => { n++; return (buat || require('./gemini').buatTeks)(p, o); }, angkaPakai = () => ({ panggilan: n, permintaan: { ...anggaran.pakai } });
  const pakai = (ide, x = {}) => { const jadi = siapPakai(ide, setelan, log); return jadi && { ...jadi, ...x, sisaKarangan: T.sisaKarangan(setelan, ide.id), ...angkaPakai() }; };
  if (!khusus && !setelan.tulisUlang && (setelan.karanganDulu ?? KARANGAN_DULU)) for (const ide of T.cadangan({ setelan, tayang, maks: 1 })) { const jadi = pakai(ide); if (jadi) { log(`karangan tangan dipakai, sisa ${jadi.sisaKarangan}`); return jadi; } }
  try {
    const ide = topik.ideId ? T.BANK().find((x) => x.id === topik.ideId) || T.dariJudul(topik.judul || topik.ideId) : topik.judul ? T.dariJudul(topik.judul) : await T.pilih({ setelan, tayang, benih, log, buat: hitung, anggaran });
    const jadi = !setelan.tulisUlang && pakai(ide); if (jadi) { log('memakai karangan siap pakai, tanpa menulis'); return jadi; }
    return { ...(await tulis({ ide, tayang, setelan, buat: hitung, log, batasWaktu, anggaran })), ...angkaPakai() };
  } catch (e) {
    if (khusus || setelan.tulisUlang) throw e; log(`penulis tidak selesai: ${singkat(e)}`);
    for (const ide of T.cadangan({ setelan, tayang })) { const jadi = pakai(ide, { catatan: ['catatan naskah: penulis otomatis tidak selesai, memakai karangan tangan'] }); if (jadi) { log('diganti karangan siap pakai'); return jadi; } }
    throw e;
  }
}
module.exports = { KARANGAN_DULU, JATAH, WAKTU, AMBANG, TAGAR, versi, jadiNaskah, periksa, dariJuri, promptTulis, promptJuri, promptPerbaiki, promptGambar, contoh, karangan, anggaranBaru, tulis, siapkan };
