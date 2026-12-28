"""Los módulos de los tesoros y su bloque en el portal.

 1. Copia ``recursos/tesoros/`` a la carpeta ``tesoros/`` del sitio: un archivo por uso (maleta.js, suenos.js…),
    lo que comparten (base.js) y su hoja de estilos. Van tal cual, legibles; cada página pide solo los suyos.
 2. Pone en el portal el bloque ``tesoros`` (``portal/src/tesoros/tesoros.js``): la puerta por la que esos módulos usan
    el portal, lo que vale de más una pieza con historia y quién pide qué.
 3. Cambia en el portal lo poco que no se puede hacer desde fuera: el regreso de una expedición entrega lo que dejó
    la maleta y cuenta su relato, el portal publica cómo sumar vínculo y cuánto dura cada viaje, la mochila dice
    para qué sirven ahora los accesorios, y la página espera a que los tesoros pinten antes de mostrarse.

Se puede volver a correr: no duplica nada.

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
import os

from comun.sitio import Sitio

from cambios import CARPETA

CARPETA_EN_EL_SITIO = 'tesoros'
FUENTE_DE_LOS_MODULOS = os.path.join(CARPETA, 'recursos', CARPETA_EN_EL_SITIO)

PATRON_DEL_CATALOGO = 'datos-obj.*.js'

def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _los_modulos() -> dict[str, str]:
    """Lo que va en la carpeta del sitio: { nombre del archivo: contenido }."""
    modulos = {}
    for nombre in sorted(os.listdir(FUENTE_DE_LOS_MODULOS)):
        with open(os.path.join(FUENTE_DE_LOS_MODULOS, nombre), encoding='utf-8') as fuente:
            modulos[nombre] = fuente.read()
    return modulos


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.carpeta(CARPETA_EN_EL_SITIO)
    cambiados = [archivo for archivo, contenido in _los_modulos().items() if sitio.escribe(CARPETA_EN_EL_SITIO + '/' + archivo, contenido)]
    print('modulos: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
