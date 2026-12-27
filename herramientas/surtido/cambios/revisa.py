"""El revisor de coherencia: impide publicar algo sin dibujo, sin uso o en una tienda que no le corresponde.

No cambia nada. Junta lo que hay en el sitio, le pasa las reglas de ``reglas/coherencia.py`` y dice qué falla y cómo se
arregla; si algo falla termina con error. El cierre de cualquier versión (``paquetes/pasos/cierre.py``) pasa por aquí
antes de escribir nada, así que ninguna se cierra con una falla.

Mira también que la tabla de las tiendas y la Biblia publicadas sean las de hoy: si alguien suma un producto al catálogo
y no vuelve a correr «reparto» y «biblia», lo dice.
"""
import json
import os
import re

from PIL import Image

from comun import catalogo as catalogo_del_sitio
from comun import parches
from comun.sitio import Sitio

from cambios import biblia as paso_biblia
from cambios import dato, reparto_de_hoy
from cambios import reparto as paso_reparto
from reglas import coherencia
from reglas.biblia import SinTexto, mapa_de, zonas
from reglas.catalogo import ACCESORIO, COMIDA, PIEZA, PINCEL
from reglas.coherencia import Dibujo, Falla, Letrero, Objeto
from reglas.reparto import CENTRO, Reparto, SinLugar

OPACO = 200                                           # desde esta opacidad (de 255), un punto del dibujo se ve
ARTE_DE_UNA_PIEZA, HOJA_DE_DIBUJOS, RETRATO = 'img/objetos/arte/%s.webp', 'img/objetos/%s-%s.webp', 'img/tenderos22/%s-retrato.webp'
FAMILIAS, EN_LA_MALETA, EN_EL_DUELO = 'tesoros/base.js', 'tesoros/maleta.js', 'tesoros/duelo.js'
LISTA_DE_PIEZAS, SITIOS_DEL_CUARTO = 'var MB243=', re.compile(r'\[[\d.,]+,"(\w+)",\d+\]')
_FAMILIA = re.compile(r"\{ clave: '(\w+)', .*?, empieza: '([^']*)' \}")


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


class Evidencia:
    """Lo que hay en el sitio, como lo piden las reglas."""

    def __init__(self, sitio: Sitio, reparto: Reparto):
        self.sitio, self.reparto = sitio, reparto
        guion = sitio.lee(sitio.unico('datos.[0-9a-f]*.js'))
        self.datos = parches.lee_tabla(guion, 'window.MDAT=')
        self.publicada = parches.lee_tabla(guion, paso_reparto.TABLA)
        self.accesorios = {fila[0]: (parte, fila) for parte, filas in catalogo_del_sitio.lee(sitio.lee(sitio.unico('catalogo.*.js')))['acc'].items() for fila in filas}
        self.portal = sitio.lee('portal.js')
        self._hojas: dict[str, Image.Image | None] = {}

    def nombres(self) -> dict[str, str]:
        return {'%s:%s' % clave: producto.nombre for clave, producto in self.reparto.productos.items()}

    def _de(self, tipo: str):
        return ((id_, producto) for (cual, id_), producto in self.reparto.productos.items() if cual == tipo)

    # ---- los dibujos ----

    def dibujos(self, lugares: dict[str, dict]) -> list[Dibujo]:
        vistos = [self._de_una_hoja(producto.nombre, tipo, '%s' % fila[-3], fila) for tipo in (COMIDA, PINCEL)
                  for id_, producto in self._de(tipo) for fila in (self.datos[tipo][id_],)]
        vistos += [self._de_una_hoja(producto.nombre, ACCESORIO, '%s-%s' % (parte, fila[-3]), fila)
                   for id_, producto in self._de(ACCESORIO) for parte, fila in (self.accesorios[id_],)]
        vistos += [Dibujo(producto.nombre, archivo, self._solidez(archivo)) for id_, producto in self._de(PIEZA) for archivo in (ARTE_DE_UNA_PIEZA % id_,)]
        for lugar in lugares.values():
            vistos += [self._entero(lugar['nombre'], archivo) for archivo in [lugar['imagen'], *lugar.get('anfitrion', ())[1:2]]]
        return vistos + [self._entero(tienda['nombre'], RETRATO % tienda['escena']) for tienda in self.publicada['tiendas'].values()
                         if tienda['escena'] and tienda['tierra'] == CENTRO]                     # «Explorar tiendas» enseña a quien atiende

    def _entero(self, cosa: str, archivo: str) -> Dibujo:
        """Una escena o un retrato: basta con que esté."""
        return Dibujo(cosa, archivo, 1 if self.sitio.existe(archivo) else None)

    def _de_una_hoja(self, cosa: str, tipo: str, cual: str, fila: list) -> Dibujo:
        hoja, (columna, renglon) = self.datos['hojas'][tipo], fila[-2:]
        archivo = HOJA_DE_DIBUJOS % (hoja['pre'], cual)
        return Dibujo(cosa, archivo, self._solidez(archivo, hoja['cols'], columna, renglon))

    def _solidez(self, archivo: str, columnas: int = 0, columna: int = 0, renglon: int = 0) -> float | None:
        """La parte de un dibujo que se ve; con ``columnas``, la de un cuadro de una hoja de dibujos."""
        if archivo not in self._hojas:
            ruta = self.sitio.ruta(archivo)
            self._hojas[archivo] = Image.open(ruta).convert('RGBA').getchannel('A') if os.path.isfile(ruta) else None
        opacidad = self._hojas[archivo]
        if opacidad is None:
            return None
        if columnas:
            lado = opacidad.width // columnas
            opacidad = opacidad.crop((columna * lado, renglon * lado, (columna + 1) * lado, (renglon + 1) * lado))
        return sum(opacidad.histogram()[OPACO:]) / (opacidad.width * opacidad.height)

    # ---- los usos ----

    def comidas(self) -> dict[str, bool]:
        return {producto.nombre: any(self.datos[COMIDA][id_][1:5]) for id_, producto in self._de(COMIDA)}

    def pinceles(self) -> dict[str, str | None]:
        return {producto.nombre: self.datos['pinc'].get(id_) for id_, producto in self._de(PINCEL)}

    def piezas(self) -> dict[str, str]:
        filas = json.JSONDecoder().raw_decode(self.portal, self.portal.index(LISTA_DE_PIEZAS) + len(LISTA_DE_PIEZAS))[0]
        return {fila[1]: fila[3] for fila in filas}

    def sitios_del_cuarto(self) -> set[str]:
        desde = self.portal.index('LUG=[[')
        return set(SITIOS_DEL_CUARTO.findall(self.portal[desde:self.portal.index(';', desde)]))

    def objetos(self) -> list[Objeto]:
        familias = [(clave, re.compile(r'(?:%s)(?![a-záéíóúñ])' % empieza if empieza else '', re.I)) for clave, empieza in _FAMILIA.findall(self.sitio.lee(FAMILIAS))]
        if not familias:
            raise parches.ParcheNoAplica('%s no trae las familias de los objetos' % FAMILIAS)
        return [Objeto(producto.nombre, self.reparto.giro_de(producto.clave), next(clave for clave, empieza in familias if empieza.match(producto.nombre)))
                for _, producto in self._de(ACCESORIO)]

    def familias_con_efecto(self) -> dict[str, set[str]]:
        return {'la maleta': self._claves_de(EN_LA_MALETA, 'EFECTOS'), 'el duelo': self._claves_de(EN_EL_DUELO, 'HABILIDADES')}

    def _claves_de(self, guion: str, tabla: str) -> set[str]:
        """Las claves de una tabla escrita a mano en un módulo: ``const EFECTOS = { alas: {…}, … };``."""
        cuerpo = re.search(r'^  const %s = \{\n(.*?)^  \};' % tabla, self.sitio.lee(guion), re.S | re.M)
        if not cuerpo:
            raise parches.ParcheNoAplica('%s no trae la tabla %s' % (guion, tabla))
        return set(re.findall(r'^    (\w+): ', cuerpo.group(1), re.M))

    # ---- los mapas y las páginas ----

    def letreros(self) -> list[Letrero]:
        return [Letrero(tierra, nombre, direccion) for tierra in self.datos['tierras'] for nombre, direccion in zonas(self.sitio.lee(mapa_de(tierra)))]

    def pagina(self, nombre: str) -> str | None:
        return self.sitio.lee(nombre) if self.sitio.existe(nombre) else None


def fallas_de(sitio: Sitio) -> list[Falla]:
    """Todo lo que está mal en el sitio, regla por regla. Sin reparto o sin Biblia no hay contra qué comparar: se dice eso y nada más."""
    try:
        reparto = reparto_de_hoy(sitio)
        de_la_biblia = paso_biblia.datos_de_la_biblia(sitio)
    except SinLugar as falta:
        return [Falla(coherencia.TIENDA, cosa, 'ninguna tienda sabe venderlo: anótalo en la tabla de su clase (datos/)') for cosa in falta.cosas]
    except SinTexto as falta:
        return [Falla(coherencia.USO, cosa, 'nadie ha escrito qué es o para qué sirve: anótalo en datos/biblia.json') for cosa in falta.cosas]
    hay, tabla, lugares = Evidencia(sitio, reparto), dato('coherencia'), de_la_biblia['lugares']
    return [
        *coherencia.sin_dibujo(hay.dibujos(lugares)),
        *coherencia.comidas_sin_uso(hay.comidas()),
        *coherencia.objetos_sin_uso(hay.objetos(), tabla['familias'], hay.familias_con_efecto()),
        *coherencia.pinceles_sin_uso(hay.pinceles()),
        *coherencia.piezas_sin_uso(hay.piezas(), hay.sitios_del_cuarto()),
        *coherencia.fuera_de_su_tienda(reparto, hay.publicada),
        *coherencia.tiendas_vacias(reparto),
        *coherencia.sin_precio(reparto),
        *coherencia.casas_que_no_existen(reparto.tablas),
        *coherencia.letreros_que_no_cumplen(lugares, hay.publicada['tiendas'], tabla['letreros']),
        *coherencia.letreros_que_llevan_a_otra_parte(hay.letreros(), hay.publicada['tiendas']),
        *coherencia.paginas_sin_mostrador(hay.publicada['tiendas'], hay.pagina),
        *coherencia.nombres_que_fallan(hay.nombres()),
        *coherencia.biblia_atrasada(de_la_biblia, parches.lee_tabla(sitio.lee(paso_biblia.DATOS), paso_biblia.TABLA)),
    ]


def ejecuta(opciones) -> None:
    fallas = fallas_de(Sitio(opciones.sitio))
    if not fallas:
        print('revisa: Todo en su lugar. Cada cosa tiene dibujo, uso y la tienda que le toca.')
        return
    for falla in fallas:
        print('✗ %s · %s: %s' % falla)
    raise SystemExit('revisa: %d fallas de coherencia. Así no se puede cerrar la versión.' % len(fallas))
