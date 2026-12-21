'use strict';
const fs = require('fs');
const path = require('path');
const {bangun} = require('./bangun');

const teks = 'Aku menunjuk tali yang menggantung di dahan.';
const kataTeks = ['Aku','menunjuk','tali','yang','menggantung','di','dahan.'];
const kata = kataTeks.map((w,i)=>({w,kalimat:0,mulai:i*0.65,selesai:i*0.65+0.5,penutur:'narator'}));
const naskah = {
  judul:'Tunjukan pada Tali',
  kalimat:[{teks,arahan:{tigaD:{
    shot:'dekat',
    kamera:{x:0,y:3.1,z:12,fokusX:0,fokusY:1.1,fokusZ:0},
    lingkungan:{langit:'#111a28'},
    entitas:[
      {id:'pohon-utama',jenis:'pohon',posisi:{x:1.8,y:0,z:-0.5},skala:0.85},
      {id:'tali-utama',jenis:'tali',posisi:{x:1.5,y:2.1,z:0},skala:0.9},
      {id:'tokoh-utama',jenis:'sosok',posisi:{x:-1.7,y:-0.7,z:1},skala:1}
    ],
    peristiwa:[{
      subjek:'tokoh-utama',aksi:'menunjuk',target:'tali-utama',emosi:'waspada',
      pose:'lengan_menunjuk',shot:'over-shoulder',
      fungsi_visual:'Tangan tokoh mengarahkan perhatian penonton ke tali yang menjadi petunjuk cerita.',
      waktu:{kalimat:0,kata:[1,2]}
    }]
  }}}]
};
const waktu={durasi:5.8,kalimat:[{mulai:0,selesai:5.8}],kata};
const story=bangun(naskah,waktu,{profil:'3d',id:'demo-event-menunjuk'});
const event=story.adegan[0].data.tigaD.peristiwa[0];
if(event.mulai!==kata[1].mulai || event.selesai!==kata[2].selesai) throw Error('Event tidak mengikuti waktu kata');
if(event.subjek!=='tokoh-utama'||event.target!=='tali-utama'||event.aksi!=='menunjuk') throw Error('Relasi event salah');
let menolak=false;
try {
  const buruk=JSON.parse(JSON.stringify(naskah));
  buruk.kalimat[0].arahan.tigaD.peristiwa[0].target='entitas-hilang';
  bangun(buruk,waktu,{profil:'3d'});
} catch(e) { menolak=/Target peristiwa tidak ditemukan/.test(e.message); }
if(!menolak) throw Error('Target event yang tidak dikenal tidak ditolak');
menolak=false;
try {
  const buruk=JSON.parse(JSON.stringify(naskah));
  buruk.kalimat[0].arahan.tigaD.peristiwa[0].aksi='aksi-acak';
  bangun(buruk,waktu,{profil:'3d'});
} catch(e) { menolak=/belum didukung/.test(e.message); }
if(!menolak) throw Error('Aksi yang belum didukung tidak ditolak');
fs.writeFileSync('/tmp/story-3d-generated.json',JSON.stringify(story,null,2));
console.log('BUILDER_OK',JSON.stringify({adegan:story.adegan.length,durasi:story.durasi,peristiwa:story.adegan[0].data.tigaD.peristiwa.length,mulai:event.mulai,selesai:event.selesai}));
