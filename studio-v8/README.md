# Studio v8 — Kabar Setengah Sadar

Studio video satir otomatis, dibangun ulang dari nol. HP hanya jadi remote. Render 1080p berjalan di GitHub Actions, kendali di Cloudflare Worker + bot Telegram. Semua layanan gratis.

**Pemilik mulai di sini → [PANDUAN.md](PANDUAN.md)** • Kunci dan perawatan → [PERAWATAN.md](PERAWATAN.md) • Memasang dari nol → [PASANG.md](PASANG.md)

## Isi folder

| Folder | Isi |
|---|---|
| `mesin/` | Mesin gambar 2D deterministik (Node & browser): kamera hidup, 14 templat adegan, 15 kostum tokoh ber-rig (pose IK, 10 ekspresi, kedip, gerak mulut ikut suara), 16 latar, 34 benda, 5 transisi, takarir kata-per-kata, hook 3 detik |
| `pipeline/` | `produksi.js` (orkestra), `naskah.js` (riset + 3 calon + editor/sutradara), `gemini.js`, `audio.js` (penyelarasan kata, pangkas jeda, musik sintetis, SFX, loudnorm −14 LUFS), `storyboard.js`, `render.js`, `kirim.js`, `posting.js` |
| `worker/worker.js` | Cloudflare Worker: tampilan studio, API, antrean KV, bot Telegram, cron, berita + skor viral, OAuth YouTube |
| `ui/index.html` | Tampilan studio di HP (diambil Worker langsung dari repo) |
| `aset/` | Font (OFL) dan folder `bgm/` untuk MP3 sendiri |
| `contoh/` | Naskah contoh untuk uji |

## Uji di komputer

```bash
cd studio-v8 && npm ci
node pipeline/produksi.js --uji          # butuh ffmpeg + espeak-ng
node pipeline/render.js --story contoh/contoh-story.json --still 1,5,9 --still-dir /tmp/still
```
