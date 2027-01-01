"""Pruebas de los Mitpets pintados (v34.1).

  prueba_limpieza.py    de unidad: el velo, las motas y la rayita blanca se van; lo pintado se queda
  prueba_acomodo.py     de unidad: el pintado cae encima del de siempre y la ventana crece solo lo que hace falta
  prueba_dibujos.py     cada dibujo de datos/dibujos.json está entero en el sitio, en los cuatro motores y en la Enciclopedia

Correrlas (desde herramientas/mitpets-pintados, con lo de requirements.txt):

  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"

Que nada salga cortado en las páginas lo mira ``../ilustraciones/pruebas/completas.cjs``.
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
