"""Los juegos 3D traen la Escalada del Gran Árbol.

Compila ``herramientas/juegos3d`` y reemplaza la carpeta ``juegos3d/`` del sitio. Es el paso compartido
``pasos/juegos3d.py`` (herramientas/paquetes); ahí se explica qué necesita. Cómo está hecha la Escalada dentro del
motor (las metas de cada piso, la versión relámpago de los juegos y quién los encadena) está en
``herramientas/juegos3d`` (``src/escalada/`` y su LEEME.md, sección «La Escalada del Gran Árbol»).
"""
from pasos.juegos3d import configura, ejecuta  # noqa: F401  (aplica.py los busca en este módulo)
