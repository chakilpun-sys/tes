'use strict';
/**
 * Perakit cerita keluarga: kalimat + pilihan bidikan -> naskah film yang sah (mesin3d/film/BACA.md), tanpa kuota.
 * Pilihan sutradara yang keliru dibetulkan di sini lebih dulu: cuaca dan keadaan rumah mengikuti cerita, kejadian yang disebut diperagakan, benda ditaruh di tangan orangnya,
 * potongan kosong atau hewan nyasar diganti orang yang sedang berbuat. Yang benar-benar tidak bisa dibetulkan dikembalikan ke AI.
 */
const B = require('./bidikan-keluarga'), P = require('./periksa-keluarga'), J = require('./kejadian-keluarga');
const kt = (s) => String(s || '').trim().split(/\s+/).filter(Boolean), bersih = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ''), salin = (x) => JSON.parse(JSON.stringify(x)), HURUF = ['a', 'b', 'c', 'd', 'e'];
const G_SAH = new Set([...B.GERAK, 'jemur', 'lari', 'jalan']);

/** nama emosi dan gerak yang sering dikarang AI -> yang ada di mesin */
const SERUPA = { girang: 'tertawa', gembira: 'senang', bahagia: 'senang', kagum: 'senang', takjub: 'kaget', semangat: 'senang', serakah: 'licik', usil: 'licik', jahil: 'licik', heran: 'bingung', serius: 'datar', polos: 'netral', biasa: 'netral', cemas: 'takut', khawatir: 'takut', gugup: 'panik', terkejut: 'kaget', kesal: 'marah', cemberut: 'marah', ngambek: 'marah', capek: 'malas', lelah: 'malas', bosan: 'malas', mual: 'jijik', santai: 'lega', tenang: 'lega', puas: 'bangga', sombong: 'bangga', gengsi: 'bangga', yakin: 'bangga', kecewa: 'sedih', menyesal: 'malu', tertidur: 'tidur', cuek: 'datar', menangis: 'nangis', tegang: 'takut' };
const SERUPA_GERAK = { berdiri: 'diam', menggeleng: 'geleng', mengangguk: 'angguk', nangis: 'tangis', mengintip: 'intip', menunjuk: 'tunjuk', bersedekap: 'lipat', tolak_pinggang: 'pinggang', tepuk_tangan: 'tepuk', membaca: 'baca', menulis: 'tulis', menyapu: 'sapu', menelepon: 'telepon', dadah: 'lambai', tidur: 'diam', duduk: 'diam', menjemur: 'jemur' };
const emosiSah = (e) => { const x = String(e || '').toLowerCase().trim(); return B.EMOSI.includes(x) ? x : SERUPA[x] || ''; }, gerakSah = (g) => { const x = String(g || '').toLowerCase().trim().replace(/\s+/g, '_'); return G_SAH.has(x) ? x : SERUPA_GERAK[x] || ''; };
/** wajah tertawa, bangga, dan licik setengah merem: dari layar HP terbaca mengantuk. Yang menutup mata hanya dipakai untuk kalimat jatuh dari dekat */
const TERBACA = { tertawa: 'senang', bangga: 'senang', licik: 'nyengir' };
/** satu pilihan dari AI -> bentuk baku; yang tidak dikenal dibuang dengan catatan */
function baku(q0, k, info, catat) {
  if (!q0 || typeof q0 !== 'object') return null; const q = {}, id = String(q0.bidikan || '').trim(); if (!B.BIDIKAN[id]) { catat(`bidikan "${id}" tidak dikenal`); } q.bidikan = id;
  q.tempat = B.TEMPAT[q0.tempat] ? q0.tempat : k.tempat; q.waktu = B.WAKTU.includes(q0.waktu) ? q0.waktu : k.waktu; if (B.CUACA[q0.cuaca]) q.cuaca = q0.cuaca; else if (k.cuaca || q0.hujan || k.hujan) q.cuaca = k.cuaca || 'hujan'; if (B.KEADAAN[q0.keadaan] && B.KEADAAN[q0.keadaan](q.tempat)) q.keadaan = q0.keadaan; else if (k.keadaan && B.KEADAAN[k.keadaan] && B.KEADAAN[k.keadaan](q.tempat)) q.keadaan = k.keadaan; if (q0.gosong) q.gosong = true;
  const orang = HURUF.map((h) => q0[h]).concat(Array.isArray(q0.tokoh) ? q0.tokoh : []).filter(Boolean).map((o) => (typeof o === 'string' ? { siapa: o } : o)), ada = new Set(); let n = 0;
  for (const o of orang) { const s = String(o.siapa || '').toLowerCase().trim(); if (!s || !B.TOKOH[s] || ada.has(s)) { if (s && !B.TOKOH[s] && s !== info.pencerita) catat(`tokoh "${s}" tidak dikenal`); continue; } if (n > 4) break; ada.add(s); const r = { siapa: s };
    const baca = (e) => (TERBACA[e] && !(k.jeda === 'lucu' && ['dekat', 'sendiri', 'umpet'].includes(id)) ? TERBACA[e] : e), ge = gerakSah(o.gerak), e1 = baca(emosiSah(o.emosi)), e2 = baca(emosiSah(o.emosi2)); if (ge) r.gerak = ge; else if (o.gerak) catat(`gerak "${o.gerak}" tidak dikenal`); if (e1) r.emosi = e1; else if (o.emosi) catat(`emosi "${o.emosi}" tidak dikenal`); if (e2) { r.emosi2 = e2; if (o.saat) r.saat = o.saat; }
    if (B.BARANG.includes(o.barang) || B.PEGANG.includes(o.barang)) r.barang = o.barang; if (o.lihat && (B.TOKOH[o.lihat] || o.lihat === 'kamera')) r.lihat = o.lihat; if (o.baju) r.baju = o.baju; q[HURUF[n++]] = r; }
  if (B.BARANG.includes(q0.barang)) q.barang = q0.barang; if (B.BARANG.includes(q0.barang2) && ['barang', 'barang_dan'].includes(id)) q.barang2 = q0.barang2; for (const f of ['jumlah', 'hilang']) if (q0[f] != null && q0[f] !== '' && Number.isFinite(+q0[f])) q[f] = +q0[f];
  if (emosiSah(q0.emosi)) q.emosi = emosiSah(q0.emosi); if (emosiSah(q0.emosi2)) { q.emosi2 = emosiSah(q0.emosi2); if (q0.saat) q.saat = q0.saat; } if (q0.acara) q.acara = q0.acara; if (B.BUNYI[q0.bunyi]) { q.bunyi = q0.bunyi; if (q0.saatBunyi) q.saatBunyi = q0.saatBunyi; }
  if (q0.jam) { const j = Array.isArray(q0.jam) ? q0.jam : String(q0.jam).split(/[:.]/); q.jam = [(+j[0] || 0) % 24, (+j[1] || 0) % 60]; } if (q0.kata) q.kata = String(q0.kata); return q;
}
/** kata yang dipakai "@kata" harus ada di kalimatnya */
function betulkanKata(q, k) { const W = kt(k.teks).map(bersih), ada = (w) => W.includes(bersih(w)) || W.some((x) => x.startsWith(bersih(w)) && bersih(w).length > 2); const cek = (o) => { if (o.saat && !ada(o.saat)) delete o.saat; else if (o.saat) o.saat = bersih(o.saat); if (o.saatBunyi && !ada(o.saatBunyi)) delete o.saatBunyi; }; cek(q); P.peran(q).forEach(cek); }

// ------------------------------------------------------------------ isian otomatis
/** pilihan yang sudah terbukti tembus atau menabrak perabot di kalimat itu tidak dipakai lagi */
const cap = (q) => [q.bidikan, q.tempat, P.peran(q).map((o) => o.siapa + ':' + (o.gerak || '')).join('+')].join('|');
const bisa = (q, k, info, v = 0) => { if (info.larang && (info.larang[k._no] || []).includes(cap(q))) return false; try { B.buat(q, { pencerita: info.pencerita, siapa: k.siapa || '', variasi: v }); return true; } catch { return false; } };
const dasarQ = (k) => ({ tempat: k.tempat, waktu: k.waktu, ...(k.cuaca ? { cuaca: k.cuaca } : {}), ...(k.keadaan ? { keadaan: k.keadaan } : {}) });
const EMOSI_KATA = [[/\b(marah|kesal|ngomel|ngamuk|cemberut)/, 'marah'], [/\b(takut|panik|gawat|(?<!nggak )buru-buru)/, 'panik'], [/\b(nangis|mewek)/, 'nangis'], [/\b(kaget|melotot|bengong)/, 'kaget'], [/\b(malu)/, 'malu'], [/\b(curiga|nuduh|dituduh)/, 'curiga'], [/\b(senang|girang|bangga|untung|joget|hore|lega)/, 'senang'], [/\b(sedih|kasihan|lemas)/, 'sedih'], [/\b(bingung|heran|mikir)/, 'bingung'], [/\b(ngantuk|malas)/, 'malas'], [/\b(diam-diam|pura-pura|ngumpetin|nyengir)/, 'nyengir']];
const emosiTeks = (t, e = 'netral') => (EMOSI_KATA.find(([r]) => r.test(String(t).toLowerCase())) || [])[1] || e;
/** orang terakhir yang dibicarakan sampai kalimat i */
function terakhir(kal, i, kecuali) { for (let n = i; n >= 0 && n > i - 5; n--) { const s = [...P.disebut(kal[n].teks), kal[n].siapa].filter((x) => x && x !== kecuali && !B.hewan(x)); if (s.length) return s[s.length - 1]; } return ''; }
/** barang yang dibicarakan kalimat ini */
function barangKalimat(k) { const L = J.bacaLihat(k.lihat); if (L.barang) return L.barang; const t = String(k.teks).toLowerCase(); for (const [r, c] of P.KATA_BENDA) if (c.b && r.test(t)) return c.b.find((x) => B.BARANG.includes(x)) || ''; return ''; }
/** orang yang seharusnya ada di gambar kalimat i, pelakunya di depan */
function orangKalimat(kal, i, info, L = []) { const k = kal[i], s = [...(k.siapa ? [k.siapa] : []), ...J.bacaLihat(k.lihat).siapa, ...P.disebut(k.teks), ...L.flatMap((q) => P.peran(q).map((o) => o.siapa))], t = terakhir(kal, i); if (t) s.push(t); if (!s.length) s.push(info.tokoh || 'ibu'); return [...new Set(s)].filter((x) => B.TOKOH[x]); }
/**
 * Gambar untuk kalimat tanpa pilihan (atau yang pilihannya dibuang): isian "lihat" dari penulis, kejadian di kalimatnya, orang yang dibicarakan, lalu penceritanya. Tidak pernah ruangan kosong.
 * hindari = kunci gambar tetangga yang tidak boleh sama.
 */
function bawaan(kal, i, info, hindari = []) {
  const k = kal[i], t = dasarQ(k), O = orangKalimat(kal, i, info), e = emosiTeks(k.teks), L = J.bacaLihat(k.lihat), C = [], orang = (s) => ({ siapa: s, emosi: e }), kp = { ...k, pencerita: info.pencerita };
  if (!L.kosong) { const q = J.bidikanLihat(L, kp, e); if (q && (!k.siapa || P.peran(q).some((o) => o.siapa === k.siapa))) C.push({ ...t, ...q }); }
  if (k.siapa) C.push({ ...t, bidikan: 'dekat', a: orang(k.siapa) }, { ...t, bidikan: 'sendiri', a: orang(k.siapa) });
  for (const x of J.sebut(k)) { const q = x.jenis === 'keadaan' ? J.tampilKeadaan(x.id, kp, { a: orang(O[0]) }) : J.tampilPerbuatan(J.PER[x.id], kp, [orang(x.siapa || O[0]), ...O.filter((s) => s !== (x.siapa || O[0])).slice(0, 1).map(orang)], barangKalimat(k)); if (q) C.push({ ...t, ...q }); }
  const s = P.TIDAK_ADA.test(k.teks) ? [] : P.disebut(k.teks), rp = B.rumahPencerita(info.pencerita).includes(k.tempat); if (s.length > 1) C.push({ ...t, bidikan: 'berdua', a: orang(s[0]), b: orang(s[1]) }); if (s.length) C.push({ ...t, bidikan: i % 2 ? 'sendiri' : 'dekat', a: orang(s[0]) });
  if (rp && (/\b(aku|\w{3,}ku)\b/i.test(k.teks) || !O.length)) C.push({ ...t, bidikan: i % 2 ? 'pencerita_jauh' : 'pencerita', emosi: e }); if (rp && O.length) C.push({ ...t, bidikan: 'pencerita_dan', a: orang(O[0]) }); O.slice(0, 2).forEach((x) => C.push({ ...t, bidikan: 'dekat', a: orang(x) }, { ...t, bidikan: 'utuh', a: orang(x) })); if (rp) C.push({ ...t, bidikan: 'pencerita', emosi: e });
  return C.map(salin).find((q) => !hindari.includes(P.kunci(q)) && bisa(q, k, info)) || C.map(salin).find((q) => bisa(q, k, info)) || { ...t, bidikan: 'dekat', a: orang(O[0] || 'ibu') };
}

/** bidikan lain dengan orang yang sama; tidak pernah ruangan kosong */
function pengganti(q, info) {
  const n = P.peran(q).length, t = q.tempat, boleh = B.bolehDi(t, info.pencerita), L = n === 0 ? (q.cuaca ? ['langit', 'jendela'] : []).concat(q.barang ? ['barang'] : [], ['pencerita', 'pencerita_jauh']) : n === 1 ? (q.barang ? ['barang_dan', 'sendiri', 'dekat', 'pencerita_dan', 'utuh'] : ['dekat', 'sendiri', 'utuh', 'pencerita_dan', 'jauh']) : n === 2 ? ['berdua', 'balik_bahu', 'tuduh', 'jauh'] : n === 3 ? ['bertiga', 'rombongan', 'jauh'] : ['sekeluarga', 'rombongan'];
  return L.filter((x) => x !== q.bidikan && boleh.includes(x) && !(x === 'barang' && !q.barang)).map((x) => { const y = { ...salin(q), bidikan: x }; /* barangnya pindah ke tangan supaya tetap kelihatan */ if (y.a && y.barang && !y.a.gerak && ['sendiri', 'dekat', 'utuh', 'pencerita_dan'].includes(x) && (B.PEGANG.includes(y.barang) || B.BAWA.includes(y.barang))) { y.a.gerak = B.PEGANG.includes(y.barang) ? 'pegang' : 'bawa'; y.a.barang = y.barang; } return y; });
}
/** pilihan -> potongan syuting; kalau ditolak, dicoba berturut-turut: cermin, tanpa gerak yang bermasalah, bidikan pengganti */
function cobaBuat(q, k, info, v, catat) {
  const ktx = { pencerita: info.pencerita, siapa: k.siapa || '' }, coba = (x, w) => { if (info.larang && (info.larang[k._no] || []).includes(cap(x))) { sebab = 'menabrak di mesin gambar'; return null; } try { return { s: B.buat(x, { ...ktx, variasi: w }), q: x }; } catch (e) { sebab = e.message; return null; } }; let sebab = '', r = coba(q, v); if (r) return r; const s0 = sebab;
  const polos = (x) => { const y = salin(x); P.peran(y).forEach((o) => { if (['pegang', 'bawa'].includes(o.gerak) && !(B.PEGANG.includes(o.barang) || B.BAWA.includes(o.barang))) { delete o.gerak; } }); return y; };
  const denganTokoh = (x) => { if (!k.siapa || P.peran(x).some((o) => o.siapa === k.siapa)) return x; const y = salin(x); HURUF.forEach((h) => delete y[h]); y.a = { siapa: k.siapa, emosi: 'netral' }; y.bidikan = 'dekat'; return y; };
  const tanpaGerak = (x) => { const y = salin(x); P.peran(y).forEach((o) => { delete o.gerak; delete o.barang; }); return y; }, q1 = denganTokoh(polos(q));
  for (const x of [q1, ...pengganti(q1, info), tanpaGerak(q1), ...pengganti(tanpaGerak(q1), info)]) for (const w of [v, v + 1]) { r = coba(x, w); if (r) { catat(`${q.bidikan} diganti ${x.bidikan} (${s0})`); return r; } } return null;
}

/** "kata" tiap potongan kedua dan seterusnya: ada di kalimatnya, urut, dan tidak kembar; yang tidak bisa ditempatkan dibuang */
function rapikanKata(L, k) {
  const W = kt(k.teks).map(bersih); let batas = 0; L.forEach((q, j) => { if (!j) { delete q.kata; return; } let x = q.kata ? W.findIndex((w, z) => z > batas && (w === bersih(q.kata) || (bersih(q.kata).length > 2 && w.startsWith(bersih(q.kata))))) : -1; if (x < 1) x = Math.min(W.length - 1, Math.max(batas + 2, Math.round((W.length * j) / L.length))); if (x <= batas) x = -1; if (x > 0 && W.indexOf(W[x]) !== x) x = W.findIndex((w, z) => z > batas && z >= x && W.indexOf(w) === z); q._x = x; if (x > 0) { q.kata = W[x]; batas = x; } });
  return L.filter((q, j) => { const ok = !j || q._x > 0; delete q._x; return ok; });
}
/** "masih sarungan" di kalimat mana pun = Bapak (atau Kakek) memakai sarung di semua gambar hari itu, sampai dia ganti baju */
const HARI_BARU = /\b(besoknya|besok paginya|paginya|lusanya|malamnya|seminggu)\b/i;
function pakaianHari(kal, G) { let awal = 0; for (let i = 0; i <= kal.length; i++) if (i === kal.length || (i && !kal[i].siapa && HARI_BARU.test(kal[i].teks))) { const L = kal.slice(awal, i), a = L.findIndex((k) => P.SARUNGAN.test(k.teks)); if (a >= 0) { const g = L.findIndex((k, n) => n > a && /\bganti baju\b/i.test(k.teks)), s = P.disebut(L[a].teks).includes('kakek') ? 'kakek' : 'bapak'; for (let n = awal; n < (g < 0 ? i : awal + g); n++) G[n].forEach((q) => P.peran(q).forEach((o) => { if (o.siapa === s) o.baju = 'sarung'; })); } awal = i; } }
/** Karin yang sudah berjas hujan di luar tetap memakainya waktu berteduh di teras, selama hujannya belum berhenti dan dia belum masuk rumah */
function jasHujan(G) { let jas = false; G.flat().forEach((q) => { if (!q.cuaca || q.cuaca === 'mendung' || B.TEMPAT[q.tempat].dalam) { jas = false; return; } const o = P.peran(q).find((x) => x.siapa === 'karin'); if (!o) return; if (B.TERBUKA.includes(q.tempat)) jas = true; else if (jas && !o.baju) o.baju = 'hujan'; }); }
/** "embernya jadi tiga", "dua gelas" -> sebanyak itu pula di gambar */
const ANGKA = { dua: 2, tiga: 3, empat: 4, lima: 5, sepasang: 2 }, BUKAN_JUMLAH = /\b(jam|kali|hari|menit|malam|orang|puluh|belas|ratus|ribu)\b/;
function hitungBarang(kal, G) { G.forEach((L, i) => L.forEach((q) => { if (!['barang', 'barang_dan'].includes(q.bidikan) || q.jumlah || q.barang2) return; const r = P.KATA_BENDA.find(([, c]) => (c.b || []).includes(q.barang)), t = kal[i].teks.toLowerCase(), m = r && /\b(dua|tiga|empat|lima|sepasang)\b( \w+)?/.exec(t); if (m && r[0].test(t) && !BUKAN_JUMLAH.test(m[0])) q.jumlah = ANGKA[m[1]]; })); }
const paling = (n) => (n <= 4 ? 1 : n <= 9 ? 2 : 3);
/** pilihan mentah -> pilihan baku yang jumlah dan urutannya masuk akal */
function bakukan(kal, gambar, info, catat = () => {}) {
  const G = kal.map((k, i) => { const L = [].concat((gambar || [])[i] || []).map((q) => baku(q, k, info, (m) => catat(`kalimat ${i + 1}: ${m}`))).filter(Boolean).slice(0, paling(kt(k.teks).length)); L.forEach((q) => betulkanKata(q, k)); return L; });
  G.forEach((L, i) => { if (!L.length) { catat(`kalimat ${i + 1}: gambar kosong, diisi otomatis`); L.push(bawaan(kal, i, info, (G[i - 1] || []).slice(-1).map(P.kunci))); } });
  /* wajah curiga dan pose mikir paling banyak dua kali per cerita: lebih dari itu semua orang kelihatan sama */
  const hit = {}; G.flat().forEach((q) => P.peran(q).forEach((o) => { if (o.emosi === 'curiga' && (hit.c = (hit.c || 0) + 1) > 3) o.emosi = 'bingung'; if (o.gerak === 'mikir' && (hit.m = (hit.m || 0) + 1) > 2) delete o.gerak; })); return G.map((L, i) => rapikanKata(L, kal[i]));
}

/** potongan baru q masuk ke kalimat i di kata ke-w: ditambahkan bila muat, kalau tidak mengganti potongan yang paling tidak berguna */
function sisipkan(L, q, k, w, lemah = -1) {
  const n = kt(k.teks).length; q._tetap = 1; if (lemah >= 0 && L[lemah]) { if (L[lemah].kata) q.kata = L[lemah].kata; L[lemah] = q; }
  else if (L.length < paling(n)) { if (w <= Math.max(1, Math.floor(n / 2) - 1)) { L.unshift(q); if (L[1]) { const W = kt(k.teks), pt = W.findIndex((x, i) => i >= Math.max(w, 1) && i < n - 1 && /[.,?!]$/.test(x)); L[1].kata = bersih(W[pt > 0 ? pt + 1 : Math.min(n - 1, Math.max(w + 2, Math.ceil(n / 2)))]); } } else { q.kata = bersih(kt(k.teks)[w]); L.push(q); } }
  else { const j = L.findIndex((x) => !x._tetap); if (j < 0) return false; if (L[j].kata) q.kata = L[j].kata; L[j] = q; }
  const R = rapikanKata(L, k); L.length = 0; L.push(...R); return true;
}
/** perbaikan yang tidak butuh AI: kejadian diperagakan, benda ditaruh di tangan, potongan kosong diisi orang, kembar diganti */
function betulkanGambar(kal, G, info, catat) {
  for (let z = 0; z < 5; z++) {
    const M = P.periksaFilm(kal, G, info).filter((x) => x.jenis); if (!M.length) break; let ubah = 0; const kena = new Set();
    for (const m of M) {
      if (m.jenis === 'pencerita') { const rp = B.rumahPencerita(info.pencerita), c = kal.map((k, i) => i).filter((i) => rp.includes(kal[i].tempat) && !kal[i].siapa && !G[i].some((q) => /^pencerita|^mata_pencerita/.test(q.bidikan)) && !P.disebut(kal[i].teks).length && !J.sebut(kal[i]).length && (/\b(aku|\w{3,}ku)\b/i.test(kal[i].teks) || G[i].every((q) => P.statis(P.kelihatan(q, kal[i], info)))) && !J.bacaLihat(kal[i].lihat).siapa.length).sort((a, b) => /\b(aku|\w{3,}ku)\b/i.test(kal[b].teks) - /\b(aku|\w{3,}ku)\b/i.test(kal[a].teks)); for (const i of c.slice(0, 3)) { const q = { ...dasarQ(kal[i]), bidikan: i % 2 ? 'pencerita' : 'pencerita_jauh', emosi: emosiTeks(kal[i].teks) }; if (bisa(q, kal[i], info)) { G[i] = [q]; ubah++; catat(`kalimat ${i + 1}: diisi wajah pencerita`); } } continue; }
      if (m.jenis === 'sering') { let lebih = m.lebih; const S = G.flatMap((L, i) => L.map((q, j) => [i, j, q])); for (let n = 1; n < S.length && lebih > 0; n += 2) for (const [i, j, q] of [S[n]]) { if (q.bidikan !== m.apa) continue; const seb = (S[n - 1] || [])[2], ses = (S[n + 1] || [])[2], c = pengganti(q, info).find((x) => x.bidikan !== 'jauh' && ![seb, ses].some((y) => y && (y.bidikan === x.bidikan || P.kunci(y) === P.kunci(x))) && bisa(x, kal[i], info)); if (c) { G[i][j] = S[n][2] = c; lebih--; ubah++; } } if (ubah) catat(`${m.apa} terlalu sering, sebagian diganti`); continue; }
      if (m.no < 0 || kena.has(m.no + m.jenis)) continue; kena.add(m.no + m.jenis); /* satu macam perbaikan per kalimat per putaran: urutannya bisa bergeser */
      const i = m.no, k = kal[i], L = G[i], t = dasarQ(k), kp = { ...k, pencerita: info.pencerita }, w = Math.max(0, kt(k.teks).findIndex((x) => bersih(x).startsWith(bersih(String(m.kata || '').split(' ')[0])))), O = orangKalimat(kal, i, info, L);
      const wajah = (s, e) => { const o = L.flatMap((q) => P.peran(q)).find((x) => x.siapa === s); return { siapa: s, emosi: (o && o.emosi) || emosiTeks(k.teks, e) }; }, V = (q) => P.kelihatan(q, k, info), jadi = (q, lemah) => { if (!sisipkan(L, q, k, w, lemah)) return false; ubah++; catat(`kalimat ${i + 1}: ${m.m.slice(0, 90)} -> ${q.bidikan}`); return true; };
      if (m.jenis === 'kembar') { const q = L[m.j], seb = m.j ? L[m.j - 1] : (G[i - 1] || []).slice(-1)[0], ses = L[m.j + 1] || (G[i + 1] || [])[0], sama = (x, y) => y && P.kunci(x) === P.kunci(y); if (!q) continue; const c = pengganti(q, info).concat(bawaan(kal, i, info, [seb, ses].filter(Boolean).map(P.kunci))).find((x) => !sama(x, seb) && !sama(x, ses) && bisa(x, k, info)); if (c) { if (q.kata) c.kata = q.kata; L[m.j] = c; ubah++; catat(`kalimat ${i + 1}: ${q.bidikan} kembar, diganti ${c.bidikan}`); } }
      else if (m.jenis === 'kosong') { const q = L[m.j]; if (!q) continue; if (L.length > 1) { L.splice(m.j, 1); if (L[0]) delete L[0].kata; ubah++; catat(`kalimat ${i + 1}: ${q.bidikan} kosong dibuang`); } else { const c = bawaan(kal, i, info, (G[i - 1] || []).slice(-1).map(P.kunci)); if (P.kunci(c) !== P.kunci(q)) { L[0] = c; ubah++; catat(`kalimat ${i + 1}: ${q.bidikan} (${m.m.slice(0, 50)}) diganti ${c.bidikan}`); } } }
      else if (m.jenis === 'kejadian') { const x = { a: wajah(O[0]), ...(O[1] ? { b: wajah(O[1]) } : {}) }, c = [x, { a: x.a }, {}].map((y) => J.tampilKeadaan(m.id, kp, y)).filter(Boolean).map((q) => ({ ...t, ...q })).find((q) => J.KEADAAN[m.id].tampak(V(q)) && bisa(q, k, info)); if (c) jadi(c); }
      else if (m.jenis === 'perbuatan') { const p = J.PER[m.id], br = barangKalimat(k) || (L.find((q) => q.barang) || {}).barang || (p.perluBarang && [1, 2, 3].map((d) => kal[i - d]).filter(Boolean).map(barangKalimat).find(Boolean)) || '', a = m.siapa || O[0], sisa = [...O.filter((s) => s !== a), terakhir(kal, i, a), a === 'ibu' ? 'bapak' : 'ibu'].filter((s) => s && s !== a), pilihan = [[a, sisa[0]], [a], ...(m.siapa ? [] : sisa.slice(0, 2).map((s) => [s, a]))];
        /* gerak yang cocok ditempelkan dulu ke orang yang sudah ada di gambar */
        const ada = L.find((q) => !p.bidikan && p.g && P.peran(q).some((o) => o.siapa === a && !o.barang && (!o.gerak || o.gerak === 'diam')) && ['dekat', 'sendiri', 'utuh', 'berdua', 'bertiga', 'pencerita_dan'].includes(q.bidikan) && !(p.utuh && q.bidikan === 'dekat')); if (ada) { const y = salin(ada); P.peran(y).find((o) => o.siapa === a).gerak = p.g[0]; if (J.lakukan(p, V(y), m.siapa, k.teks) && bisa(y, k, info)) { Object.assign(ada, y); ada._tetap = 1; ubah++; catat(`kalimat ${i + 1}: ${a} ${p.g[0]}`); continue; } }
        const c = pilihan.map((o) => J.tampilPerbuatan(p, kp, o.filter(Boolean).map((s) => wajah(s)), br)).filter(Boolean).map((q) => ({ ...t, ...q })).find((q) => J.lakukan(p, V(q), m.siapa, k.teks) && bisa(q, k, info)); if (c) jadi(c, L.findIndex((q) => !q._tetap && P.statis(V(q)) && P.peran(q).every((o) => P.peran(c).some((y) => y.siapa === o.siapa)))); }
      else if (m.jenis === 'orang') { const q = m.apa === 'kucing' ? { ...t, bidikan: 'kucing' } : { ...t, bidikan: 'dekat', a: { siapa: m.apa, emosi: emosiTeks(k.teks) } }; const at = kt(k.teks).findIndex((x) => bersih(x) === m.apa); if (!sisipkan(L, q, k, Math.max(0, at), k.siapa && L.length === 1 ? 0 : -1)) continue; ubah++; catat(`kalimat ${i + 1}: ${m.apa} ditambahkan ke gambar`); }
      else if (m.jenis === 'barang') { const q = L[m.j]; if (!q) continue; const c = O.map((s) => ({ ...salin(q), bidikan: 'barang_dan', a: wajah(s) })).find((x) => bisa(x, k, info)); if (c) { L[m.j] = c; ubah++; } else if (L.length > 1) { L.splice(m.j, 1); delete L[0].kata; ubah++; } }
      else if (m.jenis === 'benda') { const c = m.apa; let q = null;
        if (c.o) q = { ...t, bidikan: c.o === 'kucing' ? 'kucing' : 'dekat', ...(c.o === 'kucing' ? {} : { a: { siapa: c.o, emosi: 'datar' } }) };
        else { const br = (c.b || []).filter((b) => B.BARANG.includes(b)), pg = br.find((b) => B.PEGANG.includes(b)) || br.find((b) => B.BAWA.includes(b)), o = L.flatMap((x) => P.peran(x).map((y) => [x, y])).find(([x, y]) => !B.hewan(y.siapa) && (!y.gerak || GERAK_LEPAS.has(y.gerak)) && !y.barang && ['dekat', 'sendiri', 'utuh', 'berdua', 'bertiga', 'pencerita_dan'].includes(x.bidikan));
          /* benda kedua ditaruh di samping benda yang sudah disorot */
          const di = L.find((x) => ['barang', 'barang_dan'].includes(x.bidikan) && !x.barang2 && !(c.b || []).includes(x.barang)), dua = di && br.filter((b) => !B.TIDAK_DISOROT.includes(b)).map((b) => ({ ...salin(di), barang2: b })).find((x) => bisa(x, k, info)); if (dua) { Object.assign(di, dua); di._tetap = 1; ubah++; catat(`kalimat ${i + 1}: ${dua.barang2} ditaruh di samping ${di.barang}`); continue; }
          if (pg && o) { const y = salin(o[0]), oy = P.peran(y).find((x) => x.siapa === o[1].siapa); oy.gerak = B.PEGANG.includes(pg) ? 'pegang' : 'bawa'; oy.barang = pg; if (y.bidikan === 'dekat') y.bidikan = 'sendiri'; if (bisa(y, k, info)) { Object.assign(o[0], y); o[0]._tetap = 1; ubah++; catat(`kalimat ${i + 1}: ${oy.siapa} memegang ${pg}`); continue; } }
          const C = []; for (const s of c.s || []) if (B.bolehDi(k.tempat, info.pencerita).includes(s)) C.push({ ...t, bidikan: s, ...(O[0] ? { a: wajah(O[0]) } : {}) }, { ...t, bidikan: s });
          br.filter((b) => !B.TIDAK_DISOROT.includes(b)).slice(0, 2).forEach((b) => { O.slice(0, 2).forEach((s) => C.push({ ...t, bidikan: 'barang_dan', barang: b, a: wajah(s) })); }); if (pg) O.slice(0, 1).forEach((s) => C.push({ ...t, bidikan: 'sendiri', a: { ...wajah(s), gerak: B.PEGANG.includes(pg) ? 'pegang' : 'bawa', barang: pg } })); br.filter((b) => !B.TIDAK_DISOROT.includes(b)).slice(0, 1).forEach((b) => C.push({ ...t, bidikan: 'barang', barang: b, jumlah: 1 })); if (c.p && c.p === info.pencerita) C.unshift({ ...t, bidikan: 'pencerita', emosi: emosiTeks(k.teks) }); if (c.g && O[0]) C.push({ ...t, bidikan: 'sendiri', a: { ...wajah(O[0]), gerak: c.g[0] } });
          q = C.find((x) => bisa(x, k, info)); } if (q) jadi(q); }
      else if (m.jenis === 'statis') { const c = bawaan(kal, i, info, (G[i - 1] || []).slice(-1).map(P.kunci)); if (!P.statis(V(c)) && P.kunci(c) !== P.kunci(L[0])) { c.kata = L[0].kata; L[0] = c; ubah++; catat(`kalimat ${i + 1}: orang berdiri diganti ${c.bidikan}`); } }
    }
    if (!ubah) break;
  } G.flat().forEach((q) => { delete q._tetap; });
}
const GERAK_LEPAS = new Set(['diam', 'pegang', 'pinggang', 'lipat', 'mikir']);

/** waktu tiap kalimat: kata waktu di kalimatnya menang, dan berlaku sampai ada kata waktu baru atau penulis sendiri mengganti waktunya */
function aturWaktu(kal) { let w = '', ai = ''; kal.forEach((k) => { const a = B.WAKTU.includes(k.waktu) ? k.waktu : '', kata = k.siapa ? '' : J.waktuKata(k.teks); if (kata) w = kata === 'malam' && a === 'larut' ? 'larut' : kata; else if (!w || (a && a !== ai)) w = a || w || 'siang'; if (a) ai = a; k.waktu = w; }); return kal; }
/** jeda pilihan penulis -> detik; jeda lucu = hening sesudah kalimatnya */
function aturCelah(kal) {
  kal.forEach((k, i) => { const p = kal[i - 1]; let c = !i ? 0 : k.jeda === 'rapat' ? 0.3 : 0.42; if (p && p.jeda === 'lucu') c = 0.75; else if (p && (p.tempat !== k.tempat || p.waktu !== k.waktu)) c = Math.max(c, 0.58); else if (i && k.siapa) c = Math.max(c, 0.45); k.celah = c; });
  for (let z = 0; z < 6; z++) { const d = P.durasi(kal); if (d > 87.5) kal.forEach((k, i) => { if (i) k.celah = Math.max(0.24, k.celah * 0.9); }); else if (d < 78) kal.forEach((k, i) => { if (i) k.celah = Math.min(0.85, k.celah * 1.1); }); else break; kal.forEach((k) => { k.celah = Math.round(k.celah * 100) / 100; }); }
}
/**
 * bahan = { ide, pencerita, ucap, judul, judulSampul, caption, tagar, kalimat, gambar } -> { naskah, masalah, catatan, gambar }
 * masalah = yang harus dikembalikan ke AI atau membatalkan naskah.
 */
function rakit(bahan) {
  const kal = salin(bahan.kalimat), info = { pencerita: bahan.pencerita, ucap: bahan.ucap, tokoh: bahan.tokoh || (bahan.ide || {}).tokoh || 'ibu', larang: bahan.larang }, catatan = [], catat = (m) => catatan.push(m), masalah = [];
  kal.forEach((k, i) => { k._no = i; }); aturWaktu(kal); J.alur(kal, (bahan.ide || {}).musim).forEach((x, i) => { kal[i].cuaca = x.cuaca; kal[i].keadaan = x.keadaan; }); aturCelah(kal);
  const G = bakukan(kal, bahan.gambar, info, catat); betulkanGambar(kal, G, info, catat); pakaianHari(kal, G); jasHujan(G); hitungBarang(kal, G);
  const susunKal = () => { const hit = {}; return kal.map((k, i) => { const sy = []; G[i].forEach((q, j) => { const c = q.bidikan + '|' + q.tempat, v = (hit[c] = (hit[c] ?? -1) + 1) + (q.balik || 0), r = cobaBuat(q, k, info, v, (m) => catat(`kalimat ${i + 1}: ${m}`)); if (!r) { masalah.push({ no: i, m: `bidikan "${q.bidikan}" tidak bisa dibuat di ${q.tempat}` }); return; } if (r.q !== q) G[i][j] = { ...r.q, ...(q.kata ? { kata: q.kata } : {}) }; const s = r.s; s.pada = j ? q.kata || Math.round((j / G[i].length) * 100) / 100 : 0; sy.push(s); }); if (k.jeda === 'lucu' && sy.length) sy[sy.length - 1].hening = true; return { teks: k.teks, ...(k.siapa ? { siapa: k.siapa } : {}), nada: k.nada, celah: k.celah, syuting: sy }; }); };
  let kalimat = susunKal(), n = null;
  // potongan yang terlalu lama dipecah, yang terlalu singkat dibuang
  for (let z = 0; z < 3 && !masalah.length; z++) {
    const L = P.lamaPotongan({ kalimat, ekor: P.EKOR }); let ubah = 0;
    for (const x of L.potongan.slice().reverse()) { const k = kal[x.i], q = G[x.i][x.j], nk = kt(k.teks).length; if (!q) continue; if (x.lama < 0.95 && G[x.i].length > 1) { /* yang dibuang potongan yang paling tidak dibutuhkan kalimatnya */ const cacat = (j) => { const H = G.slice(); H[x.i] = G[x.i].filter((_, n) => n !== j); return P.periksaFilm(kal, H, info).filter((m) => m.no === x.i).length; }, d = G[x.i].map((_, j) => [cacat(j), Math.abs(j - (x.j || 1)), j]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0]; if (d[0] && x.lama > 0.7) continue; G[x.i].splice(d[2], 1); delete G[x.i][0].kata; ubah++; catat(`kalimat ${x.i + 1}: potongan ${x.lama.toFixed(1)} dtk dibuang`); }
      else if (x.lama > (x.i === kal.length - 1 ? 7 : P.BATAS.potongan - 0.6) && G[x.i].length === 1 && nk >= 5) { const w = kt(k.teks), pt = w.findIndex((y, i) => i > 0 && i < w.length - 1 && /[.,?!]$/.test(w[i]) ) , at = pt > 0 ? pt + 1 : Math.round(nk / 2), c = [bawaan(kal, x.i, info, [P.kunci(q)]), ...pengganti(q, info)].find((y) => y.bidikan !== 'jauh' && P.kunci(y) !== P.kunci(q) && bisa(y, k, info, 1)); if (c) { c.kata = bersih(w[at]); G[x.i].push(c); ubah++; catat(`kalimat ${x.i + 1}: potongan ${x.lama.toFixed(1)} dtk dipecah`); } } }
    if (!ubah) break; betulkanGambar(kal, G, info, catat); pakaianHari(kal, G); jasHujan(G); hitungBarang(kal, G); kalimat = susunKal();
  }
  masalah.push(...P.periksaFilm(kal, G, info).map(({ no, m }) => ({ no, m })));
  if (!masalah.length || kalimat.every((k) => k.syuting.length)) {
    const L = P.lamaPotongan({ kalimat, ekor: P.EKOR }), rata = L.durasi / L.potongan.length; L.masalah.forEach((m) => { const x = /kalimat (\d+)/.exec(m); masalah.push({ no: x ? x[1] - 1 : -1, m }); });
    if (rata > P.BATAS.rata[1]) masalah.push({ no: -1, m: `gambar terlalu jarang berganti (rata-rata ${rata.toFixed(1)} dtk), tambah potongan` }); if (L.durasi > 90) masalah.push({ no: -1, m: `durasi ${L.durasi.toFixed(0)} dtk, paling lama 90` }); catat(`${kalimat.length} kalimat, ${L.potongan.length} potongan, kira-kira ${L.durasi.toFixed(0)} dtk, rata-rata ${rata.toFixed(1)} dtk per gambar`);
  }
  const akhiran = bahan.akhiranJudul || '', js = String(bahan.judulSampul || bahan.judul || '').toUpperCase().trim();
  n = { film: true, pencerita: bahan.pencerita, ...(bahan.pencerita === 'sandal' ? { tetapan: { sandal: { satu: 'kiri' } } } : {}), judul: String(bahan.judul || '').slice(0, 95 - akhiran.length) + akhiran, judulSampul: js, hook: { teks: js }, benda: bahan.pencerita, caption: bahan.caption || '', tagar: bahan.tagar || [], suasana: 'tegang_lucu', ekor: P.EKOR, durasiMaks: 90, ideId: (bahan.ide || {}).id || '', ...((bahan.ide || {}).musim ? { musim: bahan.ide.musim } : {}), kalimat };
  return { naskah: n, masalah, catatan, gambar: G };
}
/** temuan mesin 3D -> bidikan dibalik kiri-kanan dulu, lalu diganti (tanpa AI). Yang gagal dicatat di bahan.larang supaya tidak dipilih lagi. Mengembalikan jumlah yang diubah */
function hindari(temuan, bahan, putaran, catat = () => {}) {
  let n = 0; const sudah = new Set(), D = (bahan.larang = bahan.larang || {}); for (const x of temuan) {
    const id = x.no + '|' + x.j; if (sudah.has(id)) continue; sudah.add(id); const q = (bahan.gambar[x.no] || [])[x.j]; if (!q) continue;
    if (!q.balik && !putaran) { q.balik = 1; n++; catat(`kalimat ${x.no + 1}: ${q.bidikan} dibalik (${x.m})`); continue; }
    (D[x.no] = D[x.no] || []).push(cap(q)); const c = pengganti({ ...q, balik: 0 }, bahan).find((y) => !D[x.no].includes(cap(y)) && bisa(y, { _no: x.no }, bahan)); if (c) { if (q.kata) c.kata = q.kata; bahan.gambar[x.no][x.j] = c; } n++; catat(`kalimat ${x.no + 1}: ${q.bidikan} dilarang${c ? `, diganti ${c.bidikan}` : ''} (${x.m})`);
  } return n;
}
module.exports = { rakit, bakukan, betulkanGambar, hindari, pengganti, bawaan, aturCelah, aturWaktu, bisa };
