# Flow image batches, episode 1954 (Điện Biên Phủ). Ref server: port 8768, serve dir $SP (own dir, not 1950's).
#   bash lot.sh refs              -> copy ref-style-2.jpg + characters/*.jpg (as ref-<key>.jpg) into $SP
#   bash lot.sh serve             -> python http.server 8768 on $SP (run in background)
#   bash lot.sh nv [ids|all]      -> todo.json = character sheet jobs (characters/make-jobs.mjs)
#   bash lot.sh next [N]          -> todo.json = next N missing scene jobs (default 4)
#   bash lot.sh collect s001 s002 -> newest K Downloads png/jpg made in the last 30 min (oldest first) become images/<id>.jpg
#                                    (original kept in images/_goc-chua-giam/, saturation 0.85 = style rule)
#   bash lot.sh collectnv giap-1954 ... -> same, into characters/_goc/<id>.<ext> + characters/<id>.jpg (then run "refs" again)
#   bash lot.sh missing           -> list scene ids without an image
P=$(cd "$(dirname "$0")" && pwd)
SP="C:/Users/HUYNHN~1.THA/AppData/Local/Temp/claude/9f6c2c7ba441f149/2cb2d8aa-eef4-4c2d-8146-21955d833ec4/scratchpad/up1954"
ROOT="/c/Users/huynh.ngoc.thach/Desktop/video-studio"
export PATH="$ROOT/tools/ffmpeg/bin:$ROOT/tools/node:$PATH"
mkdir -p $P/images/_goc-chua-giam "$SP"
pick() { K=$1
  mapfile -t F < <(find ~/Downloads -maxdepth 1 \( -name "*.png" -o -name "*.jpg" \) -mmin -30 -printf "%T@ %p\n" | sort -n | tail -$K | cut -d' ' -f2-)
  [ ${#F[@]} -lt $K ] && { echo "CHỈ CÓ ${#F[@]} FILE MỚI cho $K ảnh, không gom"; exit 1; }; }
case "$1" in
  refs) cp "$ROOT/history/styles/style-2026-11-18/anh-mau-style-khong-hoa.jpg" "$SP/ref-style-2.jpg"
    cp $P/characters/_nguon/giap-1950.jpg "$SP/ref-giap-1950.jpg"
    for f in $P/characters/*.jpg; do cp "$f" "$SP/ref-$(basename "$f")"; done; ls "$SP";;
  serve) cd "$SP" && python -m http.server 8768 --bind 127.0.0.1;;
  nv) shift; UP="$SP" node $(cygpath -m $P/characters/make-jobs.mjs) "${@:-all}";;
  missing) node -e "const j=require('$(cygpath -m $P)/flow-jobs.json');const fs=require('fs');console.log(j.map(x=>x.id).filter(id=>!fs.existsSync('$(cygpath -m $P)/images/'+id+'.jpg')).join(' '))";;
  next) node -e "const j=require('$(cygpath -m $P)/flow-jobs.json');const fs=require('fs');const t=j.filter(x=>!fs.existsSync('$(cygpath -m $P)/images/'+x.id+'.jpg')).slice(0,${2:-4});fs.writeFileSync('$SP/todo.json',JSON.stringify(t));console.log(t.map(x=>x.id).join(' '))";;
  collect) shift; pick $#
    for id in "$@"; do f="${F[0]}"; F=("${F[@]:1}"); ext="${f##*.}"
      mv "$f" $P/images/_goc-chua-giam/$id.$ext
      ffmpeg -v error -y -i $(cygpath -m $P/images/_goc-chua-giam/$id.$ext) -vf eq=saturation=0.85 -q:v 2 $(cygpath -m $P/images/$id.jpg)
      echo "OK $id <- $(basename "$f")"; done;;
  collectnv) shift; pick $#; mkdir -p $P/characters/_goc
    for id in "$@"; do f="${F[0]}"; F=("${F[@]:1}"); ext="${f##*.}"
      mv "$f" $P/characters/_goc/$id.$ext
      ffmpeg -v error -y -i $(cygpath -m $P/characters/_goc/$id.$ext) -q:v 2 $(cygpath -m $P/characters/$id.jpg)
      echo "OK $id <- $(basename "$f")"; done;;
  *) sed -n 2,10p "$0";;
esac
