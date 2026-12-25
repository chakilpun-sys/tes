'use strict';
// Bobot jenis pembuka Satir (pipeline/hook.js), Gemini tiruan, tanpa jaringan: node uji-worker/hook.js     LAMA=<folder studio-v8 lain>: perintah ke penulis dibandingkan huruf per huruf
const path = require('path'), fs = require('fs'), assert = require('assert'), D = path.join(__dirname, '..'); let n = 0;
const ok = async (nama, f) => { try { await f(); n++; console.log('✅ ' + nama); } catch (e) { console.log('❌ ' + nama + ': ' + e.message.slice(0, 300)); process.exitCode = 1; } };
const KAL = ['Pintu kulkas kamu butuh waktu istirahat.', 'Isinya cuma kecap sisa dua tetes.', 'Lima menit kemudian kamu buka lagi.', 'Kamu berdiri melamun cari hawa dingin.', 'Mirip mengecek saldo tanggal tua.', 'Yang ditunggu tidak pernah datang.', 'Di rumahmu, siapa yang paling sering begini?', 'Soalnya,'];
/** Semua perintah yang dikirim ke Gemini untuk satu naskah, dan berapa angka acak yang terpakai. */
async function perintah(akar, setelan, topik, benih = 0.4) {
  const g = require(path.join(akar, 'pipeline/gemini.js')), N = path.join(akar, 'pipeline/naskah.js'), asli = g.buatTeks, acak = Math.random, minta = []; let pakai = 0; delete require.cache[require.resolve(N)];
  g.buatTeks = async (p) => { minta.push(p); return { model: 'tiruan', json: /Tulis 3 CALON/.test(p) ? { calon: [{ sudut: 'a', kalimat: KAL, kalimat_kirim: 5, skor_lucu: 8 }] } : { judul: 'Kulkas', judulSampul: 'Kulkas', caption: 'Kulkas (konten satir)', tagar: ['a'], suasana: 'upbeat_usil', kalimat: KAL.map((teks) => ({ teks, tekan: [], adegan: 'teks', arahan: { teksLayar: 'x' } })) } }; }; Math.random = () => { pakai++; return benih; };
  try { const h = await require(N).buatNaskah(topik, { profil: 'satir', targetKata: 65, ...setelan }, () => {}); return { minta, pakai, h }; } finally { g.buatTeks = asli; Math.random = acak; delete require.cache[require.resolve(N)]; }
}
const BERITA = { judul: 'Harga beras naik 12 persen', ringkas: 'Uji', cuplikan: ['Harga beras naik 12 persen'] }, KH = { judul: 'buka kulkas berkali-kali', keseharian: true };
(async () => {
  const W = fs.readFileSync(path.join(D, 'worker/worker.js'), 'utf8'), jenisHook = new Function(W.match(/^const jenisHook = .*$/m)[0] + ' return jenisHook;')(), { JENIS, arahHook } = require('../pipeline/hook');
  for (const [nama, t] of [['berita', BERITA], ['keseharian', KH]]) {
    const a = await perintah(D, {}, t);
    await ok(`${nama}: tanpa bobot, bobot 0, atau isian rusak = perintah dan angka acak sama persis`, async () => { for (const hook of [null, { jenis: 'kamu', bobot: 0 }, { jenis: 'karangan', bobot: 100 }, { jenis: 'toString', bobot: 100 }, { jenis: 'kamu' }, 'kamu']) { const b = await perintah(D, { hook }, t); assert.deepStrictEqual(b.minta, a.minta); assert.strictEqual(b.pakai, a.pakai); } assert.strictEqual(a.minta.length, 2); });
    if (process.env.LAMA) await ok(`${nama}: sama huruf per huruf dengan versi lama`, async () => { const L = await perintah(path.resolve(process.env.LAMA), {}, t); assert.deepStrictEqual(a.minta, L.minta); assert.strictEqual(a.pakai, L.pakai); });
    await ok(`${nama}: bobot 50, kena undian: penulis dan editor sama-sama diberi tahu, lainnya tidak berubah`, async () => { const b = await perintah(D, { hook: { jenis: 'kamu', bobot: 50 } }, t, 0.4), polos = b.minta.map((x) => x.replace(` Untuk video ini kalimat 1 di ketiga naskah berbentuk: ${JENIS.kamu}.`, '').replace(` dan tetap berbentuk: ${JENIS.kamu}`, '')); assert(b.minta.every((x) => x.includes(JENIS.kamu))); assert.deepStrictEqual(polos, a.minta); assert.strictEqual(b.minta.length, 2); });
    await ok(`${nama}: bobot 50, tidak kena undian: perintah tetap yang lama`, async () => { const x = await perintah(D, {}, t, 0.7), b = await perintah(D, { hook: { jenis: 'kamu', bobot: 50 } }, t, 0.7); assert.deepStrictEqual(b.minta, x.minta); });
  }
  await ok('bobot 50 mengenai kira-kira separuh video', () => { let k = 0; for (let i = 0; i < 1000; i++) if (arahHook({ hook: { jenis: 'angka', bobot: 50 } }, () => i / 1000)) k++; assert.strictEqual(k, 500); });
  await ok('jenis pembuka dikenali dari kalimat pertama', () => { for (const [t, h] of [['Pintu kulkas kamu butuh waktu istirahat.', 'kamu'], ['Dompetmu ikut antre juga.', 'kamu'], ['Bersatu itu gampang, bagi nastarnya yang susah.', 'nyata'], ['Tiga kali isi galon, tiga kali lupa.', 'angka'], ['Harga beras naik 12 persen.', 'angka'], ['Siapa yang belum mudik?', 'tanya'], ['', '']]) assert.strictEqual(jenisHook(t), h, t); });
  await ok('kata berakhiran -mu yang bukan sapaan tidak salah dikenali', () => { for (const t of ['Tamu datang, toples kosong.', 'Jamu pahit kalah sama harga beras.', 'Ilmu parkir paling laku di minimarket.', 'Semua orang bertemu di antrean.']) assert.strictEqual(jenisHook(t), 'nyata', t); });
  await ok('semua jenis yang bisa didorong Worker punya perintahnya', () => { const L = W.match(/for \(const h of \[([^\]]+)\]\) \/\* 'tanya' tidak didorong/)[1].match(/\w+/g); assert.deepStrictEqual(L.sort(), Object.keys(JENIS).sort()); });
  console.log(`${n} uji lolos`);
})();
