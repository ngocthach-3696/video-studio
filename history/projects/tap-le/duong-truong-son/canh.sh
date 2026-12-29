# bash canh.sh N : (chạy NỀN) báo khi có thêm N ảnh kể từ lúc gọi (gom giữa chừng vẫn đúng), hoặc 240 giây không có ảnh mới
D=~/Downloads; n=0; seen=$(ls $D/*.png $D/*.jpg 2>/dev/null); last=$(date +%s)
while :; do now=$(ls $D/*.png $D/*.jpg 2>/dev/null); k=$(comm -13 <(sort <<<"$seen") <(sort <<<"$now") | grep -c .)
[ $k -gt 0 ] && { n=$((n+k)); last=$(date +%s); seen=$(printf '%s\n%s' "$seen" "$now" | sort -u); }
[ $n -ge $1 ] && { sleep 8; echo "ĐỦ $n"; exit; }; [ $(( $(date +%s)-last )) -gt 240 ] && { echo "DỪNG Ở $n"; exit; }; sleep 4; done
