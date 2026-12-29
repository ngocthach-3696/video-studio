# bash gomt.sh <sheet.jpg> : như gom.sh nhưng stdin là các dòng "id t0 t1"
cd "$(dirname "$0")"; awk 'BEGIN{printf "["}NF==3{printf "%s{\"id\":\"%s\",\"done\":1,\"t0\":%s,\"t1\":%s}",(n++?",":""),$1,$2,$3}END{print "]"}' | bash gom.sh $1
