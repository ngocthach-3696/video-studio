#!/bin/bash
# bash soat.sh : soát final.mp4 (độ dài, hở tiếng, LUFS, nhạc cuối, khung toàn video, logo ở mọi điểm cắt clip) – chạy song song
cd "$(dirname "$0")"; mkdir -p soat; export PATH=/c/Users/huynh.ngoc.thach/Desktop/video-studio/tools/ffmpeg/bin:/c/Users/huynh.ngoc.thach/Desktop/video-studio/tools/node:$PATH
( ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 final.mp4; ls -la final.mp4 ) &
( ffprobe -v error -select_streams a:0 -show_entries packet=pts_time -of csv=p=0 final.mp4 | tr -d ',\r' | awk 'NR>1&&$1-p>0.05{print "HỞ TIẾNG",p,$1;n++}{p=$1}END{print "hở tiếng:",n+0,"gói:",NR}' ) &
( ffmpeg -hide_banner -nostats -i final.mp4 -vn -af ebur128 -f null - 2>&1 | grep -E "^ +I:|LRA:" | tail -2 ) &
( D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 final.mp4); for k in 6 4 2.5 1; do s=$(awk "BEGIN{print $D-$k}"); echo "cuối -$k s: $(ffmpeg -hide_banner -ss $s -t 1 -i final.mp4 -vn -af volumedetect -f null - 2>&1 | grep -o 'mean_volume.*')"; done ) &
( ffmpeg -v error -y -i final.mp4 -vf "fps=1/5,scale=150:-1,tile=16x6" -frames:v 1 soat/check.jpg; echo check.jpg ) &
wait
