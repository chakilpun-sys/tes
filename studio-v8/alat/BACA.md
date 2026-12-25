# Alat bantu pengembang (tanpa kuota, kecuali jalan-senter.sh)
- `node alat/lembar-adegan.js contoh/naskah-manual-X.adegan.json keluar.jpg 7` : lembar semua gambar satu cerita Senter.
- `node alat/uji-kering.js X 1.5,30,60` : susun cerita dengan waktu perkiraan, tampilkan bunyi dan jumlah gambar; bingkai di `/tmp/kering.jpg`.
- `node alat/uji-cerita-satir.js naskah.json keluar.jpg [detik,detik]` : lembar gambar Satir cerita dengan waktu perkiraan (tanpa suara). Naskah berpotongan (`kejadian`/`awal`, kosakatanya di `pipeline/cerita-potong.js` dan `M.KATA_CERITA`) sekaligus diperiksa gambarnya: muka tertutup, barang keluar layar, barang di balik tulisan.
- `node alat/satir-beda.js <folder studio-v8> keluar.txt` : sidik 60 susunan + 16 bingkai Satir. Jalankan pada `main` dan cabang, hasilnya harus sama persis.
- `bash alat/jalan-senter.sh X job-id "Judul"` : produksi penuh satu cerita dari cabang (memakai 1 jatah suara). `bash alat/periksa-senter.sh X` : tunggu, unduh, lembar gambar di `/tmp/P-X.jpg`.
- `MODUL3D=... node alat/lembar-film.js naskah.json keluar.jpg [dari] [sampai]` : lembar gambar cerita keluarga, dua gambar per potongan, tanpa suara.
- `MODUL3D=... node alat/periksa-perabot.js naskah.json [--gambar folder] [--betulkan baru.json]` : orang/barang yang menembus perabot, dinding, lantai, atau orang lain; melayang; kamera di dalam benda; tokoh atau muka yang tidak kelihatan; aturan kamera tokoh anak. ±10 detik, tanpa suara. Penjelasan di `mesin3d/film/BACA.md`.
- Penguji 3D butuh `MODUL3D` = folder yang berisi node_modules three + puppeteer (lihat langkah pemasangan di workflow produksi).
- `python3 alat/cek-jeda.py narasi-diagnosis.mp3 story.json keluar.json` (butuh `pip install faster-whisper`): pemeriksa jeda terpisah dari mesin. Mencetak hening yang jatuh di dalam kata dan ucapan yang terdengar. Koma di tengah kalimat bisa ikut tercetak; cocokkan dengan naskah.
