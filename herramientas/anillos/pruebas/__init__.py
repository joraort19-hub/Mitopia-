"""Pruebas de los Anillos del Gran Árbol (v29.2).

  prueba_textos.py      de unidad: que el revisor de los textos detecte cada cosa que se puede romper
  prueba_pasos.py       de unidad: los pasos de la herramienta y que el sitio de esta rama los tenga aplicados
  reglas.test.mjs       de unidad, con Node: qué abre y cuándo, los premios, las letras y los rumores
  vida.test.mjs         de unidad, con Node: lo que pasa a cada hora, la escritura de ramas y los anillos del tronco
  investigacion.cjs     el gran misterio de principio a fin (``--capitulos c1,c2`` para jugar una parte)
  leyendas.cjs          las diez leyendas y las frases en ramas
  rumores.cjs           lo que se cuenta debajo de los nueve mapas y cómo se aclara cada rumor
  pagina.cjs            el tronco, las pestañas, la noche, sin cuenta y «Ahora mismo»

Lo que corre en cada cierre (``paquetes/pasos/anillos.py``) se prueba en ``paquetes/pruebas/prueba_anillos.py``.

Correr las de unidad (desde herramientas/anillos):

  python3 -m unittest discover -s pruebas -t . -p "prueba_*.py"
  node --test pruebas/*.test.mjs
"""
import os
import sys

# «comun» (parches, sitio) y «pasos» son de herramientas/paquetes, igual que para aplica.py.
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'paquetes'))
