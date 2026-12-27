"""Pruebas de «Lo primero que se ve en el celular».

  prueba_*.py            de unidad: los pasos sobre textos de muestra, sin navegador
  portal.test.mjs        de unidad, con Node: lo que cada bloque del portal decide (barra, tarjetas de hoy, avisos, mudanza, al instante)
  primera_pantalla.cjs   el sitio ya cambiado, con Chrome en tamaño de celular y de computadora: las cinco mejoras, una por una

Correr las de unidad (desde herramientas/primera-pantalla):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  node --test pruebas/*.test.mjs
La de navegador:
  node pruebas/primera_pantalla.cjs [--solo cabecera|moverse|portada|mudanza|instante]
"""
import os
import sys

# «comun» (parches, sitio) y «pasos.cierre» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
