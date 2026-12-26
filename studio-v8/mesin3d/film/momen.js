'use strict';
/**
 * Studio v8 — mesin3d/film/momen.js (node): kerudung dan peci hanya pada momennya, ditulis per adegan.
 *   syuting: [{ "tempat": "ruangtamu", "dandan": "lebaran", "lakon": [...] }]
 * dandan: "lebaran" | "silaturahmi" | "tarawih" | "maaf". Ibu dan Nenek berkerudung, Bapak dan Kakek berpeci; Adik berpeci kecil hanya di "lebaran". Karin dan Kakak tetap seperti biasa.
 * Sehari-hari di rumah, termasuk sahur dan masak, tidak ditulis. Yang tidak ikut: "pakai": [] pada tokohnya. Dipanggil susun.js; tanpa `dandan` tidak ada yang berubah.
 */
const DASAR = { ibu: 'kerudung', nenek: 'kerudung', bapak: 'peci', kakek: 'peci' }, MOMEN = { lebaran: { ...DASAR, adik: 'peci' }, silaturahmi: DASAR, tarawih: DASAR, maaf: DASAR };
/** pakai boleh teks, daftar, atau { nama: warna } (sama dengan dandan.js) */
const daftar = (p) => (Array.isArray(p) ? p : p && typeof p === 'object' ? Object.entries(p).filter(([, v]) => v).map(([k, v]) => (v === true ? k : [k, v])) : p ? [p] : []), nama = (p) => (Array.isArray(p) ? p[0] : p), KEPALA = ['peci', 'kerudung', 'helm', 'tudung'];
function momen(a, tetapan = {}) {
  const M = MOMEN[a.dandan]; if (!M) throw new Error(`dandan tidak dikenal: ${a.dandan} (pilihan: ${Object.keys(MOMEN).join(', ')})`);
  for (const L of a.lakon || []) { const k = M[L.siapa], asli = L.pakai || (tetapan[L.siapa] || {}).pakai, ada = daftar(asli); if (!k || (Array.isArray(asli) && !asli.length) || ada.some((p) => KEPALA.includes(nama(p)))) continue; L.pakai = [...ada.filter((p) => nama(p) !== 'sendok'), k]; }
  delete a.dandan; return a;
}
module.exports = { momen, MOMEN };
