"""Pruebas de las hojas. Desde esta carpeta:  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"  y  node --test pruebas/*.test.mjs"""
import os
import sys

# «comun» (parches, sitio, hojas) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
