"""Pruebas de la v25.8.

  prueba_*.py     de unidad: cómo se marca la página de un mapa, sin el sitio ni un navegador
  mapas.cjs       el sitio ya cambiado, en Chromium: el mapa del Centro de Mitopía con profundidad, de punta a punta

Los juegos se prueban en herramientas/juegos3d/prueba (juegos.cjs y tablero.cjs); la herramienta que arma el relieve
y las zonas de los mapas, en herramientas/mapa-vivo/pruebas.

Correr las de unidad (desde herramientas/v258):  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
