"""Mirar no cuenta como jugar: lo que el portal anota con solo abrir una página no sube a la nube.

La portada recuerda la última Aventura que abriste y la mudanza hasta qué paso ya se festejó. Si eso contara como
un cambio de la partida, abrir una página en un aparato subiría la partida y le ganaría a lo que se jugó en otro
aparato y todavía no subía. Por eso va todo en ``clasico.mirado``, fuera de la huella con la que la nube compara.

Un jugador en su celular contra el Supabase de mentira sobre Postgres real: el mismo andamio de
herramientas/v256/pruebas (ahí dice cómo levantar el Postgres local).

Uso:  python3 pruebas/nube_al_mirar.py        CHROME=<ejecutable> si Chrome no está en /usr/bin/google-chrome
"""
import asyncio
import json
import os
import pathlib
import sys

from playwright.async_api import async_playwright

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'v256' / 'pruebas'))
from nube_de_pruebas import Dispositivo, Nube, base_nueva      # noqa: E402  (el andamio vive con las pruebas de v25.6)

LA_NUBE_TERMINA_MS = 6000        # lo que tarda la nube en comparar y, si hace falta, subir
PASOS_CUMPLIDOS = 2              # adoptar y la primera comida

bien, mal = [], []


def revisa(que: str, cumple, detalle='') -> None:
    (bien if cumple else mal).append(que)
    print(('OK  ' if cumple else 'MAL ') + que + (' · ' + str(detalle)[:400] if detalle and not cumple else ''))


async def lo_mirado(aparato: Dispositivo) -> dict:
    """Lo que este aparato tiene anotado como «mirado» en la partida."""
    return await aparato.pagina.evaluate("""() => {
        const uid = sessionStorage.getItem('mitopia_sesion_tmp') || localStorage.getItem('mitopia_sesion');
        return ((MITOPIA_CLASICA.lee(uid) || {}).clasico || {}).mirado || {};
    }""")


async def cumple_un_paso_de_la_mudanza(aparato: Dispositivo) -> None:
    """Avance de verdad: la primera comida ya está dada y premiada, guardado como lo guarda el portal."""
    await aparato.pagina.evaluate("""pasos => {
        const uid = sessionStorage.getItem('mitopia_sesion_tmp') || localStorage.getItem('mitopia_sesion');
        const partida = MITOPIA_CLASICA.lee(uid);
        partida.stats.comidas = 1; partida.clasico.m236.guia.p = pasos; partida.last = Date.now();
        MITOPIA_CLASICA.escribe(uid, partida);
    }""", PASOS_CUMPLIDOS)


def en_la_nube(nube: Nube) -> dict:
    version, mirado = nube.sql("select version, datos->'clasico'->'mirado' from partidas")[0]
    return {'version': version, 'mirado': json.loads(mirado) if isinstance(mirado, str) else (mirado or {})}


async def abrir_una_aventura_no_sube_nada(nube: Nube, celular: Dispositivo) -> None:
    for pagina in ('aventura.html?hoja=isla', 'aventura.html?hoja=aurora'):       # la primera visita a cada una sí deja huella
        await celular.abre(pagina, LA_NUBE_TERMINA_MS)
    antes = en_la_nube(nube)
    await celular.abre('aventura.html?hoja=isla', LA_NUBE_TERMINA_MS)
    revisa('la portada anota la última Aventura que abriste', (await lo_mirado(celular)).get('aventura') == 'isla', await lo_mirado(celular))
    revisa('…y volver a abrir una Aventura no sube la partida', en_la_nube(nube)['version'] == antes['version'], (antes, en_la_nube(nube)))
    await celular.abre('index.html', LA_NUBE_TERMINA_MS)
    revisa('la portada tampoco sube nada con solo abrirla', en_la_nube(nube)['version'] == antes['version'], (antes, en_la_nube(nube)))


async def ver_un_festejo_no_sube_nada(nube: Nube, celular: Dispositivo) -> None:
    await cumple_un_paso_de_la_mudanza(celular)
    await celular.pagina.wait_for_timeout(LA_NUBE_TERMINA_MS)
    antes = en_la_nube(nube)
    await celular.abre('mochila.html', LA_NUBE_TERMINA_MS)
    revisa('el paso cumplido se festeja en la página que sigue', await celular.pagina.evaluate("!!document.querySelector('aside.mudanza.mud-festejo')"))
    revisa('la mudanza anota que ese festejo ya se vio', (await lo_mirado(celular)).get('festejo') == PASOS_CUMPLIDOS, await lo_mirado(celular))
    revisa('…y ver el festejo no sube la partida', en_la_nube(nube)['version'] == antes['version'], (antes, en_la_nube(nube)))
    await celular.abre('mochila.html', LA_NUBE_TERMINA_MS)
    revisa('el festejo sale una sola vez', not await celular.pagina.evaluate("!!document.querySelector('aside.mudanza.mud-festejo')"))


async def lo_mirado_viaja_con_el_avance(nube: Nube, celular: Dispositivo) -> None:
    antes = en_la_nube(nube)
    await celular.gana(4321)
    await celular.pagina.wait_for_timeout(LA_NUBE_TERMINA_MS)
    despues = en_la_nube(nube)
    revisa('el avance de verdad sí sube', despues['version'] > antes['version'] and nube.partida()['monedas'] == 4321, (antes, despues))
    revisa('…y lleva lo mirado, para que el otro aparato no repita el festejo',
           despues['mirado'].get('festejo') == PASOS_CUMPLIDOS and despues['mirado'].get('aventura') == 'isla', despues)


async def main() -> None:
    base_nueva()
    async with async_playwright() as playwright:
        chrome = await playwright.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'))
        nube = Nube(chrome)
        celular = await nube.dispositivo(390, 844, celular=True)
        await nube.crea_la_cuenta(celular, 'Luna', 'kipo', 'Mishi')
        for pagina in ('index.html', 'mochila.html'):          # el primer día deja sus misiones y su primer festejo
            await celular.abre(pagina, LA_NUBE_TERMINA_MS)

        await abrir_una_aventura_no_sube_nada(nube, celular)
        await ver_un_festejo_no_sube_nada(nube, celular)
        await lo_mirado_viaja_con_el_avance(nube, celular)
        revisa('sin errores de JavaScript en ninguna página', not nube.errores, nube.errores[:3])
        await chrome.close()
    print('\n%d bien, %d mal' % (len(bien), len(mal)))
    sys.exit(1 if mal else 0)


if __name__ == '__main__':
    asyncio.run(main())
