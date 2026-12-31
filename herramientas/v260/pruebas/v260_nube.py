"""Revisión de v26.0 · una escalada va de la página del juego a la tabla del día, y el servidor saca los puntos.

Luna y Sol tienen cuenta en la nube. Luna sube dos veces sin salir de la página (la segunda con «Jugar otra vez»,
y mejor); Sol sube una vez y falla todo. Se revisa lo que quedó en la base, lo que enseña la tabla del día a cada
quien, los premios y el récord de la página, y que la Escalada salga en los dos Salones de la fama. Alguien de
visita solo ve la invitación. El Supabase es de mentira, sobre Postgres real.

Los pisos no se juegan con el dedo: la prueba hace que cada uno salga logrado o fallado por las mismas llamadas que
hacen los juegos (la prueba de que cada piso se puede ganar jugando es `escalada.cjs --pisos`, en juegos3d).

Necesita un Postgres local (ver LEEME.md de v256); la base de pruebas se crea de nuevo en cada corrida.
Uso:  python3 v260_nube.py        CHROME=<ejecutable> si Chrome no está en /usr/bin/google-chrome
"""
import asyncio
import os
import pathlib
import sys

from playwright.async_api import async_playwright

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'v256' / 'pruebas'))

from nube_de_pruebas import Dispositivo, Nube, base_nueva  # noqa: E402  (va después de poner la ruta)

JUEGO = 'escalada'
# Lo que el portal le pasa al juego: sin sonido y por WebGL2. Dentro del portal la Escalada no acepta atajos de
# demostración, así que los letreros duran lo de verdad.
PAGINA_DEL_JUEGO = 'juego.html?hoja=%s&j3d=mudo%%26gl' % JUEGO
DIBUJA_SIN_TARJETA_GRAFICA = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
ESPERA_DE_UN_PISO_MS = 120_000
APARTA_LOS_AVISOS = 'document.querySelectorAll(".dlg, .avisos236").forEach(aviso => aviso.remove())'
MEJORA_QUE_NO_PERDONA_FALLOS = 'doble'   # con ella la cuenta de fallos de la prueba no cambia
FALLOS_PARA_TERMINAR = 3

# Como funciones y no como expresiones: la página del juego no deja evaluar texto (su política de seguridad).
ALGO_QUE_ATENDER = """piso => {
    const juego = window.__mj;
    if (!juego) return false;
    return !!(juego.error || juego.errorJs) || ['fin', 'mejora'].includes(juego.estado) || (juego.estado === 'jugando' && juego.escalada.piso === piso);
}"""
COMO_VA = '() => ({ estado: window.__mj.estado, error: window.__mj.error || window.__mj.errorJs || null, fin: window.__mj.fin || null })'
RESUELVE_EL_PISO = """logrado => {
    const J = window.__mj.J, reto = J.reto;
    if (!logrado) { if (reto.tipo === 'sinChocar') J.golpe(); else J.restante = 0.01; return; }
    if (reto.tipo === 'sinChocar') J.restante = 0.01;
    else if (reto.tipo === 'pasos') J.paso(reto.cuanto);
    else if (reto.tipo === 'puntos') J.sumar(reto.cuanto);
    else for (let i = 0; i < reto.cuanto; i++) J.acierto();
}"""

bien, mal = [], []


def revisa(que: str, cumple, detalle='') -> None:
    (bien if cumple else mal).append(que)
    print(('OK  ' if cumple else 'MAL ') + que + (' · ' + str(detalle)[:400] if detalle and not cumple else ''))


def con_comas(numero: int) -> str:
    return '{:,}'.format(numero)


async def tope_del_medidor(dispositivo: Dispositivo) -> int:
    """Los Mitopuntos que los juegos pagan al día, como los pinta el portal en la tira del medidor (v26.8)."""
    return int(await dispositivo.pagina.get_attribute('#medidor-dia .md-barra', 'aria-valuemax'))


async def abre_el_juego(aparato: Dispositivo):
    """Abre la página de la Escalada, pulsa «Jugar» y devuelve el marco del juego."""
    pagina = aparato.pagina
    await aparato.abre(PAGINA_DEL_JUEGO, 2500)
    await pagina.evaluate(APARTA_LOS_AVISOS)
    await pagina.click('#jugar')
    return await (await pagina.wait_for_selector('#applet iframe')).content_frame()


async def sube(nube: Nube, marco, logrados: int) -> dict:
    """Una escalada completa: los primeros ``logrados`` pisos salen bien y los que siguen fallan hasta terminar.

    Devuelve lo que el juego dijo al final ({puntos, mitopuntos, pisos}); termina cuando el servidor ya la anotó.
    """
    usadas_antes = nube.sql("select count(*) from juegos_sesiones where juego = '%s' and usada" % JUEGO)[0][0]
    piso = 1
    while True:
        await marco.wait_for_function(ALGO_QUE_ATENDER, arg=piso, timeout=ESPERA_DE_UN_PISO_MS)
        va = await marco.evaluate(COMO_VA)
        if va['error']:
            raise RuntimeError('el juego falló en el piso %d: %s' % (piso, va['error']))
        if va['estado'] == 'fin':
            break
        if va['estado'] == 'mejora':
            await marco.click('.esc-opcion.' + MEJORA_QUE_NO_PERDONA_FALLOS)
            continue
        await marco.evaluate(RESUELVE_EL_PISO, piso <= logrados)
        piso += 1
    for _ in range(60):                                  # el registro viaja después del final: hasta 15 segundos
        if nube.sql("select count(*) from juegos_sesiones where juego = '%s' and usada" % JUEGO)[0][0] > usadas_antes:
            break
        await marco.page.wait_for_timeout(250)
    await marco.page.wait_for_timeout(1500)              # y la página vuelve a pedir la tabla
    return va['fin']


def del_dia(nube: Nube) -> dict:
    """La tabla `escaladas` de hoy: {jugador: (puntos, pisos)}."""
    return {nick: (puntos, pisos) for nick, puntos, pisos in nube.sql(
        'select p.nick, e.puntos, e.pisos from escaladas e join perfiles p on p.id = e.jugador where e.dia = mitopia_hoy()')}


async def main() -> None:
    base_nueva()
    async with async_playwright() as playwright:
        chrome = await playwright.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'),
                                                  args=DIBUJA_SIN_TARJETA_GRAFICA)
        nube = Nube(chrome)

        visita = await nube.dispositivo(1280, 850)
        await visita.abre(PAGINA_DEL_JUEGO, 2500)
        de_visita = await visita.ve('#escalada-dyn')
        revisa('de visita, la tabla del día invita a entrar con cuenta', 'Con tu cuenta' in de_visita, de_visita)
        await visita.contexto.close()

        compu = await nube.dispositivo(1280, 850)
        await nube.crea_la_cuenta(compu, 'Luna', 'zig', 'Ziggy')
        marco = await abre_el_juego(compu)
        vacia = await compu.ve('#escalada-dyn')
        revisa('antes de que nadie suba, la tabla del día sale vacía y lo dice', 'Nadie ha subido hoy' in vacia, vacia)
        tope = await tope_del_medidor(compu)
        revisa('la página muestra el medidor del día, sin estrenar', await compu.ve('#medidor-dia .md-cuenta') == '0 de %s MP' % con_comas(tope),
               await compu.ve('#medidor-dia .md-cuenta'))

        # Primera escalada de Luna: dos pisos logrados y tres fallos.
        primera = await sube(nube, marco, logrados=2)
        revisa('la primera escalada supera 2 pisos y da puntos', primera['pisos'] == 2 and primera['puntos'] >= 200, primera)
        revisa('el servidor la anota con los puntos que él mismo sacó, iguales a los del juego',
               del_dia(nube) == {'Luna': (primera['puntos'], 2)}, del_dia(nube))
        marcas = nube.sql("select talento, puntos from records where juego = '%s'" % JUEGO)
        revisa('la Escalada guarda su marca de siempre, sin talento', marcas == [('', primera['puntos'])], marcas)
        tabla = await compu.ve('#escalada-dyn')
        revisa('la tabla del día se pinta sola al terminar: Luna, sus pisos y sus puntos',
               '1 jugador ha subido' in tabla and 'Luna' in tabla and con_comas(primera['puntos']) in tabla, tabla)
        revisa('la fila de Luna va marcada como suya', await compu.pagina.locator('#escalada-dyn tr.yo').count() == 1)
        revisa('«Tu récord» muestra los puntos de la escalada', con_comas(primera['puntos']) in await compu.ve('#record'), await compu.ve('#record'))
        quedan = 'Te quedan %s Mitopuntos en tu medidor de hoy' % con_comas(tope - primera['mitopuntos'])
        revisa('lo que pagó la escalada entra al medidor del día', quedan in await compu.ve('#premios-hoy'), await compu.ve('#premios-hoy'))
        partida = await compu.partida()
        revisa('y el premio llega en Mitopuntos', partida['monedas'] >= primera['mitopuntos'] > 0, (partida, primera))

        # «Jugar otra vez», sin salir de la página: una escalada mejor reemplaza a la del día.
        await marco.click('#otra')
        segunda = await sube(nube, marco, logrados=4)
        revisa('la segunda escalada supera 4 pisos y más puntos', segunda['pisos'] == 4 and segunda['puntos'] > primera['puntos'], segunda)
        revisa('la del día pasa a ser la mejor, y sigue siendo una sola', del_dia(nube) == {'Luna': (segunda['puntos'], 4)}, del_dia(nube))
        sesiones = nube.sql("select count(*), count(*) filter (where usada) from juegos_sesiones where juego = '%s'" % JUEGO)[0]
        revisa('cada escalada usó su propia sesión del servidor', sesiones == (2, 2), sesiones)
        tabla = await compu.ve('#escalada-dyn')
        revisa('la tabla del día enseña la mejor', con_comas(segunda['puntos']) in tabla and con_comas(primera['puntos']) not in tabla, tabla)
        revisa('ninguna escalada quedó marcada como imposible', nube.sql("select count(*) from alertas")[0][0] == 0)

        # Sol, en otro dispositivo: ve a Luna antes de subir, y después queda detrás de ella.
        celular = await nube.dispositivo(412, 880, celular=True)
        await nube.crea_la_cuenta(celular, 'Sol', 'aeris', 'Brisa')
        marco_de_sol = await abre_el_juego(celular)
        antes_de_subir = await celular.ve('#escalada-dyn')
        revisa('quien no ha subido ve la tabla de los demás y que le falta subir',
               'Luna' in antes_de_subir and 'Todavía no subes hoy' in antes_de_subir
               and await celular.pagina.locator('#escalada-dyn tr.yo').count() == 0, antes_de_subir)
        de_sol = await sube(nube, marco_de_sol, logrados=0)
        revisa('una escalada sin pisos logrados termina al tercer fallo, con 0 puntos', de_sol['pisos'] == 0 and de_sol['puntos'] == 0, de_sol)
        revisa('y también queda en la tabla del día', del_dia(nube) == {'Luna': (segunda['puntos'], 4), 'Sol': (0, 0)}, del_dia(nube))
        lugares = await celular.pagina.evaluate(
            "() => [...document.querySelectorAll('#escalada-dyn tr')].slice(1).map(fila => [fila.children[1].firstChild.textContent.trim(), fila.className])")
        revisa('en la tabla, Luna va primero y Sol segundo, con su fila marcada', lugares == [['Luna', ''], ['Sol', 'yo']], lugares)
        ancho = await celular.pagina.evaluate('() => document.documentElement.scrollWidth - document.documentElement.clientWidth')
        revisa('en el celular la página no se sale de la pantalla', ancho <= 1, ancho)

        # La Escalada en los dos Salones de la fama.
        await compu.abre('plaza.html?hoja=jugadores', 4000)
        juego = compu.pagina.locator('select[aria-label="Juego"]')
        await juego.select_option(JUEGO)
        await compu.pagina.wait_for_timeout(1500)
        mundial = await compu.ve('.jug-fama')
        revisa('el Salón de la fama mundial tiene a la Escalada, con la mejor marca de Luna',
               'La Escalada del Gran Árbol' in await juego.inner_text() and 'Luna' in mundial and con_comas(segunda['puntos']) in mundial, mundial)
        await compu.abre('records.html', 2500)
        del_dispositivo = await compu.pagina.evaluate(
            "() => [...document.querySelectorAll('#records-dyn tr')].map(fila => fila.textContent).find(texto => texto.includes('Escalada')) || ''")
        revisa('el Salón de la fama de este dispositivo también', 'Luna' in del_dispositivo and con_comas(segunda['puntos']) in del_dispositivo, del_dispositivo)

        revisa('sin errores de JavaScript en ninguna página', not nube.errores, nube.errores[:3])
        await chrome.close()
    print('\n%d bien, %d mal' % (len(bien), len(mal)))
    sys.exit(1 if mal else 0)


if __name__ == '__main__':
    asyncio.run(main())
