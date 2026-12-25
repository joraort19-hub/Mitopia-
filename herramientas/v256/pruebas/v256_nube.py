"""Revisión de v25.6 · la partida en la nube se baja sola, sin preguntar, y sin perder avance.

Un jugador con dos dispositivos (computadora y celular) contra un Supabase de mentira sobre Postgres real.

Necesita un Postgres local (ver LEEME.md); la base de pruebas se crea de nuevo en cada corrida.
Uso:  python3 v256_nube.py        CHROME=<ejecutable> si Chrome no está en /usr/bin/google-chrome
"""
import asyncio
import os
import sys

from playwright.async_api import async_playwright

from nube_de_pruebas import Dispositivo, Nube, base_nueva

RECUADRO_VIEJO, AVISO_DEL_RESPALDO = '.nube-choque', '.nube-respaldo'

bien, mal = [], []


def revisa(que: str, cumple, detalle='') -> None:
    (bien if cumple else mal).append(que)
    print(('OK  ' if cumple else 'MAL ') + que + (' · ' + str(detalle)[:400] if detalle and not cumple else ''))


async def sin_avisos(aparato: Dispositivo) -> bool:
    return not await aparato.pagina.evaluate("s => !!document.querySelector(s)", RECUADRO_VIEJO + ',' + AVISO_DEL_RESPALDO)


async def toca(aparato: Dispositivo, boton: str) -> None:
    """Toca un botón del aviso del respaldo; si el aviso no está, no hace nada (la revisión que sigue lo dirá)."""
    botones = aparato.pagina.locator(AVISO_DEL_RESPALDO + ' button', has_text=boton)
    if await botones.count():
        await botones.first.click()


async def uno_despues_del_otro(nube: Nube, compu: Dispositivo, celular: Dispositivo) -> None:
    """El caso de todos los días: se juega en uno, después en el otro. Nada cambió «en dos lugares»."""
    for pagina in ('isla.html', 'mochila.html'):
        await celular.abre(pagina)
    revisa('el celular, recién traída la partida, no muestra avisos', await sin_avisos(celular))
    for pagina in ('isla.html', 'mochila.html'):
        await compu.abre(pagina)
        local, en_la_nube = await compu.partida(), nube.partida()
        revisa('compu abre %s después de usar el celular: sin recuadro ni aviso' % pagina, await sin_avisos(compu))
        revisa('compu en %s: queda al día con la nube' % pagina, local['version'] == en_la_nube['version'], (local, en_la_nube))

    await compu.gana(777)
    await compu.pagina.wait_for_timeout(6000)
    revisa('lo ganado en la compu sube solo a la nube', nube.partida()['monedas'] == 777, nube.partida())
    await celular.abre('index.html')
    local = await celular.partida()
    revisa('el celular baja solo lo ganado en la compu', local['monedas'] == 777, local)
    revisa('…sin recuadro, sin aviso y sin guardar respaldo', await sin_avisos(celular) and not local['respaldo'], local)


async def juega_sin_conexion(celular: Dispositivo, monedas: int) -> None:
    celular.con_red = False
    await celular.abre('isla.html', 1500)
    await celular.gana(monedas)
    await celular.abre('mochila.html', 1500)
    celular.con_red = True


async def avance_sin_subir(nube: Nube, compu: Dispositivo, celular: Dispositivo) -> None:
    """El caso raro: se jugó sin conexión en el celular y, mientras, la nube cambió desde la compu."""
    await juega_sin_conexion(celular, 555)
    await compu.gana(888)
    await compu.pagina.wait_for_timeout(6000)
    revisa('sin conexión, lo del celular no llegó a la nube', nube.partida()['monedas'] == 888, nube.partida())

    await celular.abre('mapa.html')
    local, aviso = await celular.partida(), await celular.ve(AVISO_DEL_RESPALDO + ' p')
    revisa('al volver la conexión, el celular baja la partida de la nube sin preguntar', local['monedas'] == 888, local)
    revisa('…y no existe el recuadro de elegir partida', not await celular.pagina.evaluate("s => !!document.querySelector(s)", RECUADRO_VIEJO))
    revisa('…pero avisa que guardó aparte lo que tenía el celular', '555 Mitopuntos' in aviso and local['respaldo'], aviso)
    revisa('el aviso no tapa la página: es un recuadro más del contenido',
           await celular.pagina.evaluate("s => { const aviso = document.querySelector(s); return !!aviso && getComputedStyle(aviso).position === 'static'; }", AVISO_DEL_RESPALDO))
    await celular.abre('isla.html')
    revisa('el aviso sigue en la página siguiente mientras no se elija', '555 Mitopuntos' in await celular.ve(AVISO_DEL_RESPALDO + ' p'))

    await toca(celular, 'Recuperar')
    await celular.pagina.wait_for_timeout(6000)
    local = await celular.partida()
    revisa('«Recuperar la de este dispositivo» devuelve lo del celular', local['monedas'] == 555, local)
    revisa('…lo sube a la nube', nube.partida()['monedas'] == 555, nube.partida())
    revisa('…y quita el aviso y el respaldo', await sin_avisos(celular) and not local['respaldo'], local)
    await compu.abre('index.html')
    local = await compu.partida()
    revisa('la compu recibe después esa partida, sin avisos', local['monedas'] == 555 and await sin_avisos(compu), local)

    await juega_sin_conexion(celular, 444)
    await compu.gana(999)
    await compu.pagina.wait_for_timeout(6000)
    await celular.abre('mapa.html')
    await toca(celular, 'Seguir')
    await celular.abre('isla.html')
    local = await celular.partida()
    revisa('«Seguir con la de la nube» deja la de la nube y ya no avisa',
           local['monedas'] == 999 and nube.partida()['monedas'] == 999 and await sin_avisos(celular) and not local['respaldo'], local)


async def pagina_que_se_quedo_abierta(nube: Nube, compu: Dispositivo, celular: Dispositivo) -> None:
    """La compu se queda con una página abierta mientras se juega en el celular; al volver a ella, se pone al día."""
    await compu.abre('isla.html')
    await celular.abre('index.html')
    await celular.gana(321)
    await celular.pagina.wait_for_timeout(6000)
    cargas = compu.cargas
    await compu.pagina.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
    await compu.pagina.wait_for_timeout(9000)
    local = await compu.partida()
    revisa('al volver a la página abierta en la compu, baja lo del celular', local['monedas'] == 321, local)
    revisa('…con una sola recarga (no se queda recargando)', compu.cargas - cargas == 1, compu.cargas - cargas)
    revisa('…y sin avisos', await sin_avisos(compu) and not local['respaldo'], local)


async def main() -> None:
    base_nueva()
    async with async_playwright() as playwright:
        chrome = await playwright.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'))
        nube = Nube(chrome)
        compu = await nube.dispositivo(1280, 850)
        celular = await nube.dispositivo(390, 844, celular=True)
        await nube.crea_la_cuenta(compu, 'Luna', 'gato', 'Mishi')
        await compu.abre('mapa.html')
        await nube.entra_con_la_cuenta(celular, 'Luna')
        revisa('la cuenta creada en la compu entra en el celular con su partida',
               (await celular.partida())['version'] == nube.partida()['version'], await celular.partida())

        await uno_despues_del_otro(nube, compu, celular)
        await avance_sin_subir(nube, compu, celular)
        await pagina_que_se_quedo_abierta(nube, compu, celular)
        revisa('sin errores de JavaScript en ninguna página', not nube.errores, nube.errores[:3])
        await chrome.close()
    print('\n%d bien, %d mal' % (len(bien), len(mal)))
    sys.exit(1 if mal else 0)


if __name__ == '__main__':
    asyncio.run(main())
