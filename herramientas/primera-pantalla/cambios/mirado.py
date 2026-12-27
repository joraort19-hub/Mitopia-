"""Lo que el portal anota con solo mirar una página, y por qué no cuenta como avance.

La portada recuerda la última Aventura abierta y la mudanza hasta qué paso ya se festejó. Las dos cosas se anotan
al abrir una página, sin que nadie juegue. Si contaran como un cambio de la partida, mirar páginas en un aparato
subiría la partida a la nube y le ganaría a lo que se jugó en otro aparato y todavía no subía. Por eso:

1. portal.js, bloque ``lo-mirado`` (recursos/mirado.portal.js): ``$loMirado(partida)``, el único lugar de la partida
   donde se anota algo con solo mirar (``clasico.mirado``).
2. en-linea.js: la huella con la que la nube compara partidas deja fuera ``clasico.mirado``, como ya dejaba fuera
   las visitas. Lo mirado viaja con la partida en la siguiente subida de verdad.

Este módulo no es un paso: lo usan los pasos que anotan algo ahí (``portada`` y ``mudanza``).
"""
from comun import parches
from comun.sitio import Sitio

from cambios import ANCLA_EN_EL_PORTAL, recurso

BLOQUE = 'lo-mirado'
LA_NUBE = 'en-linea.js'

CAMBIOS_EN_LA_NUBE: tuple[parches.Cambio, ...] = (
    ('lo mirado queda fuera de la huella con la que la nube compara partidas',
     'if (c.clasico) { delete c.clasico.visitas;',
     'if (c.clasico) { delete c.clasico.mirado; delete c.clasico.visitas;'),
)


def cambia_el_portal(portal: str) -> str:
    return parches.pon_bloque_antes(portal, ANCLA_EN_EL_PORTAL, BLOQUE, recurso('mirado.portal.js'))


def cambia_la_nube(nube: str) -> str:
    return parches.aplica_cambios(nube, CAMBIOS_EN_LA_NUBE)


def pon(sitio: Sitio) -> None:
    """Deja en el sitio ``$loMirado`` y su regla en la nube. Repetirlo no cambia nada."""
    sitio.cambia('portal.js', cambia_el_portal)
    sitio.cambia(LA_NUBE, cambia_la_nube)
