'use strict';
const fs=require('fs');
const story=JSON.parse(fs.readFileSync(process.argv[2]||'/tmp/story-senter-3d.json','utf8'));
if(story.adegan.length!==9)throw Error('Harus ada 9 adegan');
if(story.kalimat.length!==20)throw Error('Kalimat sumber berubah');
const events=story.adegan.flatMap(a=>a.data?.tigaD?.peristiwa||[]);
if(events.length!==10)throw Error('Jumlah peristiwa tidak sesuai: '+events.length);
const ids=new Set(story.adegan.flatMap(a=>a.data.tigaD.entitas.map(e=>e.id)));
for(const e of events){
 if(!ids.has(e.subjek))throw Error('Subjek hilang: '+e.subjek);
 if(e.target&&!ids.has(e.target))throw Error('Target hilang: '+e.target);
 if(!Number.isFinite(e.mulai)||!Number.isFinite(e.selesai)||e.selesai<=e.mulai)throw Error('Waktu peristiwa tidak sah');
 const [a,b]=e.kata;
 if(story.kata[a].kalimat!==e.kalimat||story.kata[b].kalimat!==e.kalimat)throw Error('Event tidak sinkron dengan kalimat');
}
for(let i=1;i<story.adegan.length;i++)if(story.adegan[i].mulai<story.adegan[i-1].selesai-.05)throw Error('Adegan tumpang tindih');
console.log('SENTER_3D_STORY_OK',JSON.stringify({durasi:story.durasi,adegan:story.adegan.length,kalimat:story.kalimat.length,entitas:[...ids].length,peristiwa:events.length}));
