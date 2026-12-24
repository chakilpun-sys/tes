/**
 * Studio v8 — mesin3d/film/tamu.js (modul browser)
 * Tokoh tamu (nenek, kakek, Bu RT, bu guru, penjaga warung, kurir, teman) dan baju ganti keluarga.
 * Tamu dibangun dari ukuran keluarga, jadi semua gerak dan emosi langsung bisa dipakai.
 */
import { kain, tekstur } from './bahan.js';
const kaos = (dasar, f) => tekstur(1024, 512, (q) => { q.fillStyle = dasar; q.fillRect(0, 0, 1024, 512); f(q); });
const polos = (c, f) => () => kain('', { map: kaos(c, f || (() => {})) });
const kancing = (q, c, x = 512) => { q.fillStyle = 'rgba(0,0,0,.14)'; q.fillRect(x - 2, 0, 4, 512); q.fillStyle = c; for (let i = 0; i < 6; i++) { q.beginPath(); q.arc(x + 16, 60 + i * 74, 8, 0, 7); q.fill(); } };
const kotakSarung = (q, y0, a, b, c) => { q.fillStyle = a; q.fillRect(0, y0, 1024, 512 - y0); q.globalAlpha = 0.45; for (let i = 0; i < 16; i++) { q.fillStyle = b; q.fillRect(i * 64, y0, 26, 512 - y0); } for (let y = y0 + 8; y < 512; y += 58) { q.fillStyle = b; q.fillRect(0, y, 1024, 22); q.fillStyle = c; q.fillRect(0, y + 34, 1024, 6); } q.globalAlpha = 1; for (let i = 0; i < 16; i++) { q.fillStyle = c; q.globalAlpha = 0.5; q.fillRect(i * 64 + 42, y0, 6, 512 - y0); } q.globalAlpha = 1; };
const batik = (dasar, a, b) => kaos(dasar, (q) => { for (let j = 0; j < 7; j++) for (let i = 0; i < 14; i++) { const x = i * 73 + (j % 2) * 36 + 20, y = j * 73 + 40; q.strokeStyle = a; q.lineWidth = 6; q.beginPath(); q.arc(x, y, 22, 0, 7); q.stroke(); q.fillStyle = b; for (let k = 0; k < 4; k++) { q.beginPath(); q.ellipse(x + Math.cos(k * 1.571) * 11, y + Math.sin(k * 1.571) * 11, 8, 5, k * 1.571, 0, 7); q.fill(); } } });
const bintang = (dasar, c) => kaos(dasar, (q) => { q.fillStyle = c; for (let i = 0; i < 44; i++) { const x = (i % 11) * 93 + (Math.floor(i / 11) % 2) * 46 + 20, y = 60 + Math.floor(i / 11) * 122, r = 17; q.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5; q.lineTo(x + Math.cos(a) * (k % 2 ? r * 0.45 : r), y + Math.sin(a) * (k % 2 ? r * 0.45 : r)); } q.fill(); } });

/** sarung/rok di bawah badan laki-laki: pinggang ke betis */
const SARUNG = [[0.308, -0.44], [0.304, -0.41], [0.292, -0.22], [0.262, -0.06], [0.246, 0.02]];

export function lengkapi(KEL) {
  const { bapak, ibu, adik } = KEL, m = (a, b) => ({ ...a, ...b, muka: { ...a.muka, ...(b.muka || {}) } });
  const badanSarung = [...SARUNG, ...bapak.badan.slice(2)];
  KEL.kakek = m(bapak, { skala: 0.95, kaki: [0.265, 0.265, 0.066], kulit: '#C48F66', telapak: '#DCAA82', badan: badanSarung, celana: null, dalamRok: '#3A2A22', perut: [0.045, 0.09, 0.14], baju: polos('#F4F1E8', (q) => { kancing(q, '#C9B98A'); kotakSarung(q, 268, '#6B3A4A', '#2F4A66', '#E8C88A'); }), warnaLengan: '#F4F1E8', lenganPanjang: 1, peci: '#1E1E24', rambutWarna: '#D9D4CC', fase: 5.2, muka: { alis: { warna: '#D9D4CC', tebal: 0.015, panjang: 0.095, naik: -0.2 }, kumis: { warna: '#E3DED6', lebar: 0.082, y: -0.078, tebal: 0.021 } } });
  KEL.nenek = m(ibu, { skala: 0.93, kulit: '#D09B72', telapak: '#E3B48C', baju: () => kain('', { map: batik('#7A4A32', '#D9A85A', '#F1DDB4') }), dalamRok: '#3A2016', warnaLengan: '#7A4A32', lenganPanjang: 1, rambutWarna: '#CFCAC4', anting: 1, kacamata: '#6B3A22', fase: 5.9, muka: { alis: { warna: '#BDB6AE', tebal: 0.009, panjang: 0.092, naik: 0.12 }, bibir: '#A8564A' } });
  KEL.burt = m(ibu, { kulit: '#D8A077', baju: polos('#8E5FB0', (q) => { q.fillStyle = '#F3DDF5'; for (let i = 0; i < 90; i++) { q.beginPath(); q.arc((i % 15) * 70 + (Math.floor(i / 15) % 2) * 35, 40 + Math.floor(i / 15) * 84, 9, 0, 7); q.fill(); } }), dalamRok: '#4A2E60', warnaLengan: '#8E5FB0', lenganPanjang: 1, anting: 0, hijab: '#F2B84B', fase: 6.4, muka: { alis: { warna: '#2A1510', tebal: 0.0085, panjang: 0.1, naik: 0.25 }, bibir: '#C2304A', pipi: [0.12, -0.06, 0.04] } });
  KEL.buguru = m(ibu, { baju: () => kain('', { map: batik('#2F6F7E', '#F0C36A', '#FFF1D2') }), dalamRok: '#183C46', warnaLengan: '#2F6F7E', lenganPanjang: 1, anting: 0, hijab: '#F1E6D2', fase: 7.1, muka: { alis: { warna: '#2A1510', tebal: 0.0085, panjang: 0.092, naik: 0.1 }, bibir: '#B9504A', pipi: [0.12, -0.06, 0.04] } });
  KEL.warung = m(ibu, { kulit: '#C98F66', telapak: '#DDAA82', baju: polos('#F0A33A', (q) => { q.fillStyle = '#FFF6E2'; q.fillRect(330, 180, 364, 332); q.fillStyle = '#D8452F'; q.fillRect(330, 180, 364, 14); q.fillRect(400, 330, 224, 8); q.fillRect(0, 262, 1024, 16); }), dalamRok: '#7A4A12', warnaLengan: '#F0A33A', rambutGaya: 'ikal', fase: 7.7 });
  KEL.kurir = m(bapak, { panggul: 0.62, badan: [[0.19, -0.07], [0.2, 0], [0.2, 0.1], [0.2, 0.2], [0.188, 0.33], [0.155, 0.42], [0.1, 0.475], [0.062, 0.5]], perut: null, kulit: '#C28A60', telapak: '#D9A67E', baju: polos('#E8702A', (q) => { q.fillStyle = '#2B2F3A'; q.fillRect(0, 300, 1024, 60); q.fillStyle = '#F4F0E6'; q.fillRect(0, 290, 1024, 10); kancing(q, '#F4F0E6'); q.textAlign = 'center'; q.fillStyle = '#FFFFFF'; q.font = '900 46px "Archivo Black"'; q.fillText('PAKET', 400, 220); }), warnaLengan: '#E8702A', lenganPanjang: 1, celana: '#2F3442', bentukCelana: 'panjang', helm: '#E8702A', fase: 8.3, muka: { kumis: null, alis: { warna: '#2B1A12', tebal: 0.012, panjang: 0.092 }, my: -0.115 } });
  KEL.teman = m(adik, { skala: 0.93, kulit: '#C98F66', telapak: '#DDAA82', jubah: null, baju: polos('#3E7FC2', (q) => { q.fillStyle = '#FFD84D'; q.fillRect(0, 210, 1024, 70); q.textAlign = 'center'; q.fillStyle = '#1F4A7A'; q.font = '900 60px "Archivo Black"'; q.fillText('7', 512, 266); }), warnaLengan: '#3E7FC2', celana: '#6B4A34', kacamata: '#2B2F3A', rambutGaya: 'mangkuk', fase: 9.0 });
  for (const k of ['kakek', 'nenek', 'burt', 'buguru', 'warung', 'kurir', 'teman']) KEL[k].tamu = 1;
  return KEL;
}

/** baju ganti: L.baju = nama. Tanpa L.baju = baju merek (yang selalu dikenali penonton) */
export const KOSTUM = {
  karin: {
    sekolah: { baju: polos('#FFFDF6', (q) => { q.fillStyle = '#D8322E'; q.fillRect(0, 262, 1024, 250); for (const x of [452, 552]) q.fillRect(x, 0, 24, 270); q.fillStyle = '#A8201E'; for (let i = 0; i < 26; i++) q.fillRect(i * 40, 300, 5, 212); q.fillStyle = '#FFD84D'; q.fillRect(0, 258, 1024, 12); }), warnaLengan: '#FFFDF6', dalamRok: '#7A1614' },
    tidur: { badan: [[0.15, -0.06], [0.158, 0], [0.156, 0.08], [0.148, 0.18], [0.125, 0.26], [0.086, 0.31], [0.05, 0.335]], baju: () => kain('', { map: bintang('#B9A5E8', '#FFF6D0') }), warnaLengan: '#B9A5E8', lenganPanjang: 1, celana: '#B9A5E8', bentukCelana: 'panjang' },
    hujan: { baju: polos('#FFD23F', (q) => { kancing(q, '#E8702A'); q.fillStyle = 'rgba(255,255,255,.4)'; q.fillRect(0, 440, 1024, 12); }), warnaLengan: '#FFD23F', lenganPanjang: 1, dalamRok: '#B58A12' }
  },
  adik: { tidur: { baju: () => kain('', { map: bintang('#7FB4E0', '#FFFFFF') }), warnaLengan: '#7FB4E0', lenganPanjang: 1, celana: '#7FB4E0', bentukCelana: 'panjang', jubah: null } },
  bapak: {
    sarung: { badan: null, kaki: [0.265, 0.265, 0.066], baju: polos('#FBF8F2', (q) => { q.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 50; i++) q.fillRect(i * 21, 0, 3, 250); kotakSarung(q, 262, '#3F6B4A', '#1F3A5A', '#F0D9A0'); }), celana: null, dalamRok: '#1E3324', warnaLengan: '#FBF8F2', singlet: 1 },
    kerja: { baju: polos('#7FA8CF', (q) => { kancing(q, '#FFFFFF'); q.fillStyle = '#6E97BE'; q.fillRect(330, 130, 110, 90); q.fillStyle = '#33363C'; q.fillRect(0, 440, 1024, 40); }), warnaLengan: '#7FA8CF', lenganPanjang: 1, celana: '#3A3F4A', bentukCelana: 'panjang' }
  },
  ibu: { pergi: { baju: () => kain('', { map: batik('#B5476A', '#F6C98A', '#FFF1D2') }), warnaLengan: '#B5476A', lenganPanjang: 1, dalamRok: '#5E1E33' } }
};
export const badanSarung = (bapak) => [...SARUNG, ...bapak.badan.slice(2)];
