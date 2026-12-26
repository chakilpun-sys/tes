'use strict';
/**
 * Studio v8 — pipeline/gambar-satir.js: dari kalimat ke KEJADIAN yang digambar, untuk penulis otomatis Satir cerita.
 *   menu()                     -> daftar tempat, letak, barang, dan potongan yang boleh dipakai (untuk permintaan ke Gemini)
 *   rapikan(pilihan, kalimat)  -> { kalimat, diganti:[...] } jawaban Gemini dibersihkan: yang tidak dikenal dicarikan padanannya atau dibuang
 *   dariKata(kalimat, i)       -> kejadian sederhana dari kata-kata kalimatnya (dipakai bila jawaban Gemini kosong atau rusak)
 *   rawat(naskah, ops)         -> { naskah, h, coba } kode mencoba perbaikan kecil satu-satu dan hanya memakai yang membuat pemeriksa lebih puas
 * Semua di sini tanpa Gemini.
 */
const CP = require('./cerita-potong'), M = require('./mutu-satir'), K = CP.KATA, TITIK = CP.TITIK, U = CP.UKURAN;
const TU = require('./render').muatMesin().TEMPAT_UMUM, kecil = (s) => String(s == null ? '' : s).toLowerCase().trim(), garis = (s) => kecil(s).replace(/[\s-]+/g, '_').replace(/[^a-z0-9_]/g, ''), polos = (s) => kecil(s).replace(/[^\p{L}\p{N}]/gu, ''), kata = (s) => String(s || '').trim().split(/\s+/).filter(Boolean), klon = (x) => JSON.parse(JSON.stringify(x));
const PANEL = ['papan', 'angka', 'jam', 'hp'], TANGAN = ['keranjang', 'piring', 'kresek'], HIASAN = ['gaya', 'tanda'];

// ---------------------------------------------------------------- padanan kata
const TEMPAT_LAIN = { supermarket: 'minimarket', toko_swalayan: 'minimarket', swalayan: 'minimarket', kantor: 'meja', meja_kerja: 'meja', kamar_tidur: 'kamar', kos: 'kamar', kosan: 'kamar', sofa: 'ruang_tamu', ruang_tengah: 'ruang_tamu', ruang_keluarga: 'ruang_tamu', depan_rumah: 'teras', halaman: 'teras', pagar: 'teras', rumah: 'ruang_tamu', jalanan: 'jalan', pinggir_jalan: 'jalan', pasar: 'toko', warung_makan: 'warung', restoran: 'warung', kafe: 'warung', dapur_rumah: 'dapur', toilet: 'kamar_mandi', kondangan_nikah: 'kondangan', pesta: 'kondangan', kasir_minimarket: 'kasir', antrian: 'antrean', ruang_makan: 'meja_makan', lemari_baju: 'lemari', tukang_cukur: 'toko', bengkel: 'toko' };
const tempat = (s) => { const g = garis(s); return TITIK[g] ? g : TEMPAT_LAIN[g] || Object.keys(TITIK).find((t) => g && (g.startsWith(t) || (g.length > 4 && t.startsWith(g)))) || ''; };
const BARANG_LAIN = { ponsel: 'hp', handphone: 'hp', telepon: 'hp', charger: 'kabel', kabel_cas: 'kabel', casan: 'kabel', mie: 'mangkuk_mi', mi_instan: 'mi', mie_instan: 'mi', nasi_goreng: 'nasi_piring', makanan: 'nasi_piring', baju: 'kaos', kemeja_putih: 'kemeja', celana_jeans: 'celana', sepatu_lari: 'sepatu', kotak: 'kardus', dus: 'kardus', bungkus: 'paket', tas: 'kresek', kantong: 'kresek', plastik: 'kresek', tas_belanja: 'kresek', duit: 'uang', dompet_kosong: 'dompet', teh: 'es_teh', es: 'es_teh', air: 'gelas', air_putih: 'gelas', minum: 'gelas', air_minum: 'gelas', kopi_susu: 'kopi', jus: 'es_buah', kue: 'martabak', cemilan: 'keripik', camilan: 'keripik', snack: 'keripik', ayam: 'nasi_piring', kunci_motor: 'kunci', kunci_rumah: 'kunci', jam: 'jam_weker', alarm: 'jam_weker', weker: 'jam_weker', guling: 'bantal', bunga: 'tanaman', pot_bunga: 'tanaman', daftar: 'kertas', nota: 'kertas', struk: 'kertas', kuitansi: 'kertas', catatan: 'kertas', surat: 'kertas', undangan: 'amplop', laundry: 'kaos', cucian: 'kaos', kaus: 'kaos', kaus_kaki: 'kaos_kaki', tupperware: 'wadah', kotak_makan: 'wadah', kotak_bekal: 'wadah', obeng: 'kunci_inggris', ember: 'wadah', sandal_jepit: 'sandal', tv: 'remote', cabai: 'bumbu', cabe: 'bumbu', kecap: 'minyak', gula: 'beras', deterjen: 'sabun', sampo: 'sabun', tisu_basah: 'tisu' };
const barang = (s) => { const g = garis(s); return U[g] ? g : BARANG_LAIN[g] || Object.keys(U).find((b) => g.length > 3 && (g.startsWith(b + '_') || b.startsWith(g + '_'))) || (g.includes('_') ? barang(g.split('_')[0]) : ''); };
const GAYA_LAIN = { diam: 'biasa', netral: 'biasa', marah: 'kesal', jengkel: 'kesal', heran: 'bingung', takut: 'panik', cemas: 'panik', capek: 'lelah', ngantuk: 'lelah', kecewa: 'sedih', tertawa: 'senang', gembira: 'senang', bahagia: 'senang', pasrah: 'lelah', bangga_diri: 'bangga', terkejut: 'kaget', syok: 'kaget', berpikir: 'mikir', pikir: 'mikir', tepuk_dahi: 'tepuk_jidat', facepalm: 'tepuk_jidat', melambai: 'dadah' };
const gaya = (s) => { const g = garis(s); return K.GAYA.includes(g) ? g : GAYA_LAIN[g] || ''; };
const ORANG_LAIN = { mama: 'ibu', mbak: 'kasir', abang: 'ojek', abang_ojek: 'ojek', driver: 'ojek', paket: 'kurir', kakak: 'teman', adik: 'teman', bos: 'bapak', ayah: 'bapak', tukang_cukur: 'tukang', satpam: 'petugas', pelayan: 'penjual', pedagang: 'penjual' };
const orang = (s) => { const g = garis(s); return K.ORANG.includes(g) ? g : ORANG_LAIN[g] || ''; };
/** kata pemicu: persis ada, awalan yang sama, atau kosong (awal kalimat) */
function saat(p, ws) {
  const satu = (q) => { if (['awal', 'akhir'].includes(kecil(q))) return kecil(q); const [a, n] = String(q || '').split('#'), c = kata(a).map(polos).filter(Boolean); for (const w of c) { const ke = ws.filter((x) => polos(x) === w).length; if (ke) return Number(n) > 1 && Number(n) <= ke && c.length === 1 ? `${w}#${n}` : w; } for (const w of c) { const x = w.length > 3 && ws.find((y) => polos(y).length > 3 && (polos(y).startsWith(w) || w.startsWith(polos(y)))); if (x) return polos(x); } return ''; };
  if (!Array.isArray(p)) return satu(p); const o = p.map(satu).filter((x) => x && !['awal', 'akhir'].includes(x)), h = []; for (const x of o) { let y = x, n = 1; const maks = ws.filter((q) => polos(q) === x.split('#')[0]).length; while (h.includes(y) && n < maks) y = `${x.split('#')[0]}#${++n}`; if (!h.includes(y)) h.push(y); } return h;
}

// ---------------------------------------------------------------- menu untuk permintaan
const KET = { kamar: 'kasur, meja kecil, laci', lemari: 'lemari baju, kursi, cermin', meja: 'meja kerja dengan laptop', ruang_tamu: 'sofa, TV', dapur: 'kulkas, kompor', meja_makan: 'duduk di meja makan', warung: 'duduk di warung, ada penjual', teras: 'depan rumah, pintu, tamu atau kurir datang ke sini', jalan: 'trotoar, gerobak jualan', toko: 'toko apa saja (nama ditulis di papan), ada penjual', kondangan: 'pelaminan, meja makanan', antrean: 'dua kasir dengan barisan orang', kamar_mandi: 'pancuran, rak sabun', minimarket: 'lorong rak', kasir: 'meja kasir', minimarket_depan: 'pintu masuk minimarket' };
const menuTempat = () => Object.entries(TITIK).map(([n, t]) => `${n} (${KET[n] || ''}; letak barang: ${Object.keys(t).join(', ')}${Object.keys(TU[n].wadah || {}).length ? '; bisa dibuka: ' + Object.keys(TU[n].wadah).join(', ') : ''}${TU[n].rebah ? '; bisa duduk dan rebah' : TU[n].duduk ? '; bisa duduk' : ''}${TU[n].orang ? '; bisa ada orang lain' : ''})`).join('\n');
const menuKejadian = () => `muncul {benda, di, jumlah} = barang muncul di letak itu
hilang {di, benda, jumlah} = barang diambil atau habis
pegang {benda, dari} = kamu memegang satu barang (dari = letaknya, atau "orang" bila diberi orang)
lepas {ke} = yang dipegang ditaruh di letak itu
numpuk {benda:[..], di} dengan "saat" berupa daftar kata = barang masuk satu per satu, satu kata satu barang; "di" boleh letak, atau keranjang, piring, kresek yang SEDANG dipegang
buka {apa_yang} dan tutup {apa_yang} = kulkas, laci, lemari, pintu, tv
kosong {di, benda} = garis putus-putus: barang itu seharusnya ada di situ
cari {di} = mengacak-acak letak itu
jalan {ke} = kiri, tengah, kanan, atau keluar (keluar = pergi, hanya di ujung satu tempat)
sikap {jadi} = berdiri, duduk, rebah, tidur, bangun
hp {layar, teks, benda, harga, jam, dari, angka, nama} = layar HP besar; layar: chat (nama, dari, teks), belanja (benda, harga), alarm (jam, dering), peta (teks), video (benda, teks), baterai (dari, angka), teks (teks), foto (benda, suka, teks)
hp_tutup {} = layar HP hilang
papan {teks, teks2} = papan pengumuman (paling banyak 24 huruf)
angka {label, dari, ke, satuan} = angka berputar, satuan "rp" atau "persen"
jam {dari, ke} = jam dinding berputar, contoh "08.00" ke "11.00"
pikir {benda atau teks} = gelembung pikiran
bilang {teks, siapa} = gelembung ucapan (siapa kosong = kamu; paling banyak 48 huruf)
orang {siapa, gaya, bawa} = orang lain datang: ${K.ORANG.join(', ')}
antre {jumlah, baris} = orang di depan kamu (hanya bisa berkurang), baris "sebelah" = kasir sebelah
cuaca {jadi: hujan atau cerah}, lampu {jadi: mati atau nyala}, waktu {jadi: pagi, siang, sore, malam}
pakai {benda} dan copot {benda} = handuk, helm, topi
tanda {jenis, di} = ${K.TANDA.join(', ')}
gaya {jadi} = muka dan tangan kamu: ${K.GAYA.join(', ')}`;
const menuBarang = () => Object.keys(U).join(', ');

// ---------------------------------------------------------------- membersihkan jawaban
const LETAK_LAIN = { atas_meja: 'meja', bawah: 'lantai', bawah_kasur: 'lantai', kolong: 'lantai', tangan: '', tanah: 'lantai', dalam_kulkas: 'kulkas', atas_kasur: 'kasur', bangku: 'kursi', kompor_gas: 'kompor' };
function letak(s, t, utk = 'taruh') { const g = garis(s), T = TITIK[t]; if (T[g]) return g; if (TANGAN.includes(g)) return g; const p = LETAK_LAIN[g]; if (p && T[p]) return p; const mirip = Object.keys(T).find((x) => g && (g.includes(x) || x.includes(g))); return mirip || (utk === 'taruh' ? Object.keys(T).find((x) => x !== 'dinding' && x !== 'jalan') : ''); }
const JAMKU = (s) => { const m = String(s || '').match(/(\d{1,2})[.:](\d{2})/); return m && m[1] < 24 && m[2] < 60 ? `${m[1].padStart(2, '0')}.${m[2]}` : ''; }, potong = (s, n) => { const t = String(s == null ? '' : s).replace(/\s+/g, ' ').replace(/[<>{}—–"“”]/g, '').trim(); if (t.length <= n) return t; const w = t.slice(0, n + 1).split(' '); w.pop(); return w.join(' ') || t.slice(0, n); };
/** satu kejadian dibersihkan; null = dibuang */
function satu(e, k, ws, awal) {
  if (!e || typeof e !== 'object') return null; const t = k.tempat, W = TU[t], a = garis(e.apa), o = { ...(awal ? {} : { saat: saat(e.saat, ws) }), apa: a }; if (!awal && (!o.saat || (Array.isArray(o.saat) && !o.saat.length))) delete o.saat; if (!K.KEJADIAN[a]) return null; if (a !== 'numpuk' && Array.isArray(o.saat)) o.saat = o.saat[0];
  const B = (x) => [x].flat().map(barang).filter(Boolean), ambil = (n) => { const b = B(e.benda)[0]; if (b) o.benda = b; return !!b || !n; }, jml = Math.round(Number(e.jumlah));
  if (a === 'gaya') { o.jadi = gaya(e.jadi); return o.jadi ? o : null; } if (a === 'sikap') { o.jadi = garis(e.jadi) === 'berbaring' ? 'rebah' : garis(e.jadi); if (!K.SIKAP.includes(o.jadi) || (o.jadi !== 'berdiri' && !W.duduk) || (['rebah', 'tidur', 'bangun'].includes(o.jadi) && !W.rebah)) return null; return o; }
  if (a === 'jalan') { const g = garis(e.ke); o.ke = ['keluar', 'kiri', 'tengah', 'kanan'].includes(g) || TITIK[t][g] ? g : 'kanan'; if (e.lari) o.lari = true; return o; }
  if (a === 'pegang') { if (!ambil(true)) return null; const d = garis(e.dari) === 'orang' && W.orang ? 'orang' : e.dari ? letak(e.dari, t, 'dari') : ''; if (d && !TANGAN.includes(d)) o.dari = d; return o; } if (a === 'lepas') { const d = e.ke ? letak(e.ke, t) : ''; if (d && !TANGAN.includes(d)) o.ke = d; return o; }
  if (a === 'muncul' || a === 'kosong') { if (!ambil(true)) return null; o.di = letak(e.di, t); if (TANGAN.includes(o.di)) o.di = letak('', t); if (a === 'muncul' && jml > 1) o.jumlah = Math.min(jml, 6); return o; }
  if (a === 'numpuk') { o.benda = B(e.benda); if (!o.benda.length) return null; o.di = letak(e.di, t); if (!awal) { const s = [o.saat || []].flat(); o.saat = s.slice(0, Math.max(o.benda.length, 1)); if (!s.length) delete o.saat; else if (s.length < o.benda.length) o.benda = o.benda.slice(0, s.length); } return o; }
  if (a === 'hilang') { ambil(); o.di = letak(e.di, t); if (TANGAN.includes(o.di)) return null; if (jml > 0) o.jumlah = jml; return o; } if (a === 'cari') { o.di = letak(e.di, t); return TANGAN.includes(o.di) ? null : o; }
  if (a === 'buka' || a === 'tutup') { const g = garis(e.apa_yang || e.benda || e.di); o.apa_yang = Object.keys(W.wadah || {}).find((x) => x === g || g.includes(x)); return o.apa_yang ? o : null; } if (a === 'pakai' || a === 'copot') { o.benda = garis(e.benda); return K.PAKAI.includes(o.benda) ? o : null; }
  if (a === 'papan') { o.teks = potong(e.teks, 24); if (e.teks2) o.teks2 = potong(e.teks2, 24); return o.teks ? o : null; } if (a === 'angka') { const v = (x) => Number(String(x == null ? '' : x).replace(/[^\d.-]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '')); o.label = potong(e.label || 'Total', 24); o.dari = v(e.dari) || 0; o.ke = v(e.ke); if (!Number.isFinite(o.ke) || e.ke == null) return null; const s = garis(e.satuan); if (['rp', 'persen'].includes(s)) o.satuan = s; else if (o.ke >= 1000) o.satuan = 'rp'; if (e.buruk) o.buruk = true; return o; }
  if (a === 'jam') { o.ke = JAMKU(e.ke); if (JAMKU(e.dari)) o.dari = JAMKU(e.dari); return o.ke ? o : null; } if (a === 'pikir') { const b = B(e.benda).slice(0, 3); if (b.length) o.benda = b.length > 1 ? b : b[0]; else o.teks = potong(e.teks, 24); return o.benda || o.teks ? o : null; }
  if (a === 'bilang') { o.teks = potong(e.teks, 44); const s = kecil(e.siapa) === 'kamu' ? '' : orang(e.siapa); if (e.siapa && kecil(e.siapa) !== 'kamu' && (!s || !W.orang)) return null; if (s) o.siapa = s; return o.teks ? o : null; }
  if (a === 'orang') { o.siapa = orang(e.siapa); if (!o.siapa || !W.orang) return null; if (gaya(e.gaya)) o.gaya = gaya(e.gaya); if (e.bawa && barang(e.bawa)) o.bawa = barang(e.bawa); return o; } if (a === 'orang_pergi') return W.orang ? o : null;
  if (a === 'antre') { if (t !== 'antrean' || !(jml >= 0)) return null; o.jumlah = Math.min(jml, 5); if (garis(e.baris) === 'sebelah') o.baris = 'sebelah'; return o; } if (a === 'waktu') { o.jadi = kecil(e.jadi); return K.WAKTU.includes(o.jadi) ? o : null; } if (a === 'cuaca') { o.jadi = /hujan/.test(kecil(e.jadi)) ? 'hujan' : 'cerah'; return W.luar || ['teras', 'jalan', 'minimarket_depan'].includes(t) ? o : null; } if (a === 'lampu') { o.jadi = /mati|padam/.test(kecil(e.jadi)) ? 'mati' : 'nyala'; return o; }
  if (a === 'tanda') { o.jenis = garis(e.jenis); if (!K.TANDA.includes(o.jenis)) return null; const d = e.di && letak(e.di, t, 'dari'); if (d && !TANGAN.includes(d)) o.di = d; return o; }
  if (a === 'hp') { o.layar = garis(e.layar); if (!K.LAYAR.includes(o.layar)) return null; if (barang(e.benda)) o.benda = barang(e.benda); for (const w of ['teks', 'nama', 'dari']) if (typeof e[w] === 'string' && e[w].trim() && o.layar !== 'baterai') o[w] = potong(e[w], w === 'teks' ? 48 : 18); if (o.layar === 'belanja') { if (!o.benda) return null; o.harga = Math.round(Number(String(e.harga || '').replace(/\D/g, ''))) || 25000; } if (o.layar === 'alarm') { o.jam = JAMKU(e.jam) || '05.00'; if (e.dering) o.dering = true; } if (o.layar === 'baterai') { o.dari = Math.min(100, Math.max(0, Number(e.dari) || 5)); o.angka = Math.min(100, Math.max(0, Number(e.angka) || 0)); } if (o.layar === 'foto') { o.benda = o.benda || 'nasi_piring'; if (Number(e.suka) >= 0) o.suka = Number(e.suka); } if (o.layar === 'video') o.benda = o.benda || 'kucing'; if (o.layar === 'chat' && !o.teks) return null; return o; }
  return a === 'hp_tutup' ? o : null;
}

/** pilihan = [{ no, awal[], kejadian[], nama, isi[], baru, tekan[] }]; kalimat = [{ teks, tempat, waktu, puncak, kelihatan }] sesudah dirapikan penulis */
function rapikan(pilihan, kalimat) {
  const P = Array.isArray(pilihan) ? pilihan : [], bernomor = P.some((x) => x && Number(x.no) > 0), diganti = []; let tangan = '', nama = {};
  const ks = kalimat.map((k, i) => {
    const p = (bernomor ? P.find((x) => x && Number(x.no) === i + 1) : P[i]) || {}, ws = kata(k.teks), akhir = i === kalimat.length - 1, gantiGambar = !i || k.tempat !== kalimat[i - 1].tempat || p.baru === true, o = { teks: k.teks, tempat: k.tempat, ...(k.waktu ? { waktu: k.waktu } : {}), ...(k.celah ? { celah: k.celah } : {}), ...(k.diam ? { diam: true } : {}) };
    const tk = (Array.isArray(p.tekan) ? p.tekan : [p.tekan]).map((x) => saat(x, ws)).filter((x) => x && !['awal', 'akhir'].includes(x)).map((x) => x.split('#')[0]).slice(0, 2); if (tk.length) o.tekan = tk; if (akhir) return { ...o, kejadian: [] };
    if (p.baru === true && i && k.tempat === kalimat[i - 1].tempat) o.baru = true; const nm = potong(p.nama, 16).toUpperCase(); if (nm && ['toko', 'warung', 'antrean', 'jalan'].includes(k.tempat)) nama[k.tempat] = nm; if (nama[k.tempat]) o.nama = nama[k.tempat]; const isi = [p.isi || []].flat().map((b) => (garis(b) === 'cermin' ? 'cermin' : barang(b))).filter(Boolean).slice(0, 4); if (isi.length && k.tempat === 'toko') o.isi = isi;
    let awal = gantiGambar ? (Array.isArray(p.awal) ? p.awal : []).map((e) => satu(e, k, ws, true)).filter((e) => e && !['gaya', 'papan', 'angka', 'jam', 'tanda', 'cari', 'kosong'].includes(e.apa)).slice(0, 6) : [], kej = (Array.isArray(p.kejadian) ? p.kejadian : []).map((e) => satu(e, k, ws, false)).filter(Boolean);
    if (!kej.some((e) => !HIASAN.includes(e.apa)) && !(gantiGambar && awal.length)) { diganti.push(i + 1); const d = dariKata(kalimat, i); kej = [...d.filter((e) => e.apa !== 'gaya' || !kej.some((x) => x.apa === 'gaya')), ...kej]; }
    const panel = [...new Set(kej.filter((e) => PANEL.includes(e.apa)).map((e) => e.apa))]; if (panel.length > 1) kej = kej.filter((e) => !PANEL.includes(e.apa) || e.apa === panel[0]); // satu macam panel per kalimat
    const h = []; let g = 0, lain = 0; for (const e of kej) { if (e.apa === 'gaya' ? g++ < 2 : lain++ < 5) h.push(e); } kej = h;
    if (!kej.some((e) => e.apa === 'gaya')) kej.push({ apa: 'gaya', jadi: k.diam ? 'tepuk_jidat' : gayaDari(k.teks) || (i ? 'biasa' : 'senang') });
    for (const [asal, L] of [['awal', awal], ['kejadian', kej]]) for (let q = 0; q < L.length; q++) { const e = L[q]; if (e.apa === 'pegang') tangan = e.benda; if (e.apa === 'lepas') tangan = ''; if (e.apa === 'numpuk' && TANGAN.includes(e.di) && !TITIK[k.tempat][e.di] && tangan !== e.di) { if (gantiGambar && asal === 'kejadian') awal.push({ apa: 'pegang', benda: e.di }); else L.splice(q++, 0, { apa: 'pegang', benda: e.di }); tangan = e.di; } }
    let baris = null; const cocok = (e) => { if (e.apa !== 'antre' || e.baris) return true; if (baris != null && e.jumlah > baris) return false; baris = e.jumlah; return true; }; if (k.tempat === 'antrean') { if (gantiGambar && !awal.some((e) => e.apa === 'antre' && !e.baris)) awal.push({ apa: 'antre', jumlah: 3 }); baris = 9; awal = awal.filter(cocok); kej = kej.filter(cocok); }
    cocokkanAngka(k.teks, kej); return { ...o, ...(awal.length ? { awal } : {}), kejadian: kej };
  });
  // barisan di depan kamu dalam satu gambar yang menyambung hanya boleh berkurang
  let b = 9; ks.forEach((k, i) => { if (!i || k.baru || k.tempat !== ks[i - 1].tempat) b = 9; for (const L of ['awal', 'kejadian']) if (k[L]) k[L] = k[L].filter((e) => { if (e.apa !== 'antre' || e.baris) return true; if (e.jumlah > b) return false; b = e.jumlah; return true; }); });
  return { kalimat: ks, diganti };
}
/** angka di layar disamakan dengan yang diucapkan */
function cocokkanAngka(teks, kej) {
  const u = M.angkaUcap(teks); if (!u.length) return; const dekat = (v) => u.some((x) => Math.abs(v - x) <= x * 0.15); const a = kej.find((e) => e.apa === 'angka' && e.satuan === 'rp'); if (a && !dekat(a.ke)) a.ke = u[u.length - 1];
  const h = kej.filter((e) => e.apa === 'hp' && e.layar === 'belanja'); if (h.length && !h.some((e) => dekat(e.harga))) h[h.length - 1].harga = u[0];
}

// ---------------------------------------------------------------- kejadian dari kata (cadangan tanpa Gemini)
const GAYA_KATA = [[/kaget|loh|lho|astaga|tiba-tiba|ternyata|malah/, 'kaget'], [/panik|buru-buru|telat|lari/, 'panik'], [/bingung|kok |mana ya|lupa/, 'bingung'], [/kesal|sebal|nyebelin|lama banget/, 'kesal'], [/sedih|sayangnya|habis|gagal|nyesel/, 'sedih'], [/capek|ngantuk|lelah|berat/, 'lelah'], [/malu|nggak enak/, 'malu'], [/bangga|hemat|niatnya|keren/, 'bangga'], [/mikir|kepikiran|pilih/, 'mikir'], [/semangat|langsung|yakin/, 'semangat'], [/enak|asyik|senang|lumayan/, 'senang']];
const gayaDari = (t) => (GAYA_KATA.find(([r]) => r.test(kecil(t))) || [])[1] || '';
/** barang yang disebut kalimat: [{ benda, saat }] */
const BUKAN_BARANG = new Set(['jam', 'tv', 'air', 'es', 'tas', 'minum', 'daftar', 'pot', 'kantong', 'makanan', 'kotak', 'bunga']);
function barangDi(teks) { const ws = kata(teks), h = []; ws.forEach((w, i) => { const a = polos(w).replace(/nya$/, ''); if (BUKAN_BARANG.has(a)) return; const dua = i + 1 < ws.length ? a + '_' + polos(ws[i + 1]).replace(/nya$/, '') : '', b = (dua && (U[dua] ? dua : BARANG_LAIN[dua])) || (U[a] ? a : BARANG_LAIN[a]); if (b && !h.some((x) => x.benda === b)) h.push({ benda: b, saat: polos(w) }); }); return h; }
const ANGKA_JAM = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10, sebelas: 11 };
/** "udah jam sembilan malam" -> { dari: '19.00', ke: '21.00', saat } */
function jamUcap(teks) {
  const s = kecil(teks), m = s.match(/jam (dua belas|sepuluh|sebelas|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan)(?![a-z])(?: (?:lewat|kurang) [a-z]+)?(?: (pagi|siang|sore|malam))?/); if (!m) return null; let j = m[1] === 'dua belas' ? 12 : ANGKA_JAM[m[1]]; if ((m[2] === 'malam' && j >= 6 && j < 12) || (['siang', 'sore'].includes(m[2]) && j < 7)) j += 12; if (m[2] === 'malam' && j === 12) j = 0;
  const f = (x) => String((x + 24) % 24).padStart(2, '0') + '.00'; return { saat: 'jam', apa: 'jam', dari: f(j - 2), ke: f(j) };
}
function dariKata(kalimat, i) {
  const k = kalimat[i], t = k.tempat, W = TU[t], s = kecil(k.teks), ws = kata(k.teks), o = [], B = barangDi(k.teks).filter((x) => x.benda !== 'kursi' || t === 'toko'), di = letak('', t), kapan = (r) => { const x = ws.find((w) => r.test(kecil(w))); return x ? { saat: polos(x) } : {}; };
  const wadah = Object.keys(W.wadah || {}).find((w) => s.includes(w)); if (wadah && /buka|intip|cek/.test(s)) o.push({ ...kapan(new RegExp(wadah)), apa: 'buka', apa_yang: wadah }); else if (wadah && /tutup/.test(s)) o.push({ ...kapan(/tutup/), apa: 'tutup', apa_yang: wadah });
  if (W.duduk && /duduk|sofa|nonton/.test(s)) o.push({ ...kapan(/duduk|sofa|nonton/), apa: 'sikap', jadi: 'duduk' }); else if (W.rebah && /tidur|merem/.test(s)) o.push({ ...kapan(/tidur|merem/), apa: 'sikap', jadi: 'tidur' }); else if (W.rebah && /rebah/.test(s)) o.push({ ...kapan(/rebah/), apa: 'sikap', jadi: 'rebah' }); else if (W.rebah && /bangun|kebangun/.test(s)) o.push({ ...kapan(/bangun/), apa: 'sikap', jadi: 'bangun' });
  const jm = jamUcap(k.teks); if (jm && i) o.push(jm);
  if (/hujan/.test(s) && ['teras', 'jalan', 'minimarket_depan'].includes(t)) o.push({ ...kapan(/hujan/), apa: 'cuaca', jadi: /berhenti|reda/.test(s) ? 'cerah' : 'hujan' }); if (/lampu.*mati|mati lampu|gelap/.test(s)) o.push({ ...kapan(/mati|gelap/), apa: 'lampu', jadi: 'mati' });
  const siapa = W.orang && K.ORANG.find((x) => new RegExp(`(^|[^a-z])${x}(nya)?([^a-z]|$)`).test(s)); if (siapa) o.push({ ...kapan(new RegExp(siapa)), apa: 'orang', siapa });
  if (B.length && B[0].benda !== 'hp') { const b = B[0]; if (/ambil|bawa|beli|pegang|pakai|angkat/.test(s)) o.push({ saat: b.saat, apa: 'pegang', benda: b.benda }); else if (/hilang|nggak ada|ketinggalan|lupa/.test(s)) o.push({ saat: b.saat, apa: 'kosong', benda: b.benda, di }); else B.slice(0, 3).forEach((x) => o.push({ saat: x.saat, apa: 'muncul', benda: x.benda, di })); } else if (B.length) o.push({ saat: B[0].saat, apa: 'pegang', benda: 'hp' });
  if (!o.length) { const lalu = kalimat[i - 1]; o.push(W.mulaiDuduk || ['meja', 'meja_makan', 'warung'].includes(t) ? { apa: 'pikir', teks: '?' } : { apa: 'jalan', ke: i % 2 ? 'kanan' : lalu && lalu.tempat === t ? 'kiri' : 'tengah' }); }
  o.push({ apa: 'gaya', jadi: k.diam ? 'tepuk_jidat' : gayaDari(k.teks) || 'biasa' }); return o;
}

// ---------------------------------------------------------------- kode memperbaiki sendiri
const diamnya = (h) => h.mutu.reduce((a, m) => { const x = m.match(/^detik (\d+) sampai (\d+) .*tidak berganti/); return a + (x ? Math.max(0, x[2] - x[1] - 6) : 0); }, 0); // detik gambar diam: perbaikan sebagian tetap dihitung maju
const nilai = (h) => h.wajib.length * 20 + h.mutu.length * 6 + Math.min(5, h.ringan.length) + diamnya(h) * 0.3;
const BAWAH = ['lantai', 'jalan', 'halaman']; // pilihan terakhir untuk menaruh barang
/** perubahan kecil yang masuk akal untuk satu masalah: [naskah baru, ...] */
function usul(n, masalah) {
  const m = String(masalah), a = Number((m.match(/kalimat (\d+)/) || [])[1]) - 1, b = Number((m.match(/kalimat \d+ sampai (\d+)/) || [])[1]) - 1, N = n.kalimat.length, h = [], ubah = (f) => { const x = klon(n); if (f(x.kalimat, x) !== false) h.push(x); }; if (!(a >= 0 && a < N)) return h;
  const dalam = []; for (let i = a; i <= (b >= 0 ? Math.min(b, N - 2) : a); i++) dalam.push(i); const T = (i) => TU[n.kalimat[i].tempat], depan = (i, e) => ubah((k) => { k[i].kejadian = [e, ...(k[i].kejadian || []).filter((x) => x.apa !== e.apa || x.saat)]; });
  const gerakkan = (i) => { const t = n.kalimat[i].tempat; if (i >= N - 1) return; if (!['meja', 'meja_makan', 'warung', 'antrean'].includes(t)) for (const ke of ['kanan', 'kiri', 'tengah']) depan(i, { apa: 'jalan', ke }); if (T(i).duduk && !['meja', 'meja_makan', 'warung'].includes(t)) { depan(i, { apa: 'sikap', jadi: 'duduk' }); depan(i, { apa: 'sikap', jadi: 'berdiri' }); } if (T(i).rebah) depan(i, { apa: 'sikap', jadi: 'rebah' }); for (const x of barangDi(n.kalimat[i].teks).slice(0, 2)) ubah((k) => { k[i].kejadian = [{ saat: x.saat, apa: 'pegang', benda: x.benda }, ...k[i].kejadian]; }); for (const g of ['lelah', 'bingung', 'semangat', 'mikir']) ubah((k) => { k[i].kejadian = [{ apa: 'gaya', jadi: g }, ...k[i].kejadian.filter((x) => x.apa !== 'gaya')]; }); };
  const buang = (i, cocok = () => true) => ['kejadian', 'awal'].forEach((L) => (n.kalimat[i][L] || []).forEach((e, j) => { if (e.apa !== 'gaya' && cocok(e)) ubah((k) => { k[i][L].splice(j, 1); }); }));
  if (/letak dan pose/.test(m)) { for (const i of [dalam[1], dalam[2], dalam[0], ...dalam.slice(3)].filter((i) => i != null)) gerakkan(i); }
  else if (/tidak punya kejadian/.test(m)) { const d = dariKata(n.kalimat, a).filter((e) => e.apa !== 'gaya'); ubah((k) => { k[a].kejadian = [...d, ...k[a].kejadian]; }); gerakkan(a); for (const x of barangDi(n.kalimat[a].teks).slice(0, 2)) ubah((k) => { k[a].kejadian.push({ saat: x.saat, apa: 'pikir', benda: x.benda }); }); }
  else if (/tidak berganti/.test(m)) { for (const i of [...dalam].reverse()) buang(i, (e) => [...PANEL, 'pikir', 'bilang', 'tanda', 'orang', 'jalan', 'cari', 'kosong'].includes(e.apa)); for (const i of dalam) gerakkan(i); for (const i of dalam) buang(i); }
  else if (/pukulan akhir/.test(m)) { // benda yang jadi pukulan akhir: kelihatan utuh, besar, dan mukanya tidak tertawa
    const t = n.kalimat[a].tempat, letak2 = Object.keys(TITIK[t]).filter((z) => z !== 'dinding').sort((x, y) => BAWAH.indexOf(x) - BAWAH.indexOf(y)), taruh = (e) => ubah((k) => { k[a].kejadian = [...(k[a].kejadian || []).filter((x) => x.apa !== 'gaya'), e, { saat: 'akhir', apa: 'gaya', jadi: 'tepuk_jidat' }]; });
    if (/malah tertawa/.test(m)) for (const jadi of ['malu', 'tepuk_jidat', 'bengong', 'lelah']) ubah((k) => { const g = (k[a].kejadian || []).filter((e) => e.apa === 'gaya').pop(); if (g) g.jadi = jadi; else k[a].kejadian = [...(k[a].kejadian || []), { apa: 'gaya', jadi }]; });
    else if (/cuma muka/.test(m)) { for (const x of barangDi(n.kalimat[a].teks)) for (const di of letak2.filter((z) => !(T(a).wadah || {})[z])) taruh({ saat: x.saat, apa: 'muncul', benda: x.benda, di }); for (const x of barangDi(n.kalimat.slice(0, a).map((k) => k.teks).join(' ')).slice(-2)) for (const di of letak2.slice(0, 2)) taruh({ apa: 'muncul', benda: x.benda, di }); }
    else { for (const ke of ['kanan', 'kiri']) { ubah((k) => { k[a].awal = [...(k[a].awal || []).filter((e) => e.apa !== 'jalan'), { apa: 'jalan', ke }]; }); depan(a, { apa: 'jalan', ke }); } (n.kalimat[a].kejadian || []).forEach((e, j) => { if (e.di) for (const z of letak2) if (z !== e.di) ubah((k) => { k[a].kejadian[j].di = z; }); if (e.apa === 'muncul') for (const jumlah of [3, 5]) if ((e.jumlah || 1) < jumlah) ubah((k) => { k[a].kejadian[j].jumlah = jumlah; }); }); }
  }
  else if (/masih dipegang sampai/.test(m)) ubah((k) => { k[a].awal = [{ apa: 'lepas' }, ...(k[a].awal || [])]; });
  else if (/makanan \(/.test(m)) { const nb = garis((m.match(/makanan \(([a-z_ ]+)\)/) || [])[1]); for (const di of Object.keys(TITIK[n.kalimat[a].tempat]).filter((z) => z !== 'dinding' && !BAWAH.includes(z) && !(T(a).wadah || {})[z])) ubah((k) => { for (const L of ['awal', 'kejadian']) (k[a][L] || []).forEach((e) => { for (const w of ['di', 'ke']) if ([e.benda].flat().includes(nb) && BAWAH.includes(e[w])) e[w] = di; }); }); ubah((k) => { for (const L of ['awal', 'kejadian']) (k[a][L] || []).forEach((e) => { if (e.apa === 'muncul' && e.benda === nb) { e.apa = L === 'awal' ? 'pegang' : 'pikir'; delete e.di; delete e.jumlah; } }); }); }
  else if (/ada dua/.test(m)) { const [, , di] = m.match(/ada dua ([a-z_ ]+), satu di ([a-z_]+)/) || [], nb = garis((m.match(/ada dua ([a-z_ ]+),/) || [])[1]); if (di) ubah((k) => { k[a].awal = [{ apa: 'hilang', di, benda: nb }, ...(k[a].awal || [])]; }); }
  else if (/tidur sambil berdiri/.test(m)) for (const jadi of T(a).rebah ? ['tidur', 'duduk'] : T(a).duduk ? ['duduk'] : []) { ubah((k) => { k[a].awal = [...(k[a].awal || []), { apa: 'sikap', jadi }]; }); ubah((k) => { k[a].kejadian = [{ apa: 'sikap', jadi }, ...(k[a].kejadian || []).filter((e) => e.apa !== 'jalan')]; }); }
  else if (/tidak kelihatan/.test(m)) { const [, b0, st] = m.match(/: ([a-z_]+) disebut \("([^"]+)"\)/) || []; if (b0) { for (const di of Object.keys(TITIK[n.kalimat[a].tempat]).filter((z) => z !== 'dinding' && !(T(a).wadah || {})[z]).sort((x, y) => BAWAH.indexOf(x) - BAWAH.indexOf(y))) { ubah((k) => { k[a].kejadian = [...(k[a].kejadian || []), { saat: st, apa: 'muncul', benda: b0, di }]; }); if (!BAWAH.includes(di)) ubah((k) => { k[a].kejadian = [{ apa: 'jalan', ke: di }, ...(k[a].kejadian || []).filter((e) => e.apa !== 'jalan'), { saat: st, apa: 'muncul', benda: b0, di }]; }); } ubah((k) => { k[a].kejadian = [...(k[a].kejadian || []), { saat: st, apa: 'pikir', benda: b0 }]; }); } }
  else if (/kartu judul/.test(m)) { ubah((k) => { k[0].awal = (k[0].awal || []).filter((e) => e.apa !== 'sikap'); }); ubah((k, x) => { const w = kata(x.hook.teks); if (w.length < 3) return false; x.hook = { teks: w.slice(0, 3).join(' '), sorot: '' }; }); }
  else { const nm = (m.match(/tertutup (?:panel )?([a-z_]+)|: ([a-z_]+) (?:di|terpotong)/) || []).slice(1).find(Boolean) || ''; if (U[nm]) ubah((k) => { for (let i = 0; i <= a; i++) for (const L of ['kejadian', 'awal']) if (k[i][L]) k[i][L] = k[i][L].filter((e) => !(e.benda === nm && ['muncul', 'kosong'].includes(e.apa))); }); buang(a, (e) => [e.apa, e.benda, e.siapa, e.layar].flat().includes(nm)); for (const w of ['di', 'ke']) (n.kalimat[a].kejadian || []).forEach((e, j) => { if (e[w] && TITIK[n.kalimat[a].tempat][e[w]]) for (const z of Object.keys(TITIK[n.kalimat[a].tempat])) if (z !== e[w] && z !== 'dinding') ubah((k) => { k[a].kejadian[j][w] = z; }); }); if (!/ringan/.test(m)) { gerakkan(a); buang(a); if (a) buang(a - 1); } }
  return h;
}
/** ops: { penutupLalu, maks: percobaan, lamaMs } */
function rawat(naskah, ops = {}) {
  const mulai = Date.now(), maks = ops.maks || 140, lama = ops.lamaMs || 40000, lihat = (x) => M.semua(x, ops); let n = klon(naskah), h = lihat(n), coba = 1; const pernah = new Set(), bisa = (m) => /letak dan pose|tidak punya kejadian|tidak berganti|kartu judul|dtk \(kalimat|kalimat \d+, |masih dipegang|ada dua|sambil berdiri|tidak kelihatan|makanan \(|pukulan akhir/.test(m);
  while (nilai(h) && coba < maks && Date.now() - mulai < lama) {
    let maju = false; for (const m of [...h.wajib, ...h.mutu, ...h.ringan.slice(0, 3)]) {
      if (!bisa(m)) continue; const kunci = m + '|' + JSON.stringify(n.kalimat.map((k) => k.kejadian)); if (pernah.has(kunci)) continue; pernah.add(kunci); let baik = null; for (const u of usul(n, m).slice(0, 26)) { if (coba >= maks || Date.now() - mulai >= lama) break; if (CP.masalah(u).length > CP.masalah(n).length) continue; coba++; const z = lihat(u); if (nilai(z) < nilai(baik ? baik.z : h)) { baik = { u, z }; if (nilai(z) <= nilai(h) - 6 && z.wajib.length <= h.wajib.length && !(h.wajib.length && z.wajib.length)) break; } }
      if (baik) { n = baik.u; h = baik.z; maju = true; break; }
    }
    if (!maju) break;
  }
  return { naskah: n, h, coba };
}
module.exports = { tempat, barang, saat, menuTempat, menuKejadian, menuBarang, rapikan, dariKata, barangDi, rawat, nilai, usul };
