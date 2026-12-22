import {dunia,baru,maju,setKini,vid} from './banding.mjs';let gagal=0,n=0;const ok=(x,b,y='')=>{n++;if(!b){gagal++;console.log('❌',x,y)}else console.log('✅',x)};
const st=(d,id)=>JSON.parse(d.kv.get('video:'+id)).status;const prod=(d,p)=>d.log.filter(x=>/produksi.yml\/dispatches/.test(x)&&(!p||x.includes(`\\\\\\"profil\\\\\\":\\\\\\"${p}`)||x.includes(`profil\\":\\"${p}`)));const post=(d)=>d.log.filter(x=>/posting.yml\/dispatches/.test(x));const pesan=(d)=>d.log.filter(x=>/sendMessage/.test(x)).join('\n');
const lapor=(d,v,job)=>d.minta('/api/lapor',{method:'POST',body:JSON.stringify({job:job||'j'+v.id,tahap:'selesai',video:v})});const akun=(d,p,b)=>d.minta('/api/akun/'+p,{method:'POST',body:JSON.stringify(b)});
const buat=async()=>{const d=dunia(baru);await d.masuk();d.kv.set('yt_refresh','RTsatir');d.kv.set('yt_refresh:senter','RTsenter');d.kv.set('yt_refresh:3d','RTtiga');d.kv.set('setelan','{"postingAktif":false}');return d};
const v3=(id,x={})=>vid(id,{profil:'3d',durasi:42,sumber:'pengetahuan',ideId:'ide-'+id,...x});
// bawaan: semua mati
setKini('2026-12-24T00:00:00+07:00');let d=await buat();for(let i=0;i<48;i++){await d.cron();maju(1)}ok('bawaan: tidak ada produksi/posting apa pun',!prod(d).length&&!post(d).length);
let s=await(await d.minta('/api/status')).json();ok('bawaan jam terpisah',s.akun.senter.setelan.jamProduksi===16&&s.akun['3d'].setelan.jamProduksi===17&&s.akun['3d'].setelan.jamPosting===20&&s.akun.senter.setelan.jamPosting===21&&!s.akun['3d'].setelan.autopilot,JSON.stringify(s.akun));
// autopilot tanpa aktif tidak jalan
await akun(d,'3d',{autopilot:true});for(let i=0;i<24;i++){await d.cron();maju(1)}ok('autopilot tanpa akun aktif: diam',!prod(d).length);
// aktif + autopilot
setKini('2026-12-26T00:00:00+07:00');d=await buat();let r=await(await akun(d,'3d',{aktif:true,autopilot:true,targetStok:2,jamProduksi:17})).json();ok('setelan tersimpan',r.aktif&&r.autopilot&&r.targetStok===2&&r.jamPosting===20,JSON.stringify(r));
for(let i=0;i<17;i++){await d.cron();maju(1)}ok('sebelum jam 17: belum',!prod(d).length);await d.cron();ok('jam 17: satu produksi 3d',prod(d).length===1&&/3d/.test(prod(d)[0]),prod(d).join());await d.cron();ok('jam sama dua kali: tetap satu',prod(d).length===1);ok('Senter tidak ikut',!/senter/.test(prod(d).join()));
await lapor(d,v3('a'));ok('lolos: masuk antrean sendiri',st(d,'a')==='antre');ok('ide tercatat',JSON.parse(d.kv.get('ideDipakai:3d')).includes('ide-a'));ok('ide keseharian Satir tidak tercemar',!d.kv.has('khDipakai'));ok('ada tombol Tahan',/o:tahan:a/.test(d.log.join()));
// ditahan
for(const [nama,x] of [['subtitle meleset',{mutu:{jumlahKalimat:9,simpang:.1,sinkron:{ok:false,diperiksa:true,alasan:'x'}}}],['pemeriksa mati',{mutu:{jumlahKalimat:9}}],['terlalu panjang',{durasi:80}],['terlalu pendek',{durasi:12}],['sisa masalah',{catatan:['sisa: angka 5 tidak ada di FAKTA']}],['sensitif',{sensitif:true}]]){const id='t'+nama.replace(/\W/g,'');await lapor(d,v3(id,x));ok('ditahan: '+nama,st(d,id)==='uji_gaya')}
await lapor(d,v3('okcat',{catatan:['k3: bicara berulang -> dekat','diperbaiki: kalimat 1 panjang']}));ok('catatan kecil tidak menahan',st(d,'okcat')==='antre');
// stok cukup
maju(24);const p0=prod(d).length;await d.cron();ok('stok 2/2: tidak produksi',prod(d).length===p0&&/cukup/.test(pesan(d)));
// posting pakai antrean 3d jam 20, sekali
maju(3);await d.cron();ok('jam 20: posting 3d',post(d).length===1&&/"(a|okcat)"/.test(post(d)[0]),post(d).join());await d.cron();ok('tidak posting ganda',post(d).length===1);
// besoknya stok turun → produksi, membawa daftar ide terpakai
maju(21);await d.cron();const pl=prod(d);ok('stok berkurang: produksi lagi',pl.length===p0+1);ok('daftar ide terpakai ikut dikirim',/ideDipakai/.test(pl.at(-1))&&/ide-a/.test(pl.at(-1)));
// produksi sedang jalan dihitung
{const e=await buat();await akun(e,'senter',{aktif:true,autopilot:true,targetStok:1,jamProduksi:(new Date(Date.now()+7*36e5)).getUTCHours()});e.kv.set('jobs','["jx"]');e.kv.set('job:jx',JSON.stringify({job:'jx',profil:'senter',tahap:'render',diubah:Date.now()}));await e.cron();ok('job berjalan dihitung sebagai stok',!prod(e).length)}
// kegagalan 3D tidak menghentikan pengisian stok Satir, kegagalan Satir tetap menghentikan
for(const [prof,harap] of [['3d',2],['satir',1]]){setKini('2026-12-30T06:00:00+07:00');const e=await buat();e.kv.set('setelan',JSON.stringify({autopilot:true,otomatis:true,targetStok:9,postingAktif:false}));e.kv.set('jobs','["jg"]');e.kv.set('job:jg',JSON.stringify({job:'jg',profil:prof,tahap:'gagal',pesan:'kuota Gemini habis',diubah:Date.now()}));await e.cron();const k=prod(e).length;console.log('   ',prof,'gagal -> produksi Satir',k);if(prof==='3d')ok('gagal 3D tidak mengganggu Satir',k===2,k)}
// akun mati: perilaku lama
d=await buat();await lapor(d,v3('z'));ok('akun belum aktif: tetap uji gaya',st(d,'z')==='uji_gaya');r=await d.minta('/api/video/z/aksi',{method:'POST',body:'{"aksi":"setujui"}'});ok('akun belum aktif: tidak bisa antre',r.status===400);
ok('oauth 3d dikenal',/\.3d$/.test(new URL((await d.minta('/oauth/youtube?profil=3d')).headers.get('location')).searchParams.get('state')));ok('akun asing 404',(await akun(d,'xx',{aktif:true})).status===404);
r=await(await akun(d,'3d',{targetStok:999,jamProduksi:99,jamPosting:-1})).json();ok('nilai ngawur ditolak',r.targetStok===3&&r.jamProduksi===17&&r.jamPosting===20,JSON.stringify(r));r=await(await akun(d,'senter',{jamPosting:0,jamProduksi:0})).json();ok('jam 00 diterima',r.jamPosting===0&&r.jamProduksi===0);
console.log(`${n} uji, ${gagal} gagal`);process.exit(gagal?1:0);
