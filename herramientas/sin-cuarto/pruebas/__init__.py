"""Pruebas de la despedida del Cuarto (v28.3).

  prueba_*.py             de unidad: los pasos sobre textos de muestra, y el sitio de hoy sin nada del Cuarto
  navegador.cjs           en computadora y en celular: la dirección de antes, lo que pasó a la Mochila y las visitas
  coleccion_servidor.py   la Gran Colección del servidor con las piezas del Cuarto, en un Postgres local

Correr las de unidad (desde herramientas/sin-cuarto):  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
