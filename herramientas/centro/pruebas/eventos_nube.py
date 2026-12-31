"""Revisión en navegador · pestaña Mundo: el calendario de eventos y los destacados de la portada (opciones 19 y 22).

JROV programa un día de premio doble, un aviso y un premio que todavía no empieza; termina uno antes de tiempo y pone un
juego, una tierra y una tienda en la portada. Luna (computadora) tiene cuenta en la nube; alguien más mira desde un
celular, sin cuenta.

Uso:  MITOPIA_BASE=<base> python3 eventos_nube.py [carpeta para las capturas]        (ver escenario.py)
"""
from escenario import Dispositivo, Escenario, SOBRA_A_LO_ANCHO, captura, corre, dice, en_la_pestana, revisa


def en_mexico(e: Escenario, desde_ahora: str) -> str:
    """Una hora de México como la pide el formulario: ``en_mexico(e, '2 days')``."""
    return e.nube.sql("select to_char(now() at time zone 'America/Mexico_City' + interval '%s', 'YYYY-MM-DD\"T\"HH24:MI')" % desde_ahora)[0][0]


async def programa(jrov: Dispositivo, tipo: str, titulo: str, empieza: str, campos: dict | None = None) -> None:
    """Llena el formulario de un evento. ``campos``: {etiqueta del campo: valor}."""
    pagina = jrov.pagina
    await pagina.click('button:has-text("Programar un evento")')
    await pagina.select_option('[aria-label="Qué pasa en el evento"]', tipo)
    await pagina.fill('.mn-evento label:has-text("Nombre del evento") input', titulo)
    await pagina.fill('.mn-evento label:has-text("Empieza") input', empieza)
    for etiqueta, valor in (campos or {}).items():
        campo = pagina.locator('.mn-evento .mn-form label:has-text("%s") :is(input, select, textarea)' % etiqueta).first
        await (campo.select_option(valor) if await campo.evaluate('c => c.tagName === "SELECT"') else campo.fill(valor))


async def guarda_el_evento(jrov: Dispositivo) -> None:
    await jrov.pagina.click('.mn-evento button.verde-b')
    await jrov.pagina.wait_for_timeout(900)


async def calendario(e: Escenario, jrov: Dispositivo, luna: Dispositivo) -> None:
    await en_la_pestana(jrov, 'mundo')
    hace_una_hora = en_mexico(e, '-1 hour')
    await programa(jrov, 'doble', 'Fiesta doble', hace_una_hora, {'Dónde': 'ambos'})
    await captura(jrov, 'mundo-evento-formulario')
    await guarda_el_evento(jrov)
    revisa('el evento sale en «Ahora»', await dice(jrov, '.mn-eventos', 'Ahora', 'Fiesta doble', 'en los juegos y en las ruedas'), await jrov.ve('.mn-eventos'))
    await programa(jrov, 'aviso', 'Aviso de prueba', hace_una_hora, {'Aviso': 'Hoy hay fiesta en la Plaza', 'Tono': 'fiesta'})
    await guarda_el_evento(jrov)
    await programa(jrov, 'premio', 'Regalo de Reyes', en_mexico(e, '2 days'), {'Mitopuntos': '5000'})
    await jrov.pagina.fill('.mn-evento label:has-text("Termina") input', '2030-01-06T12:00')
    await guarda_el_evento(jrov)
    revisa('un evento de más de lo permitido no se guarda y dice por qué', not await dice(jrov, '.mn-eventos', 'Regalo de Reyes') and await jrov.ve('#aviso') != '', await jrov.ve('#aviso'))
    await jrov.pagina.fill('.mn-evento label:has-text("Termina") input', en_mexico(e, '3 days'))
    await guarda_el_evento(jrov)
    revisa('el que viene sale en «Próximos» con su premio', await dice(jrov, '.mn-eventos', 'Próximos', 'Regalo de Reyes', '5,000 MP'), await jrov.ve('.mn-eventos'))
    await captura(jrov, 'mundo-calendario')

    for pagina, donde in (('juego.html?hoja=trineo', 'en los juegos'), ('duelo.html', 'en los juegos'), ('rueda.html', 'en las ruedas'), ('index.html', 'en los juegos y en las ruedas')):
        await e.abre(luna, pagina)
        revisa('%s anuncia el premio doble y el aviso' % pagina, await dice(luna, '#aviso-general', '¡Premio doble ' + donde, 'Hoy hay fiesta en la Plaza'), await luna.ve('#aviso-general'))
    await captura(luna, 'jugador-avisos', entera=False)
    await e.abre(luna, 'tiendas.html?hoja=mercado')
    revisa('en una tienda solo sale el aviso', await dice(luna, '#aviso-general', 'Hoy hay fiesta') and 'doble' not in await luna.ve('#aviso-general'))

    await jrov.pagina.click('.mn-eventos li:has-text("Fiesta doble") button:has-text("Terminar ahora")')
    await jrov.pagina.click('.dlg button:has-text("Terminar"), dialog button:has-text("Terminar"), [role=dialog] button:has-text("Terminar")')
    await jrov.pagina.wait_for_timeout(900)
    revisa('al terminarlo deja de valer', e.nube.servidor.rpc({'name': 'mundo_vigente', 'args': {}, 'uid': None})['data']['doble'] is None)
    await jrov.pagina.click('.mn-eventos li:has-text("Regalo de Reyes") button:has-text("Cambiar")')
    revisa('al cambiar un evento el formulario trae lo que tenía', await jrov.pagina.input_value('.mn-evento label:has-text("Nombre del evento") input') == 'Regalo de Reyes'
           and await jrov.pagina.input_value('.mn-evento label:has-text("Mitopuntos") input') == '5000')
    await jrov.pagina.click('.mn-evento button:has-text("Cancelar")')


async def destacados(e: Escenario, jrov: Dispositivo, luna: Dispositivo, visita: Dispositivo) -> None:
    await e.abre(luna, 'index.html')
    revisa('sin destacados la portada queda como siempre', not await luna.pagina.locator('#destacados-hoy:visible').count())
    await en_la_pestana(jrov, 'mundo')
    caja = '.caja:has(h2:has-text("Destacados"))'
    for nombre, valor, frase in (('Juego', 'trineo', '¿Quién llega al final?'), ('Tierra', 'aurora', ''), ('Tienda', 'bazar', 'Kiko trae cosas nuevas')):
        await jrov.pagina.select_option('%s [aria-label="%s"]' % (caja, nombre), valor)
        await jrov.pagina.fill('%s [aria-label="Frase de %s"]' % (caja, nombre.lower()), frase)
    await jrov.pagina.click(caja + ' button:has-text("Guardar destacados")')
    await jrov.pagina.wait_for_timeout(700)
    revisa('el Centro confirma los destacados', await dice(jrov, '#aviso', 'ya salen en la portada'), await jrov.ve('#aviso'))
    for aparato, nombre in ((luna, 'pc'), (visita, 'celular')):
        await e.abre(aparato, 'index.html')
        enlaces = await aparato.pagina.eval_on_selector_all('#destacados-hoy a', 'todos => todos.map(a => a.getAttribute("href"))')
        revisa('la portada (%s) enseña los tres destacados' % nombre, enlaces == ['juego.html?hoja=trineo', 'ciudad-aurora.html', 'tiendas.html?hoja=bazar'], enlaces)
        rotas = await aparato.pagina.eval_on_selector_all('#destacados-hoy img', 'todas => todas.filter(i => !i.naturalWidth).map(i => i.src)')
        revisa('con sus dibujos (%s)' % nombre, not rotas, rotas)
        revisa('nada se sale de la pantalla (%s)' % nombre, await aparato.pagina.evaluate(SOBRA_A_LO_ANCHO) <= 0)
        await captura(aparato, 'portada-destacados-' + nombre)


async def recorrido(e: Escenario) -> None:
    luna, visita = await e.aparato(1280, 850), await e.aparato(390, 844, celular=True)
    await e.nube.crea_la_cuenta(luna, 'Luna', 'pelusi', 'Mishi')
    jrov = await e.entra_jrov()
    await calendario(e, jrov, luna)
    await destacados(e, jrov, luna, visita)


if __name__ == '__main__':
    corre(recorrido)
