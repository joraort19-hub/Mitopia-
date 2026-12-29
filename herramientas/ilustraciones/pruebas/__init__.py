"""Pruebas de las ilustraciones.

  prueba_dibujos.py   de unidad y contra el sitio: cada dibujo de las tablas existe, los marcos comparten su forma y los
                      estilos publicados son los de recursos/
  coleccion_servidor.py  la Gran Colección del servidor, versión por versión, en un Postgres local (ver LEEME.md de v256)
  completas.cjs       en navegador, computadora y celular: ninguna ilustración recortada, tapada ni deforme

Correrlas (desde herramientas/ilustraciones):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  python3 pruebas/coleccion_servidor.py
  NODE_PATH=/opt/node-tools/node_modules node pruebas/completas.cjs [--modo celular] [--parte 0/4] [página…]
"""
import os
import sys

# «comun» (parches, sitio, imágenes) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
