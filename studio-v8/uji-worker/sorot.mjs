import {dunia,lama,baru,maju,setKini,vid} from './banding.mjs';let gagal=0;const ok=(n,b,x='')=>{console.log((b?'✅ ':'❌ ')+n,b?'':x);if(!b)gagal++};
const J=async(r)=>r.json();const st=(d,id)=>JSON.parse(d.kv.get('video:'+id)).status;const post=(d)=>d.log.filter(x=>/posting.yml\/dispatches/.test(x));
const tombol=(d,tok,a,id)=>d.minta('/tg/'+tok,{method:'POST',headers:{'x-telegram-bot-api-secret-token':tok},body:JSON.stringify({callback_query:{id:'q',data:`g:${a}:${id}`,message:{chat:{id:9},message_id:1,caption:'c',video:{}}}})});
import crypto from 'crypto';const tok=crypto.createHmac('sha256','h').update('tg-tombol').digest('hex').slice(0,40);
const lapor=(d,v)=>d.minta('/api/lapor',{method:'POST',body:JSON.stringify({job:'j'+v.id,tahap:'selesai',video:v})});const aksi=(d,id,a)=>d.minta(`/api/video/${id}/aksi`,{method:'POST',body:JSON.stringify({aksi:a})});
setKini('2026-12-23T10:00:00+07:00');
{const d=dunia(lama);await d.masuk();d.kv.set('setelan','{}');await lapor(d,vid('s1',{profil:'senter',durasi:84}));await aksi(d,'s1','setujui');setKini('2026-12-23T19:00:00+07:00');await d.cron();console.log('(celah di Worker lama: video Senter terposting ke Satir =',post(d).length===1,')')}
setKini('2026-12-23T10:00:00+07:00');const d=dunia(baru);await d.masuk();d.kv.set('yt_refresh','RTsatir');
await lapor(d,vid('s1',{profil:'senter',durasi:84}));ok('video Senter berstatus uji_gaya',st(d,'s1')==='uji_gaya');
let r=await aksi(d,'s1','setujui');ok('belum aktif: boleh diantrekan',r.status===200&&st(d,'s1')==='antre');r=await aksi(d,'s1','post');ok('belum aktif: tidak bisa diposting',r.status===400&&!post(d).length);
await aksi(d,'s1','tahan');ok('Tahan mengeluarkannya lagi',st(d,'s1')==='menunggu');await tombol(d,tok,'terima','s1');ok('belum aktif: Terima = masuk Siap tayang',st(d,'s1')==='antre');await aksi(d,'s1','tahan');
await lapor(d,vid('b1',{profil:'bayang'}));r=await aksi(d,'b1','setujui');ok('gaya tanpa akun ditolak',r.status===400);
// sambung youtube
r=await d.minta('/oauth/youtube?profil=senter');const loc=new URL(r.headers.get('location'));ok('tautan masuk memilih akun',/select_account/.test(loc.searchParams.get('prompt'))&&/\.senter$/.test(loc.searchParams.get('state')));
ok('akun asing ditolak',(await d.minta('/oauth/youtube?profil=xx')).status===404);ok('state palsu ditolak',(await d.minta('/oauth/youtube/callback?state=xx.senter&code=1')).status===400);
{const e=dunia(baru,{kode:'satir'});await e.masuk();e.kv.set('yt_refresh','RTsatir');const q=await e.minta('/oauth/youtube/callback?code=1&state='+loc.searchParams.get('state'));ok('salah pilih kanal Satir: ditolak, tidak disimpan',q.status===400&&!e.kv.has('yt_refresh:senter')&&e.kv.get('yt_refresh')==='RTsatir',q.status)}
r=await d.minta('/oauth/youtube/callback?code=1&state='+loc.searchParams.get('state'));ok('YouTube Sorot Misteri tersimpan terpisah',r.status===200&&d.kv.get('yt_refresh:senter')==='RTsenter'&&d.kv.get('yt_refresh')==='RTsatir');
ok('token terpisah',(await J(await d.minta('/api/token/youtube?profil=senter'))).token==='AT-RTsenter'&&(await J(await d.minta('/api/token/youtube'))).token==='AT-RTsatir');
ok('token perlu kunci',(await d.minta('/api/token/youtube?profil=senter',{headers:{'x-kunci':'z'}})).status===401);
await d.minta('/api/akun/senter',{method:'POST',body:'{"aktif":true,"jamPosting":21}'});await d.minta('/api/akun/senter',{method:'POST',body:'{"jamPosting":99}'});ok('jam ngawur diabaikan',JSON.parse(d.kv.get('setelanAkun:senter')).jamPosting===21);
await lapor(d,vid('s2',{profil:'senter',durasi:84}));maju(0.1);await lapor(d,vid('s3',{profil:'senter',durasi:80}));await tombol(d,tok,'terima','s2');await tombol(d,tok,'terima','s3');ok('aktif: Terima = masuk antrean',st(d,'s2')==='antre'&&st(d,'s3')==='antre');
await lapor(d,vid('k1'));await aksi(d,'k1','setujui');let s=await J(await d.minta('/api/status'));ok('stok dihitung terpisah',s.hitung.antre===1&&s.akun.senter.hitung.antre===2&&s.akun.senter.kanal.judul==='Sorot Misteri',JSON.stringify(s.hitung));
setKini('2026-12-23T19:00:00+07:00');await d.cron();ok('19.00 hanya memosting Satir',post(d).length===1&&/k1/.test(post(d)[0])&&st(d,'s2')==='antre');
setKini('2026-12-23T21:00:00+07:00');await d.cron();ok('21.00 memosting satu Senter, TikTok ikut dikirim ke bot',post(d).length===2&&/s2/.test(post(d)[1])&&/tiktok\\?":true/.test(post(d)[1]),post(d)[1]);await d.cron();ok('tidak dobel di jam sama',post(d).length===2);
await tombol(d,tok,'terima','s2');ok('Terima ulang tidak mengantrekan yang sudah diposting',st(d,'s2')==='memposting');
setKini('2026-12-24T10:00:00+07:00');await aksi(d,'s3','post');ok('posting manual Senter tidak melewati jadwal Satir',d.kv.has('lewatiCron:senter:2026-12-24')&&!d.kv.has('lewatiCron:2026-12-24'));
await lapor(d,vid('k2'));await aksi(d,'k2','setujui');setKini('2026-12-24T19:00:00+07:00');await d.cron();ok('Satir hari itu tetap tayang',post(d).some(x=>/k2/.test(x)));
setKini('2026-12-25T10:00:00+07:00');await lapor(d,vid('s4',{profil:'senter'}));await tombol(d,tok,'terima','s4');await d.minta('/api/putus-youtube?profil=senter',{method:'POST'});ok('putus hanya Senter',d.kv.has('yt_refresh')&&!d.kv.has('yt_refresh:senter'));setKini('2026-12-25T21:00:00+07:00');const n=post(d).length;await d.cron();ok('YouTube putus: ditahan dan dikabari',post(d).length===n&&st(d,'s4')==='antre'&&d.log.some(x=>/batal posting/.test(x)));
await tombol(d,tok,'jelek','s4');ok('tombol Jelek tetap jalan',st(d,'s4')==='dihapus');
// posting.js
console.log(gagal?'GAGAL '+gagal:'semua lolos');
