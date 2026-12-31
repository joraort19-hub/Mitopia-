"""Revisión de v25.9 · una partida en línea llega al servidor con su categoría y las tablas la muestran aparte.

Un jugador con cuenta en la nube juega Carrera de lava con una criatura de Zancada: primero con el talento activo y
después con «Entrar sin talento». Se revisa lo que quedó en la base y lo que enseñan las tablas de la semana
(records.html?hoja=torneo) y el Salón de la fama mundial (plaza.html?hoja=jugadores). El Supabase es de mentira, sobre Postgres real.

Necesita un Postgres local (ver LEEME.md de v256); la base de pruebas se crea de nuevo en cada corrida.
Uso:  python3 v259_nube.py        CHROME=<ejecutable> si Chrome no está en /usr/bin/google-chrome
"""
import asyncio
import os
import pathlib
import sys

from playwright.async_api import async_playwright

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'v256' / 'pruebas'))

from nube_de_pruebas import Dispositivo, Nube, base_nueva  # noqa: E402  (va después de poner la ruta)

JUEGO, TALENTO = 'lava', 'zancada'
ESPECIE_DE_ZANCADA = 'zig'
VINCULO_DE_NIVEL_3 = 120                 # puntos de vínculo: el nivel 2 pide 30 y el 3 pide 100
# Lo que el portal le pasa al juego: sin cuenta atrás, sin sonido, por WebGL2 y con partidas de 5 segundos.
PAGINA_DEL_JUEGO = 'juego.html?hoja=%s&j3d=rapido%%26mudo%%26gl%%26dur%%3D5' % JUEGO
DIBUJA_SIN_TARJETA_GRAFICA = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
ESPERA_DEL_JUEGO_MS = 120_000
MARCAS_RECONOCIBLES = (1111, 2222)       # (sin talento, con talento): más altas que cualquier partida de 5 segundos
APARTA_LOS_AVISOS = 'document.querySelectorAll(".dlg, .avisos236").forEach(aviso => aviso.remove())'

bien, mal = [], []


def revisa(que: str, cumple, detalle='') -> None:
    (bien if cumple else mal).append(que)
    print(('OK  ' if cumple else 'MAL ') + que + (' · ' + str(detalle)[:400] if detalle and not cumple else ''))


async def juega(nube: Nube, aparato: Dispositivo, sin_talento: bool) -> None:
    """Una partida completa desde la página del juego; termina cuando el servidor ya guardó la marca."""
    pagina = aparato.pagina
    marcas_antes = nube.sql('select count(*) from records')[0][0]
    await aparato.abre(PAGINA_DEL_JUEGO, 2500)
    await pagina.evaluate(APARTA_LOS_AVISOS)
    if sin_talento:
        await pagina.check('#entra-sin-talento')
    await pagina.click('#jugar')
    marco = await (await pagina.wait_for_selector('#applet iframe')).content_frame()
    # Como función y no como expresión: la página del juego no deja evaluar texto (su política de seguridad).
    await marco.wait_for_function('() => !!(window.__mj && window.__mj.fin)', timeout=ESPERA_DEL_JUEGO_MS)
    for _ in range(40):                                  # el registro viaja después del final: hasta 10 segundos
        if nube.sql('select count(*) from records')[0][0] > marcas_antes:
            return
        await pagina.wait_for_timeout(250)


async def tabla_de_la_semana(aparato: Dispositivo, con_talento: bool) -> str:
    pagina = aparato.pagina
    await pagina.select_option('.sel239', JUEGO)
    await pagina.select_option('.cat259', '1' if con_talento else '')
    await pagina.wait_for_timeout(1500)
    return await aparato.ve('.ts239')


async def fama_mundial(aparato: Dispositivo, con_talento: bool) -> str:
    pagina = aparato.pagina
    juego, categoria = pagina.locator('select[aria-label="Juego"]'), pagina.locator('select[aria-label="Tabla"]')
    await juego.select_option(JUEGO)
    await categoria.select_option('1' if con_talento else '')
    await pagina.wait_for_timeout(1500)
    return await aparato.ve('.jug-fama')


async def main() -> None:
    base_nueva()
    async with async_playwright() as playwright:
        chrome = await playwright.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'),
                                                  args=DIBUJA_SIN_TARJETA_GRAFICA)
        nube = Nube(chrome)
        compu = await nube.dispositivo(1280, 850)
        await nube.crea_la_cuenta(compu, 'Luna', ESPECIE_DE_ZANCADA, 'Ziggy')
        await compu.abre('mapa.html')
        await compu.pagina.evaluate("""vinculo => {
            const cuenta = sessionStorage.getItem('mitopia_sesion_tmp') || localStorage.getItem('mitopia_sesion');
            const partida = MITOPIA_CLASICA.lee(cuenta);
            partida.pets[0].vin = vinculo;
            MITOPIA_CLASICA.escribe(cuenta, partida);
        }""", VINCULO_DE_NIVEL_3)

        await juega(nube, compu, sin_talento=False)
        marcas = dict(nube.sql("select talento, puntos from records where juego = '%s'" % JUEGO))
        revisa('la partida con talento llega al servidor en la categoría de su talento', list(marcas) == [TALENTO], marcas)

        await juega(nube, compu, sin_talento=True)
        marcas = dict(nube.sql("select talento, puntos from records where juego = '%s'" % JUEGO))
        revisa('la partida sin talento se guarda aparte, sin tocar la otra', sorted(marcas) == ['', TALENTO], marcas)
        de_la_semana = dict(nube.sql("select talento, puntos from records_semana where juego = '%s'" % JUEGO))
        revisa('la tabla de la semana guarda las mismas dos marcas', de_la_semana == marcas, de_la_semana)

        # Para que las tablas no puedan confundirse, cada categoría queda con una marca distinta y reconocible.
        for tabla in ('records', 'records_semana'):
            nube.sql("update %s set puntos = case when talento = '' then %d else %d end returning 1" % ((tabla,) + MARCAS_RECONOCIBLES))
        for pagina, lee_la_tabla, que_es in (('records.html?hoja=torneo', tabla_de_la_semana, 'tablas de la semana'),
                                             ('plaza.html?hoja=jugadores', fama_mundial, 'Salón de la fama mundial')):
            await compu.abre(pagina, 4000)
            for con_talento, categoria in ((False, 'sin talento'), (True, 'con talento')):
                tabla = await lee_la_tabla(compu, con_talento)
                suya, ajena = ('{:,}'.format(MARCAS_RECONOCIBLES[i]) for i in ((1, 0) if con_talento else (0, 1)))
                revisa('%s, %s: sale Luna con la marca de esa categoría y no con la otra' % (que_es, categoria),
                       'Luna' in tabla and suya in tabla and ajena not in tabla, tabla)

        revisa('sin errores de JavaScript en ninguna página', not nube.errores, nube.errores[:3])
        await chrome.close()
    print('\n%d bien, %d mal' % (len(bien), len(mal)))
    sys.exit(1 if mal else 0)


if __name__ == '__main__':
    asyncio.run(main())
