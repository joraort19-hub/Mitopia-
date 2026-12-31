"""Revisión en navegador · las calcomanías entre dos jugadores en línea.

Luna y Sol se mandan calcomanías en el chat de su club, en un muro y en la nota de un regalo, en computadora y en celular. El
servidor las trata como cualquier texto: pasan por sus filtros sin que haya que cambiarlo.

Uso:  MITOPIA_BASE=<base> python3 calcomanias_nube.py [carpeta para las capturas]        (ver ../../centro/pruebas/escenario.py)
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'centro' / 'pruebas'))

from escenario import Dispositivo, Escenario, captura, corre, revisa  # noqa: E402  (va después de poner la ruta)

CONOCE = '''ids => {
    const uid = localStorage.getItem('mitopia_sesion'), partida = MITOPIA_CLASICA.lee(uid);
    partida.clasico.personajes = Object.fromEntries(ids.map(id => [id, '2026-12-01']));
    partida.inv = { ...partida.inv, manzana: 5 }; partida.last = Date.now(); MITOPIA_CLASICA.escribe(uid, partida);
}'''
LAS_DE_SOL = ['r-azulin', 'r-escarchin', 'r-topacio', 'r-gotita', 'r-lucero', 'r-serpentin', 'r-bombon', 'r-canelo', 'r-rocio', 'r-mechas', 'r-otono', 'r-chamuco']


async def abre_la_hoja(aparato: Dispositivo, formulario: str) -> None:
    await aparato.pagina.locator('%s .calco-abre' % formulario).first.click()
    await aparato.pagina.wait_for_selector('.calco-hoja')
    await aparato.pagina.wait_for_timeout(500)


async def cabe(aparato: Dispositivo, donde: str) -> None:
    revisa('%s: nada se sale de la pantalla' % donde, await aparato.pagina.evaluate('() => document.documentElement.scrollWidth <= innerWidth'))


async def recorrido(e: Escenario) -> None:
    luna, sol = await e.aparato(1280, 850), await e.aparato(390, 844, celular=True)
    await e.nube.crea_la_cuenta(luna, 'Luna', 'pompon', 'Copo')
    await e.nube.crea_la_cuenta(sol, 'Sol', 'chispita', 'Trueno')
    await luna.pagina.evaluate(CONOCE, ['r-azulin'])
    await sol.pagina.evaluate(CONOCE, LAS_DE_SOL)
    e.nube.sql("update perfiles set creado = now() - interval '30 days', nivel = 9 returning nick")
    e.nube.enciende_lo_social()
    e.como('Luna', 'select club_crear(1, 1, 1, 1, 1)')
    e.nube.sql("insert into club_miembros(jugador, club) select '%s', min(id) from clubes returning club" % e.id_de('Sol'))

    await e.abre(sol, 'plaza.html?hoja=clubes', 6000)
    await abre_la_hoja(sol, '.chat-form')
    revisa('la hoja enseña las calcomanías ganadas', await sol.pagina.locator('.calco-hoja [data-calco]').count() == len(LAS_DE_SOL))
    await cabe(sol, 'celular, club')
    await sol.pagina.locator('.chat-form').scroll_into_view_if_needed()
    await captura(sol, 'calcomanias-hoja-celular', entera=False)
    await sol.pagina.click('.calco-hoja [data-calco="r-lucero"]')
    await sol.pagina.wait_for_selector('.chat-m .calcos [src*="r-lucero"]', timeout=9000)
    revisa('una calcomanía sola se manda con un toque', e.nube.sql('select texto from club_mensajes')[0][0] == ':lucero:', e.nube.sql('select texto from club_mensajes'))
    await sol.pagina.wait_for_timeout(1500)
    await sol.pagina.fill('.chat-form input', '¡Ganamos el torneo! :canelo:')
    await sol.pagina.press('.chat-form input', 'Enter')
    await sol.pagina.wait_for_timeout(2500)
    await captura(sol, 'calcomanias-club-celular', entera=False)

    await e.abre(luna, 'plaza.html?hoja=clubes', 6000)
    revisa('quien las recibe las ve', await luna.pagina.locator('.chat-m .calco').count() == 2, await luna.ve('.chat-lista'))
    await captura(luna, 'calcomanias-club-computadora', entera=False)

    await e.abre(luna, 'plaza.html?hoja=jugadores&j=' + e.id_de('Sol'), 5000)
    await abre_la_hoja(luna, '.plz-form')
    await luna.pagina.click('.calco-hoja [data-calco="r-azulin"]')
    await luna.pagina.wait_for_selector('.jug-muro .calcos [src*="r-azulin"]', timeout=9000)
    revisa('en un muro también', True)
    await captura(luna, 'calcomanias-muro', entera=False)
    await abre_la_hoja(luna, '.jug-regalo')
    await luna.pagina.click('.calco-hoja [data-calco="r-azulin"]')
    revisa('en la nota de un regalo se escribe y no manda nada', await luna.pagina.input_value('.jug-regalo input') == ':azulin: ')

    await e.abre(sol, 'plaza.html', 6000)
    await cabe(sol, 'celular, Plaza')
    await abre_la_hoja(sol, '.plz-form')
    await captura(sol, 'calcomanias-plaza-celular', entera=False)


if __name__ == '__main__':
    corre(recorrido)
