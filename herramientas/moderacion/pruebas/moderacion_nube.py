"""Revisión en navegador · un reporte va de quien avisa a la cola, y la respuesta regresa; y el silencio general.

Luna (computadora) y Sol (celular) tienen cuenta en la nube y están en el mismo club; JROV entra al Centro de mando con
los cinco toques al reloj. Luna reporta a Sol; JROV ve cuánto lleva esperando y contesta; Luna lee la respuesta en la
página donde está y en el Reglamento. Después JROV pone el silencio general: se revisa cada lugar donde se escribe, que
el servidor no guarde nada y que al quitarlo todo vuelva. Alguien sin cuenta puede leer el Reglamento.

El Supabase es de mentira, sobre Postgres real, con las reglas SQL del repositorio. La contraseña de JROV en esta base es
inventada: la suya no va en ninguna prueba.

Necesita un Postgres local (ver LEEME.md de v256); la base de pruebas se crea de nuevo en cada corrida.
Uso:  python3 moderacion_nube.py [carpeta para las capturas]     CHROME=<ejecutable> si no está en /usr/bin/google-chrome
"""
import asyncio
import hashlib
import json
import os
import pathlib
import sys

from playwright.async_api import async_playwright

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'v256' / 'pruebas'))

from nube_de_pruebas import Dispositivo, Nube, base_nueva  # noqa: E402  (va después de poner la ruta)

CAPTURAS = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
CLAVE_INVENTADA = 'clave-de-prueba'
ID_DE_JROV = '00000000-0000-4000-8000-0000000000a1'
CONSULTAS_SIN_CUENTA = 'https://prueba.supabase.co/rest/v1/rpc/*'
APARTA_LOS_AVISOS = 'document.querySelectorAll(".dlg, .avisos236, .carta237").forEach(aviso => aviso.remove())'
OLVIDA_LO_PREGUNTADO = '''Object.keys(sessionStorage).filter(k => /^mitopia_(respuestas|silencio)/.test(k)).forEach(k => sessionStorage.removeItem(k))'''
ESTAN_QUIETOS = 's => { const c = [...document.querySelectorAll(s)]; return c.length > 0 && c.every(x => x.closest("[inert]")); }'
MOTIVO = 'Estamos arreglando la Plaza, volvemos pronto'

bien, mal = [], []


def revisa(que: str, cumple, detalle='') -> None:
    (bien if cumple else mal).append(que)
    print(('OK  ' if cumple else 'MAL ') + que + (' · ' + str(detalle)[:400] if detalle and not cumple else ''))


async def dice(aparato: Dispositivo, selector: str, *partes: str) -> bool:
    texto = await aparato.ve(selector)
    return all(parte in texto for parte in partes)


def huella(texto: str) -> str:
    return hashlib.sha256(texto.encode()).hexdigest()


async def captura(aparato: Dispositivo, nombre: str, entera: bool = True) -> None:
    if CAPTURAS:
        CAPTURAS.mkdir(exist_ok=True, parents=True)
        await aparato.pagina.screenshot(path=str(CAPTURAS / (nombre + '.png')), full_page=entera)


class Escenario:
    def __init__(self, nube: Nube):
        self.nube = nube

    async def aparato(self, ancho: int, alto: int, celular: bool = False) -> Dispositivo:
        """Un dispositivo que también puede hacer las consultas que no piden cuenta (el aviso, el tema, el silencio)."""
        aparato = await self.nube.dispositivo(ancho, alto, celular)

        async def consulta(ruta):
            permisos = {'access-control-allow-origin': '*', 'access-control-allow-headers': 'apikey, content-type'}
            if ruta.request.method == 'OPTIONS':
                await ruta.fulfill(status=204, headers=permisos)
                return
            respuesta = self.nube.servidor.rpc({'name': ruta.request.url.rsplit('/', 1)[1], 'args': {}, 'uid': None})
            await ruta.fulfill(status=200, body=json.dumps(respuesta['data']), headers={**permisos, 'content-type': 'application/json'})

        await aparato.contexto.route(CONSULTAS_SIN_CUENTA, consulta)
        return aparato

    async def abre(self, aparato: Dispositivo, pagina: str, espera_ms: int = 3500) -> None:
        """Abre una página como si nunca hubiera preguntado nada: sin lo que guarda por unos minutos."""
        if aparato.pagina.url.startswith('https:'):
            await aparato.pagina.evaluate(OLVIDA_LO_PREGUNTADO)
        await aparato.abre(pagina, espera_ms)
        await aparato.pagina.evaluate(APARTA_LOS_AVISOS)

    def id_de(self, nombre: str) -> str:
        return self.nube.sql("select id::text from perfiles where nick = '%s'" % nombre)[0][0]

    def como(self, nombre: str, consulta: str):
        """Una consulta con la sesión de ese jugador. Devuelve (filas, error)."""
        return self.nube.servidor.tx(self.id_de(nombre), consulta)

    def envejece_el_reporte(self, horas: int) -> None:
        self.nube.sql("update reportes set creado = now() - interval '%d hours' where not atendido returning id" % horas)

    async def entra_jrov(self) -> Dispositivo:
        correo = 'j' + huella('mitopia-correo|jrov')[:30] + '@jugadores.mitopia.app'
        self.nube.servidor.users[correo] = {'id': ID_DE_JROV, 'pw': 'Mn1-' + huella('mitopia-nube|jrov|' + CLAVE_INVENTADA), 'nick': 'JROV'}
        self.nube.sql("insert into auth.users(id) values ('%s') returning id" % ID_DE_JROV)
        self.nube.sql("insert into admins(id) values ('%s') returning id" % ID_DE_JROV)
        jrov = await self.aparato(1280, 850)
        await jrov.abre('entrar.html', 1500)
        await jrov.pagina.fill('#form-entrar [name=nick]', 'JROV')
        await jrov.pagina.fill('#form-entrar [name=clave]', CLAVE_INVENTADA)
        await jrov.pagina.click('#form-entrar button')
        await jrov.pagina.wait_for_timeout(3500)
        await jrov.pagina.evaluate(APARTA_LOS_AVISOS)
        for _ in range(5):
            await jrov.pagina.click('#reloj')
            await jrov.pagina.wait_for_timeout(120)
        await jrov.pagina.wait_for_selector('.mn-punto.si', timeout=10_000)
        return jrov


async def en_moderacion(jrov: Dispositivo) -> None:
    await jrov.pagina.reload()
    await jrov.pagina.wait_for_selector('.mn-punto.si', timeout=10_000)
    await jrov.pagina.click('#pt-moderacion')
    await jrov.pagina.wait_for_timeout(1500)


async def el_reglamento_sin_cuenta(e: Escenario) -> None:
    visita = await e.aparato(390, 844, celular=True)
    await visita.abre('reglamento.html', 2500)
    revisa('sin cuenta se puede leer el Reglamento', visita.pagina.url.endswith('/reglamento.html'), visita.pagina.url)
    revisa('son diez reglas', await visita.pagina.locator('.regl-tronco li').count() == 10)
    revisa('«Tus reportes» explica qué saldrá ahí', 'Conectar mi cuenta' in await visita.ve('#tus-reportes-dyn'), await visita.ve('#tus-reportes-dyn'))
    sobra = await visita.pagina.evaluate('document.documentElement.scrollWidth - innerWidth')
    revisa('en el celular nada se sale de la pantalla', sobra <= 0, sobra)
    await visita.abre('buscar.html?q=reportar', 2500)
    revisa('el buscador lo encuentra con «reportar»', await visita.pagina.locator('main a[href="reglamento.html"]').count() > 0)
    for pagina, donde in (('entrar.html', '#form-crear'), ('ayuda.html', 'main'), ('sitio.html', 'main')):
        await visita.abre(pagina, 900)
        enlaces = await visita.pagina.locator(donde + ' a[href="reglamento.html"]').count()
        revisa('hay un enlace al Reglamento en %s' % pagina, enlaces > 0)
        revisa('y otro en el pie', await visita.pagina.locator('#pie a[href="reglamento.html"]').count() == 1)
    await visita.contexto.close()


async def luna_reporta(e: Escenario, luna: Dispositivo) -> None:
    pagina, perfil = luna.pagina, 'jugadores.html?j=' + e.id_de('Sol')
    await e.abre(luna, 'arbol.html')
    revisa('el Reglamento está dentro del Gran Árbol', await pagina.locator('#reglamento a[href="reglamento.html"]').count() == 1)
    await e.abre(luna, perfil)
    await pagina.click('summary:has-text("Reportar a Sol")')
    revisa('el formulario dice que nadie sabrá quién avisó', 'Nunca le decimos a nadie quién avisó' in await luna.ve('details.plz-reglas'))
    await captura(luna, '01-reportar-pc')

    # Un reporte que no llega: el botón se vuelve a encender para intentarlo otra vez.
    boton = 'details.plz-reglas button'
    await pagina.evaluate('''() => { const c = MitopiaNube.cliente(), from = c.from; c.from = t => { c.from = from; return { insert: () => Promise.resolve({ error: { message: 'Se cayó la red' } }) }; }; }''')
    await pagina.click(boton)
    await pagina.wait_for_timeout(300)
    revisa('si el reporte falla lo dice y el botón sigue vivo', 'Se cayó la red' in await luna.ve('#aviso') and await pagina.is_enabled(boton), await luna.ve('#aviso'))

    await pagina.select_option('details.plz-reglas select', 'acoso')
    await pagina.fill('details.plz-reglas input', 'Me dice cosas feas en mi muro')
    await pagina.click(boton)
    await pagina.wait_for_timeout(900)
    revisa('al reportar se promete respuesta', 'te contestaremos' in await luna.ve('#aviso'), await luna.ve('#aviso'))
    guardado = e.nube.sql('select motivo, texto, sobre_nick, atendido from reportes')
    revisa('el reporte queda en el servidor', guardado == [('acoso', 'Me dice cosas feas en mi muro', 'Sol', False)], guardado)
    await e.abre(luna, 'reglamento.html')
    revisa('en el Reglamento sale «En revisión»', 'En revisión' in await luna.ve('.regl-reportes') and 'Sol' in await luna.ve('.regl-reportes'), await luna.ve('#tus-reportes-dyn'))


async def jrov_contesta(e: Escenario, jrov: Dispositivo) -> None:
    pagina = jrov.pagina
    cola = '#pm-moderacion .mn-cola'
    await en_moderacion(jrov)
    revisa('la cola dice cuántos esperan', '1 espera respuesta' in await jrov.ve('.mn-tiempos'), await jrov.ve('.mn-tiempos'))
    revisa('el reporte recién llegado espera sin color', await pagina.locator(cola + ' .mn-espera:not(.ambar):not(.roja)').count() == 1, await jrov.ve(cola))
    for horas, color in ((30, 'ambar'), (80, 'roja')):
        e.envejece_el_reporte(horas)
        await en_moderacion(jrov)
        revisa('con %d horas de espera se pinta de color %s' % (horas, color), await pagina.locator(cola + ' .mn-espera.' + color).count() == 1, await jrov.ve(cola))
    revisa('la cola dice el motivo, sobre quién y quién avisó', await dice(jrov, cola, 'Acoso: Sol', 'avisó Luna', 'cosas feas'), await jrov.ve(cola))
    await captura(jrov, '02-cola-pc')
    await pagina.click(cola + ' button:has-text("Responder")')
    opciones = await jrov.ve('.mn-respuestas label')
    revisa('las tres respuestas salen con su texto', opciones.count(' | ') == 2 and 'Gracias, ya lo revisamos' in opciones, opciones)
    await captura(jrov, '03-responder-pc', entera=False)
    await pagina.check('.mn-respuestas input[value=medidas]')
    await pagina.click('.mn-modal button:has-text("Enviar respuesta")')
    await pagina.wait_for_timeout(1500)
    revisa('contestado, sale de la cola', 'No hay reportes esperando' in await jrov.ve('#pm-moderacion') and await pagina.locator(cola).count() == 0)
    await pagina.check('#pm-moderacion label:has-text("contestados") input')
    await pagina.wait_for_timeout(1200)
    revisa('los contestados se pueden ver con su respuesta y su tiempo', await dice(jrov, cola, 'Contestado en 3 días', 'Tomamos medidas'), await jrov.ve(cola))
    revisa('y se ve cuánto se suele tardar', 'Sueles contestar en 3 días' in await jrov.ve('.mn-tiempos'), await jrov.ve('.mn-tiempos'))


async def luna_lee_la_respuesta(e: Escenario, luna: Dispositivo) -> None:
    pagina = luna.pagina
    await e.abre(luna, 'mapa.html')
    tarjeta = await luna.ve('.nube-respuesta')
    revisa('la respuesta le llega en la página donde está', 'Contestamos tu reporte sobre Sol' in tarjeta and 'tomamos medidas' in tarjeta, tarjeta)
    await captura(luna, '04-respuesta-pc', entera=False)
    await luna.abre('banco.html', 3000)
    revisa('sigue a la vista en la página siguiente mientras no la lea', await pagina.locator('.nube-respuesta').count() == 1)
    await luna.pagina.set_viewport_size({'width': 390, 'height': 844})
    await captura(luna, '05-respuesta-cel', entera=False)
    await luna.pagina.set_viewport_size({'width': 1280, 'height': 850})
    await pagina.click('.nube-respuesta a')
    await pagina.wait_for_timeout(3500)
    lista = await luna.ve('.regl-reportes')
    revisa('«Ver mis reportes» lleva a la respuesta en el Reglamento', 'Contestado' in lista and 'tomamos medidas' in lista, (pagina.url, lista))
    await captura(luna, '06-tus-reportes-pc')
    revisa('leída, el servidor lo sabe', e.nube.sql('select count(*) from reportes where respuesta_vista is not null') == [(1,)])
    await e.abre(luna, 'mapa.html')
    revisa('y ya no vuelve a salir', await pagina.locator('.nube-respuesta').count() == 0)


async def jrov_pone_el_silencio(jrov: Dispositivo) -> None:
    pagina = jrov.pagina
    await en_moderacion(jrov)
    revisa('sin silencio, el Centro dice que todos pueden escribir', 'Todos pueden escribir' in await jrov.ve('.mn-silencio'), await jrov.ve('.mn-silencio'))
    await pagina.click('button:has-text("Poner en silencio")')
    await pagina.select_option('.mn-modal select', '60')
    await pagina.fill('.mn-modal input', MOTIVO)
    await captura(jrov, '07-silencio-modal-pc', entera=False)
    await pagina.click('.mn-modal button:has-text("Silenciar Mitopía")')
    await pagina.wait_for_timeout(1500)
    revisa('el Centro dice que hay silencio, hasta cuándo y por qué', 'está en silencio hasta' in await jrov.ve('.mn-silencio') and MOTIVO in await jrov.ve('.mn-silencio'), await jrov.ve('.mn-silencio'))
    await captura(jrov, '08-moderacion-en-silencio-pc')
    await pagina.click('#pt-resumen')
    await pagina.wait_for_timeout(1500)
    revisa('el Resumen también lo dice', 'Mitopía está en silencio' in await jrov.ve('#pm-resumen'))


async def nadie_escribe(e: Escenario, luna: Dispositivo, sol: Dispositivo) -> None:
    async def en(aparato: Dispositivo, pagina: str, controles: str, donde: str, espera_ms: int = 4500) -> None:
        await e.abre(aparato, pagina, espera_ms)
        letrero = await aparato.ve('.nube-silencio:not([hidden])')
        quietos = await aparato.pagina.evaluate(ESTAN_QUIETOS, controles)
        revisa('en silencio, %s avisa y no deja escribir' % donde, 'Mitopía está en silencio hasta' in letrero and '. Motivo: %s. ' % MOTIVO in letrero and '..' not in letrero and quietos, (letrero, quietos))

    await en(sol, 'plaza.html', '.plz-form input, .plz-form button, .plz-chip', 'la Plaza', 6000)
    await captura(sol, '09-plaza-en-silencio-cel')
    await en(sol, 'jugadores.html?j=' + e.id_de('Luna'), '.plz-form input', 'el muro')
    await captura(sol, '10-muro-en-silencio-cel')
    await en(luna, 'jugadores.html?j=' + e.id_de('Luna'), '.jug-perfil .plz-form input', 'el lema')
    await en(luna, 'jugadores.html?j=' + e.id_de('Sol'), '.jug-regalo input[placeholder^=Nota]', 'la nota de un regalo')
    regalo = await luna.pagina.evaluate('() => [...document.querySelectorAll(".jug-regalo select, .jug-regalo button")].some(x => x.closest("[inert]"))')
    revisa('pero el regalo sí se puede mandar', regalo is False, regalo)
    await en(luna, 'clubes.html', '.chat-form input, .chat-form button', 'el chat del club', 6000)
    await captura(luna, '11-club-en-silencio-pc')
    revisa('un club sin mensajes lo dice y no se queda cargando', 'Todavía no hay mensajes' in await luna.ve('.chat-lista'), await luna.ve('.chat-lista'))
    await en(luna, 'trueques.html', '.tq-nota', 'la nota de un trueque')
    revisa('pero el trueque sí se puede proponer', await luna.pagina.evaluate('() => !document.querySelector(".tq-form button[type=submit]").closest("[inert]")'))
    await captura(luna, '12-trueque-en-silencio-pc')

    for que, consulta in (('un mensaje de la Plaza', "insert into plaza(sala, tipo, texto) values ('plaza', 'msg', 'hola')"),
                          ('un mensaje de muro', "insert into muro(para, texto) values ('%s', 'hola')" % e.id_de('Luna')),
                          ('un mensaje del club', "select club_chat_enviar('hola a todos')")):
        _, error = e.como('Sol', consulta)
        revisa('y el servidor no guarda %s' % que, error and 'Mitopía está en silencio' in error['message'], error)
    _, error = e.como('Sol', "insert into plaza(sala, tipo, texto, a) values ('plaza', 'gesto', 'saludo', '%s')" % e.id_de('Luna'))
    revisa('los gestos sí pasan', error is None, error)


async def jrov_quita_el_silencio(e: Escenario, jrov: Dispositivo, sol: Dispositivo) -> None:
    await e.abre(jrov, 'jugadores.html?j=' + e.id_de('Sol'))
    revisa('a quien administra no lo calla', await jrov.pagina.evaluate('() => !document.querySelector(".plz-form").closest("[inert]") && !document.querySelector(".nube-silencio")'))
    await jrov.pagina.go_back()
    await jrov.pagina.wait_for_timeout(500)
    await en_moderacion(jrov)
    await jrov.pagina.click('button:has-text("Quitar el silencio")')
    await jrov.pagina.wait_for_timeout(1500)
    revisa('al quitarlo, el Centro lo dice', 'Todos pueden escribir' in await jrov.ve('.mn-silencio'), await jrov.ve('.mn-silencio'))
    await sol.pagina.evaluate(OLVIDA_LO_PREGUNTADO)
    await e.abre(sol, 'jugadores.html?j=' + e.id_de('Luna'))
    muro = '.plz-form input[placeholder^="Déjale"]'
    await sol.pagina.fill(muro, '¡Qué linda criatura!')
    await sol.pagina.press(muro, 'Enter')
    await sol.pagina.wait_for_timeout(1200)
    revisa('y Sol vuelve a escribir en el muro', 'Qué linda criatura' in await sol.ve('.jug-muro'), await sol.ve('.jug-muro'))
    revisa('sin letrero', await sol.ve('.nube-silencio:not([hidden])') == '')


async def el_centro_en_celular(jrov: Dispositivo) -> None:
    await jrov.pagina.set_viewport_size({'width': 390, 'height': 844})
    await en_moderacion(jrov)
    sobra = await jrov.pagina.evaluate('document.documentElement.scrollWidth - innerWidth')
    revisa('en el celular, la pestaña Moderación no se sale de la pantalla', sobra <= 0, sobra)
    await captura(jrov, '13-moderacion-cel')


async def main() -> None:
    base_nueva()
    async with async_playwright() as playwright:
        chrome = await playwright.chromium.launch(executable_path=os.environ.get('CHROME', '/usr/bin/google-chrome'))
        nube = Nube(chrome)
        e = Escenario(nube)
        await el_reglamento_sin_cuenta(e)
        luna, sol = await e.aparato(1280, 850), await e.aparato(390, 844, celular=True)
        await nube.crea_la_cuenta(luna, 'Luna', 'pelusi', 'Mishi')
        await nube.crea_la_cuenta(sol, 'Sol', 'draco', 'Chispa')
        await luna.abre('mapa.html')
        await sol.abre('mapa.html')
        e.como('Luna', 'select club_crear(1, 1, 1, 1, 1)')
        nube.sql("insert into club_miembros(jugador, club) select '%s', min(id) from clubes returning club" % e.id_de('Sol'))
        await luna_reporta(e, luna)
        jrov = await e.entra_jrov()
        await jrov_contesta(e, jrov)
        await luna_lee_la_respuesta(e, luna)
        await jrov_pone_el_silencio(jrov)
        await nadie_escribe(e, luna, sol)
        await jrov_quita_el_silencio(e, jrov, sol)
        await el_centro_en_celular(jrov)
        revisa('ninguna página dio errores de JavaScript', not nube.errores, nube.errores)
        await chrome.close()
    print('\n%d bien, %d mal' % (len(bien), len(mal)))
    sys.exit(1 if mal else 0)


asyncio.run(main())
