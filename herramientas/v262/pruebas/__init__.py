"""Pruebas de la v26.2.

  prueba_*.py     de unidad: la noticia y la versión que se cierra, contra los juegos tal como están en el motor

La regla de cada juego se prueba en el motor (herramientas/juegos3d): `npm run prueba` sin navegador y
`node prueba/reglas.cjs` jugando cada uno hasta verla actuar.

Correr las de unidad (desde herramientas/v262):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
