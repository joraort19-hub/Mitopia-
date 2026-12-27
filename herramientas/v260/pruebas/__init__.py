"""Pruebas de la v26.0.

  prueba_*.py                 de unidad: los cambios del paso «escalada» sobre textos de muestra, sin el sitio ni un navegador
  escalada_portal.test.mjs    de unidad, con Node: el módulo del portal ($escalada) y que la página diga las reglas del juego
  v260_servidor.py            las reglas SQL (supabase/v26.0-escalada.sql) en un Postgres local: repetir, anotar y tabla del día
  escaladas_al_azar.mjs       escaladas completas hechas con las reglas del juego; v260_servidor.py las compara con el servidor
  v260_nube.py                escaladas en línea contra un Supabase de mentira: de la página del juego a la tabla del día

La Escalada dentro del motor se prueba en herramientas/juegos3d/prueba (reto.test.mjs, escalada.test.mjs y escalada.cjs).

Correr las de unidad (desde herramientas/v260):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  node --test pruebas/*.test.mjs
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
