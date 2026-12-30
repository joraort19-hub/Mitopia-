"""Fuera los estilos de lo que iba encima de los mapas y de los lugares.

Sobre un mapa o un lugar solo va su ilustración: ni personajes, ni letreros, ni nada que flote para recogerse. Lo que se hacía
tocando esas figuras vive debajo del mapa, en «Hoy por aquí» (herramientas/portal/src/mundo/por-aqui.js).

Quita las clases jubiladas de las hojas del sitio y también de las carpetas de donde salieron: así, volver a correr uno de sus
pasos no las regresa.
"""
import os

from comun.estilos import sin_animaciones, sin_clases
from comun.sitio import Sitio

from cambios import CARPETA, sin_opciones

configura = sin_opciones

JUBILADAS = (
    # Los mapas de siempre: marcas, chispas, niebla, barco, aves, nubes y adornos de fiesta.
    'marca', 'etq', 'sil', 'chispa', 'niebla', 'barco', 'ave', 'barquito', 'estado-t', 'nube-i', 'fiesta-esc', 'huevo',
    'huella-clima', 'nieve-s', 'hojas-s', 'fe-picado', 'fe-faroles', 'fe-ofrenda', 'fe-nieve', 'fe-luces',
    # El mapa del Centro.
    'copa-est', 'humo', 'fruto', 'rincon', 'animalito', 'habitante', 'mi-cria', 'puesto', 'rot-isla', 'hojas-pp', 'mir-islas', 'equis',
    # Lo que flotaba sobre los mapas.
    'vida238', 'nube238', 'p238', 'rayos-luz238', 'marco238', 'd-hoja', 'd-copo', 'd-chispa', 'd-burbuja', 'd-petalo', 'd-brillo', 'd-grano',
    # Viajeros, personajes, secretos, noches, pociones y Copa.
    'vis240', 'florece240', 'brillo237', 'secreto-hallado', 'estrella240', 'deseo-cumplido', 'con-antifaz', 'pj-mapa', 'agua-mapa',
    'copa-en-el-mapa',
    # La ventana y la vitrina que iban sobre el dibujo de cada tienda.
    'ventana', 'vitrina-dia',
)

# Sus movimientos: estaban en una hoja y se usaban en otra, o se elegían con una variable.
ANIMACIONES = ('n238', 'c238', 's238', 'f238', 'l238', 'isla-humo', 'isla-fruto', 'isla-chispa', 'isla-brinca', 'isla-anda')

HOJAS = ('portal.[0-9a-f]*.css', 'nuevo.*.css')
FUENTES = ('viajeros/recursos/personajes.css', 'pociones/recursos/en-todas.css', 'copa/recursos/en-todas.css',
           'ilustrador/recursos/detalles.css', 'ilustraciones/recursos/mundo.css', 'primera-pantalla/recursos/instante.css')

# Los títulos y las notas de lo que se quedó sin reglas.
SOBRAN = (
    ' /* al dedo le toca un poco más que la figura, sin llegar a los letreros */\n',
    '@media(max-width:700px){ /* en un mapa chico, el globo con su nombre taparía los letreros: basta una señal en su hombro */\n}\n',
    '/* El brillo de los secretos en los mapas, y el secreto que se asoma donde brillaba. */\n\n',
    '/* La estrella fugaz de las noches especiales sube dejando su estela, y el deseo se cumple a la vista. */\n\n',
    '/* --- 15, 16 · mapa: niebla y viaje --- */\n',
    '/* --- 168, 175, 178 · vida en la escena y en la isla --- */\n',
    '/* visitantes en los mapas */\n',
    '/* Lo que flota sobre los mapas: --l es el lado de cada dibujo; el tamaño de cada uno varía con --e (mapas.js). */\n',
    '''/* La nieve, las burbujas y las nubes de los mapas (v23.8) avanzaban cambiando `top`, `bottom` y `left`, y el navegador
   volvía a acomodar la página en cada cuadro. Ahora que el mapa sale en la primera pantalla del celular, hacen el
   mismo recorrido con `transform`: de -6 % a 106 % del alto (112cqh) y de -30 % a 110 % del ancho (140cqw) del mapa.
   Un navegador que no conozca esas medidas se queda con la animación de antes. */\n''',
)


def despeja(hoja: str) -> str:
    """La hoja sin las clases jubiladas ni lo que quedó suelto."""
    hoja = sin_animaciones(sin_clases(hoja, JUBILADAS), ANIMACIONES)
    for sobra in SOBRAN:
        hoja = hoja.replace(sobra, '')
    return hoja.replace('su figura en el mapa, su historia', 'su historia').replace('.isla-m{--px:0;--py:0;', '.isla-m{')


def ejecuta(opciones) -> None:
    sitio, de_origen = Sitio(opciones.sitio), Sitio(os.path.dirname(CARPETA))
    for patron in HOJAS:
        nombre = sitio.unico(patron)
        print('encimados: %s %s' % (nombre, 'despejada' if sitio.cambia(nombre, despeja) else 'ya estaba al día'))
    cambiadas = [nombre for nombre in FUENTES if de_origen.cambia(nombre, despeja)]
    print('encimados: %d hojas de origen despejadas' % len(cambiadas))
