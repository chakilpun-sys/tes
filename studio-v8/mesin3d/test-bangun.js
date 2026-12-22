'use strict';
const fs = require('fs');
const assert = require('assert');
const { bangun, jenis } = require('./bangun');
const katalog = require('./aset.json');
const renderer = fs.readFileSync(require('path').join(__dirname, 'render.js'), 'utf8');
assert(renderer.includes('new T.LatheGeometry(torsoPts,28)'), 'Torso karakter harus memiliki bentuk anatomi, bukan kapsul tabung');
assert(renderer.includes('three.module.js') && renderer.includes('import(url)') && renderer.includes('window.THREE=mod'), 'Renderer harus memuat modul Three.js melalui dynamic import');
assert(renderer.includes('const eyes=[],brows=[];'), 'Karakter harus memiliki elemen wajah');
assert(renderer.includes('const buatLengan='), 'Karakter harus memiliki rig lengan');
assert(renderer.includes('rig.eyes.forEach'), 'Karakter harus memiliki kedipan mata deterministik');
assert(renderer.includes("sc.background=new T.Color('#d9e1e4')"), 'Latar bawaan harus terang dan netral, bukan gelap seperti profil horor');
assert(renderer.includes("const ruang=new T.Group()"), 'Renderer harus memiliki set interior yang dapat diaktifkan sesuai isi adegan');
assert(renderer.includes("const rakLatar=new T.Group()"), 'Perpustakaan harus memiliki rak buku latar untuk memberi kedalaman ruang');
assert(renderer.includes("const warnaBukuLatar="), 'Rak latar harus berisi buku dengan variasi warna dan tinggi');
assert(renderer.includes("const karpet=new T.Mesh"), 'Set perpustakaan harus memiliki elemen lantai yang memberi skala dan kedalaman');
assert(renderer.includes("const tanamanMat="), 'Set perpustakaan harus memiliki dekorasi tanaman untuk menghindari latar kosong');
assert(renderer.includes("ruang.visible=lokasi==='perpustakaan'"), 'Set perpustakaan harus dapat dipilih dari arahan lingkungan');
assert(renderer.includes("meja.visible=lokasi==='meja'"), 'Set meja harus dapat dipilih dari arahan lingkungan');
assert(renderer.includes("luar.visible=lokasi==='luar_ruangan'"), 'Set luar ruangan harus dapat dipilih dari arahan lingkungan');
assert(renderer.includes("Lokasi lingkungan 3D tidak dikenal"), 'Lokasi lingkungan yang tidak terdaftar harus ditolak');
assert(renderer.includes("if(e.id==='jendela')"), 'Jendela harus memiliki kusen dan kaca, bukan balok generik');
assert(renderer.includes("else if(e.id==='matahari')"), 'Matahari harus memiliki bentuk cakram dan sumber cahaya, bukan bola polos');
assert(renderer.includes("new T.ExtrudeGeometry"), 'Buku harus memakai geometri sampul dengan ketebalan dan sudut membulat');
assert(renderer.includes("bentukBuku(.94,1.34,.045)"), 'Blok halaman buku harus memiliki proporsi tinggi dan sudut membulat');
assert(renderer.includes("bentukBuku(1.08,1.48,.065)"), 'Sampul buku harus lebih tinggi daripada lebar');
assert(renderer.includes("face.scale.set(.68,.68,.68)"), 'Wajah buku harus lebih kecil agar detail sampul tetap terlihat');
assert(renderer.includes("for(const [x,y,w,h] of [[0,.61,.82,.018]"), 'Sampul buku harus memiliki bingkai dekoratif yang terbaca');
assert(renderer.includes("for(let i=0;i<13;i++){"), 'Tepi halaman buku harus memiliki garis halaman berlapis');
assert(renderer.includes("e.bentuk==='buku'?.48:e.bentuk==='sendok'?.45:.06"), 'Wajah buku dan sendok harus ditempatkan pada bidang yang tepat');
assert(renderer.includes("bentuk==='apel'"), 'Apel harus memiliki badan, tangkai, dan daun khusus');
assert(renderer.includes("bentuk==='pensil'"), 'Pensil harus memiliki badan, ujung grafit, dan penghapus');
assert(renderer.includes("bentuk==='sendok'"), 'Sendok harus memiliki mangkuk dan gagang');
assert(renderer.includes("e.bentuk==='sendok'?.45:.06"), 'Wajah sendok harus berada di mangkuk, bukan gagang');
assert(renderer.includes("bentukBuku(.94,1.34,.045),.38,false"), 'Blok halaman harus cukup tebal agar sisi kertas terbaca');
assert(renderer.includes("blok.position.set(.045,0,-.19)"), 'Blok halaman harus sedikit menonjol dari sampul agar sisi kertas terlihat');
assert(renderer.includes("const pitaPenanda="), 'Buku harus memiliki pita penanda halaman yang khas');
assert(renderer.includes("e.jenis==='objek'&&e.bentuk==='buku'?-0.72:0"), 'Buku harus sedikit diputar agar ketebalan halaman terlihat dari kamera');
assert(renderer.includes("cam.fov=shot==='dekat'?29:shot==='lebar'?36:32"), 'Shot lebar, sedang, dan dekat harus mengubah framing kamera');
assert(renderer.includes('riwayatProperti.forEach'), 'Kepemilikan properti harus dipertahankan antarscene');
assert(renderer.includes("function titikTangan(pelaku,sisi='kanan')") && renderer.includes("lengan.localToWorld(new T.Vector3(0,-.94,.08))"), 'Posisi buku harus mengikuti titik telapak tangan pada rig karakter');
assert(renderer.includes("lengan.rotation.x=-.95"), 'Karakter harus mempertahankan pose tangan saat masih memegang properti');
assert(renderer.includes("benda.position.copy(titikTangan(pemegang,status.sisi||'kanan'))") && renderer.includes("{pemilik:ev.target,sisi:'kiri'}"), 'Setelah serah-terima, benda harus tetap berada di tangan kiri penerima');
assert(renderer.includes("if(subject.userData.rig)subject.userData.rig.armR.rotation.x=-.95*ease;const tangan=titikTangan(subject,'kanan')") && renderer.includes("if(target.userData.rig)target.userData.rig.armL.rotation.x=-.95*ease;const tangan=titikTangan(subject,'kanan')"), 'Lengan kedua karakter harus menjangkau ke depan saat serah-terima');
assert(renderer.includes('riwayatKarakter.forEach'), 'Urutan gerak karakter harus dipertahankan antarscene');
assert(renderer.includes('statusPintu.forEach'), 'Status pintu terbuka/tertutup harus dipertahankan antarscene');
assert(renderer.includes('new Map(s.adegan.flatMap') && renderer.includes('ev.properti||[]'), 'Event yang melintasi batas shot harus dideduplikasi agar riwayat gerak dan properti tidak diterapkan dua kali');
assert(renderer.includes("target.userData.doorLeaf.rotation.y=-1.35*ease"), 'Aksi membuka harus benar-benar mengayunkan daun pintu');
assert(renderer.includes("new T.BoxGeometry(.16,3.05,.3)") && renderer.includes("new T.BoxGeometry(1.72,.22,.3)"), 'Pintu harus berupa kusen dengan bukaan yang bisa dilewati, bukan panel dinding solid');
assert(renderer.includes("subject.position.lerpVectors(base,tujuan,ease)"), 'Aksi masuk harus memindahkan karakter melewati pintu');
assert(renderer.includes("benda.position.lerpVectors(tangan,tanganTujuan,ease)"), 'Aksi menyerahkan harus memindahkan benda ke karakter penerima');
assert(renderer.indexOf('riwayatKarakter.forEach') < renderer.indexOf('const riwayatProperti=new Map()'), 'Posisi karakter harus dihitung sebelum posisi benda mengikuti pemiliknya');
assert(renderer.includes("else if(ev.aksi==='masuk'&&subject){const base=subject.position.clone();") && renderer.includes("else if(ev.aksi==='mundur'&&subject){const base=subject.position.clone();"), 'Aksi masuk dan mundur harus memakai posisi hasil gerak sebelumnya, bukan cache posisi awal');
assert((renderer.match(/const base=subject.position.clone\(\)/g)||[]).length >= 2, 'Aksi masuk dan mundur harus dimulai dari posisi hasil riwayat gerak sebelumnya');
const builderSource = fs.readFileSync(require('path').join(__dirname, 'bangun.js'), 'utf8');
assert(builderSource.includes('Math.ceil(durasiKalimat / 3.2)'), 'Kalimat panjang harus dipecah menjadi shot visual sekitar tiga detik');
assert(builderSource.includes('const peristiwaShot = peristiwa.filter(ev => ev.mulai < selesai && ev.selesai > mulai)'), 'Peristiwa harus dibatasi pada shot yang melintasi waktunya');
assert(builderSource.includes('const fokusAksi = peristiwaShot.find(ev => ev.target) || peristiwaShot[0]'), 'Framing shot lanjutan harus mengikuti pelaku dan sasaran aksi');
assert(builderSource.includes("shotVisual = aksiInteraksi ? shot") && builderSource.includes("shotIndex % 2 === 1") && builderSource.includes("shot: shotVisual"), 'Shot aksi interaksi harus menjaga framing agar perpindahan properti terlihat');
assert(builderSource.includes('const fokus = entitas[shotIndex % entitas.length]'), 'Shot tanpa aksi harus memindahkan fokus ke entitas yang berbeda');
const audioSource = fs.readFileSync(require('path').join(__dirname, '../pipeline/audio.js'), 'utf8');
for (const nama of Object.keys(katalog.sfx)) {
  assert(audioSource.includes("case '" + nama + "'"), 'SFX katalog belum memiliki implementasi audio: ' + nama);
}
for (const nama of Object.keys(katalog.gerakKamera)) {
  const ada = nama === 'diam' ? builderSource.includes("kamera.gerak = kamera.gerak || 'diam'") : renderer.includes("k.gerak==='" + nama + "'");
  assert(ada, 'Gerak kamera katalog belum memiliki implementasi: ' + nama);
}
for (const nama of Object.keys(katalog.entitas)) {
  assert(renderer.includes("e.jenis==='" + nama + "'"), 'Aset katalog belum memiliki implementasi renderer: ' + nama);
}
for (const nama of Object.keys(katalog.aksi)) {
  assert(renderer.includes("ev.aksi==='" + nama + "'"), 'Aksi katalog belum memiliki implementasi renderer: ' + nama);
}
for (const nama of Object.keys(katalog.gerak)) {
  assert(renderer.includes("e.gerak==='" + nama + "'"), 'Gerak katalog belum memiliki implementasi renderer: ' + nama);
}

const teks = 'Aku menunjuk tali yang menggantung di dahan.';
const kataTeks = ['Aku', 'menunjuk', 'tali', 'yang', 'menggantung', 'di', 'dahan.'];
const kataPertama = kataTeks.map((w, i) => ({
  w, kalimat: 0, mulai: i * 0.65, selesai: i * 0.65 + 0.5, penutur: 'narator'
}));
const kataKedua = ['Objek', 'itu', 'melompat.'].map((w, i) => ({
  w, kalimat: 1, mulai: 5.8 + i * 0.65, selesai: 6.3 + i * 0.65, penutur: 'objek'
}));
const kata = [...kataPertama, ...kataKedua];
const daftarEntitas = Object.keys(katalog.entitas).map((jenis, i) => ({
  id: 'entitas-' + jenis,
  jenis,
  posisi: { x: i * 0.2, y: 0, z: 0 },
  rotasi: { x: 0, y: 0, z: 0 },
  skala: 1,
  ...(jenis === 'lampu' ? { gerak: 'naik-turun' } : {}),
  ...(jenis === 'tali' ? { putar: 0.18 } : {}),
  ...(jenis === 'objek' ? { bentuk: 'bola', warna: '#d9a441', wajah: { aktif: true, ekspresi: 'senang' } } : {})
}));
const naskah = {
  judul: 'Uji Kontrak 3D',
  kalimat: [
    {
      teks,
      arahan: { tigaD: {
        shot: 'dekat',
        kamera: { x: 0, y: 3.1, z: 12, fokusX: 0, fokusY: 1.1, fokusZ: 0, gerak: 'dorong', jarak: 0.7 },
        lingkungan: { langit: '#d9e1e4' },
        sfx: [{ jenis: 'whoosh', kata: [1, 2], vol: 0.7, pan: -0.2 }],
        entitas: daftarEntitas,
        peristiwa: [
          { subjek: 'entitas-sosok', aksi: 'menunjuk', target: 'entitas-tali', waktu: { kalimat: 0, kata: [1, 2] } },
          { subjek: 'entitas-sosok', aksi: 'menghitung', target: 'entitas-jam', waktu: { kalimat: 0, kata: [1, 2] } },
          { subjek: 'entitas-tali', aksi: 'tali_mendekat', target: 'entitas-sosok', waktu: { kalimat: 0, kata: [2, 4] } },
          { subjek: 'entitas-tali', aksi: 'melilit', target: 'entitas-tangan', waktu: { kalimat: 0, kata: [2, 4] } },
          { subjek: 'entitas-sosok', aksi: 'menarik', target: 'entitas-dipan', waktu: { kalimat: 0, kata: [3, 6] } },
          { subjek: 'entitas-sosok', aksi: 'berbicara', waktu: { kalimat: 0, kata: [0, 6] } },
          { subjek: 'entitas-sosok', aksi: 'menoleh', target: 'entitas-jam', waktu: { kalimat: 0, kata: [0, 6] } },
          { subjek: 'entitas-sosok', aksi: 'mengangguk', waktu: { kalimat: 0, kata: [0, 6] } },
          { subjek: 'entitas-sosok', aksi: 'menggeleng', waktu: { kalimat: 0, kata: [0, 6] } },
          { subjek: 'entitas-sosok', aksi: 'terkejut', waktu: { kalimat: 0, kata: [0, 6] } },
          { subjek: 'entitas-sosok', aksi: 'berjalan', target: 'entitas-dipan', waktu: { kalimat: 0, kata: [0, 6] } },
          { subjek: 'entitas-sosok', aksi: 'melompat', waktu: { kalimat: 0, kata: [0, 6] } },
          { subjek: 'entitas-objek', aksi: 'berbicara', waktu: { kalimat: 0, kata: [0, 6] } },
          { subjek: 'entitas-objek', aksi: 'menoleh', target: 'entitas-sosok', waktu: { kalimat: 0, kata: [0, 6] } }
        ]
      } }
    },
    {
      teks: 'Objek itu melompat.',
      arahan: { tigaD: {
        shot: 'dekat',
        kamera: { x: 0, y: 3, z: 12, fokusX: 0, fokusY: 1, fokusZ: 0, gerak: 'diam' },
        lingkungan: { langit: '#d9e1e4' },
        entitas: [
          { id: 'entitas-objek', jenis: 'objek', bentuk: 'bola', warna: '#d9a441', wajah: { aktif: true, ekspresi: 'senang' }, posisi: { x: 1, y: 0, z: 0 }, rotasi: { x: 0, y: 0, z: 0 }, skala: 1 },
          { id: 'entitas-sosok', jenis: 'sosok', posisi: { x: -1, y: -0.7, z: 0 }, rotasi: { x: 0, y: 0, z: 0 }, skala: 1 }
        ],
        peristiwa: [
          { subjek: 'entitas-objek', aksi: 'melompat', waktu: { kalimat: 1, kata: [0, 2] } }
        ]
      } }
    }
  ]
};
const waktu = { durasi: 8, kalimat: [{ mulai: 0, selesai: 5.8 }, { mulai: 5.8, selesai: 8 }], kata };
const aksiInteraksi = [
  { subjek: 'entitas-sosok', aksi: 'membuka', target: 'entitas-pintu', waktu: { kalimat: 0, kata: [0, 1] } },
  { subjek: 'entitas-sosok', aksi: 'masuk', target: 'entitas-pintu', waktu: { kalimat: 0, kata: [1, 2] } },
  { subjek: 'entitas-sosok', aksi: 'mendengar', target: 'entitas-objek', waktu: { kalimat: 0, kata: [2, 3] } },
  { subjek: 'entitas-sosok', aksi: 'mundur', target: 'entitas-objek', waktu: { kalimat: 0, kata: [3, 4] } },
  { subjek: 'entitas-sosok', aksi: 'mengambil', target: 'entitas-objek', properti: ['entitas-objek'], waktu: { kalimat: 0, kata: [4, 5] } },
  { subjek: 'entitas-sosok', aksi: 'menyerahkan', target: 'entitas-bayangan', properti: ['entitas-objek'], waktu: { kalimat: 0, kata: [5, 6] } },
  { subjek: 'entitas-bayangan', aksi: 'meletakkan', target: 'entitas-jam', properti: ['entitas-objek'], waktu: { kalimat: 0, kata: [5, 6] } },
  { subjek: 'entitas-sosok', aksi: 'menutup', target: 'entitas-pintu', waktu: { kalimat: 0, kata: [5, 6] } }
];
naskah.kalimat[0].arahan.tigaD.peristiwa.push(...aksiInteraksi);
const story = bangun(naskah, waktu, { profil: '3d', id: 'uji-kontrak-3d' });

const aksiTerbangun = story.adegan.flatMap(a => a.data.tigaD.peristiwa).map(e => e.aksi);
for (const aksi of ['membuka','masuk','mendengar','mundur','mengambil','menyerahkan','meletakkan','menutup']) assert(aksiTerbangun.includes(aksi), 'Aksi interaksi harus lolos builder: ' + aksi);
assert.strictEqual(story.adegan.length, 3, 'Kalimat 5.8 detik harus dipotong menjadi dua shot, kalimat 2.2 detik tetap satu shot');
assert.strictEqual(story.adegan[0].jumlahPotongan, 2);
assert.strictEqual(story.adegan[1].potongan, 2);
assert.strictEqual(story.adegan[0].selesai, story.adegan[1].mulai, 'Potongan visual harus tersambung tanpa jeda');
assert.notStrictEqual(story.adegan[0].data.tigaD.kamera.z, story.adegan[1].data.tigaD.kamera.z, 'Potongan kedua harus memiliki framing kamera berbeda');
assert(story.adegan[1].mulai < story.adegan[1].selesai);
assert.strictEqual(story.adegan[0].data.tigaD.entitas.length, Object.keys(katalog.entitas).length);
assert.strictEqual(story.adegan[0].data.tigaD.peristiwa.length, 19, 'Shot pertama memuat semua event yang waktunya bersinggungan, termasuk lima aksi interaksi tambahan');
assert.strictEqual(story.adegan[1].data.tigaD.peristiwa.length, 17, 'Shot kedua memuat event yang masih bersinggungan tanpa mengulang event yang sudah selesai');
assert.notStrictEqual(story.adegan[1].data.tigaD.kamera.fokusX, story.adegan[0].data.tigaD.kamera.fokusX, 'Shot lanjutan harus memfokuskan aksi, bukan mengulang framing awal');
assert.notStrictEqual(story.adegan[1].data.tigaD.shot, story.adegan[0].data.tigaD.shot, 'Potongan kedua harus berganti skala shot');
assert.strictEqual(story.adegan[2].data.tigaD.peristiwa.length, 1);
assert.deepStrictEqual(story.adegan[2].data.tigaD.peristiwa[0].kata, [7, 9]);
assert.deepStrictEqual(story.adegan[2].data.tigaD.peristiwa[0].kataLokal, [0, 2]);
assert.strictEqual(story.adegan[2].data.tigaD.peristiwa[0].mulai, kata[7].mulai);
assert.strictEqual(story.efekSuara.length, 1);
assert.strictEqual(story.efekSuara[0].jenis, 'whoosh');
assert.strictEqual(story.efekSuara[0].t, kata[1].mulai);
assert.deepStrictEqual(story.efekSuara[0].kata, [1, 2]);
assert.strictEqual(story.adegan[0].data.tigaD.entitas.find(e => e.id === 'entitas-lampu').gerak, 'naik-turun');
assert.strictEqual(story.adegan[0].data.tigaD.entitas.find(e => e.id === 'entitas-tali').putar, 0.18);
assert.strictEqual(story.adegan[0].data.tigaD.peristiwa[0].mulai, kata[1].mulai);
assert.strictEqual(story.adegan[0].data.tigaD.peristiwa[0].selesai, kata[2].selesai);
assert.strictEqual(story.adegan[0].data.tigaD.kamera.gerak, 'dorong');
assert.strictEqual(story.adegan[0].data.tigaD.kamera.jarak, 0.7);
const objekUji = story.adegan[0].data.tigaD.entitas.find(e => e.id === 'entitas-objek');
assert.strictEqual(objekUji.bentuk, 'bola');
assert.strictEqual(objekUji.warna, '#d9a441');
assert.deepStrictEqual(objekUji.wajah, { aktif: true, ekspresi: 'senang' });
for (const nama of Object.keys(katalog.bentukObjek)) {
  assert(renderer.includes("bentuk==='" + nama + "'"), 'Bentuk objek belum memiliki implementasi renderer: ' + nama);
}
assert.strictEqual(jenis('pohon beringin'), 'pohon');
assert.strictEqual(jenis('jam dinding'), 'jam');

function harusMenolak(ubah, pola, pesan) {
  const buruk = JSON.parse(JSON.stringify(naskah));
  ubah(buruk);
  assert.throws(() => bangun(buruk, waktu, { profil: '3d' }), pola, pesan);
}
harusMenolak(n => { n.kalimat[0].arahan.tigaD.entitas[0].jenis = 'benda-acak'; }, /Jenis entitas 3D tidak dikenal/, 'Jenis entitas tak dikenal harus ditolak');
harusMenolak(n => { n.kalimat[0].arahan.tigaD.kamera.gerak = 'kamera-acak'; }, /Gerak kamera belum didukung/, 'Gerak kamera tak dikenal harus ditolak');
harusMenolak(n => { n.kalimat[0].arahan.tigaD.kamera.jarak = -1; }, /tidak boleh negatif/, 'Jarak kamera negatif harus ditolak');
harusMenolak(n => { n.kalimat[0].arahan.tigaD.entitas.find(e => e.jenis === 'objek').bentuk = 'bentuk-acak'; }, /wajib memiliki bentuk yang didukung/, 'Bentuk objek tak dikenal harus ditolak');
harusMenolak(n => { n.kalimat[0].arahan.tigaD.entitas.find(e => e.jenis === 'objek').warna = 'merah'; }, /Warna objek harus berupa HEX/, 'Warna objek harus tervalidasi');
harusMenolak(n => { n.kalimat[0].arahan.tigaD.entitas.find(e => e.jenis === 'objek').wajah.ekspresi = 'acak'; }, /Ekspresi wajah objek tidak dikenal/, 'Ekspresi wajah tak dikenal harus ditolak');
harusMenolak(n => { n.kalimat[0].arahan.tigaD.sfx[0].jenis = 'suara-acak'; }, /Efek suara belum didukung/, 'SFX tak dikenal harus ditolak');
harusMenolak(n => { n.kalimat[0].arahan.tigaD.sfx[0].pan = 2; }, /Pan SFX harus/, 'Pan SFX di luar rentang harus ditolak');
harusMenolak(n => { n.kalimat[0].arahan.tigaD.peristiwa[0].aksi = 'aksi-acak'; }, /Aksi 3D belum didukung renderer/, 'Aksi tak dikenal harus ditolak');
harusMenolak(n => { delete n.kalimat[0].arahan.tigaD.peristiwa[0].target; }, /wajib memiliki target/, 'Aksi yang butuh target harus menolaknya');
harusMenolak(n => { n.kalimat[0].arahan.tigaD.peristiwa[0].subjek = 'entitas-tali'; }, /tidak cocok untuk subjek jenis/, 'Aksi tidak boleh dipasang pada jenis subjek yang salah');
harusMenolak(n => { n.kalimat[0].arahan.tigaD.entitas[0].posisi.x = 'jauh'; }, /harus berupa angka/, 'Koordinat bukan angka harus ditolak');
harusMenolak(n => { n.kalimat[0].arahan.tigaD.entitas[0].skala = -1; }, /lebih besar dari nol/, 'Skala negatif harus ditolak');
harusMenolak(n => { n.kalimat[0].arahan.tigaD.entitas[1].id = n.kalimat[0].arahan.tigaD.entitas[0].id; }, /ID entitas ganda/, 'ID ganda dalam satu adegan harus ditolak');

const waktuTumpangTindih = { ...waktu, kalimat: [{ mulai: 0, selesai: 5.8 }, { mulai: 5, selesai: 7 }] };
assert.throws(() => bangun({ kalimat: [{ teks: 'Satu.' }, { teks: 'Dua.' }] }, waktuTumpangTindih, { profil: '3d' }), /tumpang tindih/);

assert(story.adegan.every(a => ['lebar', 'sedang', 'dekat'].includes(a.data.tigaD.shot)), 'Jenis shot harus diteruskan ke data renderer pada setiap adegan');
fs.writeFileSync('/tmp/story-3d-generated.json', JSON.stringify(story, null, 2));
console.log('BUILDER_OK', JSON.stringify({
  entitas: story.adegan[0].data.tigaD.entitas.length,
  aksi: story.adegan[0].data.tigaD.peristiwa.length,
  durasi: story.durasi,
  gerak: story.adegan[0].data.tigaD.entitas.find(e => e.id === 'entitas-lampu').gerak,
  putar: story.adegan[0].data.tigaD.entitas.find(e => e.id === 'entitas-tali').putar
}));

assert(renderer.indexOf('const pohonLuar') < renderer.indexOf('const mat='), 'Set luar ruangan tidak boleh memakai material sebelum deklarasi');
assert(renderer.includes('color:0x805033,roughness:.9'), 'Batang pohon luar memakai material lokal');
assert(renderer.includes('color:0x294f37,roughness:1'), 'Daun pohon luar memakai material lokal');

const ui3d = fs.readFileSync(require('path').join(__dirname, '../ui/index.html'), 'utf8');
const profil3d = fs.readFileSync(require('path').join(__dirname, '../pipeline/profil.js'), 'utf8');
const produksi3d = fs.readFileSync(require('path').join(__dirname, '../pipeline/produksi.js'), 'utf8');
const worker3d = fs.readFileSync(require('path').join(__dirname, '../worker/worker.js'), 'utf8');
assert(ui3d.includes('id="bGaya3D"') && ui3d.includes("produksi({ judul: t }, $('#bGaya3D'), '3d')"), 'Profil 3D harus memiliki jalur uji gaya dari Studio');
assert(ui3d.includes('id="bManual3D"') && ui3d.includes("'3d', 'produksi'"), 'Profil 3D harus memiliki jalur produksi reguler setelah diterima');
assert(profil3d.includes("renderer: '3d'"), 'Profil Pengetahuan 3D harus terdaftar pada katalog profil');
assert(profil3d.includes('targetKata: 145') && profil3d.includes('145 kata untuk durasi 60-80 detik'), 'Target kata profil Pengetahuan 3D harus selaras dengan durasi sasaran');
assert(produksi3d.includes("prof.nama !== 'satir' && setelan.ujiGaya !== false"), 'Produksi reguler profil non-Satir harus dapat melewati jalur uji setelah diterima');
assert(worker3d.includes("gayaDiterima:' + profil") && worker3d.includes("b.mode === 'produksi' ? 'produksi' : 'uji'"), 'Worker harus mengunci produksi reguler sampai gaya diterima');

assert(produksi3d.includes("ujiGaya: prof.nama !== 'satir' && setelan.ujiGaya !== false"), 'Metadata video harus menyimpan mode uji/produksi agar revisi mempertahankan jalur yang benar');
assert(worker3d.includes("v.ujiGaya === false ? 'produksi' : 'uji'"), 'Revisi video 3D harus mempertahankan mode produksi atau uji semula');
