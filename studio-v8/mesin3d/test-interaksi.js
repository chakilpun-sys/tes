'use strict';
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const {bangun}=require('./bangun');
const kalimat=['Budi membuka pintu dan masuk ke rumah.','Budi mendengar suara, mundur, mengambil buku, menyerahkan kepada teman, lalu teman meletakkan buku di rak.'];
const rentang=[],kata=[];let t=0;
kalimat.forEach((teks,i)=>{const token=teks.split(/\s+/),mulai=t,selesai=t+token.length*.48;rentang.push({mulai,selesai});token.forEach((w,j)=>kata.push({w,kalimat:i,mulai:mulai+j*.48,selesai:mulai+j*.48+.4,penutur:'narator'}));t=selesai});
const entitasAwal=[
{id:'budi',jenis:'sosok',posisi:{x:-1.25,y:-.8,z:.3},skala:.9},
{id:'teman',jenis:'sosok',posisi:{x:1.05,y:-.8,z:.25},skala:.9},
{id:'pintu',jenis:'pintu',posisi:{x:-1.05,y:-.1,z:-.35},skala:1},
{id:'buku',jenis:'objek',bentuk:'buku',warna:'#4e6688',wajah:{aktif:true,ekspresi:'senang'},posisi:{x:-.85,y:-.3,z:.55},skala:.42},
{id:'rak',jenis:'objek',bentuk:'balok',warna:'#8b6548',posisi:{x:1.65,y:-1,z:-.25},skala:1}
];
const buatEntitas=(daftar)=>daftar.map(e=>({...e,posisi:{...e.posisi},rotasi:{x:0,y:0,z:0}}));
const arahanMasuk={tigaD:{shot:'lebar',lingkungan:{langit:'#d9e1e4',lokasi:'perpustakaan'},kamera:{x:0,y:2.8,z:10.8,fokusX:.15,fokusY:.65,fokusZ:0,gerak:'diam'},entitas:buatEntitas(entitasAwal),peristiwa:[
{subjek:'budi',aksi:'membuka',target:'pintu',waktu:{kalimat:0,kata:[1,2]}},
{subjek:'budi',aksi:'masuk',target:'pintu',waktu:{kalimat:0,kata:[5,6]}}
]}};
const arahanSerah={tigaD:{shot:'lebar',lingkungan:{langit:'#d9e1e4',lokasi:'perpustakaan'},kamera:{x:-.2,y:2.35,z:9.4,fokusX:-.05,fokusY:.55,fokusZ:0,gerak:'diam'},entitas:buatEntitas([
{id:'budi',jenis:'sosok',posisi:{x:-.45,y:-.8,z:.15},skala:.9},
{id:'teman',jenis:'sosok',posisi:{x:.65,y:-.8,z:.1},skala:.9},
{id:'buku',jenis:'objek',bentuk:'buku',warna:'#4e6688',wajah:{aktif:true,ekspresi:'senang'},posisi:{x:-.65,y:-.25,z:.55},skala:.42},
{id:'rak',jenis:'objek',bentuk:'balok',warna:'#8b6548',posisi:{x:1.25,y:-1,z:-.25},skala:.85}
]),peristiwa:[
{subjek:'budi',aksi:'mendengar',target:'teman',waktu:{kalimat:1,kata:[1,2]}},
{subjek:'budi',aksi:'mundur',target:'teman',waktu:{kalimat:1,kata:[3,3]}},
{subjek:'budi',aksi:'mengambil',target:'buku',properti:['buku'],waktu:{kalimat:1,kata:[4,5]}},
{subjek:'budi',aksi:'menyerahkan',target:'teman',properti:['buku'],waktu:{kalimat:1,kata:[6,8]}},
{subjek:'teman',aksi:'meletakkan',target:'rak',properti:['buku'],waktu:{kalimat:1,kata:[10,14]}}
]}};
const naskah={judul:'Budi dan Buku yang Pindah Tangan',kalimat:[
{teks:kalimat[0],arahan:arahanMasuk},
{teks:kalimat[1],arahan:arahanSerah}
]};
const story=bangun(naskah,{durasi:t,kalimat:rentang.map(x=>({mulai:x.mulai,selesai:x.selesai})),kata},{profil:'3d',id:'uji-interaksi-3d'});
const tujuan=path.resolve('keluaran/uji-interaksi-3d.mp4');fs.mkdirSync(path.dirname(tujuan),{recursive:true});
const tmp='/tmp/studio-v8-uji-interaksi-3d.json';fs.writeFileSync(tmp,JSON.stringify(story));
const hasil=spawnSync(process.execPath,['mesin3d/render.js','--story',tmp,'--keluar',tujuan],{stdio:'inherit'});
if(hasil.status!==0)process.exit(hasil.status||1);
if(!fs.existsSync(tujuan)||fs.statSync(tujuan).size<100000)throw Error('MP4 uji interaksi tidak terbentuk atau terlalu kecil');
process.stdout.write('Uji interaksi berhasil: '+tujuan+' ('+fs.statSync(tujuan).size+' byte)\\n');
