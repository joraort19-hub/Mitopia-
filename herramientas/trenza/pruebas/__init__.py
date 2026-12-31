"""Pruebas de la Trenza de Mitopía (v31.0).

  prueba_textos.py      de unidad: que el revisor de la historia detecte cada cosa que se puede romper
  prueba_pasos.py       de unidad: los pasos de la herramienta y que el sitio de esta rama los tenga aplicados
  reglas.test.mjs       de unidad, con Node: cómo se abre, se aprieta y se premia; las memorias y los cabos de cada día
  trenza.cjs            la página, jugada de principio a fin en computadora y en celular
  en-el-sitio.cjs       lo que pone en los lugares, en el Códice y en las Diarias, y el primer nudo de visita
  trenza_servidor.py    los tres títulos en el servidor (pide un Postgres local)

Correr las de unidad (desde herramientas/trenza):

  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  node --test pruebas/*.test.mjs
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
