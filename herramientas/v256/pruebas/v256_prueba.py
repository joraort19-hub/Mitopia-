"""Revisión de la v25.6 con Chrome: lo que pidió JROV, pedido por pedido, en celular y en computadora.

  archivos   sin navegador: el Vestidor no existe ni se enlaza, el buscador solo lista páginas que existen, el
             JavaScript del sitio tiene buena sintaxis y el cierre de la versión está completo
  menus      los ocho desplegables: un toque abre y se queda, otro elige, tocar fuera cierra; cada opción lleva
             a su página, y abrir o cerrar un menú no hace nada más
  hoja       los mismos ocho menús en el celular: las secciones de la hoja «Menú» de la barra de abajo (v27.0)
  mochila    Tu comida, Tu mochila, Tu Botiquín, Pinceles mágicos y Accesorios, de arriba a abajo
  lugares    mapas y lugares se ven igual a las 10 de la noche que a mediodía, y sin clima
  celular    todas las páginas a 360 y 390 px: sin desbordar, sin errores y sin enlaces rotos; las ventanas caben;
             en una tableta, tampoco se desborda ninguna
  atuendos   ninguna criatura se dibuja con algo puesto; las piezas siguen en la mochila, para comerciar
  buscador   los resultados llevan a páginas que existen

La partida en la nube se revisa aparte (v256_nube.py), porque necesita la base de pruebas.

Sigue sirviendo en versiones posteriores: lo que cambia con cada versión (su número, la noticia que va primero en
la portada) se comprueba como «al menos lo de v25.6».

Uso:  python3 v256_prueba.py [--sitio <raíz del sitio>] [--solo menus,mochila]
      CHROME=<ejecutable> si Chrome no está en /usr/bin/google-chrome
"""
import argparse
import asyncio
import hashlib
import io
import json
import os
import pathlib
import re
import subprocess
import sys
import unicodedata

from PIL import Image, ImageStat
from playwright.async_api import async_playwright

V256 = pathlib.Path(__file__).resolve().parents[1]
sys.path[:0] = [str(V256), str(V256.parent / 'paquetes')]

from cambios import buscador, dato                # noqa: E402  (después de poner las rutas)
from comun import parches                         # noqa: E402

import chrome_de_pruebas as chrome                # noqa: E402
from chrome_de_pruebas import ORIGEN, Aparato, Chrome  # noqa: E402

VERSION = dato('version')['version']
CELULARES, COMPUTADORA = (390, 360), 1280
TABLETAS = (834, 912)                              # con el dedo y con el listón de menús, que en el celular ya no va (v27.0)
MENUS = ('Hoy', 'Lugares', 'Mitpets', 'Juegos', 'Tiendas', 'Colecciones', 'Comunidad', 'Ayuda')
RECUADROS_DE_LA_MOCHILA = ['Tu comida', 'Tu mochila', 'Tu Botiquín', 'Pinceles mágicos', 'Accesorios']      # el Botiquín, desde la v29.0
PAGINA_SIN_MENU_PROPIO = 'acerca.html'            # desde aquí se elige una opción que lleva a la página en que ya se está
PAGINAS_SIN_JUGADOR = ('mando.html', 'sin-conexion.html', '404.html')
LUGARES_DE_MUESTRA = ('isla.html', 'ciudad-aurora.html', 'mapa.html', 'tiendas.html?hoja=mercado&en=isla-mercado-de-la-isla')
NOCHE, MEDIODIA = 22, 12
DIFERENCIA_DE_LUZ_TOLERADA = 0.03                 # la misma ilustración con sus animaciones en otro instante
CELULAR_CHICO = (360, 640)
PAGINAS_CON_CRIATURAS = ('criatura.html', 'criaturas.html', 'jardin.html', 'foto.html', 'index.html')
PUESTO_ANTES = ({'cabeza': 'mago', 'cuello': 'o24_bufanda_de_nube_con_arcoiris'}, {'cabeza': 'flores'})
PIEZAS = ['mago', 'flores', 'o24_corona_real', 'o24_peineta_floral']
SASTRERIA = 'puesto.html?en=caldera-sastreria-de-tuercas'
BUSQUEDAS = ('vestidor', 'boutique', 'corona', 'isla')

SITIO = V256.parents[1]
bien, mal = [], []


def revisa(que: str, cumple, detalle='') -> None:
    (bien if cumple else mal).append(que)
    print(('OK  ' if cumple else 'MAL ') + que + (' · ' + str(detalle)[:500] if detalle and not cumple else ''), flush=True)


def lee(archivo: str) -> str:
    return (SITIO / archivo).read_text(encoding='utf-8')


def existe(direccion: str) -> bool:
    return (SITIO / (direccion.split('?')[0].split('#')[0] or 'index.html')).is_file()


def sin_acentos(texto: str) -> str:
    return ''.join(letra for letra in unicodedata.normalize('NFD', texto) if not unicodedata.combining(letra)).lower()


# ---------------------------------------------------------------- sin navegador

def revisa_los_archivos() -> None:
    paginas = sorted(pagina.name for pagina in SITIO.glob('*.html'))
    guiones = sorted(guion.name for guion in SITIO.glob('*.js'))

    enlazan = [archivo for archivo in paginas + guiones if 'vestidor.html' in lee(archivo)]
    revisa('archivos: la página del Vestidor ya no existe y nada la enlaza', not existe('vestidor.html') and not enlazan, enlazan)

    con_falla = [guion for guion in guiones if subprocess.run(['node', '--check', str(SITIO / guion)], capture_output=True).returncode]
    revisa('archivos: los %d guiones del sitio tienen buena sintaxis' % len(guiones), not con_falla, con_falla)

    catalogo = buscador.lee_el_catalogo(lee(next(SITIO.glob('catalogo.*.js')).name))
    faltan = [archivo for archivo, _ in catalogo['pags'] if not existe(archivo)]
    revisa('archivos: las %d páginas que ofrece el buscador existen' % len(catalogo['pags']), not faltan, faltan)
    # empieza por el título; después puede llevar otras palabras con las que alguien la buscaría
    corridas = [(numero, texto) for numero, texto in catalogo['idx']['pag'] if not texto.startswith(sin_acentos(catalogo['pags'][numero][1]))]
    revisa('archivos: en el buscador, cada texto de búsqueda apunta a su página', not corridas, corridas[:4])
    clave = re.search(r'"ver":"([\d.]+)"', lee(next(SITIO.glob('datos.[0-9a-f]*.js')).name)).group(1)
    revisa('archivos: el catálogo se guarda en el navegador con la clave de la versión %s o una posterior' % VERSION,
           [int(parte) for parte in clave.split('.')] >= [int(parte) for parte in VERSION.split('.')], clave)

    trabajador = lee('sw.js')
    manifiesto = parches.lee_tabla(trabajador, 'const MAN=')
    viejos = [archivo for archivo, huella in manifiesto.items()
              if not existe(archivo) or hashlib.sha256((SITIO / archivo).read_bytes()).hexdigest()[:8] != huella]
    revisa('cierre: el manifiesto sin conexión está al día', not viejos, viejos[:6])
    huella = hashlib.sha256(parches.json_compacto(manifiesto).encode()).hexdigest()[:10]
    version = json.loads(lee('version.json'))
    revisa('cierre: versión %s o posterior y huella iguales en sw.js y version.json' % VERSION,
           float(version['version']) >= float(VERSION) and version['huella'] == huella
           and "CACHE='mitopia-clasica-%s'" % huella in trabajador, version)
    noticia = 'id="n%s"' % VERSION.replace('.', '-')
    portada = lee('index.html')
    heraldo = [lee(pagina.name) for pagina in SITIO.glob('heraldo-*.html')]       # desde la v27.5, El Heraldo se guarda por meses
    revisa('cierre: la noticia sigue en El Heraldo y la portada conserva las 3 más nuevas',
           any(noticia in pagina for pagina in heraldo) and len(re.findall(r'<article class="noticia', portada)) == 3)
    revisa('cierre: el pie dice la versión publicada', '"%s"' % version['version'] in lee('portal.js'))


# ---------------------------------------------------------------- menús desplegables

MENUS_ABIERTOS = '''() => [...document.querySelectorAll('#tira > div')]
  .filter(menu => getComputedStyle(menu.querySelector('.mega')).display !== 'none').map(menu => menu.querySelector('button').textContent.trim())'''
# Las que se pueden tocar hoy: el adviento fuera de su temporada y lo social en pausa se quedan escondidos.
OPCIONES_DE_LOS_MENUS = '''() => [...document.querySelectorAll('#tira > div')].map(menu =>
  [...menu.querySelectorAll('.mega a, .mega button')].filter(opcion => getComputedStyle(opcion).display !== 'none')
    .map(opcion => opcion.getAttribute('href') || ''))'''
# El panel cabe, nada lo tapa y, con él abierto, la página no se ensancha (en un celular eso la encoge o la deja deslizarse de lado).
PANEL_A_LA_VISTA = '''ancho => { const panel = document.querySelector('#tira > div.abierto > .mega'); if (!panel) return false;
  const caja = panel.getBoundingClientRect(), arriba = document.elementFromPoint(caja.left + caja.width / 2, caja.top + 12);
  return caja.left >= -1 && caja.right <= ancho + 1 && caja.width > 200 && !!arriba && panel.contains(arriba)
      && innerWidth === ancho && document.documentElement.scrollWidth <= ancho; }'''
# Un punto de la pantalla fuera del listón y de su panel. En el celular, sobre el telón; con ratón, donde no haya nada que se pueda pulsar.
PUNTO_FUERA_DEL_MENU = '''() => { const liston = document.querySelector('#tira'), telon = document.querySelector('.telon-menus');
  const hay_telon = getComputedStyle(telon).display !== 'none';
  for (let y = innerHeight - 20; y > 10; y -= 24) for (let x = innerWidth - 20; x > 10; x -= 40) { const ahi = document.elementFromPoint(x, y);
    if (!ahi || liston.contains(ahi)) continue;
    if (hay_telon ? ahi === telon : !ahi.closest('a, button, input, select, textarea, label, summary, [role=button], [tabindex]')) return [x, y]; }
  return null; }'''
HAY_VENTANAS = "() => document.querySelectorAll('.dlg, dialog[open]').length"


def _pagina_de(direccion: str) -> str:
    return direccion[len(ORIGEN) + 1:] if direccion.startswith(ORIGEN) else direccion


async def _centro(pagina, selector: str, cual: int) -> tuple[float, float]:
    caja = await pagina.locator(selector).nth(cual).bounding_box()
    return caja['x'] + caja['width'] / 2, caja['y'] + caja['height'] / 2


async def _toca_el_menu(aparato: Aparato, cual: int) -> None:
    """Un toque en el botón de un menú, como lo da un dedo (si el listón quedó fuera de la pantalla, antes se sube hasta él)."""
    await aparato.pagina.locator('#tira > div > button').nth(cual).scroll_into_view_if_needed()
    x, y = await _centro(aparato.pagina, '#tira > div > button', cual)
    await aparato.pagina.touchscreen.tap(x, y)
    await aparato.pagina.wait_for_timeout(450)


async def _pulsa_fuera(aparato: Aparato) -> bool:
    """Toca (o hace clic) fuera del menú abierto. Devuelve False si el panel no deja ningún sitio libre en la pantalla."""
    punto = await aparato.pagina.evaluate(PUNTO_FUERA_DEL_MENU)
    if punto:
        await (aparato.pagina.touchscreen.tap(*punto) if aparato.es_celular else aparato.pagina.mouse.click(*punto))
        await aparato.pagina.wait_for_timeout(350)
    return bool(punto)


async def revisa_abrir_y_cerrar_al_toque(taller: Chrome, ancho: int) -> None:
    """Abrir y cerrar los ocho menús sin elegir nada: se quedan abiertos, se cierran, y no pasa nada más."""
    aparato, en = await taller.aparato(ancho), ' a %d px' % ancho
    pagina = aparato.pagina
    await aparato.abre('ayuda.html')
    partida, cargas = await aparato.partida_guardada(), []
    pagina.on('framenavigated', lambda marco: marco == pagina.main_frame and cargas.append(marco.url))

    se_quedan, a_la_vista, cierran_con_su_boton, cierran_al_tocar_fuera = [], [], [], []
    for cual, nombre in enumerate(MENUS):
        await _toca_el_menu(aparato, cual)
        await pagina.wait_for_timeout(700)                                   # un panel que se cerrara solo ya lo habría hecho
        se_quedan.append(await pagina.evaluate(MENUS_ABIERTOS) == [nombre])
        a_la_vista.append(await pagina.evaluate(PANEL_A_LA_VISTA, ancho))
        await _toca_el_menu(aparato, cual)
        cierran_con_su_boton.append(await pagina.evaluate(MENUS_ABIERTOS) == [])
        await _toca_el_menu(aparato, cual)
        cierran_al_tocar_fuera.append(await _pulsa_fuera(aparato) and await pagina.evaluate(MENUS_ABIERTOS) == [])
    revisa('menús%s: con un toque, cada uno de los 8 se abre solo él y se queda abierto' % en, all(se_quedan), se_quedan)
    revisa('menús%s: el panel abierto cabe a lo ancho, nada lo tapa y la página no se ensancha' % en, all(a_la_vista), a_la_vista)
    revisa('menús%s: otro toque en su botón lo cierra' % en, all(cierran_con_su_boton), cierran_con_su_boton)
    revisa('menús%s: tocar fuera lo cierra' % en, all(cierran_al_tocar_fuera), cierran_al_tocar_fuera)

    await _toca_el_menu(aparato, 0)
    await _toca_el_menu(aparato, 3)
    revisa('menús%s: al tocar otro menú se cambia a ese, sin elegir nada del primero' % en,
           await pagina.evaluate(MENUS_ABIERTOS) == [MENUS[3]], await pagina.evaluate(MENUS_ABIERTOS))
    await _pulsa_fuera(aparato)
    revisa('menús%s: abrir y cerrar no cambia de página, no abre ventanas y no toca la partida' % en,
           not cargas and _pagina_de(pagina.url) == 'ayuda.html' and not await pagina.evaluate(HAY_VENTANAS)
           and await aparato.partida_guardada() == partida, (cargas, pagina.url))
    revisa('menús%s: sin errores de JavaScript' % en, not aparato.errores, aparato.errores[:3])
    await aparato.cierra()


async def _elige(aparato: Aparato, menu: int, opcion: int, destino: str) -> str:
    """Abre un menú con un toque, toca una opción y devuelve a dónde llevó ('' si no llevó a ningún lado)."""
    pagina = aparato.pagina
    if _pagina_de(pagina.url).split('?')[0].split('#')[0] == destino.split('?')[0].split('#')[0]:
        await aparato.abre(PAGINA_SIN_MENU_PROPIO, 600)                      # para notar que la opción sí lleva a su página
    await _toca_el_menu(aparato, menu)
    try:
        async with pagina.expect_navigation(wait_until='domcontentloaded', timeout=8000):
            await pagina.locator('#tira > div.abierto .mega :is(a, button):visible').nth(opcion).tap(timeout=5000)
    except Exception as error:                                               # no se pudo tocar o no navegó
        return 'no llevó a ningún lado (%s)' % str(error).split('\n')[0][:90]
    llego = _pagina_de(pagina.url)
    await pagina.wait_for_selector('#tira > div > button', timeout=8000)
    await aparato.se_asienta(500)
    return llego


async def revisa_las_opciones(taller: Chrome, ancho: int, todas: bool) -> None:
    """Elegir: el segundo toque lleva a la página de la opción tocada, y solo a esa."""
    aparato, en = await taller.aparato(ancho), ' a %d px' % ancho
    await aparato.abre('ayuda.html')
    menus = await aparato.pagina.evaluate(OPCIONES_DE_LOS_MENUS)
    revisa('menús%s: los 8 menús traen opciones y todas son enlaces a páginas que existen' % en,
           len(menus) == len(MENUS) and all(menu and all(opcion and existe(opcion) for opcion in menu) for menu in menus),
           [opcion for menu in menus for opcion in menu if not opcion or not existe(opcion)])
    con_accion = [opcion for menu in menus for opcion in menu if 'accion=' in opcion]
    revisa('menús%s: la única opción que hace algo además de abrir una página es «Salir»' % en,
           con_accion == ['ajustes.html?accion=salir'], con_accion)

    desviadas, probadas = [], 0
    for menu, opciones in enumerate(menus):
        for opcion, destino in enumerate(opciones if todas else opciones[:1]):
            if 'accion=salir' in destino:
                continue                                                     # cierra la sesión: se prueba al final
            probadas += 1
            llego = await _elige(aparato, menu, opcion, destino)
            if llego != destino:
                desviadas.append('%s › %s llevó a %s' % (MENUS[menu], destino, llego))
                await aparato.abre(PAGINA_SIN_MENU_PROPIO, 600)
    revisa('menús%s: las %d opciones probadas llevan cada una a su página' % (en, probadas), not desviadas, desviadas[:6])
    revisa('menús%s: ninguna de esas páginas da errores de JavaScript ni pide archivos que no existen' % en,
           not aparato.errores and not aparato.faltan, (aparato.errores[:3], aparato.faltan[:3]))

    if todas:
        await _elige(aparato, len(MENUS) - 1, len(menus[-1]) - 1, menus[-1][-1])
        await aparato.pagina.wait_for_timeout(800)
        revisa('menús%s: «Salir» cierra la sesión cuando se elige (y solo entonces)' % en,
               not (await aparato.partida_guardada())['sesion'])
    await aparato.cierra()


async def revisa_los_menus_con_raton(taller: Chrome) -> None:
    aparato = await taller.aparato(COMPUTADORA)
    pagina, cual = aparato.pagina, 2
    await aparato.abre('ayuda.html')

    async def abiertos() -> list:
        await pagina.wait_for_timeout(200)
        return await pagina.evaluate(MENUS_ABIERTOS)

    x, y = await _centro(pagina, '#tira > div > button', cual)
    await pagina.mouse.move(x, y)
    revisa('menús con ratón: al pasar por encima se asoma el panel', await abiertos() == [MENUS[cual]])
    await pagina.mouse.click(x, y)
    await pagina.mouse.move(600, 760)
    revisa('menús con ratón: con un clic se queda abierto aunque el ratón se vaya', await abiertos() == [MENUS[cual]])
    await pagina.keyboard.press('Escape')
    revisa('menús con ratón: la tecla Escape lo cierra', await abiertos() == [])
    await pagina.mouse.click(x, y)
    revisa('menús con ratón: un clic fuera lo cierra, sin cambiar de página',
           await _pulsa_fuera(aparato) and await abiertos() == [] and _pagina_de(pagina.url) == 'ayuda.html')

    await pagina.locator('#tira > div > button').nth(cual).focus()
    await pagina.keyboard.press('Enter')
    con_enter = await abiertos()
    await pagina.keyboard.press('Tab')
    destino = await pagina.evaluate("document.activeElement.getAttribute('href') || ''")
    async with pagina.expect_navigation(wait_until='domcontentloaded'):
        await pagina.keyboard.press('Enter')
    revisa('menús con teclado: Enter abre, Tab pasa a la primera opción y Enter la elige',
           con_enter == [MENUS[cual]] and destino and _pagina_de(pagina.url) == destino, (con_enter, destino, pagina.url))
    revisa('menús con ratón: sin errores de JavaScript', not aparato.errores, aparato.errores[:3])
    await aparato.cierra()


# ---------------------------------------------------------------- la hoja «Menú» del celular

HOJA_DEL_MENU = '#menu-total'
SECCIONES_ABIERTAS = """() => [...document.querySelectorAll('#menu-total details[open] > summary')].map(titulo => titulo.textContent.trim())"""
OPCIONES_DE_LA_HOJA = """() => [...document.querySelectorAll('#menu-total details > .panel')].map(panel =>
  [...panel.querySelectorAll('a, button')].filter(opcion => getComputedStyle(opcion).display !== 'none').map(opcion => opcion.getAttribute('href') || ''))"""
# La sección abierta cabe a lo ancho, su nombre queda entre la cabecera de la hoja y la barra de abajo, nada tapa lo que
# sigue y la página no se ensancha (en un celular eso la encoge o la deja deslizarse de lado).
SECCION_A_LA_VISTA = """ancho => { const seccion = document.querySelector('#menu-total details[open]'); if (!seccion) return false;
  const medida = nodo => nodo.getBoundingClientRect(), panel = seccion.querySelector('.panel'), nombre = medida(seccion.querySelector('summary')), caja = medida(panel);
  const desde = medida(document.querySelector('.menu-cab')).bottom, hasta = medida(document.querySelector('#abajo')).top;
  const alMedio = document.elementFromPoint(caja.left + caja.width / 2, (Math.max(caja.top, desde) + Math.min(caja.bottom, hasta)) / 2);
  return nombre.top >= desde && nombre.top < hasta && caja.left >= -1 && caja.right <= ancho + 1 && caja.width > 200
      && (caja.top >= hasta || (!!alMedio && panel.contains(alMedio))) && innerWidth === ancho && document.documentElement.scrollWidth <= ancho; }"""


async def _toca_la_seccion(aparato: Aparato, cual: int) -> None:
    """Un toque en una sección de la hoja; si la hoja no está abierta, antes toca «Menú» en la barra de abajo."""
    if not await aparato.pagina.locator(HOJA_DEL_MENU).count():
        await aparato.toca('#abre-menu')
    await aparato.pagina.locator(HOJA_DEL_MENU + ' details > summary').nth(cual).tap()
    await aparato.pagina.wait_for_timeout(250)


async def revisa_la_hoja_del_menu(taller: Chrome, ancho: int) -> None:
    aparato, en = await taller.aparato(ancho), ' a %d px' % ancho
    pagina = aparato.pagina
    await aparato.abre('ayuda.html')
    partida, cargas = await aparato.partida_guardada(), []
    pagina.on('framenavigated', lambda marco: marco == pagina.main_frame and cargas.append(marco.url))

    se_quedan, a_la_vista = [], []
    for cual, nombre in enumerate(MENUS):                                    # sin plegar la anterior: se pliega sola
        await _toca_la_seccion(aparato, cual)
        se_quedan.append(await pagina.evaluate(SECCIONES_ABIERTAS) == [nombre])
        a_la_vista.append(await pagina.evaluate(SECCION_A_LA_VISTA, ancho))
    revisa('hoja%s: con un toque, cada uno de los 8 menús se abre solo él' % en, all(se_quedan), se_quedan)
    revisa('hoja%s: el menú abierto cabe, su nombre queda a la vista y la página no se ensancha' % en, all(a_la_vista), a_la_vista)
    await _toca_la_seccion(aparato, len(MENUS) - 1)
    revisa('hoja%s: otro toque en su nombre lo cierra' % en, await pagina.evaluate(SECCIONES_ABIERTAS) == [])
    en_la_hoja, en_el_liston = await pagina.evaluate(OPCIONES_DE_LA_HOJA), await pagina.evaluate(OPCIONES_DE_LOS_MENUS)
    revisa('hoja%s: trae las mismas opciones que el listón, en el mismo orden' % en, en_la_hoja == en_el_liston and len(en_la_hoja) == len(MENUS))
    await aparato.toca('#cierra-menu')
    revisa('hoja%s: «Cerrar» la quita, y abrirla y cerrarla no cambia de página ni toca la partida' % en,
           not await pagina.locator(HOJA_DEL_MENU).count() and not cargas and await aparato.partida_guardada() == partida, cargas)

    desviadas = []
    for cual, opciones in enumerate(en_la_hoja):
        await aparato.abre(PAGINA_SIN_MENU_PROPIO, 600)
        await _toca_la_seccion(aparato, cual)
        async with pagina.expect_navigation(wait_until='domcontentloaded', timeout=8000):
            await pagina.locator(HOJA_DEL_MENU + ' details[open] .panel').locator('a, button').first.tap(timeout=5000)
        if _pagina_de(pagina.url) != opciones[0]:
            desviadas.append((MENUS[cual], opciones[0], pagina.url))
    revisa('hoja%s: la primera opción de cada menú lleva a su página' % en, not desviadas, desviadas)
    revisa('hoja%s: sin errores de JavaScript ni archivos que falten' % en,
           not aparato.errores and not aparato.faltan, (aparato.errores[:3], aparato.faltan[:3]))
    await aparato.cierra()


# ---------------------------------------------------------------- mochila

async def revisa_la_mochila(taller: Chrome, ancho: int) -> None:
    aparato = await taller.aparato(ancho)
    await aparato.abre('mochila.html', 1800)
    recuadros = await aparato.pagina.evaluate('''() => [...document.querySelectorAll('main .caja > h2')].map(titulo =>
        [titulo.textContent.trim().replace(/ \\(\\d+\\)$/, ''), Math.round(titulo.getBoundingClientRect().top + scrollY)])''')
    alturas = [altura for _, altura in recuadros]
    revisa('mochila a %d px: Tu comida, Tu mochila, Tu Botiquín, Pinceles mágicos y Accesorios, de arriba a abajo' % ancho,
           [titulo for titulo, _ in recuadros] == RECUADROS_DE_LA_MOCHILA and alturas == sorted(alturas), recuadros)
    await aparato.cierra()


# ---------------------------------------------------------------- lugares: sin clima y sin noche

LA_ILUSTRACION = '.mapa, .escena22, .interior, .mirador'
RASTROS_DEL_CLIMA_Y_LA_NOCHE = '''() => { const dibujo = document.querySelector('%s'), imagen = dibujo && dibujo.querySelector('img');
  const filtros = []; for (let nodo = imagen; nodo && nodo !== document.documentElement; nodo = nodo.parentElement) {
    const estilo = getComputedStyle(nodo); if (estilo.filter !== 'none' || +estilo.opacity < 1) filtros.push(nodo.className + ' ' + estilo.filter + ' ' + estilo.opacity); }
  return { imagen: imagen ? (imagen.currentSrc || imagen.src).split('/').pop() : '', filtros,
           clima: [...document.querySelectorAll('.tiempo-hoy, .clima238, .lluvia, .niebla')].length + (document.body.dataset.tiempo ? 1 : 0) }; }''' % LA_ILUSTRACION


async def _mira_el_lugar(aparato: Aparato, lugar: str) -> tuple[dict, float]:
    """Lo que se sabe de la ilustración de un lugar y qué tan clara se ve en pantalla (0 negro, 1 blanco)."""
    await aparato.abre(lugar, 1600)
    dibujo = aparato.pagina.locator(LA_ILUSTRACION).first
    await dibujo.evaluate("dibujo => dibujo.scrollIntoView({ block: 'center' })")      # lejos de las barras de arriba y de abajo
    foto = Image.open(io.BytesIO(await dibujo.screenshot())).convert('L')
    return await aparato.pagina.evaluate(RASTROS_DEL_CLIMA_Y_LA_NOCHE), ImageStat.Stat(foto).mean[0] / 255


async def revisa_los_lugares(taller: Chrome, ancho: int) -> None:
    de_noche, de_dia = await taller.aparato(ancho, hora=NOCHE), await taller.aparato(ancho, hora=MEDIODIA)
    for lugar in LUGARES_DE_MUESTRA:
        (noche, luz_de_noche), (dia, luz_de_dia) = await _mira_el_lugar(de_noche, lugar), await _mira_el_lugar(de_dia, lugar)
        nombre = lugar.split('.')[0]
        revisa('lugares a %d px: %s usa de noche la misma ilustración que de día, sin filtros que la oscurezcan' % (ancho, nombre),
               noche['imagen'] and noche['imagen'] == dia['imagen'] and not noche['filtros'], noche)
        revisa('lugares a %d px: %s se ve igual de claro a las %d h que a las %d h' % (ancho, nombre, NOCHE, MEDIODIA),
               abs(luz_de_noche - luz_de_dia) <= DIFERENCIA_DE_LUZ_TOLERADA, (round(luz_de_noche, 3), round(luz_de_dia, 3)))
        revisa('lugares a %d px: %s no muestra estados del tiempo' % (ancho, nombre), not noche['clima'] and not dia['clima'], (noche, dia))
    revisa('lugares a %d px: sin errores de JavaScript' % ancho, not de_noche.errores and not de_dia.errores, de_noche.errores[:3])
    await de_noche.cierra()
    await de_dia.cierra()


# ---------------------------------------------------------------- todas las páginas en el celular

MIDE_LA_PAGINA = r'''() => {
  for (const animacion of document.getAnimations()) if (animacion.effect.getComputedTiming().endTime < Infinity) animacion.finish();   // en las páginas de atrás se quedan a medias (el vendedor ambulante entra de lado)
  const ancho = document.documentElement.clientWidth;
  const nombre = nodo => (nodo.tagName.toLowerCase() + (nodo.id ? '#' + nodo.id : '') + (typeof nodo.className === 'string' && nodo.className ? '.' + nodo.className.trim().split(/\s+/).slice(0, 2).join('.') : '')).slice(0, 60);
  const visible = nodo => { const caja = nodo.getBoundingClientRect(), estilo = getComputedStyle(nodo); return caja.width > 1 && caja.height > 1 && estilo.visibility !== 'hidden' && estilo.display !== 'none' && +estilo.opacity > 0.05; };
  const fijo = nodo => { for (let n = nodo; n && n !== document.documentElement; n = n.parentElement) if (/fixed|sticky/.test(getComputedStyle(n).position)) return true; return false; };
  const se_desliza = nodo => { for (let n = nodo.parentElement; n && n !== document.body; n = n.parentElement) if (/(auto|scroll|hidden|clip)/.test(getComputedStyle(n).overflowX)) return true; return false; };
  const fuera = [];
  for (const nodo of document.querySelectorAll('body *')) { if (!visible(nodo)) continue; const caja = nodo.getBoundingClientRect();
    const asoma_cortado = caja.right > ancho + 2 || (caja.left < -2 && caja.right > 0);      // lo que se guarda entero fuera de la pantalla (el enlace «Saltar al contenido») no cuenta
    if (asoma_cortado && caja.width < 3000 && !se_desliza(nodo) && !fijo(nodo) && !fuera.some(otro => otro.contains(nodo))) fuera.push(nodo); }
  return { desborde: Math.max(document.documentElement.scrollWidth, innerWidth) - ancho, fuera: fuera.slice(0, 4).map(nombre),
           rotas: [...document.images].filter(imagen => imagen.complete && !imagen.naturalWidth && visible(imagen)).map(imagen => imagen.getAttribute('src')).slice(0, 4),
           enlaces: [...new Set([...document.querySelectorAll('a[href]')].map(enlace => enlace.getAttribute('href')))] }; }'''
EL_ACOMODO = '''() => { const alto = selector => { const nodo = document.querySelector(selector); return nodo ? Math.round(nodo.getBoundingClientRect().height) : -1; };
  const companera = document.querySelector('#comp'), caja = companera && companera.getBoundingClientRect();
  return { jugador: alto('#jugador'), ir_a: alto('.ir-a'), fondo_del_jugador: getComputedStyle(document.querySelector('#jugador')).backgroundColor,
           companera_a_la_derecha: !caja || caja.width < 2 || caja.left > innerWidth / 2 }; }'''
VENTANAS_ABIERTAS = '''() => [...document.querySelectorAll('.dlg, dialog[open], #menu-total, .mn-temas, [role=dialog], [role=alertdialog]')]
  .filter(ventana => ventana.getBoundingClientRect().width > 0).map(ventana => { const caja = ventana.querySelector('.dlg-caja') || ventana, medida = caja.getBoundingClientRect();
    const se_desliza = /auto|scroll/.test(getComputedStyle(caja).overflowY) || /auto|scroll/.test(getComputedStyle(ventana).overflowY);
    return medida.left >= -1 && medida.right <= innerWidth + 1 && (medida.height <= innerHeight || se_desliza); })'''


def _enlaces_rotos(enlaces: list[str]) -> list[str]:
    propios = [enlace for enlace in enlaces if not re.match(r'([a-z]+:|#|//)', enlace)]
    return [enlace for enlace in propios if not existe(enlace)]


async def mide_las_paginas(aparato: chrome.Aparato) -> dict[str, dict]:
    """Lo que mide MIDE_LA_PAGINA en cada página del sitio, de cuatro en cuatro."""
    pendientes = sorted(pagina.name for pagina in SITIO.glob('*.html') if pagina.name not in PAGINAS_SIN_JUGADOR)
    medidas = {}

    async def mide_las_que_queden() -> None:
        hoja = await aparato.contexto.new_page()
        aparato.vigila(hoja)
        while pendientes:
            pagina = pendientes.pop(0)
            await hoja.goto(ORIGEN + '/' + pagina, wait_until='load')
            await hoja.wait_for_timeout(1500)
            await hoja.evaluate(chrome.APARTA_LOS_AVISOS)
            medidas[pagina] = await hoja.evaluate(MIDE_LA_PAGINA)
        await hoja.close()

    await asyncio.gather(*[mide_las_que_queden() for _ in range(4)])
    return medidas


def revisa_que_quepan(en: str, medidas: dict[str, dict]) -> None:
    desbordan = {pagina: (medida['desborde'], medida['fuera']) for pagina, medida in medidas.items() if medida['desborde'] > 1 or medida['fuera']}
    revisa('celular%s: las %d páginas caben a lo ancho, sin nada que se salga' % (en, len(medidas)), not desbordan, list(desbordan.items())[:4])


async def revisa_las_tabletas(taller: Chrome) -> None:
    aparato = await taller.aparato(TABLETAS[0])
    revisa_que_quepan(' en tableta', await mide_las_paginas(aparato))
    await aparato.cierra()


async def revisa_todas_las_paginas(taller: Chrome, ancho: int) -> None:
    aparato, en = await taller.aparato(ancho), ' a %d px' % ancho
    medidas = await mide_las_paginas(aparato)
    revisa_que_quepan(en, medidas)
    rotas = {pagina: medida['rotas'] for pagina, medida in medidas.items() if medida['rotas']}
    sin_destino = {pagina: _enlaces_rotos(medida['enlaces']) for pagina, medida in medidas.items() if _enlaces_rotos(medida['enlaces'])}
    revisa('celular%s: sin imágenes rotas' % en, not rotas, list(rotas.items())[:4])
    revisa('celular%s: todos los enlaces llevan a páginas que existen' % en, not sin_destino, list(sin_destino.items())[:4])
    revisa('celular%s: sin errores de JavaScript ni archivos que falten' % en,
           not aparato.errores and not aparato.faltan, (aparato.errores[:3], aparato.faltan[:3]))

    await aparato.abre('isla.html', 1500)
    acomodo = await aparato.pagina.evaluate(EL_ACOMODO)
    revisa('celular%s: la barra del jugador es de un renglón y no deja ver la página por detrás' % en,
           0 < acomodo['jugador'] <= 64 and not acomodo['fondo_del_jugador'].endswith(', 0)'), acomodo)
    revisa('celular%s: «Ir a» ocupa un solo renglón y la criatura que acompaña queda a la derecha' % en,
           0 < acomodo['ir_a'] <= 60 and acomodo['companera_a_la_derecha'], acomodo)
    await aparato.cierra()


async def revisa_las_ventanas(taller: Chrome) -> None:
    """Las ventanas que se abren encima de la página, en un celular chico: caben o se deslizan."""
    ancho, alto = CELULAR_CHICO
    aparato = await taller.aparato(ancho, alto=alto)
    pagina, caben = aparato.pagina, {}

    async def anota(nombre: str) -> None:
        await pagina.wait_for_timeout(500)
        ventanas = await pagina.evaluate(VENTANAS_ABIERTAS)
        caben[nombre] = bool(ventanas) and all(ventanas)

    await pagina.goto(ORIGEN + '/index.html')
    await aparato.se_asienta(1500)
    await aparato.toca('#abre-menu')
    await anota('menú de abajo')
    await aparato.abre('tiendas.html?hoja=mercado', 1500)
    await aparato.toca('.tarjeta.comprable:not(.agotado)')
    await anota('confirmar una compra')
    await pagina.goto(ORIGEN + '/isla.html?accion=manantial')
    await anota('postal del manantial')
    await aparato.abre('ajustes.html', 1500)
    await aparato.toca('#pieles-dyn button')
    await anota('elegir tema')
    revisa('celular de %d × %d: las ventanas caben o se deslizan' % (ancho, alto), all(caben.values()), caben)
    await aparato.cierra()


# ---------------------------------------------------------------- los Mitpets ya no se visten

# Anota, en la página principal, lo que cada criatura lleva puesto cuando se manda a dibujar al motor.
ESPIA_DEL_MOTOR = '''(() => { const anota = pedido => { try { if (pedido && pedido.pet) (top.__puesto_al_dibujar = top.__puesto_al_dibujar || []).push(Object.keys(pedido.pet.acc || {}).length); } catch (error) {} };
  addEventListener('message', evento => anota(evento.data));
  const manda = Worker.prototype.postMessage; Worker.prototype.postMessage = function (pedido) { anota(pedido); return manda.apply(this, arguments); }; })();'''
VISTE_A_LAS_CRIATURAS = '''partida => { const puesto = %s; puesto.forEach((piezas, cual) => { partida.pets[cual].acc = piezas; });
  partida.owned = %s; partida.coins = 500000; }''' % (json.dumps(PUESTO_ANTES), json.dumps(PIEZAS))
RETRATOS_IGUALES = '''async puesto => { const criatura = { name: 'Prueba', species: 'pelusi', c1: '#f4a261', c2: '#fff', c3: '#333', eye: '#333', pattern: 'liso', eyes: 'brillantes',
    mouth: 'sonrisa', cheeks: true, size: 1, build: 1, growth: 999, paint: null, needs: { h: 85, e: 85, f: 85, l: 85 } };
  const vestida = await MITOPIA_CLASICA.retrato(Object.assign({}, criatura, { acc: puesto })), sin_nada = await MITOPIA_CLASICA.retrato(Object.assign({}, criatura, { acc: {} }));
  return !!vestida && vestida === sin_nada; }'''
RECUADRO_DE_ACCESORIOS = '''() => { const recuadro = [...document.querySelectorAll('main .caja')].find(caja => /^Accesorios/.test((caja.querySelector('h2') || {}).textContent || ''));
  return recuadro ? { titulo: recuadro.querySelector('h2').textContent, piezas: recuadro.querySelectorAll('.tarjeta').length, enlazadas: recuadro.querySelectorAll('a.tarjeta').length,
                      nota: (recuadro.querySelector('.nota') || {}).textContent || '' } : null; }'''
ENCARGO_DE_PELUSI = '''() => { const texto = document.querySelector('main').innerText, desde = texto.indexOf('Pelusi · Tienda de Magia de Pelusi');
  return desde < 0 ? '' : texto.slice(desde, texto.indexOf('premio final', desde)); }'''
VENTANA = "() => { const ventana = document.querySelector('.dlg'); return ventana ? { texto: ventana.innerText, enlaces: [...ventana.querySelectorAll('a[href]')].map(enlace => enlace.getAttribute('href')) } : null; }"


async def revisa_los_atuendos(taller: Chrome, ancho: int) -> None:
    aparato, en = await taller.aparato(ancho, antes_de_cargar=ESPIA_DEL_MOTOR), ' a %d px' % ancho
    pagina = aparato.pagina
    await aparato.abre('ayuda.html')
    await aparato.cambia_la_partida(VISTE_A_LAS_CRIATURAS)
    antes = await aparato.partida_guardada()
    revisa('atuendos%s: (preparación) la partida guardada trae dos criaturas vestidas y %d piezas' % (en, len(PIEZAS)),
           antes['puesto'][:2] == list(PUESTO_ANTES) and antes['accesorios'] == PIEZAS, antes)

    dibujadas = []                                   # cuántas piezas llevaba cada criatura que se mandó a dibujar
    for con_criaturas in PAGINAS_CON_CRIATURAS:
        await aparato.abre(con_criaturas, 2200)
        dibujadas += await pagina.evaluate('top.__puesto_al_dibujar || []')
    revisa('atuendos%s: en %d páginas con criaturas, ninguna se manda a dibujar con algo puesto' % (en, len(PAGINAS_CON_CRIATURAS)),
           len(dibujadas) >= len(PUESTO_ANTES) and not any(dibujadas), dibujadas)
    revisa('atuendos%s: una criatura de otra jugadora que llegue vestida se dibuja igual que sin nada' % en,
           await pagina.evaluate(RETRATOS_IGUALES, PUESTO_ANTES[0]))
    ahora = await aparato.partida_guardada()
    revisa('atuendos%s: la partida queda sin nada puesto y con las mismas %d piezas (no se pierde ninguna)' % (en, len(PIEZAS)),
           all(puesto == {} for puesto in ahora['puesto']) and ahora['accesorios'] == PIEZAS, ahora)

    await aparato.abre('criatura.html', 1800)
    retrato = await pagina.evaluate("() => { const retrato = document.querySelector('#criatura-dyn img[data-criatura]'); return !!retrato && retrato.naturalWidth > 0; }")
    revisa('atuendos%s: el perfil muestra el retrato y ya no ofrece el Vestidor' % en,
           retrato and not await pagina.locator('main a', has_text='Vestidor').count())

    await aparato.abre('mochila.html', 1800)
    recuadro = await pagina.evaluate(RECUADRO_DE_ACCESORIOS)
    revisa('atuendos%s: la mochila muestra las %d piezas, también las que estaban puestas, y dice para qué sirven' % (en, len(PIEZAS)),
           bool(recuadro) and recuadro['piezas'] == len(PIEZAS) and not recuadro['enlazadas'] and 'trueque' in recuadro['nota'], recuadro)
    await aparato.abre('tienda.html?hoja=almacen', 1500)
    almacen = await pagina.evaluate("document.querySelector('main').innerText")
    revisa('atuendos%s: el Almacén rápido deja mover las %d piezas a la tienda' % (en, len(PIEZAS)),
           all(pieza in almacen for pieza in ('Sombrero de mago', 'Corona de flores', 'Corona real', 'Peineta floral')))

    await aparato.abre('diarias.html?hoja=encargos', 1500)
    encargo = await pagina.evaluate(ENCARGO_DE_PELUSI)
    revisa('atuendos%s: el encargo de Pelusi pide reunir piezas (ya no vestir) y avanza con las que se tienen' % en,
           'El escaparate de Pelusi' in encargo and 'Reúne 3 accesorios en tu colección' in encargo
           and 'Paso 1 de 4' not in encargo and not re.search(r'vist|ponle|póngale', encargo, re.I), encargo)

    await aparato.abre('tiendas.html?hoja=boutique', 1800)
    await aparato.toca('main .tarjeta.comprable:not(.agotado)')
    await aparato.toca('.dlg a', 'Comprar')
    await pagina.wait_for_timeout(1800)
    comprado, despues = await pagina.evaluate(VENTANA), await aparato.partida_guardada()
    revisa('atuendos%s: al comprar una pieza, la ventana dice que está en la mochila y lleva a la mochila' % en,
           bool(comprado) and 'Ya está en tu mochila' in comprado['texto'] and comprado['enlaces'] == ['mochila.html']
           and len(despues['accesorios']) == len(PIEZAS) + 1, comprado)

    await aparato.abre('ciudad-caldera.html', 1500)
    letreros = await pagina.evaluate('''() => [...document.querySelectorAll('a[href*="sastreria"], area[href*="sastreria"]')].map(letrero => letrero.getAttribute('href'))''')
    await aparato.abre(SASTRERIA, 1500)
    lugar = await pagina.evaluate("() => ({ lugar: document.documentElement.dataset.lugar || '', recibe: (document.querySelector('.anf254') || {}).innerText || '' })")
    revisa('atuendos%s: la Sastrería de Tuercas, que abría el Vestidor, abre su propia tienda con su anfitrión' % en,
           letreros and set(letreros) == {SASTRERIA} and lugar['lugar'] == 'caldera-sastreria-de-tuercas' and 'te recibe' in lugar['recibe'], (letreros, lugar))
    revisa('atuendos%s: sin errores de JavaScript ni archivos que falten' % en,
           not aparato.errores and not aparato.faltan, (aparato.errores[:3], aparato.faltan[:3]))
    await aparato.cierra()


# ---------------------------------------------------------------- buscador

RESULTADOS = "() => [...document.querySelectorAll('#buscar-dyn a[href]')].map(enlace => enlace.getAttribute('href'))"


async def revisa_el_buscador(taller: Chrome, ancho: int) -> None:
    aparato = await taller.aparato(ancho)
    hallados = {}
    for palabra in BUSQUEDAS:
        await aparato.abre('buscar.html?q=' + palabra, 2200)
        hallados[palabra] = await aparato.pagina.evaluate(RESULTADOS)
    rotos = {palabra: _enlaces_rotos(enlaces) for palabra, enlaces in hallados.items() if _enlaces_rotos(enlaces)}
    revisa('buscador a %d px: los resultados de %s llevan a páginas que existen' % (ancho, ', '.join(BUSQUEDAS)), not rotos, rotos)
    revisa('buscador a %d px: «boutique» e «isla» siguen encontrando sus páginas' % ancho,
           'tiendas.html?hoja=boutique' in hallados['boutique'] and 'isla.html' in hallados['isla'], hallados)
    revisa('buscador a %d px: sin errores de JavaScript' % ancho, not aparato.errores, aparato.errores[:3])
    await aparato.cierra()


# ---------------------------------------------------------------- todo junto

async def menus(taller: Chrome) -> None:
    for ancho in TABLETAS:
        await revisa_abrir_y_cerrar_al_toque(taller, ancho)
    await revisa_las_opciones(taller, TABLETAS[0], todas=True)
    await revisa_las_opciones(taller, TABLETAS[1], todas=False)
    await revisa_los_menus_con_raton(taller)


async def hoja(taller: Chrome) -> None:
    for ancho in CELULARES:
        await revisa_la_hoja_del_menu(taller, ancho)


async def mochila(taller: Chrome) -> None:
    for ancho in (CELULARES[0], COMPUTADORA):
        await revisa_la_mochila(taller, ancho)


async def lugares(taller: Chrome) -> None:
    for ancho in (CELULARES[0], COMPUTADORA):
        await revisa_los_lugares(taller, ancho)


async def celular(taller: Chrome) -> None:
    for ancho in CELULARES:
        await revisa_todas_las_paginas(taller, ancho)
    await revisa_las_tabletas(taller)
    await revisa_las_ventanas(taller)


async def atuendos(taller: Chrome) -> None:
    for ancho in (CELULARES[0], COMPUTADORA):
        await revisa_los_atuendos(taller, ancho)


async def busca(taller: Chrome) -> None:
    await revisa_el_buscador(taller, CELULARES[0])


CON_NAVEGADOR = {'menus': menus, 'hoja': hoja, 'mochila': mochila, 'lugares': lugares, 'celular': celular, 'atuendos': atuendos, 'buscador': busca}


async def revisa_con_navegador(temas: list[str]) -> None:
    async with async_playwright() as playwright:
        navegador = await playwright.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'))
        taller = Chrome(navegador)
        for tema in temas:
            await CON_NAVEGADOR[tema](taller)
        await navegador.close()


def main() -> None:
    global SITIO
    argumentos = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    argumentos.add_argument('--sitio', default=str(SITIO), help='raíz del sitio (por omisión, este repositorio)')
    argumentos.add_argument('--solo', default='', help='temas a revisar, separados por comas: archivos, ' + ', '.join(CON_NAVEGADOR))
    opciones = argumentos.parse_args()
    SITIO = pathlib.Path(opciones.sitio).resolve()
    chrome.sirve_el_sitio(SITIO)
    temas = [tema for tema in opciones.solo.split(',') if tema] or ['archivos', *CON_NAVEGADOR]

    if 'archivos' in temas:
        revisa_los_archivos()
    asyncio.run(revisa_con_navegador([tema for tema in temas if tema in CON_NAVEGADOR]))
    print('\n%d revisiones bien, %d mal' % (len(bien), len(mal)))
    for que in mal:
        print('  MAL ' + que)
    sys.exit(1 if mal else 0)


if __name__ == '__main__':
    main()
