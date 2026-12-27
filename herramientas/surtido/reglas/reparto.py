"""En qué tiendas se vende cada producto.

Cada producto tiene un giro (qué clase de cosa es) y, casi siempre, una tierra. La regla, en orden:

 1. Lo de una tierra se vende en las tiendas de esa tierra que llevan su giro.
 2. Si en su tierra nadie lo lleva, va a la «casa» de su giro: la tienda de Mitopía que se dedica a eso. Hay giros
    cuya casa es el puesto de artesanías de su propia tierra.
 3. Lo que es de todas las tierras se vende en las tiendas que tienen su giro entre sus «comunes»; si no hay, se trata
    como del Centro.
 4. Lo legendario sigue las mismas reglas (una espada de leyenda va a la forja), pero lo que solo cabría en un puesto de
    artesanías lo trae la caravana de Kiko.
 5. Las piezas del cuarto van a la tienda de su familia y, si no tiene, al puesto de su tierra.
 6. Una tienda puede llevar «también» algo que no es de su giro (el Museo de gelatina, las gomitas).

Nada se adivina: un producto que las tablas no reconocen detiene el reparto.
"""
import re
from dataclasses import dataclass

from reglas.catalogo import ACCESORIO, COMIDA, PIEZA, PINCEL, Clave, Producto

CENTRO = 'isla'
EN_SU_PUESTO = 'puesto'                               # la casa de los giros que se quedan en su tierra
GIRO_DE_PINCEL, GIRO_DE_PIEZA = 'pincel', 'cuarto'
_CLASE_DE_GIROS = {COMIDA: 'comida', ACCESORIO: 'accesorio', PINCEL: 'pincel', PIEZA: 'pieza'}


class SinLugar(Exception):
    """Hay productos que las tablas no saben dónde poner."""


@dataclass(frozen=True)
class Tablas:
    """El contenido de ``datos/``: tiendas, giros y cómo se reconoce cada clase de producto."""
    tiendas: list[dict]
    giros: dict
    accesorios: dict
    comidas: dict
    pinceles: dict
    muebles: dict


def tablas_de(dato) -> Tablas:
    """Las tablas de una carpeta de datos. ``dato(nombre)`` lee ``datos/<nombre>.json``."""
    return Tablas(dato('tiendas')['tiendas'], *(dato(nombre) for nombre in ('giros', 'accesorios', 'comidas', 'pinceles', 'muebles')))


@dataclass(frozen=True)
class _Ficha:
    giro: str
    tierras: tuple[str, ...]
    de_leyenda: bool = False


class Reparto:
    """El surtido de todas las tiendas. Se calcula al crearlo; lanza ``SinLugar`` con todo lo que no supo repartir."""

    def __init__(self, productos: list[Producto], tablas: Tablas):
        self.tablas = tablas
        self.productos = {producto.clave: producto for producto in productos}
        self.premios: list[Clave] = []                # lo que se gana y no se vende
        self._fichas: dict[Clave, _Ficha] = {}
        self._tiendas_de: dict[Clave, list[str]] = {}
        self._reglas = [(giro, re.compile(r'(?:%s)(?!\w)' % nombres)) for giro, nombres in tablas.accesorios['reglas']]
        self._caravana = [tienda['clave'] for tienda in tablas.tiendas if tienda.get('caravana')]
        sin_lugar = []
        for producto in productos:
            if self._es_premio(producto):
                self.premios.append(producto.clave)
                continue
            ficha = self._clasifica(producto)
            tiendas = self._tiendas_para(producto, ficha) if ficha else []
            if not tiendas:
                sin_lugar.append('%s (%s)' % (producto.nombre, producto.id))
                continue
            self._fichas[producto.clave] = ficha
            self._tiendas_de[producto.clave] = tiendas
        if sin_lugar:
            raise SinLugar('sin tienda: ' + ', '.join(sin_lugar))

    # ---- lo que se pregunta ----

    def tiendas_de(self, clave: Clave) -> list[str]:
        """Claves de las tiendas que venden el producto, en el orden de la tabla. Un premio no tiene."""
        return self._tiendas_de.get(clave, [])

    def giro_de(self, clave: Clave) -> str:
        return self._fichas[clave].giro

    def tierras_de(self, clave: Clave) -> tuple[str, ...]:
        """Las tierras del producto; vacío si es de todas."""
        return self._fichas[clave].tierras

    def es_de_leyenda(self, clave: Clave) -> bool:
        return self._fichas[clave].de_leyenda

    def surtido(self, tienda: str) -> list[Producto]:
        """Lo que vende una tienda, del más barato al más caro."""
        suyos = [self.productos[clave] for clave, tiendas in self._tiendas_de.items() if tienda in tiendas]
        return sorted(suyos, key=lambda producto: (producto.precio, producto.nombre))

    def vacias(self) -> list[str]:
        """Tiendas que se quedan sin nada que vender."""
        con_algo = {tienda for tiendas in self._tiendas_de.values() for tienda in tiendas}
        return [tienda['clave'] for tienda in self.tablas.tiendas if tienda['clave'] not in con_algo]

    # ---- cómo se decide ----

    def _es_premio(self, producto: Producto) -> bool:
        if producto.tipo == COMIDA:
            return re.match(self.tablas.comidas['no_se_venden'], producto.id) is not None
        return producto.tipo == ACCESORIO and producto.fuente in self.tablas.accesorios['premios']

    def _clasifica(self, producto: Producto) -> _Ficha | None:
        if producto.tipo == PINCEL:
            tierra = self.tablas.pinceles['tierra'].get(producto.id)
            return _Ficha(GIRO_DE_PINCEL, (tierra,) if tierra else ())
        if producto.tipo == COMIDA:
            giro, tierra = self.tablas.comidas['se_venden'].get(producto.id, (None, ''))
            return _Ficha(giro, (tierra,) if tierra else ()) if giro else None
        if producto.tipo == PIEZA:
            return _Ficha(GIRO_DE_PIEZA, producto.tierras)
        for giro, nombres in self._reglas:
            if nombres.match(producto.nombre):
                return _Ficha(giro, producto.tierras, producto.fuente in self.tablas.accesorios['de_leyenda'])
        return None

    def _tiendas_para(self, producto: Producto, ficha: _Ficha) -> list[str]:
        """Las tiendas del producto, en el orden de la tabla, con las que lo llevan «también»."""
        elegidas = self._de_las_piezas(producto) if producto.tipo == PIEZA else self._reparte(producto.tipo, ficha)
        escrito = ':'.join(producto.clave)
        return [tienda['clave'] for tienda in self.tablas.tiendas
                if tienda['clave'] in elegidas or escrito in tienda.get('tambien', ())]

    def _de_las_piezas(self, pieza: Producto) -> set[str]:
        muebles = self.tablas.muebles
        tienda = muebles['piezas'].get(pieza.id) or muebles['familias'].get(pieza.familia)
        return {tienda} if tienda else {clave for tierra in pieza.tierras for clave in self._puesto_de(tierra)}

    def _reparte(self, tipo: str, ficha: _Ficha) -> set[str]:
        if ficha.tierras:
            return {clave for tierra in ficha.tierras for clave in self._en_la_tierra(tipo, ficha, tierra)}
        con_el_giro = {tienda['clave'] for tienda in self.tablas.tiendas if ficha.giro in tienda['comunes']}
        return con_el_giro or set(self._en_la_tierra(tipo, ficha, CENTRO))

    def _en_la_tierra(self, tipo: str, ficha: _Ficha, tierra: str) -> list[str]:
        """Quién vende ese giro de esa tierra: sus tiendas, la casa del giro, su puesto o (lo legendario) la caravana."""
        con_el_giro = [tienda['clave'] for tienda in self.tablas.tiendas
                       if tienda['tierra'] == tierra and ficha.giro in tienda['propios']]
        if con_el_giro:
            return con_el_giro
        casa = self.tablas.giros[_CLASE_DE_GIROS[tipo]][ficha.giro]['casa']
        if casa != EN_SU_PUESTO:
            return [casa]
        return self._caravana if ficha.de_leyenda else self._puesto_de(tierra)

    def _puesto_de(self, tierra: str) -> list[str]:
        return [tienda['clave'] for tienda in self.tablas.tiendas if tienda['tierra'] == tierra and tienda.get('puesto')]
