'use strict';
/**
 * Judul, tulisan sampul, caption, dan tagar cerita Keluarga Karin.
 *   bocor(teks, info)  -> kata kejutan yang bocor, atau ''      info = { masalah, kejutan, judulIde, bolehKata }
 *   tagar(usulan, info) -> hanya tagar dari daftar yang diizinkan; usulan AI yang tidak ada di daftar dibuang diam-diam
 *   pilih(j, info)      -> { judul, judulSampul, caption, tagar, catatan }: usulan pertama yang lolos, kalau semua gagal memakai judul ide dari bank
 * Akun keluarga: tagar atau caption yang berbau dewasa, menakut-nakuti, atau minta-minta tidak pernah lolos.
 */
const kecil = (s) => String(s || '').toLowerCase(), rapi = (s, n = 400) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, n);

// ------------------------------------------------------------------ tagar
/** satu-satunya tagar yang boleh keluar dari akun ini. Menambah: tulis di sini, bukan di perintah AI */
const TAGAR = new Set('pojokbersuara ceritalucu keluarga keluargakarin ceritakeluarga komedi komedikeluarga komedirumah animasi animasi3d animasiindonesia kartun kartunindonesia lucu ceritarumah ceritapendek keluargaindonesia hiburankeluarga ceritaanak ibu bapak ayah anak adik kakak kakakadik nenek kakek cucu tetangga ibuibu bapakbapak anaktk sekolah liburan rumah dapur kulkas kucing kucingoren kue permen eskrim gorengan kopi sandal motor hujan musimhujan mudik lebaran puasa agustusan tujuhbelasan arisan bulutangkis tidur diet belanja warung pasar uangjajan celengan paket kipasangin matilampu remottv telepon'.split(' '));
const DARI_TOKOH = { bapak: 'bapak', ibu: 'ibu', karin: 'kakakadik', adik: 'kakakadik', nenek: 'nenek', kakek: 'kakek' }, DARI_MUSIM = { hujan: 'musimhujan', agustus: 'agustusan', lebaran: 'lebaran', mudik: 'mudik', ramadan: 'puasa', puasa: 'puasa', libur: 'liburan', sekolah: 'sekolah' };
const bakuTagar = (t) => kecil(t).replace(/^#/, '').replace(/[^a-z0-9]+/g, '');
function tagar(usulan, { wajib = 'pojokbersuara', tokoh = '', musim = '' } = {}) {
  const L = [bakuTagar(wajib), 'ceritalucu', 'keluarga', DARI_TOKOH[tokoh], DARI_MUSIM[musim], ...[].concat(usulan || []).map(bakuTagar).filter((t) => TAGAR.has(t)), 'animasi3d', 'komedikeluarga'].filter(Boolean); return [...new Set(L)].slice(0, 7);
}

// ------------------------------------------------------------------ kejutan tidak boleh bocor
const UMUM = new Set('bapak ibu karin adik nenek kakek kucing bu rt guru warung kurir teman yang dan itu ini ada lagi dari buat sama juga cuma nggak tidak sudah belum masih akan bisa mau untuk pada dengan karena jadi satu dua tiga semua orang rumah kamar dapur teras halaman ruang tamu tahu bilang lihat pakai ambil taruh hari malam pagi siang sore jam menit dalam luar atas bawah depan belakang sendiri sendirinya seisi serumah ternyata memang selama tiap kali waktu sampai supaya biar lalu terus tapi padahal keluarga anak-anak benar salah baru lama besar kecil punya dia mereka kita kami nya barang tempat datang pulang pergi masuk keluar jalan'.split(' '));
const akar = (w) => { let x = kecil(w).replace(/[^a-z-]/g, ''); x = x.replace(/(nya|ku|mu|lah|kah)$/, ''); const y = x.replace(/^(meng|meny|men|mem|me|di|ng|ny|ter|ber|ke|se|pe)/, '').replace(/(kan|in|an|i)$/, ''); return y.length >= 4 ? y : x; };
const isi = (s) => new Set(kecil(s).split(/[^a-z-]+/).filter((w) => w.length > 3 && !UMUM.has(w)).map(akar).filter((w) => w.length > 2 && !UMUM.has(w)));
/** kata yang hanya ada di kejutan (tidak ada di masalah dan judul ide) lalu muncul di judul = bocor */
function bocor(teks, info = {}) {
  const t = kecil(teks); const m = /\b(ternyata|rupanya|aslinya|sebenarnya|pelakunya (ibu|bapak|karin|adik|nenek|kakek|sendiri|kucing))\b/.exec(t); if (m) return m[0];
  const boleh = isi(`${info.masalah || ''} ${info.judulIde || ''}`), rahasia = [...isi(`${info.kejutan || ''} ${info.petunjuk || ''}`)].filter((w) => !boleh.has(w)), J = isi(teks); return rahasia.find((w) => J.has(w)) || '';
}

// ------------------------------------------------------------------ caption
const CAPTION_BURUK = /\b(dewasa|18\+|link|bio|follow|subscribe|like|share|komen ya|jangan lupa|giveaway|gratis|hadiah|klik|dm|pernahkah|tahukah|apakah|anda|kamu wajib|sexy|hot|viral|fyp)\b|https?:|[@#]/i;
const CAPTION_CADANG = { bapak: 'Bapak di rumahmu begini juga nggak?', ibu: 'Ibu di rumahmu begini juga nggak?', karin: 'Siapa di rumahmu yang paling suka ngatur?', adik: 'Adik atau anakmu pernah begini juga?', nenek: 'Nenekmu punya kebiasaan apa yang paling lucu?', kakek: 'Kakekmu paling sering cerita apa?' };
function caption(c, info = {}) {
  const t = rapi(c, 200); if (t && t.length >= 15 && t.length <= 140 && /\?$/.test(t) && !CAPTION_BURUK.test(t) && !(info.terlarang || (() => ''))(t) && !bocor(t, info)) return t; return CAPTION_CADANG[info.tokoh] || 'Kejadian begini pernah ada di rumahmu?';
}

// ------------------------------------------------------------------ judul dan sampul
const SALAH_JUDUL = /\b(misterius|misteri|tragis|heboh|geger|viral|terungkap|bikin (nangis|ngakak)|wow|gempar|mengejutkan|tak terduga)\b/i;
const huruf = (s) => rapi(s, 90).replace(/["“”.]+/g, '').replace(/\b[A-Z]{4,}\b/g, (x) => x[0] + x.slice(1).toLowerCase());
function salahJudul(t, info) { const w = t.split(/\s+/).length; if (!t || w < 2) return 'kosong'; if (w > 9 || t.length > 60) return 'terlalu panjang'; if ((info.terlarang || (() => ''))(t)) return 'isi terlarang'; const b = bocor(t, info); if (b) return `membocorkan kejutan ("${b}")`; const s = SALAH_JUDUL.exec(t); return s ? `kata sensasi "${s[0]}"` : ''; }
/** sampul = dua baris huruf besar; satu baris panjang dipecah di tengah */
function dua(s) { let L = String(s || '').replace(/\\n/g, '\n').toUpperCase().split('\n').map((x) => rapi(x, 60)).filter(Boolean); if (L.length === 1 && L[0].length > 14) { const w = L[0].split(' '); let b = 1, bd = 1e9; for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < bd) { bd = d; b = i; } } L = [w.slice(0, b).join(' '), w.slice(b).join(' ')].filter(Boolean); } return L.slice(0, 2); }
/** judul ide dari bank sering satu kalimat panjang: dipotong di kata sambungnya, bukan di tengah kata */
function pendek(s) { let t = huruf(s); if (t.length <= 44) return t; for (const r of [/,.*$/, / (padahal|supaya|demi|sampai|karena|sambil|dan|tapi|seminggu|semalaman) .*$/]) { const x = t.replace(r, ''); if (x.split(' ').length >= 3) t = x; if (t.length <= 44) return t; } return t; }
function pilih(j, info = {}) {
  const catatan = [], jd = [].concat(j.judul || []).map(huruf).concat(pendek(info.judulIde)); let judul = '';
  for (const t of jd) { const s = salahJudul(t, { ...info, judulIde: info.judulIde }); if (!s) { judul = t; break; } if (s !== 'kosong') catatan.push(`judul "${t}" ditolak: ${s}`); } if (!judul) judul = 'Cerita di Rumah Karin';
  let sampul = ''; for (const t of [].concat(j.judulSampul || []).concat(pendek(judul))) { const L = dua(t), g = L.join(' '), s = !g ? 'kosong' : g.length > 44 || L.some((x) => x.length > 24) ? 'terlalu panjang' : salahJudul(g + (g.includes(' ') ? '' : ' x'), info); if (!s) { sampul = L.join('\n'); break; } if (s !== 'kosong') catatan.push(`sampul "${g}" ditolak: ${s}`); } if (!sampul) sampul = dua(judul).join('\n');
  const cp = caption(j.caption, info); if (rapi(j.caption) && cp !== rapi(j.caption, 200)) catatan.push(`caption "${rapi(j.caption, 80)}" diganti`); const tg = tagar(j.tagar, info), buang = [].concat(j.tagar || []).map(bakuTagar).filter((t) => t && !TAGAR.has(t)); if (buang.length) catatan.push(`tagar dibuang: ${buang.join(', ')}`);
  return { judul, judulSampul: sampul, caption: cp, tagar: tg, catatan };
}
module.exports = { TAGAR, tagar, bocor, caption, salahJudul, pilih, dua, CAPTION_CADANG };
