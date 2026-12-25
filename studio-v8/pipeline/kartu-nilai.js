'use strict';
/**
 * Kartu nilai: sekitar lima pertanyaan yang berbeda untuk tiap akun, disimpan di catatan video dan tampil singkat di kartu video studio.
 * Tidak menilai sendiri: angka 1-10 dipinjam dari penilai yang sudah ada (penulis Satir, penilai Sorot Misteri, penyunting cerita Karin), sisanya dihitung kode. Tidak ada panggilan Gemini di sini.
 *   { <kunci>: { ok: true | false | null, n?: 0-10, c?: keterangan pendek } }   ok null = belum dinilai. Judul tiap kunci ada di ui/index.html (NILAI).
 * Hanya keterangan: Worker tidak membacanya saat menerima, menahan, atau menayangkan video, dan galat di sini tidak menggagalkan produksi. Uji: node uji-worker/kartu-nilai.js
 */
const angka = (x) => { const n = Number(x); return x === null || x === undefined || x === '' || typeof x === 'boolean' || !Number.isFinite(n) || n < 0 || n > 10 ? null : Math.round(n * 10) / 10; };
/** nilai 1-10 dari penilai; di bawah batas = kurang, tidak ada = belum dinilai */
const skor = (x, batas) => { const n = angka(x); return n === null ? { ok: null } : { ok: n >= batas, n }; };
const jumlahKata = (t) => String(t).split(/\s+/).filter(Boolean).length, teksDari = (n) => (n.kalimat || []).map((k) => (typeof k === 'string' ? k : k.teks || ''));

// ---------------------------------------------------------------- Satir harian
/** kata yang mengejek orang, dan sebutan kelompok yang perlu dibaca dulu (menyebut belum tentu menyerang); menyindir kebiasaan dan keadaan tetap boleh */
const EJEK = /(?<![a-z])(goblok|tolol|bego|dungu|idiot|bodoh|kampungan|udik|gembrot|gendut|cebol|pesek|autis|banci|bencong|kafir|bangsat|bajingan)(?![a-z])/i, KELOMPOK = /(?<![a-z])(orang|suku|umat|kaum|etnis|warga) (jawa|sunda|batak|madura|padang|minang|papua|ambon|bugis|betawi|cina|tionghoa|arab|kristen|katolik|islam|muslim|hindu|buddha)(?! (barat|tengah|timur))(?![a-z])/i;
const UMUM = /(gimana|bagaimana|apa) (menurut|pendapat)/i, MENGAJAK = /(?<![a-z])(kamu|kalian|siapa|mana|pernah|tim|pilih|berapa)(?![a-z])|[a-z]mu(?![a-z])/i;
/** skor_lucu milik calon yang benar-benar dipakai editor: paling sedikit separuh kalimatnya berasal dari satu calon. Campuran yang tidak jelas asalnya = belum dinilai. */
function calonTerpakai(K, calon) {
  const { mirip } = require('./mutu-cerita'), suara = (calon || []).map(() => 0); if (!K.length) return null;
  K.forEach((t) => { let b = -1, m = 0.4; (calon || []).forEach((c, i) => { const x = Math.max(0, ...[].concat(c.kalimat || []).map((z) => mirip(t, typeof z === 'string' ? z : (z || {}).teks))); if (x > m) { m = x; b = i; } }); if (b >= 0) suara[b]++; });
  const a = Math.max(0, ...suara); return a * 2 >= K.length && suara.filter((x) => x === a).length === 1 ? calon[suara.indexOf(a)] : null;
}
/** Angka di narasi yang tidak ada di berita. Hitungan kecil tanpa satuan ("3 galon") boleh pengandaian; "2 ribu" sama dengan 2.000. */
const KALI = { ribu: 1e3, juta: 1e6, miliar: 1e9, triliun: 1e12 }, bacaAngka = (t) => [...String(t || '').matchAll(/(\d[\d.,]*)\s*(ribu|juta|miliar|triliun|persen|%)?/gi)].map((m) => { const s = m[1].replace(/[.,]+$/, '').replace(/[.,](?=\d{3}(?!\d))/g, '').replace(',', '.'), u = (m[2] || '').toLowerCase(); return { teks: m[0].trim(), nilai: Number(s) * (KALI[u] || 1), kecil: !u && Number(s) <= 10 }; });
function satir({ hasil, naskah, topik }) {
  const K = teksDari(naskah), cat = (hasil.catatan || []).join('; '), isi = naskah.loop ? K.slice(0, -2) : K.slice(0, -1), tanya = (naskah.loop ? K[K.length - 2] : K[K.length - 1]) || '', c = calonTerpakai(isi, hasil.calon), ejek = K.join(' ').match(EJEK), kelompok = K.join(' ').match(KELOMPOK) || [...K.join(' ').matchAll(/(?<![A-Za-z])(?:Pak|Bu) (\p{Lu}\p{Ll}+)/gu)].find((m) => [hasil.fakta, topik.judul, topik.ringkas].join(' ').includes(m[1])); /* orang yang memang ada di beritanya */
  const o = { lucu: skor(c && c.skor_lucu, 7), serang: ejek ? { ok: false, c: `ada kata "${ejek[0]}"` } : kelompok ? { ok: null, c: `menyebut "${kelompok[0]}", baca dulu` } : { ok: true } };
  if (topik.keseharian) { const kk = c && [].concat(c.kalimat || [])[Number(c.kalimat_kirim) - 1], { mirip } = require('./mutu-cerita'); o.ingat = kk && isi.some((t) => mirip(t, kk) >= 0.4) ? { ok: true } : { ok: null }; }
  else { const ada = new Set(bacaAngka([hasil.fakta, topik.judul, topik.ringkas].join(' ')).map((x) => x.nilai)), pakai = bacaAngka(K.join(' ')).filter((x) => !x.kecil), asing = pakai.filter((x) => !ada.has(x.nilai)); o.angka = asing.length ? { ok: false, c: `${asing.slice(0, 2).map((x) => `"${x.teks}"`).join(' dan ')} tidak ada di berita` } : pakai.length ? { ok: true } : { ok: null, c: 'tidak menyebut angka' }; }
  o.tanya = /pertanyaan cadangan/.test(cat) ? { ok: false, c: 'penulis lupa, dipakai pertanyaan cadangan' } : !/\?\s*$/.test(tanya) ? { ok: false, c: 'tidak ada pertanyaan' } : UMUM.test(tanya) ? { ok: false, c: 'pertanyaannya terlalu umum' } : jumlahKata(tanya) > 12 ? { ok: false, c: 'pertanyaannya terlalu panjang' } : { ok: MENGAJAK.test(tanya) ? true : null };
  o.sambung = !naskah.loop ? { ok: null, c: 'tidak dibuat berulang' } : /tanpa hening/.test(cat) ? { ok: false, c: 'sambungannya perlu didengar' } : /sambung ditambahkan otomatis/.test(cat) ? { ok: false, c: 'penulis lupa, ditambahkan otomatis' } : { ok: true };
  return o;
}

// ---------------------------------------------------------------- Sorot Misteri (cerita rekaan)
const SADIS = /(?<![a-z])(darah|berdarah|berlumuran|mayat|bangkai|usus|gorok|penggal|terpenggal|mutilasi|sayat|sayatan|disayat|ditusuk|tertusuk|menikam|ditikam|dibunuh|membunuh|disiksa|menyiksa|membusuk|tengkorak|belatung)(?![a-z])/i;
function senter({ hasil, naskah, stok }) {
  const { AMBANG } = require('./penulis-sorot'), seri = hasil.seri || (stok && stok.seri) || null, N = hasil.nilai || {}, A = 'sambung' in N ? AMBANG.series : AMBANG.solo, K = (naskah.kalimat || []).map((k) => (k.tokoh ? k.tokoh.toUpperCase() + ': ' : '') + k.teks), kejam = K.join(' ').match(SADIS);
  const o = { paham: skor(N.paham, A.paham) }; if (seri || 'sambung' in N) o.penasaran = skor(N.sambung, AMBANG.series.sambung); else o.peduli = skor(N.peduli, AMBANG.solo.peduli);
  const tanaman = require('./mutu-cerita').satu(K, { gantung: !!seri && seri.ke < seri.dari }).filter((m) => /^tanaman/.test(m));
  o.petunjuk = seri && seri.ke < seri.dari && !tanaman.length ? { ok: null, c: 'baru terjawab di bagian akhir' } : !tanaman.length ? { ok: true } : seri ? { ok: null, c: 'bergantung bagian sebelumnya' } : { ok: false, c: 'akhirnya tidak menyambung ke awal' };
  o.seram = kejam ? { ...skor(N.seram, A.seram), ok: false, c: `ada kata "${kejam[0]}"` } : skor(N.seram, A.seram); o.akhir = skor(N.akhir, A.akhir); return o;
}

// ---------------------------------------------------------------- cerita keluarga Karin
const besar = (x) => ({ burt: 'Bu RT', buguru: 'Bu Guru', warung: 'Bu Warung' }[x] || x[0].toUpperCase() + x.slice(1));
function keluarga({ hasil, naskah }) {
  const P = require('./periksa-keluarga'), N = hasil.nilai || {}, kr = hasil.kerangka, L = naskah.kalimat || [], SEMUA = ['bapak', 'ibu', 'karin', 'adik', 'nenek', 'kakek', 'burt', 'buguru', 'warung', 'kurir'];
  const berperan = new Set(L.flatMap((k) => [...P.disebut(k.teks), ...(k.siapa ? [k.siapa] : [])])), tampil = {}; L.forEach((k) => new Set((k.syuting || []).flatMap((s) => (s.lakon || []).map((l) => l.siapa))).forEach((x) => { tampil[x] = (tampil[x] || 0) + 1; }));
  const rencana = kr ? [kr.tokoh, ...(kr.lain || [])].filter((x) => SEMUA.includes(x) && !berperan.has(x)) : [], diam = SEMUA.filter((x) => tampil[x] >= 3 && !berperan.has(x)), kata = L.map((k) => P.isiTerlarang(k.teks)).find(Boolean), siapa = (a) => a.slice(0, 2).map(besar).join(' dan ');
  return {
    lucu: skor(N.lucu, 7), jelas: skor(N.sebabAkibat, 7),
    peran: rencana.length ? { ok: false, c: `${siapa(rencana)} tidak kebagian peran` } : diam.length ? { ok: null, c: `${siapa(diam)} tampil tetapi tidak disebut` } : { ok: berperan.size ? true : null },
    kejutan: skor(N.kejutan, 7),
    keluarga: kata ? { ok: N.aman === true ? true : null, c: `periksa kata "${kata}"` } : { ok: true }
  };
}

/** { nilai } untuk catatan video, atau {} bila gaya ini belum punya kartu. Tidak pernah melempar galat. */
function kartu({ prof, hasil, naskah = hasil.naskah, topik = {}, stok = null }, log = () => {}) {
  try { const f = { satir, senter, '3d': naskah.film ? keluarga : null }[prof.nama]; return f ? { nilai: f({ hasil, naskah, topik, stok }) } : {}; } catch (e) { log('kartu nilai dilewati: ' + String(e.message).slice(0, 120)); return {}; }
}
module.exports = { kartu, calonTerpakai };
