# bash chon.sh id1 id2 ... -> todo.json = đúng các cảnh này (từ flow-jobs.json)
cd "$(dirname "$0")"; SP=$(grep '^SP=' lot.sh | cut -d'"' -f2)
IDS="$*" SP="$SP" ../../../../tools/node/node -e "const j=require('./flow-jobs.json');const t=process.env.IDS.split(' ').map(i=>j.find(x=>x.id===i));require('fs').writeFileSync(process.env.SP+'/todo.json',JSON.stringify(t));console.log(t.map(x=>x.id).join(' '))"
