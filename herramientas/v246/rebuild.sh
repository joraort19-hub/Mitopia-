#!/bin/bash
# reconstruye el sitio completo (v24.6)
set -e
(cd /root/w/mj && python3 build.py >/tmp/mj.log 2>&1)
cd /root/w/web/mitopia-web
cp /root/w/rrc/bak/portal.pre-tierras.js portal.js
python3 /root/w/rrc/tierras.py >/dev/null
for v in 236 237 238 239 240 241 242 243 244 245 246 247 248 249 250 251; do python3 /root/w/mejoras/v$v.py > /tmp/v$v.log 2>&1 || { echo "FALLO v$v"; tail -3 /tmp/v$v.log; exit 1; }; done
python3 /root/w/mejoras/cierre243.py 2026-12-15 05:00 >/dev/null
python3 /root/w/mejoras/cierre244.py 2026-12-15 06:30 >/dev/null
python3 /root/w/mejoras/cierre245.py 2026-12-15 17:30 >/dev/null
python3 /root/w/mejoras/cierre246.py 2026-12-15 19:30 >/dev/null
python3 /root/w/mejoras/cierre247.py 2026-12-15 22:30 >/dev/null
python3 /root/w/mejoras/cierre248.py 2026-12-16 11:00 >/dev/null
python3 /root/w/mejoras/cierre249.py 2026-12-18 12:30 >/dev/null
python3 /root/w/mejoras/cierre250.py 2026-12-18 14:30 >/dev/null
python3 /root/w/mejoras/cierre251.py 2026-12-18 15:30 >/dev/null
python3 /root/w/pj/renombra.py | grep -- "->" || true
python3 /root/w/tools/build.py | tail -c 120
