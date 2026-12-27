"""Los juegos 3D traen los niveles de Aventura.

Compila ``herramientas/juegos3d`` y reemplaza la carpeta ``juegos3d/`` del sitio. Es el paso compartido
``pasos/juegos3d.py`` (herramientas/paquetes); ahí se explica qué necesita. Cómo están hechos los niveles dentro
del motor (las pistas fijas, las estrellas y el duelo con el guardián) está en ``herramientas/juegos3d``
(``src/aventura/`` y su LEEME.md, sección «Aventuras por tierra»).
"""
from pasos.juegos3d import configura, ejecuta  # noqa: F401  (aplica.py los busca en este módulo)
