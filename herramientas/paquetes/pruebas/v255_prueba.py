"""Revisión de v25.5 (paquetes 4, 5 y 6): lugares nuevos, portadas, escudos, muebles y accesorios premium, cierre.

Primero revisa los archivos del sitio y después lo abre en Chrome, en escritorio (1280) y en móvil (390).
Sigue sirviendo en versiones posteriores: lo que cambia con cada versión (su número, la noticia que va primero en la
portada, la clave de los retratos) se comprueba como «al menos lo de v25.5».

Uso:  python3 v255_prueba.py
      SITIO=<raíz> para revisar otra copia del sitio · CHROME=<ejecutable> si Chrome no está en /usr/bin/google-chrome
Necesita playwright (pip install playwright) y Pillow. Usa el servidor de pruebas de herramientas/site.py.
"""
import asyncio
import hashlib
import importlib.util
import json
import os
import pathlib
import re
import sys

from PIL import Image
from playwright.async_api import async_playwright

AQUI = pathlib.Path(__file__).resolve().parent
PAQUETES = AQUI.parent
HERRAMIENTAS = PAQUETES.parent
sys.path.insert(0, str(PAQUETES))

from comun import parches                                          # noqa: E402  (después de ajustar sys.path)

_modulo = importlib.util.spec_from_file_location('sitio_de_pruebas', str(HERRAMIENTAS / 'site.py'))
servidor = importlib.util.module_from_spec(_modulo)
_modulo.loader.exec_module(servidor)
servidor.ROOT = pathlib.Path(os.environ.get('SITIO') or HERRAMIENTAS.parent)
SITIO, ORIGEN = servidor.ROOT, servidor.ORI

VERSION = '25.5'
ANCHOS = (1280, 390)
MOTORES = ('motor/arte-w.js', 'motor/arte.html', 'motor/juegos.html', 'motor/motor.html')
TAMANOS_DE_PORTADA = {'': 320, '-2x': 640, '-3x': 960, '-4x': 1280, '-6x': 1920}
# Tienen portada y página de juego, pero no son de los 27 del Salón: se llega a ellos por un recuadro aparte (v26.0).
MODOS_APARTE = ('escalada',)
CHIMENEA, TAPETE = 'm24_chimenea_dragon_dormido', 'm24_tapete_constelacion_viva'     # estrenan dibujo
LAMPARA = 'm24_lampara_medusa_de_cristal'                                            # conserva el que ya tenía
LUGAR_NUEVO = ('records.html', 'heroes-palacio-de-los-heroes', 'Palacio de los Héroes', 'ciudad-heroes.html')

bien, mal = [], []


def revisa(que: str, cumple, detalle='') -> None:
    (bien if cumple else mal).append(que)
    print(('OK  ' if cumple else 'MAL ') + que + (' · ' + str(detalle)[:400] if detalle and not cumple else ''))


def lee(relativa: str) -> str:
    return (SITIO / relativa).read_text(encoding='utf-8')


def dato(nombre: str):
    return json.loads((PAQUETES / 'datos' / (nombre + '.json')).read_text(encoding='utf-8'))


def medida(relativa: str) -> tuple[int, int]:
    with Image.open(SITIO / relativa) as imagen:
        return imagen.size


# ---------------------------------------------------------------- archivos

def revisa_lugares() -> None:
    lugares_js = lee('lugares.js')
    lugares, tierras = parches.lee_tabla(lugares_js, 'var LUGARES = '), parches.lee_tabla(lugares_js, 'var TIERRAS = ')
    por_tierra = {tierra: sum(1 for clave in lugares if clave.startswith(tierra + '-')) for tierra in tierras}
    revisa('lugares: 69 en 9 tierras (Héroes 6, Oasis 4, Draco 6)',
           len(lugares) == 69 and len(tierras) == 9 and (por_tierra['heroes'], por_tierra['oasis'], por_tierra['draco']) == (6, 4, 6), por_tierra)
    nuevos = [clave for clave in lugares if clave.split('-')[0] in ('heroes', 'oasis')] + ['draco-puerto-de-dirigibles', 'draco-barrio-de-las-gargolas']
    faltan = [clave + sufijo for clave in nuevos for sufijo in ('-640.avif', '-640.webp', '-1280.avif', '-1280.webp', '-1920.avif', '-1920.webp', '-2688.avif')
              if not (SITIO / 'img/interiores' / ('int-' + clave + sufijo)).is_file()]
    revisa('lugares: los 12 nuevos tienen sus 7 tamaños de imagen', len(nuevos) == 12 and not faltan, faltan[:5])
    sin_letrero = [clave for clave in nuevos if '%s?en=%s"' % (lugares[clave][0], clave) not in lee(tierras[clave.split('-')[0]][1])]
    revisa('lugares: cada lugar nuevo tiene su letrero en el mapa de su tierra', not sin_letrero, sin_letrero)


def revisa_portadas() -> list[str]:
    """Revisa las portadas y devuelve los juegos del Salón."""
    con_portada = sorted(ruta.name[:-len('-6x.webp')] for ruta in (SITIO / 'img/juegos').glob('*-6x.webp'))
    del_salon = [juego for juego in con_portada if juego not in MODOS_APARTE]
    malas = [juego + sufijo for juego in con_portada for sufijo, ancho in TAMANOS_DE_PORTADA.items()
             if not (SITIO / 'img/juegos' / (juego + sufijo + '.webp')).is_file()
             or medida('img/juegos/%s%s.webp' % (juego, sufijo)) != (ancho, ancho * 9 // 16)]
    revisa('portadas: 27 juegos del Salón, y cada portada en 5 tamaños de 16:9', len(del_salon) == 27 and not malas, malas[:5] or len(del_salon))
    sin_inicio = [juego for juego in con_portada
                  if not re.search(r'<div class="portada-juego"><img src="img/juegos/%s-2x\.webp" srcset="[^"]*-6x\.webp 1920w"' % juego, lee('juego-%s.html' % juego))]
    revisa('portadas: cada juego abre con su portada antes de «¡Jugar!»', not sin_inicio, sin_inicio)
    tarjetas = re.findall(r'<div class="marco-obj portada"><img src="img/juegos/([a-z0-9-]+)\.webp"', lee('juegos.html'))
    revisa('portadas: el Salón de juegos muestra los 27 en tarjetas con portada', sorted(set(tarjetas)) == del_salon, len(set(tarjetas)))
    return del_salon


def revisa_escudos() -> None:
    tierras = dato('tierras')
    faltan = ['esc-%s-%d.webp' % (tierra, lado) for tierra in tierras for lado in (64, 128, 256)
              if not (SITIO / 'img/escudos' / ('esc-%s-%d.webp' % (tierra, lado))).is_file()
              or medida('img/escudos/esc-%s-%d.webp' % (tierra, lado)) != (lado, lado)]
    revisa('escudos: 10 escudos (9 tierras y Mitopía) en 3 tamaños cuadrados', len(tierras) == 10 and not faltan, faltan[:5])
    sin_escudo = [info['pagina'] for tierra, info in tierras.items()
                  if 'class="escudo" src="img/escudos/esc-%s-64.webp"' % tierra not in lee(info['pagina'])]
    revisa('escudos: cada mapa lleva su escudo en el encabezado', not sin_escudo, sin_escudo)
    portal = lee('portal.js')
    revisa('escudos: portal.js define $escudo una sola vez', portal.count('function $escudo(') == 1 and portal.count('/* escudos */') == 1)


def proporcion(relativa: str) -> float:
    ancho, alto = medida(relativa)
    return ancho / alto


def revisa_muebles() -> None:
    portal = lee('portal.js')
    filas = {fila[0]: fila for fila in parches.lee_tabla(portal, 'MB243=')}
    halos = parches.lee_tabla(portal, 'var FX244=')
    de_v246 = parches.lee_tabla(portal, 'var ASP=')              # proporción que v24.6 pone encima de la de MB243
    muebles = [info['objeto'] for info in dato('premium').values() if info['objeto'].startswith('m24_')]
    malos = []
    for mueble in muebles:
        dibujo, halo = 'img/objetos/arte/%s.webp' % mueble, 'img/objetos/fx/%s.webp' % mueble
        if not (SITIO / dibujo).is_file() or not (SITIO / halo).is_file():
            malos.append(mueble + ': falta un archivo')
        elif (abs(proporcion(dibujo) - filas[mueble][7]) > 0.01 or mueble in de_v246 or mueble not in halos
              or max(medida(dibujo)) > 560):
            malos.append(mueble)
    revisa('muebles: los que estrenan dibujo lo tienen, con su resplandor, su proporción en MB243 y su caja en FX244',
           muebles and not malos, malos[:5])
    desfasados = [mueble for mueble, aspecto in de_v246.items()
                  if abs(proporcion('img/objetos/arte/%s.webp' % mueble) - aspecto) > 0.01]
    revisa('muebles: los de v24.6 que conservan su dibujo conservan también su proporción', not desfasados, desfasados[:5])
    revisa('muebles: la Lámpara medusa, que conserva su dibujo, sigue siendo de techo', filas[LAMPARA][3] == 'techo', filas[LAMPARA])


def revisa_accesorios() -> None:
    accesorios = [info['objeto'] for info in dato('premium').values() if info['objeto'].startswith('o24_')]
    faltan = [objeto for objeto in accesorios if not (SITIO / 'img/objetos/arte' / (objeto + '.webp')).is_file()]
    revisa('accesorios: los que estrenan dibujo lo tienen', accesorios and not faltan, faltan)
    cajas_por_motor, sin_capas = [], []
    for motor in MOTORES:
        texto = lee(motor)
        cajas = parches.lee_tabla(texto, 'var N24A=')
        cajas_por_motor.append(json.dumps({objeto: cajas[objeto] for objeto in accesorios}, sort_keys=True))
        sin_capas += ['%s: %s-%s' % (motor, objeto, capa)                # N26: capas «d» (delante) y «t» (detrás; 0 si no tiene)
                      for objeto, pieza in parches.lee_tabla(texto, 'var N26=').items() for capa in 'dt'
                      if pieza[capa] and not (SITIO / 'img/objetos/puestos' / ('%s-%s.webp' % (objeto, capa))).is_file()]
    revisa('accesorios: los cuatro motores les dan la misma caja sobre la criatura', len(set(cajas_por_motor)) == 1)
    revisa('accesorios: cada pieza hecha a la medida (N26) conserva sus capas', not sin_capas, sin_capas[:5])


def revisa_el_cierre() -> None:
    trabajador = lee('sw.js')
    manifiesto = parches.lee_tabla(trabajador, 'const MAN=')
    viejos = [archivo for archivo, huella in manifiesto.items()
              if not (SITIO / archivo).is_file() or hashlib.sha256((SITIO / archivo).read_bytes()).hexdigest()[:8] != huella]
    revisa('cierre: el manifiesto sin conexión está al día', not viejos, viejos[:6])
    huella = hashlib.sha256(parches.json_compacto(manifiesto).encode()).hexdigest()[:10]
    version = json.loads(lee('version.json'))
    revisa('cierre: versión %s o posterior y huella iguales en sw.js y version.json' % VERSION,
           float(version['version']) >= float(VERSION) and version['huella'] == huella
           and "CACHE='mitopia-clasica-%s'" % huella in trabajador, version)
    revisa('cierre: los escudos chicos entran a la copia sin conexión y los interiores nuevos no',
           'img/escudos/esc-heroes-64.webp' in manifiesto and not any('int-heroes-' in archivo or 'int-oasis-' in archivo for archivo in manifiesto))
    noticia = 'id="n%s"' % VERSION.replace('.', '-')
    portada = lee('index.html')
    revisa('cierre: la noticia sigue en su mes y la portada conserva las 3 más nuevas',
           noticia in lee('heraldo-2026-12.html') and len(re.findall(r'<article class="noticia', portada)) == 3)
    claves_de_retratos = [int(clave) for clave in re.findall(r'"a(\d+)",a\.species', lee('portal.js'))]
    revisa('cierre: el pie dice la versión publicada y la clave de retratos es la de v%s o una posterior' % VERSION,
           '"v%s"' % version['version'] in lee('portal.js')
           and max(claves_de_retratos, default=0) >= int(VERSION.replace('.', '')), claves_de_retratos)


# ---------------------------------------------------------------- navegador

def criatura(especie: str, accesorios: dict) -> dict:
    return {'name': especie, 'species': especie, 'c1': '#f4a261', 'c2': '#fff', 'c3': '#333', 'eye': '#333', 'pattern': 'liso',
            'eyes': 'brillantes', 'mouth': 'sonrisa', 'cheeks': True, 'size': 1, 'build': 1, 'persona': 'juguetona',
            'acc': accesorios, 'needs': {'h': 85, 'e': 85, 'f': 85, 'l': 85}, 'growth': 999, 'paint': None}


DIBUJA_CON_EL_MOTOR = '''async (pedidos) => {
  const marco = document.createElement('iframe'); marco.src = 'motor/arte.html?modo=arte'; document.body.appendChild(marco);
  await new Promise(listo => addEventListener('message', function oye(e) { if (e.data && e.data.tipo === 'listo') { removeEventListener('message', oye); listo(); } }));
  const dibujos = {};
  for (let vuelta = 0; vuelta < 3; vuelta++) for (const [id, pet] of pedidos) dibujos[id] = await new Promise(listo => {
    const oye = e => { if (e.data && e.data.tipo === 'criatura' && e.data.id === id) { removeEventListener('message', oye); listo(e.data.svg || ''); } };
    addEventListener('message', oye); marco.contentWindow.postMessage({ tipo: 'criatura', id, pet, o: { expr: 'happy', pose: 'stand' } }, '*');
  });
  return dibujos; }'''

# Carga las imágenes de un selector (también las perezosas) y dice cuántas hay y cuáles no cargaron.
IMAGENES = '''async (selector) => {
  const imagenes = [...document.querySelectorAll(selector)];
  for (const imagen of imagenes) { imagen.loading = 'eager'; try { await imagen.decode(); } catch (error) {} }
  return { cuantas: imagenes.length, rotas: imagenes.filter(i => !i.naturalWidth).map(i => i.getAttribute('src')) }; }'''

DESBORDE = 'document.documentElement.scrollWidth - document.documentElement.clientWidth'

EL_CUARTO = '''(ids) => { const cuarto = document.querySelector('.cuarto243'), alto = cuarto.getBoundingClientRect();
  const pieza = id => { const a = cuarto.querySelector('a.mb24[href$="id=' + id + '"]'); if (!a) return null;
    const caja = a.getBoundingClientRect(), halo = a.querySelector('img.fx244');
    return { zona: [...a.classList].find(c => c.startsWith('t-')).slice(2), base: (alto.bottom - caja.bottom) / alto.height,
             techo: (caja.top - alto.top) / alto.height, halo: !!halo && halo.naturalWidth > 0 }; };
  return Object.fromEntries(ids.map(id => [id, pieza(id)])); }'''


class Navegador:
    """Chrome con el sitio servido desde disco, sin salir a la red; anota errores de JavaScript y archivos pedidos."""

    def __init__(self, chrome, estado_base: dict):
        self.chrome, self.estado_base = chrome, estado_base
        self.errores, self.pedidos = [], []

    def estado_con(self, cambio) -> dict:
        """Copia del estado de prueba (una cuenta con criaturas) con ``cambio(partida)`` aplicado."""
        estado = json.loads(json.dumps(self.estado_base))
        for guardado in estado['origins'][0]['localStorage']:
            if re.fullmatch(r'mitopia_v1:[^:]+', guardado['name']):
                partida = json.loads(guardado['value'])
                cambio(partida)
                guardado['value'] = json.dumps(partida)
        return estado

    async def pagina(self, ancho: int, estado: dict | None = None):
        contexto = await self.chrome.new_context(viewport={'width': ancho, 'height': 850}, service_workers='block',
                                                 storage_state=estado or self.estado_base)
        await contexto.route(ORIGEN + '/**', servidor.serve)
        await contexto.route(lambda url: not url.startswith(ORIGEN) and not re.match(r'(data|blob|about):', url), lambda ruta: ruta.abort())
        pagina = await contexto.new_page()
        pagina.on('pageerror', lambda error: self.errores.append(str(error)[:200]))
        pagina.on('request', lambda pedido: pedido.url.startswith(ORIGEN + '/')
                  and self.pedidos.append(pedido.url[len(ORIGEN) + 1:].split('?')[0].split('#')[0]))
        return contexto, pagina


async def abre(pagina, direccion: str, espera: int = 800) -> None:
    await pagina.goto(ORIGEN + '/' + direccion)
    await pagina.wait_for_timeout(espera)


async def revisa_las_paginas(navegador: Navegador, ancho: int, juego: str) -> None:
    contexto, pagina = await navegador.pagina(ancho)
    en = ' a %d px' % ancho
    pagina_del_lugar, clave, nombre, tierra = LUGAR_NUEVO

    await abre(pagina, '%s?en=%s' % (pagina_del_lugar, clave))
    lugar = await pagina.evaluate('''() => { const q = s => document.querySelector(s), escena = q('.escena22.lug254 img'), escudo = q('.lugar254 img.escudo');
      return { lugar: document.documentElement.dataset.lugar || '', pastilla: (q('.lugar254') || {}).innerText || '', escena: !!escena && escena.naturalWidth > 0,
               escudo: !!escudo && escudo.naturalWidth > 0, recibe: (q('.anf254') || {}).innerText || '', volver: (q('a.volver') || { dataset: {} }).dataset.padre || '' }; }''')
    revisa('lugar nuevo%s: %s abre con su escena, su pastilla con escudo, su anfitrión y regreso a su tierra' % (en, nombre),
           lugar['lugar'] == clave and lugar['escena'] and lugar['escudo'] and nombre in lugar['pastilla'] and 'te recibe' in lugar['recibe'] and lugar['volver'] == tierra, lugar)
    revisa('lugar nuevo%s: sin desbordar a lo ancho' % en, await pagina.evaluate(DESBORDE) <= 1)

    await abre(pagina, tierra)
    escudo = await pagina.evaluate(IMAGENES, '.titulo-pag img.escudo')
    portadas = await pagina.evaluate(IMAGENES, '.marco-obj.portada img')
    revisa('mapa de la tierra%s: escudo en el encabezado y portadas en las tarjetas de sus juegos' % en,
           escudo['cuantas'] == 1 and not escudo['rotas'] and portadas['cuantas'] >= 3 and not portadas['rotas'], (escudo, portadas))
    revisa('mapa de la tierra%s: sin desbordar a lo ancho' % en, await pagina.evaluate(DESBORDE) <= 1)

    await abre(pagina, 'mapa.html')
    escudos = await pagina.evaluate(IMAGENES, 'img.escudo')
    revisa('mapa del mundo%s: su escudo y el de las 9 tierras' % en, escudos['cuantas'] >= 10 and not escudos['rotas'], escudos)

    await abre(pagina, 'pasaporte.html')
    sellos = await pagina.evaluate(IMAGENES, '.pasaporte .sello img.escudo')
    revisa('pasaporte%s: cada sello de tierra lleva su escudo' % en, sellos['cuantas'] >= 9 and not sellos['rotas'], sellos)
    revisa('pasaporte%s: sin desbordar a lo ancho' % en, await pagina.evaluate(DESBORDE) <= 1)

    await abre(pagina, 'juego-%s.html' % juego)
    inicio = await pagina.evaluate('''() => { const portada = document.querySelector('.portada-juego img'), jugar = document.querySelector('#jugar');
      return { portada: !!portada && portada.naturalWidth >= 320, jugar: !!jugar && jugar.offsetParent !== null }; }''')
    revisa('juego%s: la portada se ve antes de empezar y el botón «¡Jugar!» está a la vista' % en, inicio['portada'] and inicio['jugar'], inicio)
    revisa('juego%s: sin desbordar a lo ancho' % en, await pagina.evaluate(DESBORDE) <= 1)

    await abre(pagina, 'index.html')
    portada = await pagina.evaluate('''() => ({ primera: (document.querySelector('article.noticia[id]') || {}).id || '', pie: (document.querySelector('footer') || document.body).innerText })''')
    # Una versión se puede publicar después de otra de número más alto: su noticia va primero y el pie conserva el más alto.
    publicada = json.loads(lee('version.json'))['version']
    noticias = re.findall(r'<article class="noticia[^"]*" id="n([0-9-]+)"', lee('noticias.html'))
    revisa('portada%s: la noticia más nueva va primero y el pie dice la versión del sitio' % en,
           portada['primera'] == 'n' + noticias[0] and 'v' + publicada in portada['pie'], (portada['primera'], noticias[:2]))
    await contexto.close()


async def revisa_el_cuarto(navegador: Navegador, ancho: int) -> None:
    zonas = [lugar[3] for lugar in parches.lee_tabla(lee('portal.js'), 'LUG=')]
    en = ' a %d px' % ancho

    def con_tres_piezas(partida: dict) -> None:                  # en la partida, un lugar se guarda como su número + 1
        partida.setdefault('clasico', {})['cuarto'] = {
            CHIMENEA: zonas.index('piso') + 1, TAPETE: zonas.index('tapete') + 1, LAMPARA: zonas.index('techo') + 1}

    contexto, pagina = await navegador.pagina(ancho, navegador.estado_con(con_tres_piezas))
    await abre(pagina, 'cuarto.html', 1200)
    cuarto = await pagina.evaluate(EL_CUARTO, [CHIMENEA, TAPETE, LAMPARA])
    chimenea, tapete, lampara = cuarto[CHIMENEA], cuarto[TAPETE], cuarto[LAMPARA]
    revisa('cuarto%s: la chimenea, con dibujo nuevo, se ve en el piso con su resplandor' % en,
           bool(chimenea) and chimenea['zona'] == 'piso' and chimenea['halo'], chimenea)
    revisa('cuarto%s: el tapete queda acostado en el piso (no sube de la mitad del cuarto)' % en,
           bool(tapete) and tapete['techo'] > 0.5 and 0 <= tapete['base'] < 0.1, tapete)
    revisa('cuarto%s: la lámpara, que conserva su dibujo, sigue colgada del techo' % en,
           bool(lampara) and lampara['zona'] == 'techo', lampara)
    revisa('cuarto%s: sin desbordar a lo ancho' % en, await pagina.evaluate(DESBORDE) <= 1)
    await contexto.close()


async def revisa_el_motor(navegador: Navegador) -> None:
    contexto, pagina = await navegador.pagina(1280)
    await abre(pagina, '404.html', 200)
    especies = ('pompon', 'aullo', 'aeris', 'kipo')
    accesorios = {info['objeto'] for info in dato('premium').values() if info['objeto'].startswith('o24_')}
    ranura_de = {objeto: caja[4] for objeto, caja in parches.lee_tabla(lee('motor/arte.html'), 'var N24A=').items() if len(caja) > 4}
    pedidos = [['%s|%s' % (especie, objeto), criatura(especie, {ranura_de[objeto]: objeto})] for especie in especies for objeto in sorted(accesorios)]
    dibujos = {id_: re.sub(r'href="data:[^"]*"', 'href=""', svg) for id_, svg in (await pagina.evaluate(DIBUJA_CON_EL_MOTOR, pedidos)).items()}
    rotos = [id_ for id_, svg in dibujos.items() if not svg.startswith('<svg') or 'NaN' in svg or 'undefined' in svg]
    revisa('motor: los accesorios con dibujo nuevo se dibujan en %d especies, sin números rotos' % len(especies),
           len(dibujos) == len(especies) * len(accesorios) and not rotos, rotos[:5])
    sin_vestir = [id_ for id_, svg in dibujos.items() if 'class="acc-%s"' % ranura_de[id_.split('|')[1]] not in svg]
    revisa('motor: cada accesorio queda puesto en su ranura', not sin_vestir, sin_vestir[:5])
    await contexto.close()


async def main() -> None:
    revisa_lugares()
    juegos = revisa_portadas()
    revisa_escudos()
    revisa_muebles()
    revisa_accesorios()
    revisa_el_cierre()

    estado = json.loads((HERRAMIENTAS / 'mejoras' / 'v249_estado.json').read_text(encoding='utf-8'))
    async with async_playwright() as playwright:
        chrome = await playwright.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'))
        navegador = Navegador(chrome, estado)
        for ancho in ANCHOS:
            await revisa_las_paginas(navegador, ancho, juegos[0])
            await revisa_el_cuarto(navegador, ancho)
        await revisa_el_motor(navegador)
        await chrome.close()
    no_estan = sorted({archivo for archivo in navegador.pedidos if archivo and not archivo.endswith('/') and not (SITIO / archivo).is_file()})
    revisa('ningún archivo pedido falta en el sitio', not no_estan, no_estan[:8])
    revisa('sin errores de JavaScript', not navegador.errores, navegador.errores[:5])

    print('\n%d bien, %d mal' % (len(bien), len(mal)))
    for que in mal:
        print('MAL:', que)
    sys.exit(1 if mal else 0)


if __name__ == '__main__':
    asyncio.run(main())
