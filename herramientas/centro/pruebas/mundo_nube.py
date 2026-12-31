"""Revisión en navegador · pestaña Mundo: los interruptores y el mantenimiento les llegan a quienes juegan (opciones 20 y 21).

JROV cierra y abre la Plaza, los regalos, los trueques, las cuentas nuevas y un juego, y cierra y abre Mitopía por
mantenimiento. Luna (computadora) tiene cuenta en la nube; alguien más mira desde un celular, sin cuenta.

Uso:  MITOPIA_BASE=<base> python3 mundo_nube.py [carpeta para las capturas]        (ver escenario.py)
"""
import siembra
from escenario import Dispositivo, Escenario, ESTAN_QUIETOS, captura, corre, dice, en_la_pestana, revisa


async def mueve_la_llave(jrov: Dispositivo, nombre: str) -> None:
    await jrov.pagina.click('.mn-interruptor:has-text("%s")' % nombre)
    await jrov.pagina.wait_for_timeout(700)


async def interruptores(e: Escenario, jrov: Dispositivo, luna: Dispositivo, visita: Dispositivo) -> None:
    await en_la_pestana(jrov, 'mundo')
    for nombre in ('La Plaza en vivo', 'Los regalos entre jugadores', 'Las cuentas nuevas'):
        await mueve_la_llave(jrov, nombre)
        revisa('el Centro confirma al cerrar: ' + nombre, await dice(jrov, '#aviso', nombre, 'cerrado'), await jrov.ve('#aviso'))
    await jrov.pagina.select_option('[aria-label="Juego que se cierra"]', 'trineo')
    await jrov.pagina.click('button:has-text("Cerrar este juego")')
    await jrov.pagina.wait_for_timeout(700)
    revisa('el Centro enseña el juego cerrado', await dice(jrov, '#pm-mundo', 'Trineo veloz · cerrado'))
    await captura(jrov, 'mundo-interruptores')

    await e.abre(luna, 'plaza.html', 4500)
    revisa('la Plaza dice que está cerrada', await dice(luna, 'main', 'La Plaza está cerrada por ahora.', 'los juegos y las tierras siguen abiertos'))
    await captura(luna, 'jugador-plaza-cerrada')
    await e.abre(luna, 'plaza.html?hoja=jugadores&j=' + e.id_de('Trueno'), 4500)
    revisa('los regalos dicen que están en pausa', await dice(luna, 'main', 'Los regalos están en pausa por ahora.'))
    _, error = e.como('Luna', "insert into plaza(sala, tipo, texto) values ('plaza', 'hola', '')")
    revisa('y el servidor tampoco deja entrar a la Plaza', error and 'cerrada' in error['message'], error)
    await e.abre(luna, 'juegos.html')
    revisa('en el Salón el juego cerrado trae su letrero', await dice(luna, 'a.tarjeta[href="juego.html?hoja=trineo"]', 'Cerrado por ahora'))
    revisa('y los demás no', await luna.pagina.locator('.cerrado-hoy').count() == 1)

    await e.abre(visita, 'juego.html?hoja=trineo')
    revisa('de visita, el juego cerrado no arranca y dice qué hacer', await visita.pagina.evaluate(ESTAN_QUIETOS, '#jugar') and await dice(visita, 'main', 'Este juego está cerrado por ahora.', 'Hay muchos más'))
    await captura(visita, 'visita-juego-cerrado')
    await e.abre(visita, 'entrar.html')
    revisa('no se pueden crear cuentas, pero sí entrar', await visita.pagina.evaluate(ESTAN_QUIETOS, '#form-crear') and not await visita.pagina.evaluate(ESTAN_QUIETOS, '#form-entrar'))
    await captura(visita, 'visita-sin-registro')

    await en_la_pestana(jrov, 'mundo')
    revisa('al volver al Centro las llaves siguen como se dejaron', await jrov.pagina.locator('.mn-interruptor input:not(:checked)').count() == 3)
    for nombre in ('La Plaza en vivo', 'Los regalos entre jugadores', 'Las cuentas nuevas'):
        await mueve_la_llave(jrov, nombre)
    await jrov.pagina.click('#pm-mundo li:has-text("Trineo veloz") button:has-text("Abrir")')
    await jrov.pagina.wait_for_timeout(700)
    revisa('todo queda abierto en el servidor', e.manda('adm_ajustes')['apagados']['valor'] == [])
    # La página que ya estaba abierta se entera sola, sin recargarla.
    await visita.pagina.evaluate('MitopiaNube.mundo(true)')
    await visita.pagina.wait_for_timeout(500)
    revisa('la página abierta vuelve a dejar crear cuentas sin recargar', not await visita.pagina.evaluate(ESTAN_QUIETOS, '#form-crear') and not await visita.pagina.locator('.nube-silencio:visible').count())


async def trueques_y_botellas(e: Escenario, jrov: Dispositivo, luna: Dispositivo) -> None:
    """Una botella al mar es un trueque a ciegas: con los trueques en pausa, el mar es solo de los habitantes."""
    await e.abre(luna, 'tesoros.html?hoja=botellas', 4500)
    revisa('el mar está conectado con los demás jugadores', await dice(luna, '#ts-estado-mar', 'conectado con el Mundo en línea'), await luna.ve('#ts-estado-mar'))
    await en_la_pestana(jrov, 'mundo')
    await mueve_la_llave(jrov, 'Los trueques')
    await luna.pagina.evaluate('MitopiaNube.mundo(true)')
    await luna.pagina.wait_for_timeout(500)
    revisa('con los trueques en pausa, la página abierta ya solo cuenta con los habitantes', await dice(luna, '#ts-estado-mar', 'une a los habitantes de Mitopía'), await luna.ve('#ts-estado-mar'))
    await e.abre(luna, 'plaza.html?hoja=trueques', 4500)
    revisa('los trueques dicen que están en pausa', await dice(luna, 'main', 'Los trueques abren cuando haya más gente en Mitopía.'))
    await mueve_la_llave(jrov, 'Los trueques')
    await e.abre(luna, 'tesoros.html?hoja=botellas', 4500)
    revisa('al abrirlos, el mar vuelve a conectarse', await dice(luna, '#ts-estado-mar', 'conectado con el Mundo en línea'), await luna.ve('#ts-estado-mar'))


async def mantenimiento(e: Escenario, jrov: Dispositivo, visita: Dispositivo) -> None:
    await en_la_pestana(jrov, 'mundo')
    await jrov.pagina.click('button:has-text("Cerrar Mitopía…")')
    await jrov.pagina.fill('.mn-modal-campo input', 'Estamos estrenando juegos')
    await captura(jrov, 'mundo-mantenimiento-pregunta', entera=False)
    await jrov.pagina.click('.mn-modal-campo >> xpath=ancestor::*[.//button][1] >> button:has-text("Cerrar Mitopía")')
    await jrov.pagina.wait_for_timeout(900)
    revisa('el Centro dice que está cerrada', await dice(jrov, '#pm-mundo', 'Mitopía está cerrada', 'Estamos estrenando juegos'))
    revisa('JROV sigue viendo todo', not await jrov.pagina.locator('#mantenimiento').count())
    await e.abre(visita, 'mapa.html')
    revisa('los demás ven la pantalla de mantenimiento', await dice(visita, '#mantenimiento', 'Mitopía vuelve en un ratito', 'Estamos estrenando juegos', 'Cerrado'))
    revisa('y lo de abajo queda quieto', await visita.pagina.evaluate('document.querySelector("main").closest("[inert]") !== null'))
    await captura(visita, 'visita-mantenimiento', entera=False)
    await e.abre(visita, 'entrar.html')
    revisa('la puerta para la administración queda abierta', not await visita.pagina.locator('#mantenimiento').count())
    await e.abre(visita, 'mapa.html')
    await jrov.pagina.click('button:has-text("Abrir Mitopía")')
    await jrov.pagina.wait_for_timeout(700)
    await visita.pagina.evaluate('MitopiaNube.mundo(true)')
    await visita.pagina.wait_for_timeout(500)
    revisa('al abrirla la página vuelve sola', not await visita.pagina.locator('#mantenimiento').count() and not await visita.pagina.evaluate('!!document.querySelector("main").closest("[inert]")'))


async def recorrido(e: Escenario) -> None:
    luna, visita = await e.aparato(1280, 850), await e.aparato(390, 844, celular=True)
    await e.nube.crea_la_cuenta(luna, 'Luna', 'pelusi', 'Mishi')
    siembra.vecinos(e)
    e.nube.enciende_lo_social()
    jrov = await e.entra_jrov()
    await interruptores(e, jrov, luna, visita)
    await trueques_y_botellas(e, jrov, luna)
    await mantenimiento(e, jrov, visita)


if __name__ == '__main__':
    corre(recorrido)
