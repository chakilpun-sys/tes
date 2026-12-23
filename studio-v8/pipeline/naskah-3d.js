'use strict';
/**
 * Penulis naskah gaya 3D "Pojok Bersuara": riset fakta -> 3 calon -> pilih + arahkan adegan -> pemeriksa (maksimal satu perbaikan).
 * Pemakaian Gemini teks: topik bank 2 panggilan, topik lain 4; tambah 1 bila ada perbaikan.
 */
const { buatTeks } = require('./gemini'); const { hariIni } = require('./naskah'); const { rapikan, benda, KOSAKATA: K, terbilang } = require('../mesin3d/bangun');
const VERSI = '3d-1.1'; const kt = (s) => String(s || '').trim().split(/\s+/).filter(Boolean);

const GAYA = `Kamu penulis video pendek "Pojok Bersuara": benda sehari-hari (atau organ tubuh, hewan) hidup dan membongkar rahasia tentang dirinya kepada pemiliknya ("kamu").
GAYA BAHASA: obrolan santai Indonesia, akrab, jenaka, gampang dicerna anak SD sampai orang tua. Benda bicara sebagai "aku" dan punya perasaan (sombong, capek, tersinggung, usil).
- Kalimat 1: pengakuan atau tuduhan yang langsung bikin kaget, maksimal 9 kata. Tanpa salam, tanpa "tahukah kamu", tanpa perkenalan.
- Kalimat 2: siapa aku + kenapa itu menyangkut kamu.
- Tengah: jelaskan SEBABNYA seperti cerita, satu hal per kalimat, pakai perumpamaan benda sehari-hari. Istilah ilmiah boleh satu saja dan langsung dijelaskan.
- Satu kejutan baru di tengah supaya penonton tidak pergi.
- Menjelang akhir: satu saran yang bisa dilakukan hari ini.
- Kalimat terakhir: pertanyaan atau ancaman lucu dari benda yang menyambung ke kalimat 1.
- Tiap kalimat maksimal 15 kata. Hindari kata kaku (merupakan, sehingga, tersebut, dapat menyebabkan, berfungsi, survei membuktikan, kepadatan, kaumku). Nama ilmiah bakteri, zat, atau lembaga tidak perlu disebut; ganti dengan arti sehari-hari ("kuman yang biasanya ada di kotoran").
- Angka maksimal dua dalam satu video, dan langsung dibandingkan dengan hal yang bisa dibayangkan bila FAKTA memungkinkan.
- Ada minimal dua kalimat yang benar-benar lucu karena watak bendanya (gengsi, capek, merasa paling berjasa), bukan karena kata gaul. Lucunya harus tentang kejadian di cerita ini juga.
ALUR: satu rantai sebab-akibat yang bisa diceritakan ulang anak SD: kejadian -> sebabnya -> akibatnya -> jalan keluarnya. Tiap kalimat harus menyambung ke kalimat sebelumnya (tes: bisa disambung dengan "karena itu" atau "tetapi"). Kalimat yang kalau dibuang ceritanya tidak berubah = buang.
Benda lain hanya boleh disebut bila memang ikut dalam kejadian atau jadi perumpamaan yang menjelaskan sebabnya. DILARANG membandingkan atau iri pada benda yang tidak ada hubungannya (contoh jelek: telur iri pada tomat atau pisang).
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
Aturan: minimal 5 jenis adegan berbeda; adegan yang sama tidak berturut-turut; latar 2-4 macam dan masuk akal; emosi berubah mengikuti cerita; boleh emosi2 dan pose2 untuk perubahan di tengah kalimat; label maksimal 2 kata dan hanya bila membantu; tamu harus benda yang benar-benar disebut atau terlibat di kalimat itu; kalimat 1 pakai "bicara" di latar tempat benda itu biasa berada.`;

const CONTOH = `{"alur":"kejadian -> sebab -> akibat -> jalan keluar, satu baris","judul":"judul memancing rasa ingin tahu, jujur, maks 60 huruf","judulSampul":"maks 6 kata","benda":"id benda tokoh utama","hook":{"teks":"teks besar di awal video, maks 6 kata, boleh pertanyaan"},"caption":"1-2 kalimat santai yang mengajak menjawab","tagar":["faktaunik","..."],
"kalimat":[{"teks":"...","adegan":"bicara","latar":"dapur","emosi":"jahil","pose":"tunjuk","emosi2":"","pose2":"","tamu":[{"benda":"kuman","jumlah":10,"emosi":"senang"}],"label":"","angka":"","kiri":null,"kanan":null,"menang":"","jadi":null}]}`;

/** Masalah yang bisa diperiksa tanpa Gemini. */
function periksa(n, fakta, target) {
  const m = []; const s = (n.kalimat || []).map((k) => String(k.teks || '')); if (s.length < 6) return ['kalimat kurang dari 6'];
  const jml = kt(s.join(' ')).length; if (jml > target + 18) m.push(`terlalu panjang (${jml} kata, batas ${target + 12})`); if (jml < target - 25) m.push(`terlalu pendek (${jml} kata, minimal ${target - 15})`);
  if (kt(s[0]).length > 11) m.push('kalimat 1 terlalu panjang (maks 9 kata)'); if (/^(halo|hai|tahukah|pernahkah|kenalin)/i.test(s[0])) m.push('kalimat 1 tidak boleh salam atau "tahukah"');
  s.forEach((x, i) => { if (kt(x).length > 18) m.push(`kalimat ${i + 1} terlalu panjang (${kt(x).length} kata)`); if (/\b(merupakan|sehingga|tersebut|menyebabkan|berfungsi|mengandung zat|oleh karena itu|membuktikan|kepadatan|kaumku|coliform)\b/i.test(x)) m.push(`kalimat ${i + 1} kaku: "${x}"`); if (/\b(menyembuhkan|dijamin|pasti sembuh|obat kanker|mematikan)\b/i.test(x)) m.push(`kalimat ${i + 1} klaim berlebihan`); });
  if (!/\b(aku|ku)\b|\w+ku\b/i.test(s.slice(0, 3).join(' '))) m.push('benda harus bicara sebagai "aku" sejak awal');
  // angka: tiap angka di naskah harus ada di fakta (angka atau tulisan katanya)
  const f = ' ' + String(fakta).toLowerCase().replace(/(\d)[.](\d{3})/g, '$1$2') + ' '; const adaF = (v) => { const a = String(v).replace(/[.](?=\d{3})/g, ''); const t = terbilang(Number(a)); return new RegExp('(?<![\\d,.])' + a.replace(',', '[,.]') + '(?![\\d])').test(f) || (t && f.includes(' ' + t + ' ')); };
  s.forEach((x, i) => (x.match(/\d[\d.,]*/g) || []).map((v) => v.replace(/[.,]$/, '')).forEach((v) => { if (!adaF(v)) m.push(`kalimat ${i + 1}: angka ${v} tidak ada di FAKTA`); }));
  (n.kalimat || []).forEach((k, i) => (String(k.angka || '').match(/\d[\d.,]*/g) || []).forEach((v) => { if (!adaF(v.replace(/[.,]$/, ''))) m.push(`kalimat ${i + 1}: angka di layar ${v} tidak ada di FAKTA`); }));
  const j = new Set((n.kalimat || []).map((k) => k.adegan)); if (j.size < 4) m.push(`adegan kurang beragam (${j.size} jenis, minimal 5)`);
  return m;
}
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
  log('menulis 3 calon cerita…'); const awal = `${GAYA}\n\nTOPIK: ${topik.judul}\n${ide || topik.benda ? 'TOKOH UTAMA: ' + (ide || topik).benda : 'TOKOH UTAMA: pilih dari ' + Object.keys(K.benda).join(', ')}\nFAKTA:\n${r0.fakta}\n`;
  const r1 = await buatTeks(`${awal}\nTulis 3 CALON naskah (${target - 12}-${target + 8} kata, 8-10 kalimat), masing-masing dengan watak benda dan alur yang BERBEDA. Beri skor 1-10 yang jujur untuk rasa ingin tahu dan kelucuan.\nJawab JSON: {"calon":[{"watak":"...","kalimat":["..."],"skor":7}]}`, { json: true, suhu: 1.0, maks: 8192 });
  const calon = ((r1.json && r1.json.calon) || []).filter((c) => Array.isArray(c.kalimat) && c.kalimat.length > 4); if (!calon.length) throw new Error('Penulis 3D tidak menghasilkan calon naskah');
  log('memilih yang terbaik dan mengarahkan adegan…'); const minta = (x) => `${awal}\n${PANDUAN}\n\n${x}\nJawab HANYA JSON dengan bentuk persis:\n${CONTOH}`;
  const r2 = await buatTeks(minta(`CALON:\n${calon.map((c, i) => `#${i + 1} (${c.watak}, skor ${c.skor})\n${c.kalimat.join('\n')}`).join('\n\n')}\n\nTUGAS: pilih calon terbaik (boleh menggabung kalimat terbaik), rapikan supaya ${target - 12}-${target + 8} kata dan enak diucapkan, cocokkan setiap pernyataan dengan FAKTA, lalu isi arahan gambar tiap kalimat.`), { json: true, suhu: 0.7, maks: 8192 });
  let n = r2.json || {}; if (!Array.isArray(n.kalimat) || n.kalimat.length < 6) throw new Error('Sutradara 3D mengembalikan naskah tidak lengkap'); let ms = periksa(n, r0.fakta, target); const cat = [];
  if (ms.length) { log('memperbaiki: ' + ms.join('; ').slice(0, 160)); try { const r3 = await buatTeks(minta(`NASKAH SAAT INI:\n${JSON.stringify(n)}\n\nMASALAH yang harus diperbaiki (ubah seperlunya, sisanya biarkan):\n- ${ms.join('\n- ')}`), { json: true, suhu: 0.5, maks: 8192 }); const b = r3.json || {}; if (Array.isArray(b.kalimat) && b.kalimat.length >= 6) { const m2 = periksa(b, r0.fakta, target); if (m2.length < ms.length || !m2.length) { cat.push('diperbaiki: ' + ms.join('; ')); n = b; ms = m2; } } } catch (e) { cat.push('perbaikan gagal: ' + String(e.message).slice(0, 80)); } }
  // angka karangan tidak boleh lolos sama sekali
  if (ms.some((x) => /angka .* tidak ada di FAKTA/.test(x))) throw new Error('Naskah 3D memuat angka yang tidak ada di fakta: ' + ms.filter((x) => /FAKTA/.test(x)).join('; '));
  const tk = (ide || topik).benda; if (tk && benda(n.benda) !== tk) n.benda = tk; n.kalimat = n.kalimat.slice(0, 11).map((k) => ({ ...k, teks: String(k.teks).replace(/\s+/g, ' ').replace(/%/g, ' persen').trim() })); cat.push(...rapikan(n), ...ms.map((x) => 'sisa: ' + x));
  n.tagar = [...new Set([prof.tagarWajib, ...[].concat(n.tagar || [])].map((t) => String(t).replace(/^#/, '').replace(/\s+/g, '').toLowerCase()).filter(Boolean))].slice(0, 8); n.judul = String(n.judul || topik.judul).slice(0, 95 - prof.akhiranJudul.length); if (!n.judul.includes(prof.akhiranJudul.trim())) n.judul += prof.akhiranJudul; n.caption = n.caption || n.judul; n.judulSampul = n.judulSampul || (n.hook && n.hook.teks) || n.judul; if (!n.hook || !n.hook.teks) n.hook = { teks: n.judulSampul }; n.suasana = prof.suasana;
  return { naskah: n, catatan: cat, fakta: r0.fakta, caraFakta: r0.cara, sumber: r0.sumber, calon, model: { penulis: r1.model, sutradara: r2.model }, versiPrompt: VERSI, sensitif: false, profil: prof.nama };
}
module.exports = { buatNaskah3D, periksa, VERSI };
