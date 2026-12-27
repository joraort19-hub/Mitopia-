"""Pruebas de la v26.1.

  prueba_*.py                 de unidad: los cambios del paso «aventura» sobre textos de muestra y la tabla de niveles, sin navegador
  aventura_portal.test.mjs    de unidad, con Node: las reglas de lo que guarda el portal ($aventuraAvance) con la tabla de niveles
  aventura.cjs                en navegador, sobre el sitio ya armado: la página de la Aventura de visita y con cuenta

Los niveles dentro del motor se prueban en herramientas/juegos3d/prueba (aventura.test.mjs y aventura.cjs).

Correr las de unidad (desde herramientas/v261):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  node --test pruebas/*.test.mjs
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
