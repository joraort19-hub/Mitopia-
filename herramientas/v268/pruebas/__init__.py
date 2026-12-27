"""Pruebas de la v26.8.

  prueba_medidor.py           de unidad: los cambios del paso «medidor» sobre textos de muestra y sobre el sitio ya armado
  prueba_version.py           de unidad: la noticia y la versión
  medidor_portal.test.mjs     de unidad, con Node: las cuentas del medidor ($medidorCuentas) y que el juego anuncie lo que el portal paga
  medidor.cjs                 en navegador, sobre el sitio ya armado: el medidor a la vista y cobrando, en computadora y en celular

Lo que el juego anuncia en su tarjeta final se prueba en herramientas/juegos3d/prueba (medidor.test.mjs).

Correr las de unidad (desde herramientas/v268):
  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  node --test pruebas/*.test.mjs
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
