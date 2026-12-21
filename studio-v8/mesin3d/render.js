#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),{spawnSync}=require('child_process'),puppeteer=require('puppeteer');
const arg=k=>{const i=process.argv.indexOf('--'+k);return i<0?'':process.argv[i+1]};
const story=JSON.parse(fs.readFileSync(path.resolve(arg('story')||'contoh/story-3d.json'),'utf8'));
const out=path.resolve(arg('keluar')||'/tmp/uji-gaya-3d.mp4'),audio=arg('audio'),W=720,H=1280,FPS=30;
function valid(s){if(!Array.isArray(s.adegan)||!Array.isArray(s.kalimat)||!s.durasi)throw Error('story.json tidak lengkap');s.adegan.forEach((a,i)=>{if(!a.templat||!Number.isFinite(a.mulai)||!Number.isFinite(a.selesai)||a.selesai<=a.mulai||!Array.isArray(a.kalimat)||!a.kalimat.length||!Array.isArray(a.data?.tigaD?.entitas))throw Error('Kontrak 3D tidak sah pada adegan '+i);a.data.tigaD.entitas.forEach(e=>{if(!e.id||!e.jenis)throw Error('Entitas harus punya id dan jenis');});});}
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
const mat={wood:new T.MeshStandardMaterial({color:0x805033}),leaf:new T.MeshStandardMaterial({color:0x294f37}),rope:new T.MeshStandardMaterial({color:0xc6a16b}),stone:new T.MeshStandardMaterial({color:0x68717d}),gold:new T.MeshStandardMaterial({color:0xd9ad55,metalness:.5,roughness:.3}),lamp:new T.MeshStandardMaterial({color:0xffc45b,emissive:0xff8b24,emissiveIntensity:1.4}),shadow:new T.MeshStandardMaterial({color:0x171b29}),door:new T.MeshStandardMaterial({color:0x573522})};
const objs=new Map();
function create(e){let g=new T.Group();
if(e.jenis==='pohon'){g.add(new T.Mesh(new T.CylinderGeometry(.35,.65,5,10),mat.wood));g.children[0].position.y=.3;for(let i=0;i<7;i++){let b=new T.Mesh(new T.CylinderGeometry(.08,.16,2.5,7),mat.wood);b.position.set(Math.sin(i*2.4)*1.1,1.6,Math.cos(i*2.4)*.6);b.rotation.z=i%2?-.7:.7;g.add(b)}for(let i=0;i<24;i++){let l=new T.Mesh(new T.IcosahedronGeometry(.48,1),mat.leaf);l.position.set(Math.sin(i*12.9)*2,2.5+(i%5)*.25,Math.cos(i*12.9)*1.3);l.scale.set(1.4,.9,1);g.add(l)}}
else if(e.jenis==='tali'){let pts=[];for(let i=0;i<=60;i++){let x=-1.8+i*.06;pts.push(new T.Vector3(x,1.2+Math.sin(i/60*Math.PI*2)*.24,0))}g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),90,.055,8,false),mat.rope));for(let i=0;i<7;i++){let k=new T.Mesh(new T.TorusGeometry(.14,.045,6,14),mat.rope);k.position.set(-1.5+i*.5,1.2+Math.sin(i/6*Math.PI*2)*.24,0);g.add(k)}}
else if(e.jenis==='rumah'||e.jenis==='pintu'){let w=new T.Mesh(new T.BoxGeometry(4.5,4,.35),new T.MeshStandardMaterial({color:0x756b5e}));g.add(w);let d=new T.Mesh(new T.BoxGeometry(1.25,2.7,.18),mat.door);d.position.set(.65,-.65,.25);g.add(d);let h=new T.Mesh(new T.SphereGeometry(.09,12,10),mat.gold);h.position.set(1.12,-.65,.4);g.add(h)}
else if(e.jenis==='lampu'){let b=new T.Mesh(new T.CylinderGeometry(.22,.3,.2,16),mat.gold);g.add(b);let bulb=new T.Mesh(new T.SphereGeometry(.35,20,16),mat.lamp);bulb.position.y=.45;g.add(bulb);let light=new T.PointLight(0xffa43b,18,6);light.position.y=.5;g.add(light)}
else if(e.jenis==='sosok'){let b=new T.Mesh(new T.CapsuleGeometry(.42,1.1,5,10),mat.shadow);g.add(b);let h=new T.Mesh(new T.SphereGeometry(.34,18,14),mat.shadow);h.position.y=.9;g.add(h)}
else g.add(new T.Mesh(new T.IcosahedronGeometry(.7,1),mat.stone));
g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});sc.add(g);return g}
s.adegan.forEach(a=>a.data.tigaD.entitas.forEach(e=>{if(!objs.has(e.id))objs.set(e.id,create(e))}));
window.draw=t=>{let a=s.adegan.find((x,i)=>t>=x.mulai&&(t<x.selesai||i===s.adegan.length-1))||s.adegan[0],c=a.data.tigaD,p=Math.max(0,Math.min(1,(t-a.mulai)/(a.selesai-a.mulai)));sc.background=new T.Color(c.lingkungan?.langit||'#101827');sc.fog.color.copy(sc.background);objs.forEach(o=>o.visible=false);c.entitas.forEach(e=>{let o=objs.get(e.id),v=e.posisi||{},q=e.rotasi||{},z=e.skala||1;o.visible=true;o.position.set(v.x||0,v.y||0,v.z||0);o.scale.set(z,z,z);o.rotation.set(q.x||0,(q.y||0)+p*(e.putar||0),q.z||0);if(e.gerak==='naik-turun')o.position.y+=Math.sin(p*Math.PI*2)*.18;if(e.jenis==='tali'&&a.mulai>=4)o.children.slice(1).forEach((k,i)=>k.visible=i>=Math.floor(p*7))});let k=c.kamera||{};cam.position.set(k.x??0,k.y??4,k.z??11);cam.lookAt(k.fokusX??0,k.fokusY??.4,k.fokusZ??0);document.getElementById('ttl').textContent=s.judul||'CERITA 3D';document.getElementById('cap').textContent=a.kalimat.map(i=>s.kalimat[i]?.teks||'').join(' ');r.render(sc,cam)};
},story);
const dir='/tmp/frames-3d';fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});const total=Math.ceil(story.durasi*FPS);
for(let i=0;i<total;i++){await page.evaluate(t=>window.draw(t),i/FPS);await page.screenshot({path:path.join(dir,'f'+String(i).padStart(5,'0')+'.jpg'),type:'jpeg',quality:88});if(i%150===0)console.log('FRAME',i,'/',total)}
await browser.close();
const args=['-y','-hide_banner','-loglevel','error','-framerate',String(FPS),'-i',path.join(dir,'f%05d.jpg')];if(audio)args.push('-i',audio);args.push('-vf','scale=1080:1920:flags=lanczos','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p');if(audio)args.push('-c:a','aac','-b:a','160k','-shortest');else args.push('-an');args.push('-movflags','+faststart',out);
const ff=spawnSync('ffmpeg',args,{stdio:'inherit'});if(ff.status!==0)throw Error('FFmpeg gagal');const probe=spawnSync('ffprobe',['-v','error','-show_entries','format=duration:stream=width,height,r_frame_rate','-of','json',out],{encoding:'utf8'});if(probe.status!==0)throw Error('ffprobe gagal');fs.writeFileSync(out+'.probe.json',probe.stdout);console.log('VIDEO_OK',probe.stdout);fs.rmSync(dir,{recursive:true,force:true});
})().catch(e=>{console.error(e);process.exit(1)});
