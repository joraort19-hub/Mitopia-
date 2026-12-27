"""Pruebas de la moderación que responde (mejora 30).

  prueba_reglamento.py       de unidad: la página, sus enlaces y que los pasos se puedan repetir, sobre una copia del sitio
  prueba_version.py          de unidad: la noticia y la versión
  moderacion_servidor.py     las reglas del servidor, sobre un Postgres local
  moderacion_nube.py         en navegador: Luna reporta, JROV contesta y pone el silencio, nadie escribe

Correr las de unidad (desde herramientas/moderacion):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
