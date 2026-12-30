"""Pruebas de los sucesos sorpresa y de los mapas despejados (v30.2).

  prueba_pasos.py       de unidad: los pasos de la herramienta y que el sitio de esta rama los tenga aplicados
  datos.test.mjs        de unidad, con Node: cada suceso, su dibujo, lo que da y a dónde manda
  reparte.test.mjs      de unidad, con Node: cuál sigue, cada cuánto y sin repetir
  sorpresa.cjs          en el navegador: que salgan solos, se recojan, esperen su turno y se puedan apagar
  todas.cjs             en el navegador: las tarjetas de todos los sucesos, una por una (``--capturas carpeta``)
  despejado.cjs         en el navegador: que ninguna ilustración tenga algo encima, en todo el sitio (``--parte i/n``)

Lo del portal se prueba en ``herramientas/portal/prueba`` (``por-aqui.test.mjs`` y ``sucesos.test.mjs``).
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
