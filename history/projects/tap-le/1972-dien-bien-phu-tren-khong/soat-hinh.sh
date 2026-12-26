# bash soat-hinh.sh : sau render. soat/logo-<n>.jpg = vùng logo, 10 khung quanh mỗi điểm vào/ra clip; soat/title.jpg = khung giữa mọi cảnh có chữ lớn; soat/giua-<n>.jpg = khung giữa từng cảnh
cd "$(dirname "$0")"; R=/c/Users/huynh.ngoc.thach/Desktop/video-studio/tools; export PATH=$R/ffmpeg/bin:$R/node:$PATH
node -e '
const tl=require("./timeline.json"),p=require("./project.json"),fs=require("fs");const s=tl.scenes;let cuts=new Set();
s.forEach((x,i)=>{if(p.scenes[i].video){if(i)cuts.add(x.start);cuts.add(x.start+x.dur)}});
const end=s[s.length-1].start+s[s.length-1].dur;
fs.writeFileSync("soat/cuts.txt",[...cuts].filter(t=>t<end-0.3).map(t=>t.toFixed(3)).join("\n")+"\n");
fs.writeFileSync("soat/mid.txt",s.map((x,i)=>x.id+" "+(x.start+x.dur*0.5).toFixed(3)).join("\n")+"\n");
fs.writeFileSync("soat/title.txt",s.map((x,i)=>p.scenes[i].title?x.id+" "+(x.start+Math.min(1.2,x.dur*0.5)).toFixed(3):"").filter(Boolean).join("\n")+"\n");'
rm -rf soat/t; mkdir -p soat/t/l soat/t/m soat/t/w
n=0; while read -r t; do n=$((n+1)); a=$(awk "BEGIN{print $t-0.17}"); echo "ffmpeg -v error -y -ss $a -i final.mp4 -vf crop=300:300:iw-300:ih-300,scale=110:-1,tile=10x1 -frames:v 1 soat/t/l/$(printf %02d $n).png"; done < <(tr -d '\r' < soat/cuts.txt) > soat/t/cmd
n=0; while read -r id t; do n=$((n+1)); echo "ffmpeg -v error -y -ss $t -i final.mp4 -frames:v 1 -vf scale=220:-1  soat/t/m/$(printf %03d $n).png"; done < <(tr -d '\r' < soat/mid.txt) >> soat/t/cmd
n=0; while read -r id t; do n=$((n+1)); echo "ffmpeg -v error -y -ss $t -i final.mp4 -frames:v 1 -vf scale=270:-1 soat/t/w/$(printf %03d $n).png"; done < <(tr -d '\r' < soat/title.txt) >> soat/t/cmd
xargs -d '\n' -P 4 -I{} bash -c "{}" < soat/t/cmd
ffmpeg -v error -y -i soat/t/l/%02d.png -vf tile=2x$(( ($(ls soat/t/l | wc -l)+1)/2 )):padding=4 -frames:v 1 soat/logo.jpg
ffmpeg -v error -y -i soat/t/m/%03d.png -vf tile=11x8:padding=3 -frames:v 1 soat/giua.jpg
W=$(ls soat/t/w | wc -l); ffmpeg -v error -y -i soat/t/w/%03d.png -vf tile=8x$(( (W+7)/8 )):padding=3 -frames:v 1 soat/title.jpg
ls soat/t/l | wc -l; ls soat/t/m | wc -l; echo $W
