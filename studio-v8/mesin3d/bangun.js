'use strict';
/**
 * Studio v8 — mesin3d/bangun.js: naskah 3D + waktu suara -> story.json untuk mesin3d/pentas.js.
 * Juga PEMERIKSA arahan: benda, latar, emosi, pose, dan jenis adegan yang tidak dikenal diganti yang paling dekat, bukan menggagalkan video.
 * Munculnya tamu, label, dan angka disamakan dengan saat katanya diucapkan.
 */
const K = require('./kosakata.json');
const pola = Object.fromEntries(Object.entries(K.benda).map(([k, v]) => [k, new RegExp('(?<![a-z])(' + v + ')(nya|mu|ku)?(?![a-z])', 'i')]));
const bersih = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const SAMA = { bakteri: 'kuman', virus: 'kuman', manusia: 'orang', pria: 'orang', wanita: 'ibu', perempuan: 'ibu', smartphone: 'hp', koin: 'uang', air: 'tetes_air', gelas_air: 'gelas', botol: 'botol_plastik', plastik: 'botol_plastik', daging: 'ayam_goreng', mie: 'mi', bohlam: 'lampu', alarm: 'jam', jam_weker: 'jam', paru_paru: 'paru', bakso: 'mi', perut: 'lambung', mata: 'kacamata' };
/** nama bebas dari Gemini -> id benda yang ada, atau '' */
function benda(n) { const s = bersih(n).replace(/ /g, '_'); if (!s) return ''; if (K.benda[s]) return s; if (SAMA[s]) return SAMA[s]; const f = Object.keys(pola).find((k) => pola[k].test(bersih(n))); return f || ''; }
const pilih = (v, d, b) => { const s = bersih(v).replace(/ /g, '_'); return d.includes(s) ? s : b; };
const ANGKA = /\d|(?<![a-z])(ratus|ribu|juta|miliar|triliun|persen)(?![a-z])/i;
const SFX = { bicara: 'pop', dekat: 'tekan', keroyok: 'boing', banding: 'stempel', angka: 'ding', berdua: 'pop', jalan: 'whoosh', kejar: 'whoosh', jajaran: 'pop', berubah: 'jatuh', waktu: 'klik', hujan_benda: 'pop', raksasa: 'tekan' };

/** Rapikan arahan naskah (dipakai juga sebelum suara dibuat, supaya masalah ketahuan awal). Mengembalikan catatan. */
function rapikan(n) {
  const cat = []; const utama = benda(n.benda) || benda((n.kalimat[0] || {}).pelaku) || Object.keys(pola).find((k) => pola[k].test(n.kalimat.map((x) => x.teks).join(' '))) || 'buku'; if (utama !== n.benda) cat.push(`tokoh "${n.benda}" -> ${utama}`); n.benda = utama;
  let latarLalu = ''; const pakai = {};
  n.kalimat.forEach((k, i) => {
    const a = Object.assign({}, k.arahan || {}, k); delete a.arahan; const t = bersih(k.teks); let j = pilih(a.adegan, K.jenis, '');
    const tamu = [].concat(a.tamu || []).map((q) => (typeof q === 'string' ? { benda: q } : q || {})).map((q) => ({ ...q, benda: benda(q.benda) })).filter((q) => q.benda && !(q.benda === utama && !(q.jumlah > 1))).slice(0, 4);
    // tamu yang disebut di kalimat tetapi lupa diarahkan
    if (!tamu.length && ['keroyok', 'berdua', 'jajaran', 'kejar', 'hujan_benda', 'raksasa'].includes(j)) { const d = Object.keys(pola).filter((b) => b !== utama && pola[b].test(t)); if (d.length) tamu.push(...d.slice(0, j === 'jajaran' ? 4 : 1).map((b) => ({ benda: b }))); else if (['berdua', 'raksasa'].includes(j)) tamu.push({ benda: 'orang' }); else { cat.push(`k${i + 1}: ${j} tanpa tamu -> bicara`); j = 'bicara'; } }
    if (j === 'banding') { a.kiri = a.kiri && benda(a.kiri.benda) ? { ...a.kiri, benda: benda(a.kiri.benda) } : null; a.kanan = a.kanan && benda(a.kanan.benda) ? { ...a.kanan, benda: benda(a.kanan.benda) } : null; if (!a.kiri || !a.kanan) { cat.push(`k${i + 1}: banding tidak lengkap -> bicara`); j = 'bicara'; } }
    if (j === 'angka' && !a.angka) { const m = String(k.teks).match(/\d[\d.,]*(\s*(ratus|ribu|juta|miliar|triliun|persen|kali|jam|hari|menit|tahun|liter|gram))*/i); if (m) a.angka = m[0].trim(); else { cat.push(`k${i + 1}: angka kosong -> bicara`); j = 'bicara'; } }
    if (typeof a.jadi === 'string') a.jadi = K.kondisi.includes(a.jadi) ? { kondisi: a.jadi } : { benda: a.jadi }; // model kadang menulis jadi:"bersih"
    if (['bicara', 'dekat'].includes(j) && a.jadi && ['berpelindung', 'luntur'].includes(a.jadi.kondisi)) j = 'berubah';
    if (j === 'jajaran' && tamu.length === 1 && !(tamu[0].jumlah > 1)) j = 'berdua'; // satu benda saja bukan jajaran
    if (j === 'berubah') { const o = a.jadi || {}; a.jadi = { ...o, benda: benda(o.benda) || undefined, kondisi: K.kondisi.includes(o.kondisi) ? o.kondisi : undefined }; if (a.jadi.benda === utama) a.jadi.benda = undefined; if (!a.jadi.benda && !a.jadi.kondisi) { cat.push(`k${i + 1}: berubah tanpa hasil -> bicara`); j = 'bicara'; } }
    if (!j) j = ANGKA.test(k.teks) ? 'bicara' : tamu.length ? 'berdua' : 'bicara';
    // variasi: jenis yang sama paling banyak dua kali berturut-turut tidak boleh; yang ketiga dan seterusnya diganti
    const lalu = i ? n.kalimat[i - 1].adegan : ''; if (j === lalu) { const g = j === 'bicara' ? 'dekat' : tamu.length ? (j === 'berdua' ? 'bicara' : 'berdua') : 'bicara'; cat.push(`k${i + 1}: ${j} berulang -> ${g}`); j = g; } if (j === 'dekat' && i === 0) j = 'bicara'; pakai[j] = (pakai[j] || 0) + 1;
    let l = pilih(a.latar, K.latar, latarLalu || 'polos'); latarLalu = l;
    const batas = (s, m) => String(s || '').replace(/[^\p{L}\p{N}\s%.,?!+-]/gu, '').trim().split(/\s+/).slice(0, m).join(' ');
    k.adegan = j; k.arahan = { latar: l, malam: !!a.malam, emosi: pilih(a.emosi, K.emosi, 'netral'), pose: pilih(a.pose, K.pose, 'jelaskan'), emosi2: a.emosi2 ? pilih(a.emosi2, K.emosi, undefined) : undefined, pose2: a.pose2 ? pilih(a.pose2, K.pose, undefined) : undefined, kondisi: K.kondisi.includes(a.kondisi) ? a.kondisi : undefined, tamu: tamu.map((q) => ({ benda: q.benda, jumlah: Number(q.jumlah) || undefined, emosi: pilih(q.emosi, K.emosi, undefined), pose: q.pose ? pilih(q.pose, K.pose, undefined) : undefined, kondisi: K.kondisi.includes(q.kondisi) ? q.kondisi : undefined })), label: batas(a.label, 3) || undefined, angka: a.angka ? batas(a.angka, 3) : undefined, kiri: a.kiri || undefined, kanan: a.kanan || undefined, menang: ['kiri', 'kanan'].includes(a.menang) ? a.menang : undefined, jadi: a.jadi || undefined, pengejar: j === 'kejar' && (a.pengejar === 'aku' || /\b(kukejar|aku (kejar|mengejar|memburu)|kuburu)\b/i.test(k.teks)) ? 'aku' : undefined };
  });
  return cat;
}
/** 54 -> 'lima puluh empat' (dipakai mencocokkan angka di layar dengan angka yang diucapkan) */
function terbilang(n) { const s = ['nol', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas']; if (!Number.isFinite(n) || n < 0 || n > 999999) return ''; if (n < 12) return s[n]; if (n < 20) return s[n - 10] + ' belas'; const b = (v, k, se) => ((v === 1 && se) ? 'se' + k : terbilang(v) + ' ' + k); const p = n < 100 ? [10, 'puluh'] : n < 1000 ? [100, 'ratus', 1] : [1000, 'ribu', 1]; return (b(Math.floor(n / p[0]), p[1], p[2]) + (n % p[0] ? ' ' + terbilang(n % p[0]) : '')).trim(); }
/** saat kata pertama yang cocok diucapkan (detik), atau null */
function saatKata(kata, uji, akhir) { const ur = kata.map((_, i) => i); if (akhir) ur.reverse(); for (const i of ur) for (let p = 3; p >= 1; p--) { const s = bersih(kata.slice(i, i + p).map((w) => w.w).join(' ')); if (s && uji(s)) return kata[i].mulai; } return null; }

function bangun(naskah, waktu, opsi = {}) {
  rapikan(naskah); const kal = naskah.kalimat, ekor = 0.9, durasi = Math.round((waktu.durasi + ekor) * 30) / 30, adegan = [], sfx = []; const benih = opsi.benih || 0;
  const mulai = kal.map((_, i) => (i ? Math.max(0, waktu.kalimat[i].mulai - 0.12) : 0)); let awan = 0;
  // kalimat sangat pendek ("Gampang.") tidak diberi adegan sendiri: kilatan di bawah 1 detik bikin pusing. Ia menumpang adegan sebelumnya.
  // adegan yang butuh waktu (perisai, banding, jajaran, ...) tetapi kalimatnya pendek boleh memakai kalimat biasa sesudahnya.
  const habis = (i) => (i + 1 < kal.length ? mulai[i + 1] : durasi), RUMIT = { berubah: 2, banding: 2.2, jajaran: 2.2, keroyok: 1.7, waktu: 1.9, angka: 1.6, kejar: 1.6, hujan_benda: 1.7, raksasa: 1.6 }, grup = [];
  kal.forEach((k, i) => { const z = grup[grup.length - 1]; if (z && (habis(i) - mulai[i] < 0.95 || (RUMIT[kal[z.i].adegan] && z.s - mulai[z.i] < RUMIT[kal[z.i].adegan] && ['bicara', 'dekat'].includes(k.adegan)))) { z.isi.push(i); z.s = habis(i); } else grup.push({ i, isi: [i], s: habis(i) }); });
  grup.forEach(({ i, isi, s }) => {
    const k = kal[i], a = k.arahan, kt = waktu.kata.filter((w) => isi.includes(w.kalimat)), m = mulai[i]; if (RUMIT[k.adegan] && s - m < 1.3) k.adegan = 'bicara'; const q = { mulai: m, selesai: s, jenis: k.adegan, templat: k.adegan, data: { latar: a.latar }, latar: a.latar, malam: a.malam, benih: benih + i, tukar: (benih + i) % 2, pelaku: { benda: naskah.benda, emosi: a.emosi, pose: a.pose, emosi2: a.emosi2, pose2: a.pose2, kondisi: a.kondisi }, label: a.label, angka: a.angka, kiri: a.kiri, kanan: a.kanan, menang: a.menang, pengejar: a.pengejar, jadi: a.jadi && { ...a.jadi } };
    q.tamu = a.tamu.map((t) => { const w = saatKata(kt, (x) => pola[t.benda].test(x)); return { ...t, muncul: w != null ? Math.min(Math.max(m, w - 0.15), m + Math.min(k.adegan === 'berdua' ? 0.45 : 1.2, (s - m) * 0.35)) : undefined }; }); // menunggu kata terlalu lama membuat layar kosong: paling lambat sepertiga adegan
    if (q.jenis === 'dekat' && q.tamu.length) q.jenis = q.templat = 'bicara'; // muka dekat tidak punya tempat untuk tamu: pakai adegan bicara supaya tamunya tampak
    if (q.jenis === 'jajaran' && q.tamu.length === 1) { const n = Math.min(4, Math.max(2, q.tamu[0].jumlah || 3)); q.tamu = Array.from({ length: n }, () => ({ ...q.tamu[0] })); }
    // tamu yang tidak disebut tetap harus muncul berurutan dan tidak mendahului yang disebut terlalu lambat
    if (q.jenis === 'jajaran') { let lalu = m + 0.1; q.tamu.forEach((t, j) => { if (t.muncul == null || t.muncul < lalu) t.muncul = Math.min(s - 0.5, lalu + (j ? 0.35 : 0)); lalu = t.muncul; }); }
    const teks = a.angka || a.label; if (teks) { const inti = bersih(teks).split(' ')[0]; const tb = /^\d/.test(inti) ? terbilang(Number(inti)) : ''; const w = saatKata(kt, (x) => x === inti || x.startsWith(inti + ' ') || (tb && (x === tb || (x.split(' ').length === 3 && tb.startsWith(x))))); q.labelMuncul = w != null ? Math.max(0.05, w - m - 0.1) : Math.min(0.9, (s - m) * 0.3); }
    if (q.jenis === 'banding') { const u = q.kanan.benda === naskah.benda; const w = saatKata(kt, (x) => pola[q.kanan.benda].test(x) || (u && /^(aku|saya)$/.test(x)), true); q.kananMuncul = Math.min(s - 1.1, Math.max(m + 0.5, w != null ? w : m + (s - m) * 0.4)); }
    if (q.jenis === 'berubah') { const w = q.jadi.benda ? saatKata(kt, (x) => pola[q.jadi.benda].test(x)) : saatKata(kt, (x) => ({ berpelindung: /^(pelindung|perisai|lapisan|tameng|baju|jaket|mantel)/, luntur: /^(luntur|melunturkan|hilang|terkikis|rusak|lepas|larut|hanyut)/ }[q.jadi.kondisi] || { test: (z) => z === q.jadi.kondisi }).test(x)); q.jadi.muncul = Math.max(m + 0.25, Math.min(s - 0.9, Math.max(m + Math.min(0.8, (s - m) * 0.3), w != null ? w : m + (s - m) * 0.5))); }
    // potongan kamera jatuh di awal kata terdekat dengan tengah adegan
    const td = m + (s - m) * 0.52, pk = kt.slice(1).sort((x, y) => Math.abs(x.mulai - td) - Math.abs(y.mulai - td))[0]; if (pk && s - m > 2.6) q.potong = Math.min(s - 0.9, Math.max(m + 1.1, pk.mulai - 0.06));
    // efek suara: satu bunyi kecil tiap pergantian, bunyi khusus saat benda/angka muncul
    if (i) sfx.push({ t: Math.max(0, m - 0.06), jenis: 'whoosh', vol: 0.22, pan: i % 2 ? 0.35 : -0.35 });
    const u = SFX[q.jenis]; if (q.jenis === 'jajaran') q.tamu.forEach((t) => sfx.push({ t: t.muncul + 0.28, jenis: 'pop', vol: 0.55 })); else if (q.jenis === 'keroyok') for (let z = 0; z < 5; z++) sfx.push({ t: (q.tamu[0].muncul ?? m + 0.35) + z * 0.17, jenis: 'pop', vol: 0.3, pan: z % 2 ? 0.5 : -0.5 }); else if (q.jenis === 'berubah') sfx.push({ t: q.jadi.muncul - 0.05, jenis: 'pop', vol: 0.7 }); else if (q.jenis === 'banding') sfx.push({ t: q.kananMuncul, jenis: 'stempel', vol: 0.45 }); else if (q.labelMuncul != null) sfx.push({ t: m + q.labelMuncul, jenis: q.jenis === 'angka' ? 'ding' : 'pop', vol: q.jenis === 'angka' ? 0.4 : 0.5 }); else if (q.jenis === 'waktu') for (let z = 0; z < Math.floor((s - m) / 0.7); z++) sfx.push({ t: m + 0.2 + z * 0.7, jenis: 'tok', vol: 0.22 }); else if (['hujan_benda'].includes(q.jenis)) for (let z = 0; z < 6; z++) sfx.push({ t: (q.tamu[0].muncul ?? m + 0.15) + 0.9 + z * 0.22, jenis: q.tamu[0].benda === 'uang' ? 'denting' : 'pop', vol: 0.25, pan: z % 2 ? 0.4 : -0.4 }); else if (q.jenis === 'dekat' || q.jenis === 'raksasa') sfx.push({ t: m + 0.05, jenis: u, vol: 0.5 });
    adegan.push(q);
  });
  // keadaan fisik bertahan antaradegan: yang sudah kotor tetap kotor sampai dibersihkan (merah/pucat dianggap perasaan sesaat, jadi tidak dibawa)
  let bawa; adegan.forEach((q) => { const p = q.pelaku, j = q.jenis === 'berubah' && q.jadi && !q.jadi.benda ? q.jadi.kondisi : undefined;
    if (p.kondisi === 'bersih') bawa = undefined; else if (!p.kondisi && bawa && bawa !== j) p.kondisi = bawa;
    if (['kotor', 'gosong', 'basi', 'beku'].includes(j)) bawa = j; else if (j === 'bersih') bawa = undefined; });
  return { versi: '3d-1', profil: opsi.profil || '3d', id: opsi.id, durasi, adegan, kalimat: kal.map((k, i) => ({ teks: k.teks, mulai: waktu.kalimat[i].mulai, selesai: waktu.kalimat[i].selesai, kata: waktu.kata.filter((w) => w.kalimat === i).map((w) => ({ w: w.w, mulai: w.mulai, selesai: w.selesai })) })), hook: { teks: (naskah.hook && naskah.hook.teks) || naskah.judulSampul || kal[0].teks, sampai: Math.min(3.2, Math.max(2.2, waktu.kalimat[0].selesai)) }, amplop: waktu.amplop, amplopFps: waktu.amplopFps || 30, efekSuara: sfx.filter((x) => x.t >= 0 && x.t < durasi).sort((x, y) => x.t - y.t) };
}
module.exports = { terbilang, bangun, rapikan, benda, KOSAKATA: K };
