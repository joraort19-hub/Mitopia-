"""Pruebas de la v26.5.

  prueba_paisaje.py     de unidad: el paso `paisaje` sobre un portal de muestra y sobre el del sitio
  prueba_version.py     de unidad: la noticia y la versión

Lo que suena (los temas, los ambientes, qué le toca a cada página y los discos) se prueba en herramientas/paisaje-sonoro.

Correr (desde herramientas/v265):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
