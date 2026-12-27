"""Pruebas de la salida del Pastel gigante.

  prueba_pasos.py      de unidad: el paso «quita» sobre textos de muestra, y que en el sitio no quede nada del pastel
  sin_pastel.cjs       en navegador, celular y computadora: diarias, Comedor, Panadería, Villa Dulce y una partida vieja

Correrlas (desde herramientas/pastel-gigante):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  NODE_PATH=/opt/node-tools/node_modules node pruebas/sin_pastel.cjs [--capturas <carpeta>]
"""
import os
import sys

# «comun» (parches, sitio) y «pasos.cierre» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
