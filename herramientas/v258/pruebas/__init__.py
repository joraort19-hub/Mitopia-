"""Pruebas de la v25.8.

  prueba_version.py     de unidad: la noticia y la versión

Los juegos se prueban en herramientas/juegos3d/prueba (juegos.cjs y tablero.cjs); los mapas con profundidad, en
herramientas/mapa-vivo/pruebas y herramientas/v267/pruebas.

Correr las de unidad (desde herramientas/v258):  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
