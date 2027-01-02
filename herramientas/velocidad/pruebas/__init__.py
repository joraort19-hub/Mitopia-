"""Pruebas de la velocidad (v35.0).

  prueba_imagenes.py   de unidad y en el sitio: cada Mitpet, icono y encabezado que se pide tiene su archivo y mide lo que debe
  prueba_orden.py      de unidad y en el sitio: cada página anuncia sus guiones, en orden y una sola vez, y carga las copias ligeras
  carga.cjs            en navegador: cuánto tarda cada página con la señal de un celular sencillo, uno bueno y una computadora
  como_en_linea.cjs    el servidor de carga.cjs, que atiende igual que GitHub Pages

Correrlas (desde herramientas/velocidad, con lo de requirements.txt):

  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  node pruebas/carga.cjs
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
