'use strict';

// Sutradara manual untuk paket cerita Senter "Simpul Tali Beringin".
// Tidak menebak objek dari teks: setiap shot dan peristiwa ditulis eksplisit.
const fs=require('fs');
const path=require('path');
const input=path.resolve(process.argv[2]||'contoh/senter-3d/story.json');
const output=path.resolve(process.argv[3]||'/tmp/story-senter-3d.json');
const story=JSON.parse(fs.readFileSync(input,'utf8'));
const shots=[
 {ids:['pohon','tali','tokoh'],camera:[0,4.3,13,0,1.7,0],light:'#e7a45b',shot:'lebar'},
 {ids:['pohon','tali','tokoh'],camera:[-3,3.4,10,0,1.2,0],light:'#e7a45b',shot:'sedang'},
 {ids:['dipan','lampu','tokoh'],camera:[0,3.2,9,0,.5,0],light:'#d99b57',shot:'sedang'},
 {ids:['jam','tali','tokoh'],camera:[0,2.8,8,0,1.4,0],light:'#6687aa',shot:'dekat'},
 {ids:['lorong','tali','tokoh','pintu'],camera:[0,3.1,12,0,.8,0],light:'#536b8d',shot:'lebar'},
 {ids:['pintu','tali','tokoh'],camera:[0,2.6,7,0,.7,0],light:'#536b8d',shot:'dekat'},
 {ids:['jam','tali','tokoh'],camera:[1,2.7,8,0,.7,0],light:'#536b8d',shot:'sedang'},
 {ids:['pintu','tali','tangan'],camera:[0,2.2,6,0,.1,0],light:'#8c303b',shot:'dekat'},
 {ids:['pintu','bayangan'],camera:[0,2.8,8,0,.8,0],light:'#536b8d',shot:'sedang'}
];
const objects={
 pohon:{id:'pohon-utama',jenis:'pohon',posisi:{x:1.8,y:0,z:-1.2},skala:1.15},
 tali:{id:'tali-utama',jenis:'tali',posisi:{x:1.2,y:.4,z:.2},skala:1.05},
 tokoh:{id:'tokoh-utama',jenis:'sosok',posisi:{x:-1.8,y:-.8,z:1.4},skala:1.05},
 dipan:{id:'dipan-kamar',jenis:'dipan',posisi:{x:-.5,y:-.9,z:-.8},skala:1},
 lampu:{id:'lampu-kamar',jenis:'lampu',posisi:{x:2.2,y:1.1,z:-.2},skala:.8},
 jam:{id:'jam-dinding',jenis:'jam',posisi:{x:0,y:1.7,z:-1},skala:1},
 lorong:{id:'lorong-rumah',jenis:'lorong',posisi:{x:0,y:0,z:-1},skala:1.2},
 pintu:{id:'pintu-kamar',jenis:'pintu',posisi:{x:0,y:-.2,z:-.8},skala:1.1},
 tangan:{id:'tangan-dekat',jenis:'tangan',posisi:{x:-1.2,y:-.8,z:1.1},skala:1.1},
 bayangan:{id:'bayangan-kakek',jenis:'bayangan',posisi:{x:0,y:-.8,z:-.2},skala:1.25}
};
function norm(s){return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'');}
function wordRange(sentence, phrase){
 const tokens=story.kata.map((w,i)=>({w:String(w.w||''),i,kalimat:Number(w.kalimat)})).filter(x=>x.kalimat===sentence);
 const target=phrase.map(norm);
 for(let i=0;i<=tokens.length-target.length;i++){
  if(target.every((w,j)=>norm(tokens[i+j].w)===w))return [tokens[i].i,tokens[i+target.length-1].i];
 }
 throw Error('Frasa event tidak ditemukan pada kalimat '+sentence+': '+phrase.join(' '));
}
const events=[
 {kalimat:5,phrase:['menghitung','simpulnya'],aksi:'menghitung',subjek:'tokoh-utama',target:'tali-utama',fungsi:'Telunjuk tokoh menghitung tujuh simpul pada tali.'},
 {kalimat:8,phrase:['simpul','terlepas'],aksi:'simpul_lepas',subjek:'tali-utama',target:null,fungsi:'Satu simpul terbuka dan lepas setelah dentang.'},
 {kalimat:9,phrase:['diseret','pelan'],aksi:'tali_mendekat',subjek:'tali-utama',target:'lorong-rumah',fungsi:'Tali bergerak sendiri di lantai menuju rumah.'},
 {kalimat:10,phrase:['simpul','kedua','lepas'],aksi:'simpul_lepas',subjek:'tali-utama',target:null,fungsi:'Simpul kedua terlepas; tali bertambah dekat.'},
 {kalimat:11,phrase:['makin','dekat'],aksi:'tali_mendekat',subjek:'tali-utama',target:'pintu-kamar',fungsi:'Jarak tali ke pintu menyusut.'},
 {kalimat:12,phrase:['berhenti','tepat'],aksi:'tali_mendekat',subjek:'tali-utama',target:'pintu-kamar',fungsi:'Tali berhenti tepat di balik pintu.'},
 {kalimat:15,phrase:['simpul','ketujuh','terlepas'],aksi:'simpul_lepas',subjek:'tali-utama',target:null,fungsi:'Simpul terakhir lepas dari tali.'},
 {kalimat:16,phrase:['terasa','ditarik'],aksi:'menarik',subjek:'tangan-dekat',target:'pintu-kamar',fungsi:'Jari tokoh tertarik ke arah pintu.'},
 {kalimat:17,phrase:['melilit','jariku'],aksi:'melilit',subjek:'tali-utama',target:'tangan-dekat',fungsi:'Ujung tali melilit jari dan menariknya.'},
 {kalimat:18,phrase:['turun','sendiri'],aksi:'gagang_bergerak',subjek:'pintu-kamar',target:null,fungsi:'Gagang pintu bergerak tanpa disentuh.'}
];
const bySentence=new Map();
for(const e of events){
 const range=wordRange(e.kalimat,e.phrase);
 const item={subjek:e.subjek,aksi:e.aksi,target:e.target,emosi:'tegang',pose:'aksi',shot:'detail',fungsi_visual:e.fungsi,kalimat:e.kalimat,kata:range,mulai:story.kata[range[0]].mulai,selesai:story.kata[range[1]].selesai};
 if(!bySentence.has(e.kalimat))bySentence.set(e.kalimat,[]);
 bySentence.get(e.kalimat).push(item);
}
story.adegan=story.adegan.map((scene,index)=>{
 const spec=shots[index];if(!spec)throw Error('Jumlah adegan melebihi peta sutradara');
 const entitas=spec.ids.map(id=>({...objects[id],posisi:{...objects[id].posisi}}));
 const ids=new Set(entitas.map(e=>e.id));
 const kalimat=scene.kalimat||[];
 const peristiwa=kalimat.flatMap(i=>bySentence.get(i)||[]);
 for(const e of peristiwa){if(!ids.has(e.subjek)||e.target&&!ids.has(e.target))throw Error('Subjek/target event tidak ada dalam shot '+index+': '+e.aksi);}
 scene.data=scene.data||{};
 scene.data.tigaD={
  lingkungan:{langit:spec.light,warnaCahaya:spec.light,atmosfer:index>=3?'malam':'senja'},
  kamera:{x:spec.camera[0],y:spec.camera[1],z:spec.camera[2],fokusX:spec.camera[3],fokusY:spec.camera[4],fokusZ:spec.camera[5],shot:spec.shot},
  entitas,peristiwa
 };
 return scene;
});
story.profil='3d';
story.judul='Simpul Tali Beringin';
story.id='senter-3d-simpul-tali';
story.gayaVisual='realisme-stylized-3d';
fs.writeFileSync(output,JSON.stringify(story,null,2));
console.log('STORY_3D_OK',JSON.stringify({durasi:story.durasi,adegan:story.adegan.length,kalimat:story.kalimat.length,entitas:[...new Set(story.adegan.flatMap(a=>a.data.tigaD.entitas.map(e=>e.jenis)))],peristiwa:story.adegan.reduce((n,a)=>n+a.data.tigaD.peristiwa.length,0)}));
