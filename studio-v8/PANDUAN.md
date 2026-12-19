# Studio v8 — Panduan Pasang (semua dari HP)

Studio v8 adalah studio baru, terpisah dari studio lama. Studio lama, Apps Script, dan bot lama **tidak disentuh**. Kalau v8 sudah jalan dan kamu puas, studio lama baru dimatikan.

## Cara kerjanya

```
HP (aplikasi studio)                     Telegram (bot baru, satu arah)
        │  pilih berita, setujui, atur antrean   │  hanya notifikasi + file TikTok
        ▼                                          ▼
   Cloudflare Worker  ── pusat: tampilan studio, antrean, jadwal 19.00, berita viral, login YouTube
        │ memicu
        ▼
   GitHub Actions (server gratis)
     riset fakta → 3 calon naskah → editor pilih terlucu → suara Gemini (Puck)
     → musik + efek suara → render video 1080p → sampul
        │
        ├── simpan video di GitHub Release "gudang-video"
        └── kabari Telegram (teks): video siap disetujui di studio
   Jam 19.00 WIB → Worker memicu posting → YouTube Shorts + Facebook Reels otomatis, TikTok dikirim ke Telegram (unggah manual)
```

Semuanya gratis: Gemini (kuota gratis), GitHub Actions, Cloudflare Worker + KV, Telegram.

---

## Langkah 1 — Siapkan 4 kunci

| Kunci | Dari mana |
|---|---|
| **GEMINI_API_KEY** | aistudio.google.com → *Get API key*. Pakai akun Google studio. Kunci lama dari studio v7 juga boleh. |
| **Bot Telegram baru** | Chat **@BotFather** → `/newbot` → beri nama, mis. *Studio V8 Bot* → salin **token**. Pakai bot baru supaya bot lama tetap jalan. |
| **TELEGRAM_CHAT_ID** | Sama dengan chat ID di studio lama (ID akun Telegram-mu). Kalau lupa: kirim pesan apa saja ke bot baru, lalu buka `https://api.telegram.org/bot<TOKEN>/getUpdates` dan cari `"chat":{"id":...}`. |
| **GH_TOKEN** | github.com → Settings → Developer settings → **Fine-grained tokens** → Generate. *Repository access*: Only select → **tes**. *Permissions*: **Actions: Read and write**, **Contents: Read and write**. Masa berlaku: 1 tahun. |

Buat juga **HOOK_SECRET**: teks acak bebas, minimal 20 huruf/angka, mis. `kss8-rahasia-9f3k2m7q1x`. Simpan; nilainya harus sama di GitHub dan Cloudflare.

## Langkah 2 — Pasang Cloudflare Worker

1. dash.cloudflare.com → **Workers & Pages** → **Create** → *Create Worker* → nama: `studio-v8` → **Deploy**.
2. Klik **Edit code** → hapus semua isinya → tempel seluruh isi file [`studio-v8/worker/worker.js`](worker/worker.js). Di GitHub, buka file itu lalu ketuk **Raw** untuk menyalin semuanya → **Deploy**.
3. **Storage & Databases → KV → Create** → nama `studio-v8`.
   Kembali ke Worker → **Settings → Bindings → Add → KV namespace** → *Variable name*: `KV` → pilih `studio-v8`.
4. Worker → **Settings → Variables and Secrets → Add** (tipe **Secret**):

   | Nama | Isi |
   |---|---|
   | `STUDIO_PIN` | PIN masuk studio, mis. 6 angka |
   | `HOOK_SECRET` | teks acak dari langkah 1 |
   | `GH_TOKEN` | token GitHub |
   | `GH_REPO` | `chakilpun-sys/tes` |
   | `TELEGRAM_BOT_TOKEN` | token bot baru |
   | `TELEGRAM_CHAT_ID` | chat ID |
   | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | nanti, di langkah 5 |

5. Worker → **Settings → Triggers → Cron Triggers → Add** → `0 * * * *` (tiap jam; jam posting diatur dari studio).
6. Salin alamat Worker, mis. `https://studio-v8.namamu.workers.dev`.

## Langkah 3 — Isi GitHub Secrets

Repo **tes** → **Settings → Secrets and variables → Actions → New repository secret**:

| Nama | Isi |
|---|---|
| `GEMINI_API_KEY` | kunci Gemini |
| `TELEGRAM_BOT_TOKEN` | token bot baru |
| `TELEGRAM_CHAT_ID` | chat ID |
| `WORKER_URL` | alamat Worker dari langkah 2.6 |
| `HOOK_SECRET` | sama persis dengan di Cloudflare |
| `FB_PAGE_ID`, `FB_PAGE_TOKEN` | *(opsional)* ID halaman & token halaman Facebook. Token lama dari Apps Script boleh dipakai. |

## Langkah 4 — Buka studio & sambungkan bot

1. Buka alamat Worker di HP → masukkan PIN.
2. Tab **Setelan → Sambungan → Bot Telegram → Uji notifikasi**. Bot bersifat **satu arah**: hanya mengirim kabar, tidak menerima perintah.
3. *(Disarankan)* Tambahkan ke layar utama HP: menu browser → *Tambahkan ke layar utama*.

## Langkah 5 — Sambungkan YouTube (sekali saja)

Pakai **akun Google studio**, yaitu pemilik kanal YouTube, bukan akun utama. Error di studio lama dulu terjadi karena akun yang tertukar.

1. console.cloud.google.com → buat project `studio-v8`.
2. **APIs & Services → Library** → cari **YouTube Data API v3** → **Enable**.
3. **OAuth consent screen**: pilih *External* → isi nama aplikasi & email → *Scopes*: tambah `youtube.upload` → *Test users*: tambahkan Gmail studio → simpan.
   Setelah itu tekan **Publish app** (status *In production*). Tanpa langkah ini, sambungan putus tiap 7 hari.
4. **Credentials → Create credentials → OAuth client ID** → *Web application* → *Authorized redirect URIs*:
   `https://studio-v8.namamu.workers.dev/oauth/youtube/callback`
   → salin **Client ID** & **Client secret** ke secret Worker `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`.
5. Studio → **Setelan → YouTube → Hubungkan** → pilih akun studio. Kalau muncul "Google hasn't verified this app", ketuk *Advanced → Go to studio-v8* → **Allow**.

## Langkah 6 — Tes mesin

- **Tes tanpa Gemini**: GitHub → tab **Actions** → *Studio v8 - Produksi video* → **Run workflow** → `mode` = `uji`. Mesin akan memakai naskah contoh dan suara robot. Video dikirim ke Telegram (dan muncul di tab Antrean).
- **Tes penuh**: studio → tab **Buat** → pilih berita → **Produksi video ini**. Sekitar 4–6 menit kemudian video tiba di Telegram.

---

## Pemakaian harian

1. **Buat**: berita diurutkan berdasarkan skor 🔥 (tren Google + jumlah media + kesegaran + kata urgensi; berita seremonial/olahraga rutin diturunkan). ⚠️ = topik sensitif, ♻️ = sudah pernah dipakai. Bisa juga tulis topik sendiri.
2. **Proses**: pantau tahap produksi (Naskah → Suara → Musik → Render → Unggah).
3. **Antrean**: putar video → **Setujui** / 🔁 buat ulang / 🗑 hapus. Video yang disetujui masuk antrean posting.
   **📤 Post** = posting sekarang. Jadwal 19.00 hari itu otomatis dilewati, tapi tombol ini tetap bisa dipakai lagi di hari yang sama. **⭐** = jadikan urutan pertama.
4. Jam **19.00 WIB** (bisa diganti di Setelan), satu video teratas diposting ke YouTube & Facebook. Salinan untuk TikTok dikirim ke Telegram beserta caption.
5. **Produksi otomatis** (Setelan): tiap pagi mesin mengambil berita teratas yang belum dipakai, lalu mengirim hasilnya untuk kamu setujui. Tidak ada yang terposting tanpa persetujuanmu, kecuali bila kamu sendiri menyalakan **Autopilot** di Setelan (bawaan: mati). Autopilot hanya untuk gaya satir: video yang lolos pemeriksaan mutu disetujui otomatis dan diposting sesuai jadwal, dan setiap keputusannya dikabarkan ke Telegram. Pemeriksaan mutu hanya memeriksa teknis (durasi, sinkron, tempo), bukan kebenaran isi. Gaya cerita (Senter, dll.) tidak pernah disetujui otomatis.

Bot Telegram hanya mengirim kabar (satu arah): video siap disetujui, produksi gagal, produksi otomatis dimulai, antrean kosong, dan hasil posting beserta file video + caption untuk TikTok. Semua kendali lewat studio.

## Musik sendiri (opsional)

Taruh file MP3 bebas hak cipta di folder `studio-v8/aset/bgm/`. Kalau nama file memuat kata suasana (`santai`, `upbeat`, `tegang`, `datar`), mesin memilihnya sesuai suasana naskah. Kalau folder kosong, mesin membuat musik sintetis sendiri.

## Kalau ada masalah

| Gejala | Periksa |
|---|---|
| Halaman studio: "Tampilan belum bisa dimuat" | `GH_TOKEN` / `GH_REPO` di Worker |
| Produksi macet di "Antri" | Studio → Proses → *Mesin GitHub* → ketuk **Log**. Biasanya secret di GitHub belum diisi. |
| Video tidak sampai ke Telegram | `TELEGRAM_*` di GitHub Secrets |
| Bot tidak merespons tombol | Setelan → Bot Telegram → **Pasang** lagi |
| YouTube gagal | Setelan → YouTube → **Ulangi**, pastikan akun studio yang dipilih |
| "kuota" / 429 dari Gemini | Kuota gratis harian habis. Coba lagi besok, atau kurangi produksi per hari. |

Kalau tampilan studio diperbarui di repo, kamu **tidak perlu** menempel ulang `worker.js`, karena tampilan diambil langsung dari repo. Tempel ulang hanya kalau file `worker.js` sendiri yang berubah.
