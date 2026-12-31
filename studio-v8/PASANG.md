# Studio v8 — Cara memasang dari nol

**Studio ini sudah terpasang.** Berkas ini hanya dibutuhkan kalau suatu hari harus memasang ulang di akun baru. Pemakaian sehari-hari ada di [PANDUAN.md](PANDUAN.md), perawatan dan kunci di [PERAWATAN.md](PERAWATAN.md).

Langkah di bawah ditulis untuk satu akun (Satir). Akun tambahan: PERAWATAN.md bagian "Akun per gaya".

## Cara kerjanya

```
HP (aplikasi studio)                     Telegram (bot baru)
        │  pilih berita, setujui, atur antrean   │  kabar, video, dan tombol
        ▼                                          ▼
   Cloudflare Worker  ── pusat: tampilan studio, antrean, jadwal 19.00, berita viral, login YouTube
        │ memicu
        ▼
   GitHub Actions (server gratis)
     riset fakta → 3 calon naskah → editor pilih terlucu → suara Gemini (Puck)
     → musik + efek suara → render video 1080p → sampul
        │
        ├── simpan video di GitHub Release "gudang-video"
        └── kirim videonya ke Telegram beserta tombolnya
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
| **GUDANG_TOKEN** | Wajib untuk Satir cerita, Sorot, dan Keluarga Karin. Buat repo privat **studio-gudang**, lalu token *Fine-grained* khusus repo itu, *Contents: Read and write*. Simpan sebagai rahasia di repo **tes**, dan tambahkan repo itu ke token **GH_TOKEN**. Rinciannya di `PERAWATAN.md`. |

Buat juga **HOOK_SECRET**: teks acak bebas, minimal 30 huruf dan angka. Karang sendiri, jangan menyalin contoh dari mana pun. Simpan; nilainya harus sama di GitHub dan Cloudflare.

## Langkah 2 — Pasang Cloudflare Worker

1. dash.cloudflare.com → **Workers & Pages** → **Create** → *Create Worker* → nama: `studio-v8` → **Deploy**.
2. Klik **Edit code** → hapus semua isinya → tempel seluruh isi file [`studio-v8/worker/worker.js`](worker/worker.js). Di GitHub, buka file itu lalu ketuk **Raw** untuk menyalin semuanya → **Deploy**.
3. **Storage & Databases → KV → Create** → nama `studio-v8`.
   Kembali ke Worker → **Settings → Bindings → Add → KV namespace** → *Variable name*: `KV` → pilih `studio-v8`.
4. Worker → **Settings → Variables and Secrets → Add** (tipe **Secret**):

   | Nama | Isi |
   |---|---|
   | `STUDIO_PIN` | PIN masuk studio, minimal 10 angka |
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

- **Tes tanpa Gemini**: GitHub → tab **Actions** → *Studio v8 - Produksi video* → **Run workflow** → `mode` = `uji`. Mesin akan memakai naskah contoh dan suara robot. Video dikirim ke Telegram (dan muncul di Antrean → Menunggu).
- **Tes penuh**: studio → menu **Buat** → pilih berita → **Produksi video ini**. Sekitar 4–6 menit kemudian video tiba di Telegram.

---

## Musik sendiri (opsional)

Taruh file MP3 bebas hak cipta di folder `studio-v8/aset/bgm/`. Kalau nama file memuat kata suasana (`santai`, `upbeat`, `tegang`, `datar`), mesin memilihnya sesuai suasana naskah. Kalau folder kosong, mesin membuat musik sintetis sendiri.

## Memperbarui

Tampilan studio diambil langsung dari repo. Worker terpasang sendiri dari GitHub (Workers Builds) setiap `worker.js` di `main` berubah; kalau sambungan itu belum dibuat, tempel ulang isinya seperti langkah 2.
