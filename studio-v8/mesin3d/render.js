#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),http=require('http'),{spawnSync}=require('child_process'),puppeteer=require('puppeteer');
let server=null;
const KATALOG=require('./aset.json');
const arg=k=>{const i=process.argv.indexOf('--'+k);return i<0?'':process.argv[i+1]};
const story=JSON.parse(fs.readFileSync(path.resolve(arg('story')||'contoh/story-3d.json'),'utf8'));
const out=path.resolve(arg('keluar')||'/tmp/uji-gaya-3d.mp4'),audio=arg('audio'),sampul=arg('sampul'),W=720,H=1280,FPS=30;
function valid(s){
 if(!Array.isArray(s.adegan)||!Array.isArray(s.kalimat)||!Number.isFinite(Number(s.durasi))||Number(s.durasi)<=0)throw Error('story.json tidak lengkap');
 const jenis=new Set(Object.keys(KATALOG.entitas||{})),gerak=new Set(Object.keys(KATALOG.gerak||{})),gerakKamera=new Set(Object.keys(KATALOG.gerakKamera||{})),bentukObjek=new Set(Object.keys(KATALOG.bentukObjek||{})),ekspresiObjek=new Set(Object.keys(KATALOG.ekspresiObjek||{})),aksi=KATALOG.aksi||{},stabil=new Map();
 s.adegan.forEach((a,i)=>{
  const d=a.data?.tigaD;
  if(!a.templat||!Number.isFinite(a.mulai)||!Number.isFinite(a.selesai)||a.selesai<=a.mulai||!Array.isArray(a.kalimat)||!a.kalimat.length||!d||!Array.isArray(d.entitas)||!d.entitas.length)throw Error('Kontrak 3D tidak sah pada adegan '+i);
  const kamera=a.data.tigaD.kamera||{};
  const lokasi=a.data.tigaD.lingkungan?.lokasi;
  if(lokasi&&!['perpustakaan','meja','luar_ruangan'].includes(lokasi))throw Error('Lokasi lingkungan 3D tidak dikenal: '+lokasi);
  if(kamera.gerak&&!gerakKamera.has(kamera.gerak))throw Error('Gerak kamera tidak dikenal: '+kamera.gerak);
  for(const nama of ['x','y','z','fokusX','fokusY','fokusZ','jarak','sudut','amplitudo'])if(kamera[nama]!=null&&!Number.isFinite(Number(kamera[nama])))throw Error('Nilai kamera tidak sah: '+nama);
  for(const nama of ['jarak','sudut','amplitudo'])if(kamera[nama]!=null&&Number(kamera[nama])<0)throw Error('Nilai kamera tidak boleh negatif: '+nama);
  const lokal=new Map();
  d.entitas.forEach(e=>{
   if(!e.id||!jenis.has(e.jenis))throw Error('Entitas tidak terdaftar di katalog: '+String(e.id||e.jenis));
   if(lokal.has(e.id))throw Error('ID entitas ganda pada adegan '+i+': '+e.id);
   if(stabil.has(e.id)&&stabil.get(e.id)!==e.jenis)throw Error('Jenis entitas berubah antaradegan: '+e.id);
   lokal.set(e.id,e);stabil.set(e.id,e.jenis);
   if(e.gerak&&!gerak.has(e.gerak))throw Error('Gerak entitas tidak dikenal: '+e.gerak);
   if(e.jenis==='objek'&&!bentukObjek.has(e.bentuk))throw Error('Bentuk objek tidak terdaftar: '+String(e.bentuk));
   if(e.jenis!=='objek'&&e.bentuk)throw Error('Bentuk hanya boleh dipakai pada entitas objek');
   if(e.warna&&(e.jenis!=='objek'||!/^#[0-9a-f]{6}$/i.test(String(e.warna))))throw Error('Warna objek tidak sah: '+e.id);
   if(e.wajah&&(e.jenis!=='objek'||typeof e.wajah!=='object'||!ekspresiObjek.has(e.wajah.ekspresi)))throw Error('Konfigurasi wajah objek tidak sah: '+e.id);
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
const threeDir=path.dirname(require.resolve('three'));
const threeModule=path.join(threeDir,'three.module.js');
if(!fs.existsSync(threeModule))throw Error('Three.js module tidak ditemukan: '+threeModule);
server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://localhost').pathname;
 if(pathname.startsWith('/three/')){
  const nama=path.basename(pathname);
  if(!/^[a-zA-Z0-9._-]+\.js$/.test(nama)){res.writeHead(400);res.end('Invalid module path');return}
  const file=path.join(threeDir,nama);
  if(!fs.existsSync(file)){res.writeHead(404);res.end('Three.js dependency not found: '+nama);return}
  res.writeHead(200,{'content-type':'text/javascript; charset=utf-8','access-control-allow-origin':'*'});
  fs.createReadStream(file).pipe(res);return;
 }
 res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end('<html><head><style>*{box-sizing:border-box}body{margin:0;background:#d9e1e4;font-family:Arial,sans-serif}#cap{position:absolute;bottom:4.5%;left:4%;right:4%;padding:15px 19px;border-radius:17px;background:rgba(20,29,39,.82);text-align:center;color:#fff;font-size:30px;line-height:1.22;font-weight:700;text-shadow:0 2px 3px rgba(0,0,0,.65);box-shadow:0 5px 18px rgba(0,0,0,.22)}#ttl{position:absolute;top:3.5%;left:8%;right:8%;width:84%;padding:10px 16px;border-radius:13px;background:rgba(32,42,53,.76);text-align:center;color:#fff1cf;font-size:27px;line-height:1.15;font-weight:800;letter-spacing:.4px;text-shadow:0 2px 3px rgba(0,0,0,.55);box-shadow:0 4px 14px rgba(0,0,0,.18)}</style></head><body><div id="ttl"></div><div id="cap"></div></body></html>');
});
await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
const base='http://127.0.0.1:'+server.address().port;
await page.goto(base+'/');
await page.evaluate(async url=>{const mod=await import(url);window.THREE=mod},base+'/three/three.module.js');
if(!await page.evaluate(()=>!!window.THREE?.WebGLRenderer))throw Error('Three.js module gagal dimuat ke browser: WebGLRenderer tidak tersedia');
await page.evaluate(s=>{
const T=THREE,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(720,1280);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.outputColorSpace=T.SRGBColorSpace;document.body.appendChild(r.domElement);
const sc=new T.Scene();sc.background=new T.Color('#d9e1e4');sc.fog=new T.Fog('#d9e1e4',18,42);
const cam=new T.PerspectiveCamera(32,720/1280,.1,100);cam.position.set(0,4,11);
sc.add(new T.HemisphereLight(0xe8f3ff,0x746453,2.1));const sun=new T.DirectionalLight(0xffe6c9,2.7);sun.position.set(-4,8,6);sun.castShadow=true;sc.add(sun);const fill=new T.PointLight(0x9acfff,11,20);fill.position.set(4,3,3);sc.add(fill);
const floor=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshStandardMaterial({color:0xb9c2bf,roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-2.2;floor.receiveShadow=true;sc.add(floor);
const ruang=new T.Group();sc.add(ruang);
const dinding=new T.Mesh(new T.PlaneGeometry(22,12),new T.MeshStandardMaterial({color:0xe6dfd1,roughness:.96}));
dinding.position.set(0,3,-4.6);ruang.add(dinding);
const lisDinding=new T.Mesh(new T.BoxGeometry(22,.16,.12),new T.MeshStandardMaterial({color:0xb89b79,roughness:.8}));
lisDinding.position.set(0,-1.82,-4.48);ruang.add(lisDinding);
const lisAtas=new T.Mesh(new T.BoxGeometry(22,.09,.1),new T.MeshStandardMaterial({color:0xf5eee2,roughness:.8}));
lisAtas.position.set(0,2.4,-4.48);ruang.add(lisAtas);
// Set perpustakaan diberi kedalaman dan petunjuk visual yang jelas, bukan dinding kosong.
const rakLatar=new T.Group();rakLatar.position.set(-3.1,-.45,-4.05);ruang.add(rakLatar);
const rakKayu=new T.MeshStandardMaterial({color:0x67432f,roughness:.78});
for(const x of [-1.15,1.15]){const tiang=new T.Mesh(new T.BoxGeometry(.16,3.45,.48),rakKayu);tiang.position.set(x,0,0);rakLatar.add(tiang)}
for(const y of [-1.62,-.78,.06,.9,1.68]){const ambalan=new T.Mesh(new T.BoxGeometry(2.45,.13,.62),rakKayu);ambalan.position.set(0,y,.02);rakLatar.add(ambalan)}
const warnaBukuLatar=[0x9b5144,0x456b78,0xc29a53,0x647b58,0x79618b,0xb7a18a];
for(let baris=0;baris<4;baris++){let x=-.98;for(let n=0;n<8;n++){const lebar=.16+(n%3)*.025,tinggi=.48+(n%4)*.11;const punggungBuku=new T.Mesh(new T.BoxGeometry(lebar,tinggi,.34),new T.MeshStandardMaterial({color:warnaBukuLatar[(n+baris*2)%warnaBukuLatar.length],roughness:.84}));punggungBuku.position.set(x+lebar/2,-1.18+baris*.84+tinggi/2,.08);rakLatar.add(punggungBuku);x+=lebar+.055}}
const karpetMat=new T.MeshStandardMaterial({color:0x8c7561,roughness:1});
const karpet=new T.Mesh(new T.BoxGeometry(7.2,.035,3.7),karpetMat);karpet.position.set(-.2,-2.16,-.15);ruang.add(karpet);
const vasMat=new T.MeshStandardMaterial({color:0x9a6c55,roughness:.55});
const vas=new T.Mesh(new T.CylinderGeometry(.24,.32,.55,24),vasMat);vas.position.set(3.55,-1.83,-3.9);ruang.add(vas);
const tanamanMat=new T.MeshStandardMaterial({color:0x477a4a,roughness:.95});
for(let n=0;n<7;n++){const daun=new T.Mesh(new T.SphereGeometry(.28,14,12),tanamanMat);daun.position.set(3.55+Math.sin(n*2.4)*.38,-1.12+(n%3)*.12,-3.9+Math.cos(n*2.4)*.28);daun.scale.set(.55,1.5,.5);ruang.add(daun)}
const bingkaiJendela=new T.Group();bingkaiJendela.position.set(2.25,1.1,-4.35);ruang.add(bingkaiJendela);
const kusenMat=new T.MeshStandardMaterial({color:0x79563b,roughness:.72});
const kacaMat=new T.MeshPhysicalMaterial({color:0xaed8e8,roughness:.18,metalness:.05,transparent:true,opacity:.72});
const kaca=new T.Mesh(new T.PlaneGeometry(2.3,2.25),kacaMat);bingkaiJendela.add(kaca);
for(const [x,y,w,h] of [[0,1.16,2.5,.13],[0,-1.16,2.5,.13],[-1.18,0,.13,2.4],[1.18,0,.13,2.4],[0,0,.1,2.25],[0,0,2.3,.1]]){
 const batang=new T.Mesh(new T.BoxGeometry(w,h,.16),kusenMat);batang.position.set(x,y,.08);bingkaiJendela.add(batang);
}
const tiraiMat=new T.MeshStandardMaterial({color:0x8c9eaa,roughness:.95});
for(const x of [-1.42,1.42]){const tirai=new T.Mesh(new T.BoxGeometry(.42,2.55,.1),tiraiMat);tirai.position.set(x,0,.03);bingkaiJendela.add(tirai)}
ruang.visible=false;
const meja=new T.Group();sc.add(meja);
const mejaMat=new T.MeshStandardMaterial({color:0x9a6845,roughness:.82});
const papanMeja=new T.Mesh(new T.BoxGeometry(7,.18,3.2),mejaMat);papanMeja.position.set(0,-.98,-.25);papanMeja.castShadow=true;meja.add(papanMeja);
for(const x of [-3,3])for(const z of [-1.25,1.25]){const kaki=new T.Mesh(new T.BoxGeometry(.18,1.15,.18),mejaMat);kaki.position.set(x,-1.58,z-.25);kaki.castShadow=true;meja.add(kaki)}
const luar=new T.Group();sc.add(luar);
const bukitMat=new T.MeshStandardMaterial({color:0x83a77b,roughness:1});
for(const [x,y,z,sx,sy,sz] of [[-5,-1.45,-5,5,1.8,1.4],[1,-1.6,-7,6,2.1,1.5],[7,-1.5,-5,4,1.6,1.3]]){const bukit=new T.Mesh(new T.SphereGeometry(1,24,16),bukitMat);bukit.position.set(x,y,z);bukit.scale.set(sx,sy,sz);luar.add(bukit)}
const pohonLuar=new T.Group();pohonLuar.position.set(-3,-.3,-3);luar.add(pohonLuar);
const batangLuar=new T.Mesh(new T.CylinderGeometry(.16,.23,2.5,10),new T.MeshStandardMaterial({color:0x805033,roughness:.9}));batangLuar.position.y=-.35;pohonLuar.add(batangLuar);
for(const [x,y,z,s] of [[0,1,0,1.05],[-.55,.65,0,.75],[.55,.65,.05,.78]]){const daunLuar=new T.Mesh(new T.SphereGeometry(s,18,14),new T.MeshStandardMaterial({color:0x294f37,roughness:1}));daunLuar.position.set(x,y,z);pohonLuar.add(daunLuar)}
meja.visible=false;luar.visible=false;
const mat={wood:new T.MeshStandardMaterial({color:0x805033}),leaf:new T.MeshStandardMaterial({color:0x294f37}),rope:new T.MeshStandardMaterial({color:0xc6a16b}),gold:new T.MeshStandardMaterial({color:0xd9ad55,metalness:.5,roughness:.3}),lamp:new T.MeshStandardMaterial({color:0xffc45b,emissive:0xff8b24,emissiveIntensity:1.4}),shadow:new T.MeshStandardMaterial({color:0x171b29}),door:new T.MeshStandardMaterial({color:0x573522})};
const objs=new Map();
function tambahWajahMulut(face,material){const mouth=new T.Mesh(new T.SphereGeometry(.07,16,12),material);mouth.position.set(0,-.095,.02);mouth.scale.set(.9,.22,.38);mouth.userData.baseY=.22;face.add(mouth);return mouth}
function create(e){let g=new T.Group();
if(e.jenis==='pohon'){g.add(new T.Mesh(new T.CylinderGeometry(.35,.65,5,10),mat.wood));g.children[0].position.y=.3;for(let i=0;i<7;i++){let b=new T.Mesh(new T.CylinderGeometry(.08,.16,2.5,7),mat.wood);b.position.set(Math.sin(i*2.4)*1.1,1.6,Math.cos(i*2.4)*.6);b.rotation.z=i%2?-.7:.7;g.add(b)}for(let i=0;i<24;i++){let l=new T.Mesh(new T.IcosahedronGeometry(.48,1),mat.leaf);l.position.set(Math.sin(i*12.9)*2,2.5+(i%5)*.25,Math.cos(i*12.9)*1.3);l.scale.set(1.4,.9,1);g.add(l)}}
else if(e.jenis==='tali'){let pts=[];for(let i=0;i<=60;i++){let x=-1.8+i*.06;pts.push(new T.Vector3(x,1.2+Math.sin(i/60*Math.PI*2)*.24,0))}g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),90,.055,8,false),mat.rope));for(let i=0;i<7;i++){let k=new T.Mesh(new T.TorusGeometry(.14,.045,6,14),mat.rope);k.position.set(-1.5+i*.5,1.2+Math.sin(i/6*Math.PI*2)*.24,0);g.add(k)}}
else if(e.jenis==='rumah'||e.jenis==='pintu'){const kusen=new T.MeshStandardMaterial({color:0x756b5e,roughness:.82});for(const x of [-.78,.78]){const tiang=new T.Mesh(new T.BoxGeometry(.16,3.05,.3),kusen);tiang.position.set(x,-.48,0);g.add(tiang)}const palang=new T.Mesh(new T.BoxGeometry(1.72,.22,.3),kusen);palang.position.set(0,1.06,0);g.add(palang);const ambang=new T.Mesh(new T.BoxGeometry(1.48,.08,.34),kusen);ambang.position.set(0,-1.98,.02);g.add(ambang);const hinge=new T.Group();hinge.position.set(-.7,-.63,.2);const d=new T.Mesh(new T.BoxGeometry(1.25,2.7,.12),mat.door);d.position.x=.625;hinge.add(d);const panel=new T.Mesh(new T.BoxGeometry(.88,2.32,.035),new T.MeshStandardMaterial({color:0x714a31,roughness:.72}));panel.position.set(.625,0,.078);hinge.add(panel);const h=new T.Mesh(new T.SphereGeometry(.09,12,10),mat.gold);h.position.set(1.12,0,.15);hinge.add(h);g.add(hinge);g.userData.doorLeaf=hinge}
else if(e.jenis==='lampu'){let b=new T.Mesh(new T.CylinderGeometry(.22,.3,.2,16),mat.gold);g.add(b);let bulb=new T.Mesh(new T.SphereGeometry(.35,20,16),mat.lamp);bulb.position.y=.45;g.add(bulb);let light=new T.PointLight(0xffa43b,18,6);light.position.y=.5;g.add(light)}
else if(e.jenis==='jam'){const face=new T.Mesh(new T.CylinderGeometry(.72,.72,.12,40),new T.MeshStandardMaterial({color:0xd9d1b9,roughness:.85}));face.rotation.x=Math.PI/2;g.add(face);const rim=new T.Mesh(new T.TorusGeometry(.74,.075,10,40),mat.gold);g.add(rim);for(let i=0;i<12;i++){const mark=new T.Mesh(new T.BoxGeometry(.035,.12,.025),mat.shadow);const a=i*Math.PI/6;mark.position.set(Math.sin(a)*.57,Math.cos(a)*.57,.09);g.add(mark)}const hand1=new T.Mesh(new T.BoxGeometry(.035,.38,.035),mat.shadow);hand1.position.set(0,.16,.12);g.add(hand1);const hand2=new T.Mesh(new T.BoxGeometry(.03,.28,.03),mat.shadow);hand2.rotation.z=-.8;hand2.position.set(.1,-.03,.13);g.add(hand2);g.userData.clockHands=[hand1,hand2]}
else if(e.jenis==='dipan'){const frame=new T.Mesh(new T.BoxGeometry(4,.42,1.8),mat.wood);frame.position.y=-.65;g.add(frame);const mattress=new T.Mesh(new T.BoxGeometry(3.8,.28,1.65),new T.MeshStandardMaterial({color:0x7b8792,roughness:1}));mattress.position.y=-.35;g.add(mattress);for(const x of [-1.7,1.7])for(const z of [-.65,.65]){const leg=new T.Mesh(new T.CylinderGeometry(.07,.09,.6,8),mat.wood);leg.position.set(x,-1,z);g.add(leg)}}
else if(e.jenis==='lorong'){const wallMat=new T.MeshStandardMaterial({color:0x343b48,roughness:1});for(const x of [-2.4,2.4]){const wall=new T.Mesh(new T.BoxGeometry(.18,4.5,10),wallMat);wall.position.set(x,.1,-2);g.add(wall)}const floor=new T.Mesh(new T.BoxGeometry(5,.12,12),new T.MeshStandardMaterial({color:0x55545a,roughness:1}));floor.position.set(0,-2.05,-2);g.add(floor);const end=new T.Mesh(new T.BoxGeometry(4.8,4.5,.15),wallMat);end.position.set(0,.1,-7);g.add(end)}
else if(e.jenis==='tangan'){const skin=new T.MeshStandardMaterial({color:0xb98568,roughness:.9});const palm=new T.Mesh(new T.BoxGeometry(.48,.22,.32),skin);g.add(palm);for(let i=0;i<4;i++){const finger=new T.Mesh(new T.CapsuleGeometry(.055,.34,4,8),skin);finger.position.set(-.18+i*.12,.23,.02);finger.rotation.z=-.08;g.add(finger)}const thumb=new T.Mesh(new T.CapsuleGeometry(.065,.25,4,8),skin);thumb.position.set(-.31,.02,.1);thumb.rotation.z=-.85;g.add(thumb)}
else if(e.jenis==='objek'){
 const bentuk=e.bentuk,warna=e.warna||'#d9a441',bahan=new T.MeshStandardMaterial({color:warna,roughness:.78,metalness:.04}),detail=new T.MeshStandardMaterial({color:0xf0e6d2,roughness:.9}),gelap=new T.MeshStandardMaterial({color:0x37302a,roughness:.85});
 let depan=.55;
 const tambah=(geo,mat,pos,scale)=>{const m=new T.Mesh(geo,mat);if(pos)m.position.set(pos[0],pos[1],pos[2]);if(scale)m.scale.set(scale[0],scale[1],scale[2]);g.add(m);return m};
 if(e.id==='jendela'){
  const kusen=new T.MeshStandardMaterial({color:0x79563b,roughness:.72}),kaca=new T.MeshPhysicalMaterial({color:0xaed8e8,roughness:.18,transparent:true,opacity:.8});
  tambah(new T.BoxGeometry(1.35,1.25,.12),kusen);tambah(new T.BoxGeometry(1.18,1.08,.13),kaca,[0,0,.06]);
  tambah(new T.BoxGeometry(.07,1.08,.15),kusen,[0,0,.14]);tambah(new T.BoxGeometry(1.18,.07,.15),kusen,[0,0,.14]);depan=.12;
 }else if(e.id==='rak'){
  const kayu=new T.MeshStandardMaterial({color:0x805333,roughness:.82});
  tambah(new T.BoxGeometry(1.5,.12,.55),kayu,[0,-.48,0]);tambah(new T.BoxGeometry(1.5,.12,.55),kayu,[0,.12,0]);tambah(new T.BoxGeometry(.12,1.25,.55),kayu,[-.69,-.12,0]);tambah(new T.BoxGeometry(.12,1.25,.55),kayu,[.69,-.12,0]);depan=.3;
 }else if(e.id==='matahari'){
  const cahaya=new T.MeshStandardMaterial({color:0xffd56a,emissive:0xffb52e,emissiveIntensity:1.8,roughness:.45});
  tambah(new T.SphereGeometry(.62,32,24),cahaya,[0,0,0],[1,.82,.18]);const halo=tambah(new T.TorusGeometry(.78,.035,8,48),cahaya,[0,0,0]);halo.rotation.x=0;
  for(let i=0;i<12;i++){const a=i*Math.PI/6,ray=tambah(new T.CylinderGeometry(.018,.018,.25,8),cahaya,[Math.cos(a)*.91,Math.sin(a)*.91,0]);ray.rotation.z=-a}
  const sumber=new T.PointLight(0xffd28a,5,12);sumber.position.set(0,0,.2);g.add(sumber);depan=.2;
 }else if(bentuk==='bola'){tambah(new T.SphereGeometry(.62,32,24),bahan);depan=.62}
 else if(bentuk==='kubus'){tambah(new T.BoxGeometry(1.12,1.12,1.12),bahan);depan=.57}
 else if(bentuk==='balok'){tambah(new T.BoxGeometry(1.42,.92,.76),bahan);depan=.39}
 else if(bentuk==='tabung'){tambah(new T.CylinderGeometry(.48,.48,1.18,32),bahan);depan=.48}
 else if(bentuk==='kerucut'){tambah(new T.ConeGeometry(.62,1.2,32),bahan);depan=.58}
 else if(bentuk==='cincin'){tambah(new T.TorusGeometry(.52,.14,16,40),bahan);depan=.18}
 else if(bentuk==='buku'){
  // Proporsi dibuat lebih tinggi daripada lebar agar siluet langsung terbaca sebagai buku.
  const halaman=new T.MeshStandardMaterial({color:0xf5efdf,roughness:.96});
  const garisHalaman=new T.MeshStandardMaterial({color:0xc9bea8,roughness:1});
  const sampul=new T.MeshStandardMaterial({color:warna,roughness:.52,metalness:.025});
  const sisiSampul=new T.MeshStandardMaterial({color:0x293e5c,roughness:.72});
  const emas=new T.MeshStandardMaterial({color:0xd7b66e,metalness:.42,roughness:.38});
  const bentukBuku=(lebar,tinggi,radius)=>{
   const x=lebar/2,y=tinggi/2,s=new T.Shape();
   s.moveTo(-x+radius,-y);s.lineTo(x-radius,-y);s.quadraticCurveTo(x,-y,x,-y+radius);
   s.lineTo(x,y-radius);s.quadraticCurveTo(x,y,x-radius,y);
   s.lineTo(-x+radius,y);s.quadraticCurveTo(-x,y,-x,y-radius);
   s.lineTo(-x,-y+radius);s.quadraticCurveTo(-x,-y,-x+radius,-y);
   return s;
  };
  const extrude=(shape,depth,bevel)=>new T.ExtrudeGeometry(shape,{depth,bevelEnabled:bevel,bevelSegments:3,steps:1,bevelSize:bevel?.012:0,bevelThickness:bevel?.012:0,curveSegments:8});
  const blok=new T.Mesh(extrude(bentukBuku(.94,1.34,.045),.38,false),halaman);
  blok.position.set(.045,0,-.19);g.add(blok);
  const sampulBelakang=new T.Mesh(extrude(bentukBuku(1.08,1.48,.065),.065,true),sisiSampul);
  sampulBelakang.position.set(0,0,-.255);g.add(sampulBelakang);
  const sampulDepan=new T.Mesh(extrude(bentukBuku(1.08,1.48,.065),.07,true),sampul);
  sampulDepan.position.set(0,0,.19);g.add(sampulDepan);
  const punggung=new T.Mesh(new T.CylinderGeometry(.09,.09,.1,24,1,true,Math.PI/2,Math.PI),sampul);
  punggung.rotation.z=Math.PI/2;punggung.scale.set(1,7.1,1);punggung.position.set(-.515,0,-.01);g.add(punggung);
  // Garis tepi halaman dibuat kontras dan sedikit masuk ke sisi kanan blok.
  for(let i=0;i<13;i++){
   const y=-.57+i*.095;
   const garis=new T.Mesh(new T.BoxGeometry(.025,.012,.205),garisHalaman);
   garis.position.set(.485,y,.01);g.add(garis);
  }
  // Bingkai emas mengelilingi sampul, seperti detail buku fisik.
  for(const [x,y,w,h] of [[0,.61,.82,.018],[0,-.61,.82,.018],[-.41,0,.018,1.22],[.41,0,.018,1.22]]){
   const bingkai=new T.Mesh(new T.BoxGeometry(w,h,.012),emas);
   bingkai.position.set(x,y,.268);g.add(bingkai);
  }
  const panel=new T.Mesh(new T.BoxGeometry(.58,.16,.022),sisiSampul);
  panel.position.set(.02,-.43,.268);g.add(panel);
  const judul1=new T.Mesh(new T.BoxGeometry(.34,.014,.012),emas);
  judul1.position.set(.02,-.405,.286);g.add(judul1);
  const judul2=new T.Mesh(new T.BoxGeometry(.24,.012,.012),emas);
  judul2.position.set(.02,-.45,.286);g.add(judul2);
  const ornamen=new T.Mesh(new T.TorusGeometry(.055,.01,6,24),emas);
  ornamen.position.set(.02,-.18,.275);g.add(ornamen);
  const pitaPenanda=new T.Mesh(new T.BoxGeometry(.075,.34,.025),new T.MeshStandardMaterial({color:0xb94742,roughness:.72}));
  pitaPenanda.position.set(.24,-.78,.245);g.add(pitaPenanda);
  depan=.275;
 }
 else if(bentuk==='botol'){tambah(new T.CylinderGeometry(.32,.39,.88,28),bahan,[0,-.05,0]);tambah(new T.CylinderGeometry(.14,.18,.25,20),bahan,[0,.52,0]);tambah(new T.CylinderGeometry(.15,.15,.1,20),gelap,[0,.69,0]);depan=.38}
 else if(bentuk==='gelas'){tambah(new T.CylinderGeometry(.4,.32,.88,32,1,true),bahan);tambah(new T.CylinderGeometry(.32,.32,.07,32),bahan,[0,-.44,0]);const rim=tambah(new T.TorusGeometry(.4,.035,8,32),detail,[0,.44,0]);rim.rotation.x=Math.PI/2;depan=.4}
 else if(bentuk==='piring'){tambah(new T.CylinderGeometry(.62,.58,.09,40),bahan);const rim=tambah(new T.TorusGeometry(.54,.045,8,40),detail,[0,.06,0]);rim.rotation.x=Math.PI/2;depan=.62}
 else if(bentuk==='telur'){tambah(new T.SphereGeometry(.55,28,22),bahan,[0,0,0],[.43,.68,.43]);depan=.43}
 else if(bentuk==='apel'){
  const profil=[new T.Vector2(0,-.48),new T.Vector2(.2,-.5),new T.Vector2(.4,-.36),new T.Vector2(.5,-.08),new T.Vector2(.45,.2),new T.Vector2(.28,.4),new T.Vector2(.1,.43),new T.Vector2(0,.36)];
  tambah(new T.LatheGeometry(profil,36),bahan);
  const tangkai=new T.Mesh(new T.CylinderGeometry(.025,.04,.2,10),gelap);tangkai.position.set(0,.48,0);tangkai.rotation.z=-.16;g.add(tangkai);
  const daun=tambah(new T.SphereGeometry(.18,16,12),new T.MeshStandardMaterial({color:0x477a3d,roughness:.9}),[.15,.51,0],[1.35,.32,.55]);daun.rotation.z=.42;depan=.43;
 }else if(bentuk==='pensil'){
  const kayu=new T.MeshStandardMaterial({color:0xe8b94e,roughness:.75}),grafit=new T.MeshStandardMaterial({color:0x37312b,roughness:.9}),logam=new T.MeshStandardMaterial({color:0xb7bfc3,metalness:.65,roughness:.35}),karet=new T.MeshStandardMaterial({color:0xd66e70,roughness:.8});
  tambah(new T.CylinderGeometry(.105,.105,1.55,8),kayu,[0,0,0]);
  tambah(new T.ConeGeometry(.105,.27,8),kayu,[0,-.91,0]);
  tambah(new T.ConeGeometry(.018,.09,8),grafit,[0,-1.09,0]);
  tambah(new T.CylinderGeometry(.11,.11,.13,12),logam,[0,.83,0]);
  tambah(new T.CylinderGeometry(.105,.105,.17,12),karet,[0,.98,0]);depan=.12;
 }else if(bentuk==='sendok'){
  const logamSendok=new T.MeshStandardMaterial({color:warna,metalness:.72,roughness:.28});
  tambah(new T.SphereGeometry(.32,28,20),logamSendok,[0,.48,0],[1,.34,.82]);
  const gagang=tambah(new T.CapsuleGeometry(.075,.92,6,12),logamSendok,[0,-.35,0]);gagang.rotation.z=.02;
  tambah(new T.CylinderGeometry(.085,.12,.2,16),logamSendok,[0,.12,0]);depan=.27;
 }
 else if(bentuk==='roda'){tambah(new T.TorusGeometry(.5,.16,16,36),bahan);const hub=tambah(new T.CylinderGeometry(.22,.22,.2,24),detail);hub.rotation.x=Math.PI/2;depan=.2}
 else throw new Error('Bentuk objek tidak didukung renderer: '+String(bentuk));
 if(e.wajah&&e.wajah.aktif!==false){
  const face=new T.Group();face.position.set(0,e.bentuk==='buku'?.48:e.bentuk==='sendok'?.45:.06,depan+.012);if(e.bentuk==='buku')face.scale.set(.68,.68,.68);else if(e.bentuk==='sendok')face.scale.set(.78,.78,.78);g.add(face);
  const putih=new T.MeshStandardMaterial({color:0xf8f3e9,roughness:.55}),pupil=new T.MeshStandardMaterial({color:0x25221f,roughness:.65}),alis=new T.MeshStandardMaterial({color:0x3b2b22,roughness:.9}),mulutMat=new T.MeshStandardMaterial({color:0x542b29,roughness:.8});
  const eyes=[],brows=[];
  for(const x of [-1,1]){
   const eye=new T.Group();eye.position.set(x*.145,.105,0);face.add(eye);
   const white=new T.Mesh(new T.SphereGeometry(.065,16,12),putih);white.scale.set(1,1,.42);eye.add(white);
   const dot=new T.Mesh(new T.SphereGeometry(.028,12,10),pupil);dot.position.set(0,0,.025);eye.add(dot);eyes.push(eye);
   const brow=new T.Mesh(new T.BoxGeometry(.13,.025,.025),alis);brow.position.set(x*.145,.205,.008);brow.rotation.z=x*.08;face.add(brow);brows.push(brow);
  }
  const mouth=tambahWajahMulut(face,mulutMat);
  const ekspresi=e.wajah.ekspresi||'netral';
  if(ekspresi==='marah'){brows[0].rotation.z=-.28;brows[1].rotation.z=.28}
  else if(ekspresi==='bingung'){brows[0].position.y+=.045}
  else if(ekspresi==='kaget'){eyes.forEach(x=>x.scale.set(1.2,1.2,1));mouth.scale.y=.62}
  else if(ekspresi==='senang'){mouth.scale.y=.36}
  else if(ekspresi==='sedih'){brows[0].rotation.z=.22;brows[1].rotation.z=-.22}
  mouth.userData.baseY=mouth.scale.y;
  g.userData.face={group:face,mouth,eyes,brows};
 }
}else if(e.jenis==='sosok'||e.jenis==='bayangan'){
 const siluet=e.jenis==='bayangan';
 const skin=new T.MeshStandardMaterial({color:siluet?0x151b25:0xb98568,roughness:.88});
 const shirt=new T.MeshStandardMaterial({color:siluet?0x090e17:0x41677b,roughness:.92});
 const pants=new T.MeshStandardMaterial({color:siluet?0x090e17:0x293b50,roughness:1});
 const hairMat=new T.MeshStandardMaterial({color:siluet?0x10151e:0x30251f,roughness:1});
 const shoeMat=new T.MeshStandardMaterial({color:siluet?0x080c13:0x202833,roughness:.95});
 const eyeWhite=new T.MeshStandardMaterial({color:siluet?0x151b25:0xf3eee4,roughness:.65});
 const pupilMat=new T.MeshStandardMaterial({color:siluet?0x151b25:0x211c19,roughness:.7});
 const mouthMat=new T.MeshStandardMaterial({color:siluet?0x151b25:0x542b29,roughness:.8});
 const bola=(geo,mat,pos,scale)=>{const m=new T.Mesh(geo,mat);m.position.set(pos[0],pos[1],pos[2]);if(scale)m.scale.set(scale[0],scale[1],scale[2]);g.add(m);return m};
 // Badan dibuat bertingkat dan berlekuk: bahu lebar, pinggang mengecil, pinggul kembali melebar.
 const torsoPts=[
  new T.Vector2(.23,-.58),new T.Vector2(.29,-.52),new T.Vector2(.34,-.34),
  new T.Vector2(.30,-.12),new T.Vector2(.34,.10),new T.Vector2(.43,.34),
  new T.Vector2(.39,.45),new T.Vector2(.24,.53)
 ];
 const torso=new T.Mesh(new T.LatheGeometry(torsoPts,28),shirt);torso.position.y=.02;g.add(torso);
 const pinggul=new T.Mesh(new T.LatheGeometry([new T.Vector2(.22,-.17),new T.Vector2(.31,-.12),new T.Vector2(.34,.05),new T.Vector2(.29,.14)],24),pants);pinggul.position.y=-.48;g.add(pinggul);
 const leher=new T.Mesh(new T.CylinderGeometry(.105,.13,.2,18),skin);leher.position.y=.57;g.add(leher);
 const kerah=new T.Mesh(new T.TorusGeometry(.125,.035,8,24),shirt);kerah.rotation.x=Math.PI/2;kerah.position.set(0,.52,.015);g.add(kerah);
 // Kepala dan wajah berada dalam satu grup agar arah pandang dan ekspresi ikut bergerak.
 const head=new T.Group();head.position.y=.91;g.add(head);
 const kepala=new T.Mesh(new T.SphereGeometry(.30,28,22),skin);kepala.scale.set(.88,1.05,.88);head.add(kepala);
 for(const x of [-1,1]){const telinga=new T.Mesh(new T.SphereGeometry(.075,14,12),skin);telinga.position.set(x*.265,-.005,0);telinga.scale.set(.65,1,.55);head.add(telinga)}
 const rambut=new T.Mesh(new T.SphereGeometry(.305,28,18,0,Math.PI*2,0,Math.PI*.49),hairMat);rambut.position.y=.085;head.add(rambut);
 const poni=new T.Mesh(new T.SphereGeometry(.16,18,12),hairMat);poni.position.set(0,.22,.22);poni.scale.set(1.35,.55,.48);head.add(poni);
 const eyes=[],brows=[];
 for(const x of [-1,1]){
  const mata=new T.Group();mata.position.set(x*.105,.025,.246);head.add(mata);
  const putih=new T.Mesh(new T.SphereGeometry(.047,16,12),eyeWhite);putih.scale.set(1,1,.55);mata.add(putih);
  const pupil=new T.Mesh(new T.SphereGeometry(.022,12,10),pupilMat);pupil.position.set(0,-.002,.022);pupil.scale.set(1,1,.55);mata.add(pupil);
  eyes.push(mata);
  const curve=new T.CatmullRomCurve3([new T.Vector3(x*.065,.095,.247),new T.Vector3(x*.105,.115,.258),new T.Vector3(x*.15,.095,.245)]);
  const brow=new T.Mesh(new T.TubeGeometry(curve,10,.018,7,false),hairMat);head.add(brow);brows.push(brow);
 }
 const hidung=new T.Mesh(new T.SphereGeometry(.055,14,12),skin);hidung.position.set(0,-.055,.285);hidung.scale.set(.72,1.15,.75);head.add(hidung);
 const mouth=new T.Mesh(new T.SphereGeometry(.064,16,12),mouthMat);mouth.position.set(0,-.145,.258);mouth.scale.set(.9,.22,.38);head.add(mouth);mouth.userData.baseY=.22;
 // Lengan berbahu dan siku; lengan atas memakai baju, lengan bawah dan telapak memakai warna kulit.
 const buatLengan=(sisi)=>{
  const arm=new T.Group();arm.position.set(sisi*.38,.36,0);g.add(arm);
  const bahu=new T.Mesh(new T.SphereGeometry(.16,18,14),shirt);bahu.position.set(0,-.04,0);arm.add(bahu);
  const atas=new T.Mesh(new T.CapsuleGeometry(.115,.38,7,14),shirt);atas.position.y=-.25;arm.add(atas);
  const siku=new T.Mesh(new T.SphereGeometry(.105,14,12),skin);siku.position.y=-.49;arm.add(siku);
  const bawah=new T.Mesh(new T.CapsuleGeometry(.082,.36,7,14),skin);bawah.position.y=-.69;arm.add(bawah);
  const telapak=new T.Mesh(new T.SphereGeometry(.105,16,12),skin);telapak.position.set(0,-.91,.025);telapak.scale.set(.78,1.05,.62);arm.add(telapak);
  for(let n=0;n<4;n++){const jari=new T.Mesh(new T.CapsuleGeometry(.025,.105,4,8),skin);jari.position.set((n-1.5)*.043,-1.015,.065);arm.add(jari)}
  const ibu=new T.Mesh(new T.CapsuleGeometry(.03,.09,4,8),skin);ibu.position.set(-sisi*.09,-.92,.075);ibu.rotation.z=sisi*.55;arm.add(ibu);
  return arm;
 };
 const armL=buatLengan(-1),armR=buatLengan(1);
 // Kaki berlapis dengan lutut, betis, dan sepatu; panjang dan lebar dibuat berbeda.
 const buatKaki=(sisi)=>{
  const leg=new T.Group();leg.position.set(sisi*.16,-.30,0);g.add(leg);
  const paha=new T.Mesh(new T.CapsuleGeometry(.135,.43,7,14),pants);paha.position.y=-.27;leg.add(paha);
  const lutut=new T.Mesh(new T.SphereGeometry(.12,14,12),pants);lutut.position.y=-.53;leg.add(lutut);
  const betis=new T.Mesh(new T.CapsuleGeometry(.105,.43,7,14),pants);betis.position.y=-.80;leg.add(betis);
  const sepatu=new T.Mesh(new T.SphereGeometry(.145,16,12),shoeMat);sepatu.position.set(0,-1.12,.075);sepatu.scale.set(1,.56,1.55);leg.add(sepatu);
  return leg;
 };
 const legL=buatKaki(-1),legR=buatKaki(1);
 g.userData.rig={armL,armR,head,mouth,eyes,brows,legL,legR,torso};
}
g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});sc.add(g);return g}
s.adegan.forEach(a=>a.data.tigaD.entitas.forEach(e=>{if(!objs.has(e.id))objs.set(e.id,create(e))}));
function titikTangan(pelaku,sisi='kanan'){if(pelaku?.userData.rig){pelaku.updateMatrixWorld(true);const lengan=sisi==='kiri'?pelaku.userData.rig.armL:pelaku.userData.rig.armR;return lengan.localToWorld(new T.Vector3(0,-.94,.08))}return pelaku.position.clone().add(new T.Vector3(sisi==='kiri'?-.38:.38,-.55,.28))}

window.draw=t=>{const allEvents=[...new Map(s.adegan.flatMap(x=>x.data?.tigaD?.peristiwa||[]).map(ev=>[JSON.stringify([ev.subjek,ev.aksi,ev.target,ev.mulai,ev.selesai,ev.kalimat,ev.kata,ev.properti||[]]),ev])).values()];const knotsRemoved=allEvents.filter(e=>e.aksi==='simpul_lepas'&&t>=e.selesai).length;let a=s.adegan.find((x,i)=>t>=x.mulai&&(t<x.selesai||i===s.adegan.length-1))||s.adegan[0],c=a.data.tigaD,p=Math.max(0,Math.min(1,(t-a.mulai)/(a.selesai-a.mulai)));sc.background=new T.Color(c.lingkungan?.langit||'#d9e1e4');sc.fog.color.copy(sc.background);const lokasi=c.lingkungan?.lokasi;ruang.visible=lokasi==='perpustakaan'||(!lokasi&&c.entitas.some(e=>['buku','rak','jendela'].includes(e.id)));meja.visible=lokasi==='meja';luar.visible=lokasi==='luar_ruangan';objs.forEach(o=>o.visible=false);c.entitas.forEach(e=>{let o=objs.get(e.id),v=e.posisi||{},q=e.rotasi||{},z=e.skala||1;o.visible=true;o.position.set(v.x||0,v.y||0,v.z||0);o.scale.set(z,z,z);o.userData.baseScale=z;o.rotation.set(q.x||0,(q.y||0)+p*(e.putar||0)+(e.jenis==='objek'&&e.bentuk==='buku'?-0.72:0),q.z||0);if(e.gerak==='naik-turun')o.position.y+=Math.sin(p*Math.PI*2)*.18;if(e.jenis==='tali'&&a.mulai>=4)o.children.slice(1).forEach((k,i)=>k.visible=i>=knotsRemoved);if(o.userData.clockHands){o.userData.clockHands[0].rotation.z=-p*.2;o.userData.clockHands[1].rotation.z=-p*2.2}if(o.userData.rig){const rig=o.userData.rig;rig.armL.rotation.z=-.08;rig.armR.rotation.z=.08;rig.head.rotation.y=Math.sin(t*.85)*.025;rig.head.rotation.x=Math.sin(t*1.3)*.012;rig.torso.rotation.z=Math.sin(t*1.7)*.008;const kedip=Math.pow(Math.max(0,Math.cos(t*1.7)),80);rig.eyes.forEach(m=>m.scale.y=1-kedip*.88);rig.mouth.scale.y=.22}if(o.userData.face){const wajah=o.userData.face;wajah.group.rotation.set(0,0,0);wajah.mouth.scale.y=wajah.mouth.userData.baseY||.22}});
// Rekonstruksi posisi karakter secara kronologis dari posisi dasar adegan.
// Gerak mundur dihitung dari posisi setelah gerak sebelumnya, bukan dari posisi awal.
const riwayatKarakter=new Map(),statusPintu=new Map();
allEvents.filter(ev=>Number(ev.selesai)<=t).sort((a,b)=>a.selesai-b.selesai).forEach(ev=>{
 if(ev.aksi==='masuk'||ev.aksi==='mundur'){if(!riwayatKarakter.has(ev.subjek))riwayatKarakter.set(ev.subjek,[]);riwayatKarakter.get(ev.subjek).push(ev)}
 if(ev.aksi==='membuka'||ev.aksi==='menutup')statusPintu.set(ev.target,ev.aksi);
});
riwayatKarakter.forEach((daftar,id)=>{
 const pelaku=objs.get(id);if(!pelaku)return;const posisi=pelaku.position.clone();
 daftar.forEach(ev=>{const sasaran=objs.get(ev.target);if(ev.aksi==='masuk'&&sasaran)posisi.copy(sasaran.position.clone().add(new T.Vector3(0,0,-2.1)));else if(ev.aksi==='mundur')posisi.x+=(sasaran?Math.sign(posisi.x-sasaran.position.x||1):1)*.9});
 pelaku.position.copy(posisi);
});
statusPintu.forEach((aksi,id)=>{const p=objs.get(id);if(p?.userData.doorLeaf)p.userData.doorLeaf.rotation.y=aksi==='membuka'?-1.35:0});
// Terapkan kepemilikan setelah posisi karakter final dihitung agar benda mengikuti pemegangnya.
const riwayatProperti=new Map();
allEvents.filter(ev=>Number(ev.selesai)<=t&&Array.isArray(ev.properti)).sort((a,b)=>a.selesai-b.selesai).forEach(ev=>{
 ev.properti.forEach(id=>{
  if(ev.aksi==='mengambil')riwayatProperti.set(id,{pemilik:ev.subjek,sisi:'kanan'});
  else if(ev.aksi==='menyerahkan')riwayatProperti.set(id,{pemilik:ev.target,sisi:'kiri'});
  else if(ev.aksi==='meletakkan')riwayatProperti.set(id,{lokasi:ev.target});
 });
});
riwayatProperti.forEach((status,id)=>{if(status.pemilik){const pemegang=objs.get(status.pemilik);if(pemegang?.userData.rig){const lengan=status.sisi==='kiri'?pemegang.userData.rig.armL:pemegang.userData.rig.armR;lengan.rotation.x=-.95}}});
riwayatProperti.forEach((status,id)=>{
 const benda=objs.get(id);if(!benda)return;
 if(status.pemilik){const pemegang=objs.get(status.pemilik);if(pemegang)benda.position.copy(titikTangan(pemegang,status.sisi||'kanan'))}
 else if(status.lokasi){const alas=objs.get(status.lokasi);if(alas)benda.position.set(alas.position.x,alas.position.y+.55,alas.position.z+.4)}
});
const rope=objs.get('tali-utama');if(rope)rope.children.slice(1).forEach((k,i)=>k.visible=i>=knotsRemoved);(c.peristiwa||[]).forEach(ev=>{if(t<ev.mulai||t>ev.selesai)return;const subject=objs.get(ev.subjek),target=objs.get(ev.target),u=Math.max(0,Math.min(1,(t-ev.mulai)/Math.max(.001,ev.selesai-ev.mulai))),ease=u*u*(3-2*u);if(ev.aksi==='menunjuk'||ev.aksi==='menghitung'){if(subject?.userData.rig){subject.userData.rig.armR.rotation.z=ev.aksi==='menghitung'?-.55+Math.sin(u*Math.PI*8)*.22:.12+1.08*ease;subject.userData.rig.head.rotation.y=target?Math.sign(target.position.x-subject.position.x)*.18:0}}else if(ev.aksi==='berbicara'&&subject&&(subject.userData.rig||subject.userData.face)){const rig=subject.userData.rig,face=subject.userData.face;if(rig){rig.mouth.scale.y=.22+Math.abs(Math.sin((t-ev.mulai)*18))*.34;rig.head.rotation.x=Math.sin((t-ev.mulai)*9)*.018}else if(face){face.mouth.scale.y=(face.mouth.userData.baseY||.22)+Math.abs(Math.sin((t-ev.mulai)*18))*.34}}else if(ev.aksi==='menoleh'&&subject&&target){if(subject.userData.rig)subject.userData.rig.head.rotation.y=Math.sign(target.position.x-subject.position.x||1)*.32*ease;else if(subject.userData.face)subject.userData.face.group.rotation.y=Math.sign(target.position.x-subject.position.x||1)*.32*ease}else if(ev.aksi==='mengangguk'&&subject){if(subject.userData.rig)subject.userData.rig.head.rotation.x=Math.sin(u*Math.PI*2)*.18;else if(subject.userData.face)subject.userData.face.group.rotation.x=Math.sin(u*Math.PI*2)*.18}else if(ev.aksi==='menggeleng'&&subject){if(subject.userData.rig)subject.userData.rig.head.rotation.y=Math.sin(u*Math.PI*2)*.28;else if(subject.userData.face)subject.userData.face.group.rotation.y=Math.sin(u*Math.PI*2)*.28}else if(ev.aksi==='terkejut'&&subject){if(subject.userData.rig){const rig=subject.userData.rig;rig.armL.rotation.z=-.62*ease;rig.armR.rotation.z=.62*ease;rig.head.rotation.x=-.16*ease;rig.torso.rotation.z=.08*ease}else if(subject.userData.face){subject.scale.setScalar((subject.userData.baseScale||1)*(1+Math.sin(u*Math.PI)*.12));subject.userData.face.group.rotation.z=-.08*ease}}else if(ev.aksi==='berjalan'&&subject?.userData.rig&&target){const rig=subject.userData.rig;if(!subject.userData.basePosition)subject.userData.basePosition=subject.position.clone();const base=subject.userData.basePosition,arah=target.position.x>=base.x?-1:1,tujuan=target.position.clone().add(new T.Vector3(arah*1.1,0,0));subject.position.lerpVectors(base,tujuan,ease);const langkah=Math.sin(u*Math.PI*4)*.48;rig.legL.rotation.x=langkah;rig.legR.rotation.x=-langkah;rig.armL.rotation.x=-langkah*.65;rig.armR.rotation.x=langkah*.65}else if(ev.aksi==='melompat'&&subject){subject.position.y+=Math.sin(u*Math.PI)*.42;if(subject.userData.rig){subject.userData.rig.legL.rotation.x=-.35*Math.sin(u*Math.PI);subject.userData.rig.legR.rotation.x=-.35*Math.sin(u*Math.PI)}}else if(ev.aksi==='tali_mendekat'&&subject){if(!subject.userData.basePosition)subject.userData.basePosition=subject.position.clone();const base=subject.userData.basePosition;subject.position.x=base.x+(target?target.position.x-base.x:0)*ease;subject.position.z=base.z+(target?target.position.z-base.z:0)*ease;subject.position.y=base.y+.035*Math.sin(u*Math.PI*12)}else if(ev.aksi==='melilit'&&subject&&target){subject.position.lerpVectors(subject.userData.basePosition||subject.position,target.position.clone().add(new T.Vector3(0,.15,.35)),ease);subject.rotation.z=ease*Math.PI*.8}else if(ev.aksi==='menarik'&&subject){subject.position.x+=(target?target.position.x-subject.position.x:0)*.025;subject.rotation.z=-.35*ease}else if(ev.aksi==='gagang_bergerak'&&subject?.userData.doorHandle){subject.userData.doorHandle.rotation.x=Math.sin(u*Math.PI*2)*.55;subject.userData.doorHandle.position.y=-.65-.08*Math.sin(u*Math.PI*2)}else if(ev.aksi==='membuka'&&target?.userData.doorLeaf){target.userData.doorLeaf.rotation.y=-1.35*ease;if(subject?.userData.rig)subject.userData.rig.armR.rotation.z=1.05*ease}else if(ev.aksi==='menutup'&&target?.userData.doorLeaf){target.userData.doorLeaf.rotation.y=-1.35*(1-ease);if(subject?.userData.rig)subject.userData.rig.armR.rotation.z=1.05*(1-ease)}else if(ev.aksi==='masuk'&&subject){const base=subject.position.clone();const tujuan=target?target.position.clone().add(new T.Vector3(0,0,-2.1)):base.clone().add(new T.Vector3(0,0,-2));subject.position.lerpVectors(base,tujuan,ease);if(subject.userData.rig){subject.userData.rig.legL.rotation.x=Math.sin(u*Math.PI*4)*.4;subject.userData.rig.legR.rotation.x=-Math.sin(u*Math.PI*4)*.4}}else if(ev.aksi==='mendengar'&&subject){if(subject.userData.rig){subject.userData.rig.head.rotation.y=target?Math.sign(target.position.x-subject.position.x||1)*.24:0;subject.userData.rig.torso.rotation.z=-.09*ease}}else if(ev.aksi==='mundur'&&subject){const base=subject.position.clone();const arah=target?Math.sign(base.x-target.position.x||1):1;subject.position.x=base.x+arah*.9*ease;if(subject.userData.rig){subject.userData.rig.torso.rotation.z=-arah*.12*ease;subject.userData.rig.armL.rotation.z=-.3*ease;subject.userData.rig.armR.rotation.z=.3*ease}}else if((ev.aksi==='mengambil'||ev.aksi==='menyerahkan'||ev.aksi==='meletakkan')&&subject&&ev.properti?.length){const benda=objs.get(ev.properti[0]);if(benda){if(ev.aksi==='mengambil'){if(subject.userData.rig)subject.userData.rig.armR.rotation.x=-.95*ease;const tangan=titikTangan(subject,'kanan');benda.position.lerpVectors(target?target.position.clone().add(new T.Vector3(0,.25,.45)):benda.position,tangan,ease)}else if(ev.aksi==='menyerahkan'&&target){if(subject.userData.rig)subject.userData.rig.armR.rotation.x=-.95*ease;if(target.userData.rig)target.userData.rig.armL.rotation.x=-.95*ease;const tangan=titikTangan(subject,'kanan'),tanganTujuan=titikTangan(target,'kiri');benda.position.lerpVectors(tangan,tanganTujuan,ease)}else if(ev.aksi==='meletakkan'&&target){if(subject.userData.rig)subject.userData.rig.armR.rotation.x=-.95*(1-ease);const tangan=titikTangan(subject,'kanan'),alas=target.position.clone().add(new T.Vector3(0,.45,.35));benda.position.lerpVectors(tangan,alas,ease)}}} });let k=c.kamera||{},cx=k.x??0,cy=k.y??4,cz=k.z??11,fx=k.fokusX??0,fy=k.fokusY??.4,fz=k.fokusZ??0,jarak=k.jarak??.8,sudut=k.sudut??.14;
if(k.gerak==='dorong')cz-=jarak*p;
else if(k.gerak==='tarik')cz+=jarak*p;
else if(k.gerak==='geser_kiri'){cx-=jarak*p;fx-=jarak*p*.45}
else if(k.gerak==='geser_kanan'){cx+=jarak*p;fx+=jarak*p*.45}
else if(k.gerak==='orbit'){const dx=cx-fx,dz=cz-fz,a=(p-.5)*sudut;cx=fx+dx*Math.cos(a)-dz*Math.sin(a);cz=fz+dx*Math.sin(a)+dz*Math.cos(a)}
else if(k.gerak==='goyang'){const amp=k.amplitudo??.025;cx+=Math.sin(t*30)*amp;cy+=Math.cos(t*25)*amp}
const shot=c.shot||'sedang',zoom=shot==='dekat'?.78:shot==='lebar'?1.18:1;cam.fov=shot==='dekat'?29:shot==='lebar'?36:32;cam.updateProjectionMatrix();cam.position.set(fx+(cx-fx)*zoom,fy+(cy-fy)*zoom,fz+(cz-fz)*zoom);cam.lookAt(fx,fy-.12,fz);document.getElementById('ttl').textContent=s.judul||'CERITA 3D';document.getElementById('cap').textContent=a.kalimat.map(i=>s.kalimat[i]?.teks||'').join(' ');r.render(sc,cam)};
},story);
const dir='/tmp/frames-3d';fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});const total=Math.ceil(story.durasi*FPS);
for(let i=0;i<total;i++){await page.evaluate(t=>window.draw(t),i/FPS);const frameFile=path.join(dir,'f'+String(i).padStart(5,'0')+'.jpg');await page.screenshot({path:frameFile,type:'jpeg',quality:88});if(i===0&&sampul){fs.mkdirSync(path.dirname(path.resolve(sampul)),{recursive:true});fs.copyFileSync(frameFile,path.resolve(sampul))}if(i%150===0)console.log('FRAME',i,'/',total)}
await browser.close();if(server){await new Promise(resolve=>server.close(resolve));server=null}
const args=['-y','-hide_banner','-loglevel','error','-framerate',String(FPS),'-i',path.join(dir,'f%05d.jpg')];if(audio)args.push('-i',audio);args.push('-vf','scale=1080:1920:flags=lanczos','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p');if(audio)args.push('-c:a','aac','-b:a','160k','-shortest');else args.push('-an');args.push('-movflags','+faststart',out);
const ff=spawnSync('ffmpeg',args,{stdio:'inherit'});if(ff.status!==0)throw Error('FFmpeg gagal');const probe=spawnSync('ffprobe',['-v','error','-show_entries','format=duration:stream=width,height,r_frame_rate','-of','json',out],{encoding:'utf8'});if(probe.status!==0)throw Error('ffprobe gagal');fs.writeFileSync(out+'.probe.json',probe.stdout);console.log('VIDEO_OK',probe.stdout);fs.rmSync(dir,{recursive:true,force:true});
})().catch(e=>{if(server)server.close();console.error(e);process.exit(1)});
