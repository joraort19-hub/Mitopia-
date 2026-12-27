"""Pruebas de la v26.1.

  prueba_version.py     de unidad: la noticia y la versión

Lo demás de esta versión (la página de la Aventura, su sendero y lo que guarda el portal) se prueba en herramientas/v266,
a donde se mudó el paso «aventura».

Correr (desde herramientas/v261):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
