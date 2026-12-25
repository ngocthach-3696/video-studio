#!/bin/bash
# usage: bash chu.sh sNNN cx cy angle_deg color bordercolor borderw "SIZE:LINE1" ["SIZE:LINE2" ...]
# Like bang-chu.sh but any colour (ink on paper, carved red on stone, black in speech bubbles) and a size per line.
# Lines are stacked (1.25 x size) and centred on the capital-letter body at (cx,cy), rotated by angle_deg.
# Source: images/_goc-chua-chu/sNNN.jpg (copied from images/ on first run) -> images/sNNN.jpg
# STACK=1 bash chu.sh ... adds text on top of the current images/sNNN.jpg (second text block on one image).
# FONT=NotoSans-Bold.ttf bash chu.sh ... uses another font from history/assets/fonts (Noto for digits: Alegreya SC old-style "1" reads like "I").
cd "$(dirname "$0")"; export PATH=/c/Users/huynh.ngoc.thach/Desktop/video-studio/tools/ffmpeg/bin:$PATH
id=$1 cx=$2 cy=$3 ang=$4 col=$5 bcol=$6 bw=$7; shift 7
mkdir -p images/_goc-chua-chu; [ -f images/_goc-chua-chu/$id.jpg ] || cp images/$id.jpg images/_goc-chua-chu/$id.jpg
F="C\:/Users/huynh.ngoc.thach/Desktop/video-studio/history/assets/fonts/${FONT:-AlegreyaSC-Bold.ttf}"
S=4; C=${CANVAS:-1200}
tot=0; for a in "$@"; do tot=$(awk "BEGIN{print $tot+${a%%:*}*1.25}"); done
y=$(awk "BEGIN{print -$tot/2}"); dt=""
for a in "$@"; do sz=${a%%:*}; t=${a#*:}
  mid=$(awk "BEGIN{print ($y+$sz*0.625)*$S}")
  dt="$dt,drawtext=fontfile='$F':text='$t':fontsize=$((sz*S)):fontcolor=$col:borderw=$((bw*S)):bordercolor=$bcol:x=(w-text_w)/2:y=h/2+$mid-ascent+0.325*$((sz*S))"
  y=$(awk "BEGIN{print $y+$sz*1.25}")
done
SRC=images/_goc-chua-chu/$id.jpg; [ "$STACK" = 1 ] && { cp images/$id.jpg images/_tmp-$id.jpg; SRC=images/_tmp-$id.jpg; }
ffmpeg -v error -y -i $SRC -f lavfi -i "color=black@0:s=${C}x${C},format=rgba" -filter_complex \
 "[1]null${dt},rotate=$ang*PI/180:c=none,scale=iw/$S:ih/$S:flags=lanczos[t];[0][t]overlay=x=$cx-w/2:y=$cy-h/2:shortest=1" -frames:v 1 -q:v 2 images/$id.jpg
rm -f images/_tmp-$id.jpg
