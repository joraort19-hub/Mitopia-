"""Piezas compartidas por los pasos que integran los paquetes de ilustraciones a Mitopía.

Cada módulo hace una sola cosa y no depende de los pasos:

- ``texto``     comparar nombres sin acentos ni signos y formar claves.
- ``fichas``    leer las listas (CSV) de los paquetes y cruzar cada archivo entregado con su ficha.
- ``imagenes``  abrir, limpiar y exportar ilustraciones en los tamaños que usa el sitio.
- ``atuendos``  dónde se dibuja cada accesorio sobre la criatura.
- ``parches``   cambiar archivos del sitio de forma segura y repetible.
- ``sitio``     leer y escribir archivos del sitio, y encontrar los que llevan huella en el nombre.
- ``fechas``    decir una fecha y una hora como se dicen en todo el sitio.
- ``productos`` lo que se vende en Mitopía, leído de los datos que usan el sitio y el portal.
- ``lugares``   el nombre de una tierra con la preposición y el artículo que le tocan.
- ``datos``     leer los datos (``datos/``) y los recursos (``recursos/``) de la integración.
"""
