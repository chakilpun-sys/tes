k=$1; A=$(cat /tmp/run-$k); for i in $(seq 1 ${2:-18}); do S=$(gh api repos/chakilpun-sys/tes/actions/runs/$A -q '.status+" "+(.conclusion//"")'); case "$S" in completed*) break;; esac; sleep 30; done; echo "$k $S"; case "$S" in completed*) ;; *) exit;; esac
J=$(gh api repos/chakilpun-sys/tes/actions/runs/$A/jobs -q '.jobs[0].id'); gh api repos/chakilpun-sys/tes/actions/jobs/$J/logs 2>/dev/null | cut -c30- | grep -E "singkron|\[suara\]|laju|melewati|narasi|HTTP|Error" | cut -c1-200
rm -rf /tmp/o-$k; gh run download $A -R chakilpun-sys/tes -D /tmp/o-$k; cd /tmp/o-$k/*/*/ || exit; M=$(ls *.mp4); python3 - <<'P'
import json
s=json.load(open('story.json'));p=0;n=b=0
for k in s['kalimat']: d=k['selesai']-k['mulai'];n+=len(k['teks'].split());b+=d;print('%5.1f jeda %.1f laju %.1f %s%s'%(k['mulai'],k['mulai']-p,len(k['teks'].split())/d,'['+k['tokoh']+'] ' if k.get('tokoh') else '',k['teks']));p=k['selesai']
print('durasi %.1f laju %.2f'%(s['durasi'],n/b),[(e['jenis'],round(e['t'],1)) for e in s['efekSuara'] if not e.get('bed')])
open('/tmp/T','w').write(' '.join('%.2f'%(x['mulai']+(x['selesai']-x['mulai'])*.62) for x in s['adegan'])+' %.2f'%(s['durasi']-.7))
P
ffmpeg -hide_banner -nostats -i $M -af ebur128 -f null - 2>&1 | grep "I:" | tail -1; rm -f /tmp/f_*.jpg; i=100; for t in $(cat /tmp/T); do ffmpeg -v error -ss $t -i $M -frames:v 1 -vf scale=240:-1 -y /tmp/f_$i.jpg; i=$((i+1)); done; ffmpeg -v error -y -pattern_type glob -i '/tmp/f_*.jpg' -vf tile=8x3 -frames:v 1 /tmp/P-$k.jpg
