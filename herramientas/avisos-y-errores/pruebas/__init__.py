"""Pruebas de «Avisos que no se enciman y errores con salida».

  prueba_pasos.py      de unidad: los pasos sobre textos de muestra, y que el sitio ya cambiado no perdió nada
  mensajes.test.mjs    de unidad, con Node: cuánto dura un aviso y cómo se dice un error
  cuarenta.cjs         las 40 revisiones que pidió JROV, con Chrome: nada se encima, tapa algo o se sale
  fallas.cjs           cada falla provocada a propósito, con Chrome, en computadora y en celular
  escenario.cjs        lo que comparten las dos de navegador

Correr las de unidad (desde herramientas/avisos-y-errores):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  node --test pruebas/*.test.mjs
Las de navegador (desde pruebas; unos tres minutos y uno):
  node cuarenta.cjs [--solo 3,17] [--capturas <carpeta>] [--informe <archivo.md>]
  node fallas.cjs [--solo torneo,juego] [--parte 1/3] [--capturas <carpeta>]
"""
import os
import sys

# «comun» (parches, sitio) y «pasos.cierre» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
