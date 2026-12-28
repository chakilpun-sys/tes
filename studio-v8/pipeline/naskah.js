/**
 * Studio v8 — pipeline/naskah.js
 * Penulis naskah satir + sutradara adegan. Tiga langkah (semua Gemini gratis):
 *  1) riset: rangkum fakta terbaru (Google Search grounding bila tersedia, cadangan: cuplikan RSS)
 *  2) penulis: 3 calon naskah dengan sudut pandang berbeda
 *  3) editor-sutradara: pilih yang terlucu, rapikan, tulis arahan adegan per kalimat
 */
'use strict';
const { buatTeks } = require('./gemini');

const PUTAR = require('./putar');
const VERSI_PROMPT = 'v8.6'; // v8.6 = pertanyaan penutup, lalu kalimat sambung ke awal (loop); v8.5 = naskah v8.4 + narator lebih pelan dan berjeda (24 Des 2026); dibedakan supaya retensinya bisa dibandingkan
// Retensi YouTube 23 Des 2026 (8 video): penonton paling banyak pergi di detik 4-9 (kalimat 2-3 yang dulu wajib fakta), video ±23 dtk ditonton 98%. Maka: kalimat 2 = kejutan, durasi 22-25 dtk (±65 kata).
const KATA_SATIR = 65;
const kataSatir = (s = {}) => Number(s.targetKata) || KATA_SATIR;
/** Tanggal hari ini (WIB) untuk penulis: tanpa ini model menebak tahun dan salah menghitung jarak waktu (kasus BBM 20 Des 2026: "dua tahun ke depan"). */
const hariIni = (t = Date.now()) => new Intl.DateTimeFormat('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(t));
const pakaiLoop = (s = {}) => !!require('./profil').ambil('satir').loop && s.loop !== false;
const infoWaktu = () => `HARI INI: ${hariIni()}. Semua jarak waktu (berapa hari/bulan/tahun lagi, sudah lewat atau belum) WAJIB dihitung dari tanggal ini. Kalau tidak yakin, sebut tanggalnya saja, jangan sebut jaraknya.`;
// Durasi gaya cerita panjang: target 90-120 dtk (±2,0 kata/dtk termasuk jeda), batas keras 170 dtk (Shorts maks 3 menit). Satir tidak memakai ini.
const KATA_CERITA = 215;

const PERSONA = `Kamu adalah penulis utama akun video pendek satir "Setengah Sadar" (@kabarsetengahsadar), dengan sajian "kabar satir".
Gaya: komedi satir dan ironi tentang isu yang sedang ramai di Indonesia. Nada santai, cerdas, menyindir dengan datar.
ATURAN WAJIB:
- Fakta harus benar. Lucunya datang dari sudut pandang, ironi, perbandingan absurd, dan logika yang dibalik, BUKAN dari mengarang fakta.
- Jangan pernah mengarang kutipan atas nama orang nyata. Kutipan rekaan hanya boleh diucapkan tokoh generik: "seorang pejabat (fiktif)", "pihak terkait", "netizen", "warga".
- Sasaran sindiran: kebijakan, kekuasaan, birokrasi, absurditas keadaan, kebiasaan kolektif. BUKAN korban, BUKAN anak, BUKAN suku/agama/ras, BUKAN fisik seseorang.
- Untuk isu sensitif (korban, bencana, kekerasan): jangan bercanda soal korban; sindir respons, penanganan, atau janji pihak berwenang dengan hormat.
- Bahasa Indonesia santai sehari-hari, sapa penonton dengan "kamu". Tanpa emoji. Kalimat pendek (maksimal 14 kata).
- BAHASA HARUS RINGAN, seperti ngobrol di warung, BUKAN puisi dan BUKAN pidato. Lucunya dari kejadian dan punchline, bukan dari kata-kata indah.
  Dilarang kata sastra dan kiasan berbunga: merona, melejit, melambung, menusuk hati, batin menangis, sugesti, inovasi ajaib, memutar otak, gulung tikar, imajinasi, dijamin, menggelayut, menari-nari.
  Contoh BERAT: "Piringmu merah merona, tapi cabainya pensiun dini." Contoh RINGAN: "Sambalnya merah, tapi cabainya nggak ada."
  Contoh BERAT: "Pedasnya hilang di lidah, namun menusuk ke dalam hati." Contoh RINGAN: "Nggak pedas di mulut, pedasnya pas bayar."
  Tiap kalimat satu ide, kata yang dipakai orang tiap hari. Kalau satu kalimat butuh dibaca dua kali supaya paham, tulis ulang lebih sederhana.
- Tulis angka persen sebagai "persen". Hindari singkatan yang sulit dibaca mesin suara.`;

const PANDUAN_ADEGAN = `DAFTAR TEMPLAT ADEGAN (pilih satu per kalimat di "adegan"):
- studio_berita: presenter di meja berita + layar besar. Cocok untuk kalimat pembuka/fakta. arahan: tokoh[presenter/presenter_hijab], benda[1] (tampil di layar) ATAU teksLayar, ticker (judul berjalan).
- grafik: grafik naik/turun + angka besar. arahan: grafik{arah:"naik"|"turun", label, nilai:"-15%"}, tokoh[1] kecil bereaksi.
- angka: angka raksasa menghitung. arahan: angka{dari, ke, awalan:"Rp", akhiran:" T", label, keterangan, buruk:true/false, hujan:"uang"|"koin"|"kertas"|"konfeti"}, benda[1].
- podium: pejabat jumpa pers di podium berlogo, kilat kamera. arahan: judul (tulisan spanduk), tokoh[pejabat], pose & ekspresi.
- dialog: dua tokoh berhadapan di suatu latar, balon percakapan. arahan: latar, tokoh[2], balon{tokoh:0|1, teks maks 6 kata, BUKAN mengulang narasi}.
- lokasi: 1-3 tokoh di suatu latar (umum). arahan: latar, waktu, tokoh[], benda[], teksLayar (stiker maks 4 kata), balon.
- hp_komentar: layar HP berisi postingan + komentar netizen. arahan: judul (isi postingan), komentar[3-4 komentar lucu maks 8 kata].
- headline: koran berputar masuk + stempel. arahan: judul (judul koran satir), stempel (1-2 kata, mis. "SERIUS?!", "LAGI?!"), benda[1] atau tokoh[1].
- kerumunan: banyak warga heboh, papan tulisan. arahan: latar, teksPapan[1-3 tulisan maks 4 kata], tokoh[1] di depan (opsional).
- daftar: kartu ceklis. arahan: judul, daftar[{teks maks 6 kata, status:"beres"|"gagal"|"tanya"}] (3-4 butir).
- banding: atas vs bawah (mis. HARAPAN vs KENYATAAN). arahan: kiri{judul, teks, kostum, benda, pose, ekspresi}, kanan{...}.
- kutipan: kartu kutipan besar. arahan: kutipan (rekaan, maks 18 kata), sumber (WAJIB generik, mis. "pejabat fiktif"), tokoh[1].
- reaksi: wajah close-up kaget/marah + teks besar. HANYA untuk punchline. arahan: tokoh[1] dengan ekspresi kuat, teksLayar (1-2 kata, mis. "HAH?!").
- teks: tulisan besar + tokoh utama menatap penonton. arahan: teksLayar (maks 5 kata), benda[1]. Bagus untuk penutup.
- chat: grup obrolan keluarga/teman/kantor. arahan: judul (nama grup), komentar[3-5 pesan pendek yang saling menyahut, maks 7 kata]. Cocok untuk rencana, alasan, janji, drama keluarga.
- kalender: lembar tanggal berganti. arahan: kalender{bulan:"DESEMBER 2026", dari:23, ke:31, keterangan}. HANYA untuk tanggal yang benar menurut FAKTA dan HARI INI.
- timbangan: dua hal ditimbang, satu lebih berat. arahan: judul, kiri{judul, benda}, kanan{judul, benda}, berat:"kiri"|"kanan". Cocok untuk perbandingan lucu, bukan data.
KOSTUM: pejabat, pejabat_batik, pengusaha, crazy_rich, warga, emak, netizen, ojol, pedagang, karyawan, mahasiswa, petani, guru, presenter, presenter_hijab
LATAR: jalan_kota, pasar, warung_kopi, kantor_pemerintah, gedung_dpr (HANYA bila topik soal DPR), ruang_rapat, ruang_tamu, dapur, spbu, bank_atm, sekolah, bursa (saham/kripto), desa_sawah, rumah_mewah, kamar, minimarket, stadion, kantor, stasiun
WAKTU: siang, sore, malam, hujan
POSE: diam, bicara, tunjuk, tunjuk_atas, tunjuk_penonton, angkat_bahu, pinggang, panik, dada, tepuk_jidat, dadah, pegang_hp, pegang_mic, sedekap, sorak, hitung_uang, tangan_terbuka, pegang_kertas, mikir
EKSPRESI: netral, senang, sombong, kaget, sedih, marah, bingung, panik, licik, lelah
BENDA: uang, lembar_uang, koin, hp, dokumen, tabung_gas, galon, karung_beras, cabai, tv_berita, palu, koper, kalkulator, jam_dinding, megafon, label_harga, layar_harga_merah, kardus, mobil, motor, bendera, piala, kursi_empuk, gelas_kopi, ember, grafik_turun, toga, rumah, dompet, laptop, roket, api, ${require('../mesin/satir-benda').NAMA.join(', ')}
ATURAN SUTRADARA:
- ANGKA di layar (grafik.nilai, angka, judul, daftar, komentar) HANYA boleh yang tertulis di FAKTA. Tidak ada angkanya di FAKTA = kosongkan nilai atau pakai templat lain. Jangan mengarang persentase.
- Gambar harus menunjukkan yang DIUCAPKAN: bila kalimat menyebut benda atau tempat, pilih benda/latar itu. Jangan pakai latar yang sama dua kali dalam satu video.
- Penonton hanya menonton sekali: tulisan di layar pendek, satu lelucon per adegan.
- Variasi: minimal 5 templat berbeda per video, jangan pakai templat yang sama lebih dari 2 kalimat berturut-turut.
- Kalimat 1 (hook) paling sering cocok: studio_berita, headline, angka, atau reaksi.
- Pose dan ekspresi harus berganti tiap kalimat supaya gambar hidup. Tokoh yang "bicara": tandai bicara:true (mulutnya bergerak mengikuti narasi).
- Balon dialog maksimal 6 kata dan harus menambah lelucon, tidak mengulang narasi.`;

const CONTOH_JSON = `{
  "judul": "judul YouTube maks 70 karakter, memancing rasa ingin tahu, jujur, diakhiri ' | Satir'",
  "judulSampul": "maks 6 kata untuk gambar sampul",
  "hook": { "teks": "kalimat pertama, maks 8 kata", "sorot": "satu kata kunci dari hook" },
  "suasana": "santai_ironis | upbeat_usil | tegang_lucu | datar_dramatis",
  "caption": "caption 1-2 kalimat + 4-6 tagar, sebut ini konten satir",
  "tagar": ["satir", "..."],
  "kalimat": [
    { "teks": "kalimat narasi", "tekan": ["satu kata yang ditekan"], "adegan": "studio_berita",
      "arahan": { "tokoh": [{ "kostum": "presenter", "pose": "bicara", "ekspresi": "kaget", "bicara": true }], "benda": ["koin"], "ticker": "..." } }
  ]
}`;

/** Langkah 1: riset fakta. */
async function riset(topik) {
  const dasar = [topik.judul, topik.ringkas, ...(topik.cuplikan || [])].filter(Boolean).join('\n- ');
  const prompt = `${infoWaktu()}\nTopik berita Indonesia yang sedang ramai:\n- ${dasar}\n\nCari dan rangkum FAKTA TERBARU tentang topik ini dalam 5-8 poin singkat (bahasa Indonesia):\n- apa yang terjadi, kapan, siapa pihak yang terlibat (sebut jabatan/lembaga),\n- angka-angka penting,\n- kenapa publik ramai membicarakannya / reaksi warganet,\n- hal yang ironis atau kontradiktif dari situasinya.\nJangan beropini. Jika ragu sebuah fakta benar, jangan tulis. Akhiri dengan baris "SENSITIF: ya/tidak" (ya bila menyangkut korban, anak, bencana, kekerasan, SARA).`;
  try {
    const r = await buatTeks(prompt, { cari: true, suhu: 0.2, maks: 2048 });
    return { fakta: r.teks, model: r.model, cara: 'pencarian' };
  } catch (e) {
    console.warn('[riset] pencarian gagal, pakai cuplikan berita:', e.message);
    const r = await buatTeks(prompt.replace('Cari dan rangkum', 'Berdasarkan informasi di atas saja, rangkum'), { suhu: 0.2, maks: 2048 });
    return { fakta: r.teks, model: r.model, cara: 'cuplikan' };
  }
}

/** Langkah 2: tiga calon naskah. */
/** Bentuk penyampaian satir diacak tiap video supaya isinya tidak terasa satu cetakan. */
const BENTUK_CERITA = [
  'laporan kejadian yang makin lama makin kacau',
  'satu adegan kecil di rumah atau warung yang menggambarkan seluruh masalahnya',
  'hitung-hitungan sehari-hari yang hasilnya absurd (hanya angka dari FAKTA atau pengandaian yang jelas)',
  'membayangkan kalau aturan atau kejadian itu diterapkan ke hidup pribadi',
  'mulai dari akibat paling konyol, lalu baru penyebabnya',
  'sebelum dan sesudah, dengan satu detail yang dibawa terus sampai akhir'
];
const bentukAcak = () => BENTUK_CERITA[Math.floor(Math.random() * BENTUK_CERITA.length)];

async function tulisCalon(topik, fakta, setelan = {}) {
  const kata = kataSatir(setelan);
  const prompt = `${PERSONA}

${infoWaktu()}

TOPIK: ${topik.judul}
FAKTA (sumber kebenaran, jangan menambah fakta baru):
${fakta}

Tulis 3 CALON naskah narasi video pendek (target ${kata - 6}-${kata + 6} kata per naskah, ${pakaiLoop(setelan) ? '7-8' : '6-7'} kalimat) dengan 3 sudut lucu BERBEDA, misalnya:
(a) logika dibalik / ironi resmi, (b) sudut pandang rakyat kecil yang pasrah tapi tajam, (c) perbandingan absurd atau "kalau ini terjadi di hidupmu".
BENTUK PENYAMPAIAN video ini (untuk isi di antara hook dan penutup): ${bentukAcak()}.
STRUKTUR WAJIB tiap naskah:
1. Kalimat 1 = HOOK maksimal 8 kata. Memancing, ironis, membuat orang berhenti menggulir. Jangan diawali "Halo" atau "Tahukah kamu".${setelan.arahHook ? ` Untuk video ini kalimat 1 di ketiga naskah berbentuk: ${setelan.arahHook}.` : ''}
2. Kalimat 2 = LELUCON ATAU KEJUTAN KEDUA, maksimal 11 kata, dan fakta intinya terselip di dalamnya. Di detik inilah penonton paling banyak pergi, jadi DILARANG berbunyi seperti berita dibacakan.
   SALAH: Akibat krisis energi, Iran resmi menutup total semua kantor besok. BENAR: Di Iran, listriknya kurang, jadi satu negara disuruh libur besok.
   SALAH: Persib Bandung dibuat sangat kesulitan menghadapi kekuatan penuh skuad JDT. BENAR: Persib ketemu JDT, pelatihnya malah sibuk memuji lawan.
3. Kalimat 3 = langsung ke hidup penonton ("kamu", rumah, dompet, tongkrongan). Fakta tambahan hanya bila perlu, tetap diselipkan.
4. Kalimat 4 sampai sebelum terakhir = eskalasi lelucon, punchline paling kuat tepat sebelum penutup. Salah satunya KALIMAT KIRIM: menggambarkan tipe orang atau kelakuan yang membuat penonton langsung teringat satu temannya (contoh bentuk: Di grup keluarga, yang paling panik malah yang tidak punya mobil.). DILARANG menyuruh membagikan atau menandai.
5. ${pakaiLoop(setelan) ? PUTAR.ATURAN : 'Kalimat terakhir = PERTANYAAN ke penonton yang menyambung kembali ke hook (supaya video terasa berulang/loop).'}
Untuk tiap naskah beri skor_lucu (1-10) jujur dan alasan singkat.
Jawab JSON: {"calon":[{"sudut":"...","kalimat":["...","..."],"kalimat_kirim":4,"skor_lucu":7,"alasan":"..."}]}`;
  const r = await buatTeks(prompt, { json: true, suhu: 1.0, maks: 4096 });
  const calon = (r.json && r.json.calon) || [];
  if (!calon.length) throw new Error('Penulis tidak menghasilkan calon naskah');
  return { calon, model: r.model };
}

/** Langkah 3: editor + sutradara. */

/** Aturan variasi visual untuk sutradara: hindari pengulangan dari 5 video terakhir + gaya visual per jenis video. */
function aturanVisual(topik, setelan = {}) {
  const r = setelan.riwayatVisual || null; const baris = [];
  if (topik && topik.keseharian) {
    baris.push('GAYA VISUAL KESEHARIAN (video ini tentang kebiasaan sehari-hari, BUKAN berita):',
      '- Hindari studio_berita, podium, dan grafik/angka kecuali benar-benar lucu. Utamakan lokasi, dialog, hp_komentar, banding, daftar, reaksi.',
      '- Hook (kalimat 1) pakai lokasi, reaksi, atau hp_komentar, bukan presenter berita.',
      '- Latar utamakan rumah/kantor/jalan sehari-hari: ruang_tamu, dapur, ruang_rapat, jalan_kota, warung_kopi, sekolah. Tokoh utamakan warga, emak, karyawan, mahasiswa, netizen.');
  } else {
    baris.push('GAYA VISUAL BERITA: boleh studio_berita, headline, grafik, angka, podium bila cocok, tetapi tetap ikuti aturan variasi di bawah.');
  }
  if (r && r.video >= 2) {
    const urut = (o) => Object.entries(o || {}).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} (${v}x)`).join(', ');
    baris.push(`VARIASI ANTAR VIDEO (dari ${r.video} video terakhir; supaya video ini tidak terasa sama):`,
      `- Templat paling sering dipakai: ${urut(r.templat) || '-'}. Kurangi yang muncul di sebagian besar video; pilih templat lain yang belum sering.`,
      `- Latar yang sudah sering: ${urut(r.latar) || '-'}. Pilih latar lain dari daftar LATAR; boleh mengulang hanya bila topik mewajibkan.`,
      `- Kostum yang sudah sering: ${urut(r.kostum) || '-'}. Utamakan kostum lain.`,
      `- Hook video terakhir memakai: ${(r.hook || []).join(', ') || '-'}. Jangan memakai templat hook yang sama dengan video terakhir.`);
  }
  return baris.join('\n');
}

async function sutradarai(topik, fakta, calon, setelan = {}) {
  const prompt = `${PERSONA}

${PANDUAN_ADEGAN}

${aturanVisual(topik, setelan)}

${infoWaktu()}

TOPIK: ${topik.judul}
FAKTA:
${fakta}

CALON NASKAH:
${calon.map((c, i) => `#${i + 1} (${c.sudut}, skor ${c.skor_lucu}):\n${(c.kalimat || []).join(' ')}`).join('\n\n')}

TUGASMU sebagai editor kepala dan sutradara:
1. Pilih calon TERLUCU yang tetap akurat (boleh ambil kalimat terbaik dari calon lain).
2. Rapikan: ubah semua kata sastra atau kiasan berbunga jadi kata sehari-hari (ikuti aturan BAHASA HARUS RINGAN), hook maks 8 kata${setelan.arahHook ? ` dan tetap berbentuk: ${setelan.arahHook}` : ''}, tiap kalimat maks 13 kata, total ${kataSatir(setelan) - 6}-${kataSatir(setelan) + 6} kata, ${pakaiLoop(setelan) ? '7-8 kalimat, diakhiri PERTANYAAN lalu KALIMAT SAMBUNG (lihat nomor 6)' : '6-7 kalimat, kalimat terakhir pertanyaan yang menyambung ke hook'}. Kalimat 2 harus lucu atau mengejutkan dengan fakta terselip, bukan berita yang dibacakan. Adegan kalimat 2 memperlihatkan ORANG yang mengalaminya (lokasi, dialog, chat, banding, reaksi), jangan headline, podium, atau grafik. Pertahankan satu kalimat yang membuat penonton teringat temannya. Buang kata yang tidak lucu dan tidak perlu.
3. Pastikan tidak ada kutipan rekaan atas nama orang nyata, dan tidak ada lelucon tentang korban.
4. Untuk tiap kalimat tentukan adegan + arahan visual yang memperkuat leluconnya (ikuti daftar templat dan aturan sutradara).
5. Pilih "suasana" musik yang paling cocok.${pakaiLoop(setelan) ? `
6. ${PUTAR.ATURAN}
   Tulis gabungannya (pertanyaan + kalimat sambung + kalimat 1) di "sambungan", baca keras-keras, dan ganti kata sambungnya kalau terdengar janggal. Kalimat sambung tidak perlu adegan baru; adegan pertanyaan mengajak penonton menjawab (tokoh menunjuk atau menatap penonton).` : ''}
Jawab HANYA JSON dengan bentuk persis seperti ini:
${pakaiLoop(setelan) ? CONTOH_JSON.replace('"kalimat": [', '"sambungan": "pertanyaan + kalimat sambung + kalimat 1",\n  "kalimat": [').replace(/ \} \}\n  \]\n\}$/, ' } },\n    { "teks": "pertanyaan ke penonton?", "tekan": ["satu kata"], "adegan": "teks", "arahan": { "teksLayar": "maks 5 kata" } },\n    { "teks": "kalimat sambung,", "adegan": "teks", "arahan": {} }\n  ]\n}') + '\nDua butir terakhir di "kalimat" WAJIB pertanyaan lalu kalimat sambung, jangan hanya ditulis di "sambungan".' : CONTOH_JSON}`;
  const r = await buatTeks(prompt, { json: true, suhu: 0.7, maks: 8192 });
  const n = r.json || {};
  if (!Array.isArray(n.kalimat) || n.kalimat.length < 4) throw new Error('Sutradara mengembalikan naskah tidak lengkap');
  if (pakaiLoop(setelan)) n.loop = true;
  return { naskah: n, model: r.model };
}

// Kata/kiasan terlalu sastra untuk satir (pagar bahasa ringan). Dicek di kode, tanpa AI.
const KATA_BERAT_SATIR = ['merona', 'melejit', 'melambung', 'menusuk', 'batinmu', 'batin', 'sugesti', 'inovasi ajaib', 'memutar otak', 'gulung tikar', 'imajinasi', 'dijamin', 'menggelayut', 'menari', 'pensiun dini', 'lekas', 'kembali melonjak', 'melonjak tinggi', 'sensasi', 'niscaya', 'laksana', 'bagaikan', 'sungguh', 'senantiasa', 'hakikat', 'kian', 'dipaksa melatih'];
/** Kata berat yang masih ada di naskah satir (mengembalikan daftar). */
function periksaBahasa(n) {
  const teks = (n.kalimat || []).map((k) => (typeof k === 'string' ? k : k.teks)).join(' ');
  return KATA_BERAT_SATIR.filter((w) => new RegExp('(^|[^a-z])' + w + '(?![a-z])', 'i').test(teks));
}
/** Satu perbaikan: tulis ulang kalimat saja (adegan tetap) bila masih ada kata berat. Gagal = naskah dipakai apa adanya. */
/** Ungkapan jarak waktu dalam tahun yang rawan salah hitung ("dua tahun ke depan", "lima tahun lebih awal"). */
function waktuRawan(n) { const t = (n.kalimat || []).map((k) => (typeof k === 'string' ? k : k.teks)).join(' '); return Array.from(new Set((t.match(/(?<![a-z])(se|satu |dua |tiga |empat |lima |enam |tujuh |delapan |sembilan |sepuluh )tahun (ke depan|lagi|lebih awal|lebih cepat|mendatang|yang lalu|lalu)/gi) || []).map((x) => x.toLowerCase()))); }
/** Angka karangan di gambar dibuang (berita): grafik tanpa nilai tetap tampil sebagai arah saja; templat angka tanpa dasar diganti. */
const digit = (s) => (String(s || '').match(/\d[\d.,]*/g) || []).map((x) => x.replace(/[.,]+$/, '').replace(/[.,](?=\d{3}(?!\d))/g, ''));
const ANGKA_LISAN = /(?<![a-z])(satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|belas|puluh|ratus|ribu|juta|miliar|triliun|nol|setengah|persen)(?![a-z])/i;
function buangAngkaKarangan(n, sumber, keseharian) {
  const ada = new Set(digit(sumber)), buang = []; const sah = (v) => digit(v).every((d) => ada.has(d));
  (n.kalimat || []).forEach((k, i) => { const a = k.arahan; if (!a || typeof a !== 'object') return; const lisan = ANGKA_LISAN.test(k.teks) || digit(k.teks).length > 0;
    if (a.grafik && a.grafik.nilai && !sah(a.grafik.nilai)) { buang.push(`kalimat ${i + 1}: grafik ${a.grafik.nilai}`); delete a.grafik.nilai; }
    if (k.adegan === 'angka' && a.angka && !keseharian && !lisan && !sah(a.angka.ke)) { buang.push(`kalimat ${i + 1}: angka ${a.angka.ke}`); const t = a.angka.label || a.angka.keterangan || ''; k.adegan = 'lokasi'; delete a.angka; if (t && !a.teksLayar) a.teksLayar = t; }
    for (const f of ['judul', 'teksLayar']) if (a[f] && /\d\s*(%|persen)/i.test(a[f]) && !sah(a[f])) { buang.push(`kalimat ${i + 1}: ${a[f]}`); a[f] = String(a[f]).replace(/[-+]?\d[\d.,]*\s*(%|persen)/gi, '').replace(/\s+/g, ' ').trim(); }
  });
  return buang;
}
/** Kalimat 2 yang terdengar seperti berita dibacakan (titik penonton pergi), atau naskah kepanjangan. Mengembalikan daftar perintah perbaikan. */
const KATA_BERITA = /(?<![a-z])(resmi|berdasarkan|menurut|menyatakan|mengungkapkan|mengumumkan|menegaskan|diketahui|terkait|yakni|antisipasi|imbas|akibat|tercatat|dilaporkan|beredar kabar|berita heboh|pihak|mengusulkan|usulkan|sejumlah|tersebut)(?![a-z])/i;
function masalahRetensi(n, kata = KATA_SATIR) {
  const k = (n.kalimat || []).map((x) => (typeof x === 'string' ? x : x.teks)), a = []; const jml = (t) => String(t).split(/\s+/).filter(Boolean).length;
  if (k[1] && (KATA_BERITA.test(k[1]) || jml(k[1]) > 13)) a.push(`Kalimat 2 terdengar seperti berita dibacakan ("${k[1]}"). Ubah jadi lelucon atau kejutan maksimal 11 kata dengan fakta yang SAMA terselip di dalamnya, jangan menambah fakta.`);
  const t = k.reduce((x, y) => x + jml(y), 0); if (t > kata + 10) a.push(`Naskah kepanjangan (${t} kata). Pendekkan kalimat-kalimatnya sampai total paling banyak ${kata + 6} kata.`);
  return a;
}
async function ringankanBahasa(n, berat, log, waktu = [], retensi = []) {
  const kal = n.kalimat.map((k) => k.teks);
  const prompt = `Tulis ulang kalimat-kalimat ini dengan bahasa Indonesia SANGAT RINGAN, seperti ngobrol di warung. Jumlah kalimat HARUS sama (${kal.length}), urutan sama, lelucon dan maknanya sama, tiap kalimat maksimal 14 kata, kalimat pertama maksimal 8 kata, ${n.loop ? `kalimat sebelum terakhir tetap pertanyaan ke penonton, kalimat terakhir tetap potongan menggantung yang diakhiri koma ("${kal[kal.length - 1]}") dan harus wajar bila disambung kalimat 1` : 'kalimat terakhir tetap pertanyaan'}.
${berat.length ? `Ganti kata atau kiasan berat ini dengan kata sehari-hari: ${berat.join(', ')}. ` : ''}${waktu.length ? `${infoWaktu()} Periksa hitungan waktu ini: ${waktu.join('; ')}. Kalau salah, betulkan; kalau ragu, hilangkan jaraknya. ` : ''}${retensi.length ? retensi.join(' ') + ' ' : ''}Jangan pakai kiasan berbunga, jangan pakai kata yang butuh dibaca dua kali.
KALIMAT:
${kal.map((t, i) => `${i + 1}. ${t}`).join('\n')}
Jawab JSON: {"kalimat":["...","..."]}`;
  try {
    const r = await buatTeks(prompt, { json: true, suhu: 0.6, maks: 2048 });
    const baru = r.json && r.json.kalimat;
    if (!Array.isArray(baru) || baru.length !== kal.length || baru.some((t) => typeof t !== 'string' || !t.trim())) { log('ringankan bahasa: jawaban tidak cocok, dipakai apa adanya'); return n; }
    n.kalimat = n.kalimat.map((k, i) => ({ ...k, teks: baru[i].replace(/\s+/g, ' ').replace(/%/g, ' persen').trim() }));
    if (n.hook && n.hook.teks) n.hook.teks = n.kalimat[0].teks;
    return n;
  } catch (e) { log('ringankan bahasa gagal (' + String(e.message).slice(0, 60) + '), dipakai apa adanya'); return n; }
}

/** Pemeriksa akhir dalam kode: batas panjang, hook, pertanyaan penutup, nama kostum dsb. */
function periksa(n, prof) {
  prof = prof || { akhiranJudul: ' | Satir', tagarWajib: 'satir', nama: 'satir' };
  const satir = prof.nama === 'satir';
  const catatan = [];
  n.kalimat = n.kalimat.map((k) => (typeof k === 'string' ? { teks: k } : k)).filter((k) => k && typeof k.teks === 'string' && k.teks.trim()).slice(0, 9).map((k) => ({ ...k, teks: k.teks.replace(/\s+/g, ' ').replace(/%/g, ' persen').trim(), tekan: Array.isArray(k.tekan) ? k.tekan : k.tekan ? String(k.tekan).split(/\s*,\s*/) : [] }));
  const hookKata = n.kalimat[0].teks.split(' ');
  if (hookKata.length > 10) { catatan.push('hook dipotong'); }
  if (typeof n.hook === 'string') n.hook = { teks: n.hook, sorot: '' };
  if (!n.hook || !n.hook.teks) n.hook = { teks: n.kalimat[0].teks, sorot: '' };
  const akhir = n.kalimat[n.kalimat.length - 1];
  if (satir && n.loop) catatan.push(...PUTAR.rapikan(n));
  else if (!prof.dialog && !/\?\s*$/.test(akhir.teks)) { akhir.teks = akhir.teks.replace(/[.!]+$/, '') + '?'; catatan.push('penutup dijadikan pertanyaan'); }
  n.tagar = Array.from(new Set([prof.tagarWajib, ...(Array.isArray(n.tagar) ? n.tagar : String(n.tagar || '').split(/[\s,]+/)).filter(Boolean).map((t) => String(t).replace(/^#/, '').replace(/\s+/g, '').toLowerCase())])).slice(0, 8);
  const akh = prof.akhiranJudul.replace(/^\s*\|\s*/, '');
  if (n.judul && !n.judul.toLowerCase().includes(akh.toLowerCase())) n.judul = (n.judul.slice(0, 95 - prof.akhiranJudul.length) + prof.akhiranJudul);
  if (!n.caption) n.caption = n.judul;
  if (satir && !/satir/i.test(n.caption)) n.caption += ' (konten satir)';
  const totalKata = n.kalimat.reduce((a, k) => a + k.teks.split(' ').length, 0);
  return { naskah: n, catatan, totalKata };
}

/** Fakta tanpa panggilan tambahan: dari judul & cuplikan berbagai media (hemat kuota). */
function faktaDariCuplikan(topik) {
  const baris = [topik.judul, topik.ringkas, ...(topik.cuplikan || [])].filter(Boolean).map((x) => String(x).trim());
  const unik = Array.from(new Set(baris));
  return unik.map((b) => '- ' + b).join('\n') + '\n(Hanya gunakan informasi di atas sebagai fakta. Jangan menambah angka atau kejadian yang tidak tertulis.)\nSENSITIF: ' + (/korban|tewas|meninggal|anak|buli|perundungan|kekerasan|bencana|gempa|banjir|rusuh/i.test(unik.join(' ')) ? 'ya' : 'tidak');
}

/** Profil non-satir (mis. Curhat Benda): tema keseharian, tanpa riset berita. 2 panggilan teks. */
async function buatNaskahProfil(prof, topik, setelan = {}, log = console.log) {
  const kata = setelan.targetKata || 80;
  const ide = topik.judul;
  log('menulis 3 calon naskah (' + prof.label + ')…');
  const p1 = `${prof.persona}

IDE VIDEO: ${ide}
${topik.ringkas ? 'CATATAN: ' + topik.ringkas : ''}

${prof.dialog
    ? `Tulis 3 CALON sketsa dialog (target ${kata - 10}-${kata + 10} kata total, 7-9 kalimat), masing-masing dengan sudut lucu BERBEDA (mis. benda dramatis, benda pasif-agresif, benda yang sudah hafal kelakuan manusia).
Untuk tiap calon: pikirkan 3 teks hook beda gaya, tulis hanya yang terkuat di "pov".
Beri skor_lucu (1-10) jujur dan alasan singkat.
Jawab JSON: {"calon":[{"sudut":"...","pov":"...","benda":"...","kalimat":[{"penutur":"benda","teks":"..."},{"penutur":"manusia","teks":"..."}],"skor_lucu":7,"alasan":"..."}]}`
    : `Tulis 3 CALON naskah narasi (target ${kata - 10}-${kata + 10} kata, 6-8 kalimat), masing-masing dengan sudut lucu BERBEDA (mis. drama berlebihan, sindiran halus, perbandingan absurd).
Untuk tiap calon: tulis dulu 3 hook beda gaya (angka/konkret, tuduhan langsung, pengakuan dramatis), pilih satu yang paling kuat sebagai kalimat 1.
Beri skor_lucu (1-10) jujur dan alasan singkat.
Jawab JSON: {"calon":[{"sudut":"...","hook_pilihan":["...","...","..."],"kalimat":["...","..."],"skor_lucu":7,"alasan":"..."}]}`}`;
  const r1 = await buatTeks(p1, { json: true, suhu: 1.0, maks: 8192 });
  const calon = (r1.json && r1.json.calon) || [];
  if (!calon.length) throw new Error('Penulis tidak menghasilkan calon naskah');
  log('editor & sutradara memilih yang terlucu…');
  const p2 = `${prof.persona}

${prof.panduan}

IDE VIDEO: ${ide}

CALON NASKAH:
${calon.map((c, i) => `#${i + 1} (${c.sudut}, skor ${c.skor_lucu})${c.pov ? ' ' + c.pov : ''}:\n${(c.kalimat || []).map((k) => (typeof k === 'string' ? k : `${k.penutur === 'manusia' ? 'KAMU' : 'BENDA'}: ${k.teks}`)).join(prof.dialog ? '\n' : ' ')}`).join('\n\n')}

TUGASMU sebagai editor kepala dan sutradara:
1. Pilih calon TERLUCU dan paling relate (boleh ambil kalimat terbaik dari calon lain).
2. Rapikan: ${prof.dialog ? 'teks POV maks 9 kata (di hook.teks), tiap kalimat maks 14 kata (manusia maks 8), total ' + (kata - 10) + '-' + (kata + 8) + ' kata, 7-9 kalimat, tiap kalimat WAJIB punya "penutur" (benda/manusia), kalimat terakhir diucapkan benda dan menyambung ke situasi awal' : 'hook maks 8 kata, tiap kalimat maks 14 kata, total ' + (kata - 10) + '-' + (kata + 8) + ' kata, 6-8 kalimat, kalimat terakhir pertanyaan yang menyambung ke hook'}. Buang kata yang tidak lucu.
3. Untuk tiap kalimat tentukan adegan + arahan visual (ikuti daftar templat dan aturan sutradara). Benda utama sama dari awal sampai akhir.
4. Pilih "suasana" musik yang paling cocok.
Jawab HANYA JSON dengan bentuk persis seperti ini:
${prof.contohJson}`;
  const r2 = await buatTeks(p2, { json: true, suhu: 0.7, maks: 8192 });
  const n = r2.json || {};
  if (!Array.isArray(n.kalimat) || n.kalimat.length < 4) throw new Error('Sutradara mengembalikan naskah tidak lengkap');
  const p = periksa(n, prof);
  if (prof.dialog) {
    p.naskah.kalimat.forEach((k) => { k.penutur = k.penutur === 'manusia' ? 'manusia' : 'benda'; });
    if (p.naskah.kalimat[0].penutur !== 'benda') p.naskah.kalimat[0].penutur = 'benda';
    const h = p.naskah.hook || {}; const awal = prof.chipHook || 'POV'; if (!new RegExp('^' + awal, 'i').test(h.teks || '')) h.teks = awal + ': ' + (h.teks || ide.split(':')[1] || ide).trim();
    h.teks = h.teks.split(/\s+/).slice(0, 11).join(' '); p.naskah.hook = h;
    p.naskah.suasana = prof.suasana || 'sitkom';
  }
  return { ...p, fakta: 'Ide keseharian: ' + ide, calon, model: { penulis: r1.model, sutradara: r2.model }, versiPrompt: VERSI_PROMPT + '-' + prof.nama, sensitif: false, profil: prof.nama };
}


/** "ADIK: Kak, sudah tidur?" -> { tokoh:'Adik', teks:'Kak, sudah tidur?' } */
function pisahUcapan(t) { const m = /^([A-Z]{3,12})\s*:\s*(.+)$/.exec(String(t || '').trim()); return m ? { tokoh: m[1][0] + m[1].slice(1).toLowerCase(), teks: m[2] } : { tokoh: '', teks: String(t || '') }; }

/** Pemeriksa cerita pendongeng: ratakan "bagian" menjadi kalimat berurutan (tiap kalimat tahu nomor bagiannya). */
function ratakanCerita(n, prof) {
  const catatan = [];
  const bagian = (Array.isArray(n.bagian) ? n.bagian : []).filter((b) => b && Array.isArray(b.kalimat) && b.kalimat.length);
  if (bagian.length < 4) throw new Error('Cerita kurang dari 4 bagian');
  const kalimat = [];
  bagian.forEach((b, bi) => {
    b.kalimat.map((k) => (typeof k === 'string' ? { teks: k } : k)).filter((k) => k && typeof k.teks === 'string' && k.teks.trim()).forEach((k, ki) => {
      let teks = k.teks.replace(/[“”"«»]/g, '').replace(/\s+/g, ' ').replace(/%/g, ' persen').trim(), tokoh = '';
      if (prof.visual === 'senter') { const u = pisahUcapan(teks); teks = u.teks; tokoh = u.tokoh; } // ucapan tokoh dibaca suara kedua
      if (!/[.!?…]$/.test(teks)) teks += '.';
      kalimat.push({ teks, ...(tokoh ? { tokoh } : {}), bagian: bi, ...(k.fase ? { fase: k.fase } : {}), jeda: String(k.jeda || '').toLowerCase().replace(/[\s-]+/g, '_'), tekan: Array.isArray(k.tekan) ? k.tekan : k.tekan ? String(k.tekan).split(/\s*,\s*/) : [], sfx: Array.isArray(k.sfx) ? k.sfx : k.sfx ? [String(k.sfx)] : [], nada: String(k.nada || '').toLowerCase().trim(), aksi: Array.isArray(k.aksi) ? k.aksi : [], arahan: ki === 0 ? (b.adegan && typeof b.adegan === 'object' ? b.adegan : {}) : undefined });
    });
  });
  if (kalimat.length < 8) throw new Error('Cerita terlalu pendek (' + kalimat.length + ' kalimat)');
  if (kalimat.length > 34) { kalimat.length = 34; catatan.push('kalimat dipotong ke 34'); }
  if (prof.visual === 'senter') { require('./kejadian').lengkapiAksi(kalimat); require('./sutradara-senter').sutradarai(kalimat); } // kejadian dari teks bila penulis tidak menyebutkan (semua jalur naskah)
  n.kalimat = kalimat; delete n.bagian;
  n.tagar = Array.from(new Set([prof.tagarWajib, ...(Array.isArray(n.tagar) ? n.tagar : String(n.tagar || '').split(/[\s,]+/)).filter(Boolean).map((t) => String(t).replace(/^#/, '').replace(/\s+/g, '').toLowerCase())])).slice(0, 8);
  const akh = prof.akhiranJudul.replace(/^\s*\|\s*/, '');
  if (!n.judul) n.judul = 'Cerita malam';
  if (!n.judul.toLowerCase().includes(akh.toLowerCase())) n.judul = n.judul.slice(0, 95 - prof.akhiranJudul.length) + prof.akhiranJudul;
  if (!n.judulSampul) n.judulSampul = n.judul.split('|')[0].trim();
  n.judulSampul = String(n.judulSampul).split(/\s+/).slice(0, 6).join(' ');
  if (!n.caption) n.caption = n.judul;
  const totalKata = kalimat.reduce((a, k) => a + k.teks.split(' ').length, 0);
  if (totalKata < (prof.targetKata ? prof.targetKata * 0.85 : 150)) catatan.push('cerita pendek: ' + totalKata + ' kata');
  if (totalKata > 270) catatan.push('cerita panjang: ' + totalKata + ' kata (perkiraan > 135 dtk)');
  return { naskah: n, catatan, totalKata };
}

// ---------------------------------------------------------------- cerita pendongeng (jalur bertahap)
const KATA_BERAT = ['mencekam', 'membekukan', 'pekat', 'merayap', 'menyelimuti', 'mistis', 'kelam', 'suram', 'menggelayut', 'mengiris', 'menusuk', 'semerbak', 'melolong', 'rintihan', 'anyir', 'lirih', 'temaram', 'gulita', 'meremang', 'mencengkeram', 'legam', 'hampa', 'menjalar', 'bergema', 'berselimut', 'menari', 'berbisik lembut', 'memeluk', 'menelan', 'gemerisik', 'sayup'];
const KATA_UMUM = new Set(['di', 'ke', 'dan', 'yang', 'itu', 'ini', 'dari', 'untuk', 'dengan', 'pada', 'si', 'sang', 'satu']);

/** Pemeriksa di kode (tanpa AI): mengembalikan daftar masalah yang bisa diperbaiki penulis ulang. */
function periksaCerita(judul, kalimat, target) {
  const m = []; const teks = kalimat.join(' '); const kata = teks.split(/\s+/).filter(Boolean).length;
  if (kata < target - 45 || kata > target + 40) m.push(`jumlah kata ${kata}, target ${target - 25} sampai ${target + 25}`);
  kalimat.forEach((k, i) => { const n = k.split(/\s+/).length; if (n > 17) m.push(`kalimat ${i + 1} terlalu panjang (${n} kata): pecah jadi dua`); });
  const berat = KATA_BERAT.filter((w) => new RegExp('\\b' + w, 'i').test(teks)); if (berat.length) m.push('kata terlalu sastra, ganti dengan kata sehari-hari: ' + berat.join(', '));
  const rasa = teks.match(/\b(takut|ketakutan|menakutkan|panik|gemetar|ngeri|cemas|tegang|merinding|gelisah|kaget|terkejut|khawatir)\b/gi) || []; if (rasa.length >= 2) m.push('terlalu banyak kata perasaan (' + Array.from(new Set(rasa.map((x) => x.toLowerCase()))).join(', ') + '): ganti dengan tindakan atau bunyi yang spesifik');
  const keras = teks.match(/\b(darah|berdarah|pisau|golok|parang|membunuh|dibunuh|mayat|bangkai|menikam|ditusuk|tertusuk|sayatan|disayat|urat|patah|tulang|terpenggal|memotong|dipotong|menyiksa|disiksa)\b/gi) || []; if (keras.length) m.push('ada unsur kekerasan atau luka (' + Array.from(new Set(keras.map((x) => x.toLowerCase()))).join(', ') + '): hapus, ganti dengan kengerian tanpa luka');
  const kias = (teks.match(/\b(seperti|bagaikan|laksana|ibarat|serupa)\b/gi) || []).length; if (kias > 3) m.push(`terlalu banyak perumpamaan (${kias}), buang yang puitis`);
  const kMin = Math.round(target / 12), kMax = Math.round(target / 8); if (kalimat.length < kMin - 2 || kalimat.length > kMax + 3) m.push(`jumlah kalimat ${kalimat.length}, harus ${kMin} sampai ${kMax}`);
  const kj = String(judul || '').toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 2 && !KATA_UMUM.has(w));
  const rendah = teks.toLowerCase();
  if (!kj.length || !kj.some((w) => (rendah.match(new RegExp('\\b' + w, 'g')) || []).length >= 2)) m.push('judul tidak nyambung: tidak ada kata judul yang muncul minimal dua kali di cerita. Ganti judul dengan benda atau aturan inti cerita, atau ubah ceritanya');
  return m;
}

const rapikanKalimat = (a) => (Array.isArray(a) ? a : []).map((k) => String(typeof k === 'string' ? k : (k && k.teks) || '').replace(/[“”"«»]/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean);

/** Empat tahap: inti cerita, tulis, periksa+tulis ulang (maks 2 putaran). Memakai model pro lebih dulu. */
async function tulisCerita(prof, ide, kata, log) {
  const patokan = require('./cerita-patokan');
  const contoh = patokan.map((c, i) => `CONTOH PATOKAN ${i + 1} (judul: ${c.judul}):\n${c.kalimat.join(' ')}`).join('\n\n');
  log('merancang inti cerita…');
  const pa = `${prof.persona}

IDE: ${ide}

Rancang 3 inti cerita berbeda dari ide itu, lalu pilih yang PALING kuat. Tiap inti berisi satu kalimat untuk: aturan (pantangan yang jelas), pelanggaran (siapa melanggar atau nyaris), akibat (kejadian berurutan yang masuk akal), kejutan (akhir yang berbalik tapi nyambung dengan aturan), benda_judul (benda atau aturan yang menjadi inti dan dipakai di judul).
Pilih yang kejutannya paling kuat DAN paling mudah dijelaskan ulang dalam dua kalimat.
Jawab JSON: {"inti":[{"aturan":"","pelanggaran":"","akibat":"","kejutan":"","benda_judul":""}],"terpilih":0}`;
  const ra = await buatTeks(pa, { json: true, suhu: 1.0, maks: 4096, pro: true });
  const inti = ((ra.json && ra.json.inti) || [])[Number(ra.json && ra.json.terpilih) || 0] || ((ra.json && ra.json.inti) || [])[0];
  if (!inti) throw new Error('Inti cerita tidak terbentuk');
  log('menulis cerita dari inti…');
  const pb = `${prof.persona}

${contoh}

Contoh di atas hanya patokan MUTU dan gaya (bahasa tutur, kalimat pendek, satu aturan, akibat berurutan, puncak lalu akhir berbalik). Jangan meniru isinya.

INTI CERITA YANG HARUS DITULIS:
- aturan: ${inti.aturan}
- pelanggaran: ${inti.pelanggaran}
- akibat: ${inti.akibat}
- kejutan akhir: ${inti.kejutan}
- benda untuk judul: ${inti.benda_judul}

Tulis TIGA VERSI cerita yang berbeda cara bertuturnya (urutan kejadian, detail benda, dan bunyi boleh berbeda, aturan dan kejutan inti tetap). Untuk tiap versi tulis dulu "kerangka" (8 sampai 10 kejadian berurutan, tiap kejadian jadi sebab kejadian berikutnya), lalu "kalimat" (${Math.round(kata / 10)} sampai ${Math.round(kata / 8.5)} kalimat, total ${kata - 25} sampai ${kata + 25} kata, tiap kalimat maksimal 15 kata), lalu "judul" (dua sampai empat kata dari benda atau aturan inti).
Jawab JSON: {"versi":[{"kerangka":["",""],"kalimat":["",""],"judul":""},{...},{...}]}`;
  log('menulis tiga versi cerita (satu panggilan)…');
  const rb = await buatTeks(pb, { json: true, suhu: 0.95, maks: 12000, pro: true });
  const versi = ((rb.json && rb.json.versi) || []).map((v) => ({ judul: String((v && v.judul) || ''), kalimat: rapikanKalimat(v && v.kalimat) })).filter((v) => v.kalimat.length >= 10);
  if (!versi.length) throw new Error('Tidak ada versi cerita yang jadi');
  versi.forEach((v, i) => { v.masalah = periksaCerita(v.judul, v.kalimat, kata); log(`versi ${i + 1}: ${v.kalimat.length} kalimat, ${v.masalah.length} masalah di kode`); });
  let model = rb.model; const riwayat = [];
  // satu panggilan: juri memilih, lalu editor memperbaiki logika, bahasa, kekerasan, dan terutama AKHIR
  const pj = `Kamu juri sekaligus editor cerita horor lisan berbahasa Indonesia yang tegas.

INTI YANG DIJANJIKAN: aturan = ${inti.aturan} | kejutan akhir = ${inti.kejutan}

${versi.map((v, i) => `VERSI ${i + 1} (judul: ${v.judul}; masalah di kode: ${v.masalah.length ? v.masalah.join(' / ') : 'tidak ada'}):\n${v.kalimat.map((k, n) => `${n + 1}. ${k}`).join('\n')}`).join('\n\n')}

TUGAS:
1. Pilih SATU versi terbaik: puncak jelas lalu akhir berbalik yang nyambung dengan aturan di awal, logika sebab-akibat rapi tanpa kejadian tiba-tiba, detail benda dan bunyi konkret.
2. Perbaiki versi terpilih: selesaikan semua masalah di kode, ganti kata puitis atau berat dengan kata sehari-hari, hapus kata perasaan (takut, panik, gemetar, ngeri), HAPUS kekerasan dan luka (darah, pisau, patah, urat, menikam), kalimat maksimal 15 kata.
3. Pastikan AKHIR kuat: puncak teror di sekitar kalimat ke 15 sampai 17, lalu dua sampai tiga kalimat terakhir membalik keadaan atau membuka kengerian baru yang nyambung dengan aturan awal. Jangan berhenti sebelum puncak, jangan menutup dengan kalimat suasana.
4. Judul harus benda atau aturan inti yang benar-benar muncul minimal dua kali di cerita.
Jawab JSON: {"pilih":1,"alasan":"satu kalimat","akhir_kuat":true/false,"judul":"","kalimat":["",""]}`;
  let cerita = { judul: versi[0].judul, kalimat: versi[0].kalimat };
  try {
    const rj = await buatTeks(pj, { json: true, suhu: 0.4, maks: 8192, pro: true });
    const j = rj.json || {}; const n = Number(j.pilih) - 1; const dasar = versi[n >= 0 && n < versi.length ? n : 0];
    const hasil = rapikanKalimat(j.kalimat);
    cerita = hasil.length >= 10 ? { judul: String(j.judul || dasar.judul), kalimat: hasil } : { judul: dasar.judul, kalimat: dasar.kalimat };
    model = rj.model; riwayat.push({ tahap: 'juri+editor', pilih: n + 1, alasan: String(j.alasan || '').slice(0, 200), akhirKuat: !!j.akhir_kuat });
    log(`juri memilih versi ${n + 1}: ${String(j.alasan || '').slice(0, 120)}`);
  } catch (e) {
    const baik = versi.slice().sort((a, b) => a.masalah.length - b.masalah.length)[0]; cerita = { judul: baik.judul, kalimat: baik.kalimat };
    log('juri gagal (' + String(e.message).slice(0, 70) + '), pakai versi dengan masalah paling sedikit');
  }
  // hanya jika masih ada masalah di kode: satu perbaikan terakhir
  const sisa1 = periksaCerita(cerita.judul, cerita.kalimat, kata);
  if (sisa1.length) {
    log('masih ' + sisa1.length + ' masalah, satu perbaikan terakhir');
    try {
      const pf = `Perbaiki cerita horor lisan Indonesia ini. Pertahankan ide, aturan, dan akhir yang berbalik; ubah HANYA yang bermasalah.\n\nJUDUL: ${cerita.judul}\n${cerita.kalimat.map((k, i) => `${i + 1}. ${k}`).join('\n')}\n\nMASALAH:\n${sisa1.map((x) => '- ' + x).join('\n')}\n\nAturan tetap: orang pertama, bahasa sehari-hari, kalimat maksimal 15 kata, tanpa kata perasaan, tanpa kekerasan, tanpa tanda seru dan kutip.\nJawab JSON: {"judul":"","kalimat":["",""]}`;
      const rf = await buatTeks(pf, { json: true, suhu: 0.3, maks: 6144, pro: true });
      const kf = rapikanKalimat(rf.json && rf.json.kalimat);
      if (kf.length >= 10 && periksaCerita(String((rf.json && rf.json.judul) || cerita.judul), kf, kata).length <= sisa1.length) { cerita = { judul: String((rf.json && rf.json.judul) || cerita.judul), kalimat: kf }; model = rf.model; }
    } catch (e) { log('perbaikan terakhir dilewati: ' + String(e.message).slice(0, 70)); }
  }
  const akhir = periksaCerita(cerita.judul, cerita.kalimat, kata);
  return { cerita, inti, kerangka: (rb.json && rb.json.kerangka) || [], riwayat, sisaMasalah: akhir, model };
}

// ---------------------------------------------------------------- cerita berstruktur (Tahap 3 Senter, 21 Des 2026)
// Satu panggilan: kerangka internal + naskah per fase + penilaian mandiri 5 kriteria. Lalu validator kode (tanpa AI).
// Validator HANYA memeriksa hal yang bisa diukur (kata, kalimat, fase, petunjuk, lokasi, dialog, durasi); twist TIDAK dideteksi dari kata seperti "ternyata".
const FASE = [
  { id: 'hook', nama: 'pembuka', porsi: 0.13, isi: 'KALIMAT PERTAMA maksimal 11 kata: langsung tentang ORANG YANG DISAYANG dan satu hal yang tidak biasa pada dia (contoh bentuk: Ibuku sudah dua tahun tidak bisa bicara. / Adikku tidak pernah berani tidur duluan.). Kalimat kedua: kebiasaan kecil di antara kami karena hal itu. DILARANG membuka dengan perkenalan diri, pekerjaan, tempat, atau waktu' },
  { id: 'setup', nama: 'kebiasaan', porsi: 0.18, isi: 'kebiasaan atau aturan itu diperlihatkan sekali dalam keadaan biasa, dengan satu perbuatan sayang yang kecil (membetulkan selimut, menunggui, menyisakan makanan). Penonton jadi hafal aturannya dan ikut sayang' },
  { id: 'eskalasi', nama: 'eskalasi', porsi: 0.25, isi: 'kebiasaan yang SAMA datang lagi, tapi ada SATU petunjuk yang langsung kena: orang yang disayang itu ternyata ada di tempat lain atau tidak mungkin melakukannya. Dikatakan dalam satu kalimat polos, jadi penonton tahu persis apa yang salah' },
  { id: 'klimaks', nama: 'klimaks', porsi: 0.26, isi: 'aku berbuat sesuatu diam-diam supaya selamat (pura-pura, mengunci, menjauh, berbisik di telepon), tapi jaraknya makin habis' },
  { id: 'twist', nama: 'terkepung', porsi: 0.14, isi: 'satu kejadian yang membuat usahaku sia-sia: dia berhenti di depanku, dia sudah tahu, atau jalan keluarnya tertutup; tanpa penjelasan' },
  { id: 'aftershock', nama: 'detik terakhir', porsi: 0.07, isi: 'SATU kalimat saja: kebiasaan atau ucapan dari awal cerita KEMBALI, tapi artinya sekarang terbalik atau lebih dalam. Lalu cerita berhenti di situ' }
];
const KRITERIA = ['hook', 'koherensi', 'eskalasi', 'klimaks', 'twist'];
const KATA_UCAP = /\b(berkata|bilang|berbisik|bertanya|menjawab|memanggil|berteriak|berpesan|menyahut|mengulang)\b,?/i;
const katakan = (s) => String(s || '').split(/\s+/).filter(Boolean);
const kataIsi = (s) => String(s || '').toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 3 && !KATA_UMUM.has(w));

/** Ratakan bagian per fase menjadi daftar kalimat + nomor fase tiap kalimat. */
function ratakanFase(j) {
  const kalimat = [], fase = [];
  (Array.isArray(j && j.fase) ? j.fase : []).forEach((f) => { rapikanKalimat(f && f.kalimat).forEach((k) => { kalimat.push(k); fase.push(String((f && f.id) || '')); }); });
  return { kalimat, fase };
}

/** Validator kode cerita berstruktur. Mengembalikan daftar masalah (kosong = lolos). */
/** Bahasa laporan: benar secara tata bahasa, tapi tidak ada orang yang bercerita begitu. [pola, cara lisan] */
const KAKU = [
  [/\b(menandakan|menunjukkan|memperlihatkan|menampilkan|mengindikasikan)\b/i, 'sebut langsung yang terlihat (bukan "layar menunjukkan keterangan waktu jam sebelas", tapi "Di layar tertulis jam sebelas")'],
  [/\b(keterangan waktu|notifikasi video|posisiku|keberadaan(ku|nya)?|pergerakan|kondisi|situasi|aktivitas)\b/i, 'kata laporan, ganti dengan kata sehari-hari'],
  [/\b(tersebut|merupakan|terdapat|melakukan|dikarenakan|sehingga|berada di|adalah)\b/i, 'kata tulisan, bukan kata orang bercerita'],
  [/\b\w+ (hitam|karet|kayu|semen|merah|putih)? ?milik(ku|nya)\b/i, 'pakai akhiran -ku atau -nya (sandalku, bukan sandal milikku)'],
  [/\blangkah[^,.]{0,20} terdengar\b|\bterdengar berjalan/i, 'langsung bunyinya (Ada yang berjalan di dalam)'],
  [/\bmulai ter\w+/i, 'kejadian langsung, tanpa "mulai ter-"']
];
/** Waktu berbeda yang disebut cerita (jam sekian, sekian menit): makin banyak makin sulit dicerna. */
const ANGKA_KATA = '(?:se|dua |tiga |empat |lima |enam |tujuh |delapan |sembilan |sepuluh |sebelas |dua belas |lima belas |dua puluh |tiga puluh |setengah )';
function waktuDisebut(teks) {
  const a = String(teks || '').toLowerCase().match(new RegExp('(?:jam|pukul) (?:setengah )?(?:satu|dua belas|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas)(?: (?:kurang|lewat) \\w+)?|' + ANGKA_KATA + '(?:menit|jam)(?![a-z])', 'g')) || [];
  return Array.from(new Set(a.map((x) => x.trim())));
}

/** Pembaca buta: model lain membaca naskah saja (tanpa kerangka), seperti penonton yang mendengar sekali. Gagal = dilewati. */
async function ujiPembaca(kalimat, inti) {
  const p = `Kamu penonton biasa, lulusan SMP, mendengar cerita ini SEKALI sambil rebahan, tidak bisa mengulang.

${kalimat.map((k, i) => `${i + 1}. ${k}`).join('\n')}

Isi dengan jujur. Jangan menebak maksud penulis: kalau harus dipikir dulu, itu berarti membingungkan. Akhir yang menggantung soal nasib tokoh boleh; yang tidak boleh adalah tidak tahu apa yang sebenarnya terjadi.
Nilai juga: apakah kamu ikut sayang atau peduli pada orang di cerita ini, apakah kejadian ini terasa bisa menimpamu sendiri, dan kalimat mana yang membosankan atau tidak ada gunanya.
Jawab HANYA JSON: {"ulang":"ceritakan ulang dalam dua kalimat biasa","siapa_atau_apa":"siapa atau apa yang aneh itu, menurut yang dikatakan cerita","bingung":[{"kalimat":1,"sebab":"apa yang membingungkan"}],"bosan":[2],"peduli":0,"dekat":0,"paham":0}
"paham" 0-10: 10 = langsung mengerti semua, 7 = perlu mikir sebentar, 4 = bingung. "dekat" 0-10: 10 = bisa kejadian di hidupku besok, 5 = cuma cerita orang. "peduli" 0-10: 10 = aku tidak mau orang itu kenapa-kenapa, 4 = tidak peduli. "bingung" dan "bosan" kosong bila tidak ada.`;
  const r = await buatTeks(p, { json: true, suhu: 0.2, maks: 4000 }); const j = r.json || {}; const n = Number(j.paham);
  const b = (Array.isArray(j.bingung) ? j.bingung : []).filter((x) => x && x.sebab).slice(0, 5);
  if (!Number.isFinite(n)) return null; const dk = Number(j.dekat), bs = [].concat(j.bosan || []).map(Number).filter((x) => x > 0 && x <= kalimat.length).slice(0, 4);
  const pd = Number(j.peduli), tawar = Number.isFinite(pd) && pd < 7 ? [`penonton belum peduli pada orangnya (${pd} dari 10): perlihatkan sayangnya lewat satu perbuatan kecil di awal`] : [];
  const jauh = Number.isFinite(dk) && dk < 7 ? [`penonton merasa ceritanya jauh dari hidupnya (${dk} dari 10): pindahkan ke kejadian yang biasa dialami orang, dan buat aku benar-benar terancam`] : [], bosan = bs.length ? [`kalimat membosankan atau tidak berguna: nomor ${bs.join(', ')}. Buang atau ganti dengan kejadian`] : [];
  return { dekat: dk, bosan: bs, paham: n, ulang: String(j.ulang || ''), bingung: b, masalah: n >= 9 ? [] : b.map((x) => `penonton bingung di kalimat ${x.kalimat}: ${String(x.sebab).slice(0, 160)}`).concat(n < 8 ? [`penonton perlu berpikir (paham ${n} dari 10). Yang dia tangkap: "${String(j.ulang || '').slice(0, 240)}". Seharusnya: "${inti || ''}". Sederhanakan: buang keanehan tambahan dan katakan kenyataannya dengan terang`] : []).concat(jauh, tawar, bosan), peduli: pd };
}

const cekKaku = (kalimat) => kalimat.map((k, i) => { const x = KAKU.find(([re]) => re.test(k)); return x ? `kalimat ${i + 1} kaku seperti laporan ("${k}"): ${x[1]}` : null; }).filter(Boolean);

/** Enak didengar sekali: kalimat pendek dan disambung seperti orang ngobrol (masukan pemilik 23 Des: "bahasanya enteng tapi masih mikir"). */
const SAMBUNG = /^(padahal|tapi|terus|jadi|makanya|nah|soalnya|kupikir|habis itu|ternyata|pas|begitu|lalu|akhirnya|waktu|sampai|dan|karena)(?![a-z])|, (padahal|tapi|jadi|soalnya|terus|dan|karena)(?![a-z])/i;
const BERAT_URAI = /(?<![a-z])(ke|per)[a-z]{4,}an(ku|mu|nya)(?![a-z])/i; // keberadaanku, perlindungannya: penonton harus mengurai
const BIASA_AN = /(?<![a-z])(kedengaran|kelihatan|kebetulan|kehujanan|ketinggalan|kemarin|keluaran|pertanyaan|pekerjaan|perjalanan|pesanan|kebanyakan|kesempatan|pelanggan|ketahuan|kesakitan|kedinginan|kepanasan|keramaian|percakapan|keluarga|kendaraan|kerjaan)(ku|mu|nya)?(?![a-z])/gi;
function periksaAlir(kalimat) {
  const m = [], n = kalimat.map((k) => katakan(k).length), rata = n.reduce((a, b) => a + b, 0) / (n.length || 1); if (rata > 10.5) m.push(`kalimat rata-rata ${rata.toFixed(1)} kata, terlalu padat untuk didengar: buat rata-rata paling banyak 9 kata`);
  const s = kalimat.slice(1).filter((k) => SAMBUNG.test(k)).length; if (s < Math.floor(kalimat.length / 5)) m.push(`kalimat berdiri sendiri-sendiri (baru ${s} yang tersambung): sambung dengan padahal, kupikir, jadi, tapi, terus, habis itu, di tempat yang wajar`);
  const u = kalimat.filter((k) => BERAT_URAI.test(k.replace(BIASA_AN, ''))); if (u.length) m.push(...u.slice(0, 3).map((k) => `kalimat harus diurai dulu ("${k}"): ubah jadi "siapa ngapain"`));
  const p = n.filter((x) => x <= 4).length; if (kalimat.length >= 10 && p < 3) m.push(`iramanya datar (baru ${p} kalimat sangat pendek): buat minimal empat kalimat 2-4 kata tepat di saat yang seram`); return m;
}
/** Kalimat terakhir tidak boleh menjelaskan atau menyimpulkan. */
const periksaPenutup = (kalimat) => { const k = kalimat[kalimat.length - 1] || ''; return /(?<![a-z])(ternyata|berarti|jadi selama ini|sejak saat itu|sampai sekarang|adalah|bukan [A-Z][a-z]+\.?$)(?![a-z])/.test(k) ? [`kalimat terakhir masih menjelaskan ("${k}"): ganti dengan satu ucapan atau bunyi, lalu berhenti`] : []; };

/** Cerita harus tentang idenya: minimal dua kata isi dari ide muncul, salah satunya di tiga kalimat pertama. */
const UMUM_IDE = new Set(['selalu', 'tiap', 'setiap', 'padahal', 'orang', 'malam', 'sudah', 'belum', 'pernah', 'siapa', 'semua', 'yang', 'saat', 'kali', 'dengan', 'satu', 'lebih', 'minta', 'sendiri', 'sama', 'terjadi', 'tidak', 'walau', 'pagi', 'lalu', 'bahwa', 'masih', 'atas', 'lama', 'makin', 'dekat', 'banyak', 'hanya', 'akan', 'memberi', 'berbeda', 'tengah']);
function periksaIde(ide, kalimat) {
  const k = Array.from(new Set(kataIsi(ide).filter((w) => !UMUM_IDE.has(w)))); if (k.length < 2) return [];
  const akar = (w) => w.replace(/^(meng|mem|men|me|ber|ter|di|pe)(?=[a-z]{4})/, '').slice(0, 5); const ada = (t) => k.filter((w) => t.toLowerCase().includes(akar(w)));
  const semua = ada(kalimat.join(' ')), awal = ada(kalimat.slice(0, 4).join(' '));
  return semua.length < 2 || !awal.length ? [`cerita melenceng dari IDE ("${ide}"): tulis ulang supaya orang, tempat, dan benda dari ide itu menjadi inti cerita sejak awal`] : [];
}
/** Kejutan bocor: peniru disebut "sosok mirip X" sebelum pembalikan. */
const periksaBocor = (kalimat, fase) => kalimat.filter((k, i) => ['hook', 'setup'].includes(fase[i]) && /(?<![a-z])(sosok (yang )?(mirip|menyerupai)|peniru|(mirip|menyerupai) [A-Z][a-z]+)/.test(k)).slice(0, 1).map((k) => `kejutan bocor terlalu awal ("${k}"): sebut dia dengan nama orang yang ditirunya sampai fase eskalasi`);

function periksaStruktur(j, kata, ide) {
  const m = []; const { kalimat, fase } = ratakanFase(j); const kr = (j && j.kerangka) || {};
  const ucap = Array.from(new Set(kalimat.map((k) => pisahUcapan(k).tokoh).filter(Boolean))); if (ucap.length > 1) m.push(`hanya satu tokoh yang boleh berucap dengan tanda titik dua (sekarang: ${ucap.join(', ')}): ucapan yang lain ceritakan biasa`);
  if (kalimat.length >= 10) { const isi = (a) => new Set(a.flatMap((k) => kataIsi(pisahUcapan(k).teks).map((w) => w.replace(/^(men|mem|meng|me|di|ber|ke)(?=[a-z]{4})/, '').replace(/(ku|mu|nya|an)$/, '').slice(0, 5)))), aw = isi(kalimat.slice(0, Math.ceil(kalimat.length * 0.35))), ak = isi(kalimat.slice(-2)); if (![...ak].some((w) => aw.has(w)) && !/^[A-Z]{3,12}:/.test(kalimat[kalimat.length - 1])) m.push('akhirnya tidak bergema: kalimat terakhir harus mengulang kebiasaan, benda, atau ucapan dari awal cerita dengan arti terbalik'); }
  if (kalimat.length < 10) return ['cerita kosong atau terlalu pendek (' + kalimat.length + ' kalimat)'];
  periksaCerita(j.judul, kalimat, kata).forEach((x) => m.push(x));
  // fase lengkap, urut, tidak kosong
  const urut = (j.fase || []).map((f) => String((f && f.id) || ''));
  const harus = FASE.map((f) => f.id);
  if (urut.join(',') !== harus.join(',')) m.push('fase harus tepat dan berurutan: ' + harus.join(', ') + ' (sekarang: ' + (urut.join(', ') || 'kosong') + ')');
  // pembuka: penonton memutuskan lanjut atau geser di 3 detik pertama
  const { PERKENALAN } = require('./sutradara-senter');
  if (katakan(kalimat[0]).length > 12) m.push(`kalimat pertama ${katakan(kalimat[0]).length} kata, maksimal 11`);
  if (PERKENALAN.test(kalimat[0])) m.push('kalimat pertama masih perkenalan: mulai langsung dari kejanggalan atau larangan inti');
  const hl = katakan(j.hookLayar).length; if (hl < 3 || hl > 9) m.push(`hookLayar ${hl} kata, harus 3 sampai 8 kata`);
  // porsi kata tiap fase (toleran: 0,4x sampai 1,8x target)
  const total = katakan(kalimat.join(' ')).length || 1;
  FASE.forEach((f) => {
    const n = katakan(kalimat.filter((_, i) => fase[i] === f.id).join(' ')).length; const t = f.porsi * total;
    if (!n) m.push(`fase ${f.id} kosong`);
    else if (f.id !== 'aftershock' && (n < t * 0.4 || n > t * 1.8)) m.push(`fase ${f.id} ${n} kata, seharusnya sekitar ${Math.round(t)} kata`);
  });
  if (kalimat.filter((_, i) => fase[i] === 'aftershock').length > 2) m.push('fase aftershock maksimal satu atau dua kalimat');
  // petunjuk: minimal dua, ditanam sebelum twist, benda petunjuk muncul lagi di twist/penutup
  const awalTwist = fase.indexOf('twist');
  const pet = Array.isArray(kr.petunjuk) ? kr.petunjuk : [];
  if (pet.length < 1) m.push('kerangka.petunjuk harus berisi satu petunjuk');
  let sah = 0;
  pet.forEach((p, i) => {
    const no = Number(p && p.kalimat) - 1; const benda = kataIsi(p && p.benda);
    if (!(no >= 0 && no < kalimat.length)) { m.push(`petunjuk ${i + 1}: nomor kalimat tidak sah`); return; }
    if (awalTwist >= 0 && no >= awalTwist) { m.push(`petunjuk ${i + 1} ada di kalimat ${no + 1}, harus sebelum fase twist (kalimat ${awalTwist + 1})`); return; }
    const kal = kalimat[no].toLowerCase();
    if (!benda.length || !benda.some((w) => kal.includes(w.slice(0, Math.max(4, w.length - 2))))) { m.push(`petunjuk ${i + 1}: benda "${(p && p.benda) || ''}" tidak ada di kalimat ${no + 1}`); return; }
    sah++;
  });
  if (pet.length >= 1 && sah < 1) m.push('petunjuk belum sah: benda petunjuk harus tertulis di kalimatnya, sebelum fase twist');
  ['sayang', 'takut', 'taruhan', 'tindakan'].forEach((x) => { if (!String(kr[x] || '').trim()) m.push(`kerangka.${x} kosong`); });
  // satu tokoh utama, maksimal dua lokasi, satu konflik
  const lok = Array.isArray(kr.lokasi) ? kr.lokasi.filter(Boolean) : [];
  if (!lok.length || lok.length > 2) m.push(`lokasi harus 1-2 (sekarang ${lok.length})`);
  if (!String(kr.tokoh_utama || '').trim()) m.push('kerangka.tokoh_utama kosong');
  if (Array.isArray(kr.tokoh_lain) && kr.tokoh_lain.length > 2) m.push(`tokoh lain maksimal dua (sekarang ${kr.tokoh_lain.length})`);
  if (!String(kr.konflik || '').trim()) m.push('kerangka.konflik kosong');
  // mudah dicerna sekali dengar (masukan pemilik 22-23 Des 2026)
  const inti = katakan(kr.inti).length; if (!inti || inti > 24) m.push('kerangka.inti harus satu kalimat, maksimal 20 kata: ' + (inti ? 'sekarang ' + inti + ' kata, ceritanya terlalu rumit' : 'masih kosong'));
  const jam = waktuDisebut(kalimat.join(' ')); if (jam.length > 2) m.push(`terlalu banyak waktu disebut (${jam.join('; ')}): sisakan paling banyak dua, jangan membuat penonton menghitung`);
  const tr = Number(kr.terang) - 1; if (!['setup', 'eskalasi', 'klimaks'].includes(fase[tr])) m.push('kenyataannya harus sudah terang di tengah cerita (kerangka.terang = nomor kalimat di fase eskalasi), jangan disimpan sampai akhir');
  periksaAlir(kalimat).forEach((x) => m.push(x)); periksaPenutup(kalimat).forEach((x) => m.push(x));
  if (ide) periksaIde(ide, kalimat).forEach((x) => m.unshift(x)); periksaBocor(kalimat, fase).forEach((x) => m.push(x));
  const kaku = cekKaku(kalimat); if (kaku.length >= 2) kaku.slice(0, 6).forEach((x) => m.push(x)); // satu masih wajar
  // dialog panjang: ucapan tokoh (sesudah kata ucap) maksimal 12 kata
  kalimat.forEach((k, i) => { const p = k.split(KATA_UCAP); if (p.length >= 3) { const n = katakan(p.slice(2).join(' ')).length; if (n > 12) m.push(`kalimat ${i + 1}: ucapan tokoh ${n} kata, maksimal 12`); } });
  // perkiraan durasi narator cerita (±1,8 kata/dtk termasuk jeda, terukur 19 Des): 85-130 dtk
  if (total > kata * 1.1) m.push(`cerita ${total} kata, paling banyak ${Math.round(kata * 1.08)} kata supaya video di bawah 90 detik`); // terukur 22 Des: ±1,87 kata/dtk termasuk jeda
  return Array.from(new Set(m));
}

function promptStruktur(prof, ide, kata, contoh, pola) {
  const anggaran = FASE.map((f) => `- "${f.id}" (${f.nama}, ±${Math.max(8, Math.round(f.porsi * kata))} kata): ${f.isi}`).join('\n');
  return `${prof.persona}

${contoh}

Contoh di atas hanya patokan MUTU dan gaya bahasa. DILARANG memakai benda inti, tempat, atau kejadian dari contoh.

IDE (WAJIB, cerita harus tentang ini; orang, tempat, dan benda di ide harus muncul sejak dua kalimat pertama): ${ide}
${pola ? `
BENTUK CERITA KALI INI (hanya cara menyusun kejadian; kalau bertabrakan dengan IDE, IDE yang menang): ${pola.nama}. ${pola.isi}
` : ''}
Kerjakan dalam SATU jawaban, urut:
1. "kerangka" (rencana internal, tidak dibacakan): sayang (siapa orang yang aku sayangi dan satu perbuatan kecil yang memperlihatkannya), kebiasaan (kebiasaan atau aturan kecil antara aku dan dia, dan bagaimana ia kembali dengan arti terbalik di kalimat terakhir), inti (seluruh cerita dalam SATU kalimat biasa maksimal 20 kata yang langsung dimengerti anak SMP; kalau tidak bisa, sederhanakan ceritanya dulu), takut (ketakutan sehari-hari yang dipakai, yang penonton pernah rasakan), taruhan (apa yang terancam pada aku), tindakan (apa yang aku lakukan supaya selamat), terang (nomor kalimat di fase eskalasi yang mengatakan kenyataannya dengan terang), tokoh_utama (aku, satu kalimat siapa), tokoh_lain (maksimal dua), lokasi (satu atau dua tempat saja), konflik (satu), aturan (inti kejanggalan atau larangannya, satu kalimat), sebab_akibat (5-8 kejadian; tiap kejadian SEBAB kejadian berikutnya, bukan sekadar urutan), twist (apa yang membuat usahaku sia-sia), petunjuk (SATU saja; nomor "kalimat" tempat petunjuk muncul, "benda" satu atau dua kata yang tertulis persis di kalimat itu, "arti" apa yang dibuktikannya).
2. "fase": cerita ±${kata} kata (${kata - 10} sampai ${kata + 10}, jangan lebih), dibagi enam fase berurutan dengan anggaran kata:
${anggaran}
   Tiap fase berisi "kalimat" (tiap kalimat maksimal 15 kata). Jangan menambah petunjuk kedua.
   UCAPAN TOKOH ditulis sebagai kalimat sendiri dengan sebutan HURUF BESAR dan titik dua, contoh: ADIK: Kak, sudah tidur? Hanya SATU tokoh yang boleh berucap, 2 sampai 4 kali, tiap ucapan maksimal 8 kata, dan ucapan yang sama sebaiknya diulang. Ucapan ini dibaca suara kedua, jadi jangan menambah "katanya" atau "dia berkata". Ucapan "aku" tetap ditulis biasa (Belum, kubilang.).
   Benda yang punya gambar: ${require('./sutradara-senter').KATA_TERGAMBAR.join(', ')}. Bila cerita butuh benda, utamakan dari daftar ini; jangan menambah benda hanya demi daftar.
   Tulis seperti orang bercerita ke temannya di warung, bukan seperti laporan. Selipkan kata sambung lisan seperlunya (padahal, tapi, terus, pas, waktu itu). Bandingkan:
   SALAH: Rekaman layar menunjukkan keterangan waktu jam sebelas malam tepat. BENAR: Di videonya tertulis jam sebelas. Padahal sekarang jam sebelas kurang.
   SALAH: Sosok mirip Doni keluar ke teras. BENAR: Doni keluar ke teras. (Peniru disebut dengan nama orang yang ditirunya sampai fase eskalasi; sesudah kenyataannya terang cukup "dia".)
   SALAH: Sandal karet milikku di depan pintu sudah hilang. BENAR: Sandalku tidak ada di depan pintu.
   SALAH: Langkah sepatu terdengar berjalan dari dalam ruang tamu. BENAR: Dari dalam, ada yang berjalan. Pakai sepatu.
3. "judul": dua sampai empat kata dari benda atau aturan inti, muncul minimal dua kali di cerita. "hookLayar": 3 sampai 8 kata untuk tulisan besar di layar pada detik pertama, isinya larangan atau kejanggalan paling aneh (contoh bentuk: Jangan hitung orang di pos ronda), jangan membocorkan akhir. "caption": satu kalimat yang membuat orang ingin berkomentar, tanpa membocorkan akhir.
4. "periksa": nilai ceritamu sendiri dengan jujur, 0-2 per kriteria, beserta alasan satu kalimat:
   hook (kalimat pertama memancing), koherensi (sebab-akibat rapi, tidak ada yang tiba-tiba atau hilang), eskalasi (makin dekat dan makin besar), klimaks (aku berbuat sesuatu dan ancamannya terasa), twist (berhenti di detik paling tegang, tanpa penjelasan).
   Kalau ada nilai di bawah 2, PERBAIKI fase yang lemah SEBELUM menulis jawaban akhir; nilai yang ditulis adalah nilai cerita akhir.
Jawab HANYA JSON:
{"kerangka":{"sayang":"","kebiasaan":"","inti":"","takut":"","taruhan":"","tindakan":"","terang":7,"tokoh_utama":"","tokoh_lain":[""],"lokasi":[""],"konflik":"","aturan":"","sebab_akibat":["",""],"twist":"","petunjuk":[{"kalimat":5,"benda":"","arti":""}]},"fase":[{"id":"hook","kalimat":["",""]},{"id":"setup","kalimat":[""]},{"id":"eskalasi","kalimat":[""]},{"id":"klimaks","kalimat":[""]},{"id":"twist","kalimat":[""]},{"id":"aftershock","kalimat":[""]}],"judul":"","hookLayar":"","caption":"","periksa":{"hook":{"nilai":2,"alasan":""},"koherensi":{"nilai":2,"alasan":""},"eskalasi":{"nilai":2,"alasan":""},"klimaks":{"nilai":2,"alasan":""},"twist":{"nilai":2,"alasan":""}}}`;
}

/** Penulis cerita berstruktur: 1 panggilan tulis (+1 perbaikan bila validator kode menemukan masalah). */
async function tulisCeritaStruktur(prof, ide, kata, log, setelan = {}) {
  const semua = require('./cerita-patokan-dekat'); const acak = Math.floor(Math.random() * 1000); const patokan = [0, 1, 2].map((i) => semua[(acak + i) % semua.length]).filter((c, i, a) => a.indexOf(c) === i); // tiga contoh bergilir: hemat dan tidak menulari satu pola
  const pola = prof.pola && prof.pola.length ? prof.pola.find((p) => p.id === setelan.pola) || prof.pola[Math.floor(Math.random() * prof.pola.length)] : null; if (pola) log('pola cerita: ' + pola.nama);
  const contoh = patokan.map((c, i) => `CONTOH PATOKAN ${i + 1} (judul: ${c.judul}):\n${c.kalimat.join(' ')}`).join('\n\n');
  log('menulis cerita berstruktur (kerangka + naskah + periksa mandiri, satu panggilan)…');
  const r = await buatTeks(promptStruktur(prof, ide, kata, contoh, pola), { json: true, suhu: 0.95, maks: 12000, pro: true });
  let j = r.json || {}; let model = r.model; const riwayat = [];
  let masalah = periksaStruktur(j, kata, ide);
  riwayat.push({ tahap: 'tulis', masalah: masalah.length, periksa: j.periksa || null });
  log(`validator kode: ${masalah.length ? masalah.length + ' masalah' : 'lolos'}`);
  const baca = async (x) => { try { const h = await ujiPembaca(ratakanFase(x).kalimat, (x.kerangka || {}).inti); if (h) log(`pembaca buta: paham ${h.paham}/10, dekat ${h.dekat}/10, peduli ${h.peduli}/10, ${h.bingung.length} bagian membingungkan. Yang ditangkap: ${h.ulang.slice(0, 200)}`); return h; } catch (e) { log('pembaca buta dilewati: ' + String(e.message).slice(0, 70)); return null; } };
  let pembaca = ratakanFase(j).kalimat.length >= 10 ? await baca(j) : null;
  for (let putaran = 0; putaran < 2; putaran++) { // paling banyak dua perbaikan; naskah baru dipakai hanya bila tidak lebih buruk
    const semuaMasalah = masalah.concat(pembaca ? pembaca.masalah : []);
    const ringan = !(pembaca && pembaca.masalah.length) && masalah.length === 1 && /^jumlah (kata|kalimat)/.test(masalah[0]) && ratakanFase(j).kalimat.join(' ').split(' ').length >= kata * 0.85; // satu catatan ringan tidak sepadan dengan satu panggilan kuota
    if (!semuaMasalah.length || ringan) break;
    const lama = ratakanFase(j);
    const pf = `Perbaiki cerita horor lisan Indonesia ini. Pertahankan ide, aturan, twist, dan bentuk JSON yang sama persis (kerangka, fase, judul, hookLayar, caption, periksa). Ubah HANYA yang bermasalah; perbarui nomor kalimat petunjuk bila urutan berubah (nomor dihitung dari kalimat pertama cerita).

JSON SEKARANG:
${JSON.stringify({ kerangka: j.kerangka, fase: j.fase, judul: j.judul, hookLayar: j.hookLayar, caption: j.caption })}

NOMOR KALIMAT SEKARANG:
${lama.kalimat.map((k, i) => `${i + 1}. [${lama.fase[i]}] ${k}`).join('\n')}

MASALAH DARI PEMERIKSA:
${semuaMasalah.map((x) => '- ' + x).join('\n')}

Aturan tetap: mudah dimengerti sekali dengar (satu keanehan saja, paling banyak dua waktu, siapa dan di mana selalu jelas, kenyataan sudah terang di tengah cerita, berhenti di detik paling tegang tanpa penjelasan), orang pertama, bahasa sehari-hari, kalimat maksimal 15 kata, tanpa kata perasaan, tanpa kekerasan, tanpa tanda seru dan kutip.
Jawab HANYA JSON dengan bentuk yang sama.`;
    try {
      const rf = await buatTeks(pf, { json: true, suhu: 0.3, maks: 12000, pro: true });
      const jf = rf.json || {}; const mf = periksaStruktur(jf, kata, ide); const cukup = ratakanFase(jf).kalimat.length >= 10; const pb = cukup ? await baca(jf) : null;
      const nilai = (m, p) => m.length + (m.some((x) => /melenceng/.test(x)) ? 10 : 0) + (p ? (10 - p.paham) * 1.5 : 3); // makin kecil makin baik
      riwayat.push({ tahap: 'perbaiki', masalah: mf.length, paham: pb ? pb.paham : null });
      log(`setelah perbaikan: ${mf.length ? mf.length + ' masalah' : 'lolos'}`);
      if (cukup && nilai(mf, pb) < nilai(masalah, pembaca)) { if (!jf.periksa) jf.periksa = j.periksa; j = jf; masalah = mf; pembaca = pb; model = rf.model; }
    } catch (e) { log('perbaikan dilewati: ' + String(e.message).slice(0, 70)); break; }
  }
  const { kalimat, fase } = ratakanFase(j);
  if (kalimat.length < 10) throw new Error('Cerita berstruktur tidak terbentuk');
  const kr = j.kerangka || {};
  const inti = { aturan: kr.aturan || '', pelanggaran: kr.konflik || '', akibat: (kr.sebab_akibat || []).join(' → '), kejutan: kr.twist || '', benda_judul: j.judul || '' };
  return { cerita: { judul: String(j.judul || ''), kalimat }, hookLayar: String(j.hookLayar || ''), caption: String(j.caption || ''), pola: pola ? pola.id : '', fase, inti, kerangka: kr, periksaMandiri: j.periksa || null, riwayat, sisaMasalah: masalah, model };
}

/** Profil pendongeng (Bayang/Senter): inti → tulis → periksa → sutradara (hanya membagi adegan, tidak mengubah teks). */
async function buatNaskahPendongeng(prof, topik, setelan = {}, log = console.log) {
  const ide = topik.judul; const kata = prof.targetKata || KATA_CERITA;
  if (prof.visual === 'senter' && setelan.naskahCerita !== 'lama') {
    // Senter: 1-2 panggilan Gemini saja. Gambar, cahaya, jeda, dan bunyi disusun kode dari teks (sutradara-senter.js), jadi tidak perlu panggilan sutradara.
    const c = await tulisCeritaStruktur(prof, ide, kata, log, setelan);
    if (c.sisaMasalah.length) log('catatan: masih ada ' + c.sisaMasalah.length + ' catatan kecil: ' + c.sisaMasalah.join('; '));
    const p = ratakanCerita({ judul: c.cerita.judul, judulSampul: c.cerita.judul, hookLayar: c.hookLayar, caption: c.caption, tagar: ['ceritahoror', 'horor', 'ceritaseram', 'misteri'], bagian: c.cerita.kalimat.map((teks, i) => ({ kalimat: [{ teks, fase: c.fase[i] }] })) }, prof);
    c.sisaMasalah.forEach((x) => p.catatan.push(x));
    return { ...p, fakta: 'Ide cerita: ' + ide, calon: [{ judul: c.cerita.judul, kalimat: c.cerita.kalimat }], inti: c.inti, kerangka: c.kerangka, pola: c.pola, periksaMandiri: c.periksaMandiri, pemeriksaan: c.riwayat, model: { penulis: c.model, sutradara: 'kode' }, versiPrompt: VERSI_PROMPT + '-senter-struktur', sensitif: false, profil: prof.nama };
  }
  const t = await tulisCerita(prof, ide, kata, log);
  if (t.sisaMasalah.length) log('catatan: masih ada ' + t.sisaMasalah.length + ' catatan kecil: ' + t.sisaMasalah.join('; '));
  log('sutradara membagi adegan…');
  const p2 = `${prof.persona}

${prof.panduan}

CERITA FINAL (JUDUL: ${t.cerita.judul}):
${t.cerita.kalimat.map((k, i) => `${i + 1}. ${k}`).join('\n')}

TUGASMU sebagai sutradara:
1. JANGAN mengubah, menambah, atau membuang kata di kalimat mana pun. Salin tiap kalimat PERSIS apa adanya, dengan urutan yang sama, dan jangan menghapus kalimat.
2. Bagi cerita menjadi 7-10 "bagian" (1-3 kalimat per bagian), tiap bagian satu adegan gambar.
3. Susun arahan adegan, bunyiLatar, dan sfx sesuai panduan.
4. "judul" dan "judulSampul" harus sama dengan judul cerita final.
Jawab HANYA JSON dengan bentuk persis seperti ini:
${prof.contohJson}`;
  const r2 = await buatTeks(p2, { json: true, suhu: 0.5, maks: 8192 });
  const n = r2.json || {};
  n.judul = t.cerita.judul; n.judulSampul = t.cerita.judul;
  const p = ratakanCerita(n, prof);
  return { ...p, fakta: 'Ide cerita: ' + ide, calon: [{ judul: t.cerita.judul, kalimat: t.cerita.kalimat }], inti: t.inti, kerangka: t.kerangka, pemeriksaan: t.riwayat, model: { penulis: t.model, sutradara: r2.model }, versiPrompt: VERSI_PROMPT + '-' + prof.nama + '-bertahap', sensitif: false, profil: prof.nama };
}

async function buatNaskah(topik, setelan = {}, log = console.log) {
  const prof = require('./profil').ambil(setelan.profil);
  if (prof.pendongeng) return buatNaskahPendongeng(prof, topik, setelan, log);
  if (prof.nama !== 'satir') return buatNaskahProfil(prof, topik, setelan, log);
  const arah = require('./hook').arahHook(setelan); if (arah) { setelan = { ...setelan, arahHook: arah }; log('pembuka video ini diarahkan: ' + setelan.hook.jenis); }
  // hemat kuota: riset terpisah (Google Search) hanya bila diminta di setelan; bawaan memakai cuplikan berita
  let rs;
  if (setelan.riset === true && !topik.keseharian) { log('riset fakta…'); rs = await riset(topik); }
  else if (topik.keseharian) rs = { fakta: require('./ide-keseharian').faktaKeseharian(topik.judul), model: '-', cara: 'keseharian' };
  else rs = { fakta: faktaDariCuplikan(topik), model: '-', cara: 'cuplikan' };
  log('menulis 3 calon naskah…');
  const cl = await tulisCalon(topik, rs.fakta, setelan);
  log('editor & sutradara memilih yang terlucu…');
  const sd = await sutradarai(topik, rs.fakta, cl.calon, setelan);
  let p = periksa(sd.naskah);
  const karangan = buangAngkaKarangan(p.naskah, `${rs.fakta} ${topik.judul || ''} ${p.naskah.kalimat.map((k) => k.teks).join(' ')}`, !!topik.keseharian); if (karangan.length) { log('angka karangan dibuang: ' + karangan.join('; ')); p.catatan.push('angka karangan dibuang: ' + karangan.join('; ')); }
  let berat = periksaBahasa(p.naskah);
  const waktu = waktuRawan(p.naskah);
  const ret = masalahRetensi(p.naskah, kataSatir(setelan));
  if (berat.length || waktu.length || ret.length) { log((ret.length ? `retensi: ${ret.length} hal ` : '') + (berat.length ? 'bahasa masih berat (' + berat.join(', ') + ') ' : '') + (waktu.length ? 'hitungan waktu diperiksa (' + waktu.join(', ') + ') ' : '') + 'ditulis ulang sekali…'); p.naskah = await ringankanBahasa(p.naskah, berat, log, waktu, ret); p = periksa(p.naskah); berat = periksaBahasa(p.naskah); const sisa = masalahRetensi(p.naskah, kataSatir(setelan)); if (sisa.length) p.catatan.push('retensi: ' + sisa.map((x) => x.split('(')[0].trim()).join('; ')); p.catatan.push(berat.length ? 'bahasa masih berat: ' + berat.join(', ') : 'bahasa diringankan otomatis'); }
  return { ...p, fakta: rs.fakta, calon: cl.calon, model: { riset: rs.model, penulis: cl.model, sutradara: sd.model }, versiPrompt: VERSI_PROMPT, sensitif: /SENSITIF:\s*ya/i.test(rs.fakta) };
}

module.exports = { periksaAlir, periksaPenutup, periksaIde, periksaBocor, cekKaku, waktuDisebut, ujiPembaca, masalahRetensi, kataSatir, KATA_SATIR, buangAngkaKarangan, hariIni, waktuRawan, aturanVisual, buatNaskah, buatNaskahProfil, buatNaskahPendongeng, tulisCerita, tulisCeritaStruktur, periksaStruktur, promptStruktur, periksaCerita, ratakanCerita, riset, tulisCalon, sutradarai, periksa, periksaBahasa, PANDUAN_ADEGAN, VERSI_PROMPT };
