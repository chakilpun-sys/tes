import {dunia,baru} from './banding.mjs';const ok=(n,b,x='')=>console.log((b?'✅ ':'❌ ')+n,b?'':x);const S='https://www.googleapis.com/auth/';
const jalan=async(kode,scope,lamaRt='RTsatir',pf='')=>{const d=dunia(baru,{kode});await d.masuk();if(lamaRt)d.kv.set('yt_refresh',lamaRt);const f0=d.minta;const loc=new URL((await d.minta('/oauth/youtube'+(pf?'?profil='+pf:''))).headers.get('location'));
 // selipkan scope pada jawaban token
 const R=Response.json;Response.json=(o,...a)=>R(o&&o.refresh_token?{...o,scope}:o,...a);const r=await d.minta('/oauth/youtube/callback?code=1&state='+loc.searchParams.get('state'));Response.json=R;return{d,r,t:await r.text(),loc}};
const penuh=[S+'youtube.upload',S+'youtube.readonly',S+'yt-analytics.readonly'].join(' '),tanpa=[S+'youtube.upload',S+'youtube.readonly'].join(' ');
let x=await jalan('satir',penuh);ok('Satir benar + analitik: tersimpan',x.r.status===200&&/analitik aktif/.test(x.t));ok('tautan minta analitik',/yt-analytics/.test(x.loc.searchParams.get('scope'))&&/select_account/.test(x.loc.searchParams.get('prompt')));
x=await jalan('satir',tanpa);ok('tanpa centang analitik: tetap tersambung',x.r.status===200&&/belum dicentang/.test(x.t));
x=await jalan('senter',penuh);ok('Satir salah pilih Sorot Misteri: ditolak, lama aman',x.r.status===400&&x.d.kv.get('yt_refresh')==='RTsatir'&&/Tidak diubah/.test(x.t),x.r.status+x.t.slice(150,400));
x=await jalan('satir',S+'yt-analytics.readonly');ok('izin unggah tak dicentang: ditolak, lama aman',x.r.status===400&&x.d.kv.get('yt_refresh')==='RTsatir');
x=await jalan('satir',penuh,null);ok('sambungan pertama Satir',x.r.status===200&&x.d.kv.get('yt_refresh')==='RTsatir');
x=await jalan('senter',penuh,'RTsatir','senter');ok('Sorot Misteri ulang',x.r.status===200&&x.d.kv.get('yt_refresh:senter')==='RTsenter'&&x.d.kv.get('yt_refresh')==='RTsatir');
