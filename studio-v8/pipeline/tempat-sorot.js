'use strict';
/**
 * Tempat tiap kalimat Sorot Misteri, supaya kasur, kamar, dan gorden rumah tidak muncul di cerita kantor, sekolah, bus, atau warung.
 *   lacak(kalimat, ops)       -> per kalimat { utama, boleh, sebut } ; utama = kelompok tempat aku berada ('' = tidak diketahui, semua gambar boleh)
 *   salahTempat(p, i, kal, L) -> alasan kartu gambar itu salah tempat ('' = boleh)
 *   latar(minta, i, kal, ops, siapa) -> nama tempat untuk latar orang (kunci TEMPAT di gambar-sorot.js, atau 'netral' dan 'jalan')
 * Tempat diteruskan dari kalimat sebelumnya sampai ada kata yang memindahkan AKU. Ucapan, isi pesan, dan orang lain tidak memindahkannya
 * ("Ibu menelepon dari dapur" = aku masih di kantor). ops: { tempat, tempatKal: [tempat per kalimat dari pemilik] }.
 */
const KELOMPOK = { kamar: 'rumah', ruang_makan: 'rumah', dapur: 'rumah', lorong: 'rumah', lorong_gelap: 'rumah', lorong_kos: 'rumah', kamar_mandi: 'rumah', tangga: 'rumah', halaman: 'rumah', kantor: 'kantor', mobil: 'mobil', jalan: 'jalan' };
const NAMA = { rumah: 'rumah', kantor: 'kantor', mobil: 'dalam mobil', bus: 'kendaraan umum', sekolah: 'sekolah atau kampus', rumah_sakit: 'rumah sakit', warung: 'warung atau toko', jalan: 'jalan atau luar ruangan' };
const polos = (t) => String(t).replace(/^[A-Z]{3,12}\s*:\s*/, ''), berlabel = (t) => /^[A-Z]{3,12}\s*:/.test(String(t));

// ---------------------------------------------------------------- membaca tempat dari kalimat
const KATA = [
  ['rumah_sakit', /\b(rumah sakit|klinik|puskesmas|[iu]gd|bangsal|(ruang|kamar) (rawat|pasien|tunggu|jenazah|operasi)\w*)\b/g],
  ['warung', /\b(warung(ku|nya)?|toko(ku|nya)?|minimarket|swalayan|pasar|restoran|rumah makan|kafe|kedai)\b/g],
  ['sekolah', /\b(sekolah(ku|nya|an)?|kampus(ku|nya)?|(ruang|di|ke|dalam) kelas(ku|nya)?|kelasku|perpustakaan|laboratorium)\b/g],
  ['kantor', /\b(kantor(ku|nya)?|lembur(an)?|meja kerja(ku|nya)?|ruang rapat)\b/g],
  ['bus', /\b(bus|bis|angkot|kereta|krl|halte|terminal|stasiun|peron)\b/g],
  ['mobil', /\b((di|ke|dalam|naik|masuk|keluar) mobil(ku|nya)?|mobilku|menyetir|setir|spion|sabuk pengaman|(kursi|bangku) (belakang|sopir))\b/g],
  ['jalan', /\b((di|ke|lewat|melewati|menyusuri|pinggir|tengah|ujung|sepanjang) (jalan|gang)(an|ku|nya)?|jalan raya|trotoar|perempatan|jembatan|hutan|kuburan|makam|sawah|kebun|naik (motor|ojek)|narik ojek|pos ronda)\b/g],
  ['rumah', /\b(rumah(?! (sakit|makan)\b)(ku|nya|mu)?|kamar(?! (mandi|rawat|pasien|jenazah|operasi|kecil)\b)(ku|nya|mu)?|kos(an|ku|nya)?|kontrakan(ku|nya)?|dapur(ku|nya)?|ruang (tamu|tengah|makan|keluarga)|teras(ku|nya)?|(pintu )?pagar(ku|nya)?|kasur(ku|nya)?|ranjang(ku|nya)?|meja makan|asrama|hotel|penginapan|vila|loteng)\b/g],
  ['pulang', /\bpulang\b/g]
];
/** "Teman kantor", "seragam sekolah", "kunci rumah": keterangan benda atau orang, bukan tempat. */
const HIASAN = /\b(teman|orang|rekan|anak|seragam|tas|tugas|urusan|laptop|baju|kunci|alamat|foto|nomor|grup|uang|acara|sewa|jam|sepatu) (kantor|sekolah|kelas|rumah|kampus|kos|kontrakan|toko|pulang)(ku|nya|mu)?\b/g;
/** Sesudah kata ini yang diceritakan adalah perkataan atau isi pesan, sampai ceritanya sendiri dilanjutkan. */
const UCAP = /\b((ku|di|men|ber|me)?(bilang|jawab|tanya|cerita|kata|pesan|kirim|telepon|kabari)(nya|ku|kan)?|nanya|menanya\w*|menjawab|mengirim\w*|menelepon\w*|menyapa|isinya|tulisnya|bunyinya|mengaku)\b.*?(?=[,.;] (terus|lalu|jadi|tapi|habis itu|akhirnya|makanya|padahal aku)\b|$)/g;
const AKU = /\b(aku|saya|kami|kita)\b|\bku(?!rsi|nci|cing|at\b|lit|lkas|ning|bur|rang|rus|e\b|liah|mpul|tu\b|no\b)[a-z]{3,}/;
const LAIN = /\b(dia|mereka|beliau|seseorang|ada yang|orang (itu|lain)|tetangga\w*|satpam|bos(ku)?|dosen(ku)?|guru(ku)?|(teman|adik|kakak|kak|mbak|ibu|bapak|ayah|suami|istri|anak|nenek|kakek|paman|om|tante|bibi)(ku|nya|mu)?)\b/;
const KELUARGA = /\b(adik|kakak|ibu|bapak|ayah|suami|istri|anak|nenek|kakek)(ku|nya)?\b/i, RUMAHAN = /\b(rumah|kamar|kasur|dapur|pintu|jendela|gorden|tangga|pagar|teras|tidur)(ku|nya)?\b/i;
/** Belum terjadi atau tidak terjadi: "mau pulang", "belum sampai rumah", "tidak ada di kantor". */
const BATAL = /\b((mau|belum|sebelum|ingin|pengin|batal|harusnya|seharusnya|jangan|ingat|teringat|tidak|tak|bukan|disuruh|menyuruh) (\w+ ){0,2}|(jam|waktu) )$/;
/** Tempat yang disebut satu kalimat, berurutan: [{ g, aku, dari }]. */
function baca(t) {
  if (berlabel(t)) return []; const s = polos(t).toLowerCase().replace(/"[^"]*"/g, ' ').replace(HIASAN, ' ').replace(UCAP, ' '), hasil = []; let aku = true;
  for (const k of s.split(/[,.;:!?]+\s*| (?=(?:dan|tapi|terus|lalu|karena|soalnya|padahal|waktu|sambil|sementara) )/)) {
    if (AKU.test(k)) aku = true; else if (LAIN.test(k)) aku = false; const M = [];
    for (const [g, re] of KATA) for (const m of k.matchAll(re)) if (!M.some((x) => m.index < x.b && m.index + m[0].length > x.a)) M.push({ g, a: m.index, b: m.index + m[0].length, kata: m[0] });
    M.sort((x, y) => x.a - y.a).forEach((m) => { const depan = k.slice(0, m.a); if (BATAL.test(depan)) return; hasil.push({ g: m.g, kata: m.kata, aku: aku || /ku$/.test(m.kata), dari: /\bdari (\w+ )?$/.test(depan), sampai: /\b(sampai|tiba|masuk)\b/.test(depan) }); });
  }
  return hasil;
}
function lacak(kalimat, ops = {}) {
  const semua = kalimat.map(polos).join(' '), motor = /\b(ojek|motor\w*|helm\w*)\b/i.test(semua) && !/\bmobil/i.test(semua); let kini = KELOMPOK[ops.tempat] || '', kunci = '';
  const L = kalimat.map((t, i) => {
    const tk = ops.tempatKal && KELOMPOK[ops.tempatKal[i]]; if (tk) { kini = tk; kunci = ops.tempatKal[i]; return { utama: tk, boleh: [tk], sebut: [tk], kunci }; }
    const M = baca(t).map((m) => (motor && m.g === 'mobil' ? { ...m, g: 'jalan' } : m)), sebut = []; let ke = ''; const kendaraan = M.some((m) => /^(mobil|bus)$/.test(m.g) && !m.dari) || (/^(mobil|bus)$/.test(kini) && !M.some((m) => m.g === 'rumah' && m.sampai));
    for (const m of M) {
      if (m.g === 'pulang') { if (kendaraan || /\bpulang (naik|lewat)\b/i.test(t)) continue; m.g = 'rumah'; } if (m.g === 'jalan' && kendaraan) continue; /* masih di jalan, di dalam kendaraan */
      if (m.g === 'rumah' && kini === 'rumah_sakit' && /^kamar(nya)?$/.test(m.kata)) continue; /* kamar di rumah sakit */ if (m.dari && m.g === 'rumah' && kini && kini !== 'rumah') continue; /* kabar atau telepon dari rumah */
      sebut.push(m.g); if ((m.aku && !m.dari) || !kini || (m.g === 'rumah_sakit' && /\b(dirawat|opname|operasi|jaga|menjaga|menunggui?)\b/i.test(t))) ke = m.g; /* yang sakit orang lain, ceritanya tetap di rumah sakit */
    }
    if (ke) { kini = ke; kunci = ''; } return { utama: kini, boleh: [...new Set([kini, ...sebut])], sebut, ...(kunci && !sebut.length ? { kunci } : {}) }; /* ruangan dari pemilik berlaku sampai ceritanya berpindah */
  });
  // Pembuka yang belum menyebut tempat ikut tempat yang disebut tepat sesudahnya ("Teman sekelasku pendiam. Di kelas, dia ..."), kecuali tentang keluarga di rumah atau aku baru pindah ke situ.
  const p = L.findIndex((l) => l.sebut.length); if (p > 0 && p < 3 && L[p].utama !== L[0].utama && !/\b(ke|pergi|berangkat|sampai|tiba|terus|pulang)\b/i.test(kalimat[p])) for (let j = 0; j < p; j++) if (!KELUARGA.test(kalimat[j]) && !RUMAHAN.test(kalimat[j])) L[j] = { ...L[p], sebut: [] };
  return L;
}

// ---------------------------------------------------------------- kartu gambar dan tempatnya
const KASUR = /\b(kasur\w*|ranjang\w*|tidur(nya|ku|an)?|kamar(?! mandi)\w*|bantal\w*|selimut\w*|berbaring|rebahan)\b/i;
/** Kartu bergambar kasur, kamar, atau rumah -> kata di kalimat itu yang membolehkannya di tempat lain. */
const RUMAH = {
  berbaring: KASUR, kujaga: KASUR, selimut: KASUR, aku_berbaring: KASUR, di_telingaku: KASUR, kasur_sebelah: KASUR, turun_kasur: KASUR, di_samping_kasur: KASUR, kasur_kosong: KASUR, tidur_berjejer: /\b(tikar|berjejer|kasur\w*|tidur\w*)\b/i, sofa: /\b(sofa|kasur\w*|tidur)\b/i, setrika: /setrika/i,
  duduk_di_teras: /\b(teras\w*|depan rumah)\b/i, kursi_di_halaman: /\b(teras\w*|halaman\w*)\b/i, motor_di_pagar: /\b(pagar\w*|depan rumah|motor\w*|ojek|helm\w*|klakson\w*)\b/i, pagar_kosong: /\b(pagar\w*|depan rumah)\b/i, peluk_adik: /\bpeluk|memeluk/i, foto: /\bfoto\w*|bingkai/i
};
/** Kartu yang bendanya ada di mana saja (pintu, tangga, dapur kantor). Di luar rumah hanya dipakai bila bendanya disebut di kalimat itu atau sebelumnya, dan digambar tanpa barang rumah (opsi polos). */
const PINTU = /\b(\w*pintu\w*|gagang\w*|\w*kunci\w*)\b/i, LUWES = {
  pintu: PINTU, di_pintu: PINTU, sosok_di_pintu: PINTU, mengintip: PINTU, bawah_pintu: PINTU, lubang_kunci: PINTU, jendela: /\b(jendela\w*|gorden\w*|tirai\w*|kaca)\b/i, tangga: /\btangga\w*|lantai (atas|bawah|dua)/i, kamar_mandi: /kamar (mandi|kecil)|toilet|\bwc\b|keran|wastafel/i, pintu_kamar_mandi: /kamar (mandi|kecil)|toilet|\bwc\b/i, pintu_kos: /\bkos\w*/i,
  masak: /\b(dapur|masak\w*|memasak|goreng\w*|menggoreng|kompor|wajan|merebus)\b/i, dapur_gelap: /\b(dapur\w*|keran|kulkas)\b/i, lampu_padam: /lampu|padam|listrik/i, meja_makan: /\b(piring\w*|nasi\w*|makan\w*|lauk\w*)\b/i, kursi: /\bkursi\w*/i, punggung_makan: /\b(makan\w*|punggung\w*)\b/i, peluk_ibu: /peluk/i, gendong: /gendong/i, tangan_di_leher: /gendong|leher|peluk/i, genggam: /tangan|genggam|pegang|jari/i
};
const LUAR = { kantor: ['kantor', /\b(kantor\w*|lembur\w*|kerja\w*|komputer\w*|mengetik|laptop\w*|layar\w*)\b/i], sekat_meja: ['kantor', /\b(kantor\w*|lembur\w*|sekat\w*|kubikel)\b/i], menyetir: ['mobil', /\b(mobil\w*|menyetir\w*|setir|spion|sabuk|sopir|jalan\w*|pulang\w*|taksi)\b/i], spion: ['mobil', /\bspion/i], kursi_belakang: ['mobil', /\b(sabuk|bangku|(kursi|di) belakang)\b/i], jalan_malam: ['mobil', /\b(jalan\w*|mobil\w*|hujan|lampu\w*|kabut)\b/i] };
/** Benda yang tidak ada di dalam kendaraan dan di jalan. */
const BUKAN_KENDARAAN = /^(pintu|di_pintu|sosok_di_pintu|mengintip|bawah_pintu|lubang_kunci|jendela|tangga|kamar_mandi|pintu_kamar_mandi|pintu_kos|masak|dapur_gelap|meja_makan|kursi|punggung_makan)$/;
const TOILET = LUWES.kamar_mandi, LORONG = /\b(lorong\w*|koridor\w*|selasar)\b/i;
/** Kalimat ini, atau sebelumnya, menyebut bendanya. */
const disebut = (re, i, kal) => re.test(polos(kal[i])) || (i > 0 && re.test(polos(kal[i - 1])));
/** Tempat berlatar rumah yang wajar ada di gedung lain: toilet, tangga, lorong. */
const adaDiGedung = (tp, t) => (tp === 'kamar_mandi' ? TOILET.test(t) : tp === 'tangga' ? LUWES.tangga.test(t) : /^lorong/.test(tp) && LORONG.test(t));
function salahTempat(p, i, kal, L) {
  const l = L && L[i]; if (!l || !l.utama) return ''; const t = polos(kal[i]), di = `padahal ceritanya di ${NAMA[l.utama]}`;
  if (LUAR[p.kartu]) { const [g, re] = LUAR[p.kartu]; return l.boleh.includes(g) || (g === 'mobil' && l.utama === 'bus' && p.kartu !== 'menyetir') || re.test(t) ? '' : `${p.kartu} bergambar ${NAMA[g]}, ${di}`; }
  if (p.kartu === 'jam' && /^(jalan|mobil|bus)$/.test(l.utama)) return `jam dinding, ${di}`; if (l.boleh.includes('rumah')) return '';
  if (RUMAH[p.kartu]) return RUMAH[p.kartu].test(t) && !(RUMAH[p.kartu] === KASUR && l.sebut.length) ? '' : `${p.kartu} bergambar rumah, ${di}`; /* "tidur di bus" tetap di bus */
  if (/^(mobil|bus|jalan)$/.test(l.utama) && (BUKAN_KENDARAAN.test(p.kartu) || (p.kartu === 'lampu_padam' && l.utama === 'jalan'))) return `${p.kartu} bergambar rumah, ${di}`;
  if (LUWES[p.kartu]) return disebut(LUWES[p.kartu], i, kal) ? '' : `${p.kartu} bergambar rumah, ${di}`;
  if (l.utama === 'mobil' && /^(orang|sosok|berdua)$/.test(p.kartu)) return `${p.kartu} berdiri, ${di}`; return '';
}
/** Digambar tanpa jendela bergorden, foto keluarga, dan barang rumah lain. */
const umum = (l) => !!(l && l.utama && !l.boleh.includes('rumah'));
/** Ruangan di rumah yang terakhir disebut (hanya bila tempat utama ceritanya bukan rumah). */
const RUANG = [['dapur', /\bdapur/i], ['halaman', /\b(teras|halaman|pagar|depan rumah)/i], ['ruang_makan', /\b(ruang (tamu|tengah|makan)|meja makan)/i], ['kamar', /\b(kamar(?! mandi)|kasur)/i]];
function latar(minta, i, kal, ops, siapa) {
  const L = ops.L || [], l = L[i] || { utama: '', boleh: [], sebut: [] }, t = polos(kal[i]), g = siapa && siapa !== 'aku' && l.sebut.length && !l.sebut.includes(l.utama) ? l.sebut[l.sebut.length - 1] : l.utama; /* "Ibu sendirian di rumah" sewaktu aku di jalan: Ibu digambar di rumah */ if (l.kunci) return l.kunci; if (!l.utama) return minta || ops.tempat || 'kamar';
  if (minta && KELOMPOK[minta] && (l.boleh.includes(KELOMPOK[minta]) || adaDiGedung(minta, t))) return minta;
  if (g !== 'rumah') return { kantor: 'kantor', mobil: 'mobil', jalan: 'jalan' }[g] || 'netral'; if (KELOMPOK[ops.tempat] === 'rumah') return ops.tempat;
  for (let j = i; j >= 0 && (j === i || L[j].utama === 'rumah'); j--) for (const [tp, re] of RUANG) if (re.test(polos(kal[j]))) return tp; return 'kamar';
}
module.exports = { lacak, baca, salahTempat, latar, umum, KELOMPOK, NAMA, KASUR };
