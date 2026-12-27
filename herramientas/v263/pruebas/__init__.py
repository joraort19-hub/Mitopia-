"""Pruebas de la v26.3.

  prueba_*.py           de unidad: el paso `paisaje` sobre un portal de muestra, la noticia y la versión
  *.test.mjs            con Node: qué tema y cuántas capas le tocan a cada página ($paisajeDe)
  paisaje.cjs           de navegador: el botón, la preferencia y lo que suena en un mapa, un lugar y un juego

La música misma (los temas, la partitura y el reproductor) se prueba en herramientas/paisaje-sonoro.

Correr (desde herramientas/v263):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  node --test pruebas/*.test.mjs
  NODE_PATH=/opt/node-tools/node_modules node pruebas/paisaje.cjs
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
