"""Los módulos de los tesoros y su bloque en portal.js.

 1. Copia ``recursos/tesoros/`` a la carpeta ``tesoros/`` del sitio: un archivo por uso (maleta.js, suenos.js…),
    lo que comparten (base.js) y su hoja de estilos. Van tal cual, legibles; cada página pide solo los suyos.
 2. Pone en portal.js el bloque ``tesoros`` (``recursos/arranque.portal.js``): la puerta por la que esos módulos usan
    el portal, lo que vale de más una pieza con historia y quién pide qué.
 3. Cambia en el portal lo poco que no se puede hacer desde fuera: el regreso de una expedición entrega lo que dejó
    la maleta y cuenta su relato, el portal publica cómo sumar vínculo y cuánto dura cada viaje, la mochila dice
    para qué sirven ahora los accesorios, y la página espera a que los tesoros pinten antes de mostrarse.

Se puede volver a correr: no duplica nada.
"""
import os

from comun import parches
from comun.sitio import Sitio

from cambios import CARPETA, recurso

CARPETA_EN_EL_SITIO = 'tesoros'
FUENTE_DE_LOS_MODULOS = os.path.join(CARPETA, 'recursos', CARPETA_EN_EL_SITIO)

BLOQUE = 'tesoros'
# El bloque va al nivel principal de portal.js, antes de la línea que pone en marcha el paisaje sonoro: así empieza
# después de que el portal pintó la página.
ANCLA_EN_EL_PORTAL = '(function(a){z.readyState==="loading"?z.addEventListener("DOMContentLoaded",a):a()})(function(){try{var paisaje=$paisaje();'
CATALOGO_EN_EL_BLOQUE = 'var CATALOGO = "datos-obj.js";'
PATRON_DEL_CATALOGO = 'datos-obj.*.js'

CAMBIOS_EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('al volver de una expedición, el Mitpet recibe el ánimo y el vínculo que le dejó su maleta',
     't.needs&&(t.needs.f=de((t.needs.f|0)+20,0,100));sumaVin(t,d[6],msg);fe(4,msg);',
     't.needs&&(t.needs.f=de((t.needs.f|0)+20,0,100));$tesorosAlVolver(t,e);sumaVin(t,d[6]+(e.vin|0),msg);fe(4,msg);'),
    ('y el aviso del regreso cuenta el relato de la maleta',
     '"Trajo: "+out.join(", ")+".","")});',
     '"Trajo: "+out.join(", ")+"."+(e.relato?" "+e.relato:""),"")});'),
    ('el portal publica cómo sumar vínculo y cuánto dura y qué da cada viaje',
     'nivelDeVinculo:function(t){return nivelVin(t.vin|0)+1}};',
     'nivelDeVinculo:function(t){return nivelVin(t.vin|0)+1},sumaVinculo:sumaVin,duraciones:DUR};'),
    ('la página se muestra cuando los tesoros ya pintaron lo suyo, para que nada brinque',
     'esp.push(h.__cat.then(function(){return new Promise(function(r){setTimeout(r,0)})}));',
     'esp.push(h.__cat.then(function(){return new Promise(function(r){setTimeout(r,0)})}));esp.push($tesorosYaPintaron);'),
    ('la mochila dice para qué sirven ahora los accesorios',
     'Son piezas de colección para comerciar: ponlas a la venta en tu tienda o cámbialas en un trueque.',
     'Son piezas de colección: van en la maleta de las expediciones, pelean en el Duelo de tesoros y despiertan en su rincón de Mitopía. '
     'También puedes venderlas en tu tienda o cambiarlas en un trueque. <a href="tesoros.html">Ver tus tesoros</a>'),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def _los_modulos() -> dict[str, str]:
    """Lo que va en la carpeta del sitio: { nombre del archivo: contenido }."""
    modulos = {}
    for nombre in sorted(os.listdir(FUENTE_DE_LOS_MODULOS)):
        with open(os.path.join(FUENTE_DE_LOS_MODULOS, nombre), encoding='utf-8') as fuente:
            modulos[nombre] = fuente.read()
    return modulos


def el_bloque(catalogo: str) -> str:
    """El bloque del portal, con el nombre que el catálogo de objetos tiene en el sitio."""
    return parches.reemplaza(recurso('arranque.portal.js'), CATALOGO_EN_EL_BLOQUE, 'var CATALOGO = "%s";' % catalogo)


def cambia_el_portal(portal: str, catalogo: str) -> str:
    portal = parches.pon_bloque_antes(portal, ANCLA_EN_EL_PORTAL, BLOQUE, el_bloque(catalogo))
    return parches.aplica_cambios(portal, CAMBIOS_EN_EL_PORTAL)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    sitio.carpeta(CARPETA_EN_EL_SITIO)
    catalogo = sitio.unico(PATRON_DEL_CATALOGO)
    cambiados = [archivo for archivo, cambio in (
        *((CARPETA_EN_EL_SITIO + '/' + nombre, sitio.escribe(CARPETA_EN_EL_SITIO + '/' + nombre, contenido))
          for nombre, contenido in _los_modulos().items()),
        ('portal.js', sitio.cambia('portal.js', lambda portal: cambia_el_portal(portal, catalogo))),
    ) if cambio]
    print('modulos: %d archivos cambiados%s' % (len(cambiados), ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
