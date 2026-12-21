#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process'),puppeteer=require('puppeteer');
const KATALOG=require('./aset.json');
const arg=k=>{const i=process.argv.indexOf('--'+k);return i<0?'':process.argv[i+1]};
const story=JSON.parse(fs.readFileSync(path.resolve(arg('story')||'contoh/story-3d.json'),'utf8'));
const out=path.resolve(arg('keluar')||'/tmp/uji-gaya-3d.mp4'),audio=arg('audio'),W=720,H=1280,FPS=30;
function valid(s){
 if(!Array.isArray(s.adegan)||!Array.isArray(s.kalimat)||!Number.isFinite(Number(s.durasi))||Number(s.durasi)<=0)throw Error('story.json tidak lengkap');
 const jenis=new Set(Object.keys(KATALOG.entitas||{})),gerak=new Set(Object.keys(KATALOG.gerak||{})),aksi=KATALOG.aksi||{},stabil=new Map();
 s.adegan.forEach((a,i)=>{
  const d=a.data?.tigaD;
  if(!a.templat||!Number.isFinite(a.mulai)||!Number.isFinite(a.selesai)||a.selesai<=a.mulai||!Array.isArray(a.kalimat)||!a.kalimat.length||!d||!Array.isArray(d.entitas)||!d.entitas.length)throw Error('Kontrak 3D tidak sah pada adegan '+i);
  const lokal=new Map();
  d.entitas.forEach(e=>{
   if(!e.id||!jenis.has(e.jenis))throw Error('Entitas tidak terdaftar di katalog: '+String(e.id||e.jenis));
   if(lokal.has(e.id))throw Error('ID entitas ganda pada adegan '+i+': '+e.id);
   if(stabil.has(e.id)&&stabil.get(e.id)!==e.jenis)throw Error('Jenis entitas berubah antaradegan: '+e.id);
   lokal.set(e.id,e);stabil.set(e.id,e.jenis);
   if(e.gerak&&!gerak.has(e.gerak))throw Error('Gerak entitas tidak dikenal: '+e.gerak);
   if(e.putar!=null&&!Number.isFinite(Number(e.putar)))throw Error('Putaran entitas tidak sah: '+e.id);
   for(const sumbu of ['x','y','z'])for(const v of [e.posisi?.[sumbu],e.rotasi?.[sumbu]])if(v!=null&&!Number.isFinite(Number(v)))throw Error('Transformasi entitas tidak sah: '+e.id);
   if(e.skala!=null&&(!Number.isFinite(Number(e.skala))||Number(e.skala)<=0))throw Error('Skala entitas tidak sah: '+e.id);
  });
  const peristiwa=d.peristiwa||[];
  if(!Array.isArray(peristiwa))throw Error('Daftar peristiwa harus berupa array pada adegan '+i);
  peristiwa.forEach(ev=>{
   const spec=aksi[ev.aksi];
   if(!spec)throw Error('Aksi tidak terdaftar di katalog: '+String(ev.aksi));
   if(!lokal.has(ev.subjek))throw Error('Subjek peristiwa tidak ditemukan: '+String(ev.subjek));
   if(spec.targetWajib&&!ev.target)throw Error('Target wajib untuk aksi '+ev.aksi);
   if(ev.target&&!lokal.has(ev.target))throw Error('Target peristiwa tidak ditemukan: '+String(ev.target));
   if(Array.isArray(spec.subjekJenis)&&!spec.subjekJenis.includes(lokal.get(ev.subjek).jenis))throw Error('Jenis subjek tidak cocok untuk aksi '+ev.aksi);
   if(!Number.isFinite(Number(ev.mulai))||!Number.isFinite(Number(ev.selesai))||Number(ev.selesai)<=Number(ev.mulai))throw Error('Waktu peristiwa tidak sah: '+ev.aksi);
  });
 });
}
valid(story);
(async()=>{
const browser=await puppeteer.launch({headless:true,args:['--no-sandbox','--disable-setuid-sandbox','--use-gl=angle','--use-angle=swiftshader-webgl','--ignore-gpu-blocklist','--enable-webgl','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--disable-gpu-sandbox']});
const page=await browser.newPage();await page.setViewport({width:W,height:H,deviceScaleFactor:1});
await page.setContent('<html><head><style>body{margin:0;background:#101827;font-family:Arial}#cap{position:absolute;bottom:7%;left:5%;right:5%;text-align:center;color:white;font-size:38px;font-weight:bold;text-shadow:0 3px 5px black,2px 2px black,-2px -2px black}#ttl{position:absolute;top:5%;width:100%;text-align:center;color:#ffd36a;font-size:28px;font-weight:bold;text-shadow:0 2px 5px black}</style></head><body><div id="ttl"></div><div id="cap"></div></body></html>');
await page.addScriptTag({path:path.join(path.dirname(require.resolve('three')),'three.min.js')});
await page.evaluate(s=>{
const T=THREE,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(720,1280);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.outputColorSpace=T.SRGBColorSpace;document.body.appendChild(r.domElement);
const sc=new T.Scene();sc.background=new T.Color('#101827');sc.fog=new T.Fog('#101827',12,28);
const cam=new T.PerspectiveCamera(36,720/1280,.1,100);cam.position.set(0,4,11);
sc.add(new T.HemisphereLight(0xc4dcff,0x2a1a12,2));const sun=new T.DirectionalLight(0xffd9a5,3);sun.position.set(-4,8,6);sun.castShadow=true;sc.add(sun);const fill=new T.PointLight(0x3b8dff,25,18);fill.position.set(4,3,3);sc.add(fill);
const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({color:0x182638,roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-2.2;floor.receiveShadow=true;sc.add(floor);
const mat={wood:new T.MeshStandardMaterial({color:0x805033}),leaf:new T.MeshStandardMaterial({color:0x294f37}),rope:new T.MeshStandardMaterial({color:0xc6a16b}),gold:new T.MeshStandardMaterial({color:0xd9ad55,metalness:.5,roughness:.3}),lamp:new T.MeshStandardMaterial({color:0xffc45b,emissive:0xff8b24,emissiveIntensity:1.4}),shadow:new T.MeshStandardMaterial({color:0x171b29}),door:new T.MeshStandardMaterial({color:0x573522})};
const objs=new Map();
function create(e){let g=new T.Group();
if(e.jenis==='pohon'){g.add(new T.Mesh(new T.CylinderGeometry(.35,.65,5,10),mat.wood));g.children[0].position.y=.3;for(let i=0;i<7;i++){let b=new T.Mesh(new T.CylinderGeometry(.08,.16,2.5,7),mat.wood);b.position.set(Math.sin(i*2.4)*1.1,1.6,Math.cos(i*2.4)*.6);b.rotation.z=i%2?-.7:.7;g.add(b)}for(let i=0;i<24;i++){let l=new T.Mesh(new T.IcosahedronGeometry(.48,1),mat.leaf);l.position.set(Math.sin(i*12.9)*2,2.5+(i%5)*.25,Math.cos(i*12.9)*1.3);l.scale.set(1.4,.9,1);g.add(l)}}
else if(e.jenis==='tali'){let pts=[];for(let i=0;i<=60;i++){let x=-1.8+i*.06;pts.push(new T.Vector3(x,1.2+Math.sin(i/60*Math.PI*2)*.24,0))}g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),90,.055,8,false),mat.rope));for(let i=0;i<7;i++){let k=new T.Mesh(new T.TorusGeometry(.14,.045,6,14),mat.rope);k.position.set(-1.5+i*.5,1.2+Math.sin(i/6*Math.PI*2)*.24,0);g.add(k)}}
else if(e.jenis==='rumah'||e.jenis==='pintu'){let w=new T.Mesh(new T.BoxGeometry(4.5,4,.35),new T.MeshStandardMaterial({color:0x756b5e}));g.add(w);let d=new T.Mesh(new T.BoxGeometry(1.25,2.7,.18),mat.door);d.position.set(.65,-.65,.25);g.add(d);let h=new T.Mesh(new T.SphereGeometry(.09,12,10),mat.gold);h.position.set(1.12,-.65,.4);g.add(h)}
else if(e.jenis==='lampu'){let b=new T.Mesh(new T.CylinderGeometry(.22,.3,.2,16),mat.gold);g.add(b);let bulb=new T.Mesh(new T.SphereGeometry(.35,20,16),mat.lamp);bulb.position.y=.45;g.add(bulb);let light=new T.PointLight(0xffa43b,18,6);light.position.y=.5;g.add(light)}
else if(e.jenis==='jam'){const face=new T.Mesh(new T.CylinderGeometry(.72,.72,.12,40),new T.MeshStandardMaterial({color:0xd9d1b9,roughness:.85}));face.rotation.x=Math.PI/2;g.add(face);const rim=new T.Mesh(new T.TorusGeometry(.74,.075,10,40),mat.gold);g.add(rim);for(let i=0;i<12;i++){const mark=new T.Mesh(new T.BoxGeometry(.035,.12,.025),mat.shadow);const a=i*Math.PI/6;mark.position.set(Math.sin(a)*.57,Math.cos(a)*.57,.09);g.add(mark)}const hand1=new T.Mesh(new T.BoxGeometry(.035,.38,.035),mat.shadow);hand1.position.set(0,.16,.12);g.add(hand1);const hand2=new T.Mesh(new T.BoxGeometry(.03,.28,.03),mat.shadow);hand2.rotation.z=-.8;hand2.position.set(.1,-.03,.13);g.add(hand2);g.userData.clockHands=[hand1,hand2]}
else if(e.jenis==='dipan'){const frame=new T.Mesh(new T.BoxGeometry(4,.42,1.8),mat.wood);frame.position.y=-.65;g.add(frame);const mattress=new T.Mesh(new T.BoxGeometry(3.8,.28,1.65),new T.MeshStandardMaterial({color:0x7b8792,roughness:1}));mattress.position.y=-.35;g.add(mattress);for(const x of [-1.7,1.7])for(const z of [-.65,.65]){const leg=new T.Mesh(new T.CylinderGeometry(.07,.09,.6,8),mat.wood);leg.position.set(x,-1,z);g.add(leg)}}
else if(e.jenis==='lorong'){const wallMat=new T.MeshStandardMaterial({color:0x343b48,roughness:1});for(const x of [-2.4,2.4]){const wall=new T.Mesh(new T.BoxGeometry(.18,4.5,10),wallMat);wall.position.set(x,.1,-2);g.add(wall)}const floor=new T.Mesh(new T.BoxGeometry(5,.12,12),new T.MeshStandardMaterial({color:0x55545a,roughness:1}));floor.position.set(0,-2.05,-2);g.add(floor);const end=new T.Mesh(new T.BoxGeometry(4.8,4.5,.15),wallMat);end.position.set(0,.1,-7);g.add(end)}
else if(e.jenis==='tangan'){const skin=new T.MeshStandardMaterial({color:0xb98568,roughness:.9});const palm=new T.Mesh(new T.BoxGeometry(.48,.22,.32),skin);g.add(palm);for(let i=0;i<4;i++){const finger=new T.Mesh(new T.CapsuleGeometry(.055,.34,4,8),skin);finger.position.set(-.18+i*.12,.23,.02);finger.rotation.z=-.08;g.add(finger)}const thumb=new T.Mesh(new T.CapsuleGeometry(.065,.25,4,8),skin);thumb.position.set(-.31,.02,.1);thumb.rotation.z=-.85;g.add(thumb)}
else if(e.jenis==='sosok'||e.jenis==='bayangan'){
 const skin=new T.MeshStandardMaterial({color:e.jenis==='bayangan'?0x111722:0xb98568,roughness:.88}),cloth=new T.MeshStandardMaterial({color:e.jenis==='bayangan'?0x090d16:0x34485a,roughness:1}),dark=new T.MeshStandardMaterial({color:0x202938,roughness:1});
 const torso=new T.Mesh(new T.CapsuleGeometry(.29,.72,5,10),cloth);torso.position.y=.05;g.add(torso);
 const neck=new T.Mesh(new T.CylinderGeometry(.11,.13,.2,10),skin);neck.position.y=.57;g.add(neck);
 const head=new T.Mesh(new T.SphereGeometry(.27,18,14),skin);head.position.y=.91;g.add(head);
 const hair=new T.Mesh(new T.SphereGeometry(.275,16,10,0,Math.PI*2,0,Math.PI*.55),dark);hair.position.y=1.02;g.add(hair);
 const pelvis=new T.Mesh(new T.BoxGeometry(.48,.28,.3),cloth);pelvis.position.y=-.52;g.add(pelvis);
 const legL=new T.Mesh(new T.CapsuleGeometry(.105,.62,4,8),dark);legL.position.set(-.16,-.98,0);g.add(legL);
 const legR=new T.Mesh(new T.CapsuleGeometry(.105,.62,4,8),dark);legR.position.set(.16,-.98,0);g.add(legR);
 const armL=new T.Group();armL.position.set(-.34,.42,0);g.add(armL);
 const armR=new T.Group();armR.position.set(.34,.42,0);g.add(armR);
 for(const arm of [armL,armR]){
  const upper=new T.Mesh(new T.CapsuleGeometry(.095,.42,4,8),cloth);upper.position.y=-.25;arm.add(upper);
  const elbow=new T.Mesh(new T.SphereGeometry(.105,10,8),skin);elbow.position.y=-.5;arm.add(elbow);
  const fore=new T.Mesh(new T.CapsuleGeometry(.075,.38,4,8),skin);fore.position.y=-.72;arm.add(fore);
  const hand=new T.Mesh(new T.SphereGeometry(.105,10,8),skin);hand.position.set(0,-.96,.02);arm.add(hand);
 }
 g.userData.rig={armL,armR,head};
}
else throw new Error('Jenis entitas 3D tidak didukung renderer: '+String(e.jenis));
g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});sc.add(g);return g}
s.adegan.forEach(a=>a.data.tigaD.entitas.forEach(e=>{if(!objs.has(e.id))objs.set(e.id,create(e))}));
window.draw=t=>{const allEvents=s.adegan.flatMap(x=>x.data?.tigaD?.peristiwa||[]);const knotsRemoved=allEvents.filter(e=>e.aksi==='simpul_lepas'&&t>=e.selesai).length;let a=s.adegan.find((x,i)=>t>=x.mulai&&(t<x.selesai||i===s.adegan.length-1))||s.adegan[0],c=a.data.tigaD,p=Math.max(0,Math.min(1,(t-a.mulai)/(a.selesai-a.mulai)));sc.background=new T.Color(c.lingkungan?.langit||'#101827');sc.fog.color.copy(sc.background);objs.forEach(o=>o.visible=false);c.entitas.forEach(e=>{let o=objs.get(e.id),v=e.posisi||{},q=e.rotasi||{},z=e.skala||1;o.visible=true;o.position.set(v.x||0,v.y||0,v.z||0);o.scale.set(z,z,z);o.rotation.set(q.x||0,(q.y||0)+p*(e.putar||0),q.z||0);if(e.gerak==='naik-turun')o.position.y+=Math.sin(p*Math.PI*2)*.18;if(e.jenis==='tali'&&a.mulai>=4)o.children.slice(1).forEach((k,i)=>k.visible=i>=knotsRemoved);if(o.userData.clockHands){o.userData.clockHands[0].rotation.z=-p*.2;o.userData.clockHands[1].rotation.z=-p*2.2}if(o.userData.rig){o.userData.rig.armL.rotation.z=-.08;o.userData.rig.armR.rotation.z=.08;o.userData.rig.head.rotation.y=0}});const rope=objs.get('tali-utama');if(rope)rope.children.slice(1).forEach((k,i)=>k.visible=i>=knotsRemoved);(c.peristiwa||[]).forEach(ev=>{if(t<ev.mulai||t>ev.selesai)return;const subject=objs.get(ev.subjek),target=objs.get(ev.target),u=Math.max(0,Math.min(1,(t-ev.mulai)/Math.max(.001,ev.selesai-ev.mulai))),ease=u*u*(3-2*u);if(ev.aksi==='menunjuk'||ev.aksi==='menghitung'){if(subject?.userData.rig){subject.userData.rig.armR.rotation.z=ev.aksi==='menghitung'?-.55+Math.sin(u*Math.PI*8)*.22:.12+1.08*ease;subject.userData.rig.head.rotation.y=target?Math.sign(target.position.x-subject.position.x)*.18:0}}else if(ev.aksi==='tali_mendekat'&&subject){if(!subject.userData.basePosition)subject.userData.basePosition=subject.position.clone();const base=subject.userData.basePosition;subject.position.x=base.x+(target?target.position.x-base.x:0)*ease;subject.position.z=base.z+(target?target.position.z-base.z:0)*ease;subject.position.y=base.y+.035*Math.sin(u*Math.PI*12)}else if(ev.aksi==='melilit'&&subject&&target){subject.position.lerpVectors(subject.userData.basePosition||subject.position,target.position.clone().add(new T.Vector3(0,.15,.35)),ease);subject.rotation.z=ease*Math.PI*.8}else if(ev.aksi==='menarik'&&subject){subject.position.x+=(target?target.position.x-subject.position.x:0)*.025;subject.rotation.z=-.35*ease}else if(ev.aksi==='gagang_bergerak'&&subject?.userData.doorHandle){subject.userData.doorHandle.rotation.x=Math.sin(u*Math.PI*2)*.55;subject.userData.doorHandle.position.y=-.65-.08*Math.sin(u*Math.PI*2)} });let k=c.kamera||{};cam.position.set(k.x??0,k.y??4,k.z??11);cam.lookAt(k.fokusX??0,k.fokusY??.4,k.fokusZ??0);document.getElementById('ttl').textContent=s.judul||'CERITA 3D';document.getElementById('cap').textContent=a.kalimat.map(i=>s.kalimat[i]?.teks||'').join(' ');r.render(sc,cam)};
},story);
const dir='/tmp/frames-3d';fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});const total=Math.ceil(story.durasi*FPS);
for(let i=0;i<total;i++){await page.evaluate(t=>window.draw(t),i/FPS);await page.screenshot({path:path.join(dir,'f'+String(i).padStart(5,'0')+'.jpg'),type:'jpeg',quality:88});if(i%150===0)console.log('FRAME',i,'/',total)}
await browser.close();
const args=['-y','-hide_banner','-loglevel','error','-framerate',String(FPS),'-i',path.join(dir,'f%05d.jpg')];if(audio)args.push('-i',audio);args.push('-vf','scale=1080:1920:flags=lanczos','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p');if(audio)args.push('-c:a','aac','-b:a','160k','-shortest');else args.push('-an');args.push('-movflags','+faststart',out);
const ff=spawnSync('ffmpeg',args,{stdio:'inherit'});if(ff.status!==0)throw Error('FFmpeg gagal');const probe=spawnSync('ffprobe',['-v','error','-show_entries','format=duration:stream=width,height,r_frame_rate','-of','json',out],{encoding:'utf8'});if(probe.status!==0)throw Error('ffprobe gagal');fs.writeFileSync(out+'.probe.json',probe.stdout);console.log('VIDEO_OK',probe.stdout);fs.rmSync(dir,{recursive:true,force:true});
})().catch(e=>{console.error(e);process.exit(1)});
