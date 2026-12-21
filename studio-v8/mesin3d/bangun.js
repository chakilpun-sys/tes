'use strict';

/**
 * Builder profil 3D.
 * Kontrak umum: bangun(naskah, waktu, opsi) -> story.json.
 * Waktu kalimat/kata adalah detik absolut dari awal audio.
 */
const JENIS=new Set(['pohon','tali','rumah','pintu','lampu','sosok','batu']);
const ALIAS={beringin:'pohon',pohon_beringin:'pohon',tambang:'tali',tali_tambang:'tali',rumah_kampung:'rumah',pintu_kamar:'pintu',lentera:'lampu',hantu:'sosok',bayangan:'sosok',orang:'sosok'};
const norm=s=>String(s||'').toLowerCase().trim().replace(/[\s-]+/g,'_');
function jenis(v){const n=norm(v);const x=ALIAS[n]||n;if(!JENIS.has(x))throw Error('Jenis entitas 3D tidak dikenal: '+String(v));return x;}
function ambilEntitas(kalimat,index){
 const arahan=(kalimat.arahan&&kalimat.arahan.tigaD)||{};
 if(Array.isArray(arahan.entitas)&&arahan.entitas.length)return arahan.entitas;
 const teks=String(kalimat.teks||'').toLowerCase(),hasil=[];
 const tambah=(j,id,posisi)=>hasil.push({id,jenis:j,posisi:posisi||{}});
 if(/beringin|pohon|dahan|ranting/.test(teks))tambah('pohon','pohon-utama',{x:0,y:0,z:0});
 if(/tali|simpul|tambang/.test(teks))tambah('tali','tali-utama',{x:0,y:.2,z:1});
 if(/pintu|gagang|rumah/.test(teks))tambah('rumah','rumah-utama',{x:0,y:0,z:0});
 if(/lampu|lentera/.test(teks))tambah('lampu','lampu-utama',{x:2,y:1,z:1});
 if(/sosok|hantu|orang|kakek|aku|seseorang/.test(teks))tambah('sosok','sosok-utama',{x:-.8,y:0,z:1});
 if(!hasil.length)tambah('batu','objek-'+index,{x:0,y:0,z:0});
 return hasil;
}
function bangun(naskah,waktu,opsi={}){
 if(!naskah||!Array.isArray(naskah.kalimat)||!naskah.kalimat.length)throw Error('naskah.kalimat wajib berupa daftar kalimat');
 if(!waktu||!Array.isArray(waktu.kalimat)||waktu.kalimat.length!==naskah.kalimat.length)throw Error('waktu.kalimat harus cocok jumlahnya dengan naskah.kalimat');
 const profil=opsi.profil||'3d';
 if(profil!=='3d')throw Error('Builder ini hanya untuk profil 3d');
 const stabil=new Map();
 const kalimat=naskah.kalimat.map((k,i)=>({teks:String(k.teks||'').trim(),mulai:Number(waktu.kalimat[i].mulai),selesai:Number(waktu.kalimat[i].selesai)}));
 if(kalimat.some(k=>!k.teks||!Number.isFinite(k.mulai)||!Number.isFinite(k.selesai)||k.selesai<=k.mulai))throw Error('Teks atau waktu kalimat tidak sah');
 const adegan=naskah.kalimat.map((k,i)=>{
  const w=waktu.kalimat[i],ar=(k.arahan&&k.arahan.tigaD)||{},entitas=ambilEntitas(k,i).map((e,j)=>{
   const jns=jenis(e.jenis),id=String(e.id||('entitas-'+jns+'-'+j));
   if(!stabil.has(id))stabil.set(id,jns);
   if(stabil.get(id)!==jns)throw Error('ID entitas '+id+' berubah jenis antaradegan');
   return {id,jenis:jns,posisi:e.posisi||{},rotasi:e.rotasi||{},skala:Number(e.skala)||1,putar:Number(e.putar)||0,gerak:e.gerak||undefined};
  });
  const kamera=ar.kamera||{};
  return {templat:'scene_3d',mulai:Number(w.mulai),selesai:Number(w.selesai),kamera:ar.shot||'sedang',kalimat:[i],data:{tigaD:{lingkungan:ar.lingkungan||{langit:'#101827'},kamera:{x:Number(kamera.x)||0,y:Number(kamera.y)||4,z:Number(kamera.z)||11,fokusX:Number(kamera.fokusX)||0,fokusY:Number(kamera.fokusY)||.4,fokusZ:Number(kamera.fokusZ)||0},entitas}}};
 });
 const akhir=Math.max(...kalimat.map(k=>k.selesai));
 return {versi:8,id:String(opsi.id||'3d-'+Date.now().toString(36)),profil,judul:String(naskah.judul||'Cerita 3D'),judulSampul:String(naskah.judulSampul||naskah.judul||'Cerita 3D'),durasi:Number(waktu.durasi)||akhir,kalimat,adegan,kata:Array.isArray(waktu.kata)?waktu.kata:[]};
}
module.exports={bangun,jenis,ambilEntitas};
