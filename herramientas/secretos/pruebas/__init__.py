"""Pruebas de los secretos de los interiores (v27.3).

  prueba_datos.py       de unidad: las 89 historias (ningún interior sin la suya, completas y bien puestas)
  prueba_pasos.py       de unidad: los pasos de la herramienta sobre textos de muestra, sin un navegador
  reglas.test.mjs       de unidad, con Node: las reglas (qué hay donde se toca, qué se gana, qué se guarda) y el bloque del portal
  mirador.cjs           explorar, pedir pistas, encontrar un secreto y completar una tierra, en computadora y celular
  album_y_cuarto.cjs    el álbum, la repisa y la pared del Cuarto, las postales y el título en Mundo vivo
  los_lugares.cjs       los lugares, uno por uno: la invitación sale y su secreto se encuentra donde dice

Correr las de unidad (desde herramientas/secretos):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  node --test pruebas/*.test.mjs
Las demás, en LEEME.md («Cómo se prueba»).
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
