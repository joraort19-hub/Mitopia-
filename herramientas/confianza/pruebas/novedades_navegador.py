"""Revisión en navegador · El Heraldo por meses y «Qué hay de nuevo», sin cuenta y sin servidor.

Necesita ``pip install playwright`` y Chrome (variable CHROME; por omisión, /usr/bin/google-chrome).

Uso:  python3 novedades_navegador.py [carpeta para capturas]
"""
import asyncio
import importlib.util
import os
import pathlib
import sys

from playwright.async_api import async_playwright

HERRAMIENTAS = pathlib.Path(__file__).resolve().parents[2]
_molde = importlib.util.spec_from_file_location('sitio_de_pruebas', str(HERRAMIENTAS / 'site.py'))
servidor = importlib.util.module_from_spec(_molde)
_molde.loader.exec_module(servidor)
ORIGEN = 'https://mitopia.test'
servidor.ROOT, servidor.ORI = HERRAMIENTAS.parent, ORIGEN
CAPTURAS = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
APARATOS = {'computadora': {'viewport': {'width': 1280, 'height': 850}},
            'celular': {'viewport': {'width': 390, 'height': 844}, 'is_mobile': True, 'has_touch': True}}
fallos = []


def revisa(que: str, bien, visto='') -> None:
    print(('bien  ' if bien else 'MAL   ') + que + ('' if bien else ' · se vio: %s' % (visto,)))
    if not bien:
        fallos.append(que)


async def sirve(ruta) -> None:
    if ruta.request.url.startswith((ORIGEN, 'data:', 'blob:')):
        await servidor.serve(ruta)
    else:
        await ruta.abort()


async def revisa_en(navegador, nombre: str, opciones: dict) -> None:
    contexto = await navegador.new_context(service_workers='block', device_scale_factor=2, **opciones)
    await contexto.route('**/*', sirve)
    pagina = await contexto.new_page()
    errores = []
    pagina.on('pageerror', lambda error: errores.append(str(error)))

    async def abre(direccion: str) -> None:
        await pagina.goto('about:blank')
        await pagina.goto('%s/%s' % (ORIGEN, direccion))
        await pagina.wait_for_timeout(900)

    async def captura(como: str) -> None:
        if CAPTURAS:
            CAPTURAS.mkdir(parents=True, exist_ok=True)
            await pagina.screenshot(path=str(CAPTURAS / ('%s-%s.png' % (como, nombre))), full_page=False)

    async def cabe(donde: str) -> None:
        sobra = await pagina.evaluate('document.documentElement.scrollWidth - innerWidth')
        revisa('%s: %s cabe a lo ancho' % (nombre, donde), sobra <= 0, sobra)

    await abre('noticias.html')
    cuantas = await pagina.locator('main article.noticia').count()
    revisa(nombre + ': noticias.html enseña las seis más nuevas', cuantas == 6, cuantas)
    await cabe('noticias.html')
    await pagina.locator('#meses').scroll_into_view_if_needed()
    await captura('noticias-meses')

    await abre('noticias.html#n25-0')
    revisa(nombre + ': un enlace viejo llega a la página de su mes', pagina.url.endswith('/heraldo-2026-12.html#n25-0'), pagina.url)
    como = await pagina.evaluate('(() => { const n = document.getElementById("n25-0"), r = n.getBoundingClientRect(); '
                                 'return [n.querySelector("details").open, r.top >= -1 && r.top < innerHeight / 2] })()')
    revisa(nombre + ': la noticia queda abierta y a la vista', como == [True, True], como)
    await cabe('la página del mes con una noticia abierta')
    await captura('noticia-abierta')

    otra = pagina.locator('#n24-9')
    await otra.locator('summary').click()
    revisa(nombre + ': las demás se abren con un toque', await otra.locator('.archivada-cuerpo').is_visible())
    renglon = await otra.locator('summary').bounding_box()
    revisa(nombre + ': el renglón se toca sin esfuerzo', renglon['height'] >= 44, renglon)
    gusta = otra.locator('.meg')
    antes = await gusta.inner_text()
    await gusta.click()
    await pagina.wait_for_timeout(300)
    aviso = await pagina.evaluate('document.querySelector("#aviso").innerText')
    revisa(nombre + ': «Me gusta» responde (sin cuenta, invita a entrar)', 'ntra' in aviso or await gusta.inner_text() != antes, aviso)

    await abre('noticias.html?hoja=novedades')
    await cabe('noticias.html?hoja=novedades')
    await captura('novedades')
    grupos = pagina.locator('.epocas details')
    abiertos = await pagina.evaluate('[...document.querySelectorAll(".epocas details")].map(d => d.open)')
    revisa(nombre + ': solo el grupo más nuevo viene abierto', abiertos[0] and not any(abiertos[1:]), abiertos)
    await grupos.nth(1).locator('summary').click()
    enlace = grupos.nth(1).locator('ol a').first
    destino = await enlace.get_attribute('href')
    await enlace.click()
    await pagina.wait_for_url('**/' + destino)
    await pagina.wait_for_load_state()
    revisa(nombre + ': cada versión lleva a su noticia, abierta', pagina.url.endswith(destino) and await pagina.evaluate(
        'document.getElementById(location.hash.slice(1)).querySelector("details").open'), pagina.url)
    revisa(nombre + ': sin errores de JavaScript', not errores, errores)
    await contexto.close()


async def principal() -> None:
    async with async_playwright() as playwright:
        navegador = await playwright.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'),
                                                     args=['--no-proxy-server'])
        for nombre, opciones in APARATOS.items():
            await revisa_en(navegador, nombre, opciones)
        await navegador.close()
    print('\n%s' % ('TODO BIEN' if not fallos else '%d fallos' % len(fallos)))
    sys.exit(bool(fallos))


if __name__ == '__main__':
    asyncio.run(principal())
