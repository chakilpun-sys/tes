/**
 * Studio v8 — mesin3d/film/uji-tangan.js (modul browser, hanya untuk penguji)
 * Semua pasangan gerak dan barang, dan pemeriksaan tangan, kerudung, sandal, dan air. Dipakai uji-film.js (dua badan) dan alat/periksa-tembus.js (semua badan), jadi keduanya selalu memeriksa daftar yang sama.
 * Lahir dari temuan pemilik 26 Des 2026: sepuluh barang menembus tangan padahal pemeriksa bilang bersih.
 */
/** barang untuk tiap gerak yang memegang; pegang dan bawa ditambah otomatis dari daftar mesin (NAMA.dipegang, NAMA.dibawa) supaya barang baru tidak terlewat */
export const PASANGAN = {
  pegang: ['payung', 'kaca', 'senter', 'belanja', 'permen', 'struk', 'boneka', 'kunci', 'uang', 'sandal_biru'], bawa: ['paket', 'ember', 'boneka', 'piring', 'mangkuk', 'kardus', 'selimut'], suguh: ['kaleng', 'celengan', 'mangkuk_koin', 'permen', 'piring_nasi', 'nastar_piring'], kocok: ['kaleng', 'celengan'], tuang: ['celengan', 'baskom_beras', 'bungkus_gula', 'garam'], buka_tutup: ['kaleng', 'toples_nastar', 'wadah_es_krim', 'dompet_lipat'], umpet: ['kaleng'], cemil: ['nastar', 'kerupuk'], teguk: ['gelas_teh', 'gelas_susu'], tadah: ['ember_air'], jinjing: ['ember_air'], santap: ['permen', 'es', 'gorengan', 'kerupuk', 'potong', 'telur', 'cabai'], seruput: ['cangkir', 'gelas', 'gelas_sirup'], tabur_isi: ['garam'], umpet_belakang: ['permen', 'remot', 'sandal_biru'],
  dekap: ['bayi', 'boneka', 'dompet_tutup', 'kunci', 'remot', 'sandal_biru', 'senter'], sodor: ['es', 'kerupuk', 'uang_tegak', 'remot'], pamer: ['buku_dongeng', 'catatan', 'catatan_garam', 'nomor_antre'], letakkan: ['permen_kebun', 'uang_tegak', 'brokoli', 'remot', 'potong', 'botol', 'garam', 'kunci', 'bungkus_gula', 'hp_layar', 'kerupuk', 'rebah_kunci'], raih: ['colokan', 'baut'], baca: ['koran', 'buku_buka'], suap: ['piring', 'mangkuk'], panggul: ['tangga'], unjuk: ['raket'], acung: ['obeng']
};
/** semua [gerak, barang] yang dikenal mesin sekarang */
export function semuaPasangan(N) { const P = { ...PASANGAN, pegang: [...new Set([...PASANGAN.pegang, ...(N.dipegang || [])])], bawa: [...new Set([...PASANGAN.bawa, ...(N.dibawa || [])])] }; return [...N.gerak.filter((g) => !P[g]).map((g) => [g]), ...Object.entries(P).filter(([g]) => N.gerak.includes(g)).flatMap(([g, b]) => b.map((x) => [g, x])), ...[...new Set([...(N.dipegang || []), ...(N.dikepit || [])])].map((x) => ['#kiri', x])]; }
const PENDEK = ['adik', 'karin', 'teman'];
/** satu orang memperagakan satu gerak; letak barang yang ditaruh sejauh jangkauan tangan */
export const lakonUji = (siapa, g, barang) => (g === '#kiri' ? { siapa, di: [0, 0.4], kiri: barang, emosi: 'netral' } /* barang kedua di tangan kiri */ : { siapa, di: [0, 0.4], dari: [-0.4, 0.4], ke: [0.4, 0.5], jalan: /jalan|lari/.test(g) ? [0, 2] : undefined, gerak: g, barang, wadah: g === 'suap' ? barang : undefined, sasaran: g === 'letakkan' ? [-0.12, 0.35, 0.82] : undefined, jejak: g === 'injak' ? [-0.08, 0, 0.62] : undefined, arahTunjuk: [0.2, 1, 3], emosi: 'netral', ...(([y, z]) => ({ wajan: [0.12, y, z], bak: [-0.02, y, z] }))(siapa === 'adik' || siapa === 'teman' ? [0.4, 0.72] : siapa === 'karin' ? [0.62, 0.82] : siapa === 'nenek' ? [0.82, 0.86] : [1, 0.95]) }) /* kompor dan bak cuci di depan tokohnya, sejauh jangkauannya */;
/** semua pasangan untuk tokoh-tokoh itu pada detik-detik itu -> { n, salah: [{ siapa, gerak, barang, apa, ke, bagian, mm, t }] }, hanya yang menyangkut tangan dan barangnya */
export function periksaPasangan(M3, dasar, tokoh, waktu) {
  const salah = []; let n = 0; for (const siapa of tokoh) for (const [gerak, barang] of semuaPasangan(M3.NAMA)) { if (gerak === 'mencukur' && PENDEK.includes(siapa)) continue; /* anak tidak mencukur orang: kepala yang dicukur di luar jangkauannya */ const H = {}; try { M3.ganti({ ...dasar, syuting: [{ tempat: 'kamar', mulai: 0, selesai: 2, kam: { dari: [0, 1.2, 3.4], lihat: [0, 0.8, -0.5], fov: 38 }, lakon: [lakonUji(siapa, gerak, barang)] }] }); for (const t of waktu) { M3.gambar(t, { hanyaPose: true }); n++; for (const x of M3.tembus()) { if (!x.tangan) continue; const k = x.apa + x.ke; if (!H[k] || H[k].mm < x.mm) H[k] = { ...x, gerak, barang, t }; } } } catch (e) { H.galat = { siapa, gerak, barang, apa: 'galat', ke: '', bagian: e.message, mm: 999, t: 0 }; } salah.push(...Object.values(H)); }
  return { n, salah };
}
/** kerudung, sandal, dan air: tiap temuan apa pun dilaporkan */
export function periksaLain(M3, dasar) {
  const N = M3.NAMA, salah = []; let n = 0; const coba = (nama, a, waktu = [0.4, 1.2]) => { M3.ganti({ ...dasar, syuting: [{ tempat: 'kamar', mulai: 0, selesai: 2, kam: { dari: [0, 1.2, 3.4], lihat: [0, 0.8, -0.5], fov: 38 }, lakon: [], ...a }] }); for (const t of waktu) { M3.gambar(t, { hanyaPose: true }); n++; for (const x of M3.tembus()) salah.push({ ...x, gerak: nama, t }); } };
  for (const siapa of N.berkerudung || []) for (const g of [undefined, 'catat', 'hp', 'tunduk', 'cek', 'bersedekap', 'lihat_bawah'].filter((x) => !x || N.gerak.includes(x))) for (const kepala of [[0, 0, 0], [0.45, 0, 0], [0.2, 0.6, 0.1]]) coba('kerudung', { lakon: [{ siapa, di: [0, 0.4], gerak: g, kepala: g ? undefined : kepala }] }, [0.8]);
  for (const siapa of N.tokoh) coba('sandal', { lakon: [{ siapa, di: [0, 0.4], alas: [['#2F7FC4', 1], ['#EE4C8B', 0.78]] }] }, [0.5]);
  for (const siapa of ['karin', 'ibu', 'bapak', 'adik']) for (const hadap of [0, 42, -120]) { const a = hadap * Math.PI / 180; coba('siram', { tempat: 'halaman', lakon: [{ siapa, di: [0, 0.4], hadap, gerak: 'siram' }], letak: [{ nama: 'air_siram', di: [Math.sin(a) * 0.5, 0.4 + Math.cos(a) * 0.5], y: 0.5, hadap, tinggi: 0.3, jauh: 0.06, melayang: true }] }, [0.6, 1.1, 1.7]); }
  return { n, salah };
}
/** pemeriksanya sendiri harus hidup: tanpa genggam.js temuan lama wajib tertangkap */
export function ujiPemeriksa(M3, dasar) {
  const salah = []; for (const [siapa, g, b] of [['ibu', 'pegang', 'kunci'], ['bapak', 'letakkan', 'permen_kebun'], ['karin', 'pamer', 'buku_dongeng'], ['adik', 'letakkan', 'kunci']]) { M3.ganti({ ...dasar, syuting: [{ tempat: 'kamar', mulai: 0, selesai: 2, kam: { dari: [0, 1.2, 3.4], lihat: [0, 0.8, -0.5], fov: 38 }, lakon: [lakonUji(siapa, g, b)] }] }); M3.matikanTahan(true); M3.gambar(0.9, { hanyaPose: true }); const ada = M3.tembus().some((x) => x.tangan); M3.matikanTahan(false); salah.push(...M3.tanganTertukar()); if (!ada) salah.push(`pemeriksa tangan tidak menangkap ${siapa} ${g} ${b} tanpa genggaman`); }
  return salah;
}
