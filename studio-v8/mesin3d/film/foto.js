'use strict';
/**
 * Studio v8 — mesin3d/film/foto.js (node): bidikan "foto keluarga" siap pakai, semua tokoh utuh di layar tegak.
 *   syuting: [{ "tempat": "ruangtamu", "foto": 1, "lakon": [{ "siapa": "karin", "gerak": "maaf", "bicara": true }] }]
 * Yang ditulis di lakon tetap berlaku (gerak, emosi, baju, tempel); yang tidak ditulis ditambahkan sendiri. Letak, hadap, tempat duduk, dan kamera diisi di sini bila belum ada.
 *   foto: { orang: ["kakek","nenek","bapak","ibu","karin","adik"], gerak: "maaf", emosi: "senang", baju: "kondangan", di: [x, z], maju: 0.06 }
 *     orang : bawaan ketujuhnya (dengan kakak); maju = kamera mendekat sekian bagian selama potongan. Tidak ada pilihan lebih dekat: di layar tegak pasti ada yang terpotong; untuk muka satu orang pakai potongan biasa
 * Susunannya tiga baris: belakang berdiri, tengah Kakek dan Nenek di kursi, depan anak-anak. Dipanggil susun.js, jadi penguji dan mesin menerima angka biasa.
 */
const b3 = (v) => Math.round(v * 1000) / 1000;
/** titik tengah barisan tengah tiap tempat: [x, z, y lantai, pandangan naik sekian supaya tepi lantai tidak masuk gambar, jarak baris belakang] */
const PUSAT = { ruangtamu: [-0.42, 0.1, 0], teras: [-0.2, -0.24, 0], halaman: [0, 0.7, 0], nenek: [0.2, 1.9, 0], jalan: [0, 1.75, 0], warung: [0.35, 1.2, 0], pasar: [0, 0.9, 0], kamarbapak: [-0.14, 1.02, 0.014, 0.25, -0.54], kamar: [0, 0.5, 0, 0.06], dapur: [0.5, 0.45, 0] };
const BELAKANG = ['bapak', 'kakak', 'ibu', 'burt', 'warung', 'kurir', 'buguru'], TENGAH = ['kakek', 'nenek'], DEPAN = ['karin', 'adik', 'teman'];
function foto(a) {
  const o = typeof a.foto === 'object' ? a.foto : {}, lk = a.lakon || [], minta = o.orang || ['bapak', 'kakak', 'ibu', 'kakek', 'nenek', 'karin', 'adik'], P = PUSAT[a.tempat || 'dapur'] || [0, 0.5], [cx, cz] = o.di || P, cy = P[2] || 0;
  const baris = [BELAKANG, TENGAH, DEPAN].map((q) => q.filter((s) => minta.includes(s))), letak = [...(a.letak || [])], hasil = [];
  baris.forEach((q, j) => q.forEach((s, i) => {
    const n = q.length, jarak = j === 0 ? (n === 2 ? 1.24 : 0.73) : [0, 0.65, 0.46][j] /* orang tua mengapit Kakek dan Nenek, jadi mukanya tidak tertutup */, x = cx + (i - (n - 1) / 2) * jarak, z = cz + [P[4] || -0.62, 0, 0.62][j], L = lk.find((l) => l.siapa === s) || { siapa: s }, g = L.gerak || o.gerak, M = { emosi: o.emosi || 'senang', lihat: 'kamera', ...(o.baju ? { baju: o.baju } : {}), ...L };
    if (!L.di && !L.dari) { M.di = [b3(x), b3(z)]; M.hadap = M.hadap ?? 0; if (cy) M.y = M.y ?? cy; if (j === 1) { letak.push({ nama: 'kursi', di: [b3(x), b3(z)], y: cy, hadap: 0 }); if (g && g !== 'duduk') M.sambil = M.sambil || g; M.gerak = 'duduk'; M.tinggi = M.tinggi ?? 0.425; } else if (g) M.gerak = g; }
    hasil.push(M);
  }));
  const lain = lk.filter((l) => !hasil.some((h) => h.siapa === l.siapa)), lebar = baris[0].length > 2 ? 1 : 0, lihat = [b3(cx), b3(0.88 + (P[3] || 0)), b3(cz - 0.1)], dari = [b3(cx), 2.1, b3(cz + 4.5)], m = o.maju ?? 0.06;
  a.lakon = [...hasil, ...lain]; a.letak = letak; if (a.tempat === 'ruangtamu') a.tanpaMeja = a.tanpaMeja ?? 1;
  a.kam = a.kam || { dari, ke: dari.map((v, i) => b3(v + (lihat[i] - v) * m)), lihat, fov: 39 + lebar * 2 };
  delete a.foto; return a;
}
module.exports = { foto, PUSAT_FOTO: PUSAT };
