"""Pruebas de la 31.1, la 32.1 y la 33.2, Mitopía propia y original.

  prueba_textos.py      de unidad: los nombres con su artículo, el lema y lo que se dice de los dibujos
  prueba_mapas.py       de unidad: el parche de un mapa, su versión de noche y las zonas que se tocan (pide requirements.txt)
  prueba_registro.py    de unidad: que el control de originalidad detecte cada cosa que se puede romper, y que el sitio de esta rama lo pase
  prueba_compara.py     de unidad: que la comparación encuentre un calco, también en espejo, y no un dibujo distinto (pide requirements.txt)
  hilos.cjs             en el navegador, en computadora y en celular: el mapa por hilos, el distintivo y la tarjeta «Solo aquí»

Correr las de unidad (desde herramientas/originalidad):

  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
"""
import os
import sys

# «comun» (parches, sitio) es de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
