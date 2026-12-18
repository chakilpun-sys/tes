/**
 * Bank ide MODE KESEHARIAN (gaya satir "berita kebiasaan").
 * Ditulis tangan, tanpa Gemini. Yang disindir adalah KEBIASAAN, bukan kelompok orang
 * (tidak menyentuh SARA, kelas, fisik, korban). Tiap ide = satu kebiasaan spesifik yang akrab.
 * `bulan` (opsional) = ide musiman, hanya diprioritaskan pada bulan itu (1-12).
 */
const IDE = [
  // makan
  { tema: 'makan', ide: 'Nasi tinggal sedikit di rice cooker, tapi tidak ada yang mau mencucinya' },
  { tema: 'makan', ide: 'Buka kulkas tiga kali dalam sepuluh menit, berharap isinya berubah' },
  { tema: 'makan', ide: 'Bilang diet, tapi gorengan di meja selalu "cuma satu"' },
  { tema: 'makan', ide: 'Mie instan jam dua belas malam yang katanya terakhir kali' },
  { tema: 'makan', ide: 'Bingung mau makan apa, ujungnya pesan yang sama seperti kemarin' },
  { tema: 'makan', ide: 'Sambal dioles setipis rahasia negara, tapi kerupuk habis sendirian' },
  { tema: 'makan', ide: 'Ngaku kenyang, lalu mencicipi makanan orang lain sampai habis' },
  { tema: 'makan', ide: 'Es teh manis yang di pesanan tertulis "kurang manis" tapi tetap manis' },
  // tidur
  { tema: 'tidur', ide: 'Alarm dipasang sepuluh kali, bangun di alarm kesebelas' },
  { tema: 'tidur', ide: 'Bilang tidur jam sepuluh, aslinya scroll HP sampai jam dua' },
  { tema: 'tidur', ide: 'Baru ngantuk persis saat harus bangun' },
  { tema: 'tidur', ide: 'Lima menit lagi, yang ternyata satu jam' },
  { tema: 'tidur', ide: 'Rebahan sebentar sepulang kerja, bangun sudah tengah malam' },
  { tema: 'tidur', ide: 'Mimpi indah selalu terputus tepat sebelum bagian terbaiknya' },
  // mandi dan rumah
  { tema: 'rumah', ide: 'Mandi dipikirkan lama, dikerjakan sebentar, dikeringkan di kasur' },
  { tema: 'rumah', ide: 'Lampu dapur dibiarkan menyala sejak kapan tidak ada yang tahu' },
  { tema: 'rumah', ide: 'Jemuran yang sengaja dibiarkan sampai kering sendiri di dalam rumah' },
  { tema: 'rumah', ide: 'Cucian piring menumpuk, dengan alasan "nanti sekalian"' },
  { tema: 'rumah', ide: 'Colokan charger yang selalu jadi rebutan satu rumah' },
  { tema: 'rumah', ide: 'Remote TV hilang, ternyata duduk di bawah bantal sendiri' },
  { tema: 'rumah', ide: 'Rapi-rapi satu jam, lalu menemukan foto lama dan malah melamun' },
  // kerja dan sekolah
  { tema: 'kerja', ide: 'Rapat satu jam yang sebenarnya cukup dengan satu pesan singkat' },
  { tema: 'kerja', ide: 'Bilang "sudah saya kirim" padahal baru mau dibuka filenya' },
  { tema: 'kerja', ide: 'Deadline besok, produktif baru mulai jam sepuluh malam' },
  { tema: 'kerja', ide: 'Hari Senin terasa lebih panjang dari hari lain, entah kenapa' },
  { tema: 'kerja', ide: 'Menunggu jam pulang sambil melihat jam setiap lima menit' },
  { tema: 'kerja', ide: 'Kopi ketiga yang katanya biar fokus, padahal cuma biar kuat' },
  { tema: 'kerja', ide: 'Sibuk membuat daftar tugas, tapi daftarnya tidak pernah dikerjakan' },
  // gadget dan medsos
  { tema: 'gadget', ide: 'Baterai HP tinggal sepuluh persen, tetap nekat main sampai mati' },
  { tema: 'gadget', ide: 'Mencari HP ke seluruh rumah sambil memegang HP lain' },
  { tema: 'gadget', ide: 'Notifikasi muncul, dibuka, lupa tadi mau ngapain' },
  { tema: 'gadget', ide: 'Menyimpan seribu foto, tidak pernah dilihat lagi satu pun' },
  { tema: 'gadget', ide: 'Kuota habis tepat saat videonya sampai bagian seru' },
  { tema: 'gadget', ide: 'Sinyal hilang di dalam kamar, ada di satu pojok dekat jendela' },
  { tema: 'gadget', ide: 'Ngetik panjang di kolom komentar, lalu dihapus semua' },
  { tema: 'gadget', ide: 'Update aplikasi yang tiap hari minta izin dan tiap hari ditunda' },
  // grup WA dan pergaulan
  { tema: 'pergaulan', ide: 'Grup WhatsApp keluarga: sepi sepanjang tahun, ramai karena satu stiker' },
  { tema: 'pergaulan', ide: 'Dibaca tapi tidak dibalas, karena bingung mau jawab apa' },
  { tema: 'pergaulan', ide: 'Janji ketemu jam tujuh, semua datang jam delapan lewat' },
  { tema: 'pergaulan', ide: 'Bilang "nanti kabari ya", dan keduanya tidak saling mengabari' },
  { tema: 'pergaulan', ide: 'Ngobrol di depan pintu pamit lima belas menit sebelum benar-benar pulang' },
  { tema: 'pergaulan', ide: 'Patungan makan, yang hitung-hitungan selalu yang paling sedikit makan' },
  // jalan dan transportasi
  { tema: 'jalan', ide: 'Macet pagi hari yang selalu "lebih parah dari kemarin"' },
  { tema: 'jalan', ide: 'Lampu sein menyala ke kiri, motornya belok ke kanan' },
  { tema: 'jalan', ide: 'Parkir mundur tiga kali, tetap miring' },
  { tema: 'jalan', ide: 'Ojek online menunggu di titik yang beda dengan di peta' },
  { tema: 'jalan', ide: 'Bensin tinggal garis terakhir, dipaksa sampai SPBU berikutnya' },
  // belanja
  { tema: 'belanja', ide: 'Keranjang belanja online penuh, tapi yang dibayar cuma satu' },
  { tema: 'belanja', ide: 'Beli barang diskon yang sebenarnya tidak dibutuhkan, demi hemat' },
  { tema: 'belanja', ide: 'Cek ongkir dulu, lalu batal beli karena ongkirnya lebih mahal dari barangnya' },
  { tema: 'belanja', ide: 'Belanja ke minimarket mau beli satu barang, keluar membawa lima' },
  { tema: 'belanja', ide: 'Baju baru dibeli, dipakai sekali, lalu masuk lemari untuk selamanya' },
  // uang
  { tema: 'uang', ide: 'Dompet isinya struk, nota, dan satu kartu yang tidak pernah dipakai' },
  { tema: 'uang', ide: 'Tabungan niatnya sepuluh persen, kenyataannya sisa-sisa' },
  { tema: 'uang', ide: 'Cek saldo berkali-kali berharap angkanya bertambah sendiri' },
  { tema: 'uang', ide: 'Gaji masuk pagi, jam makan siang sudah terasa seperti tanggal tua' },
  // musiman
  { tema: 'gajian', ide: 'Tanggal muda: makan enak. Tanggal tua: makan mie. Tanggal tengah: bingung', bulan: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12] },
  { tema: 'hujan', ide: 'Mendung sedikit, jemuran diselamatkan; hujan tidak jadi turun', bulan: [11, 12, 1, 2, 3] },
  { tema: 'hujan', ide: 'Hujan deras tepat saat baru keluar rumah tanpa payung', bulan: [11, 12, 1, 2, 3] },
  { tema: 'ramadan', ide: 'Sahur ditunggu, kalau sudah ada makanan malah bingung mau makan apa', bulan: [2, 3] },
  { tema: 'ramadan', ide: 'Jam empat sore belanja takjil, semua jadi ingin dibeli', bulan: [2, 3] },
  { tema: 'lebaran', ide: 'Pertanyaan pas kumpul keluarga: "kapan" apa pun, selalu ada saja', bulan: [3, 4] },
  { tema: 'akhir tahun', ide: 'Resolusi tahun baru yang tinggal tiga hari bertahan', bulan: [12, 1] },
  { tema: 'akhir tahun', ide: 'Rencana liburan akhir tahun: dibahas ramai, dibatalkan sendiri', bulan: [11, 12] },
  { tema: 'agustus', ide: 'Lomba tujuh belasan: yang paling serius justru yang tidak ikut lomba', bulan: [8] },
  { tema: 'sekolah', ide: 'Tahun ajaran baru: beli perlengkapan, yang terpakai cuma satu pulpen', bulan: [7, 8] }
];
IDE.forEach((x, i) => { x.id = 'kh' + String(i + 1).padStart(2, '0'); });

/**
 * Pilih satu ide: ide musiman bulan ini diprioritaskan (separuh peluang), yang belum dipakai didahulukan.
 * Bila semua sudah dipakai, mulai putaran baru (dipakai dilupakan).
 */
function pilihIde({ dipakai = [], benih = Math.random(), bulan = new Date().getUTCMonth() + 1 } = {}) {
  const pakai = new Set(dipakai);
  let sisa = IDE.filter((x) => !pakai.has(x.id));
  if (!sisa.length) sisa = IDE.slice();
  const musim = sisa.filter((x) => x.bulan && x.bulan.includes(bulan) && x.tema !== 'gajian');
  const kolam = musim.length && benih < 0.5 ? musim : sisa;
  const i = Math.min(kolam.length - 1, Math.floor((benih < 0.5 && musim.length ? benih * 2 : benih) * kolam.length));
  return kolam[i];
}

/** Teks "fakta" untuk penulis naskah (pengganti cuplikan berita). */
function faktaKeseharian(ide) {
  return `- KEBIASAAN SEHARI-HARI (bukan berita): ${ide}\n(Ini bukan kejadian nyata. Laporkan kebiasaan ini seolah berita penting oleh penyiar yang setengah sadar, dengan detail spesifik dan akrab yang dialami banyak orang. Yang disindir adalah KEBIASAANNYA, bukan kelompok orang tertentu. Dilarang menyebut SARA, kelas sosial, fisik, korban, atau nama orang/lembaga nyata. Jangan menambah angka statistik palsu yang terdengar seperti data resmi.)\nSENSITIF: tidak`;
}

module.exports = { IDE, pilihIde, faktaKeseharian };
