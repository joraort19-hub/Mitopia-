"""Pruebas de la v25.9.

  prueba_*.py       de unidad: los cambios del paso «talentos» sobre textos de muestra, sin el sitio ni un navegador
  talentos.cjs      el sitio ya cambiado, en Chromium: los talentos de visita y con cuenta, de punta a punta
  v259_servidor.py  las reglas SQL (supabase/v25.9-talentos.sql) en un Postgres local: marcas con y sin talento
  v259_nube.py      una partida en línea contra un Supabase de mentira: la marca llega con su categoría

Lo que cada talento hace dentro de los juegos se prueba en herramientas/juegos3d/prueba (talentos.test.mjs y
juegos.cjs --talento).

Correr las de unidad (desde herramientas/v259):  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
