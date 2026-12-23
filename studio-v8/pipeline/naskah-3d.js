'use strict';
/**
 * Penulis naskah gaya 3D "Pojok Bersuara": riset fakta -> 3 calon -> pilih + arahkan adegan -> pemeriksa (maksimal satu perbaikan).
 * Pemakaian Gemini teks: topik bank 3 panggilan (calon, penonton+penyunting, sutradara), topik lain 5; tambah 1 bila ada perbaikan.
 */
const { buatTeks } = require('./gemini'); const { hariIni } = require('./naskah'); const { rapikan, benda, KOSAKATA: K, terbilang } = require('../mesin3d/bangun');
const VERSI = '3d-1.2'; const kt = (s) => String(s || '').trim().split(/\s+/).filter(Boolean);

const GAYA = `Kamu penulis video pendek "Pojok Bersuara": benda sehari-hari (atau organ tubuh, hewan) hidup dan membongkar rahasia tentang dirinya kepada pemiliknya ("kamu").
GAYA BAHASA: seperti teman yang ngomel lucu di dapur. Benda bicara sebagai "aku" dan punya perasaan (capek, gengsi, usil, sok penting).
ENTENG DI TELINGA DAN DI OTAK: penonton mendengar SEKALI sambil rebahan, tidak bisa mengulang. Kata yang gampang saja tidak cukup; urutan pikirannya juga harus gampang. Maka:
- SATU video SATU hal. Pilih satu fakta utama; fakta lain dibuang walaupun menarik.
- Tiap kalimat menjawab pertanyaan yang muncul di kepala penonton dari kalimat sebelumnya (kenapa? terus? emang bisa? jadi aku harus gimana?). Kalau kalimat bisa dipindah tempatnya tanpa terasa, berarti belum nyambung.
- Sambung dengan kata orang ngobrol: nah, padahal, soalnya, makanya, jadi, terus, ya udah.
- Kalimat pendek "siapa ngapain", rata-rata 7 kata, paling panjang 12. Jangan memakai kata bentukan panjang (perlindungannya, kebersihanku, menerobos masuk); pakai kata kerja biasa (jaga, bersih, masuk).
- Istilah ilmiah DILARANG. Ganti dengan benda yang dikenal (kutikula jadi "baju tipis"), lalu pakai sebutan yang sama terus sampai akhir; gantinya tidak boleh membuat faktanya salah (tungau bukan kutu: sebut "hewan super kecil").
- Yang tidak kelihatan harus dibuat kelihatan lewat perumpamaan benda, cukup SATU perumpamaan sepanjang video.
SUSUNAN:
- Kalimat 1: sapaan ke kelakuan penonton atau tuduhan yang bikin nengok, maksimal 9 kata. Boleh pertanyaan. Tanpa salam, tanpa "tahukah kamu".
- Kalimat 2: reaksi pendek si benda (contoh: Waduh, jangan!).
- Lalu sebabnya, selangkah demi selangkah, sampai akibatnya jelas.
- Satu kalimat pertanyaan yang mewakili isi kepala penonton (contoh: Terus kalau aku kotor gimana?), langsung dijawab dengan satu saran gampang.
- Kalimat terakhir: celetukan atau pertanyaan lucu yang menyambung ke kalimat 1.
- Lucunya dari watak benda dan kejadian di cerita ini, bukan dari kata gaul atau benda lain yang tidak ada hubungannya. Benda lain hanya disebut bila ikut dalam kejadian.
- Angka paling banyak satu, dan hanya bila bikin kaget serta gampang dibayangkan.
CONTOH MUTU (tiru alur dan rasanya, jangan isinya):
Baru beli telur, terus langsung kamu cuci? Waduh, jangan! Aku ini pakai baju tipis. Nggak kelihatan, tapi ada. Baju itu yang bikin kuman susah masuk. Nah, kalau kamu cuci, bajuku bisa luntur. Padahal kulitku banyak lubang kecilnya. Ya udah, kuman jadi gampang masuk. Terus kalau aku kotor gimana? Gampang. Cuci aku pas mau dimasak aja. Jadi, siapa tadi yang mandiin aku?
FAKTA: hanya dari daftar FAKTA. Jangan menambah angka, penelitian, atau akibat yang tidak tertulis. Jangan membesar-besarkan kepastiannya: kalau FAKTA bilang "dapat" atau "bisa", naskah juga "bisa", bukan "pasti" atau "seluruh". Jangan menakut-nakuti berlebihan, jangan memberi janji sembuh atau nasihat pengobatan. Tanpa merek, tanpa tokoh nyata, tanpa SARA.`;

const PANDUAN = `ARAHAN GAMBAR (wajib untuk tiap kalimat). Gambar harus MEMPERAGAKAN isi kalimatnya, bukan cuma benda yang berdiri bicara.
adegan (pilih satu):
- bicara: tokoh bicara; boleh dengan 1 tamu di sampingnya. - dekat: wajah besar, untuk perasaan atau kalimat penutup.
- keroyok: tokoh dikerumuni banyak makhluk kecil (tamu + jumlah 8-12), untuk "penuh", "banyak", "menumpuk". - banding: dua benda di podium, isi kiri{benda,label}, kanan{benda,label}, menang "kiri"/"kanan".
- angka: angka raksasa, isi angka (contoh "54 MILIAR"). - berdua: tokoh berhadapan dengan 1 tamu yang bereaksi (orang, ibu, anak, nenek, atau benda lain).
- jalan: tokoh berjalan, tamu boleh ikut di belakang. - kejar: tokoh lari dikejar tamu; isi pengejar "aku" bila tokohnya yang mengejar tamu. - jajaran: 2-4 tamu BERBEDA muncul satu per satu di meja, untuk daftar.
- berubah: perubahan yang terlihat jelas, isi jadi{benda lain} atau jadi{kondisi} ("bersih" = awalnya kotor lalu bersih; "berpelindung" = muncul perisai bening di sekeliling tokoh; "luntur" = perisai itu retak lalu hilang). Lapisan pelindung, kulit, email gigi, dan sejenisnya WAJIB diperagakan dengan "berpelindung" atau "luntur". - waktu: jam berputar siang-malam, untuk lama waktu; boleh label. - hujan_benda: benda berjatuhan dari atas. - raksasa: tokoh jadi raksasa di depan orang-orang kecil.
latar: ${K.latar.join(', ')}   (tubuh = bagian dalam tubuh; polos = warna cerah)
emosi: ${K.emosi.join(', ')}
pose: ${K.pose.join(', ')}
kondisi: ${K.kondisi.join(', ')}
benda yang tersedia (HANYA ini untuk benda dan tamu): ${Object.keys(K.benda).join(', ')}
Aturan: minimal 5 jenis adegan berbeda; adegan yang sama tidak berturut-turut; latar 2-4 macam dan masuk akal; emosi berubah mengikuti cerita; boleh emosi2 dan pose2 untuk perubahan di tengah kalimat; label maksimal 2 kata dan hanya bila membantu; tamu harus benda yang benar-benar disebut atau terlibat di kalimat itu; kalimat 1 pakai "bicara" di latar tempat benda itu biasa berada; kalimat yang sangat pendek (1-4 kata) pakai "dekat" atau "bicara".`;

const CONTOH = `{"alur":"kejadian -> sebab -> akibat -> jalan keluar, satu baris","judul":"judul memancing rasa ingin tahu, jujur, maks 60 huruf","judulSampul":"maks 6 kata","benda":"id benda tokoh utama","hook":{"teks":"teks besar di awal video, maks 6 kata, boleh pertanyaan"},"caption":"1-2 kalimat santai yang mengajak menjawab","tagar":["faktaunik","..."],
"kalimat":[{"teks":"...","adegan":"bicara","latar":"dapur","emosi":"jahil","pose":"tunjuk","emosi2":"","pose2":"","tamu":[{"benda":"kuman","jumlah":10,"emosi":"senang"}],"label":"","angka":"","kiri":null,"kanan":null,"menang":"","jadi":null}]}`;

/** Masalah kalimat yang bisa diperiksa tanpa Gemini. */
const { periksaAlir } = require('./naskah');
function periksaTeks(s, fakta, target) {
  s = (s || []).map(String); const m = []; if (s.length < 7) return ['kalimat kurang dari 7'];
  const jml = kt(s.join(' ')).length; if (jml > target + 18) m.push(`terlalu panjang (${jml} kata, batas ${target + 12})`); if (jml < target - 28) m.push(`terlalu pendek (${jml} kata, minimal ${target - 20})`);
  if (kt(s[0]).length > 11) m.push('kalimat 1 terlalu panjang (maks 9 kata)'); if (/^(halo|hai|tahukah|pernahkah|kenalin)/i.test(s[0])) m.push('kalimat 1 tidak boleh salam atau "tahukah"');
  s.forEach((x, i) => { if (kt(x).length > 14) m.push(`kalimat ${i + 1} terlalu panjang (${kt(x).length} kata): pecah jadi dua`); if (/\b(merupakan|sehingga|tersebut|menyebabkan|berfungsi|mengandung zat|oleh karena itu|membuktikan|kepadatan|kaumku|coliform|sebenarnya berpori|menerobos|alami bernama)\b/i.test(x)) m.push(`kalimat ${i + 1} kaku: "${x}"`); if (/\b(menyembuhkan|dijamin|pasti sembuh|obat kanker|mematikan)\b/i.test(x)) m.push(`kalimat ${i + 1} klaim berlebihan`); });
  if (!/\b(aku|ku)\b|\w+ku\b/i.test(s.slice(0, 4).join(' '))) m.push('benda harus bicara sebagai "aku" sejak awal'); m.push(...periksaAlir(s));
  // angka: tiap angka di naskah harus ada di fakta (angka atau tulisan katanya)
  s.forEach((x, i) => (x.match(/\d[\d.,]*/g) || []).map((v) => v.replace(/[.,]$/, '')).forEach((v) => { if (!angkaSah(v, fakta)) m.push(`kalimat ${i + 1}: angka ${v} tidak ada di FAKTA`); }));
  return m;
}
const angkaSah = (v, fakta) => { const f = ' ' + String(fakta).toLowerCase().replace(/(\d)[.](\d{3})/g, '$1$2') + ' ', a = String(v).replace(/[.](?=\d{3})/g, ''), t = terbilang(Number(a)); return new RegExp('(?<![\\d,.])' + a.replace(',', '[,.]') + '(?![\\d])').test(f) || (t && f.includes(' ' + t + ' ')); };
/** Masalah arahan gambar. */
function periksaArahan(n, fakta) {
  const m = []; (n.kalimat || []).forEach((k, i) => (String(k.angka || '').match(/\d[\d.,]*/g) || []).forEach((v) => { if (!angkaSah(v.replace(/[.,]$/, ''), fakta)) m.push(`kalimat ${i + 1}: angka di layar ${v} tidak ada di FAKTA`); }));
  const j = new Set((n.kalimat || []).map((k) => k.adegan)); if (j.size < 4) m.push(`adegan kurang beragam (${j.size} jenis, minimal 5)`); return m;
}
const periksa = (n, fakta, target) => periksaTeks((n.kalimat || []).map((k) => k.teks), fakta, target).concat(periksaArahan(n, fakta));
/** Topik bank memakai fakta bank (sudah diperiksa). Topik lain (ide baru, ketikan pemilik): fakta disarikan HANYA dari teks Wikipedia. */
async function riset(topik, ide, log) {
  if (ide && ide.fakta) return { fakta: ide.fakta, cara: 'bank' };
  const r = await buatTeks(`Topik video pengetahuan: ${topik.judul}\n${topik.ringkas || ''}\nTulis frasa pencarian Wikipedia untuk memeriksa topik ini: 2 frasa bahasa Indonesia dan 3 frasa bahasa Inggris (nama benda, zat, proses, atau peristiwanya; 1-4 kata, bukan kalimat).\nJawab JSON: {"id":["..."],"en":["..."]}`, { json: true, suhu: 0.2, maks: 1024 });
  const ruj = await require('./rujukan').ambil(r.json || {}); log('rujukan: ' + ruj.map((x) => `${x.judul} (${x.bahasa})`).join(', '));
  const f = await buatTeks(`Topik video pengetahuan: ${topik.judul}\n\nBACAAN:\n${ruj.map((x) => `## ${x.judul}\n${x.teks}`).join('\n\n')}\n\nTulis 5-8 FAKTA singkat bahasa Indonesia sehari-hari yang menjawab topik: apa, kenapa bisa begitu, angka penting beserta satuannya, saran praktis yang aman. HANYA yang didukung BACAAN; yang tidak ada di BACAAN jangan ditulis. Kalau BACAAN tidak mendukung topiknya atau topiknya ternyata keliru, isi "cocok": false.\nJawab JSON: {"cocok":true,"fakta":["..."]}`, { json: true, suhu: 0.2, maks: 3072 });
  const j = f.json || {}, isi = [].concat(j.fakta || []).map(String).filter((x) => x.length > 15); if (j.cocok === false || isi.length < 3) throw new Error('Topik ini tidak didukung rujukan yang ditemukan. Coba judul lain yang lebih jelas.');
  return { fakta: isi.map((x) => '- ' + x).join('\n'), cara: 'wikipedia', model: f.model, sumber: ruj.map((x) => `${x.judul} (${x.bahasa}.wikipedia.org)`) };
}
async function buatNaskah3D(prof, topik, setelan = {}, log = console.log) {
  const bank = require('./ide-3d'), ide = bank.find((x) => x.id === topik.ideId || x.judul === topik.judul), target = Number(setelan.targetKata3d) || prof.targetKata || 95;
  log('mencari dan memeriksa fakta…'); const r0 = await riset(topik, ide, log);
  const dasar = `TOPIK: ${topik.judul}\n${ide || topik.benda ? 'TOKOH UTAMA: ' + (ide || topik).benda : 'TOKOH UTAMA: pilih dari ' + Object.keys(K.benda).join(', ')}\nFAKTA:\n${r0.fakta}\n`, cat = [];
  // 1. tiga calon
  log('menulis 3 calon cerita…'); const r1 = await buatTeks(`${GAYA}\n\n${dasar}\nTulis 3 CALON naskah (${target - 15}-${target + 5} kata, 10-13 kalimat pendek), masing-masing dengan watak benda dan perumpamaan yang BERBEDA. Beri skor 1-10 yang jujur untuk gampang diikuti dan kelucuan.\nJawab JSON: {"calon":[{"watak":"...","kalimat":["..."],"skor":7}]}`, { json: true, suhu: 1.0, maks: 8192 });
  const calon = ((r1.json && r1.json.calon) || []).filter((c) => Array.isArray(c.kalimat) && c.kalimat.length > 5); if (!calon.length) throw new Error('Penulis 3D tidak menghasilkan calon naskah');
  // 2. didengarkan sebagai penonton, lalu kalimat yang bikin mikir diganti
  log('mendengarkan sebagai penonton dan merapikan…'); const baca = (isi, tugas) => `Kamu penonton biasa, lulusan SMP, rebahan sambil menggulir video. Kamu mendengar SEKALI dan tidak mau mikir.\n\n${isi}\n\n${tugas}\n\nATURAN PENULIS yang tetap berlaku:\n${GAYA}\n\n${dasar}`;
  const r2 = await buatTeks(baca(calon.map((c, i) => `#${i + 1} (${c.watak})\n${c.kalimat.map((x, z) => `${z + 1}. ${x}`).join('\n')}`).join('\n\n'), `TUGAS:\n1. Dengarkan tiap calon kalimat demi kalimat. Catat kalimat yang membuatmu berhenti sebentar: "siapa yang dimaksud?", "terus kenapa?", "apa hubungannya?", atau harus diurai dulu.\n2. Pilih calon yang PALING gampang diikuti dan paling lucu.\n3. Tulis versi final: kalimat yang bikin mikir diganti atau dibuang, sambungannya dirapikan, ${target - 15}-${target + 5} kata, 10-13 kalimat. Isinya tetap cocok dengan FAKTA.\n4. Ceritakan ulang versi final dalam satu kalimat, seolah kamu memberi tahu temanmu.\nJawab JSON: {"mikir":[{"calon":1,"kalimat":"...","sebab":"..."}],"pilih":1,"final":["..."],"ceritaUlang":"..."}`), { json: true, suhu: 0.6, maks: 8192 });
  let fin = ((r2.json || {}).final || []).map((x) => String(x || '').replace(/\s+/g, ' ').trim()).filter(Boolean); if (fin.length < 7) fin = calon.slice().sort((a, b) => (b.skor || 0) - (a.skor || 0))[0].kalimat.map(String);
  let ms = periksaTeks(fin, r0.fakta, target);
  if (ms.length) { log('memperbaiki: ' + ms.join('; ').slice(0, 200)); try { const r3 = await buatTeks(baca(fin.map((x, z) => `${z + 1}. ${x}`).join('\n'), `TUGAS: betulkan MASALAH berikut, kalimat lain biarkan sama.\n- ${ms.join('\n- ')}\nJawab JSON: {"final":["..."]}`), { json: true, suhu: 0.4, maks: 4096 }); const b = ((r3.json || {}).final || []).map((x) => String(x || '').trim()).filter(Boolean), m2 = periksaTeks(b, r0.fakta, target); if (b.length >= 7 && m2.length < ms.length) { cat.push('diperbaiki: ' + ms.join('; ')); fin = b; ms = m2; } } catch (e) { cat.push('perbaikan gagal: ' + String(e.message).slice(0, 80)); } }
  // angka karangan tidak boleh lolos sama sekali
  if (ms.some((x) => /angka .* tidak ada di FAKTA/.test(x))) throw new Error('Naskah 3D memuat angka yang tidak ada di fakta: ' + ms.filter((x) => /FAKTA/.test(x)).join('; '));
  fin = fin.slice(0, 14);
  // 3. arahan gambar; kalimatnya dikunci
  log('mengarahkan adegan…'); const minta = `Kamu sutradara animasi 3D video pendek "Pojok Bersuara". Tokohnya benda yang hidup.\n\n${dasar}\nNASKAH FINAL (JANGAN diubah satu kata pun, jumlahnya tetap ${fin.length}):\n${fin.map((x, z) => `${z + 1}. ${x}`).join('\n')}\n\n${PANDUAN}\n\nJawab HANYA JSON dengan bentuk persis (satu isi "kalimat" untuk tiap kalimat naskah, urut):\n${CONTOH}`;
  let n = null, rs = null; for (let c = 0; c < 2 && !n; c++) { rs = await buatTeks(minta, { json: true, suhu: c ? 0.4 : 0.7, maks: 8192 }); const q = rs.json || {}; if (Array.isArray(q.kalimat) && q.kalimat.length === fin.length) n = q; else if (c && Array.isArray(q.kalimat) && q.kalimat.length > 4) { n = q; cat.push(`arahan ${q.kalimat.length} dari ${fin.length} kalimat, sisanya bawaan`); } } if (!n) throw new Error('Sutradara 3D mengembalikan arahan tidak lengkap');
  n.kalimat = fin.map((teks, i) => ({ ...(n.kalimat[i] || { adegan: 'bicara' }), teks })); periksaArahan(n, r0.fakta).forEach((x) => { ms.push(x); const g = /^kalimat (\d+): angka di layar/.exec(x); if (g) { n.kalimat[g[1] - 1].angka = ''; n.kalimat[g[1] - 1].adegan = 'bicara'; } });
  const tk = (ide || topik).benda; if (tk && benda(n.benda) !== tk) n.benda = tk; n.kalimat = n.kalimat.map((k) => ({ ...k, teks: String(k.teks).replace(/\s+/g, ' ').replace(/%/g, ' persen').trim() })); cat.push(...rapikan(n), ...ms.map((x) => 'sisa: ' + x));
  n.tagar = [...new Set([prof.tagarWajib, ...[].concat(n.tagar || [])].map((t) => String(t).replace(/^#/, '').replace(/\s+/g, '').toLowerCase()).filter(Boolean))].slice(0, 8); n.judul = String(n.judul || topik.judul).slice(0, 95 - prof.akhiranJudul.length); if (!n.judul.includes(prof.akhiranJudul.trim())) n.judul += prof.akhiranJudul; n.caption = n.caption || n.judul; n.judulSampul = n.judulSampul || (n.hook && n.hook.teks) || n.judul; if (!n.hook || !n.hook.teks) n.hook = { teks: n.judulSampul }; n.suasana = prof.suasana;
  return { naskah: n, catatan: cat, fakta: r0.fakta, caraFakta: r0.cara, sumber: r0.sumber, calon, dengar: { mikir: (r2.json || {}).mikir || [], ceritaUlang: (r2.json || {}).ceritaUlang || '' }, model: { penulis: r1.model, penyunting: r2.model, sutradara: rs.model }, versiPrompt: VERSI, sensitif: false, profil: prof.nama };
}
module.exports = { buatNaskah3D, periksa, periksaTeks, periksaArahan, VERSI };
