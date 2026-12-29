"""Pruebas del Ilustrador (v29.3).

  prueba_dibujos.py     de unidad: los pasos de la herramienta y que cada dibujo del sitio esté entero, a su tamaño y en uso

Correrla (desde herramientas/ilustrador):

  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"

Que nada salga cortado en las páginas lo mira ``../ilustraciones/pruebas/completas.cjs``.
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
