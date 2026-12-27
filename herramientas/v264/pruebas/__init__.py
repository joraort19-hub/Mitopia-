"""Pruebas de la v26.4.

  prueba_*.py           de unidad: las reglas del nombre nuevo, el paso `nombre` sobre un sitio de muestra, lo que
                        quedó en el sitio y en las fuentes de las herramientas, la noticia y la versión
  v264_servidor.py      el nombre en el servidor: títulos y torneo, sobre un Postgres local
  nombre.cjs            de navegador: el nombre nuevo donde lo ve el jugador, en computadora y en celular

Correr (desde herramientas/v264):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  python3 pruebas/v264_servidor.py
  NODE_PATH=/opt/node-tools/node_modules node pruebas/nombre.cjs
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
