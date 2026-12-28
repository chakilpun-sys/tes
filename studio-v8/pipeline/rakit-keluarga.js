'use strict';
/**
 * Perakit cerita keluarga: kalimat + pilihan bidikan -> naskah film yang sah (mesin3d/film/BACA.md), tanpa kuota.
 * Pilihan sutradara yang keliru dibetulkan di sini lebih dulu: cuaca dan keadaan rumah mengikuti cerita, kejadian yang disebut diperagakan, benda ditaruh di tangan orangnya,
 * potongan kosong atau hewan nyasar diganti orang yang sedang berbuat. Yang benar-benar tidak bisa dibetulkan dikembalikan ke AI.
 */
const B = require('./bidikan-keluarga'), P = require('./periksa-keluarga'), J = require('./kejadian-keluarga'), T = require('./tampak-keluarga');
const kt = (s) => String(s || '').trim().split(/\s+/).filter(Boolean), bersih = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ''), salin = (x) => JSON.parse(JSON.stringify(x)), HURUF = ['a', 'b', 'c', 'd', 'e'];
const G_SAH = new Set([...B.GERAK, 'jemur', 'lari', 'jalan']);

/** nama emosi dan gerak yang sering dikarang AI -> yang ada di mesin */
const SERUPA = { girang: 'tertawa', gembira: 'senang', bahagia: 'senang', kagum: 'senang', takjub: 'kaget', semangat: 'senang', serakah: 'licik', usil: 'licik', jahil: 'licik', heran: 'bingung', serius: 'datar', polos: 'netral', biasa: 'netral', cemas: 'takut', khawatir: 'takut', gugup: 'panik', terkejut: 'kaget', kesal: 'marah', cemberut: 'marah', ngambek: 'marah', capek: 'malas', lelah: 'malas', bosan: 'malas', mual: 'jijik', santai: 'lega', tenang: 'lega', puas: 'bangga', sombong: 'bangga', gengsi: 'bangga', yakin: 'bangga', kecewa: 'sedih', menyesal: 'malu', tertidur: 'tidur', cuek: 'datar', menangis: 'nangis', tegang: 'takut' };
const SERUPA_GERAK = { berdiri: 'diam', menggeleng: 'geleng', mengangguk: 'angguk', nangis: 'tangis', mengintip: 'intip', menunjuk: 'tunjuk', bersedekap: 'lipat', tolak_pinggang: 'pinggang', tepuk_tangan: 'tepuk', membaca: 'baca', menulis: 'tulis', menyapu: 'sapu', menelepon: 'telepon', dadah: 'lambai', tidur: 'diam', duduk: 'diam', menjemur: 'jemur' };
const emosiSah = (e) => { const x = String(e || '').toLowerCase().trim(); return B.EMOSI.includes(x) ? x : SERUPA[x] || ''; }, gerakSah = (g) => { const x = String(g || '').toLowerCase().trim().replace(/\s+/g, '_'); return G_SAH.has(x) ? x : SERUPA_GERAK[x] || ''; };
/** wajah tertawa, bangga, dan licik setengah merem: dari layar HP terbaca mengantuk. Yang menutup mata hanya dipakai untuk kalimat jatuh dari dekat */
const TERBACA = { tertawa: 'senang', bangga: 'senang', licik: 'nyengir' }, TERTAWA = ['ngakak', 'girang', 'rentang', 'joget', 'lompat', 'tepuk']; /* tertawa boleh kalau badannya ikut tertawa */
/** satu pilihan dari AI -> bentuk baku; yang tidak dikenal dibuang dengan catatan */
function baku(q0, k, info, catat) {
  if (!q0 || typeof q0 !== 'object') return null; const q = {}, id = String(q0.bidikan || '').trim(); if (!B.BIDIKAN[id]) { catat(`bidikan "${id}" tidak dikenal`); } q.bidikan = id;
  q.tempat = B.TEMPAT[q0.tempat] ? q0.tempat : k.tempat; q.waktu = B.WAKTU.includes(q0.waktu) ? q0.waktu : k.waktu; if (B.CUACA[q0.cuaca]) q.cuaca = q0.cuaca; else if (k.cuaca || q0.hujan || k.hujan) q.cuaca = k.cuaca || 'hujan'; if (B.KEADAAN[q0.keadaan] && B.KEADAAN[q0.keadaan](q.tempat)) q.keadaan = q0.keadaan; else if (k.keadaan && B.KEADAAN[k.keadaan] && B.KEADAAN[k.keadaan](q.tempat)) q.keadaan = k.keadaan; if (q0.gosong) q.gosong = true;
  const orang = HURUF.map((h) => q0[h]).concat(Array.isArray(q0.tokoh) ? q0.tokoh : []).filter(Boolean).map((o) => (typeof o === 'string' ? { siapa: o } : o)), ada = new Set(); let n = 0;
  for (const o of orang) { const s = String(o.siapa || '').toLowerCase().trim(); if (!s || !B.TOKOH[s] || ada.has(s)) { if (s && !B.TOKOH[s] && s !== info.pencerita) catat(`tokoh "${s}" tidak dikenal`); continue; } if (n > 4) break; ada.add(s); const r = { siapa: s };
    const baca = (e) => (e === 'tertawa' && (TERTAWA.includes(gerakSah(o.gerak)) || J.PER.ketawa.kata.test(String(k.teks).toLowerCase())) ? e : TERBACA[e] && !(k.jeda === 'lucu' && ['dekat', 'sendiri', 'umpet'].includes(id)) ? TERBACA[e] : e), ge = gerakSah(o.gerak), e1 = baca(emosiSah(o.emosi)), e2 = baca(emosiSah(o.emosi2)); if (ge) r.gerak = ge; else if (o.gerak) catat(`gerak "${o.gerak}" tidak dikenal`); if (e1) r.emosi = e1; else if (o.emosi) catat(`emosi "${o.emosi}" tidak dikenal`); if (e2) { r.emosi2 = e2; if (o.saat) r.saat = o.saat; }
    if (B.BARANG.includes(o.barang) || B.PEGANG.includes(o.barang)) r.barang = o.barang; if (o.lihat && (B.TOKOH[o.lihat] || o.lihat === 'kamera')) r.lihat = o.lihat; if (o.baju) r.baju = o.baju; q[HURUF[n++]] = r; }
  /* gerak seluruh badan tidak kelihatan di bidikan wajah */ if (q.bidikan === 'dekat' && q.a && q.a.gerak && !B.CUKUP_DEKAT.includes(q.a.gerak) && !B.hewan(q.a.siapa)) q.bidikan = [...B.G_BADAN, 'girang', 'rentang', 'hentak'].includes(q.a.gerak) ? 'utuh' : 'sendiri';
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
const EMOSI_KATA = [[/\b(malah batal|batal|nggak jadi|keburu|telanjur)\b/, 'sedih'], [/\b(ngomel|ngamuk|omel\w*|bentak\w*|gebrak)/, 'marah'], [/\b((?<!nggak )buru-buru|gawat|kabur|ngibrit|telat)/, 'panik'], [/\b(nangis|mewek)/, 'nangis'], [/\b(nuduh|dituduh|salah siapa)/, 'marah'], [/\b(untung|joget|hore|enak|seru|asyik|menang|juara|berhasil|akhirnya beres|kenyang)/, 'senang'], [/\b(kasihan|sakit|kalah|gagal|sepi|sendirian)/, 'sedih'], [/\b(mikir|kok|kenapa|aneh\w*|siapa|misteri\w*)/, 'bingung'], [/\b(malas|capek|bosan|santai)/, 'malas'], [/\b(diam-diam|pura-pura|ngumpetin|rahasia|bohong|akal)/, 'nyengir'], [/\b(diam saja|pasrah|terserah|ya sudah|ya udah)/, 'pasrah']];
const EMOSI_NADA = { usil: 'nyengir', heran: 'bingung', tegang: 'panik', pasrah: 'pasrah', bisik: 'nyengir', datar: 'datar', komando: 'nyengir', semangat: 'senang', kaget: 'kaget', marah: 'marah', panik: 'panik', sedih: 'sedih', senang: 'senang', bangga: 'senang', takut: 'takut', malu: 'malu', gengsi: 'nyengir', kesal: 'marah', ngeles: 'nyengir', jumawa: 'nyengir', manis: 'senang', curiga: 'bingung', selidik: 'bingung', keceplosan: 'kaget' };
const emosiKata = (t) => { const x = J.perasaan({ teks: String(t) })[0]; return x ? T.RASA[x.id].pilih : (EMOSI_KATA.find(([r]) => r.test(String(t).toLowerCase())) || [])[1] || ''; }, emosiTeks = (t, e = 'netral') => emosiKata(t) || e;
/** wajah untuk kalimat i: kata perasaannya, nada suaranya, lalu perasaan dua kalimat sebelumnya yang belum berganti */
function emosiKalimat(kal, i) { const k = kal[i], e = emosiKata(k.teks) || EMOSI_NADA[String(k.nada).replace(/^(bapak|ibu|karin|adik|nenek|kakek)_/, '')]; if (e) return e; for (let n = i - 1; n >= 0 && n >= i - 2; n--) { if (kal[n].tempat !== k.tempat) break; const x = emosiKata(kal[n].teks); if (x && !['nangis', 'kaget'].includes(x)) return x; } return 'netral'; }
/** pose yang membuat perasaannya terbaca bila tidak ada perbuatan yang disebut */
const POSE = { marah: ['pinggang', 'lipat'], panik: ['pegang_kepala', 'jauhkan'], takut: ['jauhkan', 'pegang_kepala'], kaget: ['kaget', 'pegang_pipi'], senang: ['girang', 'tepuk'], sedih: ['pegang_pipi', 'lipat'], malu: ['garuk', 'maaf'], bingung: ['garuk', 'angkat_bahu', 'mikir'], nyengir: ['gosok_tangan', 'pinggang'], pasrah: ['angkat_bahu', 'lipat'], datar: ['lipat', 'pinggang'], malas: ['ngipas', 'lipat'], netral: ['pinggang', 'lipat', 'mikir'], nangis: ['tangis'] };
const pose = (e, i) => { const L = POSE[e]; return L ? L[i % L.length] : ''; };
/** orang terakhir yang dibicarakan sampai kalimat i */
function terakhir(kal, i, kecuali) { for (let n = i; n >= 0 && n > i - 5; n--) { const s = [...P.disebut(kal[n].teks), kal[n].siapa].filter((x) => x && x !== kecuali && !B.hewan(x)); if (s.length) return s[s.length - 1]; } return ''; }
/** barang yang dibicarakan kalimat ini */
function barangKalimat(k) { const L = J.bacaLihat(k.lihat); if (/\bsandal\w* (pink|merah muda)/i.test(k.teks)) return 'sandal_pink'; if (L.barang) return L.barang; const t = String(k.teks).toLowerCase(); const C = P.KATA_BENDA.filter(([r, c]) => c.b && r.test(t)).map(([, c]) => c.b), sama = C.length > 1 && C[0].find((x) => C[1].includes(x)); if (sama) return sama; /* "kotak kue" = kotak */ return C.length ? C[0].find((x) => B.PEGANG.includes(x) || B.BAWA.includes(x)) || C[0].find((x) => B.BARANG.includes(x)) || '' : ''; }
/** orang yang seharusnya ada di gambar kalimat i, pelakunya di depan */
function orangKalimat(kal, i, info, L = []) {
  const k = kal[i], aksi = J.sebut(k).map((x) => x.siapa).concat(J.perasaan(k).map((x) => x.siapa)).filter((x) => B.TOKOH[x]), s = [...(k.siapa ? [k.siapa] : []), ...aksi.slice(0, 1), ...J.bacaLihat(k.lihat).siapa, ...P.disebut(k.teks), ...L.flatMap((q) => P.peran(q).map((o) => o.siapa))], t = terakhir(kal, i), al = !P.disebut(k.teks).length && !k.siapa && !P.TIDAK_ADA.test(k.teks) && ALIAS.find(([r]) => r.test(k.teks)); if (al) s.unshift(al[1]); if (t) s.push(t); if (!s.length) s.push(info.tokoh || 'ibu');
  if (!k.siapa && T.RAMAI.test(String(k.teks).toLowerCase())) { const n = {}; kal.forEach((x) => P.disebut(x.teks).concat(x.siapa || []).forEach((y) => { n[y] = (n[y] || 0) + 1; })); s.push(...Object.keys(n).filter((x) => RUMAH.includes(x)).sort((a, b) => n[b] - n[a]), 'bapak', 'ibu', 'karin', 'adik'); }
  return [...new Set(s)].filter((x) => B.TOKOH[x]);
}
/**
 * seberapa jauh gambar L memperlihatkan kalimat i. Dihitung dari potongan JADI: tiap janji kalimatnya (perbuatan, cuaca, perasaan, orang, benda, isian "lihat") yang ditepati menambah nilai,
 * orang yang tidak dibicarakan dan orang yang cuma berdiri mengurangi.
 */
function nilai(L, kal, i, info) {
  const k = kal[i], V = L.map((q) => P.kelihatan(q, k, info)), t = String(k.teks).toLowerCase(), h = J.bacaLihat(k.lihat), sebut = P.TIDAK_ADA.test(k.teks) ? [] : P.disebut(k.teks), S = J.sebut(k), ramai = !k.siapa && T.RAMAI.test(t), ada = (f) => V.some(f); let n = 0;
  if (k.siapa) n += ada((v) => v.o.has(k.siapa)) ? 6 : -10;
  for (const x of S) n += (x.jenis === 'keadaan' ? ada((v) => J.KEADAAN[x.id].tampak(v)) : ada((v) => J.lakukan(J.PER[x.id], v, x.siapa, k.teks, x.aku, x.kata))) ? (x.lunak ? 3 : 6) : x.lunak ? 0 : -2;
  for (const x of J.perasaan(k)) n += ada((v) => J.rasakan(x.id, v, x.siapa)) ? 2.5 : -1; if (ramai) n += ada((v) => v.H.orang.length >= 3) ? 4 : 0;
  if (h.buat) n += (J.PER[h.buat] ? ada((v) => J.lakukan(J.PER[h.buat], v, h.siapa[0] || '', k.teks)) : ada((v) => v.l.some((o) => o.gerak === h.buat) || v.H.orang.some((o) => o.G.has(h.buat)))) ? 4 : 0; if (h.kejadian) n += ada((v) => J.KEADAAN[h.kejadian].tampak(v)) ? 3 : 0; if (h.barang) n += ada((v) => v.b.has(h.barang) || v.b.has(T.baku(h.barang)) || v.H.b.has(T.baku(h.barang))) ? 2 : 0; if (h.aku) n += ada((v) => v.H.aku.ada) ? 2.5 : 0;
  for (const o of new Set([...sebut, ...h.siapa])) n += ada((v) => v.o.has(o)) ? 2 : 0; if (!P.TIDAK_ADA.test(k.teks)) for (const [r, c] of P.KATA_BENDA) if (r.test(t)) n += P.bendaTampak(c, V) ? 2 : 0;
  const kenal = new Set([...sebut, ...(/\bkucing\b/.test(t) ? ['kucing'] : []), ...(orangKalimat(kal, i, info).slice(0, 1)), ...h.siapa, k.siapa, ...S.map((x) => x.siapa), ...(sebut.length || h.siapa.length ? [] : [terakhir(kal, i)])]); if (!ramai) V.forEach((v) => v.o.forEach((o) => { if (!kenal.has(o)) n -= 1; }));
  { const lalu = barangLalu(kal, i), hl = lenyap(kal, i), jm = jumlahJadi(t); if (lalu && ada((v) => v.b.has(lalu) || v.H.b.has(T.baku(lalu)))) n += 1.5; if (lalu && jm && L.some((q) => q.jumlah === jm)) n += 2; if (hl.length && ada((v) => hl.some((c) => c.b.some((b) => v.b.has(b))))) n -= 4; if (KAKI.test(t) && ada((v) => v.s === 'kaki')) n += 2.5; if (/\bkucing\b/.test(t) && !P.TIDAK_ADA.test(k.teks) && ada((v) => v.o.has('kucing'))) n += 2; }
  if (/\b(aku|\w{3,}ku)\b/.test(t) && !sebut.length) n += ada((v) => v.H.aku.ada) ? 2 : 0; if (V.length && V.every(P.statis)) n -= S.some((x) => x.jenis === 'perbuatan' && !x.lunak) || h.buat ? 3 : 0.6; V.forEach((v) => { if (!v.o.size && !v.H.aku.ada && !v.b.size && !v.cuaca) n -= 4; }); return n - (L.length - 1) * 0.4;
}
/** semua gambar yang masuk akal untuk kalimat i, dari yang paling dekat dengan isinya */
function calon(kal, i, info) {
  const k = kal[i], t = dasarQ(k), O = orangKalimat(kal, i, info), e = emosiKalimat(kal, i), L = J.bacaLihat(k.lihat), C = [], orang = (s, x = {}) => ({ siapa: s, emosi: e, ...x }), kp = { ...k, pencerita: info.pencerita }, br0 = barangKalimat(k) || barangLalu(kal, i), hl = lenyap(kal, i), br = hl.some((c) => c.b.includes(br0)) || (P.TIDAK_ADA.test(k.teks) && !k.lihat) ? '' : br0, s = P.TIDAK_ADA.test(k.teks) ? [] : P.disebut(k.teks), rp = B.rumahPencerita(info.pencerita).includes(k.tempat), tambah = (q) => { if (q) C.push({ ...t, ...q }); };
  const dgn = (a) => { const l = O.filter((x) => x !== a && (s.includes(x) || L.siapa.includes(x))); return [[a, ...l.slice(0, 2)], [a], [a, l[0] || (a === 'ibu' ? 'bapak' : 'ibu')]].map((x) => [...new Set(x)].map((y) => orang(y))); };
  const aksi = J.sebut(k).filter((x) => x.jenis === 'perbuatan'); for (const x of aksi) for (const o of dgn(B.TOKOH[x.siapa] && !B.hewan(x.siapa) ? x.siapa : O[0])) J.calonPerbuatan(J.PER[x.id], kp, o, br, x.aku).forEach(tambah);
  if (!L.kosong) { tambah(J.bidikanLihat(L, kp, e)); if (J.PER[L.buat] && L.siapa.length) J.calonPerbuatan(J.PER[L.buat], kp, L.siapa.map((x) => orang(x)), L.barang || br, L.aku).forEach(tambah); }
  for (const x of J.sebut(k)) if (x.jenis === 'keadaan') [{ a: orang(O[0]), ...(s[1] ? { b: orang(s[1]) } : {}) }, { a: orang(O[0]) }, {}].forEach((y) => J.calonKeadaan(x.id, kp, y).forEach(tambah));
  const jj = !rp && !k.siapa && /\b(aku|\w{3,}ku)\b/i.test(k.teks) && T.DIJINJING[info.pencerita]; if (jj && O.length) tambah({ bidikan: 'sendiri', a: orang(O[0], jj) });
  const g = pose(e, i), benda = br && (B.PEGANG.includes(br) ? { gerak: 'pegang', barang: br } : B.BAWA.includes(br) ? { gerak: 'bawa', barang: br } : null);
  if (!k.siapa && T.RAMAI.test(String(k.teks).toLowerCase())) { const R = O.filter((x) => !B.hewan(x)).slice(0, /\btiga|\bbertiga/i.test(k.teks) ? 3 : 4); if (R.length > 3) tambah({ bidikan: 'sekeluarga', a: orang(R[0], { gerak: g }), b: orang(R[1], { gerak: g }), c: orang(R[2]), d: orang(R[3]) }); if (R.length > 2) tambah({ bidikan: 'bertiga', a: orang(R[0], { gerak: g }), b: orang(R[1], { gerak: g }), c: orang(R[2]) }); }
  if (s.length > 2) tambah({ bidikan: 'bertiga', a: orang(s[0], { gerak: g }), b: orang(s[1]), c: orang(s[2]) }); if (s.length > 1) tambah({ bidikan: 'berdua', a: orang(s[0], { gerak: g }), b: orang(s[1]) });
  if (benda) O.slice(0, 2).forEach((x) => { tambah({ bidikan: 'sendiri', a: orang(x, benda) }); if (!B.TIDAK_DISOROT.includes(br)) tambah({ bidikan: 'barang_dan', barang: br, a: orang(x, { gerak: pose(e, i + 1) }) }); }); else if (br && !B.TIDAK_DISOROT.includes(br)) O.slice(0, 1).forEach((x) => tambah({ bidikan: 'barang_dan', barang: br, a: orang(x) }));
  if (rp && (/\b(aku|\w{3,}ku)\b/i.test(k.teks) || !O.length) && !k.siapa) tambah({ bidikan: i % 2 ? 'pencerita_jauh' : 'pencerita', emosi: e === 'netral' ? 'datar' : e }); if (rp && O.length) tambah({ bidikan: 'pencerita_dan', a: orang(O[0], { gerak: g }), emosi: e });
  { const n = br && jumlahJadi(k.teks); if (n && !B.TIDAK_DISOROT.includes(br)) { tambah({ bidikan: 'barang_dan', barang: br, jumlah: n, a: orang(O[0], { gerak: pose(e, i) }) }); if (k.tempat === 'halaman' && ['permen', 'uang'].includes(br)) tambah({ bidikan: 'siram', barang: br, jumlah: n, a: orang(O[0]) }); tambah({ bidikan: 'barang', barang: br, jumlah: n }); } }
  if (KAKI.test(k.teks)) O.slice(0, 2).filter((x) => x !== 'karin' && !B.hewan(x)).forEach((x) => tambah({ bidikan: 'kaki', a: orang(x) }));
  if (/\bkucing\b/i.test(k.teks) && !P.TIDAK_ADA.test(k.teks)) { tambah({ bidikan: 'kucing' }); if (O[0]) tambah({ bidikan: 'berdua', a: orang(O[0], { gerak: aksi.some((x) => x.id === 'tunjuk') ? 'tunjuk' : g }), b: { siapa: 'kucing', emosi: 'datar' } }); }
  O.slice(0, 2).forEach((x) => { tambah({ bidikan: g ? 'sendiri' : 'dekat', a: orang(x, g ? { gerak: g } : {}) }); tambah({ bidikan: 'dekat', a: orang(x) }); tambah({ bidikan: 'utuh', a: orang(x, g ? { gerak: g } : {}) }); }); if (rp && !k.siapa) tambah({ bidikan: 'pencerita', emosi: e });
  return C.map(salin).filter((q) => !k.siapa || P.peran(q).some((o) => o.siapa === k.siapa));
}
/** barang yang sedang dibicarakan bila kalimatnya sendiri tidak menyebutnya: "Jam sepuluh, Nenek nanam satu." masih tentang permen yang ditanam tadi */
const TANGAN = new Set(['tanam', 'siram', 'makan', 'minum', 'cari', 'pamer']), LANJUTAN = /\b(isinya|dibuka|ditutup|dibalik|jadi (dua|tiga|empat|lima|satu)|tinggal|sisa|selembar|sepotong|satu-satu|tumbuh\w*)\b/i;
function barangLalu(kal, i) {
  const aksi = J.sebut(kal[i]).filter((x) => x.jenis === 'perbuatan' && (J.PER[x.id].perluBarang || TANGAN.has(x.id))).map((x) => x.id); if ((!aksi.length && !LANJUTAN.test(kal[i].teks)) || /\bsayur/i.test(kal[i].teks) || kal[i].siapa) return '';
  for (let n = i - 1; n >= 0 && n >= i - 10; n--) { const b = barangKalimat(kal[n]); if (b && (n >= i - 3 || J.sebut(kal[n]).some((x) => aksi.includes(x.id)))) return b; } return '';
}
/** benda yang sedang hilang di kalimat i (sejak disebut hilang sampai ketemu): menggambarnya membocorkan ceritanya */
const LENYAP = new WeakMap(), lenyap = (kal, i) => { let L = LENYAP.get(kal); if (!L) { const D = P.bendaDicari(kal); L = P.KATA_BENDA.filter(([r, c]) => c.b && D.has(r)).map(([r, c]) => [c, kal.findIndex((k) => P.TIDAK_ADA.test(k.teks) && r.test(k.teks.toLowerCase())), D.get(r)]); LENYAP.set(kal, L); } return L.filter(([, a, b]) => i >= a && i < b).map(([c]) => c); };
const ANGKA_KATA = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 5, tujuh: 5 }, jumlahJadi = (t) => { const m = /\b(?:jadi|tinggal|sisa|ada|terus) (satu|dua|tiga|empat|lima|enam|tujuh)\b/i.exec(t) || /^\w+ (dua|tiga|empat|lima|enam|tujuh)\b/i.exec(t); return m ? ANGKA_KATA[m[1].toLowerCase()] : 0; };
const KAKI = /(?<!\b(?:jalan|angkat|tangan|kali|mata) )\bkaki(nya)?\b(?! (naik|lima|tangan|kursi|meja|semua))/i;
/** sebutan orang tanpa nama -> tokoh yang ada; hanya untuk memilih gambar */
const ALIAS = [[/\b(tetangga|tamu)\b/i, 'burt'], [/\bguru\b/i, 'buguru'], [/\btukang paket\b/i, 'kurir'], [/\b(temannya|teman-teman\w*)\b/i, 'teman']], RUMAH = ['bapak', 'ibu', 'karin', 'adik', 'nenek', 'kakek'];

/**
 * Gambar untuk kalimat tanpa pilihan (atau yang pilihannya dibuang): calon yang paling banyak memperlihatkan isi kalimatnya. Tidak pernah ruangan kosong.
 * hindari = kunci gambar tetangga yang tidak boleh sama.
 */
function bawaan(kal, i, info, hindari = []) {
  const k = kal[i]; let baik = null, n = -1e9; for (const [z, q] of calon(kal, i, info).entries()) { if (!bisa(q, k, info)) continue; const v = nilai([q], kal, i, info) - z * 0.02 - (hindari.includes(P.kunci(q)) ? 5 : 0); if (v > n) { n = v; baik = q; } }
  return baik || { ...dasarQ(k), bidikan: 'dekat', a: { siapa: orangKalimat(kal, i, info)[0] || 'ibu', emosi: emosiKalimat(kal, i) } };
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
/** tidur hanya sambil duduk atau rebah; yang berdiri cukup mengantuk */
const TEMPAT_TIDUR = ['rebah', 'duduk', 'meja_makan', 'nonton_tv', 'tikar'], WAJAH_GERAK = { ...Object.fromEntries(Object.entries(J.WAJAH).filter(([g]) => B.GERAK.includes(g) && g !== 'tidur')), kaget: 'kaget', pegang_kepala: 'panik', mikir: 'bingung', angkat_bahu: 'bingung', suruh: 'marah', detektif: 'bingung', gosok_tangan: 'nyengir', girang: 'senang', ngakak: 'tertawa', gaya_pahlawan: 'nyengir', rentang: 'senang', unjuk: 'malu', jauhkan: 'takut', tutup_mata: 'takut', pegang_pipi: 'kaget', tutup_mulut: 'kaget', tangis: 'nangis', acungkan: 'nyengir', dekap: 'senang', cermati: 'bingung', pinggang: 'datar' };
/** muka netral dengan badan yang sedang berbuat diberi wajah yang sesuai geraknya */
const melek = (G) => G.flat().forEach((q) => { P.peran(q).forEach((o) => { if ([undefined, 'netral'].includes(o.emosi) && WAJAH_GERAK[o.gerak]) o.emosi = WAJAH_GERAK[o.gerak]; }); if (!TEMPAT_TIDUR.includes(q.bidikan)) P.peran(q).forEach((o) => { for (const e of ['emosi', 'emosi2']) if (o[e] === 'tidur') o[e] = 'ngantuk'; }); });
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
    const M = P.periksaFilm(kal, G, info).filter((x) => x.jenis), skor = (i) => nilai(G[i], kal, i, info); if (!M.length) break; let ubah = 0; const kena = new Set();
    for (const m of M) {
      if (m.jenis === 'pencerita') { const rp = B.rumahPencerita(info.pencerita), c = kal.map((k, i) => i).filter((i) => rp.includes(kal[i].tempat) && !kal[i].siapa && !G[i].some((q) => /^pencerita|^mata_pencerita/.test(q.bidikan)) && !P.disebut(kal[i].teks).length && !J.sebut(kal[i]).some((x) => !x.lunak) && (/\b(aku|\w{3,}ku)\b/i.test(kal[i].teks) || G[i].every((q) => P.statis(P.kelihatan(q, kal[i], info)))) && !J.bacaLihat(kal[i].lihat).siapa.length).sort((a, b) => /\b(aku|\w{3,}ku)\b/i.test(kal[b].teks) - /\b(aku|\w{3,}ku)\b/i.test(kal[a].teks)); for (const i of c.slice(0, 3)) { const q = { ...dasarQ(kal[i]), bidikan: i % 2 ? 'pencerita' : 'pencerita_jauh', emosi: emosiKalimat(kal, i).replace('netral', 'datar') }; if (bisa(q, kal[i], info)) { G[i] = [q]; ubah++; catat(`kalimat ${i + 1}: diisi wajah pencerita`); } }
        /* masih kurang: orang yang sedang berbuat sesuatu digambar di dekat penceritanya, asal perbuatannya tetap kelihatan */
        let ada = G.flat().filter((q) => /^pencerita|^mata_pencerita|^sentuh_pencerita|^buka_kulkas$|^isi_kulkas$/.test(q.bidikan)).length; for (let i = 0; i < kal.length && ada < 4; i++) for (const [j, q] of G[i].entries()) { if (ada >= 4 || !rp.includes(kal[i].tempat) || !['dekat', 'sendiri', 'utuh'].includes(q.bidikan) || P.peran(q).length !== 1 || (G[i - 1] || []).some((x) => x.bidikan === 'pencerita_dan')) continue; const y = { ...salin(q), bidikan: 'pencerita_dan', emosi: emosiKalimat(kal, i).replace('netral', 'datar') }, s0 = skor(i); if (!bisa(y, kal[i], info)) continue; G[i][j] = y; if (skor(i) < s0 - 0.3) { G[i][j] = q; continue; } ada++; ubah++; catat(`kalimat ${i + 1}: ${q.bidikan} digeser ke dekat pencerita`); }
        continue; }
      if (m.jenis === 'sering') { let lebih = m.lebih; const S = G.flatMap((L, i) => L.map((q, j) => [i, j, q])); for (let n = 1; n < S.length && lebih > 0; n += 2) for (const [i, j, q] of [S[n]]) { if (q.bidikan !== m.apa) continue; const seb = (S[n - 1] || [])[2], ses = (S[n + 1] || [])[2], c = pengganti(q, info).find((x) => x.bidikan !== 'jauh' && ![seb, ses].some((y) => y && (y.bidikan === x.bidikan || P.kunci(y) === P.kunci(x))) && bisa(x, kal[i], info)); if (c) { G[i][j] = S[n][2] = c; lebih--; ubah++; } } if (ubah) catat(`${m.apa} terlalu sering, sebagian diganti`); continue; }
      if (m.no < 0 || kena.has(m.no + m.jenis)) continue; kena.add(m.no + m.jenis); /* satu macam perbaikan per kalimat per putaran: urutannya bisa bergeser */
      const i = m.no, k = kal[i], L = G[i], t = dasarQ(k), kp = { ...k, pencerita: info.pencerita }, w = Math.max(0, kt(k.teks).findIndex((x) => bersih(x).startsWith(bersih(String(m.kata || '').split(' ')[0])))), O = orangKalimat(kal, i, info, L);
      const wajah = (s, e) => { const o = L.flatMap((q) => P.peran(q)).find((x) => x.siapa === s); return { siapa: s, emosi: (o && !['netral', 'datar'].includes(o.emosi) && o.emosi) || emosiKata(k.teks) || e || emosiKalimat(kal, i) }; }, V = (q) => P.kelihatan(q, k, info), jadi = (q, lemah) => { if (!sisipkan(L, q, k, w, lemah)) return false; ubah++; catat(`kalimat ${i + 1}: ${m.m.slice(0, 90)} -> ${q.bidikan}`); return true; };
      /* dari calon yang sah: yang membuat kalimat ini paling terbaca, disisipkan atau menggantikan potongan yang paling tidak berguna; ditolak bila malah menghilangkan yang sudah kelihatan */
      const pilih = (C, m) => { const s0 = skor(i), seb = (G[i - 1] || []).slice(-1)[0], ses = (G[i + 1] || [])[0]; let baik = null, n = s0 + 0.5; for (const [z, q] of C.entries()) { const cara = [[q], ...L.map((_, j) => L.map((x, y) => (y === j ? q : x))), ...(L.length < paling(kt(k.teks).length) ? [[...L, q], [q, ...L]] : [])]; for (const [y, H] of cara.entries()) { if (H.some((x, j) => (j && P.kunci(x) === P.kunci(H[j - 1])))) continue; const v = nilai(H, kal, i, info) - z * 0.05 - (y ? 0 : 0.2) - ([seb].some((x) => x && P.kunci(x) === P.kunci(H[0])) || [ses].some((x) => x && P.kunci(x) === P.kunci(H[H.length - 1])) ? 3 : 0); if (v > n) { n = v; baik = [H, q]; } } } if (!baik) return false; const [H, q] = baik; q._tetap = 1; const kata = L.map((x) => x.kata).filter(Boolean); L.length = 0; L.push(...H); L.forEach((x, j) => { if (j && !x.kata) x.kata = x === q ? bersih(kt(k.teks)[Math.max(w, 1)]) : kata.shift() || ''; }); const Z = rapikanKata(L, k); L.length = 0; L.push(...Z); ubah++; catat(`kalimat ${i + 1}: ${m.m.slice(0, 90)} -> ${q.bidikan}`); return true; };
      if (m.jenis === 'kembar') { const q = L[m.j], seb = m.j ? L[m.j - 1] : (G[i - 1] || []).slice(-1)[0], ses = L[m.j + 1] || (G[i + 1] || [])[0], sama = (x, y) => y && P.kunci(x) === P.kunci(y); if (!q) continue; const c = pengganti(q, info).concat(bawaan(kal, i, info, [seb, ses].filter(Boolean).map(P.kunci))).find((x) => !sama(x, seb) && !sama(x, ses) && bisa(x, k, info)); if (c) { if (q.kata) c.kata = q.kata; L[m.j] = c; ubah++; catat(`kalimat ${i + 1}: ${q.bidikan} kembar, diganti ${c.bidikan}`); } }
      else if (m.jenis === 'kosong') { const q = L[m.j]; if (!q) continue; if (L.length > 1) { L.splice(m.j, 1); if (L[0]) delete L[0].kata; ubah++; catat(`kalimat ${i + 1}: ${q.bidikan} kosong dibuang`); } else { const c = bawaan(kal, i, info, (G[i - 1] || []).slice(-1).map(P.kunci)); if (P.kunci(c) !== P.kunci(q)) { L[0] = c; ubah++; catat(`kalimat ${i + 1}: ${q.bidikan} (${m.m.slice(0, 50)}) diganti ${c.bidikan}`); } } }
      else if (m.jenis === 'kejadian') { const x = { a: wajah(O[0]), ...(O[1] ? { b: wajah(O[1]) } : {}) }, c = [x, { a: x.a }, {}].flatMap((y) => J.calonKeadaan(m.id, kp, y)).map((q) => ({ ...t, ...q })).filter((q) => J.KEADAAN[m.id].tampak(V(q)) && bisa(q, k, info)); pilih(c, m); }
      else if (m.jenis === 'perbuatan') { const p = J.PER[m.id], br = barangKalimat(k) || (L.find((q) => q.barang) || {}).barang || barangLalu(kal, i), a = B.TOKOH[m.siapa] ? m.siapa : O[0], sisa = [...O.filter((s) => s !== a), terakhir(kal, i, a), a === 'ibu' ? 'bapak' : 'ibu'].filter((s) => s && s !== a), pilihan = [[a, sisa[0]], [a], ...(m.siapa ? [] : sisa.slice(0, 2).map((s) => [s, a]))], cocok = (q) => J.lakukan(p, V(q), m.siapa, k.teks, m.aku, m.kata);
        /* gerak yang cocok ditempelkan dulu ke orang yang sudah ada di gambar */
        const ada = L.find((q) => !p.bidikan && p.g && !m.aku && P.peran(q).some((o) => o.siapa === a && !o.barang && (!o.gerak || GERAK_LEPAS.has(o.gerak) || J.PER[m.id].e)) && ['dekat', 'sendiri', 'utuh', 'berdua', 'bertiga', 'pencerita_dan'].includes(q.bidikan)); if (ada) { const y = salin(ada), oy = P.peran(y).find((o) => o.siapa === a); oy.gerak = p.g[0]; if (br && [...B.PEGANG, ...B.SANTAP].includes(br)) oy.barang = br; if (J.WAJAH[p.id] && (['netral', 'datar', undefined].includes(oy.emosi) || ['ketawa', 'nyanyi', 'sorak', 'nangis', 'teriak'].includes(p.id))) oy.emosi = J.WAJAH[p.id]; if (y.bidikan === 'dekat' && !B.CUKUP_DEKAT.includes(oy.gerak)) y.bidikan = p.utuh ? 'utuh' : 'sendiri'; if (cocok(y) && bisa(y, k, info)) { const s0 = skor(i), lama = salin(ada); for (const h of Object.keys(ada)) delete ada[h]; Object.assign(ada, y); if (skor(i) >= s0) { ada._tetap = 1; ubah++; catat(`kalimat ${i + 1}: ${a} ${p.g[0]}`); continue; } for (const h of Object.keys(ada)) delete ada[h]; Object.assign(ada, lama); } }
        pilih(pilihan.flatMap((o) => J.calonPerbuatan(p, kp, o.filter(Boolean).map((s) => wajah(s)), br, m.aku)).map((q) => ({ ...t, ...q })).filter((q) => cocok(q) && bisa(q, k, info)), m); }
      else if (m.jenis === 'rasa') { const e = T.RASA[m.id].pilih, a = B.TOKOH[m.siapa] ? m.siapa : '', o = m.siapa === 'aku' ? null : L.flatMap((q) => P.peran(q)).find((x) => !B.hewan(x.siapa) && (!a || x.siapa === a)); if (o) { o.emosi = e; delete o.emosi2; if (!o.gerak || o.gerak === 'diam') { const q = L.find((x) => P.peran(x).includes(o)), g = pose(e, i), lama = o.gerak; if (g && !(q.bidikan === 'dekat' && !B.CUKUP_DEKAT.includes(g))) { o.gerak = g; if (!bisa(q, k, info)) o.gerak = lama; } } ubah++; catat(`kalimat ${i + 1}: wajah ${o.siapa} jadi ${e}`); } else { const q = L.find((x) => /^pencerita|^sentuh/.test(x.bidikan)); if (q && m.siapa !== '' && !a) { q.emosi = e; ubah++; } else if (a) pilih([{ ...t, bidikan: 'sendiri', a: { siapa: a, emosi: e, gerak: pose(e, i) } }, { ...t, bidikan: 'dekat', a: { siapa: a, emosi: e } }].filter((x) => bisa(x, k, info)), m); } }
      else if (m.jenis === 'ramai') pilih(calon(kal, i, info).filter((q) => P.peran(q).length >= 3 && bisa(q, k, info)), m);
      else if (m.jenis === 'orang') { const q = m.apa === 'kucing' ? { ...t, bidikan: 'kucing' } : { ...t, bidikan: 'dekat', a: { siapa: m.apa, emosi: emosiKalimat(kal, i) } }; const at = kt(k.teks).findIndex((x) => bersih(x) === m.apa); if (!sisipkan(L, q, k, Math.max(0, at), k.siapa && L.length === 1 ? 0 : -1)) continue; ubah++; catat(`kalimat ${i + 1}: ${m.apa} ditambahkan ke gambar`); }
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
      else if (m.jenis === 'statis') { const c = bawaan(kal, i, info, (G[i - 1] || []).slice(-1).map(P.kunci)); if (!P.statis(V(c)) && nilai([c], kal, i, info) >= skor(i) && P.kunci(c) !== P.kunci(L[0])) { c.kata = L[0].kata; L[0] = c; ubah++; catat(`kalimat ${i + 1}: orang berdiri diganti ${c.bidikan}`); } }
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
  const G = bakukan(kal, bahan.gambar, info, catat); betulkanGambar(kal, G, info, catat); melek(G); pakaianHari(kal, G); jasHujan(G); hitungBarang(kal, G);
  const susunKal = () => { const hit = {}; return kal.map((k, i) => { const sy = []; G[i].forEach((q, j) => { const c = q.bidikan + '|' + q.tempat, v = (hit[c] = (hit[c] ?? -1) + 1) + (q.balik || 0), r = cobaBuat(q, k, info, v, (m) => catat(`kalimat ${i + 1}: ${m}`)); if (!r) { masalah.push({ no: i, m: `bidikan "${q.bidikan}" tidak bisa dibuat di ${q.tempat}` }); return; } if (r.q !== q) G[i][j] = { ...r.q, ...(q.kata ? { kata: q.kata } : {}) }; const s = r.s; s.pada = j ? q.kata || Math.round((j / G[i].length) * 100) / 100 : 0; sy.push(s); }); if (k.jeda === 'lucu' && sy.length) sy[sy.length - 1].hening = true; return { teks: k.teks, ...(k.siapa ? { siapa: k.siapa } : {}), nada: k.nada, celah: k.celah, syuting: sy }; }); };
  let kalimat = susunKal(), n = null;
  // potongan yang terlalu lama dipecah, yang terlalu singkat dibuang
  for (let z = 0; z < 3 && !masalah.length; z++) {
    const L = P.lamaPotongan({ kalimat, ekor: P.EKOR }); let ubah = 0;
    for (const x of L.potongan.slice().reverse()) { const k = kal[x.i], q = G[x.i][x.j], nk = kt(k.teks).length; if (!q) continue; if (x.lama < 0.95 && G[x.i].length > 1) { /* yang dibuang potongan yang paling tidak dibutuhkan kalimatnya */ const cacat = (j) => { const H = G.slice(); H[x.i] = G[x.i].filter((_, n) => n !== j); return P.periksaFilm(kal, H, info).filter((m) => m.no === x.i).length; }, d = G[x.i].map((_, j) => [cacat(j), Math.abs(j - (x.j || 1)), j]).sort((a, b) => a[0] - b[0] || a[1] - b[1])[0]; if (d[0] && x.lama > 0.7) continue; G[x.i].splice(d[2], 1); delete G[x.i][0].kata; ubah++; catat(`kalimat ${x.i + 1}: potongan ${x.lama.toFixed(1)} dtk dibuang`); }
      else if (x.lama > (x.i === kal.length - 1 ? 7 : P.BATAS.potongan - 0.6) && G[x.i].length === 1 && nk >= 5) { const w = kt(k.teks), pt = w.findIndex((y, i) => i > 0 && i < w.length - 1 && /[.,?!]$/.test(w[i]) ) , at = pt > 0 ? pt + 1 : Math.round(nk / 2), c = [bawaan(kal, x.i, info, [P.kunci(q)]), ...pengganti(q, info)].find((y) => y.bidikan !== 'jauh' && P.kunci(y) !== P.kunci(q) && bisa(y, k, info, 1)); if (c) { c.kata = bersih(w[at]); G[x.i].push(c); ubah++; catat(`kalimat ${x.i + 1}: potongan ${x.lama.toFixed(1)} dtk dipecah`); } } }
    if (!ubah) break; betulkanGambar(kal, G, info, catat); melek(G); pakaianHari(kal, G); jasHujan(G); hitungBarang(kal, G); kalimat = susunKal();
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
