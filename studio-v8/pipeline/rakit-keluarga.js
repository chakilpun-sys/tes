'use strict';
/**
 * Perakit cerita keluarga: kalimat + pilihan bidikan -> naskah film yang sah (mesin3d/film/BACA.md), tanpa kuota.
 * Pilihan sutradara yang keliru dibetulkan di sini lebih dulu (bidikan pengganti dengan tokoh yang sama, gerak diganti, benda yang disebut ditambahkan);
 * hanya yang benar-benar tidak bisa dibetulkan yang dikembalikan ke AI.
 */
const B = require('./bidikan-keluarga'), P = require('./periksa-keluarga');
const kt = (s) => String(s || '').trim().split(/\s+/).filter(Boolean), bersih = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ''), salin = (x) => JSON.parse(JSON.stringify(x)), HURUF = ['a', 'b', 'c', 'd', 'e'];
const G_SAH = new Set([...B.GERAK, 'jemur', 'lari', 'jalan']);

/** nama emosi dan gerak yang sering dikarang AI -> yang ada di mesin */
const SERUPA = { girang: 'tertawa', gembira: 'senang', bahagia: 'senang', kagum: 'senang', takjub: 'kaget', semangat: 'senang', serakah: 'licik', usil: 'licik', jahil: 'licik', heran: 'bingung', serius: 'datar', polos: 'netral', biasa: 'netral', cemas: 'takut', khawatir: 'takut', gugup: 'panik', terkejut: 'kaget', kesal: 'marah', cemberut: 'marah', ngambek: 'marah', capek: 'malas', lelah: 'malas', bosan: 'malas', mual: 'jijik', santai: 'lega', tenang: 'lega', puas: 'bangga', sombong: 'bangga', gengsi: 'bangga', yakin: 'bangga', kecewa: 'sedih', menyesal: 'malu', tertidur: 'tidur', cuek: 'datar', menangis: 'nangis', tegang: 'takut' };
const SERUPA_GERAK = { berdiri: 'diam', geleng: 'angkat_bahu', angguk: 'diam', nangis: 'tangis', mengintip: 'intip', menunjuk: 'tunjuk', bersedekap: 'lipat', tolak_pinggang: 'pinggang', tepuk_tangan: 'tepuk', membaca: 'baca', menulis: 'tulis', menyapu: 'sapu', menelepon: 'telepon', dadah: 'lambai', tidur: 'diam', duduk: 'diam', menjemur: 'jemur' };
const emosiSah = (e) => { const x = String(e || '').toLowerCase().trim(); return B.EMOSI.includes(x) ? x : SERUPA[x] || ''; }, gerakSah = (g) => { const x = String(g || '').toLowerCase().trim().replace(/\s+/g, '_'); return G_SAH.has(x) ? x : SERUPA_GERAK[x] || ''; };
/** satu pilihan dari AI -> bentuk baku; yang tidak dikenal dibuang dengan catatan */
function baku(q0, k, info, catat) {
  if (!q0 || typeof q0 !== 'object') return null; const q = {}, id = String(q0.bidikan || '').trim(); if (!B.BIDIKAN[id]) { catat(`bidikan "${id}" tidak dikenal`); } q.bidikan = id;
  q.tempat = B.TEMPAT[q0.tempat] ? q0.tempat : k.tempat; q.waktu = B.WAKTU.includes(q0.waktu) ? q0.waktu : k.waktu; if (q0.hujan || k.hujan) q.hujan = true;
  const orang = HURUF.map((h) => q0[h]).concat(Array.isArray(q0.tokoh) ? q0.tokoh : []).filter(Boolean).map((o) => (typeof o === 'string' ? { siapa: o } : o)), ada = new Set(); let n = 0;
  for (const o of orang) { const s = String(o.siapa || '').toLowerCase().trim(); if (!s || !B.TOKOH[s] || ada.has(s)) { if (s && !B.TOKOH[s] && s !== info.pencerita) catat(`tokoh "${s}" tidak dikenal`); continue; } if (n > 4) break; ada.add(s); const r = { siapa: s };
    const ge = gerakSah(o.gerak), e1 = emosiSah(o.emosi), e2 = emosiSah(o.emosi2); if (ge) r.gerak = ge; else if (o.gerak) catat(`gerak "${o.gerak}" tidak dikenal`); if (e1) r.emosi = e1; else if (o.emosi) catat(`emosi "${o.emosi}" tidak dikenal`); if (e2) { r.emosi2 = e2; if (o.saat) r.saat = o.saat; }
    if (B.BARANG.includes(o.barang)) r.barang = o.barang; if (o.lihat && (B.TOKOH[o.lihat] || o.lihat === 'kamera')) r.lihat = o.lihat; if (o.baju) r.baju = o.baju; q[HURUF[n++]] = r; }
  if (B.BARANG.includes(q0.barang)) q.barang = q0.barang; for (const f of ['jumlah', 'hilang']) if (q0[f] != null && q0[f] !== '' && Number.isFinite(+q0[f])) q[f] = +q0[f];
  if (emosiSah(q0.emosi)) q.emosi = emosiSah(q0.emosi); if (emosiSah(q0.emosi2)) { q.emosi2 = emosiSah(q0.emosi2); if (q0.saat) q.saat = q0.saat; } if (q0.acara) q.acara = q0.acara; if (B.BUNYI[q0.bunyi]) { q.bunyi = q0.bunyi; if (q0.saatBunyi) q.saatBunyi = q0.saatBunyi; }
  if (q0.jam) { const j = Array.isArray(q0.jam) ? q0.jam : String(q0.jam).split(/[:.]/); q.jam = [(+j[0] || 0) % 24, (+j[1] || 0) % 60]; } if (q0.kata) q.kata = String(q0.kata); return q;
}
/** kata yang dipakai "@kata" harus ada di kalimatnya */
function betulkanKata(q, k) { const W = kt(k.teks).map(bersih), ada = (w) => W.includes(bersih(w)) || W.some((x) => x.startsWith(bersih(w)) && bersih(w).length > 2); const cek = (o) => { if (o.saat && !ada(o.saat)) delete o.saat; else if (o.saat) o.saat = bersih(o.saat); if (o.saatBunyi && !ada(o.saatBunyi)) delete o.saatBunyi; }; cek(q); P.peran(q).forEach(cek); }

/** bidikan lain dengan orang yang sama */
function pengganti(q, info) {
  const n = P.peran(q).length, t = q.tempat, boleh = B.bolehDi(t, info.pencerita), L = n === 0 ? (q.barang ? ['barang'] : []).concat(['pencerita', 'pencerita_jauh', 'jauh', 'barang']) : n === 1 ? (q.barang ? ['barang_dan', 'dekat', 'sendiri', 'pencerita_dan', 'utuh'] : ['dekat', 'sendiri', 'pencerita_dan', 'utuh', 'jauh']) : n === 2 ? ['berdua', 'balik_bahu', 'jauh', 'tuduh'] : n === 3 ? ['bertiga', 'rombongan', 'jauh'] : ['sekeluarga', 'rombongan'];
  return L.filter((x) => x !== q.bidikan && boleh.includes(x) && !(x === 'barang' && !q.barang)).map((x) => ({ ...salin(q), bidikan: x }));
}
/** pilihan -> potongan syuting; kalau ditolak, dicoba berturut-turut: cermin, tanpa gerak yang bermasalah, bidikan pengganti */
function cobaBuat(q, k, info, v, catat) {
  const ktx = { pencerita: info.pencerita, siapa: k.siapa || '' }, coba = (x, w) => { try { return { s: B.buat(x, { ...ktx, variasi: w }), q: x }; } catch (e) { sebab = e.message; return null; } }; let sebab = '', r = coba(q, v); if (r) return r; const s0 = sebab;
  const polos = (x) => { const y = salin(x); P.peran(y).forEach((o) => { if (['pegang', 'bawa'].includes(o.gerak) && !(B.PEGANG.includes(o.barang) || B.BAWA.includes(o.barang))) { delete o.gerak; } }); return y; };
  const denganTokoh = (x) => { if (!k.siapa || P.peran(x).some((o) => o.siapa === k.siapa)) return x; const y = salin(x); HURUF.forEach((h) => delete y[h]); y.a = { siapa: k.siapa, emosi: 'netral' }; y.bidikan = 'dekat'; return y; };
  const tanpaGerak = (x) => { const y = salin(x); P.peran(y).forEach((o) => { delete o.gerak; delete o.barang; }); return y; }, q1 = denganTokoh(polos(q));
  for (const x of [q1, ...pengganti(q1, info), tanpaGerak(q1), ...pengganti(tanpaGerak(q1), info)]) for (const w of [v, v + 1]) { r = coba(x, w); if (r) { catat(`${q.bidikan} diganti ${x.bidikan} (${s0})`); return r; } } return null;
}

/** pilihan mentah -> pilihan baku yang jumlah dan urutannya masuk akal */
function bakukan(kal, gambar, info, catat = () => {}) {
  return kal.map((k, i) => {
    const n = kt(k.teks).length, maks = n <= 3 ? 1 : n <= 8 ? 2 : 3; let L = [].concat((gambar || [])[i] || []).map((q) => baku(q, k, info, (m) => catat(`kalimat ${i + 1}: ${m}`))).filter(Boolean).slice(0, maks);
    if (!L.length) { catat(`kalimat ${i + 1}: gambar kosong, diisi otomatis`); L = [bawaan(k, info, i)]; }
    const W = kt(k.teks).map(bersih); let batas = 0; L.forEach((q, j) => { betulkanKata(q, k); if (!j) { delete q.kata; return; } let x = q.kata ? W.findIndex((w, z) => z > batas && (w === bersih(q.kata) || (bersih(q.kata).length > 2 && w.startsWith(bersih(q.kata))))) : -1; if (x < 1) x = Math.min(W.length - 1, Math.max(batas + 2, Math.round((W.length * j) / L.length))); if (x <= batas) x = -1; if (x > 0 && W.indexOf(W[x]) !== x) x = W.findIndex((w, z) => z > batas && z >= x && W.indexOf(w) === z); q._x = x; if (x > 0) { q.kata = W[x]; batas = x; } }); return L.filter((q, j) => { const ok = !j || q._x > 0; delete q._x; return ok; });
  });
}
/** gambar aman untuk kalimat tanpa pilihan: yang berucap, tokoh yang disebut, atau penceritanya */
function bawaan(k, info, i = 0) {
  const t = { tempat: k.tempat, waktu: k.waktu, ...(k.hujan ? { hujan: true } : {}) }; if (k.siapa) return { ...t, bidikan: 'dekat', a: { siapa: k.siapa, emosi: 'netral' } };
  const s = !P.TIDAK_ADA.test(k.teks) && P.disebut(k.teks); if (s && s.length) return { ...t, bidikan: i % 2 ? 'sendiri' : 'dekat', a: { siapa: s[0], emosi: 'datar' } }; if (B.rumahPencerita(info.pencerita).includes(k.tempat)) return { ...t, bidikan: i % 2 ? 'pencerita_jauh' : 'pencerita', emosi: 'datar' }; return { ...t, bidikan: 'jauh' };
}

/** perbaikan yang tidak butuh AI: kembar berturut-turut, tokoh atau benda yang disebut tidak kelihatan */
function betulkanGambar(kal, G, info, catat) {
  for (let z = 0; z < 3; z++) {
    const M = P.periksaFilm(kal, G, info).filter((x) => x.jenis); if (!M.length) return; let ubah = 0;
    for (const m of M) {
      const k = kal[m.no], L = G[m.no], n = kt(k.teks).length;
      if (m.jenis === 'kembar') { const q = L[m.j], seb = m.j ? L[m.j - 1] : (G[m.no - 1] || []).slice(-1)[0], ses = L[m.j + 1] || (G[m.no + 1] || [])[0], sama = (x, y) => y && P.kunci({ ...x, tempat: x.tempat }) === P.kunci(y); const c = pengganti(q, info).find((x) => { if (sama(x, seb) || sama(x, ses)) return false; try { B.buat(x, { pencerita: info.pencerita, siapa: k.siapa || '', variasi: 0 }); return true; } catch { return false; } }); if (c) { if (q.kata) c.kata = q.kata; L[m.j] = c; ubah++; catat(`kalimat ${m.no + 1}: ${q.bidikan} kembar, diganti ${c.bidikan}`); } }
      else if (m.jenis === 'orang') { const q = { bidikan: 'dekat', tempat: k.tempat, waktu: k.waktu, ...(k.hujan ? { hujan: true } : {}), a: { siapa: m.apa, emosi: k.siapa ? 'netral' : 'datar' } }; if (m.apa === 'kucing') { q.bidikan = 'kucing'; } if (L[0] && L[0].kata) q.kata = L[0].kata; const p = L.length < 2 && n >= 6 && !k.siapa; if (p) { q.kata = bersih(kt(k.teks)[Math.max(2, Math.round(n / 2))]); L.push(q); } else L[0] = q; ubah++; catat(`kalimat ${m.no + 1}: ${m.apa} ditambahkan ke gambar`); }
      else if (m.jenis === 'benda') { const c = m.apa, w = kt(k.teks).findIndex((x) => bersih(x).startsWith(bersih(m.kata))), W = bersih(kt(k.teks)[w] || ''); let ok = false;
        const o = L.flatMap((q) => P.peran(q)).find((x) => !B.hewan(x.siapa) && (!x.gerak || x.gerak === 'diam' || x.gerak === 'pegang') && !x.barang), pg = (c.b || []).find((b) => B.PEGANG.includes(b)), bw = (c.b || []).find((b) => B.BAWA.includes(b)), sorot = (B.TEMPAT[k.tempat] || {}).sorot && (c.b || []).find((b) => !B.TIDAK_DISOROT.includes(b));
        if (c.o) { L.push({ bidikan: c.o === 'kucing' ? 'kucing' : 'dekat', tempat: k.tempat, waktu: k.waktu, a: { siapa: c.o, emosi: 'datar' }, ...(w > 1 ? { kata: W } : {}) }); ok = true; if (w <= 1 || n < 5) L.splice(0, L.length - 1); }
        else if (sorot && !k.siapa && (n >= 5 ? L.length < 3 : 1)) { const q = { bidikan: 'barang', tempat: k.tempat, waktu: k.waktu, ...(k.hujan ? { hujan: true } : {}), barang: sorot, jumlah: 1 }; if (w > 1 && n >= 5) { q.kata = W; const at = L.findIndex((x, j) => j && kt(k.teks).findIndex((y) => bersih(y) === x.kata) >= w); if (at > 0) L.splice(at, 1, q); else L.push(q); } else { if (L.length > 1 || n < 5) L[0] = q; else { L.unshift(q); L[1].kata = bersih(kt(k.teks)[Math.min(n - 1, Math.max(2, Math.ceil(n / 2)))]); } } ok = true; }
        else if (o && (pg || bw)) { o.gerak = pg ? 'pegang' : 'bawa'; o.barang = pg || bw; ok = true; }
        else if (c.g && c.g.length && o) { o.gerak = c.g[0]; ok = true; }
        if (ok) { ubah++; catat(`kalimat ${m.no + 1}: "${m.kata}" ditambahkan ke gambar`); } }
    }
    if (!ubah) return;
  }
}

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
  const kal = salin(bahan.kalimat), info = { pencerita: bahan.pencerita, ucap: bahan.ucap }, catatan = [], catat = (m) => catatan.push(m), masalah = []; kal.forEach((k) => { k.waktu = B.WAKTU.includes(k.waktu) ? k.waktu : 'siang'; }); aturCelah(kal);
  const G = bakukan(kal, bahan.gambar, info, catat); betulkanGambar(kal, G, info, catat);
  const susunKal = () => { const hit = {}; return kal.map((k, i) => { const sy = []; G[i].forEach((q, j) => { const c = q.bidikan + '|' + q.tempat, v = (hit[c] = (hit[c] ?? -1) + 1), r = cobaBuat(q, k, info, v, (m) => catat(`kalimat ${i + 1}: ${m}`)); if (!r) { masalah.push({ no: i, m: `bidikan "${q.bidikan}" tidak bisa dibuat di ${q.tempat}` }); return; } if (r.q !== q) G[i][j] = { ...r.q, ...(q.kata ? { kata: q.kata } : {}) }; const s = r.s; s.pada = j ? q.kata || Math.round((j / G[i].length) * 100) / 100 : 0; sy.push(s); }); if (k.jeda === 'lucu' && sy.length) sy[sy.length - 1].hening = true; return { teks: k.teks, ...(k.siapa ? { siapa: k.siapa } : {}), nada: k.nada, celah: k.celah, syuting: sy }; }); };
  let kalimat = susunKal(), n = null;
  // potongan yang terlalu lama dipecah, yang terlalu singkat dibuang
  for (let z = 0; z < 3 && !masalah.length; z++) {
    const L = P.lamaPotongan({ kalimat, ekor: P.EKOR }); let ubah = 0;
    for (const x of L.potongan.slice().reverse()) { const k = kal[x.i], q = G[x.i][x.j], nk = kt(k.teks).length; if (!q) continue; if (x.lama < 0.75 && G[x.i].length > 1) { G[x.i].splice(x.j || 1, 1); ubah++; catat(`kalimat ${x.i + 1}: potongan ${x.lama.toFixed(1)} dtk dibuang`); }
      else if (x.lama > (x.i === kal.length - 1 ? 7 : P.BATAS.potongan - 0.6) && G[x.i].length === 1 && nk >= 5) { const w = kt(k.teks), pt = w.findIndex((y, i) => i > 0 && i < w.length - 1 && /[.,?!]$/.test(w[i]) ) , at = pt > 0 ? pt + 1 : Math.round(nk / 2), c = pengganti(q, info).find((y) => { try { B.buat(y, { pencerita: info.pencerita, siapa: k.siapa || '', variasi: 1 }); return y.bidikan !== 'jauh'; } catch { return false; } }); if (c) { c.kata = bersih(w[at]); G[x.i].push(c); ubah++; catat(`kalimat ${x.i + 1}: potongan ${x.lama.toFixed(1)} dtk dipecah`); } } }
    if (!ubah) break; betulkanGambar(kal, G, info, catat); kalimat = susunKal();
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
/** temuan mesin 3D -> pilihan bidikan diganti (tanpa AI). Mengembalikan jumlah yang diubah */
function hindari(temuan, bahan, putaran, catat = () => {}) {
  let n = 0; const sudah = new Set(); for (const x of temuan) { const id = x.no + '|' + x.j; if (sudah.has(id)) continue; sudah.add(id); const q = (bahan.gambar[x.no] || [])[x.j]; if (!q) continue; const o = P.peran(q).find((y) => y.siapa === x.siapa) || P.peran(q)[0];
    if (!putaran && o && o.gerak && o.gerak !== 'diam') { catat(`kalimat ${x.no + 1}: gerak ${o.siapa} "${o.gerak}" dilepas (${x.m})`); const b = o.barang; delete o.gerak; if (b && !q.barang) delete o.barang; n++; }
    else { const c = pengganti(q, bahan)[putaran % 3] || pengganti(q, bahan)[0]; if (c) { if (q.kata) c.kata = q.kata; bahan.gambar[x.no][x.j] = c; catat(`kalimat ${x.no + 1}: ${q.bidikan} diganti ${c.bidikan} (${x.m})`); n++; } } } return n;
}
module.exports = { rakit, bakukan, betulkanGambar, hindari, pengganti, bawaan, aturCelah };
