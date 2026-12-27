/**
 * Studio v8 — mesin/cerita-umum.js : SATIR CERITA yang disusun dari POTONGAN KEJADIAN umum (contoh Sabun tetap memakai mesin/cerita.js).
 * Naskah hanya menyebut "apa yang terjadi saat kata ini diucapkan"; letak, gerak tangan, kamera, dan panel layar diatur di sini.
 * Potongan (apa): lihat KEJADIAN di bawah. Tempat: mesin/cerita-tempat.js. Barang: mesin/cerita-barang.js.
 * Data adegan (disusun pipeline/cerita-potong.js): { tempat, nama, isi, waktu, masuk, awal:[kejadian], ev:[{ t, apa, ... }], kal:[[mulai, selesai, diam]], panelMulai, ulang }
 */
(function (root) {
  'use strict';
  const M = root.MESIN, G = M.g, T = M.teks, E = M.ease, W = M.warna, A = M.ALAT_CERITA, { R, O, poli, di, X0, X1, LANTAI, SK } = A, TP = M.TEMPAT_UMUM, B = M.BARANG_CERITA, { muat, hujan } = M.ALAT_TEMPAT;
  const { clamp, lerp, inv } = M, L = (c, p, w, f) => G.garis(c, p, w, f), bar = M.gambarBarangCerita;
  const halus = (t, t0, d) => E.inOutS(inv(t0, t0 + d, t));

  // ------------------------------------------------------------ daftar yang boleh disebut naskah
  /** reaksi tokoh: [gerak, muka] */
  const GAYA = {
    biasa: ['diam', 'netral'], senang: ['diam', 'senang'], semangat: ['sorak', 'senang'], bangga: ['pinggang', 'sombong'], kaget: ['panik', 'kaget'], bengong: ['diam', 'kaget'], panik: ['panik', 'panik'], mikir: ['mikir', 'netral'], licik: ['mikir', 'licik'],
    bingung: ['angkat_bahu', 'bingung'], lelah: ['diam', 'lelah'], sedih: ['diam', 'kecewa'], tepuk_jidat: ['jidat', 'kecewa'], malu: ['garuk', 'kikuk'], kesal: ['pinggang', 'geram'], nahan: ['sedekap', 'panik'], santai: ['sedekap', 'senang'], ide: ['tunjuk_atas', 'senang'], tunjuk: ['tunjuk', 'senang'], raih: ['raih', 'senang'], bayar: ['hitung_uang', 'sombong'], dadah: ['dadah', 'senang'], bicara: ['bicara', 'senang']
  };
  M.POSE.garuk = { r: [-24, -196], l: [16, 226] }; M.POSE.pegang_satu = { r: [100, -8], l: [16, 226] }; M.POSE.pegang_atas = { r: [88, -56], l: [16, 226] }; M.POSE.jidat = { r: [-24, -236], l: [16, 226] };
  Object.assign(M.EKSPRESI, { kecewa: { ...M.EKSPRESI.sedih, alis: [-0.34, -0.34], alisY: -10 }, geram: { ...M.EKSPRESI.marah, alis: [0.36, 0.36], alisY: 8 }, kikuk: { ...M.EKSPRESI.netral, alis: [0.26, 0.26], alisY: -8, mulut: 'gelombang', pipi: 0.55 } });
  for (let i = -5; i <= 1; i++) M.POSE['dua' + i] = { r: [i * 10, 128], l: [i * 10, 128] }; // dua tangan memegang barang di depan perut, makin lebar makin ke samping
  /** orang lain: [kostum, benih, pengganti warna] */
  const ORANG = {
    penjual: ['pedagang', 5, { wKepala: '#E63946', kulit: '#C98A55', seed: 977 }], kasir: ['pedagang', 5, { wKepala: '#E63946', kulit: '#C98A55', seed: 977 }], kurir: ['mahasiswa', 4, { wAtas: '#FF8A3D', seed: 411, k: { kepala: 'topi' }, wKepala: '#FF8A3D' }], ojek: ['ojol', 2, { wAtas: '#FF8A3D', wKepala: '#FF8A3D', seed: 93, k: { dalam: '#8A3E10' } }],
    teman: ['warga', 1, { wAtas: '#F6C23E', kulit: '#C98A55', rambut: '#1F1A1A', seed: 55, k: { kepala: 'rambut_acak' } }], ibu: ['emak', 3, { wAtas: '#9B5DE5', wKepala: '#F2A541', kulit: '#E0A66E', seed: 71 }], bapak: ['pejabat_batik', 2, { seed: 18, kulit: '#C98A55', k: { kepala: 'rambut_rapi' } }], tetangga: ['warga', 7, { wAtas: '#59CD90', kulit: '#A86B3C', rambut: '#1F1A1A', seed: 34, k: { kepala: 'rambut_rapi' } }],
    tukang: ['pedagang', 8, { wAtas: '#2A9D8F', wKepala: '#FFC93C', kulit: '#A86B3C', seed: 61, k: { celemek: null } }], petugas: ['karyawan', 3, { seed: 25, kulit: '#E0A66E' }]
  };
  /** cara memegang: 'dua' = dua tangan di depan perut, 'atas' = payung, selain itu satu tangan */
  const DUA = 'keranjang kresek paket kardus kado galon beras panci celengan bantal piring soto mangkuk_mi kolak es_buah nasi_piring nasi_telur kaleng kursi kucing tanaman tanaman_layu buku kemeja kaos kaos_kuning kaos_hitam jaket wadah martabak telur wajan'.split(' ');
  const PAKAI = ['handuk', 'helm', 'topi'];
  /** nama potongan -> keterangan yang wajib ada; dipakai pemeriksa naskah (pipeline/cerita-potong.js) */
  const KEJADIAN = {
    gaya: ['jadi'], jalan: ['ke'], sikap: ['jadi'], pegang: ['benda'], lepas: [], pakai: ['benda'], copot: ['benda'], muncul: ['benda', 'di'], hilang: ['di'], numpuk: ['benda', 'di'], buka: ['apa_yang'], tutup: ['apa_yang'], kosong: ['di', 'benda'], cari: ['di'],
    papan: ['teks'], angka: ['label', 'ke'], jam: ['ke'], hp: ['layar'], hp_tutup: [], pikir: [], bilang: ['teks'], tanda: ['jenis'], orang: ['siapa'], orang_pergi: [], antre: ['jumlah'], waktu: ['jadi'], cuaca: ['jadi'], lampu: ['jadi']
  };
  const PANEL = ['papan', 'angka', 'jam', 'hp'], SIKAP = ['berdiri', 'duduk', 'rebah', 'tidur', 'bangun'], TANDA = ['seru', 'tanya', 'zzz', 'kilau', 'cinta', 'keringat', 'bunyi', 'asap'], WAKTU = { pagi: ['#9AD8F5', '#FFF0CF'], siang: ['#8FD0F5', '#D8F0FB'], sore: ['#F49C62', '#FFE0A8'], malam: ['#14204A', '#2E4380'] }, LAYAR = ['chat', 'belanja', 'alarm', 'peta', 'video', 'baterai', 'teks', 'foto'];

  // ------------------------------------------------------------ menyusun jalur waktu satu adegan (sekali saja, lalu disimpan)
  const simpan = new WeakMap();
  /** tokoh berdiri tepat di belakang orang terakhir; makin sedikit yang di depan, makin dekat ia ke meja */
  const xAntre = (p, n) => (n < 1 ? 560 : Math.max(236, p.antre.x - 90 - n * p.antre.jarak));
  /** barisan orang: yang terdepan dilayani lebih dulu lalu pergi, yang baru datang dari belakang. Hasil: [{ masuk, pergi, didepan:[waktu orang di depannya pergi] }] */
  function barisan(jalur) {
    const o = [], ada = () => o.filter((q) => q.pergi === Infinity); for (const [t, n] of jalur) { const a = ada(); for (let i = 0; i < a.length - n; i++) a[i].pergi = t + i * 0.42; for (let i = a.length; i < n; i++) o.push({ no: o.length, masuk: t < 0 ? -1e6 : t + (i - a.length) * 0.3, pergi: Infinity }); }
    return o;
  }
  const urutan = (o, i, t) => { let r = 0; for (let j = 0; j < i; j++) r += 1 - (o[j].pergi < o[i].masuk ? 1 : halus(t, o[j].pergi + 0.12, 0.5)); return r; };
  const ukuran = (n) => B[n] || [100, 100];
  function rancang(d, ad) {
    if (simpan.has(d)) return simpan.get(d);
    const p = TP[d.tempat], a0 = ad.mulai, ev = [...(d.awal || []).map((e) => ({ ...e, t: -1e6 })), ...d.ev], K = { p, x: [], sikap: [], gaya: [], pegang: [], pakai: [], barang: [], wadah: {}, panel: [], gelembung: [], tanda: [], orang: [], antre: [], sebelah: [], waktu: [[-1e6, d.waktu || 'siang']], hujan: [[-1e6, 0]], lampu: [[-1e6, 0]], kosong: [], cari: [], raih: [] };
    const xAkhir = () => (K.x.length ? K.x[K.x.length - 1].b : K.x0), sikapKini = () => (K.sikap.length ? K.sikap[K.sikap.length - 1].ke : 'berdiri');
    const antreAwal = ev.filter((e) => e.t < 0 && e.apa === 'antre' && !e.baris).pop(); K.x0 = p.antre ? xAntre(p, antreAwal ? Number(antreAwal.jumlah) || 0 : 2) : p.tokoh.x; if (p.mulaiDuduk && !ev.some((e) => e.t < 0 && e.apa === 'sikap')) K.sikap.push({ t: -1e6, ke: 'duduk' });
    const pergi = (t, x, cepat = 520) => { const a = xAkhir(), lama = Math.max(0.4, Math.abs(x - a) / cepat); if (Math.abs(x - a) < 24) return t; const u = K.x[K.x.length - 1], m = Math.max(t, u ? u.t1 : -1e5); K.x.push({ t0: m, t1: m + lama, a, b: x }); return m + lama; };
    /** sampai di sebelah sesuatu tepat pada saatnya; berjalan lebih dulu bila perlu */
    const dekati = (t, titik) => { const z = p.titik[titik] || (p.wadah && p.wadah[titik]); if (!z || z.tx == null || t < 0 || sikapKini() !== 'berdiri') { if (z && z.tx != null && t < 0 && sikapKini() === 'berdiri') K.x0 = z.tx; return; } const jarak = Math.abs(z.tx - xAkhir()); if (jarak > 70) pergi(t - Math.max(0.4, jarak / 520), z.tx); };
    const xKe = (ke) => ({ keluar: p.keluar || 1320, kiri: p.antre ? 300 : 200, tengah: 430, kanan: 700 })[ke] || (p.titik[ke] || p.tokoh).tx || p.tokoh.x, awalJalan = ev.find((e) => e.t < 0 && e.apa === 'jalan'); if (awalJalan) K.x0 = xKe(awalJalan.ke);
    const awalSikap = ev.find((e) => e.t < 0 && e.apa === 'sikap'); if (d.masuk && !K.sikap.length && !(awalSikap && awalSikap.jadi !== 'berdiri')) K.x.push({ t0: a0 - 0.1, t1: a0 + 0.95, a: -170, b: K.x0, masuk: true });
    const taruh = (t, benda, di_, cara, dari) => { K.barang.push({ benda, di: di_, t0: t, t1: Infinity, cara, dari }); };
    const pegangKini = () => { const z = K.pegang[K.pegang.length - 1]; return z && z.benda; };
    for (const e of ev) {
      const t = e.t;
      if (e.apa === 'gaya') K.gaya.push([t, e.jadi]);
      else if (e.apa === 'jalan') { const x = xKe(e.ke); if (sikapKini() !== 'berdiri') K.sikap.push({ t, ke: 'berdiri' }); if (t >= 0) pergi(t, x, e.lari ? 900 : 520); }
      else if (e.apa === 'sikap') { const ke = e.jadi === 'bangun' ? (sikapKini() === 'berdiri' ? 'berdiri' : 'duduk') : e.jadi; const z = ke === 'berdiri' ? null : p.duduk; if (ke !== 'berdiri' && !z) continue; let s = t; if (z && sikapKini() === 'berdiri') { if (t < 0) K.x0 = z.x; else s = pergi(t, z.x); } K.sikap.push({ t: s, ke }); }
      else if (e.apa === 'pegang') { if (pegangKini()) K.pegang.push({ t, benda: null, ke: null }); if (e.dari === 'orang') { const o = K.orang[K.orang.length - 1]; if (o) o.bawaSampai = t - 0.3; } else if (e.dari) dekati(t, e.dari); const asal = e.dari && K.barang.find((b) => b.di === e.dari && b.benda === e.benda && b.t1 === Infinity); if (asal) asal.t1 = t - 0.34; K.pegang.push({ t, benda: e.benda, dari: e.dari || null, langsung: t < 0 }); }
      else if (e.apa === 'lepas') { const b = pegangKini(); if (!b) continue; if (e.ke) { dekati(t, e.ke); taruh(t + 0.32, b, e.ke, 'taruh'); } K.pegang.push({ t, benda: null, bekas: b, ke: e.ke || null }); }
      else if (e.apa === 'pakai') K.pakai.push([t, e.benda, true]); else if (e.apa === 'copot') K.pakai.push([t, e.benda, false]);
      else if (e.apa === 'muncul') for (let i = 0; i < (e.jumlah || 1); i++) { taruh(t < 0 ? t : t + i * (e.jeda || 0.09), e.benda, e.di, t < 0 ? 'ada' : e.cara || 'pop'); if (e.rapat) (K.rapat = K.rapat || {})[e.di] = true; }
      else if (e.apa === 'numpuk') { const bs = [e.benda].flat(); (e.ts && e.ts.length ? e.ts : [t]).forEach((q, i) => taruh(t < 0 ? t : q, bs[i % bs.length], e.di, t < 0 ? 'ada' : 'jatuh')); }
      else if (e.apa === 'hilang') { let sisa = e.jumlah || Infinity; for (let i = K.barang.length - 1; i >= 0 && sisa > 0; i--) { const b = K.barang[i]; if (b.di === e.di && (!e.benda || b.benda === e.benda) && b.t1 === Infinity) { b.t1 = t; sisa--; } } }
      else if (e.apa === 'buka' || e.apa === 'tutup') { (K.wadah[e.apa_yang] = K.wadah[e.apa_yang] || []).push([t, e.apa === 'buka' ? 1 : 0]); if (e.apa_yang !== 'tv') { dekati(t, e.apa_yang); if (t > 0) K.raih.push([t - 0.22, t + 0.5]); } }
      else if (e.apa === 'kosong') { const b = { benda: e.benda, di: e.di, t0: t, t1: Infinity, kosong: true, cara: 'ada' }; K.barang.push(b); K.kosong.push(b); }
      else if (e.apa === 'cari') { dekati(t, e.di); const lama = e.lama || 1.1; K.cari.push({ t, t1: t + lama, di: e.di }); const r = M.acak(M.hashStr(d.tempat + e.di + Math.round(t * 10))), pil = ['kaos_kaki', 'buku', 'tisu', 'remote', 'sandal', 'topi', 'kabel', 'bantal'].filter((n) => !K.kosong.some((k) => k.benda === n)); for (let i = 0; i < 3; i++) { const n = pil.splice(Math.floor(r() * pil.length), 1)[0]; taruh(t + 0.28 + i * 0.27, n, 'lantai', 'lempar', e.di); } }
      else if (PANEL.includes(e.apa)) { if (t > 0 && xAkhir() > 450 && sikapKini() === 'berdiri' && !(p.geserPanel && e.apa !== 'hp')) pergi(t - 0.55, 400); /* panel ada di kanan: tokoh bergeser supaya mukanya tidak tertutup */ const gl = K.gelembung[K.gelembung.length - 1]; if (gl && gl.t1 > t) gl.t1 = t; const z = K.panel[K.panel.length - 1]; if (e.apa === 'hp' && z && z.jenis === 'hp' && z.t1 === Infinity) z.isi.push({ ...e }); else { if (z && z.t1 > t) z.t1 = t; /* jam cukup selama kalimatnya, papan dan angka sampai kalimat berikutnya selesai; HP sampai ditutup */ const ke = d.kal.findIndex((q) => t < q[1] + 0.05), sampai = ke < 0 || t < 0 || e.apa === 'hp' ? null : d.kal[Math.min(d.kal.length - 1, ke + (e.apa === 'jam' ? 0 : 1))][1] + 0.3; K.panel.push({ jenis: e.apa, t, t1: sampai == null ? Infinity : Math.max(sampai, t + 1.5), e, isi: [{ ...e }] }); } }
      else if (e.apa === 'hp_tutup') { const z = K.panel[K.panel.length - 1]; if (z) z.t1 = Math.min(z.t1, t); }
      else if (e.apa === 'pikir' || e.apa === 'bilang') { const pn = K.panel[K.panel.length - 1]; if (pn && pn.t1 > t) pn.t1 = t; const z = K.gelembung[K.gelembung.length - 1]; if (z && z.t1 > t) z.t1 = t; const k = d.kal.find((q) => t < q[1] + 0.05) || [0, t + 2]; K.gelembung.push({ jenis: e.apa, t, t1: t < 0 ? (d.ulang ? Infinity : d.kal[0][1] + 0.1) : Math.max(t + 1.1, k[1] + 0.15), e }); }
      else if (e.apa === 'tanda') K.tanda.push({ t, t1: t + (e.jenis === 'zzz' ? 60 : e.jenis === 'asap' ? 3.2 : 1.6), jenis: e.jenis, di: e.di });
      else if (e.apa === 'orang') { const z = K.orang[K.orang.length - 1]; if (z && z.siapa === e.siapa && z.t1 === Infinity) { if (e.gaya) z.gaya.push([t, e.gaya]); } else { if (z) z.t1 = Math.min(z.t1, t); K.orang.push({ siapa: e.siapa, t, t1: Infinity, gaya: [[t, e.gaya || 'senang']], bawa: e.bawa }); } }
      else if (e.apa === 'orang_pergi') { const z = K.orang[K.orang.length - 1]; if (z) z.t1 = Math.min(z.t1, t); }
      else if (e.apa === 'antre') { const n = clamp(Number(e.jumlah) || 0, 0, 4), jalur = e.baris ? K.sebelah : K.antre, lalu = jalur.length ? jalur[jalur.length - 1][1] : n; jalur.push([t, n]); if (!e.baris) { if (t < 0) K.x0 = xAntre(p, n); else if (n < lalu) pergi(t + 0.2, xAntre(p, n), 300); else if (xAkhir() > xAntre(p, n) + 24) pergi(t, xAntre(p, n), 300); } }
      else if (e.apa === 'waktu') K.waktu.push([t, e.jadi]); else if (e.apa === 'cuaca') K.hujan.push([t, e.jadi === 'hujan' ? 1 : 0]); else if (e.apa === 'lampu') K.lampu.push([t, e.jadi === 'mati' ? 1 : 0]);
    }
    if (p.antre) { K.barisan = barisan(K.antre.length ? K.antre : [[-1e6, 2]]); K.barisanSebelah = K.sebelah.length ? barisan(K.sebelah) : null; }
    if (p.orang && p.orang.meja && !K.orang.some((o) => o.t < 0)) K.orang.unshift({ siapa: p.orang.siapa || (d.tempat === 'antrean' ? 'petugas' : 'penjual'), t: -1e6, t1: K.orang.length ? K.orang[0].t : Infinity, gaya: [[-1e6, 'senang']] });
    if (d.tempat === 'warung' && !K.orang.length) K.orang.push({ siapa: 'penjual', t: -1e6, t1: Infinity, gaya: [[-1e6, 'senang']] });
    // letak tiap barang di titiknya: urutan tetap, jadi yang lama tidak bergeser saat yang baru datang
    const per = {}; K.barang.forEach((b) => { (per[b.di] = per[b.di] || []).push(b); });
    for (const [n, daftar] of Object.entries(per)) {
      const z = p.titik[n]; if (!z) continue; const slot = []; daftar.forEach((b) => { let i = slot.findIndex((q) => q <= b.t0); if (i < 0) i = slot.length; slot[i] = b.t1; b.i = i; }); const jml = slot.length, s0 = z.s || 1, w = (b) => ukuran(b.benda)[0] * s0;
      // tumpukan dihitung dari yang masih ada saat barang itu datang (yang sudah diambil tidak ikut mengganjal)
      const bawah = (b) => daftar.filter((q) => q !== b && daftar.indexOf(q) < daftar.indexOf(b) && q.t1 > b.t0);
      if (z.tumpuk === 1) daftar.forEach((b) => { const lama = bawah(b), k = lama.length; b.x = z.x + (k % 2 ? 12 : -10); b.y = z.y - lama.reduce((y, q, i) => y + ukuran(q.benda)[1] * s0 * (i < 1 ? 0.62 : 0.42), 0); b.s = s0; b.rot = (k % 2 ? 1 : -1) * 0.07; });
      else if (z.tumpuk === 2) { const alas = ['piring', 'nasi_piring', 'nasi_telur', 'soto', 'mangkuk_mi']; daftar.forEach((b) => { b.s = s0; b.rot = 0; if (alas.includes(b.benda)) { b.x = z.x; b.y = z.y; return; } const k = bawah(b).filter((q) => !alas.includes(q.benda)).length, pos = [[-46, -20], [44, -20], [0, -44], [-30, -72], [34, -70], [2, -98], [-58, -44], [58, -44]][k % 8]; b.x = z.x + pos[0]; b.y = z.y + pos[1]; b.s = s0 * 0.8; b.rot = (k % 2 ? 0.14 : -0.12); }); }
      else {
        const sesak = z.sesak || (K.rapat && K.rapat[n]), /* rapat = pukulan akhir: barangnya berimpit, bukan mengecil */ baris = z.baris || 99, kol = Math.min(baris, jml), rpt = K.rapat && K.rapat[n], sela = rpt ? 0 : 18, lebar = []; for (let k = 0; k < kol; k++) lebar.push(Math.max(60, ...daftar.filter((b) => b.i % baris === k).map(w)) * (rpt ? 0.74 : 1)); const total = lebar.reduce((q, r) => q + r, 0) + (kol - 1) * sela, kc = Math.min(1, z.lebar * 1.12 / total); let x = z.x - total * kc / 2; const px = lebar.map((l) => { const h = x + l * kc / 2; x += (l + sela) * kc; return h; });
        const r = M.acak(M.hashStr(n)); daftar.forEach((b) => { b.x = px[b.i % baris]; b.y = z.y - Math.floor(b.i / baris) * (z.naik || 0); b.s = s0 * (sesak ? Math.max(kc, 0.9) : kc); if (sesak) b.y -= (b.i % 2) * 16; b.rot = rpt && ukuran(b.benda)[1] > ukuran(b.benda)[0] * 1.6 ? 0.1 : sesak && jml > 1 ? (b.i % 2 ? 0.16 : -0.12) : n === 'lantai' && b.cara !== 'ada' && b.cara !== 'pop' ? (r() - 0.5) * 0.5 : 0; });
      }
    }
    { const wj = K.barang.findIndex((b) => b.di === 'kompor' && ['wajan', 'panci'].includes(b.benda)), w0 = K.barang[wj]; if (w0) { const isi = K.barang.filter((b, i) => i > wj && b.di === 'kompor' && !['wajan', 'panci'].includes(b.benda)), z = p.titik.kompor, s0 = z.s || 1; if (isi.length) { w0.x = z.x; w0.s = s0; w0.rot = 0; isi.forEach((b, i) => { b.s = s0; b.x = z.x + (i - (isi.length - 1) / 2) * 60; b.y = z.y - ukuran(w0.benda)[1] * s0 * 0.7; b.rot = i % 2 ? 0.2 : -0.16; }); K.barang = [...K.barang.slice(0, wj), ...isi, ...K.barang.slice(wj).filter((b) => !isi.includes(b))]; } } } // ditaruh DI DALAM wajan: digambar di belakang bibirnya
    K.lekat = K.barang.filter((b) => !p.titik[b.di]); // isi barang yang dipegang (keranjang, piring, kresek)
    K.kamera = kamera(d, K, ad); simpan.set(d, K); return K;
  }

  // ------------------------------------------------------------ keadaan pada saat t
  const nilai = (jalur, t, lama = 0.8) => { let v = jalur[0][1]; for (let i = 1; i < jalur.length; i++) v = lerp(v, jalur[i][1], halus(t, jalur[i][0], lama)); return v; };
  function letakX(K, t) { let x = K.x0, jalan = false, arah = 1; for (const s of K.x) { if (t < s.t0) { if (s === K.x[0]) x = s.a; break; } const q = inv(s.t0, s.t1, t); x = lerp(s.a, s.b, s.masuk ? E.outQ(q) : E.inOutS(q)); jalan = t < s.t1; arah = s.b >= s.a ? 1 : -1; } return { x, jalan, arah }; }
  function sikapPada(K, t) { let dd = 0, rb = 0, tidur = false; for (const s of K.sikap) { if (t < s.t) break; const q = s.t < 0 ? 1 : halus(t, s.t, 0.42), kd = s.ke === 'berdiri' ? 0 : 1, kr = ['rebah', 'tidur'].includes(s.ke) ? 1 : 0; dd = lerp(dd, kd, q); rb = lerp(rb, kr, q); tidur = s.ke === 'tidur' && t > s.t + 0.05; } return { dd, rb, tidur }; }
  function pegangPada(K, t) { let k = null; for (const g of K.pegang) if (t >= g.t) k = g; const n = K.pegang.find((g) => g.benda && t < g.t && t > g.t - 0.34 && g.dari); return { kini: k && k.benda ? k : null, lepas: k && !k.benda && k.bekas && t < k.t + 0.32 ? k : null, datang: n || null }; }
  const caraPegang = (n) => (n === 'payung_buka' ? 'atas' : n === 'hp' ? 'hp' : DUA.includes(n) ? 'dua' : 'satu');
  const poseDua = (n) => (n === 'keranjang' ? 'bawa_keranjang' : 'dua' + clamp(Math.round((ukuran(n)[0] / 2.2 - 100) / 10), -5, 1));

  // ------------------------------------------------------------ kamera: ukuran gambar berganti tiap kalimat (lebar, lalu dekat, lalu lebar lagi); puncak = paling dekat
  const LEBAR_PANEL = { hp: [588, 1052, 520, 1322], papan: [508, 1016, 432, 684], angka: [494, 1030, 430, 722], jam: [550, 974, 404, 910] };
  /** yang harus utuh di layar (wajib) dan yang boleh hilang tetapi jangan terpotong tanggung (lain) selama ta..tb; jauh = ada yang berjalan, jadi gambarnya lebar */
  function bidikan(d, K, ini, ta, tb, lihat) {
    const p = K.p, titik = (e) => p.titik[e.di || e.dari || e.ke] || (p.wadah && p.wadah[e.apa_yang]), xs = [ta + 0.05, (ta + tb) / 2, tb].map((t) => letakX(K, t).x), pb = pegangPada(K, tb).kini, ada = (q) => q.t < tb - 0.1 && q.t1 > ta + 0.1 && q.t1 > q.t, sayap = pb && caraPegang(pb.benda) === 'dua' ? 236 : K.panel.some((q) => q.jenis === 'hp' && ada(q)) ? 142 : 218, wajib = [[Math.min(...xs) - sayap, Math.max(...xs) + 250, 766, 1200]], lain = [];
    if (p.rebah && sikapPada(K, tb).dd > 0.3) wajib.push([xs[2] - 196, xs[2] + 110, 900, 1200]); // bersandar di kasur: kepalanya agak ke kiri
    if (p.rebah && [ta + 0.05, (ta + tb) / 2, tb].some((t) => sikapPada(K, t).rb > 0.3)) wajib.push([p.rebah.x - 426 - 140, p.rebah.x - 426 + 150, 1080, 1370]); // kepala di bantal
    const jauh = Math.max(...xs) - Math.min(...xs) > 120 || ini.some((e) => e.t > ta - 0.4 && (['jalan', 'orang_pergi'].includes(e.apa) || (e.apa === 'antre' && !e.baris) || (e.apa === 'orang' && !e.gaya)));
    K.panel.filter(ada).forEach((z) => { const [gx, gy] = (z.jenis !== 'hp' && p.geserPanel) || [0, 0], k = LEBAR_PANEL[z.jenis]; wajib.push([k[0] + gx, k[1] + gx, k[2] + gy, k[3] + gy]); });
    K.gelembung.filter(ada).forEach((g) => { const x = xs[1]; if (g.jenis === 'pikir') { const m = x > 500 ? x - 372 : clamp(x + 372, 300, 850); wajib.push([m - 200, m + 200, 620, 1100]); } else { const o = g.e.siapa && g.e.siapa !== 'kamu' && p.orang, m = o ? o.x - 40 : x + 130; wajib.push([Math.max(30, m - 290), Math.min(1050, m + 290), o ? 560 : 520, 900]); } });
    K.orang.filter(ada).forEach((o) => { const z = p.orang || { x: 850, y: 1586, s: 1 }; (ini.some((e) => e.siapa === o.siapa) ? wajib : lain).push([z.x - 140 * z.s, z.x + 140 * z.s, z.y - 740 * z.s, z.y - 470 * z.s]); });
    K.barang.filter((q) => q.x != null && q.t0 <= tb && q.t1 > ta).forEach((q) => { const [w, h] = ukuran(q.benda), a = w * q.s / 2; (q.t0 >= ta - 0.4 || (lihat && p.titik[q.di] === lihat) ? wajib : lain).push([q.x - a - 20, q.x + a + 30, q.y - h * q.s, q.y, 1]); });
    if (K.wadah.tv) lain.push([640, 1066, 800, 1100]); if (lihat && ini.some((e) => !PANEL.includes(e.apa) && titik(e) === lihat)) wajib.push([lihat.x - 130, Math.min(1080, lihat.x + 130), 900, 1200]);
    const kananKepala = Math.max(...xs) + 128 - (p.rebah && sikapPada(K, tb).dd > 0.3 ? 56 : 0), layar = K.panel.some((q) => q.jenis === 'hp' && ada(q) && q.t < ta + 0.35) && !K.panel.some((q) => q.jenis !== 'hp' && ada(q)), lawan = p.orang && !K.panel.some(ada) && K.gelembung.some((g) => ada(g) && g.jenis === 'bilang' && g.e.siapa && g.e.siapa !== 'kamu');
    return { wajib, lain, jauh, xs, kanan: layar && kananKepala < 384 ? [736, 1024, 1.46] : lawan && kananKepala < 412 ? [746, 1000, 1.5] : null }; // kanan = bidikan khusus ke layar HP atau orang yang bicara, tokohnya di luar gambar
  }
  /** kamera [x, y, s] yang memuat semua yang wajib pada ukuran s, atau null */
  function coba({ wajib, lain }, s) {
    const kiri = Math.max(0, Math.min(...wajib.map((q) => q[0]))), kanan = Math.min(1080, Math.max(...wajib.map((q) => q[1]))), atas = Math.min(...wajib.map((q) => q[2])), h = 540 / s, x1 = Math.max(h, kanan - h), x2 = Math.min(1080 - h, kiri + h); if (x1 > x2 + 0.5) return null;
    const y0 = clamp(atas + 700 / s, 960, Math.max(960, 1330 - 430 / s)), tertutup = (y) => [...wajib, ...lain].some((q) => q[4] && (q[2] - y) * s + 960 > 1370 && (q[3] - y) * s + 960 < 1538), y = [0, 30, -30, 60, -60, 90].map((q) => y0 + q).find((q) => !tertutup(q)); if (y == null) return null; /* barang kecil jangan sampai di balik tulisan kalimat */
    for (let k = 0; k <= 8; k++) { const x = lerp(x1, x2, 0.5 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) / 8); if (lain.every(([a, b]) => { const t = (Math.min(b, x + h) - Math.max(a, x - h)) / (b - a); return t > 0.93 || t < (s >= 1.18 ? 0.5 : 0.08); })) return [x, y, s]; } return null;
  }
  const intip = (B) => { const s = clamp(1080 / (1230 - Math.min(...B.xs)), 1, 1.28); return [1080 - 540 / s, lerp(960, 850, (s - 1) / 0.28), s]; }; // melirik kasir sebelah
  const paling = (B, dari) => { for (let s = dari; s > 1.135; s -= 0.02) { const k = coba(B, s); if (k) return k; } return B.kanan; };
  /** kalimat puncak: barang yang jadi pukulan akhir harus utuh, di atas tulisan, dan cukup besar (satu = sisi satu barang, semua = sisi tumpukannya, dari contoh yang bagus: kabel dan antre) */
  const PUNCAK = { satu: 100, semua: 150, atas: 262, bawah: 1384 };
  function bidikPuncak(K, xs, ini, tb, k) {
    const e = ini.filter((q) => ['muncul', 'numpuk', 'lepas', 'kosong', 'hilang', 'buka', 'sorot'].includes(q.apa)).pop(), wd = e && e.apa === 'buka' && e.apa_yang !== 'tv' && K.p.titik[e.apa_yang], titik = e && (e.apa === 'hilang' ? null : e.di || e.ke), B0 = !wd && e ? K.barang.filter((b) => b.x != null && b.t0 <= tb + 1 && b.t1 > tb && (titik ? b.di === titik && !!b.kosong === (e.apa === 'kosong') && (e.apa === 'lepas' || [e.benda].flat().includes(b.benda)) : e.apa === 'sorot' ? !b.kosong && e.benda.includes(b.benda) : !b.kosong && b.di !== 'lantai')) : []; if (!B0.length && !wd) return k;
    const kt = wd ? [[wd.x - wd.lebar / 2, wd.x + wd.lebar / 2, wd.y - Math.max(1, Math.ceil((wd.maks || 1) / (wd.baris || 9))) * (wd.naik || 100), wd.y]] : B0.map((b) => { const [w, h] = ukuran(b.benda), q = b.s * (b.kosong ? 1.08 : 1); return [b.x - w * q / 2, b.x + w * q / 2, b.y - h * q, b.y, Math.sin(b.rot || 0) * h * q]; }), dlm = titik === 'kompor' && K.barang.find((b) => b.di === 'kompor' && ['wajan', 'panci'].includes(b.benda)), x0 = Math.min(...kt.map((q) => q[0] + Math.min(0, q[4] || 0)), dlm ? 22 : 9999), x1 = Math.max(...kt.map((q) => q[1] + Math.max(0, q[4] || 0))), y0 = Math.min(...kt.map((q) => q[2])), y1 = Math.max(...kt.map((q) => q[3]));
    const perlu = 1.03 * Math.max(PUNCAK.semua / Math.sqrt((Math.max(...kt.map((q) => q[1])) - Math.min(...kt.map((q) => q[0]))) * (y1 - y0)), e.apa === 'hilang' ? 0 : PUNCAK.satu / Math.min(...kt.map((q) => Math.sqrt((q[1] - q[0]) * (q[3] - q[2]))))), di = (v, c, s, m) => (v - c) * s + m;
    if (k && k[2] * 1.03 >= perlu && di(x0, k[0], k[2], 540) >= -4 && di(x1, k[0], k[2] * 1.02, 540) <= 1084 && di(y1, k[1], k[2] * 1.02, 960) <= PUNCAK.bawah + 12 && di(y0, k[1], k[2], 960) >= 0) return k; // bidikan biasa sudah jelas
    const duduk = sikapPada(K, tb).dd > 0.3, turun = duduk && K.p.duduk ? K.p.duduk.turun || 0 : 0, ya = LANTAI + turun - 604 * SK, kp = [xs[2] - 150, xs[2] + 150, ya - 160, ya + 140];
    const lain = K.barang.filter((b) => b.x != null && !b.kosong && b.t0 <= tb && b.t1 > tb && !B0.includes(b)).map((b) => { const [w, q] = ukuran(b.benda); return [b.x - w * b.s / 2, b.x + w * b.s / 2, b.y - q * b.s, b.y]; }), lihat = (q, x, y, h, v) => Math.max(0, Math.min(q[1], x + h) - Math.max(q[0], x - h)) / (q[1] - q[0]) * Math.max(0, Math.min(q[3], y + v) - Math.max(q[2], y - v)) / (q[3] - q[2]);
    for (const muka of [true, false]) for (let s = muka ? 1.5 : Math.max(1.7, perlu * 1.12); s >= Math.max(1.02, perlu); s -= 0.02) { // mukanya ikut bila muat; kalau tidak, gambar dekat barangnya saja. Barang lain utuh atau hilang sekalian, jangan terpotong tanggung
      const h = 540 / s, v = 960 / s, a = Math.max(h, x1 + 22 - h, muka ? kp[1] - h : 0), b = Math.min(1080 - h, x0 - 22 + h, muka ? kp[0] + h : 1080), c = y1 - (PUNCAK.bawah - 14 - 960) / s, e2 = Math.min(y0 + (960 - PUNCAK.atas) / s, muka ? kp[2] + (960 - 300) / s : 9999, 2180 - v); if (a > b || c > e2) continue; const y = clamp(muka ? 960 : (y0 + y1) / 2 + 20 / s, c, e2);
      const pil = Array.from({ length: 11 }, (_, i) => lerp(a, b, 0.5 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) / 10)).filter((x) => (muka || lihat(kp, x, y, h, v) < 0.16) && lain.every((q) => { const t = lihat(q, x, y, h, v); return t > 0.93 || t < 0.48; })); if (!pil.length) continue;
      const bd = [xs[2] - 210, xs[2] + 210, ya, LANTAI]; if (!muka) pil.sort((p, q) => lihat(bd, p, y, h, v) - lihat(bd, q, y, h, v)); return [pil[0], y, s];
    }
    return k;
  }
  function kamera(d, K, ad) {
    if (d.ulang) return [[ad.mulai, 540, 960, 1.045], [d.ulang - 0.15, 540, 960, 1]]; // penutup video berulang: kamera mendarat persis di keadaan detik 0
    const kunci = [], p = K.p, LEBAR = [540, 960, 1], semua = [[ad.mulai, ...LEBAR]]; let s0 = 1, lihat = null; const titik = (e) => (PANEL.includes(e.apa) || e.apa === 'jalan' ? null : p.titik[e.di || e.dari || e.ke] || (p.wadah && p.wadah[e.apa_yang])); (d.awal || []).forEach((e) => { lihat = titik(e) || lihat; });
    const bidik = (t, k, lama, sampai) => { semua.push([t, ...k, lama]); if (sampai - t - lama > 0.8) semua.push([t + lama, k[0], k[1], k[2] * 1.02, sampai - t - lama]); s0 = k[2]; }; // sesudah berganti ukuran, kamera tetap bergerak pelan
    d.kal.forEach(([a, b, diam], i) => {
      const ini = d.ev.filter((e) => e.t >= a - 0.1 && e.t <= b + 0.1); ini.forEach((e) => { lihat = titik(e) || lihat; });
      if (!i && d.panelMulai != null) return; // kalimat pertama: kartu judul ada di atas, gambarnya diam dulu
      const B = bidikan(d, K, ini, a, b, lihat); let k = i && !B.jauh && (diam || s0 < 1.11) ? paling(B, diam ? 1.42 : 1.32) : null; if (diam && !B.jauh) k = bidikPuncak(K, B.xs, ini, b, k); if (k) { bidik(a - (diam ? 0.3 : 0.05), k, diam ? 0.45 : 0.7, b); return; }
      if (i && !B.jauh && ini.some((e) => e.apa === 'antre') && !K.panel.some((q) => q.t < b && q.t1 > a)) { bidik(a - 0.05, intip(B), 0.7, b); return; }
      if (i) semua.push([a - 0.05, ...LEBAR, 0.6]); s0 = 1; // dibuka lebar supaya tempat dan geraknya terbaca, lalu mendekat sesudah geraknya selesai
      const z = ini[ini.length - 1], usai = Math.max(a + 1.1, ...K.x.filter((q) => q.t0 < b && q.t1 > a).map((q) => q.t1), ...ini.map((e) => (e.apa === 'orang' && !e.gaya ? e.t + 0.8 : e.apa === 'antre' && !e.baris ? e.t + 1.4 : a))), tg = Math.max(usai, Math.min(z ? z.t - 0.1 : (a + b) / 2, b - 1.1)); if (b - a > (!i ? 2.3 : B.jauh ? 2.8 : 4) && b - tg > 0.95) { /* kalimat pendek cukup satu ukuran, supaya tidak memusingkan */ const Q = bidikan(d, K, ini.filter((e) => e.t >= tg - 0.6), tg, b, lihat), biasa = Q.jauh ? null : ini.some((e) => e.apa === 'antre' && e.baris) ? intip(Q) : paling(Q, diam ? 1.42 : 1.32), dekat = diam && !Q.jauh ? bidikPuncak(K, Q.xs, ini, b, biasa) : biasa; if (dekat) { bidik(tg, dekat, 0.7, b); return; } }
      if (coba(B, 1.03)) semua.push([Math.max(a + 0.7, usai), 540, 960, 1.03, Math.max(0.5, b - Math.max(a + 0.7, usai))]);
    });
    semua.forEach(([t, x, y, s, lama = 0.7], i) => { const l = kunci[kunci.length - 1]; if (i && l) { kunci.push([Math.max(t, l[0] + 0.01), l[1], l[2], l[3]]); } kunci.push([Math.max(t, l ? l[0] : -1e9) + (i ? lama : 0), x, y, s]); });
    const u = kunci[kunci.length - 1]; const akhir = d.kal[d.kal.length - 1]; if (akhir && akhir[2]) kunci.push([Math.max(ad.selesai, u[0] + 0.01), u[1], u[2], u[3] * 1.02]); return kunci;
  }
  const dariKunci = (k, t, i) => { if (t <= k[0][0]) return k[0][i]; for (let j = 1; j < k.length; j++) if (t < k[j][0]) return lerp(k[j - 1][i], k[j][i], E.inOutS(inv(k[j - 1][0], k[j][0], t))); return k[k.length - 1][i]; };

  // ------------------------------------------------------------ kaki duduk (satuan tokoh): pinggul turun p, lutut ke depan
  const kakiDuduk = (turun) => (c, tk) => {
    const wb = tk.k.bawah || '#333', q = inv(0, 60, turun), lt = -turun / SK, ly = lerp(-108, lt - 98, q); for (const s of [-1, 1]) {
      const px = s * 46, lx = lerp(px, s * 76, q), kx = lerp(px, s * 62, q); L(c, [px, -206, lx, ly], 62, wb); L(c, [lx, ly, kx, lt - 26], 56, W.gelap(wb, 0.08 * q)); c.save(); c.translate(kx, lt - 8); if (s < 0) c.scale(-1, 1); c.beginPath(); c.moveTo(-34, 4); c.quadraticCurveTo(-34, -16, -10, -16); c.lineTo(18, -16); c.quadraticCurveTo(54, -10, 54, 8); c.lineTo(-34, 8); c.closePath(); c.fillStyle = '#26232B'; c.fill(); c.restore();
    }
  };

  /** keranjang atau kresek berisi barang apa saja (asal = tengah bibir); isi masuk satu-satu dari sebelah kanan, tidak melewati muka */
  const LETAK_ISI = { keranjang: [[-86, 44, -0.16], [0, 48, 0.05], [88, 44, 0.18], [-44, -26, 0.12], [48, -30, -0.1], [-108, -22, -0.3], [106, -20, 0.26]], kresek: [[-52, 30, -0.14], [52, 34, 0.14], [0, 16, 0.02], [-34, -36, 0.16], [40, -40, -0.12]] };
  function wadahIsi(c, x, y, s, isi, t, jenis) {
    const L0 = LETAK_ISI[jenis], maks = jenis === 'keranjang' ? 128 : 104, maju = (b) => (b.t0 < 0 ? 1 : inv(b.t0 - 0.42, b.t0, t)), ukur = (b) => { const [w, h] = ukuran(b.benda); return Math.min(1, maks / w, (maks + 34) / h); }; isi = isi.slice(-L0.length);
    di(c, x, y, s, 0, () => {
      if (jenis === 'keranjang') R(c, -166, -12, 332, 40, 14, '#8E1F2B'); else for (const k of [-56, 56]) { c.beginPath(); c.ellipse(k, 0, 26, 54, 0, 0, 7); c.lineWidth = 12; c.strokeStyle = '#E8ECF1'; c.stroke(); }
      isi.map((b, i) => [b, i]).sort((p, q) => L0[p[1]][1] - L0[q[1]][1]).forEach(([b, i]) => { if (maju(b) >= 1) bar(c, b.benda, L0[i][0], L0[i][1], ukur(b), L0[i][2], t); });
      if (jenis === 'keranjang') { poli(c, [[-172, 0], [172, 0], [142, 142], [-142, 142]], '#E63946'); R(c, -180, -10, 360, 26, 12, '#C62E3A'); for (let k = 0; k < 6; k++) R(c, -128 + k * 45, 34, 26, 84, 8, '#B8293A'); }
      else { poli(c, [[-104, 0], [104, 0], [128, 156], [96, 176], [-96, 176], [-128, 156]], '#F7F9FB'); G.garis(c, [-60, 36, -72, 146], 5, '#D5DCE4'); G.garis(c, [50, 26, 66, 136], 5, '#D5DCE4'); T.tulis(c, 'MAKASIH', 0, 98, { ukuran: 36, warna: '#E63946' }); }
      isi.forEach((b, i) => { const p = maju(b); if (p <= 0 || p >= 1) return; bar(c, b.benda, lerp(400, L0[i][0], Math.pow(p, 2.6)), lerp(-40, L0[i][1], p) - Math.sin(Math.PI * p) * 96, ukur(b), L0[i][2] + (1 - p) * 2.4, t); });
    });
  }
  /** satu barang yang dipegang, digambar di atas tangan (koordinat tokoh); jari digambar lagi supaya terlihat menggenggam */
  function bawaan(c, n, pr, pl, K, t, kulit) {
    const cara = caraPegang(n), [w, h] = ukuran(n), s = 1 / SK;
    if (cara === 'atas') { G.elips(c, pr.x + 4, pr.y, 25, 22, kulit); return; }
    if (cara === 'hp') { bar(c, 'hp', pr.x - 6, pr.y + 52, s * 0.98, -0.1); G.elips(c, pr.x + 26, pr.y + 8, 15, 12, kulit); return; }
    if (cara === 'satu') { const y = pr.y + Math.min(30, h * 0.22); bar(c, n, pr.x + 8, y, s, n === 'payung' ? 0.12 : 0, t); G.garis(c, [pr.x - 16, pr.y + 6, pr.x + 14, pr.y + 8], 17, kulit); return; }
    const alas = Math.max(-300, -474 + h * s), xx = (pr.x + pl.x) / 2;
    if (n === 'keranjang' || n === 'piring' || n === 'kresek') {
      const isi = K.lekat.filter((b) => b.di === n);
      if (n === 'keranjang') { wadahIsi(c, xx, -371, s, isi, t, 'keranjang'); return; }
      if (n === 'piring') { bar(c, 'piring', xx, -318, s); isi.slice(0, 7).forEach((b, i) => { const p = b.t0 < 0 ? 1 : inv(b.t0 - 0.4, b.t0, t); if (p <= 0) return; const [a, y] = [[0, -26], [-52, -34], [52, -34], [0, -74], [-34, -92], [36, -94], [0, -122]][i]; bar(c, b.benda, xx + a * s + (1 - Math.pow(p, 2.4)) * 330, -318 + y * s - Math.sin(Math.PI * p) * 60, s * 0.74, (i % 2 ? 0.1 : -0.08) + (1 - p) * 1.2); }); for (const q of [pr, pl]) G.elips(c, q.x, q.y + 8, 20, 15, kulit); return; }
      wadahIsi(c, xx, -336, s, isi, t, 'kresek'); return;
    }
    bar(c, n, xx, alas, s, 0, t); const lb = w * s / 2; for (const [q, a] of [[pr, 1], [pl, -1]]) G.elips(c, xx + a * Math.max(Math.abs(q.x - xx) - 4, lb - 6), clamp(q.y + 8, alas - h * s + 14, alas - 8), 19, 16, kulit);
  }

  // ------------------------------------------------------------ barang di tempatnya
  function barangDi(c, K, t, d, saring) {
    const p = K.p, tegak = sikapPada(K, t).dd < 0.5, titik = (n) => (n === 'kasur' && tegak && p.titik.kasur ? { ...p.titik.kasur, depan: false } : p.titik[n]); // berdiri = kasur ada di belakang tokoh
    for (const b of K.barang) {
      if (b.x == null || b.kosong) continue; const a = b.cara === 'jatuh' ? b.t0 - 0.42 : b.cara === 'lempar' ? b.t0 - 0.3 : b.t0; if (t < a || t > b.t1 + 0.2) continue;
      const asal = b.cara === 'lempar' && t < a + 0.46 && titik(b.dari), di0 = titik(b.di); if (!saring(b, asal && !asal.depan && di0 ? { ...di0, depan: false } : di0)) continue; // terlempar dari kasur atau laci: masih di belakang tokoh
      const [, h] = ukuran(b.benda), keluar = b.t1 < Infinity ? 1 - inv(b.t1, b.t1 + 0.18, t) : 1; let { x, y, s, rot } = b, k = 1;
      if (b.cara === 'pop') k = E.outBack(inv(b.t0, b.t0 + 0.3, t)); else if (b.cara === 'jatuh') { const q = inv(a, b.t0, t); y -= (1 - q * q) * 640; rot += (1 - q) * 2.2; if (q >= 1) k = 1 + 0.12 * M.denyut(t - b.t0, 0.24); } else if (b.cara === 'lempar') { const q = inv(a, a + 0.62, t), z = p.titik[b.dari] || { x, y }; x = lerp(z.x, x, q); y = lerp(z.y - 60, y, q) - Math.sin(Math.PI * q) * 330; rot += (1 - q) * 6; }
      if (p.titik[b.di] && b.di === 'lantai' && k > 0.5) { c.save(); c.globalAlpha = 0.16; O(c, b.x, b.y - 2, ukuran(b.benda)[0] * s * 0.55, 10, '#000'); c.restore(); }
      if (k * keluar < 0.02) continue; bar(c, b.benda, x, y, s * k * keluar, rot, t); if (M.CATAT_CERITA) M.CATAT_CERITA.push({ jenis: 'barang', nama: b.benda, di: b.di, kotak: [x - ukuran(b.benda)[0] * s / 2, y - h * s, x + ukuran(b.benda)[0] * s / 2, y], depan: !!(titik(b.di) && titik(b.di).depan), diam: t > b.t0 + 0.35 && t < b.t1 });
    }
  }
  /** garis putus-putus: seharusnya ada di sini */
  function gambarKosong(c, K, t) { for (const k of K.kosong) { if (t < k.t0 || k.x == null) continue; const [w, h] = ukuran(k.benda), s = k.s * 1.08, a = E.outBack(inv(k.t0, k.t0 + 0.25, t)); catat('kosong', [k.x - w * s / 2, k.y - 6 - h * s, k.x + w * s / 2, k.y - 6], k.benda); di(c, k.x, k.y - 6, s * a, -0.04, () => { c.fillStyle = 'rgba(255,255,255,.4)'; G.rr(c, -w / 2, -h, w, h, 22); c.fill(); c.setLineDash([16, 12]); c.lineWidth = 8; c.strokeStyle = '#E63946'; G.rr(c, -w / 2, -h, w, h, 22); c.stroke(); c.setLineDash([]); T.tulis(c, '?', 0, -h / 2 + 4, { ukuran: Math.min(92, h * 0.7), warna: '#E63946', tepi: '#fff', tepiLebar: 10 }); }); } }

  // ------------------------------------------------------------ gelembung pikiran, ucapan, dan tanda kecil di dekat kepala
  function gelembung(c, K, t, u, kepala, d, gaya) {
    for (const g of K.gelembung) {
      if (t < g.t || t > g.t1 + 0.18) continue; const s = (g.t < 0 ? 1 : E.outBack(inv(g.t, g.t + 0.3, t))) * (1 - inv(g.t1, g.t1 + 0.18, t)); if (s < 0.02) continue;
      if (g.jenis === 'pikir') { const sisi = kepala.x > 500 ? -1 : 1, x = sisi > 0 ? clamp(kepala.x + 372, 300, 850) : kepala.x - 372, y = g.t < d.panelMulai ? 1010 : Math.min(kepala.y - 130, 740), g0 = Math.sin(u * 2.2) * 6; const isi = [g.e.benda || []].flat(); di(c, x, y + g0, s, 0, () => { O(c, -186 * sisi, 150, 12, 12, '#fff'); O(c, -150 * sisi, 116, 21, 21, '#fff'); for (const [a, b, r] of [[-96, 16, 92], [0, -34, 116], [100, 12, 94], [0, 52, 110]]) O(c, a, b, r, r * 0.86, '#fff'); if (isi.length) O(c, 0, g.e.teks ? -20 : 10, 150, 88, '#DCEBFA'); /* alas supaya barang putih tetap terlihat */ if (g.e.teks) { c.font = T.font(46, 'tebal'); const br = T.bungkus(c, String(g.e.teks).toUpperCase(), 270); const uk = br.length > 2 ? 36 : 46; br.slice(0, 3).forEach((l, i) => muat(c, l, 0, (i - (Math.min(3, br.length) - 1) / 2) * uk * 1.15 + (isi.length ? 74 : 4), 290, uk, '#2B3340')); } const n = isi.length; isi.slice(0, 3).forEach((b, i) => { const [w, h] = ukuran(b), k = Math.min(1.15, (n > 1 ? 118 : 200) / w, (g.e.teks ? 104 : 148) / h); bar(c, b, (i - (n - 1) / 2) * 116, (g.e.teks ? 20 : 8) + h * k / 2, k, -0.06, u); }); }); catat('gelembung', [x - 190, y - 140, x + 190, y + 150]); }
      else { const o = g.e.siapa && g.e.siapa !== 'kamu' ? K.p.orang : null, ox = o ? o.x : kepala.x, oy = o ? o.y - 780 * o.s : kepala.y - 128; c.font = T.font(44, 'tebal'); const br = T.bungkus(c, String(g.e.teks).toUpperCase(), 440).slice(0, 3), w = Math.max(200, ...br.map((l) => c.measureText(l).width)) + 70, h = br.length * 54 + 44, x = clamp(ox + (o ? -40 : 130), w / 2 + 40, 1040 - w / 2), y = oy - h / 2 - 34; di(c, x, y, s, 0, () => { poli(c, [[clamp(ox - x, -w / 2 + 40, w / 2 - 40) - 22, h / 2 - 8], [clamp(ox - x, -w / 2 + 40, w / 2 - 40) + 22, h / 2 - 8], [clamp(ox - x, -w / 2 + 20, w / 2 - 20), h / 2 + 34]], '#fff'); R(c, -w / 2, -h / 2, w, h, 26, '#fff'); br.forEach((l, i) => muat(c, l, 0, (i - (br.length - 1) / 2) * 54 + 2, w - 50, 44, '#1D1A2B')); }); catat('gelembung', [x - w / 2, y - h / 2, x + w / 2, y + h / 2]); }
    }
    for (const k of K.tanda) {
      if (t < k.t || t > k.t1 || (k.jenis === 'tanya' && !k.di && gaya === 'bingung')) continue; const q = k.t < 0 ? 1 : E.outBack(inv(k.t, k.t + 0.22, t)) * (1 - inv(k.t1 - 0.2, k.t1, t)), z = k.di && K.p.titik[k.di], x = z ? z.x + 90 : kepala.x + 166, y = z ? z.y - 170 : kepala.y - 96;
      if (k.jenis === 'zzz') { [0, 1, 2].forEach((i) => { const p = ((u * 0.5 + i / 3) % 1 + 1) % 1; c.save(); c.globalAlpha = Math.sin(Math.PI * p); T.tulis(c, 'Z', kepala.x + 60 + p * 130, kepala.y - 120 - p * 190, { ukuran: 46 + p * 46, warna: '#fff', tepi: '#4A5A9B', tepiLebar: 10 }); c.restore(); }); continue; }
      di(c, x, y, q, 0, () => { if (k.jenis === 'seru' || k.jenis === 'tanya') T.tulis(c, k.jenis === 'seru' ? '!' : '?', 0, 0, { ukuran: 130, warna: k.jenis === 'seru' ? '#E63946' : '#FFC93C', tepi: '#fff', tepiLebar: 16 }); else if (k.jenis === 'asap') for (let i = 0; i < 5; i++) { const p = ((u * 0.42 + i / 5) % 1 + 1) % 1; c.globalAlpha = Math.sin(Math.PI * p) * 0.62; O(c, -90 + Math.sin(i * 2.3 + p * 4) * 46, 60 - p * 330, 34 + p * 62, 30 + p * 54, i % 2 ? '#8D949E' : '#A9B0B9'); c.globalAlpha = 1; } else if (k.jenis === 'cinta') G.hati(c, 0, Math.sin(u * 6) * 6, 46, '#E63946'); else if (k.jenis === 'keringat') for (const a of [-1, 0, 1]) O(c, a * 30, Math.abs(a) * 14 + ((u * 70) % 30), 9, 15, '#7EC8FF'); else if (k.jenis === 'kilau') for (const [a, b, r] of [[0, 0, 34], [44, -40, 20], [-36, -44, 16]]) { G.bintang(c, a, b, r * (1 + 0.15 * Math.sin(u * 9 + a)), r * 0.32, 4); c.fillStyle = '#FFE27A'; c.fill(); } else for (const r of [26, 50, 74]) { c.beginPath(); c.arc(-40, 20, r, -1.1, 0.35); c.lineWidth = 11; c.lineCap = 'round'; c.strokeStyle = Math.floor(u * 5) % 2 && r > 40 ? 'rgba(230,57,70,.35)' : '#E63946'; c.stroke(); } });
    }
  }
  const catat = (jenis, kotak, nama) => { if (M.CATAT_CERITA) M.CATAT_CERITA.push({ jenis, nama: nama || jenis, kotak }); };

  // ------------------------------------------------------------ panel: papan promo, papan angka, jam, layar HP (selalu di kanan, tidak menutupi muka)
  const rupiah = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, '.');
  const jamMenit = (s) => { const [a, b] = String(s).split(/[.:]/).map(Number); return (a || 0) * 60 + (b || 0); }, teksJam = (m) => { m = ((Math.round(m) % 1440) + 1440) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + '.' + String(m % 60).padStart(2, '0'); };
  function panel(c, K, t, u) {
    const [gx, gy] = K.p.geserPanel || [0, 0], ct = (k, n) => catat('panel', [k[0] + gx, k[1] + gy, k[2] + gx, k[3] + gy], n);
    for (const z of K.panel) {
      if (t < z.t - 0.12 || t > z.t1 + 0.22) continue; const e = z.e, masuk = E.outBack(inv(z.t - 0.12, z.t + 0.34, t)), keluar = z.t1 < Infinity ? E.inQ(inv(z.t1, z.t1 + 0.2, t)) : 0;
      if (z.jenis === 'hp') { layarHp(c, z, t, u, masuk, keluar); continue; }
      const naik = lerp(-900, 0, masuk) - keluar * 900, ay = Math.exp(-1.6 * Math.max(0, t - z.t)) * Math.sin((t - z.t) * 7) * 0.05; c.save(); c.translate(762 + gx, naik + gy); c.rotate(masuk > 0 ? ay : 0); for (const x of [-150, 150]) L(c, [x, -500, x, 440], 6, '#6B7688');
      if (z.jenis === 'papan') { R(c, -244, 442, 500, 250, 24, 'rgba(0,0,0,.22)'); R(c, -250, 432, 500, 250, 24, '#FFC93C'); R(c, -236, 446, 472, 222, 16, e.warna === 'biru' ? '#1D4FB8' : '#E63946'); const b2 = e.teks2; muat(c, String(e.teks).toUpperCase(), 0, b2 ? 514 : 558, 430, b2 ? 76 : 88, '#fff'); if (b2) muat(c, String(b2).toUpperCase(), 0, 606, 430, 62, '#FFE27A'); ct([512, 432, 1012, 682], 'papan'); }
      if (z.jenis === 'angka') {
        const v = lerp(Number(e.dari) || 0, Number(e.ke) || 0, z.t < 0 ? 1 : E.outQ(inv(z.t + 0.1, z.t + 0.9, t))), jadi = t > z.t + 0.9, gt = jadi ? Math.exp(-6 * (t - z.t - 0.9)) * Math.sin((t - z.t) * 60) * 10 : 0, st = e.satuan || '', isi = st === 'rp' ? 'Rp ' + rupiah(Math.round(v / 500) * 500) : rupiah(v) + (st === 'persen' ? '%' : st ? ' ' + String(st).toUpperCase() : '');
        R(c, -264 + gt, 430, 528, 290, 26, '#2B3340'); R(c, -242 + gt, 452, 484, 246, 16, '#0E1A14'); muat(c, String(e.label).toUpperCase(), gt, 510, 450, 46, '#8FF0B0'); muat(c, isi, gt, 612, 450, 86, e.buruk && jadi ? (Math.floor((t - z.t) * 5) % 2 && t < z.t + 2 ? '#fff' : '#FF6B6B') : '#5CF08D'); ct([498, 430, 1026, 720], 'angka');
      }
      if (z.jenis === 'jam') {
        const a = jamMenit(e.dari || e.ke), b0 = jamMenit(e.ke), b = b0 < a ? b0 + 1440 : b0, m = lerp(a, b, z.t < 0 ? 1 : E.inOutC(inv(z.t + 0.15, z.t + 1.05, t))); O(c, 10, 588, 172, 172, 'rgba(0,0,0,.2)'); O(c, 0, 576, 172, 172, '#E63946'); O(c, 0, 576, 146, 146, '#fff'); for (let i = 0; i < 12; i++) { const q = i * Math.PI / 6; L(c, [Math.sin(q) * 122, 576 - Math.cos(q) * 122, Math.sin(q) * (i % 3 ? 132 : 106), 576 - Math.cos(q) * (i % 3 ? 132 : 106)], i % 3 ? 6 : 10, '#2B3340'); }
        const h = m / 720 * 2 * Math.PI, n = m / 60 * 2 * Math.PI; L(c, [0, 576, Math.sin(h) * 66, 576 - Math.cos(h) * 66], 15, '#2B3340'); L(c, [0, 576, Math.sin(n) * 100, 576 - Math.cos(n) * 100], 9, '#2B3340'); O(c, 0, 576, 13, 13, '#E63946'); R(c, -132, 742, 264, 92, 18, '#2B3340'); T.tulis(c, teksJam(m), 0, 790, { ukuran: 66, warna: '#5CF08D' }); if (e.label) { R(c, -210, 846, 420, 62, 14, '#fff'); muat(c, String(e.label).toUpperCase(), 0, 879, 390, 38, '#2B3340'); } ct([554, 404, 970, e.label ? 908 : 834], 'jam');
      }
      c.restore();
    }
  }
  function layarHp(c, z, t, u, masuk, keluar) {
    const getar = z.isi.some((i) => i.layar === 'alarm' && i.dering && t >= i.t && t < i.t + 1.4) ? Math.sin(t * 90) * 7 : 0, X = 820 + (1 - masuk) * 620 + keluar * 640 + getar, Y = 920, w = 446, h = 800; c.save(); c.translate(X, Y); c.rotate(0.025);
    R(c, -w / 2 + 12, -h / 2 + 18, w, h, 54, 'rgba(0,0,0,.22)'); R(c, -w / 2, -h / 2, w, h, 54, '#1E1E24'); G.rr(c, -w / 2 + 18, -h / 2 + 18, w - 36, h - 36, 38); c.save(); c.clip(); const x0 = -w / 2 + 18, y0 = -h / 2 + 18, lw = w - 36, lh = h - 36; let i = 0; z.isi.forEach((e, k) => { if (t >= e.t - 0.12) i = k; }); const e = z.isi[i], jenis = e.layar, grup = []; for (let k = i; k >= 0 && z.isi[k].layar === jenis; k--) grup.unshift(z.isi[k]);
    LAYAR_HP[jenis](c, { e, grup, t, u, x0, y0, lw, lh }); c.restore(); R(c, -60, -h / 2 + 26, 120, 20, 10, '#1E1E24'); c.restore(); catat('panel', [X - w / 2, Y - h / 2, X + w / 2, Y + h / 2], 'hp');
  }
  const kepalaHp = (c, o, s, f = '#1D8A5F') => { R(c, o.x0, o.y0, o.lw, 118, 0, f); muat(c, String(s).toUpperCase(), 0, o.y0 + 78, o.lw - 50, 34, '#fff'); };
  const LAYAR_HP = {
    /** obrolan: tiap kejadian menambah satu pesan (dari 'kamu' = kanan); teks '...' = sedang mengetik */
    chat(c, o) {
      R(c, o.x0, o.y0, o.lw, o.lh, 0, '#E9E1D6'); const ps = o.grup.filter((q) => q.teks && o.t >= q.t - 0.05); c.font = T.font(31, 'isi'); const br = ps.map((q) => T.bungkus(c, q.teks, 264)), tg = br.map((b, i) => b.length * 40 + 30 + (ps[i].dari && ps[i].dari !== 'kamu' ? 32 : 0)); const total = tg.reduce((a, b) => a + b + 16, 0), ruang = o.lh - 118 - 40; let y = o.y0 + 140 - Math.max(0, total - ruang);
      ps.forEach((q, i) => { const aku = q.dari === 'kamu', p = q.t < 0 ? 1 : E.outBack(inv(q.t, q.t + 0.26, o.t)); c.font = T.font(31, 'isi'); const lb = Math.max(110, ...br[i].map((l) => c.measureText(l).width)) + 44, x = aku ? o.x0 + o.lw - lb - 18 : o.x0 + 18, nm = q.dari && !aku; di(c, aku ? x + lb : x, y + tg[i], p, 0, () => { const a = aku ? -lb : 0; R(c, a, -tg[i], lb, tg[i], 20, aku ? '#C9F2C7' : '#fff'); if (nm) T.tulis(c, String(q.dari), a + 22, -tg[i] + 26, { font: T.font(24, 'isi'), rata: 'left', warna: ['#E63946', '#7B5CFF', '#2A9D8F', '#F4801F'][M.hashStr(q.dari) % 4] }); if (q.teks === '...') for (let k = 0; k < 3; k++) O(c, a + 36 + k * 26, -tg[i] / 2 + (nm ? 12 : 0) + Math.sin(o.u * 7 - k) * 5, 8, 8, '#8A94A6'); else br[i].forEach((l, k) => T.tulis(c, l, a + 22, -tg[i] + 34 + (nm ? 32 : 0) + k * 40, { font: T.font(31, 'isi'), rata: 'left', warna: '#22252D' })); }); y += tg[i] + 16; });
      kepalaHp(c, o, (o.grup.find((q) => q.nama) || {}).nama || 'Grup teman');
    },
    /** belanja: tiap kejadian menambah satu barang berharga; jumlahnya dihitung sendiri */
    belanja(c, o) {
      R(c, o.x0, o.y0, o.lw, o.lh, 0, '#F3F5F8'); const ps = o.grup.filter((q) => q.benda && o.t >= q.t - 0.05), tampil = ps.slice(-4); const info = o.grup.filter((q) => q.info && o.t >= q.t).pop(); if (info) { R(c, o.x0, o.y0 + 118, o.lw, 62, 0, '#FFC93C'); muat(c, String(info.info).toUpperCase(), 0, o.y0 + 150, o.lw - 30, 28, '#7A1420'); }
      tampil.forEach((q, i) => { const p = q.t < 0 ? 1 : E.outBack(inv(q.t, q.t + 0.26, o.t)), y = o.y0 + 194 + i * 112; di(c, 0, y + 50, p, 0, () => { R(c, o.x0 + 14, -50, o.lw - 28, 100, 16, '#fff'); const [w, h] = ukuran(q.benda), s = Math.min(1, 84 / w, 84 / h); bar(c, q.benda, o.x0 + 66, h * s / 2, s, 0, o.u); T.tulis(c, 'Rp ' + rupiah(q.harga || 0), o.x0 + o.lw - 34, 0, { ukuran: 33, warna: '#E63946', rata: 'right' }); }); });
      const total = ps.reduce((a, q) => a + (Number(q.harga) || 0), 0); R(c, o.x0, o.y0 + o.lh - 104, o.lw, 104, 0, '#fff'); T.tulis(c, 'TOTAL', o.x0 + 26, o.y0 + o.lh - 54, { ukuran: 28, warna: '#8A94A6', rata: 'left' }); T.tulis(c, 'Rp ' + rupiah(total), o.x0 + o.lw - 26, o.y0 + o.lh - 54, { ukuran: 38, warna: '#1D1A2B', rata: 'right' }); kepalaHp(c, o, 'Keranjang', '#F4801F');
    },
    /** alarm: jam besar; 'jam' + mati/dering per baris */
    alarm(c, o) {
      const dr = o.grup.filter((q) => q.dering && o.t >= q.t).pop(), aktif = dr && o.e === dr; R(c, o.x0, o.y0, o.lw, o.lh, 0, aktif ? '#7A1420' : '#1B2440');
      if (aktif) { for (const r of [120, 170, 220]) { c.save(); c.globalAlpha = 0.25 * (1 - ((o.u * 1.4 + r / 220) % 1)); O(c, 0, -60, r + 30, r + 30, '#FF8A8A'); c.restore(); } di(c, 0, 30, 1.7, Math.sin(o.t * 40) * 0.12, () => M.BARANG_CERITA.jam_weker[2](c, o.t, jamMenit(dr.jam))); muat(c, String(dr.jam), 0, 130, o.lw - 60, 100, '#fff'); R(c, -130, 220, 260, 86, 43, '#fff'); T.tulis(c, 'MATIKAN', 0, 264, { ukuran: 38, warna: '#C62E3A' }); return; }
      T.tulis(c, 'ALARM', 0, o.y0 + 92, { ukuran: 38, warna: '#8FB1F5' }); const daftar = []; o.grup.forEach((q) => { if (o.t < q.t - 0.05) return; const a = daftar.find((k) => k.jam === q.jam); if (a) Object.assign(a, q); else daftar.push({ ...q }); }); daftar.slice(-5).forEach((q, i) => { const p = q.t < 0 ? 1 : E.outBack(inv(q.t, q.t + 0.26, o.t)), y = o.y0 + 140 + i * 118, on = !q.mati; di(c, 0, y + 50, p, 0, () => { R(c, o.x0 + 16, -50, o.lw - 32, 102, 20, '#28345A'); T.tulis(c, String(q.jam), o.x0 + 44, 4, { ukuran: 54, warna: on ? '#fff' : '#6A7BB0', rata: 'left' }); R(c, o.x0 + o.lw - 122, -22, 82, 44, 22, on ? '#2BC48A' : '#4A588A'); O(c, o.x0 + o.lw - (on ? 62 : 100), 0, 18, 18, '#fff'); }); });
    },
    /** peta: penjemput berjalan ke titik; 'teks' = keterangan bawah */
    peta(c, o) {
      R(c, o.x0, o.y0, o.lw, o.lh, 0, '#DCEBD3'); for (const [x, y, w, h] of [[-190, -330, 120, 160], [40, -350, 140, 130], [-190, -60, 110, 190], [70, 0, 120, 120]]) R(c, x, y, w, h, 12, '#C5DDB8'); L(c, [o.x0, -100, 230, -140], 46, '#fff'); L(c, [-20, o.y0, 10, 400], 46, '#fff'); L(c, [o.x0, 190, 230, 160], 46, '#fff'); const px = o.e.seberang ? -110 : 140, py = o.e.seberang ? 176 : 160; L(c, [10, -120, 14, 40, 14, 170, px, py], 14, '#2F6FED'); const t0 = o.grup[0].t, p = o.e.sampai ? 0.94 : o.e.muter ? 0.5 + 0.4 * Math.sin(o.u * 1.3) : inv(t0, t0 + 4, o.t) * 0.72, x = p < 0.6 ? lerp(10, 14, p / 0.6) : lerp(14, px, (p - 0.6) / 0.4), y = p < 0.6 ? lerp(-120, 170, p / 0.6) : 166; O(c, x, y - 6, 40, 40, 'rgba(255,138,61,.3)'); bar(c, 'motor', x, y + 24, 0.24);
      const b = Math.abs(Math.sin(o.u * 3)) * 10; O(c, px, py + 6, 16, 6, 'rgba(0,0,0,.25)'); poli(c, [[px - 20, py - 52 - b], [px + 20, py - 52 - b], [px, py - b]], '#E63946'); O(c, px, py - 62 - b, 27, 27, '#E63946'); O(c, px, py - 62 - b, 10, 10, '#fff'); R(c, o.x0 + 14, o.y0 + o.lh - 134, o.lw - 28, 112, 24, '#fff'); muat(c, String(o.e.teks || 'Sedang ke tempatmu').toUpperCase(), 0, o.y0 + o.lh - 78, o.lw - 70, 34, '#1D1A2B'); kepalaHp(c, o, 'Jemputan', '#F4801F');
    },
    /** video pendek: tiap kejadian mengganti video, digeser ke atas */
    video(c, o) {
      const n = o.grup.length, ge = n > 1 && o.e.t > 0 ? 1 - E.outC(inv(o.e.t, o.e.t + 0.28, o.t)) : 0, satu = (q, dy, k) => { c.save(); c.translate(0, dy); const f = ['#2E3A6B', '#7A3E5E', '#2A6B62', '#8A5A2E', '#4A3A7A'][k % 5]; c.fillStyle = G.gradLinear(c, 0, o.y0, 0, o.y0 + o.lh, [[0, f], [1, W.gelap(f, 0.45)]]); c.fillRect(o.x0, o.y0, o.lw, o.lh); if (q.benda) { const [w, h] = ukuran(q.benda), s = Math.min(1.9, 290 / w, 290 / h); bar(c, q.benda, Math.sin(o.u * 2.2) * 14, h * s / 2 - 70 - Math.abs(Math.sin(o.u * 3)) * 18, s, Math.sin(o.u * 2.6) * 0.06, o.u); } c.font = T.font(38, 'tebal'); T.bungkus(c, String(q.teks || '').toUpperCase(), o.lw - 120).slice(0, 2).forEach((l, i) => T.tulis(c, l, o.x0 + 26, o.y0 + o.lh - 150 + i * 46, { ukuran: 38, warna: '#fff', rata: 'left' })); for (const [y, g] of [[-10, 'h'], [90, 'b'], [180, 'k']]) { O(c, o.x0 + o.lw - 52, y, 32, 32, 'rgba(255,255,255,.18)'); if (g === 'h') G.hati(c, o.x0 + o.lw - 52, y, 17, '#FF6B6B'); else if (g === 'b') R(c, o.x0 + o.lw - 68, y - 12, 32, 22, 8, '#fff'); else poli(c, [[o.x0 + o.lw - 64, y - 12], [o.x0 + o.lw - 36, y], [o.x0 + o.lw - 64, y + 12]], '#fff'); } R(c, o.x0 + 20, o.y0 + o.lh - 40, o.lw - 40, 8, 4, 'rgba(255,255,255,.3)'); R(c, o.x0 + 20, o.y0 + o.lh - 40, (o.lw - 40) * ((((o.t - Math.max(0, q.t)) * 0.4) % 1 + 1) % 1), 8, 4, '#fff'); c.restore(); };
      if (ge > 0) satu(o.grup[n - 2], -(1 - ge) * o.lh, n - 2); satu(o.e, ge * o.lh, n - 1);
    },
    baterai(c, o) { const v = lerp(Number(o.e.dari ?? o.e.angka) || 0, Number(o.e.angka) || 0, o.e.t < 0 ? 1 : E.outQ(inv(o.e.t, o.e.t + 0.7, o.t))), f = v <= 15 ? '#FF4D4D' : v < 50 ? '#FFC93C' : '#2BC48A'; R(c, o.x0, o.y0, o.lw, o.lh, 0, '#12182B'); R(c, -108, -170, 216, 330, 34, '#3B4766'); R(c, -40, -196, 80, 34, 10, '#3B4766'); R(c, -88, -150, 176, 290, 20, '#12182B'); const h = Math.max(14, 274 * v / 100), kd = v <= 15 && Math.floor(o.u * 4) % 2; if (!kd) R(c, -80, 132 - h, 160, h, 14, f); muat(c, Math.round(v) + '%', 0, 236, o.lw - 60, 104, f); if (o.e.teks) muat(c, String(o.e.teks).toUpperCase(), 0, 324, o.lw - 40, 30, '#fff'); },
    /** pemberitahuan besar: judul + satu kalimat; buruk = merah */
    teks(c, o) { const f = o.e.buruk ? '#E63946' : '#2F6FED'; R(c, o.x0, o.y0, o.lw, o.lh, 0, '#EDF1F6'); const p = o.e.t < 0 ? 1 : E.outBack(inv(o.e.t, o.e.t + 0.28, o.t)), gt = o.e.buruk ? Math.exp(-7 * Math.max(0, o.t - o.e.t)) * Math.sin(o.t * 70) * 14 : 0; di(c, gt, -10, p, 0, () => { R(c, o.x0 + 22, -210, o.lw - 44, 430, 30, '#fff'); O(c, 0, -120, 56, 56, f); T.tulis(c, o.e.buruk ? '!' : 'i', 0, -116, { ukuran: 76, warna: '#fff' }); c.font = T.font(42, 'tebal'); T.bungkus(c, String(o.e.judul || '').toUpperCase(), o.lw - 110).slice(0, 2).forEach((l, i) => muat(c, l, 0, -20 + i * 48, o.lw - 90, 42, f)); c.font = T.font(32, 'isi'); T.bungkus(c, String(o.e.teks || ''), o.lw - 110).slice(0, 3).forEach((l, i) => T.tulis(c, l, 0, 92 + i * 42, { font: T.font(32, 'isi'), warna: '#22252D' })); }); },
    /** foto yang diunggah, beserta jumlah yang suka */
    foto(c, o) { R(c, o.x0, o.y0, o.lw, o.lh, 0, '#fff'); O(c, o.x0 + 56, o.y0 + 92, 30, 30, '#2F6FED'); O(c, o.x0 + 56, o.y0 + 84, 12, 12, '#D69A63'); R(c, o.x0 + 100, o.y0 + 78, 170, 16, 8, '#22252D'); R(c, o.x0 + 100, o.y0 + 104, 100, 12, 6, '#B4BDC7'); R(c, o.x0, o.y0 + 144, o.lw, 400, 0, '#FBE3B8'); const isi = [o.e.benda].flat().filter(Boolean); isi.slice(0, 2).forEach((b, i) => { const [w, h] = ukuran(b), s = Math.min(1.6, (isi.length > 1 ? 170 : 300) / w, 260 / h); bar(c, b, (i - (isi.length - 1) / 2) * 190, o.y0 + 350 + h * s / 2, s, 0, o.u); }); if (o.e.t > 0 && o.t < o.e.t + 0.22) { c.save(); c.globalAlpha = 1 - inv(o.e.t, o.e.t + 0.22, o.t); R(c, o.x0, o.y0, o.lw, o.lh, 0, '#fff'); c.restore(); } G.hati(c, o.x0 + 52, o.y0 + 600, 24, '#E63946'); muat(c, String(o.e.suka ?? 0) + ' SUKA', 40, o.y0 + 600, 260, 42, '#22252D'); if (o.e.teks) { c.font = T.font(29, 'isi'); T.bungkus(c, String(o.e.teks), o.lw - 60).slice(0, 2).forEach((l, i) => T.tulis(c, l, o.x0 + 30, o.y0 + 664 + i * 38, { font: T.font(29, 'isi'), rata: 'left', warna: '#22252D' })); } }
  };

  // ------------------------------------------------------------ satu bingkai
  const buatOrang = {}; const orangLain = (n) => { if (!buatOrang[n]) { const [k, b, g] = ORANG[n] || ORANG.teman, tk = M.buatTokoh(k, b); buatOrang[n] = { ...tk, ...g, k: { ...tk.k, ...(g.k || {}) } }; } return buatOrang[n]; };
  const gayaDi = (jalur, t, awal) => { let i = -1; jalur.forEach((g, k) => { if (t >= g[0]) i = k; }); const kini = i < 0 ? awal : jalur[i][1], lama = i > 0 ? jalur[i - 1][1] : i === 0 && jalur[0][0] > -1e5 ? awal : kini; return { kini, lama, sejak: i < 0 ? 99 : t - jalur[i][0] }; };
  function gambar(c, d, env) {
    const t = env.t, u = d.ulang ? t - d.ulang : t, K = rancang(d, env.ad), p = K.p, env2 = { ...env, t: u };
    const wk = [0, 1].map((i) => { let f = (WAKTU[K.waktu[0][1]] || WAKTU.siang)[i]; for (const [q, n] of K.waktu.slice(1)) f = W.campur(f, (WAKTU[n] || WAKTU.siang)[i], halus(t, q, 0.8)); return f; }), malam = nilai(K.waktu.map(([q, n]) => [q, n === 'malam' ? 1 : 0]), t), hj = nilai(K.hujan, t, 0.35), gelap = nilai(K.lampu, t, 0.12), sk = sikapPada(K, t), L0 = letakX(K, t);
    const pakaiTitik = new Set([...K.barang.map((b) => b.di), ...K.pegang.map((g) => g.dari).filter(Boolean)]); const q = { t, u, langit: hj > 0.01 && malam < 0.5 ? wk.map((f, i) => W.campur(f, ['#7F93A6', '#C3CFD9'][i], hj * 0.8)) : wk, malam, hujan: hj, basah: hj, sebelah: !!K.barisanSebelah, gelap: gelap > 0.5, nama: d.nama, isi: d.isi, duduk: sk.dd, rebah: sk.rb, kosong: sk.dd < 0.05, pakai: (n) => pakaiTitik.has(n), pakaiMeja: pakaiTitik.has('meja'), buka: (n) => (K.wadah[n] ? nilai([[-1e7, 0], ...K.wadah[n]], t, 0.45) : 0) };
    p.latar(c, q); if (K.barisanSebelah) { p.sebelah.belakang(c, q); A.orang(c, orangLain('kasir'), p.sebelah.petugas, { pose: 'diam', ekspresi: 'senang', hadap: -0.55, lihatX: -0.8 }, env2, p.sebelah.s, p.sebelah.y); antrean(c, K, t, env2, true); p.sebelah.meja(c, q); } if (p.perabot) p.perabot(c, q); if (p.kursi && (q.pakai('kursi') || d.tempat === 'lemari')) p.kursi(c, q);
    barangDi(c, K, t, d, (b, z) => z && !z.depan && (!p.wadah || !p.wadah[b.di] || b.di === 'pintu' || q.buka(b.di) > 0.25)); if (p.tutupIsi) p.tutupIsi(c, q); if (p.luar && hj > 0.02) hujan(c, q, 0.5);
    // orang lain: di belakang meja atau berdiri di kanan
    const or = K.orang.filter((o) => t >= o.t - 0.02 && t <= o.t1 + 0.6); for (const o of or) { const z = p.orang || { x: 850, y: 1586, s: 1 }, tetap = o.t < 0, x = tetap ? z.x : lerp(1290, z.x, E.outQ(inv(o.t, o.t + 0.7, t))) + (o.t1 < Infinity ? E.inQ(inv(o.t1, o.t1 + 0.55, t)) * 480 : 0), jl = (!tetap && t < o.t + 0.7) || t > o.t1, g = gayaDi(o.gaya, t, 'senang'), [ps, mk] = GAYA[g.kini] || GAYA.senang, ngomong = K.gelembung.some((b) => b.jenis === 'bilang' && b.e.siapa && b.e.siapa !== 'kamu' && t > b.t && t < b.t1 - 0.2); const bw = o.bawa && t < (o.bawaSampai ?? Infinity) ? o.bawa : null; A.orang(c, orangLain(o.siapa), x, { pose: bw ? poseDua(bw) : ps, poseLama: bw ? poseDua(bw) : (GAYA[g.lama] || GAYA.senang)[0], poseSejak: g.sejak, ekspresi: mk, hadap: -0.55, lihatX: -0.8, jalan: jl && !bw, faseJalan: t * 8.4, mulut: ngomong ? Math.abs(Math.sin(t * 11)) * 0.8 : 0, tangan: bw ? (k, a, b) => bawaan(k, bw, a, b, K, t, orangLain(o.siapa).kulit) : () => {} }, env2, z.s, z.y); if (!jl) catat('orang', [x - 126 * z.s, z.y - 740 * z.s, x + 126 * z.s, z.y - 470 * z.s], o.siapa); }
    if (p.antre) antrean(c, K, t, env2); if (p.mejaOrang && !(d.isi && d.isi[0] === 'cermin')) p.mejaOrang(c, q); if (['kasir', 'toko', 'antrean'].includes(d.tempat)) barangDi(c, K, t, d, (b) => b.di === 'meja');
    // tokoh utama
    const pg = pegangPada(K, t), g = gayaDi(K.gaya, t, 'senang'), cari = K.cari.find((k) => t >= k.t - 0.05 && t < k.t1), pn = K.panel.find((k) => t >= k.t && t < k.t1), raih = K.raih.some(([a, b]) => t >= a && t < b), kejutGaya = ['kaget', 'panik', 'bengong'].includes(g.kini) && g.sejak < 1.2 ? g.sejak : 0; let [ps, mk] = GAYA[g.kini] || GAYA.senang, psL = (GAYA[g.lama] || GAYA.senang)[0], sejak = g.sejak;
    const n = pg.kini && pg.kini.benda, cr = n && caraPegang(n); if (n) { ps = psL = cr === 'dua' ? poseDua(n) : cr === 'atas' ? 'pegang_atas' : cr === 'hp' ? 'pegang_hp' : 'pegang_satu'; if (t - pg.kini.t < 0.3) { psL = (GAYA[g.kini] || GAYA.senang)[0]; sejak = t - pg.kini.t; } } else if (pn && pn.jenis === 'hp' && !sk.tidur) { ps = 'pegang_hp'; psL = ps; } else if (raih || pg.datang) { ps = 'raih'; psL = 'diam'; sejak = 0.2; }
    if (cari) { ps = Math.floor((t - cari.t) * 5) % 2 ? 'raih' : 'panik'; psL = ps === 'raih' ? 'panik' : 'raih'; sejak = ((t - cari.t) * 5 % 1) / 5; mk = 'panik'; } const lelap = sk.tidur || (sk.dd > 0.5 && K.tanda.some((z) => z.jenis === 'zzz' && !z.di && t >= z.t && t < z.t1)); if (lelap) { mk = 'netral'; if (!n) ps = psL = 'diam'; } // ketiduran sambil duduk juga memejamkan mata
    const zd = p.duduk || {}, turun = sk.dd * (zd.turun || 0), kaki = zd.kaki === 'tekuk' && sk.dd > 0.02 ? kakiDuduk(turun) : zd.kaki && sk.dd > 0.3 ? () => {} : null, hp = pn && pn.jenis === 'hp'; let hadap = L0.jalan ? 0.55 * L0.arah : pn || (K.orang.length && or.length) ? 0.5 : 0.35, lihatX = pn ? 0.8 : 0.5, lihatY = pn ? (hp ? 0.5 : -0.7) : 0; if (cari) { hadap = Math.sin(t * 13) * 0.7; lihatY = 0.8; } if (zd.kaki === 'hilang' && !pn) lihatY = n ? 0.6 : 0.3;
    const wj = K.pakai.filter(([q0]) => t >= q0).reduce((a, [, b, on]) => ({ ...a, [b]: on }), {}), dasar = A.kamu(), tk = wj.helm || wj.topi ? { ...dasar, k: { ...dasar.k, kepala: wj.helm ? 'helm' : 'topi' }, wKepala: wj.helm ? '#FF8A3D' : '#7B5CFF' } : dasar;
    const st = { t: u, bicaraAktif: false, mulut: K.gelembung.some((b) => b.jenis === 'bilang' && (!b.e.siapa || b.e.siapa === 'kamu') && t > b.t && t < b.t1 - 0.2) ? Math.abs(Math.sin(t * 11)) * 0.8 : 0, pose: ps, poseLama: psL, poseSejak: sejak, ekspresi: mk, hadap, lihatX: lihatX * (L0.jalan ? L0.arah : 1), lihatY, jalan: L0.jalan && !n && sk.dd < 0.5, faseJalan: u * (8.4), kejut: kejutGaya, merem: lelap, miring: cari ? Math.sin(t * 16) * 0.03 : 0, kaki, tangan: (k, a, b) => { if (n) bawaan(k, n, a, b, K, t, tk.kulit); else if (ps === 'pegang_hp') bawaan(k, 'hp', a, b, K, t, tk.kulit); else if (ps === 'hitung_uang') M.gambarBarangCerita(k, 'uang', a.x, a.y + 14, 0.8, -0.3); } };
    const jl2 = L0.jalan && n; const ay = jl2 ? Math.abs(Math.sin(u * 8.4)) * 9 : 0; let x = L0.x, kepala;
    if (zd.kaki === 'selimut' && sk.dd > 0.02) { // di kasur: duduk bersandar (rb 0) sampai berbaring (rb 1), berputar di pinggul
      const hx = lerp(lerp(x, zd.x, sk.dd), p.rebah.x, sk.rb), hy = lerp(LANTAI - 212 * SK, lerp(zd.y, p.rebah.y, sk.rb), sk.dd), a = lerp(0, lerp(-0.12, -Math.PI / 2 + 0.06, sk.rb), sk.dd); c.save(); c.translate(hx, hy); c.rotate(a); c.scale(SK, SK); c.translate(0, 212); M.gambarTokoh(c, tk, { ...st, hadap: hadap * (1 - sk.rb), miring: 0 }); c.restore(); kepala = { x: hx + Math.sin(a) * 388 * SK, y: hy - Math.cos(a) * 388 * SK };
    } else { if (n === 'payung_buka') { bar(c, 'payung_buka', x + 186 * SK, LANTAI + turun - ay - 506 * SK, 1.14, -0.36, t); } A.orang(c, tk, x, jl2 ? { ...st, kaki: null, jalan: false } : st, env2, SK, LANTAI + turun - ay); kepala = { x: x + hadap * 6, y: LANTAI + turun - ay - 604 * SK }; if (wj.handuk) di(c, x - 124 + 36, LANTAI + turun - ay - 288, 0.76, 0, () => bar(c, 'handuk', 0, 0, 1.1)); }
    catat('sikap', [x, 0, x, 0], `${ps}|${sk.tidur ? 'tidur' : sk.rb > 0.5 ? 'rebah' : sk.dd > 0.5 ? 'duduk' : 'berdiri'}|${n || ''}`); catat('kepala', [kepala.x - 128, kepala.y - 150, kepala.x + 128, kepala.y + 130]); if (sk.dd < 0.5 || zd.kaki === 'tekuk') catat('badan', [x - 112, LANTAI + turun - 470 * SK, x + 112, LANTAI]); if (n) { const [w, h] = ukuran(n), dua = cr === 'dua', bx = x + (dua ? 0 : cr === 'atas' ? 186 * SK : 100), by = LANTAI + turun + (dua ? -330 : cr === 'atas' ? -506 * SK : -368); catat('pegang', [bx - w / 2, by - h, bx + w / 2, by], n); }
    // barang melayang: diambil atau ditaruh
    for (const [e, arah] of [[pg.datang, 1], [pg.lepas, -1]]) { if (!e || (arah < 0 && !e.ke)) continue; const nm = arah > 0 ? e.benda : e.bekas, z = arah > 0 && e.dari === 'orang' ? { x: (p.orang || {}).x, y: 1300 } : p.titik[arah > 0 ? e.dari : e.ke]; if (!z || !nm) continue; const pp = arah > 0 ? inv(e.t - 0.34, e.t, t) : 1 - inv(e.t, e.t + 0.32, t), dua = caraPegang(nm) === 'dua', tx = x + (dua ? 0 : 190), ty = LANTAI + turun + (dua ? -330 : -368); bar(c, nm, lerp(z.x, tx, E.inOutS(pp)), lerp(z.y, ty, E.inOutS(pp)) - Math.sin(Math.PI * pp) * 90, lerp(z.s || 1, 1, pp), 0, t); }
    if (p.depan) p.depan(c, q); barangDi(c, K, t, d, (b, z) => z && z.depan && !(['kasir', 'toko', 'antrean'].includes(d.tempat) && b.di === 'meja')); gambarKosong(c, K, t);
    if (p.luar && hj > 0.02) hujan(c, { ...q, t: t + 7 }, 0.8); if (gelap > 0.01) { c.fillStyle = `rgba(8,10,28,${0.72 * gelap})`; c.fillRect(X0, -300, X1 - X0, 2500); }
    gelembung(c, K, t, u, kepala, d, g.kini); panel(c, K, t, u);
    const dm = d.kal.find((k) => k[2] && t > k[0] - 0.25 && t < k[1] + 0.9); if (dm) { const a = 0.32 * inv(dm[0] - 0.25, dm[0] + 0.05, t); c.fillStyle = G.gradRadial(c, dariKunci(K.kamera, t, 1), 960, 360, 940, [[0, 'rgba(8,20,34,0)'], [1, `rgba(8,20,34,${a})`]]); c.fillRect(X0, -300, X1 - X0, 2600); }
  }
  /** barisan orang menghadap petugas: yang terdepan selesai lalu pergi, yang lain maju. sebelah = barisan kasir lain di belakang (kecil) */
  function antrean(c, K, t, env2, sebelah) {
    const z = sebelah ? K.p.sebelah : K.p.antre, o = sebelah ? K.barisanSebelah : K.barisan, nm = sebelah ? ['bapak', 'tetangga', 'ibu', 'teman'] : ['teman', 'ibu', 'tetangga', 'bapak'];
    for (let i = o.length - 1; i >= 0; i--) {
      const q = o[i], hilang = inv(q.pergi, q.pergi + 0.4, t); if (t < q.masuk || hilang >= 1) continue; const r = urutan(o, i, t), datang = q.masuk < 0 ? 1 : E.outQ(inv(q.masuk, q.masuk + 0.8, t)), x = lerp(z.x - 5 * z.jarak - 260, z.x - r * z.jarak, datang) + hilang * 90 * z.s, maju = datang < 1 || hilang > 0 || (r > 0.01 && Math.abs(r - Math.round(r)) > 0.02);
      c.save(); c.globalAlpha = 1 - hilang; A.orang(c, orangLain(nm[q.no % 4]), x, { pose: 'diam', ekspresi: hilang ? 'senang' : r > 0.5 ? 'lelah' : 'netral', hadap: 0.6, lihatX: 0.8, jalan: maju, faseJalan: t * 8 + i }, env2, z.s, z.y); c.restore();
      if (!sebelah && !maju) catat('orang', [x - 60, 940, x + 60, 1150], 'antrean');
    }
  }
  M.ADEGAN.cerita_umum = { fokus: (env, d) => { const k = rancang(d, env.ad).kamera; return { x: dariKunci(k, env.t, 1), y: dariKunci(k, env.t, 2), s: dariKunci(k, env.t, 3) }; }, gambar };
  M.KATA_CERITA = { PUNCAK, GAYA: Object.keys(GAYA), ORANG: Object.keys(ORANG), KEJADIAN, PANEL, SIKAP, TANDA, WAKTU: Object.keys(WAKTU), LAYAR, PAKAI };
})(typeof window !== 'undefined' ? window : globalThis);
