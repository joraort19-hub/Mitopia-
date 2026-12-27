"""Pruebas de la v25.7.

  prueba_*.py     de unidad: los cambios del portal, sin el sitio ni un navegador
  portal.cjs      el sitio ya cambiado, en Chromium: se juega de visita y con cuenta, de punta a punta

Los juegos mismos se prueban en herramientas/juegos3d/prueba (juegos.cjs y tablero.cjs).

Correr las de unidad (desde herramientas/v257):  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
"""
import os
import sys

# «comun» (parches, sitio) y «pasos.cierre» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
