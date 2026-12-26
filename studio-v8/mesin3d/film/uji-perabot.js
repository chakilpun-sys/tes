'use strict';
/**
 * Studio v8 — mesin3d/film/uji-perabot.js: menguji pemeriksanya sendiri (tanpa suara, tanpa kuota).
 * node mesin3d/film/uji-perabot.js [folder gambar]
 *   1. contoh buruk yang disengaja (orang di dalam sofa, kaki tenggelam, kamera dalam kulkas, dua orang bertumpuk, ...) : semuanya harus tertangkap
 *   2. contoh baik (jubah di sofa, berjalan, berlari, berjinjit, muka di atas subtitle) : tidak boleh ada catatan apa pun
 *   3. semua tempat duduk/rebah/bersila/berdiri yang disediakan tiap tempat, untuk semua tokoh : tidak boleh ada yang salah tuduh. Tempat baru ikut teruji sendiri.
 */
const fs = require('fs'), path = require('path'), { buka } = require('../render3d'), P = require('./periksa-perabot'), { foto, PUSAT_FOTO } = require('./foto');
const KAM = { dari: [0, 1.4, 3.6], lihat: [0, 0.8, -0.5], fov: 40 }, S = (siapa, di, o = {}) => ({ siapa, di, emosi: 'netral', ...o });
/** [nama, potongan, harus: { jenis, siapa?, benda? }] */
const BURUK = [
  ['orang berdiri di dalam sofa', { tempat: 'ruangtamu', kam: KAM, lakon: [S('bapak', [-0.55, -1.32])] }, { jenis: 'perabot', siapa: 'bapak', benda: /sofa/ }],
  ['orang di dalam sofa sampai pinggang, duduk terlalu ke belakang', { tempat: 'ruangtamu', kam: KAM, lakon: [S('ibu', [-0.55, -1.62], { gerak: 'duduk' })] }, { jenis: 'perabot', siapa: 'ibu', benda: /sofa|dinding/ }],
  ['kaki tenggelam di lantai', { tempat: 'kamar', kam: KAM, lakon: [S('ibu', [0, 0.5], { y: -0.1 })] }, { jenis: 'perabot', siapa: 'ibu', benda: /lantai/ }],
  ['kaki tenggelam 4 cm', { tempat: 'kamar', kam: KAM, lakon: [S('kakak', [0, 0.5], { y: -0.045 })] }, { jenis: 'perabot', siapa: 'kakak', benda: /lantai/ }],
  ['orang melayang', { tempat: 'kamar', kam: KAM, lakon: [S('bapak', [0, 0.5], { y: 0.15 })] }, { jenis: 'melayang', siapa: 'bapak' }],
  ['duduk di udara', { tempat: 'halaman', kam: KAM, lakon: [S('bapak', [-0.6, 0.9], { gerak: 'duduk' })] }, { jenis: 'melayang', siapa: 'bapak' }],
  ['tidur di udara', { tempat: 'kamar', kam: KAM, lakon: [S('adik', [0, 0.8], { gerak: 'rebah', y: 0.42, emosi: 'tidur' })] }, { jenis: 'melayang', siapa: 'adik' }],
  ['dua orang bertumpuk', { tempat: 'kamar', kam: KAM, lakon: [S('ibu', [0, 0.4]), S('bapak', [0.12, 0.42])] }, { jenis: 'orang' }],
  ['berjalan menembus orang lain', { tempat: 'kamar', kam: KAM, lakon: [S('ibu', [0, 0.5]), { siapa: 'bapak', dari: [-1, 0.5], ke: [1, 0.5], jalan: [0, 1.8], hadap: 90, emosi: 'netral' }] }, { jenis: 'orang' }],
  ['berjalan menembus meja makan', { tempat: 'dapur', kam: { dari: [0.7, 1.7, 1.9], lihat: [-1, 0.6, 0.3], fov: 46 }, lakon: [{ siapa: 'ibu', dari: [-1.9, 0.45], ke: [0.2, 0.45], jalan: [0, 1.8], hadap: 90, emosi: 'netral' }] }, { jenis: 'perabot', siapa: 'ibu' }],
  ['orang di dalam kulkas', { tempat: 'dapur', kam: { ...KAM, dari: [0.9, 1.3, 1.6], lihat: [1.1, 0.9, -1.2] }, lakon: [S('ibu', [1.2, -1.15])] }, { jenis: 'perabot', siapa: 'ibu', benda: /kulkas/ }],
  ['orang menembus dinding samping', { tempat: 'kamar', kam: KAM, lakon: [S('bapak', [2.2, 0.6])] }, { jenis: 'perabot|tak-tampak', siapa: 'bapak' }],
  ['orang di dalam motor', { tempat: 'teras', kam: { ...KAM, dari: [1.2, 1.3, 2.6], lihat: [1.7, 0.6, -0.4] }, lakon: [S('kakak', [1.75, -0.45])] }, { jenis: 'perabot', siapa: 'kakak', benda: /motor/ }],
  ['orang berdiri di dalam bangku kelas', { tempat: 'kelas', kam: { dari: [1.5, 1.7, 1.5], lihat: [0.05, 0.5, 0.1], fov: 36 }, lakon: [S('karin', [0.05, 0.2])] }, { jenis: 'perabot', siapa: 'karin' }],
  ['kucing di dalam meja/sofa', { tempat: 'ruangtamu', kam: KAM, lakon: [S('kucing', [-0.55, -1.3], { y: 0.2 })] }, { jenis: 'perabot', siapa: 'kucing' }],
  ['kucing di dalam badan orang', { tempat: 'kamar', kam: KAM, lakon: [S('kucing', [0.05, 0.55]), S('ibu', [0, 0.5])] }, { jenis: 'orang' }],
  ['bola mengapung', { tempat: 'kamar', kam: KAM, lakon: [], letak: [{ nama: 'bola', di: [0, 0.6], y: 0.5 }] }, { jenis: 'melayang', siapa: 'bola' }],
  ['bola setengah tenggelam di lantai', { tempat: 'kamar', kam: KAM, lakon: [], letak: [{ nama: 'bola', di: [0, 0.6], y: -0.1 }] }, { jenis: 'letak', siapa: 'bola' }],
  ['boneka di dalam sofa', { tempat: 'ruangtamu', kam: KAM, lakon: [], letak: [{ nama: 'boneka', di: [-0.55, -1.1], y: 0.3 }] }, { jenis: 'letak', siapa: 'boneka' }],
  ['kamera di dalam kulkas tertutup', { tempat: 'dapur', kam: { dari: [1.22, 1.0, -1.35], lihat: [1.22, 0.9, 1], fov: 50 }, lakon: [S('bapak', [1.0, 0.4])] }, { jenis: 'kamera' }],
  ['kamera di dalam sofa', { tempat: 'ruangtamu', kam: { dari: [-0.55, 0.32, -1.3], lihat: [0, 0.8, 1], fov: 50 }, lakon: [S('bapak', [0, 0.9], { hadap: 200 })] }, { jenis: 'kamera' }],
  ['kamera di dalam kepala orang', { tempat: 'kamar', kam: { dari: [0, 1.2, 0.5], lihat: [0, 1.1, -1], fov: 45 }, lakon: [S('ibu', [0, 0.5]), S('bapak', [0.3, -0.6])] }, { jenis: 'kamera' }],
  ['tokoh di luar bingkai', { tempat: 'kamar', kam: { ...KAM, lihat: [0, 0.8, -0.5] }, lakon: [S('ibu', [0, 0.4]), S('bapak', [0.6, 5.2])] }, { jenis: 'tak-tampak', siapa: 'bapak' }],
  ['yang bicara mukanya terpotong tepi gambar', { tempat: 'kamar', kam: { dari: [0, 0.5, 2.4], lihat: [0, 0.35, 0], fov: 26 }, lakon: [S('bapak', [0, 0.4], { bicara: true })] }, { jenis: 'muka', siapa: 'bapak' }],
  ['yang bicara mukanya tertutup orang lain', { tempat: 'kamar', kam: { dari: [0, 1.25, 2.6], lihat: [0, 1.0, 0], fov: 30 }, lakon: [S('ibu', [0, -0.4], { bicara: true }), S('bapak', [0, 0.9], { hadap: 180 })] }, { jenis: 'muka', siapa: 'ibu' }],
  ['kamera anak: lebih rendah dari pinggang', { tempat: 'kamar', kam: { dari: [0, 0.22, 1.9], lihat: [0, 0.5, 0.3], fov: 40 }, lakon: [S('karin', [0, 0.4])] }, { jenis: 'aturan-anak', siapa: 'karin' }],
  ['kamera anak: jongkok dari samping belakang', { tempat: 'kamar', kam: { dari: [0.4, 0.8, 2.2], lihat: [0, 0.3, 0.3], fov: 34 }, lakon: [S('karin', [0, 0.4], { gerak: 'jongkok', hadap: 170 })] }, { jenis: 'aturan-anak', siapa: 'karin' }],
  ['kamera anak: duduk dari bawah lutut', { tempat: 'kamar', kam: { dari: [0.5, 0.25, -0.5], lihat: [-1.1, 0.5, -0.6], fov: 40 }, lakon: [S('karin', [-1.18, -0.6], { gerak: 'duduk', hadap: 90 })] }, { jenis: 'aturan-anak', siapa: 'karin' }],
  ['kamera anak: adik (celana) dari bawah kaki', { tempat: 'kamar', kam: { dari: [0, 0.08, 1.5], lihat: [0, 0.6, 0.3], fov: 50 }, lakon: [S('adik', [0, 0.4])] }, { jenis: 'aturan-anak', siapa: 'adik' }],
  ['kalimat menyebut Kakek, gambarnya cuma Nenek', { tempat: 'kamar', sebut: 'Terus Kakek menunduk paling lama.', kam: { dari: [-0.5, 1.25, 2.4], lihat: [-0.5, 0.95, 0.4], fov: 26 }, lakon: [S('nenek', [-0.5, 0.4], { lihat: 'kakek' }), S('kakek', [1.2, 0.4])] }, { jenis: 'sebut', siapa: 'kakek' }],
  // yang hanya menjadi peringatan
  ['jubah menembus alas kursi kelas', { tempat: 'kelas', kam: { dari: [1.1, 1.1, 2.1], lihat: [0.05, 0.6, 0.55], fov: 34 }, lakon: [S('adik', [0.05, 0.55], { hadap: 180, gerak: 'duduk', tinggi: 0.36 })] }, { ringan: true, jenis: 'kain', siapa: 'adik' }],
  ['jubah masuk ke pintu kulkas', { tempat: 'dapur', kam: { dari: [0.2, 1, 1.4], lihat: [0.7, 0.6, -0.8], fov: 38 }, lakon: [S('adik', [0.95, -0.8])] }, { ringan: true, jenis: 'kain', siapa: 'adik', benda: /kulkas/ }],
  ['kuncir masuk ke sisi kulkas', { tempat: 'dapur', kam: { dari: [0.4, 1.1, 1.4], lihat: [0.8, 0.8, -0.9], fov: 34 }, lakon: [S('karin', [0.6, -0.93])] }, { ringan: true, jenis: 'kain', siapa: 'karin', benda: /kulkas/ }],
  ['mulut yang berucap tertutup subtitle', { tempat: 'kamar', ucap: 'Mukaku ketutup tulisan', kam: { dari: [0, 1.1, 1.7], lihat: [0, 0.96, 0.4], fov: 36 }, lakon: [S('karin', [0, 0.4], { bicara: true })] }, { ringan: true, jenis: 'tulisan', siapa: 'karin', benda: /subtitle/ }],
  ['muka yang berucap tertutup kertas judul', { tempat: 'kamar', hook: 'JUDULNYA MENUTUPI\nMUKA YANG BICARA', kam: { dari: [0, 0.9, 1.7], lihat: [0, 0.55, 0.4], fov: 38 }, lakon: [S('karin', [0, 0.4], { bicara: true })] }, { ringan: true, jenis: 'tulisan', siapa: 'karin', benda: /judul/ }]
];
/** yang wajar dan tidak boleh diperingatkan */
const BAIK = [
  ['yang disebut kalimat kelihatan; nama pemilik barang tidak dihitung', { tempat: 'kamar', sebut: 'Kakek menunduk. Kancing Bapak copot.', kam: { dari: [0, 1.25, 3.2], lihat: [0, 0.9, 0.4], fov: 34 }, lakon: [S('kakek', [0, 0.4])] }],
  /* foto keluarga siap pakai: tujuh orang, tiap tempat, berbaju biasa sambil minta maaf dan berbaju Lebaran */
  ...Object.keys(PUSAT_FOTO).flatMap((t) => [['foto maaf ' + t, foto({ tempat: t, foto: { gerak: 'maaf' } })], ['foto lebaran ' + t, foto({ tempat: t, foto: 1, keadaan: ['lebaran'] })]]),
  ['jubah di sofa', { tempat: 'ruangtamu', kam: { dari: [1.4, 1.2, 0.9], lihat: [-0.4, 0.6, -1.2], fov: 34 }, lakon: [S('adik', [-0.13, -1.2], { gerak: 'duduk', tinggi: 0.42 })] }],
  ['adik berjalan', { tempat: 'kamar', kam: { dari: [1.4, 1.2, 2.9], lihat: [0, 0.5, 0.3], fov: 34 }, lakon: [{ siapa: 'adik', dari: [-0.4, 0.4], ke: [0.4, 0.4], jalan: [0, 2], hadap: 90, emosi: 'netral' }] }],
  ['karin berlari', { tempat: 'kamar', kam: { dari: [1.4, 1.2, 2.9], lihat: [0, 0.6, 0.3], fov: 38 }, lakon: [{ siapa: 'karin', dari: [-0.7, 0.4], ke: [0.7, 0.4], jalan: [0, 2], gerak: 'lari', hadap: 90, emosi: 'senang' }] }],
  ['bapak berjinjit', { tempat: 'kamar', kam: { dari: [1.4, 1.2, 2.9], lihat: [0, 0.8, 0.3], fov: 42 }, lakon: [{ siapa: 'bapak', dari: [-0.4, 0.4], ke: [0.4, 0.4], jalan: [0, 2], jinjit: true, hadap: 90, emosi: 'licik' }] }],
  ['muka berucap di atas subtitle', { tempat: 'kamar', ucap: 'Mukaku kelihatan', kam: { dari: [0, 1, 1.9], lihat: [0, 0.72, 0.4], fov: 36 }, lakon: [S('karin', [0, 0.4], { bicara: true })] }],
  // dua potongan berurutan: bak tanam membangun ulang isinya saat ukurannya berganti (26 Des: brokoli di atasnya dituduh melayang)
  ['brokoli di bak tanam lebar', { tempat: 'halaman', kam: { dari: [0.3, 1.1, 3.9], lihat: [0.5, 0.58, 1], fov: 36 }, lakon: [], letak: [{ nama: 'bak_tanam', di: [1.12, 1], lebar: 1.5 }, { nama: 'brokoli_rimbun', di: [1.12, 1], y: 0.185, besar: 4.9 }] }],
  ['brokoli di bak tanam sesudah ganti ukuran', { tempat: 'halaman', kam: { dari: [0.3, 1.1, 3.9], lihat: [-0.3, 0.58, 1], fov: 36 }, lakon: [], letak: [{ nama: 'bak_tanam', di: [-0.3, 1], lebar: 0.72 }, { nama: 'brokoli_rimbun', di: [-0.3, 1], y: 0.185, besar: 4.9 }] }]
];
/** ganti kerudung, peci, atau baju di tengah adegan (tembus-sebut.js, tanpa gambar): [nama, potongan, kalimat, harapan "gagal" | "peringatan" | ""] */
const { momen } = require('./momen'), IB = (o) => ({ siapa: 'ibu', ...o }), RT = (o, L) => ({ tempat: 'ruangtamu', ...o, lakon: [L] });
const DANDANAN = [
  ['kerudung lepas di tengah adegan', [RT({}, IB({ pakai: ['kerudung'] })), RT({}, IB({}))], ['Ibu duduk.', 'Ibu berdiri.'], 'gagal'],
  ['peci muncul di potongan kedua kalimat yang sama', [RT({}, { siapa: 'bapak' }), RT({ _k: 0 }, { siapa: 'bapak', pakai: 'peci' })], ['Bapak menunggu.'], 'gagal'],
  ['dandan lebaran hanya ditulis di satu potongan', [momen(RT({ dandan: 'lebaran' }, { siapa: 'nenek' })), RT({}, { siapa: 'nenek' })], ['Nenek datang.', 'Nenek duduk.'], 'gagal'],
  ['baju berganti di tengah adegan', [RT({}, IB({ baju: 'kondangan' })), RT({}, IB({}))], ['Ibu duduk.', 'Ibu berdiri.'], 'peringatan'],
  ['sudah lain waktu', [RT({}, IB({ pakai: ['kerudung'] })), RT({}, IB({}))], ['Ibu duduk.', 'Besoknya, Ibu di rumah.'], ''],
  ['sudah lain tempat', [RT({}, IB({ pakai: ['kerudung'] })), RT({ tempat: 'dapur' }, IB({}))], ['Ibu pulang.', 'Terus Ibu ke dapur.'], ''],
  ['ditandai adegan baru', [RT({}, IB({ pakai: ['kerudung'] })), RT({ adeganBaru: 1 }, IB({}))], ['Ibu duduk.', 'Ibu berdiri.'], ''],
  ['tetap sama selama adegan', [RT({ dandan: 'maaf' }, IB({})), RT({ dandan: 'maaf' }, IB({}))].map((a) => momen(a)), ['Ibu duduk.', 'Ibu berdiri.'], '']
];
async function ujiDandanan() { const { periksaDandanan } = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(__dirname, 'tembus-sebut.js'), 'utf8'))); let salah = 0; for (const [nama, sy, kal, mau] of DANDANAN) { const r = periksaDandanan({ syuting: sy.map((a, i) => ({ _k: i, ...a })), kalimat: kal.map((teks) => ({ teks })) }), dapat = r.gagal.length ? 'gagal' : r.peringatan.length ? 'peringatan' : ''; if (dapat !== mau) { salah++; console.log(`DANDANAN SALAH: ${nama}: "${dapat}", seharusnya "${mau}"`); } } console.log(`${DANDANAN.length} contoh dandanan, ${salah} salah`); return salah; }
(async () => {
  const k = await buka(); let salah = await ujiDandanan(); const isi = (daftar) => ({ versi: 'film-1', mesin: 'film', durasi: daftar.length * 2, kalimat: [], hook: null, amplop: Array(daftar.length * 60 + 60).fill(0.4), amplopFps: 30, efekSuara: [], syuting: daftar.map((a, i) => ({ ...JSON.parse(JSON.stringify(a)), adeganBaru: 1 /* tiap contoh berdiri sendiri */, mulai: i * 2, selesai: i * 2 + 2, _k: i })) }), tulis = (s, daftar) => { /* subtitle per contoh; kertas judul ditahan sepanjang cerita uji */ const h = daftar.find((a) => a.hook); if (h) s.hook = { teks: h.hook, sampai: 9999 }; s.kalimat = daftar.map((a, i) => ({ teks: a.sebut || '', siapa: a.ucap ? a.lakon[0].siapa : '', kata: (a.ucap || '').split(' ').filter(Boolean).map((w, j) => ({ w, mulai: i * 2 + 0.1 + j * 0.4, selesai: i * 2 + 0.5 + j * 0.4 })) })); return s; };
  try {
    const story = tulis(isi(BURUK.map((b) => b[1])), BURUK.map((b) => b[1])), p = await k.halaman(story, { skala: 0.25 }), r = await P.periksaHalaman(p), lolos = [];
    BURUK.forEach(([nama, , h], i) => { const g = (h.ringan ? r.peringatan : r.gagal).filter((x) => x.potongan === i + 1), c = g.find((x) => h.jenis.split('|').includes(x.jenis) && (!h.siapa || x.siapa === h.siapa) && (!h.benda || h.benda.test(x.benda))); if (c) console.log(`  tertangkap: ${nama} -> ${c.pesan}`); else { salah++; lolos.push(i); console.log(`LOLOS (SALAH): ${nama}; yang tercatat: ${[...g, ...r.peringatan.filter((x) => x.potongan === i + 1)].map((x) => `[${x.jenis}] ${x.pesan}`).join(' | ') || 'tidak ada'}`); } });
    if (process.argv[2]) { fs.mkdirSync(process.argv[2], { recursive: true }); for (let i = 0; i < BURUK.length; i++) { const d = await p.evaluate((t) => M3.gambar(t, { tanpaTeks: true }) && M3.gambar(t).toDataURL('image/jpeg', 0.8), i * 2 + 1); fs.writeFileSync(path.join(process.argv[2], `buruk-${String(i + 1).padStart(2, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64')); } }
    { const s1 = tulis(isi(BAIK.map((b) => b[1])), BAIK.map((b) => b[1])); await p.evaluate((s) => { window.__s = s; M3.ganti(s); }, s1); const r1 = await P.periksaHalaman(p), n1 = [...r1.gagal, ...r1.peringatan]; n1.forEach((x) => { salah++; console.log(`SALAH TUDUH: ${BAIK[x.potongan - 1][0]}: ${x.pesan}`); }); console.log(`${BAIK.length} contoh baik, ${n1.length} dituduh`); }
    // posisi yang disediakan tempat: semua tokoh dan baju
    const daftar = await p.evaluate(() => { const D = [], N = M3.NAMA; for (const t of N.tempat) { M3.ganti({ ...window.__s, syuting: [{ tempat: t, mulai: 0, selesai: 2, kam: { dari: [0, 1.4, 3.6], lihat: [0, 0.8, -0.5], fov: 40 }, lakon: [] }] }); M3.gambar(0.1, { hanyaPose: true }); const H = M3.dalam().ruang[t].h; for (const [jenis, gerak] of [['duduk', 'duduk'], ['rebah', 'rebah'], ['bersila', 'bersila'], ['berdiri', undefined]]) (H[jenis] || []).forEach((q, i) => { for (const o of N.tokoh) D.push([`${t} ${jenis} ke-${i + 1} ${o}`, { tempat: t, kam: { dari: [q[0] * 0.5, 1.7, q[1] + 3], lihat: [q[0], 0.6, q[1]], fov: 40 }, lakon: [{ siapa: o, di: [q[0], q[1]], hadap: q[2] || 0, gerak, emosi: 'netral', ...(q[3] != null ? (jenis === 'duduk' ? { tinggi: q[3] } : { y: q[3] }) : {}) }] }]); }); } return D; });
    const s2 = isi(daftar.map((d) => d[1])); await p.evaluate((s) => { window.__s = s; M3.ganti(s); }, s2); const r2 = await P.periksaHalaman(p, { langkah: 0.65 }), ub = r2.gagal.filter((x) => ['perabot', 'melayang', 'orang'].includes(x.jenis)); const kel = {}; ub.forEach((x) => { const n = daftar[x.potongan - 1][0]; (kel[n] = kel[n] || []).push(x.pesan); });
    Object.entries(kel).forEach(([n, x]) => console.log(`  posisi: ${n}: ${x.join(' | ')}`)); console.log(`${BURUK.length} contoh buruk, ${salah} lolos; ${daftar.length} posisi bawaan tempat, ${Object.keys(kel).length} dituduh menembus/melayang; ${(r.ukur.detik + r2.ukur.detik).toFixed(1)} dtk`); if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify({ s2, gagal: r2.gagal, peringatan: r2.peringatan, daftar: daftar.map((d) => d[0]) }));
    (p.galat || []).forEach((g) => { salah++; console.log('GALAT ' + g); }); salah += Object.keys(kel).length;
  } finally { await k.tutup(); }
  process.exitCode = salah ? 1 : 0;
})().catch((e) => { console.error(e); process.exit(2); });
