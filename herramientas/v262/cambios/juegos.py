"""Los juegos 3D traen la regla propia de cada juego de molde.

Compila ``herramientas/juegos3d`` y reemplaza la carpeta ``juegos3d/`` del sitio. Es el paso compartido
``pasos/juegos3d.py`` (herramientas/paquetes); ahí se explica qué necesita. Cuál es la regla de cada juego y con qué
ganchos de su molde la hace está en el LEEME de ``herramientas/juegos3d``, sección «La regla propia de cada juego
de molde».
"""
from pasos.juegos3d import configura, ejecuta  # noqa: F401  (aplica.py los busca en este módulo)
