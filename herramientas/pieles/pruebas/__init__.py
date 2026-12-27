"""Pruebas de los temas del portal.

  prueba_pasos.py    de unidad: los pasos sobre textos de muestra, y que en el sitio no quede nada del tema retirado
  temas.test.mjs     de unidad, con Node: qué tema le toca a cada quien
  temas_nube.py      en navegador, con Postgres: JROV pone un tema para todos y cada quien ve el que le toca

Correr las de unidad (desde herramientas/pieles):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  node --test pruebas/*.test.mjs
La de navegador (pide Postgres, ver herramientas/v256/LEEME.md; un minuto y medio):
  python3 pruebas/temas_nube.py [carpeta para las capturas]
"""
import os
import sys

# «comun» (parches, sitio) y «pasos.cierre» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
