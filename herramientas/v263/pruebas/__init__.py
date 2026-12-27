"""Pruebas de la v26.3.

  prueba_version.py     de unidad: la noticia y la versión

El paso `paisaje` (la música en el portal) y sus pruebas se mudaron a herramientas/v265 y herramientas/paisaje-sonoro.

Correr (desde herramientas/v263):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
