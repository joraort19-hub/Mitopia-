"""Pruebas de la v25.6.

  prueba_*.py       de unidad: las funciones de los pasos, sin el sitio ni un navegador
  v256_prueba.py    el sitio ya cambiado, con Chrome: lo que pidió JROV, pedido por pedido
  v256_nube.py      la partida en la nube, con dos dispositivos y la base de pruebas

Correr las de unidad (desde herramientas/v256):  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
"""
import os
import sys

# «comun» (parches, sitio) y «pasos.cierre» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
