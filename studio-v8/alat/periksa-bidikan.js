'use strict';
/** Semua bidikan siap pakai (pipeline/bidikan-keluarga.js) x semua pencerita x semua barang: tembusan DAN perabot. Jalankan sesudah menambah bidikan, tempat, atau barang. Tanpa suara, tanpa kuota.
 * MODUL3D=/tmp/modul3d node alat/periksa-bidikan.js [pencerita,...|barang] [--saring=tempat atau tempat/bidikan] [--peringatan]      ±3 menit untuk semuanya. Gambarnya: alat/lembar-bidikan.js */
const { buka } = require('../mesin3d/render3d'), B = require('../pipeline/bidikan-keluarga'), { periksaPerabot, jadiStory } = require('../mesin3d/film/periksa-perabot');
const arg = process.argv.slice(2), pilih = (arg.find((x) => !x.startsWith('--')) || '').split(',').filter(Boolean), saring = ((arg.find((x) => x.startsWith('--saring=')) || '').split('=')[1] || '').split(',').filter(Boolean);
const O = (siapa, gerak, emosi, x) => ({ siapa, gerak, emosi, ...x });
const PERAN = {
  1: [[O('ibu', 'pinggang', 'marah')], [O('karin', 'mikir', 'curiga')], [O('bapak', 'garuk', 'bingung')], [O('adik', 'kaget', 'panik')], [O('nenek', 'lipat', 'senang')], [O('kakek', 'tepuk', 'tertawa')]],
  2: [[O('ibu', 'pinggang', 'marah'), O('bapak', 'angkat_bahu', 'panik')], [O('karin', 'tunjuk', 'curiga'), O('adik', 'kaget', 'takut')], [O('nenek', 'tepuk', 'senang'), O('kakek', 'lipat', 'datar')], [O('burt', 'suruh', 'bangga'), O('ibu', 'lipat', 'datar')], [O('bapak', 'pegang', 'senang', { barang: 'gayung' }), O('karin', 'pinggang', 'bangga')]],
  3: [[O('ibu', 'pinggang', 'marah'), O('adik', 'diam', 'takut'), O('bapak', 'garuk', 'panik')], [O('karin', 'suruh', 'marah'), O('nenek', 'lipat', 'bingung'), O('adik', 'diam', 'senang')]],
  4: [[O('ibu', 'pinggang', 'marah'), O('bapak', 'garuk', 'panik'), O('karin', 'lipat', 'curiga'), O('adik', 'diam', 'takut')], [O('bapak', 'tepuk', 'tertawa'), O('ibu', 'tepuk', 'senang'), O('karin', 'lompat', 'tertawa'), O('adik', 'lompat', 'tertawa')], [O('karin', 'suruh', 'marah'), O('nenek', 'lipat', 'bingung'), O('adik', 'diam', 'senang'), O('kakek', 'diam', 'datar')]],
  5: [[O('bapak', 'pinggang', 'bangga'), O('ibu', 'lipat', 'datar'), O('karin', 'tutup_mulut', 'curiga'), O('adik', 'diam', 'takut'), { siapa: 'kucing' }]]
};
const salin = (x) => JSON.parse(JSON.stringify(x)); let salah = 0;
/** kelompok kasus: satu naskah film tiap pencerita, ditambah satu untuk semua barang */
function kelompok(nama) {
  const kal = [], label = [], tambah = (q, pencerita, variasi, ket) => { if (saring.length && !saring.some((s) => ket.startsWith(s))) return; try { const s = B.buat(q, { pencerita, variasi }); s.pada = 0; delete s.bunyi; kal.push({ teks: 'Satu dua tiga empat.', nada: 'cerita', celah: 0.3, syuting: [s] }); label.push(ket); } catch (e) { if (/hanya muat satu|terlalu sempit/.test(e.message)) return; /* penolakan yang benar: perakit mengganti bidikannya */ salah++; console.log('GAGAL', nama, ket, e.message); } };
  if (nama === 'barang') { for (const t of Object.keys(B.TEMPAT)) for (const b of B.BARANG.filter((x) => !B.TIDAK_DISOROT.includes(x))) { for (const jumlah of [2, 5]) tambah({ bidikan: 'barang', tempat: t, waktu: 'siang', barang: b, jumlah }, 'kulkas', 0, `${t}/barang ${b} x${jumlah}`); if (t === 'dapur') tambah({ bidikan: 'barang_dan', tempat: t, waktu: 'siang', barang: b, jumlah: 1, a: O('ibu', 'diam', 'bingung') }, 'kulkas', 0, `${t}/barang_dan ${b}`); } return { kal, label, pencerita: 'kulkas' }; }
  let c = 0; for (const t of Object.keys(B.TEMPAT)) { if (!B.rumahPencerita(nama).includes(t) && nama !== 'kulkas') continue; for (const id of B.bolehDi(t, nama)) {
    const X = B.BIDIKAN[id]; if (!X.benda && nama !== 'kulkas') continue; for (const n of X.orang[1] ? [...new Set([Math.max(1, X.orang[0]), X.orang[1]])] : [0]) for (let v = 0; v < 3; v++) {
      const q = { bidikan: id, tempat: t, waktu: 'siang', emosi: 'datar', jumlah: 2, jam: [3, 0], ...(X.barang ? { barang: ['kunci', 'piring', 'amplop'][c % 3] } : {}) }; if (n) { const L = PERAN[n] || PERAN[4]; salin(L[c % L.length]).forEach((o, i) => { q['abcde'[i]] = o; }); }
      if (id === 'kaki') q.a = O(v ? 'bapak' : 'adik', 'diam', 'netral'); if (id === 'penjaga_warung') q.a = O('warung', 'pinggang', 'curiga'); if (id === 'belanja_warung') delete q.b; c++; tambah(q, nama, v, `${t}/${id} v${v} ${['a', 'b', 'c', 'd', 'e'].map((h) => q[h] && `${q[h].siapa}:${q[h].gerak || ''}`).filter(Boolean).join(' ')}`); } } }
  return { kal, label, pencerita: nama };
}
(async () => {
  const k = await buka(); let total = 0; try { for (const nama of pilih.length ? pilih : [...B.PENCERITA, 'barang']) { const g = kelompok(nama); for (let a = 0; a < g.kal.length; a += 120) { // dipecah supaya halaman tidak terlalu berat
    const kal = g.kal.slice(a, a + 120), nas = { film: true, ...(g.pencerita === 'kulkas' ? {} : { pencerita: g.pencerita }), judul: 'x', judulSampul: 'x', hook: { teks: 'x' }, kalimat: kal }, p = await k.halaman(jadiStory(nas), { skala: 0.1 }), t = await p.evaluate(() => M3.periksaCerita(0.12)); (p.galat || []).slice(0, 3).forEach((x) => { salah++; console.log('GALAT', nama, x); }); await p.close();
    const h = await periksaPerabot(nas, { k }), nm = (i) => g.label[a + i - 1]; t.forEach((x) => { salah++; console.log('TEMBUS', nama, nm(+(/potongan (\d+)/.exec(x) || [])[1]), '|', x); }); h.gagal.forEach((x) => { salah++; console.log('PERABOT', nama, nm(x.potongan), '|', x.pesan); }); if (arg.includes('--peringatan')) h.peringatan.forEach((x) => console.log('  peringatan', nama, nm(x.potongan), '|', x.pesan)); total += kal.length; }
    console.log(`${nama}: ${g.kal.length} potongan`); } } finally { await k.tutup(); }
  console.log(`${total} potongan, ${salah} masalah`); process.exitCode = salah ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(1); });
