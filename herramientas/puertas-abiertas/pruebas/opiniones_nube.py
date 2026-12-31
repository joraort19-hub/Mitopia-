"""Revisión en navegador · la prueba con personas, de punta a punta: quien entra por la invitación cuenta cómo le fue y JROV lo lee.

Una persona abre el enlace en su celular, pasea, responde y ya no ve la tira. Otra llega sin invitación y no se entera. JROV ve la
respuesta en Salud, copia la invitación y quita una opinión.

Uso:  python3 opiniones_nube.py [carpeta para las capturas]        (ver ../../centro/pruebas/escenario.py)
"""
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'centro' / 'pruebas'))

from escenario import SOBRA_A_LO_ANCHO, Escenario, captura, corre, dice, revisa  # noqa: E402  (va después de poner la ruta)

LA_CAJA = '#pm-salud .caja:has(.mn-invitacion)'
GUARDA_LO_COPIADO = "() => { navigator.clipboard.writeText = texto => { window.__copiado = texto; return Promise.resolve(); }; }"


async def quien_llega_invitado(e: Escenario) -> None:
    persona = await e.aparato(390, 844, celular=True)
    await persona.abre('index.html?prueba=1', 2000)
    await persona.abre('ciudad-aurora.html', 2000)
    revisa('la invitación acompaña de una página a otra', await persona.pagina.locator('.en-prueba').count() == 1)
    await persona.pagina.click('.en-prueba button')
    for dato, respuesta in (('entendio', 'si'), ('facil', 'mas-o-menos'), ('volveria', 'tal-vez')):
        await persona.pagina.check(f'.opinion [name={dato}][value={respuesta}]', force=True)
    await persona.pagina.fill('.opinion [name=gusto]', 'El pingüino de Aurora')
    await persona.pagina.fill('.opinion [name=confundio]', 'No supe dónde se guarda, soy ana@correo.com')
    await captura(persona, 'opinion-celular', entera=False)
    await persona.pagina.click('.opinion [type=submit]')
    await persona.pagina.wait_for_timeout(1200)
    await persona.abre('ciudad-dulce.html', 1500)
    revisa('después de contarlo ya no se le vuelve a pedir', await persona.pagina.locator('.en-prueba').count() == 0)
    filas = e.nube.sql('select entendio, facil, volveria, gusto, confundio, aparato, ancho from opiniones')
    revisa('llega lo que respondió, sin su correo', filas == [('si', 'mas-o-menos', 'tal-vez', 'El pingüino de Aurora', 'No supe dónde se guarda, soy …', filas[0][5], 390)], filas)


async def quien_llega_sola(e: Escenario) -> None:
    otra = await e.aparato(1280, 850)
    await otra.abre('index.html', 1500)
    revisa('sin invitación no se pide opinión', await otra.pagina.locator('.en-prueba').count() == 0)


async def lo_que_ve_jrov(e: Escenario) -> None:
    jrov = await e.entra_jrov()
    await jrov.pagina.click('#pt-salud')
    await jrov.pagina.wait_for_timeout(1500)
    revisa('en Salud está lo que contaron', await dice(jrov, LA_CAJA, 'Una persona contó cómo le fue', 'Sí 1', 'Más o menos 1', 'Tal vez 1', 'El pingüino de Aurora'), await jrov.ve('#pm-salud'))
    await jrov.pagina.evaluate(GUARDA_LO_COPIADO)
    await jrov.pagina.click(LA_CAJA + ' button:has-text("Copiar la invitación")')
    revisa('la invitación lleva el enlace de la prueba', 'index.html?prueba=1' in await jrov.pagina.evaluate('window.__copiado'))
    await captura(jrov, 'opiniones')
    await jrov.pagina.set_viewport_size({'width': 390, 'height': 844})
    revisa('cabe en un celular', await jrov.pagina.evaluate(SOBRA_A_LO_ANCHO) <= 0)
    await jrov.pagina.locator(LA_CAJA).scroll_into_view_if_needed()
    await captura(jrov, 'opiniones-celular', entera=False)
    await jrov.pagina.click(LA_CAJA + ' li button')
    await jrov.pagina.wait_for_timeout(800)
    revisa('al quitarla ya no está', await dice(jrov, LA_CAJA, 'Todavía nadie ha contado'), await jrov.ve(LA_CAJA))


async def recorrido(e: Escenario) -> None:
    await quien_llega_invitado(e)
    await quien_llega_sola(e)
    await lo_que_ve_jrov(e)


if __name__ == '__main__':
    corre(recorrido)
