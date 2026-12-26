#!/bin/bash
# bash tts-v3.sh : tts-ngat-nhip.txt -> audio-v3/sNNN.mp3 (eleven_v3, MỘT lần mỗi câu, 3 câu song song), rồi chấm Whisper -> audio-v3/log.txt
# Câu đã có mp3 thì bỏ qua. Xong: chép sang audio/.
R=/c/Users/huynh.ngoc.thach/Desktop/video-studio
export PATH="$R/tools/node:$R/tools/ffmpeg/bin:$PATH"
export P=$R/history/projects/tap-le/1972-dien-bien-phu-tren-khong
cd $R/history
N=$(grep -c . "$P/tts-ngat-nhip.txt")
one() { id=$(printf "s%03d" $1); [ -s $P/audio-v3/$id.mp3 ] && return
  sed -n "$1p" $P/tts-ngat-nhip.txt > $P/audio-v3/txt/$id.txt
  node src/vibi-tts.mjs $P/audio-v3/txt/$id.txt $P/audio-v3/$id.mp3 --model eleven_v3 --stability 0.5 > $P/audio-v3/txt/$id.log 2>&1 || echo "$id LỖI" >> $P/audio-v3/log.txt; }
export -f one
seq 1 $N | xargs -P 3 -I{} bash -c 'one {}'
cp $P/audio-v3/s???.mp3 $P/audio/
echo "TTS XONG $(ls $P/audio/*.mp3 | wc -l)/$N" >> $P/audio-v3/log.txt
for i in $(seq 1 $N); do id=$(printf "s%03d" $i)
  echo "$id $(python -I -X utf8 src/whisper-score.py $P/audio-v3/$id.mp3 $P/audio-v3/txt/$id.txt)" >> $P/audio-v3/log.txt; done
echo XONG >> $P/audio-v3/log.txt
