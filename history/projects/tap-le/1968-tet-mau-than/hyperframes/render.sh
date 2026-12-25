#!/bin/bash
# bash render.sh : render index.html rồi cắt thành khe-sanh.mp4 hai-tet.mp4 do-thi.mp4 (4,6 s mỗi cảnh)
cd "$(dirname "$0")"; T=/c/Users/huynh.ngoc.thach/Desktop/video-studio/tools
export PATH="$T/node:$T/ffmpeg/bin:$PATH" HYPERFRAMES_FFMPEG_PATH="$(cygpath -w $T/ffmpeg/bin/ffmpeg.exe)" HYPERFRAMES_FFPROBE_PATH="$(cygpath -w $T/ffmpeg/bin/ffprobe.exe)"
npx --yes hyperframes@0.10.46 render --output ../videos/hf-xem-thu.mp4 2>&1 | tail -4
k=0; for n in khe-sanh hai-tet do-thi; do ffmpeg -v error -y -ss $(awk "BEGIN{print $k*4.6}") -t 4.6 -i ../videos/hf-xem-thu.mp4 -an -c:v libx264 -crf 14 -pix_fmt yuv420p $n.mp4; k=$((k+1)); done
ffmpeg -v error -y -i ../videos/hf-xem-thu.mp4 -vf "fps=1/0.92,scale=200:-1,tile=15x1:padding=4" -frames:v 1 ../sheets/hf.jpg; ls -la *.mp4
