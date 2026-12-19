# Uji tetap penyelaras suara

Wajib lolos sebelum perubahan `pipeline/audio.js` digabung ke `main`. Jalankan dari folder `studio-v8` (perlu ffmpeg, tanpa internet):

    node uji-selaras/jalankan.js     # 10 rekaman nyata x 6 gangguan, dibandingkan dengan waktu kata Whisper
    node uji-selaras/uji-batas.js    # batas kalimat pada daftar jeda asli produksi (membekukan kasus Persib 11,91 vs 10,77)

- `rekaman/`: narasi bersih dari 10 produksi nyata. `kunci-jawaban.json`: teks, daftar jeda produksi, dan waktu kata hasil Whisper (kunci jawaban).
- Tambah rekaman baru bila ada video meleset: salin `narasi-diagnosis.mp3` + `selaras-diagnosis.json` dari artefak Actions, jalankan `python3 pipeline/asr.py <mp3> <keluar.json>`, tambahkan ke kunci jawaban.
- Batas lolos: `jalankan.js` tanpa percobaan wajib gagal dan kalimat >0,3 dtk bergeser <=3%; `uji-batas.js` salah <=4 dari 53.
- Pemeriksa produksi memakai logika yang sama (`pipeline/cocok-asr.js`): lihat `mutu.sinkron` di metadata video.
