"""Revisión en navegador · pestaña Salud: conteos anónimos, embudo, uso y errores (opciones 25, 26 y 27).

Alguien llega por primera vez desde un celular, crea su cuenta, pasea, juega, termina la partida, juega otra vez, vuelve al día
siguiente y una semana después, y al final lo apaga. Otro dispositivo ya conocía Mitopía y otro pide no ser medido: del primero
solo cuenta lo que abre y juega, del segundo nada. Una página truena.
JROV lo ve todo junto en Salud y en la primera línea de su Resumen.

Uso:  MITOPIA_BASE=<base> python3 salud_nube.py [carpeta para las capturas]        (ver escenario.py)
"""
import glob

import siembra
from escenario import APARTA_LOS_AVISOS, RAIZ_DEL_SITIO, Dispositivo, Escenario, ORIGEN, SOBRA_A_LO_ANCHO, captura, corre, dice, en_la_pestana, revisa

PASAN_LOS_DIAS = '''dias => {
    const nota = JSON.parse(localStorage.getItem('mitopia_conteos'));
    nota.llegada = new Date(Date.now() - dias * 864e5).toLocaleDateString('sv'); nota.dia = nota.llegada;
    localStorage.setItem('mitopia_conteos', JSON.stringify(nota));
}'''
OYE_AL_JUEGO = """() => {
    window.__empezo = new Promise(listo => addEventListener('message', e => { if ((e.data || {}).tipo === 'listo') listo(); }));
}"""
EMPIEZA_OTRA_PARTIDA = "() => parent.postMessage({ tipo: 'listo' }, '*')"
TERMINA_LA_PARTIDA = "() => parent.postMessage({ tipo: 'fin', puntos: 0 }, '*')"
TRUENA = '''() => dispatchEvent(new ErrorEvent('error', { message: 'Uncaught TypeError: sin escena', filename: location.origin + '/juegos3d/mj.js' }))'''


def conteos(e: Escenario, *de: str) -> dict[str, int]:
    """Lo que tiene sumado el servidor; con ``de``, solo esa clase de claves («embudo», «juego»…)."""
    todos = dict(e.nube.sql('select clave, sum(n)::int from conteos group by clave'))
    return {clave: n for clave, n in todos.items() if not de or clave.split(':')[0] in de}


async def empieza_a_jugar(aparato: Dispositivo):
    """Abre el juego y espera a que él mismo avise que la partida va a empezar."""
    await aparato.pagina.evaluate(OYE_AL_JUEGO)
    await aparato.pagina.click('#jugar')
    marco = await (await aparato.pagina.wait_for_selector('#applet iframe')).content_frame()
    await aparato.pagina.evaluate('window.__empezo')
    await aparato.pagina.wait_for_timeout(500)
    return marco


async def quien_llega(e: Escenario) -> Dispositivo:
    nuevo = await e.aparato(390, 844, celular=True)
    await nuevo.abre('index.html', 2500)
    revisa('la primera visita cuenta una llegada', conteos(e) == {'embudo:llega': 1, 'pagina:index': 1}, conteos(e))
    guardado = e.nube.sql("select string_agg(column_name, ',' order by ordinal_position) from information_schema.columns where table_name = 'conteos'")[0][0]
    revisa('el servidor no tiene dónde anotar de quién es cada conteo', guardado == 'dia,clave,n', guardado)
    await e.nube.crea_la_cuenta(nuevo, 'Luna', 'pelusi', 'Mishi')
    for pagina in ('ciudad-aurora.html', 'tiendas.html?hoja=mercado', 'isla.html', 'ciudad-aurora.html'):
        await nuevo.abre(pagina, 1000)
    lugares = conteos(e, 'lugar', 'tienda')
    revisa('cada lugar cuenta una vez al día por dispositivo', lugares == {'lugar:aurora': 1, 'lugar:isla': 1, 'tienda:mercado': 1}, lugares)
    await nuevo.abre('juego.html?hoja=trineo', 1500)
    revisa('crear la cuenta y adoptar suman al embudo', conteos(e, 'embudo') == {'embudo:llega': 1, 'embudo:cuenta': 1, 'embudo:adopta': 1, 'embudo:mudanza1': 1}, conteos(e, 'embudo'))
    revisa('las páginas abiertas se cuentan por su nombre', conteos(e, 'pagina').get('pagina:ciudad-aurora') == 1, conteos(e, 'pagina'))
    revisa('abrir la página de un juego todavía no es jugarlo', 'juego:trineo' not in conteos(e))
    marco = await empieza_a_jugar(nuevo)
    await marco.evaluate(TRUENA)
    await nuevo.pagina.wait_for_timeout(800)
    revisa('empezar a jugar cuenta el juego y el paso', (conteos(e).get('juego:trineo'), conteos(e).get('embudo:juega')) == (1, 1), conteos(e))
    revisa('un error dentro del juego también se anota', e.nube.sql("select count(*) from errores_sitio where mensaje like 'Juego: %' and pagina = 'juego.html?hoja=trineo'")[0][0] == 1, e.nube.sql('select mensaje, pagina from errores_sitio'))
    revisa('empezar no es terminar, y la primera vez no es repetir', conteos(e, 'termina', 'repite') == {}, conteos(e))
    await marco.evaluate(TERMINA_LA_PARTIDA)
    await marco.evaluate(EMPIEZA_OTRA_PARTIDA)
    await nuevo.pagina.wait_for_timeout(800)
    revisa('llegar al final y volver a empezar sí', conteos(e, 'termina', 'repite') == {'termina:trineo': 1, 'repite:trineo': 1}, conteos(e))
    await nuevo.pagina.evaluate(PASAN_LOS_DIAS, 1)
    await nuevo.abre('index.html', 1500)
    revisa('volver al día siguiente cuenta como regreso', (conteos(e).get('embudo:regresa'), conteos(e).get('embudo:semana')) == (1, None), conteos(e))
    await nuevo.pagina.evaluate(PASAN_LOS_DIAS, 7)
    await nuevo.abre('index.html', 1500)
    revisa('volver a la semana, también', conteos(e).get('embudo:semana') == 1, conteos(e))
    await nuevo.abre('duelo.html', 1500)
    revisa('abrir el Duelo de tesoros todavía no es jugarlo', 'juego:duelo' not in conteos(e))
    await nuevo.pagina.evaluate(APARTA_LOS_AVISOS)
    await nuevo.pagina.locator('.ts-reta:enabled').first.click()
    await nuevo.pagina.wait_for_timeout(500)
    revisa('empezar un duelo sí cuenta', conteos(e).get('juego:duelo') == 1, conteos(e))
    return nuevo


async def quien_no_se_cuenta(e: Escenario) -> None:
    llegadas, juegos = conteos(e, 'embudo'), conteos(e, 'juego')
    veterano = await e.aparato(1280, 850)
    await veterano.contexto.add_init_script("if (!localStorage.getItem('mitopia_ya')) localStorage.setItem('mitopia_ya', '1')")
    await veterano.abre('index.html', 1500)
    revisa('quien ya conocía Mitopía no cuenta como llegada', conteos(e, 'embudo') == llegadas, conteos(e))
    await veterano.abre('juego.html?hoja=lava', 1000)
    await empieza_a_jugar(veterano)
    revisa('pero sí cuenta lo que juega, aun de visita', conteos(e, 'embudo', 'juego') == {**llegadas, **juegos, 'juego:lava': 1}, conteos(e))
    antes = conteos(e)
    reservado = await e.aparato(1280, 850)
    await reservado.contexto.add_init_script("Object.defineProperty(navigator, 'globalPrivacyControl', { value: true })")
    await reservado.abre('index.html', 1500)
    await reservado.abre('juego.html?hoja=nado', 1000)
    await empieza_a_jugar(reservado)
    revisa('a quien pide no ser medido no se le cuenta nada', conteos(e) == antes and await reservado.pagina.evaluate("localStorage.getItem('mitopia_conteos')") is None, conteos(e))


async def quien_lo_apaga(e: Escenario, luna: Dispositivo) -> None:
    casilla, apunte = '#tus-conteos input', "localStorage.getItem('mitopia_conteos')"
    await e.abre(luna, 'privacidad.html')
    revisa('la Privacidad explica qué se cuenta', await dice(luna, '#cuentas-sin-nombre', 'Nada de eso lleva tu nombre', 'no se cuenta nada'))
    await luna.pagina.click('#tus-conteos summary')
    revisa('ahí se ve lo que este dispositivo sumó hoy, dicho con palabras', await dice(luna, '#tus-conteos details', 'Páginas que se abrieron:', 'Portada', 'Juegos que se empezaron: Duelo de tesoros'), await luna.ve('#tus-conteos'))
    await captura(luna, 'privacidad')
    await luna.pagina.click(casilla)
    revisa('al apagarlo lo dice y olvida lo que tenía anotado', await dice(luna, '#tus-conteos', 'ya no suma nada', 'Todavía nada'), await luna.ve('#tus-conteos'))
    antes = conteos(e)
    await e.abre(luna, 'ciudad-dulce.html')
    await e.abre(luna, 'ajustes.html')
    revisa('apagado, no se cuenta nada más', conteos(e) == antes, {clave: n for clave, n in conteos(e).items() if antes.get(clave) != n})
    revisa('en Ajustes está el mismo interruptor, apagado', not await luna.pagina.is_checked(casilla))
    await captura(luna, 'ajustes')
    await luna.pagina.check(casilla)
    await e.abre(luna, 'ciudad-dulce.html')
    revisa('al prenderlo vuelve a contar, y no como quien llega', conteos(e).get('lugar:dulce') == 1 and conteos(e, 'embudo') == {clave: n for clave, n in antes.items() if clave.startswith('embudo')}, await luna.pagina.evaluate(apunte))


async def una_pagina_truena(e: Escenario, luna: Dispositivo) -> None:
    marco = open(glob.glob(str(RAIZ_DEL_SITIO / 'marco.*.js'))[0], encoding='utf-8').read()

    async def rota(ruta):
        await ruta.fulfill(body=marco + '\nsetTimeout(function () { window.noExiste.nada; }, 0);', headers={'content-type': 'text/javascript'})
    await luna.contexto.route(ORIGEN + '/marco.*.js', rota)
    for pagina in ('ayuda.html', 'ayuda.html'):
        await luna.abre(pagina, 1500)
    await luna.contexto.unroute(ORIGEN + '/marco.*.js')
    filas = e.nube.sql("select mensaje, pagina, n from errores_sitio where pagina = 'ayuda.html'")
    revisa('una página que truena queda anotada, una vez por visita', len(filas) == 1 and "'nada'" in filas[0][0] and filas[0][2] == 1, filas)
    e.nube.errores[:] = [error for error in e.nube.errores if 'nada' not in str(error) and 'escena' not in str(error)]


async def lo_que_ve_jrov(e: Escenario) -> None:
    siembra.dos_semanas(e, siembra.vecinos(e))
    jrov = await e.entra_jrov()
    antes = conteos(e)
    await jrov.pagina.click('#pt-resumen')
    await jrov.pagina.wait_for_timeout(1200)
    revisa('el Resumen empieza por la salud del sitio', await dice(jrov, '.mn-salud-linea', '🟡 Ojo: errores de hoy (9)'), await jrov.ve('.mn-salud-linea'))
    await captura(jrov, 'resumen-salud')
    await jrov.pagina.click('.mn-salud-linea button')
    await jrov.pagina.wait_for_timeout(1500)
    revisa('de ahí se llega a Salud', await jrov.pagina.locator('#pm-salud:visible').count() == 1)
    revisa('el embudo dice dónde se quedan más', await dice(jrov, '#pm-salud', 'Llegan por primera vez', 'Donde más se quedan: entre «llegan por primera vez» y «crean su cuenta»'), (await jrov.ve('#pm-salud'))[:600])
    revisa('lo más jugado va primero y lo que nadie abrió, aparte', (await jrov.ve('#pm-salud .mn-renglones li:first-child')).count('Trineo veloz') == 1 and await dice(jrov, '#pm-salud', 'Nadie entró a:'), await jrov.ve('#pm-salud .mn-renglones li:first-child'))
    revisa('los juegos dicen cuántos llegan al final y cuántos vuelven', await dice(jrov, '#pm-salud', 'acaban 79 %', 'repiten 51 %'), await jrov.ve('#pm-salud'))
    revisa('la mudanza dice dónde se atoran', await dice(jrov, '#pm-salud', 'La primera hora: la mudanza', 'entre «le dan de comer» y «conocen una tierra»'), await jrov.ve('#pm-salud'))
    revisa('las páginas más abiertas y las que nadie abrió', await dice(jrov, '#pm-salud', 'Las páginas más abiertas', 'La Carta de Mitopía', 'Páginas que nadie abrió ('), await jrov.ve('#pm-salud'))
    await jrov.pagina.locator('#pm-salud details summary').first.click()
    revisa('los errores dicen qué, dónde y en qué versión', await dice(jrov, '#pm-salud details', 'juego.html?hoja=trineo', 'ayuda.html', "reading 'nada'", 'versión'), await jrov.ve('#pm-salud details'))
    await captura(jrov, 'salud')
    await jrov.abre('ciudad-oasis.html', 1500)
    revisa('las visitas de JROV no cuentan', conteos(e) == antes, {k: v for k, v in conteos(e).items() if antes.get(k) != v})
    await jrov.pagina.set_viewport_size({'width': 390, 'height': 844})
    await jrov.abre('mando.html', 2500)
    revisa('todo cabe en un celular', await jrov.pagina.evaluate(SOBRA_A_LO_ANCHO) <= 0)
    await captura(jrov, 'resumen-salud-celular', entera=False)


async def recorrido(e: Escenario) -> None:
    luna = await quien_llega(e)
    await quien_no_se_cuenta(e)
    await una_pagina_truena(e, luna)
    await quien_lo_apaga(e, luna)
    await lo_que_ve_jrov(e)


if __name__ == '__main__':
    corre(recorrido)
