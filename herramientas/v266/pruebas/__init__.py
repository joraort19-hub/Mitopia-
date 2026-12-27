"""Pruebas de la v26.6.

  prueba_aventura.py          de unidad: los cambios del paso «aventura» sobre textos de muestra, los senderos y la tabla de niveles
  prueba_guardianes.py        de unidad: la cara de cada guardián y la portada de su duelo
  prueba_version.py           de unidad: la noticia y la versión
  aventura_portal.test.mjs    de unidad, con Node: las reglas de lo que guarda el portal ($aventuraAvance) con la tabla de niveles
  aventura.cjs                en navegador, sobre el sitio ya armado: las páginas de las Aventuras de visita, con cuenta y en celular

Los niveles dentro del motor se prueban en herramientas/juegos3d/prueba (aventura.test.mjs y aventura.cjs).

Correr las de unidad (desde herramientas/v266):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  node --test pruebas/*.test.mjs
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
