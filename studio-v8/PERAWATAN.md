# Studio v8 — Buku Saku Perawatan

Untuk pemilik (dari HP) dan programmer. Studio berjalan sendiri tanpa Claude; buku ini berisi apa yang perlu dilakukan kalau ada yang macet.

## Peta singkat

| Bagian | Tempat | Fungsi |
|---|---|---|
| Studio (tampilan HP), antrean, jadwal, bot | Cloudflare → Worker `studio-v8` | pusat kendali; jadwal tiap jam (cron `0 * * * *`) |
| Produksi video | GitHub → repo `tes` → Actions → *Studio v8 - Produksi video* | naskah (Gemini) → suara → musik → render → gudang |
| Posting | GitHub Actions → *Studio v8 - Posting video* | YouTube + Facebook + kirim file TikTok ke bot |
| Gudang video | GitHub → repo `tes` → Releases → `gudang-video` | file mp4/jpg/json; dihapus otomatis 14 hari setelah tayang |
| Kode Worker | `studio-v8/worker/worker.js` | terpasang otomatis ke Cloudflare tiap ada perubahan (Workers Builds) |

## Kunci & kedaluwarsa (catat tanggalnya!)

| Kunci | Disimpan di | Kedaluwarsa | Cara memperbarui |
|---|---|---|---|
| `GH_TOKEN` (token GitHub) | Cloudflare → Worker → Settings → Variables and Secrets | sesuai pilihan saat dibuat (90 hari / custom) | github.com/settings/personal-access-tokens → buat baru (repo **tes**, Actions & Contents: Read and write) → ganti nilai `GH_TOKEN` di Cloudflare |
| `GEMINI_API_KEY` | GitHub → repo tes → Settings → Secrets → Actions | tidak kedaluwarsa (kecuali dihapus) | aistudio.google.com → Get API key → ganti secret di GitHub |
| `GEMINI_API_KEY_CONTOH` | GitHub Secrets | tidak | kunci dari **akun studio**, khusus membuat contoh suara (Setelan → 🎙️ Buat contoh suara); produksi tetap pakai `GEMINI_API_KEY` |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` | Cloudflare **dan** GitHub Secrets | tidak | @BotFather → `/token` (kalau perlu token baru) → ganti di **kedua** tempat |
| `HOOK_SECRET` | Cloudflare **dan** GitHub Secrets | tidak | harus **sama persis** di kedua tempat |
| `FB_PAGE_ID`, `FB_PAGE_TOKEN` | GitHub Secrets | token halaman bisa dicabut Facebook (ganti sandi, cabut izin) | Graph API Explorer → token pengguna (izin `pages_manage_posts`, `pages_read_engagement`, `pages_show_list`) → tukar ke token jangka panjang → `GET /me/accounts` → salin `access_token` halaman |
| Izin YouTube | KV Cloudflare (otomatis) | tidak, selama aplikasi Google "Studio v8" berstatus **In production** | Studio → Setelan → YouTube → **Ulangi** (pakai mode samaran + akun studio) |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Cloudflare | tidak | console.cloud.google.com (akun studio) → project `studio-v8` → Clients |
| `STUDIO_PIN` | Cloudflare | tidak | ganti nilai → semua HP diminta PIN lagi |

> Setelah menghapus/mengganti secret di Cloudflare, tekan **Deploy**. Pemasangan otomatis dari GitHub **tidak** menghapus secret (sudah dipasang pengaman `keep_vars`).

## Kalau muncul X, lakukan Y

| Gejala | Penyebab paling mungkin | Langkah |
|---|---|---|
| Halaman studio: "Tampilan belum bisa dimuat dari GitHub" | `GH_TOKEN` kedaluwarsa / salah | perbarui `GH_TOKEN` (tabel di atas) |
| Tekan Produksi → error "Gagal memicu …: HTTP 401/403" | `GH_TOKEN` kedaluwarsa atau izinnya kurang | perbarui `GH_TOKEN` |
| Produksi macet di "Antri" lebih dari 5 menit | Actions tidak jalan / gagal sebelum mulai | Studio → Proses → Mesin GitHub → ↻ → **Log** |
| Bot: "Kuota gratis Gemini habis" | kuota harian | tunggu reset ±15.00 WIB; tidak ada yang rusak |
| Bot: "Server Gemini sedang ramai" | server Google padat | coba lagi beberapa menit kemudian |
| Bot: "Kunci Gemini ditolak" | `GEMINI_API_KEY` salah / dicabut | buat kunci baru, ganti secret di GitHub |
| Hasil posting ❌ YouTube "token" / "invalid_grant" | izin YouTube dicabut / kedaluwarsa | Setelan → YouTube → **Ulangi** |
| Hasil posting ❌ Facebook | token halaman dicabut | buat token baru (tabel di atas) |
| Jam 19.00 tidak ada posting & tidak ada pesan bot | cron Cloudflare mati / Worker error | Cloudflare → Worker → Settings → Trigger Events (harus ada `0 * * * *`); Worker → Logs |
| Lampu YT merah di studio | belum/terputus | Setelan → Hubungkan / Ulangi |
| Video tidak bisa diputar di studio | file sudah dibersihkan (lebih dari 14 hari setelah tayang) atau token GitHub bermasalah | normal untuk video lama; selain itu cek `GH_TOKEN` |
| ▶ Dengar: "belum punya contoh" | suara itu belum direkam | Setelan → 🎙️ Buat contoh suara (±10 suara/hari, lanjut otomatis besoknya) |
| Narator membaca kalimat aneh / durasi jauh lebih panjang | model suara ikut membaca petunjuk | mesin otomatis merekam ulang; kalau tetap terjadi, laporkan ke programmer |

## Membaca log

- **Produksi/posting**: GitHub → repo tes → **Actions** → pilih jalan terakhir → buka langkah *Produksi* / *Posting*. Baris `---- NASKAH TERPILIH ----` berisi naskah yang dipakai; baris `[gemini]` berisi alasan model gagal.
- **Worker**: Cloudflare → Worker `studio-v8` → **Logs** (Observability).
- **Hasil video** cadangan 7 hari: halaman jalan Actions → bagian **Artifacts**.

## Tugas rutin

- **Tiap hari**: setujui video di Antrean; setelah unggah TikTok, tekan **✅ Sudah di TikTok**.
- **Tiap bulan**: cek tanggal kedaluwarsa `GH_TOKEN`; buka studio → Setelan → pastikan versi & sambungan hijau.
- **Kuota GitHub Actions** (bila repo privat): 2.000 menit/bulan, satu video ±3 menit.

## Cadangan isi studio (sejak v8.28.0)

Seminggu sekali, sesudah posting harian, setelan + antrean + catatan ide + naskah tersimpan disalin ke gudang privat (rilis `catatan`, berkas `studio-0/1/2.json`, bergantian). Token, izin YouTube, dan PIN tidak ikut. Videonya sendiri memang sudah di gudang.

- **Kalau isi studio di Cloudflare hilang:** GitHub → repo tes → Actions → *Studio v8 - Posting video* → Run workflow → `video_id` = `pulihkan-cadangan`. Hanya mengisi yang hilang, yang masih ada tidak ditimpa. Video yang tadinya Siap tayang kembali ke **Menunggu** supaya tidak tayang dua kali: periksa di YouTube, lalu tekan Terima yang belum tayang. Sesudah itu sambungkan lagi YouTube di Setelan.
- **Membuat cadangan sekarang juga:** langkah sama, `video_id` = `cadangan`.

## Memasang dan mundur

### Memasang versi baru
- **Lewat PR ke `main`**, bukan push langsung: tombol Revert di bawah hanya ada di halaman PR.
- **Jam teraman: 10.05–14.00 WIB, menit 05 sampai 50, saat Antrean → Proses kosong.** Produksi pagi dan susulannya sudah lewat, dan masih ada 5 jam lebih untuk mundur sebelum jam 19.00. Hindari 04.00–09.10 (produksi) dan 19.00–00.10 (posting dan ulangannya). Tidak ada yang perlu dimatikan dulu.
- Yang berganti tidak bersamaan: pipeline langsung (mulai produksi berikutnya), layar paling lama 1 menit, Worker ±3 menit. Semua campurannya sudah diuji, tetapi jangan menyimpan Setelan di menit-menit itu, dan muat ulang studio yang masih terbuka di HP.
- **Tanda berhasil:** angka "Studio v…" paling bawah di Setelan naik. Tetap angka lama sesudah 10 menit: Cloudflare → Worker `studio-v8` → Deployments, lihat pemasangannya gagal atau tidak. Malamnya pastikan 19.00 dan 21.00 tayang.
- Yang menjalankan workflow Produksi dari halaman Actions (mode `gambar`, sampai satu jam): pakai jam 10.05–14.00 juga. Ia ikut antre dengan produksi harian, jadi jangan dimulai antara 02.00 dan 06.30.
- Penguji: `gladi-pindah.mjs`, `gladi-campur.js`, `gladi-layar.js`, `gladi-beban.mjs`, `gladi-mundur.mjs` di `uji-worker/` (caranya di `uji-worker/BACA.md`).

### Mundur ke versi sebelumnya (bisa dari HP)
Data yang sudah tersimpan aman dibaca 8.22.1; tidak ada yang perlu dihapus. Yang perlu ditahan hanya video yang bentuknya belum dikenal versi lama.
1. **Tahan dulu** di studio: di "Siap tayang" tekan ✋ Tahan pada (a) video bertanggal 📆, (b) bagian cerita bersambung yang bertanda "menunggu bagian lain", (c) 🎭 Satir cerita. Tidak ada yang begitu: lewati. Tanpa langkah ini versi lama menayangkan video bertanggal di hari yang salah.
2. **Matikan 🤖 Autopilot Pojok Bersuara** kalau menyala: versi lama membuat video benda, bukan cerita Karin. **Matikan juga 🧠 Belajar mingguan** di tiap akun yang menyala: mematikannya mengembalikan jam atau porsi yang sedang dicoba; versi lama tidak bisa mengembalikannya.
3. Di jam yang sama teramannya dengan memasang, buka github.com di peramban HP → repo `tes` → Pull requests → Closed → PR pemasangannya → **Revert** → Create pull request → Merge.
4. Tunggu ±3 menit, lalu lihat "Studio v…" di Setelan sudah kembali ke angka lama.

Sesudah mundur: jangan menjalankan workflow Produksi mode `gambar` dari `main` (workflow lama tidak mengenalnya dan malah membuat video Satir biasa), dan video yang gambarnya sudah diganti (`gambar-ulang.js`) akan tayang dengan gambar lamanya.

**Darurat, tidak sempat lewat GitHub:** Cloudflare → Worker `studio-v8` → Deployments → pilih pemasangan sebelumnya → Rollback. Hanya Worker yang mundur; Worker lama dengan pipeline dan layar baru sudah diuji jalan. Bertahan sampai ada perubahan berikutnya di `main`, jadi tetap lanjutkan dengan langkah 3.

### Memasang lagi sesudah mundur
Menggabung cabang yang sama **tidak** mengembalikan apa-apa ("Already up to date"), karena GitHub menganggapnya sudah pernah masuk. Buka PR Revert tadi → **Revert** lagi → Merge. Besok jam 03.00 Worker menyamakan lagi daftar video dengan catatannya (tanggal dan nomor episode yang tidak dikenal versi lama), sesudah itu baru lepas ✋ Tahan-nya.

## Untuk programmer

- Mesin gambar: `mesin/` (inti, tokoh, latar, benda, adegan) — deterministik, jalan di Node (`@napi-rs/canvas`) dan browser.
- Pipeline: `pipeline/produksi.js` (orkestra), `naskah.js` (penulis + sutradara), `gemini.js` (cadangan model, batas waktu, pesan ramah), `audio.js` (penyelarasan, musik, SFX, loudnorm), `storyboard.js` (merapikan keluaran AI), `render.js`, `kirim.js`, `posting.js`.
- Uji lokal tanpa kunci: `cd studio-v8 && npm ci && node pipeline/produksi.js --uji` (butuh ffmpeg + espeak-ng).
- Uji di GitHub tanpa Gemini: Actions → *Studio v8 - Produksi video* → Run workflow → `mode` = `uji`.
- Catatan perubahan & keputusan: `RIWAYAT.md` di akar repo.

## Akun per gaya (sejak v8.15.0)
| Gaya | Akun | Jam | Secret GitHub | Token YouTube |
|---|---|---|---|---|
| satir | Setengah Sadar | Setelan utama (19.00) | `FB_PAGE_ID`, `FB_PAGE_TOKEN`, `GEMINI_API_KEY` | Setelan > Sambungan |
| senter | Sorot Misteri | 21.00, Setelan > Sorot Misteri | `FB_PAGE_ID_SENTER`, `FB_PAGE_TOKEN_SENTER`, `GEMINI_API_KEY_SENTER` | Setelan > Sorot Misteri |

- Akun baru tidak menayangkan apa pun sampai "Posting harian" dinyalakan. Selama mati, video yang diterima menunggu di Siap tayang.
- Menambah akun: entri di `AKUN` (worker/worker.js), entri di `pipeline/akun.js`, secret di `studio-v8-posting.yml` dan `studio-v8-produksi.yml`, kartu di `ui/index.html`.
- Menambah jenis video ke akun yang sudah ada (seperti Satir cerita di akun Satir): `produk/BACA.md`.
- TikTok Sorot Misteri sengaja mati (PR: unggah manual dua akun rawan tertukar).

## Tampilan Satir (sejak 23 Des 2026)
- `mesin/satir.js`: tema warna, motif, tata letak tiap templat (tambah fungsi di `V.<templat>`), templat dan latar baru. Hanya berlaku bila `story.profil` = satir.
- `mesin/satir-benda.js`: benda + kata pemicunya. Tambah satu entri, sutradara AI dan pemasang benda otomatis mengenalinya.
- Bingkai pertama video = gambar yang dipakai Facebook/YouTube. Jangan beri animasi masuk yang membuat isinya belum lengkap di bingkai 0.
- Uji: `node pipeline/uji-satir.js <folder>` (harus 0 gagal, lalu lihat `ragam.jpg` dan `benda.jpg`). Pratinjau ke Telegram tanpa kuota: workflow Produksi, mode `naskah`, setelan `{"profil":"satir","pratinjauSatir":["konser","ngetik"]}`. Uji penulis (teks saja): `{"profil":"satir","ujiNaskahSatir":"topik"}`.
- Kembali ke tampilan lama: hapus `'satir.js'` dari daftar di `pipeline/render.js`.

## Facebook: aplikasi Meta harus mode LIVE
Selama aplikasi "Studio AutoPost" di developers.facebook.com masih mode Development, posting lewat API tampak sukses tetapi tidak tersebar ke publik (tayangan 0-3). Setelah menyambungkan halaman baru, selalu pastikan sakelar App Mode = Live. Satu aplikasi dipakai semua halaman (Setengah Sadar dan Sorot Misteri).

## Instagram (sejak v8.25.0)
- Kuncinya sama dengan Facebook: `FB_PAGE_TOKEN…` yang ada sudah ikut mendapat izin Instagram saat pemilik menyetujuinya 28 Des 2026. Bila ada `IG_TOKEN`, `IG_TOKEN_SENTER`, atau `IG_TOKEN_3D` (yang ini terisi), itu yang dipakai. Sakelarnya di Setelan → Platform.
- Instagram mengambil videonya lewat tautan sementara gudang privat (±1 jam, tidak pernah dicetak). Kirim berkas langsung hanya cadangan: 28 Des 2026 ditolak Meta (`ProcessingFailedError`), banyak yang melaporkan hal sama.
- Membuat kunci baru (token HALAMAN): aplikasi Studio AutoPost harus punya izin Instagram (Use cases / Kasus penggunaan → Instagram, jalur Facebook Login). Graph API Explorer → token pengguna dengan izin `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `business_management`, `instagram_basic`, `instagram_content_publish` → **centang ketiga halaman dan ketiga Instagram** (yang tidak dicentang bisa kehilangan izin, termasuk kunci Facebook lama) → Access Token Debugger → Extend → `me/accounts?fields=name,access_token` memakai token panjang itu → salin `access_token` halaman yang benar.
- Sesudah diisi: workflow Posting dengan `video_id` = `cek-akun` (hanya membaca), lalu `uji-video-<id>` dengan `platform` = `{"youtube":false,"facebook":false,"tiktok":false}`: videonya diunggah dan diolah Instagram, tetapi TIDAK diterbitkan.
- Gagal di Instagram tidak menggagalkan yang lain. Menyusulkan satu video: `video_id` = `susul-instagram-<id>`. Periksa dulu akunnya supaya tidak dobel.
- `cek-akun` bilang belum terhubung padahal sudah: isi nomor akunnya di tab Variables, `IG_ID_3D` (atau `IG_ID`, `IG_ID_SENTER`).
- Batas: 2.200 huruf, 30 tagar, video 3 detik sampai 15 menit. Kode `pipeline/instagram.js`, uji `node uji-worker/instagram.js`.

## Facebook: ganti versi Graph API (berikutnya sebelum 29 Juli 2028)
Versinya hanya di `pipeline/akun.js` (`VERSI_GRAPH`, v25.0 sejak 30 Des 2026) dan bisa diganti dari HP tanpa mengubah kode: GitHub → repo tes → Settings → Secrets and variables → Actions → tab **Variables**. Sesudah versi itu dihapus Meta, panggilannya dialihkan sendiri ke versi tertua yang masih ada, jadi posting kemungkinan tetap jalan.
1. Buat variable `FB_GRAPH_VERSI_UJI` = versi baru (bentuknya seperti `v26.0`). Hanya dipakai `cek-akun` dan `uji-video-...`; posting harian belum terpengaruh.
2. Actions → *Studio v8 - Posting video* → Run workflow → `video_id` = `cek-akun`. Lognya harus menulis versi itu dan `SEMUA SAMBUNGAN BAIK`. Hanya membaca.
3. Jalankan lagi dengan `video_id` = `uji-video-<id video yang masih ada di gudang>` dan `platform` = `{"youtube":false,"tiktok":false}`. Hasilnya draf Facebook, tidak terlihat umum. Lognya harus menulis `facebook {"ok":true`. Ulangi untuk satu video tiap akun, lalu lihat drafnya di Meta Business Suite dan hapus.
4. Kalau ketiganya baik: buat `FB_GRAPH_VERSI` = versi itu. Malamnya periksa Reels yang tayang benar-benar terlihat umum.
5. Bermasalah: hapus `FB_GRAPH_VERSI`, langsung kembali ke bawaan (kembali ke cara lama sampai 21 Jan 2027: isi `v21.0`). Isian yang salah bentuk diabaikan.

## Gaya 3D "Benda Bercerita" (sejak 23 Des 2026)

- Mesin terpisah total di `mesin3d/`: `benda.js` (81 tokoh), `tokoh.js` (muka, tangan, kaki, emosi, pose), `latar.js` (11 latar), `pentas.js` (13 jenis adegan, kamera, subtitle), `bangun.js` (naskah + waktu suara -> story, sekaligus pemeriksa arahan), `render3d.js` (Chrome tanpa layar). Gaya lain tidak memuat satu pun berkas ini.
- Naskah: `pipeline/naskah-3d.js` (riset fakta lewat pencarian, 3 calon, arahan adegan, pemeriksa, maksimal satu perbaikan). Angka yang tidak ada di FAKTA membatalkan video. Bank ide + fakta dasar: `pipeline/ide-3d.js` (30 topik).
- Modul `three` dan `puppeteer-core` dipasang sendiri ke folder sementara saat gaya ini dipakai (versi dikunci di `render3d.js`), sengaja tidak ditaruh di `package.json` bersama.
- Menambah benda/latar/adegan: tambahkan di berkasnya, lalu `node mesin3d/uji-3d.js /tmp/uji3d`. Penguji memperbarui `kosakata.json` (daftar yang dibaca penulis naskah), menggambar semuanya, dan gagal bila ada yang rusak. Lihat lembar gambarnya sebelum commit.
- Uji: workflow produksi, setelan `{"profil":"3d"}`; naskah tetap: tambah `"naskahFile":"contoh/contoh-naskah-3d.json"` (tanpa Gemini teks, tetap 1 jatah suara).
- Akun: terdaftar sebagai `3d` (akhiran rahasia `_3D`), tetapi mati sampai pemilik menghubungkan YouTube dan menyalakan Posting harian. Selama belum punya kunci sendiri, uji memakai kunci Gemini bersama milik Satir: jangan diuji sebelum produksi Satir pukul 06.00 selesai.

## Episode khusus Keluarga Karin (sejak 28 Des 2026)
Cara menulisnya di `mesin3d/film/BACA.md` bagian Episode khusus. Menjalankan: seri bertanggal dengan `naskah: contoh/film-khusus-….json`, atau workflow Produksi dengan setelan `{"profil":"3d","naskahFile":"contoh/film-khusus-….json"}`.
- **Jatah suara**: Gemini menerima paling banyak 2 penutur per permintaan dan ±10 permintaan sehari. Naskah dibagi per pasangan yang sering bersahutan: 5 pengisi suara = 3 permintaan, 8 = 4. Batasnya 4 rekaman + 2 rekam ulang = paling banyak 6 permintaan. Naskah yang melanggar ditolak sebelum memakai jatah.
- **Gagal di tengah** (jatah habis, server sibuk): rekaman yang sudah jadi disimpan 21 hari di simpanan GitHub (`suara-khusus-…`). Ulangi produksinya: hanya sisanya yang direkam. Rekaman yang rusak (kata hilang, hening panjang) direkam ulang sendiri satu kali; rusak dua kali = berhenti dengan nama rekamannya. Mengubah satu kalimat hanya merekam ulang pasangan itu.
- **Waktu mesin**: 80 detik video = ±50 menit render, jadi 150 detik = ±94 menit, dengan persiapan dan penyatuan ±110 menit. Karena itu batasnya 180 menit khusus untuk setelan yang memuat `film-khusus`; yang lain tetap 90. Selama itu produksi lain menunggu, jadi buat episode khusus jauh sebelum harinya.
- **Dua video**: `<id>.mp4` (YouTube, Instagram, TikTok) dan `<id>.pendek.mp4` (Facebook), dari render dan rekaman yang sama. Bot mengirim keduanya; tombolnya hanya di video panjang.
- **Facebook dilewati** dengan tulisan "versi pendek untuk Facebook tidak ditemukan": berkas pendeknya tidak ada di gudang. Platform lain tetap tayang. "tanpa versi Facebook" di catatan video: versi pendek hasil rekaman lebih dari 88 detik; kurangi tanda `pendek`.
- Video di atas 90 detik tidak pernah diterima otomatis: selalu menunggu tombol Terima.
- Uji tanpa jatah: `node uji-worker/suara-banyak.js`, `node uji-worker/film-khusus.js`; gambar dengan suara robot: workflow Produksi mode `uji` dengan setelan yang sama.

## Menambah gambar gaya Senter
Semua benda tambahan ada di `mesin/senter-benda.js`. Tambah satu entri: nama, kata pemicu, dan cara menggambarnya. Sutradara, daftar nilai sah, dan daftar benda untuk penulis Gemini membacanya otomatis. Lalu jalankan `node pipeline/uji-benda.js lembar.png` (semua harus "0 gagal") dan lihat lembarnya. Hati-hati kata bermakna ganda (contoh: "kali", "jam dinding", "bulan" untuk waktu).

### Gambar cerita Sorot Misteri (ruangan utuh)
- Gambarnya di `mesin/senter-ruang.js` (daftar `GAMBAR`), kartunya di `pipeline/gambar-sorot.js` (daftar `KARTU`: kapan dipakai, isinya, dan kata yang harus ada di kalimat). Daftar kartu untuk Gemini dibuat otomatis dari situ.
- Kartu meja: `mengetuk_meja` (seseorang mengetuk meja, atau tangannya saja dari atas), `ketukan_bawah_meja` (barang di meja terlonjak), `kolong_meja` (dari samping: kosong atau samar), `mengintip_kolong` (dari samping atau dari dalam kolong), `sekat_meja` (berdua, terlihat, gelap, kosong), `muka_takut` (latarnya mengikuti tempat cerita), `kantor` isi jendela atau hujan.
- Tempat tiap kalimat dilacak `pipeline/tempat-sorot.js`. Kata tempat baru (misalnya "bengkel") ditambah di `KATA`. Kartu baru yang bergambar kasur, kamar, atau rumah WAJIB didaftarkan di `RUMAH` (atau `LUWES` bila bendanya bisa ada di gedung lain), supaya tidak muncul di cerita kantor.
- Tempat salah di video: baca tempat yang dilacak dengan `node -e "console.log(require('./pipeline/tempat-sorot').lacak(['kalimat 1', 'kalimat 2'], { tempat: 'kantor' }))"`.
- Sesudah mengubah: `node uji-worker/gambar-sorot.js`, lalu lihat lembarnya (`alat/lembar-adegan.js`).

## Tanggal tayang (ketiga akun)
- Di naskah (JSON film atau stok cerita): `"tayangTanggal": "2027-02-08"` (WIB) = hanya tayang hari itu, didahulukan dari yang lain, tidak dihitung stok. `"tayangManual": true` = hanya lewat tombol Post, pada harinya diingatkan sekali. `"tayangIkut": "lebaran"` = ikut setelan geser satu hari. Tanpa ketiganya, semua seperti biasa.
- Di HP: Antrean, ketuk 📆 di kartu video. Kotak "🌙 Hari Lebaran bergeser?" muncul selama ada video seri Lebaran; satu setelan untuk semua akun, hilang sendiri sesudah 120 hari.
- Tanggalnya lewat: kembali ke Menunggu dan dikabari sekali (mulai 07.00). Yang ditekan manual diberi kelonggaran 3 hari. Yang belum diterima pada harinya diingatkan sekali.
- Post manual untuk video lain tidak menghilangkan video yang tanggalnya hari itu: hari itu tayang dua.
- Isi tanggal sebelum digeser. Contoh perkiraan Lebaran 10 Maret 2027: H-30 = 8 Februari, H-1 = 9 Maret, minta maaf = 10 Maret dengan `tayangManual`.

### Seri bertanggal yang dibuat sendiri
- Sakelar per akun (`seriTanggal`, sekarang hanya Pojok Bersuara), bawaan MATI, bekerja selama autopilotnya menyala. Mati = tidak ada satu pun permintaan tambahan ke GitHub.
- Daftarnya `stok/bertanggal.json` di repo privat (bukan di sini: isi cerita tidak boleh terbuka). Bentuknya: `{ "akun": { "3d": { "acuan": "2027-03-10", "ikut": "lebaran", "ide": "contoh/lebaran/daftar-ide.json", "tahan": ["id ide bank yang bentrok"], "episode": [{ "id": "lb27-01", "ide": "id di berkas ide", "hari": -30, "naskah": "contoh/film-nama.json" }] } } }`.
  - `hari` = jarak dari acuan. `naskah` hanya bila berkas filmnya sudah jadi, dan harus langsung di `contoh/`; tanpa itu penulis keluarga menulisnya dari idenya. `manual: true` = menunggu tombol Post. `butuhNaskah: true` = jangan dibuat sendiri, pemilik diingatkan tiga hari sebelumnya.
  - `id` dipakai di nama berkas dan catatan Actions yang terbuka: pakai yang netral. Jangan diganti sesudah videonya dibuat, nanti dibuat dua kali.
  - `tahan` berlaku dari 14 hari sebelum episode pertama sampai 14 hari sesudah yang terakhir.
- Periksa sebelum di-push: `STUDIO_PRIVAT=/jalur/repo-privat node alat/periksa-bertanggal.js`. Harus "0 berat".
- Alur: jam produksi, Worker membaca daftarnya sekali (`GH_TOKEN`; repo lain lewat env `GUDANG_REPO`), lalu membuat episode terdekat yang tayang dalam 3 hari dan belum punya video, walau stok penuh. Gagal = terpilih lagi besok, atau jam Kejar stok bila tayangnya paling lama 2 hari lagi. Malam ini belum ada video sama sekali = video biasa didahulukan. Yang dihapus pemilik tidak dibuat lagi.
- Salinan terakhir ada di KV `seriTanggal:<akun>`, dipakai bila GitHub atau daftarnya rusak; mematikan sakelar membuangnya.
- Pemilik menghapus episode lalu ingin dibuat lagi: beri `id` baru di daftarnya.

## Autopilot akun selain Satir (Worker v8.16.0)
- Setelan > kartu akun: Posting harian (`aktif`), Autopilot, jam membuat video, target stok. Bawaan semuanya MATI. Keduanya berdiri sendiri: posting perlu `aktif` + YouTube tersambung, produksi hanya perlu `autopilot`. Setelan yang disimpan sebelum `v: 3` tetap seperti dulu (autopilot tidak bekerja selama akunnya mati) sampai disimpan ulang.
- Alur: jam produksi (Senter 04.00, 3D 05.00; sore server Gemini gratis sering penuh) -> bila stok antre + yang sedang dibuat < target, buat satu video -> `lolosMutuAkun` -> lolos: masuk antrean + tombol Tahan; meragukan: menunggu tombol Terima. Posting satu per hari pada jam posting akun itu.
- Kejar stok (`kejar`, bawaan menyala untuk Sorot dan Karin, hanya bekerja bila autopilotnya menyala): jam produksi + 4, bila stok masih di bawah target, satu video tambahan. Paling banyak sekali sehari (KV `kejar:<akun>:<tanggal>`), hanya bila mesin kosong, tidak jalan bila kegagalan terakhir akun itu karena kuota. Percobaan sore (`jamSusulan`: Sorot 16, Karin 17; KV `susulan:<akun>:<tanggal>`): hanya bila produksi otomatis hari itu ada dan video terakhir akun itu gagal, karena sebab apa pun; kuota gratis sudah pulih pukul 15.00.
- Stok episode Karin: `stok/keluarga.json` di repo privat (`[{ id, berkas, musim? }]`, urutan = urutan produksi) menunjuk `contoh/film-<berkas>.json`; `pipeline/stok-keluarga.js` mengambil yang belum dipakai, tanpa Gemini teks. Habis = penulis otomatis. Menambah: taruh berkas filmnya (`film: true`, `ideId` sama dengan `id`), lalu tambah satu baris. Setelan `stok:false` pada produksi manual melewatinya.
- Jam produksi tiap akun sebaiknya berjarak: GitHub menjalankan satu produksi sekaligus, sisanya antre (`queue: max`). Film Karin memakan 26-35 menit di mesin.
- Ide: `pipeline/pilih-ide.js`. Bank dihabiskan dulu tanpa ulang, lalu Gemini diminta 12 ide baru dan yang mirip dibuang. Catatan ide ada di KV `ideDipakai:<profil>` (400 terakhir).
- `keadaanJob` dihitung per akun: kegagalan satu akun tidak menghentikan pengisian stok akun lain.
- Rahasia akun 3D di GitHub: `GEMINI_API_KEY_3D`, `FB_PAGE_ID_3D`, `FB_PAGE_TOKEN_3D`. Sebelum `GEMINI_API_KEY_3D` diisi, 3D memakai kunci bersama milik Satir: jangan nyalakan autopilotnya.
- Uji: folder `uji-worker/`.

## Tampilan Wadah (Worker v8.17.0)
- Logo di kanan atas = ganti akun. Semua layar mengikuti `AKTIF` (tersimpan di HP). Akun baru yang ditambahkan di `AKUN` (Worker) otomatis muncul; teks kotak idenya di `IDE`, warnanya `body[data-akun=...]{--aksen}` di `ui/index.html`.
- Menu: Buat, Antrean (Proses, Menunggu, Siap tayang, Terposting), Setelan. Alamat lama `?tab=proses` tetap jalan.
- "Menunggu" akun selain Satir memuat status `uji_gaya` dan `gaya_diterima` juga. Gaya tanpa akun (Sketsa) tampil prosesnya di Setengah Sadar, videonya hanya di Telegram.
- Paling banyak 3 produksi berjalan atau menunggu untuk semua akun (`jumlahJobJalan`); yang keempat ditolak dengan pesan. Bergantung pada `queue: max` di workflow produksi: tanpa itu GitHub membatalkan yang ketiga diam-diam, dan batasnya harus kembali 2.
- Produksi yang diam belum tentu mati: yang antre di GitHub tidak pernah melapor. Sampai 40 menit dianggap hidup; sesudah itu Worker melihat keadaannya di GitHub lewat judul run (`Produksi <nomor job>`, dari `run-name` di workflow produksi: jangan diubah). GitHub tidak menjawab: yang antre ditunggu 150 menit, yang sudah berjalan 90 menit. Yang sudah berakhir tanpa laporan langsung berhenti menahan yang lain dan dikabarkan dalam sejam.
- Produksi yang dijalankan tangan dari halaman Actions tidak ikut dihitung dalam batas 3, tetapi tetap ikut antre.
- Facebook selalu tayang publik. Untuk uji tertutup: privasi YouTube = Pribadi dan matikan Facebook di Platform akun itu.
- Uji layar: `node uji-worker/layar.js /tmp/layar` (Chrome ukuran HP + Worker sungguhan di memori).
- Angka penonton (v8.18.0): `/api/angka?profil=` dibaca saat Terposting dibuka, disimpan 3 jam di KV `angka:<profil>`, tidak memakai cron. Gagal = angka lama tetap dipakai, dicoba lagi setelah 10 menit. Hanya YouTube; Facebook belum (tokennya di GitHub, bukan di Worker).
- Belajar mingguan (blok "belajar mingguan" di worker.js, sakelar per akun di Setelan, bawaan mati): cron Senin 10.00-13.00 WIB, satu akun per jam (batas CPU gratis Cloudflare), dicoba lagi jam berikutnya bila angka YouTube gagal dibaca; satu pesan sesudah semuanya selesai. KV `belajar:<akun>` = sakelar, percobaan yang jalan, dan riwayat; KV `catat:<akun>` = angka tiap video, permanen, ±200 huruf per video, hanya terisi selama sakelarnya menyala. Batas bukti ada di `BUKTI` beserta alasannya; mengubahnya = jalankan `uji-worker/belajar-simulasi.mjs` lagi. Yang boleh diubah mesin hanya isi `TUAS`; menambah isinya perlu izin pemilik.
- Bobot jenis pembuka Satir: `setelan.hook` = `{ jenis: kamu|angka|nyata, bobot: 0-100 }`, dipakai `pipeline/hook.js`. Tidak ada isiannya di layar; mematikan sakelar menghapusnya. Kosong = perintah ke penulis sama persis dengan sebelumnya.


## Gudang privat (Worker v8.20.0, sejak 24 Des 2026)
- Mesin tetap di repo publik `tes`; video, naskah stok, dan berkas pemeriksaan di repo privat `studio-gudang`. Dinyalakan dengan mengisi rahasia `GUDANG_TOKEN` di repo `tes`; dikosongkan = hanya Satir berita yang jalan; Satir cerita, Sorot, dan Karin berhenti; dulu kembali ke cara lama tanpa mengubah kode.
- `GUDANG_TOKEN` = token GitHub khusus repo `studio-gudang` (Contents: Read and write). `GH_TOKEN` di Cloudflare juga harus diberi akses ke repo itu (cukup menambah repo di token yang sama, nilainya tidak berubah).
- Repo privat harus punya minimal satu berkas (README); repo kosong tidak bisa dipakai menyimpan rilis.
- Naskah: `studio-gudang/contoh/...` menggantikan `studio-v8/contoh/...` bernama sama; daftar stok Senter di `studio-gudang/stok/senter.json`.
- Token kosong: Satir cerita, Sorot, dan Keluarga Karin berhenti di awal (kuota tidak terpakai) dengan pesan "Isi GUDANG_TOKEN".
- Token kedaluwarsa: Satir tetap disimpan di gudang lama dan bot mengirim peringatan; Senter dan Keluarga Karin gagal dengan pesan "Periksa GUDANG_TOKEN".
- Periksa sambungan: workflow Produksi, `mode` = `naskah`, setelan `{"cekGudang":true}`. Harus `tulis:true, worker:true`.
- Memindahkan video lama: setelan `{"pindahGudang":"salin"}`, periksa di studio, lalu `{"pindahGudang":"hapus"}` (hanya menghapus yang salinannya sama persis).
- Uji: `node uji-worker/gudang.mjs`.
- Uji posting satu akun tanpa menyentuh antrean: workflow Posting, `video_id` = `uji-video-<id video>`, `platform` = `{"facebook":false,"tiktok":false}`. YouTube selalu Pribadi, judulnya diawali [UJI]; hapus sendiri di YouTube Studio.

## Irama narator Satir (v8.5, sejak 25 Des 2026)
- Kecepatan bawaan 0,93 (dulu 1,08), jeda antar kalimat ±0,5 dtk, sebelum kalimat terakhir ±0,8 dtk. Diatur di `IRAMA_SATIR` dan `celahSatir` (`pipeline/produksi.js`); kecepatan juga di Setelan studio.
- Kembali ke cara lama: hapus dua pemakaian itu dan kembalikan `tempo` ke 1,08 di `worker.js`, `produksi.js`, `ui/index.html`.
- Kolom `versiNaskah` di keterangan video: v8.4 = irama lama, v8.5 = irama baru.

## TikTok otomatis lewat Buffer
- Buffer (buffer.com, paket gratis: 3 kanal, paling banyak 10 video menunggu per kanal) yang menayangkan; mesin posting memanggilnya langsung, tidak perlu Claude.
- Secret `BUFFER_KEY`: kunci API dari Buffer → Settings → API. Satu untuk ketiga akun.
- Secret atau Variable (dua-duanya terbaca) `TIKTOK_NAMA` (Setengah Sadar), `TIKTOK_NAMA_SENTER` (Sorot Misteri), `TIKTOK_NAMA_3D` (Pojok Bersuara): nama pengguna TikTok-nya. **Kosong = akun itu diunggah tangan lewat bot seperti biasa.** Cara mematikan: hapus isian itu.
- Gagal = videonya otomatis dikirim ke bot. "Lihat TikTok dulu" = Buffer sudah menerima atau jawabannya tidak sampai; periksa dulu supaya tidak dobel.
- Memeriksa: workflow Posting, `video_id` = `cek-akun`. Mengirim satu video ke TikTok saja: `susul-tiktok-<id video>`.
