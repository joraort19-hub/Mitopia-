"""Pruebas de los acabados.

  prueba_pasos.py     los pasos dejan lo que está publicado, se pueden repetir y no regresa nada de lo jubilado
  compra.cjs          en navegador: confirmar y comprar en siete tiendas; el objeto en grande, sin marco, y la ventana entera
  tarjetas.cjs        en navegador: las tarjetas de objetos, en sus tres vistas (cómoda, compacta y lista), de día y de noche
  ventanas.cjs        en navegador: cada ventana del sitio cabe en la pantalla, con su X a la vista y sus botones
  paginas.cjs         en navegador: lo que estaba encimado, cortado o vacío en cada página

Correrlas (desde herramientas/acabados):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  NODE_PATH=/opt/node-tools/node_modules node pruebas/compra.cjs [--parte 1/2]
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
