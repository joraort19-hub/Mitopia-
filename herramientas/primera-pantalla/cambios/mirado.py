"""Lo que el portal anota con solo mirar una página, y por qué no cuenta como avance.

La portada recuerda la última Aventura abierta y la mudanza hasta qué paso ya se festejó. Las dos cosas se anotan
al abrir una página, sin que nadie juegue. Si contaran como un cambio de la partida, mirar páginas en un aparato
subiría la partida a la nube y le ganaría a lo que se jugó en otro aparato y todavía no subía. Por eso:

1. El portal, bloque ``lo-mirado`` (portal/src/cuenta/progreso.js): ``$loMirado(partida)``, el único lugar de la partida
   donde se anota algo con solo mirar (``clasico.mirado``).
2. en-linea.js: la huella con la que la nube compara partidas deja fuera ``clasico.mirado``, como ya dejaba fuera
   las visitas. Lo mirado viaja con la partida en la siguiente subida de verdad.

Este módulo no es un paso: lo usan los pasos que anotan algo ahí (``portada`` y ``mudanza``).

Lo del portal se escribe en ``herramientas/portal/src``; este paso deja lo demás del sitio.
"""
from comun import parches
from comun.sitio import Sitio

LA_NUBE = 'en-linea.js'

CAMBIOS_EN_LA_NUBE: tuple[parches.Cambio, ...] = (
    ('lo mirado queda fuera de la huella con la que la nube compara partidas',
     'if (c.clasico) { delete c.clasico.visitas;',
     'if (c.clasico) { delete c.clasico.mirado; delete c.clasico.visitas;'),
)


def cambia_la_nube(nube: str) -> str:
    return parches.aplica_cambios(nube, CAMBIOS_EN_LA_NUBE)


def pon(sitio: Sitio) -> None:
    """Deja en el sitio ``$loMirado`` y su regla en la nube. Repetirlo no cambia nada."""
    sitio.cambia(LA_NUBE, cambia_la_nube)
