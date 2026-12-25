import fs from 'fs';
fs.copyFileSync(new URL('../worker/worker.js',import.meta.url),new URL('./baru.mjs',import.meta.url));
const lama=(await import('./lama.mjs')).default, baru=(await import('./baru.mjs')).default;
let KINI=Date.parse('2026-12-23T00:00:00+07:00');Date.now=()=>KINI;const D0=Date;globalThis.Date=class extends D0{constructor(...a){a.length?super(...a):super(KINI)}static now(){return KINI}};
globalThis.caches={default:{match:async()=>null,put:async()=>{}}};
export function dunia(W,opsi={}){const kv=new Map(),log=[];const env={HOOK_SECRET:'h',STUDIO_PIN:'1',GH_TOKEN:'g',GH_REPO:'a/b',TELEGRAM_BOT_TOKEN:'t',TELEGRAM_CHAT_ID:'9',GOOGLE_CLIENT_ID:'c',GOOGLE_CLIENT_SECRET:'s',KV:{get:async(k,t)=>{const v=kv.get(k);return v==null?null:t==='json'?JSON.parse(v):v},put:async(k,v,o)=>{log.push('PUT '+k+' '+v+' '+JSON.stringify(o||''));kv.set(k,v)},delete:async(k)=>{log.push('DEL '+k);kv.delete(k)}}};
 const f=async(u,o={})=>{u=String(u.url||u);log.push('FETCH '+(o.method||'GET')+' '+u+' '+(typeof o.body==='string'?o.body:o.body?String(o.body):''));
  if(/dispatches/.test(u))return new Response(null,{status:204});if(/telegram/.test(u))return Response.json({ok:true,result:{}});
  if(/oauth2.googleapis/.test(u)){const b=String(o.body);return Response.json(/refresh_token=(\w+)/.test(b)&&/grant_type=refresh/.test(b)?{access_token:'AT-'+b.match(/refresh_token=(\w+)/)[1]}:{refresh_token:'RT'+(opsi.kode||'senter'),access_token:'AT-RT'+(opsi.kode||'senter')})}
  if(/youtube\/v3\/channels/.test(u)){const t=o.headers.authorization;return Response.json({items:[/satir/i.test(t)?{id:'UCsatir',snippet:{title:'Setengah Sadar'}}:{id:'UCsenter',snippet:{title:'Sorot Misteri'}}]})}
  if(/rss|news|trends/i.test(u))return new Response(opsi.rss||'<rss></rss>',{status:200});return new Response('',{status:404})};
 const jalan=async(fn)=>{globalThis.fetch=f;const tunggu=[];const ctx={waitUntil:(p)=>tunggu.push(p)};const r=await fn(ctx);await Promise.all(tunggu);for(let i=0;i<3;i++)await new Promise(r=>setTimeout(r,0));return r};
 let sesi='';return{kv,log,env,cron:()=>jalan((c)=>W.scheduled({},env,c)),
  minta:(p,o={})=>jalan((c)=>W.fetch(new Request('https://s.dev'+p,{redirect:'manual',...o,headers:{'content-type':'application/json',cookie:sesi,'x-kunci':'h',...(o.headers||{})}}),env,c)),
  masuk:async function(){const r=await this.minta('/api/masuk',{method:'POST',body:'{"pin":"1"}'});sesi=(r.headers.get('set-cookie')||'').split(';')[0]}}}
export const maju=(j)=>{KINI+=j*3600e3};export const setKini=(t)=>{KINI=Date.parse(t)};
export const vid=(id,x={})=>({id,judul:'Video '+id,durasi:30,dibuat:new Date(KINI).toISOString(),sumber:'keseharian',catatan:[],mutu:{jumlahKalimat:8,simpang:0.1,sinkron:{ok:true,diperiksa:true}},...x});
export {lama,baru};
if(process.argv[1].endsWith('banding2.mjs')){
 const rss='<rss><channel>'+[1,2,3].map(i=>`<item><title>Harga beras naik lagi warga antre panjang ${i} - Koran</title><link>http://x/${i}</link><pubDate>Wed, 23 Dec 2026 00:00:00 GMT</pubDate><description>Pemerintah harga beras</description></item>`).join('')+'</channel></rss>';let langkah=0,beda=0,bedaIsi=0;
 for(const [nama,set] of [['autopilot mati',{postingAktif:true}],['otomatis',{otomatis:true}],['autopilot nyala',{autopilot:true,otomatis:true,targetStok:3}],['jam lain, fb mati',{jamPosting:20,autopilot:true,platform:{facebook:false}}],['posting mati',{postingAktif:false,autopilot:true}]])for(const r of ['',rss]){
  setKini('2026-12-23T00:00:00+07:00');const t0=Date.now();const jejak=[];
  for(const W of [lama,baru]){setKini(new Date(t0).toISOString());const d=dunia(W,{rss:r});d.kv.set('setelan',JSON.stringify(set));d.kv.set('yt_refresh','RTsatir');await d.masuk();const out=[];
   for(let jam=0;jam<24*4;jam++){await d.cron();if(jam%24===7){for(const [i,x] of [['a',{}],['b',{sumber:'berita'}],['c',{sensitif:true}],['d',{profil:'satir',durasi:90}]])await d.minta('/api/lapor',{method:'POST',body:JSON.stringify({job:'j'+jam+i,tahap:'selesai',persen:100,video:vid('v'+jam+i,x)})})}
    if(jam%24===8)out.push(await (await d.minta(`/api/video/v${jam-1}c/aksi`,{method:'POST',body:'{"aksi":"setujui"}'})).text());if(jam%24===9)out.push(await (await d.minta(`/api/video/v${jam-2}d/aksi`,{method:'POST',body:'{"aksi":"utamakan"}'})).text());
    if(jam===24+10)out.push(await (await d.minta(`/api/video/v${jam-3}c/aksi`,{method:'POST',body:'{"aksi":"post"}'})).text());if(jam===50)out.push(await (await d.minta('/api/video/v31b/aksi',{method:'POST',body:'{"aksi":"ulang"}'})).text());
    if(jam%24===20){for(const [k,v] of [...d.kv])if(k.startsWith('video:')&&JSON.parse(v).status==='memposting'){out.push(await (await d.minta('/api/posting/klaim',{method:'POST',body:JSON.stringify({id:k.slice(6),run:'1'})})).text());await d.minta('/api/lapor',{method:'POST',body:JSON.stringify({jenis:'posting',id:k.slice(6),ok:true,hasil:{youtube:{ok:true,url:'u'}}})})}}
    if(jam%24===12){out.push(await (await d.minta('/api/antrean')).text());const s=await (await d.minta('/api/status')).json();delete s.versi;delete s.akun;out.push(JSON.stringify(s));out.push(await (await d.minta('/api/token/youtube')).text());await d.minta('/oauth/youtube')}
    maju(1)}
   const N=(x)=>String(x).replace(/,\\*"jadwal\\*":\{\\*"jam\\*":\d+,\\*"antre\\*":\d+\}/g,'').replace(/targetKata\\?":(80|65)/g,'KATA').replace(/targetKata":(80|65)/g,'KATA').replace(/,\\?"kata2\\?":1/g,'').replace(/tempo\\?":(1\.08|0\.93)/g,'TEMPO').replace(/,\\?"tempo2\\?":1/g,'').replace(/😵 <b>Setengah Sadar<\/b>\\+n/g,'');jejak.push([...d.log,...out,...[...d.kv].map(x=>x.join('='))].map(N))}
  const [a,b]=jejak;langkah+=a.length;/* isi sama tetapi urutannya beda (tombol ulang kini memulai produksi dulu, baru menghapus) dihitung terpisah */const urut=[a,b].map(x=>[...x].sort());const isi=urut[0].filter((x,i)=>x!==urut[1][i]).length;bedaIsi+=isi;const n=Math.max(a.length,b.length);let k=0;for(let i=0;i<n;i++)if(a[i]!==b[i]){if(k++<3)process.env.RINCI&&console.log('BEDA',nama,'\n  L',String(a[i]).slice(0,200),'\n  B',String(b[i]).slice(0,200))}beda+=k;console.log(nama,r?'+berita':'',a.length,'langkah,','posting',a.filter(x=>/posting.yml/.test(x)).length,'produksi',a.filter(x=>/produksi.yml/.test(x)).length,k?'BEDA '+k:'IDENTIK')}
 console.log('total',langkah,'langkah, beda isi',bedaIsi,', beda urutan',beda)}
