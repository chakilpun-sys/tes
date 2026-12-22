/**
 * Studio v8 — pipeline/naskah.js
 * Penulis naskah satir + sutradara adegan. Tiga langkah (semua Gemini gratis):
 *  1) riset: rangkum fakta terbaru (Google Search grounding bila tersedia, cadangan: cuplikan RSS)
 *  2) penulis: 3 calon naskah dengan sudut pandang berbeda
 *  3) editor-sutradara: pilih yang terlucu, rapikan, tulis arahan adegan per kalimat
 */
'use strict';
const { buatTeks } = require('./gemini');

const VERSI_PROMPT = 'v8.2';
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
- teks: tipografi kinetik besar. arahan: teksLayar (maks 5 kata). Bagus untuk penegasan atau penutup.
KOSTUM: pejabat, pejabat_batik, pengusaha, crazy_rich, warga, emak, netizen, ojol, pedagang, karyawan, mahasiswa, petani, guru, presenter, presenter_hijab
LATAR: jalan_kota, pasar, warung_kopi, kantor_pemerintah, gedung_dpr (HANYA bila topik soal DPR), ruang_rapat, ruang_tamu, dapur, spbu, bank_atm, sekolah, bursa (saham/kripto), desa_sawah, rumah_mewah
WAKTU: siang, sore, malam, hujan
POSE: diam, bicara, tunjuk, tunjuk_atas, tunjuk_penonton, angkat_bahu, pinggang, panik, dada, tepuk_jidat, dadah, pegang_hp, pegang_mic, sedekap, sorak, hitung_uang, tangan_terbuka, pegang_kertas, mikir
EKSPRESI: netral, senang, sombong, kaget, sedih, marah, bingung, panik, licik, lelah
BENDA: uang, lembar_uang, koin, hp, dokumen, tabung_gas, galon, karung_beras, cabai, tv_berita, palu, koper, kalkulator, jam_dinding, megafon, label_harga, layar_harga_merah, kardus, mobil, motor, bendera, piala, kursi_empuk, gelas_kopi, ember, grafik_turun, toga, rumah, dompet, laptop, roket, api
ATURAN SUTRADARA:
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
  const prompt = `Topik berita Indonesia yang sedang ramai:\n- ${dasar}\n\nCari dan rangkum FAKTA TERBARU tentang topik ini dalam 5-8 poin singkat (bahasa Indonesia):\n- apa yang terjadi, kapan, siapa pihak yang terlibat (sebut jabatan/lembaga),\n- angka-angka penting,\n- kenapa publik ramai membicarakannya / reaksi warganet,\n- hal yang ironis atau kontradiktif dari situasinya.\nJangan beropini. Jika ragu sebuah fakta benar, jangan tulis. Akhiri dengan baris "SENSITIF: ya/tidak" (ya bila menyangkut korban, anak, bencana, kekerasan, SARA).`;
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
  const kata = setelan.targetKata || 80;
  const prompt = `${PERSONA}

TOPIK: ${topik.judul}
FAKTA (sumber kebenaran, jangan menambah fakta baru):
${fakta}

Tulis 3 CALON naskah narasi video pendek (target ${kata - 10}-${kata + 10} kata per naskah, 6-8 kalimat) dengan 3 sudut lucu BERBEDA, misalnya:
(a) logika dibalik / ironi resmi, (b) sudut pandang rakyat kecil yang pasrah tapi tajam, (c) perbandingan absurd atau "kalau ini terjadi di hidupmu".
BENTUK PENYAMPAIAN video ini (untuk isi di antara hook dan penutup): ${bentukAcak()}.
STRUKTUR WAJIB tiap naskah:
1. Kalimat 1 = HOOK maksimal 8 kata. Memancing, ironis, membuat orang berhenti menggulir. Jangan diawali "Halo" atau "Tahukah kamu".
2. Kalimat 2-3 = fakta inti dibumbui ironi.
3. Kalimat 4-6 = eskalasi lelucon, satu plot twist / punchline paling kuat di sekitar kalimat ke-5 atau ke-6.
4. Kalimat terakhir = PERTANYAAN ke penonton yang menyambung kembali ke hook (supaya video terasa berulang/loop).
Untuk tiap naskah beri skor_lucu (1-10) jujur dan alasan singkat.
Jawab JSON: {"calon":[{"sudut":"...","kalimat":["...","..."],"skor_lucu":7,"alasan":"..."}]}`;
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

TOPIK: ${topik.judul}
FAKTA:
${fakta}

CALON NASKAH:
${calon.map((c, i) => `#${i + 1} (${c.sudut}, skor ${c.skor_lucu}):\n${(c.kalimat || []).join(' ')}`).join('\n\n')}

TUGASMU sebagai editor kepala dan sutradara:
1. Pilih calon TERLUCU yang tetap akurat (boleh ambil kalimat terbaik dari calon lain).
2. Rapikan: ubah semua kata sastra atau kiasan berbunga jadi kata sehari-hari (ikuti aturan BAHASA HARUS RINGAN), hook maks 8 kata, tiap kalimat maks 14 kata, total ${(setelan.targetKata || 80) - 10}-${(setelan.targetKata || 80) + 8} kata, 6-8 kalimat, kalimat terakhir pertanyaan yang menyambung ke hook. Buang kata yang tidak lucu dan tidak perlu.
3. Pastikan tidak ada kutipan rekaan atas nama orang nyata, dan tidak ada lelucon tentang korban.
4. Untuk tiap kalimat tentukan adegan + arahan visual yang memperkuat leluconnya (ikuti daftar templat dan aturan sutradara).
5. Pilih "suasana" musik yang paling cocok.
Jawab HANYA JSON dengan bentuk persis seperti ini:
${CONTOH_JSON}`;
  const r = await buatTeks(prompt, { json: true, suhu: 0.7, maks: 8192 });
  const n = r.json || {};
  if (!Array.isArray(n.kalimat) || n.kalimat.length < 4) throw new Error('Sutradara mengembalikan naskah tidak lengkap');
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
async function ringankanBahasa(n, berat, log) {
  const kal = n.kalimat.map((k) => k.teks);
  const prompt = `Tulis ulang kalimat-kalimat ini dengan bahasa Indonesia SANGAT RINGAN, seperti ngobrol di warung. Jumlah kalimat HARUS sama (${kal.length}), urutan sama, lelucon dan maknanya sama, tiap kalimat maksimal 14 kata, kalimat pertama maksimal 8 kata, kalimat terakhir tetap pertanyaan.
Ganti kata atau kiasan berat ini dengan kata sehari-hari: ${berat.join(', ')}. Jangan pakai kiasan berbunga, jangan pakai kata yang butuh dibaca dua kali.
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
  n.kalimat = n.kalimat.map((k) => (typeof k === 'string' ? { teks: k } : k)).filter((k) => k && typeof k.teks === 'string' && k.teks.trim()).slice(0, prof.nama === '3d' ? 12 : 9).map((k) => ({ ...k, teks: k.teks.replace(/\s+/g, ' ').replace(/%/g, ' persen').trim(), tekan: Array.isArray(k.tekan) ? k.tekan : k.tekan ? String(k.tekan).split(/\s*,\s*/) : [] }));
  const hookKata = n.kalimat[0].teks.split(' ');
  if (hookKata.length > 10) { catatan.push('hook dipotong'); }
  if (typeof n.hook === 'string') n.hook = { teks: n.hook, sorot: '' };
  if (!n.hook || !n.hook.teks) n.hook = { teks: n.kalimat[0].teks, sorot: '' };
  const akhir = n.kalimat[n.kalimat.length - 1];
  if (!prof.dialog && prof.penutupPertanyaan !== false && !/\?\s*$/.test(akhir.teks)) { akhir.teks = akhir.teks.replace(/[.!]+$/, '') + '?'; catatan.push('penutup dijadikan pertanyaan'); }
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


/** Pemeriksa cerita pendongeng: ratakan "bagian" menjadi kalimat berurutan (tiap kalimat tahu nomor bagiannya). */
function ratakanCerita(n, prof) {
  const catatan = [];
  const bagian = (Array.isArray(n.bagian) ? n.bagian : []).filter((b) => b && Array.isArray(b.kalimat) && b.kalimat.length);
  if (bagian.length < 4) throw new Error('Cerita kurang dari 4 bagian');
  const kalimat = [];
  bagian.forEach((b, bi) => {
    b.kalimat.map((k) => (typeof k === 'string' ? { teks: k } : k)).filter((k) => k && typeof k.teks === 'string' && k.teks.trim()).forEach((k, ki) => {
      let teks = k.teks.replace(/[“”"«»]/g, '').replace(/\s+/g, ' ').replace(/%/g, ' persen').trim();
      if (!/[.!?…]$/.test(teks)) teks += '.';
      kalimat.push({ teks, bagian: bi, jeda: String(k.jeda || '').toLowerCase().replace(/[\s-]+/g, '_'), tekan: Array.isArray(k.tekan) ? k.tekan : k.tekan ? String(k.tekan).split(/\s*,\s*/) : [], sfx: Array.isArray(k.sfx) ? k.sfx : k.sfx ? [String(k.sfx)] : [], nada: String(k.nada || '').toLowerCase().trim(), aksi: Array.isArray(k.aksi) ? k.aksi : [], arahan: ki === 0 ? (b.adegan && typeof b.adegan === 'object' ? b.adegan : {}) : undefined });
    });
  });
  if (kalimat.length < 8) throw new Error('Cerita terlalu pendek (' + kalimat.length + ' kalimat)');
  if (kalimat.length > 34) { kalimat.length = 34; catatan.push('kalimat dipotong ke 34'); }
  if (prof.visual === 'senter') { require('./kejadian').lengkapiAksi(kalimat); require('./naskah-manual').perkaya(kalimat); } // kejadian dari teks bila penulis tidak menyebutkan (semua jalur naskah)
  n.kalimat = kalimat; delete n.bagian;
  n.tagar = Array.from(new Set([prof.tagarWajib, ...(Array.isArray(n.tagar) ? n.tagar : String(n.tagar || '').split(/[\s,]+/)).filter(Boolean).map((t) => String(t).replace(/^#/, '').replace(/\s+/g, '').toLowerCase())])).slice(0, 8);
  const akh = prof.akhiranJudul.replace(/^\s*\|\s*/, '');
  if (!n.judul) n.judul = 'Cerita malam';
  if (!n.judul.toLowerCase().includes(akh.toLowerCase())) n.judul = n.judul.slice(0, 95 - prof.akhiranJudul.length) + prof.akhiranJudul;
  if (!n.judulSampul) n.judulSampul = n.judul.split('|')[0].trim();
  n.judulSampul = String(n.judulSampul).split(/\s+/).slice(0, 6).join(' ');
  if (!n.caption) n.caption = n.judul;
  const totalKata = kalimat.reduce((a, k) => a + k.teks.split(' ').length, 0);
  if (totalKata < 150) catatan.push('cerita pendek: ' + totalKata + ' kata');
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

/** Profil pendongeng (Bayang/Senter): inti → tulis → periksa → sutradara (hanya membagi adegan, tidak mengubah teks). */
async function buatNaskahPendongeng(prof, topik, setelan = {}, log = console.log) {
  const ide = topik.judul; const kata = prof.targetKata || KATA_CERITA;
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

async function risetPengetahuan3D(topik) {
  const prompt = `Riset faktual untuk topik video pengetahuan: ${topik.judul || topik}.
Gunakan pencarian web. Utamakan sumber primer, universitas, museum, lembaga ilmiah, ensiklopedia tepercaya, atau publikasi ahli.
Kumpulkan 6-8 fakta inti yang benar-benar relevan, penjelasan sebab/proses bila penting, dan satu fakta mengejutkan yang bisa dijadikan humor tanpa mengubah kebenaran.
Bedakan fakta yang mapan dari dugaan atau mitos. Jangan mengarang angka, kutipan, nama, tanggal, atau sumber.
Sertakan nama sumber dan URL yang mendukung tiap kelompok fakta. Jika sumber bertentangan, jelaskan perbedaannya.
Topik tambahan dari pemilik: ${topik.ringkas || topik.cuplikan || '-'}
Kembalikan catatan riset ringkas dalam bahasa Indonesia.`;
  const r = await buatTeks(prompt, { cari: true, suhu: 0.2, maks: 4096 });
  if (!r.teks || r.teks.length < 300) throw new Error('Riset pengetahuan 3D tidak menghasilkan fakta yang cukup');
  return { fakta: r.teks, model: r.model, cara: 'pencarian-web' };
}

function validasiNaskah3D(n, katalog) {
  if (!Array.isArray(n.kalimat) || n.kalimat.length < 8 || n.kalimat.length > 12) throw Error('Naskah 3D harus terdiri dari 8-12 kalimat');
  const jenis = new Set(Object.keys(katalog.entitas || {}));
  const bentuk = new Set(Object.keys(katalog.bentukObjek || {}));
  const ekspresi = new Set(Object.keys(katalog.ekspresiObjek || {}));
  const gerak = new Set(Object.keys(katalog.gerak || {}));
  const kamera = new Set(Object.keys(katalog.gerakKamera || {}));
  const aksi = katalog.aksi || {};
  const sfx = new Set(Object.keys(katalog.sfx || {}));
  const stabil = new Map();
  n.kalimat.forEach((k, i) => {
    if (!k || typeof k.teks !== 'string' || !k.teks.trim()) throw Error('Teks kalimat 3D kosong pada indeks ' + i);
    k.penutur = k.penutur || 'narator';
    if (!['narator', 'objek'].includes(k.penutur)) throw Error('Penutur 3D harus narator atau objek pada kalimat ' + i);
    const d = k.arahan && k.arahan.tigaD;
    if (!d || !Array.isArray(d.entitas) || !d.entitas.length) throw Error('Arahan 3D atau daftar entitas kosong pada kalimat ' + i);
    if (!d.shot) d.shot = i % 4 === 0 ? 'lebar' : i % 3 === 0 ? 'dekat' : 'sedang';
    if (!['lebar', 'sedang', 'dekat'].includes(d.shot)) throw Error('Shot 3D harus lebar, sedang, atau dekat pada kalimat ' + i);
    const lokal = new Map();
    d.entitas.forEach((e) => {
      if (!e.id || !jenis.has(e.jenis)) throw Error('Jenis entitas 3D tidak terdaftar pada kalimat ' + i);
      if (lokal.has(e.id)) throw Error('ID entitas ganda pada kalimat ' + i + ': ' + e.id);
      if (stabil.has(e.id) && stabil.get(e.id) !== e.jenis) throw Error('Jenis entitas berubah antaradegan: ' + e.id);
      stabil.set(e.id, e.jenis); lokal.set(e.id, e);
      if (e.jenis === 'objek' && !bentuk.has(e.bentuk)) throw Error('Bentuk objek tidak terdaftar: ' + String(e.bentuk));
      if (e.jenis !== 'objek' && e.bentuk) throw Error('Bentuk hanya boleh dipakai pada objek');
      if (e.wajah) {
        const exp = typeof e.wajah === 'object' ? (e.wajah.ekspresi || 'netral') : 'netral';
        if (e.jenis !== 'objek' || !ekspresi.has(exp)) throw Error('Ekspresi wajah objek tidak sah: ' + e.id);
      }
      if (e.gerak && !gerak.has(e.gerak)) throw Error('Gerak entitas tidak terdaftar: ' + e.gerak);
      if (e.warna && (e.jenis !== 'objek' || !/^#[0-9a-f]{6}$/i.test(e.warna))) throw Error('Warna objek harus HEX #RRGGBB');
    });
    if (d.kamera && d.kamera.gerak && !kamera.has(d.kamera.gerak)) throw Error('Gerak kamera tidak terdaftar: ' + d.kamera.gerak);
    const kata = k.teks.split(/\s+/).filter(Boolean);
    const peristiwa = d.peristiwa || [];
    if (!Array.isArray(peristiwa)) throw Error('Peristiwa 3D harus berupa array');
    peristiwa.forEach((ev) => {
      const spec = aksi[ev.aksi];
      if (!spec || !lokal.has(ev.subjek)) throw Error('Aksi atau subjek peristiwa tidak sah pada kalimat ' + i);
      if (spec.targetWajib && !ev.target) throw Error('Target wajib untuk aksi ' + ev.aksi);
      if (ev.target && !lokal.has(ev.target)) throw Error('Target peristiwa tidak ditemukan: ' + ev.target);
      if (Array.isArray(spec.subjekJenis) && !spec.subjekJenis.includes(lokal.get(ev.subjek).jenis)) throw Error('Jenis subjek tidak cocok untuk aksi ' + ev.aksi);
      if (!ev.waktu || ev.waktu.kalimat !== i || !Array.isArray(ev.waktu.kata) || ev.waktu.kata.length !== 2) throw Error('Waktu peristiwa harus memakai indeks kata lokal pada kalimat ' + i);
      const [a, b] = ev.waktu.kata;
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < a || b >= kata.length) throw Error('Rentang kata peristiwa tidak sah pada kalimat ' + i);
    });
    (d.sfx || []).forEach((fx) => {
      if (!sfx.has(fx.jenis) || !Array.isArray(fx.kata) || fx.kata.length !== 2) throw Error('SFX tidak sah pada kalimat ' + i);
      const [a, b] = fx.kata;
      if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || b < a || b >= kata.length) throw Error('Rentang kata SFX tidak sah pada kalimat ' + i);
    });
    if (k.penutur === 'objek') {
      const id = k.objekBicara;
      const obj = lokal.get(id);
      if (!obj || obj.jenis !== 'objek' || !obj.wajah || (typeof obj.wajah === 'object' && obj.wajah.aktif === false)) throw Error('Kalimat objek harus menunjuk objek dengan wajah aktif');
      if (!peristiwa.some((ev) => ev.aksi === 'berbicara' && ev.subjek === id)) throw Error('Objek yang berbicara wajib memiliki peristiwa berbicara');
    }
  });
  if (n.kalimat[0].penutur !== 'narator') throw Error('Kalimat pembuka wajib dibawakan narator');
  return n;
}

async function buatNaskah3D(prof, topik, setelan = {}, log = console.log) {
  const katalog = require('../mesin3d/aset.json');
  const target = Number(setelan.targetKata3D || prof.targetKata || 145);
  log('riset fakta pengetahuan…');
  const rs = setelan.riset === false
    ? { fakta: 'Riset web dinonaktifkan. Gunakan hanya fakta mapan yang dapat dipastikan; jangan mengarang angka, nama, atau tanggal.', model: '-', cara: 'nonaktif' }
    : await risetPengetahuan3D(topik);
  const daftarAset = Object.keys(katalog.entitas).join(', ');
  const daftarBentuk = Object.keys(katalog.bentukObjek).join(', ');
  const daftarAksi = Object.keys(katalog.aksi).join(', ');
  const daftarKamera = Object.keys(katalog.gerakKamera).join(', ');
  const daftarSfx = Object.keys(katalog.sfx).join(', ');
  log('menulis tiga pendekatan cerita…');
  const p1 = `Kamu penulis video 3D pengetahuan yang menghibur untuk semua umur.
PROFIL: ${prof.persona}
ARAH HUMOR: ${prof.panduan}
TOPIK: ${topik.judul || topik}
FAKTA RISET:
${rs.fakta}
Buat TIGA pendekatan cerita yang benar-benar berbeda. Jangan gunakan pola definisi ensiklopedia, jangan mulai dengan "Tahukah kamu", dan jangan mengubah fakta menjadi mitos.
Setiap pendekatan 9-11 kalimat, sekitar ${target} kata. Hook harus berupa kejadian/visual yang langsung mengundang rasa ingin tahu. Humor harus lahir dari situasi atau karakter, ramah anak, tidak berupa lelucon tempelan. Narator tetap menjadi pemandu utama; objek boleh menyela pada salah satu pendekatan, tetapi tidak wajib.
Akhir boleh berupa punchline, kejutan fakta, atau pembalikan situasi; tidak harus pertanyaan atau pesan moral.
Kembalikan JSON: {"calon":[{"sudut":"...","kalimat":["..."],"penutur":["narator"],"skor_lucu":8,"alasan":"..."}]}`;
  const cl = await buatTeks(p1, { json: true, suhu: 0.85, maks: 4096 });
  if (!Array.isArray(cl.json && cl.json.calon) || cl.json.calon.length < 3) throw new Error('Penulis 3D tidak menghasilkan tiga pendekatan cerita');
  log('sutradara menyusun adegan dan aksi 3D…');
  const p2 = `Kamu editor kepala dan sutradara profil Pengetahuan 3D Studio V8.
IDENTITAS: ${prof.persona}
ATURAN VISUAL: ${prof.panduan}
TOPIK: ${topik.judul || topik}
FAKTA YANG WAJIB DIJAGA:
${rs.fakta}
TIGA CALON:
${JSON.stringify(cl.json.calon)}
TARGET: ${target} kata, 8-12 kalimat, durasi sasaran ${prof.durasiMin}-${prof.durasiMax} detik.
Pilih konsep paling kuat dan tulis naskah final. Bahasa Indonesia sehari-hari, kalimat ringkas, jelas, tidak puitis, humor situasional. Jangan memakai format "benda menjelaskan definisinya" sebagai pola wajib. Variasikan cara bercerita. Jangan menambah fakta yang tidak ada di riset.
Narator selalu membawakan pembuka. Penutur setiap kalimat hanya "narator" atau "objek". Gunakan "objek" hanya bila karakter objek benar-benar menyela; tidak setiap video harus memiliki dialog. Jika penutur "objek", isi objekBicara dengan ID entitas objek berwajah aktif dan buat aksi "berbicara" untuk ID itu.
SETIAP KALIMAT wajib memiliki arahan.tigaD yang menggambarkan tindakan yang benar-benar sesuai dengan kalimat. Jangan gunakan visual generik yang tidak berhubungan.
KATALOG YANG BOLEH DIPAKAI:
- Entitas: ${daftarAset}
- Bentuk objek: ${daftarBentuk}
- Aksi: ${daftarAksi}
- Gerak kamera: ${daftarKamera}
- SFX: ${daftarSfx}
Aturan kontrak:
1. ID entitas yang sama harus dipakai kembali untuk objek yang sama di adegan lain; jangan ubah jenisnya. ID tidak boleh ganda dalam satu adegan.
2. Entitas objek wajib punya bentuk dari katalog. Warna harus HEX #RRGGBB. Wajah opsional; ekspresi hanya netral/senang/marah/bingung/kaget/sedih.
3. Semua posisi dan rotasi berupa {x,y,z}. Skala angka positif. Gerak entitas hanya dari katalog.
4. Aksi hanya dari katalog. Target wajib bila aksi mensyaratkannya. Waktu aksi memakai indeks kata lokal dalam kalimat itu, mulai dari 0; waktu.kalimat harus sama dengan indeks kalimat dalam daftar.
5. SFX opsional, jangan memenuhi setiap adegan. Waktu SFX memakai indeks kata lokal dalam kalimat yang sama.
6. Kamera gunakan gerak dari katalog; gunakan gerak halus dan jangan goyang tanpa alasan.
7. Setiap adegan punya entitas yang relevan. Aksi harus menghidupkan isi kalimat, bukan sekadar objek bergerak acak.
8. Untuk kalimat penutur objek, objekBicara wajib menunjuk entitas objek berwajah aktif dan ada peristiwa berbicara untuk ID tersebut.
9. Gunakan pencahayaan/latar terang-netral, bukan suasana horor. Pilih suasana musik dari: santai_ironis, upbeat_usil, tegang_lucu, sitkom, datar_dramatis.
10. Jangan mengulang komposisi kamera atau pola cerita pada setiap kalimat.
11. Setiap arahan.tigaD wajib memiliki shot lebar/sedang/dekat. Variasikan jarak shot; jangan memakai jenis yang sama terus-menerus.
14. Pilih lingkungan.lokasi sesuai tempat aksi berlangsung: perpustakaan, meja, atau luar_ruangan. Pertahankan lokasi bila adegan masih di tempat yang sama; ubah hanya saat cerita benar-benar berpindah tempat. Jangan biarkan semua adegan memakai satu latar tanpa alasan.
11. Setiap kalimat harus punya perubahan visual bermakna: aksi karakter/objek yang relevan atau gerak kamera yang jelas; hindari semua tokoh berdiri diam.
12. Perlihatkan proses atau hubungan sebab-akibat yang sedang dijelaskan, bukan sekadar menaruh benda yang disebut di layar.
13. Storyboard akan memotong kalimat panjang menjadi beberapa shot sekitar 3 detik; siapkan komposisi yang tetap terbaca saat framing kamera berubah.
Kembalikan HANYA JSON dengan bentuk:
{"judul":"...","judulSampul":"...","caption":"...","tagar":["..."],"suasana":"santai_ironis","kalimat":[{"teks":"...","penutur":"narator","arahan":{"tigaD":{"shot":"sedang","lingkungan":{"langit":"#d9e1e4","lokasi":"perpustakaan"},"kamera":{"x":0,"y":3,"z":12,"fokusX":0,"fokusY":1,"fokusZ":0,"gerak":"dorong","jarak":0.6},"entitas":[{"id":"objek-utama","jenis":"objek","bentuk":"bola","warna":"#d9a441","wajah":{"aktif":true,"ekspresi":"bingung"},"posisi":{"x":0,"y":0,"z":0},"rotasi":{"x":0,"y":0,"z":0},"skala":1}],"peristiwa":[{"subjek":"objek-utama","aksi":"berbicara","waktu":{"kalimat":0,"kata":[0,2]}}],"sfx":[{"jenis":"pop","kata":[0,1],"vol":0.65,"pan":0}]}}}]}
Gunakan objek wajah hanya bila cocok dengan cerita; tidak wajib.`;
  const sd = await buatTeks(p2, { json: true, suhu: 0.55, maks: 8192 });
  if (!sd.json || !Array.isArray(sd.json.kalimat)) throw new Error('Sutradara 3D tidak mengembalikan daftar kalimat');
  let p = periksa(sd.json, prof);
  p.naskah = validasiNaskah3D(p.naskah, katalog);
  const berat = periksaBahasa(p.naskah);
  if (berat.length) p.catatan.push('Perlu pemeriksaan bahasa 3D: ' + berat.join(', '));
  return { ...p, fakta: rs.fakta, calon: cl.json.calon, model: { riset: rs.model, penulis: cl.model, sutradara: sd.model }, versiPrompt: '3d-v2-ritme-visual', sensitif: /SENSITIF:\s*ya/i.test(rs.fakta) };
}

async function buatNaskah(topik, setelan = {}, log = console.log) {
  const prof = require('./profil').ambil(setelan.profil);
  if (prof.renderer === '3d') return buatNaskah3D(prof, topik, setelan, log);
  if (prof.pendongeng) return buatNaskahPendongeng(prof, topik, setelan, log);
  if (prof.nama !== 'satir') return buatNaskahProfil(prof, topik, setelan, log);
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
  let berat = periksaBahasa(p.naskah);
  if (berat.length) { log('bahasa masih berat (' + berat.join(', ') + '), ditulis ulang sekali…'); p.naskah = await ringankanBahasa(p.naskah, berat, log); p = periksa(p.naskah); berat = periksaBahasa(p.naskah); p.catatan.push(berat.length ? 'bahasa masih berat: ' + berat.join(', ') : 'bahasa diringankan otomatis'); }
  return { ...p, fakta: rs.fakta, calon: cl.calon, model: { riset: rs.model, penulis: cl.model, sutradara: sd.model }, versiPrompt: VERSI_PROMPT, sensitif: /SENSITIF:\s*ya/i.test(rs.fakta) };
}

module.exports = { aturanVisual, buatNaskah, buatNaskah3D, validasiNaskah3D, buatNaskahProfil, buatNaskahPendongeng, tulisCerita, periksaCerita, ratakanCerita, riset, tulisCalon, sutradarai, periksa, periksaBahasa, VERSI_PROMPT };
