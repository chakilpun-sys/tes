/**
 * Studio v8 — mesin3d/film/baju-lagi.js (modul browser)
 * Baju tambahan keluarga, ditambahkan ke KOSTUM di tamu.js. "kondangan" = batik seragam sekeluarga; dipakai sendiri lewat "baju": "kondangan" atau otomatis oleh keadaan "kondangan".
 */
import { kain, tekstur } from './bahan.js';
import { KOSTUM } from './tamu.js';

/** batik kawung: empat kelopak bertemu, titik emas di tengah; f = tambahan gambar (kancing, ikat pinggang) */
const kawung = (dasar, kelopak, emas, f) => tekstur(1024, 512, (q) => { q.fillStyle = dasar; q.fillRect(0, 0, 1024, 512); for (let j = -1; j < 8; j++) for (let i = 0; i < 16; i++) { const x = i * 64 + (j % 2 ? 32 : 0), y = j * 68 + 40; for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; for (const d of [0, 1024]) { q.fillStyle = kelopak; q.beginPath(); q.ellipse(x + d + Math.cos(a) * 21, y + Math.sin(a) * 21, 18, 10, a, 0, 7); q.fill(); q.fillStyle = dasar; q.beginPath(); q.ellipse(x + d + Math.cos(a) * 21, y + Math.sin(a) * 21, 8, 2.4, a, 0, 7); q.fill(); } } q.fillStyle = emas; q.beginPath(); q.arc(x, y, 5.5, 0, 7); q.fill(); } if (f) f(q); });
const kemeja = (q) => { q.fillStyle = 'rgba(40,18,10,.5)'; q.fillRect(509, 0, 6, 512); q.fillStyle = '#F6E2B0'; for (let i = 0; i < 6; i++) { q.beginPath(); q.arc(524, 60 + i * 74, 8, 0, 7); q.fill(); } };
const B = ['#6E3524', '#E0A95A', '#FFE7B0'], TOSKA = '#2F8C86';
/** renda kecil di baju atas, batik di rok, sabuk emas di pinggang (y0 = batas pinggang di gambar) */
const kebaya = (atas, y0, renda) => () => kain('', { map: kawung(...B, (q) => { q.fillStyle = atas; q.fillRect(0, 0, 1024, y0); q.fillStyle = 'rgba(255,255,255,.34)'; for (let j = 0; j < Math.floor(y0 / 42); j++) for (let i = 0; i < 24; i++) { const x = i * 43 + (j % 2) * 21, y = 24 + j * 42; for (let k = 0; k < 5; k++) { q.beginPath(); q.arc(x + Math.cos(k * 1.257) * 7, y + Math.sin(k * 1.257) * 7, 4, 0, 7); q.fill(); } } q.fillStyle = renda; for (let i = 0; i < 40; i++) { q.beginPath(); q.arc(i * 26 + 8, y0, 14, 0, 7); q.fill(); } q.fillStyle = '#E8B84A'; q.fillRect(0, y0 - 15, 1024, 18); }) });

KOSTUM.bapak.kondangan = { baju: () => kain('', { map: kawung(...B, kemeja) }), warnaLengan: B[0], lenganPanjang: 1, celana: '#2E3038', bentukCelana: 'panjang' };
KOSTUM.ibu.kondangan = { baju: kebaya(TOSKA, 238, '#BFE8DE'), warnaLengan: TOSKA, lenganPanjang: 1, dalamRok: '#3A1A10' };
KOSTUM.kakak = { ...(KOSTUM.kakak || {}), kondangan: { baju: () => kain('', { map: kawung(...B, kemeja) }), warnaLengan: B[0], lenganPanjang: 1, celana: '#2E3038', bentukCelana: 'panjang' } };
KOSTUM.adik.kondangan = { baju: () => kain('', { map: kawung(...B, kemeja) }), warnaLengan: B[0], celana: '#2E3038', bentukCelana: 'panjang', jubah: null };
KOSTUM.karin.kondangan = { baju: kebaya('#F06BA0', 262, '#FFE3EE'), warnaLengan: '#F06BA0', dalamRok: '#3A1A10' };
