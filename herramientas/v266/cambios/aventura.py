"""Aventuras por tierra en el portal: la página de cada Aventura, sus entradas y el módulo que guarda las estrellas.

Una Aventura es el camino de 10 niveles de una tierra: 9 con sus tres juegos, cada uno con una pista fija y una
meta, y al final el duelo con su guardián. Los niveles viven en ``herramientas/juegos3d``
(``src/datos/aventuras.json`` y ``src/aventura/``); el juego decide cuántas estrellas da cada partida. El portal
guarda las estrellas, abre los niveles y da los Mitopuntos.

Qué deja este paso en el sitio, por cada tierra con Aventura (``datos/senderos.json``):
 1. ``aventura-<tierra>.html``: una página de juego de esa tierra sirve de molde (de ahí salen el marco, las hojas
    de estilo y los guiones, con sus huellas) y el contenido es ``recursos/pagina.html`` con el sendero: el mapa de
    la tierra que ya está en el sitio y, encima, el camino y una parada por nivel. Cada parada lleva escrito lo que
    el portal necesita de su nivel (juego, meta, estrellas que pide), copiado de la tabla de niveles: el portal no
    repite ningún número.
 2. La entrada en el mapa de la tierra (``recursos/entrada.html``).

Y una sola vez:
 3. El recuadro del Salón de juegos (``recursos/salon.html``), con una tarjeta por tierra (``recursos/salon-tierra.html``).
 4. ``$aventura`` (recursos/aventura.portal.js) en portal.js, y la página de Aventura entre las que se ven sin
    cuenta. ``$visita`` presta su criatura de muestra y su invitación a crear la cuenta.
 5. La hoja de estilo: recursos/aventura.css.

No hay dibujos nuevos: el sendero va sobre el mapa de la tierra, y la cara del guardián y la portada de su duelo salen
de su ilustración (paso ``guardianes``, que va antes que este). El servidor no cambia: las estrellas van en la partida
guardada, como los récords de este dispositivo.

Nació en la v26.1 para una sola tierra y se mudó aquí al llegar a las nueve; por eso sus marcas en el sitio dicen 261.
Va después del paso de la v26.0: sus cambios a portal.js y al Salón de juegos parten de los de esa versión.
"""
import html
import json
import os
import re

from comun import parches
from comun.sitio import Sitio
from pasos import paginas, portadas

from cambios import HERRAMIENTAS, dato, recurso

TABLA_DE_AVENTURAS = os.path.join(HERRAMIENTAS, 'juegos3d', 'src', 'datos', 'aventuras.json')

ESTRELLAS_POR_NIVEL = 3          # juegos3d/src/aventura/reglas.js; aquí solo sirve para decir cuántas hay en total
ANCHO_MAXIMO_DE_PORTADA = 1280   # la ficha del nivel no pasa de 340 px: las portadas más anchas no hacen falta

# ---------- la página ----------

TIPO_DE_PAGINA = 'aventura'
_TITULO_DE_UN_JUEGO = re.compile(r'<h1>(.*?)</h1>')

# ---------- las entradas ----------

CIERRA_LA_ENTRADA = '<!--/aventura261-->'
ABRE_LA_ENTRADA_DEL_MAPA = '<p class="av-entrada">'
ANTES_EN_EL_MAPA = '<p class="puesto243">'                 # el botón del puesto de la tierra, arriba del mapa
ABRE_EL_RECUADRO_DEL_SALON = '<div class="caja destacado-aventura"'
ANTES_EN_EL_SALON = '<p class="centro nota tal-leyenda">'   # la leyenda de los talentos, que sigue a la Escalada

# ---------- portal.js ----------

# El bloque con $aventura va al nivel principal de portal.js, justo antes de esta línea (igual que $escalada).
ANCLA_EN_EL_PORTAL = 'window.MITOPIA_CLASICA={retrato:be,'

CAMBIOS_EN_EL_PORTAL: tuple[parches.Cambio, ...] = (
    ('la página de una Aventura la atiende $aventura',
     'M.juego=function(){var a=p("#applet"),e=A;',
     'M.aventura=function(){$aventura().pagina(A)},M.juego=function(){var a=p("#applet"),e=A;'),
    ('páginas que se ven sin cuenta: la Aventura',
     'records:1,juegos:1,juego:1};function ee(){',
     'records:1,juegos:1,juego:1,aventura:1};function ee(){'),
    ('de visita: la criatura de muestra y la invitación sirven también en la Aventura',
     '  return {\n    /* Página de un juego. `marco` es el recuadro donde se abre. */\n    juego: function (marco, juego) {',
     '  return {\n    /* Para las otras páginas que se abren de visita (la Aventura, en $aventura). */\n'
     '    invita: invita,\n    mitpet: mitpetDeMuestra,\n\n'
     '    /* Página de un juego. `marco` es el recuadro donde se abre. */\n    juego: function (marco, juego) {'),
)


def configura(argumentos) -> None:
    """Este paso no tiene opciones propias."""


def lee_las_aventuras() -> dict:
    """La tabla de niveles de los juegos: premios y, por tierra, guardián y niveles."""
    with open(TABLA_DE_AVENTURAS, encoding='utf-8') as archivo:
        return json.load(archivo)


# ---------- textos ----------

def con_comas(numero: int) -> str:
    """«10000» → «10,000», como escribe los Mitopuntos el sitio."""
    return format(numero, ',')


def llena(plantilla: str, huecos: dict[str, str]) -> str:
    """La plantilla con cada hueco ``<!--nombre-->`` cambiado por su valor. Avisa si un hueco no está o si queda alguno."""
    for nombre, valor in huecos.items():
        hueco = '<!--%s-->' % nombre
        if hueco not in plantilla:
            raise parches.ParcheNoAplica('la plantilla no tiene el hueco %s' % hueco)
        plantilla = plantilla.replace(hueco, valor)
    sin_llenar = re.search(r'<!--[a-z0-9-]+-->', plantilla)
    if sin_llenar:
        raise parches.ParcheNoAplica('quedó sin llenar el hueco %s' % sin_llenar.group(0))
    return plantilla


def tramos_de(niveles: list[dict]) -> list[tuple[int, int, int]]:
    """Los niveles seguidos que piden lo mismo forman un tramo: (primer nivel, último nivel, estrellas que pide)."""
    tramos: list[tuple[int, int, int]] = []
    for numero, nivel in enumerate(niveles, start=1):
        if tramos and tramos[-1][2] == nivel['pide']:
            tramos[-1] = (tramos[-1][0], numero, nivel['pide'])
        else:
            tramos.append((numero, numero, nivel['pide']))
    return tramos


def _en_serie(partes: list[str]) -> str:
    """«a», «a y b», «a, b y c»."""
    return partes[0] if len(partes) == 1 else ', '.join(partes[:-1]) + ' y ' + partes[-1]


def cuenta_los_tramos(niveles: list[dict], guardian: str) -> str:
    """Lo que la página dice de cómo se abre el camino, sacado de lo que pide cada nivel."""
    def sujeto(primero: int, ultimo: int) -> tuple[str, bool]:
        """Cómo se nombra ese tramo y si va en plural."""
        if primero == ultimo == len(niveles):
            return 'el duelo con %s' % html.escape(guardian), False
        return ('el nivel %d' % primero, False) if primero == ultimo else ('los niveles %d a %d' % (primero, ultimo), True)

    (primero, ultimo, _), *cerrados = tramos_de(niveles)
    nombre, plural = sujeto(primero, ultimo)
    frase = '%s %s desde el principio.' % (nombre.capitalize(), 'están abiertos' if plural else 'está abierto')
    piden = []
    for primero, ultimo, pide in cerrados:
        nombre, plural = sujeto(primero, ultimo)
        piden.append('%s %s %d%s' % (nombre, 'piden' if plural else 'pide', pide, '' if piden else ' estrellas'))
    return frase + (' Después, %s.' % _en_serie(piden) if piden else '')


# ---------- el sendero ----------

def _punto(punto: tuple[float, float]) -> str:
    return '%s %s' % tuple(format(round(valor, 1), 'g') for valor in punto)


def pasos_del_camino(paradas: list[list[int]]) -> list[str]:
    """El camino entre paradas seguidas, como trazos de SVG (``d``): una curva suave que pasa por todas.

    Es una curva de Catmull-Rom escrita como Bézier: los puntos de control de cada paso salen de las paradas vecinas.
    """
    def control(desde, hacia_atras, hacia_adelante, signo):
        return tuple(desde[eje] + signo * (hacia_adelante[eje] - hacia_atras[eje]) / 6 for eje in (0, 1))

    pasos = []
    for i in range(len(paradas) - 1):
        antes, sale, llega, despues = paradas[max(i - 1, 0)], paradas[i], paradas[i + 1], paradas[min(i + 2, len(paradas) - 1)]
        pasos.append('M%s C%s %s %s' % (_punto(sale), _punto(control(sale, antes, llega, 1)), _punto(control(llega, sale, despues, -1)), _punto(llega)))
    return pasos


def _portada_de(juego: str, sitio: Sitio, sendero: dict) -> tuple[str, str]:
    """La imagen de un nivel en su ficha y sus tamaños (src y srcset): la portada del juego o, en el duelo, la del guardián."""
    if not sitio.existe('img/juegos/%s.webp' % juego):
        return sendero['portadaDelDuelo']['imagen'], sendero['portadaDelDuelo']['tamanos']
    tamanos = ', '.join('img/juegos/%s%s.webp %dw' % (juego, sufijo, ancho)
                        for sufijo, ancho in portadas.TAMANOS.items() if ancho <= ANCHO_MAXIMO_DE_PORTADA)
    return 'img/juegos/%s-2x.webp' % juego, tamanos


def _nombre_de(juego: str, sitio: Sitio) -> str:
    """Cómo se llama ese juego en el sitio (el título de su página); '' si no tiene página, como el duelo."""
    pagina = 'juego-%s.html' % juego
    titulo = _TITULO_DE_UN_JUEGO.search(sitio.lee(pagina)) if sitio.existe(pagina) else None
    return html.unescape(titulo.group(1)) if titulo else ''


def arma_el_sendero(aventura: dict, sendero: dict, de_cada_nivel: list[dict]) -> str:
    """El mapa de la tierra con el camino y sus paradas encima.

    ``de_cada_nivel``: por nivel, lo que sale del sitio: ``nombre`` del juego, ``portada`` y ``tamanos``.
    """
    mapa, niveles, paradas = sendero['mapa'], aventura['niveles'], sendero['paradas']
    if len(paradas) != len(niveles):
        raise ValueError('el sendero tiene %d paradas y la Aventura %d niveles' % (len(paradas), len(niveles)))
    pasos = pasos_del_camino(paradas)
    partes = [
        '<img src="%s" srcset="%s" sizes="(max-width:820px) 94vw, 600px" width="%d" height="%d" alt="">'
        % (mapa['imagen'], mapa['tamanos'], mapa['ancho'], mapa['alto']),
        '<svg viewBox="0 0 %d %d" aria-hidden="true"><path class="av-orilla" d="%s"/>%s</svg>'
        % (mapa['ancho'], mapa['alto'], ' '.join(pasos), ''.join('<path class="av-paso" d="%s"/>' % paso for paso in pasos)),
    ]
    for numero, (nivel, (x, y), del_sitio) in enumerate(zip(niveles, paradas, de_cada_nivel), start=1):
        es_el_duelo = numero == len(niveles)
        datos = {'nivel': numero, 'pide': nivel['pide'], 'juego': nivel['juego'], 'nombre': del_sitio['nombre'], 'titulo': nivel['titulo'],
                 'meta': nivel['di'], 'portada': del_sitio['portada'], 'tamanos': del_sitio['tamanos']}
        clases = ['av-parada'] + (['av-guardian'] if es_el_duelo else []) + (['cerrada'] if nivel['pide'] > 0 else [])
        cara = ('<img src="%s" width="64" height="64" alt="" loading="lazy">' % html.escape(sendero['caraDelGuardian'])
                if es_el_duelo else '<b>%d</b>' % numero)
        partes.append(
            '<button type="button" class="%s" style="left:%s%%;top:%s%%"%s>%s<i class="av-candado" aria-hidden="true"></i>'
            '<span class="av-estrellas" aria-hidden="true"></span></button>'
            % (' '.join(clases), format(round(100 * x / mapa['ancho'], 2), 'g'), format(round(100 * y / mapa['alto'], 2), 'g'),
               ''.join(' data-%s="%s"' % (clave, html.escape(str(valor))) for clave, valor in datos.items()), cara))
    return ''.join(partes)


# ---------- la página ----------

def _huecos_comunes(aventura: dict, sendero: dict) -> dict[str, str]:
    """Lo que la página, la entrada del mapa y el recuadro del Salón dicen igual."""
    return {'nombre': html.escape(sendero['nombre']), 'guardian': html.escape(aventura['guardian']['nombre']),
            'cuantos': str(len(aventura['niveles']))}


def arma_la_pagina(molde: str, plantilla: str, tierra: str, aventura: dict, premios: dict, sendero: dict, de_cada_nivel: list[dict]) -> str:
    """La página de la Aventura de una tierra: el molde con su título, su tipo y su contenido."""
    niveles, guardian = aventura['niveles'], aventura['guardian']['nombre']
    contenido = llena(plantilla, {
        **_huecos_comunes(aventura, sendero),
        'tierra': html.escape(sendero['tierra']),
        'mapa': sendero['enElMapa'],
        'por-estrella': str(premios['porEstrella']),
        'por-guardian': str(premios['porGuardian']),
        'por-estrella-con-comas': con_comas(premios['porEstrella']),
        'por-guardian-con-comas': con_comas(premios['porGuardian']),
        'todas': str(len(niveles) * ESTRELLAS_POR_NIVEL),
        'ejemplo-1': html.escape(niveles[0]['di']),
        'ejemplo-2': html.escape(niveles[1]['di']),
        'tramos': cuenta_los_tramos(niveles, guardian),
        'primera-portada': 'src="%s" srcset="%s"' % (de_cada_nivel[0]['portada'], de_cada_nivel[0]['tamanos']),
        'sendero': arma_el_sendero(aventura, sendero, de_cada_nivel),
    })
    pagina = paginas.con_titulo(molde, sendero['nombre'], sendero['descripcion'])
    return paginas.con_contenido(paginas.con_identidad(pagina, TIPO_DE_PAGINA, tierra), contenido)


# ---------- las entradas ----------

def pon_la_entrada_del_mapa(mapa: str, entrada: str) -> str:
    """Deja el botón de la Aventura arriba del mapa de la tierra, antes del de su puesto. Si ya estaba, lo renueva."""
    mapa = parches.quita_entre(mapa, ABRE_LA_ENTRADA_DEL_MAPA, CIERRA_LA_ENTRADA)
    return parches.reemplaza(mapa, ANTES_EN_EL_MAPA, entrada.strip('\n') + ANTES_EN_EL_MAPA)


def tarjeta_del_salon(aventura: dict, sendero: dict) -> str:
    """La tarjeta de una tierra en el recuadro del Salón de juegos."""
    return llena(recurso('salon-tierra.html').strip('\n'), {
        'pagina': sendero['pagina'], 'mapa-chico': sendero['mapa']['chico'], 'tierra': html.escape(sendero['tierra']),
        'cara': sendero['caraDelGuardian'], 'guardian': html.escape(aventura['guardian']['nombre']),
    })


def pon_el_recuadro_del_salon(salon: str, recuadro: str) -> str:
    """Deja el recuadro de las Aventuras en el Salón de juegos, después de la Escalada. Si ya estaba, lo renueva."""
    salon = parches.quita_entre(salon, ABRE_EL_RECUADRO_DEL_SALON, CIERRA_LA_ENTRADA)
    return parches.reemplaza(salon, ANTES_EN_EL_SALON, recuadro.strip('\n') + ANTES_EN_EL_SALON)


# ---------- portal.js ----------

def cambia_el_portal(portal: str) -> str:
    portal = parches.pon_bloque_antes(portal, ANCLA_EN_EL_PORTAL, 'aventura261', recurso('aventura.portal.js'))
    return parches.aplica_cambios(portal, CAMBIOS_EN_EL_PORTAL)


def ejecuta(opciones) -> None:
    sitio = Sitio(opciones.sitio)
    aventuras, senderos = lee_las_aventuras(), dato('senderos')
    cambiados: list[str] = []

    def cambia(archivo: str, cambio) -> None:
        if sitio.cambia(archivo, cambio):
            cambiados.append(archivo)

    tarjetas = []
    for tierra, aventura in aventuras['tierras'].items():
        sendero = senderos[tierra]
        de_cada_nivel = []
        for nivel in aventura['niveles']:
            portada, tamanos = _portada_de(nivel['juego'], sitio, sendero)
            de_cada_nivel.append({'nombre': _nombre_de(nivel['juego'], sitio), 'portada': portada, 'tamanos': tamanos})
        pagina = arma_la_pagina(sitio.lee(sendero['molde']), recurso('pagina.html'), tierra, aventura, aventuras['premios'], sendero, de_cada_nivel)
        if sitio.escribe(sendero['pagina'], pagina):
            cambiados.append(sendero['pagina'])
        de_la_entrada = {**_huecos_comunes(aventura, sendero), 'pagina': sendero['pagina']}
        cambia(sendero['enElMapa'], lambda mapa, huecos=de_la_entrada: pon_la_entrada_del_mapa(mapa, llena(recurso('entrada.html'), huecos)))
        tarjetas.append(tarjeta_del_salon(aventura, sendero))

    recuadro = llena(recurso('salon.html'), {'tarjetas': ''.join(tarjetas)})
    cambia('juegos.html', lambda salon: pon_el_recuadro_del_salon(salon, recuadro))
    cambia('portal.js', cambia_el_portal)
    cambia(sitio.unico('portal.*.css'), lambda hoja: parches.pon_bloque(hoja, 'aventura261', recurso('aventura.css')))

    print('aventura: %d %s; %d archivos cambiados%s'
          % (len(tarjetas), 'tierra' if len(tarjetas) == 1 else 'tierras', len(cambiados),
             ': ' + ', '.join(cambiados) if cambiados else ' (todo estaba al día)'))
