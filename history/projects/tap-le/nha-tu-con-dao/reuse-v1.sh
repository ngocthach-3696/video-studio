# Chạy MỘT LẦN (2026-12-18) khi chuyển sang bản 2: cất ảnh/clip/giọng bản 1 vào _v1, chép những cảnh dùng lại sang số cảnh mới.
# REUSE (mới:cũ) phải khớp REUSE trong build-project.mjs.
set -e
P=$(cd "$(dirname "$0")" && pwd); cd "$P"
[ -d images/_v1 ] && { echo "đã chạy rồi (images/_v1 tồn tại)"; exit 1; }
mkdir -p images/_v1 videos/v2/_v1 audio/_v1
mv images/s*.jpg images/_goc-chua-giam images/_goc-chua-chu images/_thua-v1 images/_v1/
mv videos/v2/*.mp4 videos/v2/_v1/; rm -f videos/s*.mp4
mv audio/s*.mp3 audio/s*.json audio/_v1/ 2>/dev/null || true
mkdir -p images/_goc-chua-giam images/_goc-chua-chu
REUSE="2:17 3:25 4:26 8:11 9:12 11:13 12:14 13:15 14:16 27:18 28:19 29:20 30:21 31:22 32:23 34:27 54:29 59:62 60:63 61:64 62:66 63:24 64:40 65:43 66:2 67:54 68:58 69:68 70:75 71:74 72:78 73:80 74:81 75:82 76:84 77:85 82:69 83:86 84:91 91:9 92:95"
for pr in $REUSE; do n=$(printf "s%03d" ${pr%%:*}); o=$(printf "s%03d" ${pr##*:})
  cp images/_v1/$o.jpg images/$n.jpg
  for g in images/_v1/_goc-chua-giam/$o.*; do [ -f "$g" ] && cp "$g" images/_goc-chua-giam/$n.${g##*.}; done
  [ -f images/_v1/_goc-chua-chu/$o.jpg ] && cp images/_v1/_goc-chua-chu/$o.jpg images/_goc-chua-chu/$n.jpg
  for c in videos/v2/_v1/$o-omni.mp4 videos/v2/_v1/$o-hf.mp4; do [ -f "$c" ] && cp "$c" videos/v2/$n-${c##*-}; done
  echo "$n <- $o"
done | tr '\n' ' '; echo
ls videos/v2/*.mp4
