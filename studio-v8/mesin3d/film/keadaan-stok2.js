/**
 * Studio v8 — mesin3d/film/keadaan-stok2.js (modul browser)
 * Keadaan untuk cerita stok, didaftarkan di keadaan.js: `sore` (matahari rendah, langit jingga; hanya di luar rumah).
 */

export function keadaanStok2({ ubah, ubahWarna, tepi }) {
  /** langit (kubah atau layar latar) dan awan di tempat itu, dicari sekali */
  const cari = (R) => { if (R.langitSore) return R.langitSore; const L = { langit: [], awan: new Set() }; R.set.traverse((q) => { if (!q.isMesh || q.userData.keadaan) return; const m = q.material, p = q.geometry.parameters || {}; if (m.isMeshBasicMaterial && m.map && ((q.geometry.type === 'SphereGeometry' && p.radius > 10) || (q.geometry.type === 'PlaneGeometry' && p.width > 20 && p.height > 8))) L.langit.push(m); else if (q.geometry.type === 'SphereGeometry' && m.emissiveIntensity > 0.2 && m.emissive.getHexString() === 'ffffff' && q.position.y > 3) L.awan.add(m); }); return (R.langitSore = L); };
  return {
    /** matahari sore: cahaya jingga dari samping dan rendah, bayangan panjang, langit kekuningan. kuat 0..1 (1); dari: 1 = matahari di kanan, -1 = kiri (bawaan) */
    sore: { hidup(A) { const { R, o, m } = A, g = o.kuat ?? 1, L = cari(R), k = o.dari ?? -1; if (m) return; L.langit.forEach((q) => ubahWarna(q, 'color', '#FFC58A', 0.85 * g)); L.awan.forEach((q) => { ubahWarna(q, 'color', '#FFD2A6', g); ubahWarna(q, 'emissive', '#FF9E66', g); }); if (R.sc.background && R.sc.background.isColor) ubahWarna(R.sc, 'background', '#FFD9A8', g);
      ubahWarna(R.sek, 'color', '#FFDDBB', 0.75 * g); ubahWarna(R.sek, 'groundColor', '#B98662', 0.6 * g); ubah(R.sek, 'intensity', R.sek.intensity * (1 - 0.12 * g)); ubahWarna(R.utama, 'color', '#FF9F4E', 0.85 * g); ubah(R.utama, 'intensity', R.utama.intensity * (1 + 0.08 * g)); const p = R.utama.position; ubah(p, 'x', 4.6 * k * g + p.x * (1 - g)); ubah(p, 'y', p.y * (1 - 0.42 * g)); const e = tepi(R); if (e) ubahWarna(e, 'color', '#FFB27A', 0.8 * g); } }
  };
}

