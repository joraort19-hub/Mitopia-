#!/bin/bash
# Corre a la vez las revisiones en navegador que se le digan (o todas), cada una con su base, y enseña solo lo que falló.
# Uso:  ./todas_las_de_navegador.sh [-c carpeta para las capturas] [revisión…]        p. ej.  ./todas_las_de_navegador.sh heraldo_nube
A_LA_VEZ=3                     # con más, cuatro núcleos no alcanzan y las esperas de las páginas dejan de ser fiables
cd "$(dirname "$0")" || exit 1
[ "$1" = -c ] && { export CAPTURAS=$2; shift 2; }
diarios=$(mktemp -d)
[ $# -gt 0 ] || set -- $(ls ./*_nube.py | xargs -n1 basename -s .py)
printf '%s\n' "$@" | xargs -P $A_LA_VEZ -I{} sh -c 'MITOPIA_BASE=centro_{} timeout 280 python3 {}.py $CAPTURAS > '"$diarios"'/{}.txt 2>&1; echo $? > '"$diarios"'/{}.fin'
mal=0
for cual in "$@"; do
  echo "$cual: $(tail -1 "$diarios/$cual.txt")"
  grep '^MAL' "$diarios/$cual.txt"
  [ "$(cat "$diarios/$cual.fin")" = 0 ] || { mal=1; grep -q ' mal$' "$diarios/$cual.txt" || tail -30 "$diarios/$cual.txt"; }
done
exit $mal
