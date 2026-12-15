# bash sheet.sh <out.jpg> s001 s002 ...  -> contact sheet (7 per row, labelled), for checking each batch
# (character sheets: pass characters/<id> instead of an id, e.g. bash sheet.sh nv-1.jpg characters/giap-1975)
cd "$(dirname "$0")"; mkdir -p sheets
FF=/c/Users/huynh.ngoc.thach/Desktop/video-studio/tools/ffmpeg/bin/ffmpeg
out=$1; shift; T=$(mktemp -d); i=0
for id in "$@"; do i=$((i+1)); f=images/$id.jpg; case $id in */*) f=$id.jpg;; esac
  $FF -v error -y -i $f -vf "scale=256:458,drawtext=fontfile='C\:/Windows/Fonts/arialbd.ttf':text=$(basename $id):x=6:y=6:fontsize=26:fontcolor=yellow:box=1:boxcolor=black@0.7" $T/$(printf %03d $i).png; done
rows=$(( (i+6)/7 )); $FF -v error -y -framerate 1 -i $T/%03d.png -vf "tile=7x$rows:padding=4:color=white" -frames:v 1 -q:v 3 sheets/$out; rm -rf $T; echo sheets/$out
