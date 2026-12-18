#!/bin/bash
# revtodo.sh prefijo columnas  → hojas de 6 especies
cd /root/w/atu
i=0; for g in $(python3 -c "from datos import SPS;print(' '.join(','.join(SPS[i:i+6]) for i in range(0,len(SPS),6)))"); do python3 rev.py $g "$2" rev/$1$i.png 330 | tail -1; i=$((i+1)); done
