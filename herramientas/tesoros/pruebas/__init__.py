"""Pruebas de los tesoros (v26.9).

  prueba_*.py             de unidad: los pasos de la herramienta sobre textos de muestra, sin un navegador
  reglas.test.mjs         de unidad, con Node: las reglas de cada módulo contra el catálogo de objetos del sitio, y el
                          bloque del portal (lo que vale una pieza y el medidor del día)
  <uso>.cjs               cada uso en el navegador, en computadora y en celular: maleta, suenos, resonancias, capsulas,
                          duelo, cofre («Tus tesoros») y botellas. escenario.cjs es lo que comparten
  botellas_servidor.py    las reglas SQL de las botellas (supabase/v26.9-botellas.sql) en un Postgres local
  botellas_nube.py        las botellas de punta a punta: dos jugadores, dos dispositivos y un Supabase de mentira

Correr las de unidad (desde herramientas/tesoros):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  node --test pruebas/*.test.mjs
Las demás, en LEEME.md («Cómo se prueba»).
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
