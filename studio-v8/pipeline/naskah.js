/**
 * Studio v8 — pipeline/naskah.js
 * Penulis naskah satir + sutradara adegan. Tiga langkah (semua Gemini gratis):
 *  1) riset: rangkum fakta terbaru (Google Search grounding bila tersedia, cadangan: cuplikan RSS)
 *  2) penulis: 3 calon naskah dengan sudut pandang berbeda
 *  3) editor-sutradara: pilih yang terlucu, rapikan, tulis arahan adegan per kalimat
 */
'use strict';
const { buatTeks } = require('./gemini');

const VERSI_PROMPT = 'v8.1';

const PERSONA = `Kamu adalah penulis utama akun video pendek satir "Setengah Sadar" (@kabarsetengahsadar), dengan sajian "kabar satir".
Gaya: komedi satir dan ironi tentang isu yang sedang ramai di Indonesia. Nada santai, cerdas, menyindir dengan datar.
ATURAN WAJIB:
- Fakta harus benar. Lucunya datang dari sudut pandang, ironi, perbandingan absurd, dan logika yang dibalik, BUKAN dari mengarang fakta.
- Jangan pernah mengarang kutipan atas nama orang nyata. Kutipan rekaan hanya boleh diucapkan tokoh generik: "seorang pejabat (fiktif)", "pihak terkait", "netizen", "warga".
- Sasaran sindiran: kebijakan, kekuasaan, birokrasi, absurditas keadaan, kebiasaan kolektif. BUKAN korban, BUKAN anak, BUKAN suku/agama/ras, BUKAN fisik seseorang.
- Untuk isu sensitif (korban, bencana, kekerasan): jangan bercanda soal korban; sindir respons, penanganan, atau janji pihak berwenang dengan hormat.
- Bahasa Indonesia santai sehari-hari, sapa penonton dengan "kamu". Tanpa emoji. Kalimat pendek (maksimal 14 kata).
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
async function tulisCalon(topik, fakta, setelan = {}) {
  const kata = setelan.targetKata || 80;
  const prompt = `${PERSONA}

TOPIK: ${topik.judul}
FAKTA (sumber kebenaran, jangan menambah fakta baru):
${fakta}

Tulis 3 CALON naskah narasi video pendek (target ${kata - 10}-${kata + 10} kata per naskah, 6-8 kalimat) dengan 3 sudut lucu BERBEDA, misalnya:
(a) logika dibalik / ironi resmi, (b) sudut pandang rakyat kecil yang pasrah tapi tajam, (c) perbandingan absurd atau "kalau ini terjadi di hidupmu".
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
async function sutradarai(topik, fakta, calon, setelan = {}) {
  const prompt = `${PERSONA}

${PANDUAN_ADEGAN}

TOPIK: ${topik.judul}
FAKTA:
${fakta}

CALON NASKAH:
${calon.map((c, i) => `#${i + 1} (${c.sudut}, skor ${c.skor_lucu}):\n${(c.kalimat || []).join(' ')}`).join('\n\n')}

TUGASMU sebagai editor kepala dan sutradara:
1. Pilih calon TERLUCU yang tetap akurat (boleh ambil kalimat terbaik dari calon lain).
2. Rapikan: hook maks 8 kata, tiap kalimat maks 14 kata, total ${(setelan.targetKata || 80) - 10}-${(setelan.targetKata || 80) + 8} kata, 6-8 kalimat, kalimat terakhir pertanyaan yang menyambung ke hook. Buang kata yang tidak lucu dan tidak perlu.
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
  if (!prof.dialog && !/\?\s*$/.test(akhir.teks)) { akhir.teks = akhir.teks.replace(/[.!]+$/, '') + '?'; catatan.push('penutup dijadikan pertanyaan'); }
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
      kalimat.push({ teks, bagian: bi, tekan: Array.isArray(k.tekan) ? k.tekan : k.tekan ? String(k.tekan).split(/\s*,\s*/) : [], sfx: Array.isArray(k.sfx) ? k.sfx : k.sfx ? [String(k.sfx)] : [], arahan: ki === 0 ? (b.adegan && typeof b.adegan === 'object' ? b.adegan : {}) : undefined });
    });
  });
  if (kalimat.length < 8) throw new Error('Cerita terlalu pendek (' + kalimat.length + ' kalimat)');
  if (kalimat.length > 30) { kalimat.length = 30; catatan.push('kalimat dipotong ke 30'); }
  n.kalimat = kalimat; delete n.bagian;
  n.tagar = Array.from(new Set([prof.tagarWajib, ...(Array.isArray(n.tagar) ? n.tagar : String(n.tagar || '').split(/[\s,]+/)).filter(Boolean).map((t) => String(t).replace(/^#/, '').replace(/\s+/g, '').toLowerCase())])).slice(0, 8);
  const akh = prof.akhiranJudul.replace(/^\s*\|\s*/, '');
  if (!n.judul) n.judul = 'Cerita malam';
  if (!n.judul.toLowerCase().includes(akh.toLowerCase())) n.judul = n.judul.slice(0, 95 - prof.akhiranJudul.length) + prof.akhiranJudul;
  if (!n.judulSampul) n.judulSampul = n.judul.split('|')[0].trim();
  n.judulSampul = String(n.judulSampul).split(/\s+/).slice(0, 6).join(' ');
  if (!n.caption) n.caption = n.judul;
  const totalKata = kalimat.reduce((a, k) => a + k.teks.split(' ').length, 0);
  if (totalKata < 120) catatan.push('cerita pendek: ' + totalKata + ' kata');
  return { naskah: n, catatan, totalKata };
}

/** Profil pendongeng (Bayang): cerita utuh satu narator. Dua panggilan teks: dua calon cerita, lalu editor + sutradara. */
async function buatNaskahPendongeng(prof, topik, setelan = {}, log = console.log) {
  const ide = topik.judul; const kata = prof.targetKata || 190;
  log('menulis 2 calon cerita (' + prof.label + ')…');
  const p1 = `${prof.persona}

IDE CERITA: ${ide}
${topik.ringkas ? 'CATATAN: ' + topik.ringkas : ''}

Tulis 2 CALON cerita utuh dengan sudut berbeda (target ${kata - 25}-${kata + 25} kata, 14-20 kalimat). Setiap cerita punya: situasi awal yang konkret, satu aturan atau tanda yang tidak beres, eskalasi dalam tiga tahap, titik terseram, lalu penutup yang menggantung atau berbalik.
Beri skor_seram (1-10) jujur dan alasan singkat.
Jawab JSON: {"calon":[{"judul":"...","kalimat":["...","..."],"skor_seram":7,"alasan":"..."}]}`;
  const r1 = await buatTeks(p1, { json: true, suhu: 1.0, maks: 8192 });
  const calon = (r1.json && r1.json.calon) || [];
  if (!calon.length) throw new Error('Penulis tidak menghasilkan calon cerita');
  log('editor & sutradara memilih dan menyusun adegan…');
  const p2 = `${prof.persona}

${prof.panduan}

IDE CERITA: ${ide}

CALON CERITA:
${calon.map((c, i) => `#${i + 1} (${c.judul}, skor ${c.skor_seram}):\n${(c.kalimat || []).join(' ')}`).join('\n\n')}

TUGASMU sebagai editor kepala dan sutradara:
1. Pilih calon yang paling menyeramkan dan paling utuh (boleh mengambil kalimat terbaik dari calon lain). Pertajam: detail indra, aturan yang jelas, akhir yang membekas. Total ${kata - 25}-${kata + 25} kata, 14-20 kalimat, tiap kalimat maksimal 18 kata.
2. Bagi cerita menjadi 7-10 "bagian" (1-3 kalimat per bagian), tiap bagian satu adegan gambar.
3. Susun arahan adegan, bunyiLatar, dan sfx sesuai panduan.
Jawab HANYA JSON dengan bentuk persis seperti ini:
${prof.contohJson}`;
  const r2 = await buatTeks(p2, { json: true, suhu: 0.7, maks: 8192 });
  const n = r2.json || {};
  const p = ratakanCerita(n, prof);
  return { ...p, fakta: 'Ide cerita: ' + ide, calon, model: { penulis: r1.model, sutradara: r2.model }, versiPrompt: VERSI_PROMPT + '-' + prof.nama, sensitif: false, profil: prof.nama };
}

async function buatNaskah(topik, setelan = {}, log = console.log) {
  const prof = require('./profil').ambil(setelan.profil);
  if (prof.pendongeng) return buatNaskahPendongeng(prof, topik, setelan, log);
  if (prof.nama !== 'satir') return buatNaskahProfil(prof, topik, setelan, log);
  // hemat kuota: riset terpisah (Google Search) hanya bila diminta di setelan; bawaan memakai cuplikan berita
  let rs;
  if (setelan.riset === true) { log('riset fakta…'); rs = await riset(topik); }
  else rs = { fakta: faktaDariCuplikan(topik), model: '-', cara: 'cuplikan' };
  log('menulis 3 calon naskah…');
  const cl = await tulisCalon(topik, rs.fakta, setelan);
  log('editor & sutradara memilih yang terlucu…');
  const sd = await sutradarai(topik, rs.fakta, cl.calon, setelan);
  const p = periksa(sd.naskah);
  return { ...p, fakta: rs.fakta, calon: cl.calon, model: { riset: rs.model, penulis: cl.model, sutradara: sd.model }, versiPrompt: VERSI_PROMPT, sensitif: /SENSITIF:\s*ya/i.test(rs.fakta) };
}

module.exports = { buatNaskah, buatNaskahProfil, buatNaskahPendongeng, ratakanCerita, riset, tulisCalon, sutradarai, periksa, VERSI_PROMPT };
