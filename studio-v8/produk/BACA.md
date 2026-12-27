# produk/ — satu folder per jenis video

**Produk** = apa yang dibuat (Satir, Satir cerita, Senter, Keluarga Karin). **Wadah** = akun tempatnya tayang. Satu akun boleh diisi beberapa produk, dan akun boleh dilepas tanpa menghentikan pembuatannya.

- `daftar.js` : nama produk, foldernya, dan wadahnya. Kunci lama (`satir`, `satir_cerita`, `senter`, `3d`) **tidak boleh diganti**: sudah tertulis di catatan video, setelan, token, gudang, dan nama secret.
- `<folder>/produk.js` : isi khas satu produk. Sekarang baru menunjuk `pipeline/profil.js`; yang lain menyusul sedikit demi sedikit.

## Menambah produk
1. Folder baru + `produk.js`, lalu satu baris di `daftar.js`.
2. Wadahnya bukan namanya sendiri: satu baris di `PRODUK` pada `worker/worker.js` (Worker dipasang sebagai satu berkas, jadi tidak bisa membaca `daftar.js`).
3. Wadahnya akun baru: satu baris di `AKUN` pada `pipeline/akun.js` dan `worker/worker.js`, plus secret-nya di kedua workflow.
4. Uji: `node uji-worker/wadah.mjs` (kedua daftar harus sama, dan tiap produk hanya memakai token dan halaman wadahnya) dan `node alat/kembar.js` (`beda 0`: produk lain tidak berubah).

## Urutan pemindahan
0 pembanding `alat/kembar.js` ✅ · 1 daftar ini ✅ · 2 wadah ✅ · 3 Karin · 4 Senter · 5 nama akun, akhiran judul, dan tagar ditempel saat posting · 6 satu produk percobaan · 7 Satir harian (paling akhir).
