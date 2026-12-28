"""Pruebas de los cimientos.

  prueba_promesas.py       de unidad: qué rompe cada promesa de la Carta y qué no, y que hoy el sitio las cumple
  prueba_pasos.py          los pasos «carta» y «noche» sobre una copia: dejan lo que está publicado y se pueden repetir
  carta.cjs                en navegador, celular y computadora: la Carta, sus enlaces y el Buzón
  noche_navegador.cjs      abre todas las páginas y dice qué texto no se distingue de su fondo

Correrlas (desde herramientas/cimientos):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  NODE_PATH=/opt/node-tools/node_modules node pruebas/carta.cjs [--capturas <carpeta>]
  NODE_PATH=/opt/node-tools/node_modules node pruebas/noche_navegador.cjs [--dia] [--parte 1/4]
"""
import os
import sys

# «comun» (parches, sitio, productos) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
