# bash nextlot.sh <sheet-name> [N]: collect the ids in current todo.json, make a sheet, queue next N (default 12)
cd "$(dirname "$0")"
ids=$(curl -s 127.0.0.1:${PORT:-8768}/todo.json | ../../../../tools/node/node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.parse(s).map(j=>j.id).join(' ')))")
bash lot.sh collect $ids && bash sheet.sh $1 $ids && bash lot.sh next ${2:-12}
