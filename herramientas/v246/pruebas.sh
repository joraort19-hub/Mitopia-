#!/bin/bash
for t in /root/w/rrc/tierras_prueba.py /root/w/rrc/ruedas3_prueba.py /root/w/mejoras/v236_prueba.py /root/w/mejoras/v237_prueba.py /root/w/mejoras/v238_prueba.py /root/w/mejoras/v240_prueba.py /root/w/mejoras/v244_prueba.py /root/w/mejoras/v245_prueba.py /root/w/mejoras/v246_prueba.py /root/w/mejoras/v247_prueba.py /root/w/mejoras/v249_prueba.py /root/w/mejoras/v250_prueba.py /root/w/mejoras/v251_prueba.py; do
  (cd $(dirname $t) && timeout 600 python3 $t > /tmp/t-$(basename $t).log 2>&1); echo "$(basename $t) exit=$? mal=$(grep -c '^MAL\|✗' /tmp/t-$(basename $t).log) $(tail -1 /tmp/t-$(basename $t).log | cut -c1-150)"
done
cd /home/user/mitop-a/herramientas/prueba-nube
for t in v239_nav v240_nav v241_nav v239_sql v240_sql v241_sql mando_sql v245_sql seguridad_sql mando; do bash db.sh >/dev/null; for f in v24.3-coleccion v24.4-coleccion v24.5-mando-y-comidas v25.0-coleccion v25.1-seguridad; do psql "host=/tmp port=5499 user=postgres dbname=m" -q -f /home/user/mitop-a/supabase/$f.sql >/dev/null 2>&1; done; timeout 600 python3 $t.py > /tmp/t-$t.log 2>&1; echo "$t exit=$? mal=$(grep -c '✗\|^MAL' /tmp/t-$t.log) $(tail -1 /tmp/t-$t.log | cut -c1-150)"; done
