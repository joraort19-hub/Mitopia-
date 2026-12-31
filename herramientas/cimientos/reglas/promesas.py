"""Las tres promesas de la Carta, dichas de forma que una máquina pueda ver si se rompen.

 partida  ningún SQL borra cuentas ni partidas más que de una en una: la de quien lo pide o la que rompió el Reglamento
 dinero   nada en el sitio cobra ni se conecta con una cartera digital
 objetos  todo lo que se ha vendido sigue en el catálogo o, si se fue, el portal sabe devolver lo que costó

Y lo que la Carta promete de sí misma: un cambio se anuncia con lo que dice y lo que va a decir, y se hace el día anunciado.

Que cada objeto tenga una función lo cuida el revisor de coherencia (``herramientas/surtido``), que corre en el mismo cierre.
Cada regla recibe el contenido de los archivos, no los busca, y devuelve lo que falla con cómo se arregla.
"""
import re
from collections.abc import Mapping, Set
from datetime import date
from typing import NamedTuple

from comun.productos import ACCESORIO, Clave

PARTIDA, DINERO, OBJETOS = 'tu partida no se borra', 'ni NFT ni venta de Mitopuntos', 'ningún objeto pierde su función'
AVISO = 'un cambio de la Carta se avisa antes'

# Donde vive una cuenta con lo suyo. De la suspensión de una cuenta o de sus copias viejas no depende la partida.
_TABLAS_DE_LA_PARTIDA = r'(?:public\.)?(?:perfiles|partidas)|auth\.users'
_BORRADO = re.compile(r'\b(?:delete\s+from(?:\s+only)?|truncate(?:\s+table)?|drop\s+table(?:\s+if\s+exists)?)\s+(?:%s)\b[^;]*' % _TABLAS_DE_LA_PARTIDA, re.I)
_DE_UNA_SOLA = re.compile(r'^delete\s+from\s+\S+\s+where\s+(?:id|jugador)\s*=\s*p_\w+\s*$', re.I)
_COMENTARIO_DE_SQL = re.compile(r'--[^\n]*|/\*.*?\*/', re.S)

_CON_QUE_SE_COBRA = re.compile(
    r'\b(?:paypal|stripe|mercado ?pago|conekta|openpay|clip\.mx|braintree|adyen|PaymentRequest|apple ?pay|google ?pay'
    r'|web3|ethereum|metamask|walletconnect|blockchain|solana|opensea)\b', re.I)


class Falla(NamedTuple):
    promesa: str
    donde: str
    que: str                                          # qué la rompe y cómo se arregla


def borran_partidas(sql: Mapping[str, str]) -> list[Falla]:
    """Los borrados de cuentas o partidas que no son de una sola."""
    return [Falla(PARTIDA, archivo, 'borra más de una cuenta o partida: «%s»' % ' '.join(borrado.group().split()))
            for archivo, texto in sql.items() for borrado in _BORRADO.finditer(_COMENTARIO_DE_SQL.sub('', texto))
            if not _DE_UNA_SOLA.match(borrado.group())]


def cobran(archivos: Mapping[str, str]) -> list[Falla]:
    """Los archivos del sitio que nombran una forma de pago o una cartera digital."""
    return [Falla(DINERO, archivo, 'nombra una forma de cobrar o una cartera digital: «%s»' % nombre)
            for archivo, texto in archivos.items() for nombre in sorted(set(_CON_QUE_SE_COBRA.findall(texto)))]


def desaparecidos(vendidos: Set[Clave], en_el_catalogo: Set[Clave], con_devolucion: Set[str]) -> list[Falla]:
    """Lo que se vendió, ya no está y nadie devuelve. Hoy el portal solo sabe devolver accesorios."""
    return [Falla(OBJETOS, id_, 'ya no está en el catálogo y a quien lo tenía no se le devuelve lo que costó: %s' % (
                'anota su precio en portal/src/datos/objetos-retirados.json' if tipo == ACCESORIO else
                'enseña a portal/src/partida/retirados.js a devolver también esta clase de cosa'))
            for tipo, id_ in sorted(vendidos - en_el_catalogo) if not (tipo == ACCESORIO and id_ in con_devolucion)]


def sin_anotar(vendidos: Set[Clave], en_el_catalogo: Set[Clave]) -> list[Falla]:
    """Lo nuevo que todavía no está en la lista de lo vendido: sin anotarlo, nadie notaría que un día desaparece."""
    nuevos = sorted(id_ for _, id_ in en_el_catalogo - vendidos)
    return [Falla(OBJETOS, ', '.join(nuevos), 'no está en datos/vendidos.json: corre el paso «inventario»')] if nuevos else []


def mal_anunciado(cambio: Mapping[str, str] | None, carta: str, hoy: date) -> list[Falla]:
    """El cambio que la portada anuncia y no cita bien a la Carta, o cuyo día ya llegó sin hacerse."""
    if not cambio:
        return []
    if cambio['antes'] not in carta:
        return [Falla(AVISO, 'datos/carta.json', 'anuncia que cambia «%s», y la Carta no dice eso' % cambio['antes'])]
    if date.fromisoformat(cambio['desde']) <= hoy:
        return [Falla(AVISO, 'datos/carta.json', 'ya llegó el %s: haz el cambio como dice «La Carta» en herramientas/cimientos/LEEME.md' % cambio['desde'])]
    return []
