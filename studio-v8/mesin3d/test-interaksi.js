'use strict';
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process');
const {bangun}=require('./bangun');
const kalimat=['Budi membuka pintu dan masuk ke rumah.','Budi mendengar suara, mundur, mengambil buku, menyerahkan kepada teman, lalu teman meletakkan buku di rak.'];
const rentang=[],kata=[];let t=0;
kalimat.forEach((teks,i)=>{const token=teks.split(/\s+/),mulai=t,selesai=t+token.length*.48;rentang.push({mulai,selesai});token.forEach((w,j)=>kata.push({w,kalimat:i,mulai:mulai+j*.48,selesai:mulai+j*.48+.4,penutur:'narator'}));t=selesai});
const entitas=[
{id:'budi',jenis:'sosok',posisi:{x:-1.25,y:-.8,z:.3},skala:.9},
{id:'teman',jenis:'sosok',posisi:{x:1.05,y:-.8,z:.25},skala:.9},
{id:'pintu',jenis:'pintu',posisi:{x:-1.05,y:-.1,z:-.35},skala:1},
{id:'buku',jenis:'objek',bentuk:'buku',warna:'#4e6688',wajah:{aktif:true,ekspresi:'senang'},posisi:{x:-.85,y:-.3,z:.55},skala:.42},
{id:'rak',jenis:'objek',bentuk:'balok',warna:'#8b6548',posisi:{x:1.65,y:-1,z:-.25},skala:1}
];
const buatArahan=peristiwa=>({tigaD:{shot:'lebar',lingkungan:{langit:'#d9e1e4',lokasi:'perpustakaan'},kamera:{x:0,y:2.8,z:10.8,fokusX:.15,fokusY:.65,fokusZ:0,gerak:'diam'},entitas:entitas.map(e=>({...e,posisi:{...e.posisi},rotasi:{x:0,y:0,z:0}})),peristiwa}});
const event=(kal,subjek,aksi,target,a,b,properti)=>({subjek,aksi,target,...(properti?{properti}:{}),waktu:{kalimat:kal,kata:[a,b]}});
const naskah={judul:'Budi dan Buku yang Pindah Tangan',kalimat:[
{teks:kalimat[0],arahan:buatArahan([event(0,'budi','membuka','pintu',1,2),event(0,'budi','masuk','pintu',5,6)])},
{teks:kalimat[1],arahan:buatArahan([event(1,'budi','mendengar','teman',1,2),event(1,'budi','mundur','teman',3,3),event(1,'budi','mengambil','buku',4,5,['buku']),event(1,'budi','menyerahkan','teman',6,8,['buku']),event(1,'teman','meletakkan','rak',10,14,['buku'])])}
]};
const story=bangun(naskah,{durasi:t,kalimat:rentang.map(x=>({mulai:x.mulai,selesai:x.selesai})),kata},{profil:'3d',id:'uji-interaksi-3d'});
const tujuan=path.resolve('keluaran/uji-interaksi-3d.mp4');fs.mkdirSync(path.dirname(tujuan),{recursive:true});
const tmp='/tmp/studio-v8-uji-interaksi-3d.json';fs.writeFileSync(tmp,JSON.stringify(story));
const hasil=spawnSync(process.execPath,['mesin3d/render.js','--story',tmp,'--keluar',tujuan],{stdio:'inherit'});
if(hasil.status!==0)process.exit(hasil.status||1);
if(!fs.existsSync(tujuan)||fs.statSync(tujuan).size<100000)throw Error('MP4 uji interaksi tidak terbentuk atau terlalu kecil');
process.stdout.write('Uji interaksi berhasil: '+tujuan+' ('+fs.statSync(tujuan).size+' byte)\n');
