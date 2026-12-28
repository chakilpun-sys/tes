/**
 * Studio v8 — pipeline/audio.js
 * Semua urusan suara, tanpa layanan berbayar:
 *  - olahNarasi: rapikan suara TTS (EQ, kompresor, tempo), cari batas kalimat & kata, pangkas jeda
 *  - buatMusik: BGM sintetis modern (lo-fi / upbeat / tegang / dramatis) dengan e-piano FM, pluck, bass, drum
 *  - buatSfx: whoosh, pop, ding, stempel, boing, notif, jatuh, glitch, tekan, hook
 *  - campur: narasi + BGM (otomatis merunduk saat ada suara) + SFX, lalu loudnorm -14 LUFS
 */
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const SR = 48000;

// ---------------------------------------------------------------- WAV
function tulisWav(file, kanal, sr = SR) {
  // kanal: array Float32Array (1 atau 2)
  const n = kanal[0].length, ch = kanal.length; const buf = Buffer.alloc(44 + n * ch * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * ch * 2, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(ch, 22); buf.writeUInt32LE(sr, 24);
  buf.writeUInt32LE(sr * ch * 2, 28); buf.writeUInt16LE(ch * 2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * ch * 2, 40);
  let o = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const v = Math.max(-1, Math.min(1, kanal[c][i])); buf.writeInt16LE(Math.round(v * 32767), o); o += 2; }
  fs.writeFileSync(file, buf);
}
function bacaWav(file) {
  const b = fs.readFileSync(file);
  let p = 12, fmt = null, data = null;
  while (p < b.length - 8) { const id = b.toString('ascii', p, p + 4), sz = b.readUInt32LE(p + 4); if (id === 'fmt ') fmt = { ch: b.readUInt16LE(p + 10), sr: b.readUInt32LE(p + 12), bit: b.readUInt16LE(p + 22) }; if (id === 'data') { data = b.subarray(p + 8, p + 8 + sz); break; } p += 8 + sz + (sz % 2); }
  if (!fmt || !data || fmt.bit !== 16) throw new Error('WAV tidak didukung: ' + file);
  const n = Math.floor(data.length / 2 / fmt.ch); const kanal = Array.from({ length: fmt.ch }, () => new Float32Array(n));
  for (let i = 0; i < n; i++) for (let c = 0; c < fmt.ch; c++) kanal[c][i] = data.readInt16LE((i * fmt.ch + c) * 2) / 32768;
  return { kanal, sr: fmt.sr };
}
function pcmKeWav(pcm, rate, file) { const n = pcm.length / 2; const f = new Float32Array(n); for (let i = 0; i < n; i++) f[i] = pcm.readInt16LE(i * 2) / 32768; tulisWav(file, [f], rate); }
const ff = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });

// ---------------------------------------------------------------- analisis narasi
function energiDb(x, hop) {
  const n = Math.floor(x.length / hop); const e = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < hop; j++) { const v = x[i * hop + j]; s += v * v; } e[i] = 10 * Math.log10(s / hop + 1e-10); }
  return e;
}
const persentil = (arr, p) => { const a = Array.from(arr).sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(p * a.length))]; };


/**
 * Cocokkan celah sunyi dengan tanda baca naskah memakai perkiraan DURASI ucapan (jumlah suku kata x laju global).
 * Koma = jeda dalam kalimat, titik = batas kalimat. Kembali: N-1 celah batas kalimat, atau null bila gagal.
 */
const suku=(w)=>{const m=w.toLowerCase().match(/[aeiou]+/g);return m?m.reduce((a,g)=>a+(g.length>1&&!/^(ai|au|oi|ia|io|ua|ie|ea|ui|eo)$/.test(g)?g.length-1:1)*1,0)||1:1;};
function cocokDurasi(celah, kalimat, awal, akhir) { // celah: [{a,b,len,c}] frame 10 ms
  const N=kalimat.length,G=celah.length;const tanda=[];let syl=[];// mark i: {akhir,k}, sylAntara[i]=suku sejak tanda sebelumnya
  let sejak=0;
  for(let k=0;k<N;k++){const ws=kalimat[k].trim().split(/\s+/);
    ws.forEach((w,wi)=>{sejak+=suku(w.replace(/[^\p{L}]/gu,''));const last=wi===ws.length-1;
      if(!last&&/[,;:\u2013\u2014]$/.test(w)){tanda.push({akhir:false,s:sejak});sejak=0;}
      else if(last&&k<N-1){tanda.push({akhir:true,k,s:sejak});sejak=0;}});}
  const sisa=sejak;const M=tanda.length;if(M<N-1)return null;
  const totS=tanda.reduce((a,t)=>a+t.s,0)+sisa;const span=(akhir-awal)/100;
  const tau=Math.max(0.05,(span-0.22*M)/totS);
  const pre=[0];tanda.forEach(t=>pre.push(pre[pre.length-1]+t.s));// pre[i]=suku sampai tanda i-1 (sebelum tanda ke-i)
  // titik: (i,g) tanda ke-i (1..M) cocok celah g; titik awal (0,-1); titik akhir (M+1,G)
  const waktuMulai=(g)=>g<0?awal/100:celah[g].b/100, waktuSelesai=(g)=>g>=G?akhir/100:celah[g].a/100;
  const lewat=(i)=>tanda[i-1].akhir?4:0.35;
  const idx=(i,g)=>i*(G+2)+(g+1);const D=new Float64Array((M+2)*(G+2)).fill(Infinity);const P=new Int32Array((M+2)*(G+2)).fill(-1);
  D[idx(0,-1)]=0;
  for(let i=0;i<=M+1;i++)for(let g=-1;g<=G;g++){
    if(i===0&&g!==-1)continue; if(i===M+1&&g!==G)continue; if(i>0&&i<=M&&(g<0||g>=G))continue;
    if(i===0)continue;
    let best=Infinity,bp=-1;
    for(let i0=0;i0<i;i0++)for(let g0=(i0===0?-1:0);g0<(i===M+1?G:g);g0++){
      if(i0===0&&g0!==-1)continue; const v0=D[idx(i0,g0)];if(!isFinite(v0))continue;
      if(g0>=g&&!(i===M+1))continue;
      const exp=(pre[i-1]-pre[i0])*tau+ (i===M+1?sisa*tau:tanda[i-1].s*tau);
      // suku antara tanda i0 (sesudah) sampai tanda i (termasuk)
      const sk=(i===M+1)?(pre[M]-pre[i0]+sisa):(pre[i]-pre[i0]);
      const e=sk*tau; const obs=waktuSelesai(g)-waktuMulai(g0); if(obs<0.1)continue;
      const z=(obs-e)/(0.3+0.12*e);
      // jeda panjang (>=0,2 dtk) hampir selalu batas kalimat: melewatinya sebagai jeda dalam kalimat dikenai biaya tambahan (kasus Persib 11.91 vs 10.77)
      let c=v0+z*z; for(let gg=g0+1;gg<g;gg++){c+=0.5+2*Math.max(0,(celah[gg].len-18)/20);}
      for(let m=i0+1;m<i;m++)c+=lewat(m);
      if(i<=M&&tanda[i-1].akhir)c+=-0.5*Math.log(celah[g].len/10);
      if(c<best){best=c;bp=idx(i0,g0);}
    }
    D[idx(i,g)]=best;P[idx(i,g)]=bp;
  }
  // ambil titik akhir
  let cur=idx(M+1,G);if(!isFinite(D[cur]))return null;const hasil=new Array(N-1).fill(null);
  while(cur>=0){const i=Math.floor(cur/(G+2)),g=cur%(G+2)-1; if(i>=1&&i<=M&&tanda[i-1].akhir)hasil[tanda[i-1].k]=celah[g]; cur=P[cur];}
  return hasil.every(h=>h)?hasil:null;
}

/**
 * Cari batas kalimat & waktu kata dari audio narasi.
 * x: Float32Array mono 48k, kalimat: [teks]. Kembali: { kalimat:[{mulai,selesai}], kata:[{w,mulai,selesai,kalimat}], diam:[{a,b}] }
 */
function selaraskan(x, kalimat, opsi = {}) {
  const hop = SR / 100; const e = energiDb(x, hop); const n = e.length;
  const puncak = persentil(e, 0.95); const ambang = Math.max(puncak - 34, -60);
  const bunyi = Array.from(e, (v) => v > ambang);
  // haluskan: celah bunyi < 40ms dianggap bunyi
  for (let i = 1; i < n - 4; i++) if (!bunyi[i] && bunyi[i - 1]) { let j = i; while (j < n && !bunyi[j]) j++; if (j - i < 4 && j < n) for (let k = i; k < j; k++) bunyi[k] = true; i = j; }
  let awal = bunyi.indexOf(true); let akhir = bunyi.lastIndexOf(true); if (awal < 0) { awal = 0; akhir = n - 1; }
  // celah sunyi (>=100ms) di dalam rentang ucapan
  const celah = []; let i = awal;
  while (i <= akhir) { if (!bunyi[i]) { let j = i; while (j <= akhir && !bunyi[j]) j++; if (j - i >= 10) celah.push({ a: i, b: j, len: j - i, c: (i + j) / 2 }); i = j; } else i++; }
  const N = kalimat.length;
  // perkiraan posisi batas menurut jumlah huruf
  const bobot = kalimat.map((k) => k.replace(/\s+/g, '').length + 6); const tot = bobot.reduce((a, b) => a + b, 0);
  const harap = []; let kum = 0; for (let k = 0; k < N - 1; k++) { kum += bobot[k]; harap.push(awal + (kum / tot) * (akhir - awal)); }
  // DP: pilih N-1 celah berurutan, biaya = jarak ke perkiraan - bonus panjang celah
  let batas = [];
  if (N > 1 && celah.length >= N - 1) {
    const G = celah.length; const span = Math.max(1, akhir - awal);
    const biaya = (k, g) => Math.abs(celah[g].c - harap[k]) / span * 10 - Math.log(celah[g].len) * 0.9;
    const dp = Array.from({ length: N - 1 }, () => new Float64Array(G).fill(Infinity)); const dari = Array.from({ length: N - 1 }, () => new Int32Array(G).fill(-1));
    for (let g = 0; g < G; g++) dp[0][g] = biaya(0, g);
    for (let k = 1; k < N - 1; k++) { let best = Infinity, bi = -1; for (let g = 0; g < G; g++) { if (g - 1 >= 0 && dp[k - 1][g - 1] < best) { best = dp[k - 1][g - 1]; bi = g - 1; } if (bi >= 0) { dp[k][g] = best + biaya(k, g); dari[k][g] = bi; } } }
    let g = -1, bv = Infinity; for (let j = 0; j < G; j++) if (dp[N - 2][j] < bv) { bv = dp[N - 2][j]; g = j; }
    const pilih = []; for (let k = N - 2; k >= 0 && g >= 0; k--) { pilih.unshift(g); g = dari[k][g]; }
    if (pilih.length === N - 1) batas = pilih.map((p) => celah[p]);
  }
  // pengaman laju bicara: batas kalimat yang salah (jeda koma dikira batas kalimat) membuat satu kalimat
  // dapat jatah waktu terlalu panjang dan kalimat lain terlalu pendek. Kalau laju antar kalimat tidak wajar,
  // batas dicari ulang dengan syarat laju bicara tiap kalimat sama-sama wajar.
  const diag = { celah: celah.length, kalimat: N, pengaman: 'tidak dipakai' };
  const hurufKal = kalimat.map((k) => k.replace(/[^\p{L}\p{N}]/gu, '').length);
  const lajuDari = (bt) => hurufKal.map((h, k) => { const m = k === 0 ? awal : bt[k - 1].b; const s = k === N - 1 ? akhir + 1 : bt[k].a; return h / Math.max(0.2, (s - m) / 100); });
  const simpang = (r) => { const pakai = r.filter((_, k) => hurufKal[k] >= 15); if (pakai.length < 2) return 0; const md = persentil(pakai, 0.5); return Math.max(...pakai.map((v) => Math.abs(Math.log(v / md)))); };
  if (!opsi.tanpaPengaman && N > 2 && batas.length === N - 1 && batas[0].len > 0) {
    const r1 = lajuDari(batas); const d1 = simpang(r1); diag.laju = r1.map((v) => Math.round(v * 10) / 10); diag.simpang = Math.round(d1 * 100) / 100;
    { // calon A (selalu dicoba, hasil simulasi jauh lebih akurat daripada pilihan jeda saja): cocokkan jeda dengan koma/titik naskah memakai perkiraan durasi (suku kata)
      let bTanda = null; try { bTanda = cocokDurasi(celah, kalimat, awal, akhir); } catch (e) { bTanda = null; }
      if (bTanda) { diag.pengaman = 'dipakai (durasi suku kata)'; diag.dariAwal = 'selalu'; diag.batasLama = batas.map((b) => b.a / 100); diag.batasBaru = bTanda.map((b) => b.a / 100); diag.lajuBaru = lajuDari(bTanda).map((v) => Math.round(v * 10) / 10); batas = bTanda; }
    }
    if (diag.pengaman === 'tidak dipakai' && d1 > Math.log(1.4)) { // calon B: sebaran laju bicara
      // celah maya: titik paling pelan (batas kata) di dalam ucapan menyambung; dipakai bila dua kalimat dibaca tanpa jeda yang terdeteksi.
      // Penalti 1,5 (+ lebih besar bila cekungan dangkal) supaya jeda nyata tetap diutamakan.
      const maya = []; { const sm = (f) => (e[Math.max(0, f - 1)] + e[f] + e[Math.min(n - 1, f + 1)]) / 3; let terakhir = -99;
        for (let f = awal + 40; f < akhir - 40; f++) { if (celah.some((c) => f > c.a - 6 && f < c.b + 6)) continue; const v = sm(f); if (v < sm(f - 1) && v <= sm(f + 1) && v < puncak - 12 && f - terakhir >= 8) { maya.push({ a: f, b: f, len: 1, c: f, maya: true, dalam: v }); terakhir = f; } } }
      const cl = celah.concat(maya).sort((x, y) => x.a - y.a);
      const G = cl.length; const totH = hurufKal.reduce((a, b) => a + b, 0); const R = totH / (Math.max(1, akhir - awal) / 100); // huruf per DETIK (dulu per frame: salah satuan)
      const seg = (k, gp, g) => { const m = gp < 0 ? awal : cl[gp].b; const s = g < 0 ? akhir + 1 : cl[g].a; const dur = (s - m) / 100; if (dur < 0.25) return 1e3; const l = Math.log((hurufKal[k] / dur) / R); return 4 * l * l; };
      const bonus = (g) => cl[g].maya ? 1.5 + Math.max(0, (cl[g].dalam - (puncak - 30)) / 8) : -Math.log(cl[g].len) * 0.9;
      const f = Array.from({ length: N - 1 }, () => new Float64Array(G).fill(Infinity)); const bk = Array.from({ length: N - 1 }, () => new Int32Array(G).fill(-1));
      for (let g = 0; g < G; g++) f[0][g] = seg(0, -1, g) + bonus(g);
      for (let k = 1; k < N - 1; k++) for (let g = k; g < G; g++) for (let gp = k - 1; gp < g; gp++) { const v = f[k - 1][gp] + seg(k, gp, g) + bonus(g); if (v < f[k][g]) { f[k][g] = v; bk[k][g] = gp; } }
      let gb = -1, vb = Infinity; for (let g = 0; g < G; g++) { const v = f[N - 2][g] + seg(N - 1, g, -1); if (v < vb) { vb = v; gb = g; } }
      const pil = []; for (let k = N - 2, g = gb; k >= 0 && g >= 0; k--) { pil.unshift(g); g = bk[k][g]; }
      if (pil.length === N - 1) {
        const bt2 = pil.map((q) => cl[q]); const r2 = lajuDari(bt2); const d2 = simpang(r2);
        diag.pengaman = d2 < d1 * 0.8 ? 'dipakai (laju)' : 'dicoba, tidak lebih baik'; diag.lajuBaru = r2.map((v) => Math.round(v * 10) / 10); diag.simpangBaru = Math.round(d2 * 100) / 100;
        diag.batasLama = batas.map((b) => b.a / 100); diag.batasBaru = bt2.map((b) => b.a / 100);
        if (d2 < d1 * 0.8) batas = bt2;
      }
    } else if (diag.pengaman === 'tidak dipakai') diag.pengaman = 'tidak perlu';
  }
  // perbaikan kalimat tergabung: model suara kadang membaca dua kalimat tanpa jeda sama sekali, sehingga tidak ada celah untuk dijadikan batas
  // (satu kalimat dapat jatah sangat panjang, kalimat lain nyaris 0 detik, semua adegan sesudahnya bergeser). Hanya jalan bila sebaran laju
  // jelas tidak wajar (simpang > ln 2,2; kasus normal < 0,65), dan hanya dipakai bila hasilnya memperbaiki sebaran.
  if (!opsi.tanpaPengaman && N > 2 && batas.length === N - 1) {
    try {
      const r0 = lajuDari(batas); const d0 = simpang(r0);
      if (d0 > Math.log(2.2)) {
        const pakai = r0.filter((_, k) => hurufKal[k] >= 15); const md = persentil(pakai, 0.5);
        const buruk = r0.map((v, k) => v > md * 2 || v < md * 0.5 || ((k === N - 1 ? akhir + 1 : batas[k].a) - (k === 0 ? awal : batas[k - 1].b)) < 25);
        const batas2 = batas.map((b) => ({ ...b })); const catat = [];
        for (let k = 0; k < N;) {
          if (!buruk[k]) { k++; continue; }
          let q = k; while (q + 1 < N && buruk[q + 1]) q++;
          const m0 = k === 0 ? awal : batas2[k - 1].b, m1 = q === N - 1 ? akhir + 1 : batas2[q].a; // ujung rentang = batas tepercaya di luar kalimat bermasalah
          const sk = []; for (let j = k; j <= q; j++) sk.push(kalimat[j].split(/\s+/).reduce((t, w) => t + suku(w.replace(/[^\p{L}]/gu, '')), 0));
          const tot = sk.reduce((t, v) => t + v, 0); let kum = 0, prev = m0;
          for (let j = k; j < q; j++) {
            kum += sk[j - k]; const target = m0 + (kum / tot) * (m1 - m0);
            let best = Math.round(target), bv = Infinity; // titik paling pelan (batas kata) di sekitar perkiraan, ±0,3 dtk
            for (let f = Math.max(prev + 25, Math.round(target) - 30); f <= Math.min(m1 - 25, Math.round(target) + 30); f++) { const v = (e[f - 1] + e[f] + e[Math.min(n - 1, f + 1)]) / 3 + Math.abs(f - target) * 0.04; if (v < bv) { bv = v; best = f; } }
            batas2[j] = { a: best, b: best, c: best, len: 0 }; prev = best;
          }
          catat.push(`kalimat ${k + 1}-${q + 1}`); k = q + 1;
        }
        if (catat.length) {
          const r2 = lajuDari(batas2); const d2 = simpang(r2);
          diag.perbaikanGabung = d2 < d0 * 0.7 ? 'dipakai: ' + catat.join(', ') : 'dicoba, tidak lebih baik'; diag.simpangSesudahGabung = Math.round(d2 * 100) / 100; diag.lajuSesudahGabung = r2.map((v) => Math.round(v * 10) / 10);
          if (d2 < d0 * 0.7) batas = batas2;
        }
      }
    } catch (err) { diag.perbaikanGabung = 'gagal: ' + String(err.message).slice(0, 80); }
  }
  if (batas.length !== N - 1) batas = harap.map((h) => ({ a: Math.round(h), b: Math.round(h), c: h, len: 0 }));
  const kal = []; for (let k = 0; k < N; k++) { const m = k === 0 ? awal : batas[k - 1].b; const s = k === N - 1 ? akhir + 1 : batas[k].a; kal.push({ mulai: m, selesai: Math.max(m + 5, s) }); }
  // kata: dibagi menurut frame berbunyi di dalam kalimat
  const kata = [];
  kal.forEach((k, ki) => {
    const ws = kalimat[ki].split(/\s+/).filter(Boolean); if (!ws.length) return;
    const fr = []; for (let f = k.mulai; f < k.selesai; f++) if (bunyi[f]) fr.push(f); if (!fr.length) for (let f = k.mulai; f < k.selesai; f++) fr.push(f);
    const bw = ws.map((w) => { const b = w.replace(/[^\p{L}\p{N}]/gu, ''); return /^[A-Z]{2,}$/.test(b) || /^[0-9]+$/.test(b) ? b.length * 3.5 + 1.5 : b.length + 1.5; }); /* singkatan (JDT) dan angka dibaca per huruf/angka: jauh lebih lama dari jumlah hurufnya */ const tb = bw.reduce((a, b) => a + b, 0);
    let c = 0;
    ws.forEach((w, wi) => { const i0 = Math.floor((c / tb) * fr.length); c += bw[wi]; const i1 = Math.max(i0, Math.min(fr.length - 1, Math.floor((c / tb) * fr.length) - 1)); kata.push({ w, mulai: fr[i0] / 100, selesai: (fr[i1] + 1) / 100, kalimat: ki }); });
  });
  const diam = celah.map((c) => ({ a: c.a / 100, b: c.b / 100 }));
  return { kalimat: kal.map((k) => ({ mulai: k.mulai / 100, selesai: k.selesai / 100 })), kata, diam, awal: awal / 100, akhir: (akhir + 1) / 100, diag };
}

/** Pangkas jeda: awal 0,08 dtk; jeda antar kalimat 0,16 dtk; jeda dalam kalimat maks 0,22 dtk. */
function pangkasJeda(x, sel, opsi = {}) {
  const jedaKal = opsi.jedaKalimat ?? 0.16, jedaDalam = opsi.jedaDalam ?? 0.22;
  const potong = []; // [a,b) dibuang (detik)
  potong.push([0, Math.max(0, sel.awal - 0.08)]);
  const batasKal = new Set(); for (let k = 1; k < sel.kalimat.length; k++) batasKal.add(Math.round(sel.kalimat[k].mulai * 100));
  for (const d of sel.diam) {
    const len = d.b - d.a; const antar = batasKal.has(Math.round(d.b * 100));
    const sisa = antar ? jedaKal : jedaDalam;
    if (len > sisa + 0.02) { const m = d.a + sisa / 2; potong.push([m, m + (len - sisa)]); }
  }
  potong.push([sel.akhir + 0.3, x.length / SR + 1]);
  potong.sort((a, b) => a[0] - b[0]);
  // bangun audio baru dengan crossfade pendek
  const keep = []; let t = 0; for (const [a, b] of potong) { if (a > t) keep.push([t, a]); t = Math.max(t, b); }
  const fade = Math.floor(0.008 * SR); const out = []; let total = 0;
  for (const [a, b] of keep) total += Math.max(0, Math.floor(b * SR) - Math.floor(a * SR));
  const y = new Float32Array(total); let o = 0; const peta = [];
  for (const [a, b] of keep) {
    const i0 = Math.floor(a * SR), i1 = Math.min(x.length, Math.floor(b * SR)); const L = i1 - i0; if (L <= 0) continue;
    peta.push({ lama: a, baru: o / SR, len: L / SR });
    for (let i = 0; i < L; i++) { let g = 1; if (i < fade) g = i / fade; if (L - i < fade) g = Math.min(g, (L - i) / fade); y[o + i] = x[i0 + i] * g; }
    o += L;
  }
  const map = (t0) => { for (let i = peta.length - 1; i >= 0; i--) { const p = peta[i]; if (t0 >= p.lama) return p.baru + Math.min(t0 - p.lama, p.len); } return 0; };
  return { y, map };
}

function amplopDari(y, fps = 30) {
  const hop = Math.floor(SR / fps); const n = Math.ceil(y.length / hop); const a = new Array(n).fill(0);
  for (let i = 0; i < n; i++) { let s = 0; const j0 = i * hop; const j1 = Math.min(y.length, j0 + hop); for (let j = j0; j < j1; j++) s += y[j] * y[j]; a[i] = Math.sqrt(s / Math.max(1, j1 - j0)); }
  const p = persentil(a.filter((v) => v > 0.002), 0.92) || 0.1;
  let prev = 0; return a.map((v) => { const t = Math.min(1, v / p); prev = t > prev ? t : prev * 0.55 + t * 0.45; return Math.round(prev * 100) / 100; });
}

/**
 * Olah narasi dari PCM TTS → file narasi 48k + waktu.
 * opsi: { tempo (1.0-1.25), dir }
 */
function olahNarasi(pcm, rate, kalimat, opsi = {}) {
  const dir = opsi.dir || '.'; const mentah = path.join(dir, 'tts-mentah.wav'); const bersih = path.join(dir, 'tts-48k.wav');
  pcmKeWav(pcm, rate, mentah);
  const tempo = Math.min(1.3, Math.max(0.85, opsi.tempo || 1.08));
  // EQ suara penyiar: buang dengung bawah, sedikit tebal di 180Hz, jernih di 3,5kHz, kompresor lembut
  ff(['-i', mentah, '-af', `aresample=${SR},atempo=${tempo.toFixed(3)},highpass=f=70,equalizer=f=180:t=q:w=1:g=2,equalizer=f=3500:t=q:w=1.2:g=3,acompressor=threshold=-20dB:ratio=3:attack=5:release=90:makeup=2`, '-ac', '1', '-ar', String(SR), bersih]);
  const x = bacaWav(bersih).kanal[0];
  const sel = selaraskan(x, kalimat);
  let { y, map } = pangkasJeda(x, sel, opsi);
  let kal = sel.kalimat.map((k) => ({ mulai: map(k.mulai), selesai: map(k.selesai) }));
  let kata = sel.kata.map((k) => ({ w: k.w, kalimat: k.kalimat, mulai: map(k.mulai), selesai: Math.max(map(k.mulai) + 0.05, map(k.selesai)) }));
  // jeda tambahan sebelum kalimat tertentu (misalnya sebelum puncak): sisipkan hening, geser waktu sesudahnya
  // opsi.celahMinimal[i] = celah hening total (detik) yang diinginkan sebelum kalimat i; kekurangan dari celah nyata ditambahkan (celah nyata antarkalimat bervariasi 0 sampai 0,8 dtk)
  if ((Array.isArray(opsi.jedaTambahan) && opsi.jedaTambahan.some((v) => v > 0)) || (Array.isArray(opsi.celahMinimal) && opsi.celahMinimal.some((v) => v > 0))) {
    const sisip = []; kal.forEach((k, i) => { let e = Number(opsi.jedaTambahan && opsi.jedaTambahan[i]) || 0; const m = Number(opsi.celahMinimal && opsi.celahMinimal[i]) || 0; if (m > 0 && i > 0) e = Math.max(e, m - Math.max(0, k.mulai - kal[i - 1].selesai)); if (e > 0.02 && i > 0) sisip.push({ t: Math.max(0, k.mulai - 0.06), e }); });
    if (sisip.length) {
      const total = sisip.reduce((a, b) => a + Math.round(b.e * SR), 0); const y2 = new Float32Array(y.length + total); let o = 0, pz = 0;
      for (const sp of sisip) { const i = Math.min(y.length, Math.floor(sp.t * SR)); y2.set(y.subarray(pz, i), o); o += i - pz; o += Math.round(sp.e * SR); pz = i; }
      y2.set(y.subarray(pz), o);
      const geser = (t0) => { let d = 0; for (const sp of sisip) if (t0 >= sp.t) d += sp.e; return t0 + d; };
      kal = kal.map((k) => ({ mulai: geser(k.mulai), selesai: geser(k.selesai) })); kata = kata.map((k) => ({ ...k, mulai: geser(k.mulai), selesai: geser(k.selesai) })); y = y2;
    }
  }
  // redaman per kalimat (dB, negatif = lebih pelan): kontras ketegangan tanpa mengubah waktu; naik-turun halus 60 ms
  if (Array.isArray(opsi.redamKalimat) && opsi.redamKalimat.some((v) => v)) {
    const g = new Float32Array(y.length).fill(1);
    kal.forEach((k, i) => { const db = Number(opsi.redamKalimat[i]) || 0; if (!db) return; const a = Math.pow(10, db / 20); const i0 = Math.max(0, Math.floor((k.mulai - 0.06) * SR)), i1 = Math.min(y.length, Math.ceil((k.selesai + 0.06) * SR)), f = Math.floor(0.06 * SR);
      for (let j = i0; j < i1; j++) { const w = Math.min(1, (j - i0) / f, (i1 - j) / f); g[j] = Math.min(g[j], 1 - (1 - a) * Math.max(0, w)); } });
    for (let j = 0; j < y.length; j++) y[j] *= g[j];
  }
  const fileNarasi = path.join(dir, 'narasi.wav'); tulisWav(fileNarasi, [y]);
  // diagnosis (ikut tersimpan di hasil uji): jeda yang terdeteksi, batas kalimat terpilih, laju bicara per kalimat
  try {
    fs.writeFileSync(path.join(dir, 'selaras-diagnosis.json'), JSON.stringify({ ...sel.diag, diam: sel.diam.map((d) => [d.a, d.b]), awal: sel.awal, akhir: sel.akhir, kalimatMentah: sel.kalimat, kalimatAkhir: kal, teks: kalimat }));
    ff(['-i', bersih, '-ac', '1', '-b:a', '48k', path.join(dir, 'narasi-diagnosis.mp3')]);
  } catch (e) { console.warn('[selaras] diagnosis gagal disimpan: ' + e.message); }
  // panjang hening di rekaman asli, dipetakan ke narasi yang sudah dirapatkan (dipakai kunciBatas cerita keluarga)
  const diamAsli = sel.diam.map((d) => ({ a: map(d.a), b: map(d.b), asli: d.b - d.a }));
  return { file: fileNarasi, y, diamAsli, waktu: { kalimat: kal, kata, durasi: y.length / SR, amplop: amplopDari(y, 30), amplopFps: 30 } };
}

// ---------------------------------------------------------------- sintesis dasar
function biquad(tipe, f, q, sr = SR) {
  const w = 2 * Math.PI * f / sr, cs = Math.cos(w), sn = Math.sin(w), al = sn / (2 * q);
  let b0, b1, b2, a0, a1, a2;
  if (tipe === 'lp') { b0 = (1 - cs) / 2; b1 = 1 - cs; b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
  else if (tipe === 'hp') { b0 = (1 + cs) / 2; b1 = -(1 + cs); b2 = b0; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
  else { b0 = al; b1 = 0; b2 = -al; a0 = 1 + al; a1 = -2 * cs; a2 = 1 - al; }
  const k = { b0: b0 / a0, b1: b1 / a0, b2: b2 / a0, a1: a1 / a0, a2: a2 / a0, x1: 0, x2: 0, y1: 0, y2: 0 };
  return (x) => { const y = k.b0 * x + k.b1 * k.x1 + k.b2 * k.x2 - k.a1 * k.y1 - k.a2 * k.y2; k.x2 = k.x1; k.x1 = x; k.y2 = k.y1; k.y1 = y; return y; };
}
function acak(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// alat musik: tulis ke buffer stereo L/R mulai sampel s0
function tambah(L, R, s0, sampel, pan = 0, gain = 1) {
  const gl = gain * Math.cos((pan + 1) * Math.PI / 4), gr = gain * Math.sin((pan + 1) * Math.PI / 4);
  for (let i = 0; i < sampel.length; i++) { const j = s0 + i; if (j >= 0 && j < L.length) { L[j] += sampel[i] * gl; R[j] += sampel[i] * gr; } }
}
function ePiano(f, dur, vel = 0.6) { // FM ala Rhodes
  const n = Math.floor((dur + 1.2) * SR); const o = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR; const idx = 1.6 * Math.exp(-t * 5) + 0.25; const env = Math.min(1, t / 0.004) * Math.exp(-t * 1.3) * (t > dur ? Math.exp(-(t - dur) * 6) : 1);
    const mod = Math.sin(2 * Math.PI * f * t) * idx; const tine = Math.sin(2 * Math.PI * f * 14 * t) * Math.exp(-t * 28) * 0.15;
    o[i] = (Math.sin(2 * Math.PI * f * t + mod) + tine) * env * vel * (1 + 0.06 * Math.sin(2 * Math.PI * 4.5 * t));
  }
  return o;
}
function pluck(f, dur, vel = 0.5, terang = 0.5) { // Karplus-Strong
  const n = Math.floor((dur + 0.8) * SR); const o = new Float32Array(n); const N = Math.max(2, Math.round(SR / f)); const buf = new Float32Array(N); const r = acak(Math.floor(f * 100));
  for (let i = 0; i < N; i++) buf[i] = r() * 2 - 1; let p = 0; const lp = biquad('lp', 1500 + terang * 5000, 0.7);
  for (let i = 0; i < n; i++) { const a = buf[p], b = buf[(p + 1) % N]; buf[p] = (a + b) * 0.5 * 0.996; o[i] = lp(a) * vel * (i / SR > dur ? Math.exp(-(i / SR - dur) * 8) : 1); p = (p + 1) % N; }
  return o;
}
function marimba(f, vel = 0.5) {
  const n = Math.floor(0.9 * SR); const o = new Float32Array(n);
  for (let i = 0; i < n; i++) { const t = i / SR; o[i] = vel * (Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 7) + 0.35 * Math.sin(2 * Math.PI * f * 3.93 * t) * Math.exp(-t * 22) + 0.12 * Math.sin(2 * Math.PI * f * 9.5 * t) * Math.exp(-t * 50)) * Math.min(1, t / 0.002); }
  return o;
}
function bass(f, dur, vel = 0.7) {
  const n = Math.floor((dur + 0.1) * SR); const o = new Float32Array(n); const lp = biquad('lp', 420, 0.9);
  for (let i = 0; i < n; i++) { const t = i / SR; const env = Math.min(1, t / 0.006) * (t > dur ? Math.exp(-(t - dur) * 40) : Math.exp(-t * 0.8)); const v = Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * f * 2 * t) + 0.25 * ((t * f) % 1 * 2 - 1); o[i] = Math.tanh(lp(v) * 1.6) * env * vel; }
  return o;
}
function kick(vel = 1) { const n = Math.floor(0.45 * SR); const o = new Float32Array(n); let ph = 0; for (let i = 0; i < n; i++) { const t = i / SR; const f = 45 + 110 * Math.exp(-t * 28); ph += 2 * Math.PI * f / SR; o[i] = (Math.sin(ph) * Math.exp(-t * 7) + (t < 0.004 ? (1 - t / 0.004) * 0.5 : 0)) * vel; } return o; }
function snare(vel = 0.6, lofi = false) { const n = Math.floor(0.3 * SR); const o = new Float32Array(n); const r = acak(77); const bp = biquad('bp', lofi ? 1800 : 2600, 0.8); for (let i = 0; i < n; i++) { const t = i / SR; o[i] = (bp(r() * 2 - 1) * 2.2 * Math.exp(-t * (lofi ? 26 : 18)) + Math.sin(2 * Math.PI * 190 * t) * Math.exp(-t * 30) * 0.5) * vel; } return o; }
function hat(vel = 0.25, buka = false) { const n = Math.floor((buka ? 0.25 : 0.06) * SR); const o = new Float32Array(n); const r = acak(5); const hp = biquad('hp', 7500, 0.7); for (let i = 0; i < n; i++) { const t = i / SR; o[i] = hp(r() * 2 - 1) * Math.exp(-t * (buka ? 14 : 70)) * vel; } return o; }
function clap(vel = 0.5) { const n = Math.floor(0.25 * SR); const o = new Float32Array(n); const r = acak(9); const bp = biquad('bp', 1500, 1.2); for (let i = 0; i < n; i++) { const t = i / SR; let e = 0; for (const d of [0, 0.011, 0.022]) if (t >= d) e = Math.max(e, Math.exp(-(t - d) * 90)); e = Math.max(e, t > 0.022 ? Math.exp(-(t - 0.022) * 18) * 0.6 : 0); o[i] = bp(r() * 2 - 1) * e * vel * 2; } return o; }

// ---------------------------------------------------------------- BGM
const GAYA = {
  santai_ironis: { bpm: 86, kunci: 62, mayor: true, prog: [[2, 'm9'], [7, '13'], [0, 'maj9'], [9, 'm9']], swing: 0.16, alat: 'epiano', lofi: true, drum: 'lofi' },
  upbeat_usil: { bpm: 112, kunci: 65, mayor: true, prog: [[0, 'add9'], [7, 'add9'], [9, 'm7'], [5, 'maj7']], swing: 0.04, alat: 'marimba', lofi: false, drum: 'pop' },
  tegang_lucu: { bpm: 100, kunci: 57, mayor: false, prog: [[0, 'm7'], [8, 'maj7'], [3, 'maj7'], [7, '7']], swing: 0.0, alat: 'pluck', lofi: false, drum: 'tegang' },
  sitkom: { bpm: 124, kunci: 67, mayor: true, prog: [[0, 'maj7'], [9, 'm7'], [2, 'm7'], [7, '7']], swing: 0.18, alat: 'marimba', lofi: false, drum: 'pop' },
  datar_dramatis: { bpm: 76, kunci: 60, mayor: false, prog: [[0, 'm9'], [5, 'm9'], [8, 'maj9'], [7, 'sus']], swing: 0.08, alat: 'epiano', lofi: true, drum: 'pelan' }
};
const AKOR = { m9: [0, 3, 7, 10, 14], '13': [0, 4, 10, 14, 21], maj9: [0, 4, 7, 11, 14], add9: [0, 4, 7, 14], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], '7': [0, 4, 7, 10], sus: [0, 5, 7, 10, 14] };

/** Buat BGM stereo sepanjang `durasi` detik. Kembali Float32Array [L,R]. */
function buatMusik(durasi, suasana = 'santai_ironis', benih = 1, bpm = 0) {
  const g = { ...(GAYA[suasana] || GAYA.santai_ironis), ...(bpm ? { bpm } : {}) }; const r = acak(benih * 7919 + 13);
  const n = Math.ceil((durasi + 1) * SR); const L = new Float32Array(n), R = new Float32Array(n);
  const DL = new Float32Array(n), DR = new Float32Array(n); // bus drum (tidak kena sidechain)
  const ketuk = 60 / g.bpm; const birama = ketuk * 4;
  const transpos = Math.floor(r() * 5) - 2; const kunci = g.kunci + transpos;
  const jmlBirama = Math.ceil((durasi + 1) / birama);
  const kickT = [];
  for (let b = 0; b < jmlBirama; b++) {
    const [akar, jenis] = g.prog[b % g.prog.length]; const not = AKOR[jenis].map((x) => kunci + akar + x);
    const t0 = b * birama; const s = (t) => Math.floor(t * SR);
    const sw = (k) => (k % 2 ? g.swing * ketuk * 0.5 : 0); // swing per seperdelapan
    // akor
    if (g.alat === 'epiano') {
      not.forEach((m, i) => { const v = ePiano(mtof(m), birama * 0.92, 0.11); tambah(L, R, s(t0 + i * 0.012), v, (i % 2 ? 0.3 : -0.3)); });
      if (b % 2 === 1) not.slice(1, 3).forEach((m) => tambah(L, R, s(t0 + ketuk * 2.5 + sw(1)), ePiano(mtof(m + 12), ketuk * 0.8, 0.06), 0.2));
    } else if (g.alat === 'marimba') {
      const pola = [0, 2, 1, 3, 2, 1, 3, 2];
      for (let k = 0; k < 8; k++) { const m = not[pola[k] % not.length] + 12; tambah(L, R, s(t0 + k * ketuk / 2 + sw(k)), marimba(mtof(m), 0.2 + (k % 2 ? 0 : 0.06)), k % 2 ? 0.35 : -0.35); }
      not.forEach((m, i) => tambah(L, R, s(t0), ePiano(mtof(m), birama * 0.9, 0.05), i % 2 ? 0.4 : -0.4));
    } else {
      for (let k = 0; k < 8; k++) { const m = not[(k * 3) % not.length] + 12; tambah(L, R, s(t0 + k * ketuk / 2), pluck(mtof(m), ketuk * 0.22, 0.22, 0.4), k % 2 ? 0.4 : -0.4); }
      not.forEach((m, i) => tambah(L, R, s(t0), ePiano(mtof(m - 12 + 12), birama * 0.9, 0.04), i % 2 ? 0.3 : -0.3));
    }
    // melodi pluck tipis (tiap 2 birama)
    if (b % 2 === 0 && g.alat !== 'pluck') {
      const skala = g.mayor ? [0, 2, 4, 7, 9, 12, 14] : [0, 3, 5, 7, 10, 12, 15];
      let idx = Math.floor(r() * 4);
      for (let k = 0; k < 4; k++) { if (r() < 0.3) continue; idx = Math.max(0, Math.min(skala.length - 1, idx + Math.floor(r() * 3) - 1)); const tt = t0 + (k * 2 + (r() < 0.5 ? 1 : 0)) * ketuk / 2 + ketuk * 0.5; tambah(L, R, s(tt), pluck(mtof(kunci + 24 + skala[idx]), ketuk * 0.4, 0.13, 0.7), 0.15); }
    }
    // bass
    const ritmeBass = g.drum === 'pop' ? [0, 1.5, 2, 3.5] : g.drum === 'tegang' ? [0, 0.5, 1, 1.5, 2, 2.5, 3, 3.5] : [0, 2.5];
    ritmeBass.forEach((k, i) => { const m = kunci + akar - 24 + (g.drum === 'tegang' && i % 2 ? 12 : 0); tambah(L, R, s(t0 + k * ketuk + sw(Math.round(k * 2))), bass(mtof(m), ketuk * (g.drum === 'tegang' ? 0.35 : 0.9), 0.32), 0); });
    // drum
    const D = (t, smp, pan = 0, gain = 1) => tambah(DL, DR, s(t), smp, pan, gain);
    if (g.drum === 'lofi') {
      [0, 2.5].forEach((k) => { D(t0 + k * ketuk, kick(0.55)); kickT.push(t0 + k * ketuk); });
      [1, 3].forEach((k) => D(t0 + k * ketuk + 0.01, snare(0.28, true)));
      for (let k = 0; k < 8; k++) D(t0 + k * ketuk / 2 + sw(k), hat(k % 2 ? 0.07 : 0.11), 0.25);
    } else if (g.drum === 'pop') {
      [0, 1, 2, 3].forEach((k) => { D(t0 + k * ketuk, kick(0.6)); kickT.push(t0 + k * ketuk); });
      [1, 3].forEach((k) => D(t0 + k * ketuk, clap(0.3), -0.1));
      for (let k = 0; k < 8; k++) D(t0 + k * ketuk / 2 + ketuk / 4, hat(0.09, k === 7), 0.3);
    } else if (g.drum === 'tegang') {
      [0, 1.75, 2.5].forEach((k) => { D(t0 + k * ketuk, kick(0.55)); kickT.push(t0 + k * ketuk); });
      [1, 3].forEach((k) => D(t0 + k * ketuk, snare(0.22)));
      for (let k = 0; k < 16; k++) D(t0 + k * ketuk / 4, hat(k % 4 === 0 ? 0.08 : 0.04), 0.3);
    } else {
      D(t0, kick(0.45)); kickT.push(t0); D(t0 + 2 * ketuk, snare(0.15, true));
      for (let k = 0; k < 4; k++) D(t0 + k * ketuk, hat(0.05), 0.2);
    }
  }
  // sidechain (pompa halus) pada bus musik
  const sc = new Float32Array(n).fill(1);
  for (const kt of kickT) { const s0 = Math.floor(kt * SR); for (let i = 0; i < 0.22 * SR; i++) { const j = s0 + i; if (j < n) sc[j] = Math.min(sc[j], 1 - 0.45 * Math.exp(-i / SR * 14)); } }
  // lo-fi: saring atas, wow/flutter, desis + kresek vinil
  const lpL = biquad('lp', g.lofi ? 5200 : 12000, 0.7), lpR = biquad('lp', g.lofi ? 5200 : 12000, 0.7); const rn = acak(benih + 3);
  for (let i = 0; i < n; i++) {
    let l = L[i] * sc[i] + DL[i], rr = R[i] * sc[i] + DR[i];
    if (g.lofi) { const hiss = (rn() * 2 - 1) * 0.004; const krek = rn() < 0.0004 ? (rn() * 2 - 1) * 0.12 : 0; l += hiss + krek; rr += hiss + krek; }
    L[i] = Math.tanh(lpL(l) * 1.2) * 0.8; R[i] = Math.tanh(lpR(rr) * 1.2) * 0.8;
  }
  // masuk & keluar halus
  const fin = Math.floor(0.05 * SR), fout = Math.floor(1.2 * SR); const akhir = Math.floor(durasi * SR);
  for (let i = 0; i < n; i++) { let gg = Math.min(1, i / fin); if (i > akhir - fout) gg *= Math.max(0, (akhir - i) / fout); L[i] *= gg; R[i] *= gg; }
  return [L, R];
}

// ---------------------------------------------------------------- SFX
function buatSfx(jenis, benih = 1, durasi) {
  const r = acak(benih + jenis.length * 31);
  const buat = (dur, fn) => { const n = Math.floor(dur * SR); const o = new Float32Array(n); for (let i = 0; i < n; i++) o[i] = fn(i / SR, i); return o; };
  switch (jenis) {
    case 'whoosh': { _svf = { lo: 0, bp: 0 }; let f = 300; return buat(0.42, (t) => { const p = t / 0.42; f = 300 + 3200 * Math.sin(Math.PI * p); const e = Math.sin(Math.PI * Math.pow(p, 0.7)) ** 2; return bpSweep(r() * 2 - 1, f) * e * 0.3; }); }
    case 'pop': return buat(0.12, (t) => Math.sin(2 * Math.PI * (500 + 900 * (t / 0.12)) * t) * Math.exp(-t * 40) * 0.5);
    case 'ding': return buat(1.4, (t) => { const f = 1318; return (Math.sin(2 * Math.PI * f * t + Math.sin(2 * Math.PI * f * 3.5 * t) * 1.2 * Math.exp(-t * 6)) * Math.exp(-t * 3.2) + 0.4 * Math.sin(2 * Math.PI * f * 2 * t) * Math.exp(-t * 5)) * 0.32; });
    case 'stempel': { const lp = biquad('lp', 900, 0.8); return buat(0.45, (t) => (Math.sin(2 * Math.PI * (70 + 60 * Math.exp(-t * 30)) * t) * Math.exp(-t * 12) * 0.9 + lp(r() * 2 - 1) * Math.exp(-t * 35) * 0.6)); }
    case 'boing': return buat(0.6, (t) => Math.sin(2 * Math.PI * (220 + 90 * Math.sin(t * 38) * Math.exp(-t * 5)) * t * (1 + t)) * Math.exp(-t * 4) * 0.4);
    case 'notif': return buat(0.28, (t) => (t < 0.12 ? Math.sin(2 * Math.PI * 988 * t) : Math.sin(2 * Math.PI * 1480 * t)) * Math.exp(-((t % 0.12) * 18)) * 0.28);
    case 'jatuh': { let ph = 0; return buat(0.9, (t) => { const f = t < 0.7 ? 1400 * Math.pow(0.14, t / 0.7) : 0; ph += 2 * Math.PI * f / SR; const tud = t > 0.7 ? Math.sin(2 * Math.PI * 60 * (t - 0.7)) * Math.exp(-(t - 0.7) * 14) * 0.8 : 0; return (t < 0.7 ? Math.sin(ph) * 0.22 * (1 + 0.3 * Math.sin(t * 60)) : 0) + tud; }); }
    case 'glitch': { let hold = 0, c = 0; return buat(0.28, (t, i) => { if (i % 220 === 0) hold = (r() * 2 - 1) * (r() < 0.5 ? 1 : 0); c = Math.round(hold * 4) / 4; return c * 0.25 * (Math.floor(t * 40) % 2); }); }
    case 'tekan': return buat(0.25, (t) => (Math.sin(2 * Math.PI * (55 + 90 * Math.exp(-t * 35)) * t) * Math.exp(-t * 14) * 0.55 + (t < 0.01 ? (r() * 2 - 1) * 0.25 : 0)));
    case 'hook': { const lp = biquad('lp', 400, 0.7); return buat(1.2, (t) => Math.sin(2 * Math.PI * (40 + 80 * Math.exp(-t * 20)) * t) * Math.exp(-t * 3.5) * 0.85 + lp(r() * 2 - 1) * Math.exp(-t * 8) * 0.35); }

    // ---- efek suara horor (gaya Bayang): pelan, alami, tanpa musik ----
    case 'angin': { const lp = biquad('lp', 520, 0.7), bp = biquad('bp', 380, 0.8); const dur = durasi || 6; return buat(dur, (t) => { const n = r() * 2 - 1; const lfo = 0.5 + 0.5 * Math.sin(2 * Math.PI * 0.11 * t + 1) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.037 * t)); return (lp(n) * 0.9 + bp(n) * 0.8) * (0.25 + 0.75 * lfo) * 0.55; }); }
    case 'jangkrik': { const dur = durasi || 6; const ph = [r() * 6, r() * 6, r() * 6]; return buat(dur, (t) => { let s = 0; [4300, 4720, 5150].forEach((f, k) => { const gate = Math.sin(2 * Math.PI * (23 + k * 3) * t + ph[k]) > 0.2 ? 1 : 0; const grp = Math.sin(2 * Math.PI * (0.9 + k * 0.17) * t + ph[k]) > 0.1 ? 1 : 0; s += Math.sin(2 * Math.PI * f * t) * gate * grp * 0.045; }); return s; }); }
    case 'dengung': { const dur = durasi || 6; return buat(dur, (t) => { const tr = 0.7 + 0.3 * Math.sin(2 * Math.PI * 0.18 * t); return (Math.sin(2 * Math.PI * 49 * t) * 0.6 + Math.sin(2 * Math.PI * 73.5 * t + 1) * 0.35 + Math.sin(2 * Math.PI * 98.3 * t) * 0.15 + (Math.sin(2 * Math.PI * 294 * t) * 0.16 + Math.sin(2 * Math.PI * 297.4 * t + 2) * 0.12 + Math.sin(2 * Math.PI * 441 * t + 1) * 0.07) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.07 * t))) * tr * 0.5; }); }
    case 'detak': { const dur = durasi || 6; const per = 0.92; return buat(dur, (t) => { const u = t % per; const lub = Math.sin(2 * Math.PI * 58 * u) * Math.exp(-u * 22); const d2 = u - 0.2; const dub = d2 > 0 ? Math.sin(2 * Math.PI * 48 * d2) * Math.exp(-d2 * 26) * 0.75 : 0; const tuk = Math.sin(2 * Math.PI * 340 * u) * Math.exp(-u * 60) * 0.35 + (d2 > 0 ? Math.sin(2 * Math.PI * 300 * d2) * Math.exp(-d2 * 70) * 0.25 : 0); return (lub + dub + tuk) * 0.7; }); }
    case 'langkah': { const lp = biquad('lp', 260, 0.9), lp2 = biquad('lp', 1500, 0.7); const waktu = [0.05, 0.62, 1.2, 1.82, 2.4]; return buat(2.9, (t) => { let s = 0; for (const w of waktu) { const d = t - w; if (d >= 0 && d < 0.3) s += (lp(r() * 2 - 1) * 1.6 + lp2(r() * 2 - 1) * 0.35 * Math.exp(-d * 60)) * Math.exp(-d * 24) + Math.sin(2 * Math.PI * 70 * d) * Math.exp(-d * 28) * 0.7; } return s * 0.5; }); }
    case 'ketuk': { const bp = biquad('bp', 900, 1.2); const w = [0.05, 0.55, 1.05]; return buat(1.6, (t) => { let s = 0; for (const a of w) { const d = t - a; if (d >= 0 && d < 0.25) s += Math.sin(2 * Math.PI * (210 - 60 * d) * d) * Math.exp(-d * 26) * 0.9 + bp(r() * 2 - 1) * Math.exp(-d * 45) * 0.7; } return s * 0.7; }); }
    case 'derit': { const bp = biquad('bp', 700, 6); let ph = 0; return buat(1.9, (t) => { const p = t / 1.9; const f = 150 + 260 * Math.sin(Math.PI * p) + 30 * Math.sin(t * 31); ph += 2 * Math.PI * f / SR; const saw = ((ph / (2 * Math.PI)) % 1) * 2 - 1; const e = Math.sin(Math.PI * Math.pow(p, 0.8)); return (bp(saw) * 2.2 + bp(r() * 2 - 1) * 0.5) * e * 0.35; }); }
    case 'teguk': { const lp = biquad('lp', 900, 0.8); const w = [0.1, 0.75, 1.35, 2.0]; return buat(2.6, (t) => { let s = 0; for (const a of w) { const d = t - a; if (d >= 0 && d < 0.35) s += Math.sin(2 * Math.PI * (380 - 520 * d) * d) * Math.sin(Math.PI * d / 0.35) * 0.5 + lp(r() * 2 - 1) * Math.sin(Math.PI * d / 0.35) * 0.35; } return s * 0.6; }); }
    case 'hujan': { const lp = biquad('lp', 5200, 0.6), hp = biquad('hp', 700, 0.6); let tt = 0, fr = 0; return buat(durasi || 6, (t) => { if (r() < 0.0035) { tt = 1; fr = 1400 + r() * 2600; } tt *= 0.9955; return hp(lp(r() * 2 - 1)) * 0.3 + Math.sin(2 * Math.PI * fr * t) * tt * 0.05; }); } /* hujan di atap dan jalan */
    case 'tetes': return buat(1.8, (t) => { let s = 0; for (const a of [0.1, 0.9, 1.5]) { const d = t - a; if (d >= 0) s += Math.sin(2 * Math.PI * (1100 + 700 * Math.exp(-d * 30)) * d) * Math.exp(-d * 30) * 0.45; } return s; });
    case 'bisik': { const bp = biquad('bp', 3200, 0.9), hp = biquad('hp', 1800, 0.7); return buat(2.4, (t) => { const syl = Math.pow(Math.max(0, Math.sin(2 * Math.PI * 3.1 * t)), 2) * (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.7 * t)); const e = Math.sin(Math.PI * t / 2.4); return (bp(r() * 2 - 1) + hp(r() * 2 - 1) * 0.5) * syl * e * 0.5; }); }
    case 'hentak': return buat(3.2, (t) => { const hit = Math.sin(2 * Math.PI * (62 + 40 * Math.exp(-t * 18)) * t) * Math.exp(-t * 3.2); let cl = 0; [311, 329.6, 466, 493.9, 698].forEach((f, k) => { cl += Math.sin(2 * Math.PI * f * t + k) * Math.exp(-t * (7 + k * 2)); }); const thump = Math.sin(2 * Math.PI * (150 - 60 * Math.min(1, t * 6)) * t) * Math.exp(-t * 7); return (hit * 0.6 + thump * 0.55 + cl * 0.05 + (r() * 2 - 1) * Math.exp(-t * 14) * 0.3) * Math.min(1, t / 0.003) * 0.6; });
    case 'dentang': return buat(5, (t) => { let s = 0; [[110, 1], [219, 0.6], [277, 0.5], [452, 0.35], [618, 0.2]].forEach(([f, a], k) => { s += Math.sin(2 * Math.PI * f * t + 0.4 * Math.sin(2 * Math.PI * f * 2.01 * t) * Math.exp(-t * 3)) * a * Math.exp(-t * (0.9 + k * 0.5)); }); return s * 0.35 * Math.min(1, t / 0.004); });
    case 'gemuruh': { const lp = biquad('lp', 110, 0.8); return buat(3.5, (t) => { const e = Math.pow(Math.sin(Math.PI * Math.min(1, t / 3.5)), 1.5) * (0.7 + 0.3 * Math.sin(t * 9)); return lp(r() * 2 - 1) * 5 * e * 0.5; }); }
    case 'seret': { const lp = biquad('lp', 650, 0.7), hp = biquad('hp', 90, 0.7); return buat(2.6, (t) => { const e = Math.pow(Math.sin(Math.PI * Math.min(1, t / 2.6)), 0.8); const gerak = 0.45 + 0.55 * Math.abs(Math.sin(t * 7.3 + Math.sin(t * 2.1) * 2)); return hp(lp(r() * 2 - 1)) * e * gerak * 1.6; }); }
    case 'getar': return buat(1.6, (t) => { let s = 0; for (const a of [0.05, 0.55, 1.05]) { const d = t - a; if (d >= 0 && d < 0.4) s += (Math.sin(2 * Math.PI * 170 * d) + 0.5 * Math.sin(2 * Math.PI * 340 * d) + 0.2 * Math.sign(Math.sin(2 * Math.PI * 85 * d))) * Math.min(1, d / 0.01) * Math.min(1, (0.4 - d) / 0.05) * 0.45; } return s; });
    case 'dering': return buat(2.0, (t) => { let s = 0; for (const a of [0, 1.05]) { const d = t - a; if (d < 0 || d > 0.95) continue; const e = Math.min(1, d * 90) * (d < 0.75 ? 1 : Math.exp(-(d - 0.75) * 16)); const pukul = 0.55 + 0.45 * Math.exp(-((d * 22) % 1) * 3.2); [[1180, 0.34], [1490, 0.3], [2710, 0.14], [3620, 0.08]].forEach(([f, v]) => { s += Math.sin(2 * Math.PI * f * d) * v * e * pukul; }); } return s * 0.8; }); // bel telepon lama: dua genta dipukul cepat
    case 'denting': return buat(1.6, (t) => [[1046, 0.5, 3.2], [2093, 0.22, 5], [2830, 0.12, 8]].reduce((s, [f, v, k]) => s + Math.sin(2 * Math.PI * f * t) * v * Math.exp(-t * k), 0) * Math.min(1, t * 200)); // bel lift
    case 'tok': { const bp = biquad('bp', 1100, 1.1); return buat(0.32, (t) => Math.sin(2 * Math.PI * (150 + 70 * Math.exp(-t * 45)) * t) * Math.exp(-t * 26) * 0.95 + bp(r() * 2 - 1) * Math.exp(-t * 75) * 0.8); }
    case 'pita': { // kaset berhenti: putaran melambat (nada dan desis ikut turun), lalu "klak" mekanis. Awal sudah berjalan, bukan nada murni.
      const T = 0.85, lp = biquad('lp', 4200, 0.7), bpD = biquad('bp', 3200, 0.9), bpK = biquad('bp', 1700, 1.4); let ph1 = 0, ph2 = 0, ph3 = 0, phM = 0;
      return buat(1.35, (t) => {
        const sp = t < T ? Math.pow(1 - t / T, 1.7) : 0; const fl = 1 + 0.018 * Math.sin(2 * Math.PI * 5.3 * t) + 0.01 * Math.sin(2 * Math.PI * 11.7 * t); // goyangan tape (wow/flutter)
        ph1 += 2 * Math.PI * 150 * sp * fl / SR; ph2 += 2 * Math.PI * 300 * sp * fl / SR; ph3 += 2 * Math.PI * 450 * sp * fl / SR; phM += 2 * Math.PI * 62 * sp / SR;
        const isi = (Math.sin(ph1) * 0.5 + Math.sin(ph2) * 0.28 + Math.sin(ph3) * 0.14) * Math.min(1, sp * 1.6) * 0.5; // isi rekaman yang diputar
        const desis = bpD(r() * 2 - 1) * (0.05 + 0.22 * sp); const motor = Math.sin(phM) * 0.16 * sp; // desis pita + dengung motor
        const tk = t - T; let klak = 0; if (tk >= 0 && tk < 0.25) klak = bpK(r() * 2 - 1) * Math.exp(-tk * 120) * 0.9 + Math.sin(2 * Math.PI * 78 * tk) * Math.exp(-tk * 22) * 0.55;
        const ekor = t >= T ? (r() * 2 - 1) * 0.012 * Math.exp(-(t - T) * 9) : 0;
        return lp(isi + desis + motor) + klak + ekor;
      }); }
    case 'klik': { const bp = biquad('bp', 2600, 2); return buat(1.0, (t) => { let s = 0; const d1 = t - 0.05; if (d1 >= 0 && d1 < 0.03) s += bp(r() * 2 - 1) * Math.exp(-d1 * 160) * 1.6; const d2 = t - 0.14; if (d2 >= 0 && d2 < 0.35) s += Math.sin(2 * Math.PI * 95 * d2) * Math.exp(-d2 * 18) * 0.8; return s; }); }
    case 'ayam': { let ph = 0; const seg = [[0.0, 0.35, 520, 880], [0.4, 0.85, 700, 980], [0.9, 1.9, 760, 420]]; return buat(2.2, (t) => { let f = 0, e = 0; for (const [a, b, f0, f1] of seg) if (t >= a && t < b) { const p = (t - a) / (b - a); f = f0 + (f1 - f0) * p + 40 * Math.sin(t * 40); e = Math.sin(Math.PI * Math.pow(p, 0.6)); } ph += 2 * Math.PI * f / SR; return (Math.sin(ph) + 0.5 * Math.sin(2 * ph) + 0.3 * Math.sin(3 * ph)) * e * 0.28; }); }
    // bunyi rumah (gaya Pojok Bersuara)
    case 'kulkas_buka': { const lp = biquad('lp', 700, 0.8), bp = biquad('bp', 3100, 3); return buat(1.1, (t) => { const isap = lp(r() * 2 - 1) * Math.exp(-Math.pow((t - 0.05) / 0.035, 2)) * 1.5, tuk = Math.sin(2 * Math.PI * (78 + 60 * Math.exp(-t * 40)) * t) * Math.exp(-t * 17) * 0.75; let g = 0; for (const a of [0.24, 0.31, 0.43, 0.52]) { const d = t - a; if (d > 0) g += (Math.sin(2 * Math.PI * 2380 * d) + 0.6 * Math.sin(2 * Math.PI * 3910 * d)) * Math.exp(-d * 46) * 0.09; } return isap + tuk + g + bp(r() * 2 - 1) * Math.exp(-t * 9) * 0.03; }); }
    case 'kulkas_tutup': { const lp = biquad('lp', 480, 0.8); return buat(0.7, (t) => Math.sin(2 * Math.PI * (64 + 70 * Math.exp(-t * 32)) * t) * Math.exp(-t * 13) * 0.95 + lp(r() * 2 - 1) * Math.exp(-t * 24) * 0.9 + (t > 0.07 ? Math.sin(2 * Math.PI * 2380 * (t - 0.07)) * Math.exp(-(t - 0.07) * 50) * 0.08 : 0)); }
    case 'sapu': { const bp = biquad('bp', 2700, 0.7), hp = biquad('hp', 900, 0.7); const w = [0.02, 0.7, 1.38, 2.06]; return buat(2.7, (t) => { let e = 0; for (const a of w) { const d = (t - a) / 0.5; if (d > 0 && d < 1) e += Math.pow(Math.sin(Math.PI * Math.pow(d, 0.75)), 1.4); } return hp(bp(r() * 2 - 1)) * e * (0.75 + 0.25 * Math.sin(t * 190)) * 0.85; }); }
    case 'kunyah': { const lp = biquad('lp', 1500, 1.1), bp = biquad('bp', 620, 1.4); return buat(1.7, (t) => { let e = 0; for (const a of [0.04, 0.42, 0.8, 1.2]) { const d = t - a; if (d > 0 && d < 0.2) e += Math.sin(Math.PI * d / 0.2) * (0.55 + 0.45 * (Math.sin(d * 310) > 0 ? 1 : 0.2)); } const n = r() * 2 - 1; return (lp(n) * 0.55 + bp(n) * 0.9) * e * 0.8; }); }
    case 'meong': { let ph = 0; const f1 = biquad('bp', 900, 3), f2 = biquad('bp', 2100, 4); return buat(0.85, (t) => { const p = t / 0.85, f = 430 + 330 * Math.sin(Math.PI * Math.pow(p, 0.65)) + 12 * Math.sin(t * 38); ph += f / SR; const g = 2 * (ph % 1) - 1, e = Math.pow(Math.sin(Math.PI * Math.min(1, p * 1.02)), 0.7); return (f1(g) * 0.9 + f2(g) * (0.35 + 0.5 * Math.sin(Math.PI * p)) + g * 0.05) * e * 0.62; }); }
    case 'dengkur': { const lp = biquad('lp', 520, 1.3), bp = biquad('bp', 1500, 1.5); return buat(2.1, (t) => { const n = r() * 2 - 1; if (t < 1.05) { const e = Math.pow(Math.sin(Math.PI * t / 1.05), 1.3), pl = Math.pow(Math.max(0, Math.sin(2 * Math.PI * (31 + 7 * t) * t)), 2); return lp(n) * e * (0.25 + pl) * 1.1; } const d = (t - 1.15) / 0.9; return d > 0 && d < 1 ? bp(n) * Math.sin(Math.PI * d) * 0.16 : 0; }); }
    // satir cerita: barang masuk keranjang (plastik + benturan kecil), pemindai kasir, satu tetes air
    case 'jatuh_keranjang': { const bp = biquad('bp', 2100, 0.9), lp = biquad('lp', 700, 0.9), f0 = 150 + r() * 90; return buat(0.34, (t) => { const n = r() * 2 - 1; return lp(n) * Math.exp(-t * 42) * 1.3 + Math.sin(2 * Math.PI * (f0 + 90 * Math.exp(-t * 50)) * t) * Math.exp(-t * 24) * 0.7 + bp(n) * (Math.exp(-t * 60) * 0.7 + (t > 0.07 ? Math.exp(-(t - 0.07) * 28) * 0.35 : 0)); }); }
    case 'bip': return buat(0.09, (t) => Math.sin(2 * Math.PI * 1760 * t) * Math.min(1, t / 0.004, (0.09 - t) / 0.012) * 0.3);
    case 'tetes_satu': return buat(0.6, (t) => Math.sin(2 * Math.PI * (900 * t + 260 * (1 - Math.exp(-t * 26)) / 26 * -1 + 1100 * t * t)) * Math.min(1, t * 400) * Math.exp(-t * 17) * 0.65);
    // cerita keluarga, kipas angin: tepuk tangan beberapa orang, kipas berputar, baut jatuh, kepala kipas jatuh ke tegel
    case 'tepuk_tangan': { const bp = biquad('bp', 1250, 0.9), hp = biquad('hp', 700, 0.7), k = []; for (let o = 0; o < 4; o++) { let a = 0.02 + r() * 0.16; const j = 0.19 + r() * 0.05; while (a < 1.75) { k.push([a, 0.45 + r() * 0.4]); a += j + (r() - 0.5) * 0.03; } } return buat(1.95, (t) => { let e = 0; for (const [a, v] of k) { const d = t - a; if (d > 0 && d < 0.09) e += v * Math.exp(-d * 75); } return hp(bp(r() * 2 - 1)) * e * 1.5 * Math.min(1, (1.95 - t) / 0.35); }); }
    case 'kipas_muter': { const lp = biquad('lp', 620, 0.8); const dur = durasi || 2.6; let ph = 0; return buat(dur, (t) => { const n = Math.min(1, t / 0.9); ph += 2 * Math.PI * (14 + 30 * n) / SR; return (lp(r() * 2 - 1) * (0.55 + 0.45 * Math.sin(ph)) * 0.8 + Math.sin(2 * Math.PI * 100 * t) * 0.1) * n * Math.min(1, (dur - t) / 0.5) * 0.6; }); }
    case 'baut': return buat(0.55, (t) => [0, 0.11, 0.18, 0.225].reduce((s, a, i) => { const d = t - a; return d > 0 ? s + (Math.sin(2 * Math.PI * 4150 * d) + 0.6 * Math.sin(2 * Math.PI * 6230 * d) + 0.35 * Math.sin(2 * Math.PI * 2710 * d)) * Math.exp(-d * 55) * 0.3 * Math.pow(0.6, i) : s; }, 0));
    case 'gedubrak': { const lp = biquad('lp', 420, 0.8), bp = biquad('bp', 2300, 1.2); return buat(1.3, (t) => { let s = 0; for (const [a, v] of [[0, 1], [0.27, 0.42], [0.42, 0.2]]) { const d = t - a; if (d > 0) s += v * (Math.sin(2 * Math.PI * (62 + 70 * Math.exp(-d * 34)) * d) * Math.exp(-d * 13) * 0.85 + (Math.sin(2 * Math.PI * 523 * d) + 0.7 * Math.sin(2 * Math.PI * 1187 * d) + 0.5 * Math.sin(2 * Math.PI * 1893 * d)) * Math.exp(-d * 9) * 0.13); } const n = r() * 2 - 1; return s + lp(n) * Math.exp(-t * 26) * 0.8 + bp(n) * Math.exp(-t * 15) * 0.22; }); }
    case 'raket': { const bp = biquad('bp', 2100, 1.1); return buat(0.22, (t) => bp(r() * 2 - 1) * Math.exp(-t * 95) * 1.1 + (Math.sin(2 * Math.PI * (330 + 260 * Math.exp(-t * 60)) * t) * 0.8 + Math.sin(2 * Math.PI * 1240 * t) * 0.22) * Math.exp(-t * 34)); }
    case 'nging': { const L = durasi || 1.6; let f = 0; return buat(L, (t) => { f += 2 * Math.PI * (585 + 38 * Math.sin(t * 5.1) + 22 * Math.sin(t * 13.7)) / SR; const e = Math.min(1, t / 0.25, (L - t) / 0.3) * (0.5 + 0.32 * Math.sin(t * 3.3) + 0.18 * Math.sin(t * 9.1)); return (Math.sin(f) + 0.55 * Math.sin(2 * f) + 0.3 * Math.sin(3 * f)) * 0.34 * Math.max(0, e); }); }
    // kembang api di kejauhan: siulan naik, letusan bulat, lalu gemeretak
    case 'kembang_api': { const lp = biquad('lp', 300, 0.8), bp = biquad('bp', 3600, 1.4), k = Array.from({ length: 26 }, () => [0.62 + r() * 0.95, 0.3 + r() * 0.7]); let f = 0; return buat(1.9, (t) => { let s = 0; if (t < 0.42) { f += 2 * Math.PI * (700 + 1500 * t) / SR; s += Math.sin(f) * 0.07 * Math.sin(Math.PI * t / 0.42); } const d = t - 0.44; if (d > 0) s += Math.sin(2 * Math.PI * (52 + 60 * Math.exp(-d * 26)) * d) * Math.exp(-d * 8) * 0.75; const n = r() * 2 - 1; if (d > 0) s += lp(n) * Math.exp(-d * 10) * 1.1; let e = 0; for (const [a, v] of k) { const q = t - a; if (q > 0 && q < 0.03) e += v * Math.exp(-q * 190); } return s + bp(n) * e * 0.5 * Math.min(1, (1.9 - t) / 0.4); }); }
    default: return new Float32Array(1);
  }
}
// band-pass sederhana dengan frekuensi berubah (state-variable filter)
let _svf = { lo: 0, bp: 0 };
function bpSweep(x, f) { const F = 2 * Math.sin(Math.PI * Math.min(f, 8000) / SR); const q = 0.6; const hi = x - _svf.lo - q * _svf.bp; _svf.bp += F * hi; _svf.lo += F * _svf.bp; return _svf.bp; }

// ---------------------------------------------------------------- campur akhir
/**
 * narasi: Float32Array mono; bgm: [L,R] atau null; sfx: [{t, jenis}]; durasi total (detik).
 * BGM merunduk otomatis mengikuti energi narasi. Hasil: file WAV stereo ternormalisasi -14 LUFS.
 */
function campur({ narasi, bgm, sfx, durasi, keluar, dir, volBgm = 0.32, volSfx = 0.65, tundukBgm = 0.62 }) {
  const n = Math.ceil(durasi * SR); const L = new Float32Array(n), R = new Float32Array(n);
  // amplop narasi untuk ducking (serang 15ms, lepas 300ms)
  const env = new Float32Array(n); let e = 0; const aA = Math.exp(-1 / (0.015 * SR)), aR = Math.exp(-1 / (0.3 * SR));
  for (let i = 0; i < n; i++) { const v = i < narasi.length ? Math.abs(narasi[i]) : 0; e = v > e ? aA * e + (1 - aA) * v : aR * e + (1 - aR) * v; env[i] = e; }
  const pk = persentil(env.filter((_, i) => i % 97 === 0 && env[i] > 0.003), 0.9) || 0.1;
  // penurunan suara narasi sesaat di sekitar efek penting (s.duck = detik), supaya bunyinya tidak tertutup suara narator
  const gN = new Float32Array(n).fill(1);
  (sfx || []).filter((s2) => s2.duck).forEach((s2) => { const a0 = Math.floor(s2.t * SR), a1 = Math.min(n, Math.floor((s2.t + s2.duck) * SR)), fd = Math.floor(0.06 * SR); for (let i = Math.max(0, a0 - fd); i < a1 + fd && i < n; i++) { const k = Math.min(1, (i - (a0 - fd)) / fd, (a1 + fd - i) / fd); gN[i] = Math.min(gN[i], 1 - (s2.duckDalam || 0.55) * Math.max(0, k)); } });
  for (let i = 0; i < n; i++) {
    const v = i < narasi.length ? narasi[i] * gN[i] : 0;
    let l = v, r = v;
    if (bgm) { const duck = 1 - tundukBgm * Math.min(1, env[i] / pk); const g = volBgm * duck; l += (bgm[0][i] || 0) * g; r += (bgm[1][i] || 0) * g; }
    L[i] = l; R[i] = r;
  }
  const hening = (sfx || []).filter((s) => s.jenis === 'hening');
  const gainHening = (tt) => { let g = 1; for (const h of hening) { const m = Math.min((tt - h.t0) / 0.3, (h.t1 - tt) / 0.3); if (m > 0) g = Math.min(g, 1 - 0.92 * Math.min(1, m)); } return g; };
  (sfx || []).filter((s) => s.jenis !== 'hening').forEach((s, k) => {
    const smp = buatSfx(s.jenis, k + 1, s.dur);
    if (s.bed && hening.length) { const t0 = s.t; for (let i = 0; i < smp.length; i += 1) smp[i] *= gainHening(t0 + i / SR); }
    if (s.bed) { const fi = Math.max(1, Math.floor(Math.min(1.4, s.dur / 3) * SR)); for (let i = 0; i < smp.length; i++) smp[i] *= Math.min(1, i / fi, (smp.length - i) / fi); }
    const pan = s.pan ?? (s.jenis === 'whoosh' ? (k % 2 ? 0.4 : -0.4) : 0);
    const vol = (s.vol ?? (s.jenis === 'tekan' ? 0.55 : s.jenis === 'notif' ? 0.6 : 1)) * volSfx;
    tambah(L, R, Math.floor(s.t * SR), smp, pan, vol);
  });
  const mentah = path.join(dir || '.', 'campur-mentah.wav'); tulisWav(mentah, [L, R]);
  ff(['-i', mentah, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.89:level=false', '-ar', String(SR), '-ac', '2', keluar]);
  return keluar;
}

/** BGM dari MP3 milik sendiri (folder aset/bgm). Dipotong/diulang sesuai durasi, lalu dibaca. */
function musikDariFile(file, durasi, dir) {
  const out = path.join(dir || '.', 'bgm-file.wav');
  ff(['-stream_loop', '-1', '-i', file, '-t', String(durasi + 0.5), '-af', `afade=t=out:st=${Math.max(0, durasi - 1.2)}:d=1.2`, '-ar', String(SR), '-ac', '2', out]);
  return bacaWav(out).kanal;
}

module.exports = { cocokDurasi, SR, tulisWav, bacaWav, pcmKeWav, olahNarasi, selaraskan, pangkasJeda, amplopDari, buatMusik, buatSfx, campur, musikDariFile, GAYA };
