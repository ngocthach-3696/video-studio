# Flow image batches, tập lẻ Nhà tù Côn Đảo. Ref server: port 8771, dir $SP.
#   bash lot.sh serve             -> (background) python http.server 127.0.0.1:8770 serving $SP (todo.json + ref-*.jpg)
#   bash lot.sh refs              -> copy ref-style-2.jpg + every characters/<key>.jpg and _nguon/<key>.jpg into $SP as ref-<key>.jpg
#   bash lot.sh chars [ids...]    -> todo.json = character sheet jobs (default: all sheets not yet in characters/)
#   bash lot.sh collectc id1 id2  -> newest K Downloads images (last 30 min, oldest first) become characters/<id>.jpg
#                                    (original in characters/_goc/, saturation 0.85) and $SP/ref-<id>.jpg
#   bash lot.sh next [N]          -> todo.json = next N missing scene jobs (default 4)
#   bash lot.sh collect s001 s002 -> newest K Downloads png/jpg made in the last 30 min (oldest first) become images/<id>.jpg
#                                    (original kept in images/_goc-chua-giam/, saturation 0.85 = style rule)
#   bash lot.sh missing           -> list scene ids without an image
P=$(cd "$(dirname "$0")" && pwd)
SP="C:/Users/huynh.ngoc.thach/AppData/Local/Temp/claude/s/561848681638/scratchpad/upcondao"
ROOT=/c/Users/huynh.ngoc.thach/Desktop/video-studio
export PATH="$ROOT/tools/ffmpeg/bin:$ROOT/tools/node:$PATH"
PM=$(cygpath -m $P)
mkdir -p $P/images/_goc-chua-giam $P/characters/_goc "$SP"
case "$1" in
  serve) cd "$SP" && exec python -m http.server 8771 --bind 127.0.0.1;;
  refs) cp $ROOT/history/styles/style-2026-11-18/anh-mau-style-khong-hoa.jpg "$SP/ref-style-2.jpg"
    for f in $P/characters/*.jpg; do [ -f "$f" ] && cp "$f" "$SP/ref-$(basename "$f")"; done
    ls "$SP";;
  chars) shift; ids="$*"
    [ -z "$ids" ] && ids=$(node -e "const j=require('$PM/characters/prompts.json');const fs=require('fs');console.log(Object.keys(j).filter(k=>!fs.existsSync('$PM/characters/'+k+'.jpg')).join(' '))")
    UP="$SP" node $PM/characters/make-jobs.mjs $ids;;
  collectc) shift; K=$#
    mapfile -t F < <(find ~/Downloads -maxdepth 1 \( -name "*.png" -o -name "*.jpg" \) ! -name "*_2K.*" -mmin -60 -printf "%T@ %p\n" | sort -n | tail -$K | cut -d' ' -f2-)
    [ ${#F[@]} -lt $K ] && { echo "CHỈ CÓ ${#F[@]} FILE MỚI cho $K ảnh, không gom"; exit 1; }
    for id in "$@"; do f="${F[0]}"; F=("${F[@]:1}"); ext="${f##*.}"
      mv "$f" $P/characters/_goc/$id.$ext
      ffmpeg -v error -y -i $(cygpath -m $P/characters/_goc/$id.$ext) -vf eq=saturation=0.85 -q:v 2 $(cygpath -m $P/characters/$id.jpg)
      cp $P/characters/$id.jpg "$SP/ref-$id.jpg"
      echo "OK $id <- $(basename "$f")"; done;;
  missing) node -e "const j=require('$PM/flow-jobs.json');const fs=require('fs');console.log(j.map(x=>x.id).filter(id=>!['s013','s031','s032','s076','s081'].includes(id)&&!fs.existsSync('$PM/images/'+id+'.jpg')).join(' '))";;
  next) node -e "const j=require('$PM/flow-jobs.json');const fs=require('fs');const HF=['s013','s031','s032','s076','s081'];const t=j.filter(x=>!HF.includes(x.id)&&!fs.existsSync('$PM/images/'+x.id+'.jpg')).slice(0,${2:-4});const miss=[...new Set(t.flatMap(x=>x.refs))].filter(r=>!fs.existsSync('$SP/'+r));if(miss.length){console.error('THIẾU ảnh tham chiếu trong SP: '+miss.join(' '));process.exit(1)}fs.writeFileSync('$SP/todo.json',JSON.stringify(t));console.log(t.map(x=>x.id).join(' '))";;
  collect) shift; K=$#
    mapfile -t F < <(find ~/Downloads -maxdepth 1 \( -name "*.png" -o -name "*.jpg" \) ! -name "*_2K.*" -mmin -60 -printf "%T@ %p\n" | sort -n | tail -$K | cut -d' ' -f2-)
    [ ${#F[@]} -lt $K ] && { echo "CHỈ CÓ ${#F[@]} FILE MỚI cho $K ảnh, không gom"; exit 1; }
    for id in "$@"; do f="${F[0]}"; F=("${F[@]:1}"); ext="${f##*.}"
      mv "$f" $P/images/_goc-chua-giam/$id.$ext
      ffmpeg -v error -y -i $(cygpath -m $P/images/_goc-chua-giam/$id.$ext) -vf eq=saturation=0.85 -q:v 2 $(cygpath -m $P/images/$id.jpg)
      echo "OK $id <- $(basename "$f")"; done;;
  *) sed -n '2,12p' "$0";;
esac
