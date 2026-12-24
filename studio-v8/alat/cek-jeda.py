import sys,json,numpy as np,subprocess
from faster_whisper import WhisperModel
M=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=2)
def muat(p):
    b=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(b,np.float32)
def hening(y,sr=16000,lama=0.10):
    h=80; n=len(y)//h; e=10*np.log10((y[:n*h].reshape(n,h)**2).mean(1)+1e-10); amb=np.sort(e)[int(n*.93)]-32
    r=[];a=-1
    for i in range(n+1):
        if i<n and e[i]<amb:
            if a<0:a=i
        elif a>=0:
            if (i-a)*h/sr>=lama:r.append((a*h/sr,i*h/sr))
            a=-1
    return r
p,st=sys.argv[1:3]; y=muat(p); s=json.load(open(st)); H=hening(y)
kata=[(w['mulai'],w['selesai'],w['w'],i,j==len(k['kata'])-1) for i,k in enumerate(s['kalimat']) for j,w in enumerate(k['kata'])]
print('durasi',len(y)/16000,'hening>=0.10:',len(H))
print('HENING DI DALAM KATA (menurut waktu kata video):')
for a,b in H:
    for q,(m,z,w,i,last) in enumerate(kata):
        if a>m+0.06 and b<z-0.06: print('  %.2f-%.2f (%.2f) di "%s" kal %d'%(a,b,b-a,w,i+1))
seg,_=M.transcribe(y,language='id',word_timestamps=True,beam_size=5,condition_on_previous_text=False)
W=[(w.start,w.end,w.word.strip(),w.probability) for g in seg for w in g.words]
print('ASR:',' '.join(w[2] for w in W))
json.dump({'H':H,'W':W},open(sys.argv[3],'w'))
print('JEDA >=0.25 dan kata di sekitarnya (story):')
for a,b in H:
    if b-a<0.25: continue
    t=(a+b)/2; pr=[k for k in kata if k[0]<t]; nx=[k for k in kata if k[0]>=t]
    print('  %.2f-%.2f %.2f  ...%s | %s...'%(a,b,b-a,pr[-1][2] if pr else '',nx[0][2] if nx else ''), '' if (not nx or pr[-1][4] or pr[-1][2][-1] in '.,?!') else '<<< bukan tanda baca')
