"""Pruebas de la imagen para compartir (v34.2).

  prueba_letrero.py    de unidad: el recorte sigue la tinta, la placa queda destapada y la orilla no trae verde
  prueba_tarjeta.py    todo cabe entero, el nombre no se pierde en un recorte en cuadro y compartir.jpg es la de la receta
  prueba_paginas.py    de unidad y en el sitio: cada página da la dirección completa de la imagen de hoy

Correrlas (desde herramientas/compartir, con lo de requirements.txt):

  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
