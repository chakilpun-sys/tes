/**
 * Studio v8 — mesin3d/film/baju-lagi.js (modul browser)
 * Baju tambahan keluarga, ditambahkan ke KOSTUM di tamu.js. "kondangan" = batik seragam sekeluarga; dipakai sendiri lewat "baju": "kondangan" atau otomatis oleh keadaan "kondangan".
 */
import { kain, tekstur } from './bahan.js';
import { KOSTUM } from './tamu.js';
import { KELUARGA } from './orang.js';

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

// ------------------------------------------------------------------ batik Nenek dan Kakek, kemeja Bapak yang kancingnya copot
const sarungGelap = (q, y0) => { q.fillStyle = '#23483F'; q.fillRect(0, y0, 1024, 512 - y0); q.globalAlpha = 0.5; for (let i = 0; i < 16; i++) { q.fillStyle = '#16302A'; q.fillRect(i * 64, y0, 26, 512 - y0); q.fillStyle = '#E8C88A'; q.fillRect(i * 64 + 42, y0, 5, 512 - y0); } for (let y = y0 + 10; y < 512; y += 58) { q.fillStyle = '#16302A'; q.fillRect(0, y, 1024, 22); q.fillStyle = '#E8C88A'; q.fillRect(0, y + 34, 1024, 5); } q.globalAlpha = 1; };
KOSTUM.kakek = { ...(KOSTUM.kakek || {}), kondangan: { baju: () => kain('', { map: kawung(...B, (q) => { kemeja(q); sarungGelap(q, 268); }) }), warnaLengan: B[0], dalamRok: '#14251F' } };
KOSTUM.nenek = { ...(KOSTUM.nenek || {}), kondangan: { baju: kebaya('#8C6BB5', 238, '#E9DDF6'), warnaLengan: '#8C6BB5', lenganPanjang: 1, dalamRok: '#3A1A10' } };
/* satu kancing di perut lepas: kainnya menganga, yang kelihatan kaus dalam putih */
KOSTUM.bapak.kondangan_copot = { ...KOSTUM.bapak.kondangan, baju: () => kain('', { map: kawung(...B, (q) => { kemeja(q); q.save(); q.beginPath(); q.moveTo(512, 214); q.quadraticCurveTo(470, 282, 512, 350); q.quadraticCurveTo(556, 282, 512, 214); q.clip(); q.fillStyle = '#FBF8F2'; q.fillRect(460, 200, 110, 160); q.fillStyle = 'rgba(0,0,0,.07)'; for (let i = 0; i < 9; i++) q.fillRect(470 + i * 11, 200, 3, 160); q.restore(); q.strokeStyle = 'rgba(40,18,10,.6)'; q.lineWidth = 5; q.beginPath(); q.moveTo(512, 214); q.quadraticCurveTo(470, 282, 512, 350); q.quadraticCurveTo(556, 282, 512, 214); q.stroke(); q.strokeStyle = '#F6E2B0'; q.lineWidth = 3; q.beginPath(); q.moveTo(536, 276); q.quadraticCurveTo(552, 288, 546, 306); q.stroke(); }) }) };

// ------------------------------------------------------------------ warga: orang latar (antrean, pasar). Rupanya dipilih lewat "baju": "1".."8", "ibu1".."ibu3", "cukur" (tukang cukur)
const polosan = (c, f) => () => kain('', { map: tekstur(1024, 512, (q) => { q.fillStyle = c; q.fillRect(0, 0, 1024, 512); if (f) f(q); }) }), garis = (c, l = 26, j = 74) => (q) => { q.fillStyle = c; for (let y = 50; y < 512; y += j) q.fillRect(0, y, 1024, l); }, kotak = (c) => (q) => { q.globalAlpha = 0.45; q.fillStyle = c; for (let i = 0; i < 16; i++) q.fillRect(i * 64, 0, 22, 512); for (let y = 0; y < 512; y += 64) q.fillRect(0, y, 1024, 22); q.globalAlpha = 1; kemeja(q); };
{
  const { kurir, bapak, ibu, kakek } = KELUARGA, alis = (c, naik = 0) => ({ warna: c, tebal: 0.013, panjang: 0.094, naik }), kms = (c, t = 0.02, l = 0.078) => ({ warna: c, lebar: l, y: -0.078, tebal: t }), mk = (kumis, al = alis('#2B1A12')) => ({ ...kurir.muka, kumis, alis: al });
  KELUARGA.warga = { ...kurir, helm: null, tamu: 1, gaya: 'cepak', baju: polosan('#4E8F5A', garis('#DDEBC8', 14)), warnaLengan: '#4E8F5A', lenganPanjang: 0, celana: '#6B4A34', bentukCelana: 'pendek', fase: 9.7, muka: mk(kms('#2B1A12')) };
  const badanSarung = { badan: kakek.badan, kaki: kakek.kaki, perut: null, celana: null }, wanita = (baju, lengan, o) => ({ ...ibu, tamu: 1, anting: 0, lenganPanjang: 1, baju, warnaLengan: lengan, gaya: null, ...o });
  KOSTUM.warga = {
    1: {}, 2: { baju: polosan('#6FA3D0', kotak('#2F5F96')), warnaLengan: '#6FA3D0', celana: '#33363C', bentukCelana: 'panjang', gaya: 'belah', kulit: '#CF9A70', telapak: '#E2B08A', muka: mk(kms('#1E120D', 0.026, 0.088)), fase: 1.7 },
    3: { ...badanSarung, baju: polosan('#EFE9DC', (q) => { q.fillStyle = 'rgba(0,0,0,.05)'; for (let i = 0; i < 50; i++) q.fillRect(i * 21, 0, 3, 262); sarungGelap(q, 262); }), dalamRok: '#14251F', warnaLengan: '#EFE9DC', gaya: 'cepak', kulit: '#B97F56', telapak: '#D49F78', muka: mk(kms('#4A4038', 0.017)), fase: 3.9 },
    4: { badan: bapak.badan, perut: bapak.perut, baju: polosan('#E8903A', garis('#FFF1D2', 30, 96)), warnaLengan: '#E8903A', celana: '#3E5E86', gaya: 'ikal', kulit: '#C48A5E', telapak: '#DCA880', muka: mk(kms('#241510', 0.024, 0.084)), fase: 5.3 },
    5: { baju: polosan('#B8404A', kemeja), warnaLengan: '#B8404A', celana: '#4A4038', bentukCelana: 'panjang', gaya: null, kulit: '#D3A079', telapak: '#E6B892', muka: mk(kms('#D9D4CC', 0.022), alis('#CFCAC4', -0.15)), fase: 6.6 },
    6: { baju: polosan('#8A6A46', (q) => { q.fillStyle = '#3A2A1C'; q.fillRect(506, 0, 12, 512); }), warnaLengan: '#8A6A46', lenganPanjang: 1, celana: '#2E3038', bentukCelana: 'panjang', gaya: 'belah', rambutWarna: '#3A2A20', muka: mk(null), fase: 7.4 },
    7: { baju: polosan('#7E62A8', garis('#C9B6E6', 12, 40)), warnaLengan: '#7E62A8', celana: '#5E5346', gaya: 'cepak', kulit: '#C08A62', muka: mk(kms('#2B1A12', 0.012, 0.066)), fase: 8.8 },
    8: { badan: bapak.badan, perut: [0.05, 0.09, 0.14], baju: polosan('#E6D8B0', kemeja), warnaLengan: '#E6D8B0', lenganPanjang: 1, celana: '#6B4A34', bentukCelana: 'panjang', gaya: 'ikal', rambutWarna: '#8C857C', muka: mk(kms('#8C857C')), fase: 2.9 },
    ibu1: wanita(polosan('#D9778A', garis('#FBE3DC', 10, 46)), '#D9778A', { hijab: '#6E4A7E', dalamRok: '#7A2F40', fase: 4.4 }), ibu2: wanita(polosan('#3E8E8F', (q) => { q.fillStyle = '#F0D9A0'; for (let i = 0; i < 90; i++) { q.beginPath(); q.arc((i % 15) * 70 + (Math.floor(i / 15) % 2) * 35, 40 + Math.floor(i / 15) * 84, 10, 0, 7); q.fill(); } }), '#3E8E8F', { hijab: '#F3C9A0', dalamRok: '#1F4A4A', fase: 5.8 }), ibu3: wanita(polosan('#E3B23C', garis('#B8573C', 16, 82)), '#E3B23C', { gaya: 'panjang', lenganPanjang: 0, anting: 1, dalamRok: '#7A4A12', fase: 0.9 }),
    cukur: { baju: polosan('#F4F6FA', (q) => { q.fillStyle = '#7FB4E0'; q.fillRect(505, 0, 14, 512); q.fillRect(600, 210, 90, 80); q.fillStyle = '#33363C'; q.fillRect(622, 176, 12, 60); }), warnaLengan: '#F4F6FA', celana: '#33363C', bentukCelana: 'panjang', gaya: 'rapi', kulit: '#C98F66', telapak: '#DDAA82', muka: mk(kms('#1E120D', 0.016, 0.092)), fase: 0.6 }
  };
}
