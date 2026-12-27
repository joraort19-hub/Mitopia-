"""Pruebas de la v26.7.

  prueba_mapas.py       de unidad: cómo se marca la página de un mapa y que cada receta hable de su página
  prueba_version.py     de unidad: la noticia y la versión
  mapas.cjs             en navegador, sobre el sitio ya cambiado: los diez mapas con profundidad

La herramienta que arma el relieve y las zonas se prueba en herramientas/mapa-vivo/pruebas.

Correr las de unidad (desde herramientas/v267):  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
