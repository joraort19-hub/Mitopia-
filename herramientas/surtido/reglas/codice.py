"""Lo que el Códice de Mitopía cuenta de cada producto, tienda y lugar (``codice.datos.js``).

No repite lo que el sitio ya sabe (nombres, precios, qué hay hoy en cada tienda): solo lleva por qué cada tienda vende
lo que vende y qué es y para qué sirve cada lugar de los mapas.
"""
import html
import re

from comun import hojas
from comun.lugares import con_articulo
from comun.texto import clave as con_guiones

from reglas.reparto import CENTRO, Reparto

_LETRERO = re.compile(r'<area\b[^>]*>')
_DIRECCION = re.compile(r'href="([^"]*)"')
_ROTULO = re.compile(r'alt="([^"]*)"')
_PAGINA_DE_UN_JUEGO = re.compile(r'juego\.html\?hoja=(\w+)$')
_EN_ESA_ESCENA = re.compile(r'[?&]en=([\w-]+)')
_ESCENA = re.compile(r'<img src="(img/(?:interiores/|arbol-dentro)[\w-]*\.webp)"[^>]*alt="[^":]*: ([^"]*)"')
_ANCHO = re.compile(r'-\d+(?=\.webp$)')
_QUIEN_ATIENDE = re.compile(r'<img src="img/tenderos22/([\w-]+)-\d+\.webp".*?<p class="dice"><b>([^<]*)</b> dice: «<span class="frase">([^<]*)</span>»', re.S)

CON_OTRO_QUEHACER = ('mostrador', 'plegado')          # formas de una tienda que va dentro de otra página
ESCENA_DE_UN_LUGAR = 'img/interiores/int-%s-640.webp'
CON_COPIA_EN_3_2 = (CENTRO, 'coralina')                 # sus mapas miden otra cosa: 4:3 y 16:9
RETRATO_DE_TENDERO, TENDERO_EN_SU_PUERTA, RETRATO_DE_ESPECIE = 'img/tenderos22/%s-retrato.webp', 'img/tenderos22/%s-800.webp', 'img/especies/%s.svg'   # las aldeas gigantes solo tienen el de la puerta
SE_JUEGA = 'Aquí se juega «%s». Paga Mitopuntos hasta llenar tu medidor del día.'
UN_PUESTO = 'El puesto de artesanías %s. Aquí la gente vende lo que hace con sus manos.'


class SinTexto(Exception):
    """Hay lugares de los que nadie ha escrito qué son o para qué sirven."""

    def __init__(self, cosas: list[str]):
        super().__init__('el Códice no sabe qué decir de: ' + ', '.join(cosas))
        self.cosas = cosas


def zonas(mapa: str) -> list[tuple[str, str]]:
    """``[(nombre, dirección)]`` de todo lo que se toca en un mapa. Cada lugar tiene dos zonas: el letrero y su dibujo."""
    halladas = []
    for etiqueta in _LETRERO.findall(mapa):
        direccion, rotulo = _DIRECCION.search(etiqueta), _ROTULO.search(etiqueta)
        if direccion and rotulo:
            halladas.append((html.unescape(rotulo.group(1)).split(' · ')[0], html.unescape(direccion.group(1))))
    return halladas


def letreros(mapa: str) -> dict[str, str]:
    """``{nombre: dirección}`` de los lugares de un mapa: cada uno cuenta una vez, con la dirección de su primera zona."""
    hallados: dict[str, str] = {}
    for nombre, direccion in zonas(mapa):
        hallados.setdefault(nombre, direccion)
    return hallados


def productos(reparto: Reparto) -> dict[str, list[str]]:
    """``{"com:pan": ["motivo motivo", "tierra tierra"]}``: un motivo por tienda, en el orden en que la venden."""
    return {'%s:%s' % clave: [' '.join(reparto.motivo_de(clave, tienda) for tienda in reparto.tiendas_de(clave)), ' '.join(reparto.tierras_de(clave))]
            for clave in reparto.productos if reparto.tiendas_de(clave)}


def giros(reparto: Reparto) -> dict[str, str]:
    """``{giro: "un helado"}``: cómo se dice de un solo producto."""
    return {giro: dato['una'] for clase in reparto.tablas.giros.values() if isinstance(clase, dict) for giro, dato in clase.items()}


def _oracion(texto: str) -> str:
    return texto[0].upper() + texto[1:].rstrip('.') + '.'


def lo_que_vende(lema: str) -> str:
    """El lema de un mostrador sin el otro quehacer de su página: «gelatinas, gomitas y la gelatina gigante» → «gelatinas y gomitas»."""
    *vende, _quehacer = re.split(r', y | y |, ', lema)
    return ' y '.join(parte for parte in (', '.join(vende[:-1]), vende[-1]) if parte)


def _quien_recibe(anfitrion) -> list[str] | None:
    """El anfitrión de un lugar de los mapas, con el retrato de su especie."""
    if not anfitrion:
        return None
    nombre, especie, frase = anfitrion
    return [nombre, RETRATO_DE_ESPECIE % especie, frase]


class Lugares:
    """Las fichas de todos los lugares: los de los nueve mapas, las tiendas sin letrero y las aldeas gigantes.

    ``pagina(dirección)`` da el contenido de una página o de una hoja del sitio; ``escenas`` es la tabla ``LUGARES`` de lugares.js; ``juegos``,
    ``{juego: [nombre, tierra]}``; ``textos``, el contenido de ``datos/codice.json``.
    """

    def __init__(self, reparto: Reparto, tierras: dict, escenas: dict, juegos: dict, textos: dict, pagina):
        self.reparto, self.tierras, self.escenas, self.juegos, self.textos, self.pagina = reparto, tierras, escenas, juegos, textos, pagina
        self.tiendas = {tienda['clave']: tienda for tienda in reparto.tablas.tiendas}
        self.fichas: dict[str, dict] = {}
        self._sin_texto: list[str] = []

    def todas(self) -> dict[str, dict]:
        for tierra in self.tierras:
            mapa = self.pagina(mapa_de(tierra))
            for nombre, direccion in letreros(mapa).items():
                self._del_mapa(tierra, nombre, direccion)
        for clave, tienda in self.tiendas.items():
            if clave not in self.fichas:
                self._sin_letrero(clave, tienda)
        for pagina, (nombre, que) in self.textos['aldeas'].items():
            clave = hojas.clave_de(pagina)
            self._pon(clave, nombre, CENTRO, pagina, 'img/aldeas/%s-480.webp' % clave, que, self._para(pagina), self._quien_atiende(pagina, TENDERO_EN_SU_PUERTA))
        if self._sin_texto:
            raise SinTexto(self._sin_texto)
        return self.fichas

    def _del_mapa(self, tierra: str, nombre: str, direccion: str) -> None:
        clave, pagina = '%s-%s' % (tierra, con_guiones(nombre)), hojas.sin_lugar(direccion)
        escena = _EN_ESA_ESCENA.search(direccion)
        if escena and escena.group(1) in self.escenas:              # un lugar que cambió de nombre conserva su clave
            clave = escena.group(1)
        juego = _PAGINA_DE_UN_JUEGO.match(pagina)
        if clave in self.escenas:
            _pagina, nombre_del_lugar, descripcion, anfitrion, *_ = self.escenas[clave]
            para = self.textos['postales'].get(clave) or self._para(pagina)
            self._pon(clave, nombre_del_lugar, tierra, direccion.split('?accion=')[0], ESCENA_DE_UN_LUGAR % clave, descripcion.split(': ', 1)[1], para, _quien_recibe(anfitrion))
        elif juego and nombre in self.textos['juegos']:
            self._pon(clave, nombre, tierra, direccion, 'img/juegos/%s-2x.webp' % juego.group(1), self.textos['juegos'][nombre], SE_JUEGA % self.juegos[juego.group(1)][0], None)
        elif tierra == CENTRO and (pagina in self.textos['edificios'] or hojas.clave_de(pagina) in self.tiendas):
            escena = _ESCENA.search(self.pagina(pagina))
            self._pon(hojas.clave_de(pagina), nombre, tierra, direccion, _ANCHO.sub('-640', escena.group(1)), html.unescape(escena.group(2)), self._para(pagina), self._quien_atiende(pagina))
        elif clave in self.tiendas:
            self._sin_letrero(clave, self.tiendas[clave])
        else:
            self._sin_texto.append('%s (%s)' % (nombre, self.tierras[tierra]))

    def _sin_letrero(self, clave: str, tienda: dict) -> None:
        """Una tienda sin escena dibujada: su ficha enseña el mapa de su tierra."""
        tierra, pagina = tienda['tierra'], tienda['pagina']
        que = self.textos['tiendas'].get(clave) or (UN_PUESTO % con_articulo('de', self.tierras[tierra]) if tienda.get('puesto') else '')
        if not que:
            self._sin_texto.append(tienda['nombre'])
            return
        direccion = pagina if hojas.clave_de(pagina) == clave else hojas.con_el_lugar(pagina, clave)
        self._pon(clave, tienda['nombre'], tierra, direccion, imagen_de(tierra), que, '', None)

    def _pon(self, clave: str, nombre: str, tierra: str, enlace: str, imagen: str, que: str, para: str, anfitrion) -> None:
        ficha = {'nombre': nombre, 'tierra': tierra, 'enlace': enlace, 'imagen': imagen, 'que': _oracion(que), 'para': para}
        if anfitrion:
            ficha['anfitrion'] = list(anfitrion)
        tienda = self.tiendas.get(clave)
        if tienda:
            if 'tambien_porque' in tienda:
                ficha['tambien'] = tienda['tambien_porque']
            ficha['para'] = self._para_de_la_tienda(tienda, para)
        self.fichas[clave] = ficha

    def _para_de_la_tienda(self, tienda: dict, de_la_pagina: str) -> str:
        if tienda.get('juego'):
            de_la_pagina = SE_JUEGA.replace('Aquí', 'También') % self.juegos[tienda['juego']][0]
        elif tienda['forma'] not in CON_OTRO_QUEHACER:
            de_la_pagina = ''
        vende = lo_que_vende(tienda['lema']) if tienda['forma'] in CON_OTRO_QUEHACER else tienda['lema']
        return ('Compras %s. %s' % (vende, de_la_pagina)).strip()

    def _para(self, pagina: str) -> str:
        texto = self.textos['paginas'].get(pagina, '')
        if not texto and hojas.clave_de(pagina) not in self.tiendas:
            self._sin_texto.append(pagina)
        return texto

    def _quien_atiende(self, pagina: str, retrato: str = RETRATO_DE_TENDERO) -> list[str] | None:
        quien = _QUIEN_ATIENDE.search(self.pagina(pagina))
        if not quien:
            return None
        dibujo, nombre, frase = quien.groups()
        return [html.unescape(nombre), retrato % dibujo, html.unescape(frase)]


def mapa_de(tierra: str) -> str:
    return 'isla.html' if tierra == CENTRO else 'ciudad-%s.html' % tierra


def imagen_de(tierra: str) -> str:
    nombre = 'isla' if tierra == CENTRO else 'ciudad-' + tierra
    return 'img/%s%s-480.webp' % (nombre, '-3x2' if tierra in CON_COPIA_EN_3_2 else '')
