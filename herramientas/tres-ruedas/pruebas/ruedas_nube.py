"""Revisión en navegador · las tres ruedas con cuenta, en computadora y en celular, y de visita.

Uso:  MITOPIA_BASE=<base> python3 ruedas_nube.py [carpeta para las capturas]        (ver ../../centro/pruebas/escenario.py)
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'centro' / 'pruebas'))

from escenario import SOBRA_A_LO_ANCHO, Dispositivo, Escenario, captura, corre, dice, revisa  # noqa: E402

PAGINAS = {'arbol': 'rueda.html', 'dulce': 'rueda.html?en=dulce-torre-dona', 'aurora': 'rueda.html?en=aurora-carrito-de-la-suerte'}
DIBUJOS = {'arbol': 'fantasia', 'dulce': 'dulce', 'aurora': 'neon'}
GIRAR, CUADRO = '#rueda-dyn [data-girar]', '.dlg'
TORRE_DONA = 'map area[href="rueda.html?en=dulce-torre-dona"]'


def giradas(e: Escenario) -> dict:
    return dict(e.nube.sql("select rueda, n from ruedas_giros where jugador = '%s'" % e.id_de('Luna')))


async def gira(aparato: Dispositivo) -> None:
    await aparato.pagina.click(GIRAR)
    await aparato.pagina.wait_for_selector(CUADRO, timeout=15_000)


async def se_ve_bien(aparato: Dispositivo, rueda: str) -> None:
    dibujo = await aparato.pagina.evaluate("document.querySelector('#rueda .r22, #rueda.r22').dataset.r")
    ancho = await aparato.pagina.evaluate(SOBRA_A_LO_ANCHO)
    revisa('%s: su dibujo, sin salirse de la pantalla' % rueda, dibujo == DIBUJOS[rueda] and ancho <= 0, (dibujo, ancho))


async def con_cuenta(e: Escenario, luna: Dispositivo) -> None:
    for rueda, pagina in PAGINAS.items():
        await e.abre(luna, pagina)
        await se_ve_bien(luna, rueda)
        antes = (await luna.partida())['monedas']
        await gira(luna)
        premio, = e.nube.sql("select (ultimo->>'mp')::int from ruedas_giros where rueda = '%s'" % rueda)[0]
        revisa('%s: la vuelta la sortea el servidor y se paga' % rueda, (await luna.partida())['monedas'] - antes == premio, premio)
        revisa('%s: quedan dos' % rueda, await dice(luna, '#rueda-dyn', 'Te quedan 2 de 3'), await luna.ve('#rueda-dyn'))
        await captura(luna, 'cuenta-' + rueda, entera=False)
    revisa('una vuelta en cada rueda', giradas(e) == dict.fromkeys(PAGINAS, 1), giradas(e))


async def en_otro_dispositivo(e: Escenario, celular: Dispositivo) -> None:
    await e.nube.entra_con_la_cuenta(celular, 'Luna')
    await e.abre(celular, PAGINAS['dulce'])
    await se_ve_bien(celular, 'dulce')
    revisa('en el celular se sabe que ya dio una', await dice(celular, '#rueda-dyn', 'Te quedan 2 de 3'), await celular.ve('#rueda-dyn'))
    await gira(celular)
    await celular.pagina.click(CUADRO + ' button:has-text("Girar otra vez")')
    await celular.pagina.wait_for_function("s => /PREMIO|Ganaste|Uy|tocó/.test(document.querySelector(s)?.textContent || '')", arg=CUADRO, timeout=15_000)
    await celular.pagina.wait_for_function("() => /Ya diste tus 3/.test(document.querySelector('#rueda-dyn').textContent)")
    revisa('a la tercera se acaban las de la Torre Dona y las otras dos siguen', giradas(e) == {'arbol': 1, 'dulce': 3, 'aurora': 1}, giradas(e))
    revisa('y ya no ofrece girar', await celular.pagina.locator(GIRAR).count() == 0)
    await captura(celular, 'celular-se-acabaron', entera=False)


async def de_visita(e: Escenario) -> None:
    visita = await e.aparato(390, 844, celular=True)
    await e.abre(visita, 'ciudad-dulce.html', 2000)
    async with visita.pagina.expect_navigation():
        await visita.pagina.eval_on_selector(TORRE_DONA, 'area => area.click()')
    await visita.pagina.wait_for_timeout(1500)
    revisa('del mapa de Villa Dulce se llega a la Torre Dona', 'en=dulce-torre-dona' in visita.pagina.url and await dice(visita, 'h1', 'Torre Dona'), visita.pagina.url)
    await se_ve_bien(visita, 'dulce')
    await gira(visita)
    revisa('sin cuenta también gira', await dice(visita, '#rueda-dyn', 'Te quedan 2 de 3'), await visita.ve('#rueda-dyn'))
    await visita.pagina.click(CUADRO + ' button:has-text("Seguir")')
    async with visita.pagina.expect_navigation():
        await visita.pagina.click('#rueda-dyn a:has-text("Gran Árbol")')
    await visita.pagina.wait_for_timeout(1500)
    revisa('y de ahí pasa a la del Gran Árbol, con las suyas enteras', await dice(visita, 'h1', 'Rueda del Gran Árbol') and await dice(visita, '#rueda-dyn', 'Te quedan 3 de 3'), visita.pagina.url)
    await e.abre(visita, 'buscar.html?q=carrito+de+la+suerte', 2000)
    renglon = await visita.pagina.evaluate("(document.querySelector('#buscar-dyn a[href=\"rueda.html\"]')?.closest('td').offsetWidth || 0) / innerWidth")
    revisa('el buscador la encuentra por su nombre y el renglón se lee entero', renglon > .7, renglon)


async def recorrido(e: Escenario) -> None:
    luna = await e.aparato(1280, 850)
    await e.nube.crea_la_cuenta(luna, 'Luna', 'pipin', 'Mishi')
    await con_cuenta(e, luna)
    await en_otro_dispositivo(e, await e.aparato(390, 844, celular=True))
    await de_visita(e)
    # al navegar, el celular simulado cambia de tamaño y el navegador corta la transición entre páginas: no es un error del sitio
    e.nube.errores[:] = [error for error in e.nube.errores if not error.startswith('Transition was aborted')]


if __name__ == '__main__':
    corre(recorrido)
