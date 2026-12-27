"""En qué tiendas se vende cada producto.

Cada producto tiene un giro (qué clase de cosa es) y, casi siempre, una tierra. La regla, en orden:

 1. Lo de una tierra se vende en las tiendas de esa tierra que llevan su giro.
 2. Si en su tierra nadie lo lleva, va a la «casa» de su giro: la tienda de Mitopía que se dedica a eso (los juguetes
    tienen dos). Hay giros cuya casa es el puesto de artesanías de su propia tierra.
 3. Lo que es de todas las tierras se vende en las tiendas que tienen su giro entre sus «comunes»; si no hay, se trata
    como del Centro.
 4. Lo legendario sigue las mismas reglas (una espada de leyenda va a la forja), pero lo que solo cabría en un puesto de
    artesanías lo trae la caravana de Kiko.
 5. Las piezas del cuarto van a la tienda de su familia y, si no tiene, al puesto de su tierra. Unas pocas tienen la suya.
 6. Una tienda puede llevar «también» algo que no es de su giro (el Museo de gelatina, las gomitas).

Nada se adivina: un producto que las tablas no reconocen detiene el reparto.
"""
import re
from dataclasses import dataclass

from reglas.catalogo import ACCESORIO, COMIDA, PIEZA, PINCEL, Clave, Producto

CENTRO = 'isla'
EN_SU_PUESTO = 'puesto'                               # la casa de los giros que se quedan en su tierra
GIRO_DE_PINCEL, GIRO_DE_PIEZA = 'pincel', 'cuarto'
# Por qué una tienda vende un producto (ver las reglas de arriba, en el mismo orden).
DE_SU_TIERRA, EN_LA_CASA, DEL_PUESTO, DE_TODAS, DE_LEYENDA, DE_SU_FAMILIA, POR_SER_ELLA, TAMBIEN = (
    'tierra', 'casa', 'puesto', 'comun', 'leyenda', 'familia', 'pieza', 'tambien')
Motivos = dict[str, str]                              # {tienda: por qué lo vende}
_CLASE_DE_GIROS = {COMIDA: 'comida', ACCESORIO: 'accesorio', PINCEL: 'pincel', PIEZA: 'pieza'}


class SinLugar(Exception):
    """Hay productos que las tablas no saben dónde poner."""

    def __init__(self, cosas: list[str]):
        super().__init__('sin tienda: ' + ', '.join(cosas))
        self.cosas = cosas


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
        self._motivos: dict[Clave, Motivos] = {}
        self._reglas = [(giro, re.compile(r'(?:%s)(?!\w)' % nombres)) for giro, nombres in tablas.accesorios['reglas']]
        self._caravana = [tienda['clave'] for tienda in tablas.tiendas if tienda.get('caravana')]
        sin_lugar = []
        for producto in productos:
            ficha = self._clasifica(producto)
            if self._es_premio(producto):
                self.premios.append(producto.clave)
                if ficha:
                    self._fichas[producto.clave] = ficha
                continue
            motivos = self._tiendas_para(producto, ficha) if ficha else {}
            if not motivos:
                sin_lugar.append('%s (%s)' % (producto.nombre, producto.id))
                continue
            self._fichas[producto.clave] = ficha
            self._motivos[producto.clave] = motivos
        if sin_lugar:
            raise SinLugar(sin_lugar)

    # ---- lo que se pregunta ----

    def tiendas_de(self, clave: Clave) -> list[str]:
        """Claves de las tiendas que venden el producto, en el orden de la tabla. Un premio no tiene."""
        return list(self._motivos.get(clave, ()))

    def motivo_de(self, clave: Clave, tienda: str) -> str:
        """Por qué esa tienda lo vende: ``tierra``, ``casa``, ``puesto``, ``comun``, ``leyenda``, ``familia``, ``pieza`` o ``tambien``."""
        return self._motivos[clave][tienda]

    def giro_de(self, clave: Clave) -> str:
        """Qué clase de cosa es; vacío solo en los premios que las tablas no reconocen."""
        return self._fichas[clave].giro if clave in self._fichas else ''

    def tierras_de(self, clave: Clave) -> tuple[str, ...]:
        """Las tierras del producto; vacío si es de todas."""
        return self._fichas[clave].tierras

    def es_de_leyenda(self, clave: Clave) -> bool:
        return self._fichas[clave].de_leyenda

    def surtido(self, tienda: str) -> list[Producto]:
        """Lo que vende una tienda, del más barato al más caro."""
        suyos = [self.productos[clave] for clave, motivos in self._motivos.items() if tienda in motivos]
        return sorted(suyos, key=lambda producto: (producto.precio, producto.nombre))

    def vacias(self) -> list[str]:
        """Tiendas que se quedan sin nada que vender."""
        con_algo = {tienda for motivos in self._motivos.values() for tienda in motivos}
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

    def _tiendas_para(self, producto: Producto, ficha: _Ficha) -> Motivos:
        """Las tiendas del producto y su motivo, en el orden de la tabla, con las que lo llevan «también»."""
        motivos = self._de_las_piezas(producto) if producto.tipo == PIEZA else self._reparte(producto.tipo, ficha)
        escrito = ':'.join(producto.clave)
        for tienda in self.tablas.tiendas:
            if escrito in tienda.get('tambien', ()):
                motivos.setdefault(tienda['clave'], TAMBIEN)
        return {tienda['clave']: motivos[tienda['clave']] for tienda in self.tablas.tiendas if tienda['clave'] in motivos}

    def _de_las_piezas(self, pieza: Producto) -> Motivos:
        muebles = self.tablas.muebles
        if pieza.id in muebles['piezas']:
            return {muebles['piezas'][pieza.id][0]: POR_SER_ELLA}
        if pieza.familia in muebles['familias']:
            return {muebles['familias'][pieza.familia]: DE_SU_FAMILIA}
        return {clave: DEL_PUESTO for tierra in pieza.tierras for clave in self._puesto_de(tierra)}

    def _reparte(self, tipo: str, ficha: _Ficha) -> Motivos:
        if ficha.tierras:
            return {clave: motivo for tierra in ficha.tierras for clave, motivo in self._en_la_tierra(tipo, ficha, tierra).items()}
        con_el_giro = {tienda['clave']: DE_TODAS for tienda in self.tablas.tiendas if ficha.giro in tienda['comunes']}
        return con_el_giro or self._en_la_tierra(tipo, ficha, CENTRO)

    def _en_la_tierra(self, tipo: str, ficha: _Ficha, tierra: str) -> Motivos:
        """Quién vende ese giro de esa tierra: sus tiendas, la casa del giro, su puesto o (lo legendario) la caravana."""
        con_el_giro = {tienda['clave']: DE_SU_TIERRA for tienda in self.tablas.tiendas
                       if tienda['tierra'] == tierra and ficha.giro in tienda['propios']}
        if con_el_giro:
            return con_el_giro
        casas = self.tablas.giros[_CLASE_DE_GIROS[tipo]][ficha.giro]['casa']
        if EN_SU_PUESTO not in casas:
            return dict.fromkeys(casas, EN_LA_CASA)
        return dict.fromkeys(self._caravana, DE_LEYENDA) if ficha.de_leyenda else dict.fromkeys(self._puesto_de(tierra), DEL_PUESTO)

    def _puesto_de(self, tierra: str) -> list[str]:
        return [tienda['clave'] for tienda in self.tablas.tiendas if tienda['tierra'] == tierra and tienda.get('puesto')]
