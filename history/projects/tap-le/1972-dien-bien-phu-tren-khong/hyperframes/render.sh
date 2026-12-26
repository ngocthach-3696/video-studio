#!/bin/bash
# bash render.sh : render index.html rồi cắt thành b52-129.mp4 duong-bay.mp4 so-34-15.mp4 (4,6 s mỗi cảnh)
cd "$(dirname "$0")"; T=/c/Users/huynh.ngoc.thach/Desktop/video-studio/tools
export PATH="$T/node:$T/ffmpeg/bin:$PATH" HYPERFRAMES_FFMPEG_PATH="$(cygpath -w $T/ffmpeg/bin/ffmpeg.exe)" HYPERFRAMES_FFPROBE_PATH="$(cygpath -w $T/ffmpeg/bin/ffprobe.exe)"
npx --yes hyperframes@0.10.46 render --output ../videos/hf-xem-thu.mp4 2>&1 | tail -4
while read n s d; do ffmpeg -v error -y -ss $s -t $d -i ../videos/hf-xem-thu.mp4 -an -c:v libx264 -crf 14 -pix_fmt yuv420p $n.mp4 </dev/null; done <<'E'
tam-cao 0 5.2
ba-diem 5.2 7.2
don-dau 12.4 5.2
E
ffmpeg -v error -y -i ../videos/hf-xem-thu.mp4 -vf "fps=1/1.1,scale=210:-1,tile=8x2:padding=4" -frames:v 1 ../sheets/hf4.jpg; ls -la *.mp4
