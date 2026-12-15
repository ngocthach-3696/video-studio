#!/bin/bash
# usage: bash tts-v3.sh  (reads tts-ngat-nhip.txt, writes audio-v3/sNNN.mp3 + log.txt; then copy audio-v3/s???.mp3 to audio/)
# eleven_v3, ONE take per line (user 2026-12-15: "ko đọc lại nữa"); Whisper score is logged only, low lines are checked by ear.
# Lines that already have audio-v3/sNNN.mp3 are skipped; an existing sNNN-t1.mp3 is reused.
export PATH="/c/Users/huynh.ngoc.thach/Desktop/video-studio/tools/node:/c/Users/huynh.ngoc.thach/Desktop/video-studio/tools/ffmpeg/bin:$PATH"
S=/c/Users/huynh.ngoc.thach/Desktop/video-studio/history/src
P=/c/Users/huynh.ngoc.thach/Desktop/video-studio/history/projects/vo-nguyen-giap/1975-dai-thang-mua-xuan
cd /c/Users/huynh.ngoc.thach/Desktop/video-studio/history
N=$(grep -c . "$P/tts-ngat-nhip.txt"); for i in $(seq 1 $N); do
  id=$(printf "s%03d" $i); [ -s $P/audio-v3/$id.mp3 ] && continue
  sed -n "${i}p" $P/tts-ngat-nhip.txt > $P/audio-v3/txt/$id.txt
  [ -s $P/audio-v3/$id-t1.mp3 ] || node src/vibi-tts.mjs $P/audio-v3/txt/$id.txt $P/audio-v3/$id-t1.mp3 --model eleven_v3 --stability 0.5 > /dev/null 2>&1 || { echo "$id LỖI" >> $P/audio-v3/log.txt; continue; }
  sc=$(python -I -X utf8 $S/whisper-score.py $P/audio-v3/$id-t1.mp3 $P/audio-v3/txt/$id.txt)
  cp $P/audio-v3/$id-t1.mp3 $P/audio-v3/$id.mp3
  echo "$id take1 score $sc" >> $P/audio-v3/log.txt
done
echo XONG >> $P/audio-v3/log.txt
