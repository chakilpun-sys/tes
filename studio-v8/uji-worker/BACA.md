# Penguji Worker (tanpa jaringan, tanpa kuota)
Worker lama sebagai pembanding: `git show origin/main:studio-v8/worker/worker.js > lama.mjs` (jangan di-commit). Lalu dari folder ini:
- `node banding2.mjs` : ribuan langkah simulasi Satir, lama vs baru harus "beda 0".
- `node sorot.mjs`, `node oauth.mjs`, `node auto.mjs` : akun terpisah, sambungan YouTube, autopilot akun.
- `node ide.js` : pemilih ide.
- `node darurat-*.mjs` : keadaan darurat (GitHub, Telegram, KV, YouTube mati), memakai `tiruan.mjs`; tidak butuh `lama.mjs`. Menguji Worker lain: `WORKER=/jalur/worker.js node darurat-posting.mjs`.
- `node awal.js` : layar pembuka (cepat, lambat, putus, macet); `layar.js` : seluruh menu studio.
