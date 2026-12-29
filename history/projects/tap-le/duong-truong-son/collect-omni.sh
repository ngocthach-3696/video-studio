# bash collect-omni.sh s001 s002 ... -> newest K "Animate*" mp4 in Downloads (last 60 min, oldest first) become videos/v2/<id>-omni.mp4 + sheets/omni-<first>.jpg (4 frames per clip)
cd "$(dirname "$0")"; export PATH=/c/Users/huynh.ngoc.thach/Desktop/video-studio/tools/ffmpeg/bin:$PATH; K=$#; first=$1
mapfile -t F < <(find ~/Downloads -maxdepth 1 -name "*.mp4" ! -name "ScreenRecording*" -mmin -60 -printf "%T@ %p\n" | sort -n | tail -$K | cut -d' ' -f2-)
[ ${#F[@]} -lt $K ] && { echo "CHỈ CÓ ${#F[@]} FILE cho $K clip"; exit 1; }
in=""; n=0; fc=""
for id in "$@"; do mv "${F[$n]}" videos/v2/$id-omni.mp4; echo "$id <- ${F[$n]##*/} $(ffprobe -v error -show_entries format=duration:stream=width,height -of csv=p=0 videos/v2/$id-omni.mp4 | tr '\n' ' ')"
 in="$in -i videos/v2/$id-omni.mp4"; fc="$fc[$n:v]fps=1,scale=230:-1,tile=4x1:padding=3[v$n];"; n=$((n+1)); done
[ $K = 1 ] && ffmpeg -v error -y $in -filter_complex "${fc%;}" -map "[v0]" -frames:v 1 sheets/omni-$first.jpg
[ $K -gt 1 ] && ffmpeg -v error -y $in -filter_complex "$fc$(for i in $(seq 0 $((K-1))); do printf "[v$i]"; done)vstack=$K" -frames:v 1 sheets/omni-$first.jpg
exit 0
