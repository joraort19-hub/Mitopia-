"""Pruebas de la despedida de las tres especies.

  prueba_pasos.py          de unidad: el paso «quita» sobre textos de muestra, y que en el sitio no quede rastro
  especies.cjs             en navegador, celular y computadora: una partida de antes se convierte y se avisa una sola vez;
                           el Refugio, la Enciclopedia, la Panadería y demás páginas donde salían
  coleccion_servidor.py    la Gran Colección en un Postgres local

Correrlas (desde herramientas/especies-retiradas):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  NODE_PATH=/opt/node-tools/node_modules node pruebas/especies.cjs [--capturas <carpeta>]
  python3 pruebas/coleccion_servidor.py
"""
import os
import sys

# «comun» (parches, sitio) y «pasos.cierre» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
