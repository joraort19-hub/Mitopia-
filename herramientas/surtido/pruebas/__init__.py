"""Pruebas del surtido: qué vende cada tienda de Mitopía.

  prueba_reparto.py    de unidad: las reglas del reparto con tablas chicas, escritas aquí mismo
  prueba_surtido.py    las tablas de «datos/» contra el catálogo del sitio: nada sin tienda, ninguna tienda vacía

Correrlas (desde herramientas/surtido):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
Las de navegador, en LEEME.md («Cómo se prueba»).
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
