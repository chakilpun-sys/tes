'use strict';
/**
 * Studio v8 — mesin3d/film/penutur.js (node): siapa saja yang boleh berucap di episode KHUSUS, dengan suara dan nama di layarnya. Episode biasa tidak memakai berkas ini.
 * Suara tetap per tokoh/benda, jadi sama di semua episode khusus. Mengganti suara cukup di sini.
 *   Pencerita utama (naskah.pencerita) selalu memakai suara pencerita yang dipilih pemilik, benda apa pun itu; suara di BENDA dipakai bila benda itu berucap sebagai benda KEDUA dan seterusnya.
 *   Ibu, Bapak, Karin, Kakak, Adik, Nenek, Kakek: suaranya di pipeline/suara-rumah.js (TOKOH, NAIK), sama dengan episode biasa.
 * naik = suara dinaikkan sekian (cara yang sama dengan suara anak). watak = arahan untuk mesin suara. chip = tulisan dan warna label di atas subtitle.
 * SEMUA suara di BENDA dan ORANG di bawah masih USULAN (dipilih dari tinggi suara contohnya, 28 Des 2026) dan perlu didengar pemilik.
 */
const BENDA = {
  kulkas: { nama: 'Kulkas', suara: 'Algieba', watak: 'a big old refrigerator, unhurried deep voice, calm and a little smug', chip: ['KULKAS', '#4E7E8C'] },
  tv: { nama: 'TV', suara: 'Rasalgethi', watak: 'an old television, talks like a pompous news anchor', chip: ['TV', '#45506B'] },
  jam: { nama: 'Jam dinding', suara: 'Iapetus', watak: 'a fussy wall clock, crisp and precise, always counting', chip: ['JAM DINDING', '#8A6A2F'] },
  kipas: { nama: 'Kipas angin', suara: 'Puck', watak: 'a restless electric fan, breezy and chatty', chip: ['KIPAS ANGIN', '#3C86A8'] },
  sandal: { nama: 'Sandal', suara: 'Despina', watak: 'a worn-out flip-flop, cheeky and streetwise', chip: ['SANDAL', '#3B8C7E'] },
  motor: { nama: 'Motor', suara: 'Fenrir', watak: 'an old motorbike, loud and proud, a bit rough', chip: ['MOTOR', '#A8452F'] },
  tas: { nama: 'Tas sekolah', suara: 'Zephyr', watak: 'a school backpack, bright and eager, slightly out of breath', chip: ['TAS SEKOLAH', '#6A4FA3'] },
  celengan: { nama: 'Celengan', suara: 'Umbriel', watak: 'a clay piggy bank, relaxed and secretive about money', chip: ['CELENGAN', '#B5483A'] },
  magicom: { nama: 'Magic com', suara: 'Sulafat', watak: 'a rice cooker, warm and motherly, steaming with gossip', chip: ['MAGIC COM', '#B0655A'] },
  sapu: { nama: 'Sapu', suara: 'Vindemiatrix', watak: 'a broom, gentle, tired, long-suffering', chip: ['SAPU', '#94702F'] },
  bantal: { nama: 'Bantal', suara: 'Enceladus', watak: 'a pillow, breathy and sleepy, whispering secrets', chip: ['BANTAL', '#A05A7C'] },
  hp: { nama: 'Ponsel', suara: 'Laomedeia', watak: 'a mobile phone, upbeat and always in a hurry', chip: ['PONSEL', '#4A5AA0'] },
  lemari: { nama: 'Lemari', suara: 'Alnilam', watak: 'a heavy wooden wardrobe, firm, slow and dignified', chip: ['LEMARI', '#8B5A33'] },
  kaleng: { nama: 'Kaleng biskuit', suara: 'Achird', watak: 'a biscuit tin, friendly host, mischievous', chip: ['KALENG BISKUIT', '#B07A1E'] },
  toples: { nama: 'Toples', suara: 'Erinome', watak: 'a glass cookie jar, clear and proper, easily offended', chip: ['TOPLES', '#A8642A'] },
  kok: { nama: 'Kok', suara: 'Orus', naik: 1.12, watak: 'a shuttlecock, light, dizzy and quick', chip: ['KOK', '#5C7F9C'] },
  anting: { nama: 'Anting', suara: 'Callirrhoe', watak: 'a small gold earring, soft and nosy', chip: ['ANTING', '#A8842A'] },
  garam: { nama: 'Garam', suara: 'Zubenelgenubi', watak: 'a jar of salt, dry humour, very casual', chip: ['GARAM', '#5E7480'] },
  angkot: { nama: 'Angkot', suara: 'Schedar', watak: 'a public minivan, even-tempered, seen it all', chip: ['ANGKOT', '#2F7FA8'] },
  mobil: { nama: 'Mobil', suara: 'Orus', watak: 'a family car, firm and responsible', chip: ['MOBIL', '#5A6472'] }
};
/** tokoh yang belum punya suara di episode biasa; labelnya sudah ada di panggung.js */
const ORANG = {
  burt: { nama: 'Bu RT', suara: 'Pulcherrima', watak: 'an Indonesian neighbourhood leader, a confident woman in her fifties, friendly but firm' },
  buguru: { nama: 'Bu Guru', suara: 'Aoede', watak: 'a young Indonesian kindergarten teacher, patient and cheerful' },
  warung: { nama: 'Bu Warung', suara: 'Autonoe', watak: 'an Indonesian shopkeeper, a chatty woman in her forties' },
  kurir: { nama: 'Kurir', suara: 'Sadaltager', watak: 'a young Indonesian delivery man, polite and in a hurry' },
  teman: { nama: 'Teman', suara: 'Erinome', naik: 1.16, watak: 'an Indonesian child about six, curious and light-voiced' }
};
const KELUARGA = { ibu: 'Ibu', bapak: 'Bapak', kakak: 'Kakak', karin: 'Karin', adik: 'Adik', nenek: 'Nenek', kakek: 'Kakek' };
/** Kakak sudah punya suara, tetapi belum punya nada sendiri */
const WATAK_KAKAK = 'an Indonesian young woman about nineteen, laid-back and slightly bored';
const namaPenutur = (s) => KELUARGA[s] || (ORANG[s] || BENDA[s] || {}).nama || String(s);
const bendaUtama = (n) => n.pencerita || 'kulkas';
/** siapa yang mengucapkan kalimat ini: '' = pencerita utama. Nama pencerita utama yang ditulis di `siapa` dianggap sama dengan kosong */
const penuturKalimat = (n, k) => (!k.siapa || k.siapa === bendaUtama(n) ? '' : k.siapa);
/** semua yang berucap, urut kemunculan, pencerita utama ditulis dengan nama bendanya */
const berucap = (n) => [...new Set(n.kalimat.map((k) => penuturKalimat(n, k) || bendaUtama(n)))];
module.exports = { BENDA, ORANG, KELUARGA, WATAK_KAKAK, namaPenutur, bendaUtama, penuturKalimat, berucap };
