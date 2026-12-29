# bash cho.sh N : chờ tối đa 55 giây đến khi Downloads có N ảnh mới (từ lúc todo.json ghi) rồi báo số ảnh; lô còn chạy hay đã dừng thì xem __ts trong Playwright
SP=$(grep '^SP=' "$(dirname "$0")/lot.sh" | cut -d'"' -f2)
for i in $(seq 14); do c=$(find ~/Downloads -maxdepth 1 \( -name "*.png" -o -name "*.jpg" \) -newer "$SP/todo.json" | wc -l)
 [ $c -ge $1 ] && { echo "ĐỦ $c"; exit; }; sleep 4; done; echo "MỚI CÓ $c/$1"
