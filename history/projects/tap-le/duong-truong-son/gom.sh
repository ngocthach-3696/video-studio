# bash gom.sh <sheet.jpg> < log.json : log = [{id,t0,t1,done}] từ batch-truongson-bg.js; ghép file Downloads theo khoảng giờ (t0<mtime<t1) -> images/<id>.jpg + sheet
cd "$(dirname "$0")"; export PATH=/c/Users/huynh.ngoc.thach/Desktop/video-studio/tools/ffmpeg/bin:$PATH
ids=$(python -I -X utf8 -c "
import json,sys,os,glob,shutil,subprocess
L=json.load(sys.stdin); D=os.path.expanduser('~/Downloads'); F=[(os.path.getmtime(f)*1000,f) for f in glob.glob(D+'/*.png')+glob.glob(D+'/*.jpg')]
for r in L:
    if not r.get('done') or os.path.exists('images/%s.jpg'%r['id']): continue
    m=[f for t,f in F if r['t0']<t<r['t1']]
    if len(m)!=1: print('LỆCH',r['id'],m,file=sys.stderr); continue
    g='images/_goc-chua-giam/%s%s'%(r['id'],os.path.splitext(m[0])[1]); shutil.move(m[0],g)
    subprocess.run(['ffmpeg','-v','error','-y','-i',g,'-vf','eq=saturation=0.85','-q:v','2','images/%s.jpg'%r['id']],check=True); print(r['id'])
"); echo $ids; [ -n "$ids" ] && bash sheet.sh $1 $(echo $ids | tr -d '\r')
